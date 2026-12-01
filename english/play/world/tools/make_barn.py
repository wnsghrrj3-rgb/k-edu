"""농장 운동장 · B2 「따라 해 봐!」의 장소 — 등불 켠 저녁의 헛간 안(무도회)을 블렌더로 빚는다(묶음 7-2). 받아 온 모형 없음. 빚는 틀(Mk)과 색(PAL)은 make_lab.py 것을 그대로 쓴다.
실행(화면 없이):  blender -b --python english/play/world/tools/make_barn.py   → english/play/world/assets/barn.glb (500KB 아래 · 삼각형 1.5만 아래)
물체 이름이 약속이다(놀이 zones/barn/barn.js 가 이름으로 집어 쓴다):
  room      헛간 안 — 마루(가운데가 등불 빛으로 밝다) · 뒷벽과 활짝 열린 큰 문 · 옆벽 · 다락(악단이 서는 곳 — 윗면 높이 LOFT) · 사다리 · 들보와 서까래 · 건초 묶음 · 통 · 닭이 서는 궤짝 · 악단의 통북과 빨래통 베이스
  dusk      문과 박공 창 너머로 보이는 저녁 하늘(노을 · 별 · 달 · 먼 언덕) — 코드에서 빛을 받지 않는 재질
  lampsA · lampsB   등불 줄(전깃줄 + 알전구) — 줄이 걸린 높이가 원점(코드가 x 축으로 살짝 흔든다) · 빛을 받지 않는 재질. 알전구 자리는 아래 swag() 와 barn.js 의 T.SWAG 가 같아야 한다
  lantern   매다는 등(고리가 원점 — 아래로 늘어진다) · 코드가 여러 곳에 건다
  haystack  건초 더미(바닥 가운데가 원점 — 손뼉 세 번에 팡 터지는 것)
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z. 아래 W(x, y, z) 는 놀이 좌표(x 오른쪽 · y 위 · z = 카메라 쪽)를 블렌더 좌표로 옮긴다. 마루는 y = 0. 고고의 키는 1.05.
"""
import bpy, math, os, sys, random
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, PAL, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'barn.glb'))
HX, ZB, ZF = 4.8, -3.8, 7.5                          # 옆벽(±x) · 뒷벽 · 마루 앞 끝
EAVE, RIDGE = 4.2, 6.6                               # 처마 높이 · 용마루 높이
LOFT, LOFT_Z = 2.5, -2.3                             # 다락 윗면 높이 · 다락 앞 끝(barn.js 의 T.LOFT 와 맞춘다)
DOOR_W, DOOR_H = 1.3, 2.25                           # 큰 문(반 너비 · 높이)
SWAGS = dict(A=(-4.7, 4.7, 4.05, 0.42, 0.9, 10), B=(-3.9, 3.9, 2.42, 0.34, LOFT_Z + 0.06, 9))   # 등불 줄: x0 · x1 · 걸린 높이 · 처짐 · z · 알전구 수(barn.js T.SWAG 와 같다)
C = {k: rgb(v) for k, v in dict(
    air='#c98a5a',                                                                                   # 자료의 look — 헛간 안의 공기 색
    floor='#e0a86c', floor2='#c98a52', floor3='#8a5632', wall='#b8683c', wall2='#9c5230', wall3='#6a3824', beam='#7d4f30', beam2='#573420', roof='#6b4028', roof2='#3f2618',
    trim='#f6e2b8', door='#c4553f', door2='#a03f32', iron='#3d3340', rope='#d9bd8a',
    hay='#f4d273', hay2='#dcab45', hay3='#b98530', crate='#d9a05c', crate2='#a8703c', barrel='#a4633a', barrel2='#7a4526', hoop='#57505e',
    sky0='#262457', sky1='#5d4488', sky2='#c9638a', sky3='#ffb06a', star='#fff6c8', moon='#fff3c9', hill='#33294f', hill2='#4a3a66',
    bulb1='#fff0b4', bulb2='#ffc070', bulb3='#ff9a76', bulb4='#fffbe6', glass='#ffe9a0', tub='#9fb7c4', tub2='#6f8794', drum='#f3e3c2', gold='#ffd766', red='#e9534a').items()}
