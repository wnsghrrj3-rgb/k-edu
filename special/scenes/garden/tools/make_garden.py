"""텃밭 가꾸기 — 학교 건물 뒤 햇볕 드는 뜰 (bpy, 화면 없이 실행)
   blender -b --python special/scenes/garden/tools/make_garden.py -- special/scenes/garden/assets
   좌표: X 오른쪽 · Y 안쪽(북) · Z 위. 화단 가운데가 (0, 0.6). 도구 걸이는 왼쪽(−2.6, 1.3), 수돗가는 오른쪽(2.6, 1.3).
   만드는 것
     garden.glb   yard(땅 · 길) · school(왼쪽의 학교 벽) · fence · trees · bed(나무 틀) · soil · sign · stool · basket · rack(도구 걸이와 그림자 자리)
                  trowel · can · gloves · glove_hand · packet · sink · soap · towel · pots
                  p{0..2}_s{1..4}(방울토마토 포기 셋의 자라는 모습) · stake{0..2} · fruit{0..5} · mound/hole/seed{0..2} · weed{0,1} · ladybug · proto_tuft
     garden.json  자리(사람 · 카메라 · 고리 · 열매)
   겉 무늬(흙 · 풀 · 나무결)는 scene.js 가 계산으로 입힌다. 모든 면은 1m = UV 1 로 펼쳐 둔다.
"""
import bpy, bmesh, sys, os, math, json, random
from mathutils import Vector, Matrix, noise
from math import sin, cos, pi, radians

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = os.path.abspath(argv[0] if argv else '.')
LOOK2 = '--look' in argv and argv[argv.index('--look') + 1] == '2'      # 그림 한 단계 올리기(?look=2): garden2.glb 로 따로 뽑는다
NAME = 'garden2' if LOOK2 else 'garden'
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

# ───────────────────────── 재질
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)
MAT = {}
def mat(name, color='#cccccc', rough=0.6, metal=0.0, two=False):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(color), 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    m.use_backface_culling = not two
    MAT[name] = m; return m

mat('grass', '#6f9a4e', 0.95); mat('path', '#b7a487', 0.95); mat('soil', '#5a4130', 0.97); mat('soil_dark', '#33231a', 0.98)
mat('wood_bed', '#b58a5c', 0.78); mat('wood_bed_b', '#a67c50', 0.8); mat('wood_post', '#8f6a45', 0.8); mat('wood_rack', '#c19a6d', 0.75); mat('wood_dark', '#7b5a3c', 0.8)
mat('rack_shadow', '#8a6a48', 0.85); mat('hook', '#3d4347', 0.4, 0.9)
mat('steel', '#c9cdd0', 0.28, 1.0); mat('steel_dark', '#7d868b', 0.4, 0.9); mat('chrome', '#e6e9eb', 0.1, 1.0)
mat('trowel_handle', '#c9743a', 0.55); mat('can_body', '#7fa99b', 0.42, 0.25); mat('can_trim', '#5d8779', 0.42, 0.3); mat('can_in', '#3d5550', 0.6)
mat('glove', '#e9b949', 0.9); mat('glove_cuff', '#4f8f86', 0.9)
mat('packet', '#f3ead6', 0.8); mat('packet_pic', '#ffffff', 0.8); mat('seed', '#e4d2a0', 0.7)
mat('sign_post', '#a67c50', 0.8); mat('sign_board', '#f4efe2', 0.7); mat('sign_face', '#ffffff', 0.7); mat('ribbon', '#e9b949', 0.7, two=True)
mat('wicker', '#c9a26b', 0.85); mat('wicker_dark', '#8e6c41', 0.9); mat('cloth', '#f0ece2', 0.95, two=True)
mat('concrete', '#c3c0b8', 0.9); mat('tile', '#e9eef0', 0.25); mat('basin', '#d5dadd', 0.3, 0.8); mat('soap', '#f3e3c2', 0.5); mat('dish', '#8fb7c2', 0.35)
mat('towel', '#9cc3cf', 0.97, two=True); mat('towel_b', '#f2f4f2', 0.97, two=True); mat('terracotta', '#c27a52', 0.85); mat('hose', '#5f8f63', 0.55)
mat('stem', '#6e9440', 0.7); mat('stem_low', '#7c8f4a', 0.75); mat('leaf_a', '#5d8f3a', 0.72, two=True); mat('leaf_b', '#4f7f33', 0.74, two=True); mat('leaf_c', '#73a348', 0.7, two=True); mat('leaf_young', '#8fbb55', 0.66, two=True)
mat('petal', '#f2d23c', 0.6, two=True); mat('petal_core', '#e2a52a', 0.6); mat('fruit', '#6fa23c', 0.28); mat('calyx', '#4f7f33', 0.7, two=True)
mat('bamboo', '#c8b06a', 0.55); mat('twine', '#b99a6b', 0.95)
mat('weed', '#9cc26a', 0.75, two=True); mat('weed_b', '#86b25c', 0.78, two=True)
mat('bug_red', '#d8402c', 0.22); mat('bug_black', '#1c1a1a', 0.3)
mat('tuft_a', '#7fae52', 0.85, two=True); mat('tuft_b', '#5f8f40', 0.88, two=True)
mat('wall', '#e6dccb', 0.9); mat('wall_base', '#b9ad9c', 0.9); mat('wall_trim', '#cfc4b2', 0.85); mat('win', '#243540', 0.08); mat('win_frame', '#f1efe9', 0.5); mat('pipe', '#9aa3a6', 0.45, 0.6)
mat('fence', '#ead9bd', 0.8); mat('fence_post', '#d8c4a4', 0.8)
mat('pebble', '#a39c90', 0.8); mat('chip', '#8a6a48', 0.9); mat('dew', '#ffffff', 0.03); mat('nail', '#4a4f52', 0.45, 0.9); mat('glove_dirt', '#7a5a3c', 0.95); mat('ivy', '#3f6e35', 0.7, two=True); mat('ivy_b', '#588a3e', 0.7, two=True); mat('fruit_nub', '#86ad4a', 0.4)
mat('bark', '#6b5441', 0.92); mat('tree_a', '#6f9a4a', 0.85); mat('tree_b', '#58853c', 0.85); mat('tree_c', '#86ad5c', 0.85); mat('hedge', '#567f3d', 0.9); mat('hedge_b', '#6a9248', 0.9)

# ───────────────────────── 모으는 그릇
def T(x=0, y=0, z=0): return Matrix.Translation((x, y, z))
def RX(a): return Matrix.Rotation(a, 4, 'X')
def RY(a): return Matrix.Rotation(a, 4, 'Y')
def RZ(a): return Matrix.Rotation(a, 4, 'Z')
def SC(x, y=None, z=None): y = x if y is None else y; z = x if z is None else z; return Matrix.Diagonal((x, y, z, 1))
OBJS = {}
class Obj:
    def __init__(s, name, at=(0, 0, 0)):
        s.name = name; s.bm = bmesh.new(); s.mats = []; s.at = Vector(at); OBJS[name] = s
    def take(s, tmp, m, M=None, smooth=True, sharp=42, fix=True):
        if M is not None: bmesh.ops.transform(tmp, matrix=M, verts=tmp.verts)
        if fix: bmesh.ops.recalc_face_normals(tmp, faces=tmp.faces)
        if m not in s.mats: s.mats.append(m)
        idx = s.mats.index(m)
        for f in tmp.faces: f.material_index = idx; f.smooth = smooth
        for e in tmp.edges:
            if len(e.link_faces) == 2 and e.calc_face_angle(0) > radians(sharp): e.smooth = False
        me = bpy.data.meshes.new('t'); tmp.to_mesh(me); tmp.free(); s.bm.from_mesh(me); bpy.data.meshes.remove(me)
def obj(name, at=(0, 0, 0)): return OBJS.get(name) or Obj(name, at)

def rbox(sx, sy, sz, bevel=0.006, seg=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=SC(sx, sy, sz))
    if bevel > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, min(sx, sy, sz) * 0.45), segments=seg, profile=0.5, affect='EDGES')
    return bm
def box(o, m, x0, x1, y0, y1, z0, z1, bevel=0.006, seg=2, M=None):
    Mb = T((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.take(rbox(abs(x1 - x0), abs(y1 - y0), abs(z1 - z0), bevel, seg), MAT[m], (M @ Mb) if M is not None else Mb)
def lathe(prof, seg=20):
    bm = bmesh.new(); rings = []
    for r, z in prof: rings.append([bm.verts.new((cos(2 * pi * j / seg) * r, sin(2 * pi * j / seg) * r, z)) for j in range(seg)] if r > 1e-6 else [bm.verts.new((0, 0, z))])
    for a, b in zip(rings, rings[1:]):
        for j in range(seg):
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1: bm.faces.new((a[0], b[j], b[(j + 1) % seg]))
            elif len(b) == 1: bm.faces.new((a[j], a[(j + 1) % seg], b[0]))
            else: bm.faces.new((a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]))
    return bm
def cr(P, sub=6):
    P = [Vector(p) for p in P]; out = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for k in range(sub):
            t = k / sub; t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-1]); return out
