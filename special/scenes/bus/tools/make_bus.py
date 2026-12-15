"""버스 타고 가기 — 시내버스 한 대 · 정류장 기둥 · 긴 의자 · 귀마개 (bpy, 화면 없이 실행)
   blender -b --python special/scenes/bus/tools/make_bus.py -- special/scenes/bus/assets [--render <그림 폴더>]
   좌표(버스 기준): +X 버스 앞(가는 쪽) · +Y 왼쪽(기사 쪽) · −Y 오른쪽(문 쪽) · +Z 위. 원점 = 버스 가운데 아래의 길 면(z = 0).
   만드는 것
     bus.glb    bus(빈 노드) 아래에 몸(bus_body) · 안(bus_in) · 유리(bus_windows) + 따로 움직이는 노드
                (door_f_a/b · door_r_a/b · bus_wheel0~3 · card_reader · card_lamp · bell · bell_lamp · strip_panel · plate_front/side/rear)
                맨 위 노드 stop_pole(아래에 stop_sign) · stop_bench · earmuff
     bus.json   치수 · 문 · 자리 · 못 지나가는 네모(solid)
   새로 만든 모양이다(상표 · 글자 · 광고판 없음). 번호판 · 노선 띠 · 정류장 표지의 그림은 코드가 그린다(UV 0~1).
"""
import bpy, bmesh, sys, os, math, json
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RENDER = None
if '--render' in argv:
    i = argv.index('--render'); RENDER = os.path.abspath(argv[i + 1]); argv = argv[:i] + argv[i + 2:]
OUT = os.path.abspath(argv[0] if argv else '.')
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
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
        for k, v in (('blend_method', 'BLEND'), ('surface_render_method', 'BLENDED'), ('use_transparent_shadow', True)):
            try: setattr(m, k, v)
            except Exception: pass
    MAT[name] = m; return m

mat('bus_paint', '#3fae5a', 0.3, 0.25); mat('bus_paint2', '#f6f2e6', 0.32, 0.15); mat('bus_black', '#1b1e21', 0.45, 0.2); mat('bus_rubber', '#17181a', 0.88)
mat('bus_rim', '#d3d7da', 0.25, 0.95); mat('bus_glass', '#dff1f4', 0.04, alpha=0.25)
mat('bus_wall_in', '#f6efdf', 0.7); mat('bus_ceiling', '#fcfaf3', 0.75); mat('bus_floor', '#8c9399', 0.85); mat('bus_step_edge', '#f5c72e', 0.6)
mat('bus_seat', '#2f9aa8', 0.95); mat('bus_seat_shell', '#d9dde0', 0.45); mat('bus_pole', '#f4c430', 0.35, 0.1); mat('bus_steel', '#c9ced2', 0.28, 0.9)
mat('bus_light', '#ffffff', 0.4, emit='#fff6e2', estr=1.0); mat('bus_head', '#f8f5ea', 0.12, emit='#fff4dc', estr=0.4); mat('bus_tail', '#a02420', 0.2, emit='#c82a22', estr=0.3)
mat('bell_body', '#ec5a2c', 0.4); mat('bell_lamp', '#d8c8bc', 0.25, emit='#ff5a2a', estr=0.0)
mat('card_body', '#2f3d4c', 0.4); mat('card_lamp', '#7f948a', 0.3, emit='#5fd08a', estr=0.0)
mat('plate', '#f4f4f0', 0.6); mat('strip_panel', '#f7f7f2', 0.6); mat('dash', '#3a4046', 0.6)
mat('stop_sign', '#f7f7f2', 0.6); mat('stop_steel', '#b9c0c5', 0.32, 0.85); mat('stop_box', '#2f8f86', 0.4, 0.2); mat('stop_panel', '#f1ede2', 0.7)
mat('bench_wood', '#c79a66', 0.6)
mat('ear_cup', '#7fb6e8', 0.5); mat('ear_pad', '#4a7fb8', 0.9); mat('ear_band', '#9cc8ee', 0.5)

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

# ───────────────────────── 버스의 치수
L2, W2 = 4.7, 1.25                    # 반 길이 · 반 너비
RF, RB = 0.38, 0.30                   # 앞 · 뒤 모서리의 둥글기(위에서 본 모양)
XA1, XB0 = L2 - RF, -L2 + RB          # 옆면의 곧은 구간
FLOOR, STEP, CEIL = 0.40, 0.26, 2.72
WALL = 0.06                           # 벽 두께
WR, TW = 0.48, 0.14                   # 바퀴 반지름 · 타이어 반 너비
AX_F, AX_R = 2.75, -2.55
RA = 0.535                            # 바퀴 집의 반지름
WHEEL_Y = W2 - 0.03 - TW
DOORS = {'f': (3.35, 4.30), 'r': (-0.90, 0.30)}
WIN_L = [(-4.30, -3.10), (-3.00, -1.55), (-1.45, 0.00), (0.10, 1.53), (1.63, 3.07), (3.17, 4.26)]
WIN_R = [(-4.30, -3.10), (-3.00, -1.00), (0.40, 1.53), (1.63, 3.25)]
SEAT_TOP = FLOOR + 0.44
HOUSE_TOP = WR + RA + 0.015           # 바퀴 집 덮개의 위(안쪽)
HOUSE_Y = 0.88

# 옆모습(높이, 안으로 들어간 만큼)
ZR = [(0.24, 0.02), (0.26, 0.012), (0.40, 0), (0.66, 0), (0.92, 0), (1.025, 0), (1.10, 0), (1.15, 0), (2.25, 0), (2.35, 0), (2.40, 0), (2.62, 0)]
RR = 0.24
for k in range(1, 6): a = PI / 2 * k / 5; ZR.append((2.62 + RR * math.sin(a), RR * (1 - math.cos(a))))
J026, J040, J240 = 1, 2, 10
NZ = len(ZR)

# 위에서 본 테두리(왼쪽 반: 뒤 가운데 → 앞 가운데)
st = {XB0, XA1, -4.36}
for a, b in WIN_L + WIN_R + list(DOORS.values()): st.add(a); st.add(b)
for xc in (AX_F, AX_R):
    for d in (RA, RA - 0.004): st.add(round(xc - d, 5)); st.add(round(xc + d, 5))
    for k in range(1, 16): st.add(round(xc + RA * math.cos(PI * k / 16), 5))
xs = sorted(st); XS = [xs[0]]
for x in xs[1:]:
    if x - XS[-1] > 1e-4: XS.append(x)
NARC = 7
HP = []; HT = []
for y in (0.0, 0.4, 0.9): HP.append((-L2, y, -1.0, 0.0)); HT.append(('B', 0))
for k in range(NARC):
    a = PI - PI / 2 * k / NARC; HP.append((XB0 + RB * math.cos(a), W2 - RB + RB * math.sin(a), math.cos(a), math.sin(a))); HT.append(('BC', k))
for x in XS[:-1]: HP.append((x, W2, 0.0, 1.0)); HT.append(('S', 0))
for k in range(NARC):
    a = PI / 2 - PI / 2 * k / NARC; HP.append((XA1 + RF * math.cos(a), W2 - RF + RF * math.sin(a), math.cos(a), math.sin(a))); HT.append(('FC', k))
for y in (W2 - RF, 0.75): HP.append((L2, y, 1.0, 0.0)); HT.append(('F', 0))
HP.append((L2, 0.0, 1.0, 0.0))
NH = len(HP) - 1
RING = HP[:] + [(p[0], -p[1], p[2], -p[3]) for p in HP[NH - 1:0:-1]]
N = len(RING)
SEG = []
for i in range(N):
    kind, k = HT[i] if i < NH else HT[2 * NH - i - 1]
    a, b = RING[i], RING[(i + 1) % N]
    SEG.append((kind, k, 1 if i < NH else -1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2))

