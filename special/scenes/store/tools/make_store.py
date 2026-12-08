"""햇살 편의점 — 가게 앞 거리와 가게 안, 상품 (bpy, 화면 없이 실행)
   blender -b --python special/store/tools/make_store.py -- special/store/assets
   먼저 make_labels.mjs 로 labels.jpg · signs.png · labels.json 을 만들어 둔다.
   블렌더 좌표: X 오른쪽 · Y 가게 안쪽 · Z 위. 1 = 1m. 가게 앞 벽이 Y = 0, 문은 X −0.3 ~ 1.5.
   만드는 것
     store.glb   건물 · 거리 · 진열대 · 냉장고 · 계산대(재질별로 묶은 덩어리) + 문짝 둘(door_L, door_R) + 상품 본(proto_<이름>)
     store.json  상품이 놓인 자리(inst: 진열대, inst_cold: 냉장고 안) · 사람과 카메라 자리(spots)
   상품은 본 하나를 코드가 여러 번 찍어 진열대를 채운다. 포장은 모두 새로 만든 디자인이다.
"""
import bpy, bmesh, sys, os, math, json, random
from mathutils import Vector, Matrix, noise

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else '.')
bpy.ops.wm.read_factory_settings(use_empty=True)
rnd = random.Random(1208)
LAB = json.load(open(os.path.join(OUT, 'labels.json'), encoding='utf-8'))

# ───────────────────────── 재질
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)
IMG = {}
def image(fn):
    if fn not in IMG: IMG[fn] = bpy.data.images.load(os.path.join(OUT, fn))
    return IMG[fn]
