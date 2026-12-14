"""동네의 작은 소아과 — 접수하고 기다리는 홀, 진찰실, 창밖 거리 (bpy, 화면 없이 실행)
   blender -b --python special/scenes/clinic/tools/make_clinic.py -- special/scenes/clinic/assets
   blender -b --python special/scenes/clinic/tools/make_clinic.py -- special/scenes/clinic/assets --render <그림 폴더>   (눈으로 볼 그림도 뽑는다)
   블렌더 좌표: X 오른쪽 · Y 안쪽 · Z 위. 1 = 1m. 들어오는 벽(유리문 · 큰 창)이 Y = 0.
   홀 x −4.6 ~ 1.0 · 칸막이벽 x 1.0 ~ 1.12 · 진찰실 x 1.12 ~ 4.6, y 1.0 ~ 5.0.
   만드는 것
     clinic.glb   방 · 가구 · 소품 · 거리(재질별로 묶은 덩어리)
                  + 따로 움직이는 것(MOVE 의 이름 그대로의 노드: 문 둘 · 청진기 · 불빛 막대 · 체온계 · 그림책 · 약 종이 · 스툴 쿠션
                    · 의사 의자 · 수레(쟁반까지) · 보호자 의자)
     clinic.json  자리(spots) · 걷지 못하는 네모(solid) · 재질 이름
   간판 · 차례 판 · 이름 적는 판의 글과 그림은 코드가 그린다(여기에는 글자가 없다).
   겁나는 것(주사 · 바늘 · 침대)은 그리지 않는다.
"""
import bpy, bmesh, sys, os, math, json, random
from mathutils import Vector, Matrix, noise

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RENDER = None
if '--render' in argv:
    i = argv.index('--render'); RENDER = os.path.abspath(argv[i + 1]); argv = argv[:i] + argv[i + 2:]
OUT = os.path.abspath(argv[0] if argv else '.')
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
rnd = random.Random(1214)
PI = math.pi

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
        try: m.blend_method = 'BLEND'
        except Exception: pass
    MAT[name] = m; return m

# 방
mat('floor', '#dcbd92', 0.45); mat('wall', '#f7eedc', 0.9); mat('wall_accent', '#f7d6bd', 0.88); mat('wall_sky', '#d3e7f0', 0.88)
mat('ceiling', '#fcf8ef', 0.9); mat('skirting', '#fbf6ea', 0.5)
# 나무 · 금속 · 유리 · 고무
mat('wood', '#e6cba3', 0.5); mat('wood_dark', '#b98d5e', 0.55); mat('cork', '#e2c8a2', 0.95)
mat('metal', '#d5d9dc', 0.28, 0.9); mat('metal_dark', '#5a6066', 0.4, 0.7)
mat('glass', '#e3f1f1', 0.04, alpha=0.14); mat('rubber', '#3d4146', 0.85); mat('rubber_coral', '#e9735f', 0.6); mat('rubber_soft', '#f3ede2', 0.7)
mat('glow_warm', '#ffffff', 0.4, emit='#ffe6bc', estr=4.0)
# 천 · 쿠션
mat('fabric_yellow', '#f7dd8c', 0.92); mat('fabric_mint', '#b4e1cf', 0.92); mat('fabric_apricot', '#f8c3a3', 0.92); mat('fabric_sky', '#b7d6ea', 0.92)
mat('curtain', '#fffaf0', 0.95, alpha=0.82); mat('rug', '#f6e2c6', 0.97); mat('rug_b', '#bfe3d6', 0.97); mat('mat_door', '#c9a57c', 0.98)
# 칠 · 플라스틱 · 법랑
mat('paint_mint', '#bfe6d6', 0.6); mat('paint_yellow', '#f9e3a0', 0.6); mat('paint_apricot', '#f9cdb2', 0.6); mat('paint_sky', '#c4e0f0', 0.6)
mat('plastic_white', '#f8f7f3', 0.3); mat('plastic_mint', '#86d3bb', 0.35); mat('plastic_yellow', '#f7c33f', 0.35); mat('plastic_dark', '#3a4046', 0.4)
mat('lens', '#fff7d6', 0.08); mat('screen', '#34434e', 0.15); mat('screen_lit', '#d3efe6', 0.2); mat('steth_face', '#f4eedd', 0.3)
mat('enamel', '#f8f4e8', 0.22); mat('enamel_rim', '#5c82ab', 0.3); mat('tray_liner', '#c6dae6', 0.9); mat('ceramic', '#fcfcf9', 0.12)
mat('paper', '#fcfbf6', 0.85); mat('clip_board', '#c79b6c', 0.6)
# 그림책 · 서류철 · 그림
mat('book_red', '#f08b7b', 0.6); mat('book_blue', '#7fb9e2', 0.6); mat('book_yellow', '#f6d164', 0.6); mat('book_green', '#90d09b', 0.6); mat('book_purple', '#baa5e2', 0.6); mat('book_orange', '#f5ab69', 0.6)
mat('art_a', '#f2a07c', 0.8); mat('art_b', '#7fc3b3', 0.8); mat('art_c', '#f4d06a', 0.8); mat('art_d', '#8fbfe6', 0.8)
# 인형 · 화분
mat('plush_bear', '#cfa074', 0.95); mat('plush_bunny', '#f6e9df', 0.95); mat('plush_dark', '#5e4435', 0.8); mat('plush_pink', '#f3b6b0', 0.9)
mat('pot', '#f3e8d9', 0.6); mat('pot_b', '#efb99c', 0.65); mat('soil', '#5a4636', 0.95); mat('leaf', '#74b25c', 0.55); mat('leaf_b', '#5a9a4a', 0.55); mat('stem', '#7c9150', 0.7)
# 바깥
mat('sidewalk', '#b9b3a7', 0.85); mat('asphalt', '#4a4d51', 0.9); mat('bldg', '#e3d8ca', 0.85); mat('bldg_b', '#d7c2ae', 0.85); mat('bldg_c', '#c9d8de', 0.85)
mat('win_dark', '#5f7f93', 0.1); mat('awning', '#f0a58a', 0.6); mat('awning_b', '#8fc7c0', 0.6); mat('bark', '#8a6a4c', 0.9); mat('grass', '#a9d08e', 0.95)
mat('leaf_c', '#8cc46a', 0.6)

# ───────────────────────── 덩어리 모으기
CUR = [Matrix.Identity(4)]
class at:
    """이 안에서 만든 것은 모두 (x, y, z) 로 옮기고 z 축으로 rz 만큼 돌려 놓는다. M 을 주면 그 행렬을 그대로 쓴다."""
    def __init__(s, x=0.0, y=0.0, z=0.0, rz=0.0, M=None, sc=1.0):
        s.M = M if M is not None else Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Scale(sc, 4)
    def __enter__(s): CUR.append(CUR[-1] @ s.M)
    def __exit__(s, *a): CUR.pop()

class Acc:
    def __init__(s, name): s.name = name; s.v = []; s.f = []
    def add(s, verts, faces, m, smooth=True):
        o = len(s.v); M = CUR[-1]
        if len(CUR) > 1: s.v += [tuple(M @ Vector(v)) for v in verts]
        else: s.v += [tuple(v) for v in verts]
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
    if bevel <= 0.0065: seg = 1                                    # 작은 모서리는 한 번만 깎는다(파일을 가볍게)
    elif seg > 3: seg = 3
    vs, fs = rbox_geo(abs(x1 - x0), abs(y1 - y0), abs(z1 - z0), bevel, seg)
    c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    acc(group).add([v + c for v in vs], fs, m)

def lathe_geo(prof, seg=24, cap0=True, cap1=True):
    vs, fs = [], []
    n = len(prof)
    for r, z in prof:
        for k in range(seg): a = 2 * PI * k / seg; vs.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(n - 1):
        for k in range(seg):
            k2 = (k + 1) % seg; fs.append((i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k))
    if cap0: fs.append(tuple(range(seg - 1, -1, -1)))
    if cap1: fs.append(tuple((n - 1) * seg + k for k in range(seg)))
    return vs, fs

def lathe(group, m, x, y, prof, seg=24, sx=1.0, sy=1.0, cap0=True, cap1=True):
    """옆모습(반지름, 높이)을 돌려 만든 것."""
    vs, fs = lathe_geo(prof, seg, cap0, cap1)
    acc(group).add([(v[0] * sx + x, v[1] * sy + y, v[2]) for v in vs], fs, m)

def cyl(group, m, x, y, z0, z1, r, seg=18, r1=None):
    lathe(group, m, x, y, [(r, z0), (r if r1 is None else r1, z1)], seg)

def rprof(r, z0, z1, b, n=3):
    """위아래 모서리가 둥근 원기둥의 옆모습."""
    b = min(b, r * 0.9, (z1 - z0) * 0.5); p = [(0.0006, z0)]
    if b < 0.003: n = 1
    for i in range(n + 1): a = -PI / 2 + PI / 2 * i / n; p.append((r - b + b * math.cos(a), z0 + b + b * math.sin(a)))
    for i in range(n + 1): a = PI / 2 * i / n; p.append((r - b + b * math.cos(a), z1 - b + b * math.sin(a)))
    p.append((0.0006, z1)); return p

def rcyl(group, m, x, y, z0, z1, r, b=0.01, seg=28, sx=1.0, sy=1.0):
    """모서리가 둥근 원기둥(쿠션 · 받침)."""
    lathe(group, m, x, y, rprof(r, z0, z1, b), seg, sx, sy)

def tube(group, m, p0, p1, r, seg=12):
    """두 점을 잇는 둥근 막대."""
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; L = d.length
    vs, fs = lathe_geo([(r, 0), (r, L)], seg)
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    acc(group).add([q @ Vector(v) + p0 for v in vs], fs, m)

def sweep(group, m, pts, r, seg=12, closed=False):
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

def ring(group, m, c, R, r, seg=36, tseg=10, sx=1.0, sy=1.0):
    """누운 고리(도넛)."""
    pts = [(c[0] + R * sx * math.cos(2 * PI * k / seg), c[1] + R * sy * math.sin(2 * PI * k / seg), c[2]) for k in range(seg)]
    sweep(group, m, pts, r, tseg, closed=True)

def ball(group, m, c, r, squash=(1, 1, 1), sub=2):
    if sub > 2 and r * max(squash) < 0.07: sub = 2                 # 작은 공은 덜 잘게
    key = ('ico', sub)
    if key not in _cache:
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
        _cache[key] = ([v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces]); bm.free()
    vs, fs = _cache[key]
    acc(group).add([(c[0] + v.x * squash[0] * r, c[1] + v.y * squash[1] * r, c[2] + v.z * squash[2] * r) for v in vs], fs, m)

def prism(group, m, poly, z0, z1):
    """평면 도형(반시계 방향)을 위로 뽑은 것."""
    n = len(poly); vs = [(p[0], p[1], z0) for p in poly] + [(p[0], p[1], z1) for p in poly]
    fs = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    acc(group).add(vs, fs, m, False)

def facing(c, normal):
    """z 축이 normal 을 보도록 돌려 c 에 놓는 행렬."""
    return Matrix.Translation(c) @ Vector((0, 0, 1)).rotation_difference(Vector(normal).normalized()).to_matrix().to_4x4()

def disc(group, m, c, r, normal, th=0.006, b=0.002, seg=28, sx=1.0, sy=1.0):
    """벽에 붙는 둥근 판."""
    with at(M=facing(c, normal)): rcyl(group, m, 0, 0, 0, th, r, b, seg, sx, sy)

def star(group, m, c, r, normal, th=0.012, rot=0.0):
    poly = [((r if k % 2 == 0 else r * 0.48) * math.cos(rot + PI / 2 + k * PI / 5), (r if k % 2 == 0 else r * 0.48) * math.sin(rot + PI / 2 + k * PI / 5)) for k in range(10)]
    with at(M=facing(c, normal)): prism(group, m, poly, 0, th)

def cloud(group, m, c, s, normal, th=0.014):
    """구름: 둥근 판 넷과 아래의 긴 판."""
    with at(M=facing(c, normal)):
        for dx, dy, r in ((-0.115, 0.0, 0.07), (-0.02, 0.045, 0.1), (0.1, 0.01, 0.078), (0.0, -0.01, 0.07)):
            rcyl(group, m, dx * s, dy * s, 0, th, r * s, 0.004, 28)
        box(group, m, -0.17 * s, 0.165 * s, -0.07 * s, 0.0, 0, th, 0.004)

