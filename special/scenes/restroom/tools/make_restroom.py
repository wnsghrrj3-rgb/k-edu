"""학교 화장실 — 칸 셋, 세면대 셋, 큰 거울 (bpy, 화면 없이 실행)
   python3 special/scenes/restroom/tools/make_restroom.py -- special/scenes/restroom/assets      (pip 의 bpy)
   blender -b --python special/scenes/restroom/tools/make_restroom.py -- special/scenes/restroom/assets
   블렌더 좌표: X 오른쪽 · Y 안쪽 · Z 위. 1 = 1m. 들어오는 벽이 Y = 0, 칸은 왼쪽 벽, 세면대와 거울은 오른쪽 벽.
   만드는 것
     restroom.glb   방 · 칸 · 변기 · 세면대(재질별로 묶은 덩어리) + 칸 문 셋(door_1~3, 경첩이 원점) + 수도꼭지 손잡이 셋(lever_1~3) + 가운데 수도꼭지(faucet_2)
     restroom.json  사람과 카메라 자리, 거울 자리, 물이 나오는 곳(spots)
   거울 면과 물은 코드(scene.js)가 그린다. 소변기는 두지 않는다. 칸 안에는 변기 · 휴지 · 물 내림 단추만 있다.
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

mat('floor', '#b9b4aa', 0.55); mat('wall_tile', '#f1efe9', 0.18); mat('tile_band', '#5fa9a0', 0.2); mat('ceiling', '#eceae4', 0.9)
mat('wall_paint', '#e6e0d2', 0.85); mat('corridor_floor', '#b98a5a', 0.5)
mat('led_panel', '#ffffff', 0.4, emit='#fff6e6', estr=3.0); mat('win_glow', '#ffffff', 0.3, emit='#f4f8ff', estr=4.0)
mat('alu', '#c9ccd0', 0.3, 0.95); mat('chrome', '#e8eaec', 0.1, 1.0); mat('steel', '#b9bdc0', 0.38, 1.0)
mat('panel_door', '#7fb8b1', 0.42); mat('panel_cream', '#efe8d8', 0.45); mat('panel_edge', '#d9d2c2', 0.5)
mat('ind_green', '#49b27a', 0.35, emit='#49b27a', estr=0.5); mat('ind_red', '#d86a54', 0.35, emit='#d86a54', estr=0.5)
mat('ceramic', '#f7f6f2', 0.08); mat('seat', '#f2f0ea', 0.3); mat('paper', '#fbfaf6', 0.95)
mat('counter_top', '#eeeae2', 0.2); mat('wood', '#b98a5a', 0.55); mat('carcass', '#4a3a2c', 0.7); mat('kick', '#3c4a4f', 0.5)
mat('plastic_white', '#f4f4f2', 0.32); mat('plastic_dark', '#2b2f33', 0.4); mat('soap', '#f0c9a0', 0.25); mat('soap_band', '#2f7f86', 0.35)
mat('mirror_back', '#2c3236', 0.5); mat('pot', '#c98f6b', 0.7); mat('soil', '#4a3b2f', 0.95); mat('leaf_a', '#6f9a4a', 0.6); mat('leaf_b', '#58853c', 0.6)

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
W0, W1, D, H = -2.2, 2.2, 6.4, 2.7
SX = -0.75                         # 칸 앞면
SY = [1.6, 2.7, 3.8, 4.9]          # 칸 사이 벽
SINK_Y = [2.0, 3.0, 4.0]; SINK_X = 1.9; TOP = 0.64
FX = 2.06                          # 수도꼭지 뿌리
MIR = dict(x=W1 - 0.03, y0=1.5, y1=4.5, z0=0.9, z1=1.72)

# ───────────────────────── 방
def room():
    g = 'room'
    box(g, 'floor', W0, W1, 0, D, -0.1, 0, 0)
    box('ceil', 'ceiling', W0 - 0.15, W1 + 0.15, -2.2, D + 0.15, H, H + 0.1, 0)
    box(g, 'wall_tile', W0 - 0.15, W0, 0, D, 0, H, 0); box(g, 'wall_tile', W1, W1 + 0.15, 0, D, 0, H, 0)
    # 안쪽 벽: 창 둘레를 네 조각으로(낮 빛이 창으로만 든다)
    wx0, wx1, wz0, wz1 = -0.95, 0.95, 1.4, 2.3
    box(g, 'wall_tile', W0, wx0, D, D + 0.15, 0, H, 0); box(g, 'wall_tile', wx1, W1, D, D + 0.15, 0, H, 0)
    box(g, 'wall_tile', wx0, wx1, D, D + 0.15, 0, wz0, 0); box(g, 'wall_tile', wx0, wx1, D, D + 0.15, wz1, H, 0)
    f = 'window'
    for x in (wx0, 0, wx1): box(f, 'alu', x - 0.025, x + 0.025, D + 0.03, D + 0.1, wz0, wz1, 0.004)
    for z in (wz0, wz1): box(f, 'alu', wx0, wx1, D + 0.03, D + 0.1, z - 0.025, z + 0.025, 0.004)
    acc('winglass').add([(wx0, D + 0.07, wz0), (wx1, D + 0.07, wz0), (wx1, D + 0.07, wz1), (wx0, D + 0.07, wz1)], [(3, 2, 1, 0)], 'win_glow', False)
    box(f, 'counter_top', wx0 - 0.06, wx1 + 0.06, D - 0.14, D + 0.04, wz0 - 0.04, wz0, 0.008)
    # 창턱의 작은 화분
    for x, s in ((-0.55, 1.0), (0.5, 0.8)):
        lathe(f, 'pot', x, D - 0.06, [(0.045 * s, wz0), (0.06 * s, wz0 + 0.10 * s), (0.064 * s, wz0 + 0.105 * s), (0.055 * s, wz0 + 0.105 * s)], 16)
        cyl(f, 'soil', x, D - 0.06, wz0 + 0.09 * s, wz0 + 0.097 * s, 0.054 * s, 16)
        for i in range(9):
            a = rnd.random() * 6.28; rr = rnd.random() * 0.05 * s; el = 0.6 + rnd.random() * 0.6
            ball(f, 'leaf_a' if i % 2 else 'leaf_b', (x + math.cos(a) * rr, D - 0.06 + math.sin(a) * rr * 0.6, wz0 + (0.14 + rnd.random() * 0.12) * s), 0.055 * s, (1, 0.8, el), 2, 0.25)
    # 벽의 색 띠 한 줄
    for a in ((W1 - 0.004, W1, 0, D), (W0, W0 + 0.004, SY[-1] + 0.02, D), (W0, wx0, D - 0.004, D), (wx1, W1, D - 0.004, D)):
        box(g, 'tile_band', a[0], a[1], a[2], a[3], 1.95, 2.05, 0)
    # 들어오는 벽과 그 뒤 복도
    box(g, 'wall_tile', W0, -0.6, -0.15, 0, 0, H, 0); box(g, 'wall_tile', 0.6, W1, -0.15, 0, 0, H, 0); box(g, 'wall_tile', -0.6, 0.6, -0.15, 0, 2.1, H, 0)
    for x in (-0.6, 0.6): box(g, 'alu', x - 0.03, x + 0.03, -0.17, 0.02, 0, 2.1, 0.004)
    box(g, 'alu', -0.63, 0.63, -0.17, 0.02, 2.1, 2.16, 0.004)
    box('corridor', 'corridor_floor', -3.2, 3.2, -2.2, -0.15, -0.1, 0, 0)
    box('corridor', 'wall_paint', -3.2, 3.2, -2.35, -2.2, 0, H, 0); box('corridor', 'wall_paint', -3.35, -3.2, -2.2, 0, 0, H, 0); box('corridor', 'wall_paint', 3.2, 3.35, -2.2, 0, 0, H, 0)
    # 천장 조명 판
    for y in (1.5, 3.2, 4.9):
        box('lamps', 'alu', -0.02, 0.62, y - 0.62, y + 0.62, H - 0.03, H, 0.004); box('lamps', 'led_panel', 0.0, 0.6, y - 0.6, y + 0.6, H - 0.036, H - 0.028, 0)
    # 바닥 물 빠지는 곳
    cyl(g, 'steel', 0.25, 3.7, 0.0, 0.004, 0.07, 24); cyl(g, 'plastic_dark', 0.25, 3.7, 0.004, 0.005, 0.05, 24)

# ───────────────────────── 칸
def toilet(g, y):
    cx = -1.70
    lathe(g, 'ceramic', cx, y, [(0.11, 0.0), (0.125, 0.02), (0.115, 0.14), (0.14, 0.27), (0.19, 0.365), (0.2, 0.385)], 28, sx=1.28, cap1=False)
    lathe(g, 'seat', cx, y, [(0.0, 0.385), (0.2, 0.385), (0.207, 0.398), (0.2, 0.412), (0.19, 0.418), (0.0, 0.422)], 28, sx=1.28, cap0=False, cap1=False)
    box(g, 'ceramic', W0 + 0.02, W0 + 0.22, y - 0.2, y + 0.2, 0.36, 0.78, 0.03, 3)
    box(g, 'ceramic', W0 + 0.012, W0 + 0.228, y - 0.208, y + 0.208, 0.78, 0.81, 0.012, 3)
    cyl(g, 'chrome', W0 + 0.12, y, 0.81, 0.818, 0.028, 18)                               # 물 내림 단추
    box(g, 'ceramic', W0 + 0.2, cx - 0.1, y - 0.1, y + 0.1, 0.0, 0.36, 0.03, 2)

def stalls():
    g = 'stalls'
    for i, y in enumerate(SY):                                                            # 칸 사이 벽
        box(g, 'panel_cream', W0, SX + 0.015, y - 0.015, y + 0.015, 0.15, 2.0, 0.004)
        cyl(g, 'steel', SX - 0.03, y, 0.0, 0.15, 0.02); cyl(g, 'steel', SX - 0.03, y, 0.0, 0.012, 0.035)
    for i in range(3):
        y0, y1 = SY[i], SY[i + 1]; d0, d1 = y0 + 0.22, y0 + 0.87                          # 문 자리
        for a, b in ((y0 + 0.015, d0 - 0.004), (d1 + 0.004, y1 - 0.015)):                 # 문 옆 기둥
            box(g, 'panel_cream', SX - 0.015, SX + 0.015, a, b, 0.15, 2.0, 0.004)
        dn = 'door_%d' % (i + 1)
        box(dn, 'panel_door', SX - 0.014, SX + 0.014, d0, d1, 0.17, 1.98, 0.005)
        # 잠금 표시: 초록 = 비었다, 빨강 = 사람이 있다 (모양도 다르다: 초록은 둥글고, 빨강은 가로 막대가 있다)
        yy = d0 + 0.09; col = 'ind_red' if i == 0 else 'ind_green'
        tube(dn, 'chrome', (SX + 0.014, yy, 0.98), (SX + 0.026, yy, 0.98), 0.042, 24)
        tube(dn, col, (SX + 0.026, yy, 0.98), (SX + 0.029, yy, 0.98), 0.027, 24)
        if i == 0: box(dn, 'plastic_white', SX + 0.029, SX + 0.031, yy - 0.02, yy + 0.02, 0.974, 0.986, 0.001)
        tube(dn, 'chrome', (SX + 0.014, yy, 0.86), (SX + 0.04, yy, 0.86), 0.007); tube(dn, 'chrome', (SX + 0.014, yy, 0.76), (SX + 0.04, yy, 0.76), 0.007)
        tube(dn, 'chrome', (SX + 0.04, yy, 0.75), (SX + 0.04, yy, 0.87), 0.008)           # 손잡이
        for z in (0.45, 1.7): tube(g, 'steel', (SX + 0.016, d1 + 0.002, z - 0.04), (SX + 0.016, d1 + 0.002, z + 0.04), 0.009)   # 경첩
        toilet(g, (y0 + y1) / 2)
        # 휴지
        ty = y1 - 0.015
        tube(g, 'chrome', (-1.34, ty, 0.68), (-1.34, ty - 0.06, 0.68), 0.006); tube(g, 'paper', (-1.34 - 0.0, ty - 0.02, 0.68), (-1.34, ty - 0.13, 0.68), 0.055, 20)
        box(g, 'paper', -1.345, -1.335, ty - 0.13, ty - 0.02, 0.56, 0.68, 0.001)
    box(g, 'alu', SX - 0.03, SX + 0.03, SY[0] - 0.03, SY[-1] + 0.03, 2.0, 2.06, 0.006)    # 머리 가로대
    for y in SY: box(g, 'alu', W0, SX, y - 0.02, y + 0.02, 2.0, 2.04, 0.004)

# ───────────────────────── 세면대
def faucet(g, y):
    cyl(g, 'chrome', FX, y, TOP, TOP + 0.012, 0.034, 20); cyl(g, 'chrome', FX, y, TOP + 0.012, TOP + 0.075, 0.024, 20, 0.02)
    pts = [(FX, y, TOP + 0.07 + 0.02 * i) for i in range(10)]
    cx, cz, R = FX - 0.085, TOP + 0.25, 0.085
    for i in range(15): a = math.radians(i * 155 / 14); pts.append((cx + R * math.cos(a), y, cz + R * math.sin(a)))
    sweep(g, 'chrome', pts, 0.0125)
    a = math.radians(155); tip = Vector((cx + R * math.cos(a), y, cz + R * math.sin(a))); dn = Vector((-math.sin(a), 0, math.cos(a)))
    sweep(g, 'chrome', [tip, tip + dn * 0.012], 0.0145)
    return tip + dn * 0.012

def sinks():
    g = 'sinks'
    y0, y1 = 1.4, 4.6
    box(g, 'counter_top', 1.6, W1, y0, y1, TOP - 0.045, TOP, 0.012, 3)
    box(g, 'counter_top', W1 - 0.025, W1, y0, y1, TOP, TOP + 0.09, 0.006)
    box(g, 'carcass', 1.7, W1, y0 + 0.02, y1 - 0.02, 0.1, TOP - 0.045, 0); box(g, 'kick', 1.76, W1, y0 + 0.04, y1 - 0.04, 0, 0.1, 0)
    n = 6; w = (y1 - y0 - 0.04) / n
    for i in range(n):
        a = y0 + 0.02 + i * w
        box(g, 'wood', 1.68, 1.70, a + 0.004, a + w - 0.004, 0.11, TOP - 0.055, 0.004)
        hy = a + w - 0.05 if i % 2 == 0 else a + 0.05
        tube(g, 'steel', (1.665, hy, 0.38), (1.665, hy, 0.5), 0.006); tube(g, 'steel', (1.665, hy, 0.39), (1.68, hy, 0.39), 0.005); tube(g, 'steel', (1.665, hy, 0.49), (1.68, hy, 0.49), 0.005)
    tips = []
    for i, y in enumerate(SINK_Y):
        # 얹은 세면기: 바깥과 안쪽을 한 줄로 돌린다
        lathe(g, 'ceramic', SINK_X, y, [(0.085, TOP), (0.135, TOP + 0.006), (0.19, TOP + 0.06), (0.205, TOP + 0.118), (0.2, TOP + 0.126), (0.192, TOP + 0.12),
                                         (0.176, TOP + 0.07), (0.12, TOP + 0.03), (0.03, TOP + 0.022), (0.0, TOP + 0.02)], 36, cap1=False)
        cyl(g, 'chrome', SINK_X, y, TOP + 0.02, TOP + 0.025, 0.024, 18)
        fg = 'faucet_2' if i == 1 else g
        tips.append(faucet(fg, y))
        ln = 'lever_%d' % (i + 1)                                                          # 손잡이: 뿌리 옆에서 앞으로 나온 납작한 막대
        tube(ln, 'chrome', (FX, y - 0.02, TOP + 0.05), (FX, y - 0.04, TOP + 0.05), 0.011, 14)
        box(ln, 'chrome', FX - 0.075, FX + 0.012, y - 0.052, y - 0.038, TOP + 0.043, TOP + 0.057, 0.005, 3)
    for y in (2.5, 3.5):                                                                   # 물비누
        lathe(g, 'soap', 2.0, y, [(0.036, TOP), (0.04, TOP + 0.01), (0.04, TOP + 0.1), (0.03, TOP + 0.125), (0.014, TOP + 0.132)], 20)
        lathe(g, 'soap_band', 2.0, y, [(0.0405, TOP + 0.04), (0.0405, TOP + 0.075)], 20, cap0=False, cap1=False)
        cyl(g, 'chrome', 2.0, y, TOP + 0.132, TOP + 0.165, 0.008, 12); cyl(g, 'chrome', 2.0, y, TOP + 0.165, TOP + 0.178, 0.016, 14)
        tube(g, 'chrome', (2.0, y, TOP + 0.171), (1.945, y, TOP + 0.168), 0.006)
    # 거울 틀과 뒤판(거울 면은 코드가 그린다)
    m = MIR; box(g, 'mirror_back', m['x'], W1, m['y0'], m['y1'], m['z0'], m['z1'], 0)
    t = 0.022
    box(g, 'alu', m['x'] - 0.012, W1, m['y0'] - t, m['y1'] + t, m['z0'] - t, m['z0'], 0.004); box(g, 'alu', m['x'] - 0.012, W1, m['y0'] - t, m['y1'] + t, m['z1'], m['z1'] + t, 0.004)
    box(g, 'alu', m['x'] - 0.012, W1, m['y0'] - t, m['y0'], m['z0'], m['z1'], 0.004); box(g, 'alu', m['x'] - 0.012, W1, m['y1'], m['y1'] + t, m['z0'], m['z1'], 0.004)
    # 종이 수건 통, 쓰레기통, 손 말리는 기계
    box(g, 'plastic_white', W1 - 0.13, W1, 4.95, 5.25, 1.02, 1.4, 0.025, 3); box(g, 'plastic_dark', W1 - 0.12, W1 - 0.02, 4.99, 5.21, 1.012, 1.02, 0.002)
    box(g, 'paper', W1 - 0.075, W1 - 0.07, 5.02, 5.18, 0.95, 1.02, 0.001)
    lathe(g, 'steel', 1.98, 5.1, [(0.15, 0.0), (0.165, 0.02), (0.165, 0.52), (0.155, 0.54)], 28); lathe(g, 'plastic_dark', 1.98, 5.1, [(0.155, 0.54), (0.12, 0.56), (0.0, 0.562)], 28, cap0=False, cap1=False)
    box(g, 'plastic_white', W1 - 0.17, W1, 5.56, 5.84, 1.0, 1.28, 0.04, 4); cyl(g, 'chrome', W1 - 0.09, 5.7, 0.975, 1.0, 0.03, 18)
    return tips

room(); stalls(); TIPS = sinks()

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

def pivot(ob, p):
    for v in ob.data.vertices: v.co -= Vector(p)
    ob.location = p

tris = 0
for name, a in ACC.items():
    ob = build(a); tris += sum(len(p.vertices) - 2 for p in ob.data.polygons)
    if name.startswith('door_'): i = int(name[-1]) - 1; pivot(ob, (SX, SY[i] + 0.87, 0))              # 경첩이 원점
    if name.startswith('lever_'): i = int(name[-1]) - 1; pivot(ob, (FX, SINK_Y[i] - 0.045, TOP + 0.05))

SPOTS = {
    'room': [W0, W1, 0, D, H],
    'kid': [1.36, 3.0, 0.0], 'kid_yaw': 1.5708,                    # 가운데 세면대 앞, 거울을 본다
    'cam': [0.3, 0.75, 1.6], 'cam_look': [1.95, 3.55, 0.88],
    'mirror': [MIR['x'] - 0.002, MIR['y0'], MIR['y1'], MIR['z0'], MIR['z1']],
    'tips': [[round(t.x, 4), round(t.y, 4), round(t.z, 4)] for t in TIPS], 'basin_z': TOP + 0.024, 'sink': [SINK_X, SINK_Y, TOP],
    'faucet': [FX, TOP],
    'doors': [[SX, SY[i] + 0.87] for i in range(3)], 'door_open': [0.0, 0.5, 0.22],
    'window': [-0.95, 0.95, 1.4, 2.3, D], 'lamps': [[0.3, 1.5], [0.3, 3.2], [0.3, 4.9]],
}
json.dump({'spots': SPOTS}, open(os.path.join(OUT, 'restroom.json'), 'w'), separators=(',', ':'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'restroom.glb'), export_format='GLB', export_yup=True, export_apply=True, export_animations=False)
print('RESTROOM objects', len(ACC), 'tris', tris, 'glb', os.path.getsize(os.path.join(OUT, 'restroom.glb')))