def tube(pts, rfn, seg=8, caps=True):
    pts = [Vector(p) for p in pts]; n = len(pts); bm = bmesh.new(); rings = []
    Tn = [(pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized() for i in range(n)]
    up = Vector((0, 0, 1)) if abs(Tn[0].z) < 0.9 else Vector((1, 0, 0)); N = Tn[0].cross(up).normalized()
    for i in range(n):
        N = (N - Tn[i] * N.dot(Tn[i])).normalized(); Bn = Tn[i].cross(N); r = rfn(i / max(1, n - 1)) if callable(rfn) else rfn
        rings.append([bm.verts.new(pts[i] + (N * cos(2 * pi * j / seg) + Bn * sin(2 * pi * j / seg)) * r) for j in range(seg)])
    for i in range(n - 1):
        for j in range(seg): bm.faces.new((rings[i][j], rings[i][(j + 1) % seg], rings[i + 1][(j + 1) % seg], rings[i + 1][j]))
    if caps: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
    return bm
def ball(r=1, sub=2, sx=1, sy=1, sz=1, rough=0, seed=0, freq=3):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    for v in bm.verts:
        k = 1 + (rough * noise.noise(v.co * freq / max(r, 1e-6) * r + Vector((seed * 7.1, seed * 3.3, seed))) if rough else 0)
        v.co = Vector((v.co.x * sx * k, v.co.y * sy * k, v.co.z * sz * k))
    return bm
def grid_uv(us, vs, fn):
    """us × vs 그물. 잎맥 무늬가 올라가게 UV(u 길이 · v 너비)를 같이 적는다."""
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); g = [[bm.verts.new(fn(u, v)) for v in vs] for u in us]
    for i in range(len(us) - 1):
        for j in range(len(vs) - 1):
            f = bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]))
            for lp, (a, b) in zip(f.loops, ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))): lp[uvl].uv = (us[a], vs[b] * 0.5 + 0.5)
    return bm
def sheet(nu, nv, fn):
    if LOOK2: return grid_uv([i / nu for i in range(nu + 1)], [j / nv * 2 - 1 for j in range(nv + 1)], fn)
    bm = bmesh.new(); g = [[bm.verts.new(fn(i / nu, j / nv * 2 - 1)) for j in range(nv + 1)] for i in range(nu + 1)]
    for i in range(nu):
        for j in range(nv): bm.faces.new((g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]))
    return bm

# ───────────────────────── 잎
def leaflet(L, W, fold=0.3, droop=0.25, nu=6, wave=0.0, ph=0.0):
    def fn(u, v):
        w = W * (sin(pi * min(1, u ** 0.8)) ** 0.7) * (1 - 0.25 * u) + W * 0.02
        edge = 1 + wave * sin(u * 17 + ph) * abs(v)
        return Vector((L * u, v * w * edge, abs(v) * w * fold - droop * L * u * u + wave * 0.4 * W * sin(u * 9 + ph) * v))
    return sheet(nu, 4, fn)
LEAFM = ['leaf_a', 'leaf_b', 'leaf_c']
def leaflet2(L, W, fold=0.4, droop=0.3, teeth=5, depth=0.32, ph=0.0):
    """방울토마토의 작은 잎 한 장: 달걀꼴에 가장자리 톱니, 가운데 잎맥에서 살짝 접히고 끝이 처진다."""
    us = [0.0, 0.06]; pk = {}
    for k in range(teeth):
        a, b = 0.06 + (k + 0.72) / teeth * 0.9, 0.06 + (k + 1.0) / teeth * 0.9
        us += [a, min(b, 0.985)]; pk[len(us) - 2] = 1.0; pk[len(us) - 1] = 1 - depth * (1 - 0.5 * k / teeth)
    us.append(1.0); row = {u: i for i, u in enumerate(us)}
    def fn(u, v):
        base = W * (sin(pi * min(1, u ** 0.62)) ** 0.75) * (1 - 0.18 * u) + W * 0.03 * (1 - u)
        k = pk.get(row[u], 1 - depth * 0.5) if abs(v) > 0.9 else 1 - depth * 0.42
        y = v * base * k; cup = 0.05 * W * sin(u * 7 + ph) * abs(v)
        return Vector((L * u, y, abs(y) * fold - droop * L * u * u + cup))
    return grid_uv(us, [-1, -0.5, 0, 0.5, 1], fn)
def leaf2(o, M, size, rnd, pairs=2, young=False):
    """겹잎: 가운데 잎줄기에 작은 잎이 마주 달리고(다섯~일곱 장) 끝에 한 장. 줄기에서 +X 로 뻗는다."""
    L = size; sag = rnd.uniform(0.4, 0.7)
    P = [Vector((L * t, 0, L * (0.26 * t - sag * t * t))) for t in [i / 6 for i in range(7)]]
    o.take(tube(P, lambda t: L * (0.017 - 0.009 * t), 5), MAT['stem'], M)
    def at(t):
        i = min(5, int(t * 6)); f = t * 6 - i; p = P[i].lerp(P[i + 1], f); d = (P[i + 1] - P[i]).normalized(); return p, math.atan2(d.z, d.x)
    mats = ['leaf_young'] if young else LEAFM; mk = rnd.choice(mats)
    p, el = at(1.0)
    o.take(leaflet2(L * 0.5, L * 0.2, droop=rnd.uniform(0.2, 0.45), ph=rnd.random() * 6), MAT[mk], M @ T(*p) @ RY(-el + rnd.uniform(0.1, 0.35)) @ RX(rnd.uniform(-0.25, 0.25)), fix=False)
    for k in range(pairs):
        t = 0.84 - k * (0.6 / max(1, pairs)); p, el = at(t); s = 1 - 0.13 * k
        for side in (-1, 1):
            a = side * rnd.uniform(0.95, 1.3); ll = L * 0.4 * s * rnd.uniform(0.82, 1.12)
            o.take(leaflet2(ll, ll * 0.42, droop=rnd.uniform(0.25, 0.6), teeth=4 if s < 0.8 else 5, ph=rnd.random() * 6), MAT[mk if rnd.random() < 0.7 else rnd.choice(mats)],
                   M @ T(*p) @ RZ(a) @ RY(rnd.uniform(0.05, 0.4)) @ RX(side * rnd.uniform(0.1, 0.45)) @ T(L * 0.03, 0, 0), fix=False)
def leaf(o, M, size, rnd, pairs=2, young=False):
    if LOOK2: return leaf2(o, M, size * 1.12, rnd, pairs, young)
    """겹잎 하나. 줄기에서 +X 로 뻗는다."""
    L = size; sag = rnd.uniform(0.35, 0.6)
    P = [Vector((L * t, 0, L * (0.3 * t - sag * t * t))) for t in [i / 6 for i in range(7)]]
    o.take(tube(P, lambda t: L * (0.016 - 0.009 * t), 5), MAT['stem'], M)
    def at(t):
        i = min(5, int(t * 6)); f = t * 6 - i; p = P[i].lerp(P[i + 1], f); d = (P[i + 1] - P[i]).normalized(); return p, math.atan2(d.z, d.x)
    mats = ['leaf_young'] if young else LEAFM
    p, el = at(1.0)
    o.take(leaflet(L * 0.52, L * 0.2, wave=0.1, ph=rnd.random() * 6), MAT[rnd.choice(mats)], M @ T(*p) @ RY(-el + rnd.uniform(0.05, 0.3)) @ RX(rnd.uniform(-0.25, 0.25)), fix=False)
    for k in range(pairs):
        t = 0.82 - k * (0.52 / max(1, pairs)) ; p, el = at(t); s = 1 - 0.16 * k
        for side in (-1, 1):
            a = side * rnd.uniform(0.85, 1.15)
            o.take(leaflet(L * 0.42 * s * rnd.uniform(0.85, 1.1), L * 0.17 * s, wave=0.1, ph=rnd.random() * 6), MAT[rnd.choice(mats)],
                   M @ T(*p) @ RZ(a) @ RY(rnd.uniform(0.0, 0.35)) @ RX(side * rnd.uniform(0.1, 0.4)), fix=False)
def flower(o, M, r=0.012):
    for k in range(5): o.take(leaflet(r, r * 0.3, fold=0.1, droop=-0.5, nu=3), MAT['petal'], M @ RZ(k * 2 * pi / 5) @ RY(-0.25), fix=False)
    o.take(lathe([(0, 0), (r * 0.22, 0.0), (r * 0.1, r * 0.55), (0, r * 0.6)], 6), MAT['petal_core'], M)