def rake(x, z):
    """앞 얼굴은 위로 갈수록 살짝 뒤로 눕고, 아래는 조금 안으로 말린다."""
    if x <= XA1: return 0.0
    return -sstep((x - XA1) / RF) * (0.07 * max(0.0, z - 1.04) + 0.05 * max(0.0, 0.66 - z))
def fx(z): return L2 + rake(L2, z)
def archz(x, z):
    if z > 1.024: return z
    for xc in (AX_F, AX_R):
        dx = abs(x - xc)
        if dx < RA - 1e-6: z = max(z, WR + math.sqrt(RA * RA - dx * dx))
    return z
def P(i, z, d=0.0, outer=True):
    x, y, nx, ny = RING[i % N]
    px, py = x - nx * d, y - ny * d
    if outer and abs(abs(y) - W2) < 1e-9 and XB0 - 1e-6 <= x <= XA1 + 1e-6: z = archz(px, z)
    return Vector((px + rake(px, z), py, z))
def Pin(i, z): return P(i, z, WALL, False)

def cls(i, j):
    zc = (ZR[j][0] + ZR[j + 1][0]) / 2; kind, k, side, xm, ym = SEG[i % N]
    if zc > 2.62: return 'bus_paint2'
    if zc < 0.26: return 'bus_paint'
    if kind == 'S':
        if side < 0 and zc < 2.35:
            for a, b in DOORS.values():
                if a < xm < b: return 'HOLE'
        if zc < 1.025: return 'bus_paint'
        if zc < 1.10: return 'bus_paint2'
        if zc > 2.40 or xm < -4.36: return 'bus_paint'
        if 1.15 < zc < 2.35:
            for a, b in (WIN_L if side > 0 else WIN_R):
                if a < xm < b: return 'GLASS'
        return 'bus_black'
    if zc < 1.025: return 'bus_paint'
    if zc < 1.10: return 'bus_paint2'
    if kind == 'BC': return 'bus_paint'
    if kind == 'B':
        if zc < 1.10: return 'bus_paint'
        return 'GLASS' if (1.15 < zc < 2.25 and abs(ym) < 0.9) else 'bus_black'
    if zc > 2.25 or (kind == 'FC' and k == 0): return 'bus_black'
    return 'GLASS'

# ───────────────────────── 몸 껍데기 · 안벽 · 창
def shell():
    g, gi, gw = 'bus_body', 'bus_in', 'bus_windows'
    for i in range(N):
        nx, ny = RING[i][2] + RING[(i + 1) % N][2], RING[i][3] + RING[(i + 1) % N][3]
        for j in range(NZ - 1):
            m = cls(i, j)
            (z0, d0), (z1, d1) = ZR[j], ZR[j + 1]
            if m != 'HOLE':
                q = [P(i, z0, d0), P(i + 1, z0, d0), P(i + 1, z1, d1), P(i, z1, d1)]
                face(gw if m == 'GLASS' else g, 'bus_glass' if m == 'GLASS' else m, q, (nx, ny, 0.4 if j > J240 else 0.0), True)
            if j < J040 or j > J240: continue
            zi1 = CEIL if j == J240 else z1
            if SEG[i][0] == 'S' and z1 < 1.03 and any(abs(SEG[i][3] - xc) < RA for xc in (AX_F, AX_R)): continue      # 바퀴 집 자리(안에서는 덮개가 가린다)
            if m not in ('HOLE', 'GLASS') or j == J240:
                face(gi, 'bus_wall_in', [Pin(i, z0), Pin(i + 1, z0), Pin(i + 1, zi1), Pin(i, zi1)], (-nx, -ny, 0), True)
    # 창 · 문 구멍의 옆구리(바깥 껍데기와 안벽을 잇는다)
    for i in range(N):
        for j in range(J026, J240):
            if cls(i, j) not in ('HOLE', 'GLASS'): continue
            z0, z1 = ZR[j][0], ZR[j + 1][0]
            c = (P(i, z0) + P(i + 1, z1)) / 2
            for (ii, jj, e) in (((i - 1) % N, j, [(i, z0), (i, z1)]), ((i + 1) % N, j, [(i + 1, z0), (i + 1, z1)]), (i, j - 1, [(i, z0), (i + 1, z0)]), (i, j + 1, [(i, z1), (i + 1, z1)])):
                if cls(ii, jj) in ('HOLE', 'GLASS'): continue
                a, b = e; q = [P(a[0], a[1]), P(b[0], b[1]), Pin(b[0], b[1]), Pin(a[0], a[1])]
                face(g, 'bus_black', q, c - (q[0] + q[1]) / 2)
    # 지붕 · 바닥 밑
    for (zz, dd, m, up, crown) in ((ZR[-1][0], ZR[-1][1], 'bus_paint2', 1, 0.045), (ZR[0][0], ZR[0][1], 'bus_black', -1, 0.0)):
        NS = 6
        def pt(i, s):
            a, b = P(i, zz, dd, False), P((N - i) % N, zz, dd, False); u = s / NS
            p = a.lerp(b, u); p.z += crown * (1 - (2 * u - 1) ** 2) * min(1.0, abs(a.y) / 0.6); return p
        for i in range(NH):
            for s in range(NS): face(g, m, [pt(i, s), pt(i + 1, s), pt(i + 1, s + 1), pt(i, s + 1)], (0, 0, up), True)
    # 바닥(문 안쪽 낮은 발판 자리를 뺀다) · 천장
    fl = []; skip = None
    for i in range(N):
        x, y = RING[i][0], RING[i][1]; p = Pin(i, FLOOR)
        if abs(y + W2) < 1e-9 and XB0 - 1e-6 <= x <= XA1 + 1e-6:
            if skip is None:
                for a, b in DOORS.values():
                    if abs(x - b) < 1e-6: fl += [(b, p.y, FLOOR), (b, -0.83, FLOOR)]; skip = a
                if skip is None: fl.append(p)
            elif abs(x - skip) < 1e-6: fl += [(skip, -0.83, FLOOR), (skip, p.y, FLOOR)]; skip = None
        else: fl.append(p)
    face(gi, 'bus_floor', fl, (0, 0, 1))
    face(gi, 'bus_ceiling', [Pin(i, CEIL) for i in range(N)], (0, 0, -1))
    yi = -(W2 - WALL)
    for a, b in DOORS.values():
        face(gi, 'bus_floor', [(a, -W2 + 0.01, STEP), (b, -W2 + 0.01, STEP), (b, -0.83, STEP), (a, -0.83, STEP)], (0, 0, 1))
        face(gi, 'bus_floor', [(a, -0.83, STEP), (b, -0.83, STEP), (b, -0.83, FLOOR), (a, -0.83, FLOOR)], (0, -1, 0))
        face(gi, 'bus_floor', [(a, yi, STEP), (a, -0.83, STEP), (a, -0.83, FLOOR), (a, yi, FLOOR)], (1, 0, 0))
        face(gi, 'bus_floor', [(b, yi, STEP), (b, -0.83, STEP), (b, -0.83, FLOOR), (b, yi, FLOOR)], (-1, 0, 0))
        box(gi, 'bus_step_edge', a + 0.004, b - 0.004, -W2 + 0.004, -W2 + 0.085, STEP - 0.004, STEP + 0.006, 0.003, 1)      # 발판 끝의 노란 띠
        box(gi, 'bus_step_edge', a + 0.004, b - 0.004, -0.838, -0.775, FLOOR - 0.035, FLOOR + 0.004, 0.003, 1)            # 윗바닥 끝의 노란 띠
        for x in (a - 0.012, b + 0.012): box(g, 'bus_rubber', x - 0.012, x + 0.012, -W2 - 0.006, -W2 + 0.01, 0.27, 2.36, 0.004, 1)   # 문 둘레 고무
        box(g, 'bus_rubber', a - 0.024, b + 0.024, -W2 - 0.006, -W2 + 0.01, 2.35, 2.374, 0.004, 1)
    # 천장의 긴 불 두 줄
    for y in (-0.5, 0.5):
        box(gi, 'bus_steel', -4.25, 3.65, y - 0.075, y + 0.075, CEIL - 0.012, CEIL + 0.002, 0.004, 1)
        box(gi, 'bus_light', -4.2, 3.6, y - 0.055, y + 0.055, CEIL - 0.022, CEIL - 0.008, 0.005, 1)