# ───────────────────────── 치수
W0, W1, D, H, T = -4.6, 4.6, 6.0, 2.7, 0.15
PX0, PX1 = 1.0, 1.12                                   # 칸막이벽
EY0, EY1 = 1.0, 5.0                                    # 진찰실 앞뒤 벽
DOOR = dict(x0=-3.8, x1=-2.8, h=2.1)                   # 들어오는 문구멍
WIN = dict(x0=-2.2, x1=0.6, z0=0.7, z1=2.2)            # 홀의 큰 창
XDOOR = dict(y0=2.3, y1=3.3, h=2.1)                    # 진찰실 문구멍
XWIN = dict(y0=2.4, y1=3.7, z0=1.15, z1=2.2)           # 진찰실 창(오른쪽 벽)
DESK = dict(x0=-4.25, x1=-2.35, y0=4.025, y1=4.575, h=0.78)   # 낮은 접수대
CHAIRS = [(-1.9 + 0.48 * i, 5.35, 0.40) for i in range(6)]
BOARD = dict(cx=-0.7, cz=1.75, w=1.3, h=0.5)
SHELF = dict(x0=0.70, x1=1.0, y0=3.9, y1=4.9, h=0.85)
STOOL = (2.45, 2.9, 0.42); DOC = (3.45, 2.9, 0.46); GUARD = (2.3, 3.9, 0.44)
XDESK = dict(x0=3.95, x1=4.55, y0=2.2, y1=3.9, h=0.72)
CART = (3.3, 3.85, 0.74); TRAY_W, TRAY_D = 0.42, 0.30
TS = 1.25                                              # 도구는 멀리서도 알아보게 조금 크게
SOLID = []
def solid(name, x0, x1, y0, y1): SOLID.append({'name': name, 'r': [round(min(x0, x1), 3), round(max(x0, x1), 3), round(min(y0, y1), 3), round(max(y0, y1), 3)]})
LAMPS = []
MOVE = {}                                              # 따로 움직이는 노드: 이름 → 놓는 행렬

# ───────────────────────── 방
def room():
    g = 'room'
    box('floor', 'floor', W0, W1, 0, D, -0.1, 0, 0); box('ceil', 'ceiling', W0 - T, W1 + T, -T, D + T, H, H + 0.1, 0)
    box(g, 'wall', W0 - T, W0, -T, D + T, 0, H, 0)                                                    # 왼쪽 벽
    box(g, 'wall_accent', W0, PX0, D, D + T, 0, H, 0); box(g, 'wall', PX0, W1 + T, D, D + T, 0, H, 0)  # 뒷벽(홀 쪽은 살구색)
    # 오른쪽 벽과 진찰실 창
    w = XWIN
    box(g, 'wall', W1, W1 + T, -T, w['y0'], 0, H, 0); box(g, 'wall', W1, W1 + T, w['y1'], D + T, 0, H, 0)
    box(g, 'wall', W1, W1 + T, w['y0'], w['y1'], 0, w['z0'], 0); box(g, 'wall', W1, W1 + T, w['y0'], w['y1'], w['z1'], H, 0)
    # 들어오는 벽: 유리문과 큰 창
    d = DOOR; w = WIN
    box(g, 'wall', W0, d['x0'], -T, 0, 0, H, 0); box(g, 'wall', d['x0'], d['x1'], -T, 0, d['h'], H, 0); box(g, 'wall', d['x1'], w['x0'], -T, 0, 0, H, 0)
    box(g, 'wall', w['x0'], w['x1'], -T, 0, 0, w['z0'], 0); box(g, 'wall', w['x0'], w['x1'], -T, 0, w['z1'], H, 0); box(g, 'wall', w['x1'], W1, -T, 0, 0, H, 0)
    # 칸막이벽과 진찰실 앞뒤 벽
    x = XDOOR
    box(g, 'wall', PX0, PX1, 0, x['y0'], 0, H, 0); box(g, 'wall', PX0, PX1, x['y1'], D, 0, H, 0); box(g, 'wall', PX0, PX1, x['y0'], x['y1'], x['h'], H, 0)
    box(g, 'wall', PX1, W1, EY0 - 0.12, EY0, 0, H, 0); box(g, 'wall_sky', PX1, W1, EY1, EY1 + 0.12, 0, H, 0)
    solid('wall_part_a', PX0, PX1, 0, x['y0']); solid('wall_part_b', PX0, PX1, x['y1'], D)
    # 걸레받이
    sk = [(W0, W0 + 0.012, 0, D), (W0, PX0, D - 0.012, D), (PX0 - 0.012, PX0, 0, x['y0'] - 0.06), (PX0 - 0.012, PX0, x['y1'] + 0.06, D),
          (W0, d['x0'] - 0.07, 0, 0.012), (d['x1'] + 0.07, PX0, 0, 0.012),
          (PX1, PX1 + 0.01, EY0, x['y0']), (PX1, PX1 + 0.01, 4.42, EY1), (PX1, W1, EY0, EY0 + 0.012), (PX1, W1, EY1 - 0.012, EY1), (W1 - 0.012, W1, EY0, EY1)]
    for a in sk: box(g, 'skirting', a[0], a[1], a[2], a[3], 0, 0.09, 0.003)
    # 홀 뒷벽의 허리띠(나무 띠 하나로 벽이 덜 밋밋하게)
    box(g, 'wood', W0, PX0, D - 0.014, D, 0.93, 0.965, 0.004)

    # 들어오는 문틀 · 문턱
    f = 'frames'
    for xx in (d['x0'] - 0.07, d['x1']):
        box(f, 'wood', xx, xx + 0.07, -0.0, 0.02, 0, d['h'] + 0.07, 0.006); box(f, 'wood', xx, xx + 0.07, -T - 0.02, -T, 0, d['h'] + 0.07, 0.006)
    box(f, 'wood', d['x0'] - 0.07, d['x1'] + 0.07, 0.0, 0.02, d['h'], d['h'] + 0.07, 0.006); box(f, 'wood', d['x0'] - 0.07, d['x1'] + 0.07, -T - 0.02, -T, d['h'], d['h'] + 0.07, 0.006)
    box(f, 'wood_dark', d['x0'], d['x1'], -T, 0.0, -0.01, 0.01, 0.003)
    # 큰 창: 나무 틀, 가운데 살 둘, 창턱
    for xx in (w['x0'], w['x0'] + (w['x1'] - w['x0']) / 3, w['x0'] + (w['x1'] - w['x0']) * 2 / 3, w['x1']):
        box(f, 'wood', xx - 0.03, xx + 0.03, -0.115, -0.04, w['z0'], w['z1'], 0.006)
    for z in (w['z0'], w['z1']): box(f, 'wood', w['x0'] - 0.03, w['x1'] + 0.03, -0.115, -0.04, z - 0.03, z + 0.03, 0.006)
    box(f, 'wood', w['x0'] - 0.08, w['x1'] + 0.08, -0.04, 0.15, w['z0'] - 0.045, w['z0'], 0.012, 3)       # 창턱
    for xx in (w['x0'] - 0.07, w['x1']): box(f, 'wood', xx, xx + 0.07, 0.0, 0.018, w['z0'], w['z1'] + 0.07, 0.005)
    box(f, 'wood', w['x0'] - 0.07, w['x1'] + 0.07, 0.0, 0.018, w['z1'], w['z1'] + 0.07, 0.005)
    acc('glass').add([(w['x0'], -0.078, w['z0']), (w['x1'], -0.078, w['z0']), (w['x1'], -0.078, w['z1']), (w['x0'], -0.078, w['z1'])], [(0, 1, 2, 3)], 'glass', False)
    # 창턱 위의 작은 것들
    plant('deco', -1.9, 0.07, 0.3, z=w['z0']); plant('deco', 0.3, 0.07, 0.26, z=w['z0'], pot='pot_b')
    stack_rings('deco', -0.75, 0.06, w['z0'], 0.8)
    # 진찰실 문틀(홀 쪽)과 문구멍 안쪽
    for yy in (x['y0'] - 0.07, x['y1']): box(f, 'wood', PX0 - 0.018, PX0, yy, yy + 0.07, 0, x['h'] + 0.07, 0.005)
    box(f, 'wood', PX0 - 0.018, PX0, x['y0'] - 0.07, x['y1'] + 0.07, x['h'], x['h'] + 0.07, 0.005)
    for yy in (x['y0'] - 0.004, x['y1']): box(f, 'wood', PX0, PX1, yy, yy + 0.004, 0, x['h'], 0.001)
    box(f, 'wood', PX0, PX1, x['y0'], x['y1'], x['h'], x['h'] + 0.004, 0.001)
    # 미닫이문이 타는 길(진찰실 쪽 문 위)
    box(f, 'wood_dark', PX1, PX1 + 0.075, x['y0'] - 0.1, 4.42, x['h'] + 0.04, x['h'] + 0.11, 0.012, 3)
    # 문 위의 작은 나무 팻말(글은 코드가)
    box(f, 'wood', PX0 - 0.03, PX0 - 0.012, 2.52, 3.08, 2.24, 2.42, 0.02, 3); box(f, 'paint_sky', PX0 - 0.034, PX0 - 0.03, 2.55, 3.05, 2.265, 2.395, 0.012, 3)
    # 진찰실 창: 나무 틀 · 창턱 · 얇은 커튼
    w = XWIN
    for yy in (w['y0'], (w['y0'] + w['y1']) / 2, w['y1']): box(f, 'wood', W1 + 0.04, W1 + 0.115, yy - 0.028, yy + 0.028, w['z0'], w['z1'], 0.006)
    for z in (w['z0'], w['z1']): box(f, 'wood', W1 + 0.04, W1 + 0.115, w['y0'] - 0.03, w['y1'] + 0.03, z - 0.028, z + 0.028, 0.006)
    box(f, 'wood', W1 - 0.1, W1 + 0.04, w['y0'] - 0.07, w['y1'] + 0.07, w['z0'] - 0.04, w['z0'], 0.012, 3)
    acc('glass').add([(W1 + 0.078, w['y0'], w['z0']), (W1 + 0.078, w['y0'], w['z1']), (W1 + 0.078, w['y1'], w['z1']), (W1 + 0.078, w['y1'], w['z0'])], [(0, 1, 2, 3)], 'glass', False)
    tube(f, 'wood_dark', (W1 - 0.05, w['y0'] - 0.2, w['z1'] + 0.12), (W1 - 0.05, w['y1'] + 0.2, w['z1'] + 0.12), 0.012)
    for yy in (w['y0'] - 0.2, w['y1'] + 0.2): ball(f, 'wood_dark', (W1 - 0.05, yy, w['z1'] + 0.12), 0.022); tube(f, 'wood_dark', (W1, yy + (0.04 if yy < 3 else -0.04), w['z1'] + 0.12), (W1 - 0.05, yy + (0.04 if yy < 3 else -0.04), w['z1'] + 0.12), 0.007)
    for ya, yb in ((w['y0'] - 0.16, w['y0'] + 0.3), (w['y1'] - 0.3, w['y1'] + 0.16)):                      # 커튼 두 폭(주름)
        n = 28; vs = []; fs = []
        for k in range(n + 1):
            yy = ya + (yb - ya) * k / n; xx = W1 - 0.05 + 0.016 * math.sin(k * 1.35)
            vs += [(xx, yy, w['z0'] - 0.1 + 0.006 * math.sin(k * 0.7)), (xx, yy, w['z1'] + 0.11)]
        for k in range(n): fs.append((k * 2, k * 2 + 2, k * 2 + 3, k * 2 + 1))
        acc('curtain').add(vs, fs, 'curtain')

def lamps():
    g = 'lamps'
    # 천장의 둥근 등
    for x, y in ((-3.3, 1.7), (-0.8, 1.7), (-0.8, 4.1), (2.85, 3.0), (3.9, 1.9)):
        lathe(g, 'wood', x, y, [(0.2, H - 0.022), (0.205, H - 0.012), (0.205, H)], 36)
        lathe(g, 'glow_warm', x, y, [(0.0006, H - 0.095), (0.07, H - 0.09), (0.13, H - 0.07), (0.17, H - 0.04), (0.18, H - 0.022)], 36, cap1=False)
        LAMPS.append([x, y, H - 0.06])
    # 접수대 위에 매달린 둥근 등 둘
    for x in (-3.8, -2.8):
        y = 4.3; tube(g, 'metal_dark', (x, y, H), (x, y, 2.1), 0.005); cyl(g, 'wood', x, y, H - 0.02, H, 0.05, 20)
        lathe(g, 'wood', x, y, [(0.035, 2.06), (0.05, 2.07), (0.02, 2.12), (0.02, 2.14)], 20); ball(g, 'glow_warm', (x, y, 1.97), 0.115, sub=3)
        LAMPS.append([x, y, 1.97])
    # 벽의 둥근 등: 책 선반 위(칸막이벽), 진찰실 뒷벽
    disc(g, 'wood', (PX0, 4.4, 1.72), 0.105, (-1, 0, 0), 0.03, 0.008); ball(g, 'glow_warm', (PX0 - 0.065, 4.4, 1.72), 0.085, (0.7, 1, 1), 3); LAMPS.append([PX0 - 0.07, 4.4, 1.72])
    disc(g, 'wood', (3.05, EY1, 1.9), 0.095, (0, -1, 0), 0.03, 0.008); ball(g, 'glow_warm', (3.05, EY1 - 0.065, 1.9), 0.078, (1, 0.7, 1), 3); LAMPS.append([3.05, EY1 - 0.07, 1.9])

