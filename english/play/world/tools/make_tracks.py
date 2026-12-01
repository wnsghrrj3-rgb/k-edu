"""꼬마 탐정 마을 · D2 「누구 발자국일까?」의 눈 쌓인 밤 마당을 블렌더로 빚는다(묶음 7-2). 받아 온 모형 없음. 빚는 틀(Mk)과 색 도우미는 make_lab.py 것을 쓴다.
실행(화면 없이):  blender -b --python english/play/world/tools/make_tracks.py   → english/play/world/assets/tracks.glb (500KB 아래 · 삼각형 1.5만 아래)
물체 이름이 약속이다(놀이 zones/tracks/tracks.js 가 이름으로 찾아 움직인다). 움직이는 것은 바닥 가운데(또는 적어 둔 자리)가 원점이다:
  ground(눈밭 — 낮은 굴곡 · 제자리) · yard(뒤 울타리와 문 · 울타리 너머 전나무 · 오두막 · 장작더미 · 썰매 — 제자리) · window(오두막 창 — 코드가 빛나게 한다)
  bushL · bushR(눈 얹은 덤불 — 바닥 가운데가 원점 · 바스락거릴 때 코드가 흔든다)
  tree(잎 진 큰 나무 — 밑동이 원점 · 부엉이가 앉는 가지는 OWL 자리)
  pond(얼음 연못 — 가운데가 원점 · 한가운데 얼음 구멍) · doghouse(개집 — 바닥 가운데가 원점 · 문이 +z) · drift(눈더미 — 바닥 가운데가 원점)
  snowman(눈사람 — 바닥 가운데가 원점 · 앞이 +z) › hat(탐정 모자 — 모자 밑 가운데가 원점 · 눈사람 머리 위에 놓여 있다)
  bone(뼈다귀 — 가운데가 원점) · snowcap(고고가 뒤집어쓰는 눈 뭉치 — 밑 가운데가 원점) · snowball(날아가는 눈덩이)
  torch(손전등 — 손잡이 가운데가 원점 · 빛이 +z 로 나간다) › torchLens(렌즈 — 코드가 빛나게 한다)
  printDuck · printCat · printDog(발자국 세 가지 — 눈 위에 납작하게 · 가운데가 원점 · 발끝이 +z. 코드가 여러 벌 찍는다)
좌표: 놀이 좌표(x 오른쪽 · y 위 · z 앞)로 적고 W() 로 블렌더 좌표(z 위 · 앞 -y)로 옮긴다. 눈밭이 높이 0. 고고의 키는 1.05.
색은 꼭짓점 색 — 낮의 색으로 칠한다(밤의 어둠과 손전등의 둥근 빛은 놀이 코드의 빛이 만든다).
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'tracks.glb'))
# ── 자리(놀이 코드 tracks.js 의 T 와 맞춘다)
BUSH_L = (-3.5, -0.7); BUSH_R = (3.6, -1.7); POND = (2.6, 0.5); DOGHOUSE = (-2.9, -3.9); DRIFT = (0.9, -3.8); TREE = (4.2, -3.3); SNOWMAN = (-0.9, -3.9)
OWL = (3.35, 1.85, -3.1); FENCE_Z = -5.5
C = {k: rgb(v) for k, v in dict(
    snow='#f4f7ff', snow2='#d5e0f7', snow3='#b9c9ee', ice='#bfe3f2', ice2='#8fc4e0', water='#16284a', rim='#ffffff',
    leaf='#3f7d4e', leaf2='#2b5a3c', hollow='#152a22', berry='#e9483c', bark='#7a5238', bark2='#553725', twig='#8a6444',
    fence='#b98a5c', fence2='#8f6540', pine='#2f6a50', pine2='#1f4a3c', trunk='#5f4030',
    house='#d9b48c', house2='#b08a64', roofH='#8a4a3c', glassOn='#ffd27a', frame='#fbf3df', chim='#9a6a55',
    kennel='#e2553f', kennel2='#b93c30', kroof='#4f7fc0', kroof2='#3b62a0', door='#1c1420', plate='#fff0c8', bonec='#fbf3df',
    coal='#2a2430', carrot='#f08a3c', scarf='#e9483c', scarf2='#fff3cf', stick='#6b4a30', button='#3a3040',
    hat='#b98652', hat2='#8f6238', hatBand='#5a3a26', bow='#e9483c',
    torch='#e9483c', torch2='#b93c30', torchH='#ffd23d', lens='#fff6c8', grip='#3a3040',
    sled='#e9483c', sled2='#d9b48c', wood='#b97c48', wood2='#8f5c33', woodE='#e8c89a').items()}
W = lambda x, y, z: Vector((x, -z, y))                # 놀이 좌표 → 블렌더 좌표
sm = lambda t: max(0.0, min(1.0, t))

class M(Mk):
    """Mk 에 놀이 좌표로 적는 가벼운 상자 · 홑면 · 공 · 돌림꼴을 더한다."""
    def gbox(s, w, h, d, x, y, z, col, bevel=0.02, rot=None, segs=1):
        r = bmesh.ops.create_cube(s.bm, size=1.0, matrix=Matrix.Translation(W(x, y, z)) @ (rot.to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((w, d, h, 1)))
        vs = r['verts']; es = list({e for v in vs for e in v.link_edges})
        if bevel > 0:
            before = set(s.bm.verts); bmesh.ops.bevel(s.bm, geom=es, offset=min(bevel, min(w, h, d) * 0.45), segments=segs, profile=0.5, affect='EDGES'); vs = [v for v in s.bm.verts if v not in before or (v in vs and v.is_valid)]
        s._paint([v for v in vs if v.is_valid], col); return vs
    def __init__(s): super().__init__(); s.want = []
    def quad(s, pts, col, face=None):
        """홑면 하나. face = 겉이 볼 쪽(놀이 좌표) — 주면 다 빚은 뒤에 그쪽을 보게 뒤집는다."""
        vs = [s.bm.verts.new(p) for p in pts]; s.bm.faces.new(vs); s._paint(vs, col)
        if face: s.want.append((sum(pts, Vector()) / len(pts), W(*face)))
        return vs
    def done(s, name, mat, **kw):
        want = s.want; ob = super().done(name, mat, **kw)
        if want:
            key = lambda c: (round(c.x, 3), round(c.y, 3), round(c.z, 3)); dirs = {key(c): d for c, d in want}; bm = bmesh.new(); bm.from_mesh(ob.data)
            for f in bm.faces:
                d = dirs.get(key(f.calc_center_median()))
                if d is not None and f.normal.dot(d) < 0: f.normal_flip()
            bm.to_mesh(ob.data); bm.free()
        return ob
    def gball(s, r, x, y, z, col, scale=(1, 1, 1), segs=12):
        return s.ball(r, W(x, y, z), col, (scale[0], scale[2], scale[1]), segs)
    def glathe(s, prof, col, x, y, z, segs=16, rot=None):
        return s.lathe(prof, col, W(x, y, z), segs, rot)
    def disc(s, cx, cz, rx, rz, col, y=0.0, segs=10, rot=0.0):
        """눈 위에 납작하게 놓이는 타원(위를 본다). rot = 도(y 축)."""
        c, sn = math.cos(math.radians(rot)), math.sin(math.radians(rot)); pts = []
        for j in range(segs):
            a = -j / segs * math.tau; px, pz = math.cos(a) * rx, math.sin(a) * rz; pts.append(W(cx + px * c + pz * sn, y, cz - px * sn + pz * c))
        return s.quad(pts, col, (0, 1, 0))
    def limb(s, a, b, r0, r1, col, segs=6):
        """두 점(놀이 좌표)을 잇는 가지(굵기가 줄어든다)."""
        A, B = W(*a), W(*b); d = B - A; L = d.length; q = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_matrix()
        return s.lathe([(0, 0), (r0, 0), (r1, L), (0, L)], col, A, segs, q)

def place(ob, x, y, z, parent=None, yaw=0.0):
    ob.location = W(x, y, z)
    if yaw: ob.rotation_euler = (0, 0, math.radians(yaw))
    if parent: ob.parent = parent
    return ob

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); rnd = random.Random(23)
    matte, gloss = material('trk_matte', 0.9), material('trk_gloss', 0.25)
    hgt = lambda x, z: 0.05 * math.sin(x * 0.9 + 1.3) * math.cos(z * 0.7 + 0.4) + 0.03 * math.sin(x * 2.1 - z * 1.7)      # 눈밭의 낮은 굴곡(마당 안은 거의 평평)

    # ── 눈밭: 넓은 바닥(카메라가 내려다보는 곳을 다 덮는다). 마당 안은 촘촘히, 바깥은 성기게
    m = M(); xs = [-18, -12, -8] + [-6 + i * 0.75 for i in range(17)] + [8, 12, 18]; zs = [-16, -12, -9] + [-7 + i * 0.75 for i in range(15)] + [5, 8, 12]
    def snowcol(p):
        x, z = p.x, -p.y; n = 0.5 + 0.5 * math.sin(x * 1.7 + z * 1.1) * math.cos(x * 0.6 - z * 2.3); far = sm((abs(x) - 6) / 8) + sm((-z - 6) / 6)
        return mix(mix(C['snow'], C['snow2'], n * 0.55), C['snow3'], sm(far) * 0.7)
    grid = [[m.bm.verts.new(W(x, hgt(x, z) * sm(max(abs(x) - 5.6, -z - 5.3, z - 3.4) / 2) * 3, z)) for x in xs] for z in zs]      # 마당 안(발자국이 찍히는 곳)은 평평하다
    for j in range(len(zs) - 1):
        for i in range(len(xs) - 1):
            q = (grid[j][i], grid[j + 1][i], grid[j + 1][i + 1], grid[j][i + 1]); m.bm.faces.new(q); m.want.append((sum((v.co for v in q), Vector()) / 4, W(0, 1, 0)))
    m._paint([v for row in grid for v in row], snowcol)
    m.done('ground', matte, ao=0.0, shade=0.0)

    # ── 마당(제자리): 뒤 울타리와 문 · 전나무 · 오두막 · 장작더미 · 썰매
    m = M()
    for i in range(19):                                              # 울타리 말뚝(눈 모자) + 가로대 둘
        x = -9.9 + i * 1.1
        if abs(x - 0.0) < 0.5: continue                              # 가운데는 문(열려 있다)
        hh = 0.95 + 0.06 * math.sin(i * 2.3); m.gbox(0.16, hh, 0.14, x, hh / 2, FENCE_Z, lambda p: mix(C['fence2'], C['fence'], sm(p.z / 0.9)), 0.03)
        m.gball(0.13, x, hh + 0.03, FENCE_Z, C['snow'], (1.05, 0.6, 1.0), 6)
    for (x0, x1) in ((-9.9, -0.55), (0.55, 9.9)):
        for y in (0.38, 0.72):
            m.gbox(x1 - x0, 0.09, 0.06, (x0 + x1) / 2, y, FENCE_Z + 0.06, C['fence'], 0.02); m.gbox(x1 - x0, 0.035, 0.07, (x0 + x1) / 2, y + 0.06, FENCE_Z + 0.06, C['snow'], 0.012)
    for sx in (-1, 1):                                               # 문기둥(조금 굵고 높다) · 등
        m.gbox(0.22, 1.25, 0.2, sx * 0.62, 0.62, FENCE_Z, C['fence2'], 0.04); m.gball(0.17, sx * 0.62, 1.3, FENCE_Z, C['snow'], (1.05, 0.65, 1.0), 8)
    for (x, z, s, t) in ((-7.6, -7.0, 1.25, 0.2), (-5.0, -8.2, 1.5, 0.6), (-1.9, -7.4, 1.15, 0.9), (1.6, -8.6, 1.6, 0.3), (5.4, -7.3, 1.3, 0.7), (7.9, -8.3, 1.55, 0.1), (9.8, -6.6, 1.1, 0.5), (-10.2, -6.2, 1.2, 0.4), (-9.2, -2.5, 1.3, 0.8), (9.6, -2.0, 1.25, 0.2), (-8.7, 1.6, 1.15, 0.5), (8.9, 2.2, 1.2, 0.9)):
        m.glathe([(0.11 * s, 0), (0.1 * s, 0.5 * s)], C['trunk'], x, 0, z, 6)                     # 전나무: 세 겹 고깔 + 눈 얹은 가장자리
        for k in range(3):
            r = (0.85 - 0.22 * k) * s; y0 = (0.4 + 0.62 * k) * s; hh = 0.95 * s
            m.glathe([(r, 0), (r * 0.55, hh * 0.45), (0, hh)], lambda p, y0=y0, hh=hh, t=t: mix(mix(C['pine2'], C['pine'], t), C['snow'], sm((p.z - y0) / hh * 1.6 - 0.75)), x, y0, z, 6)
            m.glathe([(r * 1.02, 0.0), (r * 0.8, 0.09 * s)], C['snow'], x, y0 + 0.02, z, 6)
    hx, hz = -6.7, -7.6                                              # 오두막(울타리 너머 왼쪽 — 창 하나)
    m.gbox(3.0, 1.9, 2.2, hx, 0.95, hz, lambda p: mix(C['house2'], C['house'], sm(p.z / 1.9)), 0.04)
    for sx in (-1, 1): m.gbox(1.95, 0.16, 2.5, hx + sx * 0.78, 2.4, hz, C['roofH'], 0.03, RY(sx * 34)); m.gbox(1.95, 0.12, 2.52, hx + sx * 0.78, 2.5, hz, C['snow'], 0.05, RY(sx * 34))
    m.gbox(0.4, 0.9, 0.4, hx + 0.8, 2.9, hz - 0.3, C['chim'], 0.03); m.gball(0.26, hx + 0.8, 3.38, hz - 0.3, C['snow'], (1, 0.5, 1), 8)
    m.gbox(0.95, 0.85, 0.08, hx + 0.5, 1.05, hz + 1.12, C['frame'], 0.02); m.gbox(0.9, 0.07, 0.16, hx + 0.5, 0.6, hz + 1.16, C['snow'], 0.02)
    m.gbox(0.62, 1.2, 0.07, hx - 0.85, 0.6, hz + 1.12, C['wood2'], 0.02); m.gball(0.04, hx - 0.65, 0.6, hz + 1.17, C['torchH'], segs=6)
    for i in range(3):                                               # 장작더미(울타리 앞 오른쪽) — 눈이 얹혔다
        for j in range(3 - i):
            x = 6.3 + j * 0.3 + i * 0.15; y = 0.14 + i * 0.25
            t = rnd.random(); m.lathe([(0, 0), (0.135, 0), (0.135, 0.8), (0, 0.8)], mix(C['wood2'], C['wood'], t), W(x, y, -5.6), 8, RX(90)); m.gball(0.118, x, y, -4.8, C['woodE'], (1, 1, 0.12), 8)
    m.gbox(1.1, 0.1, 0.84, 6.6, 0.84, -5.2, C['snow'], 0.05)
    sx0, sz0 = -5.6, -4.6                                            # 썰매(울타리에 기대 놓았다)
    for dz in (-0.2, 0.2): m.gbox(1.1, 0.05, 0.05, sx0, 0.05, sz0 + dz, C['sled'], 0.02); m.gbox(0.05, 0.18, 0.05, sx0 - 0.35, 0.14, sz0 + dz, C['sled'], 0.01); m.gbox(0.05, 0.18, 0.05, sx0 + 0.35, 0.14, sz0 + dz, C['sled'], 0.01)
    for k in range(3): m.gbox(1.0, 0.035, 0.13, sx0, 0.25, sz0 - 0.16 + k * 0.16, C['sled2'], 0.012)
    m.gball(0.2, sx0 + 0.1, 0.3, sz0, C['snow'], (1.6, 0.35, 1.0), 8)
    m.done('yard', matte, ground=0, ao=0.35, shade=0.0)
    m = M(); m.gbox(0.78, 0.68, 0.03, 0, 0, 0, C['glassOn'], 0.0); m.gbox(0.05, 0.68, 0.04, 0, 0, 0.01, C['frame'], 0.0); m.gbox(0.78, 0.05, 0.04, 0, 0, 0.01, C['frame'], 0.0)
    place(m.done('window', matte, ao=0.0, shade=0.0), hx + 0.5, 1.05, hz + 1.17)

    # ── 덤불 둘(눈 얹은 둥근 덩이 — 앞쪽 가운데에 어두운 틈: 눈이 반짝이는 곳)
    def bush(name, seed):
        r = random.Random(seed); m = M(); blobs = [(0, 0.42, 0, 0.6), (-0.52, 0.34, 0.05, 0.46), (0.5, 0.36, 0.0, 0.48), (-0.22, 0.7, -0.12, 0.42), (0.26, 0.72, -0.1, 0.4), (-0.3, 0.3, 0.34, 0.36), (0.34, 0.28, 0.32, 0.34), (0.0, 0.3, -0.4, 0.44)]
        for (x, y, z, rr) in blobs:
            t = r.random(); m.gball(rr, x, y, z, lambda p, t=t: mix(C['leaf2'], C['leaf'], sm(p.z / 0.9) * 0.8 + t * 0.2), (1, 0.92, 1), 10)
        for (x, y, z, rr) in blobs[:5] + [(-0.5, 0.52, -0.2, 0.3), (0.52, 0.5, -0.25, 0.3)]:                  # 눈 모자
            m.gball(rr * 0.82, x * 1.0, y + rr * 0.52, z - 0.04, lambda p: mix(C['snow2'], C['snow'], sm(p.z / 1.1)), (1.0, 0.42, 0.95), 10)
        m.gball(0.27, 0.0, 0.33, 0.42, C['hollow'], (1.25, 0.8, 0.6), 10)                                   # 어두운 틈
        for i in range(7): a = r.uniform(0, math.tau); m.gball(0.045, math.cos(a) * 0.62, r.uniform(0.2, 0.6), abs(math.sin(a)) * 0.5 + 0.05, C['berry'], segs=6)
        return m.done(name, matte, ground=0, ao=0.45, shade=0.1)
    place(bush('bushL', 3), BUSH_L[0], 0, BUSH_L[1]); place(bush('bushR', 8), BUSH_R[0], 0, BUSH_R[1])

    # ── 큰 나무(잎 진 가지 · 가지마다 눈) — 부엉이 가지는 왼쪽 앞으로 뻗는다
    m = M(); bc = lambda p: mix(C['bark2'], C['bark'], sm(p.z / 3.0))
    m.glathe([(0.42, 0), (0.3, 0.25), (0.24, 1.0), (0.2, 2.0), (0.15, 3.0), (0.07, 3.9), (0, 4.1)], bc, 0, 0, 0, 10)
    ox, oy, oz = OWL[0] - TREE[0], OWL[1], OWL[2] - TREE[1]
    limbs = [((0, 2.05, 0), (ox - 0.55, oy - 0.3, oz + 0.12), 0.12, 0.06), ((0.1, 2.5, 0), (1.3, 3.35, 0.3), 0.11, 0.04), ((0, 3.0, 0), (-0.8, 3.9, -0.3), 0.1, 0.03), ((0, 2.8, 0), (0.5, 3.8, -0.9), 0.09, 0.03),
             ((ox * 0.55, oy - 0.2, oz * 0.5), (ox * 0.5 - 0.3, oy + 0.75, oz * 0.5 - 0.35), 0.05, 0.02), ((0.75, 3.0, 0.18), (1.25, 3.0, 0.75), 0.04, 0.015), ((-0.45, 3.5, -0.17), (-1.1, 3.55, 0.2), 0.04, 0.015)]
    for a, b, r0, r1 in limbs: m.limb(a, b, r0, r1, bc, 6)
    for a, b, r0, r1 in limbs[:4]:                                   # 가지 위의 눈
        for t in (0.35, 0.6, 0.85): p = Vector(a).lerp(Vector(b), t); m.gball(0.1, p.x, p.y + r0 * 0.7, p.z, C['snow'], (1.9, 0.5, 1.2), 8)
    m.gball(0.5, 0, 0.06, 0.05, C['snow'], (1.2, 0.3, 1.1), 10)
    m.gball(0.13, ox - 0.35, oy - 0.33, oz + 0.1, C['snow'], (2.2, 0.4, 1.2), 8)
    place(m.done('tree', matte, ground=0, ao=0.4, shade=0.0), TREE[0], 0, TREE[1])

    # ── 얼음 연못(가운데가 원점) — 눈 둔덕 테두리 · 반들반들한 얼음 · 한가운데 구멍(검은 물)
    m = M(); R0 = 1.15; seg = 20
    icecol = lambda p: mix(C['ice2'], C['ice'], sm(0.5 + 0.5 * math.sin(p.x * 5.0 + p.y * 3.0)))
    ring = lambda r, y, wob=0.0: [W(math.cos(-j / seg * math.tau) * r * (1 + wob * math.sin(j * 2.3)), y, math.sin(-j / seg * math.tau) * r * 0.82 * (1 + wob * math.cos(j * 1.7))) for j in range(seg)]
    a, b = ring(R0, 0.03, 0.05), ring(0.34, 0.03)
    for j in range(seg): k = (j + 1) % seg; m.quad([a[j], a[k], b[k], b[j]], icecol, (0, 1, 0))
    m.quad(ring(0.34, 0.005), C['water'], (0, 1, 0))
    for j in range(seg):                                             # 구멍 둘레의 얼음 턱
        an = -j / seg * math.tau; m.gball(0.07, math.cos(an) * 0.36, 0.035, math.sin(an) * 0.3, C['rim'], (1.2, 0.45, 1.0), 6)
    for j in range(14):                                              # 눈 둔덕
        an = j / 14 * math.tau; rr = 0.3 + 0.07 * math.sin(j * 1.9); m.gball(rr, math.cos(an) * (R0 + 0.12), 0.0, math.sin(an) * (R0 + 0.12) * 0.82, lambda p: mix(C['snow2'], C['snow'], sm(p.z / 0.15)), (1.25, 0.45, 1.0), 8)
    for (x, z) in ((-0.55, -0.4), (0.6, 0.35), (-0.3, 0.5)):          # 얼음의 흰 금
        m.quad([W(x, 0.034, z), W(x + 0.3, 0.034, z + 0.03), W(x + 0.31, 0.034, z + 0.05), W(x + 0.01, 0.034, z + 0.02)], C['rim'], (0, 1, 0))
    for i, (x, z) in enumerate(((-1.0, -0.62), (-1.12, -0.48), (-0.9, -0.72))):   # 마른 부들
        m.limb((x, 0, z), (x + 0.05, 0.65 + 0.1 * i, z), 0.014, 0.01, C['twig'], 5); m.gball(0.04, x + 0.05, 0.62 + 0.1 * i, z, C['bark2'], (0.8, 2.2, 0.8), 6)
    place(m.done('pond', gloss, ao=0.2, shade=0.0), POND[0], 0, POND[1])

    # ── 개집(바닥 가운데가 원점 · 문이 +z)
    m = M(); kc = lambda p: mix(C['kennel2'], C['kennel'], sm(p.z / 0.9))
    m.gbox(1.15, 0.82, 1.25, 0, 0.41, 0, kc, 0.03)
    for sx in (-1, 1): m.gbox(0.92, 0.1, 1.45, sx * 0.34, 1.05, 0, lambda p: mix(C['kroof2'], C['kroof'], sm((p.z - 0.8) / 0.5)), 0.03, RY(sx * 38)); m.gbox(0.9, 0.1, 1.47, sx * 0.35, 1.14, 0, C['snow'], 0.045, RY(sx * 38))
    m.quad([W(-0.575, 0.82, 0.627), W(0.575, 0.82, 0.627), W(0, 1.27, 0.627)], C['kennel'], (0, 0, 1)); m.quad([W(0.575, 0.82, -0.627), W(-0.575, 0.82, -0.627), W(0, 1.27, -0.627)], C['kennel2'], (0, 0, -1))
    m.gbox(0.56, 0.5, 0.06, 0, 0.25, 0.61, C['door'], 0.0); m.glathe([(0, 0), (0.28, 0), (0.28, 0.06), (0, 0.06)], C['door'], 0, 0.5, 0.58, 14, RX(90))    # 둥근 문(검다)
    m.gbox(0.42, 0.14, 0.03, 0, 0.98, 0.64, C['plate'], 0.01)                                                 # 문패(뼈다귀 그림)
    m.gbox(0.2, 0.035, 0.012, 0, 0.98, 0.66, C['kennel2'], 0.0)
    for sx in (-1, 1): m.gball(0.03, sx * 0.1, 0.98, 0.662, C['kennel2'], (1, 1.3, 0.4), 6)
    m.gball(0.34, 0, 0.0, 0.85, C['snow'], (1.7, 0.2, 0.8), 8)
    place(m.done('doghouse', matte, ground=0, ao=0.4, shade=0.0), DOGHOUSE[0], 0, DOGHOUSE[1], yaw=20)

    # ── 눈더미(바닥 가운데가 원점)
    m = M(); sc = lambda p: mix(C['snow2'], C['snow'], sm(p.z / 0.5))
    m.gball(0.75, 0, 0.0, 0, sc, (1.3, 0.72, 0.95), 14)
    for (x, y, z, r) in ((-0.6, 0.0, 0.25, 0.42), (0.62, 0.0, 0.18, 0.4), (0.15, 0.32, -0.1, 0.36), (-0.25, 0.2, 0.35, 0.3)): m.gball(r, x, y, z, sc, (1.2, 0.7, 1.0), 10)
    m.limb((0.55, 0.2, -0.2), (0.75, 1.15, -0.3), 0.025, 0.025, C['stick'], 6); m.gbox(0.3, 0.34, 0.03, 0.5, 0.18, -0.17, C['kroof'], 0.01, RY(12))      # 꽂아 둔 눈삽
    place(m.done('drift', matte, ground=0, ao=0.3, shade=0.0), DRIFT[0], 0, DRIFT[1])

    # ── 눈사람(바닥 가운데가 원점 · 앞이 +z) › 탐정 모자
    m = M(); sc = lambda p: mix(C['snow2'], C['snow'], sm(0.35 + p.z / 1.6))
    m.gball(0.5, 0, 0.42, 0, sc, (1, 0.9, 1), 16); m.gball(0.37, 0, 1.0, 0, sc, (1, 0.92, 1), 14); m.gball(0.28, 0, 1.47, 0, sc, segs=14)
    m.lathe([(0.055, 0), (0, 0.3)], C['carrot'], W(0, 1.46, 0.25), 8, RX(90))
    for sx in (-1, 1): m.gball(0.04, sx * 0.1, 1.55, 0.25, C['coal'], segs=8)
    for i in range(5): a = (i - 2) * 0.26; m.gball(0.026, math.sin(a) * 0.16, 1.4 - math.cos(a) * 0.05 + 0.02, 0.245 - abs(a) * 0.05, C['coal'], segs=6)       # 웃는 입
    for y in (0.85, 1.02, 1.17): m.gball(0.04, 0, y, 0.36 - abs(y - 1.0) * 0.25, C['button'], segs=6)
    m.torus(0.27, 0.075, W(0, 1.25, 0), lambda p: C['scarf'] if int((math.atan2(p.y, p.x) + math.pi) / 0.52) % 2 else C['scarf2'], rot=RX(90), segs=18, tube=8)
    m.gbox(0.15, 0.42, 0.06, 0.2, 1.02, 0.27, C['scarf'], 0.02, RY(-14))
    for sx in (-1, 1):                                               # 나뭇가지 팔
        m.limb((sx * 0.3, 1.05, 0), (sx * 0.85, 1.4, 0.1), 0.03, 0.018, C['stick'], 5); m.limb((sx * 0.7, 1.3, 0.08), (sx * 0.82, 1.58, 0.05), 0.016, 0.01, C['stick'], 5); m.limb((sx * 0.72, 1.32, 0.08), (sx * 0.95, 1.3, 0.2), 0.016, 0.01, C['stick'], 5)
    snowman = place(m.done('snowman', matte, ground=0, ao=0.4, shade=0.0), SNOWMAN[0], 0, SNOWMAN[1], yaw=6)
    m = M()                                                          # 탐정 모자(사냥 모자): 둥근 머리 · 앞뒤 챙 · 위로 묶은 귀덮개와 리본
    chk = lambda p: mix(C['hat'], C['hat2'], 0.75 * ((int(math.floor(p.x / 0.07)) + int(math.floor(p.z / 0.07)) + int(math.floor(p.y / 0.07))) % 2))
    m.glathe([(0.3, 0), (0.3, 0.07), (0.27, 0.17), (0.18, 0.27), (0, 0.31)], chk, 0, 0, 0, 14)
    for sz in (-1, 1): m.gball(0.2, 0, 0.03, sz * 0.27, C['hat2'], (1.15, 0.16, 1.0), 10)
    for sx in (-1, 1): m.gball(0.13, sx * 0.2, 0.2, 0, chk, (0.5, 1.0, 1.0), 8)
    m.glathe([(0.31, 0), (0.31, 0.045)], C['hatBand'], 0, 0.02, 0, 14)
    for sx in (-1, 1): m.gball(0.06, sx * 0.07, 0.34, 0, C['bow'], (1.3, 0.7, 0.6), 6)
    m.gball(0.035, 0, 0.34, 0, C['bow'] * 0.7, segs=6)
    place(m.done('hat', matte, ao=0.3, shade=0.0), 0, 1.68, 0, snowman)

    # ── 뼈다귀 · 눈 뭉치(고고 머리에 얹힌다) · 눈덩이
    m = M(); m.lathe([(0, -0.14), (0.04, -0.14), (0.04, 0.14), (0, 0.14)], C['bonec'], (0, 0, 0), 8, RY(90))
    for sx in (-1, 1):
        for sy in (-1, 1): m.ball(0.062, Vector((sx * 0.15, sy * 0.045, 0)), C['bonec'], segs=8)
    place(m.done('bone', matte, ao=0.2, shade=0.0), DRIFT[0], -1.0, DRIFT[1])
    m = M(); sc = lambda p: mix(C['snow2'], C['snow'], sm(0.3 + p.z / 0.3))
    m.gball(0.36, 0, 0.1, 0, sc, (1.0, 0.62, 1.0), 12)
    for i in range(6): a = i / 6 * math.tau; m.gball(0.15, math.cos(a) * 0.3, 0.02 + 0.03 * (i % 2), math.sin(a) * 0.3, sc, (1, 0.9, 1), 8)
    place(m.done('snowcap', matte, ao=0.25, shade=0.0), 0, -1.0, 0)
    m = M(); m.gball(0.2, 0, 0, 0, C['snow'], (1, 0.9, 1), 10)
    for i in range(5): a = i / 5 * math.tau; m.gball(0.09, math.cos(a) * 0.15, 0.06 * math.sin(a * 2), math.sin(a) * 0.15, C['snow2'], segs=6)
    place(m.done('snowball', matte, ao=0.2, shade=0.0), 0, -1.0, 0)

    # ── 손전등(손잡이 가운데가 원점 · 빛은 +z) › 렌즈
    m = M(); m.lathe([(0, -0.12), (0.04, -0.12), (0.046, -0.1), (0.046, 0.07), (0.06, 0.09), (0.095, 0.17), (0.1, 0.2), (0.085, 0.2), (0, 0.19)], lambda p: C['torchH'] if p.y < -0.085 else (C['grip'] if p.y > 0.085 else mix(C['torch2'], C['torch'], sm(0.5 + p.z / 0.08))), (0, 0, 0), 12, RX(90))
    m.gbox(0.03, 0.02, 0.05, 0, 0.05, 0.0, C['torchH'], 0.006)
    torch = place(m.done('torch', gloss, ao=0.0, shade=0.0), 0, -1.0, 0)
    m = M(); m.lathe([(0, 0), (0.084, 0)], C['lens'], (0, 0, 0), 12, RX(90))
    place(m.done('torchLens', gloss, ao=0.0, shade=0.0), 0, 0, 0.202, torch)

    # ── 발자국 세 가지(납작한 자국 — 가운데가 원점 · 발끝이 +z)
    m = M(); wc = C['snow3']                                         # 오리: 물갈퀴(세 발가락 사이가 이어진 세모) + 뒤꿈치 점
    m.quad([W(0, 0, -0.11), W(-0.13, 0, 0.07), W(-0.085, 0, 0.11), W(-0.04, 0, 0.085), W(0, 0, 0.14), W(0.04, 0, 0.085), W(0.085, 0, 0.11), W(0.13, 0, 0.07)], wc, (0, 1, 0))
    m.disc(0, -0.125, 0.028, 0.028, wc, 0, 6)
    place(m.done('printDuck', matte, ao=0.0, shade=0.0), 0, -1.0, 0)
    m = M()                                                          # 고양이: 작고 둥근 볼록살 + 발가락 넷(발톱 없음)
    m.disc(0, -0.03, 0.062, 0.05, wc, 0, 10)
    for (x, z) in ((-0.068, 0.035), (-0.026, 0.072), (0.026, 0.072), (0.068, 0.035)): m.disc(x, z, 0.026, 0.03, wc, 0, 8)
    place(m.done('printCat', matte, ao=0.0, shade=0.0), 0, -1.0, 0)
    m = M()                                                          # 강아지: 크고 세모난 볼록살 + 길쭉한 발가락 넷 + 발톱 점
    m.quad([W(0, 0, 0.035), W(0.085, 0, -0.02), W(0.095, 0, -0.085), W(0.045, 0, -0.115), W(0, 0, -0.095), W(-0.045, 0, -0.115), W(-0.095, 0, -0.085), W(-0.085, 0, -0.02)], wc, (0, 1, 0))
    for (x, z, r) in ((-0.105, 0.045, 25), (-0.04, 0.105, 8), (0.04, 0.105, -8), (0.105, 0.045, -25)):
        m.disc(x, z, 0.036, 0.05, wc, 0, 8, r); m.disc(x * 1.22, z + 0.07, 0.012, 0.018, wc, 0, 5, r)
    place(m.done('printDog', matte, ao=0.0, shade=0.0), 0, -1.0, 0)

def export():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