def band(g, m, idx, z0, z1, off):
    """테두리를 따라 두른 띠(범퍼)."""
    for a, b in zip(idx, idx[1:]):
        o = [P(a, z0, -off, False), P(b, z0, -off, False), P(b, z1, -off, False), P(a, z1, -off, False)]
        q = [P(a, z0, 0.03, False), P(b, z0, 0.03, False), P(b, z1, 0.03, False), P(a, z1, 0.03, False)]
        n = (RING[a % N][2], RING[a % N][3], 0)
        face(g, m, o, n, True); face(g, m, [o[3], o[2], q[2], q[3]], (0, 0, 1)); face(g, m, [o[0], o[1], q[1], q[0]], (0, 0, -1))
    for a, sgn in ((idx[0], 1), (idx[-1], -1)):
        face(g, m, [P(a, z0, -off, False), P(a, z1, -off, False), P(a, z1, 0.03, False), P(a, z0, 0.03, False)])

def arches():
    g = 'bus_body'
    for xc in (AX_F, AX_R):
        pts = [(x, archz(x, 0.3)) for x in XS if xc - RA - 1e-6 <= x <= xc + RA + 1e-6]
        pts[0] = (pts[0][0], WR); pts[-1] = (pts[-1][0], WR)
        pts = [(xc - RA, 0.24)] + pts + [(xc + RA, 0.24)]
        for sy in (-1, 1):
            for (xa, za), (xb, zb) in zip(pts, pts[1:]):
                face(g, 'bus_black', [(xa, sy * W2, za), (xb, sy * W2, zb), (xb, sy * HOUSE_Y, zb), (xa, sy * HOUSE_Y, za)], (xc - (xa + xb) / 2, 0, WR - (za + zb) / 2 - 0.2), True)
            face(g, 'bus_black', [(x, sy * HOUSE_Y, z) for x, z in pts], (0, sy, 0))
            sweep(g, 'bus_black', [(x, sy * (W2 + 0.004), z) for x, z in pts[1:-1]], 0.017, 6)       # 바퀴 집 테두리
        # 안쪽 덮개(자리 밑 · 문 옆에 솟은 상자)
        for sy in (-1, 1):
            xa, xb, ya, yb, zt = xc - RA - 0.03, xc + RA + 0.03, sy * (HOUSE_Y - 0.02), sy * (W2 - WALL), HOUSE_TOP      # 안에서만 보이는 껍데기(밖에서는 검은 바퀴 집이 보인다)
            bv = 0.03; yc = ya + sy * bv
            face('bus_in', 'bus_wall_in', [(xa + bv, yc, zt), (xb - bv, yc, zt), (xb - bv, yb, zt), (xa + bv, yb, zt)], (0, 0, 1), True)
            face('bus_in', 'bus_wall_in', [(xa + bv, ya, FLOOR), (xb - bv, ya, FLOOR), (xb - bv, ya, zt - bv), (xa + bv, ya, zt - bv)], (0, -sy, 0), True)
            face('bus_in', 'bus_wall_in', [(xa + bv, ya, zt - bv), (xb - bv, ya, zt - bv), (xb - bv, yc, zt), (xa + bv, yc, zt)], (0, -sy, 1), True)
            for xe, xi, sx in ((xa, xa + bv, -1), (xb, xb - bv, 1)):
                face('bus_in', 'bus_wall_in', [(xe, yc, FLOOR), (xe, yb, FLOOR), (xe, yb, zt - bv), (xe, yc, zt - bv)], (sx, 0, 0), True)
                face('bus_in', 'bus_wall_in', [(xe, yc, zt - bv), (xe, yb, zt - bv), (xi, yb, zt), (xi, yc, zt)], (sx, 0, 1), True)
                face('bus_in', 'bus_wall_in', [(xe, yc, FLOOR), (xe, yc, zt - bv), (xi, ya, zt - bv), (xi, ya, FLOOR)], (sx, -sy, 0), True)
                face('bus_in', 'bus_wall_in', [(xe, yc, zt - bv), (xi, yc, zt), (xi, ya, zt - bv)], (sx, -sy, 1), True)
            solid(xc - RA - 0.03, xc + RA + 0.03, sy * (HOUSE_Y - 0.02), sy * (W2 - WALL))

def wheels():
    R = WR; tw = TW
    tire = [(R * 0.57, -tw), (R * 0.88, -tw), (R * 0.965, -tw * 0.82), (R, -tw * 0.5), (R, -tw * 0.2), (R * 0.985, -tw * 0.17), (R * 0.985, -tw * 0.07), (R, -tw * 0.04), (R, tw * 0.04), (R * 0.985, tw * 0.07), (R * 0.985, tw * 0.17), (R, tw * 0.2), (R, tw * 0.5), (R * 0.965, tw * 0.82), (R * 0.88, tw), (R * 0.57, tw)]
    rim = [(R * 0.58, tw * 0.9), (R * 0.565, tw * 0.99), (R * 0.545, tw * 0.97), (R * 0.52, tw * 0.5), (R * 0.47, tw * 0.22), (R * 0.4, tw * 0.2), (R * 0.36, tw * 0.3), (R * 0.33, tw * 0.62), (R * 0.2, tw * 0.66), (R * 0.18, tw * 0.9), (R * 0.15, tw * 1.02), (R * 0.08, tw * 1.07), (0.0005, tw * 1.08)]
    wi = 0; out = []
    for xc in (AX_F, AX_R):
        for sy in (-1, 1):
            g = 'bus_wheel%d' % wi; wi += 1
            c = Vector((xc, sy * WHEEL_Y, R)); Mw = Matrix.Translation(c) @ Matrix.Rotation(-sy * PI / 2, 4, 'X')
            lathe(g, 'bus_rubber', 0, 0, tire, 28, Mw, False, False)
            lathe(g, 'bus_rim', 0, 0, rim, 28, Mw, False, False)
            lathe(g, 'bus_black', 0, 0, [(R * 0.63, -tw * 0.95), (0.0005, -tw * 0.95)], 28, Mw, False, False)
            for k in range(8):
                a = 2 * PI * k / 8
                lathe(g, 'bus_steel', R * 0.265 * math.cos(a), R * 0.265 * math.sin(a), [(0.017, tw * 0.6), (0.017, tw * 0.8), (0.011, tw * 0.84)], 6, Mw, False, True)
                a += PI / 8
                lathe(g, 'bus_black', R * 0.435 * math.cos(a), R * 0.435 * math.sin(a), [(0.03, tw * 0.235), (0.024, tw * 0.22)], 8, Mw, False, True)     # 바람 구멍
            ORIGIN[g] = c; out.append([round(c.x, 3), round(c.y, 3), round(c.z, 3)])
    return out