MAT = {}
def mat(name, color='#cccccc', rough=0.5, metal=0.0, emit=None, estr=1.0, alpha=1.0, tex=None, temit=False):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(color), 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*lin(emit), 1); b.inputs['Emission Strength'].default_value = estr
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if tex:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = image(tex)
        m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if tex.endswith('.png'): m.node_tree.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
        if temit: m.node_tree.links.new(t.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = estr
    MAT[name] = m; return m

mat('floor_tile', '#e9e6df', 0.22); mat('ceiling', '#e9e7e1', 0.9); mat('wall_in', '#e3ded2', 0.85)
mat('led_panel', '#ffffff', 0.4, emit='#fff6e6', estr=3.0)
mat('facade', '#d9d5cc', 0.7); mat('facade_dark', '#3c4a4f', 0.55); mat('kick', '#2c6f76', 0.35)
mat('metal_frame', '#3a3f43', 0.35, 0.9); mat('alu', '#c9ccd0', 0.3, 0.95); mat('chrome', '#e8eaec', 0.12, 1.0)
mat('glass', '#dfeeee', 0.04, 0.0, alpha=0.14); mat('glass_cold', '#e6f4f6', 0.05, 0.0, alpha=0.12)
mat('shelf', '#e4e5e3', 0.45, 0.1); mat('shelf_dark', '#4a5054', 0.5, 0.2); mat('shelf_back', '#cfd2d0', 0.7)
mat('cold_body', '#f4f5f6', 0.35, 0.2); mat('cold_in', '#ffffff', 0.6, emit='#eaf6ff', estr=0.9); mat('cold_led', '#ffffff', 0.4, emit='#e8f6ff', estr=5.0)
mat('counter_top', '#f2efe8', 0.25); mat('wood', '#b98a5a', 0.55); mat('wood_dark', '#7a5636', 0.6); mat('teal', '#2f7f86', 0.4)
mat('plastic_dark', '#26292c', 0.4); mat('plastic_white', '#f4f4f2', 0.35); mat('rubber', '#1c1d1f', 0.85)
mat('sidewalk', '#a39d92', 0.85); mat('curb', '#9c9890', 0.8); mat('asphalt', '#3b3d40', 0.9); mat('road_line', '#e8e4d6', 0.7)
mat('bark', '#6b5441', 0.9); mat('leaf_a', '#6f9a4a', 0.8); mat('leaf_b', '#58853c', 0.8); mat('leaf_c', '#86ad5c', 0.8); mat('soil', '#4a3b2f', 0.95)
mat('bldg_a', '#cfc6b6', 0.85); mat('bldg_b', '#b7a591', 0.85); mat('bldg_c', '#a9b3b8', 0.85); mat('bldg_d', '#d8cfc4', 0.85); mat('win_dark', '#2b3a44', 0.08, 0.3)
mat('awning', '#c96b4a', 0.8); mat('shutter', '#a8adb0', 0.4, 0.8)
mat('signs', '#ffffff', 0.6, tex='signs.png'); mat('signs_lit', '#ffffff', 0.5, tex='signs.png', temit=True, estr=1.2)
mat('labels', '#ffffff', 0.38, tex='labels.jpg'); mat('can_top', '#d5d8db', 0.25, 1.0); mat('cap', '#f7f7f5', 0.4); mat('tray', '#1f2022', 0.5)

# ───────────────────────── 덩어리 모으기
class Acc:
    def __init__(s, name): s.name = name; s.v = []; s.f = []
    def add(s, verts, faces, m, uvs=None, smooth=True):
        o = len(s.v); s.v += [tuple(v) for v in verts]
        for i, f in enumerate(faces): s.f.append((tuple(o + k for k in f), m, uvs[i] if uvs else None, smooth))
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

def box(group, m, x0, x1, y0, y1, z0, z1, bevel=0.008, seg=2, rz=0.0):
    """모서리를 둥글린 상자. 좌표는 두 귀퉁이."""
    sx, sy, sz = abs(x1 - x0), abs(y1 - y0), abs(z1 - z0)
    vs, fs = rbox_geo(sx, sy, sz, bevel, seg)
    c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    if rz: R = Matrix.Rotation(rz, 3, 'Z'); vs = [R @ v + c for v in vs]
    else: vs = [v + c for v in vs]
    acc(group).add(vs, fs, m)

def lathe_geo(prof, seg=16, cap0=True, cap1=True):
    """(반지름, 높이) 줄을 돌려 만든 통. 면마다 (u0,u1,v0,v1) 도 돌려준다(v 는 높이)."""
    vs, fs, info = [], [], []
    n = len(prof)
    for r, z in prof:
        for k in range(seg): a = 2 * math.pi * k / seg; vs.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(n - 1):
        for k in range(seg):
            k2 = (k + 1) % seg
            fs.append((i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k)); info.append(('side', k / seg, (k + 1) / seg, prof[i][1], prof[i + 1][1]))
    if cap0: fs.append(tuple(range(seg - 1, -1, -1))); info.append(('cap', 0, 0, 0, 0))
    if cap1: fs.append(tuple((n - 1) * seg + k for k in range(seg))); info.append(('cap', 0, 0, 0, 0))
    return vs, fs, info

def cyl(group, m, x, y, z0, z1, r, seg=14, r1=None):
    vs, fs, _ = lathe_geo([(r, z0), (r if r1 is None else r1, z1)], seg)
    acc(group).add([(v[0] + x, v[1] + y, v[2]) for v in vs], fs, m)

def tube(group, m, p0, p1, r, seg=10):
    """두 점을 잇는 둥근 막대."""
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; L = d.length
    vs, fs, _ = lathe_geo([(r, 0), (r, L)], seg)
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    acc(group).add([q @ Vector(v) + p0 for v in vs], fs, m)

# 그림(간판 · 포스터) 한 장을 붙인 네모
SW, SH = LAB['signSize']
def sign(group, key, center, w, h, face='-y', lit=False, flip=False):
    x, y, ww, hh = LAB['signs'][key]
    u0, u1, v1, v0 = x / SW, (x + ww) / SW, 1 - y / SH, 1 - (y + hh) / SH
    cx, cy, cz = center; a, b = w / 2, h / 2
    if face == '-y': vs = [(cx - a, cy, cz - b), (cx + a, cy, cz - b), (cx + a, cy, cz + b), (cx - a, cy, cz + b)]
    elif face == '+y': vs = [(cx + a, cy, cz - b), (cx - a, cy, cz - b), (cx - a, cy, cz + b), (cx + a, cy, cz + b)]
    elif face == '-x': vs = [(cx, cy + a, cz - b), (cx, cy - a, cz - b), (cx, cy - a, cz + b), (cx, cy + a, cz + b)]
    elif face == '+x': vs = [(cx, cy - a, cz - b), (cx, cy + a, cz - b), (cx, cy + a, cz + b), (cx, cy - a, cz + b)]
    elif face == '+z': vs = [(cx - a, cy - b, cz), (cx + a, cy - b, cz), (cx + a, cy + b, cz), (cx - a, cy + b, cz)]     # 바닥에 깐 것. 가게로 들어오는 사람이 바로 읽는다
    else: vs = [(cx + a, cy + b, cz), (cx - a, cy + b, cz), (cx - a, cy - b, cz), (cx + a, cy - b, cz)]                 # '-z' 바닥에 깐 것. 안쪽에서 문 쪽을 보는 사람이 바로 읽는다
    acc(group).add(vs, [(0, 1, 2, 3)], 'signs_lit' if lit else 'signs', uvs=[[(u0, v0), (u1, v0), (u1, v1), (u0, v1)]], smooth=False)

# ───────────────────────── 치수
W0, W1, D, H = -5.0, 4.2, 9.0, 2.9
DX0, DX1 = -0.3, 1.5
SILL, HEAD = 0.30, 2.30

# ───────────────────────── 거리
def street():
    g = 'street'
    box(g, 'sidewalk', -16, 16, -4.2, -0.2, -0.12, 0.0, 0)
    box(g, 'curb', -16, 16, -4.42, -4.2, -0.12, 0.02, 0.02)
    box(g, 'asphalt', -16, 16, -11.5, -4.42, -0.2, -0.12, 0)
    for i in range(-5, 6): box(g, 'road_line', i * 3.0 - 0.9, i * 3.0 + 0.9, -8.05, -7.9, -0.121, -0.117, 0)
    box(g, 'curb', -16, 16, -11.72, -11.5, -0.12, 0.02, 0.02)
    box(g, 'sidewalk', -16, 16, -15, -11.72, -0.12, 0.0, 0)
    # 가로수 둘과 나무 둘레의 쇠 덮개
    for tx, ty, s in ((-3.3, -3.35, 1.0), (4.6, -3.4, 0.9)):
        box(g, 'soil', tx - 0.6, tx + 0.6, ty - 0.6, ty + 0.6, -0.02, 0.012, 0)
        for k in range(7): box(g, 'metal_frame', tx - 0.6 + k * 0.19, tx - 0.6 + k * 0.19 + 0.1, ty - 0.6, ty + 0.6, 0.0, 0.03, 0.006)
        box(g, 'metal_frame', tx - 0.64, tx + 0.64, ty - 0.64, ty - 0.58, 0.0, 0.035, 0.006); box(g, 'metal_frame', tx - 0.64, tx + 0.64, ty + 0.58, ty + 0.64, 0.0, 0.035, 0.006)
        tree(tx, ty, s)
    # 벤치(가게 왼쪽 창 앞)
    bx, by = -2.6, -0.85
    for k in range(4): box(g, 'wood', bx - 0.8, bx + 0.8, by - 0.19 + k * 0.105, by - 0.19 + k * 0.105 + 0.085, 0.43, 0.46, 0.008)
    for k in range(3): box(g, 'wood', bx - 0.8, bx + 0.8, by + 0.235, by + 0.265, 0.54 + k * 0.12, 0.54 + k * 0.12 + 0.095, 0.008)
    for sx in (-0.72, 0.72):
        box(g, 'metal_frame', bx + sx - 0.025, bx + sx + 0.025, by - 0.2, by - 0.15, 0.0, 0.62, 0.008)
        box(g, 'metal_frame', bx + sx - 0.025, bx + sx + 0.025, by + 0.22, by + 0.27, 0.0, 0.92, 0.008)
        box(g, 'metal_frame', bx + sx - 0.025, bx + sx + 0.025, by - 0.2, by + 0.27, 0.39, 0.43, 0.008)
        box(g, 'metal_frame', bx + sx - 0.03, bx + sx + 0.03, by - 0.22, by + 0.27, 0.6, 0.635, 0.012)
    # 화분
    for px in (-4.45, 4.05):
        box(g, 'facade_dark', px - 0.28, px + 0.28, -0.75, -0.3, 0.0, 0.5, 0.02); box(g, 'soil', px - 0.24, px + 0.24, -0.71, -0.34, 0.46, 0.49, 0)
        blob(g, px, -0.52, 0.72, 0.36, 0.3, ('leaf_a', 'leaf_b', 'leaf_c'), 5)
    # 세워 둔 알림판(문 오른쪽)
    ax, ay = 2.35, -1.05
    box(g, 'wood_dark', ax - 0.3, ax + 0.3, ay - 0.02, ay + 0.02, 0.0, 0.95, 0.01)
    sign(g, 'poster_milk', (ax, ay - 0.022, 0.55), 0.52, 0.7)
    # 길 건너 건물과 옆 건물
    for x0, x1, h, m in ((-16, -9.5, 9.5, 'bldg_a'), (-9.5, -3, 7.0, 'bldg_c'), (-3, 4.5, 11.0, 'bldg_d'), (4.5, 10, 8.0, 'bldg_b'), (10, 16, 10.0, 'bldg_a')):
        building(x0, x1, -21, -15, h, m, front=+1)
    building(-12.5, W0 - 0.2, 0, 9, 6.8, 'bldg_b', front=-1, shop='shutter')
    building(W1 + 0.2, 11.5, 0, 9, 7.4, 'bldg_c', front=-1, shop='awning')
    # 가로등
    lx, ly = -4.3, -3.9
    cyl(g, 'metal_frame', lx, ly, 0.0, 0.5, 0.07, 12, 0.05); cyl(g, 'metal_frame', lx, ly, 0.5, 4.2, 0.05, 12, 0.04)
    box(g, 'metal_frame', lx - 0.06, lx + 0.06, ly, ly + 0.9, 4.15, 4.23, 0.03); box(g, 'plastic_white', lx - 0.1, lx + 0.1, ly + 0.55, ly + 0.95, 4.09, 4.15, 0.02)

def blob(g, x, y, z, r, rz_, mats, n, seed=None):
    """울퉁불퉁한 잎 뭉치 여럿."""
    rr = random.Random(seed if seed is not None else int(x * 131 + y * 17))
    for i in range(n):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
        cx, cy, cz = x + rr.uniform(-r, r) * 0.7, y + rr.uniform(-r, r) * 0.7, z + rr.uniform(-rz_, rz_) * 0.8
        s = r * rr.uniform(0.55, 0.85)
        vs = []
        for v in bm.verts:
            n3 = noise.noise(Vector((v.co.x * 1.5 + i, v.co.y * 1.5, v.co.z * 1.5 + cx))) + 0.5 * noise.noise(Vector((v.co.x * 4.2 + i, v.co.y * 4.2 + cy, v.co.z * 4.2)))
            k = s * (1 + 0.2 * n3)
            vs.append((cx + v.co.x * k, cy + v.co.y * k, cz + v.co.z * k * 0.85))
        acc('leaves').add(vs, [[v.index for v in f.verts] for f in bm.faces], mats[i % len(mats)]); bm.free()

def tree(x, y, s):
    g = 'street'; pts = [(x, y, 0.0, 0.16), (x + 0.03, y, 1.0, 0.13), (x - 0.04, y + 0.03, 2.1, 0.11), (x + 0.02, y, 3.0 * s + 0.2, 0.08)]
    seg = 10; vs = []; fs = []
    for (px, py, pz, r) in pts:
        for k in range(seg): a = 2 * math.pi * k / seg; vs.append((px + r * s * math.cos(a), py + r * s * math.sin(a), pz))
    for i in range(len(pts) - 1):
        for k in range(seg): k2 = (k + 1) % seg; fs.append((i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k))
    acc(g).add(vs, fs, 'bark')
    top = 3.0 * s + 0.2
    for a, ln in ((0.6, 1.1), (2.5, 1.0), (4.4, 1.2)):
        tube(g, 'bark', (x, y, top - 0.5), (x + math.cos(a) * ln * 0.6, y + math.sin(a) * ln * 0.6, top + 0.5), 0.045 * s, 7)
    blob(g, x, y, top + 0.9 * s, 1.35 * s, 0.7 * s, ('leaf_a', 'leaf_b', 'leaf_c'), 9, seed=int(x * 7))

def building(x0, x1, y0, y1, h, m, front=+1, shop=None):
    """창이 줄지어 난 건물 한 채. front = +1 이면 +Y 쪽 면, −1 이면 −Y 쪽 면이 길을 본다."""
    g = 'street'; box(g, m, x0, x1, y0, y1, 0, h, 0.03, 1)
    fy = y1 if front > 0 else y0; n = max(2, int((x1 - x0) / 1.9)); w = (x1 - x0) / n
    z = 3.6 if shop else 0.9
    while z + 1.5 < h:
        for i in range(n):
            cx = x0 + (i + 0.5) * w
            box(g, 'alu', cx - 0.62, cx + 0.62, fy - 0.04, fy + 0.04, z - 0.04, z + 1.24, 0.01)
            box(g, 'win_dark', cx - 0.56, cx + 0.56, fy - 0.05, fy + 0.05, z + 0.02, z + 1.18, 0)
            box(g, 'alu', cx - 0.02, cx + 0.02, fy - 0.055, fy + 0.055, z + 0.02, z + 1.18, 0)
        z += 2.3
    box(g, 'facade_dark', x0 - 0.05, x1 + 0.05, y0 - 0.05, y1 + 0.05, h, h + 0.25, 0.02)
    if shop == 'shutter':
        box(g, 'shutter', x1 - 4.6, x1 - 1.0, fy - 0.06, fy, 0.0, 2.5, 0)
        for k in range(22): box(g, 'alu', x1 - 4.6, x1 - 1.0, fy - 0.075, fy - 0.05, 0.05 + k * 0.11, 0.05 + k * 0.11 + 0.05, 0.01)
        box(g, 'facade_dark', x1 - 4.8, x1 - 0.8, fy - 0.2, fy, 2.5, 3.1, 0.02)
    if shop == 'awning':
        box(g, 'win_dark', x0 + 1.0, x0 + 4.4, fy - 0.05, fy, 0.5, 2.4, 0); box(g, 'alu', x0 + 0.95, x0 + 4.45, fy - 0.07, fy, 0.42, 0.5, 0.01)
        vs = [(x0 + 0.8, fy, 2.95), (x0 + 4.6, fy, 2.95), (x0 + 4.6, fy - 1.0, 2.5), (x0 + 0.8, fy - 1.0, 2.5), (x0 + 0.8, fy - 1.0, 2.36), (x0 + 4.6, fy - 1.0, 2.36)]
        acc(g).add(vs, [(0, 3, 2, 1), (3, 4, 5, 2)], 'awning', smooth=False)

# ───────────────────────── 건물 앞면
def facade():
    g = 'shell'
    box(g, 'facade', W0 - 0.2, -4.7, -0.2, 0.0, 0, 3.5); box(g, 'facade', 3.9, W1 + 0.2, -0.2, 0.0, 0, 3.5)       # 양쪽 기둥
    box(g, 'facade_dark', W0 - 0.2, W1 + 0.2, -0.2, 0.0, HEAD + 0.06, 2.5)                                           # 창 위 띠
    box(g, 'facade', W0 - 0.2, W1 + 0.2, -0.2, 0.0, 3.36, 7.2, 0.02)                                                  # 2층 벽
    for cx in (-3.4, -1.2, 1.0, 3.0):
        box(g, 'alu', cx - 0.7, cx + 0.7, -0.24, -0.16, 4.3, 5.7, 0.01); box(g, 'win_dark', cx - 0.64, cx + 0.64, -0.25, -0.15, 4.36, 5.64, 0); box(g, 'alu', cx - 0.02, cx + 0.02, -0.26, -0.15, 4.36, 5.64, 0)
    box(g, 'facade_dark', W0 - 0.25, W1 + 0.25, -0.25, 0.05, 7.2, 7.45, 0.02)
    for x0, x1 in ((-4.7, DX0 - 0.2), (DX1 + 0.2, 3.9)): box(g, 'kick', x0, x1, -0.2, 0.0, 0, SILL, 0.01)             # 창 아래 낮은 벽
    box(g, 'facade', DX0 - 0.2, DX0, -0.2, 0.0, 0, HEAD + 0.06); box(g, 'facade', DX1, DX1 + 0.2, -0.2, 0.0, 0, HEAD + 0.06)   # 문 옆 기둥
    # 간판 상자(빛이 나는 판)
    box(g, 'metal_frame', W0 - 0.1, W1 + 0.1, -0.42, -0.2, 2.5, 3.36, 0.02)
    sign('lit', 'sign', ((W0 + W1) / 2, -0.424, 2.93), W1 - W0 + 0.1, 0.8, lit=True)
    # 창틀(알루미늄)과 유리
    fr = 'metal_frame'
    def window(x0, x1, mullions):
        box(g, fr, x0, x1, -0.14, -0.06, SILL, SILL + 0.06, 0.008); box(g, fr, x0, x1, -0.14, -0.06, HEAD, HEAD + 0.06, 0.008)
        for x in [x0 + 0.03] + mullions + [x1 - 0.03]: box(g, fr, x - 0.03, x + 0.03, -0.14, -0.06, SILL, HEAD + 0.06, 0.008)
        box('glass', 'glass', x0 + 0.03, x1 - 0.03, -0.106, -0.094, SILL + 0.03, HEAD + 0.03, 0)
    window(-4.7, DX0 - 0.2, [-3.33, -1.92]); window(DX1 + 0.2, 3.9, [2.8])
    # 문틀과 문 위 상자(자동문 장치), 문턱
    box(g, fr, DX0, DX0 + 0.06, -0.14, 0.0, 0, HEAD + 0.06, 0.008); box(g, fr, DX1 - 0.06, DX1, -0.14, 0.0, 0, HEAD + 0.06, 0.008)
    box(g, fr, DX0, DX1, -0.16, 0.02, 2.22, HEAD + 0.06, 0.012); box(g, 'plastic_dark', 0.52, 0.68, -0.175, -0.16, 2.26, 2.31, 0.01)
    box(g, 'alu', DX0, DX1, -0.2, 0.06, -0.01, 0.012, 0.004)
    # 문짝 둘: 안쪽 면에서 옆으로 미끄러진다
    for name, cx in (('door_L', 0.165), ('door_R', 1.035)):
        w = 0.87; x0, x1 = cx - w / 2, cx + w / 2; y0, y1 = -0.045, 0.005
        for a, b in ((x0, x0 + 0.05), (x1 - 0.05, x1)): box(name, 'alu', a, b, y0, y1, 0.015, 2.215, 0.008)
        box(name, 'alu', x0, x1, y0, y1, 0.015, 0.11, 0.008); box(name, 'alu', x0, x1, y0, y1, 2.155, 2.215, 0.008)
        box(name, 'glass', x0 + 0.05, x1 - 0.05, -0.026, -0.014, 0.11, 2.155, 0)
        sign(name, 'sticker_door', (cx, -0.0275, 1.32), 0.3, 0.3)
    # 창에 붙인 것
    sign('decal', 'poster_gimbap', (-1.25, -0.108, 1.25), 0.6, 0.8); sign('decal', 'poster_snack', (3.35, -0.108, 1.25), 0.6, 0.8)
    sign('decal', 'sticker_hours', (1.86, -0.108, 1.45), 0.26, 0.26)

# ───────────────────────── 가게 안: 바닥 · 벽 · 천장
def room():
    g = 'shell'
    box('floor', 'floor_tile', W0, W1, 0.0, D, -0.08, 0.0, 0)
    box(g, 'wall_in', W0 - 0.2, W0, 0, D + 0.2, 0, H); box(g, 'wall_in', W1, W1 + 0.2, 0, D + 0.2, 0, H); box(g, 'wall_in', W0, W1, D, D + 0.2, 0, H)
    box(g, 'wall_in', W0, W1, -0.05, 0.0, HEAD + 0.06, H)
    for x0, x1 in ((W0, -4.7), (3.9, W1)): box(g, 'wall_in', x0, x1, -0.02, 0.0, 0, HEAD + 0.06, 0)
    box(g, 'teal', W0, W1, D - 0.012, D, 2.42, 2.6, 0); box(g, 'teal', W0, W0 + 0.012, 0, D, 2.42, 2.6, 0); box(g, 'teal', W1 - 0.012, W1, 0, D, 2.42, 2.6, 0)   # 벽 위쪽 색 띠
    box('ceil', 'ceiling', W0, W1, 0.0, D, H, H + 0.08, 0)
    # 천장 틀(가는 줄)과 조명 판
    for i in range(1, 16): box('ceil', 'alu', W0 + i * 0.6 - 0.012, W0 + i * 0.6 + 0.012, 0, D, H - 0.012, H + 0.002, 0)
    for j in range(1, 15): box('ceil', 'alu', W0, W1, j * 0.6 - 0.012, j * 0.6 + 0.012, H - 0.012, H + 0.002, 0)
    for cx in (-3.8, -1.4, 1.0, 3.4):
        for cy in (1.2, 3.6, 6.0, 8.1):
            box('ceil', 'alu', cx - 0.62, cx + 0.62, cy - 0.32, cy + 0.32, H - 0.03, H, 0.006)
            box('lit', 'led_panel', cx - 0.58, cx + 0.58, cy - 0.28, cy + 0.28, H - 0.034, H - 0.02, 0)
    # 천장 에어컨
    box('ceil', 'plastic_white', -0.65, 0.15, 4.4, 5.2, H - 0.06, H, 0.02); box('ceil', 'shelf_dark', -0.5, 0.0, 4.55, 5.05, H - 0.065, H - 0.055, 0)
    # 들어오는 깔개, 줄 서는 자리 표시
    box('floor', 'rubber', DX0 + 0.1, DX1 - 0.1, 0.12, 0.92, 0.0, 0.012, 0.004)
    sign('decal', 'mat', ((DX0 + DX1) / 2, 0.52, 0.0135), 1.5, 0.72, face='+z')
    for qy in (2.55, 3.65, 4.75): sign('decal', 'foot', (1.85, qy, 0.004), 0.5, 0.5, face='-z')

# ───────────────────────── 진열대
INST = {}; INST_COLD = {}
PRODUCTS = {}     # 이름 → (너비 w, 깊이 d, 높이 h)
LEVELS = (0.17, 0.47, 0.76, 1.04, 1.30)
def put(name, x, y, z, rot, cold=False):
    (INST_COLD if cold else INST).setdefault(name, []).extend([round(x, 4), round(y, 4), round(z, 4), round(rot, 3)])

def stock(names, P, A, N, L, depth, z, clear, cold=False, rows=3, jit=1.0):
    """선반 한 칸을 채운다. P(선반 앞 가장자리)에서 A 쪽으로 L 만큼, 통로 쪽(바깥)이 N. names 를 차례로 나눠 놓는다."""
    P, A, N = Vector(P), Vector(A), Vector(N)
    seg = L / len(names)
    rot0 = math.atan2(N.x, -N.y)
    for si, nm in enumerate(names):
        w, d, h = PRODUCTS[nm]
        if h > clear: continue
        n = max(1, int((seg - 0.02) / (w + 0.012))); step = (seg - 0.02) / n
        nr = max(1, min(rows, int((depth - 0.03) / (d + 0.008))))
        for k in range(n):
            if rnd.random() < 0.035 * jit: continue                        # 군데군데 한 개 빠진 자리
            for r in range(nr):
                if r > 0 and rnd.random() < 0.08 * jit: break
                p = P + A * (si * seg + 0.01 + (k + 0.5) * step + rnd.uniform(-0.004, 0.004) * jit) - N * (0.03 + d / 2 + r * (d + 0.008) + rnd.uniform(0, 0.006) * jit)
                put(nm, p.x, p.y, z, rot0 + rnd.uniform(-0.05, 0.05) * jit, cold)

def gondola(cx, y0, y1, sides=(-1, 1), plan=None, wall=False, endcap=None, header=None):
    """통로 따라 길게 놓인 진열대. sides: 어느 쪽에 선반이 있는지(−1 왼쪽, +1 오른쪽)."""
    g = 'fixtures'; depth = 0.36; top = 1.58 if not wall else 2.05
    levels = LEVELS if not wall else LEVELS + (1.56, 1.80)
    half = depth + 0.02 if len(sides) == 2 else depth / 2 + 0.02
    cxb = cx if len(sides) == 2 else cx - sides[0] * depth / 2          # 등판 자리
    if len(sides) == 2: box(g, 'shelf_dark', cx - half, cx + half, y0, y1, 0.0, 0.13, 0.01)
    else: box(g, 'shelf_dark', min(cxb, cxb + sides[0] * (depth + 0.02)), max(cxb, cxb + sides[0] * (depth + 0.02)), y0, y1, 0.0, 0.13, 0.01)
    box(g, 'shelf_back', cxb - 0.015, cxb + 0.015, y0, y1, 0.13, top, 0.004)
    box(g, 'shelf', cxb - 0.03, cxb + 0.03, y0 - 0.01, y1 + 0.01, top, top + 0.03, 0.008)
    nb = max(1, round((y1 - y0) / 0.9)); bay = (y1 - y0) / nb
    for i in range(nb + 1): box(g, 'shelf', cxb - 0.03, cxb + 0.03, y0 + i * bay - 0.02, y0 + i * bay + 0.02, 0.0, top, 0.006)
    for s in sides:
        xa, xb = cxb + s * 0.015, cxb + s * (0.015 + depth)
        for li, z in enumerate(levels):
            box(g, 'shelf', min(xa, xb), max(xa, xb), y0 + 0.005, y1 - 0.005, z - 0.022, z, 0.004)
            # 선반 앞 가격표 띠
            px = xb + s * 0.004; ty = (y0 + y1) / 2
            box(g, 'shelf', min(xb, xb + s * 0.008), max(xb, xb + s * 0.008), y0 + 0.005, y1 - 0.005, z - 0.045, z + 0.004, 0.002)
            L = y1 - y0 - 0.02; n = max(1, round(L / 2.0))
            for k in range(n): sign('decal', 'tags', (px + s * 0.0055, y0 + 0.01 + (k + 0.5) * L / n, z - 0.02), L / n, 0.04, face='+x' if s > 0 else '-x')
            clear = (levels[li + 1] - z - 0.03) if li + 1 < len(levels) else (top - z + 0.25 if not wall else 0.3)
            for b in range(nb):
                names = plan(s, li, b)
                if names: stock(names, (xb, y0 + b * bay + 0.02 if s < 0 else y0 + (b + 1) * bay - 0.02, 0), (0, 1 if s < 0 else -1, 0), (s, 0, 0), bay - 0.04, depth, z, clear)
    if endcap:   # 문 쪽 끝에 붙인 작은 진열대
        ex0, ex1 = cx - 0.42, cx + 0.42; ey = y0 - 0.02
        box(g, 'shelf_dark', ex0, ex1, ey - 0.34, ey, 0.0, 0.13, 0.01); box(g, 'shelf_back', ex0, ex1, ey - 0.02, ey, 0.13, 1.58, 0.004)
        for x in (ex0, ex1): box(g, 'shelf', x - 0.02, x + 0.02, ey - 0.03, ey, 0.0, 1.58, 0.006)
        for li, z in enumerate(LEVELS):
            box(g, 'shelf', ex0, ex1, ey - 0.32, ey - 0.02, z - 0.022, z, 0.004); box(g, 'shelf', ex0, ex1, ey - 0.328, ey - 0.32, z - 0.045, z + 0.004, 0.002)
            sign('decal', 'tags', ((ex0 + ex1) / 2, ey - 0.3295, z - 0.02), 0.82, 0.04, face='-y')
            clear = (LEVELS[li + 1] - z - 0.03) if li + 1 < len(LEVELS) else 0.4
            stock(endcap[li % len(endcap)], (ex0 + 0.02, ey - 0.32, 0), (1, 0, 0), (0, -1, 0), 0.8, 0.3, z, clear)
    if header:
        hy = (y0 + y1) / 2
        for a in (-0.7, 0.7): tube('fixtures', 'alu', (cx, hy + a, H), (cx, hy + a, 2.28), 0.006, 6)
        box('fixtures', 'teal', cx - 0.012, cx + 0.012, hy - 0.8, hy + 0.8, 1.98, 2.28, 0.004)
        sign('decal', header, (cx - 0.0135, hy, 2.13), 1.6, 0.3, face='-x'); sign('decal', header, (cx + 0.0135, hy, 2.13), 1.6, 0.3, face='+x')

SNACK = ['bag_shrimp', 'bag_potato', 'bag_corn', 'bag_honey', 'bag_onion']
BOXES = ['box_cookie', 'box_cracker', 'box_pie']
RAMEN = ['cup_red', 'cup_mild', 'cup_udon']
SWEET = ['bar_choco', 'pouch_jelly']
DRINK = ['pet_water', 'pet_tea', 'pet_juice', 'pet_sport', 'can_cider', 'can_orange', 'can_coffee']
def plan_from(table):
    def f(s, li, b): r = table[(li + b * 2 + (0 if s < 0 else 1)) % len(table)]; return r if isinstance(r, list) else [r]
    return f

def fixtures():
    y0, y1 = 3.0, 7.5
    gondola(-3.2, y0, y1, plan=plan_from(SNACK + [['box_cookie', 'box_cracker']] + SNACK[::-1] + ['box_pie']), endcap=[['bag_potato'], ['bag_shrimp'], ['bag_honey', 'bag_corn']], header='header_snack')
    gondola(-1.5, y0, y1, plan=plan_from(RAMEN + [['bar_choco', 'pouch_jelly']] + BOXES + [['cup_red', 'cup_mild']] + ['pouch_jelly', 'tissue']), endcap=[['cup_red'], ['cup_mild'], ['cup_udon']], header='header_ramen')
    gondola(0.2, y0, y1, plan=plan_from([['pet_water', 'pet_tea'], ['can_cider', 'can_orange'], 'pet_juice', ['can_coffee', 'pet_sport'], 'tissue', ['bar_choco', 'pouch_jelly'], 'box_cookie', 'bag_onion']), endcap=[['box_pie'], ['bar_choco', 'pouch_jelly'], ['box_cookie', 'box_cracker']], header='header_drink')
    gondola(W0 + 0.21, 1.6, 8.15, sides=(1,), wall=True, plan=plan_from(SNACK + BOXES + [['pouch_jelly', 'bar_choco']] + ['tissue', 'sandwich', 'bag_potato', 'box_pie']))
    cold_wall(); counter(); window_bar(); right_wall()

def cold_wall():
    """안쪽 벽의 음료 냉장고. 유리문 여덟, 안에서 빛이 난다."""
    g = 'cold'; x0, x1 = W0 + 0.02, 2.3; yf = D - 0.78; n = 8; w = (x1 - x0) / n
    box(g, 'cold_body', x0, x1, yf, D, 0.0, 0.2, 0.01); box(g, 'cold_body', x0, x1, yf - 0.02, D, 2.08, 2.42, 0.01)
    box(g, 'cold_in', x0, x1, D - 0.05, D - 0.03, 0.2, 2.08, 0)                         # 안쪽 벽(빛)
    box(g, 'cold_body', x0 - 0.0, x0 + 0.04, yf, D, 0.2, 2.08, 0.004); box(g, 'cold_body', x1 - 0.04, x1, yf, D, 0.2, 2.08, 0.004)
    box(g, 'shelf_dark', x0, x1, yf + 0.02, yf + 0.05, 0.02, 0.17, 0.004)                # 아래 바람 구멍
    sign('lit', 'header_drink', (x0 + (x1 - x0) * 0.25, yf - 0.022, 2.25), 1.7, 0.3, lit=True)
    sign('lit', 'header_fresh', (x0 + (x1 - x0) * 0.75, yf - 0.022, 2.25), 1.7, 0.3, lit=True)
    lv = (0.24, 0.6, 0.96, 1.32, 1.68)
    plans = [['tri_tuna', 'tri_kimchi', 'tri_bulgogi', 'dosirak', 'sandwich'], ['yogurt', 'milk_straw', 'milk_banana', 'milk_choco', 'milk_1l'],
             ['milk_1l', 'milk_white', 'milk_white', 'milk_choco', 'yogurt'], ['pet_water', 'pet_tea', 'pet_juice', 'pet_sport', 'pet_water'],
             ['can_cider', 'can_orange', 'can_coffee', 'pet_juice', 'pet_tea'], ['pet_sport', 'can_cider', 'pet_water', 'can_orange', 'can_coffee'],
             ['milk_banana', 'milk_straw', 'yogurt', 'pet_tea', 'milk_1l'], ['can_coffee', 'pet_juice', 'can_cider', 'pet_sport', 'pet_water']]
    for i in range(n):
        dx0, dx1 = x0 + i * w, x0 + (i + 1) * w
        box(g, 'shelf_dark', dx0 - 0.025, dx0 + 0.025, yf - 0.01, yf + 0.06, 0.2, 2.08, 0.006)                      # 문 사이 기둥
        box('lit', 'cold_led', dx0 + 0.03, dx0 + 0.045, yf + 0.07, yf + 0.085, 0.24, 2.04, 0)                       # 세로 빛 줄
        box('lit', 'cold_led', dx1 - 0.045, dx1 - 0.03, yf + 0.07, yf + 0.085, 0.24, 2.04, 0)
        for li, z in enumerate(lv):
            box(g, 'shelf', dx0 + 0.03, dx1 - 0.03, yf + 0.1, D - 0.06, z - 0.015, z, 0.003)
            box(g, 'shelf', dx0 + 0.03, dx1 - 0.03, yf + 0.095, yf + 0.103, z - 0.03, z + 0.012, 0.002)
            names = [plans[i][li]] if li % 2 else [plans[i][li], plans[(i + 3) % n][(li + 1) % 5]]
            stock(names, (dx0 + 0.04, yf + 0.1, 0), (1, 0, 0), (0, -1, 0), w - 0.08, 0.5, z, 0.33, cold=True, rows=4, jit=0.5)
        # 유리문: 틀 · 유리 · 손잡이
        dg = 'cold_door' if i != 2 else 'fdoor_milk'                 # 우유 칸의 문은 따로 둔다(열린다)
        for a, b in ((dx0 + 0.03, dx0 + 0.07), (dx1 - 0.07, dx1 - 0.03)): box(dg, 'metal_frame', a, b, yf - 0.03, yf + 0.01, 0.22, 2.06, 0.006)
        box(dg, 'metal_frame', dx0 + 0.03, dx1 - 0.03, yf - 0.03, yf + 0.01, 0.22, 0.26, 0.006); box(dg, 'metal_frame', dx0 + 0.03, dx1 - 0.03, yf - 0.03, yf + 0.01, 2.02, 2.06, 0.006)
        box('glass' if i != 2 else dg, 'glass_cold', dx0 + 0.07, dx1 - 0.07, yf - 0.015, yf - 0.005, 0.26, 2.02, 0)
        hx = dx1 - 0.11 if i % 2 == 0 else dx0 + 0.11
        tube(dg, 'chrome', (hx, yf - 0.065, 0.95), (hx, yf - 0.065, 1.4), 0.011, 8)
        for hz in (0.98, 1.37): tube(dg, 'chrome', (hx, yf - 0.065, hz), (hx, yf - 0.02, hz), 0.008, 6)
    box(g, 'shelf_dark', x1 - 0.025, x1 + 0.025, yf - 0.01, yf + 0.06, 0.2, 2.08, 0.006)
    # 냉장고 오른쪽: 직원 문
    box('shell', 'wood_dark', 2.75, 3.65, D - 0.03, D, 0, 2.05, 0.01); box('shell', 'metal_frame', 2.7, 3.7, D - 0.04, D - 0.01, 2.05, 2.1, 0.006)
    tube('shell', 'chrome', (2.85, D - 0.06, 1.0), (2.95, D - 0.06, 1.0), 0.012, 8)

def counter():
    g = 'fixtures'; x0, x1, y0, y1 = 2.55, 3.2, 1.25, 4.5
    box(g, 'wood', x0 + 0.03, x1, y0 + 0.03, y1 - 0.03, 0.1, 0.9, 0.006); box(g, 'shelf_dark', x0 + 0.06, x1, y0 + 0.06, y1 - 0.06, 0.0, 0.1, 0.004)
    box(g, 'teal', x0 + 0.022, x0 + 0.032, y0 + 0.03, y1 - 0.03, 0.62, 0.8, 0.002)
    box(g, 'counter_top', x0 - 0.04, x1 + 0.03, y0 - 0.02, y1 + 0.02, 0.9, 0.945, 0.012, 3)
    sign('decal', 'counter_sign', (x0 + 0.021, (y0 + y1) / 2 - 0.5, 0.42), 1.3, 0.32, face='-x')
    # 계산대 앞 작은 진열(초코 바, 젤리)
    for z in (0.16, 0.36): box(g, 'shelf', x0 - 0.16, x0 + 0.03, 3.3, 4.4, z - 0.018, z, 0.003)
    stock(['bar_choco', 'pouch_jelly'], (x0 - 0.15, 4.38, 0), (0, -1, 0), (-1, 0, 0), 1.06, 0.17, 0.16, 0.19)
    stock(['pouch_jelly', 'bar_choco'], (x0 - 0.15, 4.38, 0), (0, -1, 0), (-1, 0, 0), 1.06, 0.17, 0.36, 0.2)
    # 계산기(화면 · 받침), 손님 쪽 화면, 카드 단말기, 찍는 기계
    py = 2.35
    box(g, 'plastic_dark', 2.92, 3.1, py - 0.14, py + 0.14, 0.945, 0.975, 0.008); tube(g, 'plastic_dark', (3.0, py, 0.97), (3.0, py, 1.16), 0.022, 10)
    box(g, 'plastic_dark', 2.975, 3.005, py - 0.2, py + 0.2, 1.1, 1.38, 0.012); sign('lit', 'screen2', (3.0065, py, 1.24), 0.36, 0.24, face='+x', lit=True)
    box(g, 'plastic_dark', 2.905, 2.925, py - 0.13, py + 0.13, 1.16, 1.3, 0.008); sign('lit', 'screen', (2.9035, py, 1.23), 0.24, 0.1, face='-x', lit=True)
    box(g, 'plastic_dark', 2.62, 2.72, py - 0.42, py - 0.33, 0.945, 0.965, 0.006); box(g, 'plastic_dark', 2.63, 2.71, py - 0.415, py - 0.335, 0.96, 1.0, 0.01, 2, 0.0)   # 카드 단말기
    box('lit', 'cold_led', 2.645, 2.695, py - 0.4, py - 0.37, 1.0, 1.002, 0)
    box(g, 'plastic_dark', 2.7, 2.82, py + 0.3, py + 0.42, 0.945, 0.96, 0.006); tube(g, 'plastic_dark', (2.76, py + 0.36, 0.95), (2.76, py + 0.36, 1.12), 0.012, 8); box(g, 'plastic_dark', 2.71, 2.81, py + 0.32, py + 0.4, 1.1, 1.17, 0.015)   # 찍는 기계
    box(g, 'plastic_white', 2.9, 3.08, py + 0.5, py + 0.68, 0.945, 1.05, 0.012)                                                # 영수증 기계
    # 계산대 위 바구니 진열(젤리)
    box(g, 'shelf', 2.6, 2.86, 3.55, 4.35, 0.945, 0.955, 0.003); box(g, 'shelf', 2.6, 2.61, 3.55, 4.35, 0.945, 1.0, 0.003)
    stock(['pouch_jelly', 'bar_choco'], (2.61, 4.33, 0), (0, -1, 0), (-1, 0, 0), 0.76, 0.24, 0.955, 0.25)
    # 점원 뒤 벽 선반(작은 상자들)
    wx = W1 - 0.3
    box(g, 'shelf_back', W1 - 0.02, W1, 1.2, 4.6, 0.95, 2.3, 0.004); box(g, 'wood', wx - 0.05, W1, 1.2, 4.6, 0.0, 0.9, 0.006); box(g, 'counter_top', wx - 0.08, W1, 1.18, 4.62, 0.9, 0.935, 0.01)
    for li, z in enumerate((1.25, 1.52, 1.79, 2.06)):
        box(g, 'shelf', wx, W1 - 0.02, 1.22, 4.58, z - 0.02, z, 0.003)
        stock([['box_cracker', 'box_cookie', 'tissue', 'box_pie'], ['box_cookie', 'bar_choco', 'box_cracker'], ['tissue', 'box_pie', 'box_cookie'], ['box_pie', 'box_cracker']][li], (wx + 0.005, 4.56, 0), (0, -1, 0), (-1, 0, 0), 3.3, 0.26, z, 0.24, rows=2)
    for z in (0.3, 0.6): box(g, 'shelf_dark', wx - 0.052, wx - 0.045, 1.3, 4.5, z, z + 0.012, 0)
    # 위에 매단 「계산하는 곳」
    for a in (-0.55, 0.55): tube(g, 'alu', (2.6, 2.8 + a, H), (2.6, 2.8 + a, 2.32), 0.006, 6)
    box(g, 'teal', 2.588, 2.612, 2.1, 3.5, 2.0, 2.32, 0.004); sign('decal', 'counter_sign', (2.5865, 2.8, 2.16), 1.3, 0.3, face='-x'); sign('decal', 'counter_sign', (2.6135, 2.8, 2.16), 1.3, 0.3, face='+x')

def window_bar():
    """왼쪽 창가의 먹는 자리: 긴 탁자와 둥근 의자."""
    g = 'fixtures'
    box(g, 'wood', -4.6, -0.75, 0.08, 0.5, 0.98, 1.02, 0.012, 3)
    for x in (-4.5, -2.7, -0.85): box(g, 'metal_frame', x - 0.02, x + 0.02, 0.26, 0.3, 0.0, 0.98, 0.006)
    for x in (-3.9, -2.9, -1.7):
        cyl(g, 'metal_frame', x, 0.9, 0.0, 0.02, 0.2, 18); cyl(g, 'chrome', x, 0.9, 0.02, 0.66, 0.022, 10)
        vs, fs, _ = lathe_geo([(0.0, 0.66), (0.15, 0.66), (0.175, 0.685), (0.175, 0.715), (0.15, 0.735), (0.0, 0.74)], 20, False, False)
        acc(g).add([(v[0] + x, v[1] + 0.9, v[2]) for v in vs], fs, 'teal')

def right_wall():
    """오른쪽 벽 안쪽: 전자레인지가 놓인 긴 탁자, 아이스크림 냉동고, 쓰레기통."""
    g = 'fixtures'
    box(g, 'wood', W1 - 0.55, W1, 5.0, 6.7, 0.0, 0.86, 0.006); box(g, 'counter_top', W1 - 0.58, W1, 4.98, 6.72, 0.86, 0.9, 0.01)
    for my in (5.4, 6.2):
        box(g, 'plastic_white', W1 - 0.46, W1 - 0.06, my - 0.26, my + 0.26, 0.9, 1.2, 0.015); box(g, 'plastic_dark', W1 - 0.47, W1 - 0.455, my - 0.24, my + 0.1, 0.93, 1.17, 0.006)
        box(g, 'plastic_dark', W1 - 0.468, W1 - 0.455, my + 0.13, my + 0.24, 0.93, 1.17, 0.004)
    x0, x1, y0, y1 = W1 - 0.85, W1 - 0.05, 7.05, 8.6                                              # 아이스크림 냉동고
    box(g, 'cold_body', x0, x1, y0, y1, 0.0, 0.82, 0.03, 3); box(g, 'teal', x0 - 0.003, x0 + 0.003, y0 + 0.05, y1 - 0.05, 0.3, 0.6, 0)
    box(g, 'shelf_dark', x0 + 0.03, x1 - 0.03, y0 + 0.03, y1 - 0.03, 0.82, 0.86, 0.01); box('glass', 'glass_cold', x0 + 0.06, x1 - 0.06, y0 + 0.06, y1 - 0.06, 0.862, 0.872, 0)
    box('lit', 'cold_in', x0 + 0.07, x1 - 0.07, y0 + 0.07, y1 - 0.07, 0.6, 0.62, 0)
    box(g, 'plastic_dark', W1 - 0.42, W1 - 0.06, 4.62, 4.94, 0.0, 0.72, 0.03, 3); box(g, 'teal', W1 - 0.43, W1 - 0.05, 4.61, 4.95, 0.72, 0.76, 0.015)

# ───────────────────────── 상품 본
CW, CH = LAB['cell']; COLS = LAB['cols']; ROWS = len(LAB['labels']) // COLS
def cell_uv(i, u, v):
    """그림판 i 번 칸 안의 (u, v). v = 1 이 위."""
    c, r = i % COLS, i // COLS
    return ((c + u) / COLS, 1 - (r + (1 - v)) / ROWS)
def bg_uv(i): return cell_uv(i, 0.47, 0.95)

def proto(name, i, verts, faces, kind='front', mats=None, size=None, band=(0.0, 1.0), smooth=True, fronts=None):
    """상품 본 하나. kind: 'front' 앞(−Y)·뒤(+Y) 면에 그림 / 'wrap' 한 바퀴 감은 그림 / 'top' 윗면에 그림.
       mats: 면 번호 → 재질(없으면 labels)."""
    vs = [Vector(v) for v in verts]
    xs = [v.x for v in vs]; ys = [v.y for v in vs]; zs = [v.z for v in vs]
    x0, x1, y0, y1, z0, z1 = min(xs), max(xs), min(ys), max(ys), min(zs), max(zs)
    a = acc('proto_' + name); uvs = []; ms = []
    for fi, f in enumerate(faces):
        pts = [vs[k] for k in f]
        n = Vector((0, 0, 0))
        for k in range(len(pts)): p, q = pts[k], pts[(k + 1) % len(pts)]; n += Vector(((p.y - q.y) * (p.z + q.z), (p.z - q.z) * (p.x + q.x), (p.x - q.x) * (p.y + q.y)))
        n = n.normalized() if n.length > 1e-9 else Vector((0, 0, 1))
        m = (mats or {}).get(fi, 'labels'); uv = None
        if m == 'labels':
            if kind == 'wrap':
                zb0, zb1 = z0 + (z1 - z0) * band[0], z0 + (z1 - z0) * band[1]
                c = sum(pts, Vector()) / len(pts)
                if abs(n.z) < 0.75 and zb0 - 1e-4 <= c.z <= zb1 + 1e-4:
                    ang = [(math.atan2(p.x, -p.y) / (2 * math.pi) + 0.25) % 1.0 for p in pts]      # 앞(−Y)이 칸의 1/4 자리(앞면 그림 가운데)
                    if max(ang) - min(ang) > 0.5: ang = [x + 1 if x < 0.5 else x for x in ang]
                    if min(ang) >= 1: ang = [x - 1 for x in ang]
                    uv = [cell_uv(i, min(0.999, max(0.001, ang[k])), 0.04 + 0.92 * (min(max(p.z, zb0), zb1) - zb0) / (zb1 - zb0)) for k, p in enumerate(pts)]
            elif kind == 'top':
                if n.z > 0.5: uv = [cell_uv(i, 0.02 + 0.46 * (p.x - x0) / (x1 - x0), 0.04 + 0.92 * (p.y - y0) / (y1 - y0)) for p in pts]
            else:
                thr = 0.02 if fronts == 'sign' else 0.5
                if n.y < -thr: uv = [cell_uv(i, 0.02 + 0.46 * (p.x - x0) / (x1 - x0), 0.03 + 0.94 * (p.z - z0) / (z1 - z0)) for p in pts]
                elif n.y > thr: uv = [cell_uv(i, 0.52 + 0.46 * (x1 - p.x) / (x1 - x0), 0.03 + 0.94 * (p.z - z0) / (z1 - z0)) for p in pts]
            if uv is None: uv = [bg_uv(i)] * len(pts)
        else: uv = [(0, 0)] * len(pts)
        uvs.append(uv); ms.append(m)
    o = len(a.v); a.v += [tuple(v) for v in vs]
    for fi, f in enumerate(faces): a.f.append((tuple(o + k for k in f), ms[fi], uvs[fi], smooth))
    PRODUCTS[name] = size or (x1 - x0, y1 - y0, z1 - z0)

def geo_box(w, d, h, bevel=0.004, lift=True):
    vs, fs = rbox_geo(w, d, h, bevel, 2)
    return [v + Vector((0, 0, h / 2 if lift else 0)) for v in vs], fs

def geo_carton(w, d, h):
    """지붕 모양 윗부분이 있는 우유 갑."""
    hb = h * 0.80; r = h - 0.012; a, b = w / 2, d / 2
    vs = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a, -b, hb), (a, -b, hb), (a, b, hb), (-a, b, hb), (-a, -0.004, r), (a, -0.004, r), (a, 0.004, r), (-a, 0.004, r), (-a, -0.004, h), (a, -0.004, h), (a, 0.004, h), (-a, 0.004, h)]
    fs = [(0, 3, 2, 1), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 9, 8), (6, 7, 11, 10), (5, 6, 10, 9), (7, 4, 8, 11), (8, 9, 13, 12), (10, 11, 15, 14), (9, 10, 14, 13), (11, 8, 12, 15), (12, 13, 14, 15)]
    return vs, fs

