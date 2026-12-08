"""특수교육 샘플 · 편의점 장면 — 사람 셋(kid · clerk · customer)을 bpy 로 직접 빚는다 (화면 없이 실행)
   blender -b --python special/store/tools/make_people.py -- special/store/assets
   블렌더 좌표: Z 위 · 1 = 1m · 발바닥 Z = 0 · 사람은 원점에서 -Y 를 본다(glTF 로 나가면 +Z 를 본다).
   만드는 것: people.glb — 뼈대 'kid'(약 1.25m) · 'clerk'(약 1.65m) · 'customer'(약 1.72m), 저마다 살갗 입힌 그물 하나.
   움직임 다섯: kid_idle(4s) · kid_walk(1.0s) · clerk_idle(4s) · customer_idle(5s) · customer_walk(1.1s) — 모두 제자리 · 이음매 없음.
   방법: 단면을 이어 붙인 덩이(loft)들을 복셀로 한 몸으로 녹이고(remesh) 줄인 뒤(decimate), 대역 몸통에서 구한 뼈 무게를 옮겨 입힌다.
   환경 변수: PEOPLE_ONLY=kid,clerk (일부만) · PEOPLE_TEST=1 (관절 꺾기 시험 움직임 <name>_test 도 넣음) · PEOPLE_OUT=파일이름
"""
import bpy, bmesh, sys, os, math, random
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '.'
os.makedirs(OUT, exist_ok=True)
ONLY = [s for s in os.environ.get('PEOPLE_ONLY', '').split(',') if s]
TEST = os.environ.get('PEOPLE_TEST', '') == '1'
OUTNAME = os.environ.get('PEOPLE_OUT', 'people.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
COL = scene.collection
FPS = 30
scene.render.fps = FPS
D = math.radians
BONES = ['hips', 'spine', 'chest', 'neck', 'head',
         'shoulder.L', 'upperarm.L', 'forearm.L', 'hand.L',
         'shoulder.R', 'upperarm.R', 'forearm.R', 'hand.R',
         'thigh.L', 'shin.L', 'foot.L', 'thigh.R', 'shin.R', 'foot.R']
BI = {b: i for i, b in enumerate(BONES)}
PARENT = {'spine': 'hips', 'chest': 'spine', 'neck': 'chest', 'head': 'neck',
          'shoulder.L': 'chest', 'upperarm.L': 'shoulder.L', 'forearm.L': 'upperarm.L', 'hand.L': 'forearm.L',
          'shoulder.R': 'chest', 'upperarm.R': 'shoulder.R', 'forearm.R': 'upperarm.R', 'hand.R': 'forearm.R',
          'thigh.L': 'hips', 'shin.L': 'thigh.L', 'foot.L': 'shin.L',
          'thigh.R': 'hips', 'shin.R': 'thigh.R', 'foot.R': 'shin.R'}


# ───────────────────────── 재질
def srgb(hx):
    h = hx.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (1.0,)

def mat(name, hx, rough=.85, metal=0.0):
    m = bpy.data.materials.new(name)
    try: m.use_nodes = True
    except Exception: pass
    nt = m.node_tree
    b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if b is None:
        b = nt.nodes.new('ShaderNodeBsdfPrincipled'); o = nt.nodes.new('ShaderNodeOutputMaterial')
        nt.links.new(b.outputs[0], o.inputs[0])
    b.inputs['Base Color'].default_value = srgb(hx)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    m.diffuse_color = srgb(hx)
    return m


# ───────────────────────── 기하 도구  (덩이 = (꼭짓점 배열, 면 목록))
def nrm(v):
    v = np.asarray(v, float); n = np.linalg.norm(v)
    return v / n if n > 1e-12 else v

def cr(P, sub):
    """Catmull-Rom 으로 열쇠 줄 사이를 sub 칸씩 메운다."""
    P = np.asarray(P, float); n = len(P)
    if sub <= 1 or n < 2: return P
    out = []
    for i in range(n - 1):
        p0 = P[max(i - 1, 0)]; p1 = P[i]; p2 = P[i + 1]; p3 = P[min(i + 2, n - 1)]
        for k in range(sub):
            t = k / sub
            out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-1])
    return np.array(out)

def merge(parts):
    Vs = []; Fs = []; o = 0
    for V, F in parts:
        V = np.asarray(V, float); Vs.append(V); Fs += [tuple(i + o for i in f) for f in F]; o += len(V)
    return np.vstack(Vs), Fs

def mirror(part):
    V, F = part; V = np.array(V, float); V[:, 0] *= -1
    return V, [tuple(reversed(f)) for f in F]

def both(part): return [part, mirror(part)]

def loft(keys, sub=4, seg=20, cap0=.5, cap1=.5, hint=(0, 1, 0), ncap=3, lip=.013):
    """keys: (x, y, z, ru, rv[, 모난 정도 e]) 줄. 단면은 초타원. u = hint × 진행, v = 진행 × u.
       cap: 끝을 둥글게 닫는 높이(반지름의 몇 배)."""
    K = np.array([list(k) + [2.0] * (6 - len(k)) for k in keys], float)
    K = cr(K, sub); n = len(K); C = K[:, :3]
    fr = []
    for i in range(n):
        T = nrm(C[min(i + 1, n - 1)] - C[max(i - 1, 0)])
        h = hint(C[i]) if callable(hint) else (np.asarray(hint[i], float) if (hasattr(hint, 'ndim') and hint.ndim == 2) else np.asarray(hint, float))
        u = nrm(np.cross(h, T)); v = np.cross(T, u)
        fr.append((T, u, v))
    rings = []
    def addcap(i, capk, first):
        T, u, v = fr[i]; h = capk * min(K[i, 3], K[i, 4]); sg = -1 if first else 1
        seq = []; s1 = 1.0
        if capk < 0:        # 속이 팬 끝(옷자락): 두께만큼 들어간 뒤 안으로 오목하게
            s1 = 1 - lip / min(K[i, 3], K[i, 4])
            seq.append((C[i], u, v, K[i, 3] * s1, K[i, 4] * s1, K[i, 5]))
        for k in range(1, ncap + 1):
            a = k / (ncap + 1) * math.pi / 2
            seq.append((C[i] + sg * T * h * math.sin(a), u, v, K[i, 3] * s1 * math.cos(a), K[i, 4] * s1 * math.cos(a), K[i, 5]))
        return seq, C[i] + sg * T * h
    pole0 = C[0]; pole1 = C[-1]
    if cap0 != 0:
        seq, pole0 = addcap(0, cap0, True); rings += seq[::-1]
    for i in range(n):
        rings.append((C[i], fr[i][1], fr[i][2], K[i, 3], K[i, 4], K[i, 5]))
    if cap1 > 0:
        seq, pole1 = addcap(n - 1, cap1, False); rings += seq
    ang = np.arange(seg) / seg * math.tau; co = np.cos(ang); si = np.sin(ang)
    V = [pole0]
    for c, u, v, ru, rv, e in rings:
        ce = np.sign(co) * np.abs(co) ** (2 / e); se = np.sign(si) * np.abs(si) ** (2 / e)
        V += list(c[None, :] + ru * ce[:, None] * u[None, :] + rv * se[:, None] * v[None, :])
    V.append(pole1)
    F = []; nr = len(rings)
    def idx(i, j): return 1 + i * seg + (j % seg)
    for j in range(seg): F.append((0, idx(0, j + 1), idx(0, j)))
    for i in range(nr - 1):
        for j in range(seg): F.append((idx(i, j), idx(i, j + 1), idx(i + 1, j + 1), idx(i + 1, j)))
    last = len(V) - 1
    for j in range(seg): F.append((last, idx(nr - 1, j), idx(nr - 1, j + 1)))
    return np.array(V), F

def ell(c, r, R=None, seg=14, rings=8):
    V = [(0, 0, 1)]
    for i in range(1, rings):
        p = math.pi * i / rings
        for j in range(seg):
            a = math.tau * j / seg
            V.append((math.sin(p) * math.cos(a), math.sin(p) * math.sin(a), math.cos(p)))
    V.append((0, 0, -1)); V = np.array(V) * np.asarray(r, float)
    if R is not None: V = V @ np.asarray(R).T
    V = V + np.asarray(c, float)
    F = []
    def idx(i, j): return 1 + (i - 1) * seg + (j % seg)
    for j in range(seg): F.append((0, idx(1, j), idx(1, j + 1)))
    for i in range(1, rings - 1):
        for j in range(seg): F.append((idx(i, j), idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)))
    last = len(V) - 1
    for j in range(seg): F.append((last, idx(rings - 1, j + 1), idx(rings - 1, j)))
    return V, F

def prism(poly_xz, y0, y1):
    n = len(poly_xz)
    V = [(x, y0, z) for x, z in poly_xz] + [(x, y1, z) for x, z in poly_xz]
    F = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))]
    for i in range(n): F.append((i, (i + 1) % n, n + (i + 1) % n, n + i))
    return np.array(V, float), F

def RX(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def RY(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def RZ(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def RA(ax, a):
    x, y, z = nrm(ax); c, s = math.cos(a), math.sin(a); C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s],
                     [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
                     [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])
MIR = np.diag([-1., 1., 1.])
def mir(L): return MIR @ L @ MIR
def sstep(a, b, x):
    t = min(1., max(0., (x - a) / (b - a))); return t * t * (3 - 2 * t)


# ───────────────────────── 그물 만들기
def raw_obj(name, part):
    V, F = part
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(V).tolist(), [], [tuple(int(i) for i in f) for f in F]); me.update()
    ob = bpy.data.objects.new(name, me); COL.objects.link(ob)
    return ob

def apply_mods(ob):
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); dg.update()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    old = ob.data; ob.modifiers.clear(); ob.data = me; bpy.data.meshes.remove(old)

def ntris(ob): return sum(len(p.vertices) - 2 for p in ob.data.polygons)

def fix_normals(ob):
    bm = bmesh.new(); bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data); bm.free(); ob.data.update()