def exterior():
    g = 'bus_body'
    iF = [i for i in range(N) if RING[i][0] >= XA1 - 1e-6]; iB = [i for i in range(N) if RING[i][0] <= XB0 + 1e-6]
    iB = iB[len([i for i in iB if i < NH]):] + [i for i in iB if i < NH]      # 뒤는 고리의 끝과 처음에 걸쳐 있다
    band(g, 'bus_black', iF, 0.27, 0.5, 0.03); band(g, 'bus_black', iB, 0.27, 0.5, 0.03)
    # 앞등 · 가운데 살
    for sy in (-1, 1):
        z = 0.74; M = MX((fx(z) + 0.006, sy * 0.64, z), (0, 1, 0), (0.035, 0, 1))
        rslab(g, 'bus_black', 0.42, 0.21, 0.02, 0.085, M); M = MX((fx(z) + 0.016, sy * 0.64, z), (0, 1, 0), (0.035, 0, 1))
        rslab(g, 'bus_head', 0.24, 0.15, 0.02, 0.07, MX((fx(z) + 0.016, sy * 0.69, z), (0, 1, 0), (0.035, 0, 1)))
        rslab(g, 'bus_head', 0.1, 0.1, 0.02, 0.048, MX((fx(z) + 0.016, sy * 0.5, z), (0, 1, 0), (0.035, 0, 1)), 6)
    for k in range(3): rslab(g, 'bus_black', 0.62, 0.035, 0.014, 0.016, MX((fx(0.74) + 0.006, 0, 0.69 + k * 0.05), (0, 1, 0), (0.035, 0, 1)), 3)
    # 뒷등 · 뒤 살
    for sy in (-1, 1):
        rslab(g, 'bus_black', 0.2, 0.44, 0.02, 0.07, MX((-L2 - 0.006, sy * 0.76, 0.8), (0, -1, 0), (0, 0, 1)))
        rslab(g, 'bus_tail', 0.13, 0.2, 0.02, 0.05, MX((-L2 - 0.016, sy * 0.76, 0.89), (0, -1, 0), (0, 0, 1)))
        rslab(g, 'bus_head', 0.13, 0.12, 0.02, 0.05, MX((-L2 - 0.016, sy * 0.76, 0.69), (0, -1, 0), (0, 0, 1)))
    for k in range(4): rslab(g, 'bus_black', 0.9, 0.035, 0.014, 0.016, MX((-L2 - 0.005, 0, 0.66 + k * 0.06), (0, -1, 0), (0, 0, 1)), 3)
    # 옆 거울
    for sy in (-1, 1):
        pts = cat([(4.5, sy * 1.16, 2.5), (4.74, sy * 1.3, 2.52), (4.9, sy * 1.42, 2.44), (4.93, sy * 1.45, 2.22)], 5)
        sweep(g, 'bus_black', pts, 0.016, 8)
        box(g, 'bus_black', 4.44, 4.56, sy * 1.13 - 0.03, sy * 1.13 + 0.03, 2.46, 2.54, 0.015)
        M = MX((4.93, sy * 1.45, 2.04), (0, -sy, 0), (0, 0, 1))
        if sy < 0: M = MX((4.93, sy * 1.45, 2.04), (0, 1, 0), (0, 0, 1)) @ Matrix.Rotation(PI, 4, 'Y')
        M = Matrix.Translation((4.93, sy * 1.45, 2.04)) @ Matrix.Rotation(sy * 0.22, 4, 'Z') @ MX((0, 0, 0), (0, -1, 0), (0, 0, 1))
        rslab(g, 'bus_black', 0.2, 0.4, 0.06, 0.06, M)
        rslab(g, 'bus_steel', 0.165, 0.36, 0.006, 0.05, M @ Matrix.Translation((0, 0, 0.031)))
    # 닦개
    for sy in (-1, 1):
        x = fx(1.18) + 0.02
        tube(g, 'bus_black', (x, sy * 0.06, 1.16), (x - 0.004, sy * 0.78, 1.195), 0.011, 6)
        tube(g, 'bus_black', (x + 0.012, sy * 0.36, 1.085), (x + 0.012, sy * 0.44, 1.178), 0.009, 6)
        ball(g, 'bus_black', (x + 0.006, sy * 0.36, 1.085), 0.022, (1, 1, 1), 1)
    # 지붕의 냉방기 · 환기 뚜껑
    box(g, 'bus_paint2', -1.5, 1.5, -0.8, 0.8, 2.86, 3.05, 0.07, 3)
    for k in range(7): box(g, 'bus_black', -1.2 + k * 0.36, -1.2 + k * 0.36 + 0.24, -0.62, 0.62, 3.046, 3.056, 0.004, 1)
    for sy in (-1, 1): box(g, 'bus_black', -1.4, 1.4, sy * 0.802 - 0.004, sy * 0.802 + 0.004, 2.93, 2.99, 0.003, 1)
    box(g, 'bus_paint2', 2.5, 3.2, -0.38, 0.38, 2.86, 2.955, 0.035, 3)
    box(g, 'bus_paint2', -3.6, -2.9, -0.38, 0.38, 2.86, 2.955, 0.035, 3)
    # 번호판 셋(그림은 코드가 그린다)
    zc = 2.425; va = Vector((-0.07, 0, 1)).normalized(); nf = Vector((0, 1, 0)).cross(va)
    c = Vector((fx(zc), 0, zc)) + nf * 0.014
    rslab(g, 'bus_black', 1.6, 0.4, 0.016, 0.03, MX(Vector((fx(zc), 0, zc)) + nf * 0.004, (0, 1, 0), va), 3)
    uvquad('plate_front', 'plate', c, (0, 1, 0), va, 1.5, 0.32); ORIGIN['plate_front'] = c
    c = Vector((2.92, -W2 - 0.012, 1.75))
    rslab(g, 'bus_black', 0.68, 0.48, 0.012, 0.03, MX((2.92, -W2 - 0.004, 1.75), (1, 0, 0), (0, 0, 1)), 3)
    uvquad('plate_side', 'plate', c, (1, 0, 0), (0, 0, 1), 0.62, 0.42); ORIGIN['plate_side'] = c
    c = Vector((-L2 - 0.012, 0, 2.42))
    rslab(g, 'bus_black', 0.86, 0.36, 0.012, 0.03, MX((-L2 - 0.004, 0, 2.42), (0, -1, 0), (0, 0, 1)), 3)
    uvquad('plate_rear', 'plate', c, (0, -1, 0), (0, 0, 1), 0.8, 0.3); ORIGIN['plate_rear'] = c
    return {'front': {'c': list(ORIGIN['plate_front']), 'w': 1.5, 'h': 0.32, 'face': '+x'}, 'side': {'c': list(ORIGIN['plate_side']), 'w': 0.62, 'h': 0.42, 'face': '-y'},
            'rear': {'c': list(ORIGIN['plate_rear']), 'w': 0.8, 'h': 0.3, 'face': '-x'}}

def doors():
    out = {}
    for key, (a, b) in DOORS.items():
        lw = (b - a) / 2; out['front' if key == 'f' else 'rear'] = {'x0': a, 'x1': b, 'leaf': round(lw, 4)}
        for nm, x0, x1, meet in (('a', a + lw, b, -1), ('b', a, a + lw, 1)):       # a = 앞(+X) 쪽 짝, b = 뒤 쪽 짝. meet = 두 짝이 만나는 쪽
            g = 'door_%s_%s' % (key, nm); y0, y1 = -W2, -W2 + 0.035; z0, z1 = 0.272, 2.342
            xa, xb = x0 + 0.004, x1 - 0.004
            st_ = 0.045
            box(g, 'bus_black', xa, xa + st_, y0, y1, z0, z1, 0.008); box(g, 'bus_black', xb - st_, xb, y0, y1, z0, z1, 0.008)
            box(g, 'bus_black', xa, xb, y0, y1, z1 - 0.07, z1, 0.008); box(g, 'bus_black', xa, xb, y0, y1, z0, z0 + 0.2, 0.008)
            box(g, 'bus_paint', xa + 0.03, xb - 0.03, y0 - 0.003, y0 + 0.01, z0 + 0.035, z0 + 0.165, 0.004, 1)          # 아래 판
            box(g, 'bus_glass', xa + st_ - 0.005, xb - st_ + 0.005, y0 + 0.012, y0 + 0.02, z0 + 0.195, z1 - 0.065, 0)
            xm = xa if meet < 0 else xb
            box(g, 'bus_rubber', xm - 0.007, xm + 0.007, y0 - 0.004, y1 + 0.004, z0, z1, 0.004, 1)                   # 만나는 쪽 고무
            # 안쪽 손잡이 막대(노랑)
            p0 = (xa + 0.075, y1 + 0.03, 0.98); p1 = (xb - 0.075, y1 + 0.03, 1.3)
            if meet > 0: p0, p1 = (xa + 0.075, y1 + 0.03, 1.3), (xb - 0.075, y1 + 0.03, 0.98)
            tube(g, 'bus_pole', p0, p1, 0.012, 8)
            for p in (p0, p1): tube(g, 'bus_pole', (p[0], y1 - 0.004, p[2]), p, 0.008, 6); ball(g, 'bus_pole', p, 0.0125, (1, 1, 1), 1)
            ORIGIN[g] = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    return out

