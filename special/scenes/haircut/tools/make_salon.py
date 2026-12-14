"""햇살 미용실 — 미용 의자 둘, 큰 거울, 기다리는 자리, 창밖 거리 (bpy, 화면 없이 실행)
   python3 special/scenes/haircut/tools/make_salon.py -- special/scenes/haircut/assets      (pip 의 bpy)
   blender -b --python special/scenes/haircut/tools/make_salon.py -- special/scenes/haircut/assets
   블렌더 좌표: X 오른쪽 · Y 안쪽 · Z 위. 1 = 1m. 들어오는 벽(유리문 · 큰 창)이 Y = 0, 거울 벽이 Y = 6.
   만드는 것
     salon.glb   방 · 의자 · 선반 · 도구 · 거리(재질별로 묶은 덩어리) + 가운(cape, 앉은 주인공에 맞춘 천)
     salon.json  사람과 카메라 자리, 거울 자리(spots)
   거울 면과 건너편 편의점 간판은 코드(scene.js)가 그린다. 사람은 편의점의 모델을 그대로 쓴다.
"""
import bpy, bmesh, sys, os, math, json, random
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else '.')
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
rnd = random.Random(1208)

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
    if alpha < 1: b.inputs['Alpha'].default_value = alpha; m.blend_method = 'BLEND'
    MAT[name] = m; return m


mat('floor', '#b98a5a', 0.42); mat('wall', '#ebe3d3', 0.88); mat('wall_accent', '#3f615c', 0.8); mat('ceiling', '#efece5', 0.9); mat('skirting', '#f4f1ea', 0.5)
mat('wood', '#b98a5a', 0.5); mat('wood_dark', '#7a5636', 0.55); mat('brass', '#c9a25a', 0.28, 1.0)
mat('chrome', '#e8eaec', 0.1, 1.0); mat('steel', '#b9bdc0', 0.36, 1.0); mat('alu_dark', '#3a3f43', 0.35, 0.9)
mat('leather', '#2f6f6c', 0.42); mat('leather_dark', '#274f4d', 0.5); mat('sofa', '#c7805a', 0.8); mat('cushion', '#e9d9b8', 0.85)
mat('glow_warm', '#ffffff', 0.4, emit='#ffe2b0', estr=4.0); mat('led_strip', '#ffffff', 0.4, emit='#fff0d6', estr=3.0)
mat('glass', '#dfeeee', 0.04, alpha=0.14); mat('mirror_back', '#2c3236', 0.5)
mat('plastic_white', '#f4f4f2', 0.32); mat('plastic_dark', '#2b2f33', 0.38); mat('spray', '#9fd0d8', 0.2, alpha=0.7); mat('tool_teal', '#2f7f86', 0.35); mat('tool_coral', '#e08a6a', 0.4)
mat('bottle_a', '#e8c9a8', 0.3); mat('bottle_b', '#8fb8a8', 0.3); mat('bottle_c', '#f1efe9', 0.25); mat('bottle_d', '#d98a6a', 0.3); mat('cap_dark', '#3b3f42', 0.4)
mat('cape', '#eef0f4', 0.5); mat('cape_band', '#5fa9a0', 0.5)
mat('pot', '#d7d2c8', 0.6); mat('soil', '#4a3b2f', 0.95); mat('leaf_a', '#5f8f4a', 0.55); mat('leaf_b', '#4a7a3c', 0.55); mat('stem', '#6b7a45', 0.7)
mat('frame_art', '#e9e1cf', 0.7); mat('art_a', '#e0a070', 0.8); mat('art_b', '#6fa39a', 0.8)
mat('sidewalk', '#a39d92', 0.85); mat('asphalt', '#3b3d40', 0.9); mat('bldg', '#d8cfc4', 0.85); mat('bldg_dark', '#3c4a4f', 0.55); mat('win_dark', '#22313a', 0.08); mat('awning', '#2c6f76', 0.6)
mat('rug', '#d9c7a6', 0.95); mat('shop_glow', '#f3ead6', 0.3, emit='#ffeccc', estr=1.0); mat('shop_door', '#cfe3e6', 0.2, emit='#e6f2f2', estr=0.6); mat('bldg_b', '#b7a591', 0.85)

# ───────────────────────── 덩어리 모으기
class Acc:
    def __init__(s, name): s.name = name; s.v = []; s.f = []
    def add(s, verts, faces, m, smooth=True):
        o = len(s.v); s.v += [tuple(v) for v in verts]
        for f in faces: s.f.append((tuple(o + k for k in f), m, smooth))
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

def box(group, m, x0, x1, y0, y1, z0, z1, bevel=0.006, seg=2):
    """모서리를 둥글린 상자. 좌표는 두 귀퉁이."""
    vs, fs = rbox_geo(abs(x1 - x0), abs(y1 - y0), abs(z1 - z0), bevel, seg)
    c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    acc(group).add([v + c for v in vs], fs, m)

