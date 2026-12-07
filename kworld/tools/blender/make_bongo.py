"""봉오동 — 1920년 여름 간도 봉오동 골짜기 장면 모델 — bongo.glb (2026-12-07).
긴 초록 골짜기 · 둘러선 산 · 조선인 마을(초가·귀틀집·밭) · 두만강 나루 · 여름 소나기.
자연(여름 잎 나무 다섯 + 먼 거리용 _lo · 덤불 · 고사리 · 풀 · 들꽃 · 부들 · 바위 · 벼랑 · 쓰러진 통나무 · 먼 산) ·
마을(초가 세 채 · 학교 · 디딜방앗간 · 바자울 · 낟가리 · 두레박 우물 · 장독대 · 달구지 · 지게 · 사다리 · 밭 세 가지 · 허수아비 · 장작) ·
강(나룻배 · 나루 · 강돌) · 사람(인스턴스 몸: 여름 군복 일본군 · 독립군 · 마을 사람 · 도롱이) · 싸움 소품(신호 깃발 · 탄약 상자 · 주먹밥 바구니 · 들것).

좌표: 블렌더 z 위 · 앞 = -y · 미터(내보내면 three 에서 y 위 · 앞 = +z). 물체마다 원점 = 바닥 가운데(발밑).
읽는 쪽: kit.js 의 loadArt('bongo') → art()/artInst()/artGeo() — 재질 이름 = 색, 꼭짓점 색 = 음영(cheongsan 묶음과 같은 꼴).
그늘: 꼭짓점마다 광선을 쏘아 구석 그늘(AO, 땅바닥 포함)을 구해 음영에 곱했다. 무늬 한 장(kw_bake)은 kit 가 읽지 못하므로 그늘을 꼭짓점에 굽는다.
     면마다 흔들던 밝기 대신 꼭짓점 자리 잡음(noise)을 써서 꼭짓점을 나눠 쓰게 했다 → 같은 면 수에 파일이 가볍다.
재질 이름이 약속: tint_shirt · tint_pants · tint_cap(독립군 옷·모자) · tint_bundle(머리에 인 보따리·옷고름·바구니 보자기) ·
     tint_kid(아이 저고리) · tint_flag(신호 깃발 천) 은 장면이 색을 정한다(art(name, { shirt: 0x…, flag: 0x… })).
깃발·표지·휘장·글자는 없다. 쓰러지는 모습은 만들지 않는다(놀이에서 사라짐).
실행: blender -b --python kworld/tools/blender/make_bongo.py            → kworld/scene/assets/bongo.glb
      blender -b --python kworld/tools/blender/make_bongo.py -- --preview <폴더>   → 내보낸 뒤 Cycles 로 묶음별 미리보기 그림"""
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
    # 잎·나무(여름)
    ('leaf', 0x5e9a3c), ('leaf_d', 0x437d31), ('leaf_l', 0x86b94c), ('leaf_y', 0xa8cc5e),
    ('birch', 0xf0ece2), ('birch_d', 0x3a3430), ('twig', 0x6a5a4a),
    ('larch', 0x7aae50), ('larch_d', 0x58903f), ('bark', 0x6a5240), ('bark_d', 0x4a3a2e),
    ('oak', 0x4e8836), ('oak_d', 0x3a6c2c), ('oak_l', 0x6c9f42), ('oak_bark', 0x5e5248),
    ('pine', 0x30693f), ('pine_d', 0x245236), ('pine_l', 0x488a4c), ('pine_bark', 0xb4623e), ('pine_bark_d', 0x7a4c38),
    ('grass', 0x7ab44a), ('grass_d', 0x5a953b), ('grass_y', 0xaac964), ('fern', 0x5ca242), ('fern_d', 0x418236),
    ('fl_w', 0xf8f5ec), ('fl_y', 0xf6ce48), ('fl_p', 0x9c74d4), ('fl_o', 0xf28a38), ('fl_pk', 0xf08cae),
    ('reed', 0x88aa50), ('reed_d', 0x668c3e), ('cattail', 0x7a5236),
    ('rock', 0xa29e94), ('rock_d', 0x77736c), ('rock_l', 0xc0bcb0), ('moss', 0x6e9e40), ('moss_d', 0x507e34), ('lichen', 0xccc89e),
    ('mt_forest', 0x4e8c48), ('mt_forest_d', 0x3a703e), ('mt_meadow', 0x8cb654), ('mt_rock', 0x9c9e90),
    ('log', 0x7c5e42), ('log_d', 0x5a4430), ('log_end', 0xd6b680), ('fungus', 0xeadfc4),
    ('soil', 0x8e6e4a), ('soil_d', 0x6e5438),
    # 마을
    ('thatch', 0xdab460), ('thatch_d', 0xbc9850), ('thatch_l', 0xe4c47a), ('thatch_old', 0xa08e66), ('rope', 0xb69862),
    ('mud', 0xe2c8a0), ('mud_d', 0xa98b63), ('lime', 0xf2ecde), ('wood', 0x8e6844), ('wood_d', 0x5e422a), ('wood_l', 0xbc9c6c),
    ('paper', 0xf8f2de), ('lattice', 0x704e32), ('stone', 0xa6a298), ('stone_d', 0x807c74), ('dark', 0x2a2420),
    ('jar', 0x5e3828), ('jar_l', 0x8a5638), ('jar_d', 0x3c2419),
    ('corn', 0x6cac42), ('corn_d', 0x4e8c36), ('tassel', 0xdec676), ('millet', 0x9cba4e), ('millet_h', 0xceb65e),
    ('bean', 0x509e3e), ('bean_l', 0x7abc4e),
    ('straw', 0xdcb86e), ('straw_d', 0xb29050), ('iron', 0x3c3c40), ('bell', 0xc49c3c), ('water', 0x3e5a5e),
    ('pole', 0x8c6c48), ('basket', 0xc69c5c), ('basket_d', 0x9c7644), ('rice', 0xfaf8f2), ('canvas', 0xb8a87c),
    # 사람
    ('skin', 0xf0c6a0), ('cheek', 0xeea290), ('hair', 0x2a221c), ('hair_g', 0xbab6ae), ('ink', 0x1e1814), ('lip', 0xb8705e), ('beard', 0xeeeae2),
    ('cloth_w', 0xf5f3ed), ('cloth_s', 0xd6dde9),
    ('khaki', 0xb2a46c), ('khaki_d', 0x928654), ('khaki_l', 0xcabc88), ('puttee', 0x9e9266), ('boot', 0x4e3828), ('leather', 0x6e4c32),
    ('brim', 0x4c4232), ('brass', 0xcaa242), ('gunmetal', 0x2e3034), ('stock', 0x7e5636), ('steel', 0xa4a8ae),
    ('puttee_g', 0x908e7e), ('gat', 0x1c1a1a), ('daeng', 0xcc3c3c),
    ('tint_shirt', 0xc6c4b8), ('tint_pants', 0x9e9c90), ('tint_cap', 0x8c8c7e), ('tint_bundle', 0x58729e), ('tint_kid', 0xecd8a2), ('tint_flag', 0xcc3a2c)]
for _n, _c in PAL:
    mat(_n, _c)


# ═════════ 도구(make_cheongsan2.py 의 것을 옮김) ═════════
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


# ═════════ 1 나무(여름 잎) ═════════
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


def birch(name, trunks, seed, R=(1.7, 1.7, 2.5), n=12, zc=None):
    b = B()
    rr = random.Random(seed)
    cps = []
    for h, r0, lean, bow, base in trunks:
        P = trunk(b, h, r0, 'birch', seg=8, lean=lean, bow=bow, base=base)
        Rz = lambda z, r0=r0, h=h: r0 * (1.0 - 0.72 * z / h)
        b.lathe([(r0 * 1.28, 0.0), (r0 * 1.12, 0.55)], (P(0).x, P(0).y, 0), 'birch_d', seg=8, cap=False, jit=0.06)   # 밑동의 거친 검은 껍질
        for i in range(9):   # 가로 검은 껍질눈
            z = 1.0 + i * (h * 0.62 - 1.0) / 8 + rr.random() * 0.25
            a = rr.random() * 6.28
            p = P(z) + Vector((math.cos(a), math.sin(a), 0)) * Rz(z) * 0.96
            b.box((0.05 + Rz(z) * 0.8, 0.03, 0.03), tuple(p), 'birch_d', rot=(0, 0, a + math.pi / 2), jit=0)
        cps.append((P, h))
    P0, h0 = cps[0]
    c = zc or (P0(h0 * 0.7).x, P0(h0 * 0.7).y, h0 * 0.7)
    if len(cps) > 1:
        c = ((cps[0][0](cps[0][1] * 0.72) + cps[1][0](cps[1][1] * 0.72)) / 2)[:]
    pts = crown(b, c, R, n, 0.62, 0.95, ('leaf_y', 'leaf_l', 'leaf'), seed, sub=2, sc=(1, 1, 0.86))
    for i, (p, r) in enumerate(pts[:7]):   # 흰 가지가 잎 사이로
        P, h = cps[i % len(cps)]
        z = min(h * 0.9, max(h * 0.42, p.z - 1.0))
        limb(b, tuple(P(z)), tuple(p), 0.06, 0.02, 'birch', seg=4, cap=False, jit=0.03)
    return b


fin(birch('bo_birch', [(10.0, 0.18, (0.02, 0.01), (0.12, 0.04), (0, 0))], 3), 'bo_birch', shade=(0.74, 1.06), note='자작나무 · 하얀 줄기 · 연두 잎')
fin(birch('bo_birch_b', [(9.0, 0.15, (0.07, 0.02), (0.1, 0.0), (0.12, 0.0)), (8.2, 0.13, (-0.08, -0.03), (-0.1, 0.05), (-0.12, 0.04))], 8, R=(2.1, 1.8, 2.3), n=12),
    'bo_birch_b', shade=(0.74, 1.06), note='자작나무 두 줄기')


def larch():
    b = B()
    rr = random.Random(21)
    H = 11.0
    b.lathe([(0.27, 0.0), (0.21, 0.7), (0.16, H * 0.4), (0.08, H * 0.8), (0.02, H)], (0, 0, 0), 'bark', seg=7, jit=0.05)
    n = 9
    SEG = 10
    for i in range(n):
        k = i / (n - 1)
        z0 = 2.1 + (H - 3.1) * k
        rad = 2.05 * (1 - k) ** 0.85 + 0.35
        hh = 1.35 - 0.45 * k
        zb = -hh * 0.15

        def f(v, zb=zb, rad=rad):
            if abs(v.z - zb) < 1e-5:
                ia = round(math.atan2(v.y, v.x) / (2 * math.pi / SEG)) % SEG
                if ia % 2:
                    return Vector((v.x * 0.86, v.y * 0.86, v.z - 0.32))
            return v
        ox, oy = (rr.random() - 0.5) * 0.25, (rr.random() - 0.5) * 0.25
        b.lathe([(rad, zb), (rad * 0.62, hh * 0.32), (rad * 0.2, hh * 0.78), (0.04, hh)], (ox, oy, z0), 'larch' if i % 2 == 0 else 'larch_d', seg=SEG, rot=(0, 0, rr.random() * 3), f=f, jit=0.08)
        if i < n - 2:
            for j in range(2):
                a = rr.random() * 6.28
                blob(b, (math.cos(a) * rad * 0.7, math.sin(a) * rad * 0.7, z0 + 0.05), rad * 0.32, 'larch_d' if j else 'larch', sub=1, sc=(1.3, 1.3, 0.6), seed=200 + i * 3 + j)
    b.cone(0.18, 0.01, 1.0, (0, 0, H + 0.2), 'larch', seg=6, jit=0.05)
    return b


fin(larch(), 'bo_larch', shade=(0.68, 1.08), note='잎갈나무 · 여름 연초록 원뿔')


def pine():
    b = B()
    H = 11.5
    P = trunk(b, H, 0.36, 'pine_bark', seg=8, lean=(0.08, 0.02), bow=(0.7, 0.15), rings=[(0.46, 0.0), (0.36, 0.6), (0.3, 3.5), (0.22, 7.5), (0.1, H)])
    b.lathe([(0.47, 0.0), (0.4, 0.6), (0.34, 2.6)], (P(0).x, P(0).y, 0), 'pine_bark_d', seg=8, cap=False, jit=0.06, f=lambda v: Vector((v.x + 0.08 * v.z + 0.7 * math.sin(math.pi * v.z / H), v.y + 0.02 * v.z + 0.15 * math.sin(math.pi * v.z / H), v.z)))
    for a in (0.4, 2.5, 4.4):
        limb(b, (math.cos(a) * 0.3, math.sin(a) * 0.3, 0.35), (math.cos(a) * 0.9, math.sin(a) * 0.9, -0.05), 0.2, 0.06, 'pine_bark_d', seg=4, cap=False, jit=0.06)
    CL = []
    for z, a, ln, up, R in ((6.6, 0.3, 2.9, 0.3, 1.7), (7.6, 2.6, 2.7, 0.35, 1.6), (8.5, 4.5, 2.4, 0.4, 1.5), (9.4, 1.4, 2.2, 0.45, 1.45), (10.2, 3.6, 1.8, 0.5, 1.3), (6.9, 5.4, 2.2, 0.25, 1.3)):
        p0 = P(z)
        d = Vector((math.cos(a), math.sin(a), up)).normalized()
        p1 = p0 + d * ln
        limb(b, tuple(p0), tuple(p1), 0.14, 0.06, 'pine_bark', seg=5, cap=False, jit=0.04)
        CL.append((p1, R))
    CL.append((P(H) + Vector((0, 0, 0.1)), 1.7))
    CL.append((P(H * 0.85) + Vector((-0.9, 0.7, 0.2)), 1.2))
    for i, (p, R) in enumerate(CL):
        m = 'pine_l' if p.z > 9.6 else 'pine' if i % 2 == 0 else 'pine_d'
        blob(b, p, R, m, sc=(1.3, 1.15, 0.46), seed=270 + i, sub=2, flat=0.25)
    return b


fin(pine(), 'bo_pine', shade=(0.66, 1.08), note='적송 · 붉은 굽은 줄기 · 납작한 솔잎 구름')


def oak():
    b = B()
    P = trunk(b, 4.6, 0.42, 'oak_bark', seg=9, lean=(0.03, 0.0), bow=(0.12, 0.05), rings=[(0.6, 0.0), (0.44, 0.6), (0.38, 2.0), (0.34, 3.6), (0.3, 4.6)])
    for a in (0.3, 1.9, 3.5, 5.0):
        limb(b, (math.cos(a) * 0.35, math.sin(a) * 0.35, 0.45), (math.cos(a) * 1.0, math.sin(a) * 1.0, -0.05), 0.24, 0.07, 'oak_bark', seg=4, cap=False, jit=0.06)
    top = P(4.4)
    for a, ln, up in ((0.5, 2.6, 0.8), (2.6, 2.4, 0.9), (4.4, 2.5, 0.75)):
        d = Vector((math.cos(a) * math.sin(up), math.sin(a) * math.sin(up), math.cos(up)))
        p1 = top + d * ln
        limb(b, tuple(top), tuple(p1), 0.24, 0.1, 'oak_bark', seg=6, cap=False, jit=0.04)
        limb(b, tuple(p1), tuple(p1 + Vector((d.x * 0.8, d.y * 0.8, 1.1))), 0.1, 0.04, 'oak_bark', seg=4, cap=False, jit=0.04)
    crown(b, (0.2, 0.0, 6.9), (3.3, 3.1, 2.4), 13, 1.05, 1.5, ('oak_l', 'oak', 'oak_d'), 41, sub=2, sc=(1, 1, 0.8))
    return b


fin(oak(), 'bo_oak', shade=(0.68, 1.06), note='신갈나무 · 굵은 줄기 · 넓고 둥근 짙은 잎')


# 먼 거리용 낮은 나무(세모 ≈ 50~70) — 키·잎 크기는 자세한 나무와 같다
def lo_tree(name, trunk_m, h, r0, blobs, cones=None):
    b = B()
    b.cone(r0, r0 * 0.3, h, (0, 0, h / 2), trunk_m, seg=4, cap=False, jit=0.04)
    for (c, r, m, sc) in blobs:
        blob(b, c, r, m, sub=1, sc=sc, seed=int(c[2] * 10), k=0.1)
    for (z, r, hh, m) in (cones or []):
        b.cone(r, r * 0.12, hh, (0, 0, z), m, seg=6, cap=False, jit=0.06)
    return b


