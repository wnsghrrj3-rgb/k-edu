"""남한산성 네 번째 묶음 — namhan4.glb (2026-12-08 · 채우기 1). 뒤 차례에 코드 도형(상자 · 원기둥 · 공)으로 쌓아 두었던 것들을 블렌더 모델로 바꾼다.
첫~세 번째 묶음(make_namhan.py · make_namhan2.py · make_namhan3.py)과 같은 그림체: 또렷한 저폴리 + 꼭짓점 색 음영 + 구운 구석 그늘(AO). 바깥 것 위에는 눈.
도구(fin · slim_glb · limb · shell …)는 make_namhan3.py 에서 그대로 옮겨 왔다(그 파일을 부르지 않는다).

좌표: 블렌더 z 위 · 앞 = -y · 미터(내보내면 three 에서 y 위 · 앞 = +z). 물체마다 원점 = 바닥 가운데 — 다른 것은 STAT 줄의 설명에 적었다.
읽는 쪽: kit.js 의 loadArt('namhan4') → art()/artOwn()/artInst(). 재질 이름이 약속: tint_cloth(천) · tint_hair(수염) 은 장면이 색을 정한다 · glow_paper = 스스로 빛남(등 종이).
글자 · 표지 · 나라 상징 · 피는 없다. 무기는 부러지거나 통에 꽂힌 것뿐(사람을 겨누지 않는다).
파일: 법선 8비트(KHR_mesh_quantization) · 꼭짓점 색 8비트 · 땅에 닿은 밑면은 버림 · 눈 면은 매끈.

무엇이 어디에 쓰이나(자세한 크기는 실행하면 STAT 줄로 나온다)
  임금 판   nh_arrow(1일째 문짝의 화살) · nh_mat(9일째 돗자리) · nh_bedroll(38일째 빈 자리) · nh_room · nh_room_base · nh_room_steps · nh_runner(45일째 방 · 상보)
            nh_robe_folded · nh_hat_held · nh_staff · nh_blanket · nh_qing_far(47일째) · nh_luggage(떠나는 밤의 짐) · nh_beard(대신 · 장수의 수염)
  병사 판   nh_stone(돌 나르기 · 42일째 떨어지는 돌) · nh_coat_fold(솜옷 더미) · nh_straw_stook · nh_crate_empty · nh_brush_dry · nh_spear_broken · nh_mat_old · nh_wood_scrap · nh_wheel_broken(5일째 땔감 거리)
            nh_arrows_broken · nh_tent_pegs · nh_pine_twigs · nh_rope_coil(38일째)
  백성 판   nh_water_jar · nh_bucket · nh_snowman(3일째) · nh_shed_a/_b(+ _roof) · nh_quilt_fold · nh_rice_bag · nh_jipsin · nh_oil_lamp · nh_basket · nh_straw_bundle · nh_straw_heap · nh_lamp_hang(5일째)
            nh_ilsan · nh_mungseok(19 · 35일째) · nh_riceball · nh_snow_tub(35일째) · nh_straw(42일째)
  성 꾸밈   nh_trough(마구간 구유) · nh_arrow_tub(군막 곁 화살 통)
실행: blender -b --python kworld/tools/blender/make_namhan4.py            → kworld/scene/assets/namhan4.glb
      blender -b --python kworld/tools/blender/make_namhan4.py -- --preview <폴더>   → 내보낸 뒤 Cycles 로 묶음별 미리보기 그림(키 1.7 사람 잣대)
      … -- --preview <폴더> --only check --objs nh_a,nh_b [--cols n --elev 도 --yaw rad --dist k --add m]   → 고른 것만 가까이"""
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
    # 눈 · 돌 (앞 묶음과 같은 빛)
    ('snow', 0xf4f8fb), ('snow_s', 0xdde7ef),
    ('stone', 0xb9b3a7), ('stone_l', 0xcfcabe), ('stone_d', 0x958f84), ('stone_top', 0xc7c1b4),
    # 나무 · 쇠
    ('wood', 0x8e6844), ('wood_d', 0x5e422a), ('wood_l', 0xbc9c6c), ('wood_old', 0x8a7458), ('log', 0x7c5e42), ('splinter', 0xd8b888),
    ('twig', 0x5a4632), ('twig_l', 0x7a6248), ('bark_pine', 0x6a4a34), ('pine', 0x3a5a40), ('pine_l', 0x4e7050),
    ('red', 0xa8402a), ('red_d', 0x7a2a1a), ('green', 0x3f8a6e), ('iron', 0x3c3c40), ('iron_l', 0x6a6e76), ('brass', 0xc89a3a), ('gold', 0xe0b040), ('char', 0x2e2824),
    ('wood_room', 0x5a3424), ('wood_room_l', 0x74482e), ('floor', 0xc8a464), ('paper', 0xefe4c8), ('lattice', 0x7a5434),
    # 짚 · 돗자리 · 줄 · 고리
    ('straw', 0xd8bc78), ('straw_l', 0xe8d49a), ('straw_d', 0xb09454), ('straw_old', 0xa88a52), ('thatch', 0xb89a58), ('thatch_d', 0x967a40),
    ('reed', 0xc8a464), ('reed_d', 0xa88648), ('mat_edge', 0x3a4a6a), ('rope', 0xb69862), ('wicker', 0xa8884e), ('wicker_d', 0x86683a),
    # 천 · 옷
    ('robe_w', 0xfaf6ee), ('robe_r', 0xd0503a), ('robe_blue', 0x3a5a8a), ('sash', 0xb8c8a0), ('quilt_b', 0x8ab4d8), ('quilt_bd', 0x6a94bc), ('quilt_navy', 0x5a6a8e),
    ('blanket', 0x8a7a5a), ('blanket_l', 0x9c8c6a), ('scarf', 0xb04a3a), ('sack', 0xc8b48a), ('sack_d', 0xa8946a), ('bundle_b', 0x4a6a9a), ('bundle_r', 0x9a4a3a),
    ('felt_blk', 0x2a2420), ('navy', 0x34405e), ('skin', 0xe2bc92), ('qhat', 0x5a2a22), ('feather', 0xe8e2d4),
    # 그릇 · 독 · 밥 · 일산
    ('jar', 0x5a3a26), ('jar_l', 0x74503a), ('jar_d', 0x2e1e14), ('porcelain', 0xe8e0d0), ('rice_w', 0xf6f2e6), ('ilsan', 0xb8302a), ('ilsan_d', 0x8e2420),
    # 스스로 빛남 · 색은 장면이
    ('glow_paper', 0xffd8a0),
    ('tint_cloth', 0xe4dac4), ('tint_hair', 0x2b2118)]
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



# ═════════ 세 번째 묶음에서 새로 쓰는 도구 ═════════
def interp(prof, t):
    """[(값, t), …] 를 t 로 꺾은선 보간."""
    if t <= prof[0][1]:
        return prof[0][0]
    for (a, ta), (c, tc) in zip(prof, prof[1:]):
        if t <= tc:
            return a + (c - a) * (t - ta) / ((tc - ta) or 1)
    return prof[-1][0]


def floor0(b, v0):
    """v0 번째 꼭짓점부터 땅 밑(z < 0)으로 내려간 것을 땅(z = 0)에 붙인다 — 그 밑면은 fin 이 버린다."""
    b.bm.verts.ensure_lookup_table()
    for i in range(v0, len(b.bm.verts)):
        v = b.bm.verts[i]
        if v.co.z < 0:
            v.co.z = 0.0


def up_faces(b, n0):
    """n0 번째 면부터(열린 판 — 천 · 자국) 아래를 보는 면을 뒤집어 위를 보게."""
    b.bm.normal_update()
    b.bm.faces.ensure_lookup_table()
    for i in range(n0, len(b.bm.faces)):
        fc = b.bm.faces[i]
        if fc.normal.z < 0:
            fc.normal_flip()
    b.bm.normal_update()


def wheel(b, cx, cy, cz, R, w=0.09, d=0.08, n=14, spokes=10, hub=0.11, m='wood', mh='wood_d'):
    """바퀴(굴대 = x): 테 n 토막 · 바퀴살 · 통 · 쇠 테."""
    P = [(cx, cy + (R - d / 2) * math.cos(i * 2 * math.pi / n), cz + (R - d / 2) * math.sin(i * 2 * math.pi / n)) for i in range(n + 1)]
    for p0, p1 in zip(P, P[1:]):
        obox(b, p0, p1, w, d, m, hint=(1, 0, 0), jit=0.03)
    for p0, p1 in zip(P, P[1:]):   # 쇠 테(바깥 얇은 띠)
        q0 = (cx, cy + (p0[1] - cy) * (R + 0.004) / (R - d / 2), cz + (p0[2] - cz) * (R + 0.004) / (R - d / 2))
        q1 = (cx, cy + (p1[1] - cy) * (R + 0.004) / (R - d / 2), cz + (p1[2] - cz) * (R + 0.004) / (R - d / 2))
        obox(b, q0, q1, w * 0.7, 0.012, 'iron', hint=(1, 0, 0), jit=0)
    for k in range(spokes):
        a = k * 2 * math.pi / spokes + 0.15
        limb(b, (cx, cy + hub * math.cos(a), cz + hub * math.sin(a)), (cx, cy + (R - d * 0.9) * math.cos(a), cz + (R - d * 0.9) * math.sin(a)),
             0.022, 0.017, m, seg=4, hint=(1, 0, 0), cap=False, jit=0.02)
    b.cone(hub * 1.05, hub * 0.8, w * 2.4, (cx, cy, cz), mh, seg=8, rot=(0, math.pi / 2, 0), jit=0.02)
    b.cone(hub * 0.55, hub * 0.55, w * 2.9, (cx, cy, cz), 'iron', seg=6, rot=(0, math.pi / 2, 0), jit=0)


def jag_col(b, r, z0, z1, seed, m='red', mb='splinter', M=None, jag=0.16, up=True, seg=10, ring=0.12):
    """둥근 기둥 토막 — up 이면 위 끝(z1)이, 아니면 아래 끝(z0)이 부러져 들쭉날쭉. M = 옮김 행렬."""
    M = M or Matrix.Identity(4)
    rr = random.Random(seed)
    J = [rr.uniform(0.0, jag) * (1.0 if i % 2 else 0.55) for i in range(seg)]
    t = bmesh.new()
    angs = [i * 2 * math.pi / seg for i in range(seg)]
    if up:
        zs = [[z0] * seg, [z1 - ring] * seg, [z1 + j for j in J]]
    else:
        zs = [[z0 - j for j in J], [z0 + ring] * seg, [z1] * seg]
    R = [[t.verts.new((math.cos(a) * r, math.sin(a) * r, z)) for a, z in zip(angs, zz)] for zz in zs]
    for A, C in zip(R, R[1:]):
        for i in range(seg):
            t.faces.new((A[i], A[(i + 1) % seg], C[(i + 1) % seg], C[i]))
    t.faces.new(list(reversed(R[0])) if up else R[-1])   # 성한 끝 마구리
    endco = [v.co.copy() for v in (R[-1] if up else R[0])]
    b._take(t, m, f=lambda v: M @ v, jit=0.03)
    t = bmesh.new()   # 부러진 면(나무 속)
    zc = (z1 + jag * 0.35) if up else (z0 - jag * 0.35)
    c = t.verts.new((0, 0, zc))
    E = [t.verts.new(co) for co in endco]
    for i in range(seg):
        t.faces.new((c, E[i], E[(i + 1) % seg]))
    b._take(t, mb, f=lambda v: M @ v, jit=0.04)
    for k in range(5):   # 가시처럼 삐죽한 나뭇조각
        a = angs[(k * 2 + 1) % seg] + rr.uniform(-0.15, 0.15)
        rr_ = r * rr.uniform(0.55, 0.85)
        zb = (z1 + J[(k * 2 + 1) % seg] * 0.6) if up else (z0 - J[(k * 2 + 1) % seg] * 0.6)
        h = rr.uniform(0.08, 0.17) * (1 if up else -1)
        p0 = M @ Vector((math.cos(a) * rr_, math.sin(a) * rr_, zb - 0.03 * (1 if up else -1)))
        p1 = M @ Vector((math.cos(a) * (rr_ + rr.uniform(-0.02, 0.04)), math.sin(a) * (rr_ + 0.02), zb + h))
        limb(b, tuple(p0), tuple(p1), 0.022, 0.003, 'splinter' if k % 2 else m, seg=3, cap=False, jit=0)