def lathe_geo(prof, seg=24, cap0=True, cap1=True):
    vs, fs = [], []
    n = len(prof)
    for r, z in prof:
        for k in range(seg): a = 2 * math.pi * k / seg; vs.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(n - 1):
        for k in range(seg):
            k2 = (k + 1) % seg; fs.append((i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k))
    if cap0: fs.append(tuple(range(seg - 1, -1, -1)))
    if cap1: fs.append(tuple((n - 1) * seg + k for k in range(seg)))
    return vs, fs

def lathe(group, m, x, y, prof, seg=24, sx=1.0, sy=1.0, cap0=True, cap1=True):
    vs, fs = lathe_geo(prof, seg, cap0, cap1)
    acc(group).add([(v[0] * sx + x, v[1] * sy + y, v[2]) for v in vs], fs, m)

def cyl(group, m, x, y, z0, z1, r, seg=18, r1=None):
    lathe(group, m, x, y, [(r, z0), (r if r1 is None else r1, z1)], seg)

def tube(group, m, p0, p1, r, seg=12):
    """두 점을 잇는 둥근 막대."""
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; L = d.length
    vs, fs = lathe_geo([(r, 0), (r, L)], seg)
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    acc(group).add([q @ Vector(v) + p0 for v in vs], fs, m)

def sweep(group, m, pts, r, seg=14):
    """굽은 길을 따라가는 둥근 관(수도꼭지 목)."""
    pts = [Vector(p) for p in pts]; vs, fs = [], []
    t0 = (pts[1] - pts[0]).normalized(); nrm = t0.orthogonal().normalized()
    for i, p in enumerate(pts):
        t = ((pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)])).normalized()
        nrm = (nrm - t * nrm.dot(t)).normalized(); b = t.cross(nrm)
        for k in range(seg): a = 2 * math.pi * k / seg; vs.append(p + (nrm * math.cos(a) + b * math.sin(a)) * r)
    for i in range(len(pts) - 1):
        for k in range(seg):
            k2 = (k + 1) % seg; fs.append((i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k))
    fs.append(tuple(range(seg - 1, -1, -1))); fs.append(tuple((len(pts) - 1) * seg + k for k in range(seg)))
    acc(group).add(vs, fs, m)

def ball(group, m, c, r, squash=(1, 1, 1), sub=2, jitter=0.0):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    vs = [Vector((v.co.x * squash[0], v.co.y * squash[1], v.co.z * squash[2])) * r * (1 + (rnd.random() - 0.5) * jitter) + Vector(c) for v in bm.verts]
    fs = [[v.index for v in f.verts] for f in bm.faces]; bm.free(); acc(group).add(vs, fs, m)

# ───────────────────────── 치수
W0, W1, D, H = -2.6, 2.6, 6.0, 2.8
CH = [-0.85, 0.85]; CY = 4.55; SEAT = 0.56
KID = (CH[1], 4.56)
MIR = dict(x0=-1.75, x1=1.75, y=D - 0.035, z0=0.82, z1=2.12)

