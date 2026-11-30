"""농장 운동장 · B1 「폴짝! 달려!」의 장소 — 바람 부는 오전의 농장 울타리 길을 블렌더로 빚는다(묶음 7-1). 받아 온 모형 없음. 빚는 틀(Mk)과 색(PAL)은 make_lab.py 것을 그대로 쓴다.
실행(화면 없이):  blender -b --python english/play/world/tools/make_field.py   → english/play/world/assets/field.glb (500KB 아래 · 삼각형 1.5만 아래)
물체 이름이 약속이다(놀이 zones/field/field.js 가 이름으로 집어 쓴다):
  tileA · tileB   되풀이해 잇는 땅 조각(길이 LEN = 8 — 제 원점에서 +x 로 뻗는다). 흙길(z -0.75 ~ 1.3) · 뒤 울타리(z -1.5) · 앞 울타리(z 2.4) · 뒤쪽 밭 이랑 · 멀어질수록 솟는 풀밭(z -15 까지) · 앞마당 풀밭(z 8 까지)
  grassA · grassB 그 조각의 풀 포기 · 길가 꽃 · 밀 이삭(원점이 조각과 같다 — 코드에서 바람 재질을 입힌다: 높이(y)만큼 한쪽으로 쓸린다)
  hills           먼 언덕과 밭 조각보(가로 HILLS = 40 마다 되풀이 — 코드가 두 벌을 이어 놓는다) · clouds(구름 무리 — 가로 CLOUDS = 46 마다 되풀이. 코드에서 빛을 받지 않는 재질)
  barn(헛간 — 바닥 가운데가 원점 · 앞이 +z) · vane(풍향계 — 헛간 지붕 꼭대기 자리에 놓인 채로. 제 원점(굴대)을 축으로 돈다)
  mill(풍차 몸) · blades(날개 — 굴대가 원점 · 풍차의 제자리에 놓인 채로. z 축으로 돈다)
  laundry(빨랫줄 — 장대 둘과 줄) · cloth0~3(빨래 — 줄에 걸린 윗변이 원점 · 제자리에 놓인 채로. z 축으로 쓸린다)
  tree(사과나무) · haypile(건초 더미 — 고고가 꽂히는 것) · hay(둥근 건초 덩이 — 가운데가 원점 · 굴대는 z) · fence(낮은 울타리 — 길을 가로지른다 · 높이 0.46) · puddle(웅덩이) · flag(달려갈 곳에 꽂히는 작은 깃발)
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z. 아래 W(x, y, z) 는 놀이 좌표(x = 가는 쪽 · y 위 · z = 카메라 쪽)를 블렌더 좌표로 옮긴다. 땅은 y = 0. 고고의 키는 1.05.
"""
import bpy, math, os, sys, random
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, PAL, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'field.glb'))
LEN, HILLS, CLOUDS = 8.0, 40.0, 46.0                 # 땅 조각 · 먼 언덕 · 구름이 되풀이되는 길이(field.js 의 T 와 맞춘다)
ROAD = (-0.75, 1.3)                                  # 흙길(놀이 좌표 z)
FENCE_BACK, FENCE_FRONT = -1.5, 2.4
C = {k: rgb(v) for k, v in dict(
    air='#a9d98f',                                                                                   # 자료의 look — 멀어질수록 이 색에 잠긴다
    grass='#6cc24a', grass2='#4fa53c', grass3='#8fd65f', grassF='#5fb743',
    dirt='#e3c690', dirt2='#cfa873', dirt3='#b98f5c',
    wheat='#f0d268', wheat2='#d9b44a', crop='#4fa64a', crop2='#3d8f44', soil='#a9774a',
    rail='#e2c08c', rail2='#b98f5c', post='#c9a878',
    barn='#d9534a', barn2='#b83f3c', trim='#fff4e0', roof='#6f6a80', roof2='#575268', door='#8f3230',
    mill='#f7ebd5', mill2='#d9c6a2', cap='#d9603f', blade='#fff8ea', blade2='#c9a878',
    hay='#f2cf6b', hay2='#d9a944', hay3='#b98530',
    mud='#8a6444', mud2='#6f4e36', water='#8cc6e6', water2='#d7eefa',
    trunk='#8a5a36', leaf='#58a84a', leaf2='#7cc65a', apple='#e9483c',
    cloud='#ffffff', cloud2='#dff0e2',
    white='#ffffff', coral='#f29a83', sky='#83c9ea', sun='#ffd35c', pink='#f7a3bd', purple='#b79be6', flagc='#f0603f', iron='#4a4458', gold='#ffd766').items()}
