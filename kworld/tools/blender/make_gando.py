"""간도의 이른 봄 — 1920년 이른 봄 간도 조선인 마을 · 밤의 두만강(녹는 얼음) · 산 고개를 넘는 밤 짐꾼 줄 장면 모델 — gando.glb (2026-12-08).
「독립군의 1920년」 1막 「강을 건넌 사람들」. 2막 봉오동(bongo.glb · make_bongo.py)과 같은 그림체: 또렷한 저폴리 + 꼭짓점 색 음영 + 구운 구석 그늘(AO).
강(성엣장 셋 · 얇게 금 간 얼음 · 강가 얼음 띠 · 널다리) · 강가(국경 초소 · 손 등불) ·
봄 자연(진달래 둘 + 먼 거리용 · 살구나무 · 버드나무 + 먼 거리용 · 남은 눈 둘 · 마른 갈대) · 마을(갈아 둔 봄밭 · 쌀자루 · 쌀자루 더미 · 됫박) ·
짐(거적에 만 긴 짐 · 새끼로 묶은 나무 상자) · 사람(인스턴스 몸: 지게 짐꾼 걷기 둘) · 사람에 붙이는 것(봇짐장수 등짐) · 지팡이 ·
훈련(말뚝 · 낮은 통나무 장애물) · 마당 학교(칠판 · 돗자리).

좌표: 블렌더 z 위 · 앞 = -y · 미터(내보내면 three 에서 y 위 · 앞 = +z). 물체마다 원점 = 바닥 가운데(발밑).
  ★ 다만 얼음(ga_ice_a · ga_ice_b · ga_ice_c · ga_ice_thin · ga_ice_shore)과 널다리(ga_bridge_plank)는 원점 = 윗면 가운데 —
    z = 0 이 밟는 윗면이고 판은 그 아래로 내려간다(얼음 두께 0.12~0.34 m). 물 높이에 맞춰 띄우려면 윗면을 물 위 몇 cm 에 둔다.
  ga_ice_shore 는 x 로 긴 띠(10 m), 깨진 가장자리 = 앞(-y, 물 쪽), 곧은 뒤(+y)가 뭍에 붙는다.
  ga_bridge_plank 는 길이가 y(앞뒤) 3 m — 건너는 방향이 y.
읽는 쪽: kit.js 의 loadArt('gando') → art()/artInst()/artGeo() — 재질 이름 = 색, 꼭짓점 색 = 음영(bongo 묶음과 같은 꼴).
재질 이름이 약속: tint_bundle(봇짐 보자기) · tint_flag(말뚝에 맨 천 조각) 은 장면이 색을 정한다.
     glow(0xffd27a) = 손 등불 유리(스스로 빛남 — kit 가 'glow' 로 시작하는 재질을 따로 빛나는 조각으로 뗀다) ·
     glow_win = 초소 창 불빛(밤 장면용 · 낮에는 art() 묶음의 userData.glow 를 감춘다). 빛나는 조각의 꼭짓점 색은 1(그늘 없음).
사람에 붙이는 것(ga_peddler_pack)은 청산리 cs_pack 과 같은 자리 약속: people.glb 사람(머리 가운데 z 1.66 · 등 y ≈ +0.2)의 발밑이 원점 —
     사람 뼈대 맨 위(m)에 그대로 add 하면 등에 얹힌다(cs_pack 보다 크다: 너비 ≈0.72 · 높이 0.66~1.84 · 뒤로 y 0.77 까지).
국경 초소(ga_guardpost)의 등불 고리 끝 = 블렌더 (0.15, -1.97, 1.97) → three (0.15, 1.97, 1.97): ga_lantern(손잡이 꼭대기 0.35)을 three y 1.62 에 두면 매달린다.
깃발·표지·휘장·글자는 없다(칠판도 비어 있음).
실행: blender -b --python kworld/tools/blender/make_gando.py            → kworld/scene/assets/gando.glb
      blender -b --python kworld/tools/blender/make_gando.py -- --preview <폴더>   → 내보낸 뒤 Cycles 로 묶음별 미리보기 그림"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kw_lib import *
import kw_bake   # noqa: F401 — B._take 를 '옮긴 뒤 면 방향을 다시 셈' 으로 바꿔 끼운다(돌린 조각이 뒤집혀 그늘지던 것)
from mathutils import noise as mnoise
from mathutils.bvhtree import BVHTree

ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
PREVIEW = ARGV[ARGV.index('--preview') + 1] if '--preview' in ARGV else None

reset()
PAL = [
    # 얼음·눈·물(이른 봄 밤 강)
    ('ice', 0xdce8ef), ('ice_l', 0xeef5f9), ('ice_side', 0x88a4b6), ('ice_d', 0x5f7a8a), ('ice_crack', 0x56707f),
    ('ice_thin', 0xa9b8c0), ('ice_wet', 0x4a6472), ('snow', 0xf5f8fa), ('snow_old', 0xdcd9cf), ('snow_dirt', 0xaba292),
    # 봄 자연(여린 연두 · 분홍 · 갈색 — 봉오동 여름보다 옅게)
    ('azalea', 0xe86aa8), ('azalea_l', 0xf38fc0), ('azalea_d', 0xc9518c),
    ('blossom', 0xf4d2db), ('blossom_l', 0xfae8ec), ('blossom_pk', 0xeab0c3),
    ('willow', 0xbcd46a), ('willow_l', 0xd4e488), ('willow_d', 0x9cbc58), ('willow_bark', 0x6e5e4c),
    ('leaf_sp', 0x8fc25c), ('twig', 0x5e4e44), ('twig_d', 0x45372f), ('bark', 0x5c4838), ('bark_d', 0x433428),
    ('reed_dry', 0xcfb27c), ('reed_dry_d', 0xa98f60), ('reed_dry_l', 0xe2cb98), ('plume', 0xcdbb98),
    ('sprout', 0xa6d064), ('sprout_d', 0x7fb04a),
    ('soil', 0x8a6a4a), ('soil_d', 0x6a5038), ('soil_l', 0xa08060), ('stone', 0xa6a298), ('stone_d', 0x807c74),
    # 나무·초소
    ('wood', 0x8e6844), ('wood_d', 0x5e422a), ('wood_l', 0xbc9c6c), ('log', 0x7c5e42), ('log_d', 0x5a4430), ('log_end', 0xd6b680),
    ('plank', 0x8c8274), ('plank_d', 0x6a6256), ('plank_l', 0xa89e8e),   # 비바람에 바랜 회갈색 널
    ('tin', 0x7e868c), ('tin_d', 0x5c6369), ('rust', 0x8c5c40), ('iron', 0x3c3c40), ('lattice', 0x704e32), ('dark', 0x2a2420),
    ('glow', 0xffd27a), ('glow_win', 0xf6c66c),
    # 짐·마을 살림
    ('straw', 0xdcb86e), ('straw_d', 0xb29050), ('straw_l', 0xe8cc8a), ('rope', 0xb69862), ('sack', 0xd8c79c), ('sack_d', 0xb8a476),
    ('rice', 0xfaf8f2), ('gourd', 0xd9c27c), ('gourd_d', 0xae9656), ('board', 0x2f4a3c), ('chalk', 0xeeeee6), ('mat_edge', 0x4c4038),
    # 사람
    ('skin', 0xf0c6a0), ('cheek', 0xeea290), ('hair', 0x2a221c), ('ink', 0x1e1814), ('lip', 0xb8705e),
    ('cloth_w', 0xf5f3ed), ('cloth_s', 0xd6dde9), ('cloth_g', 0xcfccc2),
    ('tint_bundle', 0x58729e), ('tint_flag', 0xcc3a2c)]
for _n, _c in PAL:
    mat(_n, _c, emit=_c if _n.startswith('glow') else None)

# ═════════ 도구(make_bongo.py 에서 그대로 옮김 — 같은 그림체 · 같은 음영) ═════════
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
    for p in me.polygons:
        p.use_smooth = smooth > 0
    if smooth > 0 and hasattr(me, 'set_sharp_from_angle'):
        me.set_sharp_from_angle(angle=math.radians(smooth))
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


# ── 풀잎 · 문 · 지게(make_bongo.py) ──
def blade(b, base, a, h, w, lean, m, curl=0.6):
    """휘어진 풀잎 한 장(3 마디)."""
    d = Vector((math.cos(a), math.sin(a), 0))
    side = Vector((-math.sin(a), math.cos(a), 0))
    base = Vector(base)

    def fn(u, v):
        p = base + d * (lean * h * u ** (1 + curl)) + Vector((0, 0, h * (u - 0.25 * lean * u * u)))
        return tuple(p + side * (v - 0.5) * w * (1 - u * 0.92))
    b.grid(3, 1, fn, m, jit=0.08)


def tuft(b, n, r, h, mats, seed, c=(0, 0, 0)):
    rr = random.Random(seed)
    for i in range(n):
        a = rr.random() * 6.28
        d = rr.random() * r
        blade(b, (c[0] + math.cos(a) * d, c[1] + math.sin(a) * d, c[2]), a + rr.uniform(-0.4, 0.4), h * rr.uniform(0.6, 1.15), 0.05 * (h / 0.5) ** 0.5, rr.uniform(0.25, 0.8), mats[i % len(mats)])


def door(b, x, y, z0, w, h, nv=3, nh=4, side=-1, axis='x', kind='paper'):
    """창호지 문(살 nv × nh) · kind='plank' 이면 널문 · 'window' 면 작은 창."""
    def B3(sz, p, m, **k):
        if axis == 'x':
            b.box(sz, p, m, **k)
        else:
            b.box((sz[1], sz[0], sz[2]), (x + (p[1] - y), y + (p[0] - x), p[2]), m, **k)
    yy = y + side * 0.075
    B3((w + 0.12, 0.06, h + 0.12), (x, yy, z0 + h / 2), 'lattice', jit=0.03)
    if kind == 'plank':
        B3((w, 0.07, h), (x, yy + side * 0.008, z0 + h / 2), 'wood', jit=0.05)
        for i in range(1, 4):
            B3((0.02, 0.075, h), (x - w / 2 + w * i / 4, yy + side * 0.01, z0 + h / 2), 'wood_d', jit=0)
        B3((w, 0.08, 0.06), (x, yy + side * 0.012, z0 + h * 0.75), 'wood_d', jit=0)
        B3((w, 0.08, 0.06), (x, yy + side * 0.012, z0 + h * 0.25), 'wood_d', jit=0)
        return
    B3((w, 0.07, h), (x, yy + side * 0.008, z0 + h / 2), 'paper', jit=0.02)
    for i in range(1, nv):
        B3((0.022, 0.08, h), (x - w / 2 + w * i / nv, yy + side * 0.012, z0 + h / 2), 'lattice', jit=0)
    for j in range(1, nh):
        B3((w, 0.08, 0.022), (x, yy + side * 0.012, z0 + h * j / nh), 'lattice', jit=0)
    if kind == 'door2':
        B3((0.05, 0.085, h), (x, yy + side * 0.014, z0 + h / 2), 'lattice', jit=0)

def jige(b, F=None, load=True, stand=True):
    """지게: 세움(stand) 이면 작대기로 받쳐 혼자 선 꼴. 앞 = 메는 쪽(-y)."""
    P = (lambda x, y, z: (x, y, z)) if F is None else F
    for s in (-1, 1):
        limb(b, P(s * 0.23, 0.0, 0.0), P(s * 0.14, -0.02, 1.38), 0.035, 0.028, 'wood', seg=5, jit=0.04)
        limb(b, P(s * 0.2, 0.0, 0.42), P(s * 0.26, 0.38, 0.62), 0.03, 0.022, 'wood_d', seg=5, jit=0.04)
        if F is None:
            strap(b, [P(s * 0.16, -0.04, 1.2), P(s * 0.17, -0.12, 1.1), P(s * 0.2, -0.1, 0.62)], 0.045, 'straw', th=0.014)
        else:   # 멘 꼴: 어깨 너머 → 가슴 앞 → 겨드랑이 밑으로
            strap(b, [P(s * 0.15, -0.02, 0.98), P(s * 0.16, -0.17, 0.92), P(s * 0.17, -0.31, 0.84), P(s * 0.2, -0.31, 0.5), P(s * 0.22, -0.05, 0.36)], 0.045, 'straw', th=0.014)
    for z in (0.32, 0.62, 0.95, 1.22):
        w = 0.23 - z / 1.38 * 0.09
        limb(b, P(-w, -0.01, z), P(w, -0.01, z), 0.02, 0.02, 'wood_d', seg=4, hint=(0, 0, 1))
    b.box(*([(0.36, 0.05, 0.16), P(0.0, -0.05, 0.8), 'straw']), jit=0.04)
    if load:   # 지게 위 섶나무 단
        rr = random.Random(220)
        for k in range(9):
            z = 0.62 + (k % 3) * 0.12 + rr.uniform(-0.02, 0.02)
            y = 0.12 + (k // 3) * 0.1
            limb(b, P(-0.42, y, z + rr.uniform(-0.04, 0.04)), P(0.42, y + rr.uniform(-0.05, 0.05), z + rr.uniform(-0.04, 0.04)), 0.035, 0.025, 'twig' if k % 2 else 'wood_l', seg=4, hint=(0, 0, 1), jit=0.06)
        for x in (-0.25, 0.25):
            limb(b, P(x, 0.06, 0.95), P(x, 0.42, 0.9), 0.01, 0.01, 'rope', seg=3)
    if stand:
        limb(b, P(0.0, -0.05, 0.95), P(0.0, -0.62, 0.0), 0.025, 0.022, 'wood', seg=5)
        limb(b, P(0.0, -0.05, 0.95), P(-0.04, -0.02, 1.08), 0.02, 0.016, 'wood', seg=4)

# ── 사람 몸(make_bongo.py · 한꺼번에 그리는 몸 · 키 ≈ 1.7 m · 앞 = -y) ──
def _rad(prof, dz):
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
        if z0 <= dz <= z1:
            return r0 + (r1 - r0) * (dz - z0) / ((z1 - z0) or 1)
    return prof[-1][0]


def head(b, H, hs=1.0, cheek=False, brow='hair', mouth=True):
    x, y, z = H
    r, h = 0.152 * hs, 0.17 * hs
    prof = [(0.03 * hs, -h), (r * 0.58, -h * 0.92), (r * 0.88, -h * 0.6), (r, -h * 0.12), (r * 0.99, h * 0.25), (r * 0.86, h * 0.6), (r * 0.55, h * 0.88), (0.03 * hs, h)]
    b.lathe(prof, (x, y, z), 'skin', seg=10, jit=0.0, scale=(1, 0.94, 1))

    def fy(dx, dz):
        return y - math.sqrt(max(1e-6, _rad(prof, dz) ** 2 - dx ** 2)) * 0.94
    for s in (-1, 1):
        ex, ez = 0.056 * hs, -0.004 * hs
        b.ball(0.027 * hs, (x + s * ex, fy(ex, ez) + 0.011 * hs, z + ez), 'ink', sub=1, scale=(0.78, 0.5, 1.12), jit=0)
        bx, bz = 0.06 * hs, 0.056 * hs
        b.box((0.056 * hs, 0.016, 0.014 * hs), (x + s * bx, fy(bx, bz) + 0.004, z + bz), brow, rot=(0, -s * 0.12, 0), jit=0)
        b.ball(0.034 * hs, (x + s * r * 0.97, y + 0.012, z - 0.015 * hs), 'skin', sub=1, scale=(0.42, 0.72, 1.0), tone=0.95, jit=0)
        if cheek:
            cx_, cz = 0.086 * hs, -0.048 * hs
            b.ball(0.024 * hs, (x + s * cx_, fy(cx_, cz) + 0.007, z + cz), 'cheek', sub=1, scale=(1, 0.35, 0.7), jit=0)
    b.cone(0.021 * hs, 0.007 * hs, 0.036 * hs, (x, fy(0, -0.03 * hs) - 0.008 * hs, z - 0.03 * hs), 'skin', seg=5, rot=(math.pi / 2, 0, 0), tone=0.96, jit=0)
    if mouth:
        b.box((0.044 * hs, 0.012, 0.011 * hs), (x, fy(0, -0.088 * hs) + 0.004, z - 0.088 * hs), 'lip', jit=0)


def hair(b, H, hs=1.0, m='hair', front=0.085, back=-0.11, side_up=1.8, top=1.0):
    x, y, z = H
    r, h = 0.152 * hs * 1.06, 0.17 * hs
    z0 = -h * 0.3
    prof = [(r * 0.99, z0), (r * 1.0, h * 0.22), (r * 0.9, h * 0.62), (r * 0.6, h * 0.92 * top), (0.002, h * 1.07 * top)]

    def f(v):
        if abs(v.z - z0) < 1e-5:
            k = (v.y / r + 1) / 2
            return Vector((v.x, v.y * 0.95, (front + (back - front) * k ** side_up) * hs))
        return Vector((v.x, v.y * 0.95, v.z))
    b.lathe(prof, (x, y, z), m, seg=10, cap=False, f=f, jit=0.03)


def arm(b, sh, el, ha, m, r=0.058, flare=1.0, cuff=None, hand='skin', jt=True):
    sh, el, ha = Vector(sh), Vector(el), Vector(ha)
    limb(b, sh, el + (el - sh).normalized() * r * 0.75, r, r * 0.9, m, seg=6, jit=0.03)   # 팔꿈치 공 대신 위팔을 조금 더 뻗어 겹침
    limb(b, el, ha, r * 0.92, r * 0.86 * flare, m, seg=6, jit=0.03)
    if jt:
        b.ball(r * 1.04, tuple(sh), m, sub=1, jit=0.02)
    d = (ha - el).normalized()
    if cuff:
        limb(b, ha - d * 0.04, ha + d * 0.004, r * 0.86 * flare + 0.006, r * 0.86 * flare + 0.006, cuff, seg=6, cap=False, jit=0)
    if hand:
        b.ball(0.041, tuple(ha + d * 0.035), hand, sub=1, scale=(0.9, 0.9, 1.0), jit=0)


def leg(b, hip, kn, an, toe, thigh, shin, foot, r=0.1, rk=0.082, ra=0.062, fw=0.1, wraps=False, band=None):
    hip, kn, an, toe = Vector(hip), Vector(kn), Vector(an), Vector(toe)
    limb(b, hip, kn, r, rk, thigh, seg=7, cap=False, jit=0.03)
    b.ball(rk, tuple(kn), shin if wraps else thigh, sub=1, jit=0.02)
    limb(b, kn, an, rk * 0.96, ra, shin, seg=6, cap=False, jit=0.03)
    if wraps:
        Fs = frame(kn, an)
        for t in (0.33, 0.7):
            rr_ = rk * 0.96 + (ra - rk * 0.96) * t + 0.006
            fcone(b, Fs, t - 0.035, t + 0.035, rr_ + 0.002, rr_, shin, seg=6, cap=False, tone=0.82, jit=0)
    if band:
        Fs = frame(kn, an)
        fcone(b, Fs, 0.84, 0.96, ra + 0.01, ra + 0.008, band, seg=6, cap=False, jit=0)
    heel = an + (an - toe).normalized() * 0.05 + Vector((0, 0, -0.02))
    obox(b, heel, toe, fw, 0.085, foot, taper=-0.12, jit=0.02)


def torso(b, pel, neck, w, m, prof=None, sy=0.66, seg=10, hint=(1, 0, 0)):
    F = frame(pel, neck, hint)
    prof = prof or [(w * 0.9, 0.0), (w * 0.96, 0.1), (w * 0.88, 0.4), (w * 0.98, 0.72), (w * 0.92, 0.88), (w * 0.55, 0.98), (0.06, 1.0)]
    lath(b, F, prof, m, sy=sy, seg=seg, jit=0.03)
    return F


def mirror(J):
    out = {}
    for k, v in J.items():
        nk = k[:-1] + ('R' if k.endswith('L') else 'L') if k[-1] in 'LR' else k
        out[nk] = (-v[0], v[1], v[2]) if isinstance(v, tuple) else v
    return out

# 걸음 자리(어른) — 왼발 앞(A) · 오른발 앞(B = A 의 거울)
TOR = dict(head=(0, -0.03, 1.52), pel=(0, 0, 0.86), neck=(0, -0.015, 1.34))
WALK_A = dict(TOR, shL=(-0.205, 0, 1.29), elL=(-0.235, 0.085, 1.05), haL=(-0.235, 0.13, 0.83),
              shR=(0.205, 0, 1.29), elR=(0.235, -0.085, 1.05), haR=(0.235, -0.165, 0.845),
              hipL=(-0.095, 0, 0.86), knL=(-0.105, -0.13, 0.49), anL=(-0.105, -0.16, 0.1), toeL=(-0.105, -0.36, 0.04),
              hipR=(0.095, 0, 0.86), knR=(0.105, 0.08, 0.48), anR=(0.105, 0.25, 0.13), toeR=(0.105, 0.07, 0.03))
WALK_B = mirror(WALK_A)
LEG_KEYS = [k + s for k in ('hip', 'kn', 'an', 'toe') for s in 'LR']

def jeogori(b, J, top='cloth_w', w=0.19, long=True, goreum='cloth_s'):
    F = torso(b, J['pel'], J['neck'], w, top, prof=[(w * 0.96, -0.2 if long else 0.18), (w * 1.02, -0.08 if long else 0.24), (w * 0.94, 0.4), (w * 1.0, 0.72), (w * 0.95, 0.87), (w * 0.62, 0.97), (0.06, 1.0)])
    lath(b, F, [(w * 0.86, -0.02), (w * 0.9, 0.2)], 'cloth_w', cap=False, jit=0.02) if not long else None
    for s, a0, a1 in ((1, (0.07, 0.98), (-0.06, 0.55)), (-1, (-0.07, 0.98), (0.04, 0.68))):
        obox(b, tp(F, a0[0], -w * 0.64, a0[1]), tp(F, a1[0], -w * 0.66, a1[1]), 0.035, 0.012, 'cloth_s', jit=0)
    lath(b, F, [(0.075, 0.94), (0.082, 1.05)], 'cloth_s', cap=False, jit=0)
    p = Vector(tp(F, 0.05, -w * 0.67, 0.6))
    b.box((0.03, 0.012, 0.24), tuple(p + Vector((0.0, 0, -0.1))), goreum, rot=(0, 0.15, 0), jit=0)
    b.box((0.028, 0.012, 0.2), tuple(p + Vector((0.035, 0, -0.08))), goreum, rot=(0, -0.12, 0), jit=0)
    b.box((0.06, 0.02, 0.04), tuple(p), goreum, jit=0)
    return F


def baji_legs(b, J, foot='straw', hs=1.0):
    for s in 'LR':
        leg(b, J['hip' + s], J['kn' + s], J['an' + s], J['toe' + s], 'cloth_w', 'cloth_w', foot, r=0.12 * hs, rk=0.105 * hs, ra=0.07 * hs, band='cloth_s', fw=0.1 * hs)


def towel(b, H, hs=1.0):
    x, y, z = H
    r = 0.152 * hs * 1.1
    b.lathe([(r * 0.98, 0.025), (r, 0.055), (r * 0.96, 0.088)], (x, y, z), 'cloth_w', seg=12, cap=False, jit=0.02, scale=(1, 0.95, 1))
    for s in (-1, 1):
        b.box((0.05, 0.03, 0.09), (x + s * 0.03, y + r * 0.95, z + 0.03), 'cloth_w', rot=(0.3, s * 0.4, 0), jit=0)


def slim_glb(path):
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


# ═════════ 간도 묶음에서 더 쓰는 도구 ═════════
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


def outline(n, R, seed, k=0.2, sc=(1.0, 1.0)):
    """성엣장 둘레: 각도마다 반지름이 다른 별꼴 다각형(가운데에서 보면 한 번씩만 만남 → 부채꼴로 덮어도 겹치지 않음)."""
    rr = random.Random(seed)
    pts = []
    for i in range(n):
        a = (i + rr.uniform(-0.3, 0.3)) * 2 * math.pi / n
        r = R * (1 + rr.uniform(-k, k))
        if rr.random() < 0.18:   # 깨져 나간 이(톱니)
            r *= 0.82
        pts.append(Vector((math.cos(a) * r * sc[0], math.sin(a) * r * sc[1], 0)))
    return pts


def slab(b, pts, T, top='ice', rim='ice_l', side='ice_side', bot='ice_d', flare=1.035, taper=0.9, rim_h=0.05, bump=0.008, seed=1, ctr=(0.0, 0.0)):
    """얼음판 한 장: 윗면(가운데 점 + 두 고리 부채꼴, z = 0) · 윗 모서리(조금 둥글게 벌어진 테) · 옆(아래로 좁아짐) · 밑면(z = -T)."""
    rr = random.Random(seed)
    C = Vector((ctr[0], ctr[1], 0.0))
    t = bmesh.new()
    n = len(pts)
    c0 = t.verts.new(C)
    mid = [t.verts.new(C + (p - C) * 0.55 + Vector((0, 0, rr.uniform(-bump, bump * 0.5)))) for p in pts]
    edge = [t.verts.new(C + (p - C) * 0.97 + Vector((0, 0, -rr.uniform(0, bump)))) for p in pts]
    rimv = [t.verts.new(C + (p - C) * flare + Vector((0, 0, -rim_h - rr.uniform(0, 0.02)))) for p in pts]
    botv = [t.verts.new(C + (p - C) * taper * rr.uniform(0.96, 1.02) + Vector((0, 0, -T + rr.uniform(-0.02, 0.02)))) for p in pts]
    cb = t.verts.new(C + Vector((0, 0, -T)))
    for i in range(n):
        j = (i + 1) % n
        t.faces.new((c0, mid[i], mid[j]))
    for i in range(n):
        j = (i + 1) % n
        t.faces.new((mid[i], edge[i], edge[j], mid[j]))
    for i in range(n):
        j = (i + 1) % n
        t.faces.new((edge[i], rimv[i], rimv[j], edge[j]))
    for i in range(n):
        j = (i + 1) % n
        t.faces.new((rimv[i], botv[i], botv[j], rimv[j]))
    for i in range(n):
        j = (i + 1) % n
        t.faces.new((cb, botv[j], botv[i]))
    n0 = nf(b)
    b._take(t, top, jit=0.03)
    set_mat(b, n0 + 2 * n, n0 + 3 * n, rim)
    set_mat(b, n0 + 3 * n, n0 + 4 * n, side)
    set_mat(b, n0 + 4 * n, n0 + 5 * n, bot)
    return n0


def ray_hit(pts, p, d):
    """다각형 둘레까지의 거리(점 p 에서 방향 d 로)."""
    best = 1e9
    n = len(pts)
    for i in range(n):
        a, c = pts[i], pts[(i + 1) % n]
        e = c - a
        den = d.x * e.y - d.y * e.x
        if abs(den) < 1e-9:
            continue
        w = a - p
        t = (w.x * e.y - w.y * e.x) / den
        s = (w.x * d.y - w.y * d.x) / den
        if t > 1e-6 and -1e-6 <= s <= 1 + 1e-6:
            best = min(best, t)
    return best


def crack_line(b, line, w, m='ice_crack', lift=0.004):
    ribbon(b, [Vector((q.x, q.y, 0.0)) for q in line], [Vector((0, 0, 1))] * len(line), w, m, lift=lift, jit=0.02)


def cracks(b, pts, k, seed, w=0.035, m='ice_crack'):
    """가장자리에서 안쪽으로 들어가는 금 k 줄(꺾인 선)."""
    rr = random.Random(seed)
    n = len(pts)
    for c in range(k):
        i = rr.randrange(n)
        p = pts[i] * 0.93
        d = (-pts[i]).normalized()
        L = pts[i].length * rr.uniform(0.45, 0.85)
        line = [p.copy()]
        for s in range(4):
            d = (d + Vector((rr.uniform(-0.55, 0.55), rr.uniform(-0.55, 0.55), 0))).normalized()
            p = p + d * (L / 4)
            line.append(p.copy())
        crack_line(b, line, w * rr.uniform(0.8, 1.2), m)


def snow_bits(b, pts, k, seed, m='snow', rmin=0.25, rmax=0.55, far=(0.2, 0.62)):
    """윗면에 얇게 남은 눈 조각(납작한 여러모 판)."""
    rr = random.Random(seed)
    for i in range(k):
        q = pts[rr.randrange(len(pts))] * rr.uniform(*far)
        r = rr.uniform(rmin, rmax)
        b.cone(r, r * 0.78, 0.03, (q.x, q.y, 0.006), m, seg=8, scale=(rr.uniform(1.0, 1.6), 1.0, 1.0), rot=(0, 0, rr.random() * 3), f=wob(0.22, seed * 7 + i), jit=0.03)


def chunks(b, pts, k, seed, m='ice_l'):
    """윗면에 얹힌 깨진 얼음 조각."""
    rr = random.Random(seed)
    for i in range(k):
        q = pts[rr.randrange(len(pts))] * rr.uniform(0.55, 0.8)
        s = rr.uniform(0.18, 0.4)
        b.box((s, s * rr.uniform(0.6, 1.0), rr.uniform(0.06, 0.1)), (q.x, q.y, 0.02), m, rot=(rr.uniform(-0.25, 0.25), rr.uniform(-0.25, 0.25), rr.random() * 3), tone=rr.uniform(0.95, 1.05), jit=0.03)


# ═════════ 1 강 얼음(원점 = 윗면 가운데 · z = 0 이 윗면) ═════════
def floe(name, R, n, T, sc, seed, nc=3, ns=3, nk=2, ridge=False, note=''):
    b = B()
    pts = outline(n, R, seed, k=0.2, sc=sc)
    slab(b, pts, T, seed=seed)
    cracks(b, pts, nc, seed + 1)
    snow_bits(b, pts, ns, seed + 2)
    chunks(b, pts, nk, seed + 3)
    if ridge:   # 서로 밀려 솟은 얼음 등(눌림 마루): 비스듬히 선 판 조각이 한 줄
        rr = random.Random(seed + 4)
        a0 = rr.random() * 3
        d = Vector((math.cos(a0), math.sin(a0), 0))
        side = Vector((-d.y, d.x, 0))
        for i in range(6):
            q = d * ((i - 2.5) * 0.5 * R / 2.2) + side * rr.uniform(-0.08, 0.08)
            s = rr.uniform(0.35, 0.6)
            b.box((s, 0.08, s * 0.6), (q.x, q.y, 0.06), 'ice_l' if i % 2 else 'ice', rot=(rr.choice((-1, 1)) * rr.uniform(0.5, 0.9), 0, a0 + rr.uniform(-0.3, 0.3)), tone=rr.uniform(0.92, 1.05), jit=0.03)
        crack_line(b, [d * (-1.6 * R / 2.2), d * (1.6 * R / 2.2)], 0.05)
    fin(b, name, smooth=0, shade=(0.82, 1.03), under=0.25, ground=False, ao=0.5, ao_lo=0.55, note=note)


floe('ga_ice_a', 2.3, 14, 0.3, (1.15, 0.92), 701, nc=3, ns=3, nk=2, note='성엣장(≈5 m · 두께 0.3 · 원점 = 윗면 가운데)')
floe('ga_ice_b', 1.85, 12, 0.26, (1.0, 0.95), 711, nc=2, ns=2, nk=2, note='성엣장(≈3.7 m · 두께 0.26 · 원점 = 윗면 가운데)')
floe('ga_ice_c', 2.75, 15, 0.34, (1.12, 0.84), 721, nc=3, ns=4, nk=1, ridge=True, note='큰 성엣장(≈6 m · 두께 0.34 · 눌림 마루 · 원점 = 윗면 가운데)')


def thin_ice():
    """얇게 금 간 얼음(≈3 m · 두께 0.12): 한 점에서 퍼진 금 + 둥근 금 + 금 따라 물이 배어 젖은 빛."""
    b = B()
    rr = random.Random(731)
    pts = outline(12, 1.5, 731, k=0.18, sc=(1.05, 0.95))
    slab(b, pts, 0.12, top='ice_thin', rim='ice_thin', side='ice_side', bot='ice_d', rim_h=0.025, flare=1.02, taper=0.95, bump=0.004, seed=731)
    P0 = Vector((0.25, -0.15, 0))
    rays = []
    for i in range(7):
        a = i * 2 * math.pi / 7 + rr.uniform(-0.25, 0.25)
        d = Vector((math.cos(a), math.sin(a), 0))
        L = ray_hit(pts, P0, d) * 0.96
        line = [P0.copy()]
        for s in range(1, 5):
            q = P0 + d * (L * s / 4) + Vector((-d.y, d.x, 0)) * rr.uniform(-0.07, 0.07) * (1 if s < 4 else 0)
            line.append(q)
        crack_line(b, line, 0.03 if i % 2 else 0.04)
        rays.append((a, L))
    for rad in (0.45, 0.95):   # 둥근 금(퍼진 금 사이를 잇는 꺾인 고리)
        for (a0, L0), (a1, L1) in zip(rays, rays[1:] + rays[:1]):
            if L0 < rad * 1.08 or L1 < rad * 1.08 or rr.random() < 0.25:
                continue
            if a1 < a0:
                a1 += 2 * math.pi
            am = (a0 + a1) / 2
            seg = [P0 + Vector((math.cos(a), math.sin(a), 0)) * rad * rr.uniform(0.93, 1.07) for a in (a0, am, a1)]
            crack_line(b, seg, 0.025)
    for i in range(6):   # 젖은 자리(물빛)
        a, L = rays[rr.randrange(len(rays))] if i else (0.0, 0.0)
        q = P0 + Vector((math.cos(a), math.sin(a), 0)) * L * rr.uniform(0.15, 0.6)
        r = rr.uniform(0.12, 0.24) if i else 0.3
        b.cone(r, r * 0.9, 0.01, (q.x, q.y, 0.002), 'ice_wet', seg=7, scale=(1.4, 1.0, 1.0), rot=(0, 0, a), f=wob(0.25, 740 + i), jit=0.02)
    snow_bits(b, pts, 2, 732, m='snow_old', rmin=0.2, rmax=0.35, far=(0.5, 0.75))
    fin(b, 'ga_ice_thin', smooth=0, shade=(0.82, 1.03), under=0.25, ground=False, ao=0.4, ao_lo=0.55, note='얇게 금 간 얼음(≈3 m · 두께 0.12 · 젖은 금 · 원점 = 윗면 가운데)')


thin_ice()


def shore_ice():
    """강가 얼음 띠 10 × 2.5 m: 뒤(+y)는 곧게 뭍에 붙고, 앞(-y, 물 쪽)은 깨져 들쭉날쭉 + 떨어져 나간 조각 셋."""
    b = B()
    rr = random.Random(751)
    NX, NY, T = 20, 3, 0.3
    yf = []
    for i in range(NX + 1):
        y = -1.25 + rr.uniform(-0.3, 0.25)
        if rr.random() < 0.2 and 0 < i < NX:
            y += 0.45   # 깨져 나간 홈
        yf.append(y)
    zt = [[(0.0 if j in (0, NY) or i in (0, NX) else rr.uniform(-0.008, 0.004)) for j in range(NY + 1)] for i in range(NX + 1)]

    def P(u, v, z, inset):
        i, j = round(u * NX), round(v * NY)
        x = -5.0 + 10.0 * u
        y0 = yf[i] + inset
        y = y0 + (1.25 - y0) * v
        return (x * (1 - inset * 0.02), y, z + (zt[i][j] if z == 0 else rr.uniform(-0.02, 0.02)))
    n0 = nf(b)
    shell(b, NX, NY, lambda u, v: P(u, v, 0.0, 0.0), lambda u, v: P(u, v, -T, 0.12), 'ice', jit=0.03)
    paint(b, n0, lambda n, c: n.z < 0.6, 'ice_side')
    paint(b, n0, lambda n, c: n.z < -0.6, 'ice_d')
    paint(b, n0, lambda n, c: n.z > 0.6 and c.y > 0.45 + 0.35 * mnoise.noise(Vector((c.x * 0.6, 0.0, 2.0))), 'snow')   # 뭍 쪽은 눈이 더 남음
    # 뭍과 나란한 금 + 가로 금
    line = [Vector((-4.6 + k * 0.92, -0.25 + 0.18 * math.sin(k * 1.7) + rr.uniform(-0.08, 0.08), 0)) for k in range(11)]
    crack_line(b, line, 0.04)
    for x in (-3.3, -0.9, 1.6, 3.8):
        i = round((x + 5.0) / 10.0 * NX)
        crack_line(b, [Vector((x, yf[i] + 0.05, 0)), Vector((x + rr.uniform(-0.2, 0.2), -0.6, 0)), Vector((x + rr.uniform(-0.25, 0.25), 0.2 + rr.random() * 0.4, 0))], 0.03)
    for i in range(4):   # 눈 조각
        q = Vector((rr.uniform(-4.2, 4.2), rr.uniform(-0.6, 0.2), 0))
        r = rr.uniform(0.3, 0.6)
        b.cone(r, r * 0.78, 0.03, (q.x, q.y, 0.006), 'snow', seg=8, scale=(1.5, 1.0, 1.0), rot=(0, 0, rr.random() * 3), f=wob(0.22, 760 + i), jit=0.03)
    # 떨어져 나간 조각 셋 — 앞 물 쪽에 기울어 반쯤 잠김
    for k, (x, y, R, tilt) in enumerate(((-2.6, -1.95, 0.55, 0.18), (0.4, -2.05, 0.45, -0.22), (3.1, -1.85, 0.62, 0.12))):
        v0 = nvt(b)
        slab(b, outline(8, R, 770 + k, k=0.25, sc=(1.3, 0.9)), 0.26, seed=770 + k)
        xform(b, v0, Matrix.Translation((x, y, -0.06)) @ Matrix.Rotation(tilt, 4, 'X') @ Matrix.Rotation(rr.random() * 3, 4, 'Z'))
    fin(b, 'ga_ice_shore', smooth=0, shade=(0.82, 1.03), under=0.25, ground=False, ao=0.5, ao_lo=0.55, note='강가 얼음 띠 10×2.5 m(깨진 앞 = -y 물 쪽 · 뒤 +y 뭍 · 원점 = 윗면 가운데)')


shore_ice()


def bridge_plank():
    """거친 널 넷을 받침 통나무 둘에 새끼로 동여맨 널다리(길이 y 3 m · 윗면 z = 0)."""
    b = B()
    rr = random.Random(781)
    xs = []
    x = -0.4
    for i in range(4):
        w = rr.uniform(0.19, 0.24)
        xs.append((x + w / 2, w))
        x += w + 0.015
    off = -(xs[0][0] + xs[-1][0]) / 2
    for i, (x, w) in enumerate(xs):
        L = 3.1 + rr.uniform(-0.15, 0.12)
        n1 = nf(b)
        b.box((w, L, 0.06), (x + off, rr.uniform(-0.06, 0.06), -0.032), 'wood' if i % 2 else 'wood_l', rot=(0, rr.uniform(-0.02, 0.02), rr.uniform(-0.015, 0.015)), tone=rr.uniform(0.9, 1.06), jit=0.06)
        paint(b, n1, lambda n, c: abs(n.y) > 0.9, 'log_end')
    for y in (-1.25, 1.25):   # 받침 통나무
        n1 = nf(b)
        limb(b, (-0.62, y, -0.13), (0.62, y + rr.uniform(-0.05, 0.05), -0.14), 0.075, 0.068, 'log', seg=7, hint=(0, 0, 1), jit=0.05)
        paint(b, n1, lambda n, c: abs(n.x) > 0.9, 'log_end')
        for x in (xs[0][0] + off, xs[-1][0] + off):   # 동여맨 새끼(널 위 → 통나무 밑으로 한 바퀴)
            loop = [(x, y - 0.07, 0.008), (x, y + 0.07, 0.008), (x, y + 0.09, -0.15), (x, y - 0.09, -0.15), (x, y - 0.07, 0.008)]
            for p0, p1 in zip(loop, loop[1:]):
                limb(b, p0, p1, 0.012, 0.012, 'rope', seg=3, jit=0)
    fin(b, 'ga_bridge_plank', smooth=30, shade=(0.76, 1.05), ground=False, note='널다리(널 넷 · 받침 통나무 둘 · 길이 y 3 m · 원점 = 윗면 가운데)')


bridge_plank()


# ═════════ 2 강가 국경 초소 · 손 등불 ═════════
def guardpost():
    """국경 초소(≈3×3 m · 널벽 · 함석 박공지붕 · 작은 창 · 등불 고리 · 연통). 휘장·글자 없음. 앞 = -y(강 쪽)."""
    b = B()
    rr = random.Random(801)
    W = D = 3.0
    b.box((W + 0.6, D + 0.6, 0.24), (0, 0, 0.1), 'soil', jit=0.04)
    for i in range(8):   # 앞 막돌
        x = -1.8 + (i + 0.5) * 3.6 / 8
        b.box((0.42, 0.22, 0.24 * rr.uniform(0.85, 1.05)), (x, -D / 2 - 0.22, 0.1), 'stone' if i % 3 else 'stone_d', rot=(0, 0, rr.uniform(-0.05, 0.05)), tone=rr.uniform(0.9, 1.08), jit=0.05)
    z0, H = 0.22, 2.15
    b.box((W - 0.06, D - 0.06, H), (0, 0, z0 + H / 2), 'plank_d', jit=0.03)
    DX, DW, DH = -0.6, 0.82, 1.8   # 문
    WX, WZ, WW, WH = 0.75, 1.05, 0.56, 0.46   # 앞 창

    def boards(axis, s, skip=lambda u: False):
        n = 12
        for i in range(n):
            u = -W / 2 + (i + 0.5) * W / n
            if skip(u):
                continue
            h = H + rr.uniform(-0.03, 0.02)
            m = 'plank' if i % 3 else 'plank_l'
            tn = rr.uniform(0.88, 1.08)
            if axis == 'y':
                b.box((W / n * 0.93, 0.04, h), (u, s * D / 2, z0 + h / 2), m, tone=tn, jit=0.05)
            else:
                b.box((0.04, W / n * 0.93, h), (s * W / 2, u, z0 + h / 2), m, tone=tn, jit=0.05)
    boards('y', -1, skip=lambda u: abs(u - DX) < DW / 2)
    boards('y', 1)
    boards('x', -1)
    boards('x', 1)
    for sx in (-1, 1):   # 모서리 기둥 · 도리 · 하인방
        for sy in (-1, 1):
            b.box((0.14, 0.14, H + 0.08), (sx * W / 2, sy * D / 2, z0 + (H + 0.08) / 2), 'wood_d', jit=0.04)
    for sy in (-1, 1):
        b.box((W + 0.16, 0.16, 0.13), (0, sy * D / 2, z0 + H - 0.03), 'wood_d', jit=0.04)
        b.box((W + 0.1, 0.15, 0.12), (0, sy * D / 2, z0 + 0.06), 'wood_d', jit=0.04)
    for sx in (-1, 1):
        b.box((0.16, D + 0.16, 0.13), (sx * W / 2, 0, z0 + H - 0.03), 'wood_d', jit=0.04)
    door(b, DX, -D / 2, z0 + 0.04, DW, DH, kind='plank')
    b.box((0.05, 0.05, 0.03), (DX + DW / 2 - 0.12, -D / 2 - 0.13, z0 + 0.95), 'iron', jit=0)   # 문고리

    def window(x, y, z, w, h, axis='x', side=-1):
        def BX(sz, p, m, **k):
            if axis == 'x':
                b.box(sz, p, m, **k)
            else:
                b.box((sz[1], sz[0], sz[2]), (x + (p[1] - y), y + (p[0] - x), p[2]), m, **k)
        yy = y + side * 0.05
        BX((w + 0.14, 0.06, h + 0.14), (x, yy, z + h / 2), 'wood_d', jit=0.03)
        BX((w, 0.07, h), (x, yy + side * 0.006, z + h / 2), 'glow_win', jit=0)
        for k in (1, 2):
            BX((0.025, 0.08, h), (x - w / 2 + w * k / 3, yy + side * 0.012, z + h / 2), 'wood_d', jit=0)
        BX((w, 0.08, 0.025), (x, yy + side * 0.012, z + h / 2), 'wood_d', jit=0)
        BX((w + 0.22, 0.14, 0.05), (x, yy + side * 0.04, z - 0.07), 'wood', jit=0.03)   # 창턱
    window(WX, -D / 2, z0 + WZ, WW, WH)
    window(W / 2, 0.3, z0 + WZ, 0.5, 0.42, axis='y', side=1)
    # 함석 박공지붕(용마루 = x)
    zE = z0 + H
    zR = zE + 0.78
    oy, ox = 0.46, 0.34
    th = math.atan2(zR - zE, D / 2)
    Ls = (D / 2 + oy) / math.cos(th)
    for s in (-1, 1):
        cy = s * (D / 2 + oy) / 2
        cz = zR - (D / 2 + oy) / 2 * math.tan(th) + 0.04
        b.box((W + 2 * ox, Ls, 0.05), (0, cy, cz), 'tin', rot=(s * -th, 0, 0), jit=0.04)
        for k in range(11):   # 골 진 함석 이음 · 녹 줄
            x = -W / 2 - ox + 0.17 + k * (W + 2 * ox - 0.34) / 10
            m = 'rust' if rr.random() < 0.22 else 'tin_d'
            b.box((0.035, Ls, 0.03), (x, cy, cz + 0.035 / math.cos(th)), m, rot=(s * -th, 0, 0), jit=0.02)
    b.box((W + 2 * ox + 0.05, 0.16, 0.16), (0, 0, zR + 0.05), 'tin_d', rot=(math.pi / 4, 0, 0), jit=0.02)   # 용마루 덮개
    for s in (-1, 1):   # 박공(세모 널벽)
        b.prism([(-D / 2, 0.0), (D / 2, 0.0), (0.0, zR - zE)], 0.05, (s * (W / 2 - 0.01), 0, zE), 'plank', rot=(0, 0, math.pi / 2), jit=0.05)
    # 연통(뒤 비탈로 나감)
    b.lathe([(0.075, zE + 0.2), (0.075, zR + 0.55)], (0.85, 0.7, 0), 'tin_d', seg=8, cap=False, jit=0.02)
    b.cone(0.16, 0.02, 0.12, (0.85, 0.7, zR + 0.63), 'tin', seg=8, jit=0.02)
    for z in (zR + 0.1, zR + 0.4):
        b.lathe([(0.08, z), (0.08, z + 0.03)], (0.85, 0.7, 0), 'iron', seg=8, cap=False, jit=0)
    # 등불 고리(앞벽에서 내민 쇠 팔 + 갈고리) — 끝 = (0.15, -1.97, 1.97)
    HX = 0.15
    limb(b, (HX, -D / 2 - 0.02, 2.06), (HX, -1.99, 2.06), 0.014, 0.012, 'iron', seg=4)
    limb(b, (HX, -D / 2 - 0.02, 1.78), (HX, -1.78, 2.05), 0.011, 0.011, 'iron', seg=4)
    limb(b, (HX, -1.97, 2.06), (HX, -1.97, 1.99), 0.008, 0.008, 'iron', seg=3)
    limb(b, (HX, -1.97, 1.99), (HX, -1.94, 1.97), 0.008, 0.008, 'iron', seg=3)
    b.box((0.06, 0.03, 0.1), (HX, -D / 2 - 0.03, 2.06), 'iron', jit=0)
    # 문 앞 디딤돌 · 벽에 붙은 걸상
    b.box((0.75, 0.42, 0.16), (DX, -D / 2 - 0.55, 0.06), 'stone', bevel=0.03, jit=0.05)
    b.box((1.0, 0.3, 0.05), (WX + 0.05, -D / 2 - 0.3, 0.45), 'wood_l', jit=0.04)
    for s in (-1, 1):
        b.box((0.06, 0.24, 0.24), (WX + 0.05 + s * 0.4, -D / 2 - 0.3, 0.32), 'wood_d', jit=0.03)
    return b


glow_full(fin(guardpost(), 'ga_guardpost', smooth=30, shade=(0.78, 1.04), under=0.3, ao=0.9, ao_lo=0.46,
              note='국경 초소(널벽 · 함석 지붕 · 창 둘 glow_win · 등불 고리 끝 블렌더 (0.15,-1.97,1.97))'))

b = B()
b.lathe([(0.072, 0.0), (0.078, 0.012), (0.078, 0.05), (0.06, 0.062)], (0, 0, 0), 'tin', seg=8, jit=0.02)          # 기름통
b.lathe([(0.042, 0.06), (0.06, 0.1), (0.064, 0.15), (0.056, 0.2), (0.04, 0.225)], (0, 0, 0), 'glow', seg=8, jit=0)  # 유리 갓 속 불빛
for k in range(4):   # 철사 보호대
    a = k * math.pi / 2 + math.pi / 4
    limb(b, (math.cos(a) * 0.072, math.sin(a) * 0.072, 0.055), (math.cos(a) * 0.072, math.sin(a) * 0.072, 0.232), 0.005, 0.005, 'iron', seg=3, jit=0)
b.lathe([(0.072, 0.225), (0.074, 0.236), (0.05, 0.262), (0.026, 0.282), (0.02, 0.298)], (0, 0, 0), 'tin', seg=8, jit=0.02)   # 뚜껑
HP = [Vector((math.cos(a) * 0.074, 0.0, 0.25 + math.sin(a) * 0.1)) for a in [math.pi * i / 6 for i in range(7)]]
for p0, p1 in zip(HP, HP[1:]):   # 손잡이(꼭대기 z = 0.35)
    limb(b, tuple(p0), tuple(p1), 0.005, 0.005, 'iron', seg=3, jit=0)
glow_full(fin(b, 'ga_lantern', smooth=34, shade=(0.8, 1.05), ground=True, note='손 등불(유리 = glow · 손잡이 꼭대기 0.35 · 원점 = 바닥)'))


# ═════════ 3 봄 자연(진달래 · 살구나무 · 버드나무 · 남은 눈 · 마른 갈대) ═════════
def azalea(name, seed, H, R, n_big, n_small, n_fl, note=''):
    """진달래 떨기: 둥근 덤불 겉껍질에 분홍 꽃 무더기(큰 것 · 작은 것) + 밑동에서 부챗살로 뻗은 가는 검붉은 가지 + 낱꽃 + 어린 잎 몇."""
    b = B()
    rr = random.Random(seed)
    ctr = Vector((0.0, 0.0, H * 0.6))
    Rz = H * 0.36
    CL = []
    tries = 0
    while len(CL) < n_big + n_small and tries < 5000:   # 위쪽 반구 겉에 겹치지 않게
        tries += 1
        u = Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-0.35, 1)))
        if u.length > 1 or u.length < 0.55:
            continue
        big = len(CL) < n_big
        r = (rr.uniform(0.15, 0.21) if big else rr.uniform(0.085, 0.12)) * (H / 1.25)
        p = ctr + Vector((u.x * R, u.y * R, u.z * Rz))
        if any((p - q).length < (r + rq) * (0.58 if big else 0.8) for q, rq, _ in CL):
            continue
        CL.append((p, r, big))
    base = Vector((0, 0, -0.03))
    blob(b, ctr + Vector((0, 0, -Rz * 0.1)), R * 0.72, 'azalea_d', sc=(1.0, 1.0, 0.62), seed=seed * 7, sub=1, flat=0.5, k=0.1, jit=0.05)   # 속을 메우는 짙은 덩이(틈으로 하늘이 덜 비침)
    for i, (p, r, big) in enumerate(CL):
        if big:   # 굵은 가지: 밑동 → 꺾임 → 무더기 속
            a = math.atan2(p.y, p.x)
            mid = Vector((p.x * 0.45 + math.cos(a) * 0.05, p.y * 0.45 + math.sin(a) * 0.05, p.z * 0.48))
            limb(b, tuple(base + Vector((math.cos(a) * 0.03, math.sin(a) * 0.03, 0))), tuple(mid), 0.024, 0.015, 'twig_d', seg=4, cap=False, jit=0.04)
            limb(b, tuple(mid), tuple(p - Vector((0, 0, r * 0.3))), 0.015, 0.008, 'twig', seg=3, cap=False, jit=0.04)
            m = ('azalea', 'azalea_l', 'azalea_d')[i % 3]
            blob(b, p, r, m, sc=(1.2, 1.2, 0.85), seed=seed * 13 + i, sub=2, flat=0.5, k=0.18, jit=0.06)
        else:
            near = min((q for q in CL if q[2]), key=lambda q: (q[0] - p).length)
            limb(b, tuple(near[0].lerp(base, 0.45)), tuple(p), 0.011, 0.005, 'twig', seg=3, cap=False, jit=0.04)
            blob(b, p, r, ('azalea_l', 'azalea', 'azalea_d')[i % 3], sc=(1.15, 1.15, 0.85), seed=seed * 17 + i, sub=1, flat=0.6, k=0.12, jit=0.06)
    for i in range(n_fl):   # 낱꽃(다섯 잎 깔때기) — 큰 무더기 겉에 꽂힘
        c, r, _ = CL[i % n_big]
        a = rr.random() * 6.28
        up = rr.uniform(0.0, 1.1)
        nn = Vector((math.cos(a) * math.cos(up), math.sin(a) * math.cos(up), math.sin(up))).normalized()
        q = c + Vector((nn.x * r * 1.15, nn.y * r * 1.15, nn.z * r * 0.85))
        rx, rz = math.atan2(math.hypot(nn.x, nn.y), nn.z), math.atan2(nn.y, nn.x) + math.pi / 2
        b.cone(0.012, 0.06, 0.04, tuple(q), 'azalea_l' if i % 2 else 'azalea', seg=5, rot=(rx, 0, rz), jit=0.02)
    for i in range(3):   # 어린 잎(연두) 몇 장
        p, r, _ = CL[(i * 3 + 1) % len(CL)]
        b.ball(0.05, tuple(p + Vector((r * 0.8, 0, -r * 0.4))), 'leaf_sp', sub=1, scale=(1.4, 0.9, 0.5), rot=(0, 0, rr.random() * 3), jit=0.04)
    fin(b, name, shade=(0.74, 1.06), note=note)


azalea('ga_azalea', 901, 1.25, 0.6, 7, 6, 6, note='진달래 떨기(≈1.2 m · 분홍 꽃 무더기 · 잎 거의 없음)')
azalea('ga_azalea_b', 911, 1.6, 0.7, 7, 6, 6, note='진달래 떨기 큰 것(≈1.6 m)')

b = B()
b.cone(0.035, 0.012, 0.6, (0, 0, 0.27), 'twig_d', seg=3, cap=False, jit=0.04)
for i, (c, r, m) in enumerate((((0.0, 0.0, 0.88), 0.4, 'azalea'), ((0.32, 0.1, 0.66), 0.3, 'azalea_l'), ((-0.3, -0.06, 0.7), 0.32, 'azalea_d'), ((0.05, -0.26, 0.98), 0.25, 'azalea_l'))):
    blob(b, c, r, m, sc=(1.2, 1.1, 0.85), seed=920 + i, sub=1, flat=0.5, k=0.12, jit=0.06)
fin(b, 'ga_azalea_lo', smooth=0, shade=(0.74, 1.06), note='ga_azalea · ga_azalea_b 먼 거리용')


def apricot():
    """살구나무(≈5 m): 검은 줄기 + 굵은 가지 넷 + 잎보다 먼저 핀 연분홍 흰 꽃 구름(성기게 — 가지가 비침) + 땅에 떨어진 꽃잎."""
    b = B()
    rr = random.Random(931)
    P = trunk(b, 2.1, 0.17, 'bark', seg=7, lean=(0.05, 0.0), bow=(0.1, 0.03), rings=[(0.25, 0.0), (0.18, 0.4), (0.16, 1.2), (0.14, 2.1)])
    for a in (0.5, 2.6, 4.5):   # 뿌리 뻗음
        limb(b, (math.cos(a) * 0.12, math.sin(a) * 0.12, 0.3), (math.cos(a) * 0.5, math.sin(a) * 0.5, -0.04), 0.1, 0.04, 'bark_d', seg=4, cap=False, jit=0.05)
    top = P(2.0)
    ends = []
    for a, ln, up in ((0.3, 1.7, 0.85), (1.9, 1.6, 0.9), (3.5, 1.8, 0.8), (5.0, 1.4, 0.95)):
        d = Vector((math.cos(a) * math.sin(up), math.sin(a) * math.sin(up), math.cos(up)))
        p1 = top + d * ln
        limb(b, tuple(top), tuple(p1), 0.11, 0.05, 'bark', seg=5, cap=False, jit=0.04)
        for j in (-1, 1):
            q = p1 + Vector((math.cos(a + j * 0.6) * 0.7, math.sin(a + j * 0.6) * 0.7, 0.55))
            limb(b, tuple(p1), tuple(q), 0.045, 0.012, 'twig_d', seg=3, cap=False, jit=0.04)
        ends.append(p1)
    pts = crown(b, (0.1, 0.0, 3.35), (2.0, 1.9, 1.05), 9, 0.55, 0.82, ('blossom_l', 'blossom', 'blossom_pk'), 932, sub=2, sc=(1, 1, 0.8), inner=0.4)
    for i in range(6):   # 땅에 떨어진 꽃잎(작은 무더기)
        a = rr.random() * 6.28
        d = rr.uniform(0.8, 2.0)
        r = rr.uniform(0.1, 0.18)
        b.cone(r, r * 0.85, 0.01, (math.cos(a) * d, math.sin(a) * d, 0.004), 'blossom_l' if i % 2 else 'blossom', seg=6, scale=(1.5, 1.0, 1.0), rot=(0, 0, a), f=wob(0.35, 940 + i), jit=0.03)
    return b


fin(apricot(), 'ga_apricot', shade=(0.74, 1.05), note='살구나무(≈5 m · 연분홍 흰 꽃 · 검은 줄기)')


def lo_tree(trunk_m, h, r0, blobs):
    b = B()
    b.cone(r0, r0 * 0.3, h, (0, 0, h / 2), trunk_m, seg=4, cap=False, jit=0.04)
    for i, (c, r, m, sc) in enumerate(blobs):
        blob(b, c, r, m, sub=1, sc=sc, seed=int(c[2] * 10) + i, k=0.1)
    return b


fin(lo_tree('bark', 2.9, 0.16, [((0.1, 0.0, 3.4), 1.6, 'blossom', (1.15, 1.1, 0.75)), ((0.9, 0.3, 3.0), 1.0, 'blossom_pk', (1, 1, 0.8)), ((-0.9, -0.3, 3.1), 1.05, 'blossom_l', (1, 1, 0.8)),
                                 ((0.2, 0.6, 4.2), 0.9, 'blossom_l', (1, 1, 0.8)), ((-0.3, -0.6, 4.1), 0.85, 'blossom', (1, 1, 0.8))]),
    'ga_apricot_lo', smooth=50, shade=(0.74, 1.05), note='ga_apricot 먼 거리용')


def willow():
    """봄 버드나무(≈6 m): 기운 줄기 · 위로 벌어진 가지 넷 · 연노랑 연두 잎 덩이 + 덩이 바깥쪽으로 겹겹이 늘어진 가지 띠(발처럼)."""
    b = B()
    rr = random.Random(951)
    P = trunk(b, 2.6, 0.24, 'willow_bark', seg=7, lean=(0.1, 0.02), bow=(0.15, 0.05), rings=[(0.34, 0.0), (0.25, 0.5), (0.21, 1.6), (0.18, 2.6)])
    top = P(2.5)
    heads = []
    for a, ln, up in ((0.4, 1.9, 0.62), (2.3, 1.8, 0.7), (4.1, 2.0, 0.58), (5.5, 1.5, 0.82)):
        d = Vector((math.cos(a) * math.sin(up), math.sin(a) * math.sin(up), math.cos(up)))
        p1 = top + d * ln
        limb(b, tuple(top), tuple(p1), 0.13, 0.06, 'willow_bark', seg=5, cap=False, jit=0.04)
        heads.append((p1 + Vector((0, 0, 0.2)), rr.uniform(0.9, 1.05)))
    heads.append((top + Vector((0.15, 0.0, 2.75)), 1.0))
    ctr = sum((h[0] for h in heads), Vector()) / len(heads)
    for i, (p, R) in enumerate(heads):
        blob(b, p, R, ('willow_l', 'willow')[i % 2], sc=(1.25, 1.25, 0.62), seed=952 + i, sub=2, flat=0.3)
    for i, (p, R) in enumerate(heads):   # 늘어진 가지 띠: 덩이 위에서 나와 가장자리를 넘어 늘어짐 — 바깥 겹(밝게) + 안 겹(짙게)
        out0 = math.atan2(p.y - ctr.y, p.x - ctr.x)
        sets = ((10, 0.9, 0.38, 0.5, 1.7, 2.7, 'willow'), (6, 0.7, 0.4, 0.55, 1.4, 2.2, 'willow_d')) if i < 4 else ((7, 0.9, 0.4, 0.5, 1.4, 2.0, 'willow'),)
        for layer, (n, rad, wmin, wmax, lmin, lmax, m) in enumerate(sets):
            for j in range(n):
                a = (out0 + (j - (n - 1) / 2) * (3.6 / n) if i < 4 else j * 2 * math.pi / n) + rr.uniform(-0.08, 0.08)
                o = Vector((math.cos(a), math.sin(a), 0))
                sd = Vector((-o.y, o.x, 0))
                st = p + o * R * 1.25 * rad + Vector((0, 0, R * 0.62 * (0.55 - 0.25 * layer)))
                L = rr.uniform(lmin, lmax)
                w = rr.uniform(wmin, wmax)
                tw = rr.uniform(-0.25, 0.25)

                def fn(u, v, st=st, o=o, sd=sd, L=L, w=w, tw=tw):
                    s2 = (sd + o * tw * u).normalized()
                    q = st + o * (0.6 * math.sin(math.pi * min(0.5, u * 1.6))) + Vector((0, 0, -L * u))
                    return tuple(q + s2 * (v - 0.5) * w * (1 - 0.5 * u))
                b.grid(3, 1, fn, m if (i + j) % 4 else ('willow_l' if layer == 0 else 'willow'), jit=0.06)
    return b


fin(willow(), 'ga_willow', shade=(0.72, 1.06), under=0.12, note='봄 버드나무(≈6 m · 늘어진 연두 가지)')

b = B()
b.cone(0.22, 0.07, 3.6, (0.15, 0, 1.8), 'willow_bark', seg=4, cap=False, jit=0.04)
blob(b, (0.2, 0.0, 4.75), 1.45, 'willow_l', sub=1, sc=(1.3, 1.3, 0.62), seed=961, k=0.1)
blob(b, (0.0, 0.2, 4.1), 1.6, 'willow', sub=1, sc=(1.35, 1.35, 0.55), seed=962, k=0.1)
for j in range(10):   # 늘어진 가지 발: 바깥으로 조금 벌어진 띠 열
    a = j * 2 * math.pi / 10 + 0.2
    o = Vector((math.cos(a), math.sin(a), 0))
    sd = Vector((-o.y, o.x, 0))
    st = Vector((0.1, 0.1, 4.0)) + o * 1.75
    L = 2.0 + 0.5 * (j % 3) / 2
    b.grid(1, 1, lambda u, v, st=st, o=o, sd=sd, L=L: tuple(st + o * 0.45 * u + Vector((0, 0, 0.35 - L * u)) + sd * (v - 0.5) * 1.15 * (1 - 0.35 * u)), 'willow' if j % 3 else 'willow_d', jit=0.06)
fin(b, 'ga_willow_lo', smooth=0, shade=(0.72, 1.06), under=0.12, note='ga_willow 먼 거리용')


def snow_patch(name, lobes, seed, note=''):
    """녹다 남은 눈(납작한 언덕 · 둘레가 들쭉날쭉 · 가장자리는 흙이 묻어 거뭇 · 녹아 뚫린 흙 구멍)."""
    b = B()
    rr = random.Random(seed)
    for k, (x, y, R, sx, sy) in enumerate(lobes):
        def f(v, R=R, sx=sx, sy=sy, k=k):
            a = math.atan2(v.y, v.x)
            q = 1 + 0.26 * mnoise.noise(Vector((math.cos(a) * 1.4 + seed * 0.13 + k, math.sin(a) * 1.4, 0.5)))
            return Vector((v.x * q * sx, v.y * q * sy, v.z))
        n1 = nf(b)
        b.lathe([(R, -0.02), (R * 0.92, 0.03), (R * 0.6, 0.068), (R * 0.2, 0.08)], (x, y, 0), 'snow_old', seg=14, f=f, jit=0.05)
        paint(b, n1, lambda n, c: n.z < 0.8, 'snow_dirt')
        for i in range(2):
            a = rr.random() * 6.28
            d = R * rr.uniform(0.3, 0.6)
            r = R * rr.uniform(0.12, 0.2)
            b.cone(r, r * 0.8, 0.02, (x + math.cos(a) * d * sx, y + math.sin(a) * d * sy, 0.07 - 0.03 * d / R), 'soil_d', seg=6, f=wob(0.25, seed + k * 5 + i), jit=0.03)
    fin(b, name, smooth=0, shade=(0.86, 1.02), under=0.3, ao=0.3, ao_lo=0.6, note=note)


snow_patch('ga_snow_patch', [(0, 0, 1.25, 1.2, 0.85)], 971, note='남은 눈(≈3 m · 높이 0.08)')
snow_patch('ga_snow_patch_b', [(-0.7, 0.1, 1.0, 1.1, 0.8), (0.9, -0.2, 0.75, 1.2, 0.85)], 981, note='남은 눈 둘 붙은 것(≈3.8 m · 높이 0.08)')

# 마른 갈대(겨울을 난 누런 갈대 · 깃털 이삭 · 꺾인 줄기)
def plume(b, p, d):
    """갈대 이삭: 길쭉한 솜털 덩이가 d 쪽으로 늘어짐."""
    nn = d.normalized()
    c = p + d * 0.5
    rx, rz = math.atan2(math.hypot(nn.x, nn.y), nn.z), math.atan2(nn.y, nn.x) + math.pi / 2
    b.ball(1.0, tuple(c), 'plume', sub=1, scale=(0.05, 0.035, d.length * 0.62), rot=(rx, 0, rz), jit=0.05)


b = B()
rr = random.Random(991)
for i in range(18):
    a = rr.random() * 6.28
    d = rr.random() * 0.3
    blade(b, (math.cos(a) * d, math.sin(a) * d, 0), a, rr.uniform(0.9, 1.4), 0.06, rr.uniform(0.15, 0.45), ('reed_dry', 'reed_dry_d', 'reed_dry_l')[i % 3], curl=1.2)
for i in range(7):
    a = rr.random() * 6.28
    d = rr.random() * 0.22
    h = rr.uniform(1.35, 1.65)
    base = Vector((math.cos(a) * d, math.sin(a) * d, 0))
    lean = Vector((math.cos(a) * 0.14, math.sin(a) * 0.14, 0))
    if i in (2, 5):   # 꺾인 줄기: 중간에서 꺾여 늘어짐
        mid = base + lean * 0.5 + Vector((0, 0, h * 0.6))
        limb(b, tuple(base), tuple(mid), 0.012, 0.009, 'reed_dry_l', seg=3, cap=False, jit=0)
        tip = mid + Vector((math.cos(a) * 0.45, math.sin(a) * 0.45, -0.25))
        limb(b, tuple(mid), tuple(tip), 0.009, 0.007, 'reed_dry', seg=3, cap=False, jit=0)
        plume(b, tip, Vector((math.cos(a) * 0.12, math.sin(a) * 0.12, -0.2)))
        continue
    top = base + lean + Vector((0, 0, h))
    limb(b, tuple(base), tuple(top), 0.012, 0.008, 'reed_dry_l', seg=3, cap=False, jit=0)
    plume(b, top - Vector((0, 0, 0.02)), Vector((math.cos(a + 0.4) * 0.14, math.sin(a + 0.4) * 0.14, -0.22)))
fin(b, 'ga_reed_dry', shade=(0.7, 1.08), under=0.1, note='마른 갈대 포기(≈1.6 m · 누런 잎 · 깃털 이삭 · 꺾인 줄기 둘)')


# ═════════ 4 마을(봄밭 · 쌀자루 · 됫박) ═════════
def furrow():
    """갈아 둔 봄밭 10 × 7 m: 이랑 열 줄(x 를 따라 · 끝은 뾰족하게 낮아짐) · 고랑은 짙은 흙 · 몇 줄에 막 돋은 싹."""
    b = B()
    rr = random.Random(1001)
    b.box((10.0, 7.0, 0.07), (0, 0, -0.005), 'soil_d', jit=0.03)   # 윗면 z = 0.03(땅과 겹쳐 깜빡이지 않게)
    NR = 10
    ys = [-3.5 + 7.0 * (i + 0.5) / NR for i in range(NR)]
    prof = [(-0.33, 0.0), (-0.2, 0.09), (0.0, 0.135), (0.2, 0.09), (0.33, 0.0)]
    ridge_z = []
    for j, y in enumerate(ys):
        def fn(u, v, y=y, j=j):
            x = -4.85 + 9.7 * u
            k = round(v * 4)
            py, pz = prof[k]
            nz = mnoise.noise(Vector((x * 0.9, y * 1.3, 3.0)))
            end = min(1.0, (0.5 - abs(u - 0.5)) * 9) ** 0.6
            wy = 0.06 * mnoise.noise(Vector((x * 0.35, j * 1.7, 1.0)))
            return (x, y + py * (0.35 + 0.65 * end) * (1 + 0.1 * nz) + wy, 0.04 + pz * (1 + 0.3 * nz) * end)
        b.grid(12, 4, fn, 'soil', tone=rr.uniform(0.93, 1.06), jit=0.08)
    for j in (1, 2, 4, 6, 7):   # 싹
        y = ys[j]
        x = -4.4 + rr.uniform(0, 0.4)
        while x < 4.4:
            if rr.random() < 0.75:
                nz = mnoise.noise(Vector((x * 0.9, y * 1.3, 3.0)))
                p = Vector((x, y + 0.06 * mnoise.noise(Vector((x * 0.35, j * 1.7, 1.0))), 0.04 + 0.135 * (1 + 0.3 * nz) - 0.01))
                for s in (-1, 1):
                    a = rr.uniform(-0.4, 0.4) + (0 if s > 0 else math.pi)
                    d = Vector((math.cos(a), math.sin(a), 0))
                    sd = Vector((-d.y, d.x, 0))

                    def fn2(u, v, p=p, d=d, sd=sd):
                        q = p + d * (0.07 * u) + Vector((0, 0, 0.07 * u - 0.03 * u * u))
                        return tuple(q + sd * (v - 0.5) * 0.045 * math.sin(math.pi * min(1.0, u * 0.9 + 0.1)))
                    b.grid(2, 1, fn2, 'sprout' if s > 0 else 'sprout_d', jit=0.05)
            x += rr.uniform(0.55, 0.95)
    for i in range(9):   # 흙덩이 · 돌
        b.ball(rr.uniform(0.06, 0.12), (rr.uniform(-4.8, 4.8), rr.choice(ys) + rr.choice((-0.35, 0.35)), 0.03), 'stone' if i % 3 == 0 else 'soil', sub=1, scale=(1.3, 1.0, 0.6), jit=0.06)
    return b


fin(furrow(), 'ga_furrow', smooth=0, shade=(0.8, 1.04), under=0.1, ao=0.35, note='갈아 둔 봄밭 10×7 m(이랑 x 방향 열 줄 · 싹 · 높이 ≤ 0.25)')


def sack_stand(b, c=(0, 0, 0), k=1.0, rz=0.0, seed=1):
    """선 쌀자루(목을 새끼로 묶음)."""
    x, y, z = c
    b.lathe([(0.17 * k, 0.0), (0.24 * k, 0.06 * k), (0.27 * k, 0.2 * k), (0.26 * k, 0.36 * k), (0.2 * k, 0.46 * k), (0.07 * k, 0.52 * k), (0.05 * k, 0.55 * k), (0.09 * k, 0.6 * k), (0.04 * k, 0.63 * k)],
            (x, y, z), 'sack', seg=9, scale=(1, 0.82, 1), rot=(0, 0, rz), f=wob(0.05, seed), jit=0.04)
    b.lathe([(0.066 * k, 0.515 * k), (0.066 * k, 0.56 * k)], (x, y, z), 'rope', seg=6, cap=False, jit=0)
    limb(b, (x + 0.06 * k, y - 0.02, z + 0.53 * k), (x + 0.14 * k, y - 0.06, z + 0.38 * k), 0.01, 0.008, 'rope', seg=3, jit=0)


def sack_lying(b, c, rz, seed, k=1.0):
    """누운 쌀자루(베개 꼴 · 한쪽 끝을 묶은 귀)."""
    tab = {}
    rr = random.Random(seed)

    def f(v):
        key = (round(v.x, 3), round(v.y, 3), round(v.z, 3))
        if key not in tab:
            tab[key] = 1 + (rr.random() - 0.5) * 0.1
        v = v * tab[key]
        v.z = max(-0.72, min(0.85, v.z))
        return v
    b.ball(1.0, c, 'sack', sub=2, scale=(0.36 * k, 0.25 * k, 0.17 * k), rot=(0, 0, rz), f=f, jit=0.04)
    d = Vector((math.cos(rz), math.sin(rz), 0))
    e = Vector(c) + d * 0.34 * k
    limb(b, tuple(e), tuple(e + d * 0.1 * k + Vector((0, 0, 0.02))), 0.05 * k, 0.02 * k, 'sack_d', seg=5, jit=0.03)
    limb(b, tuple(e + d * 0.015), tuple(e + d * 0.045), 0.045 * k, 0.04 * k, 'rope', seg=5, cap=False, jit=0)


b = B()
sack_stand(b, seed=1011)
fin(b, 'ga_sack', smooth=40, shade=(0.78, 1.05), note='쌀자루(≈0.63 m · 목을 새끼로 묶음)')

b = B()
rr = random.Random(1021)
for i, (x, z, k) in enumerate(((-0.5, 0.15, 1.0), (0.0, 0.15, 1.0), (0.5, 0.15, 1.0), (-0.25, 0.42, 1.0), (0.25, 0.42, 1.0), (0.0, 0.68, 0.95))):
    sack_lying(b, (x + rr.uniform(-0.03, 0.03), rr.uniform(-0.05, 0.05), z), math.pi / 2 + rr.uniform(-0.15, 0.15) + (math.pi if i % 2 else 0), 1022 + i, k=k)
fin(b, 'ga_sack_pile', smooth=40, shade=(0.76, 1.05), note='쌀자루 더미(여섯 · 3-2-1 로 쌓음 · 높이 ≈ 0.84)')

# 됫박(네모 나무 되 · 고봉으로 담은 쌀 · 위에 평미레)
b = B()
b.box((0.2, 0.2, 0.13), (0, 0, 0.065), 'wood_l', jit=0.04, f=lambda v: Vector((v.x * (1 + 0.14 * (v.z + 0.065) / 0.13), v.y * (1 + 0.14 * (v.z + 0.065) / 0.13), v.z)))
for s in (-1, 1):
    b.box((0.236, 0.018, 0.022), (0, s * 0.11, 0.124), 'wood', jit=0.02)
    b.box((0.018, 0.236, 0.022), (s * 0.11, 0, 0.124), 'wood', jit=0.02)
b.ball(0.125, (0, 0, 0.13), 'rice', sub=2, scale=(1.0, 1.0, 0.42), f=lambda v: Vector((v.x, v.y, max(v.z, -0.02))), jit=0.03)
limb(b, (-0.2, -0.05, 0.135), (0.2, 0.06, 0.135), 0.01, 0.01, 'wood', seg=4, hint=(0, 0, 1), jit=0)
for i, (x, y) in enumerate(((0.16, -0.07), (0.18, 0.02), (-0.15, 0.13), (0.13, 0.12))):   # 흘린 쌀알
    b.box((0.012, 0.007, 0.006), (x, y, 0.003), 'rice', rot=(0, 0, i * 1.3), jit=0)
fin(b, 'ga_doe', smooth=30, shade=(0.8, 1.05), note='됫박(네모 되 · 쌀 = rice · ≈0.24 m)')


# ═════════ 5 짐(거적에 만 긴 짐 · 나무 상자) ═════════
def roll(b, p0, p1, r=0.16, lite=False):
    """거적(짚 멍석)에 둘둘 만 긴 짐: 원통(아래위 조금 눌림) · 끝은 말린 겹 · 새끼 셋."""
    F = frame(p0, p1, (0, 1, 0))
    n1 = nf(b)
    lath(b, F, [(r * 0.9, 0.0), (r, 0.03), (r * 1.02, 0.5), (r, 0.97), (r * 0.9, 1.0)], 'straw', sy=0.86, seg=9 if not lite else 7)
    paint(b, n1, lambda n, c: abs(n.dot(F[3])) > 0.85, 'straw_d')
    for t in (0.18, 0.5, 0.82):
        fcone(b, F, t - 0.022, t + 0.022, r * 1.04 + 0.008, r * 1.04 + 0.008, 'rope', seg=9 if not lite else 7, cap=False, jit=0)
    if not lite:
        for t0, t1 in ((-0.004, 0.0), (1.0, 1.004)):   # 끝의 말린 겹(안쪽 짙은 고리)
            fcone(b, F, t0, t1, r * 0.55, r * 0.55, 'straw_d', seg=9, tone=0.72, jit=0)
        for t0, t1, a, c in ((-0.025, 0.0, 0.95, 0.8), (1.0, 1.025, 0.8, 0.95)):   # 삐져나온 짚 끝
            fcone(b, F, t0, t1, r * a, r * c, 'straw_l', seg=9, cap=False, jit=0.05)


b = B()
roll(b, (-0.65, 0.0, 0.14), (0.65, 0.0, 0.14))
fin(b, 'ga_load', smooth=34, shade=(0.78, 1.05), note='거적에 만 긴 짐(1.3 m · x 로 누움 · 새끼 셋)')

b = B()
b.box((0.6, 0.4, 0.4), (0, 0, 0.2), 'wood', jit=0.05)
for s in (-1, 1):   # 널 이음 줄 · 모서리 띠
    for z in (0.135, 0.27):
        b.box((0.605, 0.012, 0.012), (0, s * 0.2, z), 'wood_d', jit=0)
    for sx in (-1, 1):
        b.box((0.035, 0.035, 0.405), (sx * 0.29, s * 0.19, 0.2), 'wood_d', jit=0.03)
for p0, p1 in (((-0.31, 0.0, 0.412), (0.31, 0.0, 0.412)), ((0.0, -0.21, 0.413), (0.0, 0.21, 0.413)), ((-0.305, 0.0, 0.41), (-0.305, 0.0, 0.0)), ((0.305, 0.0, 0.41), (0.305, 0.0, 0.0)),
               ((0.0, -0.205, 0.41), (0.0, -0.205, 0.0)), ((0.0, 0.205, 0.41), (0.0, 0.205, 0.0))):   # 열십자로 감은 새끼
    obox(b, p0, p1, 0.028, 0.014, 'rope', hint=(0, 0, 1) if abs(p0[2] - p1[2]) < 0.05 else (1, 0, 0), jit=0)
b.ball(0.035, (0, 0, 0.425), 'rope', sub=1, jit=0)
HP = [(-0.07, 0.0, 0.42), (-0.05, 0.0, 0.5), (0.05, 0.0, 0.5), (0.07, 0.0, 0.42)]
for p0, p1 in zip(HP, HP[1:]):
    limb(b, p0, p1, 0.01, 0.01, 'rope', seg=3, jit=0)
fin(b, 'ga_load_box', smooth=30, shade=(0.78, 1.05), note='새끼로 묶은 나무 상자(0.6×0.4×0.4 · 글자 없음)')


# ═════════ 6 사람(지게 짐꾼 · 인스턴스 몸 · 키 ≈ 1.65 m · 앞 = -y) ═════════
PT = dict(head=(0, -0.11, 1.5), pel=(0, 0.02, 0.86), neck=(0, -0.07, 1.33))   # 짐 진 앞기울기


def porter(name, J, stick):
    b = B()
    F = jeogori(b, J)
    H = J['head']
    head(b, H)
    hair(b, H, front=0.07, back=-0.1)
    towel(b, H)
    arm(b, J['shL'], J['elL'], J['haL'], 'cloth_w', r=0.062, flare=1.25, cuff='cloth_s')
    arm(b, J['shR'], J['elR'], J['haR'], 'cloth_w', r=0.062, flare=1.25, cuff='cloth_s')
    for s in 'LR':   # 잿빛 바지 · 대님 · 짚신
        leg(b, J['hip' + s], J['kn' + s], J['an' + s], J['toe' + s], 'cloth_g', 'cloth_g', 'straw', r=0.12, rk=0.105, ra=0.07, band='cloth_s', fw=0.1)
    limb(b, stick[0], stick[1], 0.02, 0.018, 'wood', seg=5, jit=0.03)
    P = lambda x, y, z: tp(F, x, 0.16 + y * 0.9, (z - 0.42) / F[4])
    jige(b, F=P, load=False, stand=False)
    roll(b, P(-0.62, 0.22, 0.76), P(0.62, 0.22, 0.76), r=0.15, lite=True)   # 거적 짐 둘(ga_load 와 같은 꼴)
    roll(b, P(-0.58, 0.24, 1.04), P(0.58, 0.24, 1.04), r=0.14, lite=True)
    for x in (-0.3, 0.3):   # 짐을 지게에 동여맨 새끼
        pts = [P(x, 0.0, 1.22), P(x, 0.26, 1.24), P(x, 0.42, 0.95), P(x, 0.4, 0.66), P(x, 0.06, 0.6)]
        for p0, p1 in zip(pts, pts[1:]):
            limb(b, p0, p1, 0.011, 0.011, 'rope', seg=3, jit=0)
    scale_all(b, 0.97)
    fin(b, name, shade=(0.82, 1.04), under=0.18, note='짐꾼 · 흰 저고리 잿빛 바지 · 머리 수건 · 지게(거적 짐 둘) · 작대기 · 앞으로 조금 기울어 걸음')


PL = dict(shL=(-0.205, -0.03, 1.28), elL=(-0.27, -0.12, 1.05), haL=(-0.13, -0.21, 1.15))
porter('ga_porter', dict(WALK_A, **PT, **PL, shR=(0.205, -0.03, 1.28), elR=(0.25, -0.15, 1.04), haR=(0.25, -0.29, 0.93)), ((0.26, -0.6, 0.0), (0.25, -0.27, 1.17)))
porter('ga_porter_b', dict(WALK_B, **PT, **PL, shR=(0.205, -0.03, 1.28), elR=(0.25, -0.05, 1.04), haR=(0.25, -0.16, 0.88)), ((0.27, -0.28, 0.0), (0.25, -0.14, 1.12)))


# ═════════ 7 사람에 붙이는 것 · 지팡이 ═════════
# 봇짐장수 등짐 — 원점 = 사람(people.glb) 발밑. cs_pack 과 같은 자리(등 y ≈ +0.2 · 멜빵은 어깨 z 1.41 을 넘어 가슴 앞 y -0.21 로)
b = B()
for s in (-1, 1):   # 작은 등받이 틀(세로대 둘 + 가로대 셋)
    limb(b, (s * 0.21, 0.25, 0.66), (s * 0.19, 0.28, 1.84), 0.024, 0.02, 'wood', seg=5, jit=0.04)
for z in (0.8, 1.2, 1.62):
    limb(b, (-0.2, 0.27, z), (0.2, 0.27, z), 0.017, 0.017, 'wood_d', seg=4, hint=(0, 0, 1), jit=0)
for s in (-1, 1):   # 바닥 받침(짐이 얹히는 턱)
    limb(b, (s * 0.2, 0.26, 0.86), (s * 0.22, 0.62, 0.9), 0.02, 0.016, 'wood_d', seg=4, jit=0.04)
b.box((0.58, 0.38, 0.56), (0, 0.47, 1.2), 'tint_bundle', bevel=0.09, jit=0.03,
      f=lambda v: Vector((v.x * (1 + 0.12 * v.z / 0.28), v.y, v.z)))   # 보따리(위가 조금 넓음)
for s in (-1, 1):   # 보자기 매듭(귀 둘 + 매듭)
    b.box((0.11, 0.07, 0.1), (s * 0.06, 0.44, 1.52), 'tint_bundle', rot=(0, s * 0.7, 0), tone=0.86, jit=0.02)
b.ball(0.05, (0, 0.44, 1.5), 'tint_bundle', sub=1, tone=0.8, jit=0)
roll(b, (-0.36, 0.5, 1.62), (0.36, 0.5, 1.62), r=0.085, lite=True)   # 위에 얹은 말린 돗자리
for x in (-0.16, 0.16):   # 보따리를 틀에 동여맨 새끼
    pts = [(x, 0.27, 1.5), (x, 0.47, 1.56), (x, 0.68, 1.45), (x, 0.68, 0.95), (x, 0.27, 0.9)]
    for p0, p1 in zip(pts, pts[1:]):
        limb(b, p0, p1, 0.01, 0.01, 'rope', seg=3, jit=0)
GX, GY, GZ = 0.17, 0.72, 0.74   # 매단 표주박(뒤 아래 — 흔드는 팔에 닿지 않게)
limb(b, (GX, 0.66, 0.96), (GX, GY, GZ + 0.25), 0.007, 0.007, 'rope', seg=3, jit=0)
b.lathe([(0.012, 0.0), (0.055, 0.03), (0.066, 0.075), (0.045, 0.115), (0.03, 0.13), (0.042, 0.165), (0.036, 0.2), (0.014, 0.225), (0.008, 0.25)], (GX, GY, GZ), 'gourd', seg=8, rot=(0.15, 0, 0), jit=0.03)
for s in (-1, 1):   # 멜빵(cs_pack 과 같은 길)
    for p0, p1 in (((s * 0.17, 0.24, 1.32), (s * 0.17, 0.03, 1.41)), ((s * 0.17, 0.03, 1.41), (s * 0.18, -0.21, 1.16)), ((s * 0.18, -0.21, 1.16), (s * 0.24, -0.2, 0.95))):
        obox(b, p0, p1, 0.05, 0.014, 'rope', hint=(1, 0, 0), jit=0)
fin(b, 'ga_peddler_pack', smooth=34, shade=(0.8, 1.06), under=0.2, ground=False, note='봇짐장수 등짐(사람 발밑 원점 · cs_pack 자리 · 보자기 tint_bundle · 표주박)')

b = B()
pts = [(0, 0, 0), (0.02, 0.01, 0.5), (-0.005, -0.01, 0.95), (0.01, 0.0, 1.36)]
for k, (p0, p1) in enumerate(zip(pts, pts[1:])):
    limb(b, p0, p1, 0.021 - k * 0.002, 0.019 - k * 0.002, 'wood', seg=5, jit=0.03)
b.ball(0.03, (0.012, 0.0, 1.37), 'wood_d', sub=1, scale=(1, 1, 1.2), jit=0)
b.ball(0.024, (0.02, 0.01, 0.5), 'wood_d', sub=1, jit=0)   # 옹이
fin(b, 'ga_stick', smooth=34, shade=(0.78, 1.05), note='지팡이(1.4 m · 원점 = 바닥)')


# ═════════ 8 훈련(말뚝 · 장애물) · 마당 학교(칠판 · 돗자리) ═════════
b = B()
n1 = nf(b)
b.lathe([(0.004, -0.22), (0.038, -0.06), (0.044, 0.0), (0.042, 1.12), (0.036, 1.2)], (0, 0, 0), 'wood', seg=6, f=wob(0.05, 1101), jit=0.04)
paint(b, n1, lambda n, c: n.z > 0.8, 'log_end')
for z in (0.93, 1.0):   # 감은 새끼 · 매듭 · 늘어진 끝
    b.lathe([(0.052, z), (0.052, z + 0.04)], (0, 0, 0), 'rope', seg=6, cap=False, jit=0)
b.ball(0.034, (0.0, -0.05, 0.98), 'rope', sub=1, jit=0)
limb(b, (0.0, -0.06, 0.97), (0.03, -0.09, 0.82), 0.011, 0.009, 'rope', seg=3, jit=0)
limb(b, (0.0, -0.06, 0.97), (-0.035, -0.08, 0.84), 0.011, 0.009, 'rope', seg=3, jit=0)
b.grid(4, 1, lambda u, v: (0.02 + 0.3 * u, -0.07 - 0.04 * math.sin(u * 3.0), 0.995 - 0.1 * u * u - 0.07 * v), 'tint_flag', jit=0.04)   # 천 조각
for i in range(3):
    a = i * 2.1
    b.ball(0.07, (math.cos(a) * 0.1, math.sin(a) * 0.1, 0.02), 'stone', sub=1, scale=(1.3, 1, 0.7), jit=0.05)
fin(b, 'ga_stake', smooth=30, shade=(0.78, 1.05), note='말뚝(1.2 m · 새끼 매듭 · 천 조각 tint_flag · 땅속 0.22)')

b = B()
for s in (-1, 1):   # 가지 진 말뚝 둘 + 통나무 걸침
    x = s * 0.95
    limb(b, (x, 0, -0.12), (x, 0, 0.44), 0.06, 0.055, 'log_d', seg=6, jit=0.05)
    for t in (-1, 1):
        limb(b, (x, 0, 0.4), (x, t * 0.1, 0.6), 0.035, 0.028, 'log_d', seg=4, jit=0.04)
    b.lathe([(0.064, 0.15), (0.064, 0.2)], (x, 0, 0), 'rope', seg=6, cap=False, jit=0)
n1 = nf(b)
limb(b, (-1.08, 0, 0.525), (1.08, 0.02, 0.53), 0.075, 0.068, 'log', seg=7, hint=(0, 0, 1), jit=0.05)
paint(b, n1, lambda n, c: abs(n.x) > 0.9, 'log_end')
n1 = nf(b)
limb(b, (-0.98, -0.07, 0.22), (0.98, -0.07, 0.22), 0.045, 0.045, 'log', seg=6, hint=(0, 0, 1), tone=0.9, jit=0.05)   # 아래 가로대
paint(b, n1, lambda n, c: abs(n.x) > 0.9, 'log_end')
for s in (-1, 1):   # 가로대를 말뚝에 동여맴
    for p0, p1 in (((s * 0.95, -0.12, 0.25), (s * 0.95, 0.07, 0.19)), ((s * 0.95, 0.07, 0.25), (s * 0.95, -0.12, 0.19))):
        limb(b, p0, p1, 0.012, 0.012, 'rope', seg=3, jit=0)
fin(b, 'ga_hurdle', smooth=30, shade=(0.76, 1.05), note='낮은 통나무 장애물(2.1 m · 높이 0.6)')

b = B()
for s in (-1, 1):   # 이젤 앞다리 둘 · 뒷다리 · 받침 못
    limb(b, (s * 0.44, -0.13, 0.0), (s * 0.3, 0.04, 1.6), 0.025, 0.02, 'wood', seg=5, jit=0.04)
    limb(b, (s * 0.38, -0.1, 0.6), (s * 0.38, -0.2, 0.6), 0.012, 0.012, 'wood_d', seg=4, jit=0)
limb(b, (0.0, 0.62, 0.0), (0.0, 0.06, 1.5), 0.022, 0.018, 'wood', seg=5, jit=0.04)
limb(b, (-0.38, -0.02, 1.48), (0.38, -0.02, 1.48), 0.016, 0.016, 'wood_d', seg=4, hint=(0, 0, 1), jit=0)
v0 = nvt(b)
b.box((1.1, 0.03, 0.72), (0, 0, 0), 'board', jit=0.02)
for z in (-0.37, 0.37):
    b.box((1.16, 0.05, 0.05), (0, -0.005, z), 'wood_l', jit=0.03)
for x in (-0.565, 0.565):
    b.box((0.05, 0.05, 0.79), (x, -0.005, 0), 'wood_l', jit=0.03)
b.box((0.9, 0.09, 0.025), (0, -0.05, -0.405), 'wood', jit=0.03)   # 분필 받이
b.box((0.06, 0.012, 0.012), (0.2, -0.06, -0.385), 'chalk', rot=(0, 0, 0.2), jit=0)
b.box((0.12, 0.045, 0.03), (-0.3, -0.06, -0.378), 'wood_l', jit=0)
xform(b, v0, Matrix.Translation((0, -0.06, 1.03)) @ Matrix.Rotation(-0.105, 4, 'X'))
fin(b, 'ga_board', smooth=30, shade=(0.8, 1.05), note='마당 칠판(이젤 ≈1.6 m · 빈 짙은 초록 판 · 앞 = -y)')

b = B()
NS = 14


def matf(u, v):
    x = -1.0 + 2.0 * u
    y = -0.7 + 1.4 * v
    return (x, y, 0.008 + 0.004 * math.sin(u * 23.0))
n1 = nf(b)
b.grid(NS, 2, matf, 'straw', jit=0.03)
paint(b, n1, lambda n, c: int((c.x + 1.0) / (2.0 / NS)) % 2 == 0, 'straw_l')
for p0, p1 in (((-1.0, -0.7, 0.012), (1.0, -0.7, 0.012)), ((-1.0, 0.7, 0.012), (1.0, 0.7, 0.012)), ((-1.0, -0.7, 0.012), (-1.0, 0.7, 0.012)), ((1.0, -0.7, 0.012), (1.0, 0.7, 0.012))):
    obox(b, p0, p1, 0.05, 0.016, 'mat_edge', hint=(0, 0, 1), jit=0)
fin(b, 'ga_mat', smooth=0, shade=(0.84, 1.03), under=0.2, ao=0.3, note='돗자리(2×1.4 m · 줄무늬 · 가선)')


# ═════════ 내보내기 ═════════
NAMES = ['ga_ice_a', 'ga_ice_b', 'ga_ice_c', 'ga_ice_thin', 'ga_ice_shore', 'ga_bridge_plank',
         'ga_guardpost', 'ga_lantern',
         'ga_azalea', 'ga_azalea_b', 'ga_azalea_lo', 'ga_apricot', 'ga_apricot_lo', 'ga_willow', 'ga_willow_lo',
         'ga_snow_patch', 'ga_snow_patch_b', 'ga_reed_dry',
         'ga_furrow', 'ga_sack', 'ga_sack_pile', 'ga_doe', 'ga_load', 'ga_load_box',
         'ga_porter', 'ga_porter_b', 'ga_peddler_pack', 'ga_stick',
         'ga_stake', 'ga_hurdle', 'ga_board', 'ga_mat']
have = {o.name for o in bpy.context.scene.objects}
print('MISSING', [n for n in NAMES if n not in have], 'EXTRA', [n for n in have if n not in NAMES])
TOT = 0
for n in NAMES:
    s = STATS.get(n)
    if not s:
        continue
    TOT += s['tris']
    print('STAT %-20s tris %5d  h %.2f  x %.2f..%.2f  y %.2f..%.2f  z %.2f..%.2f  %s' % (n, s['tris'], s['z'][1], s['x'][0], s['x'][1], s['y'][0], s['y'][1], s['z'][0], s['z'][1], ','.join(s['mats'])))
print('TOTAL TRIS', TOT)
export('gando.glb')
slim_glb(os.path.join(OUT, 'gando.glb'))
print('FILE', os.path.join(OUT, 'gando.glb'), os.path.getsize(os.path.join(OUT, 'gando.glb')), 'bytes')


# ═════════ 미리보기(-- --preview <폴더>) ═════════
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
        'ice': ['ga_ice_a', 'ga_ice_b', 'ga_ice_c', 'ga_ice_thin', 'ga_ice_shore', 'ga_bridge_plank', 'ga_snow_patch', 'ga_snow_patch_b'],
        'nature': ['ga_apricot', 'ga_willow', 'ga_azalea', 'ga_azalea_b', 'ga_reed_dry', 'ga_apricot_lo', 'ga_willow_lo', 'ga_azalea_lo'],
        'village': ['ga_guardpost', 'ga_furrow', 'ga_board', 'ga_mat', 'ga_hurdle', 'ga_stake'],
        'props': ['ga_lantern', 'ga_sack', 'ga_sack_pile', 'ga_doe', 'ga_load', 'ga_load_box', 'ga_stick', 'ga_peddler_pack'],
        'people': ['ga_porter', 'ga_porter_b', 'ga_porter', 'ga_lantern', 'ga_load'],
    }
    groups['people'] = ['ga_porter', 'ga_porter_b', 'ga_load', 'ga_load_box', 'ga_sack']
    if '--objs' in ARGV:   # 확인용: -- --objs 이름,이름 --only check
        groups['check'] = ARGV[ARGV.index('--objs') + 1].split(',')
    only = ARGV[ARGV.index('--only') + 1].split(',') if '--only' in ARGV else list(groups) + ['pack']
    cfg = {'ice': dict(cols=4, gap=1.2, elev=40), 'nature': dict(cols=8, gap=1.0, elev=16), 'village': dict(cols=3, gap=1.5, elev=34),
           'props': dict(cols=8, gap=0.4, elev=30, dist=0.8), 'people': dict(cols=5, gap=0.4, elev=12, dist=0.8),
           'check': dict(cols=int(ARGV[ARGV.index('--cols') + 1]) if '--cols' in ARGV else 4, gap=0.5, elev=float(ARGV[ARGV.index('--elev') + 1]) if '--elev' in ARGV else 24,
                         dist=float(ARGV[ARGV.index('--dist') + 1]) if '--dist' in ARGV else 0.8,
                         look=tuple(float(x) for x in ARGV[ARGV.index('--look') + 1].split(',')) if '--look' in ARGV else None)}
    for n in ('ga_ice_a', 'ga_ice_b', 'ga_ice_c', 'ga_ice_thin', 'ga_ice_shore', 'ga_bridge_plank'):   # 윗면 원점 → 미리보기 땅(z = 0) 위로 띄움
        O[n].location.z = -STATS[n]['z'][0] + 0.02
    for g in only:
        if g == 'pack':
            continue
        objs = [O[n] for n in groups[g] if n in O]
        kw_bake.preview(os.path.join(PREVIEW, g + '.png'), objs=objs, res=(1600, 900), samples=28, **cfg[g])
    if 'pack' in only:   # 봇짐을 people.glb 사람에 얹어 자리 확인(내보낸 뒤라 glb 에는 안 들어감)
        before = set(O)
        bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, 'people.glb'))
        keep = {'head', 'hair_base', 'hat_scarf', 'torso', 'skirt', 'armL', 'armR', 'legL', 'legR'}
        imp = [o for o in O if o not in before]
        for o in imp:
            if o.type == 'MESH' and o.name.split('.')[0] not in keep:
                o.hide_render = True
        person = [o for o in imp if o.type == 'MESH' and o.name.split('.')[0] in keep]
        pk = O['ga_peddler_pack']
        for yaw, tag in ((2.5, 'pack'), (0.6, 'pack_front')):
            kw_bake.preview(os.path.join(PREVIEW, tag + '.png'), objs=person + [pk], res=(1200, 900), samples=28, layout=False, look=(0, 0, 1.1), dist=0.42, elev=12, yaw=yaw)
