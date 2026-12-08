"""학교 화장실 — 화장실 안 전체 (bpy, 화면 없이 실행)
   blender -b --python special/scenes/restroom/tools/make_restroom.py -- special/scenes/restroom/assets
   (블렌더 프로그램이 없으면  pip install bpy  뒤에  python3 make_restroom.py -- <out>  도 된다)
   좌표: X 오른쪽 · Y 안쪽 · Z 위. 1 = 1m. 들어오는 쪽 벽이 Y = Y0, 창이 있는 벽이 Y = Y1.
   만드는 것
     restroom.glb   room(벽 · 천장 · 세면대 · 칸막이 …) · floor(바닥, 비침을 따로 그리려고 떼어 둠)
                    door_1~3(칸 문. 경첩 자리가 원점) 과 그 아래 ind_<n>_free · ind_<n>_busy(빈 칸 · 사용 중 표시)
     restroom.json  사람과 카메라 자리(spots)
   그리지 않는 것(설계 2장): 사람, 열린 칸의 안, 뚜껑이 열린 변기. 이 파일에는 변기도 아직 없다(관문 2에서 뚜껑이 닫힌 모습으로만).
"""
import bpy, bmesh, sys, os, math, json
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else '.')
bpy.ops.wm.read_factory_settings(use_empty=True)
SCN = bpy.context.scene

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

mat('floor_tile', '#e4e1d9', 0.3)
mat('wall_tile', '#f6f5f1', 0.18); mat('wall_tile_low', '#bfe3d8', 0.18); mat('wall_trim', '#7cc2b2', 0.2)
mat('ceiling', '#f1f0ec', 0.9); mat('led', '#ffffff', 0.4, emit='#fff7ea', estr=3.0); mat('alu', '#cdd0d3', 0.32, 0.95)
mat('chrome', '#eceef0', 0.1, 1.0); mat('steel', '#c9cdd0', 0.28, 1.0)
mat('frost', '#ffffff', 0.5, emit='#ffffff', estr=2.0); mat('sill', '#efede7', 0.25)
mat('panel', '#f4f1e8', 0.42); mat('door', '#fae7b4', 0.4); mat('edge_dark', '#8d9498', 0.5)
mat('counter', '#fbfaf6', 0.16); mat('cabinet', '#dcc29a', 0.5); mat('mirror', '#f2f5f6', 0.2, 1.0)
mat('white_plastic', '#f6f6f3', 0.3); mat('dark_plastic', '#3c4347', 0.4); mat('paper', '#fbfaf5', 0.9)
mat('soap', '#8fd0c4', 0.25); mat('pot', '#e9e2d4', 0.55); mat('leaf', '#5f9a56', 0.6); mat('leaf_b', '#7db36a', 0.6); mat('soil', '#4a3b2f', 0.95)
mat('entry', '#e3cfa6', 0.45)
mat('ind_free', '#35a868', 0.45); mat('ind_busy', '#d8503f', 0.45); mat('ind_mark', '#ffffff', 0.5)

# ───────────────────────── 덩어리
PARTS = {}
XF = [None]     # 칸은 한쪽 방향으로 지은 뒤 이 함수로 제자리에 옮긴다
def obj(verts, faces, m, group='room', keep=False):
    if XF[0]: verts = [XF[0](Vector(v)) for v in verts]
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    me.materials.append(MAT[m]); o = bpy.data.objects.new('o', me); SCN.collection.objects.link(o)
    if not keep: PARTS.setdefault(group, []).append(o)
    return o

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
def box(m, x0, x1, y0, y1, z0, z1, bevel=0.006, seg=2, group='room', M=None, keep=False):
    vs, fs = rbox_geo(abs(x1 - x0), abs(y1 - y0), abs(z1 - z0), bevel, seg)
    c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    vs = [(M @ v if M else v) + c for v in vs]
    return obj(vs, fs, m, group, keep)