sm = lambda t: max(0.0, min(1.0, t))
sstep = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(sm((x - a) / (b - a)))
W = lambda x, y, z: Vector((x, -z, y))               # 놀이 좌표 → 블렌더 좌표
TAU = math.tau
per = lambda x, k=1, ph=0.0: math.sin(x / LEN * TAU * k + ph)       # 조각이 이어지는 자리에서 금이 가지 않게, 가로 무늬는 LEN 을 주기로

def rise(z):
    """뒤로 갈수록 땅이 살짝 솟는다(낮은 카메라에서도 밭 이랑이 켜켜이 보이게)."""
    return 0.0 if z > -2.0 else 0.045 * (-z - 2.0) ** 1.45

def sheet(m, pts, col):
    rows = [[m.bm.verts.new(p) for p in row] for row in pts]
    for a, b in zip(rows, rows[1:]):
        for j in range(len(a) - 1): m.bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    vs = [v for r in rows for v in r]; m._paint(vs, col); return vs

def dome(m, x, z, rx, rz, top, col, base=0.0, segs=14, rings=4, sharp=0.8):
    rows = []
    for i in range(rings):
        a = i / rings * math.pi / 2; k = math.cos(a) ** sharp; h = base + (top - base) * math.sin(a)
        rows.append([m.bm.verts.new(W(x + math.cos(j / segs * TAU) * rx * k, h, z + math.sin(j / segs * TAU) * rz * k)) for j in range(segs)])
    cap = m.bm.verts.new(W(x, top, z))
    for a, b in zip(rows, rows[1:]):
        for j in range(segs): m.bm.faces.new((a[j], b[j], b[(j + 1) % segs], a[(j + 1) % segs]))
    for j in range(segs): m.bm.faces.new((rows[-1][j], cap, rows[-1][(j + 1) % segs]))
    vs = [v for r in rows for v in r] + [cap]; m._paint(vs, col); return vs

def rail_fence(m, z, h, x0=0.0, n=5, gap=1.6):
    """나무 울타리 한 줄(기둥 n 개 · 가로대 둘) — 길을 따라 선다."""
    for i in range(n):
        x = x0 + gap * (i + 0.5); m.box((0.11, 0.11, h + 0.08), W(x, (h + 0.08) / 2, z), lambda p: mix(C['rail2'], C['rail'], sm(p.z / h)), 0.0)
        m.ball(0.075, W(x, h + 0.1, z), C['rail'], (1, 1, 0.8), 6)
    for k in (0.42, 0.82): m.box((gap * n, 0.045, 0.085), W(x0 + gap * n / 2, h * k, z + 0.06), C['rail'], 0.0)

def tuft(m, x, z, k=1.0, col=None, n=3):
    col = col or (lambda p: mix(C['grass2'], C['grass3'], sm(p.z / (0.4 * k))))
    y = rise(z)
    for a, l in ((-22, 0.34), (3, 0.46), (25, 0.3))[:n]:
        m.lathe([(0, 0), (0.055 * k, 0), (0.03 * k, l * k * 0.6), (0, l * k)], (lambda p, c=col, y=y: c(Vector((p.x, p.y, p.z - y)))), W(x + a * 0.004, y, z), 4, RY(a))

def flower(m, x, z, c, h=0.3, r=0.085):
    y = rise(z); m.lathe([(0, 0), (0.014, 0), (0.014, h), (0, h)], C['leaf'], W(x, y, z), 4)
    m.ball(r, W(x, y + h + 0.03, z), c, (1, 1, 0.6), 6); m.ball(r * 0.45, W(x, y + h + 0.075, z), C['sun'], segs=5)

