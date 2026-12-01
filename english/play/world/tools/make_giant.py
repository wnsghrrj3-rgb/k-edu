"""음악 광장 「쉿! 거인이 자요」(M2)의 장소 · 거인 · 악기 — 별이 뜬 한밤, 언덕에 누워 자는 산만 한 거인을 블렌더로 빚는다(묶음 7-2). 받아 온 모형 없음. 빚는 틀(Mk)과 색 섞기는 make_lab.py 것.
실행(화면 없이):  blender -b --python english/play/world/tools/make_giant.py   → english/play/world/assets/giant.glb (장소와 거인을 합쳐 700KB · 삼각형 2.5만 안쪽)
거인은 뼈대가 없다 — 이름 붙인 덩어리를 놀이(zones/giant/giant.js)가 움직인다(숨 · 움찔 · 눈꺼풀 · 하품 · 손바닥 · 둥실). 고고와 같은 솜씨: 둥근 몸 · 크림색 배 · 툭 불거진 큰 눈.
물체 이름이 약속이다(놀이가 이름으로 찾는다):
  제자리에 놓인 것 — hill(언덕 · 머리 밑 베개 둔덕 · 꽃) · ridge(먼 산 — 빛을 받지 않는 재질) · moon(달 — 빛을 받지 않는다) · gLegs(거인의 두 다리)
  원점에 놓인 것(놀이가 자리를 정한다)
    gBody(몸통 — 배 타원의 가운데가 원점: 숨 쉴 때 위아래로 늘인다 · 배꼽이 붙어 있다) · gHead(머리 — 가운데가 원점 · 똑바로 선 채로 빚었다: 정수리 +y · 얼굴 +z)
    gLidL · gLidR(윗눈꺼풀 — 눈 가운데가 원점 · 감은 채로 빚었다: x 축으로 뒤로 돌리면 떠진다) · gPupilL · gPupilR(눈동자 — 눈 가운데가 원점) · gMouth(입 — 가운데가 원점: 크기로 벌린다) · gSmile(웃는 입 금)
      — 이 여섯은 머리의 자식 자리(머리 가운데 기준)에 놓여 있다
    gFoot(발 — 뒤꿈치 바닥이 원점 · 발바닥이 +x) · gToe(발가락 — 밑동이 원점) · gArm(팔 — 어깨 끝이 원점 · 위(+y)로 ARM_L 만큼) · gPalm(손바닥 — 가운데가 원점 · 살 쪽이 -y) · gFinger(손가락 — 마디가 원점 · +x 로 뻗는다)
    mount(거인이 북처럼 두드리는 작은 산 — 밑동 가운데가 원점) · pine(꼬마 나무) · cottage · cottageWin(꼬마 집과 불 켜진 창 — 창은 빛을 받지 않는다) · nest(새 둥지) · bird(아기 새 — 밑동이 원점)
    horn(큰 나팔 — 받침 밑동이 원점 · 나팔 입은 왼쪽 위(거인 귀 쪽) · 부는 꼭지는 오른쪽) · bellPost(종 걸이) · bell(작은 종 — 매달린 꼭지가 원점) · drum(큰 북 — 밑동 가운데가 원점) · pipe(풀피리 — 밑동이 원점)
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z. 아래 W(x, y, z) 는 놀이 좌표를 블렌더 좌표로 옮긴다. 언덕 꼭대기 평평한 곳이 높이 0. 아래 치수(BODY · CHEST · HEAD · EYE …)는 giant.js 의 T 와 같아야 한다.
"""
import bpy, math, os, sys, random
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'giant.glb'))
BODY = ((0.35, 1.05, -0.3), (2.55, 1.5, 1.65))        # 배 타원: 가운데 · 반지름(x, y, z) — 놀이 좌표
CHEST = ((-1.75, 1.05, -0.3), (1.35, 1.25, 1.45))     # 가슴 타원
HEAD_R = 1.4                                          # 머리 반지름(가운데는 놀이가 정한다)
EYE = (0.56, 0.34, 1.02); EYE_R = 0.4; LID_UP = 70    # 눈 가운데(머리 기준 · 놀이 좌표 · 왼쪽은 x 가 -) · 반지름 · 감은 눈 금이 처지는 각(도)
MOUTH = (0.0, -0.62, 1.27); NOSE = (0.0, -0.05, 1.42)
NAVEL = (0.8, 0.85)                                   # 배꼽(놀이 좌표 x, z)
LEGS = (((2.2, 0.8, 0.65), (4.05, 0.72, 0.85)), ((2.2, 0.8, -1.15), (4.05, 0.72, -1.15)))
ARM_L = 2.6
C = {k: rgb(v) for k, v in dict(
    skin='#f09a72', skin2='#cf7658', skin3='#f8b48c', spot='#e58e6a', cream='#fbe3c0', cream2='#e6c39a', nose='#ec7a6c', cheek='#f79292', lash='#6b3048', white='#ffffff', eyeSh='#d9d3ee',
    pupil='#2a1a2a', iris='#5a3a52', mouth='#7c2f42', tongue='#f39a98', pad='#fcdcbc', moss='#7fd0a0', moss2='#4fa883', earIn='#f58f8f',
    grass='#2f7a78', grass2='#235a66', grass3='#3f9486', grassFar='#1f4460', flowerA='#fff4c8', flowerB='#ffd1ec', pillow='#3f9486',
    ridgeA='#2a2760', ridgeB='#3a3478', ridgeC='#4b4390', snowFar='#8f8ad0', moon='#fff6cf', moon2='#f3dfa0',
    rock='#7772b8', rock2='#5a5598', snow='#f4f2ff', pineA='#3d9a80', pineB='#2c7a6c', trunk='#7a5238',
    wall='#f3d9b8', roof='#d9624e', win='#ffe58a', door='#8a5a44',
    twig='#a9774a', twig2='#7f5433', bird='#8fd0f0', bird2='#5fa9d9', beak='#ffc04a', egg='#fdf6e4',
    brass='#ffd35c', brass2='#d99a2e', brassIn='#b9741f', post='#6a5a9c', gold='#ffd766', gold2='#e9a93a',
    drum='#e8604c', drum2='#c9463a', skinD='#fbf0dc', skinD2='#eedcbe', creamD='#fbefd8', wood='#a66c3c', leaf='#8fdc8c', leaf2='#5fb86e', reed='#c9e89a').items()}
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0.0, min(1.0, (x - a) / (b - a))))
W = lambda x, y, z: Vector((x, -z, y))                # 놀이 좌표 → 블렌더 좌표
to = lambda d: Vector((0, 0, 1)).rotation_difference(Vector(d).normalized()).to_matrix()      # z 축을 d 쪽으로 눕히는 돌림