sm = lambda t: max(0.0, min(1.0, t))
W = lambda x, y, z: Vector((x, -z, y))               # 놀이 좌표 → 블렌더 좌표
G = lambda p: (p.x, p.z, -p.y)                       # 블렌더 좌표 → 놀이 좌표 (x, y, z)
TAU = math.tau

def swag(key):
    """등불 줄의 알전구 자리(놀이 좌표)."""
    x0, x1, y0, sag, z, n = SWAGS[key]
    return [(x0 + (x1 - x0) * (i + 0.5) / n, y0 - sag * (1 - (2 * (i + 0.5) / n - 1) ** 2), z) for i in range(n)]
LANTERNS = [(-1.95, 2.28, LOFT_Z + 0.14), (1.95, 2.28, LOFT_Z + 0.14), (-4.25, 2.6, 0.6), (4.25, 2.6, 0.6)]       # 매단 등의 고리 자리(barn.js T.LANTERNS 와 같다)
POOLS = [(0, 0.0, 0.6, 3.0, 0.75)] + [(x, y, z, 1.3, 0.16) for x, y, z in swag('A')[1::2] + swag('B')[::2]] + [(x, y - 0.3, z, 1.5, 0.5) for x, y, z in LANTERNS]

def lit(p, amb=0.5):
    """등불 빛의 웅덩이 — 꼭짓점 색에 구워 넣는다(진짜 빛은 하나뿐이라 가볍다). p = 블렌더 좌표."""
    x, y, z = G(p); k = amb
    for lx, ly, lz, r, s in POOLS: k += s * math.exp(-(((x - lx) ** 2 + (y - ly) ** 2 + (z - lz) ** 2) / (r * r)))
    return min(k, 1.25)
shade = lambda col, amb=0.5: (lambda p: (col(p) if callable(col) else col) * lit(p, amb))

def gbox(m, sx, sy, sz, x, y, z, col, rot=None, bevel=0.0):
    return m.box((sx, sz, sy), W(x, y, z), col, bevel, rot)

def strips(m, org, U, V, nu, nv, col, seed=1):
    """널빤지 면: U 쪽으로 nu 장을 늘어놓고(장마다 꼭짓점이 따로 — 널 사이가 또렷하다), 한 장은 V 쪽으로 nv 칸. col(p, 널의 밝기)."""
    rnd = random.Random(seed); org, U, V = Vector(org), Vector(U), Vector(V)
    for i in range(nu):
        tone = rnd.uniform(0.0, 1.0); a, b = org + U * (i / nu) + U * (0.012 / max(U.length, 1e-6)), org + U * ((i + 1) / nu) - U * (0.012 / max(U.length, 1e-6))
        rows = [[m.bm.verts.new(a + V * (j / nv)), m.bm.verts.new(b + V * (j / nv))] for j in range(nv + 1)]
        for r0, r1 in zip(rows, rows[1:]): m.bm.faces.new((r0[0], r0[1], r1[1], r1[0]))
        for r in rows:
            for v in r: m.col[v] = col(v.co, tone)

def bale(m, x, y, z, yaw=0.0, k=1.0):
    """네모난 건초 묶음(끈 둘)."""
    R = RZ(yaw); sx, sy, sz = 1.0 * k, 0.5 * k, 0.56 * k
    hc = lambda p: mix(C['hay2'], C['hay'], 0.5 + 0.5 * math.sin(p.x * 31 + p.z * 47 + p.y * 23)) * lit(p, 0.62)
    m.box((sx, sz, sy), W(x, y + sy / 2, z), hc, 0.05, R)
    for u in (-0.25, 0.25):
        o = R @ Vector((u * k, 0, 0)); m.box((0.03, sz + 0.02, sy + 0.02), W(x, y + sy / 2, z) + o, C['hay3'] * 0.9, 0.0, R)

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