def lathe(m, prof, at=(0, 0, 0), seg=20, M=None, group='room', cap0=True, cap1=True):
    """prof = [(반지름, 높이)…] 를 Z 둘레로 돌린다. M 으로 눕히고 at 으로 옮긴다."""
    vs, fs = [], []
    for r, z in prof:
        for k in range(seg): a = 2 * math.pi * k / seg; vs.append(Vector((r * math.cos(a), r * math.sin(a), z)))
    n = len(prof)
    for i in range(n - 1):
        for k in range(seg): k2 = (k + 1) % seg; fs.append((i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k))
    if cap0: fs.append(tuple(range(seg - 1, -1, -1)))
    if cap1: fs.append(tuple((n - 1) * seg + k for k in range(seg)))
    A = Vector(at); vs = [(M @ v if M else v) + A for v in vs]
    return obj(vs, fs, m, group)

def tube(m, pts, r, seg=10, group='room', smooth=6):
    """점들을 부드럽게 잇는 굽은 대롱."""
    P = [Vector(p) for p in pts]; C = []
    if len(P) > 2 and smooth:
        Q = [P[0]] + P + [P[-1]]
        for i in range(1, len(Q) - 2):
            for s in range(smooth):
                t = s / smooth; a, b, c, d = Q[i - 1], Q[i], Q[i + 1], Q[i + 2]
                C.append(0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3))
        C.append(P[-1])
    else: C = P
    vs, fs = [], []; up = None
    for i, c in enumerate(C):
        d = (C[min(i + 1, len(C) - 1)] - C[max(i - 1, 0)]).normalized()
        if up is None: up = Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))
        side = d.cross(up).normalized(); up = side.cross(d).normalized()
        for k in range(seg): a = 2 * math.pi * k / seg; vs.append(c + (side * math.cos(a) + up * math.sin(a)) * r)
    for i in range(len(C) - 1):
        for k in range(seg): k2 = (k + 1) % seg; fs.append((i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k))
    fs.append(tuple(range(seg - 1, -1, -1))); fs.append(tuple((len(C) - 1) * seg + k for k in range(seg)))
    return obj(vs, fs, m, group)

def arc_ring(m, r0, r1, a0, a1, t, at, M, n=28, group='room'):
    """납작한 고리(또는 그 일부). 눕히기 전에는 XY 평면 위에 있고 Z 로 두께가 있다."""
    vs, fs = [], []; full = abs((a1 - a0) - 2 * math.pi) < 1e-6; cnt = n if full else n + 1
    for k in range(cnt):
        a = a0 + (a1 - a0) * k / n
        for r, z in ((r0, 0), (r1, 0), (r1, t), (r0, t)): vs.append(Vector((r * math.cos(a), r * math.sin(a), z)))
    for k in range(n if full else cnt - 1):
        a = k * 4; b = ((k + 1) % cnt) * 4
        for j in range(4): fs.append((a + j, a + (j + 1) % 4, b + (j + 1) % 4, b + j))
    if not full: fs.append((0, 1, 2, 3)); fs.append(tuple((cnt - 1) * 4 + j for j in (3, 2, 1, 0)))
    A = Vector(at); vs = [(M @ v) + A for v in vs]
    return obj(vs, fs, m, group)

TO_NX = Matrix.Rotation(-math.pi / 2, 3, 'Y')   # 세운 것을 −X 쪽(복도 쪽)으로 눕힌다
TO_PX = Matrix.Rotation(math.pi / 2, 3, 'Y')    # +X 쪽으로