def ground(name, gname, matte, seed, wheat):
    """땅 조각 하나 + 그 조각의 풀 · 꽃(따로 — 바람에 쓸린다)."""
    rnd = random.Random(seed); m = Mk()
    zs = [8, 6.2, 4.6, 3.4, 2.7, 2.1, 1.6, 1.3, 1.0, 0.3, -0.4, -0.75, -1.05, -1.5, -2.0, -2.6, -3.3, -4.1, -5.0, -6.0, -7.2, -8.6, -10.2, -12.2, -15.0]
    def col(p):
        x, z = p.x, -p.y
        n = 0.5 + 0.25 * per(x, 2, z * 1.7) + 0.25 * per(x, 3, 1.0 + z * 0.6)
        g = mix(C['grass2'], C['grass'], 0.35 + 0.6 * n)
        if z > FENCE_FRONT: g = mix(C['grassF'], C['grass3'], 0.25 + 0.5 * n) if z < 5 else mix(C['grass2'], C['grassF'], 0.3 + 0.5 * n)      # 앞마당
        e0 = ROAD[0] + 0.1 * per(x, 2, 0.4); e1 = ROAD[1] + 0.1 * per(x, 3, 2.0)                                                                # 길 가장자리는 구불구불
        k = sstep(e0 - 0.18, e0 + 0.12, z) * (1 - sstep(e1 - 0.12, e1 + 0.18, z))
        d = mix(C['dirt'], C['dirt2'], 0.3 + 0.3 * per(x, 4, z * 3.0)); rut = max(math.exp(-((z - 0.0) / 0.13) ** 2), math.exp(-((z - 0.62) / 0.13) ** 2)); d = mix(d, C['dirt3'], 0.35 * rut)
        c = mix(g, d, k)
        if z < -2.0:                                                                                                                              # 뒤쪽 밭: 이랑이 길과 나란히
            if z > -8.6:
                row = 0.5 + 0.5 * math.sin((z + 2.0) * 7.0)
                f = mix(C['wheat2'], C['wheat'], row) if wheat else mix(C['soil'], C['crop'], sm(row * 1.6))
                if z < -5.0: f = mix(C['crop2'], C['crop'], row) if wheat else mix(C['wheat2'], C['wheat'], row)
                c = mix(c, f, sstep(-2.0, -2.5, z))
            else: c = mix(C['grass'], C['grass3'], 0.4 + 0.5 * n)
            c = mix(c, C['air'], 0.55 * sstep(-6.0, -15.0, z))                                                                                    # 멀어질수록 공기 색에 잠긴다
        return c
    sheet(m, [[W(x, rise(z), z) for x in [i * 0.8 for i in range(11)]] for z in zs], col)
    rail_fence(m, FENCE_BACK, 0.62); rail_fence(m, FENCE_FRONT, 0.4, 0.4)
    for z in (-5.0, -8.6):                                                                                                                         # 밭 사이 둑(낮은 풀 띠)
        m.box((LEN, 0.5, 0.16), W(LEN / 2, rise(z) + 0.02, z), lambda p: mix(C['grass2'], C['grass3'], 0.5), 0.0)
    for i in range(3):                                                                                                                             # 길 위 조약돌
        x = rnd.uniform(0.5, 7.5); z = rnd.uniform(-0.5, 1.0); m.ball(rnd.uniform(0.05, 0.09), W(x, 0.0, z), mix(C['dirt3'], C['rail2'], 0.5), (1.3, 1, 0.5), 6)
    ob = m.done(name, matte, ground=None, ao=0.25, shade=0.0)

    g = Mk()
    for i in range(11):                                                                                                                            # 길가 풀 포기(뒤 울타리 밑 · 앞 울타리 밑)
        g_x = (i + rnd.uniform(0.1, 0.9)) * LEN / 11; tuft(g, g_x, FENCE_BACK + rnd.uniform(0.15, 0.5), rnd.uniform(0.8, 1.2))
        g_x = (i + rnd.uniform(0.1, 0.9)) * LEN / 11; tuft(g, g_x, rnd.uniform(1.55, 2.2), rnd.uniform(0.7, 1.1), n=2)
    cols = (C['white'], C['sun'], C['pink'], C['coral'], C['purple'])
    for i in range(9): flower(g, (i + rnd.uniform(0.15, 0.85)) * LEN / 9, rnd.uniform(1.55, 2.15), cols[(i + seed) % 5], rnd.uniform(0.24, 0.36))    # 길가 꽃(고고가 냄새 맡는 것)
    for i in range(5): flower(g, (i + rnd.uniform(0.15, 0.85)) * LEN / 5, FENCE_BACK + rnd.uniform(0.2, 0.45), cols[(i * 2 + seed) % 5], rnd.uniform(0.26, 0.4))
    for i in range(18):                                                                                                                            # 앞마당(세로 화면에서 넓게 보인다): 큰 풀 포기와 꽃
        x = rnd.uniform(0.2, 7.8); z = rnd.uniform(2.8, 7.6); k = rnd.uniform(0.9, 1.4) * (0.75 + z * 0.05)
        if i % 3 == 0: flower(g, x, z, cols[i % 5], 0.3 * k, 0.1 * k)
        else: tuft(g, x, z, k, lambda p: mix(C['grass2'], C['grass3'], sm(p.z / 0.6)))
    if wheat:                                                                                                                                      # 밀 이삭(뒤 울타리 너머 첫 밭)
        for i in range(20):
            x = (i + rnd.uniform(0.1, 0.9)) * LEN / 20; z = rnd.uniform(-4.6, -2.4); y = rise(z); h = rnd.uniform(0.55, 0.75)
            g.lathe([(0, 0), (0.02, 0), (0.02, h * 0.7), (0.05, h * 0.78), (0.035, h * 0.95), (0, h)], (lambda p, y=y, h=h: mix(C['wheat2'], C['wheat'], sm((p.z - y) / h))), W(x, y, z), 4)
    else:                                                                                                                                          # 양배추 포기(둥근 것 — 쓸리지 않게 낮다)
        for i in range(14):
            x = (i + rnd.uniform(0.2, 0.8)) * LEN / 14; z = -2.5 - (i % 3) * 0.9; y = rise(z)
            g.ball(0.17, W(x, y + 0.1, z), lambda p: mix(C['crop2'], C['grass3'], sm((p.z - 0.0) / 0.35)), (1, 1, 0.75), 6)
            tuft(g, x + 0.2, z - 0.3, 0.9, n=2)
    g.done(gname, matte, ground=None, ao=0.0, shade=0.0)