def geo_bag(w, h, t, nx=8, nz=10):
    """봉지 과자: 가운데가 부풀고 위아래가 납작하게 붙은 모양."""
    vs = []; fs = []
    for side in (-1, 1):
        for j in range(nz + 1):
            for i in range(nx + 1):
                u, v = i / nx, j / nz
                seal = min(1.0, max(0.0, (min(v, 1 - v) - 0.05) / 0.12)); puff = (math.sin(math.pi * u) ** 0.55) * (seal ** 0.7)
                wob = 0.012 * math.sin(v * 9 + u * 5) * puff
                x = (u - 0.5) * w * (0.96 + 0.04 * seal); zz = v * h
                if min(v, 1 - v) < 0.05: x += 0.002 * math.sin(u * 60)                      # 톱니처럼 물린 끝
                vs.append((x, side * (t / 2 * puff + wob * 0.2 + 0.0008), zz))
    n1 = (nx + 1) * (nz + 1)
    for j in range(nz):
        for i in range(nx):
            a = j * (nx + 1) + i; b = a + 1; c = a + nx + 2; d = a + nx + 1
            fs.append((a, b, c, d)); fs.append((n1 + b, n1 + a, n1 + d, n1 + c))
    for j in range(nz): a = j * (nx + 1); d = a + nx + 1; fs.append((a, d, n1 + d, n1 + a)); b = a + nx; c = b + nx + 1; fs.append((b, n1 + b, n1 + c, c))
    for i in range(nx): a = i; b = i + 1; fs.append((a, n1 + a, n1 + b, b)); a = nz * (nx + 1) + i; b = a + 1; fs.append((a, b, n1 + b, n1 + a))
    return vs, fs