# ───────────────────────── 바깥
def blob(g, x, y, z, r, rz_, mats, n, seed):
    """울퉁불퉁한 잎 뭉치 여럿."""
    rr = random.Random(seed)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1.0)
    base = [v.co.copy() for v in bm.verts]; fs = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    for i in range(n):
        cx, cy, cz = x + rr.uniform(-r, r) * 0.7, y + rr.uniform(-r, r) * 0.7, z + rr.uniform(-rz_, rz_) * 0.8
        s = r * rr.uniform(0.55, 0.85); vs = []
        for v in base:
            k = s * (1 + 0.2 * noise.noise(Vector((v.x * 1.5 + i, v.y * 1.5, v.z * 1.5 + cx))))
            vs.append((cx + v.x * k, cy + v.y * k, cz + v.z * k * 0.85))
        acc('leaves').add(vs, fs, mats[i % len(mats)])

def tree(x, y, s, seed):
    g = 'street'
    sweep(g, 'bark', [(x, y, 0.0), (x + 0.03, y, 1.0), (x - 0.04, y + 0.03, 2.1), (x + 0.02, y, 3.0 * s + 0.3)], 0.12 * s, 9)
    top = 3.0 * s + 0.2
    for a, ln in ((0.6, 1.1), (2.5, 1.0), (4.4, 1.2)): tube(g, 'bark', (x, y, top - 0.6), (x + math.cos(a) * ln * 0.6, y + math.sin(a) * ln * 0.6, top + 0.5), 0.05 * s, 7)
    blob(g, x, y, top + 0.9 * s, 1.35 * s, 0.7 * s, ('leaf', 'leaf_b', 'leaf_c'), 8, seed)

def street():
    g = 'street'
    box(g, 'sidewalk', -9, 9, -2.4, -T, -0.12, 0.0, 0); box(g, 'asphalt', -9, 9, -6.4, -2.4, -0.2, -0.1, 0); box(g, 'sidewalk', -9, 9, -9, -6.4, -0.12, 0.0, 0)
    box(g, 'sidewalk', -9, 9, -2.5, -2.4, -0.2, 0.0, 0.01); box(g, 'sidewalk', -9, 9, -6.4, -6.3, -0.2, 0.0, 0.01)
    box(g, 'mat_door', DOOR['x0'] + 0.1, DOOR['x1'] - 0.1, -0.85, -0.25, 0.0, 0.012, 0.005)             # 문밖 깔개
    # 길 건너 건물 셋(간판 글은 없다)
    for x0, x1, h, m, aw in ((-9, -4.3, 5.4, 'bldg_b', 'awning_b'), (-4.1, 1.3, 6.6, 'bldg', 'awning'), (1.5, 6.6, 4.9, 'bldg_c', 'awning_b'), (6.8, 9, 5.8, 'bldg_b', 'awning')):
        box(g, m, x0, x1, -9, -7.6, 0, h, 0.02)
        n = max(1, int((x1 - x0) / 1.5)); ww = (x1 - x0) / n
        for i in range(n):
            cx = x0 + ww * (i + 0.5)
            box(g, 'win_dark', cx - ww * 0.36, cx + ww * 0.36, -7.6, -7.57, 0.5, 2.2, 0.01)
            for z in (3.2, 4.8):
                if z + 1.0 < h: box(g, 'win_dark', cx - 0.42, cx + 0.42, -7.6, -7.57, z, z + 1.0, 0.01); box(g, 'skirting', cx - 0.48, cx + 0.48, -7.6, -7.52, z - 0.06, z, 0.01)
        box(g, aw, x0 + 0.1, x1 - 0.1, -7.6, -7.05, 2.35, 2.5, 0.03, 3)
    tree(-2.6, -7.0, 0.95, 3); tree(1.2, -6.95, 1.05, 5); tree(-6.2, -7.0, 0.9, 7); tree(4.6, -1.5, 0.9, 9); tree(-5.6, -1.4, 0.85, 11)
    # 진찰실 창밖: 풀밭, 나무, 낮은 울타리, 이웃 담
    box(g, 'grass', W1 + T, 9, -T, D + 1.5, -0.12, 0.0, 0); box(g, 'bldg', 8.6, 9, -T, D + 1.5, 0, 4.6, 0.02)
    tree(6.4, 3.4, 0.8, 13); blob(g, 5.6, 2.2, 0.5, 0.55, 0.3, ('leaf', 'leaf_b'), 4, 15); blob(g, 5.7, 4.3, 0.5, 0.55, 0.3, ('leaf_c', 'leaf_b'), 4, 17)
    blob(g, 5.25, 3.1, 1.75, 0.5, 0.3, ('leaf', 'leaf_c'), 4, 19)

# ───────────────────────── 소품
def plant(g, x, y, s, z=0.0, pot='pot'):
    lathe(g, pot, x, y, [(0.13 * s, z), (0.17 * s, z + 0.34 * s), (0.18 * s, z + 0.36 * s), (0.16 * s, z + 0.36 * s)], 24); cyl(g, 'soil', x, y, z + 0.33 * s, z + 0.34 * s, 0.158 * s, 20)
    for i in range(11):
        a = i * 2.4 + rnd.random() * 0.4; L = (0.5 + rnd.random() * 0.55) * s; lean = 0.25 + rnd.random() * 0.5
        top = Vector((x + math.cos(a) * L * lean, y + math.sin(a) * L * lean, z + 0.34 * s + L * (1.25 - lean * 0.5)))
        mid = Vector((x + math.cos(a) * L * lean * 0.3, y + math.sin(a) * L * lean * 0.3, z + 0.34 * s + L * 0.7))
        sweep(g, 'stem', [(x, y, z + 0.33 * s), mid, top], 0.007 * s, 6)
        d = Vector((math.cos(a), math.sin(a), -0.15 - rnd.random() * 0.5)).normalized(); side = d.cross(Vector((0, 0, 1))).normalized(); up = side.cross(d)
        Lf = (0.22 + rnd.random() * 0.12) * s; Wf = Lf * 0.36; n = 8; vs = []; fs = []
        for k in range(n + 1):                                                           # 잎: 가운데가 접힌 길둥근 판
            t = k / n; w = Wf * math.sin(PI * min(1, t * 1.12)) ** 0.8 * (1 - 0.25 * t); p = top + d * (Lf * t) - up * (Lf * 0.25 * t * t)
            vs += [p - side * w + up * w * 0.35, p, p + side * w + up * w * 0.35]
        for k in range(n):
            b = k * 3; fs += [(b, b + 1, b + 4, b + 3), (b + 1, b + 2, b + 5, b + 4)]
        acc('plant_leaf').add(vs, fs, 'leaf' if i % 2 else 'leaf_b')

def stack_rings(g, x, y, z, s=1.0):
    """고리 쌓기 장난감."""
    rcyl(g, 'wood', x, y, z, z + 0.012 * s, 0.05 * s, 0.004); cyl(g, 'wood', x, y, z, z + 0.12 * s, 0.007 * s, 12)
    zz = z + 0.012 * s
    for R, m in ((0.036, 'art_a'), (0.031, 'art_c'), (0.026, 'art_b'), (0.021, 'art_d')):
        ring(g, m, (x, y, zz + 0.011 * s), R * s, 0.011 * s, 24, 8); zz += 0.02 * s
    ball(g, 'wood', (x, y, z + 0.12 * s), 0.013 * s)

def bear(g, x, y, z, s=1.0, ry=0.0, m='plush_bear'):
    """앉아 있는 작은 곰 인형. −y 를 본다(ry 로 돌린다)."""
    with at(x, y, z, ry, sc=s):
        ball(g, m, (0, 0, 0.05), 0.05, (1, 0.9, 1.05), 3); ball(g, m, (0, -0.005, 0.125), 0.042, (1.05, 0.95, 0.95), 3)
        for sx in (-1, 1):
            ball(g, m, (sx * 0.032, 0, 0.16), 0.016, (1, 0.6, 1)); ball(g, 'plush_pink', (sx * 0.032, -0.006, 0.16), 0.009, (1, 0.6, 1))
            ball(g, m, (sx * 0.045, -0.02, 0.07), 0.018, (0.8, 1.2, 1.3)); ball(g, m, (sx * 0.03, -0.05, 0.018), 0.022, (0.9, 1.3, 0.8))
            ball(g, 'plush_dark', (sx * 0.016, -0.04, 0.135), 0.0045)
        ball(g, 'plush_bunny', (0, -0.036, 0.117), 0.018, (1.1, 0.8, 0.8)); ball(g, 'plush_dark', (0, -0.05, 0.122), 0.006, (1.2, 0.8, 0.8))
        ball(g, 'plush_bunny', (0, -0.04, 0.055), 0.026, (1, 0.5, 1.1))

def bunny(g, x, y, z, s=1.0, ry=0.0):
    """앉아 있는 토끼 인형."""
    with at(x, y, z, ry, sc=s):
        m = 'plush_bunny'
        ball(g, m, (0, 0, 0.045), 0.045, (1, 0.9, 1.05), 3); ball(g, m, (0, -0.004, 0.112), 0.038, (1.05, 0.95, 0.95), 3)
        for sx in (-1, 1):
            ball(g, m, (sx * 0.018, 0.004, 0.175), 0.013, (0.9, 0.6, 3.0)); ball(g, 'plush_pink', (sx * 0.018, -0.003, 0.175), 0.008, (0.8, 0.5, 3.2))
            ball(g, m, (sx * 0.04, -0.018, 0.06), 0.015, (0.8, 1.2, 1.3)); ball(g, m, (sx * 0.026, -0.045, 0.016), 0.02, (0.9, 1.3, 0.8))
            ball(g, 'plush_dark', (sx * 0.015, -0.036, 0.12), 0.004)
        ball(g, 'plush_pink', (0, -0.04, 0.108), 0.006, (1.2, 0.8, 0.8)); ball(g, 'fabric_mint', (0, -0.012, 0.082), 0.03, (1.1, 1.0, 0.25))

def frame_art(g, c, w, h, normal, bg, kind):
    """벽의 액자: 나무 테, 종이, 단순한 동물 얼굴 같은 색 면."""
    with at(M=facing(c, normal)):
        box(g, 'wood', -w / 2, w / 2, -h / 2, h / 2, 0, 0.024, 0.008, 3); box(g, 'paper', -w / 2 + 0.03, w / 2 - 0.03, -h / 2 + 0.03, h / 2 - 0.03, 0.02, 0.027, 0.002)
        box(g, bg, -w / 2 + 0.05, w / 2 - 0.05, -h / 2 + 0.05, h / 2 - 0.05, 0.026, 0.029, 0.002)
        r = min(w, h) * 0.2; z = 0.029
        if kind == 'bear':
            for sx in (-1, 1): rcyl(g, 'plush_bear', sx * r * 0.8, r * 0.75, z, z + 0.003, r * 0.42, 0.001, 20)
            rcyl(g, 'plush_bear', 0, 0, z, z + 0.004, r, 0.001, 28); rcyl(g, 'plush_bunny', 0, -r * 0.3, z, z + 0.006, r * 0.42, 0.001, 20)
        elif kind == 'bunny':
            for sx in (-1, 1): rcyl(g, 'plush_bunny', sx * r * 0.4, r * 1.25, z, z + 0.003, r * 0.26, 0.001, 20, 1, 2.6)
            rcyl(g, 'plush_bunny', 0, 0, z, z + 0.004, r, 0.001, 28); rcyl(g, 'plush_pink', 0, -r * 0.2, z, z + 0.006, r * 0.14, 0.001, 14)
        elif kind == 'cat':
            for sx in (-1, 1): prism(g, 'art_a', [(sx * r * 0.95, r * 0.3), (sx * r * 0.2, r * 0.8), (sx * r * 0.85, r * 1.35)][::sx], z, z + 0.003)
            rcyl(g, 'art_a', 0, 0, z, z + 0.004, r, 0.001, 28); rcyl(g, 'paper', 0, -r * 0.3, z, z + 0.006, r * 0.36, 0.001, 20)
        else:                                                                            # 해와 구름
            rcyl(g, 'art_c', r * 0.5, r * 0.5, z, z + 0.003, r * 0.8, 0.001, 28)
            for dx, dy, rr in ((-0.6, -0.3, 0.55), (0.1, -0.1, 0.7), (0.75, -0.35, 0.5)): rcyl(g, 'paper', dx * r, dy * r, z + 0.002, z + 0.006, rr * r, 0.001, 22)
        for sx in (-1, 1):
            if kind != 'sun': rcyl(g, 'plush_dark', sx * r * 0.36, r * 0.15, z + 0.004, z + 0.0075, r * 0.07, 0.001, 12)