def cull(ob, fn):
    bm = bmesh.new(); bm.from_mesh(ob.data)
    dead = [v for v in bm.verts if fn(np.array(v.co))]
    bmesh.ops.delete(bm, geom=dead, context='VERTS')
    bm.to_mesh(ob.data); bm.free(); ob.data.update()

class Maker:
    """한 사람 몫의 그물 조각을 모은다."""
    def __init__(self): self.objs = []
    def mk(self, name, parts, material, voxel=None, smooth=0, tris=None, flat=False, rig=('auto',), keep_normals=False, cullfn=None):
        ob = raw_obj(name, merge(parts))
        if voxel:
            m = ob.modifiers.new('rm', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.adaptivity = 0
        if smooth:
            m = ob.modifiers.new('sm', 'SMOOTH'); m.factor = .5; m.iterations = smooth
        if voxel or smooth: apply_mods(ob)
        if cullfn: cull(ob, cullfn)
        if not voxel and not keep_normals: fix_normals(ob)
        if tris and ntris(ob) > tris:
            m = ob.modifiers.new('dc', 'DECIMATE'); m.ratio = tris / ntris(ob); m.use_collapse_triangulate = True
            apply_mods(ob)
        ob.data.materials.append(material)
        ob.data.polygons.foreach_set('use_smooth', [not flat] * len(ob.data.polygons)); ob.data.update()
        self.objs.append((ob, rig))
        if os.environ.get('PEOPLE_VERBOSE'): print('   %-22s %5d tris' % (name, ntris(ob)))
        return ob

def bvh_of(obs):
    V = []; F = []; o = 0
    for ob in obs:
        V += [v.co.copy() for v in ob.data.vertices]; F += [tuple(i + o for i in p.vertices) for p in ob.data.polygons]; o += len(ob.data.vertices)
    return BVHTree.FromPolygons(V, F)


# ───────────────────────── 머리 모양(머리통·머리카락·얼굴이 함께 쓴다)
def hdir(az, el):
    az = D(az); el = D(el)
    return np.array([math.cos(el) * math.sin(az), -math.cos(el) * math.cos(az), math.sin(el)])

def head_d(H, d, lift=0.0):
    x, y, z = d; rx, ry, rz = H['r']; low = max(0., -z); frn = max(0., -y); bk = max(0., y)
    sx = rx * (1 - H['jaw'] * low ** 2 + H['cheek'] * math.exp(-((z + .38) / .28) ** 2) * frn)
    sy = ry * (1 - H['flat'] * frn ** 2 - H['nape'] * low ** 2 * bk)
    p = np.array(H['c'], float) + np.array([sx * x, sy * y - H['chinfwd'] * ry * low ** 2, rz * z * (1 - H.get('chinup', 0) * low ** 3)])
    n = nrm([x / rx, y / ry, z / rz])
    return p + n * lift

def head_pt(H, az, el, lift=0.0): return head_d(H, hdir(az, el), lift)
def head_n(H, p):
    q = np.asarray(p, float) - np.array(H['c']); rx, ry, rz = H['r']
    return nrm([q[0] / rx ** 2, q[1] / ry ** 2, q[2] / rz ** 2])
def head_depth(H, p):
    """머리 겉에서 안쪽으로 얼마나 들어가 있나(+ 면 속)."""
    q = np.asarray(p, float) - np.array(H['c']); L = np.linalg.norm(q)
    if L < 1e-6: return 1.0
    s = np.linalg.norm(head_d(H, q / L) - np.array(H['c']))
    return s - L

def head_part(H, n_az=40, n_el=22):
    V = [head_pt(H, 0, 90)]
    for i in range(1, n_el):
        el = 90 - 180 * i / n_el
        for j in range(n_az): V.append(head_pt(H, 360 * j / n_az, el))
    V.append(head_pt(H, 0, -90))
    F = []
    def idx(i, j): return 1 + (i - 1) * n_az + (j % n_az)
    for j in range(n_az): F.append((0, idx(1, j), idx(1, j + 1)))
    for i in range(1, n_el - 1):
        for j in range(n_az): F.append((idx(i, j), idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)))
    last = len(V) - 1
    for j in range(n_az): F.append((last, idx(n_el - 1, j + 1), idx(n_el - 1, j)))
    return np.array(V), F

def hairline_fn(table):
    xs = [a for a, _ in table]; ys = [e for _, e in table]
    def f(az):
        a = abs(((az + 180) % 360) - 180)
        return float(np.interp(a, xs, ys))
    return f

def hair_cap(H, hairline, thick, n_az=56, n_el=12, edge=.5):
    """머리선 위를 덮는 덩이. 가장자리는 두께가 있는 턱으로 끝나고, 밑은 머리 한가운데로 모아 닫는다."""
    V = [head_pt(H, 0, 90, thick(0, 90))]
    for i in range(1, n_el + 2):
        f = min(i, n_el) / n_el
        for j in range(n_az):
            az = 360 * j / n_az; hl = hairline(az); el = 90 - (90 - hl) * f
            t = thick(az, el) * (edge + (1 - edge) * sstep(0, 22, el - hl))
            V.append(head_pt(H, az, el, t if i <= n_el else -.006))
    V.append(np.array(H['c'], float))
    F = []
    def idx(i, j): return 1 + (i - 1) * n_az + (j % n_az)
    for j in range(n_az): F.append((0, idx(1, j), idx(1, j + 1)))
    for i in range(1, n_el + 1):
        for j in range(n_az): F.append((idx(i, j), idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)))
    last = len(V) - 1
    for j in range(n_az): F.append((last, idx(n_el + 1, j + 1), idx(n_el + 1, j)))
    return np.array(V), F

def lock(H, keys, sub=4, seg=10, e=2.6):
    """머리카락 한 가닥. keys: (az, el, 띄움, 너비, 두께) 또는 ('p', (x,y,z), 너비, 두께)."""
    rows = []
    for k in keys:
        if k[0] == 'p': p = np.asarray(k[1], float); w, th = k[2], k[3]
        else: p = head_pt(H, k[0], k[1], k[2]); w, th = k[3], k[4]
        rows.append((p[0], p[1], p[2], w / 2, th / 2, e))
    C = np.array(H['c'], float)
    return loft(rows, sub=sub, seg=seg, cap0=.8, cap1=.9, hint=lambda c: c - C)

def arc_lock(H, a, b, lifts, widths, ths, n=5, **kw):
    """두 방향 사이를 큰 원 따라 건너가는 가닥."""
    d0 = hdir(*a); d1 = hdir(*b); om = math.acos(max(-1, min(1, float(d0 @ d1))))
    keys = []
    for i in range(n):
        t = i / (n - 1)
        d = (math.sin((1 - t) * om) * d0 + math.sin(t * om) * d1) / math.sin(om)
        f = t * (len(lifts) - 1)
        def pick(arr):
            i0 = int(min(math.floor(f), len(arr) - 2)); return arr[i0] + (arr[i0 + 1] - arr[i0]) * (f - i0)
        p = head_d(H, d, pick(lifts))
        keys.append(('p', p, pick(widths), pick(ths)))
    return lock(H, keys, **kw)

def decal(bvh, H, cx, cz, hw, hh, rings=3, seg=16, bulge=.0016, sink=.0012, rot=0., bend=0., e=2.0, flat_top=1.0):
    """얼굴 위에 얹는 얇은 조각(눈·눈썹·입). 앞에서 +Y 로 쏘아 머리 겉에 붙인다."""
    P = [(0., 0., 0.)]
    for r in range(1, rings + 1):
        rr = r / rings
        for j in range(seg):
            a = math.tau * j / seg; c = math.cos(a); s = math.sin(a)
            P.append((rr * hw * math.copysign(abs(c) ** (2 / e), c), rr * hh * math.copysign(abs(s) ** (2 / e), s), rr))
    V = []; cr_, sr_ = math.cos(rot), math.sin(rot)
    for u, w, rr in P:
        if w > 0: w *= flat_top
        w += bend * (1 - (u / hw) ** 2)
        x = cx + u * cr_ - w * sr_; z = cz + u * sr_ + w * cr_
        hit = bvh.ray_cast(Vector((x, -2., z)), Vector((0, 1, 0)))
        loc = np.array(hit[0]) if hit[0] is not None else np.array([x, H['c'][1] - H['r'][1], z])
        V.append(loc + head_n(H, loc) * (bulge * (1 - rr * rr) - sink * rr * rr))
    F = []
    def idx(r, j): return 1 + (r - 1) * seg + (j % seg)
    for j in range(seg): F.append((0, idx(1, j), idx(1, j + 1)))
    for r in range(1, rings):
        for j in range(seg): F.append((idx(r, j), idx(r + 1, j), idx(r + 1, j + 1), idx(r, j + 1)))
    return np.array(V), F


# ───────────────────────── 띠(끈·멜빵) 도구
def ribbon(pts, normals, width, th, e=3.0, seg=8, cap=.5):
    pts = np.asarray(pts, float); N = np.asarray(normals, float)
    w = width if hasattr(width, '__len__') else [width] * len(pts)
    keys = [(p[0], p[1], p[2], w[i] / 2, th / 2, e) for i, p in enumerate(pts)]
    return loft(keys, sub=1, seg=seg, cap0=cap, cap1=cap, hint=N)

def wrap_path(bvh, ctrl, off, sub=6, smooth=2):
    """조절점 줄을 겉면 가까이 끌어다 붙이고 off 만큼 띄운다. (점들, 바깥 방향들)"""
    P = cr(np.asarray(ctrl, float), sub); Q = []; N = []
    for p in P:
        loc, n, i, d = bvh.find_nearest(Vector(p))
        Q.append(np.array(loc)); N.append(np.array(n))
    Q = np.array(Q); N = np.array(N)
    for _ in range(smooth):
        N[1:-1] = (N[:-2] + 2 * N[1:-1] + N[2:]) / 4
        Q[1:-1] = (Q[:-2] + 2 * Q[1:-1] + Q[2:]) / 4
    N = np.array([nrm(n) for n in N])
    return Q + N * off, N