def node(o, p, r): o.take(ball(r, 1, 1, 1, 0.8), MAT['stem'], T(*p))          # 줄기의 마디
def dew(o, M, r): o.take(ball(r, 2), MAT['dew'], M)                          # 잎 끝의 이슬 한 방울
PX = [-0.4, 0.0, 0.4]; PY = 0.6; SOIL_Z = 0.17
FRUITS = []          # (포기, 화단 기준 자리)
def stem_path(h, rnd, lean=0.03):
    a = rnd.uniform(0, 6.28); k = [Vector((0, 0, -0.02)), Vector((0, 0, 0))]
    for i in range(1, 6):
        t = i / 5; k.append(Vector((cos(a) * lean * sin(t * 3.0) * h * 1.2 + lean * 0.3 * sin(t * 7 + a), sin(a) * lean * sin(t * 3.0) * h * 1.2, h * t)))
    return cr(k, 4)
def along(P, h, z):
    for a, b in zip(P, P[1:]):
        if a.z <= z <= b.z + 1e-6: return a.lerp(b, (z - a.z) / max(1e-6, b.z - a.z))
    return P[-1].copy()
def plant(i, stage):
    rnd = random.Random(100 + i * 31 + stage * 7); grow = [0.94, 1.08, 1.0][i]
    o = obj(f'p{i}_s{stage}', (PX[i], PY, SOIL_Z)); az0 = rnd.uniform(0, 6.28)
    if stage == 1:                       # 떡잎 둘
        h = 0.05 * grow; P = stem_path(h, rnd, 0.08); o.take(tube(P, lambda t: 0.0038 - 0.0008 * t, 6), MAT['stem_low'], None)
        for k in range(2):
            o.take(leaflet(0.046 * grow, 0.011, fold=0.18, droop=0.3, nu=4), MAT['leaf_young'], T(*P[-1]) @ RZ(az0 + k * pi + rnd.uniform(-0.2, 0.2)) @ RY(-0.35), fix=False)
        if LOOK2 and i == 1: dew(o, T(*P[-1]) @ RZ(az0) @ RY(-0.35) @ T(0.04 * grow, 0, 0.001), 0.0032)
        return
    if stage == 2:                       # 잎 네댓 장, 한 뼘
        h = 0.17 * grow; P = stem_path(h, rnd, 0.05); o.take(tube(P, lambda t: 0.0048 - 0.0022 * t, 6), MAT['stem'], None)
        for k in range(2): o.take(leaflet(0.03, 0.007, fold=0.18, droop=0.5, nu=4), MAT['leaf_young'], T(*along(P, h, 0.035)) @ RZ(az0 + k * pi) @ RY(0.05), fix=False)
        n = 4 if i == 0 else 5
        for k in range(n):
            z = h * (0.4 + 0.58 * k / (n - 1)); sz = (0.095 + 0.035 * (1 - abs(k / (n - 1) - 0.45))) * grow * (0.6 if k == n - 1 else 1)
            leaf(o, T(*along(P, h, z)) @ RZ(az0 + k * 2.4) @ RY(-rnd.uniform(0.45, 0.8)), sz * (1.15 if LOOK2 else 1), rnd, pairs=1, young=(k == n - 1))
            if LOOK2: node(o, along(P, h, z), 0.0052)
            if LOOK2 and i == 1 and k == 1: dew(o, T(*along(P, h, z)) @ RZ(az0 + k * 2.4) @ RY(-0.6) @ T(sz * 0.95, 0, sz * -0.2), 0.0036)
        return
    h = (0.47 if stage == 3 else 0.66) * grow; P = stem_path(h, rnd, 0.035)
    o.take(tube(P, lambda t: 0.011 - 0.006 * t, 7), MAT['stem'], None)
    n = 10 if stage == 3 else 15
    for k in range(n):
        t = k / (n - 1); z = h * (0.14 + 0.84 * t); sz = (0.17 + 0.08 * sin(pi * min(1, t * 1.25)) - 0.08 * max(0, t - 0.8) * 5) * grow * (1.0 if stage == 3 else 1.2)
        az = az0 + k * 2.399
        if stage == 4 and z < 0.36 and -2.4 < ((az + pi / 2) % 6.283) - pi < 2.4 and abs(((az + pi / 2) % 6.283)) < 0.9: az += 1.6      # 열매 앞은 비워 둔다
        if LOOK2 and stage == 4 and z < 0.47:                # 열매가 잎에 가리지 않게, 앞쪽으로 뻗는 아래 잎은 옆으로 돌린다
            dfr = ((az + pi / 2 + pi) % (2 * pi)) - pi
            if abs(dfr) < 1.25: az += (1.25 - abs(dfr) + 0.5) * (1 if dfr >= 0 else -1)
        leaf(o, T(*along(P, h, z)) @ RZ(az) @ RY(-rnd.uniform(0.3, 0.75)), sz, rnd, pairs=3 if t < 0.7 else 2 if t < 0.88 else 1, young=(t > 0.9))
        if LOOK2: node(o, along(P, h, z), 0.011 - 0.006 * (z / h) + 0.0025)
    # 꽃송이
    for k, zt in enumerate(([0.62, 0.84] if stage == 3 else [0.93])):
        b = along(P, h, h * zt); az = -pi / 2 + (-0.5 + k) * 0.9 + rnd.uniform(-0.2, 0.2); d = Vector((cos(az), sin(az), 0))
        S = cr([b, b + d * 0.03 + Vector((0, 0, 0.012)), b + d * 0.055 + Vector((0, 0, 0.004))], 3); o.take(tube(S, 0.0018, 5), MAT['stem'], None)
        for q in range(4):
            c = S[-1 - q * 2] + Vector((rnd.uniform(-0.012, 0.012), rnd.uniform(-0.012, 0.012), -0.006 - q * 0.002))
            flower(o, T(*c) @ RZ(az + rnd.uniform(-0.6, 0.6)) @ RY(pi / 2 + rnd.uniform(-0.4, 0.4)) @ RZ(rnd.random() * 6), 0.013)
    if stage == 4 and LOOK2:             # 송이: 한 자루가 줄기에서 나와 아래로 늘어지고, 두 알과 끝의 작은 풋알이 마디마다 달린다(열매 자리는 그대로)
        tips = []
        for k in range(2):
            zt = [0.36, 0.52][k] * (1.0 if i != 1 else 0.94); b = along(P, h, h * zt); az = -pi / 2 + [0.55, -0.6][k] * (1 if i != 2 else -1); d = Vector((cos(az), sin(az), 0))
            tip = b + d * 0.07 + Vector((0, 0, -0.035)); tips.append(tip); FRUITS.append((i, Vector((PX[i], PY, SOIL_Z)) + tip + Vector((0, 0, -0.03))))
        top = along(P, h, h * 0.6 * (1.0 if i != 1 else 0.94)); f0 = Vector((0, -1, 0))
        j1 = tips[1] + Vector((-(tips[1].x - top.x) * 0.5, -0.012, 0.03)); j0 = tips[0] + Vector((-(tips[0].x - top.x) * 0.45, -0.014, 0.034)); end = j0 + Vector((0.004, -0.012, -0.05))
        S = cr([top, top + f0 * 0.03 + Vector((0, 0, 0.006)), j1, (j1 + j0) / 2 + f0 * 0.008, j0, end], 4)
        o.take(tube(S, lambda t: 0.0036 - 0.0016 * t, 6), MAT['stem'], None)
        for jj, tp in ((j1, tips[1]), (j0, tips[0])):
            o.take(tube(cr([jj, (jj + tp) / 2 + Vector((0, -0.006, 0.006)), tp], 3), 0.0022, 5), MAT['stem'], None); node(o, (jj + tp) / 2 + Vector((0, -0.006, 0.006)), 0.0034); node(o, jj, 0.0044)
        for q, off in enumerate([Vector((0.008, -0.004, -0.004)), Vector((-0.009, 0.002, -0.016))]):      # 아직 여물지 않은 작은 풋알(누르는 것이 아니다)
            c = end + off; r = 0.0075 - q * 0.0015; o.take(ball(r, 2), MAT['fruit_nub'], T(*c))
            for w in range(5): o.take(leaflet(r * 1.5, r * 0.3, fold=0.1, droop=0.3, nu=3), MAT['calyx'], T(c.x, c.y, c.z + r * 0.9) @ RZ(w * 2 * pi / 5 + q) @ RY(-0.05), fix=False)
    elif stage == 4:                     # 열매 두 알이 달리는 자루(열매는 따로 만든다)
        for k in range(2):
            zt = [0.36, 0.52][k] * (1.0 if i != 1 else 0.94); b = along(P, h, h * zt); az = -pi / 2 + [0.55, -0.6][k] * (1 if i != 2 else -1); d = Vector((cos(az), sin(az), 0))
            tip = b + d * 0.07 + Vector((0, 0, -0.035)); S = cr([b, b + d * 0.04 + Vector((0, 0, 0.012)), tip], 4)
            o.take(tube(S, lambda t: 0.0028 - 0.001 * t, 5), MAT['stem'], None)
            FRUITS.append((i, Vector((PX[i], PY, SOIL_Z)) + tip + Vector((0, 0, -0.03))))
for i in range(3):
    for st in (1, 2, 3, 4): plant(i, st)
