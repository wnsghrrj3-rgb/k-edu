"""지하철 장면의 블렌더 스크립트 둘(make_station.py · make_train.py)이 같이 쓰는 것: 재질 · 덩어리 모으기 · 짓기 · 내보내기.
   버스(scenes/bus/tools/make_bus.py)의 방식 그대로다. 좌표: +X 오른쪽 · +Y 안쪽 · +Z 위.
"""
import bpy, bmesh, sys, os, math, json
from mathutils import Vector, Matrix
PI = math.pi

def start():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    render = None
    if '--render' in argv:
        i = argv.index('--render'); render = os.path.abspath(argv[i + 1]); argv = argv[:i] + argv[i + 2:]
    out = os.path.abspath(argv[0] if argv else '.'); os.makedirs(out, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return out, render

# ───────────────────────── 재질
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)
MAT = {}
def mat(name, color='#cccccc', rough=0.5, metal=0.0, emit=None, estr=1.0, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(color), 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*lin(emit), 1); b.inputs['Emission Strength'].default_value = estr
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        for k, v in (('blend_method', 'BLEND'), ('surface_render_method', 'BLENDED'), ('use_transparent_shadow', True)):
            try: setattr(m, k, v)
            except Exception: pass
    MAT[name] = m; return m

# ───────────────────────── 덩어리 모으기 (횡단보도 · 병원 스크립트와 같은 방식)
class Acc:
    def __init__(s, name): s.name = name; s.v = []; s.f = []
    def add(s, verts, faces, m, smooth=True, uv=None):
        o = len(s.v); s.v += [tuple(v) for v in verts]
        for k, f in enumerate(faces): s.f.append((tuple(o + q for q in f), m, smooth, uv[k] if uv else None))
ACC = {}
def acc(name):
    if name not in ACC: ACC[name] = Acc(name)
    return ACC[name]

_cache = {}
def rbox_geo(sx, sy, sz, bevel, seg):
    key = (round(sx, 4), round(sy, 4), round(sz, 4), bevel, seg)
    if key not in _cache:
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
        for v in bm.verts: v.co.x *= sx; v.co.y *= sy; v.co.z *= sz
        b = min(bevel, 0.45 * min(sx, sy, sz))
        if b > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=0.5, affect='EDGES')
        bm.verts.ensure_lookup_table()
        _cache[key] = ([v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces]); bm.free()
    return _cache[key]

def box(group, m, x0, x1, y0, y1, z0, z1, bevel=0.008, seg=2, M=None):
    sx, sy, sz = abs(x1 - x0), abs(y1 - y0), abs(z1 - z0)
    vs, fs = rbox_geo(sx, sy, sz, bevel, seg)
    c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    vs = [v + c for v in vs]
    if M is not None: vs = [M @ v for v in vs]
    acc(group).add(vs, fs, m)

def lathe_geo(prof, seg=16, cap0=True, cap1=True):
    vs, fs = [], []; n = len(prof)
    for r, z in prof:
        for k in range(seg): a = 2 * PI * k / seg; vs.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(n - 1):
        for k in range(seg): k2 = (k + 1) % seg; fs.append((i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k))
    if cap0: fs.append(tuple(range(seg - 1, -1, -1)))
    if cap1: fs.append(tuple((n - 1) * seg + k for k in range(seg)))
    return vs, fs

def lathe(group, m, x, y, prof, seg=16, M=None, cap0=True, cap1=True):
    """옆모습(반지름, 높이)을 돌려 만든 것. M 을 주면 그 행렬로 놓는다."""
    vs, fs = lathe_geo(prof, seg, cap0, cap1)
    vs = [Vector((v[0] + x, v[1] + y, v[2])) for v in vs]
    if M is not None: vs = [M @ v for v in vs]
    acc(group).add(vs, fs, m)

def tube(group, m, p0, p1, r, seg=10, r1=None):
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; L = d.length
    vs, fs = lathe_geo([(r, 0), (r if r1 is None else r1, L)], seg)
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    acc(group).add([q @ Vector(v) + p0 for v in vs], fs, m)

