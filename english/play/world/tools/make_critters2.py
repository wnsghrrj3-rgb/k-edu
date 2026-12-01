"""고양이 · 강아지 · 부엉이 — 묶음 7-2(꼬마 탐정 마을 「누구 발자국일까?」)의 작은 동물 셋을 블렌더로 빚는다. 받아 온 모형 없음.
실행(화면 없이):  blender -b --python english/play/world/tools/make_critters2.py   → assets/cat.glb · assets/dog.glb · assets/owl.glb
오리 · 토끼(make_critters.py)와 한 식구다 — 같은 틀(Part · finish · face)을 그대로 쓰고, 두 발로 선 둥근 몸에 그 동물의 표지를 붙인다:
  고양이 = 세모 귀 · 길게 말린 꼬리 · 수염 · 이마 줄무늬 / 강아지 = 늘어진 귀 · 짧은 꼬리 · 큰 코 · 눈가 얼룩 / 부엉이 = 큰 눈 둘 · 귀깃 · 날개 · 가슴 깃 무늬
물체 이름(engine/critter.js 와의 약속 — 오리 · 토끼와 같다):
  고양이  body › head › (earL · earR · 눈들) · body › armL · armR · tail  /  footL · footR(몸 밖)
  강아지  body › head › (earL · earR · jaw(아래턱과 혀 — 짖을 때 열린다) · 눈들) · body › armL · armR · tail  /  footL · footR
  부엉이  body › head › (earL · earR(귀깃) · 눈들) · body › wingL · wingR · tail  /  footL · footR      부리는 머리에 붙어 있다(따로 움직이지 않는다)
좌표 · 크기: 발바닥 가운데가 원점 · 블렌더 z 위 · 앞 -y. 몸 0.5(고양이 귀 끝 0.57 · 강아지 0.5 · 부엉이 귀깃 0.55) — 오리 · 토끼와 같은 키.
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from make_critters import Part, finish, export, face, sst, V, ASSETS      # 빚는 틀은 오리 · 토끼의 것 그대로
from make_lab import mix, rgb

RX = lambda d: Matrix.Rotation(math.radians(d), 3, 'X'); RY = lambda d: Matrix.Rotation(math.radians(d), 3, 'Y'); RZ = lambda d: Matrix.Rotation(math.radians(d), 3, 'Z')
K = {k: rgb(v) for k, v in dict(
    # 고양이: 귤빛 줄무늬 · 크림 배와 주둥이
    cTop='#ffc068', cMid='#f7a548', cLow='#e88a30', cStripe='#d06a22', cream='#fff4de', earIn='#ffb3bf', nose='#ff8097', whisk='#fffdf6',
    # 강아지: 밝은 황갈색 · 흰 배와 주둥이 · 초콜릿 귀와 얼룩
    gTop='#f3c890', gMid='#e6b074', gLow='#d2965a', white='#fffaf0', choc='#8b5a3a', chocLo='#74472c', dnose='#2c1d18', tongue='#ff8097',
    # 부엉이: 밤색 깃 · 크림 얼굴과 가슴 · 주황 부리와 발
    oTop='#ab825e', oMid='#98724f', oLow='#7e5b3f', oFace='#fcebcc', oWing='#7c5739', oWingTip='#5e3f28', oMark='#b58b62', obeak='#ffad2a', ofoot='#f59a26', ofootLo='#d97c1c').items()}

def tube(part, pts, rad, col, segs=8):
    """점들을 따라가는 둥근 대롱(양 끝은 둥글게 막는다) — 꼬리. col(0~1 길이, 자리) → 색. 대롱은 y-z 평면에 눕는다(옆 축 = x)."""
    bm = part.m.bm; pts = [Vector(p) for p in pts]; n = len(pts); side = Vector((1, 0, 0)); rows = []
    tan = lambda i: (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
    for i, p in enumerate(pts):
        b = tan(i).cross(side).normalized(); row = []
        for j in range(segs):
            a = j / segs * math.tau; v = bm.verts.new(p + (side * math.cos(a) + b * math.sin(a)) * rad[i]); part.m.col[v] = col(i / (n - 1), v.co); row.append(v)
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for j in range(segs): bm.faces.new((a[j], a[(j + 1) % segs], b[(j + 1) % segs], b[j]))
    for row, i, sg in ((rows[0], 0, -1), (rows[-1], n - 1, 1)):
        tip = bm.verts.new(pts[i] + tan(i) * sg * rad[i] * 0.75); part.m.col[tip] = col(i / (n - 1), tip.co)
        for j in range(segs): bm.faces.new((row[j], row[(j + 1) % segs], tip))

def pear(n):                                             # 엉덩이가 넓은 배 모양 몸(토끼와 같은 꼴)
    k = 1 + 0.10 * sst(0.3, -0.7, n.z); n.x *= k; n.y *= k; n.y += 0.10 * sst(0.2, -0.8, n.z); return n
def cheeks(n): n.x *= 1 + 0.10 * sst(0.3, -0.6, n.z); n.y *= 1 + 0.03 * sst(0.2, -0.6, n.z); return n
def belly(c, p, col, cz=0.15, rx=0.10, rz=0.115, k=0.8): e = math.hypot(p.x / rx, (p.z - cz) / rz); return mix(c, col, k * (1 - sst(0.55, 1.0, e)) * sst(-0.02, -0.10, p.y))

def limbs(parts, skin, sock):
    """앞발(가슴 앞에 모은 짧은 팔 — 원점은 어깨) · 뒷발(땅에 붙은 둥근 발 — 몸 밖 물체 · 원점은 뒤꿈치). 끝은 양말 색."""
    for sx, n in ((1, 'L'), (-1, 'R')):
        arm = Part('arm' + n, (0.105 * sx, -0.070, 0.245), 'body')
        arm.ball((0.092 * sx, -0.122, 0.198), (0.034, 0.038, 0.056), lambda v, p: mix(sock, skin(p), sst(0.165, 0.205, p.z)), 10, 5, None, RX(-24) @ RY(-14 * sx)); parts.append(arm)
        def fw(v): v.x *= 0.80 + 0.20 * sst(0.6, -0.8, v.y); v.z = max(v.z, -0.92); return v
        ft = Part('foot' + n, (0.086 * sx, 0.015, 0.042), None)
        ft.ball((0.088 * sx, -0.056, 0.032), (0.048, 0.080, 0.034), lambda v, p: mix(sock * 0.93, sock, sst(-0.6, 0.6, v.z)), 10, 5, fw, RZ(-10 * sx)); parts.append(ft)

# ───────────────────────── 고양이 ─────────────────────────
def build_cat():
    bpy.ops.wm.read_factory_settings(use_empty=True); parts = []; H = 0.57
    skin = lambda p: mix(K['cLow'], K['cMid'], sst(0.0, 0.22, p.z)) if p.z < 0.22 else mix(K['cMid'], K['cTop'], sst(0.22, 0.5, p.z))
    # 몸: 귤빛 · 크림 배 · 등과 옆구리에 가로 줄무늬
    def bcol(n, p):
        c = mix(skin(p), K['cStripe'], 0.8 * sst(0.45, 0.85, math.sin(p.z * 66 + 0.9)) * sst(-0.02, 0.07, p.y) * sst(0.03, 0.08, p.z)); return belly(c, p, K['cream'])
    body = Part('body', (0, 0.02, 0.06)); body.ball((0, 0.02, 0.156), (0.142, 0.150, 0.150), bcol, 24, 14, pear); parts.append(body)
    # 머리: 볼이 넓은 둥근 머리 · 이마에 줄 셋 · 크림 주둥이 둘 · 분홍 코 · 수염
    hc = V(0, -0.036, 0.378)
    def hcol(n, p):
        c = skin(p); b = max(1 - sst(0.007, 0.018, abs(p.x - cx)) for cx in (-0.044, 0.0, 0.044))
        c = mix(c, K['cStripe'], 0.85 * b * sst(0.40, 0.62, n.z) * sst(0.50, -0.05, n.y))
        for sx in (1, -1): c = mix(c, K['cStripe'], 0.7 * sst(0.5, 0.9, math.sin(p.z * 120 + 1.2)) * sst(0.80, 0.93, n.x * sx) * sst(-0.5, -0.2, n.z) * sst(0.35, 0.0, n.z))   # 볼 옆 줄
        e = math.hypot(p.x / 0.080, (p.z - 0.330) / 0.050); return mix(c, K['cream'], 0.85 * (1 - sst(0.6, 1.0, e)) * sst(-0.06, -0.12, p.y))
    head = Part('head', (0, -0.012, 0.275), 'body'); head.ball(hc, (0.152, 0.136, 0.126), hcol, 28, 14, cheeks); tree = head.bvh()
    for sx in (1, -1): head.ball((0.025 * sx, -0.163, 0.338), (0.031, 0.024, 0.025), K['cream'], 10, 6)                               # 주둥이 둘
    head.ball((0, -0.184, 0.357), (0.0145, 0.010, 0.0105), K['nose'], 8, 4, lambda n: Vector((n.x * (1 - 0.45 * sst(0.2, -1, n.z)), n.y, n.z)))   # 코(아래가 좁은 세모)
    for sx in (1, -1):                                                                                                                # 수염: 주둥이에서 옆으로 뻗은 가는 뿔 둘씩
        for dz in (0.20, -0.10):
            d = Vector((sx, -0.22, dz)).normalized(); head.m.lathe([(0.0058, 0.0), (0.0042, 0.05), (0.0, 0.092)], K['whisk'], (0.043 * sx, -0.166, 0.337 + dz * 0.02), 5, d.to_track_quat('Z', 'Y').to_matrix())
    parts.append(head)
    face(parts, head, hc, tree, (0.47, -0.84, 0.26), 0.050, 0.50, 0.20, (0.74, -0.62, -0.24), skin)
    # 귀: 세모 — 앞쪽이 분홍. 원점은 귀 뿌리
    for sx, n in ((1, 'L'), (-1, 'R')):
        base = V(0.088 * sx, -0.012, 0.466); rot = RY(20 * sx) @ RX(5)
        def ew(v): k = 1 - 0.86 * sst(-0.55, 1.0, v.z); v.x *= k; v.y *= k; return v
        def ecol(v, p): return mix(mix(K['cMid'], K['cTop'], sst(-1, 0.3, v.z)), K['earIn'], 0.92 * sst(-0.25, -0.7, v.y) * sst(0.80, 0.25, v.z) * sst(-0.95, -0.45, v.z) * sst(0.75, 0.45, abs(v.x)))
        ear = Part('ear' + n, base, 'head'); ear.ball(base + rot @ V(0, 0, 0.040), (0.060, 0.028, 0.074), ecol, 12, 8, ew, rot); parts.append(ear)
    # 꼬리: 엉덩이에서 뒤로 나와 위로 말려 올라간다 · 고리 줄무늬 · 끝은 크림
    N = 13; pts = []; rad = []
    for i in range(N + 1):
        s = i / N; pts.append((0, 0.125 + 0.150 * math.sin(s * 2.55), 0.088 + 0.310 * s ** 1.25)); rad.append(mix(0.030, 0.023, s))
    tail = Part('tail', (0, 0.135, 0.090), 'body'); tube(tail, pts, rad, lambda s, p: K['cream'] if s > 0.86 else mix(K['cMid'], K['cStripe'], 0.8 * sst(0.3, 0.8, math.sin(s * 30 - 1.0))), 10); parts.append(tail)
    limbs(parts, skin, K['cream'])
    tris = finish(parts, H, shade=0.10, aok=0.85); size = export(os.path.join(ASSETS, 'cat.glb')); print('CRITTER cat tris', tris, 'bytes', size, 'objects', len(parts))

# ───────────────────────── 강아지 ─────────────────────────
def build_dog():
    bpy.ops.wm.read_factory_settings(use_empty=True); parts = []; H = 0.5
    skin = lambda p: mix(K['gLow'], K['gMid'], sst(0.0, 0.22, p.z)) if p.z < 0.22 else mix(K['gMid'], K['gTop'], sst(0.22, 0.5, p.z))
    # 몸: 황갈색 · 흰 배 · 등에 초콜릿 얼룩 하나
    def bcol(n, p):
        e = math.hypot((p.x + 0.045) / 0.085, (p.z - 0.215) / 0.070); c = mix(skin(p), K['choc'], 0.92 * (1 - sst(0.75, 1.0, e)) * sst(0.04, 0.09, p.y)); return belly(c, p, K['white'], 0.15, 0.105, 0.12, 0.9)
    body = Part('body', (0, 0.02, 0.06)); body.ball((0, 0.02, 0.156), (0.150, 0.155, 0.150), bcol, 24, 14, pear); parts.append(body)
    # 머리: 둥근 머리 · 한쪽 눈가에 초콜릿 얼룩 · 이마에 흰 줄 · 흰 주둥이 · 큰 검은 코
    hc = V(0, -0.036, 0.376); eL = Vector((0.47, -0.84, 0.26)).normalized()
    def hcol(n, p):
        c = skin(p); d = Vector((p.x - hc.x, p.y - hc.y, p.z - hc.z)); d = Vector((d.x / 0.152, d.y / 0.138, d.z / 0.126)).normalized()
        c = mix(c, K['choc'], 0.92 * sst(0.56, 0.68, d.dot(eL)) * sst(-0.22, -0.04, d.z))
        c = mix(c, K['white'], 0.9 * (1 - sst(0.012, 0.030, abs(p.x))) * sst(-0.02, -0.07, p.y) * sst(0.47, 0.42, p.z))
        e = math.hypot(p.x / 0.090, (p.z - 0.330) / 0.058); return mix(c, K['white'], 0.9 * (1 - sst(0.6, 1.0, e)) * sst(-0.06, -0.12, p.y))
    head = Part('head', (0, -0.012, 0.275), 'body'); head.ball(hc, (0.152, 0.138, 0.126), hcol, 28, 14, cheeks); tree = head.bvh()
    head.ball((0, -0.160, 0.337), (0.070, 0.052, 0.046), K['white'], 14, 8)                                                       # 주둥이
    head.ball((0, -0.209, 0.360), (0.029, 0.019, 0.021), lambda n, p: mix(K['dnose'], K['dnose'] * 2.6, sst(0.5, 0.95, n.z) * sst(0.3, -0.5, n.y)), 10, 6)   # 큰 코(위에 빛)
    parts.append(head)
    face(parts, head, hc, tree, (0.47, -0.84, 0.26), 0.050, 0.50, 0.20, (0.74, -0.62, -0.24), skin)
    # 아래턱과 혀: 원점은 턱 뒤 — 짖을 때 · 헐떡일 때 아래로 열린다. 닫혀 있을 때는 혀끝만 살짝 보인다
    jaw = Part('jaw', (0, -0.125, 0.306), 'head'); jaw.ball((0, -0.166, 0.298), (0.042, 0.040, 0.016), K['white'], 10, 5)
    jaw.ball((0, -0.181, 0.307), (0.021, 0.031, 0.0085), K['tongue'], 8, 4); parts.append(jaw)
    # 귀: 머리 옆으로 늘어진 초콜릿 귀. 원점은 귀 뿌리(위) — 끝이 아래로 처진다
    for sx, n in ((1, 'L'), (-1, 'R')):
        rot = RY(-15 * sx) @ RX(-4)
        def ew(v): k = 0.62 + 0.38 * sst(0.9, -0.5, v.z); v.x *= k; v.y *= k; return v
        ear = Part('ear' + n, (0.118 * sx, -0.012, 0.455), 'head'); ear.ball((0.156 * sx, -0.018, 0.374), (0.031, 0.056, 0.092), lambda v, p: mix(K['chocLo'], K['choc'], sst(-1.0, 0.4, v.z)), 12, 8, ew, rot); parts.append(ear)
    # 꼬리: 위로 선 짧은 꼬리 · 끝이 희다
    pts = [(0, 0.150, 0.165), (0, 0.192, 0.200), (0, 0.222, 0.248), (0, 0.232, 0.292)]; rad = [0.030, 0.027, 0.022, 0.016]
    tail = Part('tail', (0, 0.150, 0.165), 'body'); tube(tail, pts, rad, lambda s, p: mix(K['gMid'], K['white'], sst(0.5, 0.8, s)), 10); parts.append(tail)
    limbs(parts, skin, K['white'])
    tris = finish(parts, H, shade=0.10, aok=0.85); size = export(os.path.join(ASSETS, 'dog.glb')); print('CRITTER dog tris', tris, 'bytes', size, 'objects', len(parts))

# ───────────────────────── 부엉이 ─────────────────────────
def build_owl():
    bpy.ops.wm.read_factory_settings(use_empty=True); parts = []; H = 0.55
    skin = lambda p: mix(K['oLow'], K['oMid'], sst(0.0, 0.22, p.z)) if p.z < 0.22 else mix(K['oMid'], K['oTop'], sst(0.22, 0.5, p.z))
    # 몸: 통통한 달걀 · 크림 가슴에 깃 무늬(작은 초승달 여럿)
    bc = V(0, 0.01, 0.166)
    body = Part('body', (0, 0.01, 0.06)); body.ball(bc, (0.165, 0.155, 0.166), lambda n, p: belly(skin(p), p, K['oFace'], 0.15, 0.118, 0.125, 0.92), 24, 14, lambda n: Vector((n.x * (1 + 0.06 * sst(0.3, -0.7, n.z)), n.y, n.z)))
    btree = body.bvh()
    for row, (z, xs) in enumerate(((0.215, (-0.045, 0.0, 0.045)), (0.165, (-0.068, -0.023, 0.023, 0.068)), (0.115, (-0.045, 0.0, 0.045)))):
        for x in xs:
            hit = btree.ray_cast(Vector((x, -0.6, z)), Vector((0, 1, 0)), 2.0)
            if hit[0] is not None: body.ball(hit[0] + Vector((0, 0.003, 0)), (0.017, 0.007, 0.011), K['oMark'], 8, 4, lambda n: Vector((n.x, n.y, n.z - 0.9 * (1 - n.x * n.x))))   # 아래로 휜 초승달
    parts.append(body)
    # 머리: 옆으로 넓은 머리 · 눈 둘레의 크림 얼굴 판(안경 꼴) · 큰 눈 · 작은 주황 부리
    hc = V(0, -0.014, 0.385); eyeD = (0.48, -0.85, 0.20); es = [Vector((eyeD[0] * sx, eyeD[1], eyeD[2])).normalized() for sx in (1, -1)]
    def hcol(n, p):
        d = Vector(((p.x - hc.x) / 0.172, (p.y - hc.y) / 0.140, (p.z - hc.z) / 0.126)).normalized(); m = max(sst(0.66, 0.76, d.dot(e)) for e in es)
        c = mix(skin(p), K['oLow'], 0.5 * max(sst(0.58, 0.66, d.dot(e)) for e in es)); return mix(c, K['oFace'], 0.95 * m)                    # 판 가장자리는 짙은 테
    head = Part('head', (0, 0.0, 0.285), 'body'); head.ball(hc, (0.172, 0.140, 0.126), hcol, 32, 16, lambda n: Vector((n.x * (1 + 0.06 * sst(0.3, -0.6, n.z)), n.y, n.z))); tree = head.bvh()
    head.ball((0, -0.160, 0.356), (0.021, 0.024, 0.032), lambda n, p: mix(K['obeak'] * 0.86, K['obeak'], sst(-1, 0.5, n.z)), 8, 6, lambda n: Vector((n.x * (1 - 0.75 * sst(0.3, -1, n.z)), n.y * (1 - 0.5 * sst(0.3, -1, n.z)) - 0.25 * sst(0.2, -1, n.z), n.z)))   # 부리(아래로 뾰족)
    parts.append(head)
    face(parts, head, hc, tree, eyeD, 0.066, 0.50, 0.14, (0.80, -0.56, -0.36), lambda p: K['oFace'] if abs(p.x) < 0.15 and p.y < -0.06 else skin(p), (0.026, 0.018))
    # 귀깃: 머리 위 양 끝의 뾰족한 깃. 원점은 뿌리
    for sx, n in ((1, 'L'), (-1, 'R')):
        base = V(0.112 * sx, -0.010, 0.470); rot = RY(30 * sx) @ RX(8)
        def ew(v): k = 1 - 0.88 * sst(-0.5, 1.0, v.z); v.x *= k; v.y *= k; return v
        ear = Part('ear' + n, base, 'head'); ear.ball(base + rot @ V(0, 0, 0.030), (0.040, 0.026, 0.062), lambda v, p: mix(K['oTop'], K['oWingTip'], sst(0.0, 0.9, v.z)), 10, 6, ew, rot); parts.append(ear)
    # 날개: 옆구리를 덮은 큰 깃 — 끝이 아래 · 뒤로 뾰족하다. 원점은 어깨
    for sx, n in ((1, 'L'), (-1, 'R')):
        def ww(v, sx=sx): b = sst(0.3, -1.0, v.z); v.x *= 1 - 0.35 * b; v.y *= 1 - 0.50 * b; v.y += 0.30 * b * b; v.x += sx * 0.15 * (1 - v.z * v.z); return v
        w = Part('wing' + n, (0.150 * sx, -0.005, 0.268), 'body'); w.ball((0.168 * sx, 0.018, 0.172), (0.038, 0.098, 0.112), lambda v, p: mix(K['oWingTip'], K['oWing'], sst(-0.9, 0.3, v.z)), 12, 8, ww); parts.append(w)
    # 꽁지: 엉덩이 뒤 아래의 납작한 깃
    tail = Part('tail', (0, 0.135, 0.095), 'body'); tail.ball((0, 0.178, 0.070), (0.062, 0.050, 0.026), lambda n, p: mix(K['oWing'], K['oWingTip'], sst(-0.2, 1.0, n.y)), 10, 5, None, RX(-20)); parts.append(tail)
    # 발: 주황 발가락 셋 — 몸 밖 물체(나뭇가지를 쥔 듯 앞으로 나온다)
    for sx, n in ((1, 'L'), (-1, 'R')):
        ft = Part('foot' + n, (0.062 * sx, -0.020, 0.040), None, 'horn', ao=0.45)
        for a in (-24, 0, 24):
            r = RZ(a - 6 * sx); ft.ball(V(0.062 * sx, -0.058, 0.0145) + r @ V(0, -0.040, 0), (0.0155, 0.042, 0.0145), lambda v, p: mix(K['ofootLo'], K['ofoot'], sst(-0.3, 0.8, v.z)), 8, 4, None, r)
        parts.append(ft)
    tris = finish(parts, H, shade=0.10, aok=0.9); size = export(os.path.join(ASSETS, 'owl.glb')); print('CRITTER owl tris', tris, 'bytes', size, 'objects', len(parts))

if __name__ == '__main__':
    only = [a for a in sys.argv[sys.argv.index('--') + 1:]] if '--' in sys.argv else []
    for name, f in (('cat', build_cat), ('dog', build_dog), ('owl', build_owl)):
        if not only or name in only: f()