def chair(g, fab, sh=0.40, w=0.42, d=0.40, bh=0.38):
    """등받이 있는 자작나무 의자. −y 를 본다. 원점은 앉는 자리 가운데의 바닥."""
    lx, ly = w / 2 - 0.03, d / 2 - 0.03; t = 0.018
    for sx in (-1, 1):
        box(g, 'wood', sx * lx - t, sx * lx + t, -ly - t, -ly + t, 0, sh - 0.06, 0.008, 3)                 # 앞다리
        box(g, 'wood', sx * lx - t, sx * lx + t, ly - t, ly + t, 0, sh + bh, 0.008, 3)                     # 뒷다리(등받이 기둥까지)
        box(g, 'wood', sx * lx - 0.011, sx * lx + 0.011, -ly, ly, 0.13, 0.16, 0.006)                       # 옆 가로대
        cyl(g, 'rubber', sx * lx, -ly, 0, 0.006, 0.02, 12); cyl(g, 'rubber', sx * lx, ly, 0, 0.006, 0.02, 12)
    box(g, 'wood', -w / 2, w / 2, -d / 2, d / 2, sh - 0.078, sh - 0.045, 0.012, 3)                          # 앉는 판
    box(g, fab, -w / 2 + 0.014, w / 2 - 0.014, -d / 2 + 0.008, d / 2 - 0.045, sh - 0.05, sh, 0.022, 4)      # 쿠션
    box(g, 'wood', -w / 2 + 0.004, w / 2 - 0.004, ly - 0.014, ly + 0.012, sh + 0.13, sh + bh + 0.01, 0.014, 3)   # 등판
    box(g, fab, -w / 2 + 0.035, w / 2 - 0.035, ly - 0.042, ly - 0.012, sh + 0.16, sh + bh - 0.02, 0.02, 4)       # 등 쿠션

def hall():
    g = 'hall'
    # 의자 여섯(쿠션 색 번갈아)
    fab = ['fabric_yellow', 'fabric_mint', 'fabric_apricot']
    for i, (x, y, sh) in enumerate(CHAIRS):
        with at(x, y): chair('chairs', fab[i % 3], sh)
    solid('chairs', CHAIRS[0][0] - 0.21, CHAIRS[-1][0] + 0.21, 5.15, 5.56)
    # 차례 판의 나무 틀과 안쪽 면(그림은 코드가 붙인다)
    b = BOARD; x0, x1, z0, z1 = b['cx'] - b['w'] / 2, b['cx'] + b['w'] / 2, b['cz'] - b['h'] / 2, b['cz'] + b['h'] / 2; t = 0.045
    box(g, 'cork', x0, x1, D - 0.02, D, z0, z1, 0)
    for a in ((x0 - t, x1 + t, z0 - t, z0), (x0 - t, x1 + t, z1, z1 + t), (x0 - t, x0, z0, z1), (x1, x1 + t, z0, z1)): box(g, 'wood', a[0], a[1], D - 0.04, D, a[2], a[3], 0.01, 3)
    for xx in (x0 + 0.02, x1 - 0.02): ball(g, 'wood_dark', (xx - (0.0 if xx < b['cx'] else 0.0), D - 0.04, z1 + t / 2), 0.008)
    # 왼쪽 벽의 액자 셋, 뒷벽의 액자 하나
    frame_art(g, (W0, 1.5, 1.52), 0.42, 0.52, (1, 0, 0), 'paint_sky', 'bear'); frame_art(g, (W0, 2.35, 1.6), 0.46, 0.4, (1, 0, 0), 'paint_yellow', 'sun')
    frame_art(g, (W0, 3.2, 1.5), 0.42, 0.52, (1, 0, 0), 'paint_mint', 'bunny'); frame_art(g, (PX0, 1.2, 1.55), 0.44, 0.54, (-1, 0, 0), 'paint_apricot', 'cat')
    # 뒷벽의 구름과 별(차례 판 옆)
    cloud(g, 'paper', (0.42, D, 1.95), 0.8, (0, -1, 0)); star(g, 'art_c', (0.62, D, 1.55), 0.06, (0, -1, 0), rot=0.2); star(g, 'art_c', (-1.72, D, 2.08), 0.05, (0, -1, 0), rot=-0.2)
    # 화분: 문 왼쪽 구석, 창 끝 구석
    plant(g, -4.22, 0.42, 1.0); solid('plant_door', -4.42, -4.02, 0.22, 0.62)
    plant(g, 0.62, 0.42, 0.9, pot='pot_b'); solid('plant_window', 0.44, 0.8, 0.24, 0.6)
    # 우산꽂이(문 오른쪽)와 우산 둘
    ux, uy = -2.5, 0.2
    lathe(g, 'paint_mint', ux, uy, [(0.1, 0.0), (0.115, 0.02), (0.125, 0.44), (0.12, 0.45), (0.11, 0.44), (0.1, 0.03), (0.0006, 0.025)], 28, cap1=True)
    for dx, dy, m, ln in ((-0.035, 0.02, 'fabric_yellow', 0.0), (0.04, -0.025, 'fabric_sky', 0.05)):
        px, py = ux + dx, uy + dy; tx, ty = px + dx * 1.2, py + dy * 1.2
        tube(g, 'metal_dark', (px, py, 0.04), (tx, ty, 0.78 + ln), 0.005, 8)
        with at(M=facing((px + dx * 0.1, py + dy * 0.1, 0.1), (dx * 1.2, dy * 1.2, 0.74))): lathe(g, m, 0, 0, [(0.006, 0.0), (0.026, 0.12), (0.03, 0.42), (0.02, 0.5), (0.008, 0.52)], 10)
        sweep(g, 'wood_dark', [(tx, ty, 0.76 + ln), (tx + dx * 0.05, ty + dy * 0.05, 0.84 + ln), (tx + 0.03, ty + 0.02, 0.87 + ln), (tx + 0.06, ty + 0.03, 0.84 + ln), (tx + 0.062, ty + 0.03, 0.81 + ln)], 0.009, 8)
    solid('umbrella', ux - 0.13, ux + 0.13, uy - 0.13, uy + 0.13)
    # 문 안쪽 신발 깔개
    box(g, 'mat_door', DOOR['x0'] + 0.08, DOOR['x1'] - 0.08, 0.14, 0.72, 0.0, 0.01, 0.005)
    # 창 아래의 낮은 놀이 탁자와 둥근 깔개
    lathe(g, 'rug', -0.9, 1.75, [(0.0006, 0.0), (0.74, 0.0), (0.75, 0.006), (0.0006, 0.008)], 48); ring(g, 'rug_b', (-0.9, 1.75, 0.004), 0.6, 0.006, 48, 6)
    tx0, tx1, ty0, ty1, th = -1.25, -0.55, 0.42, 0.92, 0.4
    box(g, 'wood', tx0, tx1, ty0, ty1, th - 0.03, th, 0.014, 3)
    for xx in (tx0 + 0.05, tx1 - 0.05):
        for yy in (ty0 + 0.05, ty1 - 0.05): cyl(g, 'wood', xx, yy, 0, th - 0.03, 0.016, 12, 0.022)
    solid('play_table', tx0, tx1, ty0, ty1)
    for (bx, by, bz, sz, m, rz) in ((-1.1, 0.6, th, 0.06, 'art_a', 0.2), (-1.03, 0.61, th, 0.06, 'art_d', -0.1), (-1.065, 0.605, th + 0.06, 0.06, 'art_c', 0.5), (-0.95, 0.72, th, 0.06, 'art_b', 0.7), (-0.72, 0.56, th, 0.05, 'art_c', 0.3)):
        with at(bx, by, bz + sz / 2, rz): box(g, m, -sz / 2, sz / 2, -sz / 2, sz / 2, -sz / 2, sz / 2, 0.008, 3)
    bear(g, -0.74, 0.76, th, 1.15, 0.4); ball(g, 'art_a', (-1.45, 1.35, 0.075), 0.075, sub=3); ball(g, 'art_d', (-0.35, 2.2, 0.05), 0.05, sub=3)
    # 놀이 탁자 옆의 작은 걸상 둘
    for sx_, sy_, m in ((-1.0, 1.25, 'fabric_mint'), (-0.5, 1.2, 'fabric_yellow')):
        rcyl(g, m, sx_, sy_, 0.2, 0.26, 0.14, 0.02); rcyl(g, 'wood', sx_, sy_, 0.17, 0.205, 0.135, 0.008)
        for k in range(3): a = k * 2.094 + 0.5; tube(g, 'wood', (sx_ + 0.07 * math.cos(a), sy_ + 0.07 * math.sin(a), 0.18), (sx_ + 0.115 * math.cos(a), sy_ + 0.115 * math.sin(a), 0.0), 0.014, 10)
        solid('play_stool', sx_ - 0.14, sx_ + 0.14, sy_ - 0.14, sy_ + 0.14)

