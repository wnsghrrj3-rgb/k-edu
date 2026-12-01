"""고고의 부탁 수레(묶음 8-0) — 수레 · 씨앗 주머니 · 마을의 정원 자리 · 낱말을 그리는 작은 물건들을 블렌더로 빚는다. 받아 온 모형 없음.
실행(화면 없이):  blender -b --python english/play/world/tools/make_cart.py   → world/assets/cart.glb
물체 이름이 약속이다(놀이 zones/intro/cart.js 가 이름으로 집는다):
  cart(수레 몸 — 바닥 가운데가 원점 · 끄는 쪽이 +x) · cart_wheel(바퀴 하나 — 가운데가 원점 · 굴대는 블렌더 y) · pouch(씨앗 주머니 — 바닥이 원점)
  garden(마을의 정원 자리 — 제자리에. 언덕 비탈이라 조각마다 땅 높이 gz 에 맞춘다 · make_village2.py 와 같은 식)
  물건(전부 바닥 가운데가 원점 · 고고 손에 들릴 크기): bottle(병의 목 · 마개) + bottle_liq(병 몸 — 흰색. 놀이가 색을 입힌다) · steam(김 — 컵 위) · ice(얼음 — 컵 위)
    drum · bell · horn · box · balloons(상자 위에 다는 풍선 둘) · anvil · train · toy(태엽 쥐) · cake · milk · egg · bread · cheese · lemon · snail
  사과 · 컵 · 공 · 의자는 assets/lab.glb 의 것을, 오리 · 토끼 · 고양이 · 강아지는 assets/<동물>.glb 를 놀이가 불러 쓴다(여기서 빚지 않는다).
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z.
"""
import bpy, math, os, sys
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import make_lab as M
from make_lab import Mk, rgb, mix, RX, RY, RZ
import make_forest as F

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'cart.glb'))
P = dict(F.P); P.update({k: rgb(v) for k, v in dict(soil='#8a5a3c', soil2='#6f4630', iron='#5a6170', iron2='#3d4352', brass='#f2c14e', brass2='#d99a2b', milk='#fbf8f0', cap='#6fb3d9', icing='#ff9ebb', sponge='#f3d08a',
     crust='#c98a45', crumb='#f0d7a0', cheese='#ffd24a', cheese2='#e8a92e', lemon='#ffe14d', lemon2='#f2c230', shell='#f29a83', shell2='#d97a63', slug='#bfe3a0', mouse='#b9b4c8', mouse2='#8f89a6',
     ice='#cfeefa', ice2='#9fd6f2', engine='#e8493f', engine2='#2f3a55', drum='#f08a3c', sack='#e9d3a4', sack2='#c9a86c', seed='#7a4a25', bud='#ff8fb0', fruit='#ff6b5a', can='#6fb3d9').items()})
GARDEN = (12.05, 0.0)                                # 정원 자리 가운데(블렌더 x, y) — 헛간 아래 비탈. 놀이 cart.js 의 T.GARDEN 과 맞춘다
def gz(x, y): return 2.1 * max(0, min(1, (x - 3.0) / 6.5)) ** 1.6 * max(0, min(1, (y + 0.4) / 3.0)) + 0.05 * math.sin(x * 1.3) * math.sin(y * 1.1)   # make_forest.py 의 땅 높이