def geo_tri(s, t):
    """삼각김밥: 모서리가 둥근 세모 기둥."""
    pts = []; R = s * 0.5; rr_ = s * 0.14
    for k in range(3):
        a0 = math.pi / 2 + k * 2 * math.pi / 3; cx, cz = (R - rr_) * math.cos(a0), (R - rr_) * math.sin(a0)
        for q in range(5): a = a0 - math.pi / 3 + q * (2 * math.pi / 3) / 4; pts.append((cx + rr_ * math.cos(a), cz + rr_ * math.sin(a)))
    zmin = min(p[1] for p in pts); n = len(pts); vs = []; fs = []
    for y, sc in ((-t / 2, 0.93), (-t / 2 + 0.006, 1.0), (t / 2 - 0.006, 1.0), (t / 2, 0.93)):
        for (x, z) in pts: vs.append((x * sc, y, (z - zmin) * sc + (1 - sc) * 0.01))
    for r in range(3):
        for k in range(n): k2 = (k + 1) % n; fs.append((r * n + k, r * n + k2, (r + 1) * n + k2, (r + 1) * n + k))
    fs.append(tuple(range(n))); fs.append(tuple(3 * n + k for k in range(n - 1, -1, -1)))
    return vs, fs

def geo_wedge(w, d, h):
    """샌드위치 갑: 옆에서 보면 세모."""
    a, b = w / 2, d / 2
    vs = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a, b, h), (a, b, h)]
    return vs, [(0, 3, 2, 1), (0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)]