# 지지대(대나무)와 묶은 끈
for i in range(3):
    o = obj(f'stake{i}', (PX[i] + 0.022, PY + 0.03, SOIL_Z)); hh = 0.78
    o.take(tube([(0, 0, -0.05), (0, 0, hh * 0.33), (0.002, 0, hh * 0.66), (0, 0, hh)], 0.0075, 7), MAT['bamboo'], None)
    for z in (hh * 0.33, hh * 0.66): o.take(lathe([(0.0078, -0.003), (0.0096, 0), (0.0078, 0.003)], 7), MAT['bamboo'], T(0, 0, z))
    for z in (0.2, 0.4): o.take(lathe([(0.016, -0.003), (0.019, 0), (0.016, 0.003), (0.014, 0), (0.016, -0.003)], 10), MAT['twine'], T(-0.011, -0.014, z) @ SC(1.3, 1.5, 1))
    if LOOK2:
        for z in (0.2, 0.4, 0.58):
            o.take(tube([(0.004, -0.012, z + 0.004), (0.014, -0.03, z - 0.012), (0.01, -0.034, z - 0.03)], 0.0016, 4), MAT['twine'], None); o.take(tube([(0.0, -0.012, z + 0.004), (-0.012, -0.03, z - 0.008), (-0.016, -0.03, z - 0.024)], 0.0016, 4), MAT['twine'], None)
            o.take(ball(0.0042, 1), MAT['twine'], T(0.002, -0.012, z + 0.004))
# 열매: 화단 전체에 여섯. 꼭지가 붙어 있다
for k, (i, p) in enumerate(FRUITS):
    o = obj(f'fruit{k}', tuple(p)); r = 0.028 + (k % 3) * 0.0014
    o.take(lathe([(0, -r * 0.96), (r * 0.55, -r * 0.82), (r * 0.93, -r * 0.35), (r, 0.08 * r), (r * 0.86, r * 0.58), (r * 0.5, r * 0.9), (r * 0.12, r * 0.97), (0, r * 0.93)], 14), MAT['fruit'], None)
    for q in range(5): o.take(leaflet(r * (1.25 if LOOK2 else 0.85), r * (0.2 if LOOK2 else 0.17), fold=0.1, droop=(0.3 if LOOK2 else 0.55), nu=3), MAT['calyx'], T(0, 0, r * 0.94) @ RZ(q * 2 * pi / 5 + k) @ RY(-0.22 if LOOK2 else -0.1), fix=False)
    o.take(tube([(0, 0, r * 0.92), (0, 0, r * 1.25)], 0.0022, 5), MAT['calyx'], None)

# ───────────────────────── 화단
bed = obj('bed'); BX, BY0, BY1 = 0.7, 0.2, 1.0
for lvl in range(2):
    z0, z1 = 0.005 + lvl * 0.112, 0.112 + lvl * 0.112; m = ['wood_bed', 'wood_bed_b'][lvl]
    box(bed, m, -BX, BX, BY0 - 0.036, BY0, z0, z1, 0.007); box(bed, ['wood_bed_b', 'wood_bed'][lvl], -BX, BX, BY1, BY1 + 0.036, z0, z1, 0.007)
    box(bed, m, -BX - 0.036, -BX, BY0 - 0.036, BY1 + 0.036, z0, z1, 0.007); box(bed, ['wood_bed_b', 'wood_bed'][lvl], BX, BX + 0.036, BY0 - 0.036, BY1 + 0.036, z0, z1, 0.007)
for sx in (-1, 1):
    for y in (BY0 - 0.018, BY1 + 0.018): box(bed, 'wood_post', sx * (BX + 0.018) - 0.036, sx * (BX + 0.018) + 0.036, y - 0.036, y + 0.036, 0, 0.262, 0.009)
box(bed, 'soil_dark', -BX, BX, BY0, BY1, 0.02, 0.1, 0)
if LOOK2:
    for lvl in range(2):
        for sx in (-1, 1):
            for dz in (0.03, 0.082): bed.take(lathe([(0, 0), (0.0052, 0), (0.0045, 0.0018), (0, 0.0022)], 8), MAT['nail'], T(sx * (BX - 0.03), BY0 - 0.036, 0.005 + lvl * 0.112 + dz) @ RX(pi / 2))
            for dz in (0.03, 0.082): bed.take(lathe([(0, 0), (0.0052, 0), (0.0045, 0.0018), (0, 0.0022)], 8), MAT['nail'], T(sx * (BX + 0.036), BY0 + 0.05 + 0.6 * (dz > 0.05), 0.005 + lvl * 0.112 + dz) @ RY(sx * pi / 2))
# 흙: 고르지만 손으로 고른 흙이라 잔 굴곡과 덩이가 있다
soil = obj('soil')
def soil_h(x, y): return SOIL_Z + 0.012 * noise.noise(Vector((x * 5, y * 5, 0.3))) + 0.006 * noise.noise(Vector((x * 17, y * 17, 2.1))) - 0.03 * max(0, max(abs(x) / BX, abs(y - 0.6) / 0.4) - 0.88) / 0.12
soil.take(sheet(56, 32, lambda u, v: Vector((-BX + 2 * BX * u, 0.6 + 0.4 * v, soil_h(-BX + 2 * BX * u, 0.6 + 0.4 * v)))), MAT['soil'], None, fix=False)
rnd = random.Random(5)
for k in range(46):
    x, y = rnd.uniform(-BX + 0.05, BX - 0.05), rnd.uniform(BY0 + 0.05, BY1 - 0.05)
    if min(abs(x - px) for px in PX) < 0.09 and abs(y - PY) < 0.09: continue
    r = rnd.uniform(0.007, 0.016); soil.take(ball(r, 1, 1, 1, 0.6, 0.35, k), MAT['soil'], T(x, y, soil_h(x, y) + r * 0.2) @ RZ(rnd.random() * 6))
if LOOK2:
    rnd = random.Random(15)
    for k in range(60):
        x, y = rnd.uniform(-BX + 0.04, BX - 0.04), rnd.uniform(BY0 + 0.04, BY1 - 0.04)
        if min(abs(x - px) for px in PX) < 0.1 and abs(y - PY) < 0.1: continue
        if k % 3: r = rnd.uniform(0.004, 0.009); soil.take(ball(r, 1, 1, rnd.uniform(0.7, 1), 0.6, 0.3, k), MAT['pebble'], T(x, y, soil_h(x, y) + r * 0.15) @ RZ(rnd.random() * 6))
        else: soil.take(rbox(rnd.uniform(0.012, 0.03), rnd.uniform(0.004, 0.008), 0.003, 0.001, 1), MAT['chip'], T(x, y, soil_h(x, y) + 0.002) @ RZ(rnd.random() * 6) @ RX(rnd.uniform(-0.3, 0.3)))
for i in range(3):
    o = obj(f'mound{i}', (PX[i], PY, SOIL_Z)); o.take(ball(0.075, 2, 1, 1, 0.3, 0.12, i + 3, 2.5), MAT['soil'], T(0, 0, -0.004))
    for k in range(7): a = k * 0.9 + i; r = random.Random(i * 9 + k).uniform(0.006, 0.012); o.take(ball(r, 1, 1, 1, 0.7, 0.3, k), MAT['soil'], T(cos(a) * 0.05, sin(a) * 0.05, 0.012))
    o = obj(f'hole{i}', (PX[i], PY, SOIL_Z))
    o.take(lathe([(0, 0.004), (0.022, 0.005), (0.036, 0.012), (0.043, 0.02)], 14), MAT['soil_dark'], None, fix=False)
    for k in range(11): a = k * 2 * pi / 11 + i; r = random.Random(i * 5 + k).uniform(0.011, 0.02); o.take(ball(r, 1, 1, 1, 0.65, 0.35, k + 20), MAT['soil'], T(cos(a) * 0.058, sin(a) * 0.058, 0.012))
    o = obj(f'seed{i}', (PX[i], PY, SOIL_Z + 0.012)); o.take(ball(0.0065, 1, 1, 0.8, 0.45), MAT['seed'], None)

# 팻말: 화단 뒤 오른쪽 모서리. 그림은 scene.js 가 입힌다(sign_face). 리본은 아이의 배지 색
sign = obj('sign'); SX, SY = 0.6, 1.06
box(sign, 'sign_post', SX - 0.014, SX + 0.014, SY - 0.011, SY + 0.011, 0.0, 0.5, 0.004)
box(sign, 'sign_board', SX - 0.115, SX + 0.115, SY - 0.03, SY - 0.011, 0.33, 0.52, 0.006)
f = bmesh.new(); bmesh.ops.create_grid(f, x_segments=1, y_segments=1, size=0.5); sign.take(f, MAT['sign_face'], T(SX, SY - 0.0312, 0.425) @ RX(pi / 2) @ SC(0.2, 0.16, 1), fix=False)
rib = obj('ribbon')
rib.take(lathe([(0.017, -0.012), (0.019, 0), (0.017, 0.012)], 10), MAT['ribbon'], T(SX, SY, 0.3) @ SC(1, 0.85, 1))
for sgn in (-1, 1):
    rib.take(sheet(5, 1, lambda u, v: Vector((SX + sgn * (0.012 + u * 0.03 + 0.012 * sin(u * 3)) + v * 0.005 * sgn, SY - 0.016 - 0.006 * sin(u * 4), 0.3 - u * 0.1 + v * 0.012))), MAT['ribbon'], None, fix=False)