def reception():
    g = 'reception'; d = DESK; x0, x1, y0, y1, h = d['x0'], d['x1'], d['y0'], d['y1'], d['h']
    box(g, 'wood', x0 - 0.03, x1 + 0.03, y0 - 0.045, y1 + 0.02, h - 0.04, h, 0.016, 3)                    # 윗판
    box(g, 'wood', x0, x1, y0, y0 + 0.04, 0.07, h - 0.04, 0.008); box(g, 'wood_dark', x0 + 0.03, x1 - 0.03, y0 + 0.03, y1 - 0.02, 0, 0.08, 0.004)
    for xx in (x0, x1 - 0.04): box(g, 'wood', xx, xx + 0.04, y0, y1, 0.07, h - 0.04, 0.008)
    box(g, 'wood', x0 + 0.04, x1 - 0.04, y0 + 0.04, y1, 0.36, 0.385, 0.004)                                # 안쪽 선반
    n = 3; pw = (x1 - x0 - 0.16) / n                                                                       # 앞판의 파스텔 칸 셋
    for i, m in enumerate(('paint_mint', 'paint_yellow', 'paint_apricot')):
        px = x0 + 0.08 + pw * i; box(g, m, px + 0.03, px + pw - 0.03, y0 - 0.012, y0 + 0.002, 0.16, h - 0.12, 0.03, 4)
    cloud(g, 'paper', (x0 + 0.08 + pw * 1.5, y0 - 0.012, 0.42), 0.75, (0, -1, 0), 0.008)
    star(g, 'paper', (x0 + 0.08 + pw * 0.5, y0 - 0.012, 0.42), 0.075, (0, -1, 0), 0.008); star(g, 'paper', (x0 + 0.08 + pw * 2.5, y0 - 0.012, 0.42), 0.075, (0, -1, 0), 0.008, 0.3)
    solid('desk', x0 - 0.03, x1 + 0.03, y0 - 0.045, y1 + 0.02)
    # 이름 적는 판(클립보드와 펜)
    with at(-3.0, 4.22, h, 0.1):
        box(g, 'clip_board', -0.115, 0.115, -0.16, 0.16, 0, 0.006, 0.006, 3); box(g, 'paper', -0.1, 0.1, -0.15, 0.125, 0.006, 0.009, 0.001)
        box(g, 'metal', -0.05, 0.05, 0.118, 0.152, 0.006, 0.018, 0.005, 3); box(g, 'metal', -0.02, 0.02, 0.135, 0.158, 0.014, 0.024, 0.004)
    with at(-2.83, 4.2, h + 0.007, 0.5):                                                                   # 펜
        with at(M=Matrix.Rotation(PI / 2, 4, 'X')):
            lathe(g, 'plastic_mint', 0, 0, [(0.0006, -0.07), (0.0015, -0.068), (0.006, -0.05), (0.0065, 0.04)], 12); lathe(g, 'plastic_white', 0, 0, [(0.0068, 0.04), (0.0068, 0.068), (0.005, 0.072), (0.0006, 0.072)], 12)
    # 접수대 위의 작은 화분 · 연필꽂이 · 접수 선생님의 작은 화면
    plant(g, -4.08, 4.2, 0.28, z=h, pot='pot_b')
    lathe(g, 'paint_sky', -2.55, 4.42, [(0.036, h), (0.04, h + 0.09), (0.036, h + 0.09), (0.033, h + 0.01), (0.0006, h + 0.01)], 20)
    for i, m in enumerate(('art_a', 'art_c', 'art_b')): a = i * 2.1; tube(g, m, (-2.55 + 0.012 * math.cos(a), 4.42 + 0.012 * math.sin(a), h + 0.012), (-2.55 + 0.026 * math.cos(a), 4.42 + 0.026 * math.sin(a), h + 0.15), 0.0045, 8)
    with at(-3.75, 4.44, h, 0.0):                                                                          # 접힌 채 열린 노트북(화면은 선생님 쪽)
        box(g, 'plastic_white', -0.16, 0.16, -0.1, 0.11, 0, 0.014, 0.006, 3)
        with at(M=Matrix.Translation((0, -0.1, 0.012)) @ Matrix.Rotation(math.radians(-14), 4, 'X')):
            box(g, 'plastic_white', -0.16, 0.16, -0.012, 0.0, 0, 0.21, 0.006, 3); box(g, 'screen', -0.145, 0.145, 0.0, 0.002, 0.014, 0.196, 0.001)
    # 뒷벽의 낮은 장과 벽 선반(서류철 · 상자 · 화분)
    cx0, cx1, cy0, ch = -4.5, -2.55, 5.62, 0.82
    box(g, 'wood', cx0, cx1, cy0 + 0.02, D, 0.07, ch - 0.03, 0.006); box(g, 'wood_dark', cx0 + 0.03, cx1 - 0.03, cy0 + 0.05, D, 0, 0.07, 0.003); box(g, 'wood', cx0 - 0.015, cx1 + 0.015, cy0 - 0.01, D, ch - 0.03, ch, 0.012, 3)
    dw = (cx1 - cx0) / 4
    for i in range(4):
        box(g, 'wood', cx0 + dw * i + 0.008, cx0 + dw * (i + 1) - 0.008, cy0, cy0 + 0.022, 0.085, ch - 0.04, 0.008, 3)
        kx = cx0 + dw * i + (dw - 0.05 if i % 2 == 0 else 0.05); ball(g, 'wood_dark', (kx, cy0 - 0.008, 0.5), 0.014)
    solid('cabinet', cx0 - 0.015, cx1 + 0.015, cy0 - 0.01, D)
    plant(g, -4.3, 5.8, 0.36, z=ch); box(g, 'paint_mint', -3.95, -3.65, 5.7, 5.92, ch, ch + 0.11, 0.012, 3); box(g, 'paint_apricot', -3.92, -3.68, 5.72, 5.9, ch + 0.11, ch + 0.2, 0.012, 3)
    bunny(g, -2.8, 5.78, ch, 1.3, 0.2)
    cols = ['book_red', 'book_blue', 'book_yellow', 'book_green', 'book_purple', 'book_orange', 'paint_sky', 'paint_apricot']
    for zi, z in enumerate((1.3, 1.7)):
        box(g, 'wood', -4.48, -2.62, D - 0.25, D, z - 0.03, z, 0.008, 3)
        for xx in (-4.3, -2.8): box(g, 'wood_dark', xx - 0.012, xx + 0.012, D - 0.2, D, z - 0.11, z - 0.03, 0.006)
        xx = -4.42
        while xx < -3.45 + zi * 0.3:                                                                       # 서류철
            w = 0.05 + rnd.random() * 0.025; hh = 0.29 + rnd.random() * 0.03; m = rnd.choice(cols)
            box(g, m, xx, xx + w, D - 0.235, D - 0.01, z, z + hh, 0.004); box(g, 'paper', xx + w * 0.22, xx + w * 0.78, D - 0.237, D - 0.234, z + hh * 0.5, z + hh * 0.82, 0)
            disc(g, 'metal', (xx + w / 2, D - 0.235, z + 0.06), 0.011, (0, -1, 0), 0.002, 0.0005, 12); xx += w + 0.004
        if zi == 0: box(g, 'paint_yellow', -3.1, -2.72, D - 0.23, D - 0.02, z, z + 0.16, 0.014, 3); box(g, 'paper', -2.98, -2.84, D - 0.232, D - 0.229, z + 0.05, z + 0.11, 0)
        else: plant(g, -2.85, D - 0.13, 0.3, z=z, pot='pot_b'); box(g, 'paint_sky', -3.42, -3.08, D - 0.23, D - 0.02, z, z + 0.14, 0.014, 3)

def book_geo(g, cover, art, kind=0):
    """그림책 한 권. 누운 자리: 너비 x 0.2 · 높이 y 0.26 · 두께 z 0.012, 앞표지가 +z."""
    w, h, t = 0.2, 0.26, 0.012
    box(g, 'paper', -w / 2 + 0.003, w / 2 - 0.003, -h / 2 + 0.003, h / 2 - 0.003, -t / 2 + 0.002, t / 2 - 0.002, 0.0005)
    box(g, cover, -w / 2, w / 2, -h / 2, h / 2, t / 2 - 0.002, t / 2, 0.001); box(g, cover, -w / 2, w / 2, -h / 2, h / 2, -t / 2, -t / 2 + 0.002, 0.001)
    box(g, cover, -w / 2, -w / 2 + 0.003, -h / 2, h / 2, -t / 2, t / 2, 0.001)
    z = t / 2
    box(g, 'paper', -0.07, 0.074, -0.1, 0.045, z, z + 0.001, 0)                                            # 표지 그림 칸
    if kind == 0: rcyl(g, art, 0.0, -0.03, z + 0.001, z + 0.002, 0.05, 0.0005, 20)
    elif kind == 1: star(g, art, (0.0, -0.03, z + 0.001), 0.055, (0, 0, 1), 0.001)
    else:
        for dx, dy, r in ((-0.03, -0.045, 0.03), (0.005, -0.02, 0.04), (0.04, -0.045, 0.028)): rcyl(g, art, dx, dy, z + 0.001, z + 0.002, r, 0.0005, 16)
    box(g, art, -0.06, 0.06, 0.07, 0.1, z, z + 0.001, 0.0)                                                 # 제목 띠(글 없음)

def bookshelf():
    g = 'shelf'; s = SHELF; x0, x1, y0, y1, h = s['x0'], s['x1'], s['y0'], s['y1'], s['h']
    # 옆판: 앞이 비스듬한 판
    poly = [(x0, 0.0), (x1, 0.0), (x1, h), (x0 + 0.17, h), (x0, 0.16)]
    for ya in (y0, y1 - 0.022):
        with at(M=Matrix.Rotation(PI / 2, 4, 'X')): prism(g, 'wood', poly, -(ya + 0.022), -ya)
    box(g, 'wood', x1 - 0.015, x1, y0, y1, 0, h, 0.002); box(g, 'wood_dark', x0 + 0.01, x1, y0 + 0.02, y1 - 0.02, 0, 0.03, 0.003)
    box(g, 'wood', x0 + 0.16, x1, y0 - 0.008, y1 + 0.008, h - 0.022, h, 0.009, 3)                          # 맨 위 판
    tilt = math.radians(10); cols = ['book_red', 'book_blue', 'book_yellow', 'book_green', 'book_purple', 'book_orange']; arts = ['art_c', 'art_a', 'art_d', 'art_b']
    spot = None
    for k in range(3):
        lx0 = x0 + 0.09 * k; zt = 0.05 + 0.25 * k
        box(g, 'wood', lx0, lx0 + 0.078, y0 + 0.02, y1 - 0.02, zt - 0.02, zt, 0.004); box(g, 'wood', lx0, lx0 + 0.012, y0 + 0.02, y1 - 0.02, zt - 0.02, zt + 0.028, 0.005, 3)   # 받침과 앞 턱
        box(g, 'wood', lx0 + 0.078, lx0 + 0.092, y0 + 0.02, y1 - 0.02, zt - 0.02, min(zt + 0.27, h - 0.02), 0.003)                                                       # 기댈 판
        for i in range(4):
            yy = y0 + 0.04 + 0.115 + i * 0.231; xb = lx0 + 0.024
            c = Vector((xb, yy, zt)) + Vector((math.sin(tilt), 0, math.cos(tilt))) * 0.13 + Vector((-math.cos(tilt), 0, math.sin(tilt))) * 0.006
            M = Matrix(((0, math.sin(tilt), -math.cos(tilt), c.x), (-1, 0, 0, c.y), (0, math.cos(tilt), math.sin(tilt), c.z), (0, 0, 0, 1)))
            if k == 2 and i == 1:                                                                          # 이 한 권은 따로 움직인다
                book_geo('book', 'book_yellow', 'art_a', 1); MOVE['book'] = M; spot = [round(c.x, 4), round(c.y, 4), round(c.z, 4)]
            else:
                with at(M=M): book_geo(g, cols[(k * 4 + i * 5 + k) % 6], arts[(k + i) % 4], (k + i) % 3)
    bunny(g, x0 + 0.225, y0 + 0.3, h, 1.2, PI / 2 - 0.3); stack_rings(g, x0 + 0.23, y0 + 0.72, h, 1.1)
    solid('shelf', x0, x1, y0, y1)
    return spot

def doors():
    # 들어오는 유리문 한 짝: 원점 = 경첩(왼쪽 끝 바닥), +x 로 뻗는다
    g = 'door_entry'; w = DOOR['x1'] - DOOR['x0']; h = DOOR['h'] - 0.012; y0, y1 = -0.045, 0.0; z0 = 0.012
    for xx in (0.006, w - 0.006 - 0.09): box(g, 'wood', xx, xx + 0.09, y0, y1, z0, h, 0.008, 3)
    box(g, 'wood', 0.09, w - 0.09, y0, y1, h - 0.1, h, 0.008, 3); box(g, 'wood', 0.09, w - 0.09, y0, y1, z0, z0 + 0.22, 0.008, 3)
    box(g, 'wood', 0.09, w - 0.09, y0 + 0.005, y1 - 0.005, 0.98, 1.02, 0.006)
    acc(g).add([(0.09, -0.0225, z0 + 0.2), (w - 0.09, -0.0225, z0 + 0.2), (w - 0.09, -0.0225, h - 0.09), (0.09, -0.0225, h - 0.09)], [(0, 1, 2, 3)], 'glass', False)
    for sy in (y0 - 0.045, y1 + 0.045):                                                                    # 긴 손잡이(안팎)
        xx = w - 0.055; tube(g, 'metal', (xx, sy, 0.86), (xx, sy, 1.26), 0.012, 12)
        for z in (0.9, 1.22): tube(g, 'metal', (xx, y0 if sy < y0 else y1, z), (xx, sy, z), 0.008, 10)
    for z in (0.25, 1.85): cyl(g, 'metal', 0.006, -0.0225, z, z + 0.1, 0.011, 10)                          # 경첩
    MOVE['door_entry'] = Matrix.Translation((DOOR['x0'], 0.0, 0.0))
    # 진찰실 미닫이문: 원점 = 문 가운데 바닥. 닫힌 자리. +y 로 밀면 열린다
    g = 'door_exam'; w = 1.08; h = XDOOR['h'] + 0.035; t = 0.02
    box(g, 'wood', -t, t, -w / 2, w / 2, 0.012, h, 0.008, 3)
    for sx in (-1, 1):
        box(g, 'paint_sky', sx * t - 0.002, sx * t + 0.002, -w / 2 + 0.09, w / 2 - 0.09, 0.14, 1.02, 0.002)   # 아래 칸(옅은 하늘색 판)
        with at(M=facing((sx * t, 0.0, 1.5), (sx, 0, 0))):                                                 # 작은 둥근 창
            ring(g, 'wood_dark', (0, 0, 0.003), 0.15, 0.014, 32, 8); lathe(g, 'glass', 0, 0, [(0.0006, 0.004), (0.142, 0.004)], 32, cap0=False, cap1=False)
            lathe(g, 'paint_sky', 0, 0, [(0.0006, 0.001), (0.142, 0.001)], 32, cap0=False, cap1=False)
    box(g, 'metal', -t - 0.004, -t, -w / 2 + 0.05, -w / 2 + 0.085, 0.86, 1.2, 0.002)                        # 홀 쪽: 얇은 손잡이 판(벽에 걸리지 않게)
    tube(g, 'metal', (t + 0.04, -w / 2 + 0.07, 0.86), (t + 0.04, -w / 2 + 0.07, 1.2), 0.011, 12)            # 진찰실 쪽: 긴 손잡이
    for z in (0.9, 1.16): tube(g, 'metal', (t, -w / 2 + 0.07, z), (t + 0.04, -w / 2 + 0.07, z), 0.007, 10)
    MOVE['door_exam'] = Matrix.Translation((PX1 + 0.035, (XDOOR['y0'] + XDOOR['y1']) / 2, 0.0))