fin(lo_tree('bo_birch_lo', 'birch', 8.6, 0.17, [((0.6, 0.2, 6.1), 1.8, 'leaf_l', (1, 1, 1.2)), ((-0.6, -0.25, 6.7), 1.7, 'leaf', (1, 1, 1.2)), ((0.0, 0.1, 8.3), 1.5, 'leaf_y', (1, 1, 1.05))]), 'bo_birch_lo', smooth=50, shade=(0.74, 1.06), note='bo_birch · bo_birch_b 먼 거리용')
fin(lo_tree('bo_larch_lo', 'bark', 10.5, 0.24, [], [(3.6, 2.1, 3.2, 'larch_d'), (6.2, 1.55, 3.0, 'larch'), (8.7, 0.95, 3.0, 'larch')]), 'bo_larch_lo', smooth=50, shade=(0.68, 1.08), note='bo_larch 먼 거리용')
fin(lo_tree('bo_pine_lo', 'pine_bark', 10.0, 0.3, [((0.9, 0.2, 8.4), 2.2, 'pine', (1.3, 1.15, 0.5)), ((0.6, 0.0, 10.4), 1.7, 'pine_l', (1.2, 1.1, 0.5))]), 'bo_pine_lo', smooth=50, shade=(0.66, 1.08), note='bo_pine 먼 거리용')
fin(lo_tree('bo_oak_lo', 'oak_bark', 5.8, 0.38, [((0.2, 0.0, 6.6), 3.0, 'oak', (1.1, 1.05, 0.72)), ((-0.6, 0.4, 7.9), 2.0, 'oak_l', (1, 1, 0.75)), ((1.2, -0.5, 6.0), 1.8, 'oak_d', (1, 1, 0.75))]), 'bo_oak_lo', smooth=50, shade=(0.68, 1.06), note='bo_oak 먼 거리용')


# ═════════ 2 떨기·풀·꽃 ═════════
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


b = B()
for i, (c, r, m) in enumerate([((0, 0, 0.62), 0.72, 'leaf'), ((0.62, 0.15, 0.5), 0.55, 'leaf_l'), ((-0.6, 0.1, 0.48), 0.58, 'leaf_d'), ((0.1, 0.5, 0.45), 0.5, 'leaf'), ((0.05, -0.45, 0.42), 0.48, 'leaf_l')]):
    blob(b, c, r, m, sc=(1.05, 1.0, 0.85), seed=60 + i, sub=2, flat=0.6)
for a in (0.3, 2.4, 4.3):
    limb(b, (0, 0, 0), (math.cos(a) * 0.4, math.sin(a) * 0.4, 0.5), 0.04, 0.02, 'twig', seg=4, cap=False)
fin(b, 'bo_bush', shade=(0.72, 1.06), note='둥근 떨기')

b = B()
rr = random.Random(70)
for i, (c, r, m) in enumerate([((0, 0, 0.72), 0.75, 'leaf_l'), ((0.7, 0.1, 0.55), 0.6, 'leaf'), ((-0.72, 0.15, 0.6), 0.6, 'leaf_l'), ((0.2, 0.55, 0.5), 0.5, 'leaf_d'), ((-0.25, -0.5, 0.5), 0.5, 'leaf')]):
    blob(b, c, r, m, sc=(1.1, 1.0, 0.8), seed=72 + i, sub=2, flat=0.6)
for i in range(12):   # 찔레꽃(흰 다섯 잎)
    a = rr.random() * 6.28
    up = rr.uniform(0.15, 0.9)
    cc = Vector((0, 0, 0.62)) + Vector((math.cos(a) * math.cos(up) * 1.05, math.sin(a) * math.cos(up) * 0.95, math.sin(up) * 0.75))
    nn = (cc - Vector((0, 0, 0.45))).normalized()
    rx, ry = math.atan2(math.hypot(nn.x, nn.y), nn.z), math.atan2(nn.y, nn.x)

    b.cone(0.08, 0.03, 0.02, tuple(cc), 'fl_w', seg=5, rot=(0, rx, ry), jit=0)
    b.cone(0.025, 0.005, 0.02, tuple(cc + nn * 0.015), 'fl_y', seg=3, rot=(0, rx, ry), jit=0)
fin(b, 'bo_bush_b', shade=(0.72, 1.06), note='찔레 떨기 · 흰 꽃')

b = B()
blob(b, (0, 0, 0.6), 0.85, 'leaf', sub=1, sc=(1.2, 1.1, 0.8), seed=81, flat=0.6)
blob(b, (0.3, 0.1, 0.95), 0.5, 'leaf_l', sub=1, sc=(1, 1, 0.8), seed=82)
fin(b, 'bo_bush_lo', smooth=0, shade=(0.72, 1.06), note='bo_bush · bo_bush_b 먼 거리용(덧붙임)')


def frond(b, base, a, L, w, droop, m, seed):
    """고사리 잎: 축을 따라 톱니(작은 잎) 번갈아."""
    d = Vector((math.cos(a), math.sin(a), 0))
    side = Vector((-math.sin(a), math.cos(a), 0))
    base = Vector(base)
    N = 10

    def fn(u, v):
        i = round(u * N)
        p = base + d * (L * u * 0.72) + Vector((0, 0, L * (1.6 * u - droop * u * u)))
        ww = w * math.sin(math.pi * min(1.0, u * 1.05 + 0.04)) * (1.0 if i % 2 == 0 else 0.5)
        return tuple(p + side * (v - 0.5) * 2 * ww)
    b.grid(N, 1, fn, m, jit=0.06)


b = B()
rr = random.Random(90)
for i in range(9):
    a = i * 2 * math.pi / 9 + rr.uniform(-0.2, 0.2)
    frond(b, (math.cos(a) * 0.05, math.sin(a) * 0.05, 0.0), a, rr.uniform(0.6, 0.85), 0.12, rr.uniform(1.0, 1.3), 'fern' if i % 2 else 'fern_d', 90 + i)
b.ball(0.06, (0, 0, 0.02), 'fern_d', sub=1, scale=(1, 1, 0.6))
fin(b, 'bo_fern', shade=(0.7, 1.08), under=0.1, note='고사리 포기')

b = B()
tuft(b, 18, 0.18, 0.55, ('grass', 'grass_d', 'grass', 'grass_y'), 101)
fin(b, 'bo_grass', shade=(0.66, 1.1), under=0.1, note='풀 한 포기')

b = B()
for i, a in enumerate((0.2, 1.25, 2.3)):
    blade(b, (0, 0, 0), a, 0.5, 0.36, 0.3, 'grass' if i % 2 == 0 else 'grass_d', curl=0.2)
fin(b, 'bo_grass_lo', smooth=0, shade=(0.66, 1.1), under=0.1, note='bo_grass 먼 거리용(덧붙임)')

# 들꽃 포기: 풀 + 개망초(흰) · 마타리(노랑) · 도라지(보라) · 나리(주황) · 패랭이(분홍)
b = B()
tuft(b, 11, 0.2, 0.42, ('grass', 'grass_d', 'grass_y'), 111)
rr = random.Random(112)


def petals(n, k=0.45):
    def f(v):
        ia = round(math.atan2(v.y, v.x) / (2 * math.pi / (2 * n))) % (2 * n)
        s = 1 if ia % 2 == 0 else k
        return Vector((v.x * s, v.y * s, v.z))
    return f


for i, (kind, m) in enumerate([('daisy', 'fl_w'), ('daisy', 'fl_w'), ('bell', 'fl_p'), ('lily', 'fl_o'), ('cl', 'fl_y'), ('daisy', 'fl_pk'), ('bell', 'fl_p'), ('daisy', 'fl_w')]):
    a = i * 0.8 + rr.random()
    d = 0.08 + rr.random() * 0.2
    h = rr.uniform(0.45, 0.72)
    base = Vector((math.cos(a) * d, math.sin(a) * d, 0))
    top = base + Vector((math.cos(a) * 0.08, math.sin(a) * 0.08, h))
    limb(b, tuple(base), tuple(top), 0.008, 0.006, 'grass_d', seg=3, cap=False, jit=0)
    if kind == 'daisy':
        b.lathe([(0.004, 0.0), (0.06, 0.008), (0.004, 0.02)], tuple(top), m, seg=12, f=petals(6), jit=0, rot=(0.25, 0, a))
        b.ball(0.017, tuple(top + Vector((0, 0, 0.018))), 'fl_y', sub=1, jit=0)
    elif kind == 'bell':
        b.lathe([(0.008, -0.03), (0.04, 0.0), (0.055, 0.022)], tuple(top), m, seg=10, cap=False, f=petals(5, 0.7), jit=0)
    elif kind == 'lily':
        b.lathe([(0.008, -0.03), (0.05, 0.01), (0.075, 0.0)], tuple(top), m, seg=12, cap=False, f=petals(6, 0.35), jit=0)
        b.cone(0.005, 0.004, 0.05, tuple(top + Vector((0, 0, 0.01))), 'cattail', seg=3)
    else:
        for k in range(4):
            q = top + Vector((math.cos(k * 1.6) * 0.035, math.sin(k * 1.6) * 0.035, 0.01 * k))
            b.ball(0.025, tuple(q), m, sub=1, scale=(1, 1, 0.6), jit=0)
fin(b, 'bo_flowers', shade=(0.7, 1.06), under=0.1, note='들꽃 포기(흰·노랑·보라·주황·분홍)')

# 부들·갈대(강가)
b = B()
rr = random.Random(120)
for i in range(16):
    a = rr.random() * 6.28
    d = rr.random() * 0.3
    blade(b, (math.cos(a) * d, math.sin(a) * d, 0), a, rr.uniform(1.2, 1.8), 0.07, rr.uniform(0.1, 0.35), 'reed' if i % 3 else 'reed_d', curl=1.2)
for i in range(6):
    a = rr.random() * 6.28
    d = rr.random() * 0.22
    h = rr.uniform(1.4, 1.9)
    base = Vector((math.cos(a) * d, math.sin(a) * d, 0))
    top = base + Vector((math.cos(a) * 0.1, math.sin(a) * 0.1, h))
    limb(b, tuple(base), tuple(top), 0.012, 0.008, 'reed_d', seg=3, cap=False, jit=0)
    q0 = base + (top - base) * 0.82
    limb(b, tuple(q0), tuple(base + (top - base) * 0.96), 0.032, 0.03, 'cattail', seg=6, jit=0.04)
fin(b, 'bo_reed', shade=(0.68, 1.08), under=0.1, note='강가 부들(갈색 이삭)')


# ═════════ 3 바위·벼랑·통나무 ═════════
def rock(b, r, sc, seed, m='rock', sub=2, cuts=6, loc=(0, 0, 0), sink=-0.05):
    """깎인 바위: 울퉁불퉁한 공을 몇 번 평면으로 잘라 면을 낸다."""
    rr = random.Random(seed)
    planes = []
    for _ in range(cuts):
        n = Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-0.2, 1.0))).normalized()
        planes.append((n, rr.uniform(0.6, 0.86) * r))
    tab = {}

    def f(v):
        key = (round(v.x, 3), round(v.y, 3), round(v.z, 3))
        if key not in tab:
            tab[key] = 1 + (rr.random() - 0.5) * 0.24
        v = v * tab[key]
        for n, d in planes:
            e = v.dot(n) - d
            if e > 0:
                v = v - n * e * 0.92
        return v
    v0 = nvt(b)
    n0 = nf(b)
    b.ball(r, (0, 0, 0), m, sub=sub, scale=sc, f=f, jit=0.07)
    drop(b, v0, sink)
    b.bm.verts.ensure_lookup_table()
    for i in range(v0, len(b.bm.verts)):
        b.bm.verts[i].co += Vector(loc)
    return n0


def moss_top(b, n0, lim=0.55, m='moss', seed=1, k=0.0):
    rr = random.Random(seed)
    paint(b, n0, lambda n, c: n.z > lim and mnoise.noise(c * 1.7 + Vector((seed, 0, 0))) > k - 0.35, m)
    paint(b, n0, lambda n, c: abs(n.z) < 0.6 and rr.random() < 0.08, 'lichen')
    paint(b, n0, lambda n, c: abs(n.z) < 0.7 and rr.random() < 0.12, 'rock_l')


b = B()
n0 = rock(b, 1.0, (1.35, 1.0, 0.9), 131, sub=3, cuts=7)
moss_top(b, n0, 0.62, seed=1)
fin(b, 'bo_rock_a', smooth=32, shade=(0.66, 1.08), facejit=0.05, note='큰 바위')

b = B()
n0 = rock(b, 0.75, (1.5, 1.05, 0.48), 132, sub=2, cuts=5)
moss_top(b, n0, 0.75, seed=2, k=0.3)
rock(b, 0.22, (1.2, 1, 0.7), 133, sub=1, cuts=3, loc=(1.0, -0.4, 0))
rock(b, 0.16, (1.2, 1, 0.7), 134, sub=1, cuts=3, loc=(-0.95, 0.5, 0))
fin(b, 'bo_rock_b', smooth=32, shade=(0.66, 1.08), facejit=0.05, note='납작 바위 + 잔돌 둘')

b = B()
n0 = rock(b, 0.7, (1.15, 1.0, 0.95), 135, sub=2, cuts=6)
paint(b, n0, lambda n, c: n.z > 0.15 or (n.y > 0.3 and c.z > 0.25), 'moss')
paint(b, n0, lambda n, c: n.z > 0.75, 'moss_d')
frond(b, (0.65, -0.4, 0.0), -0.6, 0.55, 0.1, 0.9, 'fern', 1)
frond(b, (0.62, -0.32, 0.0), 0.2, 0.5, 0.1, 0.9, 'fern_d', 2)
frond(b, (-0.7, -0.25, 0.0), 3.6, 0.5, 0.1, 0.9, 'fern', 3)
tuft(b, 7, 0.12, 0.35, ('grass', 'grass_d'), 136, c=(0.2, 0.75, 0))
fin(b, 'bo_rock_c', smooth=32, shade=(0.66, 1.08), facejit=0.04, note='이끼 바위 + 고사리')


def cliff():
    """깎아지른 벽(키 ≈ 8 m · 너비 14 m). 뒤(y = +2.5)와 양옆(x = ±7)은 잘라 평평 — 옆으로 이어 붙인다. 앞 = -y."""
    b = B()
    rr = random.Random(140)
    BACK = 2.5
    # 네 켜(지층)로 쌓인 넓적한 바위판 — 켜마다 갈라진 자리를 엇갈리게, 위로 갈수록 뒤로 물러남
    blocks = []
    for row, (z0, z1, yf, cuts) in enumerate(((0.0, 2.3, -2.3, (-2.6, 2.2)), (2.0, 4.3, -1.7, (-4.4, 0.3, 4.1)),
                                               (4.0, 6.2, -1.1, (-1.6, 3.0)), (5.9, 8.1, -0.5, (-4.0, 0.8, 4.4)))):
        xs = [-7.0] + list(cuts) + [7.0]
        for x0, x1 in zip(xs, xs[1:]):
            blocks.append((x0, x1, z0 + rr.uniform(-0.15, 0.1), z1 + rr.uniform(-0.2, 0.15), yf + rr.uniform(-0.3, 0.3)))
    S = []
    n0 = nf(b)
    for i, (x0, x1, z0, z1, yf) in enumerate(blocks):
        cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
        hx = (x1 - x0) / 2 * (1.5 if (x0 <= -7 or x1 >= 7) else 1.18)
        hz = (z1 - z0) / 2 * 1.32
        tilt = rr.uniform(-0.12, 0.12)
        sy = (BACK - yf) * 0.75
        cy = yf + sy
        S.append((cx, cy, cz, hx, sy, hz))
        tab = {}

        def f(v, cx=cx, cy=cy, cz=cz, hx=hx, sy=sy, hz=hz, tab=tab, tilt=tilt, x0=x0, x1=x1):
            key = (round(v.x, 3), round(v.y, 3), round(v.z, 3))
            if key not in tab:
                tab[key] = 1 + (rr.random() - 0.5) * 0.26
            k = tab[key]
            p = Vector((cx + v.x * hx * k, cy + v.y * sy * k, cz + v.z * hz * k))
            # 평면으로 잘라 바위 덩이를 각지게: 앞(세운 면 · 위로 갈수록 살짝 뒤로) · 위(턱) · 옆
            p.y = min(BACK, max(p.y, cy - sy + 0.6 + 0.12 * (p.z - cz) + tilt * (p.x - cx) + (k - 1) * 0.3))
            p.z = min(p.z, cz + hz * 0.72 + (k - 1) * 0.25)
            if -7 < x0 and x1 < 7:
                p.x = max(cx - hx * 0.86, min(cx + hx * 0.86, p.x))
            p.x = max(-7.0, min(7.0, p.x))
            p.z = max(-0.3, p.z)
            return p
        b.ball(1.0, (0, 0, 0), 'rock', sub=2, tone=0.92 + rr.random() * 0.12, jit=0.07, f=f)
    paint(b, n0, lambda n, c: n.z > 0.62 and c.z > 0.6, 'moss')
    paint(b, n0, lambda n, c: n.z > 0.8 and c.z > 0.6 and rr.random() < 0.5, 'grass')
    paint(b, n0, lambda n, c: abs(n.z) < 0.5 and n.y < -0.2 and mnoise.noise(Vector((c.x * 0.12, 0, c.z * 1.3))) > 0.2, 'rock_d')   # 가로 결(지층)
    paint(b, n0, lambda n, c: abs(n.z) < 0.5 and n.y < -0.3 and rr.random() < 0.1, 'rock_l')
    paint(b, n0, lambda n, c: abs(n.z) < 0.5 and rr.random() < 0.05, 'lichen')

    def top(x, y):
        best = None
        for cx, cy, cz, hx, sy, hz in S:
            q = 1 - ((x - cx) / hx) ** 2 - ((y - cy) / sy) ** 2
            if q > 0 and y > cy - sy + 0.5:   # 앞 평면으로 잘린 자리는 빼고
                z = min(cz + hz * math.sqrt(q), cz + hz * 0.72)
                best = z if best is None else max(best, z)
        return (best or 0.0) - 0.12
    for tx, ty, n in ((-5.2, -0.9, 6), (-0.8, -0.5, 5), (3.2, -0.9, 6), (5.6, 0.4, 5), (-2.2, 1.2, 5), (1.0, 1.4, 4)):
        tuft(b, n, 0.35, 0.55, ('grass', 'grass_d', 'grass_y'), int(tx * 10 + 500), c=(tx, ty, top(tx, ty)))
    for i, (tx, ty, r) in enumerate(((-4.5, -1.4, 0.55), (2.6, -1.6, 0.6), (5.0, -0.6, 0.5), (-1.6, -0.6, 0.5))):
        blob(b, (tx, ty, top(tx, ty) + r * 0.4), r, 'leaf' if i % 2 else 'leaf_d', sub=1, sc=(1.2, 1, 0.8), seed=150 + i)
    # 꼭대기 어린 소나무 하나
    tx, ty = -4.2, 0.6
    tz = top(tx, ty) - 0.05
    limb(b, (tx, ty, tz - 0.2), (tx + 0.3, ty, tz + 2.2), 0.1, 0.05, 'pine_bark', seg=5, cap=False)
    blob(b, (tx + 0.35, ty, tz + 2.2), 0.8, 'pine', sub=1, sc=(1.3, 1.1, 0.5), seed=160)
    blob(b, (tx + 0.1, ty - 0.2, tz + 1.4), 0.65, 'pine_d', sub=1, sc=(1.3, 1.1, 0.5), seed=161)
    return b


