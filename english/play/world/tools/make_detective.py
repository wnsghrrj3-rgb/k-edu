"""꼬마 탐정 마을 · D1 「어디 숨었지?」의 다락방을 블렌더로 빚는다(묶음 7-1). 받아 온 모형 없음. 빚는 틀(Mk)과 색 도우미는 make_lab.py 것을 쓴다.
실행(화면 없이):  blender -b --python english/play/world/tools/make_detective.py   → english/play/world/assets/detective.glb (500KB 아래 · 삼각형 1.5만 아래)
물체 이름이 약속이다(놀이 zones/detective/detective.js 가 이름으로 찾아 돌린다). 움직이는 것은 돌쩌귀 자리가 원점이다:
  shell(마루 · 뒷벽 · 무릎 벽 · 비스듬한 지붕 안쪽 — 안쪽만 보이는 홑면) · room(들보 · 서까래 · 둥근 창틀 · 커튼 봉 · 깔개 · 깃발 줄 · 액자 · 장난감 — 제자리)
  glass(둥근 창 유리 — 가운데가 원점 · 번개 때 코드가 밝힌다) · curtainL · curtainR(바깥쪽 위 끝이 원점 — 가로로 줄어들며 열린다)
  bed(침대 틀 · 요 · 베개 — 바닥 가운데가 원점) › blanketTop(요 위의 이불 — 뒤쪽 가장자리가 돌쩌귀) · blanketSkirt(앞으로 늘어진 이불 자락 — 위쪽 가장자리가 돌쩌귀) · lump(이불 속 불룩 — 요 윗면이 원점) · gogoAnt(이불 밖으로 삐져나온 더듬이)
  box(장난감 상자 — 바닥 가운데가 원점) › boxLid(뒤쪽 위 가장자리가 돌쩌귀) · boxLegsA · boxLegsB(바닥에서 아래로 돋는 다리 둘씩 — 엇갈려 걷는다)
  table(탁자 · 식탁보 윗면 · 찻주전자 · 받침 접시) › clothSkirt(앞으로 늘어진 식탁보 — 위쪽이 돌쩌귀) · cup(찻잔 — 바닥 가운데가 원점)
  lamp(매단 등 — 매단 자리가 원점 · 흔들린다) › lampBulb(전구 — 코드가 빛나는 재질을 입힌다)
  dresser(서랍장) › drawer(맨 위 서랍 — 앞면 가운데가 원점 · 앞으로 열린다) · sock(양말 — 밑이 원점)
  mouse(태엽 쥐 몸 — 바닥 가운데가 원점 · 앞이 +z) › mouseWheels(바퀴 축이 원점) · mouseKey(등의 태엽 열쇠 — 세로 축으로 돈다) · mouseTail(꼬리 밑동이 원점 · 뒤로 뻗는다)
  dust(먼지 뭉치 — 가운데가 원점)
좌표: 놀이 좌표(x 오른쪽 · y 위 · z 앞)로 적고 W() 로 블렌더 좌표(z 위 · 앞 -y)로 옮긴다. 마루가 높이 0. 고고의 키는 1.05.
색은 꼭짓점 색 — 등불(탁자 위)에 가까울수록 노랗게 밝고 구석은 어둡다(비 오는 오후의 방 안).
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'detective.glb'))
# ── 치수(놀이 코드 detective.js 의 T 와 맞춘다)
BACK = -2.2; KNEE_X = 4.4; KNEE_H = 1.2; PEAK = 4.5; FRONT = 9.0; FLOOR_Z = 14.0      # 뒷벽 깊이 · 무릎 벽 자리와 높이 · 용마루 높이 · 지붕이 앞으로 나온 끝 · 마루의 앞 끝
BED = (-2.25, -0.75); BOX = (0.0, -0.6); TABLE = (2.3, -0.75); DRESSER = (1.03, -1.82); WIN = (0.0, 2.6, 0.68); LAMP = (2.3, 2.76, -0.6)
roof_y = lambda x: PEAK - (PEAK - KNEE_H) / KNEE_X * abs(x)
C = {k: rgb(v) for k, v in dict(
    wall='#f0dcae', wall2='#b89468', roof='#c99a64', roof2='#8f6540', beam='#7d5233', beam2='#5f3d26', floor='#d9a868', floor2='#b88449', floorD='#8c6238',
    glass='#5d7890', glass2='#93aabd', frame='#f6ecd6', rod='#6b4a30', curtain='#e8a03c', curtain2='#c9772a', dot='#fff3cf',
    bedw='#c98f56', bedw2='#a56f3f', sheet='#fbf3e2', pillow='#ffffff', q1='#3fa7a0', q2='#f08a6c', q3='#f9e2a2', q4='#6fc2c9', q5='#e9638a',
    chest='#e2553f', chest2='#b93c30', band='#ffcf4d', star='#fff0a0', inside='#3a2420', boot='#ffd23d', leg='#7a4a8c',
    twood='#b97c48', twood2='#96603a', ging='#e9483c', ging2='#fff6ea', china='#ffffff', china2='#5aa2d8', pot='#5aa2d8',
    mint='#8fd0b4', mint2='#62ab90', knob='#ffcc70', lampS='#f2b632', lampS2='#d98f1c', bulb='#fff4c2', cord='#4a3526',
    tin='#8fb6e0', tin2='#6a93c4', belly='#f4f0e2', pink='#f58fb0', nose='#ef5f8f', eye='#2a1a14', wheel='#e9483c', hub='#ffd23d', gold='#f6c33c',
    sockA='#ef6b6b', sockB='#fff6ea', dust='#b9aec2', dust2='#8f8499', stalk='#3fa45c', tip='#ffcc70', gogo='#7fd66e',
    rug1='#d9603f', rug2='#f3c964', rug3='#3fa7a0', rug4='#fbf3e2', flag1='#e9638a', flag2='#6fc2c9', flag3='#f3c964', pic='#fbf3e2', picF='#a56f3f', block1='#6fc2c9', block2='#f3c964', block3='#e9638a', book1='#e07a6a', book2='#6fb3d9', book3='#8bc48a', page='#fbf3df', trunk='#9a6a8a', trunk2='#7a4f6c').items()}
W = lambda x, y, z: Vector((x, -z, y))                # 놀이 좌표 → 블렌더 좌표
sm = lambda t: max(0.0, min(1.0, t))
LAMP_AT = W(LAMP[0], 1.9, LAMP[2])
def glow(p, far=6.5):
    """등불에서 얼마나 가까운가(1 = 바로 곁 · 0 = 먼 구석). p = 블렌더 좌표(세계)."""
    return sm(1 - (p - LAMP_AT).length / far) ** 1.3
lit = lambda base, dark, p, lo=0.35: mix(dark, base, lo + (1 - lo) * glow(p))

class M(Mk):
    """Mk 에 놀이 좌표로 적는 가벼운 상자(모서리 한 겹)와 홑면을 더한다."""
    def gbox(s, w, h, d, x, y, z, col, bevel=0.02, rot=None, segs=1):
        r = bmesh.ops.create_cube(s.bm, size=1.0, matrix=Matrix.Translation(W(x, y, z)) @ (rot.to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((w, d, h, 1)))
        vs = r['verts']; es = list({e for v in vs for e in v.link_edges})
        if bevel > 0:
            before = set(s.bm.verts); bmesh.ops.bevel(s.bm, geom=es, offset=min(bevel, min(w, h, d) * 0.45), segments=segs, profile=0.5, affect='EDGES'); vs = [v for v in s.bm.verts if v not in before or (v in vs and v.is_valid)]
        s._paint([v for v in vs if v.is_valid], col); return vs
    def quad(s, pts, col):
        vs = [s.bm.verts.new(p) for p in pts]; s.bm.faces.new(vs); s._paint(vs, col); return vs
    def gball(s, r, x, y, z, col, scale=(1, 1, 1), segs=12):
        return s.ball(r, W(x, y, z), col, (scale[0], scale[2], scale[1]), segs)
    def glathe(s, prof, col, x, y, z, segs=16, rot=None):
        return s.lathe(prof, col, W(x, y, z), segs, rot)

def place(ob, x, y, z, parent=None):
    ob.location = W(x, y, z)
    if parent: ob.parent = parent
    return ob

def face_in(ob, inside):
    """홑면의 겉이 방 안쪽(inside)을 보게 뒤집는다."""
    bm = bmesh.new(); bm.from_mesh(ob.data)
    for f in bm.faces:
        if f.normal.dot(f.calc_center_median() - inside) > 0: f.normal_flip()
    bm.to_mesh(ob.data); bm.free()

def patch(p, x0, z0):
    """조각 이불 무늬: 놀이 좌표의 가로 · 깊이(또는 늘어진 길이)로 네모 조각을 고른다. p = 물체 안 좌표(블렌더)."""
    i = int(math.floor((p.x - x0) / 0.4)); j = int(math.floor((z0) / 0.38)); return (C['q1'], C['q2'], C['q3'], C['q4'], C['q5'])[(i * 2 + j * 3) % 5]

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); rnd = random.Random(11)
    matte, gloss = material('det_matte', 0.85), material('det_gloss', 0.3)

    # ── 껍데기: 마루 널 · 뒷벽(박공) · 무릎 벽 · 지붕 안쪽
    m = M(); zs = [BACK, -1.0, 0.2, 1.5, 3.0, 5.5, FRONT, FLOOR_Z]; n = 20; pw = (KNEE_X * 2 + 0.4) / n
    for i in range(n):
        x0 = -KNEE_X - 0.2 + i * pw; t = rnd.uniform(0, 1); gap = 0.012
        for a, b in zip(zs, zs[1:]):
            m.quad([W(x0 + gap, 0, a), W(x0 + pw - gap, 0, a), W(x0 + pw - gap, 0, b), W(x0 + gap, 0, b)], lambda p, t=t: lit(mix(C['floor'], C['floor2'], t * 0.6), C['floorD'], p, 0.45))
    m.quad([W(-KNEE_X - 0.2, -0.01, BACK), W(KNEE_X + 0.2, -0.01, BACK), W(KNEE_X + 0.2, -0.01, FLOOR_Z), W(-KNEE_X - 0.2, -0.01, FLOOR_Z)], C['floorD'] * 0.6)
    xs = [-KNEE_X + i * KNEE_X / 8 for i in range(17)]; rows = 6
    for a, b in zip(xs, xs[1:]):                                   # 뒷벽: 세로 띠마다 지붕 금까지
        for r in range(rows):
            t0, t1 = r / rows, (r + 1) / rows
            m.quad([W(a, roof_y(a) * t0, BACK), W(b, roof_y(b) * t0, BACK), W(b, roof_y(b) * t1, BACK), W(a, roof_y(a) * t1, BACK)], lambda p: lit(C['wall'], C['wall2'], p, 0.5) * (0.86 if p.z < 0.42 else 1.0))
    for sx in (-1, 1):
        for a, b in zip(zs[:-1], zs[1:-1]):
            m.quad([W(sx * KNEE_X, 0, a), W(sx * KNEE_X, 0, b), W(sx * KNEE_X, KNEE_H, b), W(sx * KNEE_X, KNEE_H, a)], lambda p: lit(C['wall'], C['wall2'], p, 0.4) * (0.86 if p.z < 0.42 else 1.0))
            k = 8                                                   # 지붕 널(용마루와 나란한 띠 여덟)
            for j in range(k):
                xa, xb = sx * KNEE_X * (1 - j / k), sx * KNEE_X * (1 - (j + 1) / k); t = (j * 7 % 5) / 5
                m.quad([W(xa, roof_y(xa) - 0.0, a), W(xa, roof_y(xa), b), W(xb + sx * 0.012, roof_y(xb + sx * 0.012), b), W(xb + sx * 0.012, roof_y(xb + sx * 0.012), a)], lambda p, t=t: lit(mix(C['roof'], C['roof2'], t * 0.45), C['roof2'] * 0.7, p, 0.4))
    shell = m.done('shell', matte, ao=0.0, shade=0.0); face_in(shell, W(0, 1.6, 2.0))

    # ── 방(제자리): 들보 · 서까래 · 창틀 · 커튼 봉 · 깔개 · 깃발 줄 · 액자 · 장난감 · 책
    m = M(); ang = math.degrees(math.atan2(PEAK - KNEE_H, KNEE_X)); L = math.hypot(KNEE_X, PEAK - KNEE_H)
    bc = lambda p: lit(C['beam'], C['beam2'], p, 0.5)
    for z in (BACK + 0.1, -0.6, 1.4):
        for sx in (-1, 1): m.gbox(L + 0.1, 0.2, 0.18, sx * KNEE_X / 2, (PEAK + KNEE_H) / 2 - 0.1, z, bc, 0.03, RY(sx * ang))
    m.gbox(0.22, 0.24, FRONT - BACK, 0, PEAK - 0.16, (FRONT + BACK) / 2, bc, 0.03)                                   # 용마루 들보
    m.gbox(2.5, 0.18, 0.16, 0, 3.62, -0.6, bc, 0.03)                                                               # 가로 들보(깃발 줄이 걸린다)
    for sx in (-1, 1): m.gbox(0.1, 0.16, FRONT - BACK, sx * (KNEE_X - 0.05), 0.08, (FRONT + BACK) / 2, bc, 0.02)   # 굽도리
    m.gbox(KNEE_X * 2, 0.16, 0.08, 0, 0.08, BACK + 0.04, bc, 0.02)
    m.torus(WIN[2] + 0.06, 0.085, W(WIN[0], WIN[1], BACK + 0.05), lambda p: lit(C['frame'], C['wall2'], p, 0.6), rot=RX(0), segs=24, tube=8)   # 둥근 창틀
    m.gbox(WIN[2] * 2, 0.05, 0.05, WIN[0], WIN[1], BACK + 0.06, C['frame'] * 0.9, 0.01); m.gbox(0.05, WIN[2] * 2, 0.05, WIN[0], WIN[1], BACK + 0.06, C['frame'] * 0.9, 0.01)
    m.gbox(1.9, 0.05, 0.05, WIN[0], WIN[1] + 0.78, BACK + 0.16, C['rod'], 0.02)
    for sx in (-1, 1): m.gball(0.06, WIN[0] + sx * 0.97, WIN[1] + 0.78, BACK + 0.16, C['knob'], segs=8)
    # 깔개(땋은 타원)
    rings = [(1.5, C['rug1']), (1.25, C['rug4']), (1.05, C['rug3']), (0.78, C['rug2']), (0.5, C['rug1']), (0.24, C['rug4'])]; seg = 28; cx, cz = -0.25, 0.95; prev = None
    for ri, (r, col) in enumerate(rings):
        ring = [W(cx + math.cos(j / seg * math.tau) * r, 0.02, cz + math.sin(j / seg * math.tau) * r * 0.52) for j in range(seg)]
        inner = [W(cx + math.cos(j / seg * math.tau) * (rings[ri + 1][0] if ri + 1 < len(rings) else 0.0), 0.02, cz + math.sin(j / seg * math.tau) * (rings[ri + 1][0] if ri + 1 < len(rings) else 0.0) * 0.52) for j in range(seg)]
        for j in range(seg):
            k = (j + 1) % seg; m.quad([ring[k], ring[j], inner[j], inner[k]], lambda p, col=col: lit(col, col * 0.5, p, 0.55))
    # 깃발 줄(가로 들보 아래로 늘어진다)
    for i in range(9):
        t = i / 8; x = -1.2 + 2.4 * t; y = 3.53 - 0.16 * math.sin(t * math.pi); col = (C['flag1'], C['flag2'], C['flag3'])[i % 3]
        m.quad([W(x - 0.11, y, -0.52), W(x + 0.11, y, -0.52), W(x, y - 0.22, -0.52)], col); m.quad([W(x + 0.11, y, -0.525), W(x - 0.11, y, -0.525), W(x, y - 0.22, -0.525)], col * 0.8)
    # 액자 둘 · 별 붙임
    for x, y, w, h, col in ((-2.5, 1.85, 0.62, 0.5, C['q4']), (-1.6, 2.35, 0.42, 0.52, C['q2'])):
        m.gbox(w, h, 0.05, x, y, BACK + 0.04, C['picF'], 0.015); m.gbox(w - 0.12, h - 0.12, 0.02, x, y, BACK + 0.07, C['pic'], 0.0); m.gball(min(w, h) * 0.22, x, y - 0.03, BACK + 0.085, col, (1, 1, 0.2), 8)
    # 왼쪽 앞 장난감 쌓기 나무 · 오른쪽 뒤 가방 더미 · 침대 곁 책
    for (x, y, z, s, col, r) in ((3.55, 0.14, 0.9, 0.28, C['block1'], 12), (3.86, 0.14, 0.72, 0.28, C['block2'], -20), (3.68, 0.42, 0.82, 0.28, C['block3'], 30)): m.gbox(s, s, s, x, y, z, col, 0.03, RZ(r))
    m.gbox(1.0, 0.5, 0.62, 3.75, 0.25, -1.75, lambda p: lit(C['trunk'], C['trunk2'], p), 0.05); m.gbox(0.8, 0.36, 0.5, 3.8, 0.68, -1.78, lambda p: lit(C['twood'], C['twood2'], p), 0.05)
    for y in (0.14, 0.4): m.gbox(1.02, 0.05, 0.64, 3.75, y, -1.75, C['band'] * 0.8, 0.01)
    for i, (col, w) in enumerate(((C['book1'], 0.5), (C['book2'], 0.44), (C['book3'], 0.4))):
        m.gbox(w, 0.09, 0.34, -3.75, 0.05 + i * 0.095, 0.2, col, 0.012, RZ((8, -6, 14)[i])); m.gbox(w - 0.03, 0.06, 0.32, -3.74, 0.05 + i * 0.095, 0.22, C['page'], 0.0, RZ((8, -6, 14)[i]))
    m.done('room', matte, ground=0, ao=0.4, shade=0.0)

    # ── 창 유리 · 커튼
    m = M(); m.lathe([(0, 0), (WIN[2] + 0.02, 0)], lambda p: mix(C['glass'], C['glass2'], sm(0.5 + p.z / 1.2)), (0, 0, 0), 28, RX(90))
    place(m.done('glass', gloss, ao=0.0, shade=0.0), WIN[0], WIN[1], BACK + 0.03)
    for name, sx in (('curtainL', 1), ('curtainR', -1)):               # 바깥쪽 위 끝이 원점 · 안쪽으로 0.62 · 아래로 1.5
        m = M(); cols = 9; rws = 5; cw, ch = 0.62, 1.5; grid = []
        for r in range(rws + 1):
            grid.append([Vector((sx * cw * c / cols, -0.035 * math.cos(c * 1.9) - 0.02, -ch * r / rws - (0.05 * math.sin(c * 1.2) if r == rws else 0))) for c in range(cols + 1)])
        for r in range(rws):
            for c in range(cols):
                col = mix(C['curtain'], C['curtain2'], 0.55) if c % 3 == 1 else (mix(C['curtain'], C['dot'], 0.3) if c % 3 == 2 else C['curtain'])
                m.quad([grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]], col)
        place(m.done(name, matte, ao=0.0, shade=0.12), WIN[0] - sx * 0.86, WIN[1] + 0.76, BACK + 0.16)

    # ── 침대(바닥 가운데가 원점: 가로 2.1 · 깊이 1.1 · 요 윗면 0.6 · 머리판은 왼쪽)
    m = M(); wc = lambda p: mix(C['bedw2'], C['bedw'], sm(p.z / 0.9))
    for x in (-0.98, 0.98):
        for z in (-0.48, 0.48): m.gbox(0.13, 0.32, 0.13, x, 0.16, z, wc, 0.025)
    m.gbox(2.1, 0.12, 1.1, 0, 0.36, 0, wc, 0.03); m.gbox(2.0, 0.19, 1.04, 0, 0.505, 0, C['sheet'], 0.06, segs=2)
    m.gbox(0.11, 1.2, 1.16, -1.05, 0.6, 0, wc, 0.045, segs=2); m.gbox(0.1, 0.78, 1.16, 1.05, 0.39, 0, wc, 0.04, segs=2)
    for z in (-0.5, 0.5): m.gball(0.085, -1.05, 1.25, z, C['knob'], segs=10)
    m.gball(0.3, -0.68, 0.68, 0, C['pillow'], (0.95, 0.36, 1.25), 14)
    bed = place(m.done('bed', matte, ground=0, ao=0.5, shade=0.1), BED[0], 0, BED[1])
    bx0 = -0.42; bx1 = 1.0                                             # 이불이 덮는 가로(침대 안 좌표)
    m = M()                                                            # 요 위의 이불: 뒤쪽 가장자리(z -0.55)가 원점 · 앞으로 1.12
    for i in range(4):
        for j in range(3):
            x0 = bx0 + (bx1 - bx0) * i / 4; x1 = bx0 + (bx1 - bx0) * (i + 1) / 4; col = (C['q1'], C['q2'], C['q3'], C['q4'], C['q5'])[(i * 2 + j * 3) % 5]
            m.gbox(x1 - x0 - 0.004, 0.07, 1.12 / 3 - 0.004, (x0 + x1) / 2, 0.035, 1.12 * (j + 0.5) / 3, col, 0.022)
    place(m.done('blanketTop', matte, ao=0.15, shade=0.0), 0, 0.6, -0.56, bed)
    m = M()                                                            # 늘어진 자락: 위쪽 가장자리가 원점 · 아래로 0.5
    for i in range(4):
        for j in range(2):
            x0 = bx0 + (bx1 - bx0) * i / 4; x1 = bx0 + (bx1 - bx0) * (i + 1) / 4; col = (C['q1'], C['q2'], C['q3'], C['q4'], C['q5'])[(i * 2 + (j + 3) * 3) % 5]
            m.gbox(x1 - x0 - 0.004, 0.25 - 0.004, 0.06, (x0 + x1) / 2, -0.25 * (j + 0.5), 0.0, col, 0.022)
    place(m.done('blanketSkirt', matte, ao=0.15, shade=0.0), 0, 0.64, 0.565, bed)
    m = M(); m.glathe([(0.36, 0), (0.34, 0.08), (0.27, 0.18), (0.15, 0.25), (0, 0.27)], lambda p: (C['q2'], C['q3'], C['q4'], C['q1'])[int((math.atan2(p.y, p.x) + math.pi) / (math.tau / 6 + 0.001)) % 4], 0, 0, 0, 14)
    place(m.done('lump', matte, ao=0.0, shade=0.15), 0.35, 0.665, 0.0, bed)
    m = M()                                                            # 고고의 더듬이(이불 속에 숨었을 때 밖으로 삐져나온 것)
    for sx in (-1, 1):
        pts = [(0.115 * sx, 0.0), (0.15 * sx, 0.16), (0.235 * sx, 0.225)]
        for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
            for t in (0, 0.33, 0.66, 1): m.gball(0.03, xa + (xb - xa) * t, ya + (yb - ya) * t, 0, C['stalk'], segs=8)
        m.gball(0.062, 0.25 * sx, 0.255, 0, C['tip'], segs=10)
    m.gball(0.2, 0, -0.12, 0, C['gogo'], (1, 0.75, 0.9), 12)
    place(m.done('gogoAnt', matte, ao=0.0, shade=0.0), 0.3, 1.0, 0.05, bed)

    # ── 장난감 상자(바닥 가운데가 원점: 가로 1.0 · 높이 0.62 · 깊이 0.76)
    m = M(); cc = lambda p: mix(C['chest2'], C['chest'], sm(p.z / 0.5))
    m.gbox(1.0, 0.6, 0.76, 0, 0.3, 0, cc, 0.045, segs=2); m.gbox(0.9, 0.02, 0.66, 0, 0.605, 0, C['inside'], 0.0)
    for x in (-0.36, 0.36): m.gbox(0.1, 0.62, 0.78, x, 0.3, 0, C['band'], 0.02)
    pts = [(math.sin(i * math.pi / 5) * (0.15 if i % 2 == 0 else 0.066), math.cos(i * math.pi / 5) * (0.15 if i % 2 == 0 else 0.066)) for i in range(10)]
    c0 = W(0, 0.3, 0.395)
    for i in range(10): k = (i + 1) % 10; m.quad([c0, W(pts[i][0], 0.3 + pts[i][1], 0.392), W(pts[k][0], 0.3 + pts[k][1], 0.392)], C['star'])
    box = place(m.done('box', matte, ground=0, ao=0.4, shade=0.0), BOX[0], 0, BOX[1])
    m = M(); m.gbox(1.06, 0.11, 0.82, 0, 0.055, 0.4, lambda p: mix(C['chest2'], C['chest'], 0.8), 0.04, segs=2)
    for x in (-0.36, 0.36): m.gbox(0.1, 0.125, 0.84, x, 0.055, 0.4, C['band'], 0.02)
    m.gbox(0.16, 0.14, 0.05, 0, 0.02, 0.82, C['knob'], 0.02)
    place(m.done('boxLid', matte, ao=0.2, shade=0.0), 0, 0.61, -0.4, box)
    for name, cs in (('boxLegsA', ((-0.34, 0.24), (0.34, -0.24))), ('boxLegsB', ((0.34, 0.24), (-0.34, -0.24)))):
        m = M()
        for x, z in cs: m.gbox(0.1, 0.24, 0.1, x, -0.11, z, C['leg'], 0.03); m.gball(0.1, x, -0.26, z + 0.05, C['boot'], (1, 0.62, 1.5), 10)
        place(m.done(name, matte, ao=0.0, shade=0.0), 0, 0.02, 0, box)

    # ── 탁자(바닥 가운데가 원점: 가로 1.5 · 높이 0.86 · 깊이 0.96) · 식탁보 · 찻주전자 · 찻잔
    m = M(); tc = lambda p: mix(C['twood2'], C['twood'], sm(p.z / 0.8))
    for x in (-0.64, 0.64):
        for z in (-0.38, 0.38): m.gbox(0.11, 0.78, 0.11, x, 0.39, z, tc, 0.025)
    m.gbox(1.5, 0.07, 0.96, 0, 0.8, 0, tc, 0.025)
    ging = lambda p: mix(C['ging2'], C['ging'], 0.5 * ((int(math.floor(p.x / 0.13)) % 2) + (int(math.floor(p.y / 0.13)) % 2)))
    nx, nz = 12, 8
    for i in range(nx):
        for j in range(nz):
            x0, x1 = -0.78 + 1.56 * i / nx, -0.78 + 1.56 * (i + 1) / nx; z0, z1 = -0.51 + 1.02 * j / nz, -0.51 + 1.02 * (j + 1) / nz; col = mix(C['ging2'], C['ging'], 0.5 * ((i % 2) + (j % 2)))
            m.quad([W(x0, 0.842, z1), W(x1, 0.842, z1), W(x1, 0.842, z0), W(x0, 0.842, z0)], col)
    for sx in (-1, 1):
        for j in range(nz):
            z0, z1 = -0.51 + 1.02 * j / nz, -0.51 + 1.02 * (j + 1) / nz
            for r in range(2):
                col = mix(C['ging2'], C['ging'], 0.5 * (((j + r) % 2) + ((r + 1) % 2))); pts = [W(sx * 0.782, 0.842 - 0.13 * r, z0), W(sx * 0.782, 0.842 - 0.13 * r, z1), W(sx * 0.782, 0.842 - 0.13 * (r + 1), z1), W(sx * 0.782, 0.842 - 0.13 * (r + 1), z0)]
                m.quad(pts if sx < 0 else pts[::-1], col)
    m.glathe([(0, 0), (0.2, 0), (0.22, 0.02), (0.1, 0.03), (0, 0.03)], C['china'], -0.34, 0.845, 0.1, 16)                     # 받침 접시
    m.glathe([(0, 0), (0.13, 0), (0.2, 0.1), (0.2, 0.2), (0.12, 0.3), (0.1, 0.32), (0, 0.32)], lambda p: C['pot'] if (p.z - 0.845) % 0.14 > 0.05 else C['china'], 0.36, 0.845, -0.12, 16)   # 찻주전자
    m.gball(0.045, 0.36, 1.19, -0.12, C['knob'], segs=8); m.torus(0.09, 0.025, W(0.58, 1.0, -0.12), C['pot'], rot=RX(0), segs=10, tube=6)
    m.glathe([(0.04, 0), (0.025, 0.2), (0, 0.2)], C['pot'], 0.2, 0.95, -0.12, 8, RY(-50))
    table = place(m.done('table', matte, ground=0, ao=0.45, shade=0.0), TABLE[0], 0, TABLE[1])
    m = M(); nr = 5                                                    # 앞으로 늘어진 식탁보: 위쪽이 원점 · 아래로 0.62
    for i in range(nx):
        for r in range(nr):
            x0, x1 = -0.78 + 1.56 * i / nx, -0.78 + 1.56 * (i + 1) / nx; y0, y1 = -0.62 * r / nr, -0.62 * (r + 1) / nr; col = mix(C['ging2'], C['ging'], 0.5 * ((i % 2) + ((r + 1) % 2)))
            if r == nr - 1 and i % 2: y1 += 0.05
            m.quad([Vector((x0, 0, y0)), Vector((x1, 0, y0)), Vector((x1, 0, y1)), Vector((x0, 0, y1))], col); m.quad([Vector((x1, 0.012, y0)), Vector((x0, 0.012, y0)), Vector((x0, 0.012, y1)), Vector((x1, 0.012, y1))], col * 0.7)
    place(m.done('clothSkirt', matte, ao=0.0, shade=0.1), 0, 0.845, 0.512, table)
    m = M(); m.glathe([(0, 0), (0.1, 0), (0.12, 0.02), (0.2, 0.2), (0.21, 0.24), (0.185, 0.24), (0.175, 0.2), (0.1, 0.05), (0, 0.05)], lambda p: C['china2'] if 0.15 < p.z < 0.2 else C['china'], 0, 0, 0, 18)
    m.torus(0.075, 0.022, W(0.23, 0.13, 0), C['china'], rot=RX(0), segs=10, tube=6)
    place(m.done('cup', gloss, ao=0.2, shade=0.0), -0.34, 0.875, 0.1, table)

    # ── 매단 등(매단 자리가 원점) · 전구
    m = M(); m.glathe([(0, -0.62), (0.014, -0.62), (0.014, 0), (0, 0)], C['cord'], 0, 0, 0, 6)
    m.glathe([(0.07, -0.56), (0.1, -0.64), (0.36, -0.86), (0.37, -0.89), (0.33, -0.885), (0.09, -0.67), (0, -0.66)], lambda p: mix(C['lampS2'], C['lampS'], sm((p.z + 0.9) / 0.3)), 0, 0, 0, 18)
    lamp = place(m.done('lamp', matte, ao=0.0, shade=0.0), *LAMP)
    m = M(); m.gball(0.12, 0, 0, 0, C['bulb'], segs=12); place(m.done('lampBulb', gloss, ao=0.0, shade=0.0), 0, -0.8, 0, lamp)

    # ── 서랍장(바닥 가운데가 원점: 가로 0.96 · 높이 1.15 · 깊이 0.6) · 맨 위 서랍 · 양말
    m = M(); mc = lambda p: mix(C['mint2'], C['mint'], sm(p.z / 1.0))
    m.gbox(0.96, 1.08, 0.6, 0, 0.6, 0, mc, 0.04, segs=2); m.gbox(1.02, 0.06, 0.66, 0, 1.15, 0, C['frame'], 0.02)
    for x in (-0.4, 0.4): m.gbox(0.08, 0.08, 0.5, x, 0.04, 0, C['mint2'], 0.02)
    for y in (0.28, 0.6): m.gbox(0.84, 0.26, 0.04, 0, y, 0.3, C['frame'], 0.02); m.gball(0.045, -0.2, y, 0.34, C['knob'], segs=8); m.gball(0.045, 0.2, y, 0.34, C['knob'], segs=8)
    m.gbox(0.82, 0.24, 0.02, 0, 0.92, 0.285, C['inside'], 0.0)
    m.glathe([(0, 0), (0.1, 0), (0.13, 0.16), (0.11, 0.18), (0, 0.18)], C['q2'], -0.25, 1.18, 0, 12)                         # 화분
    for a in (-30, 0, 32): m.gball(0.075, -0.25 + math.sin(math.radians(a)) * 0.13, 1.44 + 0.04 * math.cos(math.radians(a)), 0, C['stalk'], (0.5, 1.5, 0.3), 8)
    m.gbox(0.2, 0.24, 0.1, 0.22, 1.3, 0, C['q5'], 0.04, segs=2); m.gball(0.075, 0.22, 1.31, 0.05, C['sheet'], (1, 1, 0.3), 10)   # 자명종
    dresser = place(m.done('dresser', matte, ground=0, ao=0.45, shade=0.0), DRESSER[0], 0, DRESSER[1])
    m = M(); m.gbox(0.84, 0.26, 0.05, 0, 0, 0, C['frame'], 0.02); m.gbox(0.78, 0.22, 0.46, 0, -0.01, -0.24, C['mint2'], 0.015)
    m.gbox(0.7, 0.02, 0.4, 0, 0.1, -0.24, C['inside'], 0.0)
    for x in (-0.2, 0.2): m.gball(0.05, x, 0, 0.05, C['knob'], segs=8)
    drawer = place(m.done('drawer', matte, ao=0.2, shade=0.0), 0, 0.92, 0.3, dresser)
    m = M(); sc = lambda p: C['sockA'] if int(p.z / 0.07) % 2 == 0 else C['sockB']
    m.glathe([(0, 0.08), (0.075, 0.08), (0.08, 0.4), (0.09, 0.42), (0, 0.42)], sc, 0, 0, 0, 10); m.gball(0.09, 0.07, 0.085, 0, C['sockA'], (1.75, 1, 1), 10)
    place(m.done('sock', matte, ao=0.0, shade=0.0), 0, 0.95, 0.1, dresser)

    # ── 태엽 쥐(바닥 가운데가 원점 · 앞이 +z · 길이 0.56 · 키 0.34) · 바퀴 · 태엽 열쇠 · 꼬리
    m = M(); body = lambda p: C['belly'] if p.z < 0.14 else mix(C['tin2'], C['tin'], sm((p.z - 0.1) / 0.2))
    m.gball(0.17, 0, 0.2, 0, body, (1.0, 0.95, 1.6), 16); m.gball(0.05, 0, 0.17, 0.275, C['nose'], segs=8)
    for sx in (-1, 1):
        m.gball(0.1, sx * 0.13, 0.36, 0.06, C['tin2'], (1, 1, 0.3), 10); m.gball(0.07, sx * 0.13, 0.36, 0.085, C['pink'], (1, 1, 0.25), 8)
        m.gball(0.036, sx * 0.085, 0.25, 0.2, C['eye'], segs=8); m.gball(0.012, sx * 0.092, 0.262, 0.23, C['pillow'], segs=6)
    mouse = place(m.done('mouse', gloss, ao=0.25, shade=0.0), 0, 0, 2.0)
    m = M()
    for sx in (-1, 1):
        m.lathe([(0, 0), (0.1, 0), (0.1, 0.05), (0, 0.05)], C['wheel'], Vector((sx * 0.15, 0, 0)), 12, RY(90 * sx)); m.gball(0.04, sx * 0.2, 0, 0, C['hub'], (0.6, 1, 1), 6)
    place(m.done('mouseWheels', gloss, ao=0.0, shade=0.0), 0, 0.1, -0.1, mouse)
    m = M(); m.glathe([(0.018, 0), (0.018, 0.12), (0, 0.12)], C['gold'], 0, 0, 0, 6)
    for sx in (-1, 1): m.torus(0.06, 0.02, W(sx * 0.07, 0.17, 0), C['gold'], rot=RX(0), segs=10, tube=6)
    place(m.done('mouseKey', gloss, ao=0.0, shade=0.0), 0, 0.34, -0.08, mouse)
    m = M(); nb = 9
    for i in range(nb):
        t = i / (nb - 1); m.gball(0.04 - 0.018 * t, 0.07 * math.sin(t * 5.5), 0.02 + 0.07 * t * t, -0.5 * t, mix(C['pink'], C['nose'], t * 0.5), segs=8)
    place(m.done('mouseTail', matte, ao=0.0, shade=0.0), 0, 0.13, -0.24, mouse)

    # ── 먼지 뭉치(가운데가 원점)
    m = M(); m.gball(0.14, 0, 0, 0, C['dust'], segs=10)
    for i in range(7):
        a = i / 7 * math.tau; m.gball(0.075, math.cos(a) * 0.12, math.sin(a * 2) * 0.06, math.sin(a) * 0.12, mix(C['dust'], C['dust2'], (i % 3) / 2), segs=6)
    for sx in (-1, 1): m.gball(0.028, sx * 0.05, 0.03, 0.13, C['eye'], segs=6)
    place(m.done('dust', matte, ao=0.0, shade=0.1), -2.2, 0.16, -0.9)

def export():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