def products():
    P = {d['name']: d['i'] for d in LAB['labels']}
    for nm, key in (('milk_white', '우유'), ('milk_choco', '초코 우유'), ('milk_straw', '딸기 우유'), ('milk_banana', '바나나 우유')):
        i = [d['i'] for d in LAB['labels'] if d['name'] == key][0]; v, f = geo_carton(0.056, 0.042, 0.108); proto(nm, i, v, f, smooth=False)
    v, f = geo_carton(0.072, 0.072, 0.236); proto('milk_1l', 4, v, f, smooth=False)
    def can(nm, i, r, h):
        v, f, info = lathe_geo([(r * 0.78, 0.0), (r * 0.94, 0.006), (r, 0.016), (r, h - 0.018), (r * 0.86, h - 0.004), (r * 0.84, h)], 16)
        proto(nm, i, v, f, 'wrap', mats={k: 'can_top' for k, t in enumerate(info) if t[0] == 'cap' or t[4] <= 0.0161 or t[3] >= h - 0.0181}, band=(0.13, 0.85))
    can('can_cider', 5, 0.033, 0.122); can('can_orange', 6, 0.033, 0.122); can('can_coffee', 7, 0.027, 0.104)
    def pet(nm, i, r, h):
        prof = [(r * 0.7, 0), (r * 0.98, 0.008), (r, 0.03), (r * 0.94, 0.05), (r, 0.07), (r, h * 0.62), (r * 0.9, h * 0.7), (r * 0.5, h * 0.84), (r * 0.42, h * 0.9), (r * 0.44, h * 0.905), (r * 0.44, h), (r * 0.3, h)]
        v, f, info = lathe_geo(prof, 14)
        proto(nm, i, v, f, 'wrap', mats={k: 'cap' for k, t in enumerate(info) if t[3] >= h * 0.9 - 1e-6 or (t[0] == 'cap' and k == len(info) - 1)}, band=(0.33, 0.62))
    pet('pet_water', 8, 0.032, 0.205); pet('pet_tea', 9, 0.032, 0.205); pet('pet_juice', 10, 0.033, 0.2); pet('pet_sport', 11, 0.034, 0.21)
    for nm, i, w, h, t in (('bag_shrimp', 12, 0.17, 0.235, 0.06), ('bag_potato', 13, 0.18, 0.25, 0.07), ('bag_corn', 14, 0.165, 0.225, 0.06), ('bag_honey', 15, 0.17, 0.23, 0.06), ('bag_onion', 16, 0.165, 0.225, 0.06)):
        v, f = geo_bag(w, h, t); proto(nm, i, v, f, fronts='sign', size=(w, t * 0.8, h))
    for nm, i, w, d, h in (('box_cookie', 17, 0.15, 0.045, 0.19), ('box_cracker', 18, 0.125, 0.055, 0.17), ('box_pie', 19, 0.24, 0.075, 0.15)):
        v, f = geo_box(w, d, h, 0.003); proto(nm, i, v, f)
    def cup(nm, i, r0, r1, h):
        v, f, info = lathe_geo([(r0 * 0.9, 0), (r0, 0.004), (r1 * 0.97, h - 0.012), (r1 * 1.05, h - 0.01), (r1 * 1.05, h - 0.003), (r1 * 0.98, h)], 18)
        proto(nm, i, v, f, 'wrap', mats={len(info) - 1: 'cap'}, band=(0.04, 0.9))
    cup('cup_red', 20, 0.043, 0.056, 0.112); cup('cup_mild', 21, 0.043, 0.056, 0.112); cup('cup_udon', 22, 0.058, 0.078, 0.085)
    for nm, i in (('tri_tuna', 23), ('tri_kimchi', 24), ('tri_bulgogi', 25)): v, f = geo_tri(0.105, 0.04); proto(nm, i, v, f)
    v, f = geo_box(0.15, 0.016, 0.05, 0.003); proto('bar_choco', 26, v, f)
    v, f = geo_bag(0.11, 0.155, 0.03, 6, 8); proto('pouch_jelly', 27, v, f, fronts='sign', size=(0.11, 0.03, 0.155))
    def yog(nm, i):
        v, f, info = lathe_geo([(0.02, 0), (0.023, 0.004), (0.027, 0.07), (0.029, 0.072), (0.028, 0.076)], 12); proto(nm, i, v, f, 'wrap', mats={len(info) - 1: 'cap'}, band=(0.05, 0.92))
    yog('yogurt', 28)
    v, f = geo_box(0.2, 0.15, 0.042, 0.008); proto('dosirak', 29, v, f, 'top', mats=None)
    v, f = geo_wedge(0.13, 0.075, 0.085); proto('sandwich', 30, v, f, smooth=False)
    v, f = geo_box(0.22, 0.11, 0.125, 0.012); proto('tissue', 31, v, f)