# ───────────────────────── 안: 자리 · 손잡이 · 기사 자리
def seat(g, x, y, top=SEAT_TOP, w=0.38, aisle=0, base=FLOOR, shell='bus_seat_shell', fab='bus_seat', leg=True, bh=0.66):
    """앞(+X)을 보는 자리 하나. aisle = 통로가 있는 쪽(±1, 0 이면 손잡이 없음)."""
    box(g, shell, x - 0.2, x + 0.215, y - w / 2, y + w / 2, top - 0.09, top - 0.03, 0.022, 2)
    box(g, fab, x - 0.165, x + 0.21, y - w / 2 + 0.012, y + w / 2 - 0.012, top - 0.055, top, 0.024, 3)
    t = math.radians(9); up = Vector((-math.sin(t), 0, math.cos(t))); fr = Vector((math.cos(t), 0, math.sin(t)))
    c = Vector((x - 0.212, y, top - 0.06)) + up * (bh / 2)
    rslab(g, shell, w, bh, 0.046, 0.085, MX(c, (0, 1, 0), up))
    rslab(g, fab, w - 0.05, bh - 0.2, 0.03, 0.07, MX(c + fr * 0.03 - up * 0.045, (0, 1, 0), up))
    if aisle:
        tp = c + up * (bh / 2 - 0.012); ya = aisle * (w / 2 - 0.035)
        pts = [tp + Vector((0, ya, 0)) - up * 0.03, tp + Vector((0, ya, 0)) + up * 0.045, tp + Vector((0, ya - aisle * 0.03, 0)) + up * 0.072,
               tp + Vector((0, ya - aisle * 0.105, 0)) + up * 0.072, tp + Vector((0, ya - aisle * 0.135, 0)) + up * 0.045, tp + Vector((0, ya - aisle * 0.135, 0)) - up * 0.03]
        sweep(g, 'bus_pole', cat(pts, 4), 0.011, 8)
    if leg and top - 0.09 - base > 0.03:
        box(g, 'bus_steel', x - 0.05, x + 0.05, y - 0.035, y + 0.035, base, top - 0.085, 0.01, 1)
        box(g, 'bus_steel', x - 0.15, x + 0.15, y - 0.06, y + 0.06, base, base + 0.018, 0.006, 1)
    solid(x - 0.3, x + 0.23, y - w / 2, y + w / 2)

SEATS_L, SEATS_R, SEAT_HIGH = [], [], []
def seats():
    g = 'bus_in'
    def one(x, y, aisle, lst):
        hi = abs(x - AX_R) < 0.3 and abs(y) > 0.9          # 뒷바퀴 집 위의 창가 자리는 덮개 위에 올라앉는다
        top = HOUSE_TOP + 0.085 if hi else SEAT_TOP
        seat(g, x, y, top, 0.38, aisle, HOUSE_TOP - 0.005 if hi else FLOOR, leg=not hi and abs(y) < 0.9)
        lst.append([x, y])
        if hi: SEAT_HIGH.append([x, y, round(top, 3)])
    for x in (2.0, 1.1, 0.2, -0.7, -1.6, -2.5, -3.4):
        one(x, 0.98, 0, SEATS_L); one(x, 0.52, -1, SEATS_L)
        box(g, 'bus_steel', x - 0.03, x + 0.03, 0.36, W2 - WALL, SEAT_TOP - 0.125, SEAT_TOP - 0.088, 0.008, 1)
    for x in (2.0, 1.1):
        one(x, -0.92, 1, SEATS_R)
        box(g, 'bus_steel', x - 0.03, x + 0.03, -(W2 - WALL), -0.9, SEAT_TOP - 0.125, SEAT_TOP - 0.088, 0.008, 1)
        box(g, 'bus_steel', x - 0.05, x + 0.05, -0.955, -0.885, FLOOR, SEAT_TOP - 0.085, 0.01, 1)
    for x in (-1.6, -2.5, -3.4):
        one(x, -0.52, 1, SEATS_R); one(x, -0.98, 0, SEATS_R)
        box(g, 'bus_steel', x - 0.03, x + 0.03, -(W2 - WALL), -0.36, SEAT_TOP - 0.125, SEAT_TOP - 0.088, 0.008, 1)
    # 맨 뒤 긴 자리
    poly = [Pin(i, 0) for i in range(N) if RING[i][0] < -3.95]
    k0 = max(range(len(poly)), key=lambda k: poly[k].y if poly[k].x > -4.0 else -9)
    ring_ = [(p.x, p.y) for p in poly]
    left = [q for q in ring_ if q[1] > 0]; right = [q for q in ring_ if q[1] < 0]; mid = [q for q in ring_ if q[1] == 0]
    outl = sorted(left, key=lambda q: -q[0]) + mid + sorted(right, key=lambda q: q[0])
    outl = [(-3.93, W2 - WALL)] + outl + [(-3.93, -(W2 - WALL))]
    face(g, 'bus_wall_in', [(q[0], q[1], SEAT_TOP - 0.09) for q in outl], (0, 0, 1))
    face(g, 'bus_wall_in', [(-3.93, W2 - WALL, FLOOR), (-3.93, -(W2 - WALL), FLOOR), (-3.93, -(W2 - WALL), SEAT_TOP - 0.09), (-3.93, W2 - WALL, SEAT_TOP - 0.09)], (1, 0, 0))
    box(g, 'bus_floor', -3.945, -3.93, -(W2 - WALL), W2 - WALL, FLOOR, FLOOR + 0.1, 0.004, 1)
    for y in (-0.92, -0.46, 0.0, 0.46, 0.92): seat(g, -4.15, y, SEAT_TOP, 0.44, 0, leg=False, bh=0.6)
    SOLID[:] = [s for s in SOLID if not (s[0] < -4.3)]; solid(-(L2 - WALL), -3.93, -(W2 - WALL), W2 - WALL)

POLES = []
def pole(g, x, y, z0=FLOOR, z1=CEIL, r=0.018, sol=True):
    tube(g, 'bus_pole', (x, y, z0), (x, y, z1), r, 12)
    lathe(g, 'bus_steel', x, y, [(r + 0.022, z0), (r + 0.022, z0 + 0.006), (r + 0.004, z0 + 0.03), (r + 0.004, z0 + 0.031)], 12)
    lathe(g, 'bus_steel', x, y, [(r + 0.004, z1 - 0.03), (r + 0.02, z1 - 0.006), (r + 0.02, z1)], 12)
    if sol: solid(x - 0.03, x + 0.03, y - 0.03, y + 0.03); POLES.append([x, y])

def bell_geo(g, gl, c, n, up=(0, 0, 1), mb='bell_body'):
    """멈춤 단추. c = 붙는 면의 가운데, n = 단추가 보는 쪽."""
    c = Vector(c); n = Vector(n).normalized(); xa = Vector(up).cross(n).normalized()
    M = MX(c + n * 0.015, xa, up)
    rslab(g, mb, 0.09, 0.09, 0.03, 0.03, M, 5)
    Ml = MX(c + n * 0.03, xa, up)
    lathe(gl, 'bell_lamp', 0, 0, [(0.027, -0.002), (0.027, 0.004), (0.022, 0.009), (0.012, 0.012), (0.0005, 0.013)], 16, Ml, False, True)
    return c + n * 0.03

