"""소 · 닭 · 돼지 — 헛간 무도회(B2)와 철길(T1)의 농장 동물 셋을 블렌더로 빚는다. 받아 온 모형 없음.
실행(화면 없이):  blender -b --python english/play/world/tools/make_barnyard.py   → assets/cow.glb · assets/chicken.glb · assets/pig.glb
(한 마리만:  … make_barnyard.py -- cow)
솜씨는 오리 · 토끼(make_critters.py)와 한 식구: 두 발로 선 둥근 덩어리 + 그 동물의 표지
  소 = 뿔 · 얼룩 · 분홍 코(주둥이) · 술 달린 꼬리 / 닭 = 빨간 볏 · 노란 부리 · 날개 · 꽁지깃 / 돼지 = 납작한 코 · 접힌 귀 · 돌돌 꼬리
빚는 틀(Part · finish · face · export)은 make_critters.py 것을 그대로 가져다 쓴다 — 눈 · 볼 · 틈새 그늘이 오리 · 토끼와 같다.
뼈대는 없다. 물체 이름이 약속이다(engine/critter.js 가 돌린다 · 없는 조각은 그냥 안 움직인다):
  소    body › head › (jaw · earL · earR · 눈들) · body › armL · armR · tail  /  footL · footR(몸 밖)      뿔 · 주둥이는 head 에 붙은 살
  닭    body › head › (beak · jaw · 눈들) · body › wingL · wingR · tail  /  footL · footR                볏 · 턱볏은 head 에 붙은 살
  돼지  body › head › (jaw · earL · earR · 눈들) · body › armL · armR · tail  /  footL · footR          코는 head 에 붙은 살
좌표: 블렌더 z 위 · 앞 -y · 왼쪽 +x → 내보내면 y 위 · 앞 +z. 발바닥 가운데가 원점. 고고의 키 1.05 에 견주어 소 0.74(뿔 끝 0.80) · 돼지 0.60 · 닭 0.50(볏 끝 0.56).
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix, Quaternion

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from make_lab import mix, rgb
from make_critters import Part, finish, export, face, sst, V, ASSETS, C as CC      # 오리 · 토끼를 빚은 틀

C = dict(CC); C.update({k: rgb(v) for k, v in dict(
    # 소: 크림 흰색 · 짙은 밤색 얼룩 · 분홍 주둥이
    wTop='#fffaf2', wMid='#fbf0e2', wLow='#eedcc6', spot='#54403a', muz='#ffb7ad', muzLo='#f79a94', nostril='#d9727a', horn='#f6e6bd', hornTip='#e2c48a', hoof='#6a4c40', hoofLo='#4e3830', udder='#ffc2c2', cowEar='#ffb3b0', tuft='#4a3832',
    # 닭: 흰 깃 · 빨간 볏 · 노란 부리와 발
    cTop='#fffdf7', cMid='#fbf1e3', cLow='#edd9bf', cBelly='#ffffff', cWing='#f6e6cf', cWingTip='#e3bf93', comb='#f2483f', combLo='#d2332f', cBeak='#ffb52e', cBeakHi='#ffcf5e', cBeakLo='#ee9520', cFoot='#f7992b', cFootLo='#dc7a1e',
    # 돼지: 복숭아 분홍 · 짙은 분홍 코
    pTop='#ffc9cc', pMid='#ffb3bd', pLow='#f296a8', pBelly='#ffdcdc', snout='#ff93a6', snoutLo='#f27c93', pNostril='#b84e68', pHoof='#b9647c', pEarIn='#ff93a6', pTail='#f58fa4').items()})
RX = lambda d: Matrix.Rotation(math.radians(d), 3, 'X')
RY = lambda d: Matrix.Rotation(math.radians(d), 3, 'Y')
RZ = lambda d: Matrix.Rotation(math.radians(d), 3, 'Z')

def tube(part, pts, rad, col, segs=8):
    """점들을 따라가는 둥근 대롱(양 끝은 한 점으로 막는다) — 꼬리 · 다리. rad · col 은 값이거나 (0~1 자리) → 값."""
    bm = part.m.bm; pts = [Vector(p) for p in pts]; n = len(pts); rows = []
    tan = [((pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()) for i in range(n)]
    up = Vector((1, 0, 0)) if abs(tan[0].x) < 0.9 else Vector((0, 0, 1)); nx = tan[0].cross(up).normalized()
    for i in range(n):
        t = i / (n - 1); nx = (nx - tan[i] * nx.dot(tan[i])).normalized(); ny = tan[i].cross(nx)      # 틀을 이어 옮긴다(꼬이지 않게)
        r = rad(t) if callable(rad) else rad; c = col(t) if callable(col) else col; row = []
        for j in range(segs):
            a = j / segs * math.tau; v = bm.verts.new(pts[i] + (nx * math.cos(a) + ny * math.sin(a)) * r); part.m.col[v] = c; row.append(v)
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for j in range(segs): bm.faces.new((a[j], a[(j + 1) % segs], b[(j + 1) % segs], b[j]))
    for row, p, d, t in ((rows[0], pts[0], -tan[0], 0.0), (rows[-1], pts[-1], tan[-1], 1.0)):
        r = rad(t) if callable(rad) else rad; v = bm.verts.new(p + d * r * 0.7); part.m.col[v] = col(t) if callable(col) else col
        for j in range(segs): bm.faces.new((row[j], row[(j + 1) % segs], v))

class Patch:
    """얼룩 한 점: 몸 겉에 딱 붙인 얇은 살(가장자리가 또렷하다 — 꼭짓점 색으로 칠하면 계단이 진다). 가운데 c 에서 d 쪽 겉에, 반지름 r(가로 · 세로), 울퉁불퉁한 테두리(ph)."""
    def __init__(s, c, d, r, ph=0.0):
        s.c, s.d, s.r, s.ph = Vector(c), Vector(d).normalized(), r, ph
        s.t1 = s.d.cross(Vector((0, 0, 1))).normalized(); s.t2 = s.d.cross(s.t1).normalized(); s.o = None
    def edge(s, a): return 1 + 0.16 * math.sin(2 * a + s.ph) + 0.10 * math.sin(3 * a + 2.1 * s.ph) + 0.05 * math.sin(5 * a + s.ph)
    def put(s, part, tree, col, lift=0.004, segs=16, rings=3):
        def on(p):
            hit = tree.ray_cast(p + s.d * 0.4, -s.d, 1.0); return (hit[0] + hit[1] * lift) if hit[0] is not None else p
        s.o = tree.ray_cast(s.c + s.d * 0.4, -s.d, 1.0)[0]; rows = []
        for k in range(rings + 1):
            f = k / rings; rows.append([on(s.o + (s.t1 * math.cos(a) * s.r[0] + s.t2 * math.sin(a) * s.r[1]) * (f * s.edge(a))) for a in (j / segs * math.tau for j in range(segs + 1))])
        part.sheet(rows, [[col] * (segs + 1)] * (rings + 1), s.d, noao=False)
    def has(s, p):
        v = Vector(p) - s.o; x = v.dot(s.t1) / s.r[0]; y = v.dot(s.t2) / s.r[1]; return v.dot(s.d) > -0.09 and math.hypot(x, y) < s.edge(math.atan2(y, x))

# ───────────────────────── 소 ─────────────────────────
def build_cow():
    bpy.ops.wm.read_factory_settings(use_empty=True); parts = []; H = 0.74
    base = lambda p: mix(C['wLow'], C['wMid'], sst(0.02, 0.26, p.z)) if p.z < 0.26 else mix(C['wMid'], C['wTop'], sst(0.26, 0.6, p.z))
    bc = V(0, 0.02, 0.238); hc = V(0, -0.045, 0.548)
    BS = [Patch(bc, (0.75, 0.45, 0.42), (0.105, 0.088), 0.4), Patch(bc, (-0.70, 0.60, -0.22), (0.092, 0.080), 2.0), Patch(bc, (-0.92, -0.22, 0.50), (0.056, 0.050), 3.3), Patch(bc, (0.32, 0.90, -0.38), (0.066, 0.058), 4.6), Patch(bc, (0.86, -0.34, -0.50), (0.050, 0.044), 5.5)]
    HS = [Patch(hc, (0.60, -0.62, 0.52), (0.088, 0.078), 1.1), Patch(hc, (-0.58, 0.62, 0.52), (0.092, 0.080), 2.9)]
    bskin = base; hskin = lambda p: C['spot'] if any(q.has(p) for q in HS) else base(p)
    # 몸: 아래가 넓은 통통한 배 · 얼룩 · 배 아래 분홍 젖
    def bw(n): k = 1 + 0.10 * sst(0.3, -0.7, n.z); n.x *= k; n.y *= k; n.y += 0.06 * sst(0.2, -0.8, n.z); return n
    body = Part('body', (0, 0.02, 0.09)); body.ball(bc, (0.205, 0.200, 0.190), lambda n, p: bskin(p), 22, 11, bw); btree = body.bvh()
    for q in BS: q.put(body, btree, C['spot'])
    parts.append(body)
    # 머리: 볼이 넓은 둥근 머리 + 큼직한 분홍 주둥이(콧구멍 둘) + 뿔 둘
    def hw(n): n.x *= 1 + 0.09 * sst(0.3, -0.6, n.z); n.y *= 1 + 0.03 * sst(0.2, -0.6, n.z); return n
    head = Part('head', (0, -0.015, 0.405), 'body'); head.ball(hc, (0.185, 0.165, 0.155), lambda n, p: base(p), 22, 11, hw); tree = head.bvh()
    for q in HS: q.put(head, tree, C['spot'])
    tree = head.bvh()                                                                                                                 # 눈 · 볼은 얼룩 위에 얹는다
    head.ball((0, -0.176, 0.492), (0.122, 0.070, 0.074), lambda n, p: mix(C['muzLo'], C['muz'], sst(-0.7, 0.5, n.z)), 16, 8)                      # 주둥이
    for sx in (1, -1): head.ball((0.045 * sx, -0.240, 0.508), (0.017, 0.009, 0.012), C['nostril'], 8, 4, None, RZ(-18 * sx))             # 콧구멍
    for sx in (1, -1):                                                                                                                # 뿔: 바깥 · 위로 굽은 작은 원뿔
        rot = RY(26 * sx) @ RX(4)
        def cw(n): k = 1 - 0.72 * sst(-0.6, 1.0, n.z); n.x = n.x * k + 0.55 * sst(-0.2, 1.0, n.z) ** 2 * (-sx); n.y *= k; return n
        head.ball(V(0.092 * sx, -0.022, 0.690) + rot @ V(0, 0, 0.036), (0.030, 0.028, 0.066), lambda n, p: mix(C['horn'], C['hornTip'], sst(0.1, 0.9, n.z)), 8, 6, cw, rot)
    parts.append(head)
    face(parts, head, hc, tree, (0.47, -0.80, 0.44), 0.051, 0.50, 0.20, (0.84, -0.50, -0.06), hskin, (0.032, 0.022))
    for p in parts:                                                                                                                   # 얼룩 위의 눈(왼쪽)은 감은 금 · 웃는 금이 짙으면 안 보인다 → 밝은 금으로
        if p.name in ('shutL', 'joyL'):
            for v in p.m.bm.verts: p.m.col[v] = C['wTop']
    # 아래턱(입): 주둥이 밑에 살짝 나온 입술 — "음매" 할 때 열린다
    jaw = Part('jaw', (0, -0.150, 0.452), 'head', ao=0.4); jaw.ball((0, -0.190, 0.440), (0.074, 0.050, 0.027), lambda n, p: mix(C['nostril'], C['muzLo'], sst(-0.9, 0.3, n.z)), 12, 6); parts.append(jaw)
    # 귀: 옆으로 누운 잎 모양(앞이 분홍) · 원점은 귀 뿌리
    for sx, n in ((1, 'L'), (-1, 'R')):
        base_p = V(0.158 * sx, -0.012, 0.622); rot = RY(10 * sx) @ RZ(10 * sx); fur = base(base_p) if sx > 0 else C['spot']                        # 오른 귀는 얼룩 귀
        def ew(v, sx=sx): u = v.x * sx; k = (0.42 + 0.58 * sst(-1.0, -0.25, u)) * (1 - 0.72 * sst(0.05, 1.0, u) ** 1.6); v.z *= k; v.y *= 0.75 + 0.25 * k; return v
        def ecol(v, p, sx=sx, fur=fur): return mix(fur, C['cowEar'], 0.85 * sst(-0.2, -0.8, v.y) * sst(0.9, 0.45, abs(v.x)))
        ear = Part('ear' + n, base_p, 'head'); ear.ball(base_p + rot @ V(0.064 * sx, 0, 0), (0.080, 0.022, 0.052), ecol, 12, 6, ew, rot); parts.append(ear)
    # 앞발: 짧은 팔 끝에 발굽
    for sx, n in ((1, 'L'), (-1, 'R')):
        acol = lambda v, p: mix(mix(C['hoofLo'], C['hoof'], sst(-1.0, -0.6, v.z)), bskin(p), sst(-0.52, -0.40, v.z))
        arm = Part('arm' + n, (0.165 * sx, -0.065, 0.335), 'body'); arm.ball((0.168 * sx, -0.125, 0.268), (0.044, 0.046, 0.074), acol, 12, 8, None, RX(-26) @ RY(-10 * sx)); parts.append(arm)
    # 꼬리: 가는 줄 끝에 짙은 술
    tail = Part('tail', (0, 0.205, 0.262), 'body'); tube(tail, [(0, 0.195, 0.262), (0, 0.250, 0.262), (0, 0.292, 0.232), (0, 0.306, 0.185), (0, 0.304, 0.140)], 0.0125, lambda t: base(V(0, 0, 0.3)), 7)
    tail.ball((0, 0.302, 0.108), (0.030, 0.030, 0.044), C['tuft'], 8, 5, lambda n: Vector((n.x * (1 - 0.45 * sst(0.0, -1.0, n.z)), n.y * (1 - 0.45 * sst(0.0, -1.0, n.z)), n.z))); parts.append(tail)
    # 뒷발: 통통한 다리 + 짙은 발굽 · 원점은 엉덩이(몸 밖 물체)
    for sx, n in ((1, 'L'), (-1, 'R')):
        def fw(v): v.z = max(v.z, -0.90); k = 1 + 0.10 * sst(0.2, -0.8, v.z); v.x *= k; v.y *= k; return v
        fcol = lambda v, p: mix(mix(C['hoofLo'], C['hoof'], sst(0.0, 0.035, p.z)), base(V(0, 0, 0.12)), sst(0.040, 0.052, p.z))
        ft = Part('foot' + n, (0.098 * sx, 0.015, 0.095), None); ft.ball((0.100 * sx, -0.022, 0.060), (0.070, 0.086, 0.066), fcol, 14, 10, fw, RZ(-8 * sx)); parts.append(ft)
    tris = finish(parts, H, shade=0.09, aok=0.8); size = export(os.path.join(ASSETS, 'cow.glb')); print('CRITTER cow tris', tris, 'bytes', size, 'objects', len(parts))

# ───────────────────────── 닭 ─────────────────────────
def build_chicken():
    bpy.ops.wm.read_factory_settings(use_empty=True); parts = []; H = 0.5
    skin = lambda p: mix(C['cLow'], C['cMid'], sst(0.0, 0.2, p.z)) if p.z < 0.2 else mix(C['cMid'], C['cTop'], sst(0.2, 0.48, p.z))
    # 몸: 가슴이 통통하고 꽁무니가 들린 달걀
    def bw(n): back = sst(0.0, 1.0, n.y); n.z += 0.36 * back * back; n.x *= 1 - 0.30 * back * back; n.y *= 1 + 0.06 * back; n.z += 0.08 * sst(0.0, 1.0, -n.y); return n
    def bcol(n, p): c = skin(p); e = math.hypot(p.x / 0.105, (p.z - 0.135) / 0.105); return mix(c, C['cBelly'], 0.7 * (1 - sst(0.55, 1.0, e)) * sst(-0.02, -0.10, p.y))
    body = Part('body', (0, 0.01, 0.07)); body.ball((0, 0.025, 0.172), (0.158, 0.178, 0.146), bcol, 20, 10, bw); parts.append(body)
    # 머리 + 볏(빨간 봉우리 셋) + 턱볏(부리 밑 빨간 방울 둘)
    hc = V(0, -0.058, 0.378)
    def hw(n): n.x *= 1 + 0.06 * sst(0.35, -0.55, n.z); n.y *= 1 + 0.04 * sst(0.2, -0.6, n.z); return n
    head = Part('head', (0, -0.03, 0.282), 'body'); head.ball(hc, (0.128, 0.122, 0.118), lambda n, p: skin(p), 20, 10, hw); tree = head.bvh()
    ccol = lambda n, p: mix(C['combLo'], C['comb'], sst(-0.6, 0.5, n.z))
    for (y, z), r, tilt in (((-0.118, 0.482), (0.026, 0.030, 0.034), 26), ((-0.066, 0.510), (0.030, 0.036, 0.046), 6), ((-0.010, 0.496), (0.026, 0.032, 0.036), -24)):
        head.ball((0, y, z), r, ccol, 8, 6, lambda n: Vector((n.x * (1 - 0.35 * sst(-0.2, 1, n.z)), n.y * (1 - 0.30 * sst(0.0, 1, n.z)), n.z)), RX(tilt))
    for sx in (1, -1): head.ball((0.017 * sx, -0.158, 0.300), (0.0145, 0.013, 0.027), ccol, 8, 5, lambda n: Vector((n.x * (1 - 0.4 * sst(0.0, 1, n.z)), n.y * (1 - 0.4 * sst(0.0, 1, n.z)), n.z)))
    parts.append(head)
    face(parts, head, hc, tree, (0.50, -0.82, 0.30), 0.045, 0.50, 0.20, (0.74, -0.64, -0.22), skin, (0.027, 0.019))
    # 부리: 짧고 뾰족한 노란 세모(윗부리 · 아랫부리 — 아랫부리가 열린다)
    def kw(n): t = sst(0.3, -1.0, n.y); k = 1 - 0.78 * t; n.x *= k; n.z = n.z * k - 0.22 * t; return n
    beak = Part('beak', (0, -0.160, 0.352), 'head', 'horn', ao=0.4); beak.ball((0, -0.186, 0.357), (0.040, 0.050, 0.024), lambda n, p: mix(C['cBeak'], C['cBeakHi'], sst(-0.2, 1.0, n.z)), 10, 6, kw); parts.append(beak)
    def jw(n): t = sst(0.3, -1.0, n.y); k = 1 - 0.75 * t; n.x *= k; n.z *= k; return n
    jaw = Part('jaw', (0, -0.158, 0.345), 'head', 'horn', ao=0.4); jaw.ball((0, -0.180, 0.340), (0.031, 0.038, 0.013), lambda n, p: mix(C['cBeakLo'], C['cBeak'], sst(-1.0, 0.6, n.z)), 8, 5, jw); parts.append(jaw)
    # 날개: 옆구리의 물방울 — 끝이 뒤 · 위로 뾰족하고 끝동이 누렇다
    for sx, n in ((1, 'L'), (-1, 'R')):
        def ww(v, sx=sx): b = sst(-0.4, 1.0, v.y); v.z *= 1 - 0.42 * b; v.z += 0.30 * b * b; v.x *= 1 - 0.15 * b; v.x += sx * 0.22 * (1 - v.y * v.y); return v
        w = Part('wing' + n, (0.130 * sx, -0.045, 0.238), 'body'); w.ball((0.140 * sx, 0.035, 0.182), (0.045, 0.112, 0.070), lambda v, p: mix(C['cWing'], C['cWingTip'], sst(0.15, 1.0, v.y)), 12, 6, ww); parts.append(w)
    # 꽁지깃: 위로 솟은 깃 셋(가운데가 길다)
    tail = Part('tail', (0, 0.168, 0.235), 'body'); fw_ = lambda n: Vector((n.x * (1 - 0.5 * sst(-0.2, 1, n.z)), n.y * (1 - 0.4 * sst(-0.2, 1, n.z)), n.z))
    for x, r, rot in ((0.0, (0.040, 0.046, 0.098), RX(-34)), (0.046, (0.034, 0.040, 0.080), RX(-42) @ RY(24)), (-0.046, (0.034, 0.040, 0.080), RX(-42) @ RY(-24))):
        tail.ball(V(x * 0.6, 0.176, 0.240) + rot @ V(0, 0, r[2] * 0.82), r, lambda n, p: mix(C['cMid'], C['cWingTip'], 0.75 * sst(0.2, 1.0, n.z)), 8, 6, fw_, rot)
    parts.append(tail)
    # 발: 가는 다리 + 발가락 셋(앞) · 하나(뒤) · 원점은 엉덩이(몸 밖 물체)
    for sx, n in ((1, 'L'), (-1, 'R')):
        ft = Part('foot' + n, (0.062 * sx, 0.018, 0.078), None, 'horn', ao=0.45); bx = 0.064 * sx
        ft.m.lathe([(0, 0.006), (0.013, 0.008), (0.012, 0.105), (0, 0.110)], C['cFoot'], (bx, 0.014, 0.0), 6)
        for a, L in ((-30, 0.060), (0, 0.070), (30, 0.060), (180, 0.030)):
            rot = RZ(a - 10 * sx); d = rot @ V(0, -1, 0)
            ft.ball(V(bx, 0.012, 0.0115) + d * (L * 0.62), (0.0125, L * 0.62, 0.0105), lambda v, p: mix(C['cFootLo'], C['cFoot'], sst(-0.3, 0.8, v.z)), 8, 4, None, rot)
        parts.append(ft)
    tris = finish(parts, H, shade=0.08, aok=0.75); size = export(os.path.join(ASSETS, 'chicken.glb')); print('CRITTER chicken tris', tris, 'bytes', size, 'objects', len(parts))

# ───────────────────────── 돼지 ─────────────────────────
def build_pig():
    bpy.ops.wm.read_factory_settings(use_empty=True); parts = []; H = 0.6
    skin = lambda p: mix(C['pLow'], C['pMid'], sst(0.0, 0.24, p.z)) if p.z < 0.24 else mix(C['pMid'], C['pTop'], sst(0.24, 0.56, p.z))
    # 몸: 옆으로 퍼진 통통한 배
    def bw(n): k = 1 + 0.12 * sst(0.3, -0.7, n.z); n.x *= k; n.y *= k; n.y += 0.08 * sst(0.2, -0.8, n.z); return n
    def bcol(n, p): c = skin(p); e = math.hypot(p.x / 0.125, (p.z - 0.185) / 0.125); return mix(c, C['pBelly'], 0.75 * (1 - sst(0.5, 1.0, e)) * sst(-0.02, -0.10, p.y))
    body = Part('body', (0, 0.02, 0.07)); body.ball((0, 0.02, 0.200), (0.200, 0.196, 0.176), bcol, 22, 11, bw); parts.append(body)
    # 머리 + 납작한 코(앞이 평평한 동그라미 · 콧구멍 둘)
    hc = V(0, -0.040, 0.452)
    def hw(n): n.x *= 1 + 0.10 * sst(0.3, -0.6, n.z); n.y *= 1 + 0.03 * sst(0.2, -0.6, n.z); return n
    head = Part('head', (0, -0.012, 0.330), 'body'); head.ball(hc, (0.180, 0.160, 0.148), lambda n, p: skin(p), 22, 11, hw); tree = head.bvh()
    def sw(n): n.y = max(n.y, -0.50) if n.y < 0 else n.y; return n
    head.ball((0, -0.186, 0.432), (0.072, 0.066, 0.055), lambda n, p: mix(C['snoutLo'], C['snout'], sst(-0.8, 0.6, n.z)) if n.y < -0.49 else mix(skin(p), C['snout'], sst(0.3, -0.45, n.y)), 16, 10, sw)
    for sx in (1, -1): head.ball((0.026 * sx, -0.219, 0.434), (0.0115, 0.006, 0.019), C['pNostril'], 8, 4)
    parts.append(head)
    face(parts, head, hc, tree, (0.50, -0.80, 0.40), 0.048, 0.50, 0.20, (0.82, -0.54, -0.14), skin, (0.031, 0.022))
    # 아래턱: 코 밑의 작은 입술 — "꿀꿀" 할 때 열린다
    jaw = Part('jaw', (0, -0.140, 0.385), 'head', ao=0.4); jaw.ball((0, -0.168, 0.374), (0.050, 0.036, 0.020), lambda n, p: mix(C['pNostril'], C['snoutLo'], sst(-0.9, 0.4, n.z)), 10, 5); parts.append(jaw)
    # 귀: 세모 귀가 앞으로 접혀 늘어진다(안쪽이 짙은 분홍) · 원점은 귀 뿌리
    for sx, n in ((1, 'L'), (-1, 'R')):
        base_p = V(0.112 * sx, -0.010, 0.558); rot = RY(30 * sx) @ RX(-6); L = 0.170; N = 40; line = [V(0, 0, 0)]; ang = []
        for k in range(N):                                                                                         # 귀의 등줄: 아래 삼분의 일은 곧게 서고, 그 위는 앞으로 둥글게 말려 끝이 아래를 본다
            a = math.radians(148) * sst(0.30, 1.0, (k + 0.5) / N); ang.append(a); line.append(line[-1] + V(0, -math.sin(a), math.cos(a)) * (L / N))
        def ew(v, line=line, ang=ang):
            u = min(0.9999, max(0.0, (v.z + 1) / 2)); k = int(u * N); a = ang[k]; c = line[k] + (line[k + 1] - line[k]) * (u * N - k)
            w = 0.074 * (0.62 + 0.38 * sst(0.0, 0.25, u)) * (1 - 0.55 * sst(0.35, 1.0, u)); nrm = V(0, -math.cos(a), -math.sin(a))      # nrm = 말린 안쪽(앞)
            return c + V(v.x * w, 0, 0) + nrm * (-v.y * 0.015) + V(0, 0, -0.012)
        def ecol(v, p): return mix(skin(V(0, 0, 0.56)), C['pEarIn'], 0.8 * sst(0.1, -0.7, v.y) * sst(0.95, 0.5, abs(v.x)) * sst(-0.95, -0.6, v.z))
        ear = Part('ear' + n, base_p, 'head'); ear.ball(base_p, (1, 1, 1), ecol, 10, 12, ew, rot); parts.append(ear)
    # 앞발: 짧은 팔 끝에 발굽
    for sx, n in ((1, 'L'), (-1, 'R')):
        acol = lambda v, p: mix(C['pHoof'], skin(p), sst(-0.60, -0.46, v.z))
        arm = Part('arm' + n, (0.160 * sx, -0.065, 0.275), 'body'); arm.ball((0.160 * sx, -0.122, 0.218), (0.040, 0.042, 0.064), acol, 12, 8, None, RX(-26) @ RY(-10 * sx)); parts.append(arm)
    # 꼬리: 돌돌 말린 용수철
    tail = Part('tail', (0, 0.200, 0.215), 'body'); pts = []
    for i in range(29):
        t = i / 28; a = -math.pi / 2 + t * math.tau * 1.75; rr = 0.037 * sst(-0.25, 0.25, t); pts.append((rr * math.cos(a), 0.188 + 0.095 * t, 0.215 + 0.037 + rr * math.sin(a)))
    tube(tail, pts, lambda t: mix(0.0155, 0.0085, t), C['pTail'], 7); parts.append(tail)
    # 뒷발: 통통한 다리 + 발굽 · 원점은 엉덩이(몸 밖 물체)
    for sx, n in ((1, 'L'), (-1, 'R')):
        def fw(v): v.z = max(v.z, -0.90); k = 1 + 0.10 * sst(0.2, -0.8, v.z); v.x *= k; v.y *= k; return v
        fcol = lambda v, p: mix(C['pHoof'], skin(V(0, 0, 0.10)), sst(0.030, 0.042, p.z))
        ft = Part('foot' + n, (0.092 * sx, 0.015, 0.080), None); ft.ball((0.094 * sx, -0.028, 0.050), (0.064, 0.082, 0.055), fcol, 14, 10, fw, RZ(-8 * sx)); parts.append(ft)
    tris = finish(parts, H, shade=0.10, aok=0.85); size = export(os.path.join(ASSETS, 'pig.glb')); print('CRITTER pig tris', tris, 'bytes', size, 'objects', len(parts))

if __name__ == '__main__':
    want = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    for name, fn in (('cow', build_cow), ('chicken', build_chicken), ('pig', build_pig)):
        if not want or name in want: fn()