def room():
    g = 'room'
    box(g, 'floor', W0, W1, 0, D, -0.1, 0, 0); box('ceil', 'ceiling', W0 - 0.15, W1 + 0.15, -0.15, D + 0.15, H, H + 0.1, 0)
    box(g, 'wall', W0 - 0.15, W0, 0, D, 0, H, 0); box(g, 'wall', W1, W1 + 0.15, 0, D, 0, H, 0)
    box(g, 'wall_accent', W0, W1, D, D + 0.15, 0, H, 0)
    for a in ((W0, W0 + 0.012, 0, D), (W1 - 0.012, W1, 0, D), (W0, W1, D - 0.012, D)): box(g, 'skirting', a[0], a[1], a[2], a[3], 0, 0.09, 0.003)
    # 들어오는 벽: 큰 창(X −2.3 ~ 0.3)과 유리문(X 0.85 ~ 1.8)
    wx0, wx1, wz0, wz1 = -2.3, 0.3, 0.45, 2.35; dx0, dx1, dz = 0.85, 1.8, 2.2
    box(g, 'wall', W0, wx0, -0.15, 0, 0, H, 0); box(g, 'wall', wx0, wx1, -0.15, 0, 0, wz0, 0); box(g, 'wall', wx0, wx1, -0.15, 0, wz1, H, 0)
    box(g, 'wall', wx1, dx0, -0.15, 0, 0, H, 0); box(g, 'wall', dx0, dx1, -0.15, 0, dz, H, 0); box(g, 'wall', dx1, W1, -0.15, 0, 0, H, 0)
    f = 'front'
    for x in (wx0, (wx0 + wx1) / 2, wx1): box(f, 'alu_dark', x - 0.025, x + 0.025, -0.11, -0.04, wz0, wz1, 0.004)
    for z in (wz0, wz1): box(f, 'alu_dark', wx0, wx1, -0.11, -0.04, z - 0.025, z + 0.025, 0.004)
    box(f, 'wood', wx0 - 0.04, wx1 + 0.04, -0.02, 0.16, wz0 - 0.04, wz0, 0.008)
    for x in (dx0, dx1): box(f, 'alu_dark', x - 0.03, x + 0.03, -0.12, -0.03, 0, dz, 0.004)
    box(f, 'alu_dark', dx0, dx1, -0.12, -0.03, dz - 0.03, dz + 0.03, 0.004)
    # 문짝(따로 돈다. 경첩은 오른쪽 기둥): 아래 · 위 띠, 옆 띠, 손잡이(안팎), 유리
    dr = 'door'; a0, a1 = dx0 + 0.035, dx1 - 0.035
    box(dr, 'alu_dark', a0, a1, -0.095, -0.055, 0.02, 0.12, 0.004); box(dr, 'alu_dark', a0, a1, -0.095, -0.055, dz - 0.1, dz - 0.035, 0.004)
    for x in (a0, a1 - 0.05): box(dr, 'alu_dark', x, x + 0.05, -0.095, -0.055, 0.02, dz - 0.035, 0.004)
    for sy in (-1, 1):
        yy = -0.075 + sy * 0.055
        tube(dr, 'steel', (a0 + 0.11, yy, 0.85), (a0 + 0.11, yy, 1.3), 0.012); tube(dr, 'steel', (a0 + 0.11, -0.075, 0.9), (a0 + 0.11, yy, 0.9), 0.008); tube(dr, 'steel', (a0 + 0.11, -0.075, 1.25), (a0 + 0.11, yy, 1.25), 0.008)
    acc(dr).add([(a0 + 0.05, -0.075, 0.12), (a1 - 0.05, -0.075, 0.12), (a1 - 0.05, -0.075, dz - 0.1), (a0 + 0.05, -0.075, dz - 0.1)], [(0, 1, 2, 3)], 'glass', False)
    # 돌아가는 표시등(문 왼쪽 바깥벽)
    px, py = 0.58, -0.27
    box(f, 'alu_dark', px - 0.03, px + 0.03, -0.2, -0.15, 1.5, 1.56, 0.004); cyl(f, 'chrome', px, py, 1.84, 1.9, 0.062, 20); cyl(f, 'chrome', px, py, 1.2, 1.26, 0.062, 20); tube(f, 'chrome', (px, py, 1.53), (px, -0.15, 1.53), 0.012)
    cyl('pole', 'plastic_white', px, py, 1.26, 1.84, 0.045, 20)
    for k, m in enumerate(('tool_coral', 'tool_teal')):
        pts = [(px + 0.046 * math.cos(t * 9.0 + k * math.pi), py + 0.046 * math.sin(t * 9.0 + k * math.pi), 1.27 + 0.56 * t) for t in [i / 40 for i in range(41)]]
        sweep('pole', m, pts, 0.012, 6)
    gl = acc('glass')
    gl.add([(wx0, -0.075, wz0), (wx1, -0.075, wz0), (wx1, -0.075, wz1), (wx0, -0.075, wz1)], [(0, 1, 2, 3)], 'glass', False)
    # 천장의 둥근 등(의자 위)과 작은 등
    for x in CH + [0.0]:
        y = CY - 0.2 if x else 1.6
        tube('lamps', 'alu_dark', (x, y, H), (x, y, 2.33), 0.006); ball('lamps', 'glow_warm', (x, y, 2.22), 0.11, sub=3); cyl('lamps', 'brass', x, y, 2.3, 2.36, 0.05, 18, 0.02)
    for x in (-1.6, 1.6):
        for y in (1.2, 3.0): cyl('lamps', 'led_strip', x, y, H - 0.012, H - 0.004, 0.07, 20); cyl('lamps', 'plastic_white', x, y, H - 0.006, H, 0.09, 20)
    # 바닥 깔개(기다리는 자리)
    lathe(g, 'rug', -1.2, 1.25, [(0.0, 0.0), (0.95, 0.0), (0.96, 0.006), (0.0, 0.008)], 40, sx=1.25, cap0=False, cap1=False)