def radial_patch(bvh, zs, theta_fn, cols, off, th, center=0., axis_y=0., hang_below=None, flare=0., smooth=1):
    """몸통 둘레를 싸는 천 조각. zs: 위에서 아래로 가는 높이들. theta_fn(z) = 반쪽 벌어진 각(도).
       hang_below 아래로는 몸에 붙지 않고 가장 나온 데서 곧게 늘어진다."""
    rows = len(zs); Rr = np.zeros((rows, cols)); TH = np.zeros((rows, cols))
    for i, z in enumerate(zs):
        T = theta_fn(z)
        for j in range(cols):
            a = D(center + (j / (cols - 1) * 2 - 1) * T); TH[i, j] = a
            d = np.array([math.sin(a), -math.cos(a), 0.])
            o = np.array([0, axis_y, z]) + d * .8
            hit = bvh.ray_cast(Vector(o), Vector(-d))
            r = (.8 - hit[3]) if hit[0] is not None else -1
            if r < 0 or r > .5: r = Rr[i - 1, j] if i > 0 else .1
            if hang_below is not None and z < hang_below and i > 0: r = max(r, Rr[i - 1, j])
            Rr[i, j] = r
    for _ in range(smooth):
        Rr[:, 1:-1] = (Rr[:, :-2] + 2 * Rr[:, 1:-1] + Rr[:, 2:]) / 4
        Rr[1:-1, :] = (Rr[:-2, :] + 2 * Rr[1:-1, :] + Rr[2:, :]) / 4
    V = []
    for layer in (1, 0):
        for i, z in enumerate(zs):
            for j in range(cols):
                r = Rr[i, j] + off + layer * th + flare * max(0., (zs[0] - z))
                a = TH[i, j]
                V.append((r * math.sin(a), axis_y - r * math.cos(a), z))
    F = []; n = rows * cols
    def idx(l, i, j): return l * n + i * cols + j
    for i in range(rows - 1):
        for j in range(cols - 1):
            F.append((idx(0, i, j), idx(0, i + 1, j), idx(0, i + 1, j + 1), idx(0, i, j + 1)))
            F.append((idx(1, i, j), idx(1, i, j + 1), idx(1, i + 1, j + 1), idx(1, i + 1, j)))
    for j in range(cols - 1):
        F.append((idx(0, 0, j), idx(0, 0, j + 1), idx(1, 0, j + 1), idx(1, 0, j)))
        F.append((idx(0, rows - 1, j), idx(1, rows - 1, j), idx(1, rows - 1, j + 1), idx(0, rows - 1, j + 1)))
    for i in range(rows - 1):
        F.append((idx(0, i, 0), idx(1, i, 0), idx(1, i + 1, 0), idx(0, i + 1, 0)))
        F.append((idx(0, i, cols - 1), idx(0, i + 1, cols - 1), idx(1, i + 1, cols - 1), idx(1, i, cols - 1)))
    return np.array(V, float), F

def ring_loft(cx, cy, zf, Rf, az0, az1, ruf, rvf, n=22, e=2.6, seg=10, cap=.6):
    """목 둘레를 도는 깃·모자 테. az 는 앞(0)에서 +X 쪽으로 도는 각(도). ru = 바깥으로 두께, rv = 높이."""
    keys = []
    for i in range(n + 1):
        az = az0 + (az1 - az0) * i / n; a = D(az); R = Rf(az)
        keys.append((cx + R * math.sin(a), cy - R * math.cos(a), zf(az), ruf(az), rvf(az), e))
    return loft(keys, sub=1, seg=seg, cap0=cap, cap1=cap, hint=(0, 0, 1))


# ───────────────────────── 몸
def torso_part(secs, e=2.5, cap0=.25, cap1=.6, seg=28):
    return loft([(0, cy, z, rx, ry, e) for (z, rx, ry, cy) in secs], sub=4, seg=seg, cap0=cap0, cap1=cap1, hint=(0, 1, 0))

def hand_part(S):
    """왼손(벙어리 꼴 + 손가락 골 + 엄지). 손목이 원점, +x 팔 방향, +z 손등, -y 엄지 쪽."""
    L = S['hand']; hz = (0, 0, 1); P = []
    P.append(loft([(-.14 * L, 0, 0, .19 * L, .135 * L, 2.4), (.12 * L, -.005 * L, 0, .265 * L, .145 * L, 2.6),
                   (.40 * L, 0, -.005 * L, .285 * L, .125 * L, 2.8), (.54 * L, 0, -.01 * L, .27 * L, .105 * L, 2.8)],
                  sub=3, seg=16, cap0=.4, cap1=.4, hint=hz))
    for y, ln, r in ((-.195, .93, .068), (-.065, 1.0, .07), (.065, .95, .068), (.19, .83, .06)):
        P.append(loft([(.44 * L, y * L, -.005 * L, r * L, r * L), (.44 * L + (ln - .44) * L * .5, y * L * 1.04, -.035 * L, r * L, r * L * .95),
                       (ln * L, y * L * 1.05, -.115 * L, r * L * .85, r * L * .8)], sub=3, seg=10, cap0=.3, cap1=.9, hint=hz))
    P.append(loft([(.06 * L, -.17 * L, -.02 * L, .085 * L, .08 * L), (.28 * L, -.33 * L, -.05 * L, .08 * L, .072 * L),
                   (.47 * L, -.41 * L, -.10 * L, .064 * L, .058 * L)], sub=3, seg=10, cap0=.5, cap1=.9, hint=hz))
    V, F = merge(P)
    a = D(S['arm_deg']); ex = np.array([math.cos(a), 0, -math.sin(a)]); ez = np.array([math.sin(a), 0, math.cos(a)]); ey = np.array([0, 1., 0])
    R = np.stack([ex, ey, ez], axis=1)
    return V @ R.T + S['_wrist'], F

def shoe_parts(S):
    """왼발 신. (갑피, 밑창, 앞코) — 뒤꿈치 +Y, 발끝 -Y."""
    sh = S['shoe']; x = S['ankle'][0]; hy = S['ankle'][1] + sh['heel']; Ln = sh['len']; w = sh['w']; st = sh['sole']
    def Y(f): return hy - Ln * f
    k = Ln / .19
    up = loft([(x, Y(.03), st + .026 * k, w * .70, .028 * k, 2.4), (x, Y(.16), st + .034 * k, w * .88, .038 * k, 2.4),
               (x, Y(.30), st + .036 * k, w * .95, .040 * k, 2.4), (x - .002, Y(.48), st + .026 * k, w * 1.0, .030 * k, 2.5),
               (x - .003, Y(.68), st + .018 * k, w * 1.02, .022 * k, 2.6), (x - .003, Y(.86), st + .013 * k, w * .92, .017 * k, 2.6),
               (x - .003, Y(.95), st + .010 * k, w * .70, .013 * k, 2.6)],
              sub=3, seg=18, cap0=.6, cap1=.8, hint=(0, 0, 1))
    collar = loft([(x, Y(.20), st + .058 * k, w * .78, w * .95, 2.2), (x, Y(.20), st + .082 * k, w * .80, w * .98, 2.2)],
                  sub=1, seg=16, cap0=.2, cap1=.35, hint=(0, 1, 0))
    sole = loft([(x, Y(0), st * .5, w * .78, st * .5, 4.), (x, Y(.12), st * .5, w * 1.0, st * .5, 4.), (x, Y(.35), st * .5, w * 1.04, st * .5, 4.),
                 (x - .003, Y(.70), st * .5, w * 1.12, st * .5, 4.), (x - .003, Y(.90), st * .5, w * 1.0, st * .5, 4.), (x - .003, Y(1.0), st * .5, w * .66, st * .5, 4.)],
                sub=3, seg=16, cap0=.5, cap1=.6, hint=(0, 0, 1))
    toe = loft([(x - .003, Y(.80), st + .009 * k, w * .98, .014 * k, 2.6), (x - .003, Y(.90), st + .008 * k, w * .9, .0135 * k, 2.6),
                (x - .003, Y(.975), st + .007 * k, w * .68, .012 * k, 2.6)], sub=3, seg=14, cap0=.3, cap1=.8, hint=(0, 0, 1))
    return [up, collar], [sole], [toe]