def hills(matte):
    """먼 언덕: 가로 HILLS 마다 되풀이되는 밭 조각보. z -15 ~ -34."""
    m = Mk(); P = HILLS; ph = lambda x, k, a=0.0: math.sin(x / P * TAU * k + a)
    def hgt(x, z):
        t = sm((-z - 15) / 19.0); base = 1.9 + 1.1 * t                                         # 조각 뒤 끝(1.9)에서 이어받는다
        return base + t ** 0.8 * (2.6 + 1.5 * ph(x, 1, 0.6) + 1.0 * ph(x, 2, 2.1) + 0.5 * ph(x, 3, 4.0)) + 0.5 * sstep(0.35, 1.0, t) * ph(x, 4, 1.0)
    def col(p):
        x, z = p.x, -p.y; t = sm((-z - 15) / 19.0)
        a = ph(x, 3, z * 0.35) * math.sin(z * 0.9 + ph(x, 2) * 1.5); b = ph(x, 5, 1.0 + z * 0.2)
        c = mix(C['grass'], C['grass3'], 0.5 + 0.5 * a)
        if a > 0.35: c = mix(c, C['wheat'], 0.7)
        elif a < -0.45: c = mix(c, C['crop'], 0.6)
        if b > 0.75: c = mix(c, C['wheat2'], 0.35)
        return mix(c, C['air'], 0.22 + 0.45 * t)
    xs = [i * P / 32 for i in range(33)]; zs = [-15, -17, -19, -21.5, -24, -27, -30.5, -34]
    sheet(m, [[W(x, hgt(x, z), z) for x in xs] for z in zs], col)
    rnd = random.Random(3)
    for i in range(18):                                                                          # 먼 나무(작고 둥글게)
        x = rnd.uniform(0.5, P - 0.5); z = rnd.uniform(-17, -27); y = hgt(x, z); k = rnd.uniform(0.7, 1.2); t = sm((-z - 15) / 19.0)
        m.lathe([(0, 0), (0.1 * k, 0), (0.08 * k, 0.5 * k), (0, 0.5 * k)], mix(C['trunk'], C['air'], 0.4), W(x, y, z), 5)
        m.ball(0.55 * k, W(x, y + 0.85 * k, z), (lambda p, y=y, k=k, t=t: mix(mix(C['leaf'], C['leaf2'], sm((p.z - y - 0.5 * k) / (0.8 * k))), C['air'], 0.15 + 0.3 * t)), (1, 1, 0.9), 7)
    for x, z in ((9.0, -19.5), (29.0, -22.5)):                                                   # 먼 농가(작게)
        y = hgt(x, z); m.box((1.5, 1.0, 0.9), W(x, y + 0.42, z), mix(C['trim'], C['air'], 0.3), 0.0); m.lathe([(0, 0), (1.25, 0), (0, 0.75)], mix(C['barn'], C['air'], 0.35), W(x, y + 0.86, z), 4, RZ(45))
    m.done('hills', matte, ao=0.0, shade=0.0)