fin(cliff(), 'bo_cliff', smooth=30, shade=(0.62, 1.1), under=0.3, facejit=0.05, note='바위 벼랑 판(뒤·옆 평평, 옆으로 이어 붙임)')

b = B()
n0 = nf(b)
limb(b, (-2.1, 0.0, 0.24), (2.0, 0.1, 0.19), 0.26, 0.19, 'log', seg=9, hint=(0, 0, 1), jit=0.05)
paint(b, n0, lambda n, c: abs(n.x) > 0.9, 'log_end')
paint(b, n0, lambda n, c: n.z > 0.55 and mnoise.noise(c * 2.0) > -0.2, 'moss')
for p0, p1 in (((-1.2, 0.05, 0.4), (-1.0, -0.35, 0.85)), ((0.6, 0.08, 0.35), (0.9, 0.45, 0.75)), ((1.4, 0.05, 0.25), (1.6, -0.5, 0.3))):
    n1 = nf(b)
    limb(b, p0, p1, 0.075, 0.05, 'log_d', seg=5, jit=0.05)
for i, (x, a) in enumerate(((-0.5, -1.4), (0.2, -1.6), (1.1, 1.3))):   # 나무 버섯
    y = -0.24 if a < 0 else 0.22
    b.cone(0.13, 0.04, 0.05, (x, y, 0.28 + 0.04 * i), 'fungus', seg=8, scale=(1, 0.6, 1), jit=0.04)
b.cone(0.27, 0.27, 0.06, (-2.12, 0.0, 0.24), 'log_end', seg=9, rot=(0, math.pi / 2, 0), jit=0)
frond(b, (0.3, -0.35, 0.0), -1.4, 0.5, 0.1, 0.9, 'fern', 4)
frond(b, (0.4, -0.3, 0.0), -0.5, 0.45, 0.09, 0.9, 'fern_d', 5)
tuft(b, 6, 0.15, 0.4, ('grass', 'grass_y'), 171, c=(-1.4, 0.4, 0))
fin(b, 'bo_log', shade=(0.7, 1.06), note='쓰러진 통나무 · 이끼 · 버섯')


def mountain(name, R, Ry, peaks, seed, nx=18, ny=10):
    rr = random.Random(seed)
    xs = [-R + 2 * R * i / nx for i in range(nx + 1)]
    ys = [-Ry + 2 * Ry * j / ny for j in range(ny + 1)]
    pk = set()
    for px, py, ph, pw in peaks:
        i = min(range(1, nx), key=lambda i: abs(xs[i] - px))
        j = min(range(1, ny), key=lambda j: abs(ys[j] - py))
        xs[i], ys[j] = px, py
        pk.add((i, j))

    def raw(x, y):
        s = sum((ph * max(0.0, 1 - math.hypot(x - px, y - py) / pw) ** 1.1) ** 4 for px, py, ph, pw in peaks) ** 0.25
        e = 1 - (x / R) ** 2 - (y / Ry) ** 2
        if e <= 0:
            return None, 0
        return s * min(1.0, e * 2.4) ** 0.55, e

    Hm = max(p[2] for p in peaks)
    t = bmesh.new()
    V = {}
    for i in range(nx + 1):
        for j in range(ny + 1):
            x, y = xs[i], ys[j]
            if (i, j) not in pk and 0 < i < nx and 0 < j < ny:
                x += (rr.random() - 0.5) * 0.45 * (2 * R / nx)
                y += (rr.random() - 0.5) * 0.45 * (2 * Ry / ny)
            h, e = raw(x, y)
            if h is None:
                z = -3.0
            else:
                fr = h / Hm
                h *= 1 - 0.16 * (0.5 + 0.5 * math.sin(0.13 * x + 0.9 * math.sin(0.05 * y + seed))) * (1 - fr) * min(1.0, fr * 4)
                if (i, j) not in pk:
                    h *= 1 + (rr.random() - 0.5) * 0.1
                z = max(-3.0, h - 3.0 * (1 - min(1.0, e * 6)))
            V[(i, j)] = t.verts.new((x, y, z))
    for i in range(nx):
        for j in range(ny):
            q = [V[(i, j)], V[(i + 1, j)], V[(i + 1, j + 1)], V[(i, j + 1)]]
            if all(v.co.z < 0 for v in q):
                continue
            t.faces.new(q)
    b = B()
    n0 = nf(b)
    b._take(t, 'mt_forest', jit=0.06)
    b.bm.normal_update()
    b.bm.faces.ensure_lookup_table()
    mi = {k: b._mi(k) for k in ('mt_forest', 'mt_forest_d', 'mt_meadow', 'mt_rock')}
    for k in range(n0, len(b.bm.faces)):
        fc = b.bm.faces[k]
        c = fc.calc_center_median()
        fr = c.z / Hm
        steep = fc.normal.z < 0.62
        if steep and fr > 0.5 or fr > 0.93:
            fc.material_index = mi['mt_rock']
        elif fr > 0.74 + 0.06 * math.sin(0.08 * c.x + seed):
            fc.material_index = mi['mt_meadow']
        elif fr < 0.22 or rr.random() < 0.38:
            fc.material_index = mi['mt_forest_d']
    return b


fin(mountain('bo_mount', 60, 36, [(2, -2, 62, 50), (-34, 6, 44, 34), (32, 8, 50, 38)], 3), 'bo_mount', smooth=0, shade=(0.7, 1.08), under=0.3, facejit=0.08, ao=6.0, note='먼 산(봉우리 셋) · 여름 숲')
fin(mountain('bo_mount_b', 60, 40, [(-8, 0, 78, 56), (26, 10, 46, 36), (-38, -6, 30, 30)], 7), 'bo_mount_b', smooth=0, shade=(0.7, 1.08), under=0.3, facejit=0.08, ao=6.0, note='먼 산(높은 봉우리 하나) · 덧붙임')


# ═════════ 4 초가(둥근 우진각 이엉지붕) ═════════
def roof_pt(t, u, P):
    a = P['A1'] + (P['A0'] - P['A1']) * (1 - t) ** 0.85
    c = P['C1'] + (P['C0'] - P['C1']) * (1 - t)
    z = P['zE'] + (P['zR'] - P['zE']) * (1 - (1 - t) ** 1.7)
    th = u * 2 * math.pi
    cs, sn = math.cos(th), math.sin(th)
    e = 2.0 / P['p']
    return Vector((P['cx'] + a * math.copysign(abs(cs) ** e, cs), P['cy'] + c * math.copysign(abs(sn) ** e, sn), z))


def roof_n(t, u, P):
    du, dt = 0.004, 0.01
    a = roof_pt(t, u + du, P) - roof_pt(t, u - du, P)
    c = roof_pt(min(1, t + dt), u, P) - roof_pt(max(0, t - dt), u, P)
    n = a.cross(c).normalized()
    out = roof_pt(t, u, P) - Vector((P['cx'], P['cy'], P['zE'] - 1.0))
    return n if n.dot(out) > 0 else -n


def thatch_roof(b, W, D, zE, zR, over=0.6, NU=32, cx=0.0, cy=0.0, seed=1, ropes=True, th=0.24):
    """둥근 초가지붕(이엉 + 새끼줄 그물 + 용마름). W·D = 벽 바깥 크기, zE = 처마 높이, zR = 용마루 높이."""
    A0, C0 = W / 2 + over, D / 2 + over
    P = dict(A0=A0, C0=C0, A1=max(0.35, A0 - C0 * 1.08), C1=0.12, zE=zE, zR=zR, p=4.5, cx=cx, cy=cy)
    S = dict(P, A0=W / 2 + over * 0.4, C0=D / 2 + over * 0.4, zE=zE - th + 0.14, zR=zE - th + 0.14)
    TS = [0.0, 0.17, 0.34, 0.52, 0.7, 0.86, 1.0]
    rr = random.Random(seed)
    t = bmesh.new()
    rings = []
    # 처마 밑(벽 쪽) → 처마 끝 아랫단(삐죽한 짚 끝) → 지붕 단들
    rings.append([t.verts.new(roof_pt(0, i / NU, S)) for i in range(NU)])
    rings.append([t.verts.new(roof_pt(0, i / NU, P) + Vector((0, 0, -th - (0.06 if i % 2 else 0.0)))) for i in range(NU)])
    for tt in TS:
        rings.append([t.verts.new(roof_pt(tt, i / NU, P) + (roof_n(tt, i / NU, P) * rr.uniform(-0.02, 0.03) if 0 < tt < 1 else Vector())) for i in range(NU)])
    faces = []
    for ri in range(len(rings) - 1):
        for i in range(NU):
            j = (i + 1) % NU
            faces.append((ri, i, t.faces.new((rings[ri][i], rings[ri][j], rings[ri + 1][j], rings[ri + 1][i]))))
    t.faces.new(rings[-1])
    me = bpy.data.meshes.new('tmp')
    t.to_mesh(me)
    t.free()
    n0 = nf(b)
    b.bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    b.bm.faces.ensure_lookup_table()
    col = [rr.random() for _ in range(NU)]
    mis = {k: b._mi(k) for k in ('thatch', 'thatch_l', 'thatch_d', 'thatch_old')}
    for k, (ri, i, _) in enumerate(faces):
        fc = b.bm.faces[n0 + k]
        if ri <= 1:
            m = 'thatch_d'
        else:
            q = col[i]   # 세로 줄(이엉 한 단씩)만 — 얼룩 조각은 없앰
            m = 'thatch_l' if q > 0.74 else 'thatch_d' if q < 0.1 else 'thatch'
        fc.material_index = mis[m]
        fc[b.tone] = 1.0
        fc[b.jit] = 0.08
    fc = b.bm.faces[n0 + len(faces)]
    fc.material_index = mis['thatch_d']
    fc[b.tone] = 1.0
    fc[b.jit] = 0.05
    bmesh.ops.recalc_face_normals(b.bm, faces=[b.bm.faces[i] for i in range(n0, len(b.bm.faces))])
    if ropes:
        for tt in (0.28, 0.62):   # 가로 새끼줄(빙 둘러)
            us = [i / NU for i in range(NU + 1)]
            ribbon(b, [roof_pt(tt, u, P) for u in us], [roof_n(tt, u, P) for u in us], 0.05, 'rope', lift=0.035, jit=0.03)
        nm = max(3, int(W / 2.2))
        for side in (-1, 1):   # 세로 새끼줄(앞·뒤 비탈)
            for k in range(nm):
                u = (0.75 if side < 0 else 0.25) + (k - (nm - 1) / 2) * (0.36 / nm)
                ts = [i / 6 for i in range(7)]
                ribbon(b, [roof_pt(x, u, P) for x in ts], [roof_n(x, u, P) for x in ts], 0.05, 'rope', lift=0.04, jit=0.03)
    # 용마름(용마루에 덮는 짚 엮음)
    A1 = P['A1']
    limb(b, (cx - A1 - 0.22, cy, zR + 0.02), (cx + A1 + 0.22, cy, zR + 0.02), 0.17, 0.17, 'thatch_d', seg=6, hint=(0, 0, 1), jit=0.04)
    nch = max(3, int((2 * A1 + 0.44) / 0.34))
    for k in range(nch):
        x = cx - A1 - 0.1 + k * (2 * A1 + 0.2) / max(1, nch - 1)
        b.box((0.09, 0.42, 0.05), (x, cy, zR + 0.17), 'straw_d', rot=(0, 0, 0.55 if k % 2 else -0.55), jit=0.04)
    return P


def frame_walls(b, W, D, z0, Hw, posts, cx=0.0, cy=0.0, wall='mud', post='wood', beam='wood_d', hidden=0.2, sides=True):
    """흙벽 + 드러난 기둥·도리·하인방. Hw = 보이는 벽 높이(위로 hidden 만큼 지붕 속으로 더 올린다)."""
    b.box((W, D, Hw + hidden), (cx, cy, z0 + (Hw + hidden) / 2), wall, jit=0.05)
    for x in posts:
        for y in (-D / 2, D / 2):
            b.box((0.17, 0.17, Hw + 0.1), (cx + x, cy + y, z0 + (Hw + 0.1) / 2), post, jit=0.04)
    if sides:
        for s in (-1, 1):
            b.box((0.17, 0.17, Hw + 0.1), (cx + s * W / 2, cy, z0 + (Hw + 0.1) / 2), post, jit=0.04)
    for y in (-D / 2, D / 2):
        b.box((W + 0.2, 0.2, 0.15), (cx, cy + y, z0 + Hw - 0.04), beam, jit=0.04)
        b.box((W + 0.06, 0.19, 0.12), (cx, cy + y, z0 + 0.06), beam, jit=0.04)
    for s in (-1, 1):
        b.box((0.2, D + 0.2, 0.15), (cx + s * W / 2, cy, z0 + Hw - 0.04), beam, jit=0.04)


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


def plinth(b, W, D, h=0.32, cx=0.0, cy=0.0, seed=1, back=False):
    """기단: 다진 흙 + 앞·옆을 두른 막돌."""
    rr = random.Random(seed)
    b.box((W, D, h + 0.02), (cx, cy, h / 2 - 0.01), 'soil', jit=0.04)
    edges = [(-1, None), (1, None), (None, -1)] + ([(None, 1)] if back else [])
    for ex, ey in edges:
        if ey is not None:
            n = max(2, int(W / 0.95))
            for i in range(n):
                x = cx - W / 2 + (i + 0.5) * W / n
                b.box((W / n * 0.96, 0.22, h * rr.uniform(0.85, 1.05)), (x, cy + ey * (D / 2 - 0.08), h / 2 - 0.04), 'stone' if i % 3 else 'stone_d', rot=(0, 0, rr.uniform(-0.04, 0.04)), tone=rr.uniform(0.9, 1.08), jit=0.05)
        else:
            n = max(2, int(D / 0.95))
            for i in range(n):
                y = cy - D / 2 + (i + 0.5) * D / n
                b.box((0.22, D / n * 0.96, h * rr.uniform(0.85, 1.05)), (cx + ex * (W / 2 - 0.08), y, h / 2 - 0.04), 'stone' if i % 3 else 'stone_d', tone=rr.uniform(0.9, 1.08), jit=0.05)


def log_chimney(b, x, y, h, duct_to=None):
    """간도 집 옆에 따로 선 통나무 굴뚝 + 아래 흙받침 + 집으로 이어지는 낮은 고래."""
    b.box((0.62, 0.62, 0.5), (x, y, 0.23), 'mud_d', bevel=0.06, jit=0.06)
    b.lathe([(0.22, 0.45), (0.2, h * 0.5), (0.18, h)], (x, y, 0), 'log_d', seg=8, cap=False, jit=0.05, f=lambda v: Vector((v.x + 0.02 * v.z, v.y, v.z)))
    b.lathe([(0.18, h - 0.01), (0.12, h)], (x + 0.02 * h, y, 0), 'dark', seg=8, cap=False, jit=0)
    b.lathe([(0.225, h * 0.35), (0.225, h * 0.35 + 0.06)], (x + 0.007 * h, y, 0), 'rope', seg=8, cap=False, jit=0)
    if duct_to is not None:
        d = duct_to - x
        b.box((abs(d), 0.34, 0.3), (x + d / 2, y, 0.17), 'mud', jit=0.06)