def build_body(S, mk):
    """모든 사람이 함께 쓰는 몸(머리통 · 손 · 바지 · 신). 윗도리는 사람마다 따로."""
    nm = S['name']; M = S['M']; a = D(S['arm_deg'])
    aL = np.array([math.cos(a), 0, -math.sin(a)]); S['_a'] = aL
    sh = np.array(S['sh'], float); S['_elbow'] = sh + aL * S['ua']; S['_wrist'] = S['_elbow'] + aL * S['fa']
    S['hip'] = np.array([S['hip_x'], .005, S['hip_z']]); S['knee'] = np.array([S['hip_x'] + .003, .002, S['knee_z']])
    S['ankle'] = np.array([S['hip_x'] + .005, .010, S['ankle_z']])
    H = S['H']
    # 머리통 + 목 + 귀 + 코
    hp = [head_part(H)]
    c = np.array(H['c']); rx, ry, rz = H['r']
    hp.append(loft([(0, .010, S['neck_z'] - .05, S['neck_r'] * 1.08, S['neck_r'] * 1.05), (0, .008, S['neck_z'], S['neck_r'], S['neck_r']),
                    (0, .004, c[2] - rz * .55, S['neck_r'] * 1.0, S['neck_r'] * 1.02)], sub=3, seg=18, cap0=.3, cap1=.3))
    ek = S.get('ear', 1.0)
    for sgn in (1, -1):
        ec = head_pt(H, sgn * 97, -8) + np.array([sgn * .002, 0, 0])
        hp.append(ell(ec, (.009 * ek, .015 * ek, .025 * ek), RZ(D(-sgn * 22)) @ RY(D(sgn * 8)), seg=12, rings=8))
    nz = S['face']['nose_el']
    npnt = head_pt(H, 0, nz)
    hp.append(ell(npnt + np.array([0, .001, 0]), S['face']['nose_r'], RX(D(-12)), seg=12, rings=8))
    S['_head_parts'] = hp
    head = mk.mk(nm + '_head', hp, M['skin'], voxel=S.get('vox_head', .004), smooth=3, tris=S['tris']['head'], rig=('head',))
    S['_head_ob'] = head
    # 얼굴
    hb = bvh_of([head]); f = S['face']
    ez = c[2] + f['eye_z']; fp = []; shine = []; brows = []
    for sgn in (1, -1):
        mk.mk(nm + '_eye', [decal(hb, H, sgn * f['eye_x'], ez, f['eye_w'], f['eye_h'], flat_top=f.get('lid', .75), bulge=.0022)], M['eye'], rig=('rigid', 'head'), keep_normals=True)
        mk.mk(nm + '_shine', [decal(hb, H, sgn * f['eye_x'] + f['eye_w'] * .28, ez + f['eye_h'] * .22, f['eye_w'] * .26, f['eye_w'] * .26, rings=2, seg=8, bulge=.0034, sink=-.0024)], M['shine'], rig=('rigid', 'head'), keep_normals=True)
        mk.mk(nm + '_brow', [decal(hb, H, sgn * f['brow_x'], ez + f['brow_dz'], f['brow_w'], f['brow_h'], rings=2, seg=14, rot=D(-sgn * f.get('brow_rot', 5)), bend=f.get('brow_arch', .002), e=2.6)], M['brow'], rig=('rigid', 'head'), keep_normals=True)
    mk.mk(nm + '_mouth', [decal(hb, H, 0, c[2] + f['mouth_z'], f['mouth_w'], f['mouth_h'], rings=2, seg=14, bend=-f['smile'], e=2.6, bulge=.0012)], M['mouth'], rig=('rigid', 'head'), keep_normals=True)
    # 손
    hd = hand_part(S); S['_hand_parts'] = both(hd)
    mk.mk(nm + '_handL', [hd], M['skin'], voxel=S['hand'] * .028, smooth=2, tris=S['tris']['hand'], rig=('rigid', 'hand.L'))
    mk.mk(nm + '_handR', [mirror(hd)], M['skin'], voxel=S['hand'] * .028, smooth=2, tris=S['tris']['hand'], rig=('rigid', 'hand.R'))
    # 바지
    hips = torso_part(S['hips'], e=2.4, cap0=.5, cap1=.3)
    leg = loft([(x, y, z, rx_, ry_, 2.2) for (x, y, z, rx_, ry_) in S['leg']], sub=4, seg=20, cap0=.4, cap1=.12, hint=(0, 1, 0))
    S['_bottom_parts'] = [hips] + both(leg)
    S['_bottom_ob'] = mk.mk(nm + '_bottom', S['_bottom_parts'], M['bottom'], voxel=.006, smooth=3, tris=S['tris']['bottom'])
    # 신
    up, sole, toe = shoe_parts(S); S['_shoe_parts'] = up + [mirror(p) for p in up] + sole + [mirror(p) for p in sole]
    for side, f_ in (('L', lambda p: p), ('R', mirror)):
        mk.mk(nm + '_shoe' + side, [f_(p) for p in up], M['shoes'], voxel=.004, smooth=2, tris=S['tris']['shoe'], rig=('rigid', 'foot.' + side))
        mk.mk(nm + '_sole' + side, [f_(p) for p in sole], M['sole'], tris=S['tris']['sole'], rig=('rigid', 'foot.' + side))
        mk.mk(nm + '_toe' + side, [f_(p) for p in toe], M['sole'], tris=90, rig=('rigid', 'foot.' + side))

def sleeve_part(S, prof=None):
    sh = np.array(S['sh'], float); aL = S['_a']
    keys = []
    for t, r in (prof or S['sleeve']):
        p = sh + aL * t; keys.append((p[0], p[1], p[2], r * .97, r * 1.04, 2.1))
    return loft(keys, sub=4, seg=18, cap0=.9, cap1=.15, hint=(0, 1, 0))

def hair_cull(H, depth=.006):
    return lambda p: head_depth(H, p) > depth


# ───────────────────────── 아이
def build_kid(S, mk):
    nm = 'kid'; M = S['M']; H = S['H']; T = S['tris']
    build_body(S, mk)
    torso = torso_part(S['torso'], e=2.5, cap0=-.4, cap1=.5)
    sl = sleeve_part(S)
    S['_top_parts'] = [torso] + both(sl)
    top = mk.mk(nm + '_top', S['_top_parts'], M['top'], voxel=.006, smooth=3, tris=T['top'], rig=('torso',))
    # 캥거루 주머니(앞배)
    tb = bvh_of([top])
    mk.mk(nm + '_pocket', [radial_patch(tb, np.linspace(.685, .60, 6), lambda z: 30 + 12 * (.685 - z) / .085, 9, .0005, .007, smooth=1)], M['top'], tris=None, rig=('torso',))
    # 모자(등으로 넘긴): 목 둘레 테 + 등 위 주머니
    by = S['torso'][5][3] + S['torso'][5][2]
    roll = ring_loft(0, .012, lambda az: .972 + .012 * (1 - math.cos(D(az))) / 2, lambda az: .058 + .010 * (1 - math.cos(D(az))) / 2, 16, 344,
                     lambda az: .017 + .012 * (1 - math.cos(D(az))) / 2, lambda az: .017 + .010 * (1 - math.cos(D(az))) / 2, n=26, e=2.2)
    pouch = [ell((0, by + .014, .930), (.074, .030, .052), RX(D(8))), ell((0, by + .017, .898), (.052, .026, .040))]
    mk.mk(nm + '_hood', [roll] + pouch, M['top'], voxel=.005, smooth=3, tris=T['hood'], rig=('rigid', 'chest'))
    # 조임 끈
    for sgn in (1, -1):
        cord = loft([(sgn * .021, -.052, .968, .0042, .0042), (sgn * .026, -.074, .945, .0042, .0042), (sgn * .029, -.086, .915, .0042, .0042), (sgn * .030, -.092, .885, .0042, .0042)],
                    sub=2, seg=6, cap0=.5, cap1=.5, hint=(1, 0, 0), ncap=1)
        mk.mk(nm + '_cord', [cord, ell((sgn * .030, -.093, .879), (.0065, .0065, .009), seg=6, rings=4)], M['cord'], tris=None, rig=('rigid', 'chest'))
    # 가방
    yb = by + .050
    bag = loft([(0, yb + .002, .640, .086, .044, 3.2), (0, yb + .003, .668, .097, .052, 3.2), (0, yb + .003, .760, .100, .054, 3.2),
                (0, yb, .835, .095, .050, 3.0), (0, yb - .003, .868, .082, .042, 2.8)], sub=3, seg=24, cap0=.5, cap1=.75, hint=(0, 1, 0))
    mk.mk(nm + '_bag', [bag], M['bag'], tris=T['bag'], rig=('rigid', 'chest'))
    pocket = loft([(0, yb + .047, .662, .064, .017, 3.2), (0, yb + .050, .690, .073, .024, 3.2), (0, yb + .050, .752, .073, .024, 3.2), (0, yb + .047, .778, .064, .017, 3.2)],
                  sub=2, seg=18, cap0=.6, cap1=.6, hint=(0, 1, 0))
    handle = loft([(-.026, yb - .012, .872, .0065, .0065), (-.022, yb - .012, .905, .0065, .0065), (0, yb - .012, .914, .0065, .0065),
                   (.022, yb - .012, .905, .0065, .0065), (.026, yb - .012, .872, .0065, .0065)], sub=3, seg=6, cap0=.3, cap1=.3, hint=(0, 1, 0))
    mk.mk(nm + '_bagtrim', [pocket, handle], M['bagtrim'], tris=400, rig=('rigid', 'chest'))
    # 멜빵
    xs = .090; straps = []
    for sgn in (1, -1):
        pts = []; ns = []
        for ph in np.linspace(38, 205, 17):
            d = np.array([0, math.cos(D(ph)), math.sin(D(ph))]); o = np.array([sgn * xs, .0, .835]) + d * .5
            hit = tb.ray_cast(Vector(o), Vector(-d))
            if hit[0] is None: continue
            pts.append(np.array(hit[0])); ns.append(d)
        pts = np.array(pts); ns = np.array(ns)
        for _ in range(2): pts[1:-1] = (pts[:-2] + 2 * pts[1:-1] + pts[2:]) / 4
        straps.append(ribbon(pts + ns * .006, ns, .027, .009, seg=6))
        low, ln = wrap_path(tb, [pts[-1] + np.array([0, 0, .004]), (sgn * .123, -.035, .765), (sgn * .118, .05, .715), (sgn * .086, .105, .680)], .0045, sub=4)
        straps.append(ribbon(low, ln, .022, .007, seg=6))
    mk.mk(nm + '_straps', straps, M['bagtrim'], tris=None, rig=('rigid_fn', 'strap'))
    # 배지(둥근 바탕 + 별)
    ybf = yb + .054; bz = .822
    disc = loft([(0, ybf - .006, bz, .027, .027), (0, ybf + .0035, bz, .027, .027)], sub=1, seg=16, cap0=.1, cap1=.25, hint=(0, 0, 1), ncap=2)
    mk.mk(nm + '_badgebg', [disc], M['badgebg'], tris=None, rig=('rigid', 'chest'))
    star = [(.0, .0)] * 0
    pts = []
    for i in range(10):
        r = .0195 if i % 2 == 0 else .0085; a_ = math.pi / 2 + i * math.pi / 5
        pts.append((r * math.cos(a_), bz + r * math.sin(a_)))
    mk.mk(nm + '_badge', [prism(pts, ybf + .006, ybf + .0125)], M['badge'], flat=True, rig=('rigid', 'chest'))
    # 머리카락: 도톰한 단발(뒤·옆 겹겹이, 앞머리 가닥)
    hl = hairline_fn([(0, 36), (35, 33), (58, 24), (76, 6), (90, -10), (106, -18), (126, -38), (180, -46)])
    def th(az, el): return .020 + .008 * (1 - math.cos(D(az))) / 2 + .004 * sstep(20, 70, el)
    parts = [hair_cap(H, hl, th, edge=.7)]
    rng = random.Random(11)
    for i, az in enumerate((70, 94, 118, 142, 166, -70, -94, -118, -142, -166, 180)):       # 아래 겹: 목덜미까지
        j = rng.uniform(-3, 3); sw = rng.uniform(3, 7) * (1 if az > 0 else -1) * (-1 if abs(az) > 90 else 1); u = .004 * (i % 2)
        end = -50 if abs(az) > 110 else (-38 if abs(az) > 85 else -28)
        parts.append(lock(H, [(az + j, 70, .016, .034, .016), (az + j, 36, .027 + u, .054, .026), (az + j + sw * .3, 2, .032 + u, .056, .028),
                              (az + j + sw * .7, end * .62, .032 + u, .052, .026), (az + j + sw, end, .034 + u, .036, .015)]))
    for i, az in enumerate((58, 84, 108, 132, 156, -58, -84, -108, -132, -156, 178)):  # 위 겹: 짧게 덮는 가닥
        j = rng.uniform(-3, 3); sw = rng.uniform(4, 8) * (-1 if az > 0 else 1); u = .004 * ((i + 1) % 2)
        parts.append(lock(H, [(az + j, 80, .018, .032, .016), (az + j, 50, .034 + u, .052, .024), (az + j + sw * .5, 20, .041 + u, .054, .024), (az + j + sw, -6, .040 + u, .036, .014)]))
    for i, (az, tip) in enumerate(((-52, 15), (-28, 18), (-4, 17), (20, 19), (44, 15))):   # 앞머리(한쪽으로 살짝 쓸림)
        u = .003 * (i % 2)
        parts.append(lock(H, [(az * .5, 82, .017, .030, .016), (az, 60, .027 + u, .048, .024), (az + 4, 42, .028 + u, .050, .022), (az + 8, tip + 9, .022 + u, .046, .016), (az + 10, tip, .014 + u, .032, .009)]))
    for sgn in (1, -1):                                             # 귀 앞 옆머리
        parts.append(lock(H, [(sgn * 58, 70, .018, .030, .016), (sgn * 65, 40, .027, .048, .022), (sgn * 72, 12, .026, .046, .020), (sgn * 76, -14, .020, .032, .011)]))
    mk.mk(nm + '_hair', parts, M['hair'], voxel=.004, smooth=3, tris=T['hair'], rig=('rigid', 'head'), cullfn=hair_cull(H))


