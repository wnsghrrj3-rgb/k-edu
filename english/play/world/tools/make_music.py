"""음악 광장 「빠르게 느리게」(M1)의 장소와 물건 — 해 질 녘 회전목마 광장을 블렌더로 빚는다(묶음 7-1). 받아 온 모형 없음. 빚는 틀(Mk)과 색(PAL)은 make_lab.py 것.
실행(화면 없이):  blender -b --python english/play/world/tools/make_music.py   → english/play/world/assets/music.glb (500KB 아래 · 삼각형 1.5만 아래)
물체 이름이 약속이다(놀이 zones/music/music.js 가 이름으로 찾는다):
  제자리에 놓인 것 — plaza(돌바닥 · 둥근 나무 무대 · 등불 기둥 둘) · house0…6(뒤 건물 — 밑동 가운데가 원점. 박자에 맞춰 들썩인다) · win0…6(그 집의 불 켜진 창 — 빛을 받지 않는 재질)
    sunset(지는 해 · 노을 구름 — 빛을 받지 않는 재질) · carBase(회전목마 밑단과 가운데 기둥) · carSpin(도는 것: 지붕 · 술 장식 · 줄을 거는 고리 — 회전목마 가운데 바닥이 원점)
  원점에 놓인 것(놀이가 자리를 정한다) — horse(둥근 몸의 목마 — 줄을 매는 고리가 원점 · 코는 앞(+z)) · saddle(목마의 담요 — 흰색 · 놀이가 넷을 다른 색으로 물들인다)
    drum(큰 북 — 밑동 가운데가 원점) · drumS(작은 북과 받침) · cymbal(심벌즈 접시 — 가운데가 원점) · cymStand(받침대) · bell(종 — 매달린 꼭지가 원점) · bellPost(종 걸이)
    stick(북채 — 손잡이 끝이 원점 · 위로 뻗는다) · snail(달팽이 — 바닥 가운데가 원점 · 머리는 +x) · lantern(등불 — 매달린 꼭지가 원점) · flag(세모 깃발 — 윗변 가운데가 원점 · 흰색)
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z. 아래 W(x, y, z) 는 놀이 좌표(y 위 · 앞 +z)를 블렌더 좌표로 옮긴다. 무대 윗면이 높이 0, 돌바닥은 -0.14.
"""
import bpy, math, os, sys, random
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, PAL, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'music.glb'))
GROUND = -0.14                                        # 돌바닥 높이(놀이 좌표 y) — 무대 윗면은 0
CAR = (0.0, -5.6)                                     # 회전목마 가운데(놀이 좌표 x, z) — music.js 의 T.CAR 과 맞춘다
STAGE = (0.0, 0.5, 3.7)                               # 둥근 무대 가운데(x, z) · 반지름
POSTS = ((-4.5, -2.0), (4.5, -2.0)); POST_H = 5.0     # 등불 기둥 둘(x, z) · 높이 — music.js 의 T.POST 와 맞춘다
C = {k: rgb(v) for k, v in dict(
    stone='#e0a47e', stone2='#c98564', stone3='#a96a55', stoneFar='#b97a68',
    plank='#e2a868', plank2='#c98a4c', rimA='#f6e7cf', rimB='#e8705a',
    post='#5b4a7a', gold='#ffd35c', gold2='#e9a93a', cream='#fbefd8', coral='#ef7b62', coral2='#d95a4a', teal='#57b7b0', teal2='#3f958f', sky='#86c5e8', plum='#8f6fb8',
    wallA='#f3c9a0', wallB='#eaa98c', wallC='#f6dcae', wallD='#d9a6b4', wallE='#c7b3dc', roofA='#b85546', roofB='#8c4a6a', roofC='#6f4a86', roofD='#c26a3e',
    win='#ffe9a0', win2='#ffc76a', door='#8a5a44', sun='#fff3c8', sun2='#ffd18a', cloud='#ffd0b0', cloud2='#f6a58c',
    horse='#fbf1e0', horse2='#ecd7bd', mane='#f29a83', hoof='#7a5238', eye='#3a2a3a', cheek='#f7a3a8', white='#ffffff',
    drum='#e8604c', drum2='#c9463a', skin='#fbf0dc', skin2='#eedcbe', drumS='#4fb3c9', drumS2='#3a94ab', brass='#ffd35c', brass2='#d99a2e',
    wood='#c98a52', wood2='#a66c3c', shell='#f0a35c', shell2='#c9703a', slug='#b9dc8c', slug2='#93c46e', lanternA='#ffb26a', lanternB='#f07a5a').items()}