def sweep(group, m, pts, r, seg=10, closed=False):
    """굽은 길을 따라가는 둥근 관."""
    pts = [Vector(p) for p in pts]; vs, fs = [], []; n = len(pts)
    t0 = (pts[1] - pts[0]).normalized(); nrm = t0.orthogonal().normalized()
    for i, p in enumerate(pts):
        if closed: t = (pts[(i + 1) % n] - pts[(i - 1) % n]).normalized()
        else: t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        nrm = (nrm - t * nrm.dot(t)).normalized(); b = t.cross(nrm)
        for k in range(seg): a = 2 * PI * k / seg; vs.append(p + (nrm * math.cos(a) + b * math.sin(a)) * r)
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        for k in range(seg):
            k2 = (k + 1) % seg; fs.append((i * seg + k, i * seg + k2, j * seg + k2, j * seg + k))
    if not closed: fs.append(tuple(range(seg - 1, -1, -1))); fs.append(tuple((n - 1) * seg + k for k in range(seg)))
    acc(group).add(vs, fs, m)

def cat(pts, n=6):
    """점들을 부드럽게 잇는 길(캣멀롬)."""
    P = [Vector(p) for p in pts]; P = [P[0]] + P + [P[-1]]; out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n; t2 = t * t; t3 = t2 * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-2]); return out

def ball(group, m, c, r, squash=(1, 1, 1), sub=2):
    key = ('ico', sub)
    if key not in _cache:
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
        _cache[key] = ([v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces]); bm.free()
    vs, fs = _cache[key]
    acc(group).add([(c[0] + v.x * squash[0] * r, c[1] + v.y * squash[1] * r, c[2] + v.z * squash[2] * r) for v in vs], fs, m)

def face(group, m, pts, out=None, smooth=False, uv=None):
    """면 하나. out 을 주면 그쪽을 보게 뒤집는다."""
    pts = [Vector(p) for p in pts]; n = Vector((0, 0, 0))
    for a, b in zip(pts, pts[1:] + pts[:1]): n += Vector(((a.y - b.y) * (a.z + b.z), (a.z - b.z) * (a.x + b.x), (a.x - b.x) * (a.y + b.y)))
    if n.length < 1e-8: return
    if out is not None and n.dot(Vector(out)) < 0:
        pts.reverse(); uv = uv[::-1] if uv else uv
    acc(group).add(pts, [tuple(range(len(pts)))], m, smooth, [uv] if uv else None)

def MX(c, xa, ya):
    """원점 c, 가로축 xa, 세로축 ya 인 행렬(두께 축 = xa × ya)."""
    xa = Vector(xa).normalized(); ya = Vector(ya).normalized(); za = xa.cross(ya).normalized()
    M = Matrix.Identity(4)
    for r in range(3): M[r][0] = xa[r]; M[r][1] = ya[r]; M[r][2] = za[r]; M[r][3] = c[r]
    return M

def rslab(group, m, w, h, t, r, M, seg=5, c=None):
    """모서리가 둥근 네모 판(가로 w · 세로 h · 두께 t). 판은 M 의 xy 면에 놓이고 두께는 z 쪽."""
    r = min(r, w / 2 - 1e-4, h / 2 - 1e-4)
    if c is None: c = min(t * 0.3, 0.008, r * 0.6)
    def outline(ins, z):
        o = []; rr = max(r - ins, 0.0005); hw, hh = w / 2 - ins - rr, h / 2 - ins - rr
        for q, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for k in range(seg + 1):
                a = PI / 2 * q + PI / 2 * k / seg; o.append(M @ Vector((sx * hw + rr * math.cos(a), sy * hh + rr * math.sin(a), z)))
        return o
    rings = [outline(c, -t / 2), outline(0, -t / 2 + c), outline(0, t / 2 - c), outline(c, t / 2)]
    n = len(rings[0]); vs = [p for rg in rings for p in rg]; fs = []
    for a in range(3):
        for k in range(n): k2 = (k + 1) % n; fs.append((a * n + k, a * n + k2, (a + 1) * n + k2, (a + 1) * n + k))
    fs.append(tuple(range(n - 1, -1, -1))); fs.append(tuple(3 * n + k for k in range(n)))
    acc(group).add(vs, fs, m)

def sstep(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)

ORIGIN = {}          # 따로 움직이는 노드의 제 원점(그 부모 기준)
PLACE = {}           # 맨 위 노드를 놓는 자리
PARENT = {}          # 부모가 bus 가 아닌 것
SOLID = []
def solid(x0, x1, y0, y1): SOLID.append([round(min(x0, x1), 3), round(max(x0, x1), 3), round(min(y0, y1), 3), round(max(y0, y1), 3)])