def chogajip(name, W, D, posts, front, back_w=(), side_w=(), zplinth=0.32, Hw=2.0, rise=1.75, over=0.6, chim=(1, 0.6), porch=None, extra=None, seed=1, NU=32, note=''):
    b = B()
    plinth(b, W + 0.9, D + 0.9, zplinth, seed=seed)
    z0 = zplinth
    frame_walls(b, W, D, z0, Hw, posts)
    for kind, x, w, h in front:
        door(b, x, -D / 2, z0 + (0.12 if kind != 'window' else 0.95), w, h, nv=(4 if w > 1.0 else 3), nh=(4 if kind != 'window' else 3), kind=kind)
    for x in back_w:
        door(b, x, D / 2, z0 + 0.95, 0.6, 0.55, nv=3, nh=3, side=1, kind='window')
    for s, y in side_w:
        door(b, s * W / 2, y, z0 + 0.95, 0.6, 0.55, nv=3, nh=3, side=s, axis='y', kind='window')
    if porch:   # 쪽마루
        x0, x1 = porch
        b.box((x1 - x0, 0.6, 0.07), ((x0 + x1) / 2, -D / 2 - 0.36, z0 + 0.3), 'wood_l', jit=0.04)
        for k in range(int((x1 - x0) / 0.3)):
            b.box((0.015, 0.61, 0.075), (x0 + 0.3 * (k + 1), -D / 2 - 0.36, z0 + 0.301), 'wood_d', jit=0)
        for x in (x0 + 0.1, (x0 + x1) / 2, x1 - 0.1):
            b.box((0.1, 0.1, 0.3), (x, -D / 2 - 0.58, z0 + 0.13), 'wood_d', jit=0.03)
    b.box((0.75, 0.45, 0.16), (front[0][1] if porch is None else (porch[0] + porch[1]) / 2, -D / 2 - 0.45 - 0.42, 0.06), 'stone', bevel=0.04, rot=(0, 0, 0.05), jit=0.05)   # 디딤돌
    zE = z0 + Hw + 0.2
    thatch_roof(b, W, D, zE, zE + rise, over=over, NU=NU, seed=seed)
    if chim:
        s, yf = chim
        log_chimney(b, s * (W / 2 + 0.95), yf, zE + rise * 0.55, duct_to=s * (W / 2))
    if extra:
        extra(b, W, D, z0)
    return b


def firewood_row(b, x0, y0, n, rows, along='x', seed=1):
    rr = random.Random(seed)
    for row in range(rows):
        for k in range(n):
            pts = [(-0.08, -0.06), (0.08, -0.06), (0.0, 0.08)] if (k + row) % 2 else [(-0.08, -0.05), (0.07, -0.06), (0.06, 0.05), (-0.06, 0.07)]
            p = (x0 + k * 0.17 + 0.08 * (row % 2), y0, 0.07 + row * 0.14) if along == 'x' else (x0, y0 + k * 0.17 + 0.08 * (row % 2), 0.07 + row * 0.14)
            n1 = nf(b)
            b.prism(pts, 0.52, p, 'wood', rot=(0, rr.random() * 6.28, 0 if along == 'x' else math.pi / 2), tone=rr.uniform(0.88, 1.08), jit=0.05)
            paint(b, n1, (lambda nn, c: abs(nn.y) > 0.9) if along == 'x' else (lambda nn, c: abs(nn.x) > 0.9), 'log_end')


def house_a_extra(b, W, D, z0):
    firewood_row(b, W / 2 + 0.25, -D / 2 + 0.2, 6, 3, along='y', seed=11)
    for k in range(2):   # 디딤돌 위 짚신 한 켤레
        b.box((0.09, 0.22, 0.05), (-1.1 - 0.07 + k * 0.14, -D / 2 - 0.87, 0.165), 'straw', bevel=0.02, rot=(0, 0, 0.1 - k * 0.2), jit=0)


fin(chogajip('bo_house', 7.0, 3.4, posts=(-3.5, -1.17, 1.17, 3.5),
             front=[('door2', 0.0, 1.3, 1.55), ('paper', -2.35, 0.78, 1.5), ('plank', 2.35, 0.85, 1.6)], back_w=(-2.0, 1.2), side_w=((-1, 0.0),),
             porch=(-3.2, 1.0), chim=(1, 0.75), extra=house_a_extra, seed=1),
    'bo_house', smooth=30, shade=(0.78, 1.04), under=0.3, ao=0.9, ao_lo=0.46, note='초가 세 칸(흙벽·기둥·창호지 문·쪽마루·따로 선 통나무 굴뚝)')


def loghouse_b():
    b = B()
    W, D = 5.6, 3.6
    plinth(b, W + 0.7, D + 0.7, 0.22, seed=2, back=True)
    z0 = 0.22
    r = 0.14
    step = 2 * r * 0.9
    NC = 7
    ov = 0.28
    for i in range(NC):
        z = z0 + r + i * step
        for s in (-1, 1):
            n1 = nf(b)
            limb(b, (-W / 2 - ov, s * D / 2, z), (W / 2 + ov, s * D / 2, z), r * 0.96, r, 'log' if (i + (s > 0)) % 2 else 'log_d', seg=6, hint=(0, 0, 1), jit=0.06)
            paint(b, n1, lambda n, c: abs(n.x) > 0.9, 'log_end')
        zz = z + step / 2
        for s in (-1, 1):
            n1 = nf(b)
            limb(b, (s * W / 2, -D / 2 - ov, zz), (s * W / 2, D / 2 + ov, zz), r, r * 0.96, 'log_d' if (i + (s > 0)) % 2 else 'log', seg=6, hint=(0, 0, 1), jit=0.06)
            paint(b, n1, lambda n, c: abs(n.y) > 0.9, 'log_end')
    top = z0 + r + (NC - 1) * step + step / 2 + r
    b.box((W - 0.1, D - 0.1, top - z0 + 0.15), (0, 0, z0 + (top - z0 + 0.15) / 2), 'mud', jit=0.05)
    fy = -D / 2 - r
    door(b, -0.7, fy + 0.07, z0 + 0.05, 0.8, 1.55, nv=3, nh=4)
    for s in (-1, 1):
        b.box((0.12, 0.14, 1.75), (-0.7 + s * 0.48, fy - 0.02, z0 + 0.85), 'wood', jit=0.04)
    b.box((1.1, 0.14, 0.12), (-0.7, fy - 0.02, z0 + 1.7), 'wood', jit=0.04)
    door(b, 1.4, fy + 0.07, z0 + 0.9, 0.6, 0.5, nv=3, nh=3, kind='window')
    door(b, W / 2 + r, 0.4, z0 + 0.9, 0.55, 0.5, nv=3, nh=3, side=1, axis='y', kind='window')
    b.box((0.7, 0.45, 0.15), (-0.7, -D / 2 - 0.62, 0.06), 'stone', bevel=0.04, jit=0.05)
    zE = top + 0.15
    thatch_roof(b, W + 0.3, D + 0.3, zE, zE + 1.55, over=0.55, NU=30, seed=2)
    log_chimney(b, -(W / 2 + 0.9), 0.9, zE + 0.9, duct_to=-W / 2)
    # 처마 밑 걸어 둔 마늘·옥수수 다발
    for x0, m in ((0.35, 'corn'), (2.0, 'straw')):
        limb(b, (x0, -D / 2 - 0.45, zE - 0.15), (x0, -D / 2 - 0.45, zE - 0.75), 0.008, 0.008, 'rope', seg=3)
        for k in range(4):
            a = k * 2.1
            b.cone(0.05, 0.03, 0.15, (x0 + math.cos(a) * 0.04, -D / 2 - 0.45 + math.sin(a) * 0.04, zE - 0.4 - k * 0.12), 'tassel' if m == 'corn' else 'fl_w', seg=4, jit=0.06)
    return b


fin(loghouse_b(), 'bo_house_b', smooth=30, shade=(0.78, 1.04), under=0.3, ao=0.9, ao_lo=0.46, note='귀틀집(통나무 벽 + 흙 메움 + 초가지붕)')


def house_c_extra(b, W, D, z0):
    # 오른쪽 끝 칸은 벽 없이 트인 헛간(뒤만 널벽) — 짚단·장작·바구니
    x0 = W / 2 - 2.4
    b.box((2.3, 0.08, 2.0), (x0 + 1.2, D / 2 - 0.06, z0 + 1.0), 'wood', jit=0.06)
    for i in range(3):
        b.lathe([(0.24, 0.0), (0.27, 0.4), (0.22, 0.9), (0.08, 1.05)], (x0 + 0.5 + i * 0.6, D / 2 - 0.5, z0), 'straw', seg=8, rot=(0, 0, i), jit=0.08)
        b.lathe([(0.272, 0.42), (0.27, 0.48)], (x0 + 0.5 + i * 0.6, D / 2 - 0.5, z0), 'rope', seg=8, cap=False, jit=0)
    firewood_row(b, x0 + 0.3, -0.5, 9, 4, along='x', seed=31)
    b.lathe([(0.16, 0.0), (0.22, 0.25)], (x0 + 1.9, -D / 2 + 0.5, z0), 'basket', seg=9, jit=0.06)


def house_c():
    W, D = 9.6, 4.0
    b = B()
    plinth(b, W + 0.9, D + 0.9, 0.34, seed=3)
    z0 = 0.34
    Hw = 2.05
    xw = W / 2 - 2.4   # 헛간 경계
    b.box((W - 2.4, D, Hw + 0.2), (-1.2, 0, z0 + (Hw + 0.2) / 2), 'mud', jit=0.05)
    for x in (-4.8, -2.6, -0.3, xw, 4.8):
        for y in (-D / 2, D / 2):
            b.box((0.18, 0.18, Hw + 0.1), (x, y, z0 + (Hw + 0.1) / 2), 'wood', jit=0.04)
    b.box((0.18, 0.18, Hw + 0.1), (-4.8, 0, z0 + (Hw + 0.1) / 2), 'wood', jit=0.04)
    for y in (-D / 2, D / 2):
        b.box((W + 0.2, 0.2, 0.15), (0, y, z0 + Hw - 0.04), 'wood_d', jit=0.04)
        b.box((W - 2.36, 0.19, 0.12), (-1.2, y, z0 + 0.06), 'wood_d', jit=0.04)
    for x in (-4.8, 4.8):
        b.box((0.2, D + 0.2, 0.15), (x, 0, z0 + Hw - 0.04), 'wood_d', jit=0.04)
    door(b, -3.7, -D / 2, z0 + 0.12, 0.8, 1.5, kind='paper')
    door(b, -1.45, -D / 2, z0 + 0.12, 1.3, 1.55, nv=4, nh=4, kind='door2')
    door(b, 0.9, -D / 2, z0 + 0.12, 0.85, 1.6, kind='plank')
    door(b, 1.75, -D / 2, z0 + 0.95, 0.5, 0.45, nv=2, nh=3, kind='window')
    for x in (-3.6, -1.2):
        door(b, x, D / 2, z0 + 0.95, 0.6, 0.55, nv=3, nh=3, side=1, kind='window')
    door(b, -W / 2, 0.3, z0 + 0.95, 0.6, 0.55, nv=3, nh=3, side=-1, axis='y', kind='window')
    b.box((3.6, 0.6, 0.07), (-2.6, -D / 2 - 0.36, z0 + 0.3), 'wood_l', jit=0.04)
    for x in (-4.3, -2.6, -0.9):
        b.box((0.1, 0.1, 0.3), (x, -D / 2 - 0.58, z0 + 0.13), 'wood_d', jit=0.03)
    b.box((0.75, 0.45, 0.16), (-1.45, -D / 2 - 0.88, 0.06), 'stone', bevel=0.04, jit=0.05)
    house_c_extra(b, W, D, z0)
    zE = z0 + Hw + 0.2
    thatch_roof(b, W, D, zE, zE + 1.85, over=0.62, NU=36, seed=3)
    log_chimney(b, -(W / 2 + 0.95), 0.8, zE + 1.0, duct_to=-W / 2)
    return b


fin(house_c(), 'bo_house_c', smooth=30, shade=(0.78, 1.04), under=0.3, ao=0.9, ao_lo=0.46, note='큰 초가(방 셋 + 트인 헛간 · 짚단·장작)')


def school():
    W, D = 12.0, 5.4
    b = B()
    plinth(b, W + 1.0, D + 1.0, 0.4, seed=4, back=True)
    z0 = 0.4
    Hw = 2.5
    posts = [-6 + 2.4 * i for i in range(6)]
    frame_walls(b, W, D, z0, Hw, posts, wall='lime')
    for y in (-D / 2, D / 2):   # 아래 널판 벽(징두리)
        for k in range(5):
            x = -6 + 1.2 + 2.4 * k
            b.box((2.22, 0.06, 0.9), (x, y + (0.04 if y > 0 else -0.04), z0 + 0.55), 'wood', jit=0.05)
            for j in (2,):
                b.box((0.015, 0.07, 0.9), (x - 1.11 + 2.22 * j / 4, y + (0.045 if y > 0 else -0.045), z0 + 0.55), 'wood_d', jit=0)
    for s in (-1, 1):
        b.box((0.06, D - 0.2, 0.9), (s * (W / 2 + 0.04), 0, z0 + 0.55), 'wood', jit=0.05)
    door(b, 1.2 - 0.0, -D / 2 - 0.04, z0 + 0.1, 1.6, 1.9, nv=4, nh=5, kind='door2')
    for x in (-4.8, -2.4, 3.6):
        door(b, x, -D / 2 - 0.04, z0 + 1.1, 1.3, 0.95, nv=4, nh=3, kind='window')
    for x in (-3.6, 0.0, 3.6):
        door(b, x, D / 2 + 0.04, z0 + 1.1, 1.3, 0.95, nv=3, nh=2, side=1, kind='window')
    for s in (-1, 1):
        door(b, s * (W / 2 + 0.04), 0.0, z0 + 1.1, 1.1, 0.95, nv=3, nh=3, side=s, axis='y', kind='window')
    b.box((2.6, 0.9, 0.16), (1.2, -D / 2 - 0.95, 0.08), 'stone', bevel=0.04, jit=0.05)   # 넓은 디딤돌
    b.box((2.2, 0.5, 0.14), (1.2, -D / 2 - 0.55, 0.47), 'wood_l', jit=0.04)
    zE = z0 + Hw + 0.22
    thatch_roof(b, W, D, zE, zE + 2.2, over=0.85, NU=34, seed=4)
    # 종대(종 거는 틀) — 앞 왼쪽 마당
    bx, by = -5.0, -D / 2 - 1.9
    for s in (-1, 1):
        limb(b, (bx + s * 0.6, by, 0.0), (bx + s * 0.55, by, 2.9), 0.09, 0.075, 'wood', seg=6, jit=0.04)
        b.box((0.32, 0.32, 0.25), (bx + s * 0.6, by, 0.1), 'stone', bevel=0.04, jit=0.05)
    limb(b, (bx - 0.85, by, 2.75), (bx + 0.85, by, 2.75), 0.08, 0.08, 'wood_d', seg=6, hint=(0, 0, 1), jit=0.04)
    b.prism([(-1.05, 0), (1.05, 0), (0, 0.42)], 0.7, (bx, by, 2.84), 'thatch_d', jit=0.06)
    limb(b, (bx, by, 2.67), (bx, by, 2.5), 0.012, 0.012, 'iron', seg=4)
    b.lathe([(0.2, 2.02), (0.17, 2.1), (0.135, 2.3), (0.11, 2.45), (0.05, 2.52)], (bx, by, 0), 'bell', seg=12, jit=0.03)
    b.lathe([(0.205, 2.02), (0.208, 2.06)], (bx, by, 0), 'bell', seg=12, cap=False, tone=0.8, jit=0)
    limb(b, (bx, by, 2.05), (bx + 0.05, by - 0.05, 1.1), 0.01, 0.01, 'rope', seg=3)
    return b


fin(school(), 'bo_school', smooth=30, shade=(0.78, 1.04), under=0.3, ao=0.9, ao_lo=0.46, note='마을 학교(초가 여섯 칸 · 흰 벽 · 널판 징두리 · 창 열한 · 종대)')


def mill_shed():
    b = B()
    W, D = 3.4, 2.6
    b.cone(1.95, 2.0, 0.06, (0, 0, 0.02), 'mud_d', seg=12, scale=(1, 0.78, 1), jit=0.05)
    for sx in (-1, 1):
        for sy in (-1, 1):
            limb(b, (sx * W / 2, sy * D / 2, 0.0), (sx * W / 2, sy * D / 2, 2.2), 0.08, 0.07, 'wood', seg=6, jit=0.04)
            b.box((0.28, 0.28, 0.16), (sx * W / 2, sy * D / 2, 0.08), 'stone', bevel=0.04, jit=0.05)
        limb(b, (sx * W / 2, -D / 2 - 0.1, 2.15), (sx * W / 2, D / 2 + 0.1, 2.15), 0.07, 0.07, 'wood_d', seg=5, hint=(0, 0, 1))
    for sy in (-1, 1):
        limb(b, (-W / 2 - 0.1, sy * D / 2, 2.2), (W / 2 + 0.1, sy * D / 2, 2.2), 0.07, 0.07, 'wood_d', seg=5, hint=(0, 0, 1))
    thatch_roof(b, W, D, 2.35, 3.55, over=0.5, NU=24, seed=5, ropes=True)
    # 디딜방아: Y 자 방아채 + 받침 + 공이 + 확(돌절구)
    PV = Vector((0.3, 0.0, 0.42))
    for s in (-1, 1):
        b.box((0.12, 0.12, 0.5), (PV.x, s * 0.26, 0.25), 'wood_d', jit=0.04)
    limb(b, (PV.x, -0.32, PV.z), (PV.x, 0.32, PV.z), 0.035, 0.035, 'wood_d', seg=5, hint=(0, 0, 1))
    head = Vector((-1.3, 0.0, 0.62))
    tail = Vector((1.15, 0.0, 0.25))
    limb(b, tuple(head), tuple(PV), 0.09, 0.08, 'wood', seg=6, jit=0.04)
    for s in (-1, 1):
        limb(b, tuple(PV), (tail.x, s * 0.22, tail.z), 0.07, 0.06, 'wood', seg=5, jit=0.04)
    limb(b, (head.x + 0.08, 0, head.z + 0.05), (head.x + 0.08, 0, 0.3), 0.07, 0.06, 'wood_d', seg=6, jit=0.04)
    b.lathe([(0.3, 0.0), (0.33, 0.2), (0.3, 0.3), (0.16, 0.3), (0.12, 0.18)], (head.x + 0.08, 0, 0), 'stone', seg=10, jit=0.05)
    b.cone(0.15, 0.15, 0.02, (head.x + 0.08, 0, 0.21), 'rice', seg=8, jit=0)
    limb(b, (0.9, -0.7, 1.95), (0.9, -0.7, 0.95), 0.012, 0.012, 'rope', seg=3)   # 잡는 줄
    limb(b, (0.75, -0.7, 0.95), (1.05, -0.7, 0.95), 0.025, 0.025, 'wood_d', seg=4, hint=(0, 0, 1))
    b.lathe([(0.14, 0.0), (0.2, 0.22)], (-1.0, 0.75, 0), 'basket', seg=9, jit=0.06)
    b.lathe([(0.2, 0.0), (0.2, 0.02)], (1.1, 0.7, 0), 'straw', seg=9, jit=0.06)
    return b