# ═════════ 네 번째 묶음에서 새로 쓰는 도구 ═════════
def straw_bundle(b, p0, p1, r, seed, m='straw', ties=(0.5,), flare=0.14, seg=8, stray=3):
    """짚단 한 단(p0 → p1): 묶은 자리가 잘록하고 두 끝이 조금 벌어진다 · 끝 면은 밝은 짚 속 · 삐져나온 지푸라기 몇 가닥."""
    rr = random.Random(seed)
    F = frame(p0, p1, hint=(0, 0, 1))
    P0, X, Y, Z, L = F
    n0 = nf(b)
    prof = [(r * (1 + flare) * 0.92, 0.0), (r * 1.02, 0.13)]
    for t in ties:
        prof += [(r * 0.98, t - 0.12), (r * 0.86, t), (r * 0.98, t + 0.12)]
    prof += [(r * 1.02, 0.87), (r * (1 + flare) * 0.95, 1.0)]
    prof = sorted(set(prof), key=lambda q: q[1])
    lath(b, F, prof, m, sy=1.0, seg=seg, cap=True, jit=0.08, tone=rr.uniform(0.95, 1.04))
    paint(b, n0, lambda n, p: abs(n.dot(Z)) > 0.9, 'straw_l')
    for t in ties:
        lath(b, F, [(r * 0.9, t - 0.03), (r * 0.9, t + 0.03)], 'straw_d', sy=1.0, seg=seg, cap=False, jit=0.02)
    for i in range(stray):
        e = rr.choice((0, 1))
        a = rr.random() * 6.28
        q0 = P0 + Z * (L * (0.03 if e == 0 else 0.97)) + (X * math.cos(a) + Y * math.sin(a)) * r * 0.7
        q1 = q0 + Z * ((-1 if e == 0 else 1) * rr.uniform(0.06, 0.14) * (L / 0.9)) + (X * math.cos(a) + Y * math.sin(a)) * r * rr.uniform(0.2, 0.6)
        limb(b, tuple(q0), tuple(q1), 0.009, 0.004, 'straw_l', seg=3, cap=False, jit=0)


def ring(b, c, R, r, m, n=12, axis='z', a0=0.0, a1=2 * math.pi, **k):
    """고리(굵기 r) — 토막 n 개로. axis = 고리가 도는 축."""
    k.setdefault('jit', 0.02)
    pts = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        ca, sa = math.cos(a) * R, math.sin(a) * R
        pts.append((c[0] + ca, c[1] + sa, c[2]) if axis == 'z' else (c[0] + ca, c[1], c[2] + sa) if axis == 'y' else (c[0], c[1] + ca, c[2] + sa))
    for p0, p1 in zip(pts, pts[1:]):
        limb(b, p0, p1, r, r, m, seg=5, cap=False, hint=(0, 0, 1) if axis != 'z' else (1, 0, 0), **k)


def snow_top(b, n0, lim=0.7, m='snow', pred=None):
    """n0 번째 면부터 위를 보는 면을 눈으로."""
    paint(b, n0, lambda n, p: n.z > lim and (pred is None or pred(p)), m)


def plank_wall(b, p0, p1, z0, z1, th, m, seed, n=None, gap=0.012, mats=None):
    """세로 널 벽(p0 → p1, xy) — 널마다 밝기 · 키가 조금 다르다."""
    rr = random.Random(seed)
    p0, p1 = Vector((p0[0], p0[1], 0)), Vector((p1[0], p1[1], 0))
    d = p1 - p0
    L = d.length
    n = n or max(2, int(round(L / 0.3)))
    u = d / L
    ang = math.atan2(u.y, u.x)
    for i in range(n):
        c = p0 + u * (L * (i + 0.5) / n)
        h = (z1 - z0) - rr.uniform(0.0, 0.07)
        b.box((L / n - gap, th, h), (c.x, c.y, z0 + h / 2), (mats[i % len(mats)] if mats else m), rot=(0, 0, ang), tone=rr.uniform(0.86, 1.05), jit=0.05)


# ═════════ 1 성돌 · 개어 놓은 솜옷 · 이부자리 · 접은 옷 · 덮은 이불 ═════════
def stone():
    b = B()
    b.box((0.72, 0.52, 0.42), (0, 0, 0), 'stone', bevel=0.045, f=wob(0.05, 4101), jit=0.09)
    fin(b, 'nh_stone', smooth=0, shade=(0.84, 1.05), under=0.22, ao=0.25, ao_lo=0.6, ground=False, facejit=0.05,
        note='성돌 하나(0.72 × 0.52 × 0.42 · 원점 = 가운데 — 들고 나르고 쌓는다)')


stone()


def coat_fold():
    b = B()
    b.box((1.06, 0.78, 0.15), (0, 0, 0.075), 'tint_cloth', bevel=0.055, bseg=2, f=wob(0.02, 4110), jit=0.04)
    b.box((1.0, 0.37, 0.085), (0.0, -0.195, 0.19), 'tint_cloth', bevel=0.035, bseg=2, tone=0.95, jit=0.03)
    b.box((1.0, 0.37, 0.085), (0.0, 0.195, 0.188), 'tint_cloth', bevel=0.035, bseg=2, tone=0.9, jit=0.03)
    for i in range(6):   # 누빈 줄
        b.box((0.012, 0.74, 0.01), (-0.42 + i * 0.168, 0, 0.234), 'tint_cloth', tone=0.74, jit=0)
    b.box((0.46, 0.05, 0.02), (0.0, -0.385, 0.175), 'robe_w', rot=(0.5, 0, 0), jit=0)   # 흰 동정
    fin(b, 'nh_coat_fold', smooth=40, shade=(0.84, 1.04), under=0.2, ao=0.2, ao_lo=0.55, note='개어 놓은 솜옷 한 벌(1.06 × 0.78 · 높이 0.24 · 천 tint_cloth)')


coat_fold()


def bedroll():
    b = B()
    b.box((0.7, 0.5, 0.1), (0, 0, 0.05), 'blanket', bevel=0.04, bseg=2, f=wob(0.03, 4120), jit=0.05)
    b.box((0.66, 0.46, 0.075), (0.01, 0.0, 0.135), 'blanket_l', bevel=0.03, bseg=2, tone=0.97, jit=0.05)
    b.cone(0.055, 0.055, 0.5, (-0.3, 0, 0.14), 'blanket', seg=8, rot=(math.pi / 2, 0, 0), jit=0.04)   # 말아 접은 끝
    for s in (-0.14, 0.14):   # 묶은 끈
        b.box((0.71, 0.03, 0.19), (0, s, 0.092), 'rope', jit=0.02)
    fin(b, 'nh_bedroll', smooth=40, shade=(0.84, 1.04), ao=0.15, ao_lo=0.55, note='개어 묶어 둔 이부자리(0.7 × 0.5 · 높이 0.19)')


bedroll()


def robe_folded():
    b = B()
    b.box((0.62, 0.46, 0.1), (0, 0, 0.05), 'robe_blue', bevel=0.035, bseg=2, f=wob(0.015, 4130), jit=0.04)
    b.box((0.58, 0.42, 0.07), (0, 0.01, 0.133), 'robe_blue', bevel=0.025, bseg=2, tone=0.9, jit=0.04)
    b.box((0.64, 0.06, 0.03), (0, -0.05, 0.178), 'sash', bevel=0.008, jit=0.02)   # 띠
    for s in (-1, 1):   # 깃(흰 동정이 V 로)
        b.box((0.035, 0.2, 0.012), (s * 0.05, 0.1, 0.172), 'robe_w', rot=(0, 0, s * 0.42), jit=0)
    fin(b, 'nh_robe_folded', smooth=40, shade=(0.86, 1.04), ao=0.12, ao_lo=0.55, note='접어 둔 푸른 옷(0.62 × 0.46 · 높이 0.19 · 띠 · 흰 깃)')


robe_folded()


def blanket():
    b = B()
    W, Ln = 0.66, 1.05

    def top(u, v):
        x, y = (u - 0.5) * W, (v - 0.5) * Ln
        e = max(abs(u - 0.5) * 2, abs(v - 0.5) * 2)
        z = 0.115 + 0.02 * math.sin(v * 9.0 + 0.6) * math.cos(u * 5.0) - 0.085 * max(0.0, e - 0.72) / 0.28
        return (x, y, z)
    shell(b, 6, 8, top, lambda u, v: ((u - 0.5) * W * 0.98, (v - 0.5) * Ln * 0.98, 0.0), 'quilt_navy', jit=0.05)
    for i in range(1, 6):   # 누빈 줄
        v = i / 6
        b.box((W * 0.9, 0.012, 0.008), (0, (v - 0.5) * Ln, 0.118 + 0.02 * math.sin(v * 9.0 + 0.6)), 'quilt_navy', tone=0.72, jit=0)
    fin(b, 'nh_blanket', smooth=45, shade=(0.86, 1.04), ao=0.15, ao_lo=0.6, ground=False, note='덮어 준 누비이불(0.66 × 1.05 · 높이 0.13 · 원점 = 밑 가운데)')


blanket()


# ═════════ 2 짚 — 짚단 · 세운 볏단 · 짚 더미 · 눈 덮인 짚 더미 ═════════
def straw_one():
    b = B()
    straw_bundle(b, (-0.45, 0, 0), (0.45, 0, 0), 0.2, 4201, ties=(0.5,), stray=5)
    fin(b, 'nh_straw_bundle', smooth=40, shade=(0.84, 1.05), ao=0.2, ao_lo=0.6, ground=False, note='짚단 한 단(누움 · 길이 0.9 x · 굵기 ≈0.44 · 원점 = 가운데)')


straw_one()


def straw_stook():
    b = B()
    rr = random.Random(4210)
    b.lathe([(0.52, 0.0), (0.47, 0.18), (0.3, 0.52), (0.22, 0.6), (0.27, 0.7), (0.34, 0.82)], (0, 0, 0), 'straw', seg=10, cap=True, jit=0.09)
    b.lathe([(0.235, 0.57), (0.235, 0.63)], (0, 0, 0), 'straw_d', seg=10, cap=False, jit=0.02)
    for i in range(9):   # 위로 벌어진 이삭 끝
        a = i * 0.7 + rr.random() * 0.3
        r0 = rr.uniform(0.08, 0.2)
        limb(b, (math.cos(a) * r0, math.sin(a) * r0, 0.68), (math.cos(a) * (r0 + 0.2), math.sin(a) * (r0 + 0.2), 0.86 + rr.uniform(0, 0.08)), 0.03, 0.01, 'straw_l', seg=4, cap=False, jit=0.04)
    for i in range(6):   # 바닥에 벌어진 밑동 주름
        a = i * 1.05
        b.box((0.03, 0.02, 0.4), (math.cos(a) * 0.46, math.sin(a) * 0.46, 0.22), 'straw_d', rot=(0, 0, a), tone=0.9, jit=0.02)
    n0 = nf(b)
    snow_lump(b, (0.05, 0.02, 0.83), 0.2, 4212, sc=(1.25, 1.1, 0.4))
    fin(b, 'nh_straw_stook', smooth=40, shade=(0.8, 1.05), ao=0.3, ao_lo=0.55, note='세워 둔 짚단(밑 지름 ≈1.0 · 높이 ≈0.9 · 위에 눈 조금)')


straw_stook()