# ───────────────────────── 진찰실
def stool():
    x, y, sh = STOOL; g = 'exam'
    rcyl('stool_seat', 'fabric_apricot', 0, 0, 0, 0.065, 0.165, 0.024, 36); ring('stool_seat', 'fabric_yellow', (0, 0, 0.012), 0.163, 0.006, 36, 6)
    MOVE['stool_seat'] = Matrix.Translation((x, y, sh - 0.065))
    with at(x, y):
        rcyl(g, 'metal', 0, 0, sh - 0.085, sh - 0.063, 0.135, 0.006, 32)
        for k in range(4):
            a = PI / 4 + k * PI / 2; c, s = math.cos(a), math.sin(a)
            sweep(g, 'metal', [(0.1 * c, 0.1 * s, sh - 0.075), (0.125 * c, 0.125 * s, sh - 0.12), (0.2 * c, 0.2 * s, 0.03), (0.205 * c, 0.205 * s, 0.012)], 0.011, 10)
            cyl(g, 'rubber', 0.205 * c, 0.205 * s, 0.0, 0.022, 0.016, 12)
        ring(g, 'metal', (0, 0, 0.15), 0.176, 0.009, 36, 8)                                                 # 발걸이 고리
    solid('stool', x - 0.22, x + 0.22, y - 0.22, y + 0.22)

def doc_chair():
    x, y, sh = DOC; g = 'doc_chair'                                                                        # 따로 움직이는 노드(의사와 함께 굴러간다). 원점 = 의자 가운데 바닥
    MOVE['doc_chair'] = Matrix.Translation((x, y, 0.0))
    with at(0, 0, 0, -PI / 2):                                                                             # −y 를 보게 만들고 돌려서 아이 쪽(−x)을 본다
        for k in range(5):
            a = PI / 2 + k * 2 * PI / 5; c, s = math.cos(a), math.sin(a)
            sweep(g, 'metal', [(0.03 * c, 0.03 * s, 0.1), (0.15 * c, 0.15 * s, 0.085), (0.26 * c, 0.26 * s, 0.07)], 0.014, 10)
            cyl(g, 'metal_dark', 0.26 * c, 0.26 * s, 0.045, 0.075, 0.012, 10)
            for sgn in (-1, 1): disc(g, 'rubber', (0.26 * c - sgn * s * 0.012, 0.26 * s + sgn * c * 0.012, 0.028), 0.028, (-sgn * s, sgn * c, 0), 0.012, 0.004, 16)
        lathe(g, 'metal', 0, 0, [(0.045, 0.075), (0.05, 0.11), (0.03, 0.13), (0.022, 0.14), (0.022, sh - 0.11), (0.03, sh - 0.1)], 20)
        box(g, 'metal_dark', -0.1, 0.1, -0.1, 0.1, sh - 0.1, sh - 0.08, 0.008, 3)
        box(g, 'fabric_sky', -0.22, 0.22, -0.2, 0.2, sh - 0.08, sh, 0.035, 4)                               # 앉는 곳
        sweep(g, 'metal', [(0, 0.08, sh - 0.09), (0, 0.2, sh - 0.085), (0, 0.245, sh - 0.04), (0, 0.25, sh + 0.14)], 0.013, 10)
        box(g, 'fabric_sky', -0.19, 0.19, 0.2, 0.25, sh + 0.09, sh + 0.33, 0.03, 4)                         # 낮은 등받이
        tube(g, 'metal_dark', (0.1, 0.02, sh - 0.09), (0.2, 0.02, sh - 0.12), 0.006, 8); ball(g, 'rubber', (0.21, 0.02, sh - 0.123), 0.014)

def guard_chair():
    x, y, sh = GUARD
    chair('guard_chair', 'fabric_mint', sh, 0.46, 0.44, 0.4); MOVE['guard_chair'] = Matrix.Translation((x, y, 0.0))   # 따로 움직이는 노드. 원점 = 의자 가운데 바닥
    solid('guard_chair', x - 0.23, x + 0.23, y - 0.22, y + 0.24)

def exam_desk():
    g = 'exam'; d = XDESK; x0, x1, y0, y1, h = d['x0'], d['x1'], d['y0'], d['y1'], d['h']
    box(g, 'wood', x0 - 0.01, x1, y0 - 0.01, y1 + 0.01, h - 0.035, h, 0.014, 3)
    box(g, 'wood', x0 + 0.03, x1 - 0.02, y0, y0 + 0.035, 0, h - 0.035, 0.006); box(g, 'wood', x1 - 0.06, x1 - 0.03, y0 + 0.035, y1 - 0.5, 0.3, h - 0.035, 0.004)
    py0, py1 = y1 - 0.5, y1                                                                                # 서랍 셋
    box(g, 'wood', x0 + 0.04, x1 - 0.02, py0, py1, 0.05, h - 0.035, 0.006); box(g, 'wood_dark', x0 + 0.06, x1 - 0.04, py0 + 0.02, py1 - 0.02, 0, 0.05, 0.003)
    for i in range(3):
        z0 = 0.07 + i * 0.205; box(g, 'wood', x0 + 0.022, x0 + 0.042, py0 + 0.012, py1 - 0.012, z0, z0 + 0.19, 0.008, 3)
        tube(g, 'wood_dark', (x0 + 0.012, (py0 + py1) / 2 - 0.06, z0 + 0.13), (x0 + 0.012, (py0 + py1) / 2 + 0.06, z0 + 0.13), 0.008, 10)
    solid('exam_desk', x0 - 0.01, x1, y0 - 0.01, y1 + 0.01)
    # 화면(−x 를 본다)과 자판 · 마우스
    mx, my = x1 - 0.17, 2.95
    box(g, 'plastic_white', mx - 0.09, mx + 0.09, my - 0.13, my + 0.13, h, h + 0.012, 0.006, 3); box(g, 'plastic_white', mx + 0.02, mx + 0.045, my - 0.035, my + 0.035, h + 0.01, h + 0.26, 0.008, 3)
    box(g, 'plastic_white', mx - 0.01, mx + 0.02, my - 0.27, my + 0.27, h + 0.09, h + 0.42, 0.012, 3); box(g, 'screen', mx - 0.012, mx - 0.009, my - 0.255, my + 0.255, h + 0.105, h + 0.405, 0.002)
    kx = x0 + 0.2
    box(g, 'plastic_white', kx - 0.065, kx + 0.065, my - 0.19, my + 0.19, h, h + 0.014, 0.006, 3)
    for r in range(4):
        for c in range(13): box(g, 'paper', kx - 0.055 + r * 0.028, kx - 0.055 + r * 0.028 + 0.023, my - 0.18 + c * 0.028, my - 0.18 + c * 0.028 + 0.023, h + 0.013, h + 0.019, 0.002, 1)
    box(g, 'plastic_white', kx - 0.03, kx + 0.03, my + 0.26, my + 0.3, h, h + 0.026, 0.012, 3)
    # 연필꽂이 · 곰 인형 · 작은 화분 · 공책
    cx, cy = x1 - 0.15, y0 + 0.2
    lathe(g, 'paint_mint', cx, cy, [(0.038, h), (0.042, h + 0.1), (0.038, h + 0.1), (0.035, h + 0.01), (0.0006, h + 0.01)], 20)
    for i, m in enumerate(('art_a', 'art_c', 'art_d', 'art_b', 'book_purple')):
        a = i * 1.26; tube(g, m, (cx + 0.012 * math.cos(a), cy + 0.012 * math.sin(a), h + 0.012), (cx + 0.028 * math.cos(a), cy + 0.028 * math.sin(a), h + 0.165), 0.0045, 8)
        ball(g, 'wood', (cx + 0.028 * math.cos(a), cy + 0.028 * math.sin(a), h + 0.168), 0.0048, (1, 1, 1.6))
    bear(g, x1 - 0.17, y1 - 0.42, h, 1.25, -PI / 2 - 0.25)                                                  # 곰은 아이 쪽을 본다
    plant(g, x1 - 0.14, y1 - 0.14, 0.3, z=h, pot='pot_b')
    with at(x0 + 0.2, y0 + 0.28, h, 0.25): box(g, 'book_blue', -0.075, 0.075, -0.1, 0.1, 0, 0.012, 0.003); box(g, 'paper', -0.07, 0.072, -0.096, 0.096, 0.002, 0.0105, 0.001)

def cart():
    x, y, h = CART; g = 'cart'; hw, hd = 0.25, 0.18                                                        # 수레와 쟁반은 한 노드(도구 셋은 따로). 원점 = 수레 가운데 바닥
    MOVE['cart'] = Matrix.Translation((x, y, 0.0))
    with at(0, 0):
        for sx in (-1, 1):
            for sy in (-1, 1):
                px, py = sx * (hw - 0.02), sy * (hd - 0.02)
                tube(g, 'metal', (px, py, 0.075), (px, py, h + 0.0), 0.011, 12); ball(g, 'metal', (px, py, h), 0.011)
                cyl(g, 'metal_dark', px, py, 0.05, 0.08, 0.012, 10)
                disc(g, 'rubber', (px - 0.011, py, 0.03), 0.03, (1, 0, 0), 0.022, 0.006, 18); disc(g, 'metal', (px - 0.013, py, 0.03), 0.012, (1, 0, 0), 0.026, 0.002, 12)
        box(g, 'enamel', -hw, hw, -hd, hd, h - 0.03, h, 0.012, 3)                                           # 윗판
        box(g, 'enamel', -hw, hw, -hd, hd, 0.27, 0.295, 0.01, 3)                                            # 아랫판과 난간
        for sy in (-1, 1): tube(g, 'metal', (-hw + 0.02, sy * (hd - 0.02), 0.35), (hw - 0.02, sy * (hd - 0.02), 0.35), 0.006, 8)
        for sx in (-1, 1): tube(g, 'metal', (sx * (hw - 0.02), -hd + 0.02, 0.35), (sx * (hw - 0.02), hd - 0.02, 0.35), 0.006, 8)
        sweep(g, 'metal', [(hw - 0.02, -hd + 0.02, h - 0.06), (hw + 0.05, -hd + 0.02, h - 0.03), (hw + 0.06, -hd + 0.05, h - 0.03), (hw + 0.06, hd - 0.05, h - 0.03), (hw + 0.05, hd - 0.02, h - 0.03), (hw - 0.02, hd - 0.02, h - 0.06)], 0.009, 10)
        # 아랫판: 휴지 상자, 솜 담긴 유리병, 작은 공
        box(g, 'paint_sky', -0.19, 0.03, -0.1, 0.03, 0.295, 0.385, 0.012, 3); box(g, 'paper', -0.12, -0.04, -0.05, -0.02, 0.384, 0.42, 0.012, 3)
        lathe(g, 'glass', 0.13, 0.04, [(0.05, 0.296), (0.055, 0.31), (0.055, 0.4), (0.045, 0.415)], 20, cap0=False, cap1=False); rcyl(g, 'wood', 0.13, 0.04, 0.413, 0.432, 0.05, 0.006, 20); ball(g, 'wood', (0.13, 0.04, 0.44), 0.012)
        for i in range(7): ball(g, 'paper', (0.13 + 0.022 * math.cos(i * 2.2), 0.04 + 0.022 * math.sin(i * 2.2), 0.318 + 0.03 * (i % 3)), 0.02)
        ball(g, 'art_c', (0.1, -0.1, 0.33), 0.035, sub=3)
        # 쟁반: 법랑 바닥, 파란 테, 옅은 깔개
        tw, td = TRAY_W / 2, TRAY_D / 2
        box(g, 'enamel', -tw, tw, -td, td, h, h + 0.005, 0.002)
        for a in ((-tw, tw, -td, -td + 0.01), (-tw, tw, td - 0.01, td), (-tw, -tw + 0.01, -td, td), (tw - 0.01, tw, -td, td)):
            box(g, 'enamel', a[0], a[1], a[2], a[3], h, h + 0.02, 0.004, 3); box(g, 'enamel_rim', a[0] - 0.002, a[1] + 0.002, a[2] - 0.002, a[3] + 0.002, h + 0.017, h + 0.024, 0.0035, 3)
        box(g, 'tray_liner', -tw + 0.014, tw - 0.014, -td + 0.014, td - 0.014, h + 0.004, h + 0.007, 0.002)
    solid('cart', x - hw, x + hw + 0.07, y - hd, y + hd)

