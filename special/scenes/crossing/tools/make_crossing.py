"""횡단보도 — 편의점 앞 그 길 위에 더하는 것 (bpy, 화면 없이 실행)
   python3 special/scenes/crossing/tools/make_crossing.py special/scenes/crossing/assets      (pip install bpy)
   또는 blender -b --python special/scenes/crossing/tools/make_crossing.py -- special/scenes/crossing/assets
   좌표는 편의점(store.glb)과 같다: X 오른쪽 · Y 가게 안쪽 · Z 위. 가게 앞 벽이 Y = 0.
   편의점 모델에 이미 있는 것: 가게 쪽 인도(Y −4.2 ~ −0.2) · 찻길(Y −11.5 ~ −4.42, 길 면 Z −0.12) · 이쪽 인도(Y −15 ~ −11.72) · 건물들.
   여기서 만드는 것
     crossing.glb   xing(신호등 기둥 · 점자 블록 · 말뚝 · 나무 덮개) · leaves_x(이쪽 가로수 잎) · car1~car4(몸 + 바퀴 넷)
     crossing.json  횡단보도 · 신호등 불 · 차선 · 사람과 카메라 자리
   차는 실제 상표 없이 새로 만든 모양이다. 횡단보도 줄 · 멈춤선 · 발자국 같은 칠은 코드(scene.js)가 그린다.
"""
import bpy, bmesh, sys, os, math, json, random
from mathutils import Vector, Matrix, noise

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = os.path.abspath(argv[0] if argv else '.')
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

# ───────────────────────── 재질
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)
MAT = {}
def mat(name, color='#cccccc', rough=0.5, metal=0.0, emit=None, estr=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(color), 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*lin(emit), 1); b.inputs['Emission Strength'].default_value = estr
    MAT[name] = m; return m

mat('x_pole', '#4b5357', 0.42, 0.85); mat('x_pole_light', '#c5cacd', 0.35, 0.9); mat('x_housing', '#23272a', 0.5, 0.3)
mat('x_visor', '#1b1e20', 0.6, 0.2); mat('x_lens', '#101214', 0.15); mat('x_yellow', '#e9b82c', 0.62); mat('x_yellow_dot', '#f0c43a', 0.55)
mat('x_bollard', '#3f4a4f', 0.45, 0.6); mat('x_reflect', '#f2e9c8', 0.3, emit='#f2e9c8', estr=0.15)
mat('x_bark', '#6b5441', 0.9); mat('x_leaf_a', '#6f9a4a', 0.8); mat('x_leaf_b', '#58853c', 0.8); mat('x_leaf_c', '#86ad5c', 0.8); mat('x_soil', '#4a3b2f', 0.95); mat('x_grate', '#3a3f43', 0.4, 0.9)
mat('x_bldg_a', '#c9bfae', 0.85); mat('x_bldg_b', '#aeb6ba', 0.85); mat('x_win', '#1d2a33', 0.06); mat('x_alu', '#c9ccd0', 0.3, 0.95); mat('x_cap', '#3c4a4f', 0.55)
mat('x_asphalt', '#3b3d40', 0.9); mat('x_sidewalk', '#a39d92', 0.85); mat('x_curb', '#9c9890', 0.8); mat('x_line', '#e8e4d6', 0.7)
mat('x_button', '#d8b33a', 0.5); mat('x_box', '#8f979b', 0.45, 0.7)
mat('car_glass', '#141b20', 0.04, 0.0); mat('car_dark', '#17191b', 0.7); mat('car_tire', '#1a1b1d', 0.86); mat('car_rim', '#cfd3d6', 0.22, 1.0); mat('car_rim_dark', '#2a2d30', 0.4, 0.8)
mat('car_head', '#f7f4ea', 0.12, emit='#fff4dc', estr=0.5); mat('car_tail', '#8e1f1c', 0.18, emit='#c22a22', estr=0.35); mat('car_plate', '#eeeeea', 0.5); mat('car_chrome', '#e3e6e8', 0.12, 1.0)
PAINTS = {'car_paint_white': '#eef0ee', 'car_paint_teal': '#2c6f86', 'car_paint_sand': '#d2ac55', 'car_paint_graphite': '#565d63'}
for k, v in PAINTS.items(): mat(k, v, 0.28, 0.35)

# ───────────────────────── 덩어리 모으기 (편의점 스크립트와 같은 방식)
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
        for k in range(seg): a = 2 * math.pi * k / seg; vs.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(n - 1):
        for k in range(seg): k2 = (k + 1) % seg; fs.append((i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k))
    if cap0: fs.append(tuple(range(seg - 1, -1, -1)))
    if cap1: fs.append(tuple((n - 1) * seg + k for k in range(seg)))
    return vs, fs