# ───────────────────────── 점원
def build_clerk(S, mk):
    nm = 'clerk'; M = S['M']; H = S['H']; T = S['tris']
    build_body(S, mk)
    torso = torso_part(S['torso'], e=2.4, cap0=-.4, cap1=.5)
    sl = sleeve_part(S)
    S['_top_parts'] = [torso] + both(sl)
    top = mk.mk(nm + '_top', S['_top_parts'], M['top'], voxel=.006, smooth=3, tris=T['top'], rig=('torso',))
    nz = S['neck_z']
    collar = ring_loft(0, .008, lambda az: nz + .012 + .012 * (1 - math.cos(D(az))) / 2 - .004 * max(0, math.cos(D(az))) ** 4,
                       lambda az: S['neck_r'] + .016, 14, 346, lambda az: .0075, lambda az: .017 + .010 * max(0, math.cos(D(az))) ** 3, n=28, e=2.6)
    mk.mk(nm + '_collar', [collar], M['top'], tris=T['collar'], rig=('rigid', 'chest'))
    body = bvh_of([top, S['_bottom_ob']])
    # 앞치마: 가슴받이 + 치마 한 장
    zt, zw, zb = S['apron']
    zs = np.concatenate([np.linspace(zt, zw, 9), np.linspace(zw, zb, 11)[1:]])
    def theta(z):
        if z >= zw:
            t = (zt - z) / (zt - zw); return 33 + 47 * t ** 2.6
        return 80 + 4 * sstep(zw, zb, z)
    ap = mk.mk(nm + '_apron', [radial_patch(body, zs, theta, 19, .007, .007, hang_below=S['hip_z'] + .03, flare=.035, smooth=2)], M['apron'], rig=('apron',))
    apb = bvh_of([ap])
    zp = zw - .10
    mk.mk(nm + '_apronpocket', [radial_patch(apb, np.linspace(zp, zp - .15, 6), lambda z: 34, 9, .0005, .006, smooth=0)], M['aprontrim'], rig=('apron',))
    # 목끈
    tbv = bvh_of([top])
    straps = []
    cz = math.cos(D(33)); r_top = .0
    hit = body.ray_cast(Vector((.8 * math.sin(D(31)), -.8 * math.cos(D(31)), zt)), Vector((-math.sin(D(31)), math.cos(D(31)), 0)))
    r_top = .8 - hit[3]; p0 = np.array([r_top * math.sin(D(29)), -r_top * math.cos(D(29)), zt - .012])
    for sgn in (1, -1):
        ctrl = [p0 * np.array([sgn, 1, 1]), (sgn * (S['neck_r'] + .030), -.045, nz - .028), (sgn * (S['neck_r'] + .028), .012, nz - .006), (sgn * .030, S['neck_r'] + .034, nz - .006), (0, S['neck_r'] + .040, nz - .004)]
        P, N = wrap_path(tbv, ctrl, .0055, sub=4)
        straps.append(ribbon(P, N, .024, .007, seg=6))
    # 허리끈 + 뒤 리본
    zt2 = zw - .012
    straps.append(radial_patch(body, [zt2 + .013, zt2 - .013], lambda z: 100, 22, .004, .006, center=180, smooth=1))
    mk.mk(nm + '_aprontie', straps, M['aprontrim'], rig=('auto',))
    hit = body.ray_cast(Vector((0, .8, zt2)), Vector((0, -1, 0))); yb = .8 - hit[3] + .012
    bow = [ell((0, yb + .004, zt2), (.012, .010, .013))]
    for sgn in (1, -1):
        bow.append(ell((sgn * .040, yb + .002, zt2 + .006), (.034, .009, .017), RY(D(-sgn * 16)), seg=12, rings=8))
        bow.append(loft([(sgn * .006, yb + .002, zt2 - .006, .010, .004, 3), (sgn * .020, yb + .010, zt2 - .06, .011, .004, 3), (sgn * .030, yb + .012, zt2 - .12, .012, .004, 3)],
                        sub=3, seg=8, cap0=.4, cap1=.4, hint=(0, 1, 0)))
    mk.mk(nm + '_bow', bow, M['aprontrim'], voxel=.003, smooth=1, tris=T['bow'], rig=('rigid', 'spine'))
    # 머리카락: 뒤로 빗어 낮게 묶은 머리
    hl = hairline_fn([(0, 37), (40, 34), (64, 25), (79, 14), (92, 12), (106, 2), (124, -24), (180, -36)])
    def th(az, el): return .010 + .005 * sstep(10, 60, el) + .003 * (1 - math.cos(D(az))) / 2
    parts = [hair_cap(H, hl, th, edge=.6)]
    anchor = (180, -14)
    for a0, e0 in ((-52, 33), (-28, 39), (-4, 42), (20, 41), (44, 36), (66, 25), (-72, 22), (84, 14), (-88, 14), (112, 0), (-112, 0), (138, -20), (-138, -20)):
        parts.append(arc_lock(H, (a0, e0), anchor, [.009, .014, .015, .012], [.034, .062, .06, .04], [.012, .015, .015, .013], n=6))
    for b_, lifts in (((34, 27), [.012, .022, .020, .010]), ((58, 15), [.012, .021, .018, .009])):       # 옆으로 넘긴 앞머리
        parts.append(arc_lock(H, (-30, 62), b_, lifts, [.03, .05, .046, .016], [.014, .02, .018, .008], n=6))
    parts.append(arc_lock(H, (-34, 60), (-70, 12), [.012, .020, .017, .009], [.03, .044, .04, .015], [.014, .018, .016, .008], n=6))
    P0 = head_pt(H, 180, -14, .008)
    tail = loft([(P0[0], P0[1] - .01, P0[2] + .005, .024, .024), (0, P0[1] + .030, P0[2] - .012, .033, .030), (0, P0[1] + .048, P0[2] - .085, .036, .031),
                 (0, P0[1] + .044, P0[2] - .165, .028, .025), (0, P0[1] + .034, P0[2] - .225, .011, .010)], sub=4, seg=12, cap0=.6, cap1=.9, hint=(1, 0, 0))
    parts.append(tail)
    mk.mk(nm + '_hair', parts, M['hair'], voxel=.004, smooth=3, tris=T['hair'], rig=('rigid', 'head'), cullfn=hair_cull(H))
    mk.mk(nm + '_hairtie', [ell((0, P0[1] + .022, P0[2] - .006), (.030, .013, .029), RX(D(-35)), seg=10, rings=6)], M['apron'], rig=('rigid', 'head'))