def room(matte):
    m = Mk(); rnd = random.Random(7)
    # ── 마루: 널이 카메라 쪽으로 뻗는다. 가운데(고고가 서는 곳)가 등불 빛으로 밝고 구석은 어둡다
    def fcol(p, tone):
        x, y, z = G(p); c = mix(C['floor2'], C['floor'], tone); c = mix(c, C['floor3'], 0.25 * sm((abs(x) - 2.6) / 2.2) + 0.2 * sm((z - 3.5) / 4))
        return c * lit(p, 0.42)
    strips(m, W(-HX, 0, ZB), W(2 * HX, 0, 0), W(0, 0, ZF - ZB), 24, 12, fcol, 3)
    # ── 뒷벽(문 양옆 · 문 위 · 박공) — 세로 널
    def wcol(p, tone):
        x, y, z = G(p); c = mix(C['wall2'], C['wall'], tone); c = mix(c, C['wall3'], 0.5 * sm((y - 2.6) / 3.5)); return mix(c, C['air'], 0.12) * lit(p, 0.5)
    for x0, x1 in ((-HX, -DOOR_W), (DOOR_W, HX)): strips(m, W(x0, 0, ZB), W(x1 - x0, 0, 0), W(0, EAVE, 0), 9, 5, wcol, 5 + int(x0))
    strips(m, W(-DOOR_W, DOOR_H, ZB), W(2 * DOOR_W, 0, 0), W(0, EAVE - DOOR_H, 0), 7, 3, wcol, 9)
    n = 24                                                                                           # 박공(처마 위 세모) — 가운데에 작은 창 구멍은 판을 덧대어 그린다
    for i in range(n):
        xa, xb = -HX + 2 * HX * i / n, -HX + 2 * HX * (i + 1) / n; top = lambda x: EAVE + (RIDGE - EAVE) * (1 - abs(x) / HX); tone = rnd.uniform(0, 1)
        vs = [m.bm.verts.new(W(xa + 0.012, EAVE, ZB)), m.bm.verts.new(W(xb - 0.012, EAVE, ZB)), m.bm.verts.new(W(xb - 0.012, top(xb), ZB)), m.bm.verts.new(W(xa + 0.012, top(xa), ZB))]
        m.bm.faces.new(vs)
        for v in vs: m.col[v] = wcol(v.co, tone)
    # 문틀(크림색) · 안으로 활짝 열린 문짝 둘(바깥 헛간과 같은 붉은 널 + 흰 X)
    for sx in (-1, 1): gbox(m, 0.16, DOOR_H + 0.1, 0.12, sx * (DOOR_W + 0.06), (DOOR_H + 0.1) / 2, ZB + 0.05, shade(C['trim'], 0.62))
    gbox(m, 2 * DOOR_W + 0.3, 0.18, 0.12, 0, DOOR_H + 0.08, ZB + 0.05, shade(C['trim'], 0.62))
    for sx in (-1, 1):
        ang = sx * 68; R = RZ(-ang); c = W(sx * DOOR_W, DOOR_H / 2, ZB + 0.08) + R @ Vector((sx * 0.62, 0, 0))
        m.box((1.24, 0.07, DOOR_H - 0.06), c, shade(lambda p: mix(C['door2'], C['door'], 0.5 + 0.5 * math.sin((p.x + p.y) * 23)), 0.6), 0.0, R)
        for s2 in (-1, 1): m.box((0.08, 0.03, 2.3), c + R @ Vector((0, -0.045, 0)), shade(C['trim'], 0.62), 0.0, R @ RY(s2 * 29))
        for dz in (-DOOR_H / 2 + 0.07, DOOR_H / 2 - 0.1): m.box((1.2, 0.03, 0.09), c + R @ Vector((0, -0.045, dz)), shade(C['trim'], 0.62), 0.0, R)
    # 박공 창틀
    for dx, dy, sx, sy in ((0, 0.47, 1.0, 0.1), (0, -0.47, 1.0, 0.1), (-0.47, 0, 0.1, 1.0), (0.47, 0, 0.1, 1.0), (0, 0, 0.06, 0.9), (0, 0, 0.9, 0.06)): gbox(m, sx, sy, 0.08, dx, 5.05 + dy, ZB + 0.04, shade(C['trim'], 0.55))
    # ── 옆벽(가로 널) · 지붕 안쪽(널 + 서까래)
    def scol(p, tone):
        x, y, z = G(p); c = mix(C['wall2'], C['wall'], tone * 0.8); c = mix(c, C['wall3'], 0.45 * sm((y - 2.4) / 2.5) + 0.3 * sm((z - 3) / 4)); return mix(c, C['air'], 0.1) * lit(p, 0.46)
    for sx in (-1, 1): strips(m, W(sx * HX, 0, ZB), W(0, EAVE, 0), W(0, 0, ZF - ZB), 12, 8, scol, 11 + sx)
    def rcol(p, tone):
        x, y, z = G(p); return mix(C['roof2'], C['roof'], tone) * lit(p, 0.42)
    for sx in (-1, 1): strips(m, W(sx * HX, EAVE, ZB), W(0, 0, ZF - ZB), W(-sx * HX, RIDGE - EAVE, 0), 16, 3, rcol, 21 + sx)
    slope = math.degrees(math.atan2(RIDGE - EAVE, HX)); L = math.hypot(HX, RIDGE - EAVE)
    for z in (-2.6, -0.7, 1.2, 3.1, 5.0):                                                            # 서까래(두 짝) · 가로 들보
        for sx in (-1, 1): gbox(m, L + 0.1, 0.16, 0.14, sx * HX / 2, (EAVE + RIDGE) / 2 - 0.09, z, shade(C['beam'], 0.5), RY(sx * slope))
    for z in (-0.7, 3.1): gbox(m, 2 * HX, 0.2, 0.2, 0, EAVE, z, shade(lambda p: mix(C['beam2'], C['beam'], 0.6), 0.55))
    gbox(m, 0.2, 0.2, ZF - ZB, 0, RIDGE - 0.12, (ZF + ZB) / 2, shade(C['beam2'], 0.5))
    for sx in (-1, 1):                                                                               # 옆벽 기둥
        for z in (-0.7, 3.1): gbox(m, 0.2, EAVE, 0.22, sx * (HX - 0.1), EAVE / 2, z, shade(C['beam'], 0.55))
    # ── 다락: 마룻널 · 앞 들보 · 기둥 · 낮은 난간 · 사다리
    def lcol(p, tone): return mix(C['floor3'], C['floor2'], tone) * lit(p, 0.5)
    strips(m, W(-HX, LOFT, ZB), W(2 * HX, 0, 0), W(0, 0, LOFT_Z - ZB), 20, 2, lcol, 31)
    gbox(m, 2 * HX, 0.2, 0.16, 0, LOFT - 0.1, LOFT_Z, shade(lambda p: mix(C['beam2'], C['beam'], 0.75), 0.62))
    strips(m, W(-HX, LOFT - 0.2, LOFT_Z - 0.08), W(2 * HX, 0, 0), W(0, 0, ZB - LOFT_Z + 0.1), 20, 1, lambda p, t: mix(C['roof2'], C['beam2'], t) * lit(p, 0.5), 33)      # 다락 밑면
    for x in (-4.5, -1.95, 1.95, 4.5):
        gbox(m, 0.2, LOFT - 0.2, 0.2, x, (LOFT - 0.2) / 2, LOFT_Z, shade(lambda p: mix(C['beam2'], C['beam'], 0.8), 0.62))
        for s2 in (-1, 1):
            if abs(x + s2 * 0.3) < HX - 0.2: gbox(m, 0.62, 0.1, 0.1, x + s2 * 0.26, LOFT - 0.46, LOFT_Z, shade(C['beam'], 0.6), RY(s2 * 45))       # 기둥 머리 버팀목
    for x in (-4.5, -3.0, -1.5, 0, 1.5, 3.0, 4.5): gbox(m, 0.09, 0.34, 0.09, x, LOFT + 0.17, LOFT_Z + 0.02, shade(C['beam'], 0.66))
    gbox(m, 2 * HX - 0.4, 0.07, 0.1, 0, LOFT + 0.34, LOFT_Z + 0.02, shade(C['floor2'], 0.7))
    lx, lz0, lz1 = 3.45, -1.15, LOFT_Z + 0.12; ang = math.degrees(math.atan2(LOFT + 0.5, lz0 - lz1)); Ll = math.hypot(LOFT + 0.5, lz0 - lz1)
    for s2 in (-1, 1): gbox(m, 0.08, 0.08, Ll, lx + s2 * 0.3, (LOFT + 0.5) / 2, (lz0 + lz1) / 2, shade(C['crate'], 0.62), RX(ang - 90))
    for i in range(7): t = (i + 0.6) / 7.6; gbox(m, 0.6, 0.06, 0.07, lx, (LOFT + 0.5) * t, lz0 + (lz1 - lz0) * t, shade(C['crate'], 0.66))
    # ── 건초 묶음 더미(다락 밑 왼쪽 · 옆벽 앞) · 통 · 궤짝(닭이 선다) · 수레바퀴 · 쇠스랑
    for x, y, z, yaw in ((-4.1, 0, -3.2, 4), (-3.0, 0, -3.25, -3), (-3.55, 0.5, -3.2, 2), (-4.2, 0.5, -3.15, 92), (-3.9, 1.0, -3.2, -5), (-4.2, 0, 1.9, 86), (-4.15, 0.5, 1.9, 94), (-4.25, 0, 3.4, 80), (4.2, 0, 2.6, 96), (4.15, 0.5, 2.7, 84), (4.2, 0, 4.1, 100)): bale(m, x, y, z, yaw)
    for x, y, z in ((-3.6, LOFT, -3.3), (-2.6, LOFT, -3.4), (-3.1, LOFT + 0.5, -3.35), (3.3, LOFT, -3.35), (4.2, LOFT, -3.3), (3.9, LOFT + 0.5, -3.35)): bale(m, x, y, z, rnd.uniform(-6, 6))
    def barrel(x, y, z, k=1.0, top=None):
        col = shade(lambda p: mix(C['barrel2'], C['barrel'], 0.5 + 0.5 * math.sin(math.atan2(p.y + z, p.x - x) * 9)), 0.62)
        m.lathe([(0, 0), (0.24 * k, 0), (0.3 * k, 0.28 * k), (0.3 * k, 0.42 * k), (0.25 * k, 0.7 * k), (0.2 * k, 0.7 * k), (0.2 * k, 0.66 * k), (0, 0.66 * k)], col, W(x, y, z), 12)
        for h in (0.14, 0.56): m.torus((0.275 if h < 0.3 else 0.272) * k, 0.016 * k, W(x, y + h * k, z), shade(C['hoop'], 0.7), rot=RX(90), segs=12, tube=4)
        if top is not None: m.lathe([(0, 0.665 * k), (0.2 * k, 0.665 * k)], shade(top, 0.75), W(x, y, z), 12)
    barrel(-4.25, 0, -0.9); barrel(-3.75, 0, -1.3, 0.85); barrel(4.3, 0, -1.9)
    cx, cz = 1.85, -0.55                                                                             # 궤짝(닭이 올라서는 자리 — barn.js T.CRATE)
    gbox(m, 0.72, 0.5, 0.6, cx, 0.25, cz, shade(lambda p: mix(C['crate2'], C['crate'], 0.5 + 0.5 * math.sin(p.z * 37)), 0.66), RZ(-9))
    for h in (0.07, 0.43): gbox(m, 0.76, 0.07, 0.64, cx, h, cz, shade(C['crate'], 0.72), RZ(-9))
    m.torus(0.62, 0.05, W(-HX + 0.1, 1.75, 0.9), shade(C['crate2'], 0.6), rot=RZ(90), segs=16, tube=5)                                            # 벽에 건 수레바퀴
    for i in range(4): gbox(m, 0.045, 0.045, 1.2, -HX + 0.1, 1.75, 0.9, shade(C['crate'], 0.6), RY(0) @ RX(i * 45))
    m.ball(0.1, W(-HX + 0.12, 1.75, 0.9), shade(C['hoop'], 0.7), segs=6)
    gbox(m, 0.05, 1.9, 0.05, 4.55, 0.95, 1.2, shade(C['crate'], 0.62), RY(-7))                                                                    # 쇠스랑(벽에 기대 있다)
    for dx in (-0.12, 0, 0.12): gbox(m, 0.025, 0.3, 0.025, 4.44 + dx * 0.9, 2.02, 1.2 + dx * 0.0, shade(C['hoop'], 0.7), RY(-7))
    gbox(m, 0.3, 0.03, 0.03, 4.455, 1.88, 1.2, shade(C['hoop'], 0.7), RY(-7))
    # ── 악단의 악기(다락 위): 통북 · 빨래통 베이스(뒤집은 통 + 막대 + 줄) · 작은 종 받침
    barrel(-1.5, LOFT, LOFT_Z - 0.42, 0.62, top=C['drum'])
    bx, bz = 1.95, LOFT_Z - 0.5
    m.lathe([(0, 0), (0.34, 0), (0.28, 0.3), (0, 0.3)], shade(lambda p: mix(C['tub2'], C['tub'], sm((p.z - LOFT) / 0.3)), 0.75), W(bx, LOFT, bz), 12)
    gbox(m, 0.045, 1.05, 0.045, bx + 0.3, LOFT + 0.52, bz, shade(C['crate'], 0.7), RY(8)); gbox(m, 0.012, 0.82, 0.012, bx + 0.19, LOFT + 0.68, bz, shade(C['rope'], 0.9), RY(-21))
    # 마루의 지푸라기 몇 가닥
    for i in range(26):
        x = rnd.uniform(-4.4, 4.4); z = rnd.uniform(-2.0, 4.5)
        if abs(x) < 1.6 and -0.6 < z < 2.4: x = math.copysign(rnd.uniform(1.9, 4.3), x or 1)
        gbox(m, rnd.uniform(0.16, 0.3), 0.012, 0.02, x, 0.008, z, shade(C['hay'], 0.6), RZ(rnd.uniform(0, 180)))
    m.done('room', matte, ground=None, ao=0.42, shade=0.0)