def rails():
    g = 'bus_in'
    for (x, y) in ((0.48, -0.40), (-1.08, -0.40), (3.05, -0.40), (-1.15, 0.36), (-2.95, 0.36), (1.55, 0.36), (-2.05, -0.36)): pole(g, x, y)
    ZRAIL = 2.3
    for sy, x0, x1 in ((1, -3.9, 2.95), (-1, -3.9, 3.05)):
        y = sy * 0.36 if sy > 0 else -0.40
        tube(g, 'bus_pole', (x0, y, ZRAIL), (x1, y, ZRAIL), 0.016, 10)
        ball(g, 'bus_pole', (x0, y, ZRAIL), 0.0165, (1, 1, 1), 1)
        for x in ([x0 + 0.05, -0.2, 2.9] if sy > 0 else [x0 + 0.05, -2.9, 1.9]):
            tube(g, 'bus_pole', (x, y, ZRAIL), (x, y, CEIL), 0.013, 8)
        if sy > 0: sweep(g, 'bus_pole', cat([(2.95, y, ZRAIL), (3.1, y, ZRAIL), (3.2, y - 0.03, ZRAIL), (3.22, 0.30, ZRAIL)], 4), 0.016, 10)
        for x in ((-3.3, -2.5, -0.65, 0.25, 0.75, 2.3) if sy > 0 else (-3.3, -2.55, -1.55, -0.3, 1.2, 2.5)):       # 매달린 고리 손잡이
            box(g, 'bus_seat_shell', x - 0.012, x + 0.012, y - 0.003, y + 0.003, ZRAIL - 0.17, ZRAIL + 0.02, 0.002, 1)
            box(g, 'bus_seat_shell', x - 0.016, x + 0.016, y - 0.02, y + 0.02, ZRAIL - 0.02, ZRAIL + 0.022, 0.008, 1)
            sweep(g, 'bus_seat_shell', [(x + 0.05 * math.cos(2 * PI * k / 16), y, ZRAIL - 0.215 + 0.05 * math.sin(2 * PI * k / 16)) for k in range(16)], 0.008, 6, True)
    # 뒷문 옆 가림판
    for x in (0.48, -1.08):
        rslab(g, 'bus_wall_in', 0.74, 0.62, 0.025, 0.04, MX((x, -0.80, 0.86), (0, 1, 0), (0, 0, 1)))
        tube(g, 'bus_pole', (x, -0.418, 1.15), (x, -(W2 - WALL), 1.15), 0.013, 8)
        solid(x - 0.02, x + 0.02, -(W2 - WALL), -0.42)
    # 기둥에 달린 멈춤 단추(늘 그 자리에 있는 것)
    for (x, y, n) in ((-1.08, -0.40, (0, 1, 0)), (-1.15, 0.36, (0, -1, 0)), (-2.05, -0.36, (0, 1, 0))):
        c = Vector((x, y, FLOOR + 1.18)) + Vector(n) * 0.017
        box(g, 'bus_steel', x - 0.03, x + 0.03, y - 0.024, y + 0.024, FLOOR + 1.15, FLOOR + 1.21, 0.008, 1)
        bell_geo(g, g, c, n)

def driver():
    g = 'bus_in'
    # 앞 판(계기판 자리) — 앞 얼굴의 둥근 모양을 따라간다
    for (z0, z1, d) in ((FLOOR, 0.98, 0.0),):
        pts = [Pin(i, z1) for i in range(N) if RING[i][0] >= XA1 - 1e-6]
        top = [(p.x - 0.005, p.y * 0.995, z1) for p in pts]; bot = [(p.x, p.y * 0.995, z0) for p in [Pin(i, z0) for i in range(N) if RING[i][0] >= XA1 - 1e-6]]
        face(g, 'dash', top, (0, 0, 1))
        face(g, 'dash', [top[0], top[-1], bot[-1], bot[0]], (-1, 0, 0))
    solid(XA1, L2 - WALL, -(W2 - WALL), W2 - WALL)
    box(g, 'dash', 4.02, 4.36, 0.24, 1.0, 0.72, 1.02, 0.05, 3)                     # 기사 앞 계기 상자
    box(g, 'dash', 4.1, 4.34, 0.24, 1.0, FLOOR, 0.74, 0.02, 2)
    box(g, 'bus_black', 4.035, 4.05, 0.36, 0.88, 0.86, 0.98, 0.004, 1)
    # 운전대
    c = Vector((3.98, 0.62, 1.13)); ax = Vector((-0.42, 0, 0.9)).normalized(); u = Vector((0, 1, 0)); v = ax.cross(u).normalized()
    sweep(g, 'bus_black', [c + (u * math.cos(2 * PI * k / 28) + v * math.sin(2 * PI * k / 28)) * 0.225 for k in range(28)], 0.016, 8, True)
    for a in (0.0, PI, PI * 1.5): tube(g, 'bus_black', c - ax * 0.03, c + (u * math.cos(a) + v * math.sin(a)) * 0.222, 0.013, 6)
    lathe(g, 'bus_black', 0, 0, [(0.05, -0.05), (0.06, -0.02), (0.05, 0.0), (0.0005, 0.004)], 14, MX(c, u, v))
    tube(g, 'dash', c - ax * 0.04, c - ax * 0.38, 0.03, 10)
    # 기사 자리
    seat(g, 3.55, 0.62, FLOOR + 0.5, 0.46, 0, FLOOR, 'dash', 'bus_seat', leg=False, bh=0.74)
    lathe(g, 'dash', 3.56, 0.62, [(0.16, FLOOR), (0.16, FLOOR + 0.02), (0.07, FLOOR + 0.06), (0.06, FLOOR + 0.33), (0.12, FLOOR + 0.41)], 16)
    # 기사 뒤 가림판(아래는 판, 위는 유리) · 옆 낮은 문
    rslab(g, 'bus_wall_in', 0.89, 1.1, 0.03, 0.04, MX((3.24, 0.745, FLOOR + 0.55), (0, 1, 0), (0, 0, 1)))
    box('bus_windows', 'bus_glass', 3.236, 3.244, 0.33, W2 - WALL, FLOOR + 1.09, 2.1, 0)
    box(g, 'bus_steel', 3.228, 3.252, 0.31, W2 - WALL, 2.09, 2.115, 0.006, 1)
    pole(g, 3.24, 0.30)
    rslab(g, 'bus_wall_in', 0.68, 0.72, 0.025, 0.04, MX((3.6, 0.30, FLOOR + 0.42), (1, 0, 0), (0, 0, 1)))
    tube(g, 'bus_steel', (3.25, 0.30, FLOOR + 0.8), (3.95, 0.30, FLOOR + 0.8), 0.012, 8)
    tube(g, 'bus_steel', (3.95, 0.30, FLOOR + 0.8), (3.95, 0.30, FLOOR), 0.012, 8)
    solid(3.22, XA1, 0.28, W2 - WALL)

def card():
    g = 'card_reader'; x, y = 3.20, 0.18
    lathe(g, 'bus_steel', x, y, [(0.05, FLOOR), (0.05, FLOOR + 0.008), (0.026, FLOOR + 0.03), (0.022, FLOOR + 0.05), (0.022, FLOOR + 0.9)], 14)
    n = Vector((0.36, -0.52, 0.78)).normalized(); ya = (Vector((0, 0, 1)) - n * n.z).normalized(); xa = ya.cross(n)
    H, Wd, T = 0.17, 0.115, 0.045
    cz = FLOOR + 1.02 - (H / 2) * ya.z - (T / 2) * n.z
    c = Vector((x, y, cz)) + Vector((n.x, n.y, 0)) * 0.03
    M = MX(c, xa, ya)
    rslab(g, 'card_body', Wd, H, T, 0.022, M)
    rslab(g, 'bus_seat_shell', Wd - 0.03, H - 0.075, 0.004, 0.012, M @ Matrix.Translation((0, -0.022, T / 2 + 0.001)), 4)       # 카드를 대는 자리
    tube(g, 'card_body', (x, y, FLOOR + 0.86), c - n * 0.015, 0.027, 10)
    lc = c + ya * 0.058 + n * (T / 2)
    lathe('card_lamp', 'card_lamp', 0, 0, [(0.012, -0.002), (0.012, 0.003), (0.008, 0.005), (0.0005, 0.0055)], 14, MX(lc, xa, ya), False, True)
    ORIGIN[g] = Vector((x, y, FLOOR)); ORIGIN['card_lamp'] = lc
    solid(x - 0.045, x + 0.045, y - 0.045, y + 0.045)
    pad = c + n * (T / 2)
    return [pad.x, pad.y, pad.z], [n.x, n.y, n.z]