# 「내일」 팻말(끝낸 날에만 선다). 그림은 scene.js
tm = obj('tomorrow', (-0.52, 0.27, SOIL_Z))
box(tm, 'sign_post', -0.009, 0.009, -0.007, 0.007, -0.06, 0.2, 0.003); box(tm, 'sign_board', -0.075, 0.075, -0.016, -0.007, 0.1, 0.22, 0.005)
f = bmesh.new(); bmesh.ops.create_grid(f, x_segments=1, y_segments=1, size=0.5); tm.take(f, MAT['packet_pic'], T(0, -0.0172, 0.16) @ RX(pi / 2) @ SC(0.132, 0.102, 1), fix=False)

# 낮은 나무 의자와 바구니
stool = obj('stool'); QX, QY = 1.12, 0.52
box(stool, 'wood_rack', QX - 0.19, QX + 0.19, QY - 0.13, QY + 0.13, 0.215, 0.25, 0.008)
for sx in (-1, 1):
    for sy in (-1, 1): stool.take(tube([(QX + sx * 0.14, QY + sy * 0.09, 0.22), (QX + sx * 0.165, QY + sy * 0.11, 0)], 0.016, 8), MAT['wood_dark'], None)
    box(stool, 'wood_dark', QX + sx * 0.152 - 0.008, QX + sx * 0.152 + 0.008, QY - 0.09, QY + 0.09, 0.09, 0.115, 0.004)
basket = obj('basket', (1.02, 0.0, 0.0))
prof = [(0, 0.008), (0.1, 0.008)]
for k in range(9): z = 0.012 + k * 0.014; r = 0.102 + 0.03 * (k / 8) ** 0.8; prof += [(r + 0.004, z + 0.0035), (r, z + 0.0105)]
r = 0.136; prof += [(r + 0.008, 0.142), (r + 0.008, 0.15), (r - 0.004, 0.152), (r - 0.012, 0.14), (0.094, 0.02), (0, 0.02)]
basket.take(lathe(prof, 28), MAT['wicker'], None)
H = [Vector((cos(a) * 0.137, 0, 0.148 + sin(a) * 0.15)) for a in [pi * k / 16 for k in range(17)]]
basket.take(tube(H, 0.0065, 7), MAT['wicker_dark'], None)
basket.take(sheet(8, 8, lambda u, v: Vector(((u * 2 - 1) * 0.085, v * 0.085, 0.024 + 0.006 * sin(u * 9) * sin(v * 5)))), MAT['cloth'], None, fix=False)

# ───────────────────────── 도구 걸이 (가)
RX0, RY0 = -2.6, 1.3
rack = obj('rack')
for k in range(7): x0 = RX0 - 0.7 + k * 0.2; box(rack, ['wood_rack', 'wood_bed'][k % 2], x0 + 0.003, x0 + 0.197, RY0, RY0 + 0.028, 0.25, 1.38, 0.006)
for sx in (-1, 1): box(rack, 'wood_dark', RX0 + sx * 0.74 - 0.04, RX0 + sx * 0.74 + 0.04, RY0 - 0.012, RY0 + 0.068, 0, 1.46, 0.01)
box(rack, 'wood_dark', RX0 - 0.78, RX0 + 0.78, RY0 - 0.02, RY0 + 0.06, 1.38, 1.445, 0.01); box(rack, 'wood_dark', RX0 - 0.72, RX0 + 0.72, RY0 + 0.028, RY0 + 0.06, 0.4, 0.48, 0.006)
box(rack, 'wood_rack', RX0 - 0.86, RX0 + 0.86, RY0 - 0.07, RY0 + 0.09, 1.445, 1.475, 0.008)          # 작은 지붕 널
HOOKS = {'trowel': (RX0 - 0.44, 1.04), 'can': (RX0 + 0.02, 0.9), 'gloves': (RX0 + 0.46, 1.04)}
for n, (hx, hz) in HOOKS.items():
    rack.take(tube(cr([(hx, RY0, hz + 0.01), (hx, RY0 - 0.03, hz + 0.008), (hx, RY0 - 0.05, hz - 0.012), (hx, RY0 - 0.056, hz + 0.012)], 4), 0.0048, 7), MAT['hook'], None)
    rack.take(lathe([(0, 0), (0.013, 0), (0.013, 0.003), (0, 0.003)], 10), MAT['hook'], T(hx, RY0 - 0.001, hz + 0.01) @ RX(pi / 2))
box(rack, 'wood_dark', RX0 - 0.18, RX0 + 0.22, RY0 - 0.2, RY0, 0.655, 0.68, 0.006)                 # 물뿌리개가 앉는 선반

def trowel_parts(o, flat=None):
    """고리에 걸린 모양: 손잡이 위, 날 아래. 기준은 고리(0,0,0)."""
    m = (lambda n: MAT[flat]) if flat else (lambda n: MAT[n])
    o.take(tube(cr([(0, 0, 0.012), (0, 0, -0.02), (0, 0, -0.1), (0, 0, -0.125)], 4), lambda t: 0.0145 + 0.004 * sin(pi * t) - 0.004 * t, 10), m('trowel_handle'), None)
    o.take(lathe([(0.0055, 0.0), (0.0115, 0.004), (0.0115, 0.012)], 8), m('trowel_handle'), T(0, 0, 0.012) @ RX(pi / 2) @ SC(1, 1, 0.4))
    o.take(tube(cr([(0, 0, -0.12), (0, 0.004, -0.16), (0, 0.016, -0.185)], 4), 0.0058, 7), m('steel'), None)
    def blade(u, v):
        w = 0.043 * (sin(pi * min(1, (u * 0.93 + 0.07) ** 0.55)) ** 0.8) * (1 - 0.5 * u * u) + 0.001
        return Vector((v * w, 0.018 + 0.014 * (v * v) * (1 - 0.6 * u) - 0.004 * u, -0.18 - u * 0.15))
    b = sheet(8, 6, blade); bmesh.ops.solidify(b, geom=b.faces[:], thickness=0.0022); o.take(b, m('steel'), None)
    if LOOK2 and not flat:           # 날 끝에 묻은 흙
        rr = random.Random(3)
        for k in range(9): z = -0.33 + rr.uniform(0, 0.085); x = rr.uniform(-0.02, 0.02) * (1 - (-(z + 0.245)) / 0.1 * 0.6); o.take(ball(rr.uniform(0.005, 0.011), 1, 1, 0.22, 1, 0.3, k), MAT['soil'], T(x, 0.0125 + 0.012 * (x / 0.03) ** 2, z))
def can_parts(o, flat=None):
    """물뿌리개. 기준은 바닥 가운데, 주둥이는 +X."""
    m = (lambda n: MAT[flat]) if flat else (lambda n: MAT[n])
    o.take(lathe([(0, 0), (0.082, 0), (0.086, 0.006), (0.088, 0.02), (0.084, 0.15), (0.086, 0.158), (0.083, 0.164), (0.078, 0.158), (0.078, 0.03), (0, 0.03)], 28), m('can_body'), None)
    o.take(lathe([(0.0865, 0), (0.0895, 0.004), (0.0865, 0.008)], 28), m('can_trim'), T(0, 0, 0.05)); o.take(lathe([(0.085, 0), (0.088, 0.004), (0.085, 0.008)], 28), m('can_trim'), T(0, 0, 0.125))
    if not flat: o.take(lathe([(0, 0.032), (0.078, 0.032)], 20), MAT['can_in'], None, fix=False)
    if LOOK2 and not flat:           # 맺힌 물방울과 바닥 쪽의 흙 튄 자국
        rr = random.Random(8)
        for k in range(14): a = rr.uniform(-2.6, -0.5); z = rr.uniform(0.03, 0.145); o.take(ball(rr.uniform(0.0022, 0.004), 1, 1, 1, 1.25), MAT['dew'], T(cos(a) * 0.0865, sin(a) * 0.0865, z))
        for k in range(10): a = rr.uniform(-2.9, -0.2); z = rr.uniform(0.004, 0.03); o.take(ball(rr.uniform(0.004, 0.009), 1, 1, 1, 0.8, 0.3, k), MAT['glove_dirt'], T(cos(a) * 0.0868, sin(a) * 0.0868, z) @ RZ(a) @ SC(0.16, 1, 1))
    # 앞쪽 반을 덮는 덮개
    cov = sheet(6, 10, lambda u, v: Vector((0.084 * cos(v * 1.3) * (1 - 0.25 * u), 0.084 * sin(v * 1.3) * (1 - 0.25 * u), 0.16 + 0.03 * sin(u * pi / 2))))
    bmesh.ops.solidify(cov, geom=cov.faces[:], thickness=0.003); o.take(cov, m('can_body'), None)
    S = cr([(0.07, 0, 0.045), (0.14, 0, 0.085), (0.22, 0, 0.165), (0.262, 0, 0.2)], 5); o.take(tube(S, lambda t: 0.017 - 0.008 * t, 10), m('can_body'), None)
    d = (S[-1] - S[-2]).normalized(); ang = math.atan2(d.z, d.x)
    o.take(lathe([(0.009, 0), (0.03, 0.03), (0.031, 0.036), (0, 0.04)], 14), m('can_trim'), T(*S[-1]) @ RY(pi / 2 - ang))
    o.take(tube(cr([(-0.05, 0, 0.162), (-0.03, 0, 0.215), (0.03, 0, 0.225), (0.055, 0, 0.19)], 5), 0.0085, 8), m('can_trim'), None)       # 위 손잡이
    o.take(tube(cr([(-0.078, 0, 0.14), (-0.125, 0, 0.13), (-0.135, 0, 0.075), (-0.085, 0, 0.04)], 5), 0.0085, 8), m('can_trim'), None)   # 뒤 손잡이
