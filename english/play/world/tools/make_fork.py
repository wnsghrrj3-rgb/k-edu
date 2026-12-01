"""모험 기차 T2 「왼쪽? 오른쪽?」의 모형 한 벌 — 위에서 본 철길 조각(곧은 길 + 갈림길) · 선로 바꾸는 손잡이와 화살 · 지붕 없는 작은 기차 · 닿는 곳 여섯(숲 역 · 폭포 · 풍선 들판 · 사과밭 역 · 흔들다리 · 버섯 숲)과
빈 숲 조각을 블렌더로 빚는다(묶음 7-2). 받아 온 모형 없음. 빚는 틀(TMk)과 빛깔 · 나무 · 풀은 make_train.py(← make_lab.py 의 Mk · PAL) 것을 그대로 쓴다.
실행(화면 없이):  blender -b --python english/play/world/tools/make_fork.py   → english/play/world/assets/fork.glb (500KB 아래 · 삼각형 1.5만 아래)
좌표: 전부 놀이 좌표(x 오른쪽 · y 위 · z 카메라 쪽). 기차는 −z 쪽(화면 위)으로 간다. 땅 y = 0 · 레일 윗면 y = RAIL.
숲은 벽돌처럼 쌓인 조각으로 깔린다 — 조각 하나(node)의 원점은 갈림길이 갈라지는 점이다: 곧은 길이 z = +STR 에서 0 까지 오고, 두 길이 0 에서 −LB 까지 가며 x = ±DX 로 벌어진다
(x = ±DX × smooth(s / LB) — 놀이 zones/fork/fork.js 가 같은 식으로 기차를 몬다). 닿는 곳(p…)은 그 조각의 곧은 길 둘레(z = 3 ~ 9.4 · 철길 둘레 |x| < 1.25 는 비운다)에 놓는다.
물체 이름이 약속이다(놀이가 이름으로 찾는다):
  node(철길 + 갈림길 둘레의 나무) · points(선로 혀 — 뿌리가 원점 · −z 로 뻗는다) · stand(손잡이 받침) · lever2(손잡이 — 밑동이 원점) · signPost(화살 기둥) · arrow(화살 — 가운데가 원점 · +x 를 가리킨다) · chev(길 위 갈매기 표 — −z 를 가리킨다)
  loco2(지붕 없는 기관차 — 가운데 아래가 원점 · +x 가 앞 · 기관실 바닥 y = CAB_Y, 가운데 x = CAB_X) · coachY · coachM(짧은 짐칸 — 길이 1.3 · 바닥 y = COACH_Y) · hat(기관사 모자)
  pHome · pWaterfall · pBalloons · pOrchard · pBridge · pWoods · pGrove(닿는 곳과 빈 숲 — 원점은 그 조각의 node 원점)
  rainbow(무지개 — 땅 가운데가 원점) · balloon(풍선 — 매듭이 원점 · 흰빛: 놀이가 물들인다) · apple(사과 — 가운데가 원점) · plank(다리 판자 — 가운데가 원점) · fish(물고기 — +x 가 머리) · shroom(큰 버섯 — 밑이 원점)
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import material, rgb, mix, RX, RY, RZ
from make_train import TMk, C as CT, P, RZP, ALONG_X, ALONG_Z, sm

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'fork.glb'))
DX = 4.6; LB = 5.0; LEG = 14.0; STR = LEG - LB; RAIL = 0.14; GAUGE = 0.56; CAB_Y = 0.62; CAB_X = -0.66; COACH_Y = 0.58
C = dict(CT); C.update({k: rgb(v) for k, v in dict(
    pine='#3f9a62', pine2='#2f8156', pine3='#5fbf7c', deep='#2c7450', deep2='#215e44', shade='#84c45c', patch='#b6e486', patch2='#93cf66',
    rock='#a9a49c', rock2='#7f7a7c', rock3='#bfb8ac', moss='#8fcf6a', water='#6fc4ec', water2='#4aa9de', water3='#b5e6f8', foam='#ffffff', sand='#ecd9a4', sand2='#d9c184',
    apple='#e8402f', apple2='#c22a22', cap='#ef5a48', cap2='#cf3f36', stem='#f6ecd8', fish='#ff9a3c', fish2='#ffcf6a', plank='#d39a5c', plank2='#b97c48', rope='#e8d6a8',
    tent='#ff5f8a', tent2='#fff3f0', arrow='#ffc21a', arrow2='#f08a1a', r1='#ff6b5e', r2='#ffb44a', r3='#ffe45c', r4='#7fd66a', r5='#5cb8f2', r6='#a98be6').items()})
def xc(b, s): t = sm(s / LB); return b * DX * t * t * (3 - 2 * t)

# ───────────────────────── 빚는 손 ─────────────────────────
def flat(m, L, W, x, y, z, col, R=None):
    """위만 보이는 얇은 판(네 점) — 위에서 내려다보는 놀이라 옆면을 빚지 않는다."""
    M = Matrix.Translation(P(x, y, z)) @ (R.to_4x4() if R else Matrix.Identity(4)); vs = [m.bm.verts.new(M @ Vector((sx * L / 2, sy * W / 2, 0))) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; m.bm.faces.new(vs); m._paint(vs, col); return vs
def track(m, pts, dy=0.0, sl=0.82):
    """가운데 금 pts [(x, z)…] 를 따라 자갈 · 침목 · 레일을 놓는다(전부 윗면만)."""
    for i, ((x0, z0), (x1, z1)) in enumerate(zip(pts, pts[1:])):
        L = math.hypot(x1 - x0, z1 - z0); R = RZ(math.degrees(math.atan2(-(z1 - z0), x1 - x0))); cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; nx, nz = -(z1 - z0) / L, (x1 - x0) / L
        flat(m, L + 0.12, 1.6, cx, 0.03 + dy, cz, C['ballast'] if i % 2 else C['ballast2'], R)
        for sg in (-1, 1): flat(m, L + 0.05, 0.085, cx + nx * sg * GAUGE, RAIL + dy, cz + nz * sg * GAUGE, C['rail'], R)
        n = max(1, round(L / sl))
        for k in range(n): t = (k + 0.5) / n; flat(m, 0.26, 1.36, x0 + (x1 - x0) * t, 0.075 + dy, z0 + (z1 - z0) * t, C['wood2'] if (i + k) % 2 else C['wood'], R)
def tuft(m, x, z, k=1.0, col=None):
    for dx, dz, r in ((0, 0, 0.13), (0.13, 0.05, 0.1)): m.l([(r * k, 0), (r * k * 0.5, 0.2 * k), (0, 0.3 * k)], x + dx * k, 0, z + dz * k, col or C['leaf'], 5)
def bloom(m, x, z, col, k=1.0):
    m.l([(0, 0), (0.1 * k, 0.05 * k), (0.085 * k, 0.1 * k), (0, 0.1 * k)], x, 0.05 * k, z, lambda p, x=x, z=z: C['yellow'] if math.hypot(p.x - x, -p.y - z) < 0.04 * k else col, 6)

def blob(m, x, z, r, col=None): m.l([(0, 0), (r, 0.004)], x, 0.006, z, col or C['shade'], 8)       # 나무 밑 그늘(그림자 대신)
def pine(m, x, z, k=1.0, c0=None, c1=None):
    c0 = c0 or C['pine']; c1 = c1 or C['pine2']; blob(m, x, z + 0.15 * k, 0.75 * k)
    m.l([(0.11 * k, 0), (0.08 * k, 0.45 * k)], x, 0, z, C['trunk'], 5)
    for i, (r, y, h) in enumerate(((0.78, 0.35, 0.95), (0.6, 0.95, 0.85), (0.4, 1.5, 0.8))): m.l([(r * k, 0.0), (r * k * 0.45, h * k * 0.5), (0, h * k)], x, y * k, z, lambda p, i=i, y=y, h=h: mix(c1, c0, i / 2) * (0.82 + 0.18 * sm((p.z - y * k) / (h * k * 0.6))), 7, RZ(i * 25))
def rtree(m, x, z, k=1.0, c0=None, c1=None, segs=7):
    c0 = c0 or C['leaf3']; c1 = c1 or C['leaf']; blob(m, x, z + 0.2 * k, 0.9 * k)
    m.l([(0.13 * k, 0), (0.09 * k, 0.9 * k)], x, 0, z, C['trunk'], 5)
    col = lambda p, y0=0.8 * k, h=1.5 * k: mix(c1, c0, sm((p.z - y0) / h))
    m.o(0.74 * k, x, 1.45 * k, z, col, (1, 0.88, 1), segs); m.o(0.5 * k, x - 0.5 * k, 1.2 * k, z + 0.15 * k, col, segs=segs); m.o(0.48 * k, x + 0.5 * k, 1.25 * k, z - 0.1 * k, col, segs=segs)
def bush(m, x, z, k=1.0, col=None): blob(m, x, z + 0.1, 0.5 * k); m.o(0.42 * k, x, 0.24 * k, z, col or C['leaf'], (1.2, 0.8, 1), segs=6); m.o(0.3 * k, x + 0.36 * k, 0.2 * k, z + 0.1 * k, col or C['leaf3'], segs=6)
def rock(m, x, z, k=1.0, col=None): m.o(0.34 * k, x, 0.14 * k, z, col or (lambda p: mix(C['rock2'], C['rock3'], sm(p.z / (0.4 * k)))), (1.25, 0.75, 1), segs=5)
def patch(m, x, z, r, col=None): m.l([(0, 0), (r, 0.001)], x, 0.003, z, col or C['patch'], 9)
def flowers(m, rnd, n, box, cols=('petal', 'pink', 'coral', 'lilac', 'white'), k=(1.2, 1.9)):
    for _ in range(n):
        x, z = rnd.uniform(box[0], box[1]), rnd.uniform(box[2], box[3])
        if abs(x) < 1.3: x = math.copysign(1.3 + abs(x) * 0.5, x or 1)
        bloom(m, x, z, C[rnd.choice(cols)], rnd.uniform(*k))
def roof(m, x, y, z, hw, h, L, col):   # 맞배지붕(마루가 z 쪽으로 눕는다 — 카메라에서 박공과 두 물매가 다 보인다). y = 처마 높이 · hw = 반 너비 · h = 마루 높이
    a0, a1, a2, b0, b1, b2 = [m.bm.verts.new(P(x + sx * hw, y + (0 if sx else h), z + sz * L / 2)) for sz in (-1, 1) for sx in (-1, 0, 1)]
    for f in ((a0, b0, b1, a1), (a1, b1, b2, a2), (b0, b2, b1), (a0, a1, a2), (a0, a2, b2, b0)): m.bm.faces.new(f)
    m._paint([a0, a1, a2, b0, b1, b2], col)
def disc(m, x, y, z, rx, rz, col, n=14, rings=(0.55, 1.0)):   # 납작한 둥근 판(못 · 모래 둑)
    c = m.bm.verts.new(P(x, y, z)); prev = None; vs = [c]
    for k in rings:
        ring = [m.bm.verts.new(P(x + math.cos(i / n * math.tau) * rx * k, y, z + math.sin(i / n * math.tau) * rz * k)) for i in range(n)]; vs += ring
        for i in range(n): j = (i + 1) % n; m.bm.faces.new((c, ring[j], ring[i]) if prev is None else (prev[i], prev[j], ring[j], ring[i]))
        prev = ring
    m._paint(vs, col)

# ───────────────────────── 철길 조각 · 갈림길의 것들 ─────────────────────────
def node(mat):
    m = TMk(); rnd = random.Random(21)
    track(m, [(0, STR), (0, 0)])
    for b, dy in ((-1, 0.003), (1, 0.006)): track(m, [(xc(b, LB * i / 7), -LB * i / 7) for i in range(8)], dy)
    for x, z, r in ((-3.2, 1.0, 1.3), (3.3, -0.6, 1.1), (0, -3.6, 1.0), (3.2, 2.2, 0.9), (-2.6, -1.6, 0.8)): patch(m, x, z, r, C['patch'] if r > 1 else C['patch2'])
    # 갈라지는 두 길 사이(쐐기)와 바깥
    pine(m, 0, -4.0, 1.05); pine(m, -1.25, -4.75, 0.8, C['pine3'], C['pine']); pine(m, 1.3, -4.7, 0.85); bush(m, 0.1, -2.95, 0.8)
    rtree(m, -3.7, 0.9, 1.0); pine(m, -4.0, -1.3, 0.95, C['pine3'], C['pine']); pine(m, -2.7, 2.2, 0.8); bush(m, -2.4, 0.2, 0.9, C['leaf3'])
    pine(m, 3.9, -1.1, 1.0); rtree(m, 3.7, 1.9, 0.9, C['leaf'], C['leaf2']); bush(m, 2.6, -0.4, 0.8); rock(m, 3.0, 0.9, 1.1); rock(m, -1.9, -1.2, 0.8)
    for _ in range(3): tuft(m, rnd.choice((-1, 1)) * rnd.uniform(1.4, 4.3), rnd.uniform(-1.5, 2.8), rnd.uniform(0.9, 1.4), C[rnd.choice(('leaf', 'leaf3', 'leaf2'))])
    flowers(m, rnd, 5, (-4.3, 4.3, -0.8, 2.8))
    m.fin('node', mat, angle=76, ao=0.3, shade=0.0)

def switch_bits(matte, gloss):
    m = TMk()                                                                            # 선로 혀: 노란 쐐기(어느 길로 놓였는지 가장 먼저 보이는 것)
    tip = lambda p: mix(C['gold2'], C['yellow'], sm(p.y / 1.6))
    for sg in (-1, 1): m.b(0.09, 0.07, 1.7, sg * 0.2, RAIL + 0.0, -0.85, tip, RZ(sg * -6.5))
    m.b(0.5, 0.05, 0.2, 0, RAIL - 0.02, -0.12, C['dark']); m.o(0.09, 0, RAIL + 0.05, -1.66, C['red'], segs=6)
    m.fin('points', gloss, ao=0.0, shade=0.0)
    m = TMk(); m.b(0.5, 0.16, 0.5, 0, 0.08, 0, C['dark']); m.b(0.36, 0.1, 0.36, 0, 0.2, 0, C['steel'])
    for sx in (-1, 1): m.l([(0.06, 0), (0.06, 0.04), (0, 0.05)], sx * 0.34, 0.22, 0, C['red'] if sx < 0 else C['blue'], 5)
    m.fin('stand', gloss, ground=0, ao=0.3, shade=0.0)
    m = TMk(); m.l([(0, 0), (0.055, 0), (0.04, 0.95), (0, 0.95)], 0, 0, 0, lambda p: C['cream'] if 0.4 < p.z < 0.54 else C['dark'], 7); m.o(0.19, 0, 1.04, 0, lambda p: mix(C['red2'], C['red'], sm((p.z - 0.9) / 0.3)), segs=10)
    m.fin('lever2', gloss, ao=0.15, shade=0.0)
    m = TMk(); m.l([(0, 0), (0.09, 0), (0.07, 1.75), (0, 1.75)], 0, 0, 0, lambda p: C['wood3'] if int(p.z / 0.3) % 2 else C['wood'], 6); m.l([(0, 0), (0.22, 0), (0.16, 0.1), (0, 0.12)], 0, 0, 0, C['stone2'], 7); blob(m, 0, 0.1, 0.5)
    m.fin('signPost', matte, ground=0, ao=0.3, shade=0.0)
    m = TMk(); pts = [(-0.78, -0.2), (0.12, -0.2), (0.12, -0.46), (0.86, 0), (0.12, 0.46), (0.12, 0.2), (-0.78, 0.2)]      # 화살(카메라를 보는 판)
    f = [m.bm.verts.new(P(x, y, 0.05)) for x, y in pts]; bk = [m.bm.verts.new(P(x, y, -0.05)) for x, y in pts]; m.bm.faces.new(f); m.bm.faces.new(bk[::-1])
    for i in range(len(pts)): j = (i + 1) % len(pts); m.bm.faces.new((f[j], f[i], bk[i], bk[j]))
    m._paint(f + bk, lambda p: mix(C['arrow2'], C['arrow'], sm((p.x + 0.8) / 1.5)))
    m.l([(0, 0), (0.1, 0), (0.1, 0.03), (0, 0.04)], 0, 0, 0.05, C['cream'], 8, RX(90)); m.b(0.5, 0.08, 0.02, -0.4, 0, 0.06, C['cream'])
    m.fin('arrow', matte, angle=40, ao=0.0, shade=0.0)
    m = TMk()
    for sg in (-1, 1): m.b(0.52, 0.025, 0.15, sg * 0.17, 0.012, 0, C['white'], RZ(sg * 38))
    m.fin('chev', matte, ao=0.0, shade=0.0)

# ───────────────────────── 기차(위에서 내려다본다 — 지붕이 없다) ─────────────────────────
def train(matte, gloss):
    m = TMk(); bc = 1.1
    boil = lambda p: C['dark'] if p.x > 1.02 else (C['gold'] if (0.2 < p.x < 0.3 or 0.82 < p.x < 0.92) else C['red'])
    m.l([(0, 0), (0.44, 0), (0.44, 0.39), (0.46, 0.4), (0.46, 0.5), (0.44, 0.51), (0.44, 1.01), (0.46, 1.02), (0.47, 1.12), (0.47, 1.3), (0.38, 1.36), (0, 1.38)], -0.2, bc, 0, boil, 14, ALONG_X)
    m.l([(0, 0), (0.16, 0), (0.16, 0.03), (0, 0.035)], 1.18, bc, 0, C['yellow'], 10, ALONG_X)                          # 앞 등
    m.b(2.5, 0.12, 1.0, 0.0, 0.68, 0, C['red2']); m.b(2.1, 0.2, 0.6, 0.05, 0.5, 0, C['dark'])
    m.l([(0.13, 0), (0.12, 0.26), (0.2, 0.44), (0.23, 0.52), (0.19, 0.56), (0.12, 0.5), (0, 0.44)], 0.82, bc + 0.42, 0, lambda p: C['gold'] if p.z > bc + 0.88 else C['dark'], 12)   # 굴뚝
    m.l([(0.19, 0), (0.19, 0.1), (0.12, 0.2), (0, 0.23)], 0.3, bc + 0.4, 0, C['gold'], 10)                             # 김 통
    for sz in (-1, 1):
        for x, r in ((-0.72, 0.3), (-0.02, 0.3), (0.72, 0.24)): m.l([(r, -0.05), (r, 0.05), (r * 0.5, 0.07), (0, 0.07)], x, RAIL + r, sz * 0.56, lambda p, x=x, r=r: C['dark'] if math.hypot(p.x - x, p.z - RAIL - r) > r * 0.8 else C['red2'], 10, ALONG_Z if sz > 0 else RX(-90))
    m.b(0.1, 0.24, 1.04, 1.22, 0.6, 0, C['red2']); m.b(0.32, 0.32, 0.9, 1.36, 0.36, 0, C['gold2'], RZP(-32))   # 받이판 · 앞 삽
    cx = CAB_X; m.b(1.06, 0.1, 1.12, cx, CAB_Y - 0.05, 0, C['wood3'])                                                   # 기관실: 바닥 · 낮은 벽 넷 · 앞벽만 조금 높다(화덕)
    stripe = lambda p: C['cream'] if CAB_Y + 0.14 < p.z < CAB_Y + 0.27 else C['red']
    for sz in (-1, 1): m.b(1.06, 0.44, 0.09, cx, CAB_Y + 0.2, sz * 0.54, stripe)
    m.b(0.09, 0.44, 1.1, cx - 0.5, CAB_Y + 0.2, 0, stripe); m.b(0.1, 0.74, 1.1, cx + 0.5, CAB_Y + 0.35, 0, C['red'])
    m.b(0.06, 0.06, 1.16, cx + 0.5, CAB_Y + 0.74, 0, C['gold']); m.b(0.04, 0.2, 0.34, cx + 0.43, CAB_Y + 0.3, 0, C['fire'])
    for sx in (-0.5, 0.5):
        for sz in (-0.54, 0.54): m.o(0.075, cx + sx, CAB_Y + (0.78 if sx > 0 else 0.48), sz, C['gold'], segs=5)
    m.b(0.18, 0.12, 0.16, -1.3, 0.47, 0, C['steel'])
    m.fin('loco2', gloss, ground=0, ao=0.45, shade=0.06)
    for name, col, col2 in (('coachY', C['yellow'], C['gold2']), ('coachM', C['mint'], C['teal'])):
        m = TMk(); body = lambda p, col=col, col2=col2: col2 if p.z < COACH_Y + 0.02 else col; Lc = 1.3
        m.b(Lc - 0.2, 0.14, 0.72, 0, 0.42, 0, C['dark']); m.b(Lc, 0.1, 1.04, 0, COACH_Y - 0.05, 0, col2); m.b(Lc - 0.3, 0.06, 0.8, 0, COACH_Y + 0.02, 0, C['wood3'])
        for sz in (-1, 1):
            m.b(Lc, 0.3, 0.08, 0, COACH_Y + 0.15, sz * 0.5, body); m.b(Lc + 0.08, 0.07, 0.13, 0, COACH_Y + 0.32, sz * 0.5, C['cream'])
            for x in (-0.36, 0.36): m.l([(0.22, -0.04), (0.22, 0.04), (0, 0.06)], x, RAIL + 0.22, sz * 0.56, lambda p, x=x: C['dark'] if math.hypot(p.x - x, p.z - RAIL - 0.22) > 0.17 else C['red2'], 10, ALONG_Z if sz > 0 else RX(-90))
        for sx in (-1, 1):
            m.b(0.08, 0.3, 1.0, sx * (Lc / 2 - 0.03), COACH_Y + 0.15, 0, body); m.b(0.13, 0.07, 1.1, sx * (Lc / 2 - 0.03), COACH_Y + 0.32, 0, C['cream']); m.b(0.14, 0.1, 0.16, sx * (Lc / 2 + 0.06), 0.45, 0, C['steel'])
            for sz in (-1, 1): m.o(0.07, sx * (Lc / 2 - 0.02), COACH_Y + 0.4, sz * 0.5, C['gold'], segs=5)
        m.fin(name, gloss, ground=0, ao=0.4, shade=0.08)
    m = TMk(); stripe = lambda p: C['blue2'] if p.z < 0.05 else (C['white'] if int((math.atan2(p.y, p.x) + math.pi) / math.tau * 12 + 0.5) % 2 else C['blue'])
    m.l([(0.2, 0), (0.215, 0.03), (0.22, 0.13), (0.2, 0.19), (0.12, 0.22), (0, 0.225)], 0, 0, 0, stripe, 16); m.o(0.19, 0, 0.025, 0.19, C['blue2'], (1.05, 0.14, 0.8), segs=10); m.o(0.035, 0, 0.23, 0, C['gold'], segs=6)
    m.fin('hat', matte, angle=70, ao=0.25, shade=0.0)

# ───────────────────────── 닿는 곳 여섯 + 빈 숲 ─────────────────────────
def hut(m, x, y, z, w=1.5, h=1.15, d=1.1, rc=None, R=0.72):
    m.b(w, h, d, x, y + h / 2, z, lambda p: mix(C['wall2'], C['wall'], sm((p.z - y) / h)))
    roof(m, x, y + h - 0.06, z, w / 2 + 0.22, R, d + 0.45, rc or (lambda p: mix(C['roof2'], C['roof'], sm((p.z - y - h) / R))))
    m.b(0.46, 0.74, 0.05, x - 0.32, y + 0.37, z + d / 2 + 0.01, C['teal']); m.b(0.44, 0.36, 0.05, x + 0.36, y + 0.66, z + d / 2 + 0.01, C['sky'], bev=0.015); m.o(0.03, x - 0.16, y + 0.36, z + d / 2 + 0.04, C['gold'], segs=5)

def p_home(mat):
    m = TMk(); rnd = random.Random(3)
    m.b(3.1, 0.3, 4.6, 2.9, 0.15, 6.3, lambda p: C['yellow'] if (p.z > 0.28 and p.x < 1.62) else mix(C['plat2'], C['plat'], sm(p.z / 0.3)))   # 승강장(노란 금)
    hut(m, 3.3, 0.3, 6.9); m.b(1.0, 0.07, 0.34, 3.2, 0.6, 4.9, C['wood3'], bev=0.02); m.b(1.0, 0.28, 0.06, 3.2, 0.86, 4.74, C['wood3'], bev=0.02)
    for sx in (-0.4, 0.4): m.b(0.07, 0.3, 0.3, 3.2 + sx, 0.45, 4.9, C['wood'])
    m.l([(0, 0), (0.05, 0), (0.04, 1.7), (0, 1.7)], 1.85, 0.3, 8.2, C['teal2'], 6); m.b(0.46, 0.05, 0.05, 2.05, 1.96, 8.2, C['teal2'])                 # 종 걸이
    m.l([(0, 0), (0.17, 0), (0.15, 0.08), (0.1, 0.2), (0.04, 0.26), (0, 0.27)], 2.24, 1.66, 8.2, C['gold'], 10); m.o(0.045, 2.24, 1.63, 8.2, C['gold2'], segs=6)
    for x in (2.0, 4.1): m.b(0.5, 0.2, 0.26, x, 0.4, 5.75 if x > 3 else 4.2, C['wood']); [m.o(0.1, x + d, 0.56, 5.75 if x > 3 else 4.2, c, segs=6) for d, c in ((-0.15, C['pink']), (0.0, C['petal']), (0.15, C['coral']))]
    for i, (x, z, a) in enumerate(((-3.0, 5.0, 12), (-3.05, 5.34, 8), (-3.02, 5.17, 10))): m.l([(0, 0), (0.17, 0), (0.17, 1.3), (0, 1.3)], x - 0.6, 0.17 + (0.3 if i == 2 else 0), z, C['wood3'] if i % 2 else C['wood'], 7, RZ(a) @ ALONG_X)   # 통나무 더미
    m.l([(0, 0), (0.3, 0), (0.27, 0.3), (0, 0.32)], -2.3, 0, 8.6, lambda p: C['wood3'] if p.z > 0.28 else C['wood2'], 8)
    rtree(m, -3.6, 7.2, 1.15, segs=8); pine(m, -2.3, 3.8, 0.9); pine(m, -4.0, 4.0, 1.0, C['pine3'], C['pine']); bush(m, -1.9, 6.3, 0.9); pine(m, 4.1, 9.0, 0.8); bush(m, 1.9, 3.6, 0.7, C['leaf3'])
    patch(m, -3.0, 6.3, 1.4); flowers(m, rnd, 7, (-4.2, -1.4, 3.4, 9.2))
    m.fin('pHome', mat, angle=76, ground=0, ao=0.4, shade=0.0)

def p_waterfall(mat):
    m = TMk(); rnd = random.Random(5); rk = lambda top: (lambda p: mix(C['rock2'], C['rock3'], sm(p.z / top)))
    # 왼쪽 벼랑(바위 더미) + 철길 위로 걸친 바위 문 — 물이 문에서 철길로 쏟아진다(물줄기는 놀이가 흘린다)
    for x, y, z, r, sc in ((-3.5, 1.2, 6.5, 1.5, (1, 1.25, 1.1)), (-2.5, 1.0, 7.6, 1.2, (1, 1.2, 1)), (-2.3, 1.1, 5.6, 1.1, (1, 1.45, 1)), (-4.1, 0.8, 8.4, 1.0, (1, 1.1, 1)), (-4.0, 0.7, 4.7, 0.9, (1, 1.1, 1)), (-1.75, 1.3, 6.4, 0.62, (0.9, 2.2, 1.2)), (1.75, 1.3, 6.4, 0.6, (0.9, 2.25, 1.2)), (2.5, 0.5, 6.9, 0.8, (1.2, 0.9, 1))):
        m.o(r, x, y, z, rk(3.0), sc, segs=8)
    m.b(4.4, 0.62, 1.5, 0, 2.95, 6.4, rk(3.2), bev=0.16); m.o(1.0, -1.2, 3.25, 6.3, C['moss'], (1.6, 0.22, 0.8), segs=7); m.o(0.8, 1.3, 3.25, 6.5, C['moss'], (1.3, 0.2, 0.8), segs=7)
    m.b(1.9, 0.08, 1.2, 0, 3.27, 6.5, C['water'], bev=0.03); m.b(2.0, 0.3, 0.08, 0, 3.1, 7.17, C['water3'])                                             # 문 위의 물 · 넘치는 턱
    m.o(1.0, -2.9, 2.5, 6.6, C['moss'], (1.5, 0.25, 1.2), segs=7); m.o(0.8, -3.9, 1.72, 8.3, C['moss'], (1.2, 0.2, 1.0), segs=6); m.o(0.7, -2.4, 2.26, 7.7, C['moss'], (1.2, 0.2, 1.0), segs=6); m.o(0.6, -3.9, 1.5, 4.8, C['moss'], (1.2, 0.2, 1.0), segs=6); pine(m, -3.6, 5.9, 0.6); m.o(0.4, -2.2, 2.3, 7.4, C['leaf3'], (1.2, 0.8, 1), segs=6)
    wat = lambda p: mix(C['water2'], C['water3'], 0.5 + 0.5 * math.sin(p.x * 3.1 + p.y * 2.3))
    m.l([(0, 0), (2.5, 0), (2.4, 0.03), (0, 0.035)], 0.3, 0.0, 6.9, wat, 12); m.b(3.4, 0.03, 1.1, 3.2, 0.012, 7.4, wat); m.o(0.5, 4.2, 0.0, 7.6, wat, (1.6, 0.05, 1.3), segs=8)   # 웅덩이와 오른쪽으로 흐르는 물
    for x, z, r in ((-1.2, 7.5, 0.22), (1.25, 7.4, 0.2), (0.9, 7.9, 0.16), (-0.9, 8.0, 0.18), (2.2, 7.9, 0.2)): m.o(r, x, 0.05, z, C['foam'], (1, 0.5, 1), segs=6)
    rock(m, 3.6, 6.6, 1.3); rock(m, 2.0, 8.6, 1.0); rock(m, -1.6, 8.9, 0.9); pine(m, 3.9, 4.6, 1.0); pine(m, 3.0, 3.6, 0.75, C['pine3'], C['pine']); bush(m, 4.0, 8.9, 0.8); bush(m, -1.9, 3.9, 0.8, C['leaf3'])
    for _ in range(6): tuft(m, rnd.uniform(1.6, 4.3), rnd.uniform(3.3, 9.2), rnd.uniform(1.0, 1.5), C['leaf3'])
    flowers(m, rnd, 5, (1.5, 4.3, 3.4, 5.8), ('petal', 'lilac', 'yellow'))
    m.fin('pWaterfall', mat, angle=76, ground=0, ao=0.45, shade=0.0)
    m = TMk()
    for i, c in enumerate(('r1', 'r2', 'r3', 'r4', 'r5', 'r6')): m.torus(2.55 - i * 0.15, 0.1, P(0, 0, 0), C[c], arc=math.pi, segs=11, tube=3)
    for sx in (-1, 1): m.o(0.42, sx * 2.2, 0.12, 0.05, C['cloud'], (1.3, 0.7, 0.8), segs=7); m.o(0.3, sx * 2.65, 0.1, 0.1, C['cloud'], segs=6)
    m.fin('rainbow', mat, angle=180, ao=0.0, shade=0.0)

def p_balloons(mat):
    m = TMk(); rnd = random.Random(8)
    for x, z, r, c in ((-2.9, 6.2, 1.6, 'patch'), (2.8, 5.6, 1.5, 'patch'), (-3.4, 8.6, 0.9, 'patch2'), (3.4, 8.5, 1.0, 'patch2')): patch(m, x, z, r, C[c])
    # 풍선 장수 수레(줄무늬 차양) · 깃발 줄 · 말뚝(풍선은 놀이가 맨다)
    m.b(1.3, 0.5, 0.8, 3.1, 0.55, 7.5, C['wood3'], bev=0.04); m.b(1.5, 0.08, 1.0, 3.1, 0.84, 7.5, C['cream'], bev=0.02)
    for sz in (-1, 1): m.l([(0, -0.04), (0.3, -0.04), (0.3, 0.04), (0, 0.06)], 3.1, 0.3, 7.5 + sz * 0.45, lambda p: C['red2'] if math.hypot(p.x - 3.1, p.z - 0.3) < 0.24 else C['dark'], 10, ALONG_Z if sz > 0 else RX(-90))
    for sx in (-0.6, 0.6): m.l([(0, 0), (0.035, 0), (0.035, 1.1), (0, 1.1)], 3.1 + sx, 0.84, 7.5, C['cream2'], 5)
    m.b(1.7, 0.07, 1.2, 3.1, 1.98, 7.5, lambda p: C['tent'] if int((p.x - 2.25) / 0.2125) % 2 else C['tent2'], RX(0), bev=0.02)
    for x, z in ((-1.5, 8.6), (-1.7, 7.0), (-1.5, 5.3), (-1.6, 3.7), (1.5, 8.2), (1.6, 6.0), (1.5, 4.2), (-3.3, 6.4), (-3.9, 4.6), (3.9, 4.9), (-3.0, 8.4), (2.7, 3.5)):
        m.l([(0, 0), (0.08, 0), (0.05, 0.3), (0, 0.36)], x, 0, z, lambda p: C['gold'] if p.z > 0.29 else C['wood'], 5)
    for (x0, z0), (x1, z1) in (((-4.3, 3.4), (-4.3, 9.2)),):
        for x, z in ((x0, z0), (x1, z1)): m.l([(0, 0), (0.06, 0), (0.05, 1.5), (0, 1.5)], x, 0, z, C['wood3'], 5)
        for i in range(7): t = (i + 0.5) / 7; m.l([(0, 0), (0.15, 0), (0, -0.26)], x0, 1.42 - 0.3 * math.sin(math.pi * t), z0 + (z1 - z0) * t, C[('r1', 'r3', 'r5', 'r4')[i % 4]], 3)
    bush(m, -3.9, 7.4, 0.8, C['leaf3']); bush(m, 4.1, 6.3, 0.7); rtree(m, 4.0, 9.0, 0.8)
    for _ in range(5): tuft(m, rnd.choice((-1, 1)) * rnd.uniform(1.5, 4.3), rnd.uniform(3.3, 9.2), rnd.uniform(0.9, 1.3), C['leaf3'])
    flowers(m, rnd, 18, (-4.2, 4.2, 3.3, 9.2), ('petal', 'pink', 'yellow', 'coral', 'lilac', 'white'), (1.3, 2.1))
    m.fin('pBalloons', mat, angle=76, ground=0, ao=0.35, shade=0.0)
    m = TMk(); m.l([(0, 0), (0.05, 0.0), (0.03, 0.06), (0.12, 0.2), (0.26, 0.42), (0.31, 0.62), (0.27, 0.8), (0.15, 0.92), (0, 0.95)], 0, 0, 0, lambda p: mix(Vector((0.72, 0.72, 0.72)), Vector((1, 1, 1)), sm(p.z / 0.9 + 0.15 * p.x)), 12)
    m.o(0.07, -0.1, 0.72, 0.2, Vector((1, 1, 1)), (0.8, 1.4, 0.5), segs=5)
    m.fin('balloon', mat, angle=180, ao=0.0, shade=0.0)

def p_orchard(mat):
    m = TMk(); rnd = random.Random(12)
    for x, z in ((-2.7, 8.0), (-2.9, 4.6), (3.7, 8.5)):                                                                                    # 사과나무(사과는 놀이가 단다)
        blob(m, x, z + 0.2, 1.25); m.l([(0, 0), (0.2, 0), (0.13, 1.1), (0, 1.1)], x, 0, z, C['trunk'], 6)
        col = lambda p: mix(C['leaf'], C['leaf3'], sm((p.z - 0.9) / 1.7)); m.o(1.05, x, 1.75, z, col, (1, 0.82, 1), segs=9); m.o(0.66, x - 0.7, 1.45, z + 0.25, col, segs=7); m.o(0.62, x + 0.72, 1.5, z - 0.1, col, segs=7)
    m.b(2.6, 0.26, 2.3, 2.9, 0.13, 5.3, lambda p: C['yellow'] if (p.z > 0.24 and p.x < 1.72) else mix(C['plat2'], C['plat'], sm(p.z / 0.26)))       # 작은 역: 승강장 · 지붕 있는 집
    hut(m, 3.2, 0.26, 5.5, 1.5, 1.05, 1.1, lambda p: mix(C['teal2'], C['teal'], sm((p.z - 1.25) / 0.72)))
    for x, z in ((1.95, 4.5), (-1.75, 6.4)):                                                                                              # 사과 바구니
        m.l([(0.2, 0), (0.3, 0.3), (0.26, 0.3), (0.17, 0.04), (0, 0.04)], x, 0.26 if x > 0 else 0, z, C['hay2'], 9)
        for dx, dz in ((-0.1, 0), (0.1, 0.05), (0, -0.1), (0.02, 0.1)): m.o(0.1, x + dx, (0.26 if x > 0 else 0) + 0.3, z + dz, C['apple'], segs=6)
    for i in range(2): m.b(0.06, 1.9, 0.06, -3.55 + i * 0.4, 0.93, 4.0, C['wood3'], RX(-14))                                               # 사다리
    for i in range(5): m.b(0.4, 0.05, 0.05, -3.35, 0.3 + i * 0.36, 4.12 - i * 0.09, C['wood3'])
    for x, z in ((-1.6, 3.6), (-4.1, 6.6), (4.2, 7.0), (1.7, 9.0), (-1.5, 9.0)): m.o(0.1, x, 0.09, z, C['apple2'], segs=6)
    bush(m, -4.0, 9.0, 0.7); patch(m, -2.6, 6.3, 1.5); patch(m, 2.6, 7.6, 1.2, C['patch2'])
    for _ in range(3): tuft(m, rnd.choice((-1, 1)) * rnd.uniform(1.5, 4.3), rnd.uniform(3.3, 9.2), rnd.uniform(0.9, 1.3), C['leaf3'])
    flowers(m, rnd, 6, (-4.2, 4.2, 3.3, 9.2), ('petal', 'yellow', 'pink'))
    m.fin('pOrchard', mat, angle=76, ground=0, ao=0.4, shade=0.0)
    m = TMk(); m.o(0.15, 0, 0, 0, lambda p: mix(C['apple2'], C['apple'], sm(p.z / 0.15 + 0.6)), (1, 0.92, 1), segs=8); m.l([(0, 0), (0.015, 0), (0.012, 0.09), (0, 0.09)], 0, 0.11, 0, C['trunk'], 4); m.o(0.06, 0.06, 0.18, 0, C['leaf3'], (1.3, 0.3, 0.7), segs=5)
    m.fin('apple', mat, angle=180, ao=0.0, shade=0.0)

def p_bridge(mat):
    m = TMk(); rnd = random.Random(15); z0, z1 = 3.9, 8.5
    riv = lambda p: mix(mix(C['water2'], C['water'], 0.5 + 0.5 * math.sin(p.x * 1.9 + (-p.y) * 1.3)), C['water3'], 0.3 * sm(0.5 + 0.5 * math.sin(p.x * 0.8 - (-p.y) * 2.1)))
    disc(m, 0, 0.05, 6.2, 4.62, 2.95, lambda p: mix(C['sand2'], C['sand'], 0.5 + 0.5 * math.sin(p.x * 2.3)), 16, (1.0,))                                                  # 모래 둑
    disc(m, 0, 0.092, 6.2, 4.4, 2.72, riv, 16, (0.35, 0.7, 1.0))                                                                                                     # 강이 넓어진 못(물결 빛)
    for x, z, k in ((-3.5, 5.4, 1.4), (-2.3, 7.5, 1.0), (3.0, 6.9, 1.5), (3.5, 5.3, 0.9), (2.2, 4.7, 0.8)): m.o(0.34 * k, x, 0.12, z, lambda p: mix(C['rock2'], C['rock3'], sm(p.z / 0.3)), (1.25, 0.7, 1), segs=6)
    for x, z, r in ((-3.0, 6.5, 0.3), (-3.5, 7.0, 0.22), (3.7, 6.0, 0.28), (2.5, 7.9, 0.24), (-2.2, 4.6, 0.22)): m.l([(0, 0), (r, 0), (r, 0.015), (0, 0.02)], x, 0.094, z, C['leaf3'], 8); m.o(0.06, x + 0.05, 0.13, z, C['pink'] if r > 0.25 else C['petal'], segs=5)
    for sx in (-1, 1):                                                                                                                                         # 다리: 말뚝과 밧줄(판자는 놀이가 놓는다)
        for i, z in enumerate((z0 - 0.15, 5.4, 7.0, z1 + 0.15)): m.l([(0, 0), (0.08, 0), (0.07, 0.72), (0, 0.76)], sx * 1.28, 0, z, C['wood'], 6); m.o(0.09, sx * 1.28, 0.78, z, C['gold'], segs=5)
        for za, zb in ((z0 - 0.15, 5.4), (5.4, 7.0), (7.0, z1 + 0.15)): flat(m, 0.05, zb - za, sx * 1.28, 0.6, (za + zb) / 2, C['rope']); m.b(0.035, 0.035, zb - za, sx * 1.28, 0.6, (za + zb) / 2, C['rope'])
    for x, z in ((-1.9, 8.9), (2.0, 8.95), (-4.0, 8.9), (3.9, 3.5), (-2.4, 3.5), (1.8, 3.45), (-3.8, 3.5), (4.2, 8.9)): tuft(m, x, z, rnd.uniform(1.3, 1.9), C['leaf'])
    for x, z in ((-3.2, 8.75), (3.1, 8.8), (-4.3, 3.6)): m.l([(0, 0), (0.02, 0), (0.02, 0.7), (0, 0.7)], x, 0, z, C['leaf2'], 4); m.l([(0, 0), (0.055, 0), (0.055, 0.24), (0, 0.26)], x, 0.62, z, C['wood2'], 5)   # 부들
    bush(m, 3.2, 9.1, 0.6); bush(m, -1.8, 3.35, 0.6, C['leaf3'])
    m.fin('pBridge', mat, angle=76, ground=0, ao=0.35, shade=0.0)
    m = TMk(); m.b(2.36, 0.08, 0.4, 0, 0, 0, lambda p: mix(Vector((0.8, 0.8, 0.8)), Vector((1, 1, 1)), 0.5 + 0.5 * math.sin(p.x * 5)), bev=0.025)
    for sx in (-1, 1): m.o(0.045, sx * 1.02, 0.045, 0, C['steel'], segs=5)
    m.fin('plank', mat, ao=0.0, shade=0.0)
    m = TMk(); m.o(0.2, 0, 0, 0, lambda p: mix(C['fish'], C['fish2'], sm(0.5 - p.z / 0.3)), (1.5, 0.85, 0.6), segs=8); m.l([(0, 0), (0.17, 0), (0, 0.24)], -0.44, 0, 0, C['fish'], 3, RY(90) @ RZ(30))
    m.l([(0, 0), (0.09, 0), (0, 0.14)], -0.02, 0.13, 0, C['fish'], 3, RX(0))
    for sz in (-1, 1): m.o(0.035, 0.19, 0.04, sz * 0.085, C['dark2'], segs=5)
    m.fin('fish', mat, angle=180, ao=0.0, shade=0.0)

def p_woods(mat):
    m = TMk(); rnd = random.Random(18)
    for x, z, k in ((-2.3, 8.7, 1.25), (-3.8, 7.3, 1.45), (-2.7, 5.9, 1.1), (-4.0, 4.6, 1.3), (2.4, 8.9, 1.2), (3.9, 7.9, 1.4), (2.6, 6.6, 1.0), (4.0, 5.6, 1.3), (2.9, 4.2, 1.15)):
        pine(m, x, z, k, C['deep'], C['deep2'])
    for x, z, r in ((-3.0, 6.5, 1.7), (3.2, 6.2, 1.7)): patch(m, x, z, r, C['shade'])
    for i, (x, z, a) in enumerate(((1.9, 5.3, 20), (-1.8, 7.4, -30))): m.l([(0, 0), (0.2, 0), (0.2, 1.2), (0, 1.2)], x - 0.5, 0.2, z, C['wood2'], 7, RZ(a) @ ALONG_X); m.o(0.2, x, 0.38, z, C['moss'], (1.6, 0.4, 0.8), segs=6)
    for x, z, k, c in ((-1.6, 5.0, 0.5, 'cap'), (1.7, 7.6, 0.45, 'r3'), (-3.2, 3.5, 0.4, 'cap'), (3.4, 9.2, 0.4, 'r6'), (1.6, 3.5, 0.35, 'r3'), (-1.5, 9.1, 0.4, 'r6')):                 # 작은 버섯(큰 것은 놀이가 놓는다)
        m.l([(0, 0), (0.1 * k, 0), (0.08 * k, 0.4 * k), (0, 0.4 * k)], x, 0, z, C['stem'], 5); m.l([(0.3 * k, 0), (0.26 * k, 0.14 * k), (0.12 * k, 0.26 * k), (0, 0.3 * k)], x, 0.36 * k, z, C[c], 7)
    for _ in range(5): tuft(m, rnd.choice((-1, 1)) * rnd.uniform(1.5, 4.2), rnd.uniform(3.3, 9.2), rnd.uniform(1.0, 1.5), C['pine3'])
    flowers(m, rnd, 4, (-4.2, 4.2, 3.3, 9.2), ('lilac', 'petal'))
    m.fin('pWoods', mat, angle=76, ground=0, ao=0.4, shade=0.0)
    m = TMk(); dots = lambda p: C['stem'] if (math.sin(math.atan2(p.y, p.x) * 3 + p.z * 9) > 0.72 and p.z > 0.62) else mix(C['cap2'], C['cap'], sm((p.z - 0.5) / 0.4))
    m.l([(0, 0), (0.17, 0), (0.12, 0.3), (0.1, 0.56), (0, 0.56)], 0, 0, 0, lambda p: mix(C['cream2'], C['stem'], sm(p.z / 0.5)), 8)
    m.l([(0.12, 0.5), (0.56, 0.5), (0.58, 0.58), (0.5, 0.76), (0.32, 0.92), (0.14, 0.99), (0, 1.0)], 0, 0, 0, dots, 14)
    m.fin('shroom', mat, angle=75, ao=0.25, shade=0.0)

def p_grove(mat):
    m = TMk(); rnd = random.Random(27)
    rtree(m, -3.2, 7.6, 1.2, segs=8); pine(m, -2.2, 5.4, 1.0); pine(m, -3.9, 4.4, 1.15, C['pine3'], C['pine']); bush(m, -1.9, 8.8, 0.9); bush(m, -2.5, 3.6, 0.8, C['leaf3']); rock(m, -1.8, 6.9, 1.1)
    pine(m, 2.3, 8.6, 1.1); rtree(m, 3.6, 4.4, 1.05, C['leaf'], C['leaf2'], 8); pine(m, 4.1, 8.9, 0.85, C['pine3'], C['pine']); bush(m, 1.9, 3.7, 0.8); rock(m, 4.2, 6.8, 0.9)
    m.l([(0, 0), (1.25, 0), (1.2, 0.02), (0, 0.025)], 2.9, 0.0, 6.5, lambda p: mix(C['water2'], C['water3'], 0.5 + 0.5 * math.sin(p.x * 3 + p.y * 2)), 11); m.l([(1.25, 0), (1.45, 0.0), (1.4, 0.03), (1.25, 0.03)], 2.9, 0, 6.5, C['sand'], 11)   # 작은 못
    for x, z, r in ((2.5, 6.8, 0.26), (3.4, 6.1, 0.2)): m.l([(0, 0), (r, 0), (r, 0.012), (0, 0.016)], x, 0.026, z, C['leaf3'], 8)
    m.o(0.06, 2.55, 0.06, 6.8, C['pink'], segs=5); patch(m, -3.0, 6.2, 1.5)
    for _ in range(4): tuft(m, rnd.choice((-1, 1)) * rnd.uniform(1.5, 4.3), rnd.uniform(3.3, 9.2), rnd.uniform(0.9, 1.4), C[rnd.choice(('leaf', 'leaf3'))])
    flowers(m, rnd, 8, (-4.2, 4.2, 3.3, 9.2))
    m.fin('pGrove', mat, angle=76, ground=0, ao=0.35, shade=0.0)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = material('fork_matte', 0.82), material('fork_gloss', 0.36)
    node(matte); switch_bits(matte, gloss); train(matte, gloss)
    p_home(matte); p_waterfall(matte); p_balloons(matte); p_orchard(matte); p_bridge(matte); p_woods(matte); p_grove(matte)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