# ───────────────────────── 손님
def build_customer(S, mk):
    nm = 'customer'; M = S['M']; H = S['H']; T = S['tris']
    build_body(S, mk)
    inner = torso_part(S['torso'], e=2.4, cap0=.2, cap1=.5)
    mk.mk(nm + '_top', [inner], M['top'], voxel=.007, smooth=3, tris=T['top'], rig=('torso',))
    g = .016
    jsec = [(S['jhem'], S['torso'][0][1] + g - .012, S['torso'][0][2] + g - .010, S['torso'][0][3]), (S['jhem'] + .035, S['torso'][0][1] + g + .004, S['torso'][0][2] + g + .004, S['torso'][0][3])]
    jsec += [(z, rx + g, ry + g, cy) for (z, rx, ry, cy) in S['torso'][1:-1]]
    jsec += [(S['torso'][-1][0] + .004, S['torso'][-1][1] + g, S['torso'][-1][2] + g, S['torso'][-1][3])]
    jt = raw_obj('jt', torso_part(jsec, e=2.5, cap0=-.4, cap1=.4)); fix_normals(jt)
    nz = S['neck_z']
    zc = S['torso'][3][0]
    wedge = raw_obj('wedge', prism([(-.016, S['jhem'] - .1), (.016, S['jhem'] - .1), (.024, zc - .06), (.040, zc + .09), (.085, nz + .05), (-.085, nz + .05), (-.040, zc + .09), (-.024, zc - .06)], -.6, -.035)); fix_normals(wedge)
    bm_ = jt.modifiers.new('b', 'BOOLEAN'); bm_.operation = 'DIFFERENCE'; bm_.object = wedge; bm_.solver = 'EXACT'
    apply_mods(jt)
    jpart = (np.array([v.co[:] for v in jt.data.vertices]), [tuple(p.vertices) for p in jt.data.polygons])
    bpy.data.objects.remove(jt); bpy.data.objects.remove(wedge)
    sl = sleeve_part(S)
    S['_top_parts'] = [torso_part(jsec, e=2.5, cap0=-.4, cap1=.4)] + both(sl)
    mk.mk(nm + '_jacket', [jpart] + both(sl), M['jacket'], voxel=.006, smooth=3, tris=T['jacket'], rig=('torso',))
    collar = ring_loft(0, .010, lambda az: nz + .010 + .016 * (1 - math.cos(D(az))) / 2, lambda az: S['neck_r'] + .028 + .006 * max(0, math.cos(D(az))),
                       27, 333, lambda az: .009, lambda az: .024 + .006 * max(0, math.cos(D(az))) ** 2, n=28, e=2.6)
    mk.mk(nm + '_collar', [collar], M['jacket'], tris=T['collar'], rig=('rigid', 'chest'))
    # 머리카락: 짧고 옆 가르마, 위는 넘긴 결
    hl = hairline_fn([(0, 41), (40, 39), (60, 30), (72, 12), (82, -6), (90, 4), (98, 10), (110, -2), (128, -26), (180, -33)])
    def th(az, el): return .010 + .012 * sstep(18, 55, el)
    parts = [hair_cap(H, hl, th, edge=.8)]
    for a_, b_, lf in (((44, 52), (-44, 37), [.014, .032, .038, .026]), ((60, 60), (-64, 40), [.013, .029, .031, .016]), ((84, 66), (-90, 42), [.012, .026, .027, .013]),
                       ((110, 66), (-118, 40), [.012, .025, .025, .012]), ((138, 62), (-148, 36), [.012, .023, .023, .011]), ((168, 60), (176, 16), [.012, .023, .021, .011])):
        parts.append(arc_lock(H, a_, b_, lf, [.034, .06, .058, .034], [.016, .024, .022, .013], n=6))
    parts.append(arc_lock(H, (30, 58), (-6, 36), [.014, .030, .034, .024], [.03, .054, .052, .032], [.016, .024, .022, .012], n=6))      # 앞머리 숱
    parts.append(arc_lock(H, (44, 46), (34, 34), [.012, .022, .016], [.03, .04, .026], [.014, .018, .010], n=4))
    for az, e1 in ((58, 12), (76, -2), (-74, -2), (104, 2), (-104, 2), (128, -20), (-130, -20), (152, -28), (-154, -28), (180, -29)):       # 옆 · 뒤 결
        e0 = 44 if az > 0 else 30
        parts.append(arc_lock(H, (az - (6 if az > 0 else -6), e0), (az, e1), [.010, .014, .010], [.03, .05, .034], [.012, .014, .009], n=5))
    mk.mk(nm + '_hair', parts, M['hair'], voxel=.004, smooth=3, tris=T['hair'], rig=('rigid', 'head'), cullfn=hair_cull(H))


# ───────────────────────── 뼈대 · 무게
def make_armature(S):
    nm = S['name']
    ad = bpy.data.armatures.new(nm + '_rig'); arm = bpy.data.objects.new(nm, ad); COL.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    sh = np.array(S['sh'], float); el = S['_elbow']; wr = S['_wrist']; tip = wr + S['_a'] * S['hand'] * .9
    hip, knee, ank = S['hip'], S['knee'], S['ankle']
    toe = np.array([ank[0], ank[1] + S['shoe']['heel'] - S['shoe']['len'] * .8, .02])
    y = .004
    J = {'hips': ((0, y, S['hip_z'] + .02), (0, y, S['waist_z'])), 'spine': ((0, y, S['waist_z']), (0, y, S['chest_z'])),
         'chest': ((0, y, S['chest_z']), (0, y, S['neck_z'])), 'neck': ((0, y, S['neck_z']), (0, y, S['headb_z'])),
         'head': ((0, y, S['headb_z']), (0, y, S['top_z'])),
         'shoulder.L': ((.022, y, S['neck_z'] - .035), tuple(sh)), 'upperarm.L': (tuple(sh), tuple(el)), 'forearm.L': (tuple(el), tuple(wr)), 'hand.L': (tuple(wr), tuple(tip)),
         'thigh.L': (tuple(hip), tuple(knee)), 'shin.L': (tuple(knee), tuple(ank)), 'foot.L': (tuple(ank), tuple(toe))}
    for b in list(J):
        if b.endswith('.L'):
            h, t = J[b]; J[b[:-2] + '.R'] = ((-h[0], h[1], h[2]), (-t[0], t[1], t[2]))
    for b in BONES:
        eb = ad.edit_bones.new(b); eb.head = J[b][0]; eb.tail = J[b][1]
    for b, p in PARENT.items():
        ad.edit_bones[b].parent = ad.edit_bones[p]; ad.edit_bones[b].use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    S['_J'] = {b: (np.array(J[b][0], float), np.array(J[b][1], float)) for b in BONES}
    S['_R'] = {b: np.array(ad.bones[b].matrix_local.to_3x3()) for b in BONES}
    return arm