def glove_one(o, M, flat=None):
    m = (lambda n: MAT[flat]) if flat else (lambda n: MAT[n])
    o.take(rbox(0.082, 0.03, 0.09, 0.013, 3), m('glove'), M @ T(0, 0, -0.085))
    for k in range(4): x = -0.03 + k * 0.02; L = [0.05, 0.06, 0.057, 0.045][k]; o.take(tube([(x, 0, -0.12), (x * 1.08, 0, -0.125 - L * 0.5), (x * 1.12, 0, -0.125 - L)], lambda t: 0.0105 - 0.001 * t, 8), m('glove'), M)
    for k in range(4): x = -0.03 + k * 0.02; L = [0.05, 0.06, 0.057, 0.045][k]; o.take(ball(0.0098, 1), m('glove'), M @ T(x * 1.12, 0, -0.125 - L))
    o.take(tube([(0.036, 0, -0.07), (0.058, 0, -0.095), (0.064, 0, -0.125)], lambda t: 0.012 - 0.0015 * t, 8), m('glove'), M); o.take(ball(0.0105, 1), m('glove'), M @ T(0.064, 0, -0.125))
    o.take(rbox(0.078, 0.032, 0.045, 0.008, 2), m('glove_cuff'), M @ T(0, 0, -0.025))
def gloves_parts(o, flat=None):
    glove_one(o, T(-0.028, 0, 0) @ RY(0.1) @ RZ(0.0), flat); glove_one(o, T(0.03, -0.012, 0) @ RY(-0.12) @ SC(-1, 1, 1), flat)
    if LOOK2 and not flat:           # 손가락 끝과 손바닥의 흙 얼룩
        rr = random.Random(12)
        for k in range(11): x = rr.uniform(-0.06, 0.07); z = rr.uniform(-0.185, -0.1); o.take(ball(rr.uniform(0.006, 0.012), 1, 1, 0.14, 1, 0.3, k), MAT['glove_dirt'], T(x, -0.0165 - (0.012 if x > 0 else 0), z))
    if not flat: o.take(rbox(0.03, 0.018, 0.022, 0.004, 1), MAT['hook'], T(0, -0.004, -0.002))

trowel_parts(obj('trowel', (HOOKS['trowel'][0], RY0 - 0.045, HOOKS['trowel'][1])))
can_parts(obj('can', (HOOKS['can'][0] - 0.02, RY0 - 0.1, 0.68)))
gloves_parts(obj('gloves', (HOOKS['gloves'][0], RY0 - 0.045, HOOKS['gloves'][1])))
# 제자리 그림자: 도구 모양을 벽에 납작하게 칠한 것
def shadow(name, build, at, M):
    tmpo = Obj('_tmp'); build(tmpo, 'rack_shadow'); o = obj(name)
    for v in tmpo.bm.verts: p = M @ v.co; v.co = Vector((at[0] + p.x * 1.06, RY0 - 0.0015 - 0.0006 * (p.y > 0), at[2] + p.z * 1.06))
    me = bpy.data.meshes.new('t'); tmpo.bm.to_mesh(me); o.bm.from_mesh(me); o.mats = [MAT['rack_shadow']]; del OBJS['_tmp']
shadow('shadow_trowel', trowel_parts, (HOOKS['trowel'][0], 0, HOOKS['trowel'][1]), Matrix.Identity(4))
shadow('shadow_can', can_parts, (HOOKS['can'][0] - 0.02, 0, 0.68), Matrix.Identity(4))
shadow('shadow_gloves', gloves_parts, (HOOKS['gloves'][0], 0, HOOKS['gloves'][1]), Matrix.Identity(4))
# 손에 낀 장갑(손 뼈에 붙인다. 손목에서 +Y 로 뻗는다)
gh = obj('glove_hand')
gh.take(ball(0.034, 2, 0.95, 1.5, 0.62), MAT['glove'], T(0, 0.045, 0)); gh.take(tube([(0.02, 0.03, 0), (0.042, 0.05, 0), (0.046, 0.07, 0)], 0.011, 8), MAT['glove'], None)
gh.take(lathe([(0.026, -0.012), (0.03, 0), (0.03, 0.016), (0.026, 0.02)], 12), MAT['glove_cuff'], RX(-pi / 2) @ T(0, 0, 0) @ SC(1, 0.75, 1))
# 씨 봉지: 의자 위에 놓여 있다. 그림은 scene.js(packet_pic)
pk = obj('packet', (QX - 0.06, QY - 0.02, 0.252))
pk.take(rbox(0.085, 0.12, 0.006, 0.002, 1), MAT['packet'], T(0, 0, 0.004))
f = bmesh.new(); bmesh.ops.create_grid(f, x_segments=1, y_segments=1, size=0.5); pk.take(f, MAT['packet_pic'], T(0, -0.008, 0.0074) @ SC(0.07, 0.08, 1), fix=False)
# 화분 몇 개와 감아 둔 호스(뜰의 살림)
pots = obj('pots')
for k, (x, y, s) in enumerate([(RX0 - 1.05, RY0 - 0.12, 1.0), (RX0 - 1.28, RY0 + 0.02, 0.78), (RX0 + 1.0, RY0 + 0.0, 0.7)]):
    pots.take(lathe([(0, 0), (0.085, 0), (0.115, 0.19), (0.125, 0.195), (0.125, 0.225), (0.108, 0.225), (0.1, 0.19), (0, 0.185)], 20), MAT['terracotta'], T(x, y, 0) @ SC(s))
    pots.take(lathe([(0, 0.186), (0.1, 0.186)], 14), MAT['soil'], T(x, y, 0) @ SC(s), fix=False)
    rr = random.Random(k)
    for q in range(9): a = q * 0.7; pots.take(leaflet(0.16 * s, 0.03 * s, fold=0.3, droop=0.9), MAT[['leaf_c', 'leaf_a'][q % 2]], T(x, y, 0.185 * s) @ RZ(a) @ RY(-rr.uniform(0.6, 1.2)), fix=False)

# ───────────────────────── 수돗가 (다)
KX, KY = 2.6, 1.3
sink = obj('sink')
box(sink, 'concrete', KX - 0.5, KX + 0.5, KY - 0.26, KY - 0.2, 0, 0.5, 0.012); box(sink, 'concrete', KX - 0.5, KX + 0.5, KY + 0.18, KY + 0.26, 0, 0.5, 0.012)
for sx in (-1, 1): box(sink, 'concrete', KX + sx * 0.47 - 0.03, KX + sx * 0.47 + 0.03, KY - 0.26, KY + 0.26, 0, 0.5, 0.012)
box(sink, 'basin', KX - 0.45, KX + 0.45, KY - 0.21, KY + 0.19, 0.34, 0.37, 0.0)
sink.take(lathe([(0, 0), (0.022, 0), (0.024, 0.003), (0, 0.004)], 12), MAT['steel_dark'], T(KX, KY - 0.02, 0.37))
box(sink, 'concrete', KX - 0.56, KX + 0.56, KY + 0.2, KY + 0.3, 0.0, 1.12, 0.012); box(sink, 'tile', KX - 0.5, KX + 0.5, KY + 0.188, KY + 0.202, 0.52, 1.06, 0.0)
box(sink, 'wall_trim', KX - 0.6, KX + 0.6, KY + 0.17, KY + 0.33, 1.12, 1.16, 0.01)
# 낮은 수도꼭지
F = cr([(KX, KY + 0.19, 0.8), (KX, KY + 0.06, 0.81), (KX, KY - 0.02, 0.775), (KX, KY - 0.04, 0.7)], 5)
sink.take(tube(F, 0.019, 12), MAT['chrome'], None); sink.take(lathe([(0, 0), (0.042, 0), (0.042, 0.014), (0, 0.014)], 16), MAT['chrome'], T(KX, KY + 0.189, 0.8) @ RX(pi / 2))
sink.take(lathe([(0.019, 0), (0.024, 0.005), (0.024, 0.024), (0.019, 0.028)], 12), MAT['chrome'], T(KX, KY - 0.04, 0.676))
sink.take(lathe([(0, 0), (0.024, 0), (0.024, 0.036), (0.017, 0.044), (0, 0.044)], 12), MAT['chrome'], T(KX, KY + 0.09, 0.822))
lever = obj('lever', (KX, KY + 0.09, 0.868)); lever.take(tube([(0, 0, 0), (0, -0.1, 0.018)], lambda t: 0.009 + 0.003 * t, 8), MAT['chrome'], None); lever.take(ball(0.017, 2), MAT['dish'], T(0, -0.104, 0.019))
# 비누와 받침
soap = obj('soap', (KX + 0.33, KY - 0.225, 0.512)); soap.take(rbox(0.075, 0.048, 0.024, 0.01, 3), MAT['soap'], T(0, 0, 0.014))
sink.take(rbox(0.11, 0.07, 0.008, 0.003, 1), MAT['dish'], T(KX + 0.33, KY - 0.225, 0.505))
# 벽걸이 수건
sink.take(tube([(KX + 0.2, KY + 0.185, 0.93), (KX + 0.2, KY + 0.15, 0.93), (KX + 0.44, KY + 0.15, 0.93), (KX + 0.44, KY + 0.185, 0.93)], 0.006, 7), MAT['chrome'], None)
towel = obj('towel', (KX + 0.32, KY + 0.15, 0.93))
def tw(u, v):
    side = -1 if u < 0.5 else 1; t = abs(u - 0.5) * 2; L = 0.3 if side < 0 else 0.22
    return Vector((v * 0.085 * (1 + 0.04 * sin(t * 6)), side * (0.008 + 0.004 * t) - 0.004 * sin(v * 5 + t * 3) * t, 0.007 * cos(t * pi / 2) * (t < 0.1) - t * L + 0.006))