def street():
    g = 'street'
    box(g, 'sidewalk', -14, 14, -3.2, -0.15, -0.12, 0.0, 0); box(g, 'asphalt', -14, 14, -9.5, -3.2, -0.2, -0.12, 0); box(g, 'sidewalk', -14, 14, -12, -9.5, -0.12, 0.0, 0)
    # 길 건너 편의점(간판은 코드가 편의점의 간판 그림을 붙인다)
    box(g, 'bldg', -6.5, 3.5, -16, -12, 0, 6.5, 0); box(g, 'awning', -6.3, 3.3, -12, -11.96, 0.0, 0.32, 0)
    for x0, x1 in ((-6.0, -3.3), (-3.2, -0.5), (0.9, 3.0)): box(g, 'shop_glow', x0, x1, -12, -11.97, 0.36, 2.1, 0)
    box(g, 'shop_door', -0.4, 0.8, -12, -11.97, 0.0, 2.1, 0)
    for x in (-6.05, -3.25, -0.45, 0.85, 3.05): box(g, 'alu_dark', x - 0.04, x + 0.04, -12, -11.93, 0, 2.14, 0)
    box(g, 'alu_dark', -6.1, 3.1, -12, -11.93, 2.1, 2.18, 0); box(g, 'awning', -6.3, 3.3, -12, -11.9, 2.2, 3.1, 0.01)
    for x in (-5.5, -3.5, -1.5, 0.5, 2.5): box(g, 'win_dark', x - 0.6, x + 0.6, -12, -11.97, 4.0, 5.4, 0)
    box(g, 'bldg_b', 4.0, 12, -17, -12.3, 0, 8.5, 0); box(g, 'bldg_b', -14, -7, -17, -12.2, 0, 5.2, 0)

def chair(cx, g='chairs'):
    lathe(g, 'chrome', cx, CY, [(0.3, 0.0), (0.31, 0.012), (0.26, 0.035), (0.09, 0.06), (0.055, 0.075), (0.055, 0.2)], 36)
    cyl(g, 'steel', cx, CY, 0.2, SEAT - 0.03, 0.04, 20)                                                            # 기둥(앉는 곳 속까지 올라가 있어, 의자가 올라가도 틈이 없다)
    if cx == CH[1]: g = 'chair_kid'                                                                                # 주인공의 의자: 기둥 위쪽은 따로 돌고 오르내린다
    cyl(g, 'alu_dark', cx, CY, SEAT - 0.14, SEAT - 0.1, 0.16, 24, 0.2)
    box(g, 'leather', cx - 0.25, cx + 0.25, CY - 0.2, CY + 0.2, SEAT - 0.1, SEAT, 0.04, 4)                       # 앉는 곳
    box(g, 'leather', cx - 0.24, cx + 0.24, CY - 0.29, CY - 0.19, SEAT - 0.04, SEAT + 0.37, 0.045, 4)             # 등받이
    box(g, 'leather_dark', cx - 0.2, cx + 0.2, CY - 0.185, CY - 0.17, SEAT + 0.08, SEAT + 0.3, 0.006)
    for s in (-1, 1):
        x = cx + s * 0.285
        box(g, 'leather', x - 0.035, x + 0.035, CY - 0.2, CY + 0.2, SEAT + 0.17, SEAT + 0.215, 0.018, 3)             # 팔걸이
        sweep(g, 'chrome', [(x, CY + 0.17, SEAT + 0.17), (x, CY + 0.19, SEAT + 0.08), (x, CY + 0.12, SEAT - 0.03), (x - s * 0.03, CY + 0.05, SEAT - 0.07)], 0.013)
        sweep(g, 'chrome', [(x, CY - 0.17, SEAT + 0.17), (x, CY - 0.2, SEAT + 0.06), (x - s * 0.03, CY - 0.2, SEAT - 0.06)], 0.013)
        sweep(g, 'chrome', [(cx + s * 0.16, CY + 0.18, SEAT - 0.07), (cx + s * 0.16, CY + 0.36, SEAT - 0.2), (cx + s * 0.16, CY + 0.45, SEAT - 0.3)], 0.012)   # 발판 팔
    box(g, 'steel', cx - 0.2, cx + 0.2, CY + 0.4, CY + 0.54, SEAT - 0.32, SEAT - 0.3, 0.006)                       # 발판
    tube(g, 'steel', (cx + 0.26, CY - 0.1, SEAT - 0.12), (cx + 0.36, CY - 0.1, SEAT - 0.2), 0.008); ball(g, 'plastic_dark', (cx + 0.37, CY - 0.1, SEAT - 0.21), 0.02)   # 높이 손잡이