def wedge(m, w, d, h, at, col):
    """치즈 조각(세모 기둥): 앞이 뾰족하고 뒤가 넓다."""
    x, y, z = at; pts = [(-w / 2, d / 2), (w / 2, d / 2), (0, -d / 2)]
    lo = [m.bm.verts.new((x + px, y + py, z)) for px, py in pts]; hi = [m.bm.verts.new((x + px, y + py, z + h)) for px, py in pts]
    m.bm.faces.new(lo[::-1]); m.bm.faces.new(hi)
    for i in range(3): k = (i + 1) % 3; m.bm.faces.new((lo[i], lo[k], hi[k], hi[i]))
    m._paint(lo + hi, col)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); matte, gloss = M.material('cart_matte', 0.82), M.material('cart_gloss', 0.3)
    cyl = lambda m, r, h, at, col, segs=12, rot=None: m.lathe([(0, 0), (r, 0), (r, h), (0, h)], col, at, segs, rot)

    # ── 수레(끄는 쪽 +x): 나무 바닥 · 산호색 옆판 · 크림 테 · 자루 더미 · 끌채 · 깃발
    m = Mk(); plank = lambda p: mix(P['wood'], P['wood2'], 0.5 + 0.5 * math.sin(p.x * 22))
    m.box((0.9, 0.56, 0.07), (0, 0, 0.25), plank, 0.02)
    side = lambda p: mix(P['coral'], P['door2'], 0.5 + 0.5 * math.sin(p.x * 26 + p.y * 26))
    for sy in (-1, 1): m.box((0.9, 0.06, 0.25), (0, sy * 0.27, 0.4), side, 0.025); m.box((0.96, 0.085, 0.05), (0, sy * 0.27, 0.535), P['cream'], 0.02)
    for sx in (-1, 1): m.box((0.06, 0.56, 0.25), (sx * 0.43, 0, 0.4), side, 0.025); m.box((0.085, 0.6, 0.05), (sx * 0.43, 0, 0.535), P['cream'], 0.02)
    for sy in (-1, 1):                                                                                                             # 옆판의 별 하나(앞뒤)
        for i in range(5): a = i / 5 * math.tau + math.pi / 2; m.ball(0.035, (math.cos(a) * 0.05, sy * 0.305, 0.4 + math.sin(a) * 0.05), P['gold'], (1, 0.4, 1), 8)
        m.ball(0.05, (0, sy * 0.305, 0.4), P['glow'], (1, 0.4, 1), 8)
    m.ball(0.3, (-0.05, 0, 0.47), lambda p: mix(P['sack2'], P['sack'], min(1, max(0, (p.z - 0.4) / 0.2))), (1.25, 0.78, 0.5), 18)        # 자루 더미(물건이 여기서 튀어나온다)
    m.ball(0.14, (0.2, 0.08, 0.56), P['sack'], (1, 1, 0.8), 12); m.ball(0.11, (-0.26, -0.08, 0.57), P['sack2'], (1, 1, 0.8), 12)
    for sx in (-1, 1): cyl(m, 0.03, 0.66, (sx * 0.27, 0.33, 0.16), P['bark2'], 8, RX(90))                                              # 굴대
    m.box((0.58, 0.05, 0.05), (0.67, 0, 0.44), P['wood2'], 0.015, RY(-33)); cyl(m, 0.032, 0.3, (0.91, 0.15, 0.6), P['gold'], 8, RX(90))  # 끌채 · 손잡이
    cyl(m, 0.018, 0.62, (-0.41, 0.22, 0.5), P['wood2'], 6)                                                                            # 깃대 · 세모 깃발
    f = [m.bm.verts.new(v) for v in ((-0.41, 0.22, 1.12), (-0.41, 0.22, 0.92), (-0.16, 0.22, 1.02))]; m.bm.faces.new(f); f2 = [m.bm.verts.new(v.co + Vector((0, 0.012, 0))) for v in f]; m.bm.faces.new(f2[::-1]); m._paint(f + f2, P['pink'])
    m.ball(0.035, (-0.41, 0.22, 1.13), P['gold'], (1, 1, 1), 8)
    m.done('cart', matte, ao=0.4, shade=0.08)
    m = Mk(); spoke = lambda p: P['cream'] if math.hypot(p.x, p.z) < 0.05 else (mix(P['wood'], P['gold'], 0.3) if int((math.atan2(p.z, p.x) / math.tau + 1) * 6) % 2 and math.hypot(p.x, p.z) < 0.115 else P['bark2'])
    m.lathe([(0, -0.035), (0.06, -0.045), (0.12, -0.035), (0.15, -0.03), (0.16, 0), (0.15, 0.03), (0.12, 0.035), (0.06, 0.045), (0, 0.035)], spoke, (0, 0, 0), 24, RX(90)); m.done('cart_wheel', matte, ao=0.15, shade=0.0)

    # ── 씨앗 주머니: 묶은 자루 + 새싹 그림
    m = Mk(); m.lathe([(0, 0), (0.1, 0), (0.15, 0.05), (0.155, 0.14), (0.1, 0.22), (0.045, 0.25), (0.075, 0.3), (0.09, 0.33), (0, 0.31)], lambda p: mix(P['sack2'], P['sack'], min(1, p.z / 0.2)), (0, 0, 0), 18)
    m.torus(0.05, 0.016, (0, 0, 0.25), P['red'], rot=RX(90), segs=14, tube=6)
    for sx in (-1, 1): m.ball(0.04, (sx * 0.035, -0.15, 0.14), P['leaf'], (1, 0.35, 1.5), 8)
    m.ball(0.025, (0, -0.155, 0.09), P['leaf3'], (0.6, 0.4, 1.6), 6); m.done('pouch', matte, ground=0, ao=0.3, shade=0.05)

    # ── 마을의 정원 자리(제자리 · 비탈): 흙 두둑 · 낮은 흰 울타리 · 덩굴 문 · 식물 넷(씨앗 · 새싹 · 꽃 · 열매) · 물뿌리개
    m = Mk(); gx, gy = GARDEN; W_, D_ = 1.36, 0.86; N = 8
    vs = [[m.bm.verts.new((gx - W_ / 2 + W_ * i / N, gy - D_ / 2 + D_ * j / N, 0)) for j in range(N + 1)] for i in range(N + 1)]
    for i, row in enumerate(vs):
        for j, v in enumerate(row):
            e = min(i, N - i, j, N - j); v.co.z = gz(v.co.x, v.co.y) + (0.035 if e else -0.03) + (0.035 * (0.5 + 0.5 * math.sin((v.co.x - gx) * 19)) if e > 0 else 0)
    for i in range(N):
        for j in range(N): m.bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]))
    m._paint([v for row in vs for v in row], lambda p: mix(P['soil2'], P['soil'], 0.5 + 0.5 * math.sin((p.x - gx) * 19)))
    post = lambda x, y, h=0.26, c=None: m.box((0.05, 0.05, h), (x, y, gz(x, y) + h / 2 - 0.02), c or P['cream'], 0.012)
    def rail(x0, y0, x1, y1, up=0.17):
        z0, z1 = gz(x0, y0) + up, gz(x1, y1) + up; L = math.hypot(x1 - x0, y1 - y0); H = math.hypot(L, z1 - z0); a = math.degrees(math.atan2(z1 - z0, L))
        m.box((H, 0.028, 0.04), ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), P['cream'], 0.0, (RZ(math.degrees(math.atan2(y1 - y0, x1 - x0))) @ RY(-a)))
    hx, hy = W_ / 2 + 0.06, D_ / 2 + 0.06; ring = []
    for i in range(6): ring.append((gx - hx + 2 * hx * i / 5, gy + hy))                                                               # 뒤
    for j in (1, 2): ring.append((gx + hx, gy + hy - 2 * hy * j / 3))                                                                # 오른쪽
    ring.append((gx + hx, gy - hy)); ring.append((gx + 0.24, gy - hy)); gate = len(ring)                                              # 앞 오른쪽 → 문 오른 기둥
    ring.append((gx - 0.24, gy - hy)); ring.append((gx - hx, gy - hy))                                                               # 문 왼 기둥 → 앞 왼쪽
    for j in (2, 1): ring.append((gx - hx, gy + hy - 2 * hy * j / 3))
    for i, (x, y) in enumerate(ring):
        tall = i in (gate - 1, gate); post(x, y, 0.5 if tall else 0.26, P['wood2'] if tall else None)
        x1, y1 = ring[(i + 1) % len(ring)]
        if i != gate - 1: rail(x, y, x1, y1)
    zg = gz(gx, gy - hy) + 0.46; m.torus(0.24, 0.035, (gx, gy - hy, zg), P['leaf3'], arc=math.pi, segs=14, tube=8)                     # 덩굴 문(반달)
    for k, c in ((0.2, P['pink']), (0.5, P['sun']), (0.8, P['white'])): a = math.pi * k; m.ball(0.05, (gx + math.cos(a) * 0.24, gy - hy - 0.03, zg + math.sin(a) * 0.24), c, (1, 0.6, 1), 8)
    def stemAt(x, y, h): z = gz(x, y) + 0.05; cyl(m, 0.016, h, (x, y, z), P['leaf3'], 6); return z + h
    sx0 = gx - 0.42
    z = gz(sx0, gy - 0.1) + 0.06; m.ball(0.07, (sx0, gy - 0.1, z), P['seed'], (1, 0.8, 0.9), 10); m.ball(0.03, (sx0 + 0.02, gy - 0.1, z + 0.065), P['leaf2'], (0.7, 0.5, 1.2), 6)        # 씨앗(싹눈)
    x = gx - 0.15; z = stemAt(x, gy - 0.05, 0.1)                                                                                          # 새싹(떡잎 둘)
    for s in (-1, 1): m.ball(0.06, (x + s * 0.055, gy - 0.05, z + 0.02), P['leaf2'], (1.2, 0.6, 0.45), 8)
    x = gx + 0.14; z = stemAt(x, gy + 0.02, 0.2); m.ball(0.035, (x, gy + 0.02, z), P['gold'], (1, 0.7, 1), 8)                              # 꽃
    for i in range(6): a = i / 6 * math.tau; m.ball(0.05, (x + math.cos(a) * 0.065, gy + 0.01, z + math.sin(a) * 0.065), P['bud'], (1, 0.5, 1), 8)
    for s in (-1, 1): m.ball(0.045, (x + s * 0.05, gy + 0.02, z - 0.12), P['leaf'], (1.3, 0.6, 0.4), 6)
    x = gx + 0.43; z = stemAt(x, gy + 0.1, 0.24); m.ball(0.085, (x, gy + 0.08, z + 0.02), P['fruit'], (1, 1, 0.95), 12); m.ball(0.04, (x, gy + 0.08, z + 0.1), P['leaf2'], (1.5, 0.8, 0.35), 6)   # 열매
    for s in (-1, 1): m.ball(0.05, (x + s * 0.06, gy + 0.1, z - 0.13), P['leaf'], (1.3, 0.6, 0.4), 6)
    for i, (dx, dy) in enumerate(((-0.4, 0.28), (-0.05, 0.3), (0.3, 0.3))):                                                               # 뒷줄 새싹 셋
        x, y = gx + dx, gy + dy; z = stemAt(x, y, 0.07 + 0.03 * i)
        for s in (-1, 1): m.ball(0.045, (x + s * 0.04, y, z + 0.015), P['leaf2'] if i % 2 else P['leaf'], (1.2, 0.6, 0.45), 6)
    wx, wy = gx - hx - 0.2, gy - hy + 0.05; wz = gz(wx, wy)                                                                              # 물뿌리개
    m.lathe([(0, 0), (0.085, 0), (0.095, 0.15), (0.08, 0.16), (0, 0.16)], P['can'], (wx, wy, wz), 12); cyl(m, 0.02, 0.17, (wx + 0.07, wy, wz + 0.07), P['can'], 6, RY(50)); m.ball(0.04, (wx + 0.21, wy, wz + 0.185), P['can'], (0.6, 1, 1), 8)
    m.torus(0.06, 0.016, (wx - 0.09, wy, wz + 0.09), P['can'], rot=RX(0), segs=12, tube=6)
    m.done('garden', matte, ao=0.3, shade=0.0)

    # ── 물약 병: 목 · 마개(bottle) + 둥근 몸(bottle_liq — 흰색에 놀이가 색을 입힌다)
    m = Mk(); m.lathe([(0.065, 0.27), (0.062, 0.4), (0.085, 0.42), (0.085, 0.44), (0, 0.44)], P['glass'] if 'glass' in P else rgb('#dff3f7'), (0, 0, 0), 14)
    m.lathe([(0, 0.43), (0.055, 0.43), (0.065, 0.5), (0.05, 0.52), (0, 0.52)], P['wood2'], (0, 0, 0), 10); m.done('bottle', gloss, ao=0.2, shade=0.0)
    m = Mk(); m.lathe([(0, 0), (0.1, 0), (0.17, 0.05), (0.2, 0.14), (0.17, 0.23), (0.1, 0.28), (0.066, 0.3), (0, 0.3)], lambda p: mix(rgb('#ffffff'), rgb('#d9d9d9'), max(0, min(1, 1 - p.z / 0.2)) * 0.6), (0, 0, 0), 18)
    m.done('bottle_liq', gloss, ground=0, ao=0.15, shade=0.0)
    # ── 김(뜨거운 컵 위) · 얼음(찬 컵 위)
    m = Mk()
    for i, (dx, r) in enumerate(((0, 0.07), (0.05, 0.085), (-0.03, 0.1))): m.ball(r, (dx, 0, 0.06 + i * 0.14), P['white'], (1, 0.8, 1), 10)
    m.done('steam', matte, ao=0.0, shade=0.0)
    m = Mk()
    for dx, dy, dz, r in ((-0.07, 0.0, 0.04, 20), (0.07, 0.03, 0.03, -15), (0.0, -0.03, 0.12, 40)): m.box((0.12, 0.12, 0.12), (dx, dy, dz), lambda p: mix(P['ice2'], P['ice'], min(1, max(0, p.z / 0.16))), 0.025, RZ(r) @ RX(r * 0.6))
    m.done('ice', gloss, ao=0.1, shade=0.0)
    # ── 북 · 종 · 나팔
    m = Mk(); m.lathe([(0, 0), (0.19, 0), (0.21, 0.13), (0.19, 0.26), (0, 0.26)], lambda p: P['cream'] if int((math.atan2(p.y, p.x) / math.tau + 1) * 8) % 2 and 0.04 < p.z < 0.22 else P['drum'], (0, 0, 0), 20)
    m.lathe([(0, 0.25), (0.18, 0.25), (0, 0.28)], P['cream'], (0, 0, 0), 20); m.torus(0.195, 0.022, (0, 0, 0.255), P['gold'], rot=RX(90), segs=20, tube=6); m.torus(0.195, 0.022, (0, 0, 0.02), P['gold'], rot=RX(90), segs=20, tube=6)
    for s in (-1, 1): cyl(m, 0.016, 0.3, (s * 0.12, -0.02, 0.3), P['wood2'], 6, RY(s * 62)); m.ball(0.035, (s * 0.12 + s * 0.27, -0.02, 0.3 + 0.14), P['wood'], (1, 1, 1), 8)
    m.done('drum', matte, ground=0, ao=0.3, shade=0.05)
    m = Mk(); m.lathe([(0, 0.02), (0.2, 0.0), (0.21, 0.03), (0.15, 0.1), (0.11, 0.22), (0.07, 0.29), (0, 0.31)], lambda p: mix(P['brass2'], P['brass'], min(1, p.z / 0.25)), (0, 0, 0), 20)
    cyl(m, 0.03, 0.14, (0, 0, 0.3), P['wood2'], 8); m.ball(0.045, (0, 0, 0.45), P['wood'], (1, 1, 1), 8); m.ball(0.045, (0, 0, 0.035), P['brass2'], (1, 1, 1), 8); m.done('bell', gloss, ground=0, ao=0.25, shade=0.0)
    m = Mk(); R = RY(50)                                                                                                                  # 나팔: 벌어진 주둥이가 위 · 오른쪽을 본다 + 빨간 고무 공
    m.lathe([(0.03, 0), (0.035, 0.16), (0.06, 0.26), (0.12, 0.34), (0.2, 0.38), (0.21, 0.39), (0.12, 0.35), (0.05, 0.27), (0, 0.2)], lambda p: mix(P['brass2'], P['brass'], 0.6), (-0.13, 0, 0.1), 18, R)
    m.ball(0.1, (-0.16, 0, 0.1), P['red'], (1, 1, 1), 12); m.done('horn', gloss, ground=0, ao=0.25, shade=0.0)
    # ── 상자 · 풍선 둘(상자 위) · 모루
    m = Mk(); m.box((0.36, 0.3, 0.26), (0, 0, 0.13), lambda p: mix(P['wood'], P['wood2'], 0.5 + 0.5 * math.sin(p.z * 60)), 0.02); m.box((0.4, 0.34, 0.06), (0, 0, 0.27), P['wood2'], 0.02)
    for s in (-1, 1): m.box((0.05, 0.32, 0.27), (s * 0.13, 0, 0.13), P['bark2'], 0.01)
    m.done('box', matte, ground=0, ao=0.3, shade=0.05)
    m = Mk()
    for s, c, h in ((-1, P['pink'], 0.5), (1, P['sky'], 0.62)):
        cyl(m, 0.006, h, (0, 0, 0), P['white'], 4, RY(s * 14)); bx, bz = math.sin(math.radians(s * 14)) * h, math.cos(math.radians(14)) * h
        m.lathe([(0, 0), (0.025, 0.01), (0.1, 0.1), (0.13, 0.2), (0.11, 0.29), (0.05, 0.33), (0, 0.34)], c, (bx, 0, bz - 0.01), 14)
    m.done('balloons', gloss, ao=0.0, shade=0.0)
    m = Mk(); m.box((0.3, 0.2, 0.08), (0, 0, 0.04), P['iron2'], 0.02); m.box((0.14, 0.12, 0.12), (0, 0, 0.13), P['iron2'], 0.02); m.box((0.36, 0.2, 0.1), (0, 0, 0.24), P['iron'], 0.025)
    m.lathe([(0, 0), (0.05, 0), (0, 0.2)], P['iron'], (0.17, 0, 0.245), 10, RY(90)); m.done('anvil', matte, ground=0, ao=0.35, shade=0.1)
    # ── 장난감 기차 · 태엽 쥐
    m = Mk(); cyl(m, 0.1, 0.3, (-0.2, 0, 0.17), P['engine'], 12, RY(90)); m.box((0.2, 0.22, 0.26), (0.19, 0, 0.2), P['engine'], 0.03); m.box((0.25, 0.26, 0.04), (0.19, 0, 0.345), P['engine2'], 0.015)
    m.lathe([(0, 0), (0.035, 0), (0.035, 0.09), (0.06, 0.13), (0, 0.13)], P['engine2'], (-0.12, 0, 0.26), 8); m.box((0.52, 0.2, 0.05), (0, 0, 0.075), P['engine2'], 0.015); m.box((0.1, 0.02, 0.1), (0.19, -0.115, 0.23), P['glow'], 0.01)
    for dx in (-0.16, 0.02, 0.2): cyl(m, 0.06, 0.26, (dx, 0.13, 0.06), P['engine2'], 10, RX(90)); m.ball(0.022, (dx, -0.135, 0.06), P['gold'], (1, 0.5, 1), 6)
    m.done('train', gloss, ground=0, ao=0.3, shade=0.05)
    m = Mk(); m.ball(0.15, (0, 0, 0.14), lambda p: mix(P['mouse2'], P['mouse'], min(1, max(0, p.z / 0.2))), (1.35, 0.9, 0.85), 16); m.ball(0.05, (-0.2, 0, 0.11), P['pink'], (1, 1, 1), 8)
    for s in (-1, 1): m.ball(0.065, (-0.08, s * 0.09, 0.26), P['mouse2'], (0.5, 1, 1), 10); m.ball(0.04, (-0.085, s * 0.09, 0.26), P['pink'], (0.5, 1, 1), 8); m.ball(0.022, (-0.16, s * 0.055, 0.17), P['dark'], (1, 1, 1), 6)
    cyl(m, 0.012, 0.1, (0.08, 0, 0.24), P['gold'], 6); m.torus(0.045, 0.014, (0.08, 0, 0.385), P['gold'], segs=10, tube=6)                    # 태엽
    cyl(m, 0.012, 0.2, (0.19, 0, 0.1), P['pink'], 6, RY(70))
    for dx in (-0.08, 0.1): cyl(m, 0.04, 0.24, (dx, 0.12, 0.04), P['dark'], 8, RX(90))
    m.done('toy', matte, ground=0, ao=0.3, shade=0.05)
    # ── 먹을 것: 케이크 · 우유 · 달걀 · 빵 · 치즈 · 레몬
    m = Mk(); m.lathe([(0, 0), (0.19, 0), (0.19, 0.16), (0, 0.16)], lambda p: P['cream'] if 0.06 < p.z < 0.1 else P['sponge'], (0, 0, 0), 20)
    m.lathe([(0, 0.15), (0.2, 0.15), (0.2, 0.19), (0.17, 0.215), (0, 0.22)], P['icing'], (0, 0, 0), 20)
    for i in range(8): a = i / 8 * math.tau; m.ball(0.04, (math.cos(a) * 0.195, math.sin(a) * 0.195, 0.14), P['icing'], (1, 1, 1.5), 6)
    m.ball(0.05, (0, 0, 0.255), P['red'], (1, 1, 1), 10); cyl(m, 0.008, 0.07, (0, 0, 0.29), P['leaf3'], 4, RY(20)); m.done('cake', matte, ground=0, ao=0.3, shade=0.0)
    m = Mk(); m.lathe([(0, 0), (0.1, 0), (0.115, 0.03), (0.115, 0.22), (0.06, 0.32), (0.06, 0.37), (0, 0.37)], P['milk'], (0, 0, 0), 16); m.lathe([(0, 0.36), (0.07, 0.36), (0.07, 0.4), (0, 0.41)], P['cap'], (0, 0, 0), 12)
    m.lathe([(0.117, 0.08), (0.117, 0.18)], P['cap'], (0, 0, 0), 16); m.done('milk', gloss, ground=0, ao=0.2, shade=0.0)
    m = Mk(); m.lathe([(0, 0), (0.07, 0), (0.05, 0.03), (0.035, 0.07), (0.1, 0.12), (0.11, 0.15), (0.09, 0.15), (0, 0.1)], P['cap'], (0, 0, 0), 14); m.ball(0.1, (0, 0, 0.21), P['milk'], (1, 1, 1.3), 14)
    m.done('egg', gloss, ground=0, ao=0.25, shade=0.0)
    m = Mk(); m.ball(0.16, (0, 0, 0.12), lambda p: mix(P['crumb'], P['crust'], min(1, max(0, (p.z - 0.02) / 0.1))), (1.6, 0.95, 0.85), 16)
    for dx in (-0.12, 0, 0.12): m.ball(0.05, (dx, 0, 0.235), P['crumb'], (0.45, 1.6, 0.35), 8)
    m.done('bread', matte, ground=0, ao=0.3, shade=0.0)
    m = Mk(); wedge(m, 0.36, 0.36, 0.2, (0, 0, 0), lambda p: mix(P['cheese2'], P['cheese'], min(1, p.z / 0.15)))
    for dx, dy, dz, r in ((0.0, -0.02, 0.2, 0.04), (-0.07, 0.1, 0.2, 0.03), (0.08, 0.11, 0.2, 0.025)): m.ball(r, (dx, dy, dz), P['cheese2'], (1, 1, 0.3), 8)
    for t, dz, r in ((0.3, 0.1, 0.035), (0.6, 0.06, 0.028), (0.75, 0.14, 0.022)): m.ball(r, (0.18 * t - 0.0 + 0.004, -0.18 + 0.36 * t - 0.004, dz), P['cheese2'], (0.8, 0.8, 1), 8); m.ball(r, (-0.18 * t - 0.004, -0.18 + 0.36 * t - 0.004, dz), P['cheese2'], (0.8, 0.8, 1), 8)
    m.done('cheese', matte, ground=0, ao=0.15, shade=0.0)
    m = Mk(); m.ball(0.13, (0, 0, 0.125), lambda p: mix(P['lemon2'], P['lemon'], min(1, max(0, p.z / 0.2))), (1.3, 0.95, 0.95), 16)
    for s in (-1, 1): m.ball(0.04, (s * 0.165, 0, 0.125), P['lemon2'], (1.1, 0.8, 0.8), 8)
    m.ball(0.05, (0.08, 0, 0.27), P['leaf'], (1.4, 0.6, 0.3), 6); m.done('lemon', gloss, ground=0, ao=0.2, shade=0.0)
    # ── 달팽이(느리다)
    m = Mk(); m.ball(0.09, (0, 0, 0.055), P['slug'], (2.6, 0.9, 0.6), 14); m.ball(0.075, (-0.2, 0, 0.13), P['slug'], (1, 0.9, 1.1), 12)
    for s in (-1, 1): cyl(m, 0.012, 0.11, (-0.22, s * 0.035, 0.18), P['slug'], 5, RY(-12)); m.ball(0.028, (-0.243, s * 0.035, 0.295), P['white'], (1, 1, 1), 8); m.ball(0.014, (-0.262, s * 0.035, 0.297), P['dark'], (1, 1, 1), 6)
    sp = lambda p: mix(P['shell2'], P['shell'], 0.5 + 0.5 * math.sin(math.hypot(p.x - 0.04, p.z - 0.21) * 60))
    m.lathe([(0, -0.075), (0.11, -0.06), (0.165, 0), (0.11, 0.06), (0, 0.075)], sp, (0.04, 0, 0.21), 18, RX(90)); m.done('snail', matte, ground=0, ao=0.3, shade=0.05)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes'); print('GARDEN', [GARDEN[0], round(gz(*GARDEN) + 0.25, 2), -GARDEN[1]])

if __name__ == '__main__':
    build()