fin(mill_shed(), 'bo_shed', smooth=30, shade=(0.78, 1.04), under=0.3, ao=0.9, ao_lo=0.46, note='디딜방앗간(기둥 넷 초가 + 디딜방아 · 확)')

# 바자울(싸리 울타리) 4 m — x 축을 따라
b = B()
rr = random.Random(180)
for x in (-1.95, 0.0, 1.95):
    limb(b, (x, 0, -0.05), (x + rr.uniform(-0.04, 0.04), 0, 1.45), 0.055, 0.045, 'wood_d', seg=6, jit=0.05)
for z in (0.42, 1.0):
    limb(b, (-2.05, -0.06, z), (2.05, -0.06, z + 0.03), 0.03, 0.028, 'wood', seg=5, jit=0.05)
for i in range(46):
    x = -1.98 + i * 3.96 / 45 + rr.uniform(-0.02, 0.02)
    h = rr.uniform(1.12, 1.42)
    lx, ly = rr.uniform(-0.08, 0.08), rr.uniform(-0.03, 0.03)
    limb(b, (x, 0.0, -0.03), (x + lx * h, ly, h), 0.018, 0.006, 'twig' if i % 3 else 'wood_l', seg=3, cap=False, jit=0.08)
for z in (0.42, 1.0):
    us = [Vector((-2.0 + 4.0 * k / 16, -0.085, z + 0.015)) for k in range(17)]
    ribbon(b, us, [Vector((0, -1, 0))] * 17, 0.05, 'rope', lift=0.0, jit=0)
fin(b, 'bo_fence', shade=(0.72, 1.06), note='바자울(싸리 울타리) 4 m 한 칸 — x 로 이어 붙임')

# 낟가리(짚 더미)
b = B()
b.lathe([(0.95, 0.0), (1.06, 0.35), (1.0, 1.05), (0.72, 1.62), (0.34, 2.05), (0.1, 2.25)], (0, 0, 0), 'straw', seg=14, jit=0.08, f=wob(0.04, 190))
b.lathe([(0.76, 1.55), (0.58, 1.8), (0.3, 2.1), (0.08, 2.32), (0.01, 2.36)], (0, 0, 0), 'thatch_d', seg=14, jit=0.06, f=wob(0.03, 191))
for z, r in ((0.8, 1.04), (1.35, 0.88)):
    b.lathe([(r + 0.012, z), (r - 0.005, z + 0.06)], (0, 0, 0), 'rope', seg=14, cap=False, jit=0)
b.cone(0.1, 0.02, 0.28, (0, 0, 2.45), 'straw_d', seg=6, jit=0.05)
rr = random.Random(192)
for i in range(18):
    a = i * 2 * math.pi / 18 + rr.random() * 0.15
    blade(b, (math.cos(a) * 0.98, math.sin(a) * 0.98, 0.0), a, rr.uniform(0.35, 0.5), 0.08, 0.6, 'straw' if i % 2 else 'straw_d', curl=0.3)
fin(b, 'bo_stack', shade=(0.72, 1.06), note='낟가리(짚 더미)')


# 두레박 우물(지렛대 방아두레박)
def well():
    b = B()
    n1 = nf(b)
    b.lathe([(0.8, 0.0), (0.82, 0.62), (0.62, 0.66), (0.6, 0.0)], (0, 0, 0), 'stone', seg=14, cap=False, jit=0.06, f=wob(0.02, 200))
    paint(b, n1, lambda n, c: (int((math.atan2(c.y, c.x) + math.pi) / (2 * math.pi) * 14 + (1 if c.z > 0.3 else 0)) % 2) == 0 and abs(n.z) < 0.6, 'stone_d')
    b.cone(0.6, 0.6, 0.02, (0, 0, 0.4), 'water', seg=14, jit=0)
    for k, (ax, c) in enumerate((('x', -0.66), ('x', 0.66), ('y', -0.66), ('y', 0.66))):   # 정(井) 자 틀
        z = 0.72 + (0.12 if ax == 'y' else 0)
        if ax == 'x':
            limb(b, (-0.98, c, z), (0.98, c, z), 0.07, 0.07, 'log', seg=6, hint=(0, 0, 1), jit=0.05)
        else:
            limb(b, (c, -0.98, z), (c, 0.98, z), 0.07, 0.07, 'log_d', seg=6, hint=(0, 0, 1), jit=0.05)
    PX, PY = 1.45, 0.55
    PV = Vector((PX, PY, 2.6))
    limb(b, (PX, PY, -0.05), (PX, PY, 2.45), 0.11, 0.09, 'wood', seg=7, jit=0.04)
    for s in (-1, 1):
        limb(b, (PX, PY, 2.35), (PX + s * 0.12, PY - s * 0.05, 2.75), 0.06, 0.045, 'wood', seg=5, jit=0.04)
    d = Vector((-PX, -PY, 0)).normalized()
    E1 = PV + d * 1.95 + Vector((0, 0, 0.75))
    E2 = PV - d * 1.35 + Vector((0, 0, -0.52))
    limb(b, tuple(E2), tuple(E1), 0.06, 0.035, 'pole', seg=6, jit=0.04)
    v0 = nvt(b)
    rock(b, 0.24, (1.2, 1.0, 0.8), 201, sub=1, cuts=3)
    b.bm.verts.ensure_lookup_table()
    for i in range(v0, len(b.bm.verts)):
        b.bm.verts[i].co += Vector((E2.x, E2.y, E2.z - 0.12))
    b.lathe([(0.07, E2.z - 0.08), (0.07, E2.z + 0.02)], (E2.x, E2.y, 0), 'rope', seg=6, cap=False, jit=0)
    BZ = 1.35
    limb(b, tuple(E1), (E1.x, E1.y, BZ + 0.28), 0.012, 0.012, 'rope', seg=3)
    b.lathe([(0.13, BZ), (0.16, BZ + 0.24)], (E1.x, E1.y, 0), 'wood', seg=9, jit=0.05)
    b.cone(0.13, 0.13, 0.015, (E1.x, E1.y, BZ + 0.007), 'wood_d', seg=9)
    for z in (BZ + 0.04, BZ + 0.19):
        b.lathe([(0.136 + (z - BZ) * 0.12, z), (0.138 + (z - BZ) * 0.12, z + 0.025)], (E1.x, E1.y, 0), 'iron', seg=9, cap=False, jit=0)
    for s in (-1, 1):
        limb(b, (E1.x + s * 0.16, E1.y, BZ + 0.23), (E1.x, E1.y, BZ + 0.32), 0.008, 0.008, 'rope', seg=3)
    # 물동이 둘
    for (x, y, k) in ((-1.05, -0.75, 1.0), (-1.35, -0.4, 0.8)):
        b.lathe([(0.13 * k, 0.0), (0.2 * k, 0.12 * k), (0.21 * k, 0.24 * k), (0.12 * k, 0.36 * k), (0.11 * k, 0.4 * k), (0.13 * k, 0.42 * k)], (x, y, 0), 'jar', seg=11, jit=0.03)
    b.box((0.9, 0.5, 0.12), (-0.2, -1.15, 0.04), 'stone', bevel=0.04, rot=(0, 0, 0.3), jit=0.05)
    return b


fin(well(), 'bo_well', smooth=34, shade=(0.74, 1.05), note='두레박 우물(돌 둘레 + 정자 틀 + 지렛대 두레박 + 물동이)')


def onggi(b, x, y, k, rz, lid=True, seed=1):
    n1 = nf(b)
    b.lathe([(0.2 * k, 0.0), (0.33 * k, 0.14 * k), (0.38 * k, 0.4 * k), (0.28 * k, 0.67 * k), (0.21 * k, 0.73 * k), (0.215 * k, 0.77 * k), (0.17 * k, 0.77 * k)],
            (x, y, 0.27), 'jar', seg=10, rot=(0, 0, rz), jit=0.03)
    paint(b, n1, lambda n, c: n.z > 0.25 and c.z > 0.27 + 0.5 * k, 'jar_l')
    if lid:
        b.lathe([(0.25 * k, 0.0), (0.22 * k, 0.06 * k), (0.06 * k, 0.12 * k), (0.01, 0.16 * k)], (x, y, 0.27 + 0.76 * k), 'jar_d', seg=10, jit=0.03)


b = B()
b.box((2.7, 1.7, 0.27), (0, 0, 0.12), 'soil', jit=0.04)
rr = random.Random(210)
for i in range(7):
    x = -1.3 + i * 0.433
    b.box((0.42, 0.22, 0.3), (x, -0.78, 0.13), 'stone' if i % 2 else 'stone_d', tone=rr.uniform(0.9, 1.08), jit=0.05)
for i, (x, y, k) in enumerate(((-0.85, 0.35, 1.0), (0.0, 0.38, 1.05), (0.85, 0.35, 0.95), (-0.55, -0.35, 0.72), (0.25, -0.35, 0.75), (0.85, -0.38, 0.55), (-1.05, -0.45, 0.45))):
    onggi(b, x, y, k, rr.random() * 3, lid=(i != 4), seed=i)
fin(b, 'bo_jars', smooth=40, shade=(0.76, 1.05), note='장독대(흙 단 + 앞 막돌 + 독·항아리 일곱)')


# 소달구지(소는 없음 · 채가 앞 -y)
def cart():
    b = B()
    R = 0.68
    for s in (-1, 1):
        x = s * 0.82
        b.lathe([(R - 0.08, -0.05), (R, -0.05), (R, 0.05), (R - 0.08, 0.05), (R - 0.08, -0.05)], (0, 0, 0), 'wood_d', seg=16, cap=False, jit=0.03,
                f=lambda v, x=x: Vector((v.z + x, v.x, v.y + R)))
        b.lathe([(R + 0.008, -0.03), (R + 0.008, 0.03)], (0, 0, 0), 'iron', seg=16, cap=False, jit=0, f=lambda v, x=x: Vector((v.z + x, v.x, v.y + R)))
        b.cone(0.11, 0.09, 0.26, (x + s * 0.03, 0, R), 'wood', seg=8, rot=(0, math.pi / 2, 0), jit=0.03)
        for k in range(8):
            b.box((0.04, 0.05, 2 * R - 0.12), (x, 0, R), 'wood', rot=(k * math.pi / 8, 0, 0), jit=0.03)
    limb(b, (-0.95, 0, R), (0.95, 0, R), 0.05, 0.05, 'wood_d', seg=6, hint=(0, 0, 1))
    for k in range(6):
        b.box((0.22, 2.3, 0.05), (-0.58 + k * 0.232, 0.15, R + 0.2), 'wood' if k % 2 else 'wood_l', jit=0.05)
    for s in (-1, 1):
        b.box((0.07, 2.3, 0.24), (s * 0.72, 0.15, R + 0.33), 'wood_d', jit=0.05)
        for y in (-0.85, 0.15, 1.15):
            b.box((0.06, 0.06, 0.42), (s * 0.72, y, R + 0.35), 'wood', jit=0.04)
        limb(b, (s * 0.55, 1.25, R + 0.13), (s * 0.5, -1.0, R + 0.13), 0.05, 0.05, 'wood_d', seg=6, jit=0.04)
        limb(b, (s * 0.5, -1.0, R + 0.13), (s * 0.28, -2.7, 0.95), 0.05, 0.04, 'wood_d', seg=6, jit=0.04)
    limb(b, (-0.5, -2.55, 1.0), (0.5, -2.55, 1.0), 0.04, 0.04, 'wood', seg=5, hint=(0, 0, 1))
    b.box((1.36, 0.06, 0.26), (0, 1.27, R + 0.33), 'wood_d', jit=0.05)
    limb(b, (0.0, -1.2, 0.0), (0.0, -1.05, R + 0.1), 0.035, 0.03, 'wood', seg=5)   # 받침대
    b.lathe([(0.2, 0.0), (0.24, 0.05), (0.2, 0.1)], (0.25, 0.6, R + 0.22), 'rope', seg=10, cap=False, jit=0.04)
    for i in range(2):
        limb(b, (-0.45 + i * 0.35, -0.4, R + 0.32), (-0.45 + i * 0.35, 0.5, R + 0.32), 0.15, 0.15, 'straw', seg=7, hint=(0, 0, 1), jit=0.06)
    return b


fin(cart(), 'bo_cart', smooth=34, shade=(0.74, 1.05), note='소달구지(바퀴 둘 · 채가 앞 -y · 짚단 둘)')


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


b = B()
jige(b)
fin(b, 'bo_jige', smooth=34, shade=(0.74, 1.05), note='지게(작대기로 받쳐 선 꼴 · 섶나무 단)')

# 사다리(뒤 +y 쪽으로 기대는 꼴)
b = B()
for s in (-1, 1):
    limb(b, (s * 0.24, 0.0, -0.02), (s * 0.2, 0.78, 2.95), 0.04, 0.034, 'wood', seg=6, jit=0.04)
for k in range(9):
    t = (k + 0.6) / 9.6
    limb(b, (-0.24 + 0.04 * t, 0.78 * t, 2.95 * t), (0.24 - 0.04 * t, 0.78 * t, 2.95 * t), 0.022, 0.022, 'wood_l', seg=5, hint=(0, 0, 1), jit=0.04)
fin(b, 'bo_ladder', smooth=34, shade=(0.74, 1.05), note='사다리 3 m · 뒤(+y, three -z)로 15° 기대 섬')


# ═════════ 5 밭(6 × 6 m · 줄은 y 를 따라) ═════════
def field_base(b, rows):
    b.box((6.0, 6.0, 0.08), (0, 0, -0.01), 'soil_d', jit=0.03)
    xs = [-3 + 6 * (i + 0.5) / rows for i in range(rows)]
    for x in xs:
        b.prism([(-0.3, 0), (0.3, 0), (0.13, 0.11), (-0.13, 0.11)], 5.9, (x, 0, 0.03), 'soil', jit=0.04)
    return xs


b = B()
rr = random.Random(230)
for x in field_base(b, 6):
    for k in range(6):
        y = -2.5 + k * 1.0 + rr.uniform(-0.12, 0.12)
        px = x + rr.uniform(-0.06, 0.06)
        h = rr.uniform(1.75, 2.1)
        limb(b, (px, y, 0.1), (px + rr.uniform(-0.05, 0.05), y + rr.uniform(-0.05, 0.05), h), 0.028, 0.012, 'corn_d', seg=3, cap=False, jit=0.04)
        a0 = rr.random() * 6.28
        for j in range(3):
            a = a0 + j * 2.2 + rr.uniform(-0.3, 0.3)
            z0 = h * (0.3 + 0.2 * j)
            Lf = rr.uniform(0.6, 0.85)
            d = Vector((math.cos(a), math.sin(a), 0))
            sd = Vector((-math.sin(a), math.cos(a), 0))

            def fn(u, v, d=d, sd=sd, z0=z0, Lf=Lf, px=px, y=y):
                p = Vector((px, y, z0)) + d * (Lf * u) + Vector((0, 0, 0.4 * Lf * u - 0.6 * Lf * u * u))
                return tuple(p + sd * (v - 0.5) * 0.14 * math.sin(math.pi * min(1.0, u * 1.08 + 0.08)))
            b.grid(2, 1, fn, 'corn' if j % 2 else 'corn_d', jit=0.06)
        b.cone(0.035, 0.003, 0.26, (px, y, h + 0.1), 'tassel', seg=3, cap=False, jit=0.05)
fin(b, 'bo_field_corn', shade=(0.74, 1.06), under=0.1, note='옥수수밭 6×6 m(여섯 줄 · y 를 따라)')