towel.take(sheet(16, 6, tw), MAT['towel'], None, fix=False)
for z in (-0.24, -0.26): towel.take(sheet(1, 6, lambda u, v: Vector((v * 0.087, -0.0125 - 0.004 * sin(v * 5 + 3), z - u * 0.012))), MAT['towel_b'], None, fix=False)
# 감아 둔 호스
hose = obj('hose'); HP = []
for k in range(90): a = k * 0.42; r = 0.2 - 0.0006 * k; HP.append((KX + 0.98 + cos(a) * r, KY - 0.05 + sin(a) * r, 0.02 + 0.0011 * k))
hose.take(tube(HP, 0.012, 6), MAT['hose'], None)

# ───────────────────────── 잡초 · 무당벌레
for k, (x, y) in enumerate([(-0.2, 0.42), (0.21, 0.78)]):
    o = obj(f'weed{k}', (x, y, SOIL_Z)); rr = random.Random(40 + k)
    for q in range(11):
        a = q * 2.4 + k; L = rr.uniform(0.05, 0.1); lean = rr.uniform(0.25, 0.9)
        o.take(sheet(5, 2, lambda u, v: Vector((L * u * sin(lean) + 0.02 * u * u, v * 0.0042 * (1 - u * 0.9), L * u * cos(lean) - 0.02 * u * u * lean))), MAT[['weed', 'weed_b'][q % 2]], RZ(a), fix=False)
    o.take(ball(0.012, 1, 1, 1, 0.5), MAT['soil'], T(0, 0, 0.001))
bug = obj('ladybug', (0, 0, 0))
bug.take(ball(0.011, 2, 1.0, 0.82, 0.62), MAT['bug_red'], T(0, 0, 0.002)); bug.take(ball(0.0055, 1, 0.9, 1.1, 0.7), MAT['bug_black'], T(0.0095, 0, 0.0018))
for sx, sy in [(0.002, 0.0048), (0.002, -0.0048), (-0.005, 0.0038), (-0.005, -0.0038), (-0.001, 0)]:
    z = 0.002 + 0.0068 * math.sqrt(max(0, 1 - (sx / 0.011) ** 2 - (sy / 0.009) ** 2)); bug.take(ball(0.0019, 1, 1, 1, 0.35), MAT['bug_black'], T(sx, sy, z))
bug.take(tube([(-0.0105, 0, 0.0035), (0.0085, 0, 0.0092)], 0.0004, 4), MAT['bug_black'], None)

# ───────────────────────── 뜰
yard = obj('yard')
def gz(x, y):
    flat = min(1, max(0, (math.hypot(x * 0.55, y - 0.4) - 3.4) / 3))
    return 0.05 * flat * noise.noise(Vector((x * 0.35, y * 0.35, 1))) + 0.012 * noise.noise(Vector((x * 1.7, y * 1.7, 4)))
yard.take(sheet(70, 70, lambda u, v: Vector((-20 + 40 * u, 2 + 20 * v, gz(-20 + 40 * u, 2 + 20 * v) - 0.004))), MAT['grass'], None, fix=False)
# 흙길: 도구 걸이 앞 — 화단 앞 — 수돗가 앞을 잇는다
PATH = cr([(-3.3, 0.72, 0), (-2.6, 0.62, 0), (-1.5, 0.1, 0), (0, -0.22, 0), (1.5, 0.1, 0), (2.6, 0.62, 0), (3.3, 0.72, 0)], 10)
def path_fn(u, v):
    k = u * (len(PATH) - 1); i = min(len(PATH) - 2, int(k)); p = PATH[i].lerp(PATH[i + 1], k - i); d = (PATH[i + 1] - PATH[i]).normalized(); nrm = Vector((-d.y, d.x, 0))
    w = 0.5 + 0.07 * noise.noise(Vector((p.x * 1.3, v * 3, 7))) + 0.16 * math.exp(-((p.x) / 0.9) ** 2)
    q = p + nrm * v * w; return Vector((q.x, q.y, 0.012 * (1 - v * v) ** 0.5 + 0.004))
yard.take(sheet(60, 6, path_fn), MAT['path'], None, fix=False)
tuft = obj('proto_tuft'); rr = random.Random(9)
for q in range(9):
    a = rr.random() * 6.28; L = rr.uniform(0.07, 0.15); lean = rr.uniform(0.1, 0.6); ox, oy = rr.uniform(-0.03, 0.03), rr.uniform(-0.03, 0.03)
    tuft.take(sheet(3, 1, lambda u, v: Vector((ox + L * u * sin(lean) + 0.03 * u * u, oy + v * 0.006 * (1 - u * 0.92), L * u * cos(lean) - 0.03 * u * u * lean))), MAT[['tuft_a', 'tuft_b'][q % 2]], RZ(a), fix=False)

# 학교 벽(왼쪽)
school = obj('school'); WX = -5.2
box(school, 'wall', WX - 0.5, WX, -9, 14, 0.8, 7.4, 0.0); box(school, 'wall_base', WX - 0.53, WX + 0.03, -9, 14, 0, 0.8, 0.012); box(school, 'wall_trim', WX - 0.5, WX + 0.05, -9, 14, 3.55, 3.7, 0.01)
box(school, 'wall_trim', WX - 0.6, WX + 0.12, -9, 14, 7.4, 7.6, 0.015)
for fl in range(2):
    for k in range(9):
        y0 = -7.6 + k * 2.4; z0 = 1.25 + fl * 3.3
        box(school, 'win_frame', WX - 0.02, WX + 0.035, y0 - 0.06, y0 + 1.66, z0 - 0.06, z0 + 1.56, 0.006); box(school, 'win', WX, WX + 0.045, y0, y0 + 0.77, z0, z0 + 1.5, 0); box(school, 'win', WX, WX + 0.045, y0 + 0.83, y0 + 1.6, z0, z0 + 1.5, 0)
        box(school, 'wall_trim', WX - 0.02, WX + 0.08, y0 - 0.1, y0 + 1.7, z0 - 0.12, z0 - 0.06, 0.006)
school.take(tube([(WX + 0.09, 3.4, 0.05), (WX + 0.09, 3.4, 7.3)], 0.045, 10), MAT['pipe'], None)
if LOOK2:
    ivy = obj('ivy'); rr = random.Random(31)
    for stem in range(7):
        y = 3.5 + stem * 0.28 + rr.uniform(-0.1, 0.1); z = 0.0; pts = [(WX + 0.045, y, 0)]
        top = rr.uniform(1.3, 2.9) * (1 - 0.08 * abs(stem - 3))
        while z < top:
            z += rr.uniform(0.07, 0.12); y += rr.uniform(-0.07, 0.07); pts.append((WX + (0.045 if z > 0.8 else 0.075), y, z))
            for q in range(rr.choice((2, 3, 3))):
                a = rr.uniform(-2.6, -0.5) if q % 2 else rr.uniform(0.5, 2.6); L = rr.uniform(0.07, 0.12) * (1 - 0.3 * z / 3)
                ivy.take(leaflet(L, L * 0.42, fold=0.2, droop=0.5, nu=4, wave=0.2, ph=rr.random() * 6), MAT[['ivy', 'ivy_b'][rr.random() < 0.35]], T(WX + (0.05 if z > 0.8 else 0.08), y + rr.uniform(-0.05, 0.05), z + rr.uniform(-0.04, 0.04)) @ RY(-pi / 2 + rr.uniform(0.25, 0.6)) @ RX(a + pi / 2), fix=False)
        ivy.take(tube(pts, 0.006, 4), MAT['bark'], None)