def lathe(group, m, x, y, prof, seg=16, M=None):
    vs, fs = lathe_geo(prof, seg)
    vs = [Vector((v[0] + x, v[1] + y, v[2])) for v in vs]
    if M is not None: vs = [M @ v for v in vs]
    acc(group).add(vs, fs, m)

def tube(group, m, p0, p1, r, seg=10, r1=None):
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; L = d.length
    vs, fs = lathe_geo([(r, 0), (r if r1 is None else r1, L)], seg)
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    acc(group).add([q @ Vector(v) + p0 for v in vs], fs, m)

def ellipsoid(group, m, c, r, sub=2, M=None):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    vs = [Vector((c[0] + v.co.x * r[0], c[1] + v.co.y * r[1], c[2] + v.co.z * r[2])) for v in bm.verts]
    if M is not None: vs = [M @ v for v in vs]
    acc(group).add(vs, [[v.index for v in f.verts] for f in bm.faces], m); bm.free()

def blob(g, x, y, z, r, rz_, mats, n, seed):
    rr = random.Random(seed)
    for i in range(n):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
        cx, cy, cz = x + rr.uniform(-r, r) * 0.7, y + rr.uniform(-r, r) * 0.7, z + rr.uniform(-rz_, rz_) * 0.8
        s = r * rr.uniform(0.55, 0.85); vs = []
        for v in bm.verts:
            n3 = noise.noise(Vector((v.co.x * 1.5 + i, v.co.y * 1.5, v.co.z * 1.5 + cx))) + 0.5 * noise.noise(Vector((v.co.x * 4.2 + i, v.co.y * 4.2 + cy, v.co.z * 4.2)))
            k = s * (1 + 0.2 * n3); vs.append((cx + v.co.x * k, cy + v.co.y * k, cz + v.co.z * k * 0.85))
        acc(g).add(vs, [[v.index for v in f.verts] for f in bm.faces], mats[i % len(mats)]); bm.free()

def tree(x, y, s, seed):
    g = 'xing'
    box(g, 'x_soil', x - 0.6, x + 0.6, y - 0.6, y + 0.6, -0.02, 0.012, 0)
    for k in range(7): box(g, 'x_grate', x - 0.6 + k * 0.19, x - 0.6 + k * 0.19 + 0.1, y - 0.6, y + 0.6, 0.0, 0.03, 0.006)
    box(g, 'x_grate', x - 0.64, x + 0.64, y - 0.64, y - 0.58, 0.0, 0.035, 0.006); box(g, 'x_grate', x - 0.64, x + 0.64, y + 0.58, y + 0.64, 0.0, 0.035, 0.006)
    pts = [(x, y, 0.0, 0.17), (x + 0.03, y, 1.0, 0.135), (x - 0.04, y + 0.03, 2.1, 0.11), (x + 0.02, y, 3.0 * s + 0.2, 0.08)]
    seg = 10; vs = []; fs = []
    for (px, py, pz, r) in pts:
        for k in range(seg): a = 2 * math.pi * k / seg; vs.append((px + r * s * math.cos(a), py + r * s * math.sin(a), pz))
    for i in range(len(pts) - 1):
        for k in range(seg): k2 = (k + 1) % seg; fs.append((i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k))
    acc(g).add(vs, fs, 'x_bark')
    top = 3.0 * s + 0.2
    for a, ln in ((0.6, 1.1), (2.5, 1.0), (4.4, 1.2)):
        tube(g, 'x_bark', (x, y, top - 0.5), (x + math.cos(a) * ln * 0.6, y + math.sin(a) * ln * 0.6, top + 0.5), 0.045 * s, 7)
    blob('leaves_x', x, y, top + 0.9 * s, 1.4 * s, 0.7 * s, ('x_leaf_a', 'x_leaf_b', 'x_leaf_c'), 10, seed)

def building(x0, x1, y0, y1, h, m, front=-1, bv=0.01):
    """창이 줄지어 난 건물 한 채(편의점 거리의 건물과 같은 짜임). 길 쪽(−Y) 면에 창이 난다."""
    g = 'xing'; box(g, m, x0, x1, y0, y1, -0.12, h, 0.03, 1); y0 = y0 if front < 0 else y1
    n = max(2, int((x1 - x0) / 1.9)); w = (x1 - x0) / n; z = 0.9
    while z + 1.5 < h:
        for i in range(n):
            cx = x0 + (i + 0.5) * w
            box(g, 'x_alu', cx - 0.62, cx + 0.62, y0 - 0.04, y0 + 0.04, z - 0.04, z + 1.24, bv)
            box(g, 'x_win', cx - 0.56, cx + 0.56, y0 - 0.05, y0 + 0.05, z + 0.02, z + 1.18, 0)
            box(g, 'x_alu', cx - 0.02, cx + 0.02, y0 - 0.055, y0 + 0.055, z + 0.02, z + 1.18, 0)
        z += 2.3
    box(g, 'x_cap', x0 - 0.05, x1 + 0.05, min(y0, y1) - 0.05 - (6 if front > 0 else 0), max(y0, y1) + 0.05, h, h + 0.25, 0.02)