def dusk(matte):
    """문과 박공 창 너머의 저녁 하늘 — 위는 짙은 남보라, 아래는 노을. 빛을 받지 않는다."""
    m = Mk(); z = ZB - 0.9
    def sky(p):
        y = p.z
        return mix(mix(C['sky3'], C['sky2'], sm((y - 0.3) / 0.45)), mix(C['sky1'], C['sky0'], sm((y - 1.1) / 0.9)), sm((y - 0.55) / 0.55))
    rows = [[m.bm.verts.new(W(x, y, z)) for x in (-2.6, -1.3, 0, 1.3, 2.6)] for y in (-0.2, 0.3, 0.55, 0.8, 1.1, 1.5, 2.0, 3.0)]
    for a, b in zip(rows, rows[1:]):
        for j in range(4): m.bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    m._paint([v for r in rows for v in r], sky)
    dome(m, -1.3, z + 0.2, 1.9, 0.2, 0.62, C['hill'], segs=10, rings=3); dome(m, 1.1, z + 0.25, 1.6, 0.2, 0.46, C['hill2'], segs=10, rings=3); dome(m, 0.0, z + 0.3, 2.9, 0.2, 0.2, C['hill'], segs=8, rings=2)
    rnd = random.Random(2)
    for i in range(12): m.ball(rnd.uniform(0.016, 0.034), W(rnd.uniform(-1.9, 1.9), rnd.uniform(1.0, 2.5), z + 0.05), C['star'], segs=4)
    m.ball(0.15, W(0.95, 1.75, z + 0.05), C['moon'], (1, 0.3, 1), 10)
    # 박공 창(작다): 남보라 하늘 + 별
    rows = [[m.bm.verts.new(W(x, y, ZB - 0.05)) for x in (-0.45, 0.45)] for y in (4.6, 5.5)]; m.bm.faces.new((rows[0][0], rows[0][1], rows[1][1], rows[1][0]))
    m._paint(rows[0], C['sky1']); m._paint(rows[1], C['sky0'])
    for dx, dy in ((-0.2, 0.2), (0.22, -0.1), (0.05, 0.28)): m.ball(0.022, W(dx, 5.05 + dy, ZB - 0.03), C['star'], segs=4)
    # 문밖 땅(어둑한 풀빛)
    vs = [m.bm.verts.new(W(-2.6, -0.02, ZB + 0.0)), m.bm.verts.new(W(2.6, -0.02, ZB + 0.0)), m.bm.verts.new(W(2.6, -0.02, z + 0.3)), m.bm.verts.new(W(-2.6, -0.02, z + 0.3))]; m.bm.faces.new(vs); m._paint(vs[:2], rgb('#6a5a4a')); m._paint(vs[2:], C['hill'])
    m.done('dusk', matte, ao=0.0, shade=0.0)