# 울타리: 북쪽과 동쪽
fence = obj('fence'); FR = random.Random(77)
def run(p0, p1):
    p0, p1 = Vector(p0), Vector(p1); L = (p1 - p0).length; d = (p1 - p0).normalized(); a = math.atan2(d.y, d.x); n = int(L / 0.135)
    M0 = T(*p0) @ RZ(a)
    for k in range(n):
        x = (k + 0.5) * L / n; hgt = 0.86 + 0.02 * sin(k * 1.7); tilt = Matrix.Identity(4)
        if LOOK2: hgt += FR.uniform(-0.03, 0.022); tilt = RY(FR.uniform(-0.016, 0.016)) @ RX(FR.uniform(-0.012, 0.012)); x += FR.uniform(-0.004, 0.004)
        fence.take(rbox(0.085, 0.018, hgt, 0.004, 1), MAT['fence'], M0 @ T(x, 0, 0.06) @ tilt @ T(0, 0, hgt / 2), smooth=False)
        fence.take(sheet(1, 1, lambda u, v: Vector((v * 0.0425, (u - 0.5) * 0.018, 0.045 * (1 - abs(v))))), MAT['fence'], M0 @ T(x, 0, 0.06) @ tilt @ T(0, 0, hgt), fix=False, smooth=False)
    for z in (0.3, 0.72): fence.take(rbox(L, 0.03, 0.07, 0.004, 1), MAT['fence_post'], M0 @ T(L / 2, 0.022, z))
    for k in range(int(L / 1.9) + 1): fence.take(rbox(0.09, 0.09, 1.06, 0.01, 1), MAT['fence_post'], M0 @ T(min(L, k * 1.9), 0.06, 0.53))
run((WX, 5.4, 0), (8.6, 5.4, 0)); run((8.6, 5.4, 0), (8.6, -8, 0))
# 울타리 너머의 나무와 덤불
trees = obj('trees')
def blob(x, y, z, r, rz, mats, n, seed):
    rr = random.Random(seed)
    for k in range(n):
        a = rr.random() * 6.28; d = rr.uniform(0, r * 0.75); rr2 = r * rr.uniform(0.45, 0.8)
        trees.take(ball(rr2, 2 if LOOK2 else 3, 1, 1, rz, 0.22 if LOOK2 else 0.14, seed * 13 + k, 2.2), MAT[mats[k % len(mats)]], T(x + cos(a) * d, y + sin(a) * d, z + rr.uniform(-0.3, 0.5) * r), sharp=180)
def tree(x, y, s, seed):
    rr = random.Random(seed); h = 1.7 * s
    trees.take(tube(cr([(x, y, 0), (x + 0.05 * s, y, h * 0.5), (x - 0.04 * s, y + 0.05, h)], 4), lambda t: 0.12 * s * (1 - 0.5 * t), 9), MAT['bark'], None)
    for k in range(3): a = rr.random() * 6.28; trees.take(tube([(x, y, h * 0.8), (x + cos(a) * 0.8 * s, y + sin(a) * 0.8 * s, h * 1.25)], lambda t: 0.05 * s * (1 - 0.6 * t), 6), MAT['bark'], None)
    blob(x, y, h + 0.75 * s, 1.55 * s, 0.82, ['tree_a', 'tree_b', 'tree_c'], 7, seed)
for k, (x, y, s) in enumerate([(-3.4, 8.2, 1.25), (-0.6, 9.4, 1.5), (2.4, 8.0, 1.15), (5.4, 9.2, 1.45), (8.2, 7.6, 1.2), (10.8, 3.0, 1.4), (10.4, -1.6, 1.2), (11.5, 6.8, 1.6), (-1.9, 12.5, 1.8), (3.6, 13, 1.9), (7.4, 12.4, 1.7)]): tree(x, y, s, 20 + k)
for k in range(15):
    x = -4.6 + k * 0.95; blob(x, 6.15 + 0.25 * sin(k * 2.1), 0.5, 0.62, 0.85, ['hedge', 'hedge_b'], 3, 60 + k)
for k in range(10):
    y = 4.6 - k * 1.15; blob(9.35 + 0.2 * sin(k * 1.3), y, 0.5, 0.62, 0.85, ['hedge', 'hedge_b'], 3, 90 + k)

# ───────────────────────── 메시로
KEEP_UV = {'leaf_a', 'leaf_b', 'leaf_c', 'leaf_young', 'ivy', 'ivy_b', 'weed', 'weed_b', 'calyx', 'petal'}
def build(o):
    me = bpy.data.meshes.new(o.name); o.bm.to_mesh(me); o.bm.free()
    for m in o.mats: me.materials.append(m)
    uvl = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap')
    keep = {k for k, m in enumerate(me.materials) if LOOK2 and m.name in KEEP_UV}
    for p in me.polygons:
        if p.material_index in keep: continue
        n = p.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for k, vi in enumerate(p.vertices):
            co = me.vertices[vi].co + o.at; uvl.data[p.loop_start + k].uv = (co.x, co.y) if ax == 2 else (co.x, co.z) if ax == 1 else (co.y, co.z)
    ob = bpy.data.objects.new(o.name, me); ob.location = o.at; bpy.context.scene.collection.objects.link(ob); return ob
# 그림이 올라가는 면은 0~1 로 펼친다
tris = {}
for name, o in list(OBJS.items()):
    ob = build(o); tris[name] = sum(len(p.vertices) - 2 for p in ob.data.polygons)
for name in ('sign', 'tomorrow', 'packet'):
    me = bpy.data.objects[name].data; mi = [i for i, m in enumerate(me.materials) if m.name in ('sign_face', 'packet_pic')]
    for p in me.polygons:
        if p.material_index in mi:
            cs = [me.vertices[v].co for v in p.vertices]; ax = 1 if name == 'packet' else 2
            us = [c.x for c in cs]; vs = [c[ax] for c in cs]; u0, u1, v0, v1 = min(us), max(us), min(vs), max(vs)
            for k, c in enumerate(cs): me.uv_layers[0].data[p.loop_start + k].uv = ((c.x - u0) / (u1 - u0), (c[ax] - v0) / (v1 - v0))
print('세모 수', sum(tris.values()), {k: v for k, v in sorted(tris.items(), key=lambda kv: -kv[1])[:12]})

bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, NAME + '.glb'), export_format='GLB', export_yup=True, export_apply=True, export_animations=False)
spots = {
    'plants': [[x, PY, SOIL_Z] for x in PX], 'fruits': [[i, round(p.x, 4), round(p.y, 4), round(p.z, 4)] for i, p in FRUITS],
    'bed': [-BX, BX, BY0, BY1], 'soil_z': SOIL_Z, 'weeds': [[-0.2, 0.42], [0.21, 0.78]],
    'rack': [RX0, RY0], 'hooks': {k: [v[0], RY0 - 0.045, v[1]] for k, v in HOOKS.items()}, 'can_home': [HOOKS['can'][0] - 0.02, RY0 - 0.1, 0.68],
    'sink': [KX, KY], 'tap': [KX, KY - 0.04, 0.676], 'basin_z': 0.37, 'soap': [KX + 0.33, KY - 0.225, 0.512], 'towel': [KX + 0.32, KY + 0.15, 0.93],
    'stool': [QX, QY, 0.25], 'packet': [QX - 0.06, QY - 0.02, 0.252], 'basket': [1.02, 0.0, 0.0], 'sign': [SX, SY, 0.425], 'tomorrow': [-0.52, 0.27, SOIL_Z],
    'stand_rack': [RX0, 0.68, 0], 'stand_bed': [[x, -0.02, 0] for x in PX], 'stand_sink': [KX - 0.2, 0.74, 0], 'stand_home': [-1.02, 0.02, 2.55],
    'cam_bed': [0.95, -2.0, 1.32, -0.08, 0.7, 0.42], 'cam_rack': [-1.62, -0.72, 1.36, -2.52, 1.3, 0.86], 'cam_sink': [3.42, -0.62, 1.36, 2.64, 1.3, 0.66],
    'path': [[round(p.x, 3), round(p.y, 3)] for p in PATH[::6]],
}
if not LOOK2: json.dump(spots, open(os.path.join(OUT, 'garden.json'), 'w'), indent=0)       # 자리는 look 1 과 같다(같은 garden.json 을 쓴다)
else:
    old = json.load(open(os.path.join(OUT, 'garden.json')))
    for k in ('plants', 'fruits', 'hooks', 'weeds'): assert json.dumps(old[k]) == json.dumps(spots[k]), ('자리가 달라졌다', k)
print('끝', OUT)