def proxy_weights(S, arm):
    """몸 전체를 한 덩이로 녹인 대역에 자동 무게(bone heat)를 구해, 점과 무게 표로 돌려준다."""
    parts = S['_top_parts'] + S['_bottom_parts'] + S['_head_parts'] + S['_hand_parts'] + S['_shoe_parts']
    ob = raw_obj('proxy', merge(parts))
    m = ob.modifiers.new('rm', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .011; m.adaptivity = 0
    m = ob.modifiers.new('sm', 'SMOOTH'); m.factor = .5; m.iterations = 2
    apply_mods(ob)
    for o in bpy.context.view_layer.objects: o.select_set(False)
    ob.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    n = len(ob.data.vertices); W = np.zeros((n, len(BONES))); gi = {g.index: BI[g.name] for g in ob.vertex_groups if g.name in BI}
    for v in ob.data.vertices:
        for g in v.groups:
            if g.group in gi: W[v.index, gi[g.group]] = g.weight
    P = np.array([v.co[:] for v in ob.data.vertices])
    bad = int((W.sum(1) < 1e-6).sum())
    print('[%s] proxy verts %d · unweighted %d' % (S['name'], n, bad))
    if bad > n * .5: raise RuntimeError('bone heat failed')
    # 반대쪽 뼈가 섞이지 않게
    for b in BONES:
        if b.endswith('.L'): W[P[:, 0] < -.02, BI[b]] = 0
        if b.endswith('.R'): W[P[:, 0] > .02, BI[b]] = 0
    # 머리·손·발은 통째로
    hz = S['H']['c'][2] - S['H']['r'][2] * .78
    s = W.sum(1); ok = s > 1e-6
    W[ok] /= s[ok][:, None]
    bpy.data.objects.remove(ob)
    kd = KDTree(int(ok.sum())); idx = np.nonzero(ok)[0]
    for k, i in enumerate(idx): kd.insert(P[i], k)
    kd.balance()
    return kd, W[idx]

def assign_weights(S, arm, mk, kd, PW):
    nb = len(BONES); H = S['H']
    chin = H['c'][2] - H['r'][2]
    for ob, rig in mk.objs:
        co = np.array([v.co[:] for v in ob.data.vertices]); n = len(co); W = np.zeros((n, nb))
        kind = rig[0]
        if kind == 'rigid':
            W[:, BI[rig[1]]] = 1
        else:
            for i in range(n):
                acc = np.zeros(nb)
                for (p, k, d) in kd.find_n(co[i], 5): acc += PW[k] / (d + .004) ** 2
                W[i] = acc / acc.sum()
            if kind == 'head':
                t = np.clip((co[:, 2] - (chin - .012)) / .03, 0, 1); t = t * t * (3 - 2 * t)
                # 턱 위쪽 · 얼굴 앞쪽은 온전히 머리뼈
                Wh = np.zeros((n, nb)); Wh[:, BI['head']] = 1
                W = W * (1 - t[:, None]) + Wh * t[:, None]
            elif kind == 'torso':      # 옷자락은 다리를 반만 따라간다(찢어지지 않게)
                for b in ('thigh.L', 'thigh.R', 'shin.L', 'shin.R'):
                    W[:, BI['hips']] += W[:, BI[b]] * .6; W[:, BI[b]] *= .4
            elif kind == 'apron':
                for b in ('thigh.L', 'thigh.R', 'shin.L', 'shin.R'):
                    W[:, BI['hips']] += W[:, BI[b]]; W[:, BI[b]] = 0
                for b in ('upperarm.L', 'upperarm.R', 'shoulder.L', 'shoulder.R', 'forearm.L', 'forearm.R'):
                    W[:, BI['chest']] += W[:, BI[b]]; W[:, BI[b]] = 0
            elif kind == 'rigid_fn':
                for b in BONES:
                    if b not in ('chest', 'spine', 'hips'):
                        W[:, BI['chest']] += W[:, BI[b]]; W[:, BI[b]] = 0
        # 넷까지만
        order = np.argsort(-W, axis=1)
        for i in range(n): W[i, order[i, 4:]] = 0
        W[W < .01] = 0; W /= W.sum(1)[:, None]
        vgs = [ob.vertex_groups.new(name=b) for b in BONES]
        for i in range(n):
            for j in np.nonzero(W[i])[0]: vgs[j].add([i], float(W[i, j]), 'REPLACE')

def join_all(S, arm, mk):
    obs = [o for o, _ in mk.objs]
    for o in bpy.context.view_layer.objects: o.select_set(False)
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    with bpy.context.temp_override(active_object=obs[0], object=obs[0], selected_objects=obs, selected_editable_objects=obs):
        bpy.ops.object.join()
    ob = obs[0]; ob.name = S['name'] + '_mesh'; ob.data.name = S['name'] + '_mesh'
    ob.parent = arm
    m = ob.modifiers.new('Armature', 'ARMATURE'); m.object = arm
    return ob


# ───────────────────────── 움직임
def arm_pose(S, side, lower, swing=0., inward=0., flex=0., twist=0., hbend=0.):
    a = S['_a']; n = nrm(np.cross([0, 1, 0], a))
    U = RZ(-inward) @ RX(swing) @ RY(lower); F = RA(n, flex); Hh = RA(n, hbend) @ RA(a, twist)
    if side == 'R': U, F, Hh = mir(U), mir(F), mir(Hh)
    return {'upperarm.' + side: U, 'forearm.' + side: F, 'hand.' + side: Hh}

def leg_chain(S, side, Gh, loc, th, kn, ft):
    """다리 FK — 발바닥 세 점의 높이."""
    J = S['_J']; hh = J['hips'][0]; sx = 1 if side == 'L' else -1
    hip = J['thigh.' + side][0]; knee = J['shin.' + side][0]; ank = J['foot.' + side][0]
    Gt = Gh @ RX(th); Gs = Gt @ RX(kn); Gf = Gs @ RX(ft)
    p_h = hh + Gh @ (hip - hh) + loc; p_k = p_h + Gt @ (knee - hip); p_a = p_k + Gs @ (ank - knee)
    hy = ank[1] + S['shoe']['heel']; Ln = S['shoe']['len']
    zs = []
    for py in (hy - .01, hy - Ln * .7, hy - Ln * .97):
        zs.append((p_a + Gf @ (np.array([ank[0], py, 0.]) - ank))[2])
    return min(zs)

def stand_shift(S, dx):
    """골반을 옆으로 dx 옮기고 두 발은 제자리에 두는 다리 각."""
    Lg = S['hip_z'] - S['ankle_z']; a = math.asin(max(-1, min(1, dx / Lg)))
    return {'thigh.L': RY(a), 'thigh.R': RY(a), 'foot.L': RY(-a), 'foot.R': RY(-a)}, np.array([dx, 0, -Lg * (1 - math.cos(a))])

def breathe(P, br, amt=1.0):
    P['spine'] = P.get('spine', np.eye(3)) @ RX(D(-.7 * amt) * br)
    P['chest'] = P.get('chest', np.eye(3)) @ RX(D(-.9 * amt) * br)
    P['neck'] = P.get('neck', np.eye(3)) @ RX(D(.9 * amt) * br)
    P['head'] = P.get('head', np.eye(3)) @ RX(D(.6 * amt) * br)
    lift = D(1.6 * amt) * (.5 + .5 * br)
    P['shoulder.L'] = RY(-lift); P['shoulder.R'] = RY(lift)

def kid_idle(S):
    hang = D(90 - 11 - S['arm_deg'])
    def f(ph):
        t = math.tau * ph; br = math.sin(t); sw = math.sin(t + 1.2)
        P, loc = stand_shift(S, .006 * sw)
        P['hips'] = RY(D(.5) * sw)
        P['spine'] = RY(D(-.7) * sw); breathe(P, br, 1.1)
        P['head'] = P['head'] @ RZ(D(1.6) * math.sin(t + 2.4)) @ RY(D(.8) * sw)
        P.update(arm_pose(S, 'L', hang - D(.7) * br, swing=D(2 + .8 * sw), flex=D(11 + 1.2 * br), twist=D(8)))
        P.update(arm_pose(S, 'R', hang - D(.7) * br, swing=D(1 - .8 * sw), flex=D(12 + 1.2 * br), twist=D(8)))
        P['loc'] = loc
        return P
    return f

def walk(S, A=25, K=55, B=20, yaw=5, a0=3, lean=3, bounce=1.0, out=10):
    hang = D(90 - out - S['arm_deg'])
    def legang(p):
        th = -(D(a0) + D(A) * math.sin(p))
        kn = D(5) + D(K) * max(0., math.cos(p + .6)) ** 2
        s = math.sin(p); W = (-D(9) * s) if s > 0 else (-D(24) * s)
        return th, kn, W - th - kn
    def hipsG(p):
        return RZ(-D(yaw) * math.sin(p)) @ RY(D(2.2) * math.cos(p)) @ RX(D(lean))
    N = 96; zt = []
    for i in range(N):
        p = math.tau * i / N; Gh = hipsG(p); loc = np.array([-.010 * math.cos(p), 0, 0])
        zt.append(min(leg_chain(S, 'L', Gh, loc, *legang(p)), leg_chain(S, 'R', Gh, loc, *legang(p + math.pi))))
    zt = np.array(zt)
    for _ in range(3): zt = (np.roll(zt, 1) + 2 * zt + np.roll(zt, -1)) / 4
    def f(ph):
        p = math.tau * ph; s = math.sin(p); c = math.cos(p)
        P = {'hips': hipsG(p)}
        x = ph * N; i0 = int(math.floor(x)) % N; fz = zt[i0] + (zt[(i0 + 1) % N] - zt[i0]) * (x - math.floor(x))
        P['loc'] = np.array([-.010 * c, 0, -fz * bounce + (1 - bounce) * (-zt.mean())])
        for side, pp in (('L', p), ('R', p + math.pi)):
            th, kn, ft = legang(pp)
            P['thigh.' + side] = RX(th); P['shin.' + side] = RX(kn); P['foot.' + side] = RX(ft)
        P['spine'] = RZ(D(yaw * .9) * s) @ RY(-D(1.8) * c) @ RX(D(1))
        P['chest'] = RZ(D(yaw * .9) * s) @ RY(-D(.8) * c)
        P['neck'] = RZ(-D(yaw * .45) * s) @ RX(-D(lean * .5))
        P['head'] = RZ(-D(yaw * .35) * s) @ RX(-D(lean * .5) + D(1.2) * math.cos(2 * p))
        P.update(arm_pose(S, 'L', hang, swing=D(B) * s + D(2), flex=D(20) - D(14) * s, twist=D(8)))
        P.update(arm_pose(S, 'R', hang, swing=-D(B) * s + D(2), flex=D(20) + D(14) * s, twist=D(8)))
        return P
    return f

def clerk_idle(S):
    hang = D(90 - 14 - S['arm_deg'])
    def f(ph):
        t = math.tau * ph; br = math.sin(t); sw = math.sin(t + .8)
        P, loc = stand_shift(S, .004 * sw)
        breathe(P, br, 1.0)
        P['neck'] = P['neck'] @ RX(D(5))
        P['head'] = P['head'] @ RX(D(8) + D(1.2) * math.sin(t + 2.)) @ RZ(D(1.5) * math.sin(t + .5))
        comp = D(1.6) * br          # 가슴이 들릴 때 손은 계산대에 그대로
        for sd, ph2 in (('L', 0.), ('R', .6)):
            P.update(arm_pose(S, sd, hang + D(2), swing=-D(7) + comp * .5, inward=D(27), flex=D(50) + comp * .4, twist=D(80), hbend=D(30)))
        P['loc'] = loc
        return P
    return f

def customer_idle(S):
    hang = D(90 - 10 - S['arm_deg'])
    def f(ph):
        t = math.tau * ph; br = math.sin(t); g = math.tanh(2.4 * math.sin(t + .3)) / math.tanh(2.4)
        g2 = math.tanh(2.4 * math.sin(t - .15)) / math.tanh(2.4)
        P, loc = stand_shift(S, .012 + .004 * math.sin(t + 1.))
        P['hips'] = RY(D(1.2))
        P['spine'] = RY(D(-1.0)) @ RX(D(1.5)); breathe(P, br, 1.0)
        P['neck'] = P['neck'] @ RX(D(2.5 + 3.5 * g)) @ RY(D(2.5))
        P['head'] = P['head'] @ RX(D(3 + 6 * g)) @ RY(D(4.5)) @ RZ(D(3.5 + 2 * math.sin(t + 1.9)))
        P.update(arm_pose(S, 'L', hang, swing=D(3), flex=D(10 + br), twist=D(8)))
        P.update(arm_pose(S, 'R', hang - D(2), swing=-D(13 + 2 * g2), inward=D(12), flex=D(100 - 8 * g2), twist=D(55), hbend=D(-14)))
        P['loc'] = loc
        return P
    return f

def test_pose(S):
    hang = D(90 - 12 - S['arm_deg'])
    def f(ph):
        P = {}
        P.update(arm_pose(S, 'L', -D(45), flex=D(95)))                    # 왼팔 들어 올려 굽힘
        P.update(arm_pose(S, 'R', hang, swing=-D(55), flex=D(100)))       # 오른팔 내리고 앞으로 굽힘
        P['thigh.L'] = RX(-D(70)); P['shin.L'] = RX(D(95)); P['foot.L'] = RX(-D(15))
        P['thigh.R'] = RX(D(18)); P['shin.R'] = RX(D(25))
        P['spine'] = RX(D(8)); P['head'] = RZ(D(30)) @ RX(D(10))
        P['loc'] = np.zeros(3)
        return P
    return f

def bake(S, arm, name, nframes, posefn):
    R = S['_R']
    act = bpy.data.actions.new(name)
    if arm.animation_data is None: arm.animation_data_create()
    arm.animation_data.action = act
    prev = {}
    for pb in arm.pose.bones: pb.rotation_mode = 'QUATERNION'
    for fr in range(nframes + 1):
        P = posefn((fr % nframes) / nframes)
        for b in BONES:
            pb = arm.pose.bones[b]; L = P.get(b)
            B = np.eye(3) if L is None else R[b].T @ L @ R[b]
            q = Matrix(B.tolist()).to_quaternion()
            if b in prev and prev[b].dot(q) < 0: q.negate()
            prev[b] = q.copy(); pb.rotation_quaternion = q
            pb.keyframe_insert('rotation_quaternion', frame=fr)
        pb = arm.pose.bones['hips']; loc = P.get('loc', np.zeros(3))
        pb.location = Vector((R['hips'].T @ loc).tolist()); pb.keyframe_insert('location', frame=fr)
    tr = arm.animation_data.nla_tracks.new(); tr.name = name
    st = tr.strips.new(name, 0, act); st.name = name
    try:
        if getattr(st, 'action_slot', None) is None and len(act.slots): st.action_slot = act.slots[0]
    except Exception as e: print('slot', e)
    arm.animation_data.action = None
    for pb in arm.pose.bones:
        pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0)
    return act