def lathe_x(g, m, prof, seg=20, sy=1.0, sz=1.0, off=(0, 0, 0)):
    """x 축을 따라 돌려 만든 것(옆모습 = (반지름, x))."""
    vs, fs = lathe_geo(prof, seg)
    acc(g).add([(v[2] + off[0], v[1] * sy + off[1], -v[0] * sz + off[2]) for v in vs], fs, m)

def steth_head_geo(g):
    """청진기의 둥근 집음판: 닿는 면이 −z, 원점 = 닿는 면의 가운데. 짧은 목이 +x 로 나온다."""
    lathe(g, 'steth_face', 0, 0, [(0.0006, 0.0), (0.0195, 0.0), (0.0195, 0.0012)], 32, cap1=False)
    lathe(g, 'metal', 0, 0, [(0.0195, 0.0), (0.0225, 0.0012), (0.0225, 0.007), (0.0195, 0.0105), (0.0105, 0.0135), (0.0075, 0.0175), (0.0075, 0.021), (0.006, 0.0225), (0.0006, 0.0225)], 32, cap0=False)
    ring(g, 'rubber_coral', (0, 0, 0.0042), 0.0226, 0.0016, 32, 6)                                          # 테의 고무 띠
    tube(g, 'metal', (0.004, 0, 0.0165), (0.036, 0, 0.0165), 0.0036, 12)

def tools():
    x, y, h = CART; ZT = h + 0.007                                                                          # 쟁반 깔개의 윗면
    S = Matrix.Scale(TS, 4)
    # 청진기(쟁반에 느슨하게 말려 놓임): 집음판 + 고무관 + Y 갈래 + 귀꽂이 금속관
    g = 'steth_tray'
    with at(M=S):
        steth_head_geo(g); steth_head_geo('steth_head')
        zt = 0.0046
        main = cat([(0.036, 0, 0.0165), (0.058, 0.002, 0.011), (0.082, 0.014, zt), (0.1, 0.045, zt), (0.103, 0.09, zt), (0.086, 0.135, zt), (0.05, 0.162, zt), (0.012, 0.164, zt), (-0.016, 0.15, zt)], 6)
        sweep(g, 'rubber_coral', main, 0.0042, 10); tube(g, 'rubber_coral', (0.03, 0, 0.0165), (0.045, 0.0005, 0.0145), 0.0052, 10)
        ball(g, 'rubber_coral', (-0.017, 0.149, zt), 0.0065, (1.1, 1.1, 0.8))                               # Y 갈래
        for pts in ([(-0.016, 0.15, zt), (-0.036, 0.137, zt), (-0.052, 0.105, zt), (-0.054, 0.065, zt), (-0.046, 0.04, zt + 0.001)], [(-0.016, 0.15, zt), (-0.004, 0.132, zt), (0.008, 0.1, zt), (0.01, 0.068, zt), (0.0, 0.044, zt + 0.001)]):
            p = cat(pts, 6); sweep(g, 'metal', p, 0.0026, 8); sweep(g, 'rubber_coral', p[:9], 0.0038, 8)
            ball(g, 'rubber_soft', p[-1], 0.0062, (1, 1, 0.9))
    hx, hy = x - 0.115, y - 0.10
    MOVE['steth_tray'] = Matrix.Translation((hx, hy, ZT)); MOVE['steth_head'] = Matrix.Translation((hx, hy, ZT))
    # 불빛 막대: 원점 = 가운데, 앞 끝이 +x
    g = 'penlight'
    with at(M=S):
        lathe_x(g, 'plastic_mint', [(0.0006, -0.065), (0.0045, -0.0645), (0.005, -0.063), (0.005, -0.0575)], 16)          # 뒤 끝 단추
        lathe_x(g, 'plastic_yellow', [(0.0055, -0.058), (0.008, -0.0565), (0.008, 0.04), (0.0075, 0.041)], 20)           # 몸통
        lathe_x(g, 'metal', [(0.0075, 0.04), (0.0085, 0.041), (0.0085, 0.046), (0.0078, 0.047), (0.0078, 0.049), (0.0095, 0.051), (0.0095, 0.062), (0.0088, 0.0635), (0.0078, 0.0635)], 20)   # 머리
        lathe_x(g, 'lens', [(0.0006, 0.0628), (0.0078, 0.0628), (0.0078, 0.0638), (0.005, 0.065), (0.0006, 0.065)], 20)   # 앞 끝의 렌즈
        box(g, 'metal', -0.056, -0.047, -0.0035, 0.0035, 0.006, 0.0112, 0.0015); box(g, 'metal', -0.056, -0.004, -0.003, 0.003, 0.0098, 0.0112, 0.0006)   # 클립
        ball(g, 'metal', (-0.005, 0, 0.0096), 0.0024)
    PEN = (x + 0.105, y - 0.088, ZT + 0.0095 * TS)
    MOVE['penlight'] = Matrix.Translation(PEN)
    # 귀 체온계: 원점 = 손잡이 가운데, 탐침 끝이 +x. 몸은 xz 평면(손잡이가 −z 로 꺾여 내려간다)
    g = 'thermo'; bz = 0.036
    with at(M=S):
        lathe_x(g, 'plastic_white', [(0.0006, -0.037), (0.008, -0.0362), (0.0135, -0.031), (0.0158, -0.022), (0.016, 0.0), (0.016, 0.02), (0.0142, 0.029)], 24, sy=0.86, off=(0, 0, bz))   # 머리통
        lathe_x(g, 'plastic_mint', [(0.0142, 0.029), (0.0146, 0.03), (0.0146, 0.0355), (0.012, 0.038)], 24, sy=0.86, off=(0, 0, bz))                                                 # 민트 고리
        lathe_x(g, 'rubber_soft', [(0.0118, 0.0375), (0.0075, 0.051), (0.005, 0.059), (0.0036, 0.063), (0.0018, 0.0648), (0.0006, 0.065)], 20, off=(0, 0, bz))                        # 짧고 둥근 탐침
        with at(M=Matrix.Rotation(math.radians(13), 4, 'Y')):                                                # 꺾인 손잡이
            box(g, 'plastic_white', -0.0135, 0.0135, -0.0118, 0.0118, -0.05, 0.044, 0.0105, 4)
            box(g, 'plastic_mint', -0.0155, -0.0125, -0.008, 0.008, -0.04, 0.012, 0.003, 3)                 # 뒤쪽 민트 손잡이 띠
            box(g, 'plastic_mint', -0.011, 0.011, -0.0095, 0.0095, -0.054, -0.047, 0.003, 3)                 # 아래 끝
            box(g, 'plastic_mint', 0.012, 0.0165, -0.006, 0.006, 0.006, 0.024, 0.0025, 3)                   # 재는 단추
        box(g, 'screen_lit', -0.024, 0.002, -0.0075, 0.0075, bz + 0.0138, bz + 0.0168, 0.002, 3)             # 작은 화면(머리통 위)
        box(g, 'plastic_dark', -0.0255, 0.0035, -0.009, 0.009, bz + 0.0125, bz + 0.0152, 0.002, 3)
        for sy in (-1, 1): disc(g, 'plastic_mint', (-0.004, sy * 0.0133, bz), 0.0065, (0, sy, 0), 0.0016, 0.0006, 16)   # 옆 단추
    TH = (x + 0.105, y + 0.055, ZT + 0.0138 * TS)
    MOVE['thermo'] = Matrix.Translation(TH) @ Matrix.Rotation(PI / 2, 4, 'X')                               # 쟁반에 옆으로 누워 있다
    return {'steth': [round(hx, 4), round(hy, 4), round(ZT, 4)], 'penlight': [round(v, 4) for v in PEN], 'thermo': [round(v, 4) for v in TH]}, [x, y, round(ZT, 4)]

def exam_deco():
    g = 'exam'
    # 키 재는 그림: 기린 목처럼 길쭉한 나무 판, 눈금 띠(숫자 없음)
    hx, hy = 1.7, EY1
    box(g, 'wood', hx - 0.085, hx + 0.085, hy - 0.024, hy, 0.5, 1.64, 0.02, 3)
    for (dx, z, r) in ((-0.045, 0.62, 0.028), (-0.02, 0.78, 0.034), (-0.05, 0.95, 0.026), (-0.022, 1.1, 0.036), (-0.048, 1.27, 0.03), (-0.02, 1.43, 0.034), (-0.05, 1.56, 0.024)):
        disc(g, 'wood_dark', (hx + dx, hy - 0.024, z), r, (0, -1, 0), 0.003, 0.001, 18, 1.0, 1.15)
    box(g, 'paper', hx + 0.03, hx + 0.075, hy - 0.028, hy - 0.023, 0.6, 1.6, 0.001)
    for i in range(21):
        z = 0.6 + i * 0.05; L = 0.036 if i % 2 == 0 else 0.02
        box(g, 'plush_dark' if i % 2 == 0 else 'wood_dark', hx + 0.075 - L, hx + 0.075, hy - 0.0295, hy - 0.0275, z - 0.0025 + (0.0025 if i == 0 else 0) - (0.0025 if i == 20 else 0), z + 0.0025 + (0.0025 if i == 0 else 0) - (0.0025 if i == 20 else 0), 0)
    with at(hx - 0.02, hy, 1.73, 0):                                                                       # 기린 머리
        box(g, 'wood', -0.13, 0.085, -0.024, 0.0, -0.1, 0.07, 0.05, 4); box(g, 'paint_apricot', -0.135, -0.07, -0.027, -0.022, -0.085, -0.03, 0.02, 3)
        for dx in (-0.01, 0.045): tube(g, 'wood', (dx, -0.012, 0.06), (dx + 0.008, -0.012, 0.125), 0.008, 8); ball(g, 'wood_dark', (dx + 0.008, -0.012, 0.13), 0.014)
        box(g, 'wood', 0.075, 0.125, -0.02, -0.004, 0.02, 0.055, 0.014, 3)
        disc(g, 'plush_dark', (-0.015, -0.024, 0.01), 0.011, (0, -1, 0), 0.003, 0.001, 14); disc(g, 'plush_dark', (-0.105, -0.027, -0.045), 0.005, (0, -1, 0), 0.002, 0.0008, 10)
    # 뒷벽의 구름 · 별, 액자 하나
    cloud(g, 'paper', (2.45, EY1, 2.05), 1.0, (0, -1, 0)); cloud(g, 'paper', (3.6, EY1, 2.2), 0.7, (0, -1, 0))
    for (sx, sz, r, rot) in ((2.05, 2.3, 0.05, 0.1), (2.85, 2.32, 0.04, -0.2), (3.3, 1.95, 0.05, 0.3), (2.2, 1.78, 0.035, 0.0)): star(g, 'art_c', (sx, EY1, sz), r, (0, -1, 0), 0.012, rot)
    frame_art(g, (2.6, EY1, 1.4), 0.4, 0.46, (0, -1, 0), 'paint_yellow', 'bunny')
    frame_art(g, (2.3, EY0, 1.55), 0.44, 0.5, (0, 1, 0), 'paint_mint', 'bear'); frame_art(g, (3.3, EY0, 1.6), 0.5, 0.4, (0, 1, 0), 'paint_sky', 'sun')
    # 천장에 매달린 구름 · 별 모빌
    mx, my, mz = 3.05, 3.55, 2.42
    tube(g, 'rubber_soft', (mx, my, H), (mx, my, mz), 0.002, 6); ring(g, 'wood', (mx, my, mz), 0.17, 0.008, 32, 8)
    for a in (0, 2.094, 4.189): tube(g, 'rubber_soft', (mx, my, mz + 0.14), (mx + 0.17 * math.cos(a), my + 0.17 * math.sin(a), mz), 0.0015, 5)
    for i in range(5):
        a = i * 1.2566 + 0.3; px, py = mx + 0.17 * math.cos(a), my + 0.17 * math.sin(a); L = 0.14 + 0.07 * (i % 3)
        tube(g, 'rubber_soft', (px, py, mz), (px, py, mz - L), 0.0015, 5)
        nrm = (-math.cos(a + 0.6), -math.sin(a + 0.6), 0)
        if i % 2 == 0: star(g, 'art_c' if i != 2 else 'art_a', (px + nrm[0] * -0.005, py + nrm[1] * -0.005, mz - L - 0.045), 0.05, nrm, 0.01)
        else: cloud(g, 'paper' if i == 1 else 'paint_sky', (px + nrm[0] * -0.006, py + nrm[1] * -0.006, mz - L - 0.03), 0.42, nrm, 0.012)
    cloud(g, 'paper', (mx, my - 0.006, mz - 0.2), 0.6, (0, -1, 0), 0.012); tube(g, 'rubber_soft', (mx, my, mz + 0.14), (mx, my, mz - 0.17), 0.0015, 5)
    # 손 씻는 작은 세면대(뒷벽)
    sx0, sx1, sy0 = 3.74, 4.3, EY1 - 0.4
    box(g, 'wood', sx0, sx1, sy0 + 0.02, EY1, 0.07, 0.72, 0.006); box(g, 'wood_dark', sx0 + 0.03, sx1 - 0.03, sy0 + 0.05, EY1, 0, 0.07, 0.003)
    for i in range(2):
        xa = sx0 + i * (sx1 - sx0) / 2; box(g, 'paint_sky', xa + 0.008, xa + (sx1 - sx0) / 2 - 0.008, sy0, sy0 + 0.022, 0.085, 0.71, 0.01, 3)
        ball(g, 'wood_dark', (xa + ((sx1 - sx0) / 2 - 0.05 if i == 0 else 0.05), sy0 - 0.008, 0.52), 0.013)
    box(g, 'ceramic', sx0 - 0.015, sx1 + 0.015, sy0 - 0.012, EY1, 0.72, 0.755, 0.012, 3)
    bx, by = 3.98, EY1 - 0.2
    lathe(g, 'ceramic', bx, by, [(0.09, 0.755), (0.15, 0.79), (0.168, 0.84), (0.17, 0.85), (0.16, 0.85), (0.14, 0.8), (0.08, 0.772), (0.0006, 0.77)], 32, sx=1.1, sy=0.92, cap0=False)
    sweep(g, 'metal', cat([(bx, EY1 - 0.045, 0.755), (bx, EY1 - 0.045, 0.93), (bx, EY1 - 0.07, 0.985), (bx, EY1 - 0.13, 0.985), (bx, EY1 - 0.155, 0.95)], 5), 0.011, 12)
    cyl(g, 'metal', bx, EY1 - 0.045, 0.755, 0.775, 0.024, 16); tube(g, 'metal', (bx + 0.02, EY1 - 0.045, 0.83), (bx + 0.065, EY1 - 0.045, 0.85), 0.006, 8)
    lathe(g, 'plastic_mint', 4.22, EY1 - 0.1, [(0.028, 0.755), (0.03, 0.765), (0.03, 0.85), (0.012, 0.87), (0.01, 0.89)], 16); tube(g, 'plastic_white', (4.22, EY1 - 0.1, 0.89), (4.22, EY1 - 0.14, 0.9), 0.005, 8)
    box(g, 'fabric_yellow', sx1 + 0.03, sx1 + 0.2, EY1 - 0.03, EY1 - 0.012, 0.86, 1.14, 0.008, 3); tube(g, 'wood_dark', (sx1 + 0.02, EY1 - 0.03, 1.15), (sx1 + 0.21, EY1 - 0.03, 1.15), 0.008, 8)   # 수건
    solid('sink', sx0 - 0.015, sx1 + 0.015, sy0 - 0.012, EY1)
    # 구석의 화분, 문 옆 벽의 옷걸이
    plant(g, 1.42, 1.3, 0.85); solid('plant_exam', 1.25, 1.6, 1.13, 1.47)
    box(g, 'wood', 1.9, 2.5, EY0, EY0 + 0.02, 1.05, 1.11, 0.01, 3)
    for xx in (2.0, 2.2, 2.4): tube(g, 'wood_dark', (xx, EY0 + 0.02, 1.08), (xx, EY0 + 0.07, 1.1), 0.008, 8); ball(g, 'wood_dark', (xx, EY0 + 0.075, 1.102), 0.013)
    # 발밑 둥근 깔개(스툴 아래)
    lathe(g, 'rug_b', 2.75, 2.95, [(0.0006, 0.0), (0.84, 0.0), (0.85, 0.005), (0.0006, 0.007)], 48); ring(g, 'rug', (2.75, 2.95, 0.004), 0.7, 0.006, 48, 6)

