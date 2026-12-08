"""남한산성 두 번째 묶음 — namhan2.glb (2026-12-08). 1636~37 병자호란 겨울, 남한산성 놀이에 더 쓰는 살림 · 사람 무리 · 먼 진영 · 암문.
첫 묶음(make_namhan.py → namhan.glb)과 같은 그림체: 또렷한 저폴리 + 꼭짓점 색 음영 + 구운 구석 그늘(AO). 바깥 것 위에는 눈.
도구(fin · slim_glb · 성벽 함수 …)는 make_namhan.py 에서 그대로 옮겨 왔다(그 파일을 부르지 않는다).

좌표: 블렌더 z 위 · 앞 = -y · 미터(내보내면 three 에서 y 위 · 앞 = +z). 물체마다 원점 = 바닥 가운데(발밑) — 다른 것은 아래에 적었다.
읽는 쪽: kit.js 의 loadArt('namhan2') → art()/artInst()/artGeo() — 재질 이름 = 색, 꼭짓점 색 = 음영.
재질 이름이 약속: tint_army(먼 진영 · 쓰러진 깃발 천) · tint_envoy(사신 깃발 천) 은 장면이 색을 정한다.
     glow_* = 스스로 빛남(꼭짓점 색 1): glow_fire_o · glow_fire_m · glow_fire_y(불꽃) · glow_coal(숯불) · glow_silk(초롱 붉은 비단) · glow_paper(등 창호지).
글자 · 표지 · 나라 상징 · 무기 · 피는 없다(깃발 천은 민짜).
파일: 법선 8비트(KHR_mesh_quantization) · 꼭짓점 색 8비트 · 땅에 닿은 밑면은 버림(손에 드는 작은 것은 남김) · 눈 면은 매끈.

탈것 · 길
  nh_palanquin    가마(몸 0.76×1.0 · 다리 위 z 0.3~1.3 · 앞(−y)에 발(簾) · 옆 창 · 우진각 지붕 + 눈 · 꼭대기 ≈1.6).
                  메는 채 둘이 y 로 3.4(x ±0.46 · 높이 z 0.55). 땅에 내려놓은 꼴 — 멜 때는 장면이 ≈0.7 올린다(채 = 어깨 ≈1.25).
  nh_signpost     갈림길 이정표(네모 기둥 2.2 + 뾰족 갓 · 꼭대기 2.4 · 화살 판 둘(+x 쪽 z 1.85 · −x 쪽 z 1.55, 글자 없음) · 밑에 돌 · 눈).
방 안 · 글
  nh_desk         서안(0.9 × 0.45 × 0.32 · 양 끝이 들린 판 · 서랍 앞판).          윗면 z 0.30(물건 얹는 높이).
  nh_brush        붓(누운 꼴 · x 로 0.255 · 붓끝 = +x · 굵기 지름 0.017).
  nh_inkstone     벼루(0.2 × 0.13 × 0.03 · 연지(먹물 웅덩이 −x) · 먹 하나).
  nh_scroll       두루마리(x 로 0.35 · 지름 0.07 · 가운데 붉은 끈 + 늘어진 끈).
  nh_paper        종이 한 장(0.5 × 0.36 · 두께 0.002 · x 양 끝이 살짝 말려 올라감 ≈0.03).
  nh_letter_piece 찢긴 종이 조각(≈0.18 · 들쭉날쭉 · 두께 0.002 · 조금 휨).
  nh_candle       촛대(놋 받침 · 초 · 불꽃 glow · 높이 ≈0.41).
  nh_screen       병풍(여섯 폭 지그재그 · 너비 ≈2.4 · 높이 1.6 · 앞(−y)에 먹빛 산 두 겹 · 뒤는 민 종이).
  nh_lantern      손 초롱(손잡이 대 0.9 · 원점 = 대 밑(손) · 초롱은 +x 0.17 에 매달림 · 붉은 비단 glow_silk + 푸른 위 · 아래 띠).
  nh_lantern_post 마당 등(돌 받침 · 나무 기둥 · 창호지 등 상자 glow_paper · 작은 지붕 + 눈 · 높이 ≈2.2).
성
  nh_secret_gate  암문 — nh_wall 과 같은 8 m 마디(x −4…4 · 걷는 길 z 4.5 · 여장 넷 · 바깥 −y y −1.5→−1.25 · 안 y +1.25) 가운데에
                  반원 문길(너비 1.2 · 높이 1.8 · y 로 뚫림) + 닫힌 널문(문길 속 y −0.55 · 두께 0.1). 양 끝이 nh_wall 과 이음매 없이 이어진다.
                  문 앞뒤 눈 더미는 문길 앞(x ±0.9 안)만 비었다.
  nh_basket_rope  줄에 매단 바구니(지름 ≈0.52 · 원점 = 바구니 밑 · 세 가닥이 z 0.78 에서 모여 한 줄로 z 5.3 까지).
먼 진영(나라 상징 · 무기 없음)
  nh_army_flags   멀리 보이는 진영(≈18 × 8 · 깃대 열넷 4.6~6.2 m · 천 tint_army · 낮고 어두운 사람 덩어리 · 높이 ≈6.2). 앞 = −y.
  nh_flag_fallen  눈에 쓰러진 깃대 하나(x 로 5 m · 천 tint_army 가 −y 쪽 눈 위에 늘어짐 · 눈 조금).
  nh_envoy_flag   사신 깃발(깃대 4.5 · 가로대에 늘어진 민 천 tint_envoy 0.95 × 2.3 · +x 쪽) — 받침 없음(사람 손 · 눈에 꽂음).
살림 · 사람
  nh_ration_table 배급 상(2.4 × 0.7 · 높이 0.7 · 밥그릇 여덟 · 되 하나(평미레) · 밥 함지박 + 주걱).
  nh_bowl         밥그릇 하나(지름 0.14 · 높이 ≈0.095 · 흰 밥이 소복).
  nh_crowd        겨울옷 백성 여섯(서 있는 남자 둘 · 여자 하나 · 아이 하나 · 웅크려 앉은 둘 · ≈3 × 2) — 얼굴 없음. 앞 = −y.
  nh_sack_open    풀어 놓은 가마니(서 있는 섬 높이 ≈0.76 · 위가 열려 쌀이 보임 · 앞(−y)에 쏟아진 쌀 · 바가지 · 전체 ≈0.9).
  nh_brazier      화로(쇠 화로 · 세 발 · 고리 손잡이 · 숯불 glow_coal · 높이 ≈0.6).
실행: blender -b --python kworld/tools/blender/make_namhan2.py            → kworld/scene/assets/namhan2.glb
      blender -b --python kworld/tools/blender/make_namhan2.py -- --preview <폴더>   → 내보낸 뒤 Cycles 로 묶음별 미리보기 그림"""
import sys, os, math, random
sys.dont_write_bytecode = True   # 도구 폴더에 __pycache__ 를 새로 만들지 않게
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kw_lib import *
import kw_bake   # noqa: F401 — B._take 를 '옮긴 뒤 면 방향을 다시 셈' 으로 바꿔 끼운다
from mathutils import noise as mnoise
from mathutils.bvhtree import BVHTree

ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
PREVIEW = ARGV[ARGV.index('--preview') + 1] if '--preview' in ARGV else None

reset()
PAL = [
    # 눈 · 돌 · 흙
    ('snow', 0xf4f8fb), ('snow_s', 0xdde7ef),
    ('stone', 0xb9b3a7), ('stone_l', 0xcfcabe), ('stone_d', 0x958f84), ('stone_top', 0xc7c1b4), ('mortar', 0x77716a), ('pave', 0xa8a296),
    ('rock', 0x8e8c86), ('rock_d', 0x6c6a66), ('ash', 0x8c8884), ('char', 0x2e2824),
    # 나무 · 기와
    ('wood', 0x8e6844), ('wood_d', 0x5e422a), ('wood_l', 0xbc9c6c), ('wood_old', 0x8a7458), ('lacquer', 0x7a2e22), ('lacquer_d', 0x4e1c16),
    ('tile', 0x4e5664), ('tile_d', 0x363c48), ('ridge', 0x3c424e), ('dark', 0x2a2420), ('paper', 0xeee6cc), ('paper_d', 0xcfc4a6), ('paper_old', 0xe4d6b2),
    ('lattice', 0x704e32), ('iron', 0x3c3c40), ('iron_l', 0x6a6e76), ('gold', 0xe0b040), ('brass', 0xc89a3a), ('brass_d', 0x8e6a26),
    ('bamboo', 0xc8ac64), ('ink', 0x1e1814), ('inkstone', 0x34343a), ('inkstone_l', 0x4a4a52), ('wax', 0xf2ead6),
    # 짚 · 천
    ('straw', 0xdcb86e), ('straw_d', 0xb29050), ('straw_l', 0xe8cc8a), ('rope', 0xb69862), ('blind', 0xd8c088),
    ('silk', 0xe8dcbc), ('silk_band', 0x2e3e62), ('inkwash', 0x6e6c6a), ('inkwash_l', 0xa29e96), ('screen_back', 0xd8ccae),
    ('lamp_blue', 0x2f4a8a), ('tassel', 0xd8402e), ('red', 0xa8402a), ('robe_blue', 0x3a5a8a),
    # 사람 · 살림
    ('skin', 0xe0b28a), ('hair', 0x1e1a1a), ('shoe', 0x3a3028), ('cloth_w', 0xece6d8), ('cloth_g', 0xa8a49a), ('cloth_b', 0x8a6a4a),
    ('cloth_d', 0x5c5048), ('cloth_y', 0xc8b48a), ('rice_w', 0xf7f3e8), ('bowl', 0x8a5a34), ('gourd', 0xd8c088),
    ('army_d', 0x34302e), ('army_m', 0x4a4440), ('army_h', 0x24201e),
    # 불 · 빛 · 색은 장면이
    ('glow_fire_o', 0xff6a24), ('glow_fire_m', 0xffa23a), ('glow_fire_y', 0xffe27a), ('glow_coal', 0xff7a2a),
    ('glow_silk', 0xff6a48), ('glow_paper', 0xffdc96),
    ('tint_army', 0x8a3a2a), ('tint_envoy', 0xd8b84a)]
for _n, _c in PAL:
    mat(_n, _c, emit=_c if _n.startswith('glow') else None)

# ═════════ 도구(make_gando.py · make_bongo.py 에서 그대로 옮김 — 같은 그림체 · 같은 음영) ═════════
def wob(k=0.12, seed=1):
    rr = random.Random(seed)
    table = {}

    def f(v):
        key = (round(v.x, 3), round(v.y, 3), round(v.z, 3))
        if key not in table:
            table[key] = 1 + (rr.random() - 0.5) * 2 * k
        return v * table[key]
    return f


def frame(p0, p1, hint=(1, 0, 0)):
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    L = d.length
    Z = d / L
    h = Vector(hint)
    if abs(Z.dot(h.normalized())) > 0.95:
        h = Vector((0, 1, 0)) if abs(Z.y) < 0.95 else Vector((1, 0, 0))
    Y = Z.cross(h).normalized()
    X = Y.cross(Z)
    return (p0, X, Y, Z, L)


def fmat(F, t0, t1, ox=0.0, oy=0.0):
    p0, X, Y, Z, L = F
    T = p0 + Z * (L * (t0 + t1) / 2) + X * ox + Y * oy
    return Matrix(((X.x, Y.x, Z.x, T.x), (X.y, Y.y, Z.y, T.y), (X.z, Y.z, Z.z, T.z), (0, 0, 0, 1))), L * (t1 - t0)


def fbox(b, F, t0, t1, w, d, m, ox=0.0, oy=0.0, taper=0.0, dtaper=0.0, **k):
    M, h = fmat(F, t0, t1, ox, oy)

    def f(v):
        s = v.z / (h / 2)
        return M @ Vector((v.x * (1 + taper * s), v.y * (1 + dtaper * s), v.z))
    b.box((w, d, h), (0, 0, 0), m, f=f, **k)


def fcone(b, F, t0, t1, r0, r1, m, ox=0.0, oy=0.0, seg=6, **k):
    M, h = fmat(F, t0, t1, ox, oy)
    b.cone(r0, r1, h, (0, 0, 0), m, seg=seg, f=lambda v: M @ v, **k)


def limb(b, p0, p1, r0, r1, m, seg=6, hint=(1, 0, 0), **k):
    k.setdefault('cap', max(r0, r1) > 0.035)   # 남한산성: 가는 줄·가지는 마구리 없이(안 보임)
    fcone(b, frame(p0, p1, hint), 0, 1, r0, r1, m, seg=seg, **k)


def obox(b, p0, p1, w, d, m, hint=(1, 0, 0), **k):
    fbox(b, frame(p0, p1, hint), 0, 1, w, d, m, **k)


def tp(F, x, y, t):
    """몸통 틀 F 안의 점(x 옆, y 등 쪽(+) / 배 쪽(-), t = 몸통 길이 비율)."""
    p0, X, Y, Z, L = F
    return tuple(p0 + X * x + Y * y + Z * (t * L))


def lath(b, F, prof, m, sy=0.66, seg=10, cap=True, **k):
    """틀 F 를 따라 돌려 만든 모양. prof = [(반지름, t), …], t = 틀 길이 비율. 깊이(앞뒤)는 sy 배."""
    p0, X, Y, Z, L = F
    M = Matrix(((X.x, Y.x, Z.x, p0.x), (X.y, Y.y, Z.y, p0.y), (X.z, Y.z, Z.z, p0.z), (0, 0, 0, 1)))
    b.lathe([(r, t * L) for r, t in prof], (0, 0, 0), m, seg=seg, cap=cap, f=lambda v: M @ Vector((v.x, v.y * sy, v.z)), **k)


def shell(b, nx, ny, outer, inner, m, **k):
    """두께 있는 휜 판: outer(u, v)·inner(u, v) → 점. 앞뒤와 가장자리를 다 닫는다."""
    t = bmesh.new()
    A = [[t.verts.new(Vector(outer(i / nx, j / ny))) for j in range(ny + 1)] for i in range(nx + 1)]
    Bv = [[t.verts.new(Vector(inner(i / nx, j / ny))) for j in range(ny + 1)] for i in range(nx + 1)]
    for i in range(nx):
        for j in range(ny):
            t.faces.new((A[i][j], A[i + 1][j], A[i + 1][j + 1], A[i][j + 1]))
            t.faces.new((Bv[i][j + 1], Bv[i + 1][j + 1], Bv[i + 1][j], Bv[i][j]))
    ring = [(i, 0) for i in range(nx)] + [(nx, j) for j in range(ny)] + [(i, ny) for i in range(nx, 0, -1)] + [(0, j) for j in range(ny, 0, -1)]
    for q in range(len(ring)):
        a, c = ring[q], ring[(q + 1) % len(ring)]
        t.faces.new((A[a[0]][a[1]], Bv[a[0]][a[1]], Bv[c[0]][c[1]], A[c[0]][c[1]]))
    return b._take(t, m, **k)


def paint(b, n0, pred, m):
    """n0 번째 면부터, pred(법선, 가운데) 가 참인 면의 재질을 m 으로."""
    b.bm.normal_update()
    b.bm.faces.ensure_lookup_table()
    mi = b._mi(m)
    for i in range(n0, len(b.bm.faces)):
        fc = b.bm.faces[i]
        if pred(fc.normal, fc.calc_center_median()):
            fc.material_index = mi


def nf(b):
    return len(b.bm.faces)


def nvt(b):
    return len(b.bm.verts)


def drop(b, v0, to=-0.04):
    """v0 번째 꼭짓점부터 새로 얹은 조각을 바닥(z = to)에 앉힌다."""
    b.bm.verts.ensure_lookup_table()
    vs = [b.bm.verts[i] for i in range(v0, len(b.bm.verts))]
    dz = to - min(v.co.z for v in vs)
    for v in vs:
        v.co.z += dz


def strap(b, pts, w, m, th=0.012, **k):
    for p0, p1 in zip(pts, pts[1:]):
        obox(b, p0, p1, w, th, m, hint=(0, 1, 0) if abs(p0[1] - p1[1]) < 0.1 else (1, 0, 0), jit=0, **k)