# ───────────────────────── 치수
X0, X1, Y0, Y1, H = -3.0, 2.4, -1.6, 5.0, 2.8
WAINS = 1.2                                   # 아래쪽 색 타일의 높이
SYF = 3.5                                     # 칸 앞면(안쪽 벽 앞에 나란히, 문이 들어오는 쪽을 본다)
SX0, SW, SN = -0.9, 1.1, 3                    # 첫 칸이 시작하는 곳, 칸 너비, 칸 수
SX, SY0 = 0.0, 0.0                            # 칸을 짓는 동안의 자리(앞면이 x = 0, 줄이 y 쪽). stall_xf 가 제자리로 옮긴다
LX1 = Y1 - SYF                                # 칸의 깊이
def stall_xf(v): return Vector((SX0 + v.y, SYF + v.x, v.z))
PZ0, PZ1 = 0.15, 2.0                          # 칸막이의 아래 · 위
WX0, WX1, WZ0, WZ1 = -2.75, -1.2, 1.1, 2.42   # 창
CT, CD = 0.70, 0.56                           # 세면대 높이 · 깊이
CY0, CY1 = 0.1, 3.3                           # 세면대가 놓인 구간
BOWLS = [0.65, 1.7, 2.75]
LAMPS = [(-1.3, -0.4), (-1.3, 2.3), (0.9, 0.5), (0.9, 2.5), (0.75, 4.3)]

def room():
    # 바닥은 한 장(위만 보이는 면)
    obj([(X0, Y0, 0), (X1, Y0, 0), (X1, Y1, 0), (X0, Y1, 0)], [(0, 1, 2, 3)], 'floor_tile', 'floor')
    obj([(X0 - 0.2, Y0 - 0.2, H), (X1 + 0.2, Y0 - 0.2, H), (X1 + 0.2, Y1 + 0.2, H), (X0 - 0.2, Y1 + 0.2, H)], [(3, 2, 1, 0)], "ceiling")
    T = 0.12
    def wall(x0, x1, y0, y1):
        box('wall_tile_low', x0, x1, y0, y1, 0, WAINS, 0)
        box('wall_tile', x0, x1, y0, y1, WAINS + 0.03, H, 0)
    wall(X0 - T, X0, Y0 - T, Y1 + T); wall(X1, X1 + T, Y0 - T, Y1 + T); wall(X0, X1, Y0 - T, Y0)
    # 색 타일 위의 가는 띠
    for (x0, x1, y0, y1) in ((X0 - T, X0 + 0.006, Y0, Y1), (X1 - 0.006, X1 + T, Y0, Y1), (X0, X1, Y0 - T, Y0 + 0.006)):
        box('wall_trim', x0, x1, y0, y1, WAINS, WAINS + 0.03, 0.004)
    # 창이 있는 벽: 창 둘레를 네 조각으로
    box('wall_tile_low', X0, X1, Y1, Y1 + T, 0, WZ0, 0)
    box('wall_tile', X0, WX0, Y1, Y1 + T, WZ0, H, 0); box('wall_tile', WX1, X1, Y1, Y1 + T, WZ0, H, 0); box('wall_tile', WX0, WX1, Y1, Y1 + T, WZ1, H, 0)
    box('wall_trim', X0, WX0 - 0.06, Y1 - 0.006, Y1 + T, WAINS, WAINS + 0.03, 0.004); box('wall_trim', WX1 + 0.06, X1, Y1 - 0.006, Y1 + T, WAINS, WAINS + 0.03, 0.004)
    # 창틀 · 창살 · 젖빛 유리 · 창턱
    f = 0.045
    for (a, b, c, d) in ((WX0, WX1, WZ0, WZ0 + f), (WX0, WX1, WZ1 - f, WZ1), (WX0, WX0 + f, WZ0, WZ1), (WX1 - f, WX1, WZ0, WZ1)):
        box('alu', a, b, Y1 + 0.02, Y1 + 0.09, c, d, 0.005)
    for x in ((WX0 + WX1) / 2,): box('alu', x - 0.02, x + 0.02, Y1 + 0.025, Y1 + 0.085, WZ0, WZ1, 0.004)
    obj([(WX0, Y1 + 0.06, WZ0), (WX1, Y1 + 0.06, WZ0), (WX1, Y1 + 0.06, WZ1), (WX0, Y1 + 0.06, WZ1)], [(0, 1, 2, 3)], 'frost', 'frost')
    box('sill', WX0 - 0.08, WX1 + 0.08, Y1 - 0.1, Y1 + 0.06, WZ0 - 0.04, WZ0, 0.012)
    # 들어오는 문(복도 쪽 벽): 문틀 · 문짝 · 손잡이
    dx0, dx1 = 0.55, 1.5
    for (p0, p1, q0, q1) in ((dx0 - 0.06, dx0, 0, 2.11), (dx1, dx1 + 0.06, 0, 2.11), (dx0 - 0.06, dx1 + 0.06, 2.05, 2.11)): box('alu', p0, p1, Y0 - 0.01, Y0 + 0.035, q0, q1, 0.005)
    box('entry', dx0 + 0.004, dx1 - 0.004, Y0 - 0.01, Y0 + 0.022, 0.006, 2.046, 0.006)
    box('steel', dx0 + 0.02, dx1 - 0.02, Y0 + 0.02, Y0 + 0.026, 0.01, 0.26, 0.003)
    tube('chrome', [(dx0 + 0.1, Y0 + 0.022, 0.92), (dx0 + 0.1, Y0 + 0.075, 0.92), (dx0 + 0.1, Y0 + 0.075, 1.2), (dx0 + 0.1, Y0 + 0.022, 1.2)], 0.011, 10, smooth=5)
    # 천장 조명 판
    for (x, y) in LAMPS:
        box('alu', x - 0.33, x + 0.33, y - 0.33, y + 0.33, H - 0.022, H + 0.01, 0.004)
        box('led', x - 0.3, x + 0.3, y - 0.3, y + 0.3, H - 0.026, H, 0.003)
    # 바닥 물 빠지는 곳
    lathe('steel', [(0.075, 0), (0.075, 0.004), (0.06, 0.006), (0.0, 0.006)], (-0.7, 2.7, 0), 28, cap1=False)
    for r in (0.02, 0.036, 0.052): arc_ring('edge_dark', r - 0.004, r + 0.004, 0, 2 * math.pi, 0.0015, (-0.7, 2.7, 0.006), Matrix.Identity(3), 28)