def extend(sx):
    """편의점 모델의 길은 X ±16 에서 끝난다. 왼쪽 · 오른쪽을 살필 때 길 끝이 보이지 않게 같은 짜임으로 잇는다."""
    g = 'xing'; a, b = (16, 52) if sx > 0 else (-52, -16)
    box(g, 'x_sidewalk', a, b, -4.2, -0.2, -0.12, 0.0, 0); box(g, 'x_curb', a, b, -4.42, -4.2, -0.12, 0.02, 0.02); box(g, 'x_asphalt', a, b, -11.5, -4.42, -0.2, -0.12, 0)
    for i in range(6, 17): c = sx * i * 3.0; box(g, 'x_line', c - 0.9, c + 0.9, -8.05, -7.9, -0.121, -0.117, 0)
    box(g, 'x_curb', a, b, -11.72, -11.5, -0.12, 0.02, 0.02); box(g, 'x_sidewalk', a, b, -15, -11.72, -0.12, 0.0, 0); box(g, 'x_sidewalk', a, b, -0.2, 0.0, -0.12, 0.0, 0)
    hs = (8.2, 10.4, 7.0, 9.2, 11.0); ms = ('x_bldg_a', 'x_bldg_b')
    x = 21.0 if sx > 0 else -21.5; k = 0
    while abs(x) < 52:                                  # 가게 쪽 줄
        w = 7.5 + (k % 3); x2 = x + sx * w; building(min(x, x2), max(x, x2), 0, 9, hs[k % 5], ms[k % 2], -1, 0); x = x2; k += 1
    x = 16.0 * sx; k = 2
    while abs(x) < 52:                                  # 이쪽 줄
        w = 7.0 + (k % 3); x2 = x + sx * w; building(min(x, x2), max(x, x2), -21, -15, hs[k % 5], ms[(k + 1) % 2], +1, 0); x = x2; k += 1
    for tx in (14.5, 25.0, 37.0):           # 가로수가 길을 따라 이어진다
        if tx > 12: tree(sx * tx, -3.4, 0.95, int(tx * 3 + sx))
        if tx > 10: tree(sx * (tx + 3.2), -12.8, 0.97, int(tx * 5 + sx * 2))

# ───────────────────────── 길의 치수 (편의점 모델에서 온 값)
ROAD_Y0, ROAD_Y1, MID_Y, ROAD_Z = -11.5, -4.42, -7.975, -0.12
NEAR_Y, FAR_Y = -11.72, -4.2                 # 이쪽 · 건너편 인도의 가장자리
CX0, CX1 = -1.4, 2.6                          # 횡단보도의 폭. 가운데(0.6)가 가게 문과 마주 본다
LANE_NEAR, LANE_FAR = -9.74, -6.2             # 차선 가운데. 가까운 차선은 왼쪽에서 오른쪽(+X)으로, 먼 차선은 오른쪽에서 왼쪽으로 간다
STOP_NEAR_X, STOP_FAR_X = CX0 - 2.2, CX1 + 2.2

# ───────────────────────── 점자 블록 (노란 점 블록. 인도 끝, 횡단보도 폭만큼)
def tactile(y0, y1):
    g = 'xing'; n = round((CX1 - CX0) / 0.3); rows = round((y1 - y0) / 0.3)
    dome, dfs = lathe_geo([(0.0175, 0.0), (0.0165, 0.003), (0.011, 0.0055), (0.004, 0.0065)], 8, cap0=False)
    for r in range(rows):
        for i in range(n):
            x0 = CX0 + i * 0.3; ya = y0 + r * 0.3
            box(g, 'x_yellow', x0 + 0.003, x0 + 0.297, ya + 0.003, ya + 0.297, -0.01, 0.006, 0.003, 1)
            for a in range(6):
                for b in range(6):
                    px, py = x0 + 0.025 + a * 0.05, ya + 0.025 + b * 0.05
                    acc(g).add([(v[0] + px, v[1] + py, v[2] + 0.006) for v in dome], dfs, 'x_yellow_dot')