b = B()
rr = random.Random(240)
for x in field_base(b, 7):
    def fn(u, v, x=x):
        yy = -2.85 + 5.7 * u
        hh = 0.9 + 0.16 * mnoise.noise(Vector((x * 3.1, yy * 2.3, 0.5)))
        if v < 0.01:
            return (x - 0.3, yy, 0.08)
        if v > 0.99:
            return (x + 0.3, yy, 0.08)
        return (x + 0.04 * mnoise.noise(Vector((x, yy * 3, 1.0))), yy, hh)
    b.grid(12, 2, fn, 'millet', jit=0.08)
    for k in range(13):
        yy = -2.75 + k * 0.46 + rr.uniform(-0.1, 0.1)
        hh = 0.9 + 0.16 * mnoise.noise(Vector((x * 3.1, yy * 2.3, 0.5)))
        p0 = Vector((x + rr.uniform(-0.12, 0.12), yy, hh - 0.04))
        a = rr.random() * 6.28
        limb(b, tuple(p0), tuple(p0 + Vector((math.cos(a) * 0.14, math.sin(a) * 0.14, -0.2))), 0.04, 0.012, 'millet_h', seg=3, cap=False, jit=0.05)
fin(b, 'bo_field_millet', shade=(0.74, 1.06), under=0.1, note='조밭 6×6 m(일곱 줄 · 고개 숙인 이삭)')

b = B()
rr = random.Random(250)
for x in field_base(b, 7):
    n1 = nf(b)

    def fn(u, v, x=x):
        yy = -2.8 + 5.6 * u
        a = math.pi * v
        R = 0.24 * (1 + 0.22 * mnoise.noise(Vector((x * 2.0, yy * 2.6, 2.0))))
        return (x + math.cos(a) * R * 1.15, yy, 0.06 + math.sin(a) * R * 1.45)
    b.grid(12, 4, fn, 'bean', jit=0.1)
    paint(b, n1, lambda n, c: n.z > 0.4 and mnoise.noise(c * 2.7) > 0.1, 'bean_l')
fin(b, 'bo_field_bean', shade=(0.74, 1.06), under=0.1, note='콩밭 6×6 m(일곱 줄 · 낮은 둥근 이랑)')

# 허수아비
b = B()
limb(b, (0, 0, -0.1), (0, 0, 1.75), 0.045, 0.04, 'pole', seg=6, jit=0.04)
limb(b, (-0.72, 0, 1.3), (0.72, 0, 1.32), 0.035, 0.035, 'pole', seg=5, hint=(0, 0, 1), jit=0.04)
F = frame((0, 0, 0.78), (0, 0, 1.38))
lath(b, F, [(0.17, -0.05), (0.2, 0.1), (0.19, 0.6), (0.2, 0.92), (0.1, 1.0)], 'cloth_w', sy=0.6, seg=10)
lath(b, F, [(0.205, 0.12), (0.21, 0.2)], 'rope', sy=0.62, seg=10, cap=False)
for s in (-1, 1):
    limb(b, (s * 0.15, 0, 1.3), (s * 0.62, 0, 1.31), 0.075, 0.09, 'cloth_w', seg=7, hint=(0, 0, 1), jit=0.04)
    for k in range(4):
        blade(b, (s * 0.62, 0, 1.31), (0 if s > 0 else math.pi) + (k - 1.5) * 0.4, 0.2, 0.05, 2.5, 'straw', curl=0.2)
for k in range(7):
    a = k * 0.9
    blade(b, (math.cos(a) * 0.12, math.sin(a) * 0.08, 0.86), a, -0.22, 0.06, 0.6, 'straw', curl=0.2)
H = (0, -0.01, 1.6)
b.ball(0.16, H, 'straw', sub=2, scale=(1, 0.95, 1.08), jit=0.06)
for s in (-1, 1):
    b.ball(0.022, (s * 0.055, H[1] - 0.15, H[2] + 0.01), 'ink', sub=1, scale=(1, 0.5, 1.1), jit=0)
b.box((0.07, 0.015, 0.014), (0, H[1] - 0.152, H[2] - 0.06), 'ink', jit=0)
b.lathe([(0.38, 0.0), (0.37, 0.025), (0.16, 0.04), (0.14, 0.15), (0.03, 0.17)], (H[0], H[1], H[2] + 0.07), 'straw_d', seg=14, jit=0.05)
b.lathe([(0.145, 0.04), (0.145, 0.08)], (H[0], H[1], H[2] + 0.07), 'daeng', seg=14, cap=False, jit=0)
fin(b, 'bo_scarecrow', shade=(0.76, 1.05), note='허수아비(헌 흰 저고리 · 밀짚모자)')

# 장작더미
b = B()
for s in (-1, 1):
    limb(b, (s * 1.05, 0, -0.05), (s * 1.02, 0, 1.2), 0.05, 0.04, 'pole', seg=5, jit=0.05)
firewood_row(b, -0.93, 0.0, 11, 6, along='x', seed=260)
b.box((2.3, 0.75, 0.05), (0, 0, 1.0), 'bark_d', bevel=0.02, rot=(0.06, 0, 0), jit=0.06)
for x in (-0.6, 0.5):
    b.ball(0.12, (x, 0.05, 1.1), 'stone', sub=1, scale=(1.3, 1, 0.7), jit=0.06)
fin(b, 'bo_firewood', shade=(0.74, 1.05), note='장작더미(위에 껍질 판 · 돌 누름)')


# ═════════ 6 강(나룻배 · 나루 · 강돌) ═════════
def boat():
    b = B()
    Lh = 5.0

    def hw(u):
        return 0.72 * (0.26 + 0.74 * math.sqrt(u / 0.36)) if u < 0.36 else 0.72 * (1 - 0.14 * ((u - 0.36) / 0.64) ** 2)

    def zb(u):
        return 0.36 * max(0.0, (0.3 - u) / 0.3) ** 1.6 + 0.06 * max(0.0, (u - 0.9) / 0.1)

    def zg(u):
        return 0.56 + 0.26 * max(0.0, (0.3 - u) / 0.3) ** 1.3 + 0.04 * max(0.0, (u - 0.85) / 0.15)

    def sec(u, v, off):
        y = -Lh / 2 + Lh * u
        w, b0, g = hw(u), zb(u), zg(u)
        pts = [(-w, g), (-w * 0.78, b0), (w * 0.78, b0), (w, g)]
        k = v * 3
        i = min(2, int(k))
        f = k - i
        x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f
        z = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f
        return (x * (1 - off / max(0.2, w)), y, z + off * (1.0 if i == 1 else 0.5))
    n1 = nf(b)
    shell(b, 12, 3, lambda u, v: sec(u, v, 0.0), lambda u, v: sec(u, v, 0.045), 'wood', jit=0.05)
    paint(b, n1, lambda n, c: c.z < 0.12 or (n.z > 0.5 and c.z < 0.2), 'wood_d')
    paint(b, n1, lambda n, c: abs(n.x) > 0.5 and 0.28 < c.z < 0.4, 'wood_l')
    for u, m in ((1.0, 'wood_d'), (0.0, 'wood_d')):
        y = -Lh / 2 + Lh * u
        w, b0, g = hw(u), zb(u), zg(u)
        b.prism([(-w, g), (-w * 0.78, b0), (w * 0.78, b0), (w, g)], 0.06, (0, y + (0.0 if u > 0.5 else 0.02), 0), m, jit=0.04)
    for s in (-1, 1):
        pts = [Vector((s * hw(u), -Lh / 2 + Lh * u, zg(u) + 0.01)) for u in [i / 12 for i in range(13)]]
        for p0, p1 in zip(pts, pts[1:]):
            limb(b, tuple(p0), tuple(p1), 0.03, 0.03, 'wood_d', seg=4, hint=(0, 0, 1), jit=0.03)
    for u in (0.32, 0.56, 0.8):
        y = -Lh / 2 + Lh * u
        b.box((2 * hw(u) - 0.1, 0.26, 0.05), (0, y, 0.44), 'wood_l', jit=0.04)
    limb(b, (-0.35, -1.9, 0.5), (0.25, 2.1, 0.5), 0.025, 0.025, 'pole', seg=5, jit=0.04)   # 삿대
    limb(b, (0.4, 2.5, 0.62), (0.15, 0.6, 0.48), 0.03, 0.025, 'wood', seg=5, jit=0.04)     # 노
    obox(b, (0.45, 2.7, 0.66), (0.52, 3.15, 0.55), 0.14, 0.025, 'wood', jit=0.04)
    b.lathe([(0.12, 0.0), (0.16, 0.04), (0.12, 0.08)], (0.0, -1.85, zb(0.13) + 0.03), 'rope', seg=10, cap=False, jit=0.04)
    return b


fin(boat(), 'bo_boat', smooth=34, shade=(0.74, 1.05), note='나룻배 5 m(뱃머리 앞 -y · 물에 잠기는 깊이 ≈ 0.2 m)')

b = B()
rr = random.Random(270)
for x in (-0.68, 0.68):
    for y in (-1.8, -0.2, 1.4):
        limb(b, (x, y, -0.8), (x + rr.uniform(-0.03, 0.03), y, 0.62), 0.08, 0.07, 'log_d', seg=6, jit=0.05)
    b.box((0.12, 4.0, 0.14), (x * 0.92, 0.0, 0.42), 'wood_d', jit=0.04)
for k in range(14):
    y = -1.92 + k * 0.295
    b.box((1.62, 0.27, 0.05), (rr.uniform(-0.02, 0.02), y, 0.52), 'wood' if k % 3 else 'wood_l', rot=(0, rr.uniform(-0.02, 0.02), rr.uniform(-0.02, 0.02)), tone=rr.uniform(0.9, 1.08), jit=0.05)
limb(b, (-0.62, -2.0, -0.6), (-0.62, -2.0, 1.1), 0.075, 0.06, 'log', seg=6, jit=0.05)
for z in (0.75, 0.82, 0.89):
    b.lathe([(0.08, z), (0.085, z + 0.05)], (-0.62, -2.0, 0), 'rope', seg=7, cap=False, jit=0)
limb(b, (-0.62, -2.05, 0.8), (-0.4, -2.6, 0.05), 0.012, 0.012, 'rope', seg=3)
for i, (x, y) in enumerate(((0.2, 2.35), (-0.25, 2.75))):
    b.box((0.6, 0.4, 0.2), (x, y, 0.05), 'stone', bevel=0.05, rot=(0, 0, i * 0.4), jit=0.05)
fin(b, 'bo_dock', smooth=34, shade=(0.74, 1.05), note='나루 널판(물 쪽 = -y · 마루 높이 0.55 · 말뚝은 z -0.8 까지)')

b = B()
rr = random.Random(280)
for i in range(14):
    a = rr.random() * 6.28
    d = rr.random() ** 0.7 * 1.2
    r = rr.uniform(0.08, 0.3) if i > 3 else rr.uniform(0.3, 0.42)
    v0 = nvt(b)
    b.ball(r, (0, 0, 0), 'rock_l' if i % 3 == 0 else 'stone' if i % 3 == 1 else 'rock', sub=2 if r > 0.25 else 1, scale=(1.3, 1.0, 0.55), rot=(0, 0, a), f=wob(0.08, 281 + i), jit=0.05)
    drop(b, v0, -0.03)
    b.bm.verts.ensure_lookup_table()
    for k in range(v0, len(b.bm.verts)):
        b.bm.verts[k].co += Vector((math.cos(a) * d, math.sin(a) * d, 0))
fin(b, 'bo_stones', smooth=45, shade=(0.74, 1.06), note='강돌 무더기(둥근 자갈)')


# ═════════ 7 사람(한꺼번에 그리는 몸 · 키 ≈ 1.7 m · 앞 = -y) ═════════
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


def rifle(b, butt, muzzle, hint=(1, 0, 0), sling=False):
    F = frame(butt, muzzle, hint)
    fbox(b, F, 0.0, 0.27, 0.045, 0.12, 'stock', oy=-0.018, dtaper=-0.35, jit=0.03)
    fbox(b, F, 0.27, 0.8, 0.038, 0.05, 'stock', jit=0.03)
    fbox(b, F, 0.3, 0.43, 0.036, 0.035, 'gunmetal', oy=0.035, jit=0)
    fcone(b, F, 0.4, 1.0, 0.013, 0.011, 'gunmetal', oy=0.022, seg=5, jit=0)
    fbox(b, F, 0.36, 0.38, 0.07, 0.018, 'gunmetal', ox=0.035, oy=0.035, jit=0)
    if sling:
        fbox(b, F, 0.1, 0.75, 0.012, 0.03, 'leather', oy=-0.06, jit=0)
    return F


# 걸음 자리(어른) — 왼발 앞(A) · 오른발 앞(B = A 의 거울)
TOR = dict(head=(0, -0.03, 1.52), pel=(0, 0, 0.86), neck=(0, -0.015, 1.34))
WALK_A = dict(TOR, shL=(-0.205, 0, 1.29), elL=(-0.235, 0.085, 1.05), haL=(-0.235, 0.13, 0.83),
              shR=(0.205, 0, 1.29), elR=(0.235, -0.085, 1.05), haR=(0.235, -0.165, 0.845),
              hipL=(-0.095, 0, 0.86), knL=(-0.105, -0.13, 0.49), anL=(-0.105, -0.16, 0.1), toeL=(-0.105, -0.36, 0.04),
              hipR=(0.095, 0, 0.86), knR=(0.105, 0.08, 0.48), anR=(0.105, 0.25, 0.13), toeR=(0.105, 0.07, 0.03))
WALK_B = mirror(WALK_A)
LEG_KEYS = [k + s for k in ('hip', 'kn', 'an', 'toe') for s in 'LR']
RUN_T = dict(head=(0, -0.21, 1.46), pel=(0, 0.02, 0.83), neck=(0, -0.13, 1.3))
RUN_LA = dict(hipL=(-0.1, 0.02, 0.84), knL=(-0.11, -0.3, 0.55), anL=(-0.11, -0.34, 0.14), toeL=(-0.11, -0.53, 0.05),
              hipR=(0.1, 0.02, 0.84), knR=(0.11, 0.12, 0.48), anR=(0.11, 0.45, 0.32), toeR=(0.11, 0.56, 0.15))
RUN_LB = {k: v for k, v in mirror(RUN_LA).items()}


def legs(J, src):
    return dict(J, **{k: src[k] for k in LEG_KEYS})


def port_arms(J, butt=(0.2, -0.2, 0.8), d=(-0.55, -0.45, 0.6), L=1.27):
    """총을 두 손으로 가슴 앞에 비스듬히(뛰는 자세)."""
    d = Vector(d).normalized()
    bt = Vector(butt)
    mz = bt + d * L
    J = dict(J, shL=(-0.2, -0.12, 1.25), shR=(0.2, -0.12, 1.25),
             elR=(0.29, -0.2, 1.02), haR=tuple(bt + d * 0.3),
             elL=(-0.3, -0.28, 1.0), haL=tuple(bt + d * 0.62))
    return J, tuple(bt), tuple(mz)


# ── 일본군(여름 군복 · 목 가리개 모자 · 각반 · 휘장 없음) ──
def jcap(b, H, hs=1.0, flap=True):
    x, y, z = H
    r = 0.152 * hs
    b.lathe([(r * 1.1, 0.035), (r * 1.12, 0.1), (r * 1.05, 0.165), (r * 0.75, 0.2), (0.02, 0.205)], (x, y, z), 'khaki', seg=10, jit=0.02, scale=(1, 0.97, 1))
    b.lathe([(r * 1.13, 0.035), (r * 1.14, 0.075)], (x, y, z), 'khaki_d', seg=10, cap=False, jit=0, scale=(1, 0.97, 1))
    b.box((0.2 * hs, 0.085 * hs, 0.014), (x, y - r * 1.06 - 0.03, z + 0.042), 'brim', rot=(0.3, 0, 0), jit=0)
    if flap:
        def fn(u, v):
            a = math.radians(-118 + 236 * u)
            rr_ = r * 1.12 + 0.035 * v
            return (x + math.sin(a) * rr_, y + math.cos(a) * rr_ * 0.97, z + 0.055 - 0.21 * v)
        b.grid(8, 1, fn, 'khaki_l', jit=0.02)


def jp_body(b, J, officer=False):
    F = torso(b, J['pel'], J['neck'], 0.185, 'khaki', prof=[(0.168, -0.14), (0.178, 0.0), (0.172, 0.3), (0.188, 0.68), (0.178, 0.86), (0.12, 0.97), (0.06, 1.0)])
    lath(b, F, [(0.183, 0.05), (0.188, 0.07), (0.188, 0.15), (0.183, 0.17)], 'leather', cap=False, jit=0)
    for s in (-1, 1):
        if not officer:
            b.box((0.085, 0.05, 0.075), tp(F, s * 0.088, -0.13, 0.11), 'leather', jit=0)
        b.box((0.065, 0.02, 0.06), tp(F, s * 0.088, -0.12, 0.62), 'khaki_d', jit=0)
    lath(b, F, [(0.078, 0.94), (0.082, 1.07)], 'khaki_d', cap=False, jit=0)
    if officer:
        b.box((0.03, 0.02, 0.03), tp(F, 0.0, -0.126, 0.11), 'brass', jit=0)
    H = J['head']
    head(b, H)
    if officer:   # 병사는 목가리개가 옆·뒤를 덮어 머리카락이 안 보임
        hair(b, H, front=0.06, back=-0.11)
    jcap(b, H, flap=not officer)
    arm(b, J['shL'], J['elL'], J['haL'], 'khaki', cuff='khaki_d')
    arm(b, J['shR'], J['elR'], J['haR'], 'khaki', cuff='khaki_d')
    for s in 'LR':
        leg(b, J['hip' + s], J['kn' + s], J['an' + s], J['toe' + s], 'khaki', 'boot' if officer else 'puttee', 'boot', wraps=not officer, r=0.104 if officer else 0.1)
    return F