# ───────────────────────── 칸
def stalls():
    X1 = LX1; XF[0] = stall_xf
    ye = SY0 + SW * SN; t = 0.03; DW = 0.70; PW = (SW - DW) / 2
    # 칸 사이 벽과 양 끝 벽
    for k in range(SN + 1):
        y = SY0 + SW * k
        box('panel', SX, X1, y - t / 2, y + t / 2, PZ0, PZ1, 0.006)
        box('alu', X1 - 0.03, X1, y - 0.03, y + 0.03, PZ0, PZ1, 0.004)       # 벽에 붙는 쇠
    # 앞면 기둥 판: 문과 문 사이
    posts = [(SY0 - t / 2, SY0 + PW)] + [(SY0 + SW * k - PW, SY0 + SW * k + PW) for k in range(1, SN)] + [(ye - PW, ye + t / 2)]
    for (a, b) in posts:
        box('panel', SX, SX + t, a, b, PZ0, PZ1, 0.006)
        c = (a + b) / 2
        lathe('steel', [(0.045, 0), (0.045, 0.008), (0.02, 0.014), (0.02, PZ0 + 0.01)], (SX + t / 2, c, 0), 16)
    # 위를 잡아 주는 가로대
    box('alu', SX - 0.012, SX + t + 0.012, SY0 - 0.03, ye + 0.03, PZ1, PZ1 + 0.055, 0.006)
    # 문
    for k in range(SN):
        g = 'door_%d' % (k + 1); y0 = SY0 + SW * k + PW + 0.005; y1 = y0 + DW - 0.01; x0, x1 = SX + 0.003, SX + 0.028
        box('door', x0, x1, y0, y1, PZ0 + 0.02, PZ1 - 0.02, 0.006, group=g)
        # 경첩(안쪽 가장자리, 먼 쪽)
        for z in (0.42, 1.72): lathe('steel', [(0.011, -0.05), (0.011, 0.05)], (SX - 0.006, y1 + 0.006, z), 10, group=g)
        # 손잡이
        hy = y0 + 0.085
        tube('chrome', [(x0, hy, 0.86), (x0 - 0.045, hy, 0.86), (x0 - 0.045, hy, 1.0), (x0, hy, 1.0)], 0.009, 10, g, smooth=5)
        # 잠금 표시: 크고 둥근 판. 색과 모양이 함께 바뀐다(빈 칸 = 초록 · 열린 고리 / 사용 중 = 빨강 · 닫힌 고리)
        c = (x0, y0 + 0.115, 1.2)
        lathe('chrome', [(0.092, 0), (0.092, 0.006), (0.084, 0.011), (0.0, 0.011)], c, 32, TO_NX, g, cap1=False)
        for kind, m in (('free', 'ind_free'), ('busy', 'ind_busy')):
            gi = 'ind_%d_%s' % (k + 1, kind); ci = (x0 - 0.011, c[1], c[2])
            lathe(m, [(0.078, 0), (0.078, 0.003), (0.0, 0.003)], ci, 32, TO_NX, gi, cap1=False)
            cm = (ci[0] - 0.003, ci[1], ci[2])
            if kind == 'busy': arc_ring('ind_mark', 0.03, 0.05, 0, 2 * math.pi, 0.002, cm, TO_NX, 32, gi)
            else: arc_ring('ind_mark', 0.03, 0.05, math.radians(35), math.radians(325), 0.002, cm, TO_NX, 28, gi)
    XF[0] = None