# ───────────────────────── 사람 셋의 치수
def mats_for(nm, cols, extra=()):
    R = {'skin': .55, 'hair': .5, 'top': .85, 'bottom': .85, 'shoes': .8, 'sole': .7, 'eye': .3, 'shine': .25, 'brow': .6, 'mouth': .6}
    M = {}
    for k, hx in cols.items(): M[k] = mat(nm + '_' + k, hx, R.get(k, .85))
    return M

KID = dict(name='kid', arm_deg=40,
    ankle_z=.055, knee_z=.30, hip_z=.565, hip_x=.062, waist_z=.68, chest_z=.80, neck_z=.955, headb_z=1.005, top_z=1.225,
    sh=(.112, .004, .890), ua=.172, fa=.158, hand=.108, neck_r=.036, ear=.95,
    H=dict(c=(0, -.004, 1.112), r=(.098, .106, .113), jaw=.13, cheek=.09, flat=.08, nape=.22, chinfwd=.13),
    face=dict(eye_z=-.017, eye_x=.036, eye_w=.0086, eye_h=.0118, lid=.72, brow_x=.037, brow_dz=.027, brow_w=.0125, brow_h=.0027, brow_rot=4, brow_arch=.002,
              nose_el=-21, nose_r=(.0085, .009, .0075), mouth_z=-.064, mouth_w=.015, mouth_h=.0028, smile=.0032),
    torso=[(.535, .116, .091, .005), (.560, .124, .098, .005), (.600, .127, .100, .004), (.700, .122, .096, .0), (.820, .122, .092, .0),
           (.895, .118, .085, .003), (.943, .086, .070, .005), (.972, .052, .050, .006)],
    sleeve=[(-.02, .046), (.04, .052), (.172, .046), (.288, .042), (.316, .036), (.324, .039), (.347, .039)],
    hips=[(.505, .086, .080, .008), (.545, .108, .092, .008), (.60, .108, .090, .006), (.66, .100, .085, .004)],
    leg=[(.060, .006, .575, .053, .060), (.062, .006, .480, .056, .061), (.065, .002, .300, .051, .053), (.067, .008, .120, .048, .050), (.068, .010, .074, .049, .051)],
    shoe=dict(len=.195, w=.042, heel=.056, sole=.022),
    tris=dict(head=1300, hair=2500, hand=420, bottom=1300, shoe=380, sole=200, top=2200, hood=620, bag=520),
    cols=dict(skin='#EFC7A6', hair='#3B2A21', top='#D7A546', bottom='#56667A', shoes='#7397AE', sole='#EEE9DF', eye='#231A17', shine='#FFFFFF', brow='#33241D', mouth='#B8695D',
              bag='#2B3A5E', bagtrim='#42557F', badgebg='#F5ECD9', badge='#F2B22E', cord='#EFE6D2'))

CLERK = dict(name='clerk', arm_deg=40,
    ankle_z=.075, knee_z=.475, hip_z=.87, hip_x=.085, waist_z=1.03, chest_z=1.16, neck_z=1.345, headb_z=1.39, top_z=1.625,
    sh=(.148, .004, 1.275), ua=.265, fa=.235, hand=.165, neck_r=.045, ear=1.05,
    H=dict(c=(0, -.004, 1.503), r=(.094, .105, .122), jaw=.30, cheek=.04, flat=.08, nape=.25, chinfwd=.20),
    face=dict(eye_z=-.016, eye_x=.034, eye_w=.0080, eye_h=.0104, lid=.70, brow_x=.035, brow_dz=.025, brow_w=.0125, brow_h=.0024, brow_rot=4, brow_arch=.0022,
              nose_el=-24, nose_r=(.0095, .011, .012), mouth_z=-.076, mouth_w=.014, mouth_h=.0026, smile=.0034),
    torso=[(.80, .156, .110, .006), (.87, .161, .115, .006), (1.02, .138, .098, .0), (1.18, .153, .108, -.004), (1.265, .148, .098, .0),
           (1.318, .112, .08, .004), (1.352, .060, .056, .006)],
    sleeve=[(-.025, .052), (.05, .058), (.265, .049), (.44, .042), (.475, .037), (.482, .040), (.512, .040)],
    hips=[(.79, .108, .088, .008), (.84, .140, .096, .008), (.92, .140, .096, .006), (1.0, .128, .088, .003)],
    leg=[(.083, .008, .885, .073, .082), (.085, .008, .76, .075, .082), (.087, .002, .475, .061, .063), (.088, .010, .16, .054, .056), (.088, .012, .10, .055, .058)],
    shoe=dict(len=.255, w=.046, heel=.070, sole=.024), apron=(1.245, 1.03, .60),
    tris=dict(head=1400, hair=2300, hand=440, bottom=1500, shoe=400, sole=200, top=2200, collar=260, bow=320),
    cols=dict(skin='#EDC3A3', hair='#2C221D', top='#F1EDE4', bottom='#40464F', shoes='#34343A', sole='#D9D4CA', eye='#231A17', shine='#FFFFFF', brow='#2C221D', mouth='#B0665C',
              apron='#2F7F86', aprontrim='#276B72'))

CUSTOMER = dict(name='customer', arm_deg=40,
    ankle_z=.08, knee_z=.50, hip_z=.91, hip_x=.088, waist_z=1.07, chest_z=1.21, neck_z=1.405, headb_z=1.455, top_z=1.695,
    sh=(.172, .004, 1.330), ua=.28, fa=.25, hand=.178, neck_r=.053, ear=1.1,
    H=dict(c=(0, -.004, 1.57), r=(.097, .108, .125), jaw=.30, cheek=.03, flat=.08, nape=.25, chinfwd=.22),
    face=dict(eye_z=-.008, eye_x=.035, eye_w=.0072, eye_h=.0088, lid=.62, brow_x=.036, brow_dz=.024, brow_w=.0145, brow_h=.0030, brow_rot=2, brow_arch=.0016,
              nose_el=-21, nose_r=(.011, .013, .015), mouth_z=-.078, mouth_w=.0155, mouth_h=.0026, smile=.0028),
    torso=[(.84, .150, .108, .006), (.92, .155, .112, .006), (1.07, .150, .108, .0), (1.24, .168, .112, -.004), (1.325, .163, .100, .0),
           (1.378, .122, .082, .004), (1.412, .066, .060, .006)],
    jhem=.80,
    sleeve=[(-.03, .060), (.05, .066), (.28, .054), (.46, .046), (.498, .040), (.506, .0435), (.543, .0435)],
    hips=[(.83, .115, .096, .008), (.88, .150, .104, .008), (.96, .148, .102, .006), (1.04, .142, .098, .003)],
    leg=[(.086, .008, .925, .075, .084), (.088, .008, .80, .077, .084), (.090, .002, .50, .064, .066), (.091, .010, .17, .057, .059), (.091, .012, .105, .058, .061)],
    shoe=dict(len=.275, w=.050, heel=.075, sole=.026),
    tris=dict(head=1400, hair=1900, hand=440, bottom=1500, shoe=400, sole=200, top=700, jacket=2900, collar=280),
    cols=dict(skin='#E5B795', hair='#1F1A18', top='#ECE5D5', bottom='#BCAB8B', shoes='#5C4535', sole='#2B2623', eye='#231A17', shine='#FFFFFF', brow='#1F1A18', mouth='#A86158',
              jacket='#7A7D58'))

BUILD = {'kid': build_kid, 'clerk': build_clerk, 'customer': build_customer}
CLIPS = {'kid': [('kid_idle', 120, kid_idle, {}), ('kid_walk', 30, walk, dict(A=27, K=58, B=24, yaw=6, a0=3, lean=3, out=11))],
         'clerk': [('clerk_idle', 120, clerk_idle, {})],
         'customer': [('customer_idle', 150, customer_idle, {}), ('customer_walk', 33, walk, dict(A=23, K=52, B=17, yaw=4.5, a0=3, lean=2.5, out=9))]}

for S in (KID, CLERK, CUSTOMER):
    nm = S['name']
    if ONLY and nm not in ONLY: continue
    S['M'] = mats_for(nm, S['cols'])
    mk = Maker()
    BUILD[nm](S, mk)
    arm = make_armature(S)
    kd, PW = proxy_weights(S, arm)
    assign_weights(S, arm, mk, kd, PW)
    ob = join_all(S, arm, mk)
    zs = [v.co.z for v in ob.data.vertices]
    print('[%s] tris %d · verts %d · height %.3f · minz %.3f · mats %d' % (nm, ntris(ob), len(ob.data.vertices), max(zs), min(zs), len(ob.data.materials)))
    for cname, nf, fn, kw in CLIPS[nm]:
        bake(S, arm, cname, nf, fn(S, **kw))
    if TEST: bake(S, arm, nm + '_test', 2, test_pose(S))

scene.frame_start = 0; scene.frame_end = 150
for o in bpy.context.view_layer.objects: o.select_set(False)
kw = dict(filepath=os.path.join(OUT, OUTNAME), export_format='GLB', export_yup=True, export_apply=True, export_skins=True,
          export_animations=True, export_animation_mode='NLA_TRACKS', export_cameras=False, export_lights=False,
          export_materials='EXPORT', export_normals=True, export_texcoords=False, export_tangents=False,
          export_force_sampling=True, export_frame_range=False, export_anim_slide_to_zero=True,
          export_optimize_animation_size=True, export_def_bones=False, export_morph=False, use_selection=False)
props = bpy.ops.export_scene.gltf.get_rna_type().properties.keys()
kw = {k: v for k, v in kw.items() if k in props}
bpy.ops.export_scene.gltf(**kw)
p = os.path.join(OUT, OUTNAME)
print('wrote', p, os.path.getsize(p), 'bytes')
