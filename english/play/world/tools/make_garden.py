"""정원 — 마을 뒤 언덕의 작은 뜰(묶음 8-0)을 블렌더로 빚는다. 받아 온 모형 없음. 빚는 틀(Mk)은 make_lab.py 것을 그대로 쓴다.
실행(화면 없이):  blender -b --python english/play/world/tools/make_garden.py   → english/play/world/assets/garden.glb
물체 이름이 약속이다(놀이 zones/garden/garden.js 가 이름으로 집어 쓴다):
  garden   장소(제자리에): 언덕 풀밭 · 낮은 울타리와 문 · 물통 · 삽 · 디딤돌 · 나무 · 덤불 · 멀리 아래 마을 지붕 · 먼 언덕
  can      물뿌리개(손잡이 가운데가 원점 · 주둥이는 앞(+z))
  mound    흙 두둑(한 포기에 하나 — 바닥 가운데가 원점)
  아래는 식물의 조각 — 전부 「포기의 바닥 가운데」가 원점이고, 놀이가 InstancedMesh 로 포기마다 찍는다.
  이름 끝이 _c 인 것은 흰 바탕(놀이가 포기마다 색을 곱한다 — 낱말을 처음 배운 활동의 색), 그 밖은 제 색.
  seed     1 씨앗(두둑에 반쯤 묻힌 통통한 씨 — 싹눈)          sprout   2 새싹(떡잎 둘)
  bud_g · bud_c       3 꽃봉오리(줄기와 잎 · 오므린 봉오리)
  flower_g · flower_y 4 꽃(줄기와 잎 · 꽃술) + 꽃잎 네 꼴 fl0_c(데이지) · fl1_c(튤립) · fl2_c(수국 공) · fl3_c(별꽃)
  fruit_g · fruit_c   5 열매(잎이 더 많고, 꽃 자리에 둥근 열매와 꼭지)
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z. 아래 W(x, y, z) 는 놀이 좌표(x 오른쪽 · y 위 · z 카메라 쪽)를 블렌더 좌표로 옮긴다. 땅은 y = 0. 고고의 키는 1.05.
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'garden.glb'))
FENCE_Z, FENCE_X = -3.75, 10.4            # 뒤 울타리(놀이 z) · 울타리의 가로 끝(garden.js 의 T.FENCE 와 맞춘다)
HEAD = (0.0, 0.47, 0.035)                 # 꽃 머리 가운데(놀이 좌표 — 포기 바닥에서) · 카메라 쪽으로 기운 각
HEAD_TILT = 42
C = {k: rgb(v) for k, v in dict(
    grass='#a4d86a', grass2='#8cc95a', grass3='#bfe57d', grassF='#7fbf5a', haze='#e6efc6',
    soil='#a8754a', soil2='#8a5c3a', soil3='#c08e5e',
    seed='#f0cf8e', seed2='#cf9f5c', shoot='#b6e86a',
    stem='#6dbb4e', leaf='#63b84a', leaf2='#8fd65f', leaf3='#4c9c40',
    yolk='#ffd24a', yolk2='#f0a030',
    rail='#f3e2bf', rail2='#d9bf92', post='#e6cfa3', gatec='#f29a83', gate2='#d97a63',
    barrel='#b9824f', barrel2='#8f5c33', hoop='#7d8696', water='#8fd3f0',
    stone='#d9d2c4', stone2='#bdb5a6', iron='#6f7686', wood='#c9965a',
    trunk='#96643c', tree='#5fb04a', tree2='#86cf5c', bush='#6fbb52', bush2='#93d568',
    roofA='#e0705a', roofB='#4f9aa0', roofC='#ff9ebb', roofD='#d9503f', roofE='#8d7ad0', wall='#fbf0d8', wall2='#f3dcb4',
    hill='#a9d886', hill2='#cfe6a4', far='#d3e9bd',
    can='#5fb9e6', can2='#3f96cc', canb='#ffd766', white='#ffffff', mush='#e9534a', cream='#f7ebd5').items()}
W = lambda x, y, z: Vector((x, -z, y))
TAU = math.tau
sm = lambda t: max(0.0, min(1.0, t))
gray = lambda k: Vector((k, k, k))

def gy(x, z):
    """땅 높이(놀이 좌표): 뜰은 평평하고, 울타리 뒤로는 언덕이 아래 마을 쪽으로 내려간다."""
    back = max(0.0, -z - 4.6); front = max(0.0, z - 3.2)
    return -0.16 * back ** 1.45 * (1 - 0.35 * sm((back - 9) / 12)) - 0.05 * front ** 1.3 + (0.05 * math.sin(x * 0.7) * math.sin(z * 0.5) if back > 0 else 0.0)

def sheet(m, pts, col):
    rows = [[m.bm.verts.new(p) for p in row] for row in pts]
    for a, b in zip(rows, rows[1:]):
        for j in range(len(a) - 1): m.bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    vs = [v for r in rows for v in r]; m._paint(vs, col); return vs

def blob(m, r, at, col, scale=(1, 1, 1), rot=None, segs=12):
    """찌그러뜨리고 돌린 공(잎 · 꽃잎 · 덩이). at 은 블렌더 좌표."""
    M = Matrix.Translation(at) @ (rot.to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((*scale, 1))
    v = bmesh.ops.create_uvsphere(m.bm, u_segments=segs, v_segments=max(4, segs // 2), radius=r, matrix=M)['verts']; m._paint(v, col); return v

def tube(m, pts, r, col, segs=7, r1=None):
    """점들을 잇는 굽은 줄기(블렌더 좌표). r → r1 로 가늘어진다."""
    rows = []; n = len(pts)
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized(); a = d.cross(Vector((0, 1, 0)));
        if a.length < 1e-4: a = Vector((1, 0, 0))
        a.normalize(); b = d.cross(a).normalized(); rr = r + ((r1 if r1 is not None else r) - r) * i / (n - 1)
        rows.append([m.bm.verts.new(p + (a * math.cos(j / segs * TAU) + b * math.sin(j / segs * TAU)) * rr) for j in range(segs)])
    for a, b in zip(rows, rows[1:]):
        for j in range(segs): m.bm.faces.new((a[j], a[(j + 1) % segs], b[(j + 1) % segs], b[j]))
    cap = m.bm.verts.new(pts[-1]);
    for j in range(segs): m.bm.faces.new((rows[-1][j], rows[-1][(j + 1) % segs], cap))
    vs = [v for r_ in rows for v in r_] + [cap]; m._paint(vs, col); return vs

def stem(m, h, lean=0.0, r=0.017, col=None):
    """포기의 줄기: 바닥에서 높이 h 까지, 카메라 쪽(+z)으로 lean 만큼 휜다. 끝 점(놀이 좌표)을 돌려준다."""
    pts = [W(0.012 * math.sin(t * 3.0), h * t, lean * t * t) for t in (0, 0.25, 0.5, 0.75, 1.0)]
    tube(m, pts, r, col or C['stem'], 7, r * 0.8); return pts[-1]

def leaf(m, y, side, size=1.0, up=28, col=None, back=0.0):
    """줄기에 붙은 잎(놀이 좌표 높이 y). side = -1 왼쪽 · 1 오른쪽. 끝이 살짝 들린 통통한 잎."""
    L = 0.085 * size; c = col or (lambda p: mix(C['leaf'], C['leaf2'], sm(abs(p.x) / (L * 1.9))))
    blob(m, L, W(side * L * 0.95 * math.cos(math.radians(up)), y + L * 0.95 * math.sin(math.radians(up)), back), c, (1.0, 0.5, 0.2), RY(-side * up), 10)

def dome(m, x, z, rx, rz, top, col, base=None, segs=14, rings=4, sharp=0.8):
    rows = []; b0 = base
    for i in range(rings):
        a = i / rings * math.pi / 2; k = math.cos(a) ** sharp
        row = []
        for j in range(segs):
            px, pz = x + math.cos(j / segs * TAU) * rx * k, z + math.sin(j / segs * TAU) * rz * k; g = (gy(px, pz) - 0.05) if b0 is None else b0
            row.append(m.bm.verts.new(W(px, g + (top - (0 if b0 is None else b0)) * math.sin(a), pz)))
        rows.append(row)
    cap = m.bm.verts.new(W(x, (gy(x, z) if b0 is None else 0) + top, z))
    for a, b in zip(rows, rows[1:]):
        for j in range(segs): m.bm.faces.new((a[j], b[j], b[(j + 1) % segs], a[(j + 1) % segs]))
    for j in range(segs): m.bm.faces.new((rows[-1][j], cap, rows[-1][(j + 1) % segs]))
    vs = [v for r in rows for v in r] + [cap]; m._paint(vs, col); return vs

# ───────────────────────── 장소 ─────────────────────────
def place(matte):
    m = Mk(); rnd = random.Random(8)
    # 땅: 뜰은 밝은 풀밭, 울타리 뒤로 내려가며 아침 안개 색에 잠긴다
    xs = [-22 + i * 1.1 for i in range(41)]; zs = [7.5, 5.5, 4, 3, 2, 1, 0, -1, -2, -3, -3.8, -4.6, -5.4, -6.4, -7.6, -9, -11, -13.5, -16.5, -20, -24, -29, -35]
    def gcol(p):
        x, z = p.x, -p.y; k = 0.5 + 0.5 * math.sin(x * 1.9 + math.sin(z * 1.3) * 1.4) * math.sin(z * 2.3 + x * 0.4)
        c = mix(mix(C['grass'], C['grass2'], 0.55 * k), C['grass3'], 0.35 * sm(1 - abs(z + 1.0) / 3.6))          # 뜰 한가운데가 햇살로 밝다
        return mix(c, C['haze'], 0.82 * sm((-z - 6.0) / 16.0))
    sheet(m, [[W(x, gy(x, z), z) for x in xs] for z in zs], gcol)
    # 먼 언덕(안개에 잠긴 겹겹)
    for x, z, rx, rz, top, k in ((-13, -27, 12, 6, 5.6, 0.55), (5, -30, 15, 6, 7.2, 0.75), (19, -26, 10, 5, 5.0, 0.6), (-24, -22, 8, 5, 4.2, 0.4), (27, -20, 8, 5, 3.6, 0.4)):
        dome(m, x, z, rx, rz, top, lambda p, k=k: mix(C['hill'], C['far'], k), None, 28, 6, 0.9)
    # 멀리 아래 마을: 지붕 일곱(진짜 마을의 집 색) · 둥근 나무
    for x, z, s, roof, wall, kind in ((-4.6, -11.0, 1.25, 'roofE', 'wall', 0), (-2.2, -12.4, 1.1, 'roofA', 'wall2', 1), (0.4, -10.6, 1.35, 'roofD', 'wall', 0), (2.9, -12.2, 1.15, 'roofB', 'wall', 1), (5.2, -10.9, 1.2, 'roofC', 'wall2', 0),
                                      (-7.2, -13.0, 1.1, 'roofB', 'wall2', 0), (7.9, -13.2, 1.2, 'roofA', 'wall', 1)):
        g = gy(x, z) - 0.1; haze = 0.16 + 0.03 * (-z - 10)
        m.box((1.0 * s, 0.8 * s, 0.8 * s), W(x, g + 0.4 * s, z), mix(C[wall], C['haze'], haze), 0.0)
        if kind: m.lathe([(0, 0), (0.86 * s, 0), (0.36 * s, 0.5 * s), (0, 0.95 * s)], mix(C[roof], C['haze'], haze), W(x, g + 0.78 * s, z), 4, RZ(45))
        else: m.box((0.86 * s, 0.9 * s, 0.86 * s), W(x, g + 0.8 * s, z), mix(C[roof], C['haze'], haze), 0.0, RY(45))
        m.box((0.2 * s, 0.05, 0.34 * s), W(x - 0.05 * s, g + 0.17 * s, z + 0.41 * s), mix(C['barrel'], C['haze'], haze), 0.0)
        m.box((0.14 * s, 0.14 * s, 0.4 * s), W(x + 0.3 * s, g + 1.25 * s, z), mix(C['wall2'], C['haze'], haze), 0.0)                       # 굴뚝
    for i in range(16):
        x, z = rnd.uniform(-12, 12), rnd.uniform(-15.5, -8.2); g = gy(x, z); s = rnd.uniform(0.6, 1.1)
        m.lathe([(0, 0), (0.09 * s, 0), (0.07 * s, 0.5 * s), (0, 0.5 * s)], mix(C['trunk'], C['haze'], 0.3), W(x, g - 0.05, z), 6); blob(m, 0.5 * s, W(x, g + 0.75 * s, z), mix(C['tree'], C['haze'], 0.35), (1, 1, 0.9), None, 8)
    # 울타리: 낮고 둥근 말뚝 + 가로대 둘. 가운데에 문.
    x = -FENCE_X; posts = []
    while x <= FENCE_X + 0.01:
        if abs(x) > 0.75: posts.append(x)
        x += 0.8
    for x in posts:
        m.lathe([(0, 0), (0.055, 0), (0.055, 0.5), (0.04, 0.58), (0, 0.6)], C['post'], W(x, 0, FENCE_Z), 7)
    for side in (-1, 1):
        for y in (0.2, 0.42): m.box((FENCE_X - 0.8, 0.035, 0.06), W(side * (FENCE_X + 0.8) / 2, y, FENCE_Z + 0.02), C['rail'] if y > 0.3 else C['rail2'], 0.0)
        for z0 in (FENCE_Z + 1.1, FENCE_Z + 2.9, FENCE_Z + 4.7, FENCE_Z + 6.5):                                                              # 옆 울타리(앞으로)
            m.lathe([(0, 0), (0.055, 0), (0.055, 0.5), (0.04, 0.58), (0, 0.6)], C['post'], W(side * FENCE_X, 0, z0), 7)
        for y in (0.2, 0.42): m.box((0.035, 7.0, 0.06), W(side * FENCE_X, y, FENCE_Z + 3.5), C['rail'] if y > 0.3 else C['rail2'], 0.0)
    for side in (-1, 1):                                                                                                                       # 문기둥 · 둥근 아치 · 살짝 열린 문짝
        m.lathe([(0, 0), (0.085, 0), (0.085, 0.95), (0.11, 0.98), (0.11, 1.03), (0, 1.1)], C['gatec'], W(side * 0.72, 0, FENCE_Z), 9); m.ball(0.075, W(side * 0.72, 1.12, FENCE_Z), C['canb'], (1, 1, 1), 10)
    m.torus(0.72, 0.05, W(0, 1.0, FENCE_Z), C['gate2'], arc=math.pi, rot=RX(0), segs=16, tube=7)
    for i in range(4):
        gx = -0.62 + 0.14 + i * 0.24; a = math.radians(-32); px = -0.66 + (gx + 0.66) * math.cos(a); pz = FENCE_Z + (gx + 0.66) * math.sin(a) * -1
        m.lathe([(0, 0.06), (0.05, 0.06), (0.05, 0.5 + 0.06 * math.sin(i / 3 * math.pi)), (0, 0.6 + 0.06 * math.sin(i / 3 * math.pi))], C['cream'], W(px, 0, pz), 6)
    for y in (0.2, 0.42): m.box((0.86, 0.03, 0.05), W(-0.66 + 0.43 * math.cos(math.radians(32)), y, FENCE_Z + 0.43 * math.sin(math.radians(32))), C['gatec'], 0.0, RZ(-32))
    for i, (x, z, r) in enumerate(((0.05, -3.1, 0.26), (-0.12, -2.55, 0.2), (0.35, -4.5, 0.28), (0.1, -5.3, 0.3), (0.5, -6.2, 0.32))):       # 디딤돌(문에서 마을로 내려가는 길)
        m.lathe([(0, 0.035), (r * 0.8, 0.035), (r, 0.015), (r, 0)], C['stone'] if i % 2 else C['stone2'], W(x, gy(x, z), z), 9)
    # 물통(빗물 통) + 삽 — 왼쪽 뒤 구석
    bx, bz = -2.6, -3.15
    m.lathe([(0, 0), (0.3, 0), (0.36, 0.3), (0.34, 0.62), (0.31, 0.62), (0.31, 0.55), (0, 0.55)], lambda p: C['water'] if p.z > 0.5 and math.hypot(p.x - bx, p.y + bz) < 0.3 else mix(C['barrel'], C['barrel2'], 0.5 + 0.5 * math.sin(math.atan2(p.y + bz, p.x - bx) * 9)), W(bx, 0, bz), 16)
    for y in (0.14, 0.46): m.torus(0.345 + (0.012 if y < 0.3 else 0.0), 0.02, W(bx, y, bz), C['hoop'], rot=RX(90), segs=16, tube=5)
    sx, sz = -3.3, -3.3
    m.lathe([(0, 0), (0.022, 0), (0.022, 0.75), (0, 0.76)], C['wood'], W(sx, 0.12, sz), 6, RY(7)); m.torus(0.06, 0.018, W(sx + 0.1, 0.9, sz), C['wood'], rot=RX(0), segs=10, tube=5)
    m.box((0.17, 0.03, 0.22), W(sx + 0.015, 0.1, sz), C['iron'], 0.0, RY(7))
    # 나무 둘(울타리 밖) · 덤불 · 풀 포기 · 버섯
    for x, z, s in ((-6.3, -5.3, 1.25), (7.4, -5.6, 1.0), (-11.6, -1.5, 1.1), (12.0, 0.5, 1.2)):
        g = gy(x, z) - 0.05; m.lathe([(0, 0), (0.24 * s, 0), (0.16 * s, 0.3 * s), (0.13 * s, 1.3 * s), (0, 1.35 * s)], C['trunk'], W(x, g, z), 9)
        for dx, dy, dz, r in ((0, 1.9, 0, 0.95), (-0.65, 1.55, 0.2, 0.62), (0.7, 1.6, 0.1, 0.66), (0.1, 2.5, -0.1, 0.6)): blob(m, r * s, W(x + dx * s, g + dy * s, z + dz * s), lambda p, t=g + 1.9 * s: mix(C['tree'], C['tree2'], sm((p.z - t) / (0.9 * s) + 0.35)), (1, 1, 0.88), None, 12)
    for i in range(11):
        x = -9.6 + i * 1.95 + rnd.uniform(-0.3, 0.3); z = FENCE_Z - rnd.uniform(0.5, 1.1); r = rnd.uniform(0.34, 0.55)
        if abs(x) < 1.3: continue
        for k in range(3): blob(m, r * (1 - 0.2 * k), W(x + (k - 1) * r * 0.75, gy(x, z) + r * 0.55, z + 0.1 * k), mix(C['bush'], C['bush2'], rnd.random()), (1, 1, 0.85), None, 8)
    for i in range(46):                                                                                                                        # 풀 포기(울타리 밑 · 뜰 가장자리)
        if i < 26: x, z = rnd.uniform(-FENCE_X, FENCE_X), FENCE_Z + rnd.uniform(0.08, 0.3)
        else: x, z = rnd.choice((-1, 1)) * rnd.uniform(8.9, FENCE_X - 0.2), rnd.uniform(-3.2, 2.6)
        if abs(x) < 0.8 and z < -3: continue
        for k in range(3):
            a = (k - 1) * 0.5 + rnd.uniform(-0.15, 0.15); h = rnd.uniform(0.14, 0.24)
            m.lathe([(0, 0), (0.022, 0), (0.012, h * 0.6), (0, h)], mix(C['grassF'], C['leaf2'], rnd.random()), W(x + a * 0.08, 0, z), 4, RY(math.degrees(a) * 0.9))
    for x, z, s in ((-2.05, -3.3, 1.0), (-1.9, -3.05, 0.7), (3.4, -3.35, 0.85)):
        m.lathe([(0, 0), (0.03 * s, 0), (0.025 * s, 0.09 * s), (0, 0.09 * s)], C['cream'], W(x, 0, z), 7); m.lathe([(0.075 * s, 0.07 * s), (0.06 * s, 0.11 * s), (0.03 * s, 0.14 * s), (0, 0.15 * s)], C['mush'], W(x, 0, z), 9)
    return m.done('garden', matte, ao=0.35, shade=0.0)

# ───────────────────────── 물뿌리개 ─────────────────────────
def can(gloss):
    m = Mk(); H = -0.27                                         # 손잡이(원점)에서 몸통 바닥까지
    body = lambda p: C['canb'] if 0.085 < p.z - H < 0.115 else mix(C['can2'], C['can'], sm((p.z - H) / 0.2))
    m.lathe([(0, 0), (0.105, 0), (0.125, 0.02), (0.118, 0.2), (0.125, 0.215), (0.1, 0.215), (0.095, 0.2), (0, 0.19)], body, W(0, H, -0.02), 14)
    m.torus(0.105, 0.02, W(0, -0.06, -0.06), C['can2'], arc=math.pi * 1.05, rot=RZ(90) @ RY(-10), segs=12, tube=6)                         # 손잡이(위 · 뒤로 둥글게)
    p0, p1 = W(0, H + 0.07, 0.08), W(0, H + 0.26, 0.36)
    tube(m, [p0, p0.lerp(p1, 0.5), p1], 0.03, C['can'], 7, 0.022)                                                                            # 주둥이
    d = (p1 - p0).normalized(); R = d.to_track_quat('Z', 'Y').to_matrix()
    m.lathe([(0, -0.01), (0.03, 0), (0.07, 0.05), (0.07, 0.062), (0, 0.07)], lambda p: C['canb'], p1, 10, R)                                # 물이 나오는 꼭지
    return m.done('can', gloss, ao=0.3, shade=0.08)

# ───────────────────────── 식물 ─────────────────────────
def plants(matte, gloss):
    # 흙 두둑
    m = Mk(); rnd = random.Random(3)
    m.lathe([(0, 0.075), (0.09, 0.07), (0.17, 0.045), (0.215, 0.012), (0.23, 0.0)], lambda p: mix(C['soil2'], mix(C['soil'], C['soil3'], sm(p.z / 0.075)), sm(p.z / 0.03 + 0.25)), (0, 0, 0), 12)
    for i in range(5):
        a = i * 1.4 + 0.4; r = 0.15 + 0.05 * (i % 2); blob(m, 0.022 + 0.008 * (i % 3), W(math.cos(a) * r, 0.035 - r * 0.1, math.sin(a) * r), C['soil3'] if i % 2 else C['soil2'], (1, 1, 0.7), None, 6)
    m.done('mound', matte, ground=0, ao=0.4, shade=0.0)
    # 1 씨앗 — 반쯤 묻힌 통통한 씨, 줄무늬, 꼭대기에 연둣빛 싹눈이 말려 올라온다
    m = Mk(); sc = lambda p: mix(C['seed'], C['seed2'], 0.5 + 0.5 * math.sin(p.x * 80)) if p.z < 0.17 else C['seed']
    blob(m, 0.082, W(0, 0.105, 0.01), lambda p: mix(C['seed2'], C['seed'], sm((p.z - 0.05) / 0.09)) if abs(math.sin(p.x * 46)) < 0.25 else C['seed'], (0.92, 0.86, 1.22), RX(-14) @ RY(10), 14)
    tube(m, [W(0.0, 0.185, 0.0), W(0.012, 0.225, 0.004), W(0.032, 0.245, 0.006), W(0.052, 0.238, 0.006)], 0.013, C['shoot'], 6, 0.009); blob(m, 0.02, W(0.058, 0.232, 0.006), C['leaf2'], (1.1, 0.8, 0.9), None, 6)
    m.done('seed', gloss, ao=0.3, shade=0.1)
    # 2 새싹 — 가는 줄기에 통통한 떡잎 둘
    m = Mk(); tip = stem(m, 0.17, 0.01, 0.019, C['leaf2'])
    for side in (-1, 1): blob(m, 0.085, W(side * 0.08, 0.2, 0.012), lambda p: mix(C['leaf'], C['leaf2'], sm(abs(p.x) / 0.15)), (1.0, 0.66, 0.3), RY(-side * 26), 10)
    blob(m, 0.022, W(0, 0.185, 0.012), C['shoot'], (1, 1, 1), None, 6)
    m.done('sprout', matte, ao=0.3, shade=0.08)
    # 3 꽃봉오리 — 줄기와 잎 둘, 꽃받침에 싸인 오므린 봉오리
    m = Mk(); stem(m, 0.32, 0.02); leaf(m, 0.09, -1, 0.95, 30); leaf(m, 0.16, 1, 0.8, 34)
    for i in range(4):
        a = i / 4 * TAU + 0.6; blob(m, 0.03, W(math.cos(a) * 0.026, 0.335, 0.02 + math.sin(a) * 0.026), C['leaf3'], (0.75, 0.75, 1.5), None, 6)
    m.done('bud_g', matte, ao=0.3, shade=0.08)
    m = Mk(); m.lathe([(0, 0), (0.03, 0.006), (0.052, 0.045), (0.05, 0.085), (0.03, 0.125), (0.01, 0.15), (0, 0.155)], lambda p: gray(0.74 + 0.4 * sm((p.z - 0.33) / 0.15)) * (0.9 if math.sin(math.atan2(p.y + 0.02, p.x) * 3 + p.z * 30) > 0.6 else 1.0), W(0, 0.325, 0.02), 10)
    m.done('bud_c', matte, ao=0.15, shade=0.0)
    # 4 꽃 — 줄기와 잎 셋 · 꽃술. 머리는 카메라 쪽으로 기운다
    hx, hy, hz = HEAD; HR = RX(90 - HEAD_TILT)              # 머리의 틀: z 축(꽃이 보는 쪽)이 위에서 카메라 쪽으로 기운다
    def on_head(u, v, w):                                       # 머리 틀 좌표(u 오른쪽 · v 꽃잎 면의 위 · w 꽃이 보는 쪽) → 블렌더 좌표
        return W(hx, hy, hz) + HR @ Vector((u, v, w))
    m = Mk(); stem(m, hy - 0.02, hz - 0.01, 0.018); leaf(m, 0.1, -1, 1.1, 26); leaf(m, 0.19, 1, 0.95, 30); leaf(m, 0.27, -1, 0.7, 38)
    blob(m, 0.035, on_head(0, 0, -0.03), C['leaf3'], (1, 1, 0.7), HR, 8)
    m.done('flower_g', matte, ao=0.3, shade=0.08)
    m = Mk(); blob(m, 0.05, on_head(0, 0, 0.012), lambda p: mix(C['yolk2'], C['yolk'], sm((p.z - hy) / 0.04 + 0.5)), (1, 1, 0.55), HR, 10)
    m.done('flower_y', matte, ao=0.0, shade=0.0)
    # 꽃잎 네 꼴(흰 바탕 — 놀이가 색을 곱한다). 가운데로 갈수록 살짝 짙다
    pc = lambda p, c=W(hx, hy, hz): gray(0.78 + 0.32 * sm(((p - c).length - 0.04) / 0.1))
    m = Mk()                                                    # 데이지: 둥근 꽃잎 아홉
    for i in range(9):
        a = i / 9 * TAU; blob(m, 0.062, on_head(math.cos(a) * 0.092, math.sin(a) * 0.092, 0.0), pc, (1.0, 0.5, 0.2), HR @ RZ(math.degrees(a)), 8)
    m.done('fl0_c', matte, ao=0.12, shade=0.0)
    m = Mk()                                                    # 튤립: 오므린 잔 — 꽃잎 여섯이 겹친다(위를 본다)
    tc = W(hx, hy - 0.02, hz - 0.01)
    for i in range(6):
        a = i / 6 * TAU; r = 0.05 if i % 2 else 0.036
        blob(m, 0.07, tc + Vector((math.cos(a) * r, math.sin(a) * r, 0.065 + (0.0 if i % 2 else 0.012))), lambda p, c=tc: gray(0.76 + 0.36 * sm((p.z - c.z) / 0.14)), (0.62, 0.3, 1.25), RZ(math.degrees(a) + 90) @ RX(-10), 8)
    m.done('fl1_c', matte, ao=0.12, shade=0.0)
    m = Mk()                                                    # 수국 공: 작은 꽃 덩이가 둥글게 모였다
    bc = W(hx, hy + 0.02, hz - 0.01); blob(m, 0.085, bc, gray(0.78), (1, 1, 0.95), None, 10); rnd = random.Random(4)
    for i in range(16):
        y = 1 - (i + 0.5) / 16 * 1.75; r = math.sqrt(max(0, 1 - y * y)); a = i * 2.4
        d = Vector((math.cos(a) * r, -abs(math.sin(a) * r) if i % 3 else math.sin(a) * r, y)); blob(m, 0.04, bc + d * 0.078, gray(0.9 + 0.22 * (i % 3) / 2), (1, 1, 1), None, 6)
    m.done('fl2_c', matte, ao=0.18, shade=0.0)
    m = Mk()                                                    # 별꽃: 뾰족한 꽃잎 다섯
    for i in range(5):
        a = i / 5 * TAU + math.pi / 2
        m.lathe([(0, 0.0), (0.045, 0.035), (0.04, 0.075), (0.016, 0.13), (0, 0.155)], pc, on_head(math.cos(a) * 0.02, math.sin(a) * 0.02, 0.0), 6, HR @ RZ(math.degrees(a) - 90) @ RX(-82) @ Matrix.Diagonal((1.0, 0.38, 1.0)))
    m.done('fl3_c', matte, ao=0.12, shade=0.0)
    # 5 열매 — 잎이 더 무성하고, 꽃 자리에 둥근 열매와 별 꼴 꼭지
    m = Mk(); stem(m, hy - 0.05, hz - 0.01, 0.021); leaf(m, 0.09, -1, 1.2, 22); leaf(m, 0.16, 1, 1.15, 26); leaf(m, 0.24, -1, 0.95, 32); leaf(m, 0.3, 1, 0.8, 38); leaf(m, 0.13, 1, 0.8, 8, None, -0.05)
    fc = W(hx, hy + 0.03, hz)
    for i in range(5):
        a = i / 5 * TAU + 0.3; blob(m, 0.034, fc + Vector((math.cos(a) * 0.045, math.sin(a) * 0.045, 0.098)), C['leaf3'], (1.5, 0.6, 0.3), RZ(math.degrees(a)) @ RY(18), 6)
    tube(m, [fc + Vector((0, 0, 0.1)), fc + Vector((0.008, 0, 0.14)), fc + Vector((0.026, 0, 0.16))], 0.012, C['leaf3'], 5, 0.008)
    m.done('fruit_g', matte, ao=0.3, shade=0.08)
    m = Mk(); L = Vector((-0.45, -0.6, 0.66)).normalized()
    m.lathe([(0, -0.1), (0.05, -0.092), (0.092, -0.06), (0.112, -0.01), (0.108, 0.045), (0.08, 0.088), (0.04, 0.104), (0, 0.098)], lambda p, c=fc: gray(0.8 + 0.2 * sm((p - c).normalized().dot(L)) + 0.9 * sm(((p - c).normalized().dot(L) - 0.9) / 0.07)), fc, 14)
    m.done('fruit_c', gloss, ao=0.1, shade=0.06)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = material('garden_matte', 0.86), material('garden_gloss', 0.32)
    place(matte); can(gloss); plants(matte, gloss)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes')
    for o in bpy.data.objects: print('OBJ', o.name, len(o.data.vertices), 'verts', sum(len(p.vertices) - 2 for p in o.data.polygons), 'tris')

if __name__ == '__main__':
    build()