def lamps(matte):
    for key in 'AB':
        x0, x1, y0, sag, z, n = SWAGS[key]; m = Mk(); pts = swag(key); cols = (C['bulb1'], C['bulb2'], C['bulb4'], C['bulb3'])
        line = [(x0, y0)] + [(x, y) for x, y, _ in pts] + [(x1, y0)]
        for (xa, ya), (xb, yb) in zip(line, line[1:]):
            Ls = math.hypot(xb - xa, yb - ya); m.box((Ls + 0.01, 0.016, 0.016), Vector(((xa + xb) / 2, 0, (ya + yb) / 2 - y0)), C['iron'] * 0.6, 0.0, RY(-math.degrees(math.atan2(yb - ya, xb - xa))))
        for i, (x, y, _) in enumerate(pts):
            m.lathe([(0, 0), (0.03, 0), (0.03, 0.05), (0, 0.05)], C['iron'] * 0.6, Vector((x, 0, y - y0 - 0.06)), 5)
            m.ball(0.082 if key == 'A' else 0.07, Vector((x, 0, y - y0 - 0.14)), cols[i % 4], (1, 1, 1.2), 8)
        ob = m.done('lamps' + key, matte, ao=0.0, shade=0.0); ob.location = W(0, y0, z)

def lantern(matte):
    m = Mk(); ir = C['iron'] * 0.7
    m.torus(0.045, 0.01, (0, 0, -0.05), ir, rot=RZ(0), segs=8, tube=4)
    m.lathe([(0, -0.1), (0.05, -0.11), (0.13, -0.17), (0.14, -0.2), (0, -0.2)], ir, (0, 0, 0), 8)
    m.lathe([(0.1, -0.2), (0.125, -0.3), (0.125, -0.4), (0.1, -0.48), (0, -0.48)], C['glass'], (0, 0, 0), 8)
    m.lathe([(0, -0.47), (0.13, -0.48), (0.14, -0.53), (0.09, -0.56), (0, -0.56)], ir, (0, 0, 0), 8)
    for i in range(4): a = i * TAU / 4 + 0.4; m.box((0.012, 0.012, 0.3), (0.128 * math.cos(a), 0.128 * math.sin(a), -0.34), ir, 0.0)
    m.done('lantern', matte, ao=0.0, shade=0.0)