# ───────────────────────── 짓기
products(); street(); facade(); room(); fixtures()

def build(a):
    me = bpy.data.meshes.new(a.name); used = []
    for f in a.f:
        if f[1] not in used: used.append(f[1])
    me.from_pydata(a.v, [], [f[0] for f in a.f])
    for m in used: me.materials.append(MAT[m])
    uvl = me.uv_layers.new(name='UVMap')
    li = 0
    for pi, p in enumerate(me.polygons):
        f = a.f[pi]; p.material_index = used.index(f[1]); p.use_smooth = f[3]
        n = p.normal; ax = max(range(3), key=lambda k: abs(n[k]))
        for k, vi in enumerate(p.vertices):
            if f[2] is not None: uv = f[2][k]
            else:                                                     # 그림이 없는 면은 1m = 1 로 펼친다(타일 · 나무 무늬가 고르게 놓이도록)
                co = me.vertices[vi].co; uv = (co.x, co.y) if ax == 2 else (co.x, co.z) if ax == 1 else (co.y, co.z)
            uvl.data[p.loop_start + k].uv = uv
    me.validate(); me.update()
    if a.name != 'leaves':
        try: me.set_sharp_from_angle(angle=math.radians(38))
        except Exception: pass
    ob = bpy.data.objects.new(a.name, me); bpy.context.scene.collection.objects.link(ob)
    return ob