def ribbon(b, pts, nrm, w, m, lift=0.03, **k):
    """곡면 위를 따라가는 띠(새끼줄·끈) — 한 겹."""
    t = bmesh.new()
    Lv, Rv = [], []
    n = len(pts)
    for i, p in enumerate(pts):
        tan = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        side = tan.cross(nrm[i]).normalized()
        q = p + nrm[i] * lift
        Lv.append(t.verts.new(q - side * w / 2))
        Rv.append(t.verts.new(q + side * w / 2))
    for i in range(n - 1):
        t.faces.new((Lv[i], Rv[i], Rv[i + 1], Lv[i + 1]))
    return b._take(t, m, **k)


def scale_all(b, k):
    for v in b.bm.verts:
        v.co *= k

# ═════════ 마무리: 음영 + 구석 그늘(AO)을 꼭짓점 색에 ═════════
def _dirs(n):
    out = []
    for i in range(n):
        u = (i + 0.5) / n
        a = i * 2.399963
        r = math.sqrt(u)
        out.append((math.cos(a) * r, math.sin(a) * r, math.sqrt(max(0.0, 1 - u))))
    return out


DIRS = _dirs(16)
STATS = {}


def fin(b, name, smooth=38, shade=(0.8, 1.04), under=0.22, ao=None, ao_lo=0.34, ao_pow=0.9, nz=3.0, ground=True, facejit=0.0, origin=(0, 0, 0), note=''):
    """b 를 물체로: 꼭짓점마다 ①높이 밝기 ②아래 보는 면 어둡게 ③자리 잡음 ④구석 그늘(광선 24개, 땅 z=0 포함)을 곱해 꼭짓점 색으로.
    면이 열린 조각(잎·천·띠)은 양쪽 중 트인 쪽 그늘을 쓴다. 다른 조각 속에 묻힌 꼭짓점은 중간 밝기로 둔다(옆 면이 시커멓게 번지지 않게)."""
    bm = b.bm
    bm.normal_update()
    if ground:   # 땅에 붙은 밑면(어디서도 안 보임)은 버린다
        dead = [fc for fc in bm.faces if fc.normal.z < -0.97 and max(v.co.z for v in fc.verts) < 0.03]
        if dead:
            bmesh.ops.delete(bm, geom=dead, context='FACES_ONLY')
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    cs = [v.co for v in bm.verts]
    lo = Vector((min(c.x for c in cs), min(c.y for c in cs), min(c.z for c in cs)))
    hi = Vector((max(c.x for c in cs), max(c.y for c in cs), max(c.z for c in cs)))
    ext = hi - lo
    z0, z1 = lo.z, hi.z
    if ao is None:
        ao = max(0.16, min(1.6, 0.15 * max(ext.x, ext.y, ext.z)))
    bvh = BVHTree.FromBMesh(bm)
    tl, jl = b.tone, b.jit
    nd = len(DIRS)
    vs = [1.0] * len(bm.verts)
    for v in bm.verts:
        n = v.normal.copy()
        if n.length < 1e-6:
            n = Vector((0, 0, 1))

        def occ(nn):
            t1 = nn.orthogonal().normalized()
            t2 = nn.cross(t1)
            p = v.co + nn * 0.004
            free = 0
            for dx, dy, dz in DIRS:
                d = t1 * dx + t2 * dy + nn * dz
                if ground and d.z < -1e-3 and p.z > -0.03 and max(p.z, 0.0) / -d.z < ao:
                    continue
                if bvh.ray_cast(p, d, ao)[0] is None:
                    free += 1
            return free / nd
        a = occ(n)
        if a < 0.5:
            a = max(a, occ(-n))
        if a < 0.06:
            a = 0.5
        fs = v.link_faces
        tn = sum(f[tl] for f in fs) / len(fs) if fs else 1.0
        jt = sum(f[jl] for f in fs) / len(fs) if fs else 0.05
        h = (v.co.z - z0) / ((z1 - z0) or 1)
        g = (shade[0] + (shade[1] - shade[0]) * h) * (1 - under * max(0.0, -n.z)) * tn
        g *= 1 + jt * 1.6 * mnoise.noise(v.co * nz)
        g *= ao_lo + (1 - ao_lo) * a ** ao_pow
        vs[v.index] = max(0.0, min(1.0, g))
    col = bm.loops.layers.color.new('Col')
    rr = random.Random(sum(map(ord, name)))
    for fc in bm.faces:
        j = 1 + (rr.random() - 0.5) * 2 * facejit if facejit else 1.0
        for lp in fc.loops:
            g = max(0.0, min(1.0, vs[lp.vert.index] * j))
            lp[col] = (g, g, g, 1)
    for v in bm.verts:
        v.co -= Vector(origin)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for nm in b.mats:
        me.materials.append(MATS[nm])
    si = {i for i, m in enumerate(me.materials) if m.name == 'snow'}   # 눈은 늘 매끈하게(꼭짓점을 나눠 써서 가벼움)
    for p in me.polygons:
        p.use_smooth = smooth > 0 or p.material_index in si
    if hasattr(me, 'set_sharp_from_angle'):
        me.set_sharp_from_angle(angle=math.radians(smooth if smooth > 0 else 50))
    ob = bpy.data.objects.new(name, me)
    ob.location = origin
    bpy.context.scene.collection.objects.link(ob)
    tris = sum(len(p.vertices) - 2 for p in me.polygons)
    STATS[name] = dict(tris=tris, x=(lo.x - origin[0], hi.x - origin[0]), y=(lo.y - origin[1], hi.y - origin[1]), z=(lo.z - origin[2], hi.z - origin[2]), note=note,
                       mats=sorted({m.name for m in me.materials if m.name.startswith('tint_')}))
    return ob

# ── 잎 덩이 · 나무 줄기(make_bongo.py) ──
def blob(b, c, r, m, sc=(1, 1, 0.82), seed=1, sub=2, flat=0.42, k=0.15, rot=0.0, jit=0.09):
    """잎 덩이: 울퉁불퉁한 공, 아래는 조금 납작(구름처럼)."""
    tab = {}
    rr = random.Random(seed)

    def f(v):
        key = (round(v.x, 3), round(v.y, 3), round(v.z, 3))
        if key not in tab:
            tab[key] = 1 + (rr.random() - 0.5) * 2 * k
        v = v * tab[key]
        if v.z < -flat * r:
            v.z = -flat * r + (v.z + flat * r) * 0.3
        return v
    b.ball(r, tuple(c), m, sub=sub, scale=sc, rot=(0, 0, rot), f=f, jit=jit)


def crown(b, ctr, R, n, rmin, rmax, mats, seed, sub=2, sc=(1, 1, 0.82), inner=0.45):
    """잎 덩이 n 개를 타원체(R) 겉껍질 쪽에 겹치지 않게 흩는다. 위 = mats[0](밝음) · 가운데 = mats[1] · 아래 = mats[2]."""
    rr = random.Random(seed)
    pts = []
    tries = 0
    while len(pts) < n and tries < 6000:
        tries += 1
        u = Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-1, 1)))
        if u.length > 1 or u.length < inner:
            continue
        p = Vector((ctr[0] + u.x * R[0], ctr[1] + u.y * R[1], ctr[2] + u.z * R[2]))
        r = rr.uniform(rmin, rmax)
        if any((p - q).length < (r + rq) * 0.66 for q, rq in pts):
            continue
        pts.append((p, r))
    for i, (p, r) in enumerate(pts):
        up = (p.z - ctr[2]) / R[2]
        m = mats[0] if up > 0.3 else mats[1] if up > -0.4 else mats[2]
        blob(b, p, r, m, sc=sc, seed=seed * 31 + i, sub=sub, rot=rr.random() * 6.28)
    return pts


def trunk(b, h, r0, m, seg=8, lean=(0.0, 0.0), bow=(0.0, 0.0), rings=None, base=(0, 0), top=0.28):
    prof = rings or [(r0 * 1.22, 0.0), (r0, 0.5), (r0 * 0.86, h * 0.32), (r0 * 0.62, h * 0.62), (r0 * top, h)]

    def f(v):
        z = v.z
        s = math.sin(math.pi * z / h)
        return Vector((v.x + base[0] + lean[0] * z + bow[0] * s, v.y + base[1] + lean[1] * z + bow[1] * s, z))
    b.lathe(prof, (0, 0, 0), m, seg=seg, f=f, jit=0.04)
    return lambda z: Vector((base[0] + lean[0] * z + bow[0] * math.sin(math.pi * z / h), base[1] + lean[1] * z + bow[1] * math.sin(math.pi * z / h), z))