def haystack(matte):
    m = Mk(); hc = lambda p: mix(C['hay2'], C['hay'], sm(p.z / 1.2) * 0.75 + 0.25 * math.sin(p.x * 23 + p.z * 31))
    dome(m, 0, 0, 1.0, 0.8, 1.4, hc, segs=14, rings=5, sharp=0.7); dome(m, -0.8, 0.2, 0.5, 0.42, 0.52, hc, segs=9, rings=3); dome(m, 0.8, 0.22, 0.46, 0.4, 0.46, hc, segs=9, rings=3)
    rnd = random.Random(4)
    for i in range(18):
        a = rnd.uniform(0, TAU); r = rnd.uniform(0.15, 0.85); y = 1.4 * math.cos(r / 1.0 * math.pi / 2) ** 0.8 - 0.05
        m.lathe([(0, 0), (0.02, 0), (0, rnd.uniform(0.22, 0.4))], C['hay'], W(math.cos(a) * r, y, math.sin(a) * r * 0.8), 3, RY(rnd.uniform(-50, 50)) @ RX(rnd.uniform(-40, 40)))
    m.done('haystack', matte, ground=0, ao=0.35, shade=0.0)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte = material('barn_matte', 0.86)
    room(matte); dusk(matte); lamps(matte); lantern(matte); haystack(matte)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