def bell_and_strip():
    c = Vector((1.58, W2 - WALL, FLOOR + 1.12)); n = Vector((0, -1, 0))
    box('bus_in', 'bus_steel', 1.535, 1.625, W2 - WALL - 0.004, W2 - WALL + 0.004, c.z - 0.06, c.z + 0.06, 0.003, 1)
    lc = bell_geo('bell', 'bell_lamp', c, n)
    ORIGIN['bell'] = c + n * 0.015; ORIGIN['bell_lamp'] = lc
    # 노선 띠 판
    x0, x1, z0, z1, y = 0.10, 2.50, FLOOR + 1.98, FLOOR + 2.28, 1.17
    uvquad('strip_panel', 'strip_panel', ((x0 + x1) / 2, y, (z0 + z1) / 2), (1, 0, 0), (0, 0, 1), x1 - x0, z1 - z0)
    ORIGIN['strip_panel'] = Vector(((x0 + x1) / 2, y, (z0 + z1) / 2))
    f = 0.018
    box('bus_in', 'bus_black', x0 - f, x1 + f, y - 0.004, W2 - WALL + 0.002, z0 - f, z0, 0.003, 1); box('bus_in', 'bus_black', x0 - f, x1 + f, y - 0.004, W2 - WALL + 0.002, z1, z1 + f, 0.003, 1)
    box('bus_in', 'bus_black', x0 - f, x0, y - 0.004, W2 - WALL + 0.002, z0, z1, 0.003, 1); box('bus_in', 'bus_black', x1, x1 + f, y - 0.004, W2 - WALL + 0.002, z0, z1, 0.003, 1)
    face('bus_in', 'bus_black', [(x0, y + 0.004, z0), (x1, y + 0.004, z0), (x1, y + 0.004, z1), (x0, y + 0.004, z1)], (0, -1, 0))
    return [c.x, c.y - 0.03, c.z], {'x0': x0, 'x1': x1, 'z0': z0, 'z1': z1, 'y': y, 'u': '+x'}

# ───────────────────────── 정류장 기둥 · 긴 의자 · 귀마개 (저마다 제 원점: 바닥 가운데)
def stop_pole():
    g = 'stop_pole'
    lathe(g, 'stop_steel', 0, 0, [(0.11, 0.0), (0.11, 0.015), (0.06, 0.04), (0.04, 0.09), (0.036, 0.12), (0.036, 1.99)], 16)
    for a in range(4): lathe(g, 'stop_steel', 0.085 * math.cos(a * PI / 2 + 0.78), 0.085 * math.sin(a * PI / 2 + 0.78), [(0.012, 0.015), (0.012, 0.024), (0.006, 0.027)], 6, None, False, True)
    box(g, 'stop_steel', -0.06, 0.06, -0.04, 0.04, 1.93, 1.99, 0.012)
    Ms = MX((0, 0, 2.29), (1, 0, 0), (0, 0, 1))
    rslab(g, 'stop_box', 0.62, 0.62, 0.06, 0.09, Ms, 6)
    uvquad('stop_sign', 'stop_sign', (0, -0.0315, 2.29), (1, 0, 0), (0, 0, 1), 0.52, 0.52)
    uvquad('stop_sign', 'stop_sign', (0, 0.0315, 2.29), (-1, 0, 0), (0, 0, 1), 0.52, 0.52)
    ORIGIN['stop_sign'] = Vector((0, 0, 2.29)); PARENT['stop_sign'] = 'stop_pole'
    # 노선 안내 상자(글자 없음)
    rslab(g, 'stop_box', 0.34, 0.5, 0.075, 0.035, MX((0, 0, 1.38), (1, 0, 0), (0, 0, 1)))
    for sy in (-1, 1): rslab(g, 'stop_panel', 0.28, 0.44, 0.004, 0.02, MX((0, sy * 0.0385, 1.38), (1, 0, 0), (0, 0, 1)), 3)

def stop_bench():
    g = 'stop_bench'; Lb = 1.5
    for k in range(4):
        y = -0.165 + k * 0.11
        box(g, 'bench_wood', -Lb / 2, Lb / 2, y - 0.046, y + 0.046, 0.408, 0.44, 0.01, 2)
    t = math.radians(10)
    for k in range(3):
        zc = 0.6 + k * 0.105; yc = -0.245 - (zc - 0.44) * math.tan(t)
        M = Matrix.Translation((0, yc, zc)) @ Matrix.Rotation(t, 4, 'X')
        vs, fs = rbox_geo(Lb, 0.03, 0.09, 0.01, 2); acc(g).add([M @ v for v in vs], fs, 'bench_wood')
    for sx in (-0.58, 0.58):
        box(g, 'stop_steel', sx - 0.025, sx + 0.025, -0.22, 0.2, 0.376, 0.408, 0.008)
        tube(g, 'stop_steel', (sx, 0.17, 0.39), (sx, 0.2, 0.0), 0.02, 10); tube(g, 'stop_steel', (sx, -0.19, 0.39), (sx, -0.24, 0.0), 0.02, 10)
        tube(g, 'stop_steel', (sx, -0.2, 0.39), (sx, -0.2 - 0.5 * math.tan(t) - 0.035, 0.89), 0.018, 10)
        tube(g, 'stop_steel', (sx, 0.19, 0.16), (sx, -0.225, 0.16), 0.012, 8)
        for y in (0.2, -0.24): lathe(g, 'stop_steel', sx, y, [(0.04, 0.0), (0.04, 0.008), (0.022, 0.02)], 10)

def earmuff():
    g = 'earmuff'; half = 0.135 / 2
    for sx in (-1, 1):
        M = Matrix.Translation((sx * half, 0, 0)) @ Matrix.Rotation(sx * PI / 2, 4, 'Y')
        lathe(g, 'ear_pad', 0, 0, [(0.022, 0.004), (0.03, 0.0), (0.04, 0.0), (0.047, 0.005), (0.048, 0.016)], 32, M, True, False)
        lathe(g, 'ear_cup', 0, 0, [(0.048, 0.016), (0.05, 0.028), (0.047, 0.042), (0.036, 0.053), (0.018, 0.058), (0.0005, 0.059)], 32, M, False, False)
        tube(g, 'ear_band', (sx * (half + 0.05), -0.03, 0.0), (sx * (half + 0.05), 0.03, 0.0), 0.006, 6)
    # 머리띠
    n = 28; vs = []; fs = []; K = 8; t0 = -0.3
    for i in range(n + 1):
        t = t0 + (PI - 2 * t0) * i / n; c = Vector((0.118 * math.cos(t), 0, 0.035 + 0.108 * math.sin(t))); nr = Vector((math.cos(t), 0, math.sin(t)))
        for k in range(K): a = 2 * PI * k / K; vs.append(c + Vector((0, 0.014 * math.cos(a), 0)) + nr * (0.004 * math.sin(a)))
    for i in range(n):
        for k in range(K): k2 = (k + 1) % K; fs.append((i * K + k, i * K + k2, (i + 1) * K + k2, (i + 1) * K + k))
    fs.append(tuple(range(K - 1, -1, -1))); fs.append(tuple(n * K + k for k in range(K)))
    acc(g).add(vs, fs, 'ear_band')
    # 띠 안쪽의 폭신한 덧댐
    vs = []; fs = []; n2 = 12
    for i in range(n2 + 1):
        t = PI / 2 - 0.5 + 1.0 * i / n2; c = Vector((0.112 * math.cos(t), 0, 0.035 + 0.102 * math.sin(t))); nr = Vector((math.cos(t), 0, math.sin(t)))
        for k in range(K): a = 2 * PI * k / K; vs.append(c + Vector((0, 0.012 * math.cos(a), 0)) + nr * (0.005 * math.sin(a)))
    for i in range(n2):
        for k in range(K): k2 = (k + 1) % K; fs.append((i * K + k, i * K + k2, (i + 1) * K + k2, (i + 1) * K + k))
    fs.append(tuple(range(K - 1, -1, -1))); fs.append(tuple(n2 * K + k for k in range(K)))
    acc(g).add(vs, fs, 'ear_pad')