def jp_pack(b, F):
    b.box((0.32, 0.14, 0.28), tp(F, 0, 0.19, 0.58), 'khaki_d', jit=0.03)
    limb(b, tp(F, -0.2, 0.2, 0.86), tp(F, 0.2, 0.2, 0.86), 0.055, 0.055, 'khaki_l', seg=7, hint=(0, 0, 1), jit=0.03)
    for s in (-1, 1):
        strap(b, [tp(F, s * 0.12, 0.13, 0.85), tp(F, s * 0.12, 0.0, 1.0), tp(F, s * 0.12, -0.13, 0.85), tp(F, s * 0.12, -0.13, 0.2)], 0.04, 'leather', th=0.01)
    b.lathe([(0.055, 0.0), (0.06, 0.08), (0.04, 0.13)], tp(F, -0.19, 0.06, -0.08), 'khaki_d', seg=7, scale=(0.6, 1, 1), jit=0.02)


JPW_R = dict(shR=(0.205, 0, 1.29), elR=(0.28, -0.1, 1.05), haR=(0.235, -0.24, 1.2))


def jp_walk(name, J):
    b = B()
    F = jp_body(b, J)
    jp_pack(b, F)
    d = Vector((0.02, 0.62, 0.78)).normalized()
    bt = Vector((0.24, -0.27, 1.2))
    rifle(b, tuple(bt), tuple(bt + d * 1.27), (1, 0, 0), sling=True)
    fin(b, name, shade=(0.82, 1.04), under=0.2, note='일본군 걷기 · 총은 오른 어깨')


jp_walk('bo_jp', dict(WALK_A, **JPW_R))
jp_walk('bo_jp_b', dict(WALK_B, **JPW_R))


def jp_run(name, LG):
    b = B()
    J, bt, mz = port_arms(legs(RUN_T, LG))
    F = jp_body(b, J)
    jp_pack(b, F)
    rifle(b, bt, mz, (0.7, -0.7, 0))
    fin(b, name, shade=(0.82, 1.04), under=0.2, note='일본군 뛰기 · 총을 두 손에')


jp_run('bo_jp_run', RUN_LA)
jp_run('bo_jp_run_b', RUN_LB)

b = B()
JO = dict(TOR, shR=(0.205, 0, 1.29), elR=(0.25, -0.22, 1.3), haR=(0.26, -0.46, 1.34),
          shL=(-0.205, 0, 1.29), elL=(-0.29, 0.02, 1.06), haL=(-0.2, -0.09, 0.9),
          hipL=(-0.1, 0, 0.86), knL=(-0.12, -0.03, 0.48), anL=(-0.13, 0.0, 0.09), toeL=(-0.16, -0.2, 0.04),
          hipR=(0.1, 0, 0.86), knR=(0.12, 0.0, 0.48), anR=(0.13, 0.03, 0.09), toeR=(0.15, -0.17, 0.04))
F = jp_body(b, JO, officer=True)
lath(b, F, [(0.192, -0.3), (0.186, -0.02)], 'khaki', cap=False, jit=0.03)   # 긴 웃옷 자락
strap(b, [tp(F, -0.16, -0.125, 0.98), tp(F, 0.17, -0.125, 0.12)], 0.035, 'leather')
limb(b, (-0.2, -0.04, 0.88), (-0.25, 0.45, 0.22), 0.025, 0.022, 'leather', seg=6, jit=0)   # 칼집
limb(b, (-0.2, -0.04, 0.88), (-0.18, -0.2, 1.0), 0.016, 0.016, 'wood_d', seg=5, jit=0)    # 칼자루
b.cone(0.04, 0.04, 0.012, (-0.2, -0.05, 0.89), 'brass', seg=8, rot=(1.0, 0, 0), jit=0)
b.box((0.07, 0.11, 0.05), tp(F, 0.09, -0.13, 0.75), 'leather', jit=0)          # 망원경 주머니
fin(b, 'bo_jp_officer', shade=(0.82, 1.04), under=0.2, note='일본군 장교 · 칼(칼집) · 오른손으로 앞을 가리킴 · 휘장 없음')


# ── 독립군(흰·회색 무명옷 · 각반 · 탄띠 · 둥근 모자) ──
def softcap(b, H, hs=1.0, m='tint_cap'):
    x, y, z = H
    r = 0.152 * hs
    b.lathe([(r * 1.1, 0.04), (r * 1.12, 0.12), (r * 1.14, 0.175), (r * 1.0, 0.195), (0.02, 0.2)], (x, y, z), m, seg=10, jit=0.02, scale=(1, 0.97, 1))
    b.box((0.17 * hs, 0.07 * hs, 0.014), (x, y - r * 1.08 - 0.022, z + 0.05), m, rot=(0.22, 0, 0), tone=0.82, jit=0)


def ind_body(b, J, cap=True, gear=True, arms=True):
    F = torso(b, J['pel'], J['neck'], 0.19, 'tint_shirt', prof=[(0.17, -0.12), (0.182, 0.0), (0.176, 0.3), (0.19, 0.7), (0.182, 0.87), (0.12, 0.97), (0.06, 1.0)])
    b.box((0.022, 0.02, 0.42), tp(F, 0.0, -0.124, 0.5), 'tint_shirt', tone=0.78, jit=0)
    lath(b, F, [(0.186, 0.04), (0.192, 0.06), (0.192, 0.16), (0.186, 0.18)], 'canvas', cap=False, jit=0)
    for k in range(4 if gear else 0):
        a = math.radians(-54 + k * 36)
        b.box((0.045, 0.035, 0.06), tp(F, math.sin(a) * 0.19, -math.cos(a) * 0.13, 0.11), 'canvas', tone=0.86, jit=0)
        b.box((0.012, 0.012, 0.025), tp(F, math.sin(a) * 0.192, -math.cos(a) * 0.15, 0.17), 'brass', jit=0)
    BAND = [tp(F, -0.15, -0.13, 0.98), tp(F, 0.17, -0.13, 0.14)]
    strap(b, BAND, 0.06, 'canvas', th=0.014)
    if gear:
        strap(b, [tp(F, -0.15, 0.13, 0.98), tp(F, 0.17, 0.13, 0.14)], 0.06, 'canvas', th=0.014)
    for k in range(3):
        p = Vector(BAND[0]).lerp(Vector(BAND[1]), 0.18 + k * 0.3)
        b.box((0.014, 0.014, 0.03), (p.x, p.y - 0.012, p.z), 'brass', jit=0)
    if gear:
        b.box((0.17, 0.08, 0.16), tp(F, -0.21, 0.04, 0.0), 'canvas', tone=0.92, jit=0.03)
    H = J['head']
    head(b, H)
    hair(b, H, front=0.07, back=-0.11)
    if cap:
        softcap(b, H)
    if arms:
        arm(b, J['shL'], J['elL'], J['haL'], 'tint_shirt', r=0.06)
        arm(b, J['shR'], J['elR'], J['haR'], 'tint_shirt', r=0.06)
    for s in 'LR':
        leg(b, J['hip' + s], J['kn' + s], J['an' + s], J['toe' + s], 'tint_pants', 'puttee_g', 'straw', wraps=True, r=0.105)
    return F


def ind_walk(name, J):
    b = B()
    F = ind_body(b, J)
    rifle(b, tp(F, 0.21, 0.17, -0.42), tp(F, -0.2, 0.17, 1.95), (0, 1, 0), sling=True)
    fin(b, name, shade=(0.82, 1.04), under=0.2, note='독립군 걷기 · 총은 등에 비스듬히')


ind_walk('bo_ind', WALK_A)
ind_walk('bo_ind_b', WALK_B)


def ind_run(name, LG):
    b = B()
    J, bt, mz = port_arms(legs(RUN_T, LG))
    ind_body(b, J)
    rifle(b, bt, mz, (0.7, -0.7, 0))
    fin(b, name, shade=(0.82, 1.04), under=0.2, note='독립군 뛰기 · 총을 두 손에')


ind_run('bo_ind_run', RUN_LA)
ind_run('bo_ind_run_b', RUN_LB)

b = B()
JP = dict(head=(-0.03, -0.43, 0.3), pel=(0, 0.3, 0.13), neck=(0, -0.22, 0.2),
          shL=(-0.2, -0.17, 0.2), elL=(-0.17, -0.5, 0.05), haL=(-0.04, -0.68, 0.13),
          shR=(0.2, -0.17, 0.2), elR=(0.3, -0.36, 0.05), haR=(0.13, -0.44, 0.15),
          hipL=(-0.1, 0.32, 0.11), knL=(-0.15, 0.7, 0.08), anL=(-0.2, 1.08, 0.08), toeL=(-0.22, 1.13, -0.04),
          hipR=(0.1, 0.32, 0.11), knR=(0.17, 0.7, 0.08), anR=(0.24, 1.07, 0.09), toeR=(0.26, 1.12, -0.03))
ind_body(b, JP)
rifle(b, (0.12, -0.17, 0.2), (0.0, -1.43, 0.1), (1, 0, 0))
fin(b, 'bo_ind_prone', shade=(0.82, 1.04), under=0.15, note='독립군 엎드려 쏴 · 총구 앞(-y) 아래로 조금 · 비탈에 놓을 때 몸 전체를 기울임')


# ── 도롱이(짚 비옷) · 삿갓 ──
def cloak(b, c=(0.0, 0.02, 0.0), ztop=1.37, zbot=0.5, tiers=4, NU=12, back=0.0):
    cx, cy, cz = c

    def R(s):
        return 0.2 + 0.32 * s ** 0.62
    for k in range(tiers):
        s0 = k / tiers * 0.96
        s1 = min(1.0, (k + 1) / tiers + 0.07)
        off = 0.014 * (tiers - k)
        op = 0.32 + 0.42 * s0

        def fn(u, v, s0=s0, s1=s1, off=off, op=op):
            s = s0 + (s1 - s0) * v
            a = op + (2 * math.pi - 2 * op) * u
            r = R(s) + off + 0.04 * v ** 2
            z = cz + ztop - (ztop - zbot) * s
            if v > 0.99 and round(u * NU) % 2:
                z -= 0.05
                r += 0.012
            return (cx + math.sin(a) * r, cy - math.cos(a) * r * 0.82 + back * s, z)
        b.grid(NU, 2, fn, 'straw' if k % 2 == 0 else 'straw_d', jit=0.07)
    b.lathe([(0.2, ztop - 0.03), (0.215, ztop + 0.02), (0.19, ztop + 0.05)], (cx, cy, cz), 'rope', seg=12, cap=False, jit=0.03, scale=(1, 0.84, 1))
    for s in (-1, 1):
        limb(b, (cx + s * 0.08, cy - 0.17, cz + ztop - 0.02), (cx + s * 0.02, cy - 0.2, cz + ztop - 0.2), 0.008, 0.008, 'rope', seg=3)


def satgat(b, c, sc=1.0):
    x, y, z = c
    b.lathe([(0.34 * sc, 0.0), (0.3 * sc, 0.035 * sc), (0.16 * sc, 0.13 * sc), (0.03 * sc, 0.235 * sc), (0.004, 0.25 * sc)], (x, y, z), 'straw', seg=14, jit=0.06)
    b.lathe([(0.262 * sc, 0.064 * sc), (0.24 * sc, 0.078 * sc)], (x, y, z), 'straw_d', seg=14, cap=False, jit=0)
    b.lathe([(0.13 * sc, -0.02), (0.13 * sc, 0.04)], (x, y, z), 'straw_d', seg=10, cap=False, jit=0)


b = B()
cloak(b)
fin(b, 'bo_raincloak', shade=(0.76, 1.05), under=0.15, note='도롱이 — 서 있는 어른(bo_ind 크기)에 같은 자리·같은 돌림으로 겹쳐 입힘')

b = B()
satgat(b, (0, 0, 0))
fin(b, 'bo_satgat', shade=(0.8, 1.05), under=0.2, note='삿갓(덧붙임) — 어른 머리에 씌우려면 발밑에서 높이 1.54 m(three y)')


def ind_cloak(name, J):
    b = B()
    J = dict(J, elL=(-0.27, J['elL'][1] * 0.6, 1.05), haL=(-0.27, J['haL'][1] * 0.6, 0.83), elR=(0.27, J['elR'][1] * 0.6, 1.05), haR=(0.27, J['haR'][1] * 0.6, 0.83))
    ind_body(b, J, cap=False, gear=False, arms=False)   # 팔은 도롱이 속
    satgat(b, (J['head'][0], J['head'][1], J['head'][2] + 0.02))
    rifle(b, (0.17, 0.25, 0.6), (0.27, 0.3, 1.86), (0, 1, 0))
    cloak(b, c=(0.0, 0.02, 0.0))
    fin(b, name, shade=(0.8, 1.05), under=0.18, note='독립군 도롱이·삿갓 걷기(비 오는 날 물러남)')


ind_cloak('bo_ind_cloak', WALK_A)
ind_cloak('bo_ind_cloak_b', WALK_B)


# ── 마을 사람(흰옷) ──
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


def vil_man(name, J, stick):
    b = B()
    F = jeogori(b, J)
    H = J['head']
    head(b, H, cheek=False)
    hair(b, H, front=0.07, back=-0.1)
    towel(b, H)
    arm(b, J['shL'], J['elL'], J['haL'], 'cloth_w', r=0.062, flare=1.25, cuff='cloth_s')
    arm(b, J['shR'], J['elR'], J['haR'], 'cloth_w', r=0.062, flare=1.25, cuff='cloth_s')
    baji_legs(b, J)
    limb(b, stick[0], stick[1], 0.02, 0.018, 'wood', seg=5, jit=0.03)
    # 지게(등)
    jige(b, F=lambda x, y, z: tp(F, x, 0.16 + y * 0.9, (z - 0.42) / F[4]), load=True, stand=False)
    fin(b, name, shade=(0.82, 1.04), under=0.18, note='마을 남자 · 흰 바지저고리 · 머리 수건 · 지게(섶나무) · 작대기')


VM = dict(shL=(-0.205, 0, 1.29), elL=(-0.27, -0.08, 1.06), haL=(-0.13, -0.18, 1.17))
vil_man('bo_vil_man', dict(WALK_A, **VM, elR=(0.25, -0.12, 1.05), haR=(0.25, -0.26, 0.93)), ((0.26, -0.55, 0.0), (0.25, -0.24, 1.18)))
vil_man('bo_vil_man_b', dict(WALK_B, **VM, elR=(0.25, -0.02, 1.05), haR=(0.25, -0.12, 0.88)), ((0.27, -0.24, 0.0), (0.25, -0.1, 1.12)))


def vil_woman(name, J, step):
    b = B()
    H = J['head']
    head(b, H, cheek=True)
    hair(b, H, front=0.09, back=-0.1, side_up=1.3)
    b.box((0.012, 0.3, 0.012), (H[0], H[1] - 0.02, H[2] + 0.17), 'skin', jit=0)   # 가르마
    b.ball(0.07, (H[0], H[1] + 0.16, H[2] - 0.07), 'hair', sub=1, scale=(1.25, 0.8, 0.9), jit=0)   # 쪽
    limb(b, (H[0] - 0.13, H[1] + 0.18, H[2] - 0.06), (H[0] + 0.13, H[1] + 0.18, H[2] - 0.06), 0.009, 0.009, 'brass', seg=4)
    tz = H[2] + 0.17
    b.lathe([(0.11, tz), (0.14, tz + 0.025), (0.11, tz + 0.05), (0.08, tz + 0.025), (0.11, tz)], (H[0], H[1], 0), 'straw', seg=10, cap=False, jit=0.04)   # 똬리
    b.box((0.4, 0.32, 0.2), (H[0], H[1], tz + 0.15), 'tint_bundle', bevel=0.05, jit=0.03, f=wob(0.04, 410))
    for s in (-1, 1):
        b.box((0.08, 0.06, 0.08), (H[0] + s * 0.05, H[1] - 0.02, tz + 0.28), 'tint_bundle', rot=(0, s * 0.6, 0), tone=0.85, jit=0)
    F = jeogori(b, dict(J, pel=(J['pel'][0], J['pel'][1], 1.06)), w=0.18, long=False, goreum='tint_bundle')
    sy = 1 if step == 'L' else -1
    n1 = nf(b)

    def sk(v):
        a = math.atan2(v.y, v.x)
        ia = round(a / (2 * math.pi / 16)) % 16
        k = 1.0 if ia % 2 == 0 else 0.93
        fwd = max(0.0, 1.1 - v.z) * 0.07 * (1 if v.y < 0 else 0.3)
        side = -sy * max(0.0, 0.8 - v.z) * 0.05 * (1 if v.x * sy < 0 else 0)
        return Vector((v.x * k, v.y * k * 0.9 - fwd, v.z))
    b.lathe([(0.33, 0.04), (0.32, 0.3), (0.27, 0.62), (0.21, 0.92), (0.18, 1.1)], (0, 0.02, 0), 'cloth_w', seg=16, f=sk, jit=0.02)
    for s in 'LR':
        an, toe = Vector(J['an' + s]), Vector(J['toe' + s])
        heel = an + (an - toe).normalized() * 0.04
        obox(b, (heel.x, heel.y, 0.05), (toe.x, toe.y, 0.04), 0.09, 0.07, 'cloth_s', taper=-0.15, jit=0)
    arm(b, J['shL'], J['elL'], J['haL'], 'cloth_w', r=0.056, flare=1.2, cuff='cloth_s')
    arm(b, J['shR'], J['elR'], J['haR'], 'cloth_w', r=0.056, flare=1.2, cuff='cloth_s')
    scale_all(b, 0.95)
    fin(b, name, shade=(0.82, 1.04), under=0.18, note='마을 여자 · 흰 치마저고리 · 머리에 인 보따리(tint_bundle)')


