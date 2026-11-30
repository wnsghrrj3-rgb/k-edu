"""모험 기차 T1 「출발! 멈춰!」의 모형 한 벌 — 작은 증기 기차 · 칸 · 역 · 들판 조각 · 터널 · 건널목 · 기관사 모자 · 레버 · 기적 끈을 블렌더로 빚는다(묶음 7-1). 받아 온 모형 없음.
빚는 틀(Mk)과 재질은 make_lab.py 것을 그대로 쓰고, 그 위에 「놀이 좌표로 놓기 · 모서리 세우기」만 얹었다(TMk).
실행(화면 없이):  blender -b --python english/play/world/tools/make_train.py   → english/play/world/assets/train.glb (500KB 아래 · 삼각형 1.5만 아래)
좌표: 여기 적는 수는 전부 놀이 좌표(x 오른쪽 = 기차가 가는 쪽 · y 위 · z 카메라 쪽). 땅 y = 0 · 레일 윗면 y = RAIL · 철길 가운데 z = 0.
물체 이름이 약속이다(놀이 zones/train/train.js 가 이름으로 찾는다):
  loco(기관차 — 가운데 아래가 원점 · x −1.45 ~ 1.6 · 기관실 바닥 y = CAB_Y, 기관실 가운데 x = CAB_X) · wheelBig · wheelSmall(바퀴 — 가운데가 원점 · 축은 z) · rod(바퀴를 잇는 막대)
  lever(레버 — 밑동이 원점 · 위로 선 꼴) · cord(기적 끈 — 맨 위가 원점 · 아래로 늘어진다) · hat(기관사 모자 — 밑 가운데가 원점 · 챙은 +z)
  coachA · coachB · coachC(낮은 짐칸 — 가운데 아래가 원점 · 길이 1.7 · 바닥 y = COACH_Y)
  station(역 — 승강장 왼쪽 끝 · 철길 가운데가 원점 · +x 로 10) · sdoor(역 문 — 돌쩌귀가 원점) · suitcase(손님 짐)
  tileA · tileB(들판 조각 — 원점에서 +x 로 LEN = 8. 철길 · 풀 · 꽃 · 나무 · 먼 언덕 · 전봇대와 전깃줄) · tunnel(터널 언덕 — 들어가는 문이 원점 · +x 로 8) · crossing(건널목 — 가운데가 원점)
  cloud · bird(전깃줄의 새 — 발이 원점 · +z 를 본다) · wing(새 날개 — 뿌리가 원점) · feather · flower(들꽃 — 줄기 끝이 원점) · bwing(나비 날개 — 뿌리가 원점)
전깃줄의 높이는 조각 안 x 에서 WIRE_Y0 + WIRE_SAG × (1 − |x − 4| / 4)² (놀이가 새를 앉힐 때 같은 식을 쓴다).
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, PAL, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'train.glb'))
RAIL = 0.14; CAB_Y = 0.62; CAB_X = -0.88; COACH_Y = 0.58; LEN = 8.0; POLE_Z = -3.7; WIRE_Y0 = 3.0; WIRE_SAG = 0.32
C = {k: rgb(v) for k, v in dict(
    red='#e5503c', red2='#c23b2e', teal='#2e9aa6', teal2='#237a86', gold='#ffcf4a', gold2='#e8a62c', cream='#f8ecd0', cream2='#e9d6ae', dark='#3b3848', dark2='#2a2734', steel='#70798c',
    fire='#ff9a3c', white='#ffffff', yellow='#ffd23c', blue='#4f86d9', blue2='#3566b5', coral='#f48a6e', mint='#7fd0b0', lilac='#a99be0',
    grass='#8ccf62', grass2='#79c153', grass3='#a2dc74', far='#9bd198', far2='#b2e0a6', ballast='#cbb894', ballast2='#b8a37e', rail='#5d6272', wood='#a9713f', wood2='#8a5a31', wood3='#c58f55',
    leaf='#5cb357', leaf2='#3f9a4b', leaf3='#86cf66', trunk='#8a5c38', stone='#c9bba6', stone2='#a8997f', hole='#241f2c', hay='#f0cf6a', hay2='#d8b04c',
    pink='#ff9fc0', petal='#fff3f0', orange='#ff9238', roof='#ef6b4a', roof2='#d2523a', wall='#fdf3dc', wall2='#f0dfba', plat='#e6dcc6', plat2='#cfc2a6', sky='#9fd4f0', cloud='#ffffff', cloud2='#dcecf6').items()}
P = lambda x, y, z: Vector((x, -z, y))                      # 놀이 좌표 → 블렌더 좌표
RZP = lambda d: Matrix.Rotation(math.radians(d), 3, Vector((0, -1, 0)))   # 놀이 z 축(카메라 쪽) 둘레로 — 카메라에서 보아 반시계가 +
RYP = lambda d: RZ(d)                                       # 놀이 y 축(위) 둘레로
ALONG_X = RY(90); ALONG_Z = RX(90)                          # lathe 의 축(높이)을 놀이 x · z 쪽으로 눕힌다
sm = lambda t: max(0.0, min(1.0, t))

class TMk(Mk):
    """놀이 좌표로 조각을 놓고, 끝낼 때 날 선 모서리를 세운다(꼭짓점을 갈라 면이 번지지 않게)."""
    def __init__(s): super().__init__(); s.lay = s.bm.verts.layers.float_vector.new('c')
    def b(s, sx, sy, sz, x, y, z, col, rot=None, bev=0.0):
        """상자: 가로 · 높이 · 깊이, 가운데 자리. bev > 0 이면 모서리를 한 번 깎는다."""
        r = bmesh.ops.create_cube(s.bm, size=1.0, matrix=Matrix.Translation(P(x, y, z)) @ (rot.to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((sx, sz, sy, 1))); vs = r['verts']
        if bev > 0:
            es = list({e for v in vs for e in v.link_edges}); new = bmesh.ops.bevel(s.bm, geom=es, offset=min(bev, min(sx, sy, sz) * 0.45), segments=1, profile=0.5, affect='EDGES'); vs = [v for v in new['verts'] if v.is_valid] + [v for v in vs if v.is_valid]
        s._paint(vs, col); return vs
    def l(s, prof, x, y, z, col, segs=12, rot=None): return s.lathe(prof, col, P(x, y, z), segs, rot)
    def o(s, r, x, y, z, col, sc=(1, 1, 1), segs=10): return s.ball(r, P(x, y, z), col, (sc[0], sc[2], sc[1]), segs)   # sc = 가로 · 높이 · 깊이
    def fin(s, name, mat, angle=42, **kw):
        bm = s.bm; bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update()
        for v, c in s.col.items():
            if v.is_valid: v[s.lay] = c
        sharp = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(angle)]
        if sharp: bmesh.ops.split_edges(bm, edges=sharp)
        s.col = {v: Vector(v[s.lay]) for v in bm.verts}; return s.done(name, mat, **kw)

def wheel(m, r, spokes):
    disc = lambda p: C['dark'] if math.hypot(p.x, p.z) > r * 0.82 else (C['gold'] if math.hypot(p.x, p.z) < r * 0.3 else C['red2'])
    m.l([(0, -0.05), (r * 0.98, -0.05), (r, -0.03), (r, 0.03), (r * 0.98, 0.05), (r * 0.8, 0.055), (r * 0.25, 0.07), (0, 0.075)], 0, 0, 0, disc, 18, ALONG_Z)
    for i in range(spokes): m.b(r * 1.56, 0.06, 0.03, 0, 0, 0.065, C['gold'], RZP(i * 180 / spokes))
    m.l([(0, 0), (0.05, 0), (0.05, 0.07), (0, 0.07)], r * 0.55, 0, 0.06, C['cream'], 8, ALONG_Z)                       # 막대가 걸리는 못

def coach(name, col, col2, mat):
    m = TMk(); body = lambda p: col2 if p.z < COACH_Y + 0.02 else col
    m.b(1.5, 0.14, 0.72, 0, 0.42, 0, C['dark']); m.b(1.7, 0.1, 1.04, 0, COACH_Y - 0.05, 0, col2); m.b(1.4, 0.2, 0.5, 0, COACH_Y + 0.1, -0.05, C['wood3'])
    for sz in (-1, 1): m.b(1.7, 0.3, 0.08, 0, COACH_Y + 0.15, sz * 0.5, body); m.b(1.78, 0.07, 0.13, 0, COACH_Y + 0.32, sz * 0.5, C['cream'], bev=0.02 if sz > 0 else 0)
    for sx in (-1, 1):
        m.b(0.08, 0.3, 1.0, sx * 0.82, COACH_Y + 0.15, 0, body); m.b(0.13, 0.07, 1.1, sx * 0.82, COACH_Y + 0.32, 0, C['cream']); m.b(0.16, 0.1, 0.16, sx * 0.93, 0.45, 0, C['steel'])
        for sz in (-1, 1): m.o(0.07, sx * 0.84, COACH_Y + 0.4, sz * 0.5, C['gold'], segs=8)
    for i in (-1, 0, 1): m.b(0.2, 0.2, 0.02, i * 0.5, COACH_Y + 0.14, 0.545, C['cream'], RZP(45))                  # 옆구리 마름모 셋
    m.fin(name, mat, ground=0, ao=0.4, shade=0.1)

def tree(m, x, z, k, c0, c1):
    m.l([(0, 0), (0.13 * k, 0), (0.09 * k, 1.0 * k), (0, 1.0 * k)], x, 0, z, C['trunk'], 6)
    col = lambda p, y0=0.9 * k, h=1.5 * k: mix(c1, c0, sm((p.z - y0) / h))
    m.o(0.72 * k, x, 1.55 * k, z, col, (1, 0.9, 0.9)); m.o(0.5 * k, x - 0.5 * k, 1.25 * k, z + 0.1, col); m.o(0.48 * k, x + 0.52 * k, 1.3 * k, z + 0.05, col)

def tuft(m, x, z, k=1.0, col=None):
    for dx, a in ((-0.07, 14), (0, 0), (0.07, -14)): m.l([(0, 0), (0.045 * k, 0), (0, 0.32 * k)], x + dx * k, 0, z, col or C['leaf'], 3, RZP(a))

def bloom(m, x, z, col, k=1.0):
    m.l([(0, 0), (0.02, 0), (0.02, 0.26 * k), (0, 0.26 * k)], x, 0, z, C['leaf2'], 3)
    m.o(0.085 * k, x, 0.3 * k, z, col, (1, 0.6, 1), segs=6); m.o(0.04 * k, x, 0.33 * k, z, C['yellow'], segs=6)

def tile(name, mat, kind):
    m = TMk(); rnd = random.Random(7 if kind == 'A' else 11)
    # 땅(닫힌 판 — 가장자리 색이 두 조각에서 같게 x 에 대해 되풀이되는 무늬)
    zs = [-15, -10, -6, -3, -1.1, 1.1, 3, 6, 10, 21]; cols = [(0, 0), (2, 0), (4, 0), (6, 0), (8, 0)]   # 이웃 조각과 꼭 맞닿는다(겹치지 않는다 — 틈으로는 놀이가 밑에 깐 풀빛 판이 보인다)
    g = lambda p: mix(mix(C['grass'], C['grass2'], 0.5 + 0.5 * math.sin(p.x * math.tau / 8 * 2 + p.y * 0.9)), C['grass3'], 0.35 * sm(0.5 + 0.5 * math.sin(p.y * 1.7 + math.sin(p.x * math.tau / 8) * 1.5)))
    top = [[m.bm.verts.new(P(x, y, z)) for x, y in cols] for z in zs]; bot = [[m.bm.verts.new(P(x, -0.004, z)) for x in (cols[0][0], cols[-1][0])] for z in (zs[0], zs[-1])]; nx = len(cols)
    for a, b in zip(top, top[1:]):
        for i in range(nx - 1): m.bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    m.bm.faces.new((bot[0][0], bot[0][1], bot[1][1], bot[1][0])); m.bm.faces.new([top[0][i] for i in range(nx)] + [bot[0][1], bot[0][0]]); m.bm.faces.new([top[-1][i] for i in range(nx)] + [bot[1][1], bot[1][0]])
    m.bm.faces.new([r[0] for r in top] + [bot[1][0], bot[0][0]]); m.bm.faces.new([r[-1] for r in top] + [bot[1][1], bot[0][1]])
    m._paint([v for r in top for v in r] + [v for r in bot for v in r], g)
    # 철길: 자갈 · 침목 · 레일
    m.b(LEN, 0.07, 1.6, 4, 0.035, 0, lambda p: mix(C['ballast'], C['ballast2'], 0.5 + 0.5 * math.sin(p.x * math.tau / 8 * 5)))
    for i in range(10): m.b(0.24, 0.05, 1.36, 0.4 + i * 0.8, 0.09, 0, C['wood2'] if i % 2 else C['wood'])
    for sz in (-1, 1): m.b(LEN, 0.05, 0.07, 4, RAIL - 0.025, sz * 0.56, C['rail'])
    # 전봇대와 전깃줄(이웃 조각과 이어진다)
    m.l([(0, 0), (0.09, 0), (0.06, 3.5), (0, 3.5)], 4, 0, POLE_Z, C['wood2'], 6); m.b(0.9, 0.08, 0.08, 4, WIRE_Y0 + WIRE_SAG, POLE_Z, C['wood'])
    wy = lambda x: WIRE_Y0 + WIRE_SAG * (1 - abs(x - 4) / 4) ** 2
    for x0, x1 in ((0, 1.6), (1.6, 3), (3, 4), (4, 5), (5, 6.4), (6.4, 8)):
        a = math.degrees(math.atan2(wy(x1) - wy(x0), x1 - x0)); m.b(math.hypot(x1 - x0, wy(x1) - wy(x0)) + 0.02, 0.022, 0.022, (x0 + x1) / 2, (wy(x0) + wy(x1)) / 2 + 0.03, POLE_Z, C['dark'], RZP(a))
    # 먼 언덕(멀수록 옅게)
    hill = lambda c0, c1, top: (lambda p: mix(c0, c1, sm(p.z / top)))
    if kind == 'A': m.o(1, 2.2, 0, -12.5, hill(C['far'], C['far2'], 2.4), (4.6, 2.4, 1.6), segs=12); m.o(1, 6.8, 0, -9.5, hill(C['grass2'], C['grass3'], 1.2), (2.6, 1.2, 1.2), segs=10)
    else: m.o(1, 5.4, 0, -12.8, hill(C['far'], C['far2'], 3.0), (3.9, 3.0, 1.6), segs=12); m.o(1, 1.3, 0, -9.0, hill(C['grass2'], C['grass3'], 1.0), (2.9, 1.0, 1.2), segs=10)
    # 뒤쪽: 나무 · 덤불 · (B) 건초 더미와 울타리
    if kind == 'A':
        tree(m, 1.5, -5.6, 1.25, C['leaf3'], C['leaf']); tree(m, 6.6, -6.8, 1.0, C['leaf'], C['leaf2']); m.o(0.5, 5.4, 0.25, -4.9, C['leaf'], (1.2, 0.8, 0.9)); m.o(0.38, 2.9, 0.2, -4.6, C['leaf3'], (1.1, 0.8, 0.9))
    else:
        tree(m, 6.2, -5.4, 1.1, C['leaf3'], C['leaf2']); m.l([(0, 0), (0.75, 0), (0.7, 0.5), (0.4, 0.92), (0, 1.0)], 2.2, 0, -5.4, lambda p: mix(C['hay2'], C['hay'], sm(p.z / 0.9)), 10); m.o(0.42, 0.9, 0.2, -4.7, C['leaf'], (1.2, 0.8, 0.9))
        for i in range(5): m.b(0.09, 0.62, 0.09, 3.6 + i * 0.95, 0.31, -7.6, C['wood3'])
        for y in (0.26, 0.5): m.b(4.0, 0.06, 0.05, 5.5, y, -7.6, C['wood3'])
    # 앞쪽 풀 포기와 들꽃(철길 바로 앞 · 뒤와 카메라 쪽 풀밭)
    for i in range(11): tuft(m, rnd.uniform(0.3, 7.7), rnd.choice((rnd.uniform(1.0, 2.4), rnd.uniform(1.0, 5.5), rnd.uniform(-3.2, -1.0))), rnd.uniform(0.8, 1.5), rnd.choice((C['leaf'], C['leaf3'], C['leaf2'])))
    for i in range(8): bloom(m, rnd.uniform(0.3, 7.7), rnd.choice((rnd.uniform(1.0, 2.2), rnd.uniform(1.0, 2.6), rnd.uniform(1.3, 5.0), rnd.uniform(-3.0, -1.1))), rnd.choice((C['petal'], C['pink'], C['yellow'], C['coral'], C['lilac'])), rnd.uniform(0.9, 1.4))
    for i in range(2): m.o(rnd.uniform(0.14, 0.22), rnd.uniform(0.5, 7.5), 0.04, rnd.uniform(1.5, 4.5), C['stone'], (1.3, 0.6, 1), segs=6)
    # 카메라 쪽 넓은 풀밭(세로 화면에서 보인다): 큰 풀 포기 · 큰 꽃 · 덤불
    for i in range(4): tuft(m, rnd.uniform(0.5, 7.5), rnd.uniform(5, 13), rnd.uniform(1.5, 2.1), rnd.choice((C['leaf'], C['leaf3'])))
    for i in range(3): bloom(m, rnd.uniform(0.5, 7.5), rnd.uniform(5, 12), rnd.choice((C['petal'], C['pink'], C['yellow'])), rnd.uniform(1.7, 2.3))
    m.fin(name, mat, angle=62, ao=0.35, shade=0.0)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = material('train_matte', 0.8), material('train_gloss', 0.34)

    # ── 기관차
    m = TMk(); bc = 1.2                                                                               # 보일러 가운데 높이
    boil = lambda p: C['dark'] if p.x > 0.86 else (C['gold'] if (0.19 < p.x < 0.29 or 0.76 < p.x < 0.86) else C['red'])
    m.l([(0, 0), (0.46, 0), (0.46, 0.6), (0.475, 0.62), (0.475, 0.7), (0.46, 0.72), (0.46, 1.17), (0.475, 1.19), (0.475, 1.27), (0.5, 1.29), (0.5, 1.62), (0.42, 1.68), (0, 1.7)], -0.42, bc, 0, boil, 18, ALONG_X)
    m.l([(0, 0), (0.17, 0), (0.17, 0.03), (0, 0.035)], 1.28, bc, 0, C['yellow'], 12, ALONG_X)                       # 앞 등
    m.b(2.75, 0.12, 1.0, 0.0, 0.7, 0, C['red2'], bev=0.03); m.b(2.3, 0.2, 0.6, 0.1, 0.52, 0, C['dark'])              # 발판 · 뼈대
    m.l([(0.13, 0), (0.12, 0.3), (0.2, 0.5), (0.23, 0.58), (0.19, 0.62), (0.12, 0.56), (0, 0.5)], 0.95, bc + 0.45, 0, lambda p: C['gold'] if p.z > bc + 0.98 else C['dark'], 12)   # 굴뚝
    m.l([(0.2, 0), (0.2, 0.12), (0.12, 0.22), (0, 0.25)], 0.3, bc + 0.42, 0, C['gold'], 12)                         # 김 통
    m.l([(0.05, 0), (0.05, 0.2), (0.08, 0.22), (0.08, 0.3), (0, 0.32)], -0.12, bc + 0.44, 0, C['gold2'], 8)         # 기적
    for sz in (-1, 1): m.l([(0, 0), (0.15, 0), (0.15, 0.5), (0, 0.5)], 0.72, 0.5, sz * 0.58, C['dark'], 10, ALONG_X); m.l([(0, 0), (0.16, 0), (0.16, 0.05), (0, 0.05)], 1.2, 0.5, sz * 0.58, C['gold'], 10, ALONG_X)
    m.b(0.1, 0.26, 1.06, 1.36, 0.6, 0, C['red2'], bev=0.02); m.b(0.34, 0.34, 0.9, 1.5, 0.36, 0, C['gold2'], RZP(-32))   # 받이판 · 앞 삽
    for sz in (-1, 1): m.l([(0, 0), (0.07, 0), (0.07, 0.1), (0, 0.1)], 1.41, 0.62, sz * 0.36, C['steel'], 8, ALONG_X)
    # 기관실: 바닥 · 낮은 앞벽(카메라 쪽) · 높은 뒷벽(고고가 그 앞에 선다) · 기둥 · 지붕
    cx = CAB_X; m.b(1.06, 0.1, 1.12, cx, CAB_Y - 0.05, 0, C['wood3'])
    m.b(1.06, 0.42, 0.09, cx, CAB_Y + 0.2, 0.54, lambda p: C['cream'] if CAB_Y + 0.12 < p.z < CAB_Y + 0.26 else C['red'], bev=0.025)
    m.b(1.06, 1.5, 0.08, cx, CAB_Y + 0.75, -0.54, lambda p: mix(C['cream2'], C['cream'], sm((p.z - CAB_Y) / 1.4)))
    m.b(0.09, 1.5, 1.1, cx + 0.5, CAB_Y + 0.75, 0, C['red']); m.b(0.09, 0.42, 1.1, cx - 0.5, CAB_Y + 0.2, 0, C['red'], bev=0.025)
    m.b(0.3, 0.34, 0.5, cx + 0.42, CAB_Y + 0.3, 0, C['dark']); m.b(0.04, 0.2, 0.34, cx + 0.26, CAB_Y + 0.28, 0, C['fire'])   # 화덕
    for sx in (-0.49, 0.49): m.b(0.08, 1.1, 0.08, cx + sx, CAB_Y + 0.95, 0.54, C['red2'])
    m.b(1.36, 0.12, 1.4, cx, CAB_Y + 1.54, 0, C['teal'], bev=0.05); m.b(1.1, 0.07, 1.1, cx, CAB_Y + 1.62, 0, C['teal2'], bev=0.03)
    m.b(0.3, 0.07, 0.08, cx - 0.72, CAB_Y + 1.47, 0.5, C['gold2'])                                                    # 끈 걸이
    m.b(0.3, 0.1, 0.2, 0.0, 0.8, 0.56, C['gold2'], bev=0.02); m.b(0.18, 0.12, 0.16, -1.42, 0.47, 0, C['steel'])       # 레버 받침 · 뒤 고리
    m.fin('loco', gloss, ground=0, ao=0.45, shade=0.08)
    m = TMk(); wheel(m, 0.4, 3); m.fin('wheelBig', gloss, ao=0.3, shade=0.0)
    m = TMk(); wheel(m, 0.24, 2); m.fin('wheelSmall', gloss, ao=0.3, shade=0.0)
    m = TMk(); m.b(1.04, 0.08, 0.04, 0, 0, 0, C['steel'], bev=0.015)
    for sx in (-1, 1): m.l([(0, 0), (0.07, 0), (0.07, 0.05), (0, 0.05)], sx * 0.45, 0, 0, C['gold'], 8, ALONG_Z)
    m.fin('rod', gloss, ao=0.0, shade=0.0)

    # ── 레버(큼직하게 — 누를 것) · 기적 끈 · 모자
    m = TMk(); m.l([(0, 0), (0.05, 0), (0.035, 0.78), (0, 0.78)], 0, 0, 0, lambda p: C['cream'] if 0.3 < p.z < 0.42 else C['dark'], 8); m.o(0.16, 0, 0.86, 0, lambda p: mix(C['gold2'], C['yellow'], sm((p.z - 0.72) / 0.25)), segs=14)
    m.l([(0, 0), (0.08, 0), (0.08, 0.06), (0, 0.06)], 0, 0, -0.03, C['gold2'], 8, ALONG_Z); m.fin('lever', gloss, ao=0.2, shade=0.0)
    m = TMk(); m.l([(0, 0), (0.015, 0), (0.015, -0.5), (0, -0.5)], 0, 0, 0, C['cream2'], 5); m.o(0.085, 0, -0.56, 0, C['teal'], (1, 1.25, 1), segs=10); m.torus(0.07, 0.022, P(0, -0.72, 0), C['gold'], rot=RX(0), segs=12, tube=6)
    m.fin('cord', gloss, ao=0.0, shade=0.0)
    m = TMk(); stripe = lambda p: C['blue2'] if p.z < 0.05 else (C['white'] if int((math.atan2(p.y, p.x) + math.pi) / math.tau * 12 + 0.5) % 2 else C['blue'])
    m.l([(0, 0), (0.2, 0), (0.215, 0.03), (0.22, 0.13), (0.2, 0.19), (0.12, 0.22), (0, 0.225)], 0, 0, 0, stripe, 24); m.o(0.19, 0, 0.025, 0.19, C['blue2'], (1.05, 0.14, 0.8), segs=10); m.o(0.035, 0, 0.23, 0, C['gold'], segs=6)
    m.fin('hat', matte, angle=70, ao=0.25, shade=0.0)

    # ── 칸 셋(빛깔만 다르다)
    coach('coachA', C['yellow'], C['gold2'], gloss); coach('coachB', C['mint'], C['teal'], gloss); coach('coachC', C['lilac'], C['blue'], gloss)

    # ── 역: 승강장(+x 로 10) · 역 집 · 간판 · 종 · 긴 의자 · 등
    m = TMk(); pz = -1.95
    m.b(10, 0.42, 2.2, 5, 0.21, pz, lambda p: C['yellow'] if (p.z > 0.4 and -p.y > pz + 0.9) else mix(C['plat2'], C['plat'], sm(p.z / 0.4)), bev=0.04)
    hx, hz = 5.0, -2.45; m.b(2.7, 1.6, 1.15, hx, 0.42 + 0.8, hz, lambda p: mix(C['wall2'], C['wall'], sm((p.z - 0.42) / 1.4)), bev=0.04)
    m.l([(0, 0), (1.0, 0), (1.0, 3.2), (0, 3.2)], hx + 1.6, 0.42 + 1.6 + 0.48, hz, lambda p: mix(C['roof2'], C['roof'], sm((p.z - 2.0) / 1.2)), 3, RY(-90))   # 맞배지붕(세모 기둥)
    m.b(0.82, 1.2, 0.05, hx - 0.55, 0.42 + 0.6, hz + 0.585, C['hole']); m.b(0.94, 0.08, 0.08, hx - 0.55, 0.42 + 1.24, hz + 0.6, C['teal2'])   # 문 구멍 · 문틀
    m.b(0.7, 0.6, 0.05, hx + 0.65, 0.42 + 0.95, hz + 0.585, C['sky'], bev=0.02); m.b(0.8, 0.07, 0.1, hx + 0.65, 0.42 + 0.62, hz + 0.6, C['teal2']); m.b(0.05, 0.6, 0.06, hx + 0.65, 0.42 + 0.95, hz + 0.6, C['wall'])
    m.l([(0, 0), (0.3, 0), (0.3, 0.05), (0, 0.06)], hx, 0.42 + 2.05, hz + 0.6, lambda p: C['teal2'] if math.hypot(p.x - hx, p.z - 2.47) > 0.24 else C['white'], 14, ALONG_Z)   # 시계
    m.b(0.04, 0.2, 0.02, hx, 0.42 + 2.12, hz + 0.67, C['dark']); m.b(0.14, 0.04, 0.02, hx + 0.06, 0.42 + 2.05, hz + 0.67, C['dark'])
    for sx in (-0.5, 0.5): m.b(0.08, 1.5, 0.08, 2.4 + sx, 0.42 + 0.75, pz - 0.4, C['wood'])                         # 간판(글자 없음 — 기차 그림 대신 줄무늬)
    m.b(1.4, 0.5, 0.08, 2.4, 0.42 + 1.4, pz - 0.4, lambda p: C['cream'] if 1.72 < p.z < 1.92 else C['teal'], bev=0.03)
    m.l([(0, 0), (0.06, 0), (0.05, 1.9), (0, 1.9)], 7.5, 0.42, pz - 0.3, C['teal2'], 6); m.b(0.5, 0.06, 0.06, 7.7, 0.42 + 1.86, pz - 0.3, C['teal2'])   # 종 걸이
    m.l([(0, 0), (0.17, 0), (0.15, 0.08), (0.1, 0.2), (0.04, 0.26), (0, 0.27)], 7.9, 0.42 + 1.55, pz - 0.3, C['gold'], 10); m.o(0.04, 7.9, 0.42 + 1.53, pz - 0.3, C['gold2'], segs=6)
    m.b(1.1, 0.07, 0.36, 8.7, 0.42 + 0.34, pz - 0.5, C['wood3'], bev=0.02); m.b(1.1, 0.3, 0.06, 8.7, 0.42 + 0.62, pz - 0.68, C['wood3'], bev=0.02)
    for sx in (-0.45, 0.45): m.b(0.07, 0.34, 0.3, 8.7 + sx, 0.42 + 0.17, pz - 0.5, C['wood'])
    m.l([(0, 0), (0.06, 0), (0.045, 1.9), (0, 1.9)], 0.8, 0.42, pz - 0.5, C['dark'], 6); m.o(0.15, 0.8, 0.42 + 2.0, pz - 0.5, C['yellow'], segs=8); m.b(0.34, 0.05, 0.34, 0.8, 0.42 + 2.16, pz - 0.5, C['dark'])
    for x in (3.55, 6.6): m.b(0.5, 0.22, 0.26, x, 0.42 + 0.11, hz + 0.72, C['wood']); [m.o(0.1, x + d, 0.42 + 0.3, hz + 0.72, c, segs=6) for d, c in ((-0.15, C['pink']), (0.0, C['petal']), (0.15, C['coral']))]
    m.fin('station', matte, angle=62, ground=0, ao=0.45, shade=0.0)
    m = TMk(); m.b(0.78, 1.18, 0.06, 0.39, 0.59, 0, lambda p: C['teal'], bev=0.02); m.b(0.5, 0.36, 0.02, 0.39, 0.85, 0.04, C['cream']); m.o(0.045, 0.66, 0.56, 0.05, C['gold'], segs=6)
    m.fin('sdoor', matte, ao=0.2, shade=0.0)
    m = TMk(); m.b(0.4, 0.3, 0.16, 0, 0.15, 0, lambda p: C['cream'] if abs(abs(p.x) - 0.11) < 0.025 else C['coral'], bev=0.035); m.torus(0.07, 0.018, P(0, 0.3, 0), C['wood2'], arc=math.pi, segs=8, tube=5)
    m.fin('suitcase', matte, ao=0.2, shade=0.05)

    # ── 들판 조각 둘
    tile('tileA', matte, 'A'); tile('tileB', matte, 'B')

    # ── 터널 언덕(+x 로 8): 둥근 언덕을 길게 뽑고, 두 끝을 카메라 쪽으로 비스듬히 잘라(옆에서 보아도 문이 보이게) 깜깜한 문과 돌 테를 단다
    m = TMk(); L = 8.0; zc, hw, ht = -1.0, 5.6, 4.7; N = 14; rows = []; SL = 28; tn = math.tan(math.radians(SL)); xr = (0.0, 1.2, 2.8, 4.2, 5.6, 7.0, L); wt = (1, 0.62, 0.28, 0, -0.28, -0.62, -1)
    for i, x in enumerate(xr):
        k = 0.92 + 0.08 * math.sin(math.pi * x / L); row = []
        for j in range(N + 1):
            a = math.pi * j / N; z = zc + math.cos(a) * hw * k; row.append(m.bm.verts.new(P(x + wt[i] * tn * z, math.sin(a) ** 0.8 * ht * k, z)))
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for j in range(N): m.bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    m._paint([v for r in rows for v in r], lambda p: mix(mix(C['grass2'], C['leaf3'], sm(p.z / ht)), C['leaf'], 0.45 * sm(0.5 + 0.8 * math.sin(p.x * 1.7 + p.y * 1.1) * math.sin(p.z * 2.3 + p.x))))
    for row in (rows[0], rows[-1]):
        cap = [m.bm.verts.new(v.co.copy()) for v in row]; m.bm.faces.new(cap); m._paint(cap, lambda p: mix(C['stone2'], C['stone'], sm(p.z / 3.2)))
    m.bm.faces.new([r[0] for r in rows][::-1] + [r[-1] for r in rows])                                                # 바닥
    c_, s_ = math.cos(math.radians(SL)), math.sin(math.radians(SL))
    for x, d in ((0.0, SL), (L, -SL)):
        Rm = RYP(d); nx, nz, lx = (-c_, s_, s_) if d > 0 else (c_, s_, -s_); at = lambda off, lz, y: (x + nx * off + lx * lz, y, nz * off + c_ * lz)   # 문 면에서: 밖으로 off · 카메라 쪽으로 lz
        m.l([(0, 0), (1.3, 0), (1.3, 0.02), (0, 0.02)], *at(0.03, 0, 1.5), C['hole'], 20, Rm @ ALONG_X); m.b(0.04, 1.5, 2.6, *at(0.04, 0, 0.75), C['hole'], Rm)
        m.torus(1.42, 0.2, P(*at(0.03, 0, 1.5)), lambda p: C['stone'] if int(p.z * 3.5) % 2 else C['stone2'], arc=math.pi, rot=Rm @ RZ(90), segs=14, tube=6)
        for sz in (-1, 1): m.b(0.4, 1.5, 0.42, *at(0.03, sz * 1.42, 0.75), C['stone2'] if sz > 0 else C['stone'], Rm)
    tree(m, 3.4, 2.6, 0.8, C['leaf3'], C['leaf']); tree(m, 5.9, 2.2, 0.65, C['leaf'], C['leaf2']); m.o(0.5, 4.6, 1.2, 3.7, C['leaf2'], (1.2, 0.8, 1)); m.o(0.3, 2.6, 0.2, 3.9, C['stone'], (1.3, 0.7, 1), segs=6)
    for fx_, fz_, fc in ((3.0, 4.2, C['pink']), (4.0, 4.4, C['petal']), (5.3, 4.2, C['yellow']), (6.2, 3.9, C['coral'])): bloom(m, fx_, fz_, fc, 1.6)
    m.fin('tunnel', matte, angle=62, ao=0.3, shade=0.0)

    # ── 건널목: 널빤지 · 흙길 · X 표지 둘
    m = TMk(); m.b(1.5, 0.02, 9, 0, 0.012, 0.5, C['ballast']); m.b(1.5, 0.05, 0.98, 0, RAIL - 0.02, 0, C['wood3'])
    for sz in (-1, 1): m.b(1.5, 0.05, 0.3, 0, RAIL - 0.03, sz * 0.78, C['wood3'])
    for x, z in ((2.1, 1.6), (-1.4, -1.5)):
        m.l([(0, 0), (0.05, 0), (0.05, 1.5), (0, 1.5)], x, 0, z, lambda p: C['red'] if int(p.z / 0.25) % 2 else C['white'], 6)
        for a in (38, -38): m.b(0.8, 0.12, 0.04, x, 1.45, z + 0.06, lambda p, x=x: C['red'] if abs(p.x - x) > 0.26 else C['white'], RZP(a))
        m.o(0.085, x, 1.08, z + 0.07, C['red'], segs=8)
    m.fin('crossing', matte, angle=62, ao=0.2, shade=0.0)

    # ── 구름 · 새 · 날개 · 깃털 · 들꽃 · 나비 날개
    m = TMk(); cc = lambda p: mix(C['cloud2'], C['cloud'], sm(p.z / 0.5 + 0.55))
    for x, y, r in ((0, 0, 0.75), (-0.8, -0.1, 0.52), (0.82, -0.08, 0.56), (0.35, 0.32, 0.5), (-0.35, 0.25, 0.45)): m.o(r, x, y, 0, cc, (1, 0.78, 0.6))
    m.fin('cloud', matte, angle=180, ao=0.0, shade=0.0)
    m = TMk(); m.o(0.1, 0, 0.1, 0, lambda p: C['cream'] if (-p.y > 0.03 and p.z < 0.12) else C['blue'], (0.95, 1, 1.15), segs=8); m.o(0.075, 0, 0.23, 0.04, C['blue'], segs=8)
    m.l([(0, 0), (0.03, 0), (0, 0.08)], 0, 0.22, 0.1, C['orange'], 5, RX(90)); m.b(0.05, 0.02, 0.12, 0, 0.07, -0.13, C['blue2'])
    for sx in (-1, 1): m.o(0.016, sx * 0.035, 0.25, 0.1, C['dark2'], segs=4)
    m.fin('bird', matte, angle=180, ao=0.0, shade=0.0)
    m = TMk(); m.b(0.15, 0.015, 0.1, 0.075, 0, 0, C['blue2']); m.fin('wing', matte, ao=0.0, shade=0.0)
    m = TMk(); m.b(0.2, 0.012, 0.07, 0, 0, 0, lambda p: mix(C['white'], C['yellow'], sm(abs(p.x) / 0.12) * 0.5), bev=0.005); m.fin('feather', matte, ao=0.0, shade=0.0)
    m = TMk(); m.l([(0, 0), (0.016, 0), (0.016, 0.3), (0, 0.3)], 0, 0, 0, C['leaf2'], 5); m.o(0.05, 0, 0.32, 0.02, C['yellow'], segs=6)
    for i in range(5): a = i / 5 * math.tau; m.o(0.055, math.cos(a) * 0.075, 0.32 + math.sin(a) * 0.075, 0, C['pink'], (1, 1, 0.5), segs=6)
    m.fin('flower', matte, angle=180, ao=0.0, shade=0.0)
    m = TMk(); m.b(0.13, 0.01, 0.17, 0.065, 0, 0, lambda p: mix(C['orange'], C['yellow'], sm(p.x / 0.13)), bev=0.004); m.fin('bwing', matte, ao=0.0, shade=0.0)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