tris = 0
for name, a in ACC.items():
    ob = build(a); tris += sum(len(p.vertices) - 2 for p in ob.data.polygons)
    if name.startswith('door_'):          # 문짝은 제 가운데를 원점으로(옆으로 미는 움직임을 코드가 준다)
        cx = sum(v[0] for v in a.v) / len(a.v)
        for v in ob.data.vertices: v.co.x -= cx
        ob.location.x = cx
    if name == 'fdoor_milk':              # 냉장고 문은 왼쪽 경첩을 원점으로(코드가 돌려서 연다)
        hx = min(v[0] for v in a.v) + 0.02; hy = D - 0.78 - 0.01
        for v in ob.data.vertices: v.co.x -= hx; v.co.y -= hy
        ob.location.x = hx; ob.location.y = hy
    if name.startswith('proto_'): ob.location = (0, -40, 0)       # 본은 멀리 치워 둔다(코드가 감춘다)

n_inst = sum(len(v) // 4 for v in INST.values()) + sum(len(v) // 4 for v in INST_COLD.values())
SPOTS = {
    'milk_stand': [-2.3, 7.82], 'milk_door': [W0 + 0.02 + (2.3 - W0 - 0.02) / 8 * 2, W0 + 0.02 + (2.3 - W0 - 0.02) / 8 * 3],
    'kid': [0.6, -1.5, 0.0], 'kid_in': [1.0, 2.5, 0.0], 'clerk': [3.62, 2.55, -1.5708], 'customer': [-1.42, 2.0, 2.9],
    'cam': [1.7, -5.5, 1.78], 'cam_look': [0.42, 1.2, 1.42], 'cam_in': [1.05, 0.72, 1.62], 'cam_in_look': [0.3, 6.2, 0.72],
    'door': [0.6, 0.0, 1.1], 'door_slide': 0.84, 'room': [W0, W1, 0, D, H],
    # 순서 띠에 쓸 작은 장면 그림을 찍는 자리(여덟 단계)와 쉬는 자리
    'thumbs': [[1.62, -4.75, 1.72, 0.42, 1.2, 1.22], [1.0, -2.3, 1.45, 0.6, 0.5, 1.2], [0.9, 1.0, 1.5, -1.5, 8.0, 1.2], [-2.3, 7.05, 1.3, -2.7, 8.4, 1.12],
               [0.7, 6.3, 2.0, 1.85, 3.3, 0.1], [1.0, 5.7, 1.5, 2.7, 2.4, 1.0], [1.45, 3.0, 1.42, 3.0, 2.3, 1.05], [0.9, 3.4, 1.5, 0.6, -1.0, 1.15]],
    'rest_view': [-0.7, -2.7, 1.25, -2.6, -0.8, 0.55],
}
json.dump({'inst': INST, 'inst_cold': INST_COLD, 'size': PRODUCTS, 'spots': SPOTS}, open(os.path.join(OUT, 'store.json'), 'w'), separators=(',', ':'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'store.glb'), export_format='GLB', export_yup=True, export_apply=True, export_image_format='AUTO', export_animations=False)
print('STORE objects', len(ACC), 'tris', tris, 'instances', n_inst, 'glb', os.path.getsize(os.path.join(OUT, 'store.glb')))