smooth = lambda t: max(0.0, min(1.0, t))
W = lambda x, y, z: Vector((x, -z, y))                # 놀이 좌표 → 블렌더 좌표

def disc(m, cx, cz, y, radii, segs, col):
    """바닥에 깐 둥근 판(놀이 좌표 가운데 (cx, cz) · 높이 y). 고리마다 · 조각마다 색을 따로 주려고 조각마다 꼭짓점을 따로 둔다. col(고리 번호, 조각 번호) → 색."""
    for i in range(len(radii) - 1):
        r0, r1 = radii[i], radii[i + 1]; n = segs if r0 > 0 else max(6, segs // 2); off = (i % 2) * 0.5
        for j in range(n):
            a0, a1 = (j + off) / n * math.tau, (j + 1 + off) / n * math.tau; c = col(i, j)
            pts = [(r0, a0), (r1, a0), (r1, a1), (r0, a1)] if r0 > 0 else [(0, 0), (r1, a0), (r1, a1)]
            vs = [m.bm.verts.new(W(cx + math.cos(a) * r, y, cz + math.sin(a) * r)) for r, a in pts]; m.bm.faces.new(vs[::-1]); m._paint(vs, c)

def quad(m, pts, col):
    vs = [m.bm.verts.new(p) for p in pts]; m.bm.faces.new(vs); m._paint(vs, col); return vs

def canopy(m, R, y0, y1, yTop, n, cols, drop=0.22):
    """줄무늬 천막 지붕(놀이 좌표 · 가운데가 원점): 줄마다 꼭짓점을 따로 둬 줄무늬가 또렷하고, 처마 끝이 줄마다 둥글게 처진다."""
    for i in range(n):
        c = cols[i % len(cols)]; a0, a1 = i / n * math.tau, (i + 1) / n * math.tau; k = 4; rows = []
        for r, y, sag in ((R, y0, 1), (R * 0.985, y0 + 0.2, 0), (R * 0.52, y1, 0), (0.16, yTop, 0)):
            rows.append([m.bm.verts.new(W(math.cos(a0 + (a1 - a0) * j / k) * r, y - sag * drop * math.sin(math.pi * j / k), math.sin(a0 + (a1 - a0) * j / k) * r)) for j in range(k + 1)])
        for a, b in zip(rows, rows[1:]):
            for j in range(k): m.bm.faces.new((a[j], b[j], b[j + 1], a[j + 1]))
        m._paint(rows[0], mix(c, C['gold'], 0.0)); m._paint(rows[1], c); m._paint(rows[2], c); m._paint(rows[3], mix(c, C['cream'], 0.25))

def house(i, x, z, w, d, h, wall, roof, kind, matte, flat, rnd):
    """뒤 건물 하나(밑동 가운데가 원점) + 불 켜진 창(win<i>). kind = 'hip'(네모 뿔 지붕) · 'tower'(둥근 탑) · 'gable'(높은 뿔 지붕)."""
    m = Mk(); wc = lambda p, wall=wall, h=h: mix(wall * 0.82, wall, smooth(p.z / h + 0.15))
    if kind == 'tower':
        m.lathe([(0, 0), (w / 2, 0), (w / 2, h), (w / 2 + 0.12, h + 0.06), (0, h + 0.06)], wc, segs=14)
        m.lathe([(w / 2 + 0.22, 0), (w * 0.3, h * 0.22), (0.05, h * 0.62), (0, h * 0.62)], roof, (0, 0, h + 0.05), 14); m.ball(0.13, (0, 0, h + 0.05 + h * 0.62), C['gold'], segs=8)
    else:
        m.box((w, d, h), (0, 0, h / 2), wc, 0.05); rh = h * (0.5 if kind == 'gable' else 0.3) + 0.5
        m.lathe([(w * 0.76, 0), (w * 0.74, 0.08), (0.04, rh), (0, rh)], roof, (0, 0, h), 4, RZ(45))
        m.box((0.34, 0.34, 0.7), (w * 0.24, 0.1, h + rh * 0.52), mix(wall, roof, 0.5), 0.03)
    ob = m.done('house%d' % i, matte, ground=0, ao=0.35, shade=0.1); ob.location = W(x, GROUND, z)
    m = Mk(); f = -(d / 2 + 0.02) if kind != 'tower' else -(w / 2 + 0.02); cols = max(1, int(w / 1.15)); rows = max(1, int((h - 1.3) / 1.25))
    for r in range(rows):
        for c in range(cols):
            if rnd.random() < 0.22: continue
            wx = (c - (cols - 1) / 2) * (w * 0.78 / max(cols, 1)) * (0.55 if kind == 'tower' else 1); wz = 1.55 + r * 1.25; ww, wh = 0.42, 0.62; lit = mix(C['win'], C['win2'], rnd.random())
            quad(m, [Vector((wx - ww / 2, f, wz - wh / 2)), Vector((wx + ww / 2, f, wz - wh / 2)), Vector((wx + ww / 2, f, wz + wh / 2)), Vector((wx - ww / 2, f, wz + wh / 2))], lit)
    quad(m, [Vector((-0.32, f, 0)), Vector((0.32, f, 0)), Vector((0.32, f, 0.95)), Vector((-0.32, f, 0.95))], C['door'])
    ob = m.done('win%d' % i, flat, ao=0.0, shade=0.0); ob.location = W(x, GROUND, z)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); rnd = random.Random(11)
    matte, gloss, flat = material('music_matte', 0.85), material('music_gloss', 0.3), material('music_flat', 1.0)

    # ── 광장: 돌바닥(둥근 고리 무늬 — 무대 둘레로 퍼진다) · 둥근 나무 무대 · 등불 기둥 둘
    m = Mk(); radii = [0, 1.2, 2.4, 3.6, 4.8, 6.0, 7.3, 8.8, 10.5, 12.6, 15, 18, 22]
    def cobble(i, j):
        k = rnd.random(); c = mix(mix(C['stone'], C['stone2'], k), C['stone3'], 0.5 * (1 if (i + j) % 5 == 0 else 0)); return mix(c, C['stoneFar'], smooth((i - 6) / 6) * 0.7)
    disc(m, STAGE[0], STAGE[1], GROUND, radii, 40, cobble)
    R = STAGE[2]; plank = lambda p: mix(C['plank'], C['plank2'], 0.5 + 0.5 * math.sin(p.x * 5.2)) if p.z > -0.02 else (C['rimA'] if int((math.atan2(p.y + STAGE[1], p.x - STAGE[0]) / math.tau + 1) * 14) % 2 else C['rimB'])
    m.lathe([(0, 0), (R * 0.5, 0), (R - 0.06, 0), (R, -0.03), (R, GROUND - 0.02)], plank, W(STAGE[0], 0, STAGE[1]), 56)
    for x, z in POSTS:
        m.lathe([(0.26, 0), (0.2, 0.1), (0.1, 0.34), (0.075, 0.5), (0.065, POST_H - 0.25), (0.13, POST_H - 0.2), (0.13, POST_H - 0.1), (0, POST_H - 0.06)], C['post'], W(x, GROUND, z), 10); m.ball(0.15, W(x, GROUND + POST_H + 0.04, z), C['gold'], segs=10)
    m.done('plaza', matte, ao=0.4, shade=0.0)

    # ── 뒤 건물 일곱(노을 진 지붕) — 가운데(회전목마 뒤)는 낮게, 양옆은 높게
    spec = [(-13.6, -12.6, 3.6, 3.0, 5.4, 'wallE', 'roofC', 'gable'), (-9.9, -13.2, 3.4, 3.0, 4.2, 'wallA', 'roofA', 'hip'), (-6.6, -12.4, 2.4, 2.4, 6.2, 'wallC', 'roofB', 'tower'), (-3.2, -13.6, 3.6, 3.0, 3.4, 'wallB', 'roofD', 'hip'),
            (3.4, -13.6, 3.8, 3.0, 3.7, 'wallD', 'roofA', 'hip'), (7.0, -12.5, 3.2, 3.0, 5.2, 'wallA', 'roofC', 'gable'), (10.6, -13.1, 2.5, 2.5, 6.6, 'wallB', 'roofB', 'tower'), (14.2, -12.6, 3.6, 3.0, 4.4, 'wallC', 'roofD', 'hip')]
    for i, (x, z, w, d, h, wall, roof, kind) in enumerate(spec): house(i, x, z, w, d, h, C[wall], C[roof], kind, matte, flat, rnd)

    # ── 지는 해와 노을 구름(빛을 받지 않는다 — 칠한 색 그대로)
    m = Mk(); m.lathe([(0, 0), (1.5, 0), (2.4, 0)], lambda p: mix(C['sun'], C['sun2'], smooth((math.hypot(p.x - 0.4, p.z - 2.3) - 1.2) / 1.2)), W(0.4, 2.3, -17), 28, RX(90))
    for x, y, k, a in ((-7.5, 6.4, 1.5, 0), (5.8, 7.6, 1.2, 1), (11.5, 5.0, 1.0, 0), (-12.5, 8.8, 1.1, 1), (-1.5, 10.5, 1.3, 0)):
        for dx, dy, r in ((0, 0.05, 0.62), (-0.75, -0.1, 0.42), (0.78, -0.12, 0.4), (-0.3, 0.26, 0.38), (0.36, 0.22, 0.36)):
            m.ball(r * k, W(x + dx * k, y + dy * k, -16.5), (lambda p, y=y, k=k: mix(C['cloud2'], C['cloud'], smooth((p.z - y) / (0.5 * k) + 0.5))), (1, 0.3, 0.8), 8)
    m.done('sunset', flat, ao=0.0, shade=0.0)

    # ── 회전목마 밑단 · 가운데 기둥(제자리)
    m = Mk(); step = lambda p: C['cream'] if p.z > 0.3 else (C['coral'] if int((math.atan2(p.y, p.x) / math.tau + 1) * 10) % 2 else C['cream'])
    m.lathe([(0, 0.36), (2.5, 0.36), (2.9, 0.34), (2.95, 0.2), (3.15, 0.18), (3.2, 0)], step, segs=40)
    m.lathe([(0.72, 0.36), (0.66, 0.5), (0.52, 0.7), (0.5, 0.78)], C['gold'], segs=20)
    for i in range(7):                                                                                                         # 기둥: 띠를 따로 쌓아 줄무늬가 또렷하다
        z0 = 0.78 + i * 0.4; m.lathe([(0.47, z0), (0.47, z0 + 0.4)], C['teal'] if i % 2 else C['cream'], segs=20)
    m.lathe([(0.5, 3.58), (0.56, 3.66), (0.8, 3.8), (0.92, 4.1)], C['gold'], segs=20)
    ob = m.done('carBase', gloss, ground=0, ao=0.35, shade=0.08); ob.location = W(CAR[0], GROUND, CAR[1])

    # ── 회전목마의 도는 것: 줄무늬 지붕 · 꼭대기 · 줄을 거는 금빛 고리
    m = Mk(); canopy(m, 3.45, 3.95, 4.85, 5.45, 12, (C['coral'], C['cream']))
    m.lathe([(0.16, 5.45), (0.1, 5.55), (0.05, 5.8), (0, 5.82)], C['gold']); m.ball(0.17, (0, 0, 5.92), C['gold'], segs=10)
    m.torus(2.3, 0.07, (0, 0, 4.0), C['gold'], rot=RX(90), segs=32, tube=6); m.torus(3.36, 0.06, (0, 0, 4.14), C['gold2'], rot=RX(90), segs=36, tube=6)
    for i in range(4):
        a = i / 4 * math.tau + math.pi / 4; m.box((2.5, 0.09, 0.09), (math.cos(a) * 2.15, math.sin(a) * 2.15, 4.08), C['gold2'], 0.0, RZ(math.degrees(a)))
    m.lathe([(0.95, 4.02), (1.05, 4.25), (0.9, 4.6), (0.5, 4.9)], lambda p: C['teal2'], segs=16)
    ob = m.done('carSpin', gloss, ao=0.3, shade=0.0); ob.location = W(CAR[0], GROUND, CAR[1])

    # ── 목마(둥근 몸 — 줄을 매는 고리가 원점 · 몸 가운데는 그 아래 0.95, 뒤로 0.26 · 코는 앞)
    m = Mk(); B = Vector((0, 0.26, -0.95)); body = lambda p: mix(C['horse2'], C['horse'], smooth((p.z - B.z) / 0.5 + 0.55))
    m.ball(0.42, B, body, (0.84, 1.22, 0.82), 20)
    m.ball(0.2, B + Vector((0, -0.42, 0.3)), body, (0.85, 1.0, 1.25), 12)                                                   # 목
    m.ball(0.25, B + Vector((0, -0.6, 0.56)), body, (0.92, 1.12, 0.95), 16); m.ball(0.15, B + Vector((0, -0.84, 0.48)), mix(C['horse2'], C['cheek'], 0.35), (1.0, 1.0, 0.9), 12)   # 머리 · 주둥이
    for sx in (-1, 1):
        m.lathe([(0.07, 0), (0.03, 0.14), (0, 0.17)], C['horse2'], B + Vector((sx * 0.13, -0.5, 0.74)), 8, RY(sx * 14))      # 귀
        m.ball(0.045, B + Vector((sx * 0.185, -0.72, 0.62)), C['eye'], segs=8); m.ball(0.05, B + Vector((sx * 0.2, -0.76, 0.47)), C['cheek'], (0.5, 1, 0.8), 8)
        m.ball(0.02, B + Vector((sx * 0.06, -0.975, 0.5)), C['eye'], segs=6)
        for sy, bend in ((-0.3, -28), (0.34, 24)):                                                                           # 다리 넷(짧고 통통 — 앞다리는 앞으로, 뒷다리는 뒤로 굽혔다)
            m.lathe([(0.1, 0), (0.085, -0.2), (0.09, -0.3), (0.1, -0.31)], body, B + Vector((sx * 0.2, sy, -0.2)), 10, RX(bend))
            m.lathe([(0.1, 0), (0.105, -0.07), (0, -0.08)], C['hoof'], B + Vector((sx * 0.2, sy, -0.2)) + RX(bend) @ Vector((0, 0, -0.31)), 10, RX(bend))
    for k, (y, z, r) in enumerate(((-0.62, 0.8, 0.1), (-0.5, 0.72, 0.11), (-0.39, 0.58, 0.11), (-0.32, 0.42, 0.1))): m.ball(r, B + Vector((0, y + 0.06, z)), C['mane'], (0.6, 1, 1), 8)   # 갈기
    m.ball(0.12, B + Vector((0, 0.56, 0.1)), C['mane'], (0.8, 1.3, 1.5), 8); m.ball(0.09, B + Vector((0, 0.66, -0.08)), C['mane'], (0.8, 1.0, 1.4), 8)                              # 꼬리
    m.lathe([(0.035, B.z + 0.3), (0.035, -0.07)], C['gold'], (0, 0, 0), 8); m.torus(0.07, 0.022, (0, 0, 0), C['gold'], segs=12, tube=6)                                             # 기둥과 고리
    m.done('horse', gloss, ao=0.4, shade=0.06)
    m = Mk(); m.ball(0.43, B + Vector((0, 0.06, 0.02)), C['white'], (0.86, 0.62, 0.84), 16)
    for sx in (-1, 1): m.ball(0.06, B + Vector((sx * 0.37, 0.06, -0.12)), C['gold'], segs=8)
    m.done('saddle', gloss, ao=0.0, shade=0.1)

    # ── 큰 북(밑동 가운데가 원점 · 반지름 0.74 · 가죽 높이 0.46 — 낮고 넓다: 뒤에 선 고고 얼굴이 가리지 않게) — 짧은 다리 셋 위에 앉았다
    m = Mk(); r = 0.74
    def shellc(p, r=r, c1=C['drum'], c2=C['cream'], lo=0.1, hi=0.4):
        if p.z < lo + 0.04 or p.z > hi - 0.04: return C['gold']
        a = (math.atan2(p.y, p.x) / math.tau + 1) * 10 % 1; u = (p.z - lo) / (hi - lo); return c2 if abs(u - 0.5) < 0.24 - abs(a - 0.5) * 0.44 + 0.02 else c1
    m.lathe([(0, 0.1), (r * 0.9, 0.1), (r, 0.12), (r + 0.03, 0.14), (r, 0.17), (r + 0.015, 0.21), (r + 0.02, 0.25), (r + 0.015, 0.29), (r, 0.33), (r + 0.03, 0.37), (r, 0.4), (r - 0.03, 0.43)], shellc, segs=40)
    m.lathe([(r - 0.03, 0.43), (r - 0.06, 0.455), (r * 0.5, 0.46), (0, 0.46)], lambda p: mix(C['skin2'], C['skin'], smooth(1.4 - math.hypot(p.x, p.y) / r * 1.3)), segs=40)
    for i in range(3):
        a = i / 3 * math.tau + math.pi / 2; m.lathe([(0.1, 0), (0.07, 0.06), (0.08, 0.14)], C['wood2'], (math.cos(a) * r * 0.72, math.sin(a) * r * 0.72, 0), 8)
    m.done('drum', gloss, ground=0, ao=0.4, shade=0.08)

    # ── 작은 북(밑동 가운데가 원점 · 가죽 높이 0.62) — 벌린 다리 받침 위
    m = Mk(); r = 0.36
    m.lathe([(0, 0.3), (r * 0.9, 0.3), (r, 0.32), (r + 0.025, 0.34), (r, 0.37), (r + 0.01, 0.46), (r, 0.55), (r + 0.025, 0.58), (r, 0.6), (r - 0.03, 0.615)], lambda p: C['gold'] if (p.z < 0.345 or p.z > 0.575) else (C['cream'] if int((math.atan2(p.y, p.x) / math.tau + 1) * 16) % 2 else C['drumS']), segs=32)
    m.lathe([(r - 0.03, 0.615), (r * 0.5, 0.625), (0, 0.625)], C['skin'], segs=32)
    for i in range(3):
        a = i / 3 * math.tau + math.pi / 6; d = Vector((math.cos(a), math.sin(a), 0)); m.lathe([(0.03, 0), (0.03, 0.42)], C['wood2'], d * 0.36, 6, Matrix.Rotation(math.radians(-24), 3, Vector((-d.y, d.x, 0))))
    m.done('drumS', gloss, ground=0, ao=0.4, shade=0.08)

    # ── 심벌즈(접시 가운데가 원점) · 받침대(밑동이 원점 · 접시가 앉는 높이 0.98)
    m = Mk(); m.lathe([(0, 0.07), (0.07, 0.065), (0.11, 0.035), (0.42, 0), (0.425, -0.012), (0.11, 0.02), (0, 0.04)], lambda p: mix(C['brass2'], C['brass'], 0.5 + 0.5 * math.sin(math.hypot(p.x, p.y) * 60)), segs=32)
    m.done('cymbal', gloss, ao=0.0, shade=0.0)
    m = Mk(); m.lathe([(0.03, 0.1), (0.025, 0.96), (0.045, 0.97), (0, 1.0)], C['post'], segs=8)
    for i in range(3):
        a = i / 3 * math.tau + math.pi / 2; d = Vector((math.cos(a), math.sin(a), 0)); m.lathe([(0.022, 0), (0.022, 0.46)], C['post'], d * 0.3, 6, Matrix.Rotation(math.radians(-62), 3, Vector((-d.y, d.x, 0))))
    m.done('cymStand', gloss, ground=0, ao=0.2, shade=0.0)

    # ── 종(매달린 꼭지가 원점 · 아래로 0.5) · 종 걸이(밑동이 원점 · 종이 걸리는 자리는 (0.0, 1.56))
    m = Mk(); m.lathe([(0, 0), (0.03, 0), (0.035, -0.06), (0.1, -0.1), (0.17, -0.2), (0.2, -0.36), (0.27, -0.46), (0.285, -0.5), (0.25, -0.5), (0.2, -0.44), (0, -0.4)], lambda p: mix(C['brass2'], C['brass'], smooth(0.75 + p.z)), segs=28)
    m.ball(0.07, (0, 0, -0.5), C['gold2'], segs=10); m.torus(0.05, 0.016, (0, 0, 0.03), C['gold2'], segs=10, tube=6)
    m.done('bell', gloss, ao=0.2, shade=0.0)
    m = Mk(); m.lathe([(0.2, 0), (0.16, 0.06), (0.05, 0.14), (0.04, 1.3)], C['post'], (-0.34, 0, 0), 10)
    m.torus(0.34, 0.04, (0, 0, 1.3), C['post'], arc=math.pi, segs=14, tube=8); m.ball(0.06, (0.34, 0, 1.3), C['gold'], segs=8); m.lathe([(0.02, 1.56), (0.02, 1.66)], C['gold'], segs=6)
    m.done('bellPost', gloss, ground=0, ao=0.2, shade=0.0)

    # ── 북채(손잡이 끝이 원점 · 위로 0.5 · 끝에 둥근 솜방망이)
    m = Mk(); m.lathe([(0, 0), (0.028, 0.01), (0.022, 0.4), (0, 0.42)], C['wood'], segs=8); m.ball(0.075, (0, 0, 0.45), C['cream'], (1, 1, 1.15), 10)
    m.done('stick', gloss, ao=0.0, shade=0.0)

    # ── 달팽이(바닥 가운데가 원점 · 머리는 +x · 키 0.42)
    m = Mk(); slug = lambda p: mix(C['slug2'], C['slug'], smooth(p.z / 0.16 + 0.2))
    m.ball(0.13, (0.02, 0, 0.09), slug, (2.7, 0.9, 0.7), 14); m.ball(0.11, (0.3, 0, 0.17), slug, (1.0, 0.95, 1.15), 12)
    sh = lambda p: mix(C['shell'], C['shell2'], 0.5 + 0.5 * math.sin(math.hypot(p.x + 0.06, p.z - 0.26) * 34))
    m.ball(0.2, (-0.06, 0, 0.26), sh, (1.0, 0.62, 1.0), 16)
    for sy in (-1, 1):
        m.lathe([(0.016, 0), (0.014, 0.16)], C['slug2'], (0.33, sy * 0.05, 0.25), 6, RY(18)); m.ball(0.035, Vector((0.33, sy * 0.05, 0.25)) + RY(18) @ Vector((0, 0, 0.17)), C['white'], segs=8)
        m.ball(0.017, Vector((0.33, sy * 0.05, 0.25)) + RY(18) @ Vector((0.028, 0, 0.175)), C['eye'], segs=6)
    m.done('snail', gloss, ground=0, ao=0.3, shade=0.05)

    # ── 등불(매달린 꼭지가 원점 · 아래로 0.5) · 세모 깃발(윗변 가운데가 원점 · 흰색 — 놀이가 물들인다)
    m = Mk(); m.lathe([(0.012, 0), (0.012, -0.08), (0.08, -0.09), (0.09, -0.12), (0.17, -0.2), (0.2, -0.3), (0.17, -0.4), (0.09, -0.47), (0.08, -0.5), (0, -0.5)], lambda p: C['gold2'] if (p.z > -0.125 or p.z < -0.465) else mix(C['lanternB'], C['lanternA'], smooth(1 - abs(p.z + 0.3) / 0.2)), segs=14)
    m.done('lantern', matte, ao=0.0, shade=0.0)
    m = Mk(); quad(m, [Vector((-0.17, 0, 0)), Vector((0.17, 0, 0)), Vector((0, 0, -0.36))], C['white']); m.done('flag', matte, ao=0.0, shade=0.0)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