# ───────────────────────── 차례대로 짓기
room(); lamps(); street(); hall(); reception(); BOOK = bookshelf(); doors()
stool(); doc_chair(); guard_chair(); exam_desk(); cart(); TOOLS, TRAY = tools(); exam_deco()
# 약 종이: 원점 = 가운데. 접수대 위에 놓인 자리
SLIP = (-3.6, 4.22, 0.785)
box('slip', 'paper', -0.05, 0.05, -0.08, 0.08, -0.0012, 0.0012, 0.0004); box('slip', 'paint_mint', -0.05, 0.05, 0.052, 0.08, 0.0012, 0.0016, 0)
MOVE['slip'] = Matrix.Translation(SLIP) @ Matrix.Rotation(-0.12, 4, 'Z')

UV_GROUPS = ('floor', 'room', 'ceil', 'street')
def build(a):
    me = bpy.data.meshes.new(a.name); used = []
    for f in a.f:
        if f[1] not in used: used.append(f[1])
    me.from_pydata(a.v, [], [f[0] for f in a.f])
    for m in used: me.materials.append(MAT[m])
    uvl = me.uv_layers.new(name='UVMap') if a.name in UV_GROUPS else None                 # 무늬를 입힐 큰 면에만 UV 를 둔다(나머지는 점이 갈라져 파일만 커진다)
    for pi, p in enumerate(me.polygons):
        f = a.f[pi]; p.material_index = used.index(f[1]); p.use_smooth = f[2]
        if uvl is None: continue
        n = p.normal; ax = max(range(3), key=lambda k: abs(n[k]))
        for k, vi in enumerate(p.vertices):                                               # 1m = 1 로 펼친다(나무 무늬가 고르게 놓이도록)
            co = me.vertices[vi].co; uvl.data[p.loop_start + k].uv = (co.x, co.y) if ax == 2 else (co.x, co.z) if ax == 1 else (co.y, co.z)
    me.update()
    if a.name != 'leaves':
        try: me.set_sharp_from_angle(angle=math.radians(40))
        except Exception: pass
    ob = bpy.data.objects.new(a.name, me); bpy.context.scene.collection.objects.link(ob)
    return ob

tris = 0; used_mats = []
for name, a in ACC.items():
    ob = build(a); nt = sum(len(p.vertices) - 2 for p in ob.data.polygons); tris += nt; print('  group', name, nt)
    if name in MOVE: ob.matrix_world = MOVE[name]                                         # 따로 움직이는 것은 제 원점 · 제 자리로
    for f in a.f:
        if f[1] not in used_mats: used_mats.append(f[1])
missing = [n for n in MOVE if n not in ACC]
assert not missing, missing

d = DESK; b = BOARD; s = SHELF; xd = XDESK
SPOTS = {
    'room': [W0, W1, 0, D, H], 'exam': [PX1, W1, EY0, EY1],
    'door_entry': {'hinge': [DOOR['x0'], 0.0], 'w': DOOR['x1'] - DOOR['x0']},
    'door_exam': {'x': PX1 + 0.035, 'y0': XDOOR['y0'], 'y1': XDOOR['y1'], 'slide': 1.0},
    'desk': [d['x0'], d['x1'], d['y0'], d['y1'], d['h']], 'clerk': [-3.3, 5.05], 'sign': [-3.0, 4.22, 0.79], 'slip': list(SLIP),
    'chairs': [list(c) for c in CHAIRS], 'board': [b['cx'], D - 0.021, b['cz'], b['w'], b['h']],
    'shelf': [s['x0'], s['x1'], s['y0'], s['y1'], s['h']], 'book': BOOK,
    'stool': list(STOOL), 'doc_chair': list(DOC), 'guard_chair': list(GUARD), 'cart': list(CART), 'tray': TRAY, 'tray_size': [TRAY_W, TRAY_D], 'tools': TOOLS, 'tool_scale': TS,
    'exam_desk': [xd['x0'], xd['x1'], xd['y0'], xd['y1'], xd['h']], 'height_chart': [1.7, EY1 - 0.028, 0.6, 1.6],
    'sink': [3.98, EY1 - 0.2, 0.85], 'door_plate': [PX0 - 0.035, 2.8, 2.33, 0.5, 0.13],
    'lamps': LAMPS,
    'windows': [{'wall': 'front', 'y': 0.0, 'x0': WIN['x0'], 'x1': WIN['x1'], 'z0': WIN['z0'], 'z1': WIN['z1']},
                {'wall': 'right', 'x': W1, 'y0': XWIN['y0'], 'y1': XWIN['y1'], 'z0': XWIN['z0'], 'z1': XWIN['z1']}],
    'solid': SOLID, 'nodes': sorted(MOVE.keys()), 'materials': used_mats,
}
def rr(v):
    if isinstance(v, float): return round(v, 4)
    if isinstance(v, (list, tuple)): return [rr(x) for x in v]
    if isinstance(v, dict): return {k: rr(x) for k, x in v.items()}
    return v
json.dump({'spots': rr(SPOTS)}, open(os.path.join(OUT, 'clinic.json'), 'w', encoding='utf-8'), separators=(',', ':'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'clinic.glb'), export_format='GLB', export_yup=True, export_apply=True, export_animations=False)
print('CLINIC objects', len(ACC), 'tris', tris, 'glb', os.path.getsize(os.path.join(OUT, 'clinic.glb')), 'nodes', sorted(MOVE.keys()))

# ───────────────────────── 눈으로 볼 그림(--render <폴더>)
if RENDER:
    os.makedirs(RENDER, exist_ok=True); sc = bpy.context.scene
    for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try: sc.render.engine = e; break
        except Exception: pass
    sc.render.resolution_x, sc.render.resolution_y = 1280, 800
    try: sc.view_settings.view_transform = 'Standard'
    except Exception: pass
    wd = bpy.data.worlds.new('sky'); wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (0.62, 0.8, 1.0, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = 0.7; sc.world = wd
    for i, (x, y, z) in enumerate(LAMPS):
        ld = bpy.data.lights.new('L%d' % i, 'POINT'); ld.energy = 16 if z > 2.3 else 7; ld.color = (1.0, 0.93, 0.82); ld.shadow_soft_size = 0.25
        lo = bpy.data.objects.new('L%d' % i, ld); lo.location = (x, y, z - 0.28); sc.collection.objects.link(lo)
    for i, (x, y, z, e) in enumerate(((-2.5, 3.0, 2.2, 16), (-1.5, 0.9, 2.0, 10), (2.2, 2.2, 2.2, 12), (3.6, 4.2, 2.2, 9), (0.2, 5.0, 2.2, 10))):   # 벽에 튄 빛을 흉내 내는 채움 빛
        ld = bpy.data.lights.new('F%d' % i, 'POINT'); ld.energy = e; ld.shadow_soft_size = 1.2; ld.color = (1.0, 0.96, 0.9)
        try: ld.use_shadow = False
        except Exception: pass
        lo = bpy.data.objects.new('F%d' % i, ld); lo.location = (x, y, z); sc.collection.objects.link(lo)
    sd = bpy.data.lights.new('sun', 'SUN'); sd.energy = 1.6; so = bpy.data.objects.new('sun', sd); so.rotation_euler = (math.radians(55), 0, math.radians(-25)); sc.collection.objects.link(so)
    cd = bpy.data.cameras.new('cam'); cd.clip_start = 0.02; co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
    tx, ty, tz = TRAY
    SHOTS = [('a_exam', (1.45, 1.75, 1.5), (3.4, 3.4, 0.9), 20), ('b_tray', (tx - 0.12, ty - 0.5, tz + 0.42), (tx, ty, tz), 32), ('b_tray_kid', (2.75, 3.2, 1.15), (tx, ty, tz), 40),
             ('c_hall', (-2.6, 1.0, 1.6), (-0.6, 5.6, 1.0), 20), ('d_desk', (-2.2, 2.2, 1.5), (-3.5, 4.6, 0.9), 22), ('e_entry', (-1.0, 4.6, 1.6), (-2.4, 0.0, 1.0), 20),
             ('f_shelf', (-0.6, 3.6, 1.2), (0.9, 4.4, 0.5), 28), ('g_exam_back', (4.2, 1.5, 1.6), (2.0, 4.2, 0.9), 20), ('h_desk_exam', (2.6, 2.3, 1.4), (4.4, 3.2, 0.85), 26),
             ('i_door', (-0.4, 2.2, 1.5), (1.1, 2.9, 1.1), 24)]
    only = os.environ.get('SHOTS', '')
    for nm, p, l, lens in SHOTS:
        if only and nm[0] not in only: continue
        co.location = p; co.rotation_euler = (Vector(l) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = lens
        sc.render.filepath = os.path.join(RENDER, nm + '.png'); bpy.ops.render.render(write_still=True)
    print('RENDERED', RENDER)