def capsule(m, a, b, r0, r1, col, segs=16, caps=(True, True)):
    """a → b 로 뻗은 둥근 막대(끝은 반구). 블렌더 좌표."""
    a, b = Vector(a), Vector(b); L = (b - a).length; prof = []
    if caps[0]: prof += [(0, -r0)] + [(r0 * math.sin(math.radians(t)), -r0 * math.cos(math.radians(t))) for t in (30, 60)]
    prof += [(r0, 0), (mix(r0, r1, 0.5) * 1.02, L / 2), (r1, L)]
    if caps[1]: prof += [(r1 * math.cos(math.radians(t)), L + r1 * math.sin(math.radians(t))) for t in (30, 60)] + [(0, L + r1)]
    return m.lathe(prof, col, a, segs, to(b - a))

def dome(m, R, at, pole, col, segs=18, a1=90, rows=5):
    """반구 껍질: 꼭지가 pole 쪽(블렌더 좌표) · a1 = 꼭지에서 잰 각(도)."""
    prof = [(0, R)] + [(R * math.sin(math.radians(a1 * i / rows)), R * math.cos(math.radians(a1 * i / rows))) for i in range(1, rows + 1)]
    return m.lathe(prof, col, at, segs, to(pole))

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); rnd = random.Random(23)
    matte, gloss, flat, eye = material('giant_matte', 0.82), material('giant_gloss', 0.3), material('giant_flat', 1.0), material('giant_eye', 0.12)
    skin = material('giant_skin', 0.62)

    # ── 언덕(둥근 꼭대기 — 멀어질수록 내려앉는다) · 머리 밑 베개 둔덕 · 작은 꽃
    m = Mk()
    def grass(p):
        r = math.hypot(p.x, p.y - 0.5); n = 0.5 + 0.5 * math.sin(p.x * 1.7 + math.sin(p.y * 1.3) * 2.0) * math.cos(p.y * 1.1 + 0.6)
        return mix(mix(mix(C['grass2'], C['grass'], n), C['grass3'], 0.35 * sst(0.55, 1.0, n)), C['grassFar'], sst(7, 15, r))
    m.lathe([(0, 0), (2.5, 0), (5.0, 0), (6.6, -0.08), (8.2, -0.45), (9.8, -1.2), (11.6, -2.6), (13.5, -4.8), (15.5, -8), (17, -12)], grass, W(0, 0, -0.5), 56)
    m.ball(1, W(-3.75, -0.1, -0.55), lambda p: mix(C['grass'], C['pillow'], sst(0.2, 1.0, p.z)), (1.75, 1.45, 1.05), 20)
    for i in range(46):
        a, r = rnd.uniform(0, math.tau), rnd.uniform(2.2, 7.5); x, z = math.cos(a) * r * 1.25, math.sin(a) * r * 0.8 + 0.6
        if abs(x) < 4.9 and -2.2 < z < 1.9: continue                                                                           # 거인이 누운 자리는 비운다
        m.ball(rnd.uniform(0.045, 0.075), W(x, 0.03 - max(0, math.hypot(x, z + 0.5) - 5) ** 2 * 0.05, z), C['flowerA'] if i % 3 else C['flowerB'], (1, 1, 0.7), 6)
    m.done('hill', matte, ao=0.35, shade=0.0)

    # ── 먼 산(빛을 받지 않는다 — 칠한 색 그대로) · 달
    m = Mk()
    for x, z, r, h, c in ((-15, -21, 7, 9.5, 'ridgeA'), (-6.5, -23, 8, 7.4, 'ridgeB'), (4, -24, 9, 9.0, 'ridgeA'), (13.5, -21, 7, 8.2, 'ridgeB'), (-22, -18, 6, 6.5, 'ridgeC'), (21, -18.5, 6.5, 7.2, 'ridgeC'), (9, -19, 4.5, 4.9, 'ridgeC'), (-10.5, -18, 4.2, 4.4, 'ridgeC')):
        m.lathe([(r, 0), (r * 0.62, h * 0.45), (r * 0.26, h * 0.82), (r * 0.08, h * 0.97), (0, h)], (lambda p, c=c, h=h: mix(C[c], C['snowFar'], sst(0.8, 1.0, (p.z + 6) / h))), W(x, -6, z), 7, RZ(rnd.uniform(0, 50)))
    m.done('ridge', flat, ao=0.0, shade=0.0)
    m = Mk(); MO = (8.6, 6.6, -24.0)
    def mooncol(p):
        c = C['moon']
        for cx, cy, cr in ((0.35, 0.3, 0.3), (-0.4, -0.2, 0.36), (0.15, -0.55, 0.2), (-0.25, 0.55, 0.16)):
            c = mix(c, C['moon2'], 0.75 * (1 - sst(cr * 0.7, cr, math.hypot(p.x - MO[0] - cx, p.z - MO[1] - cy))))
        return c
    m.lathe([(0, 0), (0.3, 0), (0.6, 0), (0.9, 0), (1.15, 0), (1.3, 0)], mooncol, W(*MO), 28, RX(90)); m.done('moon', flat, ao=0.0, shade=0.0)

    # ── 거인의 몸통: 배 타원 + 가슴 타원(배 타원의 가운데가 원점) · 크림색 배 · 배꼽
    m = Mk(); bc, br = BODY; cc, cr = CHEST; up = Vector((0.06, -0.60, 0.80)).normalized()
    def bodycol(p):
        d = Vector((p.x / br[0], p.y / br[2], p.z / br[1])); d = d.normalized() if d.length > 1e-6 else d
        base = mix(C['skin2'], mix(C['skin'], C['skin3'], sst(0.3, 1.0, d.z)), sst(-0.9, 0.2, d.z))
        for sx, sy, sz, sr in ((-0.55, 0.62, 0.55, 0.16), (0.72, 0.5, 0.48, 0.13), (0.9, -0.1, 0.42, 0.11), (-0.8, 0.1, 0.6, 0.1), (0.2, 0.85, 0.5, 0.12)):       # 등 쪽 점무늬(고고처럼)
            base = mix(base, C['spot'], 0.8 * (1 - sst(sr * 0.75, sr, (d - Vector((sx, sy, sz)).normalized()).length)))
        return mix(base, mix(C['cream2'], C['cream'], sst(0.5, 1.0, d.z)), sst(0.50, 0.60, d.dot(up)) * sst(1.02, 0.86, abs(d.x)))
    m.ball(1, (0, 0, 0), bodycol, (br[0], br[2], br[1]), 44)
    m.ball(1, W(cc[0] - bc[0], cc[1] - bc[1], cc[2] - bc[2]), lambda p: mix(C['skin2'], C['skin'], sst(-0.9, 0.3, p.z / cr[1])), (cr[0], cr[2], cr[1]), 26)
    nx, nz = NAVEL[0] - bc[0], NAVEL[1] - bc[2]; ny = br[1] * math.sqrt(1 - (nx / br[0]) ** 2 - (nz / br[2]) ** 2); nrm = Vector((nx / br[0] ** 2, -nz / br[2] ** 2, ny / br[1] ** 2)).normalized()
    at = W(nx, ny, nz); rotn = Vector((0, 1, 0)).rotation_difference(nrm).to_matrix()
    m.torus(0.25, 0.085, at + nrm * 0.0, C['cream2'], rot=rotn, segs=18, tube=8); m.ball(0.2, at - nrm * 0.07, mix(C['cream2'], C['skin2'], 0.55), segs=10)
    m.done('gBody', skin, ao=0.4, shade=0.0)

    # ── 두 다리(제자리 — 몸통에서 오른쪽으로 뻗었다)
    m = Mk()
    for a, b in LEGS: capsule(m, W(*a), W(*b), 0.74, 0.62, lambda p: mix(C['skin2'], C['skin'], sst(0.1, 1.2, p.z)), 18)
    m.done('gLegs', skin, ground=0, ao=0.4, shade=0.0)

    # ── 발(뒤꿈치 바닥이 원점 · 발바닥이 +x — 크림색 볼록살) · 발가락(밑동이 원점)
    m = Mk(); m.ball(1, (0, 0, 0.92), lambda p: mix(C['skin2'], C['skin'], sst(0.0, 1.6, p.z)), (0.52, 0.74, 0.94), 22)
    m.ball(1, (0.4, 0, 0.78), C['pad'], (0.17, 0.5, 0.56), 14); m.done('gFoot', skin, ground=0, ao=0.35, shade=0.0)
    m = Mk(); m.ball(0.27, (0, 0, 0.17), lambda p: mix(C['skin'], C['skin3'], sst(0.1, 0.4, p.z)), (1, 1, 1.12), 14); m.ball(0.13, (0.2, 0, 0.2), C['pad'], (0.5, 1, 1), 8); m.done('gToe', skin, ao=0.2, shade=0.0)

    # ── 머리(가운데가 원점 · 똑바로 선 채: 정수리 블렌더 +z · 얼굴 -y) — 귀 · 코 · 볼 · 눈 흰자 · 아래 눈꺼풀 · 이끼 머리털
    m = Mk(); R = HEAD_R; E = [Vector((sx * EYE[0], -EYE[2], EYE[1])) for sx in (-1, 1)]; pole = Vector((0, -math.cos(math.radians(LID_UP)), math.sin(math.radians(LID_UP))))
    def headcol(p):
        d = p.normalized() if p.length > 1e-6 else p; c = mix(C['skin2'], mix(C['skin'], C['skin3'], sst(0.2, 1.0, d.z)), sst(-1.0, 0.0, d.z))
        for sx in (-1, 1): c = mix(c, C['cheek'], 0.75 * (1 - sst(0.16, 0.34, (d - Vector((sx * 0.62, -0.72, -0.3)).normalized()).length)))                                # 볼
        for sx, sy, sz, sr in ((0.5, 0.6, 0.62, 0.15), (-0.62, 0.5, 0.6, 0.12), (0.1, 0.9, 0.42, 0.13), (-0.2, 0.3, 0.93, 0.1)): c = mix(c, C['spot'], 0.8 * (1 - sst(sr * 0.75, sr, (d - Vector((sx, sy, sz)).normalized()).length)))
        return c
    m.ball(R, (0, 0, 0), headcol, (1.06, 0.98, 1.0), 40)
    for sx in (-1, 1):
        m.ball(0.36, (sx * 1.47, 0.02, 0.12), C['skin'], (0.55, 0.85, 1.0), 14); m.ball(0.22, (sx * 1.55, -0.12, 0.1), C['earIn'], (0.5, 0.6, 1.0), 10)                    # 귀
    m.ball(0.36, W(*NOSE), lambda p: mix(C['nose'], C['skin3'], 0.5 * sst(0.1, 0.36, p.z - NOSE[1])), (1.12, 0.92, 0.95), 18)                                         # 코
    for e in E:
        m.ball(EYE_R, e, lambda p, e=e: mix(C['eyeSh'], C['white'], sst(-0.3, 0.25, p.z - e.z)), segs=18)                                                             # 흰자
        dome(m, EYE_R * 1.12, e, -pole, lambda p, e=e: mix(C['skin'], C['cheek'], 0.3), 18)                                                                           # 아래 눈꺼풀(제자리 — 감은 윗눈꺼풀과 맞닿는다)
    for x, y, z, r, c in ((-0.3, 0.02, 1.36, 0.3, 'moss'), (0.08, 0.1, 1.5, 0.36, 'moss'), (0.42, 0.0, 1.33, 0.27, 'moss2'), (0.1, -0.22, 1.38, 0.22, 'moss2'), (-0.05, 0.36, 1.34, 0.26, 'moss2')):   # 이끼 머리털
        m.ball(r, (x, y, z), (lambda p, c=c, z=z, r=r: mix(C[c] * 0.8, C[c], sst(-r, r, p.z - z))), (1, 1, 1.15), 10)
    m.lathe([(0.035, 0), (0.03, 0.34), (0, 0.36)], C['moss2'], (0.12, 0.05, 1.8), 6, RY(12)); m.ball(0.1, (0.2, 0.05, 2.19), C['flowerB'], (1, 1, 0.8), 8)             # 머리 꼭대기에 핀 꽃 한 송이
    m.done('gHead', skin, ao=0.4, shade=0.0)

    # ── 윗눈꺼풀(눈 가운데가 원점 · 감은 채 — 가장자리가 짙은 속눈썹 금 ◡) · 눈동자(눈 가운데가 원점 · 빛점 둘)
    for n, e in zip('LR', E):
        m = Mk(); RL = EYE_R * 1.135
        dome(m, RL, (0, 0, 0), pole, lambda p: C['lash'] if p.normalized().dot(pole) < 0.1 else mix(C['skin2'], C['skin'], sst(-0.2, 0.3, p.z)), 20, rows=6)
        m.torus(RL * 0.995, 0.034, (0, 0, 0), C['lash'], rot=Vector((0, 1, 0)).rotation_difference(pole).to_matrix(), segs=24, tube=6)
        ob = m.done('gLid' + n, skin, ao=0.0, shade=0.0); ob.location = e
        m = Mk(); RP = EYE_R * 1.025; f = Vector((0, -1, 0))
        dome(m, RP, (0, 0, 0), f, lambda p: mix(C['iris'], C['pupil'], sst(0.80, 0.9, p.normalized().dot(f))), 16, a1=40, rows=4)
        dome(m, RP * 1.045, (0, 0, 0), Vector((-0.24, -1, 0.3)), C['white'], 8, a1=10.5, rows=2); dome(m, RP * 1.045, (0, 0, 0), Vector((0.22, -1, -0.2)), C['white'], 6, a1=5.5, rows=2)
        ob = m.done('gPupil' + n, eye, ao=0.0, shade=0.0); ob.location = e

    # ── 입(가운데가 원점 — 놀이가 크기로 벌린다) · 웃는 입 금
    m = Mk(); m.ball(1, (0, 0, 0), lambda p: mix(C['tongue'], mix(C['mouth'] * 0.7, C['mouth'], sst(-0.1, 0.3, p.z)), sst(-0.26, -0.14, p.z)), (0.42, 0.13, 0.34), 18)
    ob = m.done('gMouth', matte, ao=0.0, shade=0.0); ob.location = W(*MOUTH)
    m = Mk(); m.torus(0.44, 0.05, (0, 0, 0.34), C['lash'], arc=math.radians(100), rot=RY(-220), segs=12, tube=6)
    for sx in (-1, 1): m.ball(0.065, (sx * 0.44 * math.sin(math.radians(50)), 0, 0.34 - 0.44 * math.cos(math.radians(50))), C['lash'], segs=6)
    ob = m.done('gSmile', matte, ao=0.0, shade=0.0); ob.location = W(MOUTH[0], MOUTH[1], MOUTH[2] + 0.1)

    # ── 팔(어깨 끝이 원점 · 블렌더 +z(놀이 +y)로 ARM_L) · 손바닥(가운데가 원점 · 살 쪽이 아래) · 손가락(마디가 원점 · +x)
    m = Mk(); capsule(m, (0, 0, 0), (0, 0, ARM_L), 0.5, 0.4, lambda p: mix(C['skin2'], C['skin'], sst(-0.4, 0.4, -p.y)), 16); m.done('gArm', skin, ao=0.0, shade=0.0)
    m = Mk(); m.ball(1, (0, 0, 0), lambda p: mix(C['skin2'], C['skin'], sst(-0.2, 0.25, p.z)), (0.74, 0.62, 0.3), 20); m.ball(1, (0.02, 0, -0.14), C['pad'], (0.5, 0.42, 0.2), 14); m.done('gPalm', skin, ao=0.2, shade=0.0)
    m = Mk(); capsule(m, (0, 0, 0), (0.56, 0, 0), 0.2, 0.17, lambda p: mix(C['skin2'], C['skin'], sst(-0.15, 0.15, p.z)), 12); m.ball(0.12, (0.52, 0, -0.1), C['pad'], (1, 1, 0.6), 8); m.done('gFinger', skin, ao=0.0, shade=0.0)

    # ── 작은 산(밑동 가운데가 원점 · 높이 3.1 — 거인이 손가락으로 북처럼 두드린다) · 꼬마 나무 · 꼬마 집
    m = Mk(); m.lathe([(1.9, 0), (1.75, 0.5), (1.45, 1.3), (1.0, 2.1), (0.55, 2.7), (0.2, 3.02), (0, 3.1)], lambda p: mix(mix(C['rock2'], C['rock'], sst(0, 2.2, p.z)), C['snow'], sst(2.15 + 0.14 * math.sin(math.atan2(p.y, p.x) * 5), 2.4 + 0.14 * math.sin(math.atan2(p.y, p.x) * 5), p.z)), segs=20)
    for a, r, z in ((-1.9, 1.52, 0.9), (-1.2, 1.7, 0.45), (-2.6, 1.72, 0.4), (-0.6, 1.4, 1.2)):
        x, y = math.cos(a) * r, math.sin(a) * r; m.lathe([(0.2, 0), (0.07, 0.28), (0.14, 0.28), (0, 0.6)], C['pineB'], (x, y, z), 6)
    m.done('mount', matte, ground=0, ao=0.3, shade=0.0)
    m = Mk(); m.lathe([(0.05, 0), (0.05, 0.22)], C['trunk'], segs=6); m.lathe([(0.3, 0.18), (0.1, 0.5), (0.22, 0.5), (0.06, 0.8), (0.15, 0.8), (0, 1.1)], lambda p: mix(C['pineB'], C['pineA'], sst(0.2, 1.1, p.z)), segs=8)
    m.done('pine', matte, ground=0, ao=0.3, shade=0.0)
    m = Mk(); m.box((0.7, 0.6, 0.5), (0, 0, 0.25), C['wall'], 0.03); m.lathe([(0.62, 0), (0.05, 0.42), (0, 0.42)], C['roof'], (0, 0, 0.5), 4, RZ(45)); m.box((0.12, 0.12, 0.3), (0.2, 0.05, 0.82), C['door'], 0.01)
    m.done('cottage', matte, ground=0, ao=0.3, shade=0.0)
    m = Mk()
    for x in (-0.18, 0.18):
        vs = [m.bm.verts.new(Vector(p)) for p in ((x - 0.09, -0.305, 0.2), (x + 0.09, -0.305, 0.2), (x + 0.09, -0.305, 0.4), (x - 0.09, -0.305, 0.4))]; m.bm.faces.new(vs); m._paint(vs, C['win'])
    m.done('cottageWin', flat, ao=0.0, shade=0.0)

    # ── 새 둥지(밑동 가운데가 원점) · 아기 새(밑동이 원점 · 부리는 앞)
    m = Mk(); m.lathe([(0, 0.02), (0.3, 0.02), (0.46, 0.12), (0.5, 0.26), (0.42, 0.3), (0.34, 0.2), (0, 0.14)], lambda p: mix(C['twig2'], C['twig'], 0.5 + 0.5 * math.sin(math.atan2(p.y, p.x) * 9 + p.z * 30)), segs=18)
    for i in range(7):
        a = i / 7 * math.tau; m.lathe([(0.02, 0), (0.02, 0.5)], C['twig2'], (math.cos(a) * 0.42, math.sin(a) * 0.42, 0.2), 4, RZ(math.degrees(a)) @ RX(78))
    m.done('nest', matte, ao=0.3, shade=0.0)
    m = Mk(); m.ball(0.15, (0, 0, 0.15), lambda p: mix(C['bird2'], C['bird'], sst(0.02, 0.24, p.z)), (1, 1, 1.05), 12); m.lathe([(0.045, 0), (0, 0.09)], C['beak'], (0, -0.13, 0.17), 6, RX(90))
    for sx in (-1, 1): m.ball(0.022, (sx * 0.06, -0.13, 0.21), C['pupil'], segs=6); m.ball(0.05, (sx * 0.15, 0.02, 0.13), C['bird2'], (0.4, 1, 0.8), 6)
    m.done('bird', gloss, ao=0.0, shade=0.0)

    # ── 큰 나팔(받침 밑동이 원점): 금빛 나팔 — 입은 왼쪽 위(거인 귀 쪽)로 벌어지고 부는 꼭지는 오른쪽. 안쪽은 짙은 금빛
    m = Mk(); A, D = W(0.5, 0.82, 0.0), Vector((-0.97, -0.2, 0.13)).normalized()      # 부는 꼭지 · 나팔이 뻗는 쪽(블렌더)
    def brass(p):
        return mix(C['brass2'], C['brass'], 0.5 + 0.5 * math.sin((p - A).dot(D) * 9))
    L = 1.55; out = [(0.06, 0), (0.1, 0.02), (0.07, 0.08), (0.075, 0.45), (0.11, 0.75), (0.18, 1.0), (0.3, 1.22), (0.45, 1.4), (0.62, 1.5), (0.74, L)]
    m.lathe(out, brass, A, 28, to(D)); m.lathe([(0.74, L), (0.7, L - 0.02), (0.58, 1.46), (0.4, 1.34), (0.24, 1.16), (0.12, 0.95), (0, 0.9)], lambda p: mix(C['brassIn'], C['brass2'], sst(1.1, 1.55, (p - A).dot(D))), A, 28, to(D))
    m.torus(0.74, 0.05, A + D * L, C['gold'], rot=Vector((0, 1, 0)).rotation_difference(D).to_matrix(), segs=28, tube=6)
    mid = A + D * 0.62; m.lathe([(0.3, 0), (0.24, 0.06), (0.07, 0.14), (0.055, mid.z - 0.05), (0.09, mid.z)], C['post'], (mid.x, mid.y, 0), 12)                         # 받침
    for i in range(3): m.ball(0.06, A + D * (0.5 + i * 0.11) + Vector((0, 0, 0.08)), C['gold2'], segs=6)                                                                # 누르개 셋
    m.done('horn', gloss, ground=0, ao=0.3, shade=0.0)

    # ── 작은 종(매달린 꼭지가 원점 · 아래로 0.4) · 종 걸이(밑동이 원점 · 종이 걸리는 자리는 높이 0.98)
    m = Mk(); m.lathe([(0, 0), (0.025, 0), (0.03, -0.05), (0.08, -0.08), (0.135, -0.16), (0.16, -0.29), (0.215, -0.37), (0.23, -0.4), (0.2, -0.4), (0.16, -0.35), (0, -0.32)], lambda p: mix(C['brass2'], C['brass'], sst(-0.4, 0, p.z)), segs=22)
    m.ball(0.055, (0, 0, -0.4), C['gold2'], segs=8); m.torus(0.04, 0.014, (0, 0, 0.025), C['gold2'], segs=8, tube=5); m.done('bell', gloss, ao=0.2, shade=0.0)
    m = Mk(); m.lathe([(0.17, 0), (0.13, 0.05), (0.04, 0.12), (0.032, 0.78)], C['post'], (-0.3, 0, 0), 8); m.torus(0.3, 0.034, (0, 0, 0.78), C['post'], arc=math.pi, segs=12, tube=6); m.ball(0.05, (0.3, 0, 0.78), C['gold'], segs=6)
    m.lathe([(0.016, 0.98), (0.016, 1.08)], C['gold'], segs=5); m.done('bellPost', gloss, ground=0, ao=0.2, shade=0.0)

    # ── 큰 북(밑동 가운데가 원점 · 반지름 0.78 · 가죽 높이 0.72) · 풀피리(밑동이 원점 — 잎 둘 달린 갈대 피리)
    m = Mk(); r = 0.78
    def shell(p):
        if p.z < 0.1 or p.z > 0.62: return C['gold']
        a = (math.atan2(p.y, p.x) / math.tau + 1) * 9 % 1; u = (p.z - 0.1) / 0.52; return C['creamD'] if abs(u - 0.5) < 0.3 - abs(a - 0.5) * 0.56 else C['drum']
    m.lathe([(0, 0.02), (r * 0.9, 0.02), (r, 0.05), (r + 0.03, 0.08), (r, 0.11), (r + 0.02, 0.36), (r, 0.6), (r + 0.03, 0.64), (r, 0.67), (r - 0.03, 0.7)], shell, segs=36)
    m.lathe([(r - 0.03, 0.7), (r * 0.5, 0.72), (0, 0.72)], lambda p: mix(C['skinD2'], C['skinD'], sst(1.2, 0.2, math.hypot(p.x, p.y) / r)), segs=36); m.done('drum', gloss, ground=0, ao=0.35, shade=0.0)
    m = Mk(); m.lathe([(0.07, 0), (0.06, 0.5), (0.065, 1.0), (0.08, 1.3), (0.05, 1.36), (0, 1.36)], lambda p: mix(C['leaf2'], C['reed'], sst(0, 1.3, p.z)), (0, 0, 0), 10, RY(8))
    for i in range(3): m.ball(0.032, RY(8) @ Vector((0, -0.07, 0.7 + i * 0.17)), C['pupil'], (1, 0.4, 1), 6)
    for sx, h, tilt in ((-1, 0.25, -38), (1, 0.42, 34)): m.ball(1, RY(8) @ Vector((sx * 0.3, 0, h + 0.25)), (lambda p: mix(C['leaf2'], C['leaf'], sst(0, 0.9, p.z))), (0.34, 0.03, 0.12), 10)
    m.done('pipe', matte, ground=0, ao=0.25, shade=0.0)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