def slim_glb(path, qnorm=False):
    """내보낸 glb 를 가볍게(glTF 2.0 표준 안에서): 꼭짓점 색 16비트 → 8비트(정규화) · 법선·색의 min/max 빼기 ·
    위치 min/max 소수 넷째 자리(바깥쪽으로 올림/내림) · JSON 빈칸 없애기. kit.js 는 C.getX() 로 읽으므로 그대로 0~1."""
    import struct
    import json
    d = open(path, 'rb').read()
    L = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + L])
    off = 20 + L
    BL = struct.unpack('<I', d[off:off + 4])[0]
    binb = d[off + 8: off + 8 + BL]
    used = {}
    for i, acc in enumerate(j['accessors']):
        used.setdefault(acc.get('bufferView'), []).append(i)
    cview = {}
    nacc = set()   # 남한산성: qnorm 이면 법선을 8비트(정규화)로 — KHR_mesh_quantization(three GLTFLoader 가 읽음)
    for m in j['meshes']:
        for pr in m['primitives']:
            if qnorm and 'NORMAL' in pr['attributes']:
                nacc.add(pr['attributes']['NORMAL'])
    for m in j['meshes']:
        for pr in m['primitives']:
            a = pr['attributes']
            for k in ('NORMAL', 'COLOR_0'):
                if k in a:
                    acc = j['accessors'][a[k]]
                    acc.pop('min', None)
                    acc.pop('max', None)
            if 'COLOR_0' in a:
                acc = j['accessors'][a['COLOR_0']]
                bv = acc.get('bufferView')
                if acc['componentType'] == 5123 and len(used.get(bv, [])) == 1 and 'byteStride' not in j['bufferViews'][bv]:
                    cview[bv] = a['COLOR_0']
    # 접근자마다 바이트를 떼어 낸 뒤, 같은 꼴끼리 bufferView 하나에 모은다(뷰 1900여 개 → 넷: JSON 이 크게 준다)
    role = {}
    for m in j['meshes']:
        for pr in m['primitives']:
            if 'indices' in pr:
                role[pr['indices']] = 'idx'
            for k, ai in pr['attributes'].items():
                role[ai] = 'attr'
    CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
    NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    chunks = []
    for ai, acc in enumerate(j['accessors']):
        bv = j['bufferViews'][acc['bufferView']]
        o0 = bv.get('byteOffset', 0) + acc.get('byteOffset', 0)
        esz = CS[acc['componentType']] * NC[acc['type']]
        if bv.get('byteStride', esz) != esz:
            raise RuntimeError('interleaved view — slim_glb 가 다루지 않음')
        if acc['bufferView'] in cview:
            n = acc['count'] * NC[acc['type']]
            vals = struct.unpack('<%dH' % n, binb[o0:o0 + n * 2])
            raw = bytes((v * 255 + 32767) // 65535 for v in vals)
            acc['componentType'] = 5121
            acc['normalized'] = True
            esz = NC[acc['type']]
        elif ai in nacc and acc['componentType'] == 5126:
            n = acc['count']
            vals = struct.unpack('<%df' % (n * 3), binb[o0:o0 + n * 12])
            out_ = bytearray(n * 4)
            for i in range(n):
                for c in range(3):
                    out_[i * 4 + c] = max(-127, min(127, round(vals[i * 3 + c] * 127))) & 0xFF
            raw = bytes(out_)
            acc['componentType'] = 5120
            acc['normalized'] = True
            esz = 4
        else:
            raw = binb[o0:o0 + acc['count'] * esz]
        key = ('idx', 0) if role.get(ai) == 'idx' else ('attr', esz) if role.get(ai) == 'attr' else ('other', ai)
        chunks.append((key, ai, raw))
    groups = {}
    for key, ai, raw in chunks:
        groups.setdefault(key, []).append((ai, raw))
    out = bytearray()
    views = []
    for key, items in groups.items():
        while len(out) % 4:
            out.append(0)
        v0 = len(out)
        vi = len(views)
        for ai, raw in items:
            while (len(out) - v0) % 4:
                out.append(0)
            acc = j['accessors'][ai]
            acc['bufferView'] = vi
            acc['byteOffset'] = len(out) - v0
            if acc['byteOffset'] == 0:
                acc.pop('byteOffset')
            out += raw
        view = dict(buffer=0, byteOffset=v0, byteLength=len(out) - v0)
        if key[0] == 'idx':
            view['target'] = 34963
        elif key[0] == 'attr':
            view['target'] = 34962
            if len(items) > 1:
                view['byteStride'] = key[1]
        views.append(view)
    while len(out) % 4:
        out.append(0)
    j['bufferViews'] = views
    if nacc:
        for key in ('extensionsUsed', 'extensionsRequired'):
            j[key] = sorted(set(j.get(key, [])) | {'KHR_mesh_quantization'})
    j['buffers'][0]['byteLength'] = len(out)
    for acc in j['accessors']:
        if 'min' in acc and acc['componentType'] == 5126:
            acc['min'] = [math.floor(x * 1e4) / 1e4 for x in acc['min']]
            acc['max'] = [math.ceil(x * 1e4) / 1e4 for x in acc['max']]
    js = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode('utf-8')
    while len(js) % 4:
        js += b' '
    total = 12 + 8 + len(js) + 8 + len(out)
    with open(path, 'wb') as fo:
        fo.write(struct.pack('<III', 0x46546C67, 2, total))
        fo.write(struct.pack('<II', len(js), 0x4E4F534A) + js)
        fo.write(struct.pack('<II', len(out), 0x004E4942) + bytes(out))
    print('SLIM', path, os.path.getsize(path), 'bytes · colors->u8', len(cview))


def glow_full(ob):
    """빛나는 조각(glow*)은 그늘 없이 꼭짓점 색 1 로 — kit 가 재질 색 × 꼭짓점 색으로 칠하므로."""
    me = ob.data
    ca = me.color_attributes.get('Col')
    gi = {i for i, m in enumerate(me.materials) if m.name.startswith('glow')}
    if ca is None or not gi:
        return ob
    for p in me.polygons:
        if p.material_index in gi:
            for li in p.loop_indices:
                ca.data[li].color = (1.0, 1.0, 1.0, 1.0)
    return ob


def xform(b, v0, M):
    """v0 번째 꼭짓점부터 새로 얹은 조각을 행렬 M 으로 옮긴다(기울이기·돌리기)."""
    b.bm.verts.ensure_lookup_table()
    for i in range(v0, len(b.bm.verts)):
        v = b.bm.verts[i]
        v.co = M @ v.co


def set_mat(b, i0, i1, m):
    b.bm.faces.ensure_lookup_table()
    mi = b._mi(m)
    for i in range(i0, i1):
        b.bm.faces[i].material_index = mi



# ═════════ 남한산성 묶음에서 더 쓰는 도구 ═════════
def per(x, L, terms):
    """주기 L 인 물결(성벽 끝끼리 이을 때 눈 높낮이가 맞게): terms = [(k, 크기, 위상)]."""
    return sum(a * math.sin(2 * math.pi * k * x / L + ph) for k, a, ph in terms)


def quad(b, m, p, tone=1.0, jit=0.05):
    """네 점으로 얇은 면 하나(돌 한 장의 얼굴 · 창호 살)."""
    P = [Vector(q) for q in p]
    b.grid(1, 1, lambda u, v: tuple(P[0] * (1 - u) * (1 - v) + P[1] * u * (1 - v) + P[2] * u * v + P[3] * (1 - u) * v), m, tone=tone, jit=jit)


def poly(b, m, pts, tone=1.0, jit=0.05):
    t = bmesh.new()
    t.faces.new([t.verts.new(tuple(p)) for p in pts])
    return b._take(t, m, tone=tone, jit=jit)


def prism_x(b, pts, x0, x1, m, **k):
    """yz 평면 다각형 pts 를 x0 → x1 로 민 기둥(성벽 몸 · 여장 지붕돌)."""
    t = bmesh.new()
    a = [t.verts.new((x0, y, z)) for y, z in pts]
    c = [t.verts.new((x1, y, z)) for y, z in pts]
    n = len(pts)
    t.faces.new(a)
    t.faces.new(list(reversed(c)))
    for i in range(n):
        j = (i + 1) % n
        t.faces.new((a[i], a[j], c[j], c[i]))
    return b._take(t, m, **k)


def rows(z0, z1, n, k=0.9):
    """돌 켜 높이: 아래가 크고 위로 갈수록 작다."""
    hs = [k ** i for i in range(n)]
    s = (z1 - z0) / sum(hs)
    out = [z0]
    for h in hs:
        out.append(out[-1] + h * s)
    return out


def courses(rr, a0, a1, zs, blen, mats=('stone', 'stone_l', 'stone_d')):
    out = []
    for r in range(len(zs) - 1):
        a = a0
        first = True
        while a < a1 - 1e-6:
            L = blen * (0.35 + rr.random() * 0.45) if first and r % 2 else blen * (0.7 + rr.random() * 0.6)
            first = False
            bb = min(a1, a + L)
            if a1 - bb < blen * 0.35:
                bb = a1
            q = rr.random()
            out.append((a, bb, zs[r], zs[r + 1], 0.88 + rr.random() * 0.2, mats[0] if q < 0.55 else mats[1] if q < 0.8 else mats[2]))
            a = bb
    return out


def face_y(b, rr, x0, x1, zs, blen, yf, side, g=0.05, rel=0.03):
    """y 쪽을 보는 다듬은 돌 쌓은 면: yf(z) = 면의 y(들여쌓기면 z 에 따라), side = 보는 쪽(−1 앞 · +1 뒤). 돌 사이로 속(mortar)이 줄눈처럼 비친다."""
    for a, bb, za, zb, t, m in courses(rr, x0, x1, zs, blen):
        o = side * (0.012 + rr.random() * rel)
        z0, z1 = za + g / 2, zb - g / 2
        xa, xb = a + g / 2, bb - g / 2
        quad(b, m, [(xa, yf(z0) + o, z0), (xb, yf(z0) + o, z0), (xb, yf(z1) + o, z1), (xa, yf(z1) + o, z1)], tone=t, jit=0.05)


def face_x(b, rr, y0, y1, zs, blen, x, side, g=0.05, rel=0.03):
    for a, bb, za, zb, t, m in courses(rr, y0, y1, zs, blen):
        o = side * (0.012 + rr.random() * rel)
        z0, z1 = za + g / 2, zb - g / 2
        quad(b, m, [(x + o, a + g / 2, z0), (x + o, bb - g / 2, z0), (x + o, bb - g / 2, z1), (x + o, a + g / 2, z1)], tone=t, jit=0.05)


def stripes(b, n0, ny, tones=(1.0, 0.86)):
    """grid 로 만든 면(줄 nx · 칸 ny)에 줄마다 밝기를 번갈아(기왓골 · 이엉 단)."""
    b.bm.faces.ensure_lookup_table()
    for k in range(n0, len(b.bm.faces)):
        b.bm.faces[k][b.tone] = tones[((k - n0) // ny) % 2]


def slope(b, P, nx, nv, vs=0.3, snow=True, m='tile', seed=0, th=0.1, tones=(1.0, 0.86), stones=(1.0, 0.95), under=None):
    """지붕 한 비탈: P(u, v, dz) — u = 처마를 따라 0~1, v = 처마(0) → 마루(1), dz = 위로 띄움.
    눈이 v ≥ vs 를 덮고(아래 끝은 울퉁불퉁 · 처마 쪽 끝이 도톰), 그 아래 처마 띠에는 기와(m)가 줄무늬로 드러난다. under = 밑에서 보이는 면(트인 헛간)."""
    if not snow:
        n0 = nf(b)
        b.grid(nx, nv, lambda u, v: P(u, v, 0.0), m, jit=0.04)
        stripes(b, n0, nv, tones)
        return

    def vsu(u):
        return min(0.9, max(0.06, vs + 0.07 * mnoise.noise(Vector((u * 5.3 + seed * 1.7, seed * 0.37, 0.5))) + 0.025 * math.sin(u * 37.0 + seed)))
    n0 = nf(b)
    b.grid(nx, 1, lambda u, v: P(u, v * (vsu(u) + 0.04), 0.0), m, jit=0.04)
    stripes(b, n0, 1, tones)
    n0 = nf(b)
    b.grid(nx, nv, lambda u, v: P(u, vsu(u) + (1 - vsu(u)) * v, 0.025 + th * min(1.0, v * 2.5)), 'snow', jit=0.03)
    if under:
        b.grid(nx, 1, lambda u, v: P(u, v, -0.05), under, jit=0.03)



def qlat(b, c, z0, w, h, side=-1, axis='x', nv=3, nh=3, frame='lattice', paper='paper', fw=0.07):
    """창호를 면 몇 장으로: 틀 · 종이 · 살. c = (x, y) 벽 면 위 가운데, side = 보는 쪽, axis 'x' = 벽이 x 로 뻗음."""
    x, y = c

    def Q(a0, a1, za, zb, off, m):
        if axis == 'x':
            quad(b, m, [(x + a0, y + side * off, za), (x + a1, y + side * off, za), (x + a1, y + side * off, zb), (x + a0, y + side * off, zb)], jit=0.02)
        else:
            quad(b, m, [(x + side * off, y + a0, za), (x + side * off, y + a1, za), (x + side * off, y + a1, zb), (x + side * off, y + a0, zb)], jit=0.02)
    Q(-w / 2 - fw, w / 2 + fw, z0 - fw, z0 + h + fw, 0.015, frame)
    Q(-w / 2, w / 2, z0, z0 + h, 0.025, paper)
    for i in range(1, nv):
        a = -w / 2 + w * i / nv
        Q(a - 0.018, a + 0.018, z0, z0 + h, 0.035, frame)
    for j in range(1, nh):
        z = z0 + h * j / nh
        Q(-w / 2, w / 2, z - 0.018, z + 0.018, 0.035, frame)


def snow_lump(b, c, r, seed, sc=(1.3, 1.0, 0.45), m='snow'):
    b.ball(r, tuple(c), m, sub=1, scale=sc, rot=(0, 0, seed * 0.7), f=wob(0.18, seed), jit=0.03)


def post(b, x, y, z0, h, r=0.17, m='red', base=True, seg=6):
    """둥근 기둥 + 주춧돌."""
    if base:
        b.box((r * 3.0, r * 3.0, 0.14), (x, y, z0 + 0.07), 'stone_l', jit=0.04)
    b.cone(r, r * 0.92, h, (x, y, z0 + h / 2 + (0.12 if base else 0)), m, seg=seg, cap=False, jit=0.03)


def bal(b, x, y, z0, z1, w=0.05, m='red_d', axis='x'):
    """난간 살 하나를 면 한 장으로(양면 재질)."""
    if axis == 'x':
        quad(b, m, [(x - w / 2, y, z0), (x + w / 2, y, z0), (x + w / 2, y, z1), (x - w / 2, y, z1)], jit=0)
    else:
        quad(b, m, [(x, y - w / 2, z0), (x, y + w / 2, z0), (x, y + w / 2, z1), (x, y - w / 2, z1)], jit=0)


def ndisc(b, c, n, r, seg, m, tone=1.0):
    """n 쪽을 보는 seg 각 판(보 · 단추)."""
    n = Vector(n).normalized()
    t1 = n.orthogonal().normalized()
    t2 = n.cross(t1)
    poly(b, m, [tuple(Vector(c) + (t1 * math.cos(a) + t2 * math.sin(a)) * r) for a in [i * 2 * math.pi / seg for i in range(seg)]], tone=tone, jit=0)



def tongue(b, base, h, r, lean, m, seed, seg=5, amp=0.035):
    """불꽃 혀 하나: 아래가 불룩, 위로 가늘게 휘어 오른다(make_namhan.py · amp = 흔들림 크기)."""
    prof = [(r * 0.7, 0.0), (r, h * 0.16), (r * 0.8, h * 0.42), (r * 0.42, h * 0.72), (min(0.004, r * 0.2), h)]
    lx, ly = lean

    def f(v):
        k = (max(0.0, v.z) / h) ** 1.6
        return Vector((v.x + lx * k + amp * math.sin(v.z * 7 / max(h, 0.2) * 0.85 + seed), v.y + ly * k, v.z))
    b.lathe(prof, tuple(base), m, seg=seg, f=f, jit=0)


def rwob(k=0.05, seed=1):
    """둘레를 따라 매끈하게 울퉁불퉁(같은 seed 면 같은 모양 — 몸 · 새끼 · 아가리가 어긋나지 않게)."""
    def f(v):
        a = math.atan2(v.y, v.x)
        s = 1 + k * math.sin(3 * a + seed) + k * 0.6 * math.sin(5 * a + seed * 2.3) + k * 0.4 * math.sin(v.z * 9 + seed)
        return Vector((v.x * s, v.y * s, v.z))
    return f


# ═════════ 1 성벽 ═════════
WL = 8.0                      # 마디 길이(x)
ZT = 4.5                      # 걷는 길 윗면
YO0, YO1 = -1.5, -1.25        # 바깥 면 y(바닥 → 꼭대기, 들여쌓기)
YI = 1.25                     # 안 면 y
PY0, PY1 = -1.25, -0.75       # 여장 앞 · 뒤 면
PZ = 1.05                     # 여장 몸 높이


def yo(z):
    return YO0 + (YO1 - YO0) * z / ZT


def wall_core(b, x0, x1, zt=ZT, yi=YI, m='mortar'):
    prism_x(b, [(YO0, 0.0), (yi, 0.0), (yi, zt), (yo(zt), zt)], x0, x1, m, jit=0.02)


def yeojang(b, rr, xa, xb, z0=ZT, lo=False):
    """여장 한 타: 몸(바깥 면 돌 두세 켜) + 지붕돌(옥개) + 눈 + 총안 셋(먼 것 둘 · 가까운 것 하나)."""
    cx, L = (xa + xb) / 2, xb - xa
    ym = (PY0 + PY1) / 2
    b.box((L, PY1 - PY0, PZ), (cx, ym, z0 + PZ / 2), 'stone' if lo else 'mortar', jit=0.03)
    if not lo:
        face_y(b, rr, xa, xb, [z0, z0 + 0.38, z0 + 0.72, z0 + PZ], 0.6, lambda z: PY0, -1, g=0.04, rel=0.012)
        quad(b, 'stone_l', [(xa + 0.02, PY1 + 0.01, z0), (xb - 0.02, PY1 + 0.01, z0), (xb - 0.02, PY1 + 0.01, z0 + PZ), (xa + 0.02, PY1 + 0.01, z0 + PZ)], tone=0.95, jit=0.03)
    zc = z0 + PZ
    prism_x(b, [(PY0 - 0.07, zc), (PY1 + 0.07, zc), (PY1 + 0.04, zc + 0.1), (ym, zc + 0.17), (PY0 - 0.04, zc + 0.1)], xa - 0.03, xb + 0.03, 'stone_top', jit=0.03)
    w = rr.uniform(-0.02, 0.02)
    prism_x(b, [(PY0 - 0.03, zc + 0.1), (PY1 + 0.03, zc + 0.1), (PY1 + 0.0, zc + 0.19 + w), (ym + 0.05, zc + 0.27 + w), (PY0 + 0.0, zc + 0.18)], xa + 0.04, xb - 0.04, 'snow', jit=0.02)
    if not lo:
        for hx, hz, hs in ((cx - L * 0.3, z0 + 0.62, 0.17), (cx + L * 0.3, z0 + 0.62, 0.17), (cx, z0 + 0.2, 0.15)):
            for y, o in ((PY0, -0.045),):
                quad(b, 'dark', [(hx - hs / 2, y + o, hz), (hx + hs / 2, y + o, hz), (hx + hs / 2, y + o, hz + hs), (hx - hs / 2, y + o, hz + hs)], jit=0)


def walk_snow(b, x0, x1, y0, y1, z, nx=8, seed=1, deep=0.12, xk=1.0, ymid=None):
    """걷는 길 위 눈: 여장 밑(y0)이 도톰하고, 안쪽 끝(y1)에서 둥글게 넘어간다. 높낮이는 8 m 주기(xk = x 줄임 — 10 m 성문 끝이 8 m 성벽 끝과 같은 물결)."""
    ys = [y0, y0 + 0.35, ymid if ymid is not None else y0 + (y1 - y0) * 0.55, y1 - 0.08, y1 + 0.05]
    hs = [deep + 0.1, deep + 0.03, deep, deep - 0.02, -0.07]

    def fn(u, v):
        x = x0 + (x1 - x0) * u
        j = round(v * (len(ys) - 1))
        wv = per(x * xk, WL, ((1, 0.025, seed), (3, 0.015, seed * 2.1), (5, 0.01, seed * 0.7)))
        return (x, ys[j], z + hs[j] + (wv if j < len(ys) - 1 else 0.0))
    b.grid(nx, len(ys) - 1, fn, 'snow', jit=0.02)


def drift_strip(b, x0, x1, y_face, out, z_face=0.0, nx=8, seed=1, h=0.45, reach=1.2, xk=1.0):
    """성벽 밑에 쌓인 눈 띠(벽에 붙은 쪽이 높다 · 8 m 주기)."""
    prof = [(0.0, h), (0.3, h * 0.72), (0.65, h * 0.35), (1.0, 0.06), (1.12, -0.04)]

    def fn(u, v):
        x = x0 + (x1 - x0) * u
        j = round(v * (len(prof) - 1))
        dy, hz = prof[j]
        wv = per(x * xk, WL, ((1, 0.12, seed), (2, 0.08, seed * 1.3), (4, 0.04, seed * 0.4)))
        return (x, y_face - out * 0.02 + out * dy * reach * (1 + 0.25 * wv), z_face + hz * (1 + wv))
    b.grid(nx, len(prof) - 1, fn, 'snow', jit=0.02)


def wall(name, seed, lo=False, note=''):
    b = B()
    rr = random.Random(seed)
    x0, x1 = -WL / 2, WL / 2
    if lo:
        wall_core(b, x0, x1, m='stone')
        b.box((WL, 0.3, 0.32), (0, YO0 - 0.08, 0.16), 'stone_d', jit=0.03)
        b.box((WL, 0.3, 0.12), (0, YO1 + 0.06, ZT - 0.06), 'stone_top', jit=0.02)
        b.box((WL, PY1 - PY0, PZ), (0, (PY0 + PY1) / 2, ZT + PZ / 2), 'stone_l', jit=0.03)
        prism_x(b, [(PY0 - 0.07, ZT + PZ), (PY1 + 0.07, ZT + PZ), ((PY0 + PY1) / 2, ZT + PZ + 0.17)], x0, x1, 'stone_top', jit=0.02)
        prism_x(b, [(PY0 - 0.02, ZT + PZ + 0.09), (PY1 + 0.02, ZT + PZ + 0.09), ((PY0 + PY1) / 2 + 0.05, ZT + PZ + 0.27)], x0, x1, 'snow', jit=0.02)
        for i in range(4):   # 타 사이 틈(어두운 줄)
            x = x0 + 2.0 * i
            quad(b, 'dark', [(x - 0.04, PY0 - 0.02, ZT + 0.05), (x + 0.04, PY0 - 0.02, ZT + 0.05), (x + 0.04, PY0 - 0.02, ZT + PZ), (x - 0.04, PY0 - 0.02, ZT + PZ)], jit=0)
        quad(b, 'snow', [(x0, PY1, ZT + 0.1), (x1, PY1, ZT + 0.1), (x1, YI + 0.04, ZT + 0.07), (x0, YI + 0.04, ZT + 0.07)], jit=0.02)
        fin(b, name, smooth=0, shade=(0.8, 1.05), under=0.25, ao=1.0, ao_lo=0.5, note=note)
        return
    wall_core(b, x0, x1)
    b.box((WL, 0.3, 0.32), (0, YO0 - 0.08, 0.16), 'stone_d', jit=0.04)   # 지대석
    face_y(b, rr, x0, x1, rows(0.32, ZT - 0.12, 9, 0.92), 0.95, yo, -1)
    face_y(b, rr, x0, x1, rows(0.0, ZT - 0.04, 8, 0.93), 0.85, lambda z: YI, 1)
    b.box((WL, 0.3, 0.12), (0, YO1 + 0.06, ZT - 0.06), 'stone_top', jit=0.02)   # 미석(여장 밑 턱)
    for i in range(4):
        yeojang(b, rr, x0 + 2.0 * i + 0.06, x0 + 2.0 * (i + 1) - 0.06)
    walk_snow(b, x0, x1, PY1, YI, ZT, nx=8, seed=seed)
    drift_strip(b, x0, x1, YO0 - 0.22, -1, nx=8, seed=seed + 1, h=0.5, reach=1.0)
    drift_strip(b, x0, x1, YI, 1, nx=8, seed=seed + 2, h=0.35, reach=0.7)
    fin(b, name, smooth=0, shade=(0.8, 1.05), under=0.25, ao=1.0, ao_lo=0.45, note=note)



# ═════════ 두 번째 묶음에서 새로 쓰는 도구 ═════════
def band_tone(b, n0, seg, tones=(1.0, 0.86)):
    """lathe 로 만든 조각(n0 부터)에 둘레 띠마다 밝기를 번갈아(짚 엮음 · 대 마디)."""
    b.bm.faces.ensure_lookup_table()
    for k in range(n0, len(b.bm.faces)):
        b.bm.faces[k][b.tone] = tones[((k - n0) // seg) % len(tones)]


def hip(b, wx, dy, z0, h, rx=0.0, ry=0.0, lift=0.05, vs=0.3, nx=6, ns=4, nv=2, seed=1, th=0.05, band=0.05, m='tile', rid='ridge', snow=True, rr_=0.03):
    """작은 우진각 지붕: 처마 네모(±wx, ±dy, z0) → 꼭대기 네모(±rx, ±ry, z0 + h). rx 나 ry 가 0 이면 마루 · 둘 다 0 이면 모임지붕."""
    def zf(v):
        return z0 + h * v ** 1.25

    def F(u, v, s, dz=0.0):
        c = 2 * u - 1
        return (c * (wx + (rx - wx) * v), s * (dy + (ry - dy) * v), zf(v) + lift * abs(c) ** 3 * (1 - v) ** 2 + dz)

    def S(u, v, s, dz=0.0):
        c = 2 * u - 1
        return (s * (wx + (rx - wx) * v), c * (dy + (ry - dy) * v), zf(v) + lift * abs(c) ** 3 * (1 - v) ** 2 + dz)
    for s in (-1, 1):
        for P, n, sd in ((F, nx, 0), (S, ns, 4)):
            slope(b, lambda u, v, dz, s=s, P=P: P(u, v, s, dz), n, nv, vs=vs, seed=seed + sd + s, m=m, th=th, snow=snow)
            b.grid(n, 1, lambda u, v, s=s, P=P: P(u, 0, s, -band * v), 'tile_d', jit=0.02)
            b.grid(max(2, n // 2), 1, lambda u, v, s=s, P=P: P(u, v * 0.6, s, -band), 'dark', jit=0)
    for a in (-1, 1):   # 추녀마루
        for c in (-1, 1):
            p0 = F((a + 1) / 2, 0.0, c, rr_ * 0.6)
            p1 = F((a + 1) / 2, 1.0, c, rr_ * 0.6)
            limb(b, p0, p1, rr_, rr_, rid, seg=3, hint=(0, 0, 1), cap=False, jit=0.02)
    if rx > 0 or ry > 0:
        b.box((2 * rx + rr_ * 3, 2 * ry + rr_ * 3, rr_ * 2.4), (0, 0, z0 + h + rr_ * 0.6), rid, jit=0.02)
        if snow:
            b.box((2 * rx + rr_ * 2, 2 * ry + rr_ * 2, rr_ * 0.8), (0, 0, z0 + h + rr_ * 2.0), 'snow', jit=0.02)


def slab(b, pts, z0, th, m, warp=None, **k):
    """xy 평면 다각형 pts 를 두께 th 로(종이 · 조각). warp(x, y) → 더할 z."""
    t = bmesh.new()
    w = warp or (lambda x, y: 0.0)
    lo = [t.verts.new((x, y, z0 + w(x, y))) for x, y in pts]
    hi = [t.verts.new((x, y, z0 + th + w(x, y))) for x, y in pts]
    n = len(pts)
    t.faces.new(list(reversed(lo)))
    t.faces.new(hi)
    for i in range(n):
        j = (i + 1) % n
        t.faces.new((lo[i], lo[j], hi[j], hi[i]))
    return b._take(t, m, **k)


def rotz(a, t=(0, 0, 0)):
    return Matrix.Translation(Vector(t)) @ Matrix.Rotation(a, 4, 'Z')


# ═════════ 1 가마 ═════════
def palanquin():
    b = B()
    BX, BY, Z0, Z1 = 0.38, 0.5, 0.33, 1.28
    for sx in (-1, 1):   # 짧은 다리 · 바닥 귀틀
        for sy in (-1, 1):
            b.box((0.09, 0.09, 0.3), (sx * (BX - 0.04), sy * (BY - 0.04), 0.15), 'wood_d', jit=0.03)
    b.box((2 * BX + 0.06, 2 * BY + 0.06, 0.07), (0, 0, Z0 - 0.035), 'wood_d', jit=0.03)
    b.box((2 * BX, 2 * BY, Z1 - Z0), (0, 0, (Z0 + Z1) / 2), 'lacquer', jit=0.03)   # 몸
    for sx in (-1, 1):   # 모서리 기둥 · 띠
        for sy in (-1, 1):
            b.box((0.07, 0.07, Z1 - Z0 + 0.02), (sx * BX, sy * BY, (Z0 + Z1) / 2), 'wood_d', jit=0.02)
    for z in (Z0 + 0.03, 0.62, Z1 - 0.03):
        b.box((2 * BX + 0.03, 0.05, 0.05), (0, -BY - 0.005, z), 'wood_d', jit=0)
        b.box((2 * BX + 0.03, 0.05, 0.05), (0, BY + 0.005, z), 'wood_d', jit=0)
        b.box((0.05, 2 * BY + 0.03, 0.05), (-BX - 0.005, 0, z), 'wood_d', jit=0)
        b.box((0.05, 2 * BY + 0.03, 0.05), (BX + 0.005, 0, z), 'wood_d', jit=0)
    for s in (-1, 1):   # 옆 창(창호)
        qlat(b, (s * BX, 0.0), 0.78, 0.46, 0.34, side=s, axis='y', nv=3, nh=3, fw=0.035)
        quad(b, 'lacquer_d', [(s * (BX + 0.012), -0.3, 0.38), (s * (BX + 0.012), 0.3, 0.38), (s * (BX + 0.012), 0.3, 0.57), (s * (BX + 0.012), -0.3, 0.57)], jit=0)
    # 앞(−y): 아래 널판 + 위에 발(簾) + 휘장 띠 + 술
    y = -BY - 0.03
    quad(b, 'lacquer_d', [(-0.3, y, 0.38), (0.3, y, 0.38), (0.3, y, 0.58), (-0.3, y, 0.58)], jit=0)
    n0 = nf(b)
    b.grid(1, 9, lambda u, v: (-0.31 + 0.62 * u, y - 0.004 - 0.01 * math.sin(math.pi * u), 0.66 + 0.52 * v), 'blind', jit=0)
    stripes(b, n0, 1, (1.0, 0.8))
    b.box((0.7, 0.03, 0.09), (0, y - 0.02, 1.2), 'robe_blue', jit=0.02)
    for s in (-1, 1):
        limb(b, (s * 0.28, y - 0.035, 1.16), (s * 0.28, y - 0.035, 0.96), 0.008, 0.008, 'tassel', seg=3, jit=0)
        b.cone(0.03, 0.012, 0.09, (s * 0.28, y - 0.035, 0.92), 'tassel', seg=5, jit=0)
    quad(b, 'wood_l', [(-0.26, BY + 0.03, 0.7), (0.26, BY + 0.03, 0.7), (0.26, BY + 0.03, 1.12), (-0.26, BY + 0.03, 1.12)], tone=0.9, jit=0)   # 뒤 판
    # 지붕(우진각 · 마루가 y 로) + 꼭지
    hip(b, BX + 0.15, BY + 0.17, Z1 + 0.02, 0.26, rx=0.0, ry=0.16, lift=0.06, vs=0.32, nx=6, ns=6, nv=2, seed=11, th=0.045, band=0.05, rr_=0.028)
    b.box((2 * BX + 0.08, 2 * BY + 0.08, 0.05), (0, 0, Z1 + 0.0), 'wood_d', jit=0.02)
    b.ball(0.045, (0, 0, Z1 + 0.33), 'gold', sub=1, jit=0)
    # 메는 채(y 로 3.4) + 받침
    PZ = 0.55
    for s in (-1, 1):
        limb(b, (s * 0.46, -1.7, PZ), (s * 0.46, 1.7, PZ), 0.038, 0.038, 'wood', seg=6, hint=(0, 0, 1), cap=True, jit=0.03)
        for yy in (-1.7, 1.7):
            b.cone(0.042, 0.042, 0.06, (s * 0.46, yy - math.copysign(0.025, yy), PZ), 'iron', seg=6, rot=(math.pi / 2, 0, 0), jit=0)
        for yy in (-0.32, 0.32):
            b.box((0.12, 0.08, 0.1), (s * 0.41, yy, PZ), 'iron', jit=0)
    fin(b, 'nh_palanquin', smooth=0, shade=(0.8, 1.05), under=0.22, ao=0.6, ao_lo=0.45, note='가마(채 y 3.4 · x ±0.46 · 채 높이 0.55 · 지붕 + 눈)')


palanquin()


# ═════════ 2 갈림길 이정표 ═════════
def signpost():
    b = B()
    rr = random.Random(201)
    b.box((0.15, 0.15, 2.2), (0, 0, 1.1), 'wood_old', jit=0.05)
    b.cone(0.15, 0.01, 0.2, (0, 0, 2.3), 'wood_d', seg=4, rot=(0, 0, math.pi / 4), jit=0.03)   # 뾰족 갓
    b.cone(0.13, 0.01, 0.13, (0, 0, 2.31), 'snow', seg=4, rot=(0, 0, math.pi / 4), jit=0.02)
    b.box((0.17, 0.17, 0.04), (0, 0, 2.18), 'wood_d', jit=0.02)
    for z, ang, L in ((1.85, 0.28, 0.78), (1.55, math.pi + 0.38, 0.72)):   # 화살 판 둘(글자 없음)
        pts = [(0.06, -0.075), (L - 0.13, -0.075), (L, 0.0), (L - 0.13, 0.075), (0.06, 0.075)]
        b.prism(pts, 0.035, (0, 0, z), 'wood_l', rot=(0, 0, ang), tone=rr.uniform(0.9, 1.0), jit=0.04)
        c, s_ = math.cos(ang), math.sin(ang)
        r0 = (0.06 + L - 0.13) / 2
        b.box((L - 0.2, 0.036, 0.022), (c * r0, s_ * r0, z + 0.086), 'snow', rot=(0, 0, ang), jit=0.02)
        b.box((0.17, 0.07, 0.07), (0, 0, z), 'wood_d', rot=(0, 0, ang), jit=0.02)   # 끼운 쐐기
    for k in range(4):
        a = k * math.pi / 2
        p = [(-0.08, -0.08), (0.08, -0.08), (0.08, 0.08), (-0.08, 0.08), (-0.08, -0.08)]
        limb(b, (p[k][0], p[k][1], 1.2 - 0.03 * k), (p[k + 1][0], p[k + 1][1], 1.2 - 0.03 * (k + 1)), 0.012, 0.012, 'rope', seg=3, jit=0)
    for i in range(5):   # 밑 돌 · 눈
        a = i * 2 * math.pi / 5 + 0.3
        n0 = nf(b)
        b.ball(rr.uniform(0.15, 0.21), (math.cos(a) * 0.24, math.sin(a) * 0.24, 0.06), 'rock' if i % 2 else 'stone', sub=1, scale=(1.25, 1.0, 0.75), rot=(0, 0, a), f=wob(0.15, 210 + i), jit=0.05)
        paint(b, n0, lambda n, p: n.z > 0.55, 'snow')
    snow_lump(b, (0.0, 0.05, 0.0), 0.42, 220, sc=(1.4, 1.2, 0.35))
    fin(b, 'nh_signpost', smooth=0, shade=(0.8, 1.05), under=0.2, ao=0.5, ao_lo=0.5, note='이정표(기둥 2.2 + 갓 · 화살 판 둘 · 돌 · 눈)')


signpost()


# ═════════ 3 서안 · 붓 · 벼루 · 두루마리 · 종이 · 조각 ═════════
def desk():
    b = B()
    ZT = 0.3
    b.box((0.84, 0.43, 0.03), (0, 0, ZT - 0.015), 'wood_l', jit=0.03)   # 판
    for s in (-1, 1):   # 들린 양 끝(두루마리 끝)
        b.prism([(0.0, 0.0), (0.035, 0.0), (0.035, 0.02), (0.01, 0.022)], 0.43, (s * 0.42, 0, ZT - 0.003), 'wood_l', rot=(0, 0, 0 if s > 0 else math.pi), jit=0.02)
    for s in (-1, 1):   # 다리 판(밑이 둥글게 파임)
        pts = [(-0.19, 0.0), (-0.12, 0.0), (-0.09, 0.05), (0.09, 0.05), (0.12, 0.0), (0.19, 0.0), (0.19, ZT - 0.03), (-0.19, ZT - 0.03)]
        prism_x(b, pts, s * 0.37 - 0.015, s * 0.37 + 0.015, 'wood', jit=0.03)
    b.box((0.72, 0.02, 0.06), (0, -0.19, ZT - 0.06), 'wood', jit=0.02)   # 앞 띠(서랍 앞판)
    b.box((0.72, 0.02, 0.05), (0, 0.19, ZT - 0.055), 'wood', jit=0.02)
    quad(b, 'wood_d', [(-0.2, -0.2015, ZT - 0.085), (0.2, -0.2015, ZT - 0.085), (0.2, -0.2015, ZT - 0.037), (-0.2, -0.2015, ZT - 0.037)], jit=0)
    b.ball(0.011, (0, -0.205, ZT - 0.061), 'brass', sub=1, jit=0)
    b.box((0.72, 0.03, 0.025), (0, 0, 0.0125), 'wood_d', jit=0.02)   # 밑 가로대
    fin(b, 'nh_desk', smooth=0, shade=(0.82, 1.04), under=0.2, ao=0.25, ao_lo=0.5, note='서안(0.9×0.45×0.32 · 윗면 z 0.30)')


desk()

b = B()   # 붓(누움 · 붓끝 +x)
R = 0.0085
n0 = nf(b)
limb(b, (-0.125, 0, R), (0.075, 0, R), R, R, 'bamboo', seg=6, hint=(0, 0, 1), cap=True, jit=0.02)
for x in (-0.06, 0.01):   # 대 마디
    limb(b, (x - 0.004, 0, R), (x + 0.004, 0, R), R * 1.12, R * 1.12, 'straw_d', seg=6, hint=(0, 0, 1), cap=True, jit=0)
limb(b, (0.072, 0, R), (0.092, 0, R), R * 1.15, R * 1.1, 'wood_d', seg=6, hint=(0, 0, 1), cap=True, jit=0)   # 촉
limb(b, (0.092, 0, R), (0.13, 0, R * 0.5), R * 1.05, 0.0012, 'ink', seg=6, hint=(0, 0, 1), cap=True, jit=0)   # 붓털
limb(b, (-0.125, 0, R), (-0.135, 0, R), 0.003, 0.003, 'rope', seg=3, cap=True, jit=0)
fin(b, 'nh_brush', smooth=40, shade=(0.88, 1.04), under=0.15, ground=False, ao=0.05, ao_lo=0.7, origin=(0.0, 0, 0), note='붓(누움 · x 0.255 · 붓끝 +x)')

b = B()   # 벼루 + 먹
b.box((0.2, 0.13, 0.022), (0, 0, 0.011), 'inkstone', jit=0.03)
for y in (-0.059, 0.059):
    b.box((0.2, 0.012, 0.008), (0, y, 0.026), 'inkstone_l', jit=0.02)
for x in (-0.094, 0.094):
    b.box((0.012, 0.106, 0.008), (x, 0, 0.026), 'inkstone_l', jit=0.02)
quad(b, 'ink', [(-0.088, -0.053, 0.0225), (-0.048, -0.053, 0.0225), (-0.048, 0.053, 0.0225), (-0.088, 0.053, 0.0225)], jit=0)   # 연지
b.box((0.004, 0.106, 0.004), (-0.046, 0, 0.024), 'inkstone_l', jit=0)
b.box((0.075, 0.02, 0.014), (0.035, 0.005, 0.029), 'ink', rot=(0, 0, 0.35), jit=0.02)   # 먹
fin(b, 'nh_inkstone', smooth=0, shade=(0.9, 1.05), under=0.15, ground=False, ao=0.06, ao_lo=0.6, note='벼루(0.2×0.13×0.03 · 연지 −x · 먹)')

b = B()   # 두루마리(x 로 누움)
RS, LS = 0.035, 0.35
b.lathe([(RS, -LS / 2), (RS * 1.02, 0.0), (RS, LS / 2)], (0, 0, RS), 'paper', seg=10, rot=(0, math.pi / 2, 0), jit=0.02)
for s in (-1, 1):
    ndisc(b, (s * (LS / 2 + 0.0008), 0, RS), (s, 0, 0), RS * 0.8, 10, 'paper_d')
    ndisc(b, (s * (LS / 2 + 0.0016), 0, RS), (s, 0, 0), RS * 0.42, 8, 'paper')
    ndisc(b, (s * (LS / 2 + 0.0024), 0, RS), (s, 0, 0), RS * 0.15, 6, 'paper_d')
b.lathe([(RS * 1.08, -0.009), (RS * 1.08, 0.009)], (0.0, 0, RS), 'red', seg=10, rot=(0, math.pi / 2, 0), cap=False, jit=0)   # 끈
b.box((0.016, 0.006, 0.05), (0.01, -RS * 1.04, RS * 0.72), 'red', rot=(0.3, 0, 0.2), jit=0)
b.box((0.016, 0.006, 0.042), (-0.01, -RS * 1.02, RS * 0.78), 'red', rot=(0.2, 0, -0.25), jit=0)
fin(b, 'nh_scroll', smooth=40, shade=(0.88, 1.04), under=0.18, ground=False, ao=0.08, ao_lo=0.6, note='두루마리(x 0.35 · 지름 0.07 · 붉은 끈)')

b = B()   # 종이 한 장(양 끝 말림)


def _pz(u):
    c = 2 * u - 1
    return 0.028 * max(0.0, abs(c) - 0.55) ** 2 / 0.2025 + 0.0015


shell(b, 10, 2, lambda u, v: (-0.25 + 0.5 * u, -0.18 + 0.36 * v, _pz(u) + 0.002 + 0.002 * math.sin(v * 3.1)),
      lambda u, v: (-0.25 + 0.5 * u, -0.18 + 0.36 * v, _pz(u) + 0.002 * math.sin(v * 3.1)), 'paper', jit=0.01)
fin(b, 'nh_paper', smooth=30, shade=(0.94, 1.03), under=0.1, ground=False, ao=0.04, ao_lo=0.8, note='종이 한 장(0.5×0.36 · 양 끝 말림)')

b = B()   # 찢긴 종이 조각
rr = random.Random(611)
pts = []
NP = 13
for i in range(NP):
    a = i * 2 * math.pi / NP + rr.uniform(-0.12, 0.12)
    r = rr.uniform(0.065, 0.1) if i % 3 else rr.uniform(0.045, 0.06)
    pts.append((math.cos(a) * r * 1.1, math.sin(a) * r * 0.85))
slab(b, pts, 0.0, 0.002, 'paper_old', warp=lambda x, y: 0.006 * (x / 0.1) ** 2 + 0.004 * max(0.0, y / 0.08), jit=0.01)
fin(b, 'nh_letter_piece', smooth=0, shade=(0.92, 1.03), under=0.12, ground=False, ao=0.03, ao_lo=0.85, note='찢긴 종이 조각(≈0.2 × 0.16 · 들쭉날쭉)')


# ═════════ 4 촛대 ═════════
b = B()
b.lathe([(0.085, 0.0), (0.095, 0.012), (0.08, 0.026), (0.03, 0.034), (0.018, 0.045)], (0, 0, 0), 'brass', seg=10, jit=0.02)
b.lathe([(0.013, 0.045), (0.011, 0.12), (0.022, 0.13), (0.011, 0.14), (0.01, 0.215)], (0, 0, 0), 'brass_d', seg=6, jit=0.02)
b.lathe([(0.012, 0.212), (0.062, 0.222), (0.066, 0.232), (0.055, 0.232), (0.012, 0.228)], (0, 0, 0), 'brass', seg=10, jit=0.02)   # 촛농 받이
b.lathe([(0.026, 0.23), (0.025, 0.31), (0.022, 0.332), (0.009, 0.336)], (0, 0, 0), 'wax', seg=8, jit=0.02)   # 초
b.box((0.012, 0.01, 0.03), (0.024, 0.0, 0.312), 'wax', rot=(0, 0.1, 0), jit=0)   # 흘러내린 촛농
limb(b, (0, 0, 0.334), (0.001, 0, 0.35), 0.0018, 0.0012, 'ink', seg=3, cap=True, jit=0)
tongue(b, (0, 0, 0.343), 0.062, 0.0125, (0.0, 0.0), 'glow_fire_y', 41, seg=6, amp=0.002)
tongue(b, (0, 0, 0.345), 0.036, 0.007, (0.0, 0.0), 'glow_fire_o', 42, seg=5, amp=0.0015)
glow_full(fin(b, 'nh_candle', smooth=40, shade=(0.84, 1.05), under=0.2, ground=False, ao=0.08, ao_lo=0.6, note='촛대(놋 · 초 · 불꽃 glow · ≈0.41)'))


# ═════════ 5 병풍 ═════════
def screen():
    b = B()
    NPN, WP, TH, Z0, Z1 = 6, 0.44, 0.03, 0.04, 1.6
    ang = math.radians(26)
    P = [Vector((0, 0, 0))]
    for i in range(NPN):
        s = 1 if i % 2 == 0 else -1
        P.append(P[-1] + Vector((math.cos(ang) * WP, s * math.sin(ang) * WP, 0)))
    off = Vector(((P[0].x + P[-1].x) / 2, math.sin(ang) * WP / 2, 0))
    P = [p - off for p in P]

    def far(sx):   # 먼 산(연한 먹) · 가까운 산(짙은 먹) — 여섯 폭에 걸쳐 이어지는 높이
        return 1.02 + 0.13 * math.sin(sx * 2.3 + 0.4) + 0.07 * math.sin(sx * 5.9 + 1.0) + 0.2 * max(0.0, 1 - abs(sx - 1.9) / 0.35) + 0.14 * max(0.0, 1 - abs(sx - 0.6) / 0.25)

    def near(sx):
        return 0.55 + 0.17 * math.sin(sx * 3.1 + 2.0) + 0.1 * math.sin(sx * 7.3) + 0.25 * max(0.0, 1 - abs(sx - 0.95) / 0.3) + 0.18 * max(0.0, 1 - abs(sx - 2.25) / 0.28)
    M_ = 0.035
    for i in range(NPN):
        p0, p1 = P[i], P[i + 1]
        d = (p1 - p0).normalized()
        n = Vector((d.y, -d.x, 0))   # 앞(−y 쪽)
        if n.y > 0:
            n = -n
        c = (p0 + p1) / 2
        a = math.atan2(d.y, d.x)
        b.box((WP - 0.006, TH, Z1 - Z0), (c.x, c.y, (Z0 + Z1) / 2), 'lacquer_d', rot=(0, 0, a), jit=0.02)
        for e in (0.06, WP - 0.06):   # 발
            q = p0 + d * e
            b.box((0.07, 0.07, Z0 + 0.01), (q.x, q.y, (Z0 + 0.01) / 2), 'wood_d', rot=(0, 0, a), jit=0)

        def Q(u0, u1, z0, z1, o, m, tone=1.0):
            A, Bq = p0 + d * u0, p0 + d * u1
            quad(b, m, [tuple(A + n * o + Vector((0, 0, z0))), tuple(Bq + n * o + Vector((0, 0, z0))), tuple(Bq + n * o + Vector((0, 0, z1))), tuple(A + n * o + Vector((0, 0, z1)))], tone=tone, jit=0)
        Q(M_, WP - M_, Z0 + 0.06, Z0 + 0.17, TH / 2 + 0.002, 'silk_band')
        Q(M_, WP - M_, 0.17 + Z0, Z1 - 0.12, TH / 2 + 0.002, 'silk')
        Q(M_, WP - M_, Z1 - 0.12, Z1 - 0.04, TH / 2 + 0.002, 'silk_band')
        Q(M_, WP - M_, Z0 + 0.06, Z1 - 0.04, -TH / 2 - 0.002, 'screen_back')
        K = 5
        for prof, zb, m, o in ((far, 0.8, 'inkwash_l', 0.004), (near, 0.25, 'inkwash', 0.006)):
            for k in range(K):
                u0 = M_ + (WP - 2 * M_) * k / K
                u1 = M_ + (WP - 2 * M_) * (k + 1) / K
                h0 = max(zb + 0.04, min(Z1 - 0.15, prof(i * WP + u0)))
                h1 = max(zb + 0.04, min(Z1 - 0.15, prof(i * WP + u1)))
                A, Bq = p0 + d * u0, p0 + d * u1
                zb_ = zb + 0.0
                quad(b, m, [tuple(A + n * (TH / 2 + o) + Vector((0, 0, zb_))), tuple(Bq + n * (TH / 2 + o) + Vector((0, 0, zb_))),
                            tuple(Bq + n * (TH / 2 + o) + Vector((0, 0, h1))), tuple(A + n * (TH / 2 + o) + Vector((0, 0, h0)))], tone=1.0 if m == 'inkwash' else 0.95, jit=0)
        if i in (1, 4):   # 산 아래 물가 소나무 둘(작은 먹 세모)
            for e, hh in ((0.14, 0.2), (0.24, 0.16)):
                A = p0 + d * e + n * (TH / 2 + 0.008)
                poly(b, 'ink', [tuple(A + d * -0.04 + Vector((0, 0, 0.3))), tuple(A + d * 0.04 + Vector((0, 0, 0.3))), tuple(A + Vector((0, 0, 0.3 + hh)))], jit=0)
    for i in range(1, NPN):   # 돌쩌귀
        for z in (0.35, 1.3):
            b.box((0.035, 0.035, 0.06), (P[i].x, P[i].y, z), 'brass', jit=0)
    fin(b, 'nh_screen', smooth=0, shade=(0.86, 1.03), under=0.2, ao=0.5, ao_lo=0.55, note='병풍(여섯 폭 · ≈2.4 × 1.6 · 앞 = −y · 먹빛 산)')


screen()


# ═════════ 6 초롱 · 마당 등 ═════════
b = B()
limb(b, (0, 0, 0), (0, 0, 0.86), 0.016, 0.014, 'bamboo', seg=6, cap=True, jit=0.02)   # 손잡이 대
n0 = nf(b)
for z in (0.25, 0.5, 0.75):
    limb(b, (0, 0, z - 0.006), (0, 0, z + 0.006), 0.018, 0.018, 'straw_d', seg=6, cap=False, jit=0)
HK = [(0.0, 0, 0.84), (0.06, 0, 0.9), (0.13, 0, 0.9), (0.17, 0, 0.86)]
for p0, p1 in zip(HK, HK[1:]):
    limb(b, p0, p1, 0.011, 0.011, 'iron', seg=4, cap=False, jit=0)
LX = 0.17
limb(b, (LX, 0, 0.86), (LX, 0, 0.69), 0.004, 0.004, 'rope', seg=3, jit=0)
b.lathe([(0.012, 0.69), (0.02, 0.68)], (LX, 0, 0), 'brass', seg=6, cap=True, jit=0)
b.lathe([(0.05, 0.675), (0.1, 0.645), (0.115, 0.61)], (LX, 0, 0), 'lamp_blue', seg=10, cap=False, jit=0.02)   # 위 푸른 천
b.lathe([(0.115, 0.61), (0.122, 0.55), (0.12, 0.48), (0.108, 0.43)], (LX, 0, 0), 'glow_silk', seg=10, cap=False, jit=0)   # 붉은 비단(빛)
b.lathe([(0.108, 0.43), (0.095, 0.405), (0.05, 0.39)], (LX, 0, 0), 'lamp_blue', seg=10, cap=True, jit=0.02)
b.lathe([(0.05, 0.675), (0.001, 0.68)], (LX, 0, 0), 'lamp_blue', seg=10, cap=False, jit=0)
for k in range(6):   # 살
    a = k * math.pi / 3
    pts_ = [(LX + math.cos(a) * r, math.sin(a) * r, z) for r, z in ((0.117, 0.61), (0.125, 0.55), (0.123, 0.48), (0.11, 0.43))]
    for p0, p1 in zip(pts_, pts_[1:]):
        limb(b, p0, p1, 0.004, 0.004, 'wood_d', seg=3, jit=0)
limb(b, (LX, 0, 0.39), (LX, 0, 0.3), 0.006, 0.006, 'tassel', seg=3, jit=0)
b.cone(0.022, 0.008, 0.07, (LX, 0, 0.27), 'tassel', seg=6, jit=0)
glow_full(fin(b, 'nh_lantern', smooth=35, shade=(0.84, 1.05), under=0.15, ground=False, ao=0.12, ao_lo=0.6, note='손 초롱(대 0.9 · 원점 = 대 밑 · 초롱 +x 0.17 · glow_silk)'))

b = B()
rr = random.Random(801)
b.box((0.42, 0.42, 0.16), (0, 0, 0.08), 'stone', jit=0.05)
b.box((0.3, 0.3, 0.1), (0, 0, 0.2), 'stone_l', jit=0.04)
quad(b, 'snow', [(-0.2, -0.2, 0.162), (0.2, -0.2, 0.162), (0.2, 0.2, 0.162), (-0.2, 0.2, 0.162)], jit=0.02)
b.box((0.12, 0.12, 1.5), (0, 0, 1.0), 'wood', jit=0.04)
for s in (-1, 1):   # 버팀 까치발
    obox(b, (s * 0.06, 0, 1.5), (s * 0.17, 0, 1.68), 0.04, 0.05, 'wood_d', hint=(0, 1, 0), jit=0)
b.box((0.4, 0.4, 0.04), (0, 0, 1.73), 'wood_d', jit=0.02)
b.box((0.3, 0.3, 0.34), (0, 0, 1.92), 'glow_paper', jit=0)   # 창호지 등(빛)
for sx in (-1, 1):
    for sy in (-1, 1):
        b.box((0.035, 0.035, 0.36), (sx * 0.16, sy * 0.16, 1.92), 'wood_d', jit=0)
for s in (-1, 1):   # 살(앞뒤 · 양옆 십자)
    for ax in ('x', 'y'):
        if ax == 'x':
            b.box((0.3, 0.012, 0.02), (0, s * 0.152, 1.92), 'lattice', jit=0)
            b.box((0.02, 0.012, 0.34), (0, s * 0.152, 1.92), 'lattice', jit=0)
        else:
            b.box((0.012, 0.3, 0.02), (s * 0.152, 0, 1.92), 'lattice', jit=0)
            b.box((0.012, 0.02, 0.34), (s * 0.152, 0, 1.92), 'lattice', jit=0)
b.box((0.38, 0.38, 0.035), (0, 0, 2.105), 'wood_d', jit=0.02)
hip(b, 0.27, 0.27, 2.12, 0.1, rx=0.0, ry=0.0, lift=0.03, vs=0.25, nx=3, ns=3, nv=2, seed=81, th=0.035, band=0.03, rr_=0.018)
b.ball(0.03, (0, 0, 2.23), 'wood_d', sub=1, jit=0)
glow_full(fin(b, 'nh_lantern_post', smooth=0, shade=(0.8, 1.05), under=0.2, ao=0.4, ao_lo=0.5, note='마당 등(돌 받침 · 기둥 · 창호지 등 glow_paper · 지붕 + 눈 · ≈2.25)'))


# ═════════ 7 암문(성벽 8 m 마디 + 반원 문길 + 닫힌 널문) ═════════
SAW, SASP = 0.6, 1.2          # 문길 반너비 · 반원 시작 높이(꼭대기 1.8)
SR = 0.6
SDY = -0.55                   # 문짝 자리(y 가운데)
SJ = 1.25                     # 둘레 돌(문설주 · 홍예) 바깥 x


def sarch(x, r=SR):
    return SASP + math.sqrt(max(0.0, r * r - x * x))


def drift_fade(b, x0, x1, y_face, out, xf, nx=6, seed=1, h=0.45, reach=1.2, fl=0.8):
    """drift_strip 과 같되 문길 쪽 끝(xf)으로 갈수록 낮아져 땅에 닿는다(먼 끝은 nh_wall 과 같은 높낮이)."""
    prof = [(0.0, h), (0.3, h * 0.72), (0.65, h * 0.35), (1.0, 0.06), (1.12, -0.04)]

    def fn(u, v):
        x = x0 + (x1 - x0) * u
        j = round(v * (len(prof) - 1))
        dy, hz = prof[j]
        k = min(1.0, abs(x - xf) / fl) ** 0.8
        wv = per(x, WL, ((1, 0.12, seed), (2, 0.08, seed * 1.3), (4, 0.04, seed * 0.4)))
        r_ = reach * (0.35 + 0.65 * k)
        return (x, y_face - out * 0.02 + out * dy * r_ * (1 + 0.25 * wv), (hz * k if hz > 0 else hz) * (1 + wv))
    b.grid(nx, len(prof) - 1, fn, 'snow', jit=0.02)


def secret_gate():
    b = B()
    rr = random.Random(911)
    x0, x1 = -WL / 2, WL / 2
    for xa, xb in ((x0, -SAW), (SAW, x1)):   # 속(양옆) + 지대석
        wall_core(b, xa, xb)
        b.box((xb - xa, 0.3, 0.32), ((xa + xb) / 2, YO0 - 0.08, 0.16), 'stone_d', jit=0.04)
    ZA = SASP + SR
    prism_x(b, [(yo(ZA), ZA), (YI, ZA), (YI, ZT), (yo(ZT), ZT)], -SAW, SAW, 'mortar', jit=0.02)   # 문길 위 속
    N = 8
    angs = [math.pi * (1 - k / N) for k in range(N + 1)]
    for yf in (yo, lambda z: YI):   # 반원 위 벽(앞뒤)
        for k in range(N):
            xa, xb = SR * math.cos(angs[k]), SR * math.cos(angs[k + 1])
            quad(b, 'mortar', [(xa, yf(sarch(xa)), sarch(xa)), (xb, yf(sarch(xb)), sarch(xb)), (xb, yf(ZA), ZA), (xa, yf(ZA), ZA)], jit=0.02)
    prof = [(-SAW, 0.0)] + [(SR * math.cos(a), SASP + SR * math.sin(a)) for a in angs] + [(SAW, 0.0)]
    for k in range(len(prof) - 1):   # 문길 속(천장 · 옆벽)
        (xa, za), (xb, zb) = prof[k], prof[k + 1]
        quad(b, 'stone_d', [(xa, yo(za), za), (xb, yo(zb), zb), (xb, YI, zb), (xa, YI, za)], tone=0.88 + 0.1 * (k % 2), jit=0.04)
    for j in range(4):   # 바닥 박석
        ya = YO0 + (YI - YO0) * j / 4
        yb = YO0 + (YI - YO0) * (j + 1) / 4
        quad(b, 'pave', [(-SAW, ya + 0.02, 0.02), (SAW, ya + 0.02, 0.02), (SAW, yb - 0.02, 0.02), (-SAW, yb - 0.02, 0.02)], tone=0.92 + 0.1 * (j % 2), jit=0.04)
    # 돌 얼굴(바깥 · 안) — 둘레는 문설주 돌 + 홍예석 + 그 위 채움돌, 나머지는 성벽과 같은 켜
    ZS_O = rows(0.32, ZT - 0.12, 9, 0.92)
    ZS_I = rows(0.0, ZT - 0.04, 8, 0.93)
    for yf, side, zs, blen, zb0 in ((yo, -1, ZS_O, 0.95, 0.32), (lambda z: YI, 1, ZS_I, 0.85, 0.0)):
        face_y(b, rr, x0, -SJ, zs, blen, yf, side)
        face_y(b, rr, SJ, x1, zs, blen, yf, side)
        ktop = next(i for i, z in enumerate(zs) if z >= ZA + 0.55)
        face_y(b, rr, -SJ, SJ, zs[ktop:], blen * 0.9, yf, side)
        o = side * 0.03
        for s in (-1, 1):   # 문설주 돌(큰 돌 둘)
            for za, zb in ((zb0 + 0.03, 0.66), (0.7, SASP - 0.02)):
                xa, xb = s * SAW, s * (SAW + 0.42)
                quad(b, 'stone_l', [(xa, yf(za) + o, za), (xb, yf(za) + o, za), (xb, yf(zb) + o, zb), (xa, yf(zb) + o, zb)], tone=rr.uniform(0.94, 1.04), jit=0.03)
            xa, xb = s * (SAW + 0.45), s * (SJ - 0.02)   # 문설주 바깥 채움돌
            for za, zb in ((zb0 + 0.03, SASP * 0.55), (SASP * 0.55 + 0.04, SASP + 0.1)):
                quad(b, 'stone', [(xa, yf(za) + o, za), (xb, yf(za) + o, za), (xb, yf(zb) + o, zb), (xa, yf(zb) + o, zb)], tone=rr.uniform(0.9, 1.04), jit=0.03)
        NV = 7
        R1 = SR + 0.4
        for k in range(NV):   # 홍예석
            a0 = math.pi * (1 - k / NV) - 0.015
            a1 = math.pi * (1 - (k + 1) / NV) + 0.015
            r1 = R1 + (0.06 if k == NV // 2 else 0.0)
            ptsv = [(r * math.cos(a), SASP + r * math.sin(a)) for r, a in ((SR, a0), (SR, a1), (r1, a1), (r1, a0))]
            quad(b, 'stone_top' if k == NV // 2 else 'stone_l', [(x, yf(z) + o * 1.5, z) for x, z in ptsv], tone=rr.uniform(0.94, 1.06), jit=0.03)
        zt_fill = zs[ktop]
        def zbot(x):
            return sarch(x, R1) + 0.03 if abs(x) < R1 else SASP + 0.14
        XS_ = [-SJ, -0.78, -0.26, 0.26, 0.78, SJ]   # 홍예 위 · 옆 채움돌(밑은 홍예 바깥 둘레를 따라 · 위는 켜 줄에 맞춤)
        for k in range(5):
            xa, xb = XS_[k] + 0.025, XS_[k + 1] - 0.025
            xs_ = [xa + (xb - xa) * q / 4 for q in range(5)]
            tall = zt_fill - max(zbot(xa), zbot(xb)) > 0.7
            zm = (zt_fill + max(zbot(xa), zbot(xb))) / 2 + rr.uniform(-0.06, 0.06)
            lo_ = [(x, zbot(x)) for x in xs_]
            parts = [(lo_, [(xb, zm - 0.025), (xa, zm - 0.025)]), ([(xa, zm + 0.025), (xb, zm + 0.025)], [(xb, zt_fill - 0.025), (xa, zt_fill - 0.025)])] if tall else [(lo_, [(xb, zt_fill - 0.025), (xa, zt_fill - 0.025)])]
            for bot, top in parts:
                poly(b, 'stone' if (k + len(bot)) % 3 else 'stone_d', [(x, yf(z) + o * 0.7, z) for x, z in bot + top], tone=rr.uniform(0.9, 1.05), jit=0.03)
    # 널문(닫힘) — 문길 속 y −0.55
    RD = SR - 0.02
    dpts = [(-RD, 0.03), (RD, 0.03), (RD, SASP)] + [(RD * math.cos(a), SASP + RD * math.sin(a)) for a in [math.pi * k / 8 for k in range(1, 8)]] + [(-RD, SASP)]
    b.prism(dpts, 0.1, (0, SDY, 0), 'wood', jit=0.04)
    for side in (-1, 1):
        yd = SDY + side * 0.052
        for k in range(1, 4):   # 널 이음 줄
            x = -RD + 2 * RD * k / 4
            zt_ = sarch(x, RD) - 0.04
            quad(b, 'wood_d', [(x - 0.012, yd, 0.06), (x + 0.012, yd, 0.06), (x + 0.012, yd, zt_), (x - 0.012, yd, zt_)], jit=0)
        for z in (0.4, 1.25):   # 쇠띠 · 못
            b.box((2 * RD - 0.04, 0.012, 0.09), (0, yd + side * 0.004, z), 'iron', jit=0)
            for k in range(4):
                xk = -RD + 0.14 + k * (2 * RD - 0.28) / 3
                ndisc(b, (xk, yd + side * 0.012, z), (0, side, 0), 0.018, 5, 'iron_l')
    HP_ = [(0.32 + 0.06 * math.cos(a), SDY - 0.075, 0.9 + 0.06 * math.sin(a)) for a in [-math.pi / 2 + k * math.pi / 3 for k in range(7)]]   # 문고리(바깥)
    for p0, p1 in zip(HP_, HP_[1:]):
        limb(b, p0, p1, 0.01, 0.01, 'iron', seg=3, jit=0)
    ndisc(b, (0.32, SDY - 0.064, 0.96), (0, -1, 0), 0.05, 6, 'iron_l')
    obox(b, (-0.45, SDY + 0.065, 0.3), (0.45, SDY + 0.065, 1.35), 0.03, 0.08, 'wood_d', hint=(0, 1, 0), jit=0)   # 안쪽 빗장 띠(Z)
    b.box((1.3, 0.08, 0.09), (0, SDY + 0.1, 0.85), 'wood_d', jit=0.02)   # 빗장
    for s in (-1, 1):
        b.box((0.08, 0.09, 0.16), (s * (SAW - 0.02), SDY + 0.1, 0.85), 'iron', jit=0)
    # 위: 미석 · 여장 · 걷는 길 눈 · 성벽 밑 눈 더미(문길 앞은 비움) — nh_wall 과 같은 씨앗(끝이 맞물림)
    b.box((WL, 0.3, 0.12), (0, YO1 + 0.06, ZT - 0.06), 'stone_top', jit=0.02)
    for i in range(4):
        yeojang(b, rr, x0 + 2.0 * i + 0.06, x0 + 2.0 * (i + 1) - 0.06)
    walk_snow(b, x0, x1, PY1, YI, ZT, nx=8, seed=11)
    drift_fade(b, x0, -0.75, YO0 - 0.22, -1, -0.75, nx=7, seed=12, h=0.5, reach=1.0)
    drift_fade(b, 0.75, x1, YO0 - 0.22, -1, 0.75, nx=7, seed=12, h=0.5, reach=1.0)
    drift_fade(b, x0, -0.7, YI, 1, -0.7, nx=7, seed=13, h=0.35, reach=0.7)
    drift_fade(b, 0.7, x1, YI, 1, 0.7, nx=7, seed=13, h=0.35, reach=0.7)
    fin(b, 'nh_secret_gate', smooth=0, shade=(0.8, 1.05), under=0.25, ao=1.0, ao_lo=0.45, note='암문(8 m 성벽 마디 · 반원 문길 1.2×1.8 · 닫힌 널문 y −0.55)')


secret_gate()


# ═════════ 8 줄에 매단 바구니 ═════════
b = B()
n0 = nf(b)
SEGB = 10
b.lathe([(0.15, 0.0), (0.22, 0.06), (0.255, 0.18), (0.26, 0.3), (0.235, 0.3), (0.23, 0.18), (0.2, 0.07), (0.13, 0.03)], (0, 0, 0), 'straw', seg=SEGB, jit=0.03)
band_tone(b, n0, SEGB, (1.0, 0.84))
b.lathe([(0.265, 0.285), (0.275, 0.31), (0.25, 0.325), (0.23, 0.31)], (0, 0, 0), 'straw_d', seg=SEGB, cap=False, jit=0.02)   # 테
for k in range(4):   # 세로 살
    a = k * math.pi / 2 + 0.2
    pts_ = [(math.cos(a) * r, math.sin(a) * r, z) for r, z in ((0.155, 0.0), (0.226, 0.06), (0.26, 0.18), (0.266, 0.3))]
    for p0, p1 in zip(pts_, pts_[1:]):
        limb(b, p0, p1, 0.008, 0.008, 'straw_d', seg=3, jit=0)
TOPJ = (0, 0, 0.78)
for k in range(3):
    a = k * 2 * math.pi / 3 + 0.2
    limb(b, (math.cos(a) * 0.25, math.sin(a) * 0.25, 0.31), TOPJ, 0.009, 0.009, 'rope', seg=4, jit=0)
b.ball(0.03, TOPJ, 'rope', sub=1, jit=0)
limb(b, TOPJ, (0, 0, 5.3), 0.014, 0.014, 'rope', seg=5, cap=True, jit=0)
fin(b, 'nh_basket_rope', smooth=30, shade=(0.86, 1.04), under=0.2, ground=False, ao=0.25, ao_lo=0.55, note='줄에 매단 바구니(지름 0.52 · 원점 = 바구니 밑 · 줄 끝 z 5.3)')


# ═════════ 9 먼 진영 · 쓰러진 깃발 · 사신 깃발 ═════════
def army():
    b = B()
    rr = random.Random(1001)
    pts = []   # 낮은 사람 덩어리(둥근 네모 · 들쭉날쭉)
    for i in range(20):
        a = i * 2 * math.pi / 20
        c, s = math.cos(a), math.sin(a)
        e = 4.0
        rx = 8.6 * (abs(c) ** (2 / e)) * (1 if c >= 0 else -1)
        ry = 3.4 * (abs(s) ** (2 / e)) * (1 if s >= 0 else -1)
        k = rr.uniform(0.9, 1.04)
        pts.append((rx * k, ry * k))
    t = bmesh.new()   # 낮은 덩어리: 밑이 넓고 위가 좁은 둔덕(무대처럼 보이지 않게 옆이 비스듬)
    lo = [t.verts.new((x, y, -0.02)) for x, y in pts]
    hi = [t.verts.new((x * 0.9, y * 0.8, 0.42)) for x, y in pts]
    t.faces.new(hi)
    for i in range(len(pts)):
        j = (i + 1) % len(pts)
        t.faces.new((lo[i], lo[j], hi[j], hi[i]))
    b._take(t, 'army_d', jit=0.06)
    figs = []
    tries = 0
    while len(figs) < 84 and tries < 5000:
        tries += 1
        x, y = rr.uniform(-8.0, 8.0), rr.uniform(-3.0, 3.0)
        if abs(x / 8.4) ** 4 + abs(y / 3.2) ** 4 > 1:
            continue
        if any((x - fx) ** 2 + (y - fy) ** 2 < 0.5 ** 2 for fx, fy in figs):
            continue
        figs.append((x, y))
    for x, y in figs:   # 네모난 작은 사람(몸 · 머리 · 갓) — 무기 없음
        h = rr.uniform(1.0, 1.2)
        a = rr.uniform(-0.3, 0.3)
        b.box((0.5, 0.34, h), (x, y, h / 2), 'army_m' if rr.random() < 0.6 else 'army_d', rot=(0, 0, a), tone=rr.uniform(0.85, 1.1), jit=0.06)
        b.box((0.22, 0.22, 0.24), (x, y, h + 0.12), 'army_h', rot=(0, 0, a), jit=0.05)
        if rr.random() < 0.3:
            b.box((0.34, 0.34, 0.05), (x, y, h + 0.25), 'army_h', rot=(0, 0, a + 0.4), jit=0.05)
    poles = []
    tries = 0
    while len(poles) < 14 and tries < 4000:
        tries += 1
        x, y = rr.uniform(-7.6, 7.6), rr.uniform(-2.6, 2.8)
        if abs(x / 8.0) ** 4 + abs(y / 3.0) ** 4 > 1:
            continue
        if any(abs(x - px) < 0.9 and abs(y - py) < 1.6 or (x - px) ** 2 + (y - py) ** 2 < 1.5 ** 2 for px, py, _ in poles):
            continue
        poles.append((x, y, rr.uniform(4.6, 6.2)))
    for i, (x, y, H) in enumerate(poles):
        b.lathe([(0.07, 0.0), (0.05, H * 0.6), (0.04, H)], (x, y, 0), 'wood_d', seg=4, jit=0.03)
        b.ball(0.08, (x, y, H + 0.05), 'army_h', sub=0, jit=0)
        W, Hc = rr.uniform(0.95, 1.25), rr.uniform(1.2, 1.6)
        ph = rr.uniform(0, 6.28)
        tone = 0.8 + 0.25 * (i % 3) / 2
        if i % 4 == 3:   # 가로대에 늘어진 긴 천
            limb(b, (x, y, H - 0.25), (x + W, y, H - 0.25), 0.025, 0.025, 'wood_d', seg=3, hint=(0, 0, 1), jit=0)
            b.grid(2, 3, lambda u, v, x=x, y=y, H=H, W=W, ph=ph: (x + 0.05 + (W - 0.1) * u, y + 0.1 * math.sin(v * 4 + ph) * v, H - 0.28 - Hc * 1.5 * v), 'tint_army', tone=tone, jit=0.03)
        else:   # 바람에 날리는 천(+x)
            b.grid(3, 2, lambda u, v, x=x, y=y, H=H, W=W, Hc=Hc, ph=ph: (x + 0.05 + W * u, y + 0.16 * math.sin(u * math.pi * 1.6 + ph) * u, H - 0.1 - Hc * (1 - v) - 0.15 * u * u), 'tint_army', tone=tone, jit=0.03)
    fin(b, 'nh_army_flags', smooth=0, shade=(0.82, 1.04), under=0.15, ao=0.9, ao_lo=0.55, note='먼 진영(≈18×8 · 깃대 열넷 · 천 tint_army · 사람 덩어리)')


army()


def flag_fallen():
    b = B()
    rr = random.Random(1101)
    A, Bp = Vector((-2.5, 0.25, 0.06)), Vector((2.45, -0.05, 0.16))
    limb(b, tuple(A), tuple(Bp), 0.055, 0.045, 'wood_d', seg=6, hint=(0, 0, 1), cap=True, jit=0.04)
    b.ball(0.07, tuple(Bp + (Bp - A).normalized() * 0.08), 'army_h', sub=1, jit=0)
    d = (Bp - A).normalized()

    def drape(u, v):   # u = 깃대를 따라(끝 쪽 1.35 m) · v = 깃대에서 −y 로 펼침
        p = Bp - d * (0.12 + 1.45 * (1 - u))
        y = p.y - 1.25 * v - 0.12 * math.sin(u * 5.0) * v
        x = p.x + 0.18 * math.sin(v * 3.5 + u * 2) * v
        z = p.z * max(0.0, 1 - v * 3.0) + 0.03 + 0.05 * max(0.0, math.sin(v * 7.0 + u * 4.0)) * min(1.0, v * 3) + 0.03 * math.sin(u * 9.0)
        return (x, y, max(0.02, z))
    b.grid(5, 5, drape, 'tint_army', tone=0.92, jit=0.04)
    for c, r, sc, sd in (((-1.8, 0.3, 0.0), 0.5, (1.2, 0.9, 0.3), 1), ((1.6, -0.75, 0.02), 0.3, (1.4, 0.9, 0.18), 2), ((0.2, 0.15, 0.0), 0.35, (1.6, 0.8, 0.28), 3), ((2.7, 0.1, 0.0), 0.3, (1.0, 1.2, 0.3), 4)):
        snow_lump(b, c, r, 1110 + sd, sc=sc)
    fin(b, 'nh_flag_fallen', smooth=0, shade=(0.82, 1.04), under=0.15, ao=0.6, ao_lo=0.5, note='쓰러진 깃대(x 5 m · 천 tint_army 가 −y 로 · 눈)')


flag_fallen()

b = B()   # 사신 깃발
b.lathe([(0.045, 0.0), (0.04, 2.5), (0.033, 4.45)], (0, 0, 0), 'lacquer', seg=6, jit=0.03)
b.ball(0.06, (0, 0, 4.5), 'gold', sub=1, jit=0)
b.cone(0.05, 0.02, 0.22, (0, 0, 4.32), 'tassel', seg=6, rot=(math.pi, 0, 0), jit=0)
limb(b, (0.0, 0.0, 4.18), (1.08, 0.0, 4.18), 0.022, 0.022, 'lacquer', seg=4, hint=(0, 0, 1), cap=True, jit=0)
for xx in (0.06, 1.04):
    b.ball(0.03, (xx, 0, 4.18), 'gold', sub=0, jit=0)


def ev(u, v):
    x = 0.08 + 0.95 * u
    return (x + 0.04 * math.sin(v * 3.0) * v, 0.1 * math.sin(v * math.pi * 1.8 + u * 1.3) * v, 4.15 - 2.3 * v)


b.grid(3, 8, ev, 'tint_envoy', jit=0.03)
for k in range(3):   # 아래 끝 술 셋
    p = Vector(ev((k + 0.5) / 3, 1.0))
    b.cone(0.03, 0.01, 0.12, tuple(p + Vector((0, 0, -0.06))), 'tassel', seg=5, rot=(math.pi, 0, 0), jit=0)
fin(b, 'nh_envoy_flag', smooth=0, shade=(0.84, 1.04), under=0.15, ground=False, ao=0.4, ao_lo=0.55, note='사신 깃발(깃대 4.5 · 민 천 tint_envoy 0.95×2.3 · +x · 받침 없음)')


# ═════════ 10 배급 상 · 밥그릇 · 백성 · 가마니 · 화로 ═════════
def bowl(b, c, seg=8, k=1.0):
    x, y, z = c
    b.lathe([(0.032 * k, 0.0), (0.036 * k, 0.01 * k), (0.06 * k, 0.034 * k), (0.07 * k, 0.066 * k), (0.063 * k, 0.066 * k), (0.06 * k, 0.058 * k)], (x, y, z), 'bowl', seg=seg, jit=0.02)
    b.lathe([(0.0605 * k, 0.057 * k), (0.05 * k, 0.078 * k), (0.028 * k, 0.09 * k), (0.002, 0.094 * k)], (x, y, z), 'rice_w', seg=seg, cap=False, jit=0.02)


b = B()
bowl(b, (0, 0, 0), seg=10)
fin(b, 'nh_bowl', smooth=40, shade=(0.86, 1.04), under=0.2, ground=False, ao=0.05, ao_lo=0.6, note='밥그릇(지름 0.14 · 밥 소복)')


def ration_table():
    b = B()
    rr = random.Random(1301)
    ZT = 0.7
    for k, y in enumerate((-0.235, 0.0, 0.235)):   # 판 셋
        b.box((2.4, 0.228, 0.045), (0, y, ZT - 0.0225), 'wood', tone=(1.0, 0.92, 0.97)[k], jit=0.04)
    for sx in (-1, 1):
        for sy in (-1, 1):   # 벌어진 다리
            obox(b, (sx * 1.02, sy * 0.24, ZT - 0.05), (sx * 1.1, sy * 0.3, 0.0), 0.075, 0.075, 'wood_d', hint=(0, 1, 0), jit=0.03)
        b.box((0.07, 0.6, 0.06), (sx * 1.06, 0, 0.2), 'wood_d', jit=0.02)
        b.box((0.08, 0.66, 0.05), (sx * 1.02, 0, ZT - 0.07), 'wood_d', jit=0.02)
    b.box((2.1, 0.05, 0.06), (0, 0, 0.2), 'wood_d', jit=0.02)
    for i in range(8):   # 밥그릇 여덟(앞줄 다섯 · 뒷줄 셋)
        if i < 5:
            p = (-1.0 + i * 0.27 + rr.uniform(-0.02, 0.02), -0.17 + rr.uniform(-0.02, 0.02), ZT)
        else:
            p = (-0.86 + (i - 5) * 0.27 + rr.uniform(-0.02, 0.02), 0.08 + rr.uniform(-0.02, 0.02), ZT)
        bowl(b, p, seg=7)
    # 되(네모 · 위가 넓음) + 소복한 쌀 + 평미레
    MX, MY = 0.8, -0.08
    b.cone(0.15, 0.175, 0.15, (MX, MY, ZT + 0.075), 'wood_l', seg=4, rot=(0, 0, math.pi / 4), jit=0.03)
    b.cone(0.178, 0.178, 0.02, (MX, MY, ZT + 0.145), 'wood_d', seg=4, rot=(0, 0, math.pi / 4), cap=False, jit=0)
    b.cone(0.17, 0.02, 0.06, (MX, MY, ZT + 0.18), 'rice_w', seg=4, rot=(0, 0, math.pi / 4), jit=0.02)
    obox(b, (MX - 0.2, MY + 0.2, ZT + 0.012), (MX + 0.12, MY + 0.32, ZT + 0.012), 0.03, 0.02, 'wood', hint=(0, 0, 1), jit=0)
    # 밥 함지박 + 주걱
    TX, TY = 0.15, 0.12
    b.lathe([(0.17, 0.0), (0.25, 0.05), (0.29, 0.13), (0.27, 0.13), (0.23, 0.09)], (TX, TY, ZT), 'wood', seg=10, f=lambda v: Vector((v.x, v.y * 0.72, v.z)), jit=0.03)
    b.lathe([(0.235, 0.09), (0.18, 0.15), (0.08, 0.19), (0.002, 0.2)], (TX, TY, ZT), 'rice_w', seg=10, cap=False, f=lambda v: Vector((v.x, v.y * 0.72, v.z)), jit=0.03)
    obox(b, (TX + 0.05, TY, ZT + 0.17), (TX + 0.36, TY + 0.06, ZT + 0.36), 0.03, 0.015, 'wood_l', hint=(0, 1, 0), jit=0)
    b.box((0.08, 0.012, 0.1), (TX + 0.02, TY - 0.005, ZT + 0.15), 'wood_l', rot=(0, 0.95, 0.19), jit=0)
    fin(b, 'nh_ration_table', smooth=0, shade=(0.82, 1.04), under=0.22, ao=0.5, ao_lo=0.5, note='배급 상(2.4×0.7 · 높이 0.7 · 밥그릇 여덟 · 되 · 함지박)')


ration_table()


def person(b, kind, cloth, pants, head, M, cloth2=None):
    """겨울옷 백성 하나(얼굴 없음 · 앞 = −y). kind: man · woman · child · sit. head: 'knot'(상투) · 'scarf'(머릿수건) · 'braid'(아이)."""
    v0 = nvt(b)
    sq = lambda v: Vector((v.x, v.y * 0.74, v.z))
    if kind == 'sit':
        b.lathe([(0.25, 0.0), (0.29, 0.12), (0.27, 0.42), (0.2, 0.66), (0.08, 0.74)], (0, 0.08, 0), cloth, seg=8, f=sq, jit=0.05)
        for s in (-1, 1):
            limb(b, (s * 0.11, -0.02, 0.18), (s * 0.11, -0.3, 0.4), 0.1, 0.095, pants, seg=6, jit=0.04)   # 넓적다리(세운 무릎)
            limb(b, (s * 0.11, -0.3, 0.4), (s * 0.11, -0.4, 0.06), 0.09, 0.08, pants, seg=6, jit=0.04)
            b.box((0.12, 0.2, 0.08), (s * 0.11, -0.45, 0.04), 'shoe', jit=0.03)
            limb(b, (s * 0.2, 0.06, 0.64), (s * 0.25, -0.18, 0.5), 0.078, 0.07, cloth, seg=6, jit=0.04)   # 무릎을 감싼 팔
            limb(b, (s * 0.25, -0.18, 0.5), (s * 0.05, -0.36, 0.47), 0.07, 0.062, cloth, seg=6, jit=0.04)
        b.ball(0.045, (0.0, -0.39, 0.47), 'skin', sub=0, scale=(1.6, 1, 0.9), jit=0)
        hz, hy = 0.86, -0.02
    elif kind == 'woman':
        b.lathe([(0.28, 0.02), (0.29, 0.25), (0.25, 0.7), (0.21, 0.98), (0.2, 1.06)], (0, 0, 0), cloth2 or 'cloth_b', seg=9, f=sq, jit=0.05)   # 치마
        b.lathe([(0.24, 0.98), (0.25, 1.1), (0.23, 1.25), (0.15, 1.36), (0.06, 1.41)], (0, 0, 0), cloth, seg=8, f=sq, jit=0.05)   # 저고리 · 솜옷
        for s in (-1, 1):
            b.box((0.1, 0.18, 0.06), (s * 0.09, -0.12, 0.03), 'shoe', jit=0.03)
        hz, hy = 1.53, 0.0
    else:
        for s in (-1, 1):
            limb(b, (s * 0.1, 0.0, 0.06), (s * 0.11, 0.0, 0.58), 0.095, 0.11, pants, seg=6, jit=0.04)   # 솜바지
            b.box((0.12, 0.24, 0.08), (s * 0.1, -0.04, 0.04), 'shoe', jit=0.03)
        b.lathe([(0.21, 0.5), (0.28, 0.62), (0.28, 0.92), (0.25, 1.18), (0.16, 1.36), (0.06, 1.42)], (0, 0, 0), cloth, seg=8, f=sq, jit=0.05)   # 솜 두루마기
        b.lathe([(0.283, 0.86), (0.283, 0.93)], (0, 0, 0), 'rope' if cloth != 'cloth_b' else 'cloth_d', seg=8, cap=False, f=sq, jit=0)   # 허리띠
        hz, hy = 1.53, 0.0
    if kind != 'sit':
        for s in (-1, 1):   # 팔짱(추워서 몸을 감쌈)
            limb(b, (s * 0.21, 0.0, 1.3), (s * 0.27, -0.08, 1.02), 0.08, 0.072, cloth, seg=6, jit=0.04)
            limb(b, (s * 0.27, -0.08, 1.02), (s * 0.06, -0.24, 1.08), 0.072, 0.065, cloth, seg=6, jit=0.04)
        b.ball(0.045, (0.0, -0.26, 1.09), 'skin', sub=0, scale=(1.6, 1, 0.9), jit=0)
    b.ball(0.115, (0, hy, hz), 'skin', sub=1, scale=(0.92, 0.95, 1.05), jit=0.02)   # 머리(얼굴 없음)
    if head == 'scarf':
        b.ball(0.132, (0, hy + 0.03, hz + 0.035), cloth2 if cloth2 in ('cloth_w', 'cloth_y') else 'cloth_w', sub=1, scale=(1.05, 1.05, 0.92), jit=0.03)
        b.box((0.2, 0.04, 0.22), (0, hy + 0.13, hz - 0.12), cloth2 if cloth2 in ('cloth_w', 'cloth_y') else 'cloth_w', rot=(0.25, 0, 0), jit=0.03)
    else:
        b.ball(0.121, (0, hy + 0.028, hz + 0.035), 'hair', sub=1, scale=(1.0, 1.0, 0.8), jit=0.02)
        if head == 'knot':
            b.cone(0.042, 0.03, 0.08, (0, hy + 0.01, hz + 0.14), 'hair', seg=5, jit=0)
            b.ball(0.034, (0, hy + 0.01, hz + 0.19), 'hair', sub=0, jit=0)
        else:
            limb(b, (0, hy + 0.11, hz - 0.02), (0, hy + 0.16, hz - 0.3), 0.025, 0.02, 'hair', seg=4, jit=0)   # 땋은 머리
            b.box((0.05, 0.01, 0.06), (0, hy + 0.165, hz - 0.33), 'red', jit=0)
    xform(b, v0, M)


def crowd():
    b = B()
    S = lambda k: Matrix.Diagonal((k, k, k, 1))
    person(b, 'man', 'cloth_w', 'cloth_g', 'knot', rotz(0.15, (-0.95, 0.35, 0)))
    person(b, 'man', 'cloth_b', 'cloth_w', 'knot', rotz(-0.25, (0.95, 0.5, 0)))
    person(b, 'woman', 'cloth_g', None, 'scarf', rotz(0.05, (0.05, 0.75, 0)), cloth2='cloth_d')
    person(b, 'child', 'cloth_y', 'cloth_g', 'braid', rotz(0.3, (-0.45, 0.62, 0)) @ S(0.66))
    person(b, 'sit', 'cloth_d', 'cloth_w', 'knot', rotz(-0.35, (0.55, -0.45, 0)))
    person(b, 'sit', 'cloth_w', 'cloth_g', 'scarf', rotz(0.4, (-0.65, -0.5, 0)), cloth2='cloth_y')
    b.box((0.5, 0.36, 0.22), (-0.05, -0.75, 0.11), 'cloth_y', rot=(0, 0, 0.2), jit=0.06)   # 보따리
    b.box((0.06, 0.38, 0.03), (-0.05, -0.75, 0.225), 'rope', rot=(0, 0, 0.2), jit=0)
    fin(b, 'nh_crowd', smooth=35, shade=(0.8, 1.05), under=0.22, ao=0.45, ao_lo=0.5, note='백성 여섯(서 있는 넷 · 앉은 둘 · ≈3×2 · 앞 = −y)')


crowd()


def sack_open():
    b = B()
    SEG = 9
    n0 = nf(b)
    b.lathe([(0.2, 0.0), (0.27, 0.06), (0.3, 0.3), (0.285, 0.56), (0.25, 0.66)], (0, 0.05, 0), 'straw', seg=SEG, f=rwob(0.04, 1.4), jit=0.05)
    band_tone(b, n0, SEG, (1.0, 0.88))
    b.lathe([(0.245, 0.62), (0.31, 0.64), (0.33, 0.7), (0.3, 0.75), (0.25, 0.72)], (0, 0.05, 0), 'straw_d', seg=SEG, cap=False, f=rwob(0.04, 1.4), jit=0.04)   # 접어 내린 아가리
    b.lathe([(0.25, 0.68), (0.2, 0.74), (0.1, 0.77), (0.002, 0.775)], (0, 0.05, 0), 'rice_w', seg=SEG, cap=False, jit=0.03)   # 쌀
    for z in (0.22, 0.46):   # 새끼
        b.lathe([(0.3, z - 0.02), (0.3, z + 0.02)], (0, 0.05, 0), 'rope', seg=SEG, cap=False, f=rwob(0.04, 1.4), jit=0)
    b.ball(0.3, (0.04, -0.36, 0.0), 'rice_w', sub=2, scale=(1.1, 0.75, 0.13), f=wob(0.12, 1403), jit=0.02)   # 쏟아진 쌀
    b.ball(0.12, (0.28, -0.5, 0.0), 'rice_w', sub=1, scale=(1.2, 0.9, 0.18), f=wob(0.15, 1404), jit=0.02)
    b.lathe([(0.004, 0.0), (0.1, 0.02), (0.14, 0.07), (0.15, 0.1)], (-0.36, -0.3, 0), 'gourd', seg=9, cap=False, rot=(0.0, 0.0, 0.0), jit=0.03)   # 바가지
    b.lathe([(0.15, 0.1), (0.135, 0.1), (0.125, 0.07), (0.09, 0.03), (0.004, 0.015)], (-0.36, -0.3, 0), 'gourd', seg=9, cap=False, tone=0.8, jit=0.03)
    fin(b, 'nh_sack_open', smooth=35, shade=(0.82, 1.05), under=0.2, ao=0.35, ao_lo=0.5, note='풀어 놓은 가마니(높이 ≈0.78 · 쏟아진 쌀 −y · 바가지)')


sack_open()


def brazier():
    b = B()
    rr = random.Random(1501)
    Z = 0.1
    b.lathe([(0.15, 0.15 + Z), (0.25, 0.2 + Z), (0.3, 0.33 + Z), (0.31, 0.41 + Z), (0.35, 0.42 + Z), (0.35, 0.45 + Z), (0.29, 0.45 + Z), (0.27, 0.36 + Z)], (0, 0, 0), 'iron', seg=12, jit=0.03)
    for k in range(3):   # 세 발
        a = k * 2 * math.pi / 3 + math.pi / 2
        limb(b, (math.cos(a) * 0.18, math.sin(a) * 0.18, 0.2 + Z), (math.cos(a) * 0.29, math.sin(a) * 0.29, 0.04), 0.035, 0.028, 'iron', seg=5, cap=True, jit=0.02)
        b.box((0.09, 0.09, 0.04), (math.cos(a) * 0.3, math.sin(a) * 0.3, 0.02), 'iron', rot=(0, 0, a), jit=0)
    for s in (-1, 1):   # 고리 손잡이
        RP = [(s * (0.33 + 0.07 * math.sin(t)), 0.0, 0.38 + Z - 0.07 * math.cos(t)) for t in [k * math.pi / 4 for k in range(5)]]
        for p0, p1 in zip(RP, RP[1:]):
            limb(b, p0, p1, 0.012, 0.012, 'iron_l', seg=3, jit=0)
    b.cone(0.27, 0.25, 0.02, (0, 0, 0.36 + Z + 0.01), 'ash', seg=12, jit=0.03)
    for i in range(11):   # 숯불(빛) · 검은 숯
        a = rr.random() * 6.28
        d = rr.uniform(0.0, 0.18)
        glow = i % 3 != 2
        b.ball(rr.uniform(0.05, 0.075), (math.cos(a) * d, math.sin(a) * d, 0.39 + Z + (0.2 - d) * 0.25), 'glow_coal' if glow else 'char', sub=1, scale=(1.2, 1.0, 0.7), rot=(0, 0, a), f=wob(0.15, 1510 + i), jit=0)
    fin(b, 'nh_brazier', smooth=30, shade=(0.8, 1.05), under=0.2, ao=0.35, ao_lo=0.5, note='화로(쇠 · 세 발 · 숯불 glow_coal · ≈0.6)')
    glow_full(bpy.data.objects['nh_brazier'])


brazier()


# ═════════ 내보내기 ═════════
NAMES = ['nh_palanquin', 'nh_signpost', 'nh_desk', 'nh_brush', 'nh_inkstone', 'nh_scroll', 'nh_paper', 'nh_letter_piece',
         'nh_candle', 'nh_screen', 'nh_lantern', 'nh_lantern_post', 'nh_secret_gate', 'nh_basket_rope',
         'nh_army_flags', 'nh_flag_fallen', 'nh_ration_table', 'nh_bowl', 'nh_crowd', 'nh_sack_open', 'nh_envoy_flag', 'nh_brazier']
have = {o.name for o in bpy.context.scene.objects}
print('MISSING', [n for n in NAMES if n not in have], 'EXTRA', [n for n in have if n not in NAMES])
TOT = 0
for n in NAMES:
    s = STATS.get(n)
    if not s:
        continue
    TOT += s['tris']
    print('STAT %-16s tris %5d  x %6.3f..%6.3f  y %6.3f..%6.3f  z %6.3f..%6.3f  %s' % (n, s['tris'], s['x'][0], s['x'][1], s['y'][0], s['y'][1], s['z'][0], s['z'][1], ','.join(s['mats'])))
print('TOTAL TRIS', TOT)
export('namhan2.glb')
slim_glb(os.path.join(OUT, 'namhan2.glb'), qnorm=True)
GLB = os.path.join(OUT, 'namhan2.glb')
print('FILE', GLB, os.path.getsize(GLB), 'bytes')


def glb_check(path):
    """내보낸 glb 를 다시 읽어 노드 이름 · 삼각형 수를 확인한다."""
    import struct
    import json
    d = open(path, 'rb').read()
    L = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + L])
    out = {}
    for nd in j['nodes']:
        if 'mesh' in nd:
            out[nd.get('name')] = sum(j['accessors'][p['indices']]['count'] // 3 for p in j['meshes'][nd['mesh']]['primitives'])
    return out, j


_tr, _j = glb_check(GLB)
print('GLB NODES', len(_tr), 'MISSING IN GLB', [n for n in NAMES if n not in _tr], 'EXTRA IN GLB', [n for n in _tr if n not in NAMES],
      'TRIS', sum(_tr.values()), 'MATERIALS', sorted(m['name'] for m in _j.get('materials', [])), 'EXT', _j.get('extensionsUsed'))


# ═════════ 미리보기(-- --preview <폴더>) ═════════
def pv(path, objs, look=None, dist=1.0, elev=28, yaw=0.0, res=(1400, 800), samples=20, layout=True, cols=4, gap=2.0, lens=50, add=2.0):
    """kw_bake.preview 와 같되 땅이 눈빛 회색(눈과 구별되게) · 놓아 둔 자리 그대로(layout=False)도 된다."""
    sc = bpy.context.scene
    mesh = [o for o in sc.objects if o.type == 'MESH']
    home = {o: o.location.copy() for o in mesh}
    for o in mesh:
        o.hide_render = o not in objs
    if layout:
        x = y = rowh = 0.0
        n = 0
        for o in objs:
            bb = [Vector(c) for c in o.bound_box]
            w = max(c.x for c in bb) - min(c.x for c in bb)
            dd = max(c.y for c in bb) - min(c.y for c in bb)
            if n and n % cols == 0:
                x = 0.0
                y -= rowh + gap
                rowh = 0.0
            o.location = (x + w / 2 - (max(c.x for c in bb) + min(c.x for c in bb)) / 2, y - dd / 2 - (max(c.y for c in bb) + min(c.y for c in bb)) / 2, o.location.z)
            x += w + gap
            rowh = max(rowh, dd)
            n += 1
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    ext = hi - lo
    bpy.ops.mesh.primitive_plane_add(size=900, location=(0, 0, -0.005))
    g = bpy.context.active_object
    gm = bpy.data.materials.new('pv_ground')
    gm.use_nodes = True
    gm.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value = (0.42, 0.45, 0.5, 1)
    g.data.materials.append(gm)
    sun = bpy.data.objects.new('pv_sun', bpy.data.lights.new('pv_sun', 'SUN'))
    sun.data.energy = 3.0
    sun.data.angle = 0.08
    sun.rotation_euler = (math.radians(50), 0, math.radians(-35))
    sc.collection.objects.link(sun)
    w = sc.world
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.66, 0.74, 0.86, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.85
    cam = bpy.data.objects.new('pv_cam', bpy.data.cameras.new('pv_cam'))
    sc.collection.objects.link(cam)
    sc.camera = cam
    cam.data.lens = lens
    c = Vector(look) if look else Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z + ext.z * 0.38))
    r = max(ext.x * 1.45, ext.y * 1.2, ext.z * 2.2) * dist + add
    e = math.radians(elev)
    cam.location = c + Vector((math.sin(yaw) * math.cos(e) * r, -math.cos(yaw) * math.cos(e) * r, math.sin(e) * r))
    cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.cycles.samples = samples
    sc.render.filepath = path
    try:
        sc.cycles.use_denoising = True
    except Exception:
        pass
    sc.view_settings.view_transform = 'Standard'
    bpy.ops.render.render(write_still=True)
    for o in (g, sun, cam):
        bpy.data.objects.remove(o)
    for o, h in home.items():
        o.location = h
        o.hide_render = False
    print('PREVIEW', path)


if PREVIEW:
    import json
    os.makedirs(PREVIEW, exist_ok=True)
    with open(os.path.join(PREVIEW, 'stats.json'), 'w', encoding='utf-8') as fh:
        json.dump({n: STATS[n] for n in NAMES if n in STATS}, fh, ensure_ascii=False, indent=1)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.world = sc.world or bpy.data.worlds.new('w')
    for m in MATS.values():   # 미리보기에서만: 꼭짓점 색(음영)을 재질 색에 곱한다
        nt = m.node_tree
        bs = nt.nodes.get('Principled BSDF')
        vc = nt.nodes.new('ShaderNodeVertexColor')
        vc.layer_name = 'Col'
        mx = nt.nodes.new('ShaderNodeMix')
        mx.data_type = 'RGBA'
        mx.blend_type = 'MULTIPLY'
        mx.inputs[0].default_value = 1.0
        mx.inputs[6].default_value = bs.inputs['Base Color'].default_value[:]
        nt.links.new(vc.outputs['Color'], mx.inputs[7])
        nt.links.new(mx.outputs[2], bs.inputs['Base Color'])
        bs.inputs['Roughness'].default_value = 0.9
    O = bpy.data.objects
    groups = {
        'big': (['nh_palanquin', 'nh_signpost', 'nh_lantern_post', 'nh_envoy_flag', 'nh_ration_table', 'nh_crowd', 'nh_sack_open', 'nh_brazier'], dict(cols=4, gap=1.0, elev=24)),
        'far': (['nh_army_flags', 'nh_flag_fallen', 'nh_basket_rope'], dict(cols=3, gap=1.5, elev=16)),
        'small': (['nh_brush', 'nh_inkstone', 'nh_scroll', 'nh_paper', 'nh_letter_piece', 'nh_bowl', 'nh_candle', 'nh_lantern', 'nh_desk'], dict(cols=5, gap=0.12, elev=34, add=0.15)),
    }
    if '--objs' in ARGV:
        groups['check'] = (ARGV[ARGV.index('--objs') + 1].split(','), dict(cols=int(ARGV[ARGV.index('--cols') + 1]) if '--cols' in ARGV else 4, gap=0.5,
                                                                            elev=float(ARGV[ARGV.index('--elev') + 1]) if '--elev' in ARGV else 24,
                                                                            yaw=float(ARGV[ARGV.index('--yaw') + 1]) if '--yaw' in ARGV else 0.0,
                                                                            dist=float(ARGV[ARGV.index('--dist') + 1]) if '--dist' in ARGV else 1.0,
                                                                            add=float(ARGV[ARGV.index('--add') + 1]) if '--add' in ARGV else 1.0))
    only = ARGV[ARGV.index('--only') + 1].split(',') if '--only' in ARGV else list(groups) + ['room', 'gatecheck']
    for gname in only:
        if gname in groups:
            names, kw = groups[gname]
            pv(os.path.join(PREVIEW, gname + '.png'), [O[n] for n in names if n in O], **kw)
    if 'room' in only:   # 방 안: 병풍 앞 서안 위에 벼루 · 붓 · 종이 · 두루마리, 옆에 촛대 · 초롱 · 밥그릇 · 종이 조각
        place = {'nh_screen': (0, 0.75, 0, 0), 'nh_desk': (0, 0, 0, 0), 'nh_inkstone': (-0.27, -0.06, 0.3, 0.1), 'nh_brush': (-0.27, -0.17, 0.3, 0.05),
                 'nh_paper': (0.1, -0.02, 0.3, 0.0), 'nh_scroll': (0.0, 0.17, 0.3, 0.1), 'nh_candle': (0.7, 0.05, 0, 0), 'nh_lantern': (-0.85, -0.2, 0, 0.4),
                 'nh_bowl': (0.55, -0.45, 0, 0), 'nh_letter_piece': (0.05, -0.5, 0, 0.6)}
        objs = []
        for n, (x, y, z, rz) in place.items():
            o = O[n]
            o.location = (x, y, z)
            o.rotation_euler = (0, 0, rz)
            objs.append(o)
        for yaw, tag in ((0.3, 'room'), (-0.5, 'room_b')):
            pv(os.path.join(PREVIEW, tag + '.png'), objs, layout=False, elev=26, yaw=yaw, dist=0.75, add=0.4, look=(0, 0.1, 0.45), res=(1400, 900))
        for o in objs:
            o.location = (0, 0, 0)
            o.rotation_euler = (0, 0, 0)
    if 'gatecheck' in only:   # 암문 양옆에 nh_wall(같은 함수 · 같은 씨앗으로 다시 지음) — 이음 확인
        wall('pv_wall', 11)
        w1 = O['pv_wall']
        w2 = w1.copy()
        sc.collection.objects.link(w2)
        w1.location = (-8.0, 0, 0)
        w2.location = (8.0, 0, 0)
        g = O['nh_secret_gate']
        for yaw, tag, dist in ((0.35, 'gatecheck', 0.55), (2.75, 'gatecheck_in', 0.55), (0.12, 'gatecheck_close', 0.18)):
            pv(os.path.join(PREVIEW, tag + '.png'), [g, w1, w2] if dist > 0.3 else [g], layout=False, elev=14 if dist < 0.3 else 18, yaw=yaw, dist=dist, res=(1600, 800),
               look=(0, -1.5, 1.6) if dist < 0.3 else None)