def clouds(matte):
    m = Mk(); rnd = random.Random(11)
    for i, (x, y, k) in enumerate(((3, 8.0, 1.5), (12, 12.5, 2.1), (20, 8.6, 1.3), (27, 15.5, 2.4), (35, 9.4, 1.7), (42, 13.5, 1.5), (8, 19.0, 2.2), (31, 21.5, 2.0), (16, 17.0, 1.6), (38, 18.5, 1.8))):
        for dx, dy, r in ((0, 0.05, 0.62), (-0.75, -0.12, 0.44), (0.78, -0.14, 0.42), (-0.3, 0.28, 0.4), (0.36, 0.24, 0.38)):            # 바람에 쓸려 왼쪽으로 꼬리가 늘어진다
            m.ball(r * k, W(x + dx * k, y + dy * k, 0), (lambda p, y=y, k=k: mix(C['cloud2'], C['cloud'], sm((p.z - y) / (0.5 * k) + 0.55))), (1.25, 0.3, 0.8), 6)
    m.done('clouds', matte, ao=0.0, shade=0.0)

def barn(matte):
    m = Mk(); w, d, h = 2.7, 2.0, 1.55; plank = lambda p: mix(C['barn2'], C['barn'], 0.55 + 0.35 * math.sin(p.x * 21.0)) if abs(p.z - 0.8) < 9 else C['barn']
    m.box((w, d, h), W(0, h / 2, 0), plank, 0.0)
    # 꺾인 지붕(옆에서 보면 다섯 모) — 앞뒤 박공은 붉은 판자
    prof = [(-w / 2 - 0.12, h - 0.05), (-w / 2 + 0.3, h + 0.62), (0, h + 1.02), (w / 2 - 0.3, h + 0.62), (w / 2 + 0.12, h - 0.05)]
    for sz in (1, -1):
        vs = [m.bm.verts.new(W(x, y, sz * d / 2)) for x, y in ((-w / 2, h), (-w / 2 + 0.34, h + 0.56), (0, h + 0.94), (w / 2 - 0.34, h + 0.56), (w / 2, h))]
        m.bm.faces.new(vs if sz > 0 else vs[::-1]); m._paint(vs, C['barn'])
    fr = [m.bm.verts.new(W(x, y, d / 2 + 0.16)) for x, y in prof]; bk = [m.bm.verts.new(W(x, y, -d / 2 - 0.16)) for x, y in prof]
    for i in range(4): m.bm.faces.new((fr[i], fr[i + 1], bk[i + 1], bk[i]))
    m._paint(fr + bk, lambda p: mix(C['roof2'], C['roof'], sm((p.z - h) / 1.0)))
    for i in range(4):                                                                                          # 지붕 앞 테두리(흰 띠)
        a, b = Vector(prof[i]), Vector(prof[i + 1]); c = (a + b) / 2; L = (b - a).length; ang = math.degrees(math.atan2(b.y - a.y, b.x - a.x))
        m.box((L + 0.06, 0.07, 0.09), W(c.x, c.y - 0.02, d / 2 + 0.18), C['trim'], 0.0, RY(-ang))
    zf = d / 2 + 0.015
    m.box((1.0, 0.05, 1.12), W(0, 0.56, zf), C['door'], 0.0)                                                    # 큰 문 + 흰 X
    for s in (-1, 1): m.box((0.07, 0.03, 1.45), W(0, 0.56, zf + 0.035), C['trim'], 0.0, RY(s * 41))
    for x in (-0.5, 0.5): m.box((0.07, 0.04, 1.14), W(x, 0.57, zf + 0.03), C['trim'], 0.0)
    for y in (0.02, 1.12): m.box((1.07, 0.04, 0.07), W(0, y, zf + 0.03), C['trim'], 0.0)
    m.box((0.46, 0.05, 0.4), W(0, h + 0.36, zf), C['iron'], 0.0); m.box((0.56, 0.04, 0.06), W(0, h + 0.14, zf + 0.02), C['trim'], 0.0); m.box((0.56, 0.04, 0.06), W(0, h + 0.58, zf + 0.02), C['trim'], 0.0)   # 다락 창
    for x in (-0.95, 0.95): m.box((0.34, 0.05, 0.34), W(x, 0.95, zf), C['trim'], 0.0); m.box((0.24, 0.03, 0.24), W(x, 0.95, zf + 0.02), C['sky'], 0.0)
    for x in (-w / 2, w / 2): m.box((0.09, 0.05, h), W(x, h / 2, zf), C['trim'], 0.0)
    m.lathe([(0, 0), (0.035, 0), (0.035, 0.42), (0, 0.42)], C['iron'], W(0, h + 1.0, 0), 5)                     # 풍향계의 대
    m.done('barn', matte, ground=0, ao=0.4, shade=0.0)
    v = Mk()                                                                                                    # 풍향계: 화살 + 수탉(납작) — 굴대가 원점
    v.box((0.9, 0.03, 0.04), (0, 0, 0), C['iron'], 0.0); v.lathe([(0, 0), (0.1, 0), (0, 0.2)], C['iron'], (0.45, 0, 0), 4, RY(90)); v.box((0.16, 0.02, 0.18), (-0.42, 0, 0), C['iron'], 0.0)
    v.ball(0.16, (0, 0, 0.2), C['gold'], (1.2, 0.25, 0.9), 8); v.ball(0.09, (0.17, 0, 0.36), C['gold'], (1, 0.3, 1), 6); v.lathe([(0, 0), (0.035, 0), (0, 0.1)], C['flagc'], (0.26, 0, 0.36), 4, RY(90))
    v.ball(0.05, (0.17, 0, 0.46), C['flagc'], (1.4, 0.4, 0.8), 5); v.ball(0.14, (-0.2, 0, 0.3), C['gold'], (0.7, 0.2, 1.3), 6); v.ball(0.03, (0, 0, 0.0), C['gold'], segs=5)
    ob = v.done('vane', matte, ao=0.0, shade=0.0); ob.location = W(0, h + 1.5, 0)