def uvquad(name, m, c, ua, va, w, h, group=None):
    """UV 0~1 인 네모 한 장. u 는 ua 쪽으로, v 는 va 쪽으로 커진다. 면은 ua × va 를 본다."""
    c = Vector(c); ua = Vector(ua).normalized() * (w / 2); va = Vector(va).normalized() * (h / 2)
    acc(group or name).add([c - ua - va, c + ua - va, c + ua + va, c - ua + va], [(0, 1, 2, 3)], m, False, [[(0, 0), (1, 0), (1, 1), (0, 1)]])

def build(a):
    me = bpy.data.meshes.new(a.name); used = []
    for f in a.f:
        if f[1] not in used: used.append(f[1])
    o = Vector(ORIGIN.get(a.name, (0, 0, 0)))
    me.from_pydata([Vector(v) - o for v in a.v], [], [f[0] for f in a.f])
    for m in used: me.materials.append(MAT[m])
    uvl = me.uv_layers.new(name='UVMap') if any(f[3] for f in a.f) else None
    for pi, p in enumerate(me.polygons):
        f = a.f[pi]; p.material_index = used.index(f[1]); p.use_smooth = f[2]
        if uvl is not None and f[3]:
            for k in range(p.loop_total): uvl.data[p.loop_start + k].uv = f[3][k]
    me.update()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=2e-5); bm.to_mesh(me); bm.free()
    try: me.set_sharp_from_angle(angle=math.radians(38))
    except Exception: pass
    ob = bpy.data.objects.new(a.name, me); bpy.context.scene.collection.objects.link(ob)
    return ob

def rr(v):
    if isinstance(v, float): return round(v, 4)
    if isinstance(v, (list, tuple, Vector)): return [rr(x) for x in v]
    if isinstance(v, dict): return {k: rr(x) for k, x in v.items()}
    return v

def finish(out, name, info, root_name):
    """모은 덩어리를 노드로 짓고 <name>.glb · <name>.json 으로 내보낸다. PARENT 에 없는 것은 root_name 아래에 둔다(PLACE 에 있으면 맨 위 노드)."""
    root = bpy.data.objects.new(root_name, None); bpy.context.scene.collection.objects.link(root)
    OBS = {}; tris = 0; used = []
    for nm, a in ACC.items():
        ob = build(a); OBS[nm] = ob
        tris += sum(len(p.vertices) - 2 for p in ob.data.polygons)
        for f in a.f:
            if f[1] not in used: used.append(f[1])
    for nm, ob in OBS.items():
        if nm in PLACE: ob.location = PLACE[nm]
        else:
            ob.parent = OBS[PARENT[nm]] if nm in PARENT else root
            ob.location = ORIGIN.get(nm, (0, 0, 0))
    info = dict(info); info['nodes'] = sorted(list(OBS.keys()) + [root_name]); info['materials'] = used; info['solid'] = SOLID
    json.dump(rr(info), open(os.path.join(out, name + '.json'), 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, name + '.glb'), export_format='GLB', export_yup=True, export_apply=True, export_animations=False)
    print(name.upper(), 'objects', len(ACC), 'tris', tris, 'glb', os.path.getsize(os.path.join(out, name + '.glb')))
    return OBS

def render_shots(folder, shots, lights=(), world=(0.05, 0.05, 0.06), res=(1280, 800)):
    """눈으로 볼 그림. shots: [(이름, 카메라 자리, 보는 곳, 렌즈)] · lights: [(x, y, z, 세기)]"""
    os.makedirs(folder, exist_ok=True); sc = bpy.context.scene
    for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try: sc.render.engine = e; break
        except Exception: pass
    sc.render.resolution_x, sc.render.resolution_y = res
    try: sc.view_settings.view_transform = 'Standard'
    except Exception: pass
    wd = bpy.data.worlds.new('w'); wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (*world, 1); sc.world = wd
    for i, (x, y, z, e) in enumerate(lights):
        ld = bpy.data.lights.new('L%d' % i, 'POINT'); ld.energy = e; ld.color = (1.0, 0.97, 0.92); ld.shadow_soft_size = 0.6
        lo = bpy.data.objects.new('L%d' % i, ld); lo.location = (x, y, z); sc.collection.objects.link(lo)
    cd = bpy.data.cameras.new('cam'); cd.clip_start = 0.03; cd.clip_end = 200; co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
    only = os.environ.get('SHOTS', '')
    for nm, p, l, lens in shots:
        if only and nm[0] not in only: continue
        co.location = p; co.rotation_euler = (Vector(l) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = lens
        sc.render.filepath = os.path.join(folder, nm + '.png'); bpy.ops.render.render(write_still=True)
    print('RENDERED', folder)