def cape():
    """앉은 주인공의 어깨에서 흘러내리는 가운. 앞은 무릎을 덮고 아래로 늘어지고, 옆과 뒤는 앉는 곳에 얹힌다."""
    g = 'cape'; kx, ky = KID; SEG = 72
    prof = [  # 높이, 옆 반지름, 앞 반지름, 뒤 반지름, 주름
        (1.066, 0.052, 0.054, 0.062, 0.0), (1.048, 0.062, 0.064, 0.085, 0.0), (1.035, 0.086, 0.08, 0.118, 0.0), (1.012, 0.152, 0.10, 0.142, 0.004),
        (0.975, 0.2, 0.12, 0.156, 0.008), (0.92, 0.224, 0.14, 0.16, 0.012), (0.84, 0.238, 0.165, 0.155, 0.018), (0.775, 0.242, 0.235, 0.15, 0.022),
        (0.745, 0.244, 0.355, 0.148, 0.024), (0.70, 0.246, 0.405, 0.146, 0.028), (0.60, 0.248, 0.425, 0.145, 0.034), (0.50, 0.25, 0.435, 0.145, 0.04), (0.44, 0.252, 0.44, 0.145, 0.044)]
    vs, fs = [], []
    for z, rx, rf, rb, fold in prof:
        for k in range(SEG):
            a = 2 * math.pi * k / SEG; c, s = math.cos(a), math.sin(a)
            ry = rf if s > 0 else rb
            w = 1 + fold * 3.2 * (math.sin(a * 11 + 0.6) * 0.6 + math.sin(a * 5 + 2.1) * 0.4) * (0.4 + 0.6 * max(0, s))
            front = max(0.0, s) ** 1.5                                                   # 앞쪽만 무릎 아래로 늘어진다
            hem = (SEAT + 0.022) * (1 - front) + 0.44 * front
            zz = max(z, hem)
            if zz > z: w *= 1.0 + 0.02 * (zz - z) / 0.1                                   # 얹힌 자락은 조금 퍼진다
            vs.append((kx + rx * c * w, ky + ry * s * w, zz))
    n = len(prof)
    for i in range(n - 1):
        for k in range(SEG):
            k2 = (k + 1) % SEG; fs.append((i * SEG + k, i * SEG + k2, (i + 1) * SEG + k2, (i + 1) * SEG + k))
    acc(g).add(vs, fs, 'cape')
    lathe(g, 'cape_band', kx, ky - 0.004, [(0.053, 1.058), (0.058, 1.064), (0.058, 1.08), (0.052, 1.086)], 36, sy=1.1, cap0=False, cap1=False)

def mirror_wall():
    g = 'station'; m = MIR
    box(g, 'mirror_back', m['x0'], m['x1'], m['y'], D, m['z0'], m['z1'], 0)
    t = 0.05
    for a in ((m['x0'] - t, m['x1'] + t, m['z0'] - t, m['z0']), (m['x0'] - t, m['x1'] + t, m['z1'], m['z1'] + t), (m['x0'] - t, m['x0'], m['z0'], m['z1']), (m['x1'], m['x1'] + t, m['z0'], m['z1'])):
        box(g, 'wood_dark', a[0], a[1], m['y'] - 0.03, D, a[2], a[3], 0.008)
    box(g, 'led_strip', m['x0'], m['x1'], D - 0.05, D - 0.01, m['z1'] + t + 0.005, m['z1'] + t + 0.02, 0.002)
    # 도구 선반
    box(g, 'wood', m['x0'] - 0.1, m['x1'] + 0.1, D - 0.34, D, 0.72, 0.765, 0.01, 3)
    for x in (m['x0'], -0.02, m['x1'] - 0.0): box(g, 'wood_dark', x - 0.02, x + 0.02, D - 0.3, D, 0.0, 0.72, 0.004)
    for x0, x1 in ((m['x0'] + 0.02, -0.04), (0.0, m['x1'] - 0.02)): box(g, 'wood', x0, x1, D - 0.3, D - 0.28, 0.42, 0.7, 0.004); cyl(g, 'brass', (x0 + x1) / 2, D - 0.31, 0.55, 0.57, 0.012)   # 서랍
    z = 0.765
    for cx in CH: tools(cx, z)