def mill(matte):
    m = Mk(); H = 3.0
    m.lathe([(0, 0), (0.95, 0), (0.9, 0.12), (0.55, H - 0.25), (0.58, H - 0.2), (0, H - 0.2)], lambda p: mix(C['mill2'], C['mill'], 0.6 + 0.3 * math.sin(math.atan2(p.y, p.x) * 8)), W(0, 0, 0), 10)
    m.lathe([(0.66, 0), (0.6, 0.18), (0.3, 0.5), (0, 0.6)], lambda p: mix(C['cap'], C['barn2'], 0.2), W(0, H - 0.22, 0), 10)
    m.box((0.42, 0.06, 0.66), W(0, 0.33, 0.92), C['door'], 0.0); m.box((0.3, 0.05, 0.34), W(0, 1.55, 0.74), C['iron'], 0.0); m.box((0.38, 0.04, 0.05), W(0, 1.36, 0.76), C['trim'], 0.0)
    m.lathe([(0, 0), (0.09, 0), (0.09, 0.5), (0, 0.5)], C['iron'], W(0, H - 0.05, 0.35), 6, RX(-90))             # 굴대
    m.done('mill', matte, ground=0, ao=0.4, shade=0.0)
    b = Mk()                                                                                                     # 날개 넷(살대 + 돛천) — 앞(-y 블렌더)을 본다
    b.ball(0.14, (0, 0, 0), C['cap'], (1, 0.7, 1), 8)
    for i in range(4):
        R = Matrix.Rotation(i * math.pi / 2 + 0.3, 3, 'Y')
        b.box((0.07, 0.05, 1.75), R @ Vector((0, 0, 0.9)), C['blade2'], 0.0, R)
        b.box((0.42, 0.02, 1.25), R @ Vector((0.22, 0.01, 1.08)), lambda p: C['blade'], 0.0, R)
        for k in range(4): b.box((0.44, 0.03, 0.035), R @ Vector((0.22, -0.01, 0.52 + k * 0.38)), C['blade2'], 0.0, R)
    ob = b.done('blades', matte, ao=0.0, shade=0.0); ob.location = W(0, H - 0.05, 0.88)