# ───────────────────────── 신호등
def ped_signal(x, y, face):
    """걷는 사람 신호등. face = −1 이면 −Y 쪽(길 건너의 우리)을 본다. 불과 남은 시간 막대의 그림은 코드가 붙인다."""
    g = 'xing'
    lathe(g, 'x_pole', x, y, [(0.11, 0.0), (0.11, 0.04), (0.075, 0.1), (0.07, 0.9), (0.06, 0.95), (0.055, 3.36), (0.04, 3.41), (0.0, 3.42)], 14)
    # 누름 단추 상자(잔여 시간 음향 안내 단추 자리)
    by = y + face * 0.085
    box(g, 'x_box', x - 0.07, x + 0.07, min(by, by + face * 0.07), max(by, by + face * 0.07), 0.98, 1.24, 0.015)
    fy = by + face * 0.075
    tube(g, 'x_button', (x, fy - face * 0.004, 1.07), (x, fy + face * 0.012, 1.07), 0.032, 14)
    # 머리: 위 빨간 사람, 아래 초록 사람. 옆에 남은 시간 막대
    hx0, hx1, hz0, hz1 = x - 0.3, x + 0.3, 2.1, 3.26
    ya, yb = (y + face * 0.06, y + face * 0.24)
    box(g, 'x_housing', hx0, hx1, min(ya, yb), max(ya, yb), hz0, hz1, 0.035, 3)
    box(g, 'x_housing', hx1 + 0.02, hx1 + 0.21, min(ya, yb), max(ya, yb), hz0, hz1, 0.03, 3)
    box(g, 'x_pole', x - 0.05, x + 0.05, min(y, ya), max(y, ya), 2.4, 2.5, 0.01); box(g, 'x_pole', x - 0.05, x + 0.05, min(y, ya), max(y, ya), 2.9, 3.0, 0.01)
    fz = yb
    lamps = []
    for cz in (2.97, 2.39):
        # 차양(위와 옆을 가리는 챙)
        d = face * 0.17
        box(g, 'x_visor', x - 0.262, x + 0.262, min(fz, fz + d), max(fz, fz + d), cz + 0.245, cz + 0.263, 0.006)
        for sx in (-0.262, 0.247):
            box(g, 'x_visor', x + sx, x + sx + 0.015, min(fz, fz + d * 0.8), max(fz, fz + d * 0.8), cz - 0.02, cz + 0.255, 0.005)
        box(g, 'x_lens', x - 0.24, x + 0.24, min(fz, fz + face * 0.004), max(fz, fz + face * 0.004), cz - 0.24, cz + 0.24, 0.002, 1)
        lamps.append([x, fz + face * 0.008, cz, 0.46])
    box(g, 'x_lens', hx1 + 0.045, hx1 + 0.185, min(fz, fz + face * 0.004), max(fz, fz + face * 0.004), hz0 + 0.05, hz1 - 0.05, 0.002, 1)
    return {'red': lamps[0], 'green': lamps[1], 'bar': [hx1 + 0.115, fz + face * 0.008, (hz0 + hz1) / 2, 0.13, hz1 - hz0 - 0.12], 'face': face}

def car_signal(x, y, arm_to_y, face_x):
    """찻길 위로 팔을 뻗은 차 신호등(가로로 셋). face_x 쪽에서 오는 차가 본다."""
    g = 'xing'
    lathe(g, 'x_pole_light', x, y, [(0.16, 0.0), (0.16, 0.05), (0.11, 0.14), (0.1, 1.0), (0.085, 5.3), (0.06, 5.36), (0.0, 5.37)], 16)
    tube(g, 'x_pole_light', (x, y, 5.12), (x, arm_to_y, 5.42), 0.055, 12, 0.042)
    tube(g, 'x_pole_light', (x, y, 4.3), (x, y + (arm_to_y - y) * 0.45, 5.25), 0.025, 8)
    cy = arm_to_y - (0.5 if arm_to_y > y else -0.5)
    hx = x + face_x * 0.02
    box(g, 'x_housing', min(hx, hx + face_x * 0.2), max(hx, hx + face_x * 0.2), cy - 0.62, cy + 0.62, 5.12, 5.5, 0.04, 3)
    box(g, 'x_pole_light', x - 0.03, x + 0.03, cy - 0.05, cy + 0.05, 5.4, 5.56, 0.01)
    lamps = []
    for k in (-1, 0, 1):
        ly = cy + k * 0.39; fx = hx + face_x * 0.2
        M = Matrix.Translation((fx, ly, 5.31)) @ Matrix.Rotation(face_x * math.pi / 2, 4, 'Y')
        lathe(g, 'x_lens', 0, 0, [(0.15, 0.0), (0.15, 0.006), (0.0, 0.012)], 18, M)
        # 둥근 챙
        vs, fs = [], []; seg = 14
        for j in range(seg + 1):
            a = math.pi * (j / seg) ; cy_, cz_ = math.cos(a) * 0.165, math.sin(a) * 0.165
            ln = 0.2 * (0.45 + 0.55 * math.sin(a))
            vs += [(fx, ly + cy_, 5.31 + cz_), (fx + face_x * ln, ly + cy_, 5.31 + cz_)]
        for j in range(seg): fs.append((j * 2, j * 2 + 1, j * 2 + 3, j * 2 + 2))
        acc(g).add(vs, fs, 'x_visor')
        lamps.append([fx + face_x * 0.014, ly, 5.31, 0.3])
    return {'lamps': lamps, 'face_x': face_x}