# ───────────────────────── 짓기
shell(); arches(); WHEELS = wheels(); PLATES = exterior(); DOORJ = doors()
seats(); rails(); driver(); CARD, CARD_N = card(); BELL, STRIP = bell_and_strip()
stop_pole(); stop_bench(); earmuff()
PLACE.update({'stop_pole': (1.9, -3.1, 0.0), 'stop_bench': (-0.4, -3.45, 0.0), 'earmuff': (-0.4, -3.42, 0.49)})

TOP = ('stop_pole', 'stop_bench', 'earmuff')
root = bpy.data.objects.new('bus', None); bpy.context.scene.collection.objects.link(root)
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

OBS = {}; tris = 0; used_mats = []
for name, a in ACC.items():
    ob = build(a); OBS[name] = ob; me = ob.data
    nt = sum(len(p.vertices) - 2 for p in me.polygons); tris += nt; print('  group', name, nt)
    for f in a.f:
        if f[1] not in used_mats: used_mats.append(f[1])
for name, ob in OBS.items():
    if name in TOP: ob.location = PLACE[name]
    else:
        ob.parent = OBS[PARENT[name]] if name in PARENT else root
        ob.location = ORIGIN.get(name, (0, 0, 0))

def rr(v):
    if isinstance(v, float): return round(v, 4)
    if isinstance(v, (list, tuple, Vector)): return [rr(x) for x in v]
    if isinstance(v, dict): return {k: rr(x) for k, x in v.items()}
    return v
INFO = {
    'len': 2 * L2, 'half_w': W2, 'floor': FLOOR, 'step': STEP, 'step_depth': 0.42, 'ceil': CEIL, 'wheel_r': WR,
    'doors': DOORJ, 'door_y': -W2 + 0.0175, 'door_z': [0.26, 2.35],
    'driver_hip': [3.5, 0.62, FLOOR + 0.53], 'driver_seat': [3.55, 0.62, FLOOR + 0.5], 'steer': [3.98, 0.62, 1.13],
    'card': CARD, 'card_normal': CARD_N, 'card_post': [3.20, 0.18],
    'bell': BELL, 'pole_hold': [0.48, -0.40], 'poles': POLES,
    'seats': {'kid': [1.1, 0.98], 'guardian': [1.1, 0.52], 'left': SEATS_L, 'right': SEATS_R, 'bench_x': -4.15, 'bench_y': [-0.92, -0.46, 0.0, 0.46, 0.92], 'high': SEAT_HIGH},
    'seat_top': SEAT_TOP, 'strip': STRIP, 'plates': PLATES,
    'wheels': WHEELS, 'axles': [AX_F, AX_R], 'aisle': [-0.33, 0.33, -3.8, 3.0],
    'solid': SOLID,
    'stop': {'pole_h': 2.6, 'sign': [0.0, 0.0, 2.29, 0.52, 0.52], 'bench_len': 1.5, 'bench_top': 0.44, 'earmuff_gap': 0.135, 'place': {k: list(v) for k, v in PLACE.items()}},
    'nodes': sorted(list(ORIGIN.keys()) + ['bus', 'stop_pole', 'stop_bench', 'earmuff']),
    'materials': used_mats,
}
json.dump(rr(INFO), open(os.path.join(OUT, 'bus.json'), 'w', encoding='utf-8'), separators=(',', ':'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'bus.glb'), export_format='GLB', export_yup=True, export_apply=True, export_animations=False)
print('BUS objects', len(ACC), 'tris', tris, 'glb', os.path.getsize(os.path.join(OUT, 'bus.glb')))

# ───────────────────────── 눈으로 볼 그림(--render <폴더>)
if RENDER:
    os.makedirs(RENDER, exist_ok=True); sc = bpy.context.scene
    for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
        try: sc.render.engine = e; break
        except Exception: pass
    sc.render.resolution_x, sc.render.resolution_y = 1280, 800
    try: sc.view_settings.view_transform = 'Standard'
    except Exception: pass
    wd = bpy.data.worlds.new('sky'); wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (0.66, 0.82, 1.0, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = 1.0; sc.world = wd
    mat('_road', '#5a5d61', 0.9); mat('_walk', '#b9b2a5', 0.9)
    for nm, m, (x0, x1, y0, y1, z) in (('_road', '_road', (-40, 40, -1.75, 40, -0.002)), ('_walk', '_walk', (-40, 40, -40, -1.75, -0.001))):
        me = bpy.data.meshes.new(nm); me.from_pydata([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [], [(0, 1, 2, 3)]); me.materials.append(MAT[m])
        sc.collection.objects.link(bpy.data.objects.new(nm, me))
    for i, x in enumerate((-3.6, -2.0, -0.4, 1.2, 2.8, 4.0)):
        ld = bpy.data.lights.new('L%d' % i, 'POINT'); ld.energy = 12; ld.color = (1.0, 0.97, 0.9); ld.shadow_soft_size = 0.5
        try: ld.use_shadow = False
        except Exception: pass
        lo = bpy.data.objects.new('L%d' % i, ld); lo.location = (x, 0, 2.3); sc.collection.objects.link(lo)
    sd = bpy.data.lights.new('sun', 'SUN'); sd.energy = 3.2; sd.angle = 0.05; so = bpy.data.objects.new('sun', sd); so.rotation_euler = (math.radians(52), 0, math.radians(35)); sc.collection.objects.link(so)
    cd = bpy.data.cameras.new('cam'); cd.clip_start = 0.03; cd.clip_end = 200; co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
    SHOTS = [('a_ext_front_right', (11.2, -8.6, 3.1), (0.6, 0.0, 1.35), 38), ('b_in_kid_row', (3.0, -0.25, 1.75), (0.9, 0.95, 1.2), 17),
             ('c_stop', (3.6, -7.2, 1.7), (0.6, -3.2, 1.1), 35), ('d_in_front', (0.6, 0.0, 1.7), (4.2, 0.1, 1.2), 17), ('e_ext_rear_left', (-10.5, 8.0, 3.0), (0.0, 0.0, 1.3), 38),
             ('f_in_rear', (2.6, 0.0, 1.7), (-4.4, 0.0, 1.0), 17), ('g_bell', (1.2, 0.35, 1.6), (1.58, 1.19, 1.52), 30), ('h_card', (4.0, -1.0, 1.75), (3.2, 0.18, 1.3), 28),
             ('i_ext_side', (0.5, -13.0, 1.8), (0.0, 0.0, 1.5), 38), ('j_earmuff', (-0.25, -3.0, 0.72), (-0.4, -3.42, 0.52), 50), ('k_door_in', (0.6, 0.5, 1.7), (-0.3, -1.25, 0.9), 17),
             ('l_ext_front', (12.0, -1.5, 1.6), (4.7, 0.0, 1.5), 45), ('m_wheel', (4.6, -3.6, 1.1), (2.9, -1.25, 0.6), 40)]
    only = os.environ.get('SHOTS', '')
    for nm, p, l, lens in SHOTS:
        if only and nm[0] not in only: continue
        co.location = p; co.rotation_euler = (Vector(l) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); cd.lens = lens
        sc.render.filepath = os.path.join(RENDER, nm + '.png'); bpy.ops.render.render(write_still=True)
    print('RENDERED', RENDER)