def laundry(matte):
    m = Mk(); h = 1.75
    for x in (-1.6, 1.6):
        m.lathe([(0, 0), (0.06, 0), (0.045, h + 0.1), (0, h + 0.1)], C['post'], W(x, 0, 0), 6); m.box((0.5, 0.05, 0.06), W(x, h, 0), C['post'], 0.0)
    m.box((3.2, 0.018, 0.018), W(0, h, 0), C['trim'], 0.0)
    m.done('laundry', matte, ground=0, ao=0.2, shade=0.0)
    for i, (x, w, l, c, c2) in enumerate(((-1.05, 0.5, 0.62, C['white'], C['sky']), (-0.35, 0.44, 0.5, C['coral'], C['coral']), (0.35, 0.56, 0.7, C['sun'], C['white']), (1.05, 0.4, 0.46, C['sky'], C['sky']))):
        k = Mk(); n = 5
        rows = [[k.bm.verts.new(Vector((-w / 2 + w * a / 3, 0.012 * math.sin(a * 2.1 + j), -l * j / n))) for a in range(4)] for j in range(n + 1)]
        for a, b in zip(rows, rows[1:]):
            for j in range(3): k.bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
        k._paint([v for r in rows for v in r], (lambda p, c=c, c2=c2, l=l: c2 if (int(-p.z / l * 5.99) % 2 and c2 is not c) else c))
        for sx in (-0.3, 0.3): k.box((0.035, 0.03, 0.09), (sx * w, 0, 0.01), C['post'], 0.0)                     # 빨래집게
        ob = k.done('cloth%d' % i, matte, ao=0.0, shade=0.0); ob.location = W(x, h - 0.01, 0)