VW_R = dict(shR=(0.195, 0, 1.28), elR=(0.33, -0.04, 1.47), haR=(0.2, -0.03, 1.73))
WA = dict(WALK_A, **VW_R)
WB = dict(WALK_B, **VW_R)
WB.update(shL=(-0.195, 0, 1.28))
WA.update(shL=(-0.195, 0, 1.28))
vil_woman('bo_vil_woman', WA, 'L')
vil_woman('bo_vil_woman_b', WB, 'R')

KID_A = dict(head=(0, -0.02, 1.05), pel=(0, 0, 0.56), neck=(0, -0.01, 0.89),
             shL=(-0.15, 0, 0.855), elL=(-0.17, 0.08, 0.68), haL=(-0.17, 0.12, 0.53),
             shR=(0.15, 0, 0.855), elR=(0.17, -0.08, 0.68), haR=(0.17, -0.13, 0.53),
             hipL=(-0.07, 0, 0.56), knL=(-0.075, -0.1, 0.31), anL=(-0.075, -0.12, 0.065), toeL=(-0.075, -0.27, 0.03),
             hipR=(0.07, 0, 0.56), knR=(0.075, 0.06, 0.31), anR=(0.075, 0.17, 0.085), toeR=(0.075, 0.04, 0.02))


def vil_kid(name, J):
    b = B()
    H = J['head']
    hs = 0.93
    head(b, H, hs=hs, cheek=True)
    hair(b, H, hs=hs, front=0.09, back=-0.09)
    for k in range(4):   # 댕기머리
        b.ball(0.034 - k * 0.003, (H[0], H[1] + 0.15 + k * 0.012, H[2] - 0.1 - k * 0.075), 'hair', sub=1, scale=(1, 0.8, 1.2), jit=0)
    b.box((0.05, 0.02, 0.12), (H[0], H[1] + 0.2, H[2] - 0.43), 'daeng', rot=(0.15, 0, 0), jit=0)
    jeogori(b, J, top='tint_kid', w=0.14, long=True, goreum='daeng')
    arm(b, J['shL'], J['elL'], J['haL'], 'tint_kid', r=0.048, flare=1.15, cuff='cloth_s')
    arm(b, J['shR'], J['elR'], J['haR'], 'tint_kid', r=0.048, flare=1.15, cuff='cloth_s')
    for s in 'LR':
        leg(b, J['hip' + s], J['kn' + s], J['an' + s], J['toe' + s], 'cloth_w', 'cloth_w', 'straw', r=0.09, rk=0.078, ra=0.055, band='cloth_s', fw=0.08)
    fin(b, name, shade=(0.82, 1.04), under=0.18, note='마을 아이 · 댕기머리 · 저고리(tint_kid)')


vil_kid('bo_vil_kid', KID_A)
vil_kid('bo_vil_kid_b', mirror(KID_A))

# 할아버지: 갓 · 흰 두루마기 · 지팡이 · 허리 조금 굽음
b = B()
JE = dict(head=(0, -0.2, 1.43), pel=(0, 0.03, 0.84), neck=(0, -0.11, 1.27),
          shL=(-0.2, -0.07, 1.23), elL=(-0.25, 0.1, 1.03), haL=(-0.1, 0.19, 0.92),
          shR=(0.2, -0.07, 1.23), elR=(0.26, -0.2, 1.03), haR=(0.25, -0.33, 0.9),
          hipL=(-0.095, 0.03, 0.84), knL=(-0.105, -0.07, 0.47), anL=(-0.105, -0.08, 0.09), toeL=(-0.105, -0.28, 0.04),
          hipR=(0.095, 0.03, 0.84), knR=(0.105, 0.06, 0.47), anR=(0.105, 0.16, 0.11), toeR=(0.105, -0.03, 0.03))
F = jeogori(b, JE)
F2 = frame((0, 0.08, 0.38), JE['neck'])
lath(b, F2, [(0.31, 0.0), (0.28, 0.25), (0.22, 0.55), (0.205, 0.8), (0.19, 0.9), (0.1, 0.98)], 'cloth_w', sy=0.72, seg=12, jit=0.03)
b.box((0.03, 0.02, 0.7), tp(F2, 0.03, -0.165, 0.42), 'cloth_s', rot=(0.0, 0.0, 0), jit=0)
strap(b, [tp(F2, -0.2, -0.13, 0.6), tp(F2, 0.0, -0.17, 0.6), tp(F2, 0.2, -0.13, 0.6)], 0.03, 'cloth_s')
H = JE['head']
head(b, H, brow='beard')
hair(b, H, m='hair_g', front=0.08, back=-0.09)
b.cone(0.06, 0.012, 0.16, (H[0], H[1] - 0.12, H[2] - 0.2), 'beard', seg=7, rot=(math.pi - 0.35, 0, 0), jit=0)
for s in (-1, 1):
    b.box((0.06, 0.02, 0.02), (H[0] + s * 0.04, H[1] - 0.145, H[2] - 0.07), 'beard', rot=(0, s * 0.35, 0), jit=0)
GZ = H[2] + 0.12
b.cone(0.31, 0.31, 0.012, (H[0], H[1], GZ), 'gat', seg=18, jit=0)
b.lathe([(0.1, GZ), (0.092, GZ + 0.14), (0.088, GZ + 0.16)], (H[0], H[1], 0), 'gat', seg=12, jit=0)
b.lathe([(0.104, GZ + 0.004), (0.104, GZ + 0.03)], (H[0], H[1], 0), 'ink', seg=12, cap=False, tone=0.9, jit=0)
for s in (-1, 1):
    limb(b, (H[0] + s * 0.14, H[1], GZ), (H[0] + s * 0.07, H[1] - 0.1, H[2] - 0.16), 0.006, 0.006, 'gat', seg=3)
arm(b, JE['shL'], JE['elL'], JE['haL'], 'cloth_w', r=0.064, flare=1.3, cuff='cloth_s')
arm(b, JE['shR'], JE['elR'], JE['haR'], 'cloth_w', r=0.064, flare=1.3, cuff='cloth_s')
baji_legs(b, JE)
limb(b, (0.28, -0.46, 0.0), (0.25, -0.31, 1.0), 0.018, 0.015, 'wood_d', seg=5, jit=0.03)
b.ball(0.03, (0.25, -0.3, 1.02), 'wood_d', sub=1)
fin(b, 'bo_vil_elder', shade=(0.82, 1.04), under=0.18, note='할아버지 · 갓 · 흰 두루마기 · 지팡이 · 허리 굽음')


# ═════════ 8 싸움 소품(멀리서 보임 · 부드럽게) ═════════
b = B()
limb(b, (0, 0, -0.1), (0, 0, 2.5), 0.03, 0.024, 'pole', seg=6, jit=0.03)
b.ball(0.04, (0, 0, 2.53), 'wood_d', sub=1)
b.grid(7, 3, lambda u, v: (0.03 + u * 0.95, 0.07 * math.sin(u * math.pi * 1.6 + 0.3) * u, 1.82 + 0.62 * v - 0.08 * u * u), 'tint_flag', jit=0.04)
for z in (1.84, 2.4):
    b.lathe([(0.036, z), (0.036, z + 0.04)], (0, 0, 0), 'rope', seg=6, cap=False, jit=0)
for i in range(4):
    a = i * 1.6
    b.ball(0.1, (math.cos(a) * 0.13, math.sin(a) * 0.13, 0.04), 'stone', sub=1, scale=(1.2, 1, 0.7), jit=0.06)
fin(b, 'bo_signal_flag', shade=(0.8, 1.05), note='신호 깃발(민짜 붉은 천 tint_flag · 깃대 2.5 m · 천은 +x 쪽)')

b = B()
b.box((0.62, 0.36, 0.3), (0, 0, 0.15), 'wood', bevel=0.01, jit=0.05)
for z in (0.06, 0.15, 0.24):
    b.box((0.63, 0.37, 0.012), (0, 0, z + 0.045), 'wood_d', jit=0)
b.box((0.64, 0.38, 0.04), (0, 0, 0.31), 'wood_l', bevel=0.008, jit=0.04)
for s in (-1, 1):
    b.box((0.03, 0.38, 0.32), (s * 0.3, 0, 0.16), 'wood_d', jit=0.03)
    limb(b, (s * 0.33, -0.08, 0.2), (s * 0.36, 0.0, 0.17), 0.01, 0.01, 'rope', seg=3)
    limb(b, (s * 0.36, 0.0, 0.17), (s * 0.33, 0.08, 0.2), 0.01, 0.01, 'rope', seg=3)
fin(b, 'bo_ammo_box', smooth=30, shade=(0.78, 1.05), note='탄약 상자(나무 · 끈 손잡이 · 글자 없음)')

b = B()
n1 = nf(b)
b.lathe([(0.2, 0.0), (0.27, 0.06), (0.3, 0.16), (0.31, 0.2)], (0, 0, 0), 'basket', seg=16, jit=0.04)
paint(b, n1, lambda n, c: (int((math.atan2(c.y, c.x) + math.pi) / (2 * math.pi) * 16) + int(c.z / 0.05)) % 2 == 0 and abs(n.z) < 0.8, 'basket_d')
b.lathe([(0.31, 0.19), (0.325, 0.215), (0.31, 0.235)], (0, 0, 0), 'basket_d', seg=16, cap=False, jit=0)
rr = random.Random(300)
for i, (x, y, z) in enumerate(((0, 0, 0.21), (0.13, 0.05, 0.2), (-0.12, 0.08, 0.2), (0.05, -0.14, 0.2), (-0.08, -0.12, 0.2), (0.17, -0.1, 0.19), (0.02, 0.15, 0.2), (-0.03, 0.0, 0.3), (0.09, -0.04, 0.29))):
    b.ball(0.065, (x, y, z), 'rice', sub=2 if i > 6 else 1, scale=(1, 1, 0.85), f=wob(0.08, 301 + i), jit=0.03)
b.grid(5, 2, lambda u, v: (-0.33 + 0.3 * u, -0.25 + 0.5 * v, 0.24 + 0.07 * math.sin(math.pi * v) - 0.18 * max(0, 0.25 - u) * 4), 'tint_bundle', jit=0.04)
fin(b, 'bo_rice_ball_basket', smooth=40, shade=(0.8, 1.05), note='주먹밥 바구니(보자기 tint_bundle 반쯤 덮음)')

b = B()
for s in (-1, 1):
    limb(b, (s * 0.3, -1.15, 0.12), (s * 0.3, 1.15, 0.12), 0.025, 0.025, 'pole', seg=6, hint=(0, 0, 1), jit=0.03)
    for y in (-0.8, 0.8):
        limb(b, (s * 0.3, y, 0.12), (s * 0.3, y, 0.0), 0.02, 0.02, 'pole', seg=4)
for y in (-0.8, 0.8):
    limb(b, (-0.3, y, 0.12), (0.3, y, 0.12), 0.018, 0.018, 'pole', seg=4, hint=(0, 0, 1))
b.grid(4, 6, lambda u, v: (-0.29 + 0.58 * u, -0.85 + 1.7 * v, 0.13 - 0.06 * math.sin(math.pi * u) * math.sin(math.pi * v)), 'canvas', jit=0.04)
limb(b, (-0.22, 0.55, 0.11), (0.22, 0.55, 0.11), 0.05, 0.05, 'blanket' if 'blanket' in MATS else 'canvas', seg=6, hint=(0, 0, 1), tone=0.85, jit=0.03)
fin(b, 'bo_stretcher', smooth=34, shade=(0.8, 1.05), note='들것(땅에 놓인 꼴 · 길이 y 2.3 m)')


# ═════════ 내보내기 ═════════
NAMES = ['bo_birch', 'bo_birch_b', 'bo_larch', 'bo_pine', 'bo_oak', 'bo_birch_lo', 'bo_larch_lo', 'bo_pine_lo', 'bo_oak_lo',
         'bo_bush', 'bo_bush_b', 'bo_bush_lo', 'bo_fern', 'bo_grass', 'bo_grass_lo', 'bo_flowers', 'bo_reed', 'bo_rock_a', 'bo_rock_b', 'bo_rock_c', 'bo_cliff', 'bo_log', 'bo_mount', 'bo_mount_b',
         'bo_house', 'bo_house_b', 'bo_house_c', 'bo_school', 'bo_shed', 'bo_fence', 'bo_stack', 'bo_well', 'bo_jars', 'bo_cart', 'bo_jige', 'bo_ladder',
         'bo_field_corn', 'bo_field_millet', 'bo_field_bean', 'bo_scarecrow', 'bo_firewood', 'bo_boat', 'bo_dock', 'bo_stones',
         'bo_jp', 'bo_jp_b', 'bo_jp_run', 'bo_jp_run_b', 'bo_jp_officer', 'bo_ind', 'bo_ind_b', 'bo_ind_run', 'bo_ind_run_b', 'bo_ind_prone',
         'bo_raincloak', 'bo_satgat', 'bo_ind_cloak', 'bo_ind_cloak_b', 'bo_vil_man', 'bo_vil_man_b', 'bo_vil_woman', 'bo_vil_woman_b', 'bo_vil_kid', 'bo_vil_kid_b', 'bo_vil_elder',
         'bo_signal_flag', 'bo_ammo_box', 'bo_rice_ball_basket', 'bo_stretcher']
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
export('bongo.glb')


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


slim_glb(os.path.join(OUT, 'bongo.glb'))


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
        'nature': ['bo_birch', 'bo_birch_b', 'bo_larch', 'bo_pine', 'bo_oak', 'bo_birch_lo', 'bo_larch_lo', 'bo_pine_lo', 'bo_oak_lo', 'bo_cliff', 'bo_log', 'bo_rock_a', 'bo_rock_b', 'bo_rock_c'],
        'small': ['bo_bush', 'bo_bush_b', 'bo_bush_lo', 'bo_fern', 'bo_grass', 'bo_grass_lo', 'bo_flowers', 'bo_reed', 'bo_stones', 'bo_satgat', 'bo_ammo_box', 'bo_rice_ball_basket', 'bo_signal_flag', 'bo_stretcher', 'bo_jige'],
        'village': ['bo_house', 'bo_house_b', 'bo_house_c', 'bo_school', 'bo_shed', 'bo_well'],
        'yard': ['bo_fence', 'bo_stack', 'bo_jars', 'bo_cart', 'bo_ladder', 'bo_scarecrow', 'bo_firewood', 'bo_boat', 'bo_dock', 'bo_field_corn', 'bo_field_millet', 'bo_field_bean'],
        'people': ['bo_jp', 'bo_jp_b', 'bo_jp_run', 'bo_jp_run_b', 'bo_jp_officer', 'bo_ind', 'bo_ind_b', 'bo_ind_run', 'bo_ind_run_b', 'bo_ind_prone', 'bo_raincloak'],
        'people2': ['bo_ind_cloak', 'bo_ind_cloak_b', 'bo_vil_man', 'bo_vil_man_b', 'bo_vil_woman', 'bo_vil_woman_b', 'bo_vil_kid', 'bo_vil_kid_b', 'bo_vil_elder'],
        'mount': ['bo_mount', 'bo_mount_b'],
        'check1': ['bo_cliff', 'bo_birch_lo', 'bo_oak_lo'],
        'check2': ['bo_jp_run', 'bo_ind_run', 'bo_ind_cloak', 'bo_jp', 'bo_vil_man', 'bo_fern'],
    }
    only = ARGV[ARGV.index('--only') + 1].split(',') if '--only' in ARGV else list(groups)
    cfg = {'nature': dict(cols=7, gap=2.0, elev=30), 'small': dict(cols=8, gap=0.6, elev=34), 'village': dict(cols=3, gap=2.0, elev=36),
           'yard': dict(cols=6, gap=1.2, elev=38), 'people': dict(cols=11, gap=0.35, elev=14, dist=0.9), 'people2': dict(cols=9, gap=0.35, elev=14, dist=0.9),
           'mount': dict(cols=2, gap=6, elev=16), 'check1': dict(cols=3, gap=1.5, elev=18, dist=1.7), 'check2': dict(cols=6, gap=0.3, elev=12, dist=0.9)}
    for g in only:
        objs = [O[n] for n in groups[g] if n in O]
        kw_bake.preview(os.path.join(PREVIEW, g + '.png'), objs=objs, res=(1600, 900), samples=28, **cfg[g])