TOOL = {}
def tools(cx, z):
    """분무기 · 가위 · 빗 · 이발기 · 드라이기가 가지런히 놓인 자리."""
    g = 'tools'; y = D - 0.17; own = cx == CH[1]                                                                   # 주인공 자리의 도구는 하나씩 따로(미용사가 들어 보인다)
    box(g, 'plastic_white', cx - 0.42, cx + 0.3, y - 0.11, y + 0.1, z, z + 0.012, 0.008, 3)                        # 받침
    x = cx - 0.33                                                                                                  # 분무기
    if own: g = 'tool_spray'; TOOL['spray'] = [x, y - 0.01, z + 0.1]
    lathe(g, 'spray', x, y, [(0.036, z + 0.012), (0.04, z + 0.02), (0.04, z + 0.12), (0.022, z + 0.15), (0.018, z + 0.165)], 20)
    cyl(g, 'tool_teal', x, y, z + 0.165, z + 0.185, 0.02, 16); box(g, 'tool_teal', x - 0.02, x + 0.02, y - 0.06, y + 0.012, z + 0.185, z + 0.215, 0.008, 3)
    box(g, 'tool_teal', x - 0.006, x + 0.006, y - 0.035, y - 0.022, z + 0.14, z + 0.188, 0.003)
    x = cx - 0.2                                                                                                   # 가위: 날 둘과 손가락 고리 둘
    if own: TOOL['scissors'] = [x + 0.003, y + 0.012, z + 0.016]                                                    # 가운데 못(두 날이 여기서 돈다)
    for s in (-1, 1):
        if own: g = 'tool_scissors_a' if s < 0 else 'tool_scissors_b'
        vs = [(x + s * 0.004, y + 0.09, z + 0.014), (x + s * 0.012, y - 0.0, z + 0.014), (x - s * 0.002, y - 0.0, z + 0.014), (x + s * 0.004, y + 0.09, z + 0.017), (x + s * 0.012, y - 0.0, z + 0.017), (x - s * 0.002, y - 0.0, z + 0.017)]
        acc(g).add(vs, [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], 'chrome', False)
        pts = [(x - s * (0.004 + 0.0), y, z + 0.016)] + [(x - s * 0.016 + 0.016 * math.cos(a) * 1.0, y - 0.03 - 0.02 + 0.02 * math.sin(a), z + 0.016) for a in [math.radians(90 + 30 * i) for i in range(13)]]
        sweep(g, 'tool_coral', pts, 0.004, 8)
    cyl(g, 'steel', x + 0.003, y + 0.012, z + 0.013, z + 0.019, 0.004, 10)
    x = cx - 0.09                                                                                                  # 빗
    if own: g = 'tool_comb'; TOOL['comb'] = [x + 0.006, y, z + 0.0145]
    box(g, 'tool_teal', x - 0.006, x + 0.006, y - 0.08, y + 0.09, z + 0.012, z + 0.017, 0.002)
    for i in range(22): box(g, 'tool_teal', x + 0.006, x + 0.024, y - 0.076 + i * 0.0076, y - 0.073 + i * 0.0076, z + 0.0125, z + 0.0165, 0)
    x = cx + 0.03                                                                                                  # 이발기
    if own: g = 'tool_clipper'; TOOL['clipper'] = [x, y - 0.01, z + 0.031]
    box(g, 'plastic_dark', x - 0.022, x + 0.022, y - 0.085, y + 0.05, z + 0.012, z + 0.05, 0.016, 4); box(g, 'tool_coral', x - 0.0225, x + 0.0225, y - 0.02, y + 0.0, z + 0.02, z + 0.051, 0.004)
    box(g, 'chrome', x - 0.02, x + 0.02, y + 0.048, y + 0.075, z + 0.014, z + 0.03, 0.003); box(g, 'steel', x - 0.021, x + 0.021, y + 0.073, y + 0.08, z + 0.014, z + 0.02, 0.001)
    x = cx + 0.19                                                                                                  # 드라이기: 통과 손잡이
    if own: g = 'tool_dryer'; TOOL['dryer'] = [x, y, z + 0.055]
    if own: box('tool_brush', 'wood', cx + 0.36, cx + 0.39, y - 0.09, y + 0.0, z + 0.004, z + 0.03, 0.006, 3); TOOL['brush'] = [cx + 0.375, y, z + 0.02]      # 머리카락 터는 솔(받침 옆)
    if own: [box('tool_brush', 'cushion', cx + 0.362 + 0.009 * (i % 3), cx + 0.368 + 0.009 * (i % 3), y + 0.0 + 0.012 * (i // 3), y + 0.008 + 0.012 * (i // 3) + 0.05, z + 0.006, z + 0.028, 0.002) for i in range(3)]
    tube(g, 'plastic_white', (x, y - 0.08, z + 0.055), (x, y + 0.07, z + 0.055), 0.04, 20); tube(g, 'plastic_dark', (x, y + 0.07, z + 0.055), (x, y + 0.095, z + 0.055), 0.033, 20)
    ball(g, 'plastic_white', (x, y - 0.08, z + 0.055), 0.04, (1, 0.6, 1), 3); box(g, 'plastic_white', x + 0.02, x + 0.13, y - 0.05, y - 0.015, z + 0.012, z + 0.045, 0.014, 3)

def waiting():
    g = 'waiting'
    # 긴 의자(창 아래)
    x0, x1, y0, y1 = -2.15, -0.35, 0.3, 0.92
    box(g, 'sofa', x0, x1, y0, y1, 0.2, 0.42, 0.05, 4); box(g, 'sofa', x0, x1, y0, y0 + 0.16, 0.36, 0.82, 0.06, 4)
    for x in (x0, x1 - 0.14): box(g, 'sofa', x, x + 0.14, y0, y1, 0.3, 0.6, 0.05, 4)
    for x in (x0 + 0.08, x1 - 0.08):
        for y in (y0 + 0.08, y1 - 0.08): cyl(g, 'wood_dark', x, y, 0, 0.2, 0.022, 12, 0.03)
    box(g, 'cushion', -1.75, -1.35, y0 + 0.14, y0 + 0.26, 0.44, 0.8, 0.07, 4)
    # 작은 둥근 탁자와 화분
    lathe(g, 'wood', 0.12, 0.62, [(0.0, 0.5), (0.26, 0.5), (0.27, 0.512), (0.26, 0.525), (0.0, 0.527)], 32, cap0=False, cap1=False); cyl(g, 'alu_dark', 0.12, 0.62, 0.02, 0.5, 0.016); lathe(g, 'alu_dark', 0.12, 0.62, [(0.17, 0.0), (0.17, 0.012), (0.02, 0.03)], 24)
    box(g, 'art_b', 0.02, 0.2, 0.52, 0.76, 0.527, 0.535, 0.002); box(g, 'art_a', 0.06, 0.25, 0.5, 0.73, 0.535, 0.542, 0.002)
    plant(g, 1.95, 5.3, 0.95); plant(g, -2.25, 0.5, 0.8)
    # 왼쪽 벽 선반과 병
    for z in (1.0, 1.4, 1.8):
        box(g, 'wood', W0, W0 + 0.2, 2.3, 4.3, z, z + 0.03, 0.006)
        for s in (2.45, 4.15): tube(g, 'brass', (W0 + 0.01, s, z), (W0 + 0.16, s, z - 0.12), 0.006)
        y = 2.42
        while y < 4.2:
            r = 0.028 + rnd.random() * 0.016; h = 0.11 + rnd.random() * 0.1; m = rnd.choice(['bottle_a', 'bottle_b', 'bottle_c', 'bottle_d'])
            if rnd.random() < 0.85:
                lathe(g, m, W0 + 0.1, y, [(r, z + 0.03), (r, z + 0.03 + h * 0.8), (r * 0.5, z + 0.03 + h * 0.92), (r * 0.42, z + 0.03 + h)], 14)
                cyl(g, 'cap_dark', W0 + 0.1, y, z + 0.03 + h, z + 0.03 + h + 0.022, r * 0.5, 12)
            y += r * 2 + 0.02 + rnd.random() * 0.05
    # 오른쪽 벽의 그림 두 장
    for y, m in ((3.2, 'art_a'), (3.95, 'art_b')):
        box(g, 'wood_dark', W1 - 0.03, W1, y - 0.28, y + 0.28, 1.25, 1.95, 0.004); box(g, 'frame_art', W1 - 0.034, W1 - 0.03, y - 0.25, y + 0.25, 1.28, 1.92, 0)
        lathe_y = acc(g); c = (W1 - 0.036, y, 1.56 if m == 'art_a' else 1.64); R = 0.13
        lathe_y.add([(c[0], c[1] + R * math.cos(a), c[2] + R * math.sin(a)) for a in [2 * math.pi * k / 28 for k in range(28)]], [tuple(range(27, -1, -1))], m, False)

def plant(g, x, y, s):
    lathe(g, 'pot', x, y, [(0.13 * s, 0.0), (0.17 * s, 0.34 * s), (0.18 * s, 0.36 * s), (0.16 * s, 0.36 * s)], 24); cyl(g, 'soil', x, y, 0.33 * s, 0.34 * s, 0.158 * s, 20)
    for i in range(11):
        a = i * 2.4 + rnd.random() * 0.4; L = (0.5 + rnd.random() * 0.55) * s; lean = 0.25 + rnd.random() * 0.5
        top = Vector((x + math.cos(a) * L * lean, y + math.sin(a) * L * lean, 0.34 * s + L * (1.25 - lean * 0.5)))
        mid = Vector((x + math.cos(a) * L * lean * 0.3, y + math.sin(a) * L * lean * 0.3, 0.34 * s + L * 0.7))
        sweep(g, 'stem', [(x, y, 0.33 * s), mid, top], 0.007 * s, 6)
        # 잎: 가운데가 접힌 길둥근 판
        d = Vector((math.cos(a), math.sin(a), -0.15 - rnd.random() * 0.5)).normalized(); side = d.cross(Vector((0, 0, 1))).normalized(); up = side.cross(d)
        Lf = (0.22 + rnd.random() * 0.12) * s; Wf = Lf * 0.36; n = 8; vs = []; fs = []
        for k in range(n + 1):
            t = k / n; w = Wf * math.sin(math.pi * min(1, t * 1.12)) ** 0.8 * (1 - 0.25 * t); p = top + d * (Lf * t) - up * (Lf * 0.25 * t * t)
            vs += [p - side * w + up * w * 0.35, p, p + side * w + up * w * 0.35]
        for k in range(n):
            b = k * 3; fs += [(b, b + 1, b + 4, b + 3), (b + 1, b + 2, b + 5, b + 4)]
        acc(g + '_leaf').add(vs, fs, 'leaf_a' if i % 2 else 'leaf_b')

room(); street(); [chair(x) for x in CH]; cape(); mirror_wall(); waiting()

# ───────────────────────── 짓기
def build(a):
    me = bpy.data.meshes.new(a.name); used = []
    for f in a.f:
        if f[1] not in used: used.append(f[1])
    me.from_pydata(a.v, [], [f[0] for f in a.f])
    for m in used: me.materials.append(MAT[m])
    uvl = me.uv_layers.new(name='UVMap')
    for pi, p in enumerate(me.polygons):
        f = a.f[pi]; p.material_index = used.index(f[1]); p.use_smooth = f[2]
        n = p.normal; ax = max(range(3), key=lambda k: abs(n[k]))
        for k, vi in enumerate(p.vertices):                                               # 1m = 1 로 펼친다(타일 · 나무 무늬가 고르게 놓이도록)
            co = me.vertices[vi].co; uvl.data[p.loop_start + k].uv = (co.x, co.y) if ax == 2 else (co.x, co.z) if ax == 1 else (co.y, co.z)
    me.validate(); me.update()
    try: me.set_sharp_from_angle(angle=math.radians(40))
    except Exception: pass
    ob = bpy.data.objects.new(a.name, me); bpy.context.scene.collection.objects.link(ob)
    return ob


tris = 0
for name, a in ACC.items():
    ob = build(a); tris += sum(len(p.vertices) - 2 for p in ob.data.polygons)

SPOTS = {
    'room': [W0, W1, 0, D, H],
    'kid': [KID[0], KID[1], SEAT + 0.07 - 0.585], 'kid_yaw': 3.14159,              # 의자에 앉아 거울을 본다
    'stylist': [0.30, 4.25, 0.0], 'head': [KID[0], KID[1], 1.2],
    'chair': [CH[1], CY, SEAT], 'chair_side': [1.52, CY + 0.01], 'tool': TOOL, 'tool_stand': [0.26, 5.36],
    'door': {'hinge': [1.8 - 0.035, -0.075], 'x': [0.85, 1.8], 'in': [1.32, 0.75], 'out': [1.32, -1.45]}, 'pole': [0.58, -0.27],
    'sofa': {'seat': 0.42, 'y': 0.62, 'front': 1.22, 'kid': -0.72, 'guard': -1.62},
    'greet': [1.05, 1.9],
    'cam': [1.62, 2.95, 1.6], 'cam_look': [0.66, 6.0, 1.2],
    'mirror': [MIR['x0'], MIR['x1'], MIR['y'] - 0.002, MIR['z0'], MIR['z1']],
    'lamps': [[CH[0], CY - 0.2, 2.22], [CH[1], CY - 0.2, 2.22], [0.0, 1.6, 2.22]], 'down': [[-1.6, 1.2], [1.6, 1.2], [-1.6, 3.0], [1.6, 3.0]],
    'sign': [-1.5, -11.88, 2.65, 6.4, 0.8],
    'start': [0.2, 2.0],                                                           # 들어와서 처음 서는 자리
    # 걸어 다닐 때 막힌 곳: 네모 [x0, x1, y0, y1] 또는 동그라미 [x, y, r]
    'solid': [[CH[0] - 0.32, CH[0] + 0.32, CY - 0.3, CY + 0.56], [CH[1] - 0.32, CH[1] + 0.32, CY - 0.3, CY + 0.56], [W0, W1, D - 0.36, D], [1.95, 5.3, 0.2], [-2.15, -0.35, 0.3, 0.92],
              [0.12, 0.62, 0.27], [-2.25, 0.5, 0.2], [W0, W0 + 0.2, 2.3, 4.3],
              [W0, 0.85, -0.15, 0.0], [1.8, W1, -0.15, 0.0]],                                                       # 들어오는 벽(문 자리만 비어 있다)
    # 가 볼 곳: 서는 자리(x, y), 보는 쪽(face), 누르는 덩어리(box: 가운데 x y z, 크기 x y z)
    'places': [
        {'name': 'chair', 'x': 1.46, 'y': 4.78, 'face': -1.5708, 'box': [CH[1], CY, 0.6, 0.7, 0.9, 1.2]},
        {'name': 'tools', 'x': 1.46, 'y': 5.32, 'face': 2.6, 'box': [CH[1], D - 0.17, 0.87, 0.8, 0.34, 0.26]},
        {'name': 'sofa', 'x': -1.25, 'y': 1.35, 'face': 0.0, 'box': [-1.25, 0.6, 0.45, 1.8, 0.65, 0.8]},
        {'name': 'door', 'x': 1.32, 'y': 0.62, 'face': 0.0, 'box': [1.32, 0.0, 1.1, 0.95, 0.2, 2.2]},
    ],                                        # 길 건너 간판: 가운데 x, y, z, 너비, 높이
}
json.dump({'spots': SPOTS}, open(os.path.join(OUT, 'salon.json'), 'w'), separators=(',', ':'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'salon.glb'), export_format='GLB', export_yup=True, export_apply=True, export_animations=False)
print('SALON objects', len(ACC), 'tris', tris, 'glb', os.path.getsize(os.path.join(OUT, 'salon.glb')))