def props(matte, gloss):
    # 사과나무
    m = Mk(); m.lathe([(0, 0), (0.2, 0), (0.13, 0.5), (0.11, 1.15), (0, 1.15)], C['trunk'], W(0, 0, 0), 7)
    for x, y, z, r in ((0, 1.75, 0, 0.82), (-0.6, 1.5, 0.1, 0.56), (0.62, 1.52, -0.05, 0.58), (0.1, 2.25, 0, 0.5), (0.05, 1.5, 0.45, 0.5)):
        m.ball(r, W(x, y, z), lambda p: mix(C['leaf'], C['leaf2'], sm((p.z - 1.1) / 1.5)), (1, 1, 0.9), 10)
    for x, y, z in ((-0.5, 1.45, 0.52), (0.3, 1.2, 0.6), (0.72, 1.7, 0.42), (-0.15, 2.05, 0.6), (0.2, 1.72, 0.8), (-0.82, 1.75, 0.3)): m.ball(0.085, W(x, y, z), C['apple'], segs=6)
    m.done('tree', matte, ground=0, ao=0.35, shade=0.0)
    # 건초 더미(고고가 꽂힌다 — 고고(키 1.05)가 푹 잠기게 넉넉히)
    m = Mk(); hc = lambda p: mix(C['hay2'], C['hay'], sm(p.z / 0.9) * 0.8 + 0.2 * math.sin(p.x * 23 + p.z * 31))
    dome(m, 0, 0, 0.8, 0.62, 1.02, hc, segs=14, rings=5, sharp=0.7); dome(m, -0.62, 0.12, 0.42, 0.36, 0.42, hc, segs=9, rings=3); dome(m, 0.64, 0.1, 0.4, 0.34, 0.38, hc, segs=9, rings=3)
    rnd = random.Random(4)
    for i in range(16):
        a = rnd.uniform(0, TAU); r = rnd.uniform(0.15, 0.7); y = 1.0 * math.cos(r / 0.8 * math.pi / 2) ** 0.8 - 0.04
        m.lathe([(0, 0), (0.018, 0), (0, rnd.uniform(0.2, 0.34))], C['hay'], W(math.cos(a) * r, y, math.sin(a) * r * 0.75), 3, RY(rnd.uniform(-50, 50)) @ RX(rnd.uniform(-40, 40)))
    m.done('haypile', matte, ground=0, ao=0.35, shade=0.0)
    # 둥근 건초 덩이(가운데가 원점 · 굴대는 놀이 z) — 양 끝에 소용돌이
    m = Mk(); R, L = 0.4, 0.84
    def bale(p):
        r = math.hypot(p.x, p.z); a = math.atan2(p.z, p.x)
        if abs(p.y) > L / 2 - 0.03: return mix(C['hay3'], C['hay'], 0.5 + 0.5 * math.sin(r * 42 - a * 2))
        return mix(C['hay2'], C['hay'], 0.5 + 0.5 * math.sin(p.y * 40) * math.sin(a * 5))
    m.lathe([(0, -L / 2 + 0.02), (R * 0.5, -L / 2), (R * 0.92, -L / 2), (R, -L / 2 + 0.06), (R, 0), (R, L / 2 - 0.06), (R * 0.92, L / 2), (R * 0.5, L / 2), (0, L / 2 - 0.02)], bale, (0, 0, 0), 16, RX(-90))
    for i in range(3): m.torus(R + 0.004, 0.014, (0, (i - 1) * 0.25, 0), C['hay3'], rot=RX(0), segs=16, tube=4)                       # 묶은 끈
    m.done('hay', matte, ao=0.2, shade=0.1)
    # 낮은 울타리(길을 가로지른다 — 가로대가 놀이 z 쪽. 높이 0.46 · 흰 칠)
    m = Mk(); h = 0.46
    for z in (-0.72, 0.72):
        m.box((0.13, 0.13, h + 0.06), W(0, (h + 0.06) / 2, z), lambda p: mix(C['rail2'], C['white'], sm(p.z / h + 0.2)), 0.0); m.ball(0.09, W(0, h + 0.1, z), C['gold'], (1, 1, 0.9), 7)
    for k in (0.4, 0.82): m.box((0.07, 1.44, 0.11), W(0.01, h * k, 0), (lambda p: C['flagc'] if int((p.y + 0.72) / 0.24) % 2 == 0 else C['white']), 0.0)
    m.done('fence', matte, ground=0, ao=0.35, shade=0.0)
    # 웅덩이(진흙 테두리 + 물)
    m = Mk()
    def pud(p):
        r = math.hypot(p.x / 0.78, p.y / 0.52); a = math.atan2(p.y, p.x)
        return mix(mix(C['water'], C['water2'], sm(1 - abs(r - 0.35) / 0.2) * (0.5 + 0.5 * math.sin(a * 2 + 1))), mix(C['mud'], C['mud2'], 0.5 + 0.5 * math.sin(a * 5)), sstep(0.62, 0.78, r))
    rows = []
    for i, (k, y) in enumerate(((0.0, 0.012), (0.35, 0.012), (0.66, 0.012), (0.8, 0.028), (0.93, 0.03), (1.0, 0.004))):
        rows.append([m.bm.verts.new(Vector((0, 0, y)))] if k == 0 else [m.bm.verts.new(Vector((math.cos(j / 18 * TAU) * 0.78 * k * (1 + 0.09 * math.sin(j * 1.9)), math.sin(j / 18 * TAU) * 0.52 * k * (1 + 0.09 * math.cos(j * 2.6)), y))) for j in range(18)])
    for a, b in zip(rows, rows[1:]):
        for j in range(18):
            if len(a) == 1: m.bm.faces.new((a[0], b[j], b[(j + 1) % 18]))
            else: m.bm.faces.new((a[j], a[(j + 1) % 18], b[(j + 1) % 18], b[j]))
    m._paint([v for r in rows for v in r], pud); m.done('puddle', gloss, ao=0.0, shade=0.0)
    # 깃발(달려갈 곳)
    m = Mk(); m.lathe([(0, 0), (0.022, 0), (0.018, 0.62), (0, 0.63)], C['trim'], W(0, 0, 0), 5); m.ball(0.035, W(0, 0.64, 0), C['gold'], segs=5)
    vs = [m.bm.verts.new(W(0.0, 0.6, 0)), m.bm.verts.new(W(0.0, 0.36, 0)), m.bm.verts.new(W(-0.36, 0.48, 0.02))]; m.bm.faces.new(vs); m._paint(vs, C['flagc'])
    m.done('flag', matte, ao=0.0, shade=0.0)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = material('field_matte', 0.88), material('field_gloss', 0.18)
    ground('tileA', 'grassA', matte, 1, True); ob = ground('tileB', 'grassB', matte, 2, False)
    hills(matte); clouds(matte); barn(matte); mill(matte); laundry(matte); props(matte, gloss)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