def straw_pile():
    b = B()
    straw_bundle(b, (-0.55, 0.32, 0.33), (0.55, 0.30, 0.33), 0.31, 4221, ties=(0.3, 0.7), stray=4)
    straw_bundle(b, (-0.56, -0.31, 0.33), (0.54, -0.33, 0.33), 0.31, 4222, ties=(0.3, 0.7), stray=4)
    straw_bundle(b, (-0.5, 0.02, 0.84), (0.58, -0.03, 0.84), 0.3, 4223, ties=(0.3, 0.7), stray=4)
    n0 = nf(b)
    snow_lump(b, (0.0, 0.0, 1.13), 0.34, 4225, sc=(1.5, 0.8, 0.3))
    fin(b, 'nh_straw', smooth=40, shade=(0.8, 1.05), ao=0.4, ao_lo=0.5, note='짚단 세 단 쌓은 더미(x ±0.62 · y ±0.66 · 높이 ≈1.2 · 위에 눈 조금)')


straw_pile()


def straw_heap():
    b = B()
    rr = random.Random(4230)
    for i in range(5):   # f05 의 자리 그대로: x = (i%3)*0.5−0.5 · 높이 0.25 + ⌊i/3⌋*0.4 · three z = (i%2)*0.3 · 돌림 i*0.3
        cx, cz, cy = (i % 3) * 0.5 - 0.5, 0.25 + (i // 3) * 0.4, -((i % 2) * 0.3)
        a = -i * 0.3
        dx, dy = math.cos(a) * 0.45, math.sin(a) * 0.45
        straw_bundle(b, (cx - dx, cy - dy, cz), (cx + dx, cy + dy, cz), 0.21, 4231 + i, ties=(0.5,), stray=3)
    v0 = nvt(b)
    n0 = nf(b)
    b.ball(0.7, (0, -0.1, 0.56), 'snow', sub=2, scale=(1.2, 0.8, 0.34), f=wob(0.1, 4238), jit=0.03)
    fin(b, 'nh_straw_heap', smooth=40, shade=(0.8, 1.05), ao=0.4, ao_lo=0.5, note='눈 덮인 짚단 다섯 단(x −1.0…1.0 · 높이 ≈0.8)')


straw_heap()


# ═════════ 3 돗자리 · 멍석 · 낡은 멍석 · 상보 ═════════
def mat_fine():
    b = B()
    n = 13
    for i in range(n):
        b.box((2.6 / n - 0.004, 2.2, 0.03), (-1.3 + (i + 0.5) * 2.6 / n, 0, 0.018), 'reed', tone=1.0 if i % 2 else 0.93, jit=0.04)
    for s in (-1, 1):
        b.box((0.09, 2.22, 0.036), (s * 1.275, 0, 0.02), 'mat_edge', jit=0.03)
    for s in (-1, 1):
        b.box((2.6, 0.05, 0.034), (0, s * 1.09, 0.019), 'reed_d', jit=0.03)
    fin(b, 'nh_mat', smooth=0, shade=(0.92, 1.02), ao=0.1, ao_lo=0.7, note='돗자리(2.6 × 2.2 · 두께 0.04 · 짙은 단)')


mat_fine()


def mungseok():
    b = B()
    n = 8
    for i in range(n):   # 새끼로 엮은 굵은 줄(긴 쪽으로)
        y = -0.8 + (i + 0.5) * 1.6 / n
        b.box((2.36, 1.6 / n - 0.006, 0.05), (0, y, 0.028), 'straw', bevel=0.012, tone=1.0 if i % 2 else 0.92, jit=0.06)
    for j in range(11):   # 날줄 자국
        x = -1.1 + j * 0.22
        b.box((0.014, 1.58, 0.006), (x, 0, 0.056), 'straw_d', tone=0.85, jit=0)
    for s in (-1, 1):   # 가장자리 테
        limb(b, (-1.2, s * 0.8, 0.035), (1.2, s * 0.8, 0.035), 0.035, 0.035, 'straw_d', seg=5, cap=True, jit=0.04)
        limb(b, (s * 1.2, -0.8, 0.035), (s * 1.2, 0.8, 0.035), 0.035, 0.035, 'straw_d', seg=5, cap=True, jit=0.04)
    fin(b, 'nh_mungseok', smooth=30, shade=(0.9, 1.03), ao=0.1, ao_lo=0.65, note='멍석(2.4 × 1.6 · 두께 0.06)')


mungseok()


def mat_old():
    b = B()
    for i in range(5):
        y = -0.45 + (i + 0.5) * 0.18
        b.box((0.95, 0.172, 0.045), (-0.2, y, 0.025), 'straw_old', bevel=0.01, tone=1.0 if i % 2 else 0.9, jit=0.07)
    n0 = nf(b)
    b.cone(0.15, 0.14, 0.9, (0.42, 0, 0.15), 'straw_old', seg=9, rot=(math.pi / 2, 0, 0), jit=0.07)   # 말린 쪽
    b.cone(0.09, 0.09, 0.905, (0.42, 0, 0.15), 'straw_d', seg=7, rot=(math.pi / 2, 0, 0), jit=0.02)
    for s in (-0.25, 0.25):
        ring(b, (0.42, s, 0.15), 0.155, 0.012, 'rope', n=8, axis='y')
    b.box((0.2, 0.16, 0.05), (-0.62, 0.36, 0.03), 'straw_d', rot=(0, 0, 0.5), tone=0.8, jit=0.05)   # 해진 귀
    snow_lump(b, (-0.3, -0.05, 0.05), 0.16, 4311, sc=(1.6, 1.3, 0.22))
    fin(b, 'nh_mat_old', smooth=35, shade=(0.84, 1.04), ao=0.2, ao_lo=0.55, note='낡은 멍석(반쯤 말림 · 1.3 × 0.9 · 높이 0.3)')


mat_old()


def runner():
    b = B()
    b.box((0.5, 1.2, 0.018), (0, 0, 0.011), 'tint_cloth', jit=0.03)
    for s in (-1, 1):
        b.box((0.5, 0.05, 0.02), (0, s * 0.55, 0.012), 'tint_cloth', tone=0.72, jit=0)
        for i in range(7):
            b.box((0.018, 0.07, 0.008), (-0.21 + i * 0.07, s * 0.635, 0.006), 'gold', jit=0)
    fin(b, 'nh_runner', smooth=0, shade=(0.94, 1.02), ao=0.05, ao_lo=0.8, note='상 위에 까는 보(0.5 × 1.2 · 천 tint_cloth · 금빛 술)')


runner()


# ═════════ 4 땔감 거리 — 빈 궤짝 · 마른 덤불 · 부러진 창 자루 · 땔감 부스러기 · 부서진 수레바퀴 ═════════
def crate_empty():
    b = B()
    v0 = nvt(b)
    W, D, Hh, T = 0.9, 0.7, 0.5, 0.035
    b.box((W, D, T), (0, 0, T / 2), 'wood_old', jit=0.06)
    for s in (-1, 1):
        plank_wall(b, (-W / 2, s * (D / 2 - T / 2)), (W / 2, s * (D / 2 - T / 2)), T, Hh, T, 'wood_old', 4401 + s, n=4)
        plank_wall(b, (s * (W / 2 - T / 2), -D / 2 + T), (s * (W / 2 - T / 2), D / 2 - T), T, Hh, T, 'wood_old', 4405 + s, n=3)
    for s in (-1, 1):   # 띠 널 · 쇠 귀
        b.box((W + 0.02, 0.02, 0.07), (0, s * (D / 2 + 0.005), Hh * 0.72), 'wood_d', jit=0.03)
        for sx in (-1, 1):
            b.box((0.05, 0.05, 0.1), (sx * (W / 2 - 0.01), s * (D / 2 - 0.01), Hh * 0.72), 'iron', jit=0)
    n0 = nf(b)
    b.ball(0.26, (0.08, 0.05, 0.12), 'snow', sub=1, scale=(1.4, 1.1, 0.4), f=wob(0.15, 4411), jit=0.03)   # 속에 쌓인 눈
    xform(b, v0, Matrix.Translation((0, 0, 0.0)) @ Matrix.Rotation(0.26, 4, 'Y'))
    drop(b, v0, to=-0.01)
    v1 = nvt(b)
    b.box((0.86, 0.66, 0.03), (0.72, 0.1, 0.2), 'wood_old', rot=(0.0, -0.42, 0.2), jit=0.06)   # 기대 놓인 뚜껑
    drop(b, v1, to=-0.01)
    fin(b, 'nh_crate_empty', smooth=0, shade=(0.8, 1.05), ao=0.3, ao_lo=0.5, facejit=0.04, note='빈 궤짝(기울어짐 · 속에 눈 · 곁에 뚜껑 · 1.6 × 0.8 · 높이 ≈0.7)')


crate_empty()


def brush_dry():
    b = B()
    rr = random.Random(4420)
    for i in range(11):
        a = i * 0.57 + rr.random() * 0.4
        r0 = rr.uniform(0.02, 0.12)
        h = rr.uniform(0.6, 1.1)
        sp = rr.uniform(0.2, 0.5)
        p0 = (math.cos(a) * r0, math.sin(a) * r0, 0.0)
        pm = (math.cos(a) * (r0 + sp * 0.45), math.sin(a) * (r0 + sp * 0.45), h * 0.55)
        p1 = (math.cos(a + 0.3) * (r0 + sp), math.sin(a + 0.3) * (r0 + sp), h)
        limb(b, p0, pm, 0.022, 0.014, 'twig', seg=4, cap=False, jit=0.05)
        limb(b, pm, p1, 0.014, 0.005, 'twig', seg=4, cap=False, jit=0.05)
        if i % 2 == 0:
            p2 = (pm[0] + math.cos(a - 0.9) * 0.22, pm[1] + math.sin(a - 0.9) * 0.22, pm[2] + 0.22)
            limb(b, pm, p2, 0.01, 0.004, 'twig_l', seg=3, cap=False, jit=0.04)
        if i % 3 == 0:
            snow_lump(b, (p1[0], p1[1], p1[2] - 0.02), 0.06, 4425 + i, sc=(1.3, 1.1, 0.6))
    snow_lump(b, (0.0, 0.0, 0.03), 0.3, 4429, sc=(1.3, 1.2, 0.25))
    fin(b, 'nh_brush_dry', smooth=30, shade=(0.74, 1.06), ao=0.3, ao_lo=0.55, note='성벽 밑 마른 덤불(너비 ≈1.2 · 높이 ≈1.1 · 가지 끝 눈)')


brush_dry()


def spear_broken():
    b = B()
    S3 = [((-0.8, -0.1, 0.05), (0.75, 0.12, 0.06), True), ((-0.55, 0.22, 0.06), (0.6, -0.28, 0.13), False), ((-0.3, -0.3, 0.05), (0.45, 0.3, 0.19), False)]
    for i, (p0, p1, head) in enumerate(S3):
        limb(b, p0, p1, 0.026, 0.023, 'wood_old' if i else 'wood', seg=6, cap=True, jit=0.05)
        F = frame(p0, p1)
        q = Vector(p0)
        for k in range(3):   # 부러진 끝의 가시
            d = Vector(((k - 1) * 0.012, (k % 2) * 0.012, 0.004 * k))
            limb(b, tuple(q + d), tuple(q + d - F[3] * (0.05 + 0.02 * k)), 0.008, 0.001, 'splinter', seg=3, cap=False, jit=0)
        if head:   # 창날
            e = Vector(p1)
            b.cone(0.03, 0.03, 0.06, tuple(e + F[3] * 0.02), 'iron', seg=6, f=None, rot=(0, math.pi / 2, math.atan2(F[3].y, F[3].x)), jit=0)
            fcone(b, frame(tuple(e + F[3] * 0.04), tuple(e + F[3] * 0.3)), 0, 1, 0.03, 0.002, 'iron_l', seg=4, jit=0.02)
    n0 = nf(b)
    snow_lump(b, (0.1, 0.0, 0.03), 0.22, 4441, sc=(1.7, 1.3, 0.2))
    fin(b, 'nh_spear_broken', smooth=30, shade=(0.82, 1.05), ao=0.15, ao_lo=0.55, note='부러진 창 자루 셋(하나는 창날 · x −0.8…1.05 · 높이 ≈0.22)')


spear_broken()


def wood_scrap():
    b = B()
    rr = random.Random(4450)
    for i in range(6):
        a = rr.random() * 3.14
        L = rr.uniform(0.3, 0.55)
        c = (rr.uniform(-0.25, 0.25), rr.uniform(-0.18, 0.18), 0.05 + (i // 3) * 0.09)
        p0 = (c[0] - math.cos(a) * L / 2, c[1] - math.sin(a) * L / 2, c[2])
        p1 = (c[0] + math.cos(a) * L / 2, c[1] + math.sin(a) * L / 2, c[2] + rr.uniform(-0.02, 0.05))
        n0 = nf(b)
        if i % 2:
            limb(b, p0, p1, 0.05, 0.045, 'log', seg=6, cap=True, jit=0.06)
            paint(b, n0, lambda n, p, F=frame(p0, p1): abs(n.dot(F[3])) > 0.9, 'splinter')
        else:
            obox(b, p0, p1, 0.09, 0.05, 'splinter', hint=(0, 0, 1), tone=rr.uniform(0.82, 1.0), jit=0.06)
    for i in range(7):   # 나무 부스러기
        b.box((0.07, 0.03, 0.015), (rr.uniform(-0.45, 0.45), rr.uniform(-0.35, 0.35), 0.012), 'wood_l', rot=(0, 0, rr.random() * 3), tone=rr.uniform(0.8, 1.0), jit=0.03)
    snow_lump(b, (-0.3, 0.2, 0.02), 0.14, 4455, sc=(1.5, 1.2, 0.25))
    fin(b, 'nh_wood_scrap', smooth=30, shade=(0.82, 1.05), ao=0.15, ao_lo=0.55, note='땔감 부스러기(토막 여섯 · 0.9 × 0.7 · 높이 ≈0.2)')


wood_scrap()


def wheel_broken():
    b = B()
    R, n = 0.5, 14
    P = [((R - 0.04) * math.cos(i * 2 * math.pi / n), (R - 0.04) * math.sin(i * 2 * math.pi / n), 0.07 + 0.05 * math.cos(i * 2 * math.pi / n)) for i in range(n + 1)]
    for i, (p0, p1) in enumerate(zip(P, P[1:])):
        if i in (3, 4, 5):   # 부서져 빠진 테
            continue
        obox(b, p0, p1, 0.08, 0.09, 'wood_old', hint=(0, 0, 1), jit=0.05)
    hubc = Vector((0, 0, 0.1))
    for k in range(10):
        a = k * 2 * math.pi / 10 + 0.15
        full = not (2 <= k <= 3)
        rr_ = (R - 0.08) if full else 0.24
        e = Vector((rr_ * math.cos(a), rr_ * math.sin(a), 0.07 + 0.05 * math.cos(a) * rr_ / R))
        limb(b, tuple(hubc + Vector((0.09 * math.cos(a), 0.09 * math.sin(a), 0))), tuple(e), 0.022, 0.018, 'wood', seg=4, cap=not full, jit=0.03)
    b.cone(0.1, 0.085, 0.2, tuple(hubc), 'wood_d', seg=8, jit=0.03)
    b.cone(0.05, 0.05, 0.24, tuple(hubc), 'iron', seg=6, jit=0)
    obox(b, (0.3, 0.5, 0.04), (0.62, 0.3, 0.05), 0.08, 0.09, 'wood_old', hint=(0, 0, 1), jit=0.05)   # 떨어져 나온 테 조각
    n0 = nf(b)
    snow_lump(b, (-0.36, 0.0, 0.1), 0.2, 4461, sc=(1.0, 1.9, 0.3))
    snow_lump(b, (0.1, -0.25, 0.03), 0.2, 4462, sc=(1.5, 1.0, 0.22))
    fin(b, 'nh_wheel_broken', smooth=30, shade=(0.8, 1.05), ao=0.2, ao_lo=0.5, note='부서진 수레바퀴(누움 · 지름 1.0 · 테 한쪽이 빠짐)')


wheel_broken()


# ═════════ 5 화톳불에 넣을 것 — 부러진 화살 · 군막 말뚝 · 솔가지 · 줄 사리 · 화살 하나 ═════════
def arrow_parts(b, p0, p1, fletch=True, head=False, r=0.012, m='wood_l'):
    limb(b, p0, p1, r, r * 0.9, m, seg=4, cap=False, jit=0.03)
    F = frame(p0, p1, hint=(0, 0, 1))
    P0, X, Y, Z, L = F
    if fletch:
        for k in range(3):
            a = k * 2 * math.pi / 3 + 0.4
            u = X * math.cos(a) + Y * math.sin(a)
            quad(b, 'feather', [tuple(P0 + Z * 0.03 + u * r), tuple(P0 + Z * 0.22 + u * r), tuple(P0 + Z * 0.19 + u * 0.05), tuple(P0 + Z * 0.02 + u * 0.055)], tone=1.0 if k else 0.86, jit=0)
    if head:
        fcone(b, frame(tuple(P0 + Z * (L - 0.01)), tuple(P0 + Z * (L + 0.09))), 0, 1, 0.026, 0.001, 'iron', seg=4, jit=0)


def arrow():
    b = B()
    arrow_parts(b, (0, 0.45, 0), (0, -0.38, 0), fletch=True, head=True, r=0.016)
    b.cone(0.02, 0.02, 0.03, (0, 0.445, 0), 'red_d', seg=5, rot=(math.pi / 2, 0, 0), jit=0)
    fin(b, 'nh_arrow', smooth=0, shade=(0.95, 1.02), ao=0.08, ao_lo=0.8, ground=False, note='화살 하나(길이 0.92 · 살촉이 −y(three +z) · 깃이 +y · 원점 = 가운데)')


arrow()


def arrows_broken():
    b = B()
    rr = random.Random(4510)
    for i in range(7):
        a = rr.uniform(-0.5, 0.5) + (math.pi / 2 if i % 3 == 2 else 0)
        L = rr.uniform(0.45, 0.9)
        c = (rr.uniform(-0.12, 0.12), rr.uniform(-0.1, 0.1), 0.025 + i * 0.012)
        p0 = (c[0] - math.cos(a) * L / 2, c[1] - math.sin(a) * L / 2, c[2])
        p1 = (c[0] + math.cos(a) * L / 2, c[1] + math.sin(a) * L / 2, c[2] + rr.uniform(0.0, 0.04))
        arrow_parts(b, p0, p1, fletch=i % 2 == 0, head=False, r=0.013, m='wood_l' if i % 3 else 'wood_old')
        F = frame(p0, p1)
        for k in range(2):
            q = Vector(p1) + Vector((0.006 * k, 0.004, 0.004 * k))
            limb(b, tuple(q), tuple(q + F[3] * (0.04 + 0.02 * k)), 0.007, 0.001, 'splinter', seg=3, cap=False, jit=0)
    ring(b, (0.0, 0.0, 0.05), 0.07, 0.008, 'rope', n=6, axis='x')
    fin(b, 'nh_arrows_broken', smooth=0, shade=(0.86, 1.04), ao=0.1, ao_lo=0.6, note='부러진 화살 일곱(≈0.95 × 0.6 · 높이 0.13)')


arrows_broken()


def tent_pegs():
    b = B()
    rr = random.Random(4520)
    for i in range(6):
        a = rr.uniform(-0.4, 0.4) + (1.2 if i == 5 else 0)
        L = 0.7
        c = (rr.uniform(-0.1, 0.1), -0.2 + i * 0.075 + rr.uniform(-0.01, 0.01), 0.04 + (0.06 if i in (2, 4) else 0))
        p0 = (c[0] - math.cos(a) * L / 2, c[1] - math.sin(a) * L / 2, c[2])
        p1 = (c[0] + math.cos(a) * L / 2, c[1] + math.sin(a) * L / 2, c[2])
        F = frame(p0, p1, hint=(0, 0, 1))
        fbox(b, F, 0.0, 0.78, 0.06, 0.06, 'wood' if i % 2 else 'wood_old', jit=0.06)
        fbox(b, F, 0.78, 1.0, 0.06, 0.06, 'wood_l', taper=-0.9, dtaper=-0.9, jit=0.04)   # 깎은 끝
        fbox(b, F, 0.07, 0.11, 0.075, 0.075, 'wood_d', jit=0)   # 줄 거는 턱
    ring(b, (-0.3, 0.25, 0.03), 0.1, 0.012, 'rope', n=8)
    ring(b, (-0.3, 0.25, 0.05), 0.085, 0.012, 'rope', n=8)
    fin(b, 'nh_tent_pegs', smooth=0, shade=(0.84, 1.04), ao=0.12, ao_lo=0.55, note='군막 말뚝 여섯 + 줄(≈0.9 × 0.7 · 높이 0.14)')


tent_pegs()


def pine_twigs():
    b = B()
    rr = random.Random(4530)
    for i in range(6):
        a = rr.uniform(-0.45, 0.45)
        L = rr.uniform(0.8, 1.2)
        c = (rr.uniform(-0.1, 0.1), rr.uniform(-0.15, 0.15), 0.04 + i * 0.022)
        p0 = (c[0] - math.cos(a) * L / 2, c[1] - math.sin(a) * L / 2, c[2])
        p1 = (c[0] + math.cos(a) * L / 2, c[1] + math.sin(a) * L / 2, c[2] + 0.05)
        limb(b, p0, p1, 0.022, 0.01, 'bark_pine', seg=4, cap=False, jit=0.05)
        for k in range(3):   # 솔잎 뭉치
            t = 0.5 + k * 0.2
            q = Vector(p0).lerp(Vector(p1), t) + Vector((rr.uniform(-0.05, 0.05), rr.uniform(-0.08, 0.08), 0.04))
            blob(b, q, rr.uniform(0.1, 0.15), 'pine' if (i + k) % 2 else 'pine_l', sc=(1.3, 1.0, 0.55), seed=4531 + i * 5 + k, sub=1, flat=0.3, k=0.2, rot=a)
    fin(b, 'nh_pine_twigs', smooth=30, shade=(0.8, 1.06), ao=0.2, ao_lo=0.55, note='솔가지 여섯(≈1.3 × 0.8 · 높이 ≈0.3)')


pine_twigs()


def rope_coil():
    b = B()
    for k in range(4):
        ring(b, (0.0 + k * 0.006, 0.0, 0.035 + k * 0.05), 0.22 - k * 0.012, 0.03, 'rope', n=14, a0=k * 0.4, a1=k * 0.4 + 2 * math.pi, tone=1.0 if k % 2 else 0.88, jit=0)
    limb(b, (0.2, 0.0, 0.19), (0.34, 0.2, 0.03), 0.028, 0.028, 'rope', seg=5, cap=True, jit=0.02)
    limb(b, (0.34, 0.2, 0.03), (0.5, 0.22, 0.028), 0.028, 0.026, 'rope', seg=5, cap=True, jit=0.02)
    fin(b, 'nh_rope_coil', smooth=40, shade=(0.84, 1.05), ao=0.12, ao_lo=0.55, note='사려 놓은 줄(지름 ≈0.5 · 높이 0.22)')


rope_coil()


# ═════════ 6 전립(벗어 든 것) · 지팡이 · 수염 · 멀리 선 군사 ═════════
def hat_held():
    b = B()
    b.lathe([(0.27, 0.0), (0.275, 0.012), (0.15, 0.03)], (0, 0, 0), 'felt_blk', seg=12, cap=True, jit=0.03)
    b.lathe([(0.15, 0.03), (0.145, 0.1), (0.115, 0.165), (0.05, 0.195), (0.001, 0.2)], (0, 0, 0), 'felt_blk', seg=10, cap=False, tone=0.9, jit=0.03)
    b.lathe([(0.152, 0.032), (0.15, 0.06)], (0, 0, 0), 'red', seg=10, cap=False, jit=0)
    b.ball(0.035, (0, 0, 0.215), 'red', sub=1, jit=0)
    limb(b, (0.0, 0.0, 0.22), (0.07, -0.02, 0.12), 0.012, 0.02, 'red', seg=4, cap=False, jit=0)   # 상모(붉은 술)
    fin(b, 'nh_hat_held', smooth=40, shade=(0.9, 1.05), ao=0.1, ao_lo=0.6, ground=False, note='벗어 든 전립(챙 지름 0.55 · 높이 0.25 · 붉은 띠와 술 · 원점 = 챙 밑 가운데)')


hat_held()


def staff():
    b = B()
    P = [(0, 0, 0), (0.012, 0.0, 0.32), (-0.008, 0.01, 0.7), (0.006, 0.0, 1.0)]
    for p0, p1 in zip(P, P[1:]):
        limb(b, p0, p1, 0.024, 0.022, 'wood_old', seg=5, cap=True, jit=0.05)
    b.ball(0.034, (0.008, 0.0, 1.03), 'wood_old', sub=1, scale=(1, 1, 0.8), tone=0.9, jit=0.04)
    limb(b, (-0.003, 0.006, 0.55), (-0.05, 0.02, 0.62), 0.012, 0.004, 'wood_old', seg=3, cap=False, jit=0)   # 옹이 가지
    fin(b, 'nh_staff', smooth=30, shade=(0.86, 1.05), ao=0.1, ao_lo=0.7, ground=False, note='지팡이(높이 1.06 · 원점 = 밑)')


staff()


def beard():
    b = B()
    for s in (-1, 1):   # 콧수염(cs_mustache 와 같은 자리)
        b.box((0.1, 0.03, 0.03), (s * 0.052, -0.262, 1.565), 'tint_hair', rot=(0, s * 0.3, 0), bevel=0.008, jit=0)
        b.box((0.04, 0.026, 0.06), (s * 0.105, -0.258, 1.535), 'tint_hair', rot=(0, s * 0.12, 0), bevel=0.006, tone=0.95, jit=0)
    b.box((0.13, 0.04, 0.17), (0, -0.25, 1.41), 'tint_hair', bevel=0.014, jit=0.03,
          f=lambda v: Vector((v.x * (1 - 0.62 * max(0.0, -v.z) / 0.085), v.y + 0.02 * max(0.0, -v.z) / 0.085, v.z)))   # 길게 내려온 턱수염(끝이 모인다)
    fin(b, 'nh_beard', smooth=30, shade=(0.92, 1.03), ao=0.05, ao_lo=0.8, ground=False, origin=(0, 0, 0), note='수염(콧수염 + 긴 턱수염 · 털 tint_hair · 사람 원점 기준 얼굴 앞 y −0.26 · z 1.33…1.58)')


beard()


def qing_far():
    b = B()
    b.lathe([(0.3, 0.0), (0.27, 0.5), (0.2, 0.95), (0.24, 1.2), (0.16, 1.32)], (0, 0, 0), 'navy', seg=6, cap=True, jit=0.05, scale=(1.0, 0.72, 1.0))
    b.box((0.62, 0.2, 0.5), (0, 0, 0.98), 'navy', bevel=0.06, tone=0.92, jit=0.04)   # 어깨 · 팔
    b.lathe([(0.215, 0.74), (0.215, 0.8)], (0, 0, 0), 'qhat', seg=6, cap=False, jit=0, scale=(1.0, 0.74, 1.0))   # 허리띠
    b.ball(0.2, (0, 0, 1.5), 'skin', sub=1, scale=(1, 0.95, 1.0), jit=0.02)
    b.cone(0.36, 0.05, 0.3, (0, 0, 1.78), 'qhat', seg=8, jit=0.03)
    b.ball(0.05, (0, 0, 1.95), 'red', sub=1, jit=0)
    fin(b, 'nh_qing_far', smooth=40, shade=(0.8, 1.05), ao=0.3, ao_lo=0.6, note='멀리 줄지어 선 군사(저폴리 · 높이 2.0 · 여럿을 한 번에 그린다)')


qing_far()


# ═════════ 7 물독 · 물동이 · 눈 담은 통 · 눈사람 ═════════
def water_jar():
    b = B()
    b.lathe([(0.02, 0.0), (0.32, 0.03), (0.46, 0.3), (0.5, 0.55), (0.42, 0.82), (0.3, 0.92), (0.33, 0.955), (0.335, 0.97), (0.29, 0.965), (0.27, 0.9), (0.38, 0.8), (0.45, 0.55), (0.42, 0.3), (0.3, 0.08), (0.02, 0.07)],
            (0, 0, 0), 'jar', seg=14, cap=True, jit=0.05)
    n0 = nf(b)
    b.lathe([(0.505, 0.5), (0.505, 0.56)], (0, 0, 0), 'jar_l', seg=14, cap=False, jit=0.02)   # 띠 무늬
    b.lathe([(0.47, 0.34), (0.487, 0.39)], (0, 0, 0), 'jar_l', seg=14, cap=False, jit=0.02)
    paint(b, 0, lambda n, p: math.hypot(p.x, p.y) < 0.44 and p.z > 0.06 and (n.x * p.x + n.y * p.y) < 0 and p.z < 0.9, 'jar_d')
    # 곁에 내려놓은 뚜껑(나무 · 눈)
    v0 = nvt(b)
    n1 = nf(b)
    b.cone(0.36, 0.36, 0.035, (0, 0, 0.0), 'wood', seg=12, jit=0.05)
    b.box((0.5, 0.06, 0.04), (0, 0, 0.035), 'wood_d', jit=0.03)
    b.ball(0.3, (0.02, 0.0, 0.03), 'snow', sub=1, scale=(1.05, 1.05, 0.16), f=wob(0.12, 4711), jit=0.03)
    xform(b, v0, Matrix.Translation((0.5, -0.3, 0.06)) @ Matrix.Rotation(-0.2, 4, 'Y'))
    fin(b, 'nh_water_jar', smooth=40, shade=(0.8, 1.05), ao=0.35, ao_lo=0.5, note='물독(배 지름 1.0 · 높이 0.97 · 속이 빔) + 곁에 내려놓은 눈 덮인 뚜껑(x 0.5 · y −0.3)')


water_jar()


def bucket_parts(b, r0, r1, h, wood='wood', staves=10):
    b.lathe([(r0, 0.0), (r1, h), (r1 - 0.016, h), (r0 - 0.012, 0.025), (0.001, 0.025)], (0, 0, 0), wood, seg=staves, cap=True, jit=0.07)
    for z in (h * 0.2, h * 0.82):
        rz = r0 + (r1 - r0) * z / h
        b.lathe([(rz + 0.004, z - 0.012), (rz + 0.005, z + 0.012)], (0, 0, 0), 'iron', seg=staves, cap=False, jit=0)


def bucket():
    b = B()
    bucket_parts(b, 0.12, 0.15, 0.3)
    for s in (-1, 1):
        b.box((0.02, 0.035, 0.07), (s * 0.15, 0, 0.3), 'wood_d', jit=0)
    ring(b, (0, 0, 0.3), 0.15, 0.009, 'rope', n=8, axis='y', a0=0.0, a1=math.pi)   # 손잡이 줄
    fin(b, 'nh_bucket', smooth=30, shade=(0.84, 1.05), ao=0.12, ao_lo=0.55, ground=False, note='물동이(나무 통 · 밑 지름 0.24 · 위 0.3 · 높이 0.3 · 손잡이 줄 · 원점 = 밑 가운데)')


bucket()


def snow_tub():
    b = B()
    bucket_parts(b, 0.16, 0.2, 0.22, wood='wood_old')
    b.ball(0.185, (0, 0, 0.2), 'snow', sub=2, scale=(1, 1, 0.62), f=wob(0.08, 4731), jit=0.03)
    fin(b, 'nh_snow_tub', smooth=30, shade=(0.84, 1.05), ao=0.12, ao_lo=0.55, ground=False, note='눈을 퍼 담은 통(지름 0.4 · 높이 0.32 · 원점 = 밑 가운데)')


snow_tub()


def snowman():
    b = B()
    b.ball(0.42, (0, 0, 0.38), 'snow', sub=2, scale=(1, 1, 0.94), f=wob(0.035, 4741), jit=0.03)
    b.ball(0.28, (0, 0, 0.95), 'snow', sub=2, f=wob(0.03, 4742), jit=0.03)
    for s in (-1, 1):
        b.ball(0.036, (s * 0.09, -0.25, 1.0), 'char', sub=1, jit=0)
        limb(b, (s * 0.34, 0.0, 0.52), (s * 0.66, -0.03, 0.82), 0.02, 0.012, 'twig', seg=4, cap=False, jit=0.04)
        limb(b, (s * 0.58, -0.02, 0.75), (s * 0.7, 0.05, 0.92), 0.01, 0.004, 'twig', seg=3, cap=False, jit=0.04)
        limb(b, (s * 0.62, -0.03, 0.79), (s * 0.78, -0.08, 0.84), 0.01, 0.004, 'twig', seg=3, cap=False, jit=0.04)
    for i in range(5):   # 입(숯 다섯 알)
        a = (i - 2) * 0.22
        b.ball(0.02, (math.sin(a) * 0.14, -0.255 - 0.012 * math.cos(a * 2), 0.875 - 0.02 * math.cos(a * 3.2)), 'char', sub=1, jit=0)
    fcone(b, frame((0, -0.26, 0.94), (0, -0.4, 0.93)), 0, 1, 0.035, 0.004, 'robe_r', seg=5, jit=0)   # 코
    ring(b, (0, 0, 0.72), 0.235, 0.055, 'scarf', n=10, tone=1.0)
    b.box((0.1, 0.03, 0.3), (0.13, -0.24, 0.58), 'scarf', rot=(0.1, 0.12, 0), tone=0.9, jit=0.03)
    for z in (0.5, 0.34):   # 단추
        b.ball(0.028, (0, -0.4 if z < 0.4 else -0.385, z), 'char', sub=1, jit=0)
    fin(b, 'nh_snowman', smooth=40, shade=(0.86, 1.04), ao=0.3, ao_lo=0.6, note='눈사람(높이 1.23 · 숯 눈 · 나뭇가지 팔 · 붉은 목도리 · 얼굴 = −y)')


snowman()


# ═════════ 8 살림 — 접은 이불 · 쌀자루 · 짚신 · 등잔 · 광주리 · 주먹밥 · 걸어 둔 등 ═════════
def quilt_fold():
    b = B()
    b.box((0.8, 0.55, 0.14), (0, 0, 0.07), 'quilt_b', bevel=0.055, bseg=2, f=wob(0.02, 4801), jit=0.04)
    b.box((0.78, 0.53, 0.13), (0, 0, 0.2), 'quilt_bd', bevel=0.05, bseg=2, jit=0.04)
    b.box((0.82, 0.57, 0.08), (0, 0, 0.3), 'robe_w', bevel=0.03, bseg=2, jit=0.03)
    for i in range(4):
        b.box((0.012, 0.56, 0.1), (-0.3 + i * 0.2, 0, 0.2), 'quilt_b', tone=0.8, jit=0)
    b.box((0.83, 0.05, 0.345), (0, 0, 0.172), 'scarf', tone=0.95, jit=0.02)   # 묶은 끈
    fin(b, 'nh_quilt_fold', smooth=40, shade=(0.84, 1.04), ao=0.15, ao_lo=0.55, note='개어 묶은 이불(0.82 × 0.57 · 높이 0.35)')


quilt_fold()


def rice_bag():
    b = B()
    b.lathe([(0.19, 0.0), (0.26, 0.07), (0.27, 0.28), (0.21, 0.47), (0.09, 0.55), (0.065, 0.6), (0.1, 0.66), (0.14, 0.7), (0.001, 0.68)], (0, 0, 0), 'sack', seg=9, cap=True, jit=0.06, f=wob(0.04, 4811))
    b.lathe([(0.075, 0.575), (0.075, 0.615)], (0, 0, 0), 'rope', seg=7, cap=False, jit=0)
    b.box((0.012, 0.3, 0.3), (0.262, 0, 0.26), 'sack_d', tone=0.9, jit=0)   # 솔기
    fin(b, 'nh_rice_bag', smooth=40, shade=(0.82, 1.05), ao=0.2, ao_lo=0.55, note='작은 쌀자루(지름 0.54 · 높이 0.7 · 위를 묶음)')


rice_bag()


def jipsin():
    b = B()
    for s in (-1, 1):
        x = s * 0.07
        b.ball(0.13, (x, 0, 0.018), 'straw', sub=1, scale=(0.4, 1.0, 0.14), jit=0.06)
        ring(b, (x, -0.055, 0.045), 0.04, 0.009, 'straw_d', n=6, axis='y', a0=0.0, a1=math.pi)   # 앞 총
        ring(b, (x, 0.09, 0.04), 0.042, 0.009, 'straw_d', n=6, axis='y', a0=0.0, a1=math.pi)   # 뒤축
        for sx in (-1, 1):
            limb(b, (x + sx * 0.04, -0.055, 0.045), (x + sx * 0.042, 0.09, 0.04), 0.007, 0.007, 'straw_d', seg=3, cap=False, jit=0)
    fin(b, 'nh_jipsin', smooth=30, shade=(0.9, 1.04), ao=0.06, ao_lo=0.65, note='짚신 한 켤레(한 짝 0.1 × 0.26 · 높이 0.09)')


jipsin()


def oil_lamp():
    b = B()
    b.lathe([(0.13, 0.0), (0.125, 0.03), (0.06, 0.07), (0.03, 0.09), (0.028, 0.3), (0.05, 0.33), (0.03, 0.35)], (0, 0, 0), 'wood_d', seg=8, cap=True, jit=0.04)
    b.lathe([(0.03, 0.35), (0.09, 0.39), (0.095, 0.41), (0.07, 0.4), (0.001, 0.385)], (0, 0, 0), 'porcelain', seg=10, cap=False, jit=0.02)
    limb(b, (0.03, 0, 0.395), (0.085, 0, 0.42), 0.007, 0.005, 'char', seg=3, cap=False, jit=0)   # 심지
    fin(b, 'nh_oil_lamp', smooth=40, shade=(0.86, 1.05), ao=0.1, ao_lo=0.6, note='등잔(받침 지름 0.26 · 높이 0.42 · 흰 접시)')


oil_lamp()


def basket():
    b = B()
    R0, R1, Hh = 0.24, 0.3, 0.24
    zs = [0.0, 0.06, 0.12, 0.18, 0.24]
    for i in range(4):   # 엮은 켜(켜마다 밝기가 다르다)
        ra, rb = R0 + (R1 - R0) * zs[i] / Hh, R0 + (R1 - R0) * zs[i + 1] / Hh
        b.lathe([(ra, zs[i]), (rb, zs[i + 1])], (0, 0, 0), 'wicker', seg=12, cap=False, tone=1.0 if i % 2 else 0.86, jit=0.05)
        b.lathe([(rb - 0.02, zs[i + 1]), (ra - 0.02, zs[i])], (0, 0, 0), 'wicker_d', seg=12, cap=False, tone=0.9, jit=0.03)
    b.lathe([(R0 - 0.02, 0.02), (0.001, 0.02)], (0, 0, 0), 'wicker_d', seg=12, cap=False, jit=0.03)
    b.lathe([(R0, 0.0), (0.001, 0.0)], (0, 0, 0), 'wicker_d', seg=12, cap=False, jit=0.03)
    ring(b, (0, 0, Hh), R1 - 0.008, 0.018, 'wicker', n=12, tone=1.06)
    for k in range(12):   # 날대
        a = k * 2 * math.pi / 12
        limb(b, (math.cos(a) * (R0 + 0.004), math.sin(a) * (R0 + 0.004), 0.0), (math.cos(a) * (R1 + 0.004), math.sin(a) * (R1 + 0.004), Hh), 0.007, 0.007, 'wicker_d', seg=3, cap=False, jit=0)
    fin(b, 'nh_basket', smooth=30, shade=(0.84, 1.05), ao=0.15, ao_lo=0.5, ground=False, note='광주리(밑 지름 0.48 · 위 0.6 · 높이 0.26 · 속이 빔 · 원점 = 밑 가운데)')


basket()


def riceball():
    b = B()
    b.ball(0.075, (0, 0, 0), 'rice_w', sub=1, scale=(1.0, 1.0, 0.82), f=wob(0.05, 4851), jit=0.04)
    fin(b, 'nh_riceball', smooth=45, shade=(0.9, 1.03), ao=0.05, ao_lo=0.8, ground=False, note='주먹밥 하나(지름 0.15 · 원점 = 가운데)')


riceball()


def lamp_hang():
    b = B()
    b.cone(0.11, 0.125, 0.24, (0, 0, 0.0), 'glow_paper', seg=8, cap=False, jit=0)
    for z, r in ((-0.12, 0.115), (0.12, 0.13)):
        b.cone(r, r, 0.025, (0, 0, z), 'wood_d', seg=8, jit=0)
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 8
        limb(b, (math.cos(a) * 0.113, math.sin(a) * 0.113, -0.12), (math.cos(a) * 0.128, math.sin(a) * 0.128, 0.12), 0.008, 0.008, 'wood_d', seg=3, cap=False, jit=0)
    ring(b, (0, 0, 0.2), 0.07, 0.006, 'iron', n=8, axis='y', a0=0.0, a1=math.pi)
    limb(b, (0, 0, 0.27), (0, 0, 0.36), 0.006, 0.006, 'iron', seg=3, cap=False, jit=0)
    ob = fin(b, 'nh_lamp_hang', smooth=30, shade=(0.9, 1.03), ao=0.05, ao_lo=0.8, ground=False, note='걸어 둔 종이 등(지름 0.25 · 높이 0.26 · 종이 glow_paper · 원점 = 등 가운데)')
    glow_full(ob)


lamp_hang()


# ═════════ 9 붉은 일산 ═════════
def ilsan():
    b = B()
    limb(b, (0, 0, 0), (0, 0, 4.2), 0.04, 0.035, 'wood_d', seg=6, cap=True, jit=0.03)
    b.lathe([(1.1, 3.7), (0.8, 3.93), (0.4, 4.1), (0.06, 4.2)], (0, 0, 0), 'ilsan', seg=12, cap=False, jit=0.05)
    b.lathe([(1.1, 3.7), (1.105, 3.56)], (0, 0, 0), 'ilsan_d', seg=12, cap=False, jit=0.03)   # 드림(붉은 단)
    b.lathe([(1.11, 3.56), (1.105, 3.42)], (0, 0, 0), 'gold', seg=12, cap=False, jit=0.03)    # 금빛 단
    for k in range(12):
        a = k * 2 * math.pi / 12
        ca, sa = math.cos(a), math.sin(a)
        limb(b, (ca * 0.05, sa * 0.05, 3.8), (ca * 1.08, sa * 1.08, 3.69), 0.012, 0.01, 'wood_d', seg=3, cap=False, jit=0)   # 살
        fcone(b, frame((ca * 1.108, sa * 1.108, 3.42), (ca * 1.108, sa * 1.108, 3.27)), 0, 1, 0.022, 0.004, 'ilsan', seg=4, jit=0)   # 술
    b.ball(0.07, (0, 0, 4.25), 'gold', sub=1, scale=(1, 1, 1.2), jit=0)
    fin(b, 'nh_ilsan', smooth=35, shade=(0.9, 1.04), ao=0.4, ao_lo=0.6, ground=False, note='붉은 일산(자루 4.2 · 덮개 지름 2.2 · 금빛 단과 술 · 원점 = 자루 밑)')


ilsan()


# ═════════ 10 헛간(앞이 트인 외쪽 지붕) — 몸과 지붕을 따로(지붕은 장면이 비쳐 보이게 한다) ═════════
def shed(tag, w, d, h):
    rr = random.Random(5000 + int(w * 10))
    b = B()
    for sx in (-1, 1):   # 통나무 기둥 넷(앞이 높다)
        limb(b, (sx * w / 2, d / 2, 0), (sx * w / 2, d / 2, h - 0.15), 0.1, 0.085, 'log', seg=7, cap=True, jit=0.06)
        limb(b, (sx * w / 2, -d / 2, 0), (sx * w / 2, -d / 2, h + 0.35), 0.1, 0.085, 'log', seg=7, cap=True, jit=0.06)
    plank_wall(b, (-w / 2 + 0.08, d / 2), (w / 2 - 0.08, d / 2), 0.0, h - 0.2, 0.07, 'wood_old', 5011, mats=('wood_old', 'wood', 'wood_old', 'wood_d'))
    for sx in (-1, 1):
        plank_wall(b, (sx * w / 2, -d / 2 + 0.1), (sx * w / 2, d / 2 - 0.1), 0.0, h * 0.55, 0.07, 'wood_old', 5013 + sx, mats=('wood_old', 'wood'))
        limb(b, (sx * w / 2, -d / 2, h * 0.55), (sx * w / 2, d / 2, h * 0.55), 0.05, 0.05, 'log', seg=5, cap=False, jit=0.04)
        limb(b, (sx * w / 2, -d / 2, h + 0.3), (sx * w / 2, d / 2, h - 0.2), 0.065, 0.06, 'log', seg=6, cap=True, jit=0.05)   # 옆 도리(기울어짐)
    limb(b, (-w / 2 - 0.12, -d / 2, h + 0.3), (w / 2 + 0.12, -d / 2, h + 0.3), 0.075, 0.07, 'log', seg=7, cap=True, jit=0.05)   # 앞 도리
    limb(b, (-w / 2 - 0.1, d / 2, h - 0.2), (w / 2 + 0.1, d / 2, h - 0.2), 0.07, 0.065, 'log', seg=7, cap=True, jit=0.05)     # 뒤 도리
    nr = max(3, int(round(w / 1.15)))
    for i in range(1, nr):   # 서까래
        x = -w / 2 + w * i / nr
        limb(b, (x, -d / 2 - 0.35, h + 0.42), (x, d / 2 + 0.3, h - 0.18), 0.045, 0.04, 'wood', seg=5, cap=True, jit=0.05)
    b.box((w - 0.2, d - 0.2, 0.07), (0, 0, 0.035), 'straw', jit=0.08)   # 짚 바닥
    for i in range(14):
        b.box((rr.uniform(0.5, 0.9), rr.uniform(0.2, 0.36), 0.02), (rr.uniform(-w / 2 + 0.6, w / 2 - 0.6), rr.uniform(-d / 2 + 0.4, d / 2 - 0.4), 0.083 + i * 0.001), 'straw_l' if i % 2 else 'straw_d', rot=(0, 0, rr.random() * 3), tone=rr.uniform(0.9, 1.05), jit=0.04)
    for i in range(3):   # 구석에 세워 둔 짚단(예전 자리: x = −w/2 + 0.5 + i·0.55 · 뒤 벽에서 0.45)
        cx, cy = -w / 2 + 0.5 + i * 0.55, d / 2 - 0.45
        lean = (i - 1) * 0.08
        F = frame((cx, cy, 0.05), (cx + lean, cy + 0.04, 0.78), hint=(1, 0, 0))
        lath(b, F, [(0.38, 0.0), (0.33, 0.3), (0.2, 0.72), (0.17, 0.8), (0.24, 0.93), (0.3, 1.0)], 'straw', sy=1.0, seg=8, cap=True, jit=0.08, tone=0.95 + 0.04 * i)
        lath(b, F, [(0.185, 0.74), (0.185, 0.82)], 'straw_d', sy=1.0, seg=8, cap=False, jit=0.02)
    fin(b, 'nh_shed_' + tag, smooth=30, shade=(0.82, 1.05), ao=0.6, ao_lo=0.62, note='헛간 몸(%.1f × %.1f · 뒤 기둥 %.2f · 앞 기둥 %.2f · 앞 = −y 가 트임 · 짚 바닥 · 짚단 셋)' % (w, d, h - 0.15, h + 0.35))
    # 지붕: 이엉 + 눈(three 의 예전 상자 자리: 가운데 (0, h + 0.28, z 0.15) · 앞이 높게 atan(0.5/d))
    b = B()
    th = math.atan2(0.5, d)
    RW, RL = w + 1.0, d + 1.3

    def at(u, v, up):
        t = (v - 0.5) * RL            # 앞(−y)이 +t
        x = (u - 0.5) * RW
        y = -(0.15 + t * math.cos(th))
        z = h + 0.28 + t * math.sin(th)
        sag = -0.05 * (abs(u - 0.5) * 2) ** 2 - 0.04 * (abs(v - 0.5) * 2) ** 3
        return (x, y + up * math.sin(th), z + up * math.cos(th) + sag)
    shell(b, 8, 6, lambda u, v: at(u, v, 0.16 + 0.025 * math.sin(u * 23) * math.cos(v * 11)), lambda u, v: at(u, v, -0.16), 'thatch', jit=0.09)
    for i in range(int(RW / 0.22)):   # 처마 끝 이엉 술(앞 · 뒤)
        u = (i + 0.5) / int(RW / 0.22)
        for v in (0.0, 1.0):
            p = Vector(at(u, v, -0.05))
            ln = rr.uniform(0.12, 0.24)
            b.box((0.16, 0.05, ln), (p.x, p.y + (0.02 if v == 0 else -0.02), p.z - ln / 2 - 0.05), 'thatch_d', tone=rr.uniform(0.82, 1.0), jit=0.04)
    for k in range(3):   # 이엉 누른 새끼줄
        v = 0.25 + k * 0.25
        P = [at(u / 8, v, 0.2) for u in range(9)]
        for p0, p1 in zip(P, P[1:]):
            limb(b, p0, p1, 0.022, 0.022, 'rope', seg=4, cap=False, jit=0.02)
    SW_, SL_ = w + 0.7, d + 1.0

    def snow_at(u, v, up):
        x0, _, _ = at(u, v, 0)
        ee = max(abs(u - 0.5) * 2, abs(v - 0.5) * 2)
        tk = 0.2 + up + 0.05 * math.sin(u * 9 + v * 5) + 0.03 * math.cos(v * 14) - 0.13 * max(0.0, ee - 0.75) / 0.25
        uu = 0.5 + (u - 0.5) * SW_ / RW + 0.012 * math.sin(v * 17)
        vv = 0.5 + (v - 0.5) * SL_ / RL + 0.012 * math.sin(u * 19)
        return at(uu, vv, tk)
    shell(b, 9, 7, lambda u, v: snow_at(u, v, 0.16), lambda u, v: snow_at(u, v, -0.05), 'snow', jit=0.03)
    fin(b, 'nh_shed_' + tag + '_roof', smooth=45, shade=(0.86, 1.04), ao=0.4, ao_lo=0.6, ground=False,
        note='헛간 지붕(이엉 %.1f × %.1f + 눈 · 몸과 같은 원점 — 겹쳐 놓는다)' % (RW, RL))


shed('a', 6.4, 4.2, 2.3)
shed('b', 4.6, 3.2, 2.3)


# ═════════ 11 행궁 안 방(지붕 없이 들여다보는 방) — 방 · 기단 · 섬돌 ═════════
def room():
    b = B()
    W, D, WH = 14.0, 10.0, 2.7
    hx, hy = W / 2, D / 2
    rr = random.Random(5100)
    # 바닥(장판 — 긴 널 스무 줄)
    n = 20
    for i in range(n):
        y = -hy + (i + 0.5) * D / n
        b.box((W, D / n - 0.012, 0.05), (0, y, -0.015), 'floor', tone=rr.uniform(0.93, 1.03), jit=0.03)
    # 벽: 머름(아래 나무 단) + 창호(틀 · 종이 · 살)
    SILL = 0.38

    def wall_x(y, side_in):   # 뒤 벽(x 로 뻗음) — side_in = 방 안쪽(−1)
        b.box((W, 0.14, SILL), (0, y, SILL / 2), 'wood_room', tone=0.92, jit=0.04)
        b.box((W, 0.1, WH - SILL), (0, y, SILL + (WH - SILL) / 2), 'paper', jit=0.02)
        for k in range(7):
            xc = -hx + 1.0 + k * 2.0
            for sd in (side_in, -side_in):
                qlat(b, (xc, y + sd * 0.05), SILL + 0.1, 1.62, WH - SILL - 0.34, side=sd, axis='x', nv=5, nh=6, frame='lattice', paper='paper', fw=0.06)

    def wall_y(x, side_in):   # 옆 벽(y 로 뻗음)
        b.box((0.14, D, SILL), (x, 0, SILL / 2), 'wood_room', tone=0.92, jit=0.04)
        b.box((0.1, D, WH - SILL), (x, 0, SILL + (WH - SILL) / 2), 'paper', jit=0.02)
        for k in range(4):
            yc = -hy + 1.25 + k * 2.5
            for sd in (side_in, -side_in):
                qlat(b, (x + sd * 0.05, yc), SILL + 0.1, 2.1, WH - SILL - 0.34, side=sd, axis='y', nv=6, nh=6, frame='lattice', paper='paper', fw=0.06)
    wall_x(hy, -1)
    wall_y(-hx, 1)
    wall_y(hx, -1)
    # 앞(문 쪽): 낮은 머름만 — 문 자리(x ±1.5)는 비운다
    for a, c in ((-hx, -1.5), (1.5, hx)):
        b.box((c - a, 0.16, 0.5), ((a + c) / 2, -hy, 0.25), 'wood_room', jit=0.04)
        b.box((c - a - 0.3, 0.2, 0.06), ((a + c) / 2, -hy, 0.5), 'wood_room_l', jit=0.03)
    # 기둥(주춧돌 · 모 죽인 네모 기둥)
    def col(x, y):
        b.box((0.4, 0.4, 0.1), (x, y, 0.03), 'stone_l', bevel=0.02, jit=0.04)
        b.box((0.25, 0.25, WH + 0.1), (x, y, (WH + 0.1) / 2), 'wood_room', bevel=0.035, jit=0.05)
    for k in range(8):
        x = -hx + k * 2.0
        col(x, hy)
        if abs(x) > 1.3:
            col(x, -hy)
    for x in (-1.5, 1.5):
        col(x, -hy)
    for k in range(1, 4):
        y = hy - k * 2.5
        col(-hx, y)
        col(hx, y)
    # 도리(위 가로대) + 창방
    for y in (-hy, hy):
        b.box((W + 0.4, 0.3, 0.24), (0, y, WH + 0.12), 'wood_room', bevel=0.03, jit=0.04)
        b.box((W, 0.16, 0.1), (0, y, WH - 0.12), 'wood_room_l', jit=0.03)
    for x in (-hx, hx):
        b.box((0.3, D + 0.4, 0.24), (x, 0, WH + 0.12), 'wood_room', bevel=0.03, jit=0.04)
        b.box((0.16, D, 0.1), (x, 0, WH - 0.12), 'wood_room_l', jit=0.03)
    for x in (-hx, hx):   # 도리 뺄목 끝(단청 한 점)
        for y in (-hy, hy):
            b.box((0.31, 0.31, 0.25), (x, y, WH + 0.12), 'green', bevel=0.03, tone=0.9, jit=0.03)
    fin(b, 'nh_room', smooth=0, shade=(0.9, 1.03), under=0.15, ao=0.7, ao_lo=0.6, ground=False,
        note='행궁 안 방(안 14 × 10 · 벽 높이 2.7 · 뒤 +y 와 옆은 창호 벽 · 앞 −y 는 낮은 머름과 문 자리 x ±1.5 · 원점 = 방바닥 가운데)')


room()


def room_base():
    b = B()
    W, D, DEP = 14.6, 10.6, 5.0
    hx, hy = W / 2, D / 2
    rr = random.Random(5120)
    b.box((W, D, 0.04), (0, 0, -0.06), 'stone_top', jit=0.03)     # 윗면(방바닥 밑)
    b.box((W + 0.16, D + 0.16, 0.16), (0, 0, -0.14), 'stone_l', bevel=0.03, jit=0.05)   # 갑석
    cz = -0.22
    row = 0
    while cz > -DEP:
        ch_ = 0.42 if row < 6 else 1.2
        z0, z1 = cz - ch_, cz
        for side in range(4):
            Ls = W if side < 2 else D
            x = -Ls / 2 + (0.0 if row % 2 else -0.35)
            while x < Ls / 2:
                bw = rr.uniform(0.8, 1.35) if row < 6 else 2.4
                a, c = max(-Ls / 2, x), min(Ls / 2, x + bw)
                x += bw
                if c - a < 0.05:
                    continue
                tn = rr.uniform(0.84, 1.04)
                m = rr.choice(('stone', 'stone', 'stone_l', 'stone_d'))
                g = 0.012
                if side == 0:
                    quad(b, m, [(a + g, -hy, z0 + g), (c - g, -hy, z0 + g), (c - g, -hy, z1 - g), (a + g, -hy, z1 - g)], tone=tn, jit=0.06)
                elif side == 1:
                    quad(b, m, [(c - g, hy, z0 + g), (a + g, hy, z0 + g), (a + g, hy, z1 - g), (c - g, hy, z1 - g)], tone=tn, jit=0.06)
                elif side == 2:
                    quad(b, m, [(-hx, c - g, z0 + g), (-hx, a + g, z0 + g), (-hx, a + g, z1 - g), (-hx, c - g, z1 - g)], tone=tn, jit=0.06)
                else:
                    quad(b, m, [(hx, a + g, z0 + g), (hx, c - g, z0 + g), (hx, c - g, z1 - g), (hx, a + g, z1 - g)], tone=tn, jit=0.06)
        cz -= ch_
        row += 1
    # 줄눈(돌 사이 어두운 바탕) — 안쪽으로 조금 들어간 한 겹
    e = 0.006
    quad(b, 'stone_d', [(-hx + e, -hy + e, -DEP), (hx - e, -hy + e, -DEP), (hx - e, -hy + e, -0.22), (-hx + e, -hy + e, -0.22)], tone=0.6, jit=0)
    quad(b, 'stone_d', [(hx - e, hy - e, -DEP), (-hx + e, hy - e, -DEP), (-hx + e, hy - e, -0.22), (hx - e, hy - e, -0.22)], tone=0.6, jit=0)
    quad(b, 'stone_d', [(-hx + e, hy - e, -DEP), (-hx + e, -hy + e, -DEP), (-hx + e, -hy + e, -0.22), (-hx + e, hy - e, -0.22)], tone=0.6, jit=0)
    quad(b, 'stone_d', [(hx - e, -hy + e, -DEP), (hx - e, hy - e, -DEP), (hx - e, hy - e, -0.22), (hx - e, -hy + e, -0.22)], tone=0.6, jit=0)
    fin(b, 'nh_room_base', smooth=0, shade=(0.8, 1.02), under=0.1, ao=0.3, ao_lo=0.75, ground=False,
        note='방 밑 돌 기단(14.6 × 10.6 · 윗면 = 원점 높이 −0.04 · 아래로 5 m — 땅에 묻히는 만큼은 안 보인다)')


room_base()


def room_steps():
    b = B()
    Wd, RUN, N = 3.6, 2.6, 4
    rr = random.Random(5130)
    for i in range(N):   # 디딤돌 넷: 윗면 = −(i + 0.5)/N(높이 1 로 — 장면이 오르는 높이만큼 늘린다)
        y0 = -(0.025 + i * RUN / N)
        top = -(i + 0.5) / N
        for k in range(3):   # 디딤돌 한 단 = 돌 세 장
            xa, xb = -Wd / 2 + k * Wd / 3, -Wd / 2 + (k + 1) * Wd / 3
            b.box((xb - xa - 0.015, RUN / N - 0.01, 3.0), ((xa + xb) / 2, y0 - RUN / N / 2, top - 1.5), 'stone_l' if (i + k) % 2 else 'stone', tone=rr.uniform(0.9, 1.04), jit=0.05)
    for s in (-1, 1):   # 소맷돌(옆 막음돌)
        prism_x(b, [(0.0, 0.06), (-RUN - 0.1, -0.95), (-RUN - 0.1, -3.0), (0.0, -3.0)], s * (Wd / 2 + 0.02), s * (Wd / 2 + 0.26), 'stone_d', tone=0.95, jit=0.05)
    fin(b, 'nh_room_steps', smooth=0, shade=(0.86, 1.03), under=0.1, ao=0.3, ao_lo=0.7, ground=False,
        note='방 앞 섬돌(너비 3.6 · 앞 −y 로 2.6 · 높이 1 을 넷으로 — three 에서 y 를 오르는 높이로 늘린다 · 원점 = 맨 위 뒤 가운데)')


room_steps()


# ═════════ 12 꾸밈 — 길 떠나는 짐 · 말 구유 · 화살 통 ═════════
def luggage():
    b = B()
    # 궤(나무 궤 · 쇠 장식)
    b.box((0.86, 0.48, 0.46), (-0.35, 0.1, 0.25), 'wood', bevel=0.02, jit=0.06)
    b.box((0.9, 0.52, 0.06), (-0.35, 0.1, 0.5), 'wood_d', bevel=0.015, jit=0.04)
    for sx in (-1, 1):
        b.box((0.07, 0.5, 0.5), (-0.35 + sx * 0.4, 0.1, 0.25), 'iron', tone=0.95, jit=0.02)
    b.box((0.1, 0.02, 0.12), (-0.35, -0.15, 0.34), 'brass', jit=0)
    for sz in (0.02, 0.0):
        b.box((0.82, 0.06, 0.06), (-0.35, 0.1 + (0.18 if sz else -0.18), 0.03), 'wood_d', jit=0.03)
    # 고리짝(버들고리 — 뚜껑 덮인 것) 위에 보따리
    b.box((0.7, 0.46, 0.34), (0.5, 0.2, 0.17), 'wicker', bevel=0.04, jit=0.07)
    b.box((0.74, 0.5, 0.16), (0.5, 0.2, 0.33), 'wicker_d', bevel=0.04, tone=1.1, jit=0.06)
    for sx in (-0.2, 0.2):
        b.box((0.03, 0.52, 0.44), (0.5 + sx, 0.2, 0.2), 'rope', jit=0.02)
    blob(b, (0.5, 0.2, 0.56), 0.24, 'bundle_b', sc=(1.0, 0.86, 0.66), seed=5201, sub=2, flat=0.35, k=0.07, jit=0.04)
    for s in (-1, 1):
        b.ball(0.06, (0.5 + s * 0.07, 0.2, 0.74), 'bundle_b', sub=1, scale=(0.75, 0.32, 1.25), rot=(0, s * 0.75, 0.25 * s), tone=0.95, jit=0.03)
    # 궤 위 보따리 · 말아 묶은 돗자리
    blob(b, (-0.45, 0.1, 0.68), 0.22, 'bundle_r', sc=(1.1, 0.9, 0.62), seed=5203, sub=2, flat=0.35, k=0.07, jit=0.04)
    for s in (-1, 1):
        b.ball(0.055, (-0.45 + s * 0.065, 0.1, 0.83), 'bundle_r', sub=1, scale=(0.75, 0.32, 1.25), rot=(0, s * 0.75, 0.25 * s), tone=0.95, jit=0.03)
    limb(b, (-0.7, -0.42, 0.12), (0.55, -0.36, 0.12), 0.12, 0.12, 'reed', seg=9, cap=True, jit=0.06)
    for t in (0.25, 0.75):
        c = Vector((-0.7, -0.42, 0.12)).lerp(Vector((0.55, -0.36, 0.12)), t)
        ring(b, tuple(c), 0.125, 0.012, 'rope', n=8, axis='x')
    # 기대 세운 지팡이 · 눈
    limb(b, (0.98, -0.1, 0.0), (0.86, 0.12, 0.95), 0.022, 0.02, 'wood_old', seg=5, cap=True, jit=0.04)
    snow_lump(b, (-0.35, 0.1, 0.535), 0.2, 5207, sc=(1.9, 1.0, 0.2))
    snow_lump(b, (0.1, -0.4, 0.24), 0.14, 5208, sc=(2.4, 0.7, 0.3))
    fin(b, 'nh_luggage', smooth=35, shade=(0.8, 1.05), ao=0.4, ao_lo=0.5, note='길 떠나는 짐(궤 · 고리짝 · 보따리 둘 · 만 돗자리 · 지팡이 · 2.0 × 1.1 · 높이 ≈0.95)')


luggage()


def trough():
    b = B()
    # 통나무를 파서 만든 구유(길이 1.7 x) + 받침 토막 둘 + 마른 꼴 조금 + 눈
    def outer(u, v):
        a = math.pi * (0.08 + 0.84 * v)
        return ((u - 0.5) * 1.7, -math.cos(a) * 0.27, 0.5 - math.sin(a) * 0.3)

    def inner(u, v):
        a = math.pi * (0.08 + 0.84 * v)
        return ((u - 0.5) * 1.56, -math.cos(a) * 0.2, 0.5 - math.sin(a) * 0.2)
    shell(b, 5, 6, outer, inner, 'wood_old', jit=0.07)
    for s in (-1, 1):
        b.box((0.07, 0.5, 0.27), (s * 0.82, 0, 0.36), 'wood_old', bevel=0.02, tone=0.92, jit=0.05)   # 마구리
        limb(b, (s * 0.55, -0.32, 0.1), (s * 0.55, 0.32, 0.1), 0.11, 0.11, 'log', seg=7, cap=True, jit=0.05)   # 받침 토막
    rr = random.Random(5220)
    for i in range(8):   # 바닥에 남은 꼴(마른 풀)
        x = rr.uniform(-0.6, 0.3)
        limb(b, (x, rr.uniform(-0.1, 0.1), 0.33), (x + rr.uniform(0.15, 0.3), rr.uniform(-0.12, 0.12), 0.36 + rr.uniform(0, 0.05)), 0.012, 0.006, 'straw_d' if i % 2 else 'straw', seg=3, cap=False, jit=0.03)
    snow_lump(b, (0.45, 0.0, 0.36), 0.18, 5222, sc=(1.6, 0.9, 0.3))
    for s in (-1, 1):
        snow_lump(b, (s * 0.2 + 0.3, s * 0.27, 0.5), 0.09, 5223 + s, sc=(2.6, 0.6, 0.4))
    fin(b, 'nh_trough', smooth=35, shade=(0.8, 1.05), ao=0.35, ao_lo=0.5, note='말 구유(통나무 구유 길이 1.7 · 너비 0.55 · 높이 0.5 · 꼴 조금 · 눈)')


trough()


def arrow_tub():
    b = B()
    bucket_parts(b, 0.2, 0.23, 0.5, wood='wood', staves=10)
    rr = random.Random(5230)
    for i in range(14):
        a = rr.random() * 6.28
        r0 = rr.uniform(0.0, 0.12)
        p0 = (math.cos(a) * r0 * 0.6, math.sin(a) * r0 * 0.6, 0.06)
        p1 = (math.cos(a) * (r0 + 0.1), math.sin(a) * (r0 + 0.1), 0.94 + rr.uniform(-0.04, 0.04))
        arrow_parts(b, p1, p0, fletch=True, head=False, r=0.011)
    n0 = nf(b)
    snow_lump(b, (0.0, 0.0, 0.5), 0.2, 5233, sc=(1.0, 1.0, 0.25))
    fin(b, 'nh_arrow_tub', smooth=30, shade=(0.82, 1.05), ao=0.25, ao_lo=0.5, note='화살 통(나무 통 지름 0.46 · 높이 0.5 + 꽂아 둔 화살 열넷 — 깃이 위 · 꼭대기 ≈0.98)')


arrow_tub()


# ═════════ 내보내기 ═════════
NAMES = list(STATS)
have = {o.name for o in bpy.context.scene.objects}
print('MISSING', [n for n in NAMES if n not in have], 'EXTRA', [n for n in have if n not in NAMES])
TOT = 0
for n in NAMES:
    s = STATS.get(n)
    if not s:
        continue
    TOT += s['tris']
    print('STAT %-18s tris %5d  x %6.3f..%6.3f  y %6.3f..%6.3f  z %6.3f..%6.3f  %s  — %s' % (n, s['tris'], s['x'][0], s['x'][1], s['y'][0], s['y'][1], s['z'][0], s['z'][1], ','.join(s['mats']), s['note']))
print('TOTAL TRIS', TOT)
export('namhan4.glb')
slim_glb(os.path.join(OUT, 'namhan4.glb'), qnorm=True)
GLB = os.path.join(OUT, 'namhan4.glb')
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
    # 키 1.7 m 사람 잣대(미리보기에만 — 내보낸 뒤라 glb 에는 없다)
    mat('pv_cloth', 0x6a7a9a)
    mat('pv_skin', 0xe0b28a)
    b = B()
    for s in (-1, 1):
        limb(b, (s * 0.1, 0, 0.0), (s * 0.1, 0, 0.8), 0.07, 0.08, 'pv_cloth', seg=6, cap=True, jit=0)
    b.lathe([(0.2, 0.75), (0.23, 0.95), (0.21, 1.3), (0.12, 1.42), (0.05, 1.45)], (0, 0, 0), 'pv_cloth', seg=8, jit=0)
    for s in (-1, 1):
        limb(b, (s * 0.22, 0, 1.35), (s * 0.26, 0, 0.8), 0.05, 0.045, 'pv_cloth', seg=5, cap=True, jit=0)
    b.ball(0.12, (0, 0, 1.58), 'pv_skin', sub=1, scale=(0.9, 0.95, 1.05), jit=0)
    fin(b, 'pv_person', smooth=30, ao=0.3)
    groups = {
        'cloth': (['nh_stone', 'nh_coat_fold', 'nh_bedroll', 'nh_robe_folded', 'nh_blanket', 'nh_quilt_fold', 'nh_rice_bag', 'nh_jipsin', 'nh_oil_lamp', 'nh_basket', 'nh_riceball', 'nh_lamp_hang', 'pv_person'], dict(cols=7, gap=0.3, elev=26, yaw=0.3, add=0.5)),
        'straw': (['nh_straw_bundle', 'nh_straw_stook', 'nh_straw', 'nh_straw_heap', 'nh_mat', 'nh_mungseok', 'nh_mat_old', 'nh_runner', 'pv_person'], dict(cols=5, gap=0.4, elev=30, yaw=0.3, add=0.5)),
        'scrap': (['nh_crate_empty', 'nh_brush_dry', 'nh_spear_broken', 'nh_wood_scrap', 'nh_wheel_broken', 'nh_arrow', 'nh_arrows_broken', 'nh_tent_pegs', 'nh_pine_twigs', 'nh_rope_coil', 'pv_person'], dict(cols=6, gap=0.35, elev=28, yaw=0.3, add=0.5)),
        'folk': (['nh_water_jar', 'nh_bucket', 'nh_snow_tub', 'nh_snowman', 'nh_hat_held', 'nh_staff', 'nh_qing_far', 'nh_ilsan', 'nh_luggage', 'nh_trough', 'nh_arrow_tub', 'pv_person'], dict(cols=6, gap=0.4, elev=24, yaw=0.3, add=0.6)),
        'shed': (['nh_shed_a', 'nh_shed_b', 'pv_person'], dict(cols=3, gap=1.5, elev=22, yaw=0.45)),
        'room': (['nh_room', 'pv_person'], dict(cols=2, gap=1.0, elev=38, yaw=0.0, layout=False)),
    }
    for _t in ('a', 'b'):   # 미리보기에서는 지붕을 몸 위에 겹쳐 보인다
        if 'nh_shed_%s_roof' % _t in O:
            O['nh_shed_%s_roof' % _t].parent = O['nh_shed_' + _t]
    if '--objs' in ARGV:
        groups['check'] = (ARGV[ARGV.index('--objs') + 1].split(','), dict(cols=int(ARGV[ARGV.index('--cols') + 1]) if '--cols' in ARGV else 4, gap=0.5,
                                                                            elev=float(ARGV[ARGV.index('--elev') + 1]) if '--elev' in ARGV else 24,
                                                                            yaw=float(ARGV[ARGV.index('--yaw') + 1]) if '--yaw' in ARGV else 0.0,
                                                                            dist=float(ARGV[ARGV.index('--dist') + 1]) if '--dist' in ARGV else 1.0,
                                                                            add=float(ARGV[ARGV.index('--add') + 1]) if '--add' in ARGV else 1.0))
    only = ARGV[ARGV.index('--only') + 1].split(',') if '--only' in ARGV else list(groups)
    for gname in only:
        if gname in groups:
            names, kw = groups[gname]
            pv(os.path.join(PREVIEW, gname + '.png'), [O[n] for n in names if n in O], **kw)