# ───────────────────────── 세면대 · 거울
def basins():
    xw = X0; xf = X0 + CD
    slab = box('counter', xw, xf, CY0, CY1, CT - 0.17, CT, 0.014, 3, keep=True)
    cutters = []
    for y in BOWLS:
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=36, v_segments=18, radius=1.0)
        for v in bm.verts: v.co.x *= 0.185; v.co.y *= 0.25; v.co.z *= 0.155
        me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free()
        c = bpy.data.objects.new('c', me); c.location = (xw + 0.31, y, CT + 0.035); SCN.collection.objects.link(c); cutters.append(c)
        md = slab.modifiers.new('b', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = c; md.solver = 'EXACT'
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(slab.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    slab.modifiers.clear(); slab.data = me; PARTS['room'].append(slab)
    for c in cutters: bpy.data.objects.remove(c)
    # 벽 쪽 턱
    box('counter', xw, xw + 0.03, CY0, CY1, CT, CT + 0.09, 0.008)
    # 아래 장: 나무 빛 문짝 여섯
    n = 6; w = (CY1 - CY0 - 0.04) / n
    box('cabinet', xw, xf - 0.07, CY0 + 0.02, CY1 - 0.02, 0.1, CT - 0.17, 0.004)
    for i in range(n):
        a = CY0 + 0.02 + w * i
        box('cabinet', xf - 0.075, xf - 0.055, a + 0.004, a + w - 0.004, 0.104, CT - 0.176, 0.004)
        hy = a + (w - 0.05 if i % 2 == 0 else 0.05)
        box('steel', xf - 0.056, xf - 0.044, hy - 0.006, hy + 0.006, 0.36, 0.46, 0.004)
    for i, y in enumerate(BOWLS):
        # 물 빠지는 곳
        lathe('chrome', [(0.024, 0), (0.024, 0.004), (0.018, 0.006), (0.0, 0.004)], (xw + 0.31, y, CT + 0.035 - 0.155 - 0.001), 18, cap1=False)
        # 수도꼭지: 밑동, 굽은 목, 물 나오는 끝, 위의 손잡이
        fx = xw + 0.075
        lathe('chrome', [(0.03, 0), (0.03, 0.006), (0.022, 0.012), (0.021, 0.085), (0.017, 0.092)], (fx, y, CT), 20)
        tube('chrome', [(fx, y, CT + 0.085), (fx, y, CT + 0.2), (fx + 0.05, y, CT + 0.265), (fx + 0.13, y, CT + 0.265), (fx + 0.175, y, CT + 0.215), (fx + 0.18, y, CT + 0.17)], 0.0125, 12)
        lathe('steel', [(0.0145, 0), (0.0145, 0.02), (0.011, 0.022)], (fx + 0.18, y, CT + 0.172), 12, Matrix.Rotation(math.pi, 3, 'X'))
        tube('chrome', [(fx, y + 0.02, CT + 0.06), (fx, y + 0.05, CT + 0.07), (fx + 0.01, y + 0.095, CT + 0.105)], 0.0075, 8, smooth=4)
        # 비누(눌러 쓰는 병)
        if i < 2:
            sy = (BOWLS[i] + BOWLS[i + 1]) / 2; sx = xw + 0.12
            lathe('soap', [(0.03, 0), (0.036, 0.006), (0.036, 0.1), (0.03, 0.118), (0.013, 0.126)], (sx, sy, CT), 20)
            lathe('white_plastic', [(0.014, 0.124), (0.014, 0.142), (0.006, 0.146), (0.006, 0.172), (0.016, 0.174), (0.016, 0.184), (0.0, 0.186)], (sx, sy, CT), 14, cap1=False)
            tube('white_plastic', [(sx, sy, CT + 0.178), (sx + 0.04, sy, CT + 0.178), (sx + 0.048, sy, CT + 0.168)], 0.005, 8, smooth=3)
    # 거울: 얇은 테. 흐릿하게만 비친다(재질에서 정한다)
    my0, my1, mz0, mz1 = CY0 + 0.1, CY1 - 0.1, 0.98, 1.9
    box('alu', xw, xw + 0.022, my0 - 0.02, my1 + 0.02, mz0 - 0.02, mz1 + 0.02, 0.006)
    obj([(xw + 0.0235, my0, mz0), (xw + 0.0235, my1, mz0), (xw + 0.0235, my1, mz1), (xw + 0.0235, my0, mz1)], [(0, 1, 2, 3)], 'mirror', 'mirror')
    # 종이 수건 통
    ty = 3.85
    box('white_plastic', xw, xw + 0.11, ty - 0.14, ty + 0.14, 1.02, 1.4, 0.022, 3)
    box('dark_plastic', xw + 0.02, xw + 0.095, ty - 0.1, ty + 0.1, 1.012, 1.03, 0.004)
    obj([(xw + 0.045, ty - 0.085, 1.03), (xw + 0.045, ty + 0.085, 1.03), (xw + 0.06, ty + 0.085, 0.975), (xw + 0.06, ty - 0.085, 0.975), (xw + 0.085, ty - 0.085, 0.935), (xw + 0.085, ty + 0.085, 0.935)], [(0, 1, 2, 3), (3, 2, 5, 4)], 'paper')
    # 손 말리는 기계
    dy = 4.45
    box('white_plastic', xw, xw + 0.17, dy - 0.13, dy + 0.13, 0.98, 1.28, 0.05, 4)
    lathe('steel', [(0.045, 0), (0.04, 0.035), (0.03, 0.04)], (xw + 0.105, dy, 0.985), 18, Matrix.Rotation(math.pi, 3, 'X'))
    lathe('dark_plastic', [(0.022, 0), (0.022, 0.004), (0.0, 0.004)], (xw + 0.17, dy, 1.17), 16, TO_PX, cap1=False)
    # 휴지통
    lathe('steel', [(0.13, 0), (0.14, 0.01), (0.15, 0.5), (0.145, 0.52), (0.11, 0.56), (0.0, 0.57)], (xw + 0.22, ty, 0), 28, cap1=False)
    # 창턱의 작은 화분
    px, py, pz = -1.5, Y1 - 0.03, WZ0
    lathe('pot', [(0.05, 0), (0.07, 0.11), (0.075, 0.12), (0.066, 0.12), (0.06, 0.108)], (px, py, pz), 20, cap1=False)
    lathe('soil', [(0.062, 0.1), (0.0, 0.104)], (px, py, pz), 16, cap0=False, cap1=False)
    import random; rnd = random.Random(8)
    for i in range(11):
        a = i * 2.4 + rnd.random() * 0.4; L = 0.16 + rnd.random() * 0.12; lean = 0.25 + rnd.random() * 0.5; wd = 0.018 + rnd.random() * 0.008
        d = Vector((math.cos(a), math.sin(a) * 0.6, 0)); s = Vector((-d.y, d.x, 0)).normalized(); vs = []; n = 6
        for j in range(n + 1):
            t = j / n; c = Vector((px, py, pz + 0.1)) + d * (0.02 + lean * L * t * t) + Vector((0, 0, L * (t - 0.25 * t * t)))
            ww = wd * math.sin(math.pi * (0.12 + 0.88 * t)) * (1.15 - 0.3 * t); vs += [c - s * ww, c + d * 0.004 * (1 - t), c + s * ww]
        fs = [];
        for j in range(n): b = j * 3; fs += [(b, b + 1, b + 4, b + 3), (b + 1, b + 2, b + 5, b + 4)]
        obj(vs, fs, 'leaf' if i % 3 else 'leaf_b')

# ───────────────────────── 짓기
room(); stalls(); basins()

def join(group):
    """같은 묶음의 조각을 한 덩어리로. 재질은 그대로 남는다."""
    parts = PARTS[group]; bm = bmesh.new(); mats = []
    for o in parts:
        m = o.data.materials[0]
        if m not in mats: mats.append(m)
        n0 = len(bm.faces); bm.from_mesh(o.data); bm.faces.ensure_lookup_table()
        for f in bm.faces[n0:]: f.material_index = mats.index(m)
    # 겉 무늬 자리(UV): 1m 가 한 칸. 면이 보는 쪽에 따라 펼친다
    uv = bm.loops.layers.uv.new('UVMap')
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            p = l.vert.co; l[uv].uv = (p.x, p.y) if ax == 2 else (p.y, p.z) if ax == 0 else (p.x, p.z)
        f.smooth = True
    me = bpy.data.meshes.new(group); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    me.set_sharp_from_angle(angle=math.radians(38))
    for o in parts: bpy.data.objects.remove(o)
    o = bpy.data.objects.new(group, me); SCN.collection.objects.link(o); return o

OBJ = {g: join(g) for g in list(PARTS)}
# 문은 경첩 자리를 원점으로(뒤 관문에서 문을 돌려 연다). 표시는 문에 딸린다
tris = 0
for k in range(SN):
    d = OBJ['door_%d' % (k + 1)]; hinge = stall_xf(Vector((SX + 0.003, SY0 + SW * k + (SW - 0.70) / 2 + 0.70 - 0.005, 0)))
    for o in (d, OBJ['ind_%d_free' % (k + 1)], OBJ['ind_%d_busy' % (k + 1)]):
        for v in o.data.vertices: v.co -= hinge
    d.location = hinge
    for kind in ('free', 'busy'): OBJ['ind_%d_%s' % (k + 1, kind)].parent = d
for o in OBJ.values(): o.data.calc_loop_triangles(); tris += len(o.data.loop_triangles)

SPOTS = {
    'room': [X0, X1, Y0, Y1, H],
    'kid': [-0.75, 1.0, 0.12], 'cam': [0.2, -1.35, 1.62], 'cam_look': [-0.05, 3.5, 1.0],
    'stall_front': SYF, 'stall_x0': SX0, 'counter': [X0 + CD, CY0, CY1], 'towel': 3.85, 'dryer': 4.45,
    'stalls': [[SX0 + SW * (k + 0.5), SYF] for k in range(SN)], 'bowls': [[X0 + 0.31, y] for y in BOWLS],
    'window': [WX0, WX1, WZ0, WZ1], 'lamps': [list(l) for l in LAMPS],
    'mirror': [X0 + 0.0235, CY0 + 0.1, CY1 - 0.1, 0.98, 1.9],
}
os.makedirs(OUT, exist_ok=True)
json.dump({'spots': SPOTS}, open(os.path.join(OUT, 'restroom.json'), 'w'), separators=(',', ':'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'restroom.glb'), export_format='GLB', export_yup=True, export_apply=True, export_animations=False)
print('RESTROOM objects', len(OBJ), 'tris', tris, 'glb', os.path.getsize(os.path.join(OUT, 'restroom.glb')))