def bollard(x, y):
    g = 'xing'
    lathe(g, 'x_bollard', x, y, [(0.075, 0.0), (0.075, 0.03), (0.06, 0.06), (0.06, 0.62), (0.063, 0.62), (0.063, 0.7), (0.06, 0.7), (0.06, 0.78), (0.045, 0.83), (0.0, 0.84)], 14)
    lathe(g, 'x_reflect', x, y, [(0.0635, 0.625), (0.0635, 0.695)], 14, )

# ───────────────────────── 차 (새로 만든 모양. 실제 상표 없음)
def sstep(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
def keys(x, ks, smooth=True):
    if x <= ks[0][0]: return ks[0][1]
    for (xa, va), (xb, vb) in zip(ks, ks[1:]):
        if x <= xb:
            t = (x - xa) / (xb - xa); return va + (vb - va) * (sstep(t) if smooth else t)
    return ks[-1][1]

SHAPES = {
    # 낮은 세단
    'sedan': dict(L0=-2.25, L1=2.25, W=0.9, R=0.33, xf=1.38, xr=-1.32, roof_w=0.64,
                  rw_base=-1.62, r_roof=-0.98, pillar=(-0.30, -0.22), f_roof=0.22, ws_base=1.02,
                  top=[(-2.25, 0.82), (-2.12, 0.99), (-1.62, 1.03), (-0.98, 1.42), (-0.3, 1.455), (0.22, 1.44), (1.02, 1.01), (1.9, 0.9), (2.15, 0.8), (2.25, 0.66)],
                  belt=[(-2.25, 0.72), (-2.05, 0.9), (-0.9, 0.93), (1.0, 0.9), (2.0, 0.78), (2.25, 0.6)],
                  half=[(-2.25, 0.66), (-2.1, 0.84), (-1.5, 0.9), (1.4, 0.9), (2.0, 0.85), (2.25, 0.62)]),
    # 키 큰 작은 차
    'hatch': dict(L0=-2.0, L1=2.0, W=0.88, R=0.34, xf=1.24, xr=-1.2, roof_w=0.66,
                  rw_base=-1.96, r_roof=-1.52, pillar=(-0.26, -0.18), f_roof=0.42, ws_base=1.1,
                  top=[(-2.0, 0.9), (-1.96, 1.08), (-1.52, 1.6), (-0.6, 1.64), (0.42, 1.61), (1.1, 1.12), (1.7, 1.02), (1.92, 0.9), (2.0, 0.72)],
                  belt=[(-2.0, 0.8), (-1.85, 0.98), (-0.9, 1.0), (1.0, 0.97), (1.8, 0.84), (2.0, 0.64)],
                  half=[(-2.0, 0.68), (-1.88, 0.84), (-1.3, 0.88), (1.3, 0.88), (1.8, 0.83), (2.0, 0.64)]),
}

def car(name, kind, paint, seed):
    S = SHAPES[kind]; R = S['R']; RA = R + 0.085; base = 0.24
    xs = {S['L0'], S['L1'], S['L0'] + 0.1, S['L1'] - 0.1, S['rw_base'], S['r_roof'], S['pillar'][0], S['pillar'][1], S['f_roof'], S['ws_base']}
    for xc in (S['xf'], S['xr']):
        for d in (-RA - 0.05, -RA * 0.93, -RA * 0.6, 0.0, RA * 0.6, RA * 0.93, RA + 0.05): xs.add(round(xc + d, 4))
    for k in S['top'] + S['belt'] + S['half']: xs.add(k[0])
    xs.add((S['r_roof'] + S['pillar'][0]) / 2); xs.add((S['f_roof'] + S['pillar'][1]) / 2); xs.add((S['ws_base'] + S['xf'] - RA) / 2 if S['ws_base'] < S['xf'] - RA - 0.1 else S['ws_base'])
    xs = sorted(xs); st = [xs[0]]
    for x in xs[1:]:
        if x - st[-1] > 0.045: st.append(x)
    st[-1] = S['L1']
    def zb(x):
        z = base + 0.1 * (sstep((x - (S['L1'] - 0.35)) / 0.35) + sstep(((S['L0'] + 0.3) - x) / 0.3))
        for xc in (S['xf'], S['xr']):
            dx = abs(x - xc)
            if dx < RA: z = max(z, R + math.sqrt(RA * RA - dx * dx))
        return z
    def section(x):
        w = keys(x, S['half']); b = keys(x, S['belt']); t = keys(x, S['top']); z0 = zb(x)
        cab = sstep((x - S['rw_base']) / (S['r_roof'] - S['rw_base'])) * (1 - sstep((x - S['f_roof']) / (S['ws_base'] - S['f_roof'])))
        t = max(t, b + 0.03)
        rw = (w * 0.8) * (1 - cab) + S['roof_w'] * cab
        b = min(b, max(z0 + 0.1, b))
        if z0 > b - 0.12: b = z0 + 0.12; t = max(t, b + 0.03)
        return [(0.0, z0), (w * 0.8, z0), (w * 0.985, z0 + 0.05), (w, (z0 + b) / 2 + 0.03), (w * 0.975, b),
                (rw + (w * 0.975 - rw) * 0.42, b + (t - b) * 0.52), (rw, t - 0.035 * (0.4 + 0.6 * cab)), (rw * 0.55, t), (0.0, t)]
    bm = bmesh.new(); rings = []
    for x in st:
        h = section(x); ring = [bm.verts.new((x, y, z)) for (y, z) in h] + [bm.verts.new((x, -y, z)) for (y, z) in reversed(h[1:-1])]
        rings.append(ring)
    NR = len(rings[0]); body_m, glass_m, dark_m = 0, 1, 2
    def inx(x0, x1, a, b): return x0 >= a - 1e-4 and x1 <= b + 1e-4
    for i in range(len(st) - 1):
        x0, x1 = st[i], st[i + 1]
        for j in range(NR):
            j2 = (j + 1) % NR; f = bm.faces.new((rings[i][j], rings[i][j2], rings[i + 1][j2], rings[i + 1][j]))
            seg = j if j < 8 else NR - 1 - j          # 0 바닥 … 3 허리 아래, 4 · 5 옆 유리 자리, 6 · 7 지붕
            m = body_m
            if seg <= 1: m = dark_m
            side = seg in (4, 5)
            if side and inx(x0, x1, S['r_roof'], S['f_roof']) and not inx(x0, x1, *S['pillar']): m = glass_m
            if seg == 4 and (inx(x0, x1, S['f_roof'], S['ws_base']) or inx(x0, x1, S['rw_base'], S['r_roof'])) and kind == 'sedan': m = glass_m
            if seg in (6, 7) and (inx(x0, x1, S['f_roof'], S['ws_base']) or inx(x0, x1, S['rw_base'], S['r_roof'])): m = glass_m
            f.material_index = m
    f0 = bm.faces.new(list(reversed(rings[0]))); f0.material_index = body_m
    f1 = bm.faces.new(rings[-1]); f1.material_index = body_m
    cl = bm.edges.layers.float.new('crease_edge')
    for i in range(len(st) - 1):                       # 길이 방향 모서리 가운데 허리선 · 지붕 가장자리 · 아래 모서리를 살린다
        for j in range(NR):
            seg = j if j <= 8 else NR - j
            e = bm.edges.get((rings[i][j], rings[i + 1][j]))
            if e and seg in (2, 4, 6): e[cl] = {2: 0.55, 4: 0.7, 6: 0.5}[seg]
    for ring in (rings[1], rings[-2]):
        for j in range(NR):
            e = bm.edges.get((ring[j], ring[(j + 1) % NR]))
            if e: e[cl] = 0.45
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for f in bm.faces: f.smooth = True
    me = bpy.data.meshes.new(name + '_body'); bm.to_mesh(me); bm.free()
    for m in (paint, 'car_glass', 'car_dark'): me.materials.append(MAT[m])
    ob = bpy.data.objects.new(name + '_body', me); bpy.context.scene.collection.objects.link(ob)
    md = ob.modifiers.new('sub', 'SUBSURF'); md.levels = 2; md.render_levels = 2
    root = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(root); ob.parent = root
    # 덧붙이는 것: 등, 그릴, 번호판, 거울, 범퍼 아래 띠
    g = name + '_trim'; L0, L1, W = S['L0'], S['L1'], S['W']
    hz = keys(L1 - 0.2, S['belt']) - 0.07; tz = keys(L0 + 0.15, S['belt']) - 0.02
    for sy in (-1, 1):
        ellipsoid(g, 'car_head', (L1 - 0.27, sy * W * 0.64, hz), (0.19, 0.19, 0.055), 3)
        ellipsoid(g, 'car_tail', (L0 + 0.15, sy * W * 0.66, tz), (0.14, 0.19, 0.07), 3)
        mx = S['ws_base'] - 0.22; mz = keys(mx, S['belt']) + 0.06
        ellipsoid(g, paint, (mx, sy * (W + 0.1), mz), (0.07, 0.1, 0.055), 2)
        box(g, 'car_dark', mx - 0.02, mx + 0.03, sy * (W - 0.04) - 0.0 if sy > 0 else sy * (W + 0.06), sy * (W + 0.06) if sy > 0 else sy * (W - 0.04), mz - 0.03, mz + 0.0, 0.008)
        # 문 손잡이
        for hx in ((S['pillar'][1] + 0.62), (S['pillar'][0] - 0.12)):
            bz = keys(hx, S['belt']) - 0.1; ellipsoid(g, 'car_chrome', (hx, sy * (W - 0.012), bz), (0.085, 0.02, 0.018), 2)
    ellipsoid(g, 'car_dark', (L1 - 0.05, 0, 0.5), (0.1, W * 0.6, 0.085), 3)
    ellipsoid(g, 'car_dark', (L0 + 0.04, 0, 0.44), (0.09, W * 0.62, 0.06), 3)
    box(g, 'car_plate', L1 - 0.03, L1 + 0.012, -0.26, 0.26, 0.56, 0.68, 0.008); box(g, 'car_plate', L0 - 0.004, L0 + 0.03, -0.26, 0.26, 0.6, 0.72, 0.008)
    a = ACC.pop(g); t = build(a, sharp=False); t.parent = root
    # 바퀴
    tw = 0.1
    tire = [(R * 0.62, -tw), (R * 0.9, -tw * 1.02), (R * 0.985, -tw * 0.72), (R, -tw * 0.35), (R, tw * 0.35), (R * 0.985, tw * 0.72), (R * 0.9, tw * 1.02), (R * 0.62, tw)]
    rim = [(0.0, tw * 0.55), (R * 0.2, tw * 0.6), (R * 0.24, tw * 0.3), (R * 0.52, tw * 0.42), (R * 0.6, tw * 0.9), (R * 0.64, tw * 0.95)]
    wi = 0
    for xc in (S['xf'], S['xr']):
        for sy in (-1, 1):
            g = f'{name}_wheel{wi}'; wi += 1
            Mw = Matrix.Rotation(-sy * math.pi / 2, 4, 'X')            # 통의 축(Z)을 바깥쪽(±Y)으로
            vs, fs = lathe_geo(tire, 22, cap0=False, cap1=False); acc(g).add([Mw @ Vector(v) for v in vs], fs, 'car_tire')
            vs, fs = lathe_geo(rim, 22, cap0=False, cap1=False); acc(g).add([Mw @ Vector(v) for v in vs], fs, 'car_rim')
            vs, fs = lathe_geo([(R * 0.63, -tw * 0.9), (R * 0.63, tw * 0.2), (0.0, tw * 0.2)], 22, cap0=False, cap1=False); acc(g).add([Mw @ Vector(v) for v in vs], fs, 'car_rim_dark')
            for k in range(5):                                         # 살 다섯
                A = Matrix.Rotation(2 * math.pi * k / 5 + 0.3, 4, 'Z')
                vs, fs = rbox_geo(R * 0.36, R * 0.11, tw * 0.16, 0.006, 1)
                acc(g).add([Mw @ (A @ (v + Vector((R * 0.4, 0, tw * 0.46)))) for v in vs], fs, 'car_rim')
            w = build(ACC.pop(g)); w.parent = root; w.location = (xc, sy * (S['W'] - 0.115), R)
    return {'kind': kind, 'len': L1 - L0, 'front': L1, 'rear': L0, 'width': 2 * W, 'r': R}

def build(a, sharp=True):
    me = bpy.data.meshes.new(a.name); used = []
    for f in a.f:
        if f[1] not in used: used.append(f[1])
    me.from_pydata(a.v, [], [f[0] for f in a.f])
    for m in used: me.materials.append(MAT[m])
    uvl = me.uv_layers.new(name='UVMap')
    for pi, p in enumerate(me.polygons):
        f = a.f[pi]; p.material_index = used.index(f[1]); p.use_smooth = f[2]
        n = p.normal; ax = max(range(3), key=lambda k: abs(n[k]))
        for k, vi in enumerate(p.vertices):
            co = me.vertices[vi].co; uvl.data[p.loop_start + k].uv = (co.x, co.y) if ax == 2 else (co.x, co.z) if ax == 1 else (co.y, co.z)
    me.validate(); me.update()
    if sharp:
        try: me.set_sharp_from_angle(angle=math.radians(38))
        except Exception: pass
    ob = bpy.data.objects.new(a.name, me); bpy.context.scene.collection.objects.link(ob)
    return ob

# ───────────────────────── 짓기
CARS = {
    'car1': car('car1', 'sedan', 'car_paint_white', 1),
    'car2': car('car2', 'hatch', 'car_paint_teal', 2),
    'car3': car('car3', 'hatch', 'car_paint_sand', 3),
    'car4': car('car4', 'sedan', 'car_paint_graphite', 4),
}
tactile(NEAR_Y - 0.3, NEAR_Y)            # 이쪽 인도 끝
tactile(FAR_Y, FAR_Y + 0.3)              # 건너편 인도 끝
SIG_FAR = ped_signal(CX1 + 0.68, FAR_Y + 0.2, -1)        # 건너편 신호등: 우리를 본다
SIG_NEAR = ped_signal(CX0 - 2.0, NEAR_Y - 0.22, +1)     # 이쪽 신호등: 건너편 사람이 본다(우리는 뒷모습을 본다)
CS_FAR = car_signal(CX1 + 4.3, FAR_Y + 0.28, LANE_FAR - 0.9, +1)
CS_NEAR = car_signal(CX0 - 5.1, NEAR_Y - 0.3, LANE_NEAR + 0.9, -1)
for bx in (CX0 - 0.22, CX1 + 0.22):
    bollard(bx, NEAR_Y - 0.16); bollard(bx, FAR_Y + 0.16)
building(-21.5, -12.55, 0, 9, 8.6, 'x_bldg_b'); building(11.55, 21, 0, 9, 9.4, 'x_bldg_a')      # 가게 줄의 양 끝을 잇는 건물(화면 가장자리가 비지 않게)
extend(-1); extend(+1)
tree(-4.3, -12.75, 1.0, 11); tree(6.1, -12.9, 0.94, 23)

tris = 0
for name, a in list(ACC.items()):
    ob = build(a, sharp=(name != 'leaves_x')); tris += sum(len(p.vertices) - 2 for p in ob.data.polygons)

SPOTS = {
    'road': {'y0': ROAD_Y0, 'y1': ROAD_Y1, 'mid': MID_Y, 'z': ROAD_Z, 'near': NEAR_Y, 'far': FAR_Y},
    'xwalk': {'x0': CX0, 'x1': CX1, 'bar': 0.45, 'pitch': 0.9, 'first': MID_Y - 3 * 0.9},     # 흰 줄 일곱. 넷째 줄이 길 가운데 점선을 덮는다
    'lanes': {'near': {'y': LANE_NEAR, 'dir': 1, 'stop': STOP_NEAR_X}, 'far': {'y': LANE_FAR, 'dir': -1, 'stop': STOP_FAR_X}},
    'signal_far': SIG_FAR, 'signal_near': SIG_NEAR, 'car_signal_far': CS_FAR, 'car_signal_near': CS_NEAR,
    'cars': CARS,
    'kid': [0.35, -12.42, math.pi], 'feet': [0.35, -12.42], 'stop_line': NEAR_Y - 0.36,
    'waiting': [1.95, -3.62, 0.22],
    # 화면 「나」: 인도 끝. 아이의 어깨 뒤에서 횡단보도와 건너편 신호등, 편의점을 본다
    'cam_na': [1.75, -14.9, 2.35], 'cam_na_look': [0.75, -6.5, 0.85],
    # 화면 「가」: 인도를 걸어 횡단보도로 다가가는 길
    'kid_start': [3.6, -13.25, math.pi / 2], 'cam_ga': [5.6, -14.6, 2.35], 'cam_ga_look': [0.4, -11.9, 0.7],
    # 화면 「다」 「라」: 아이의 눈을 따라 왼쪽 · 오른쪽으로 돈다
    'cam_look_left': [-13.0, -9.2, 0.6], 'cam_look_right': [15.0, -6.8, 0.6], 'cam_side': [0.35, -11.85, 1.75],
    # 화면 「바」: 건너편 인도. 뒤돌아본 길
    'kid_far': [0.35, -3.55, 0.0], 'cam_ba': [-0.95, -1.45, 2.2], 'cam_ba_look': [0.9, -9.5, 0.7],
}
json.dump(SPOTS, open(os.path.join(OUT, 'crossing.json'), 'w'), separators=(',', ':'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'crossing.glb'), export_format='GLB', export_yup=True, export_apply=True, export_animations=False)
print('CROSSING tris(차 빼고)', tris, 'glb', os.path.getsize(os.path.join(OUT, 'crossing.glb')))
