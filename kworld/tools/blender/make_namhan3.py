"""남한산성 세 번째 묶음 — namhan3.glb (2026-12-08). 1636~37 병자호란 겨울, 남한산성 놀이에 더 쓰는 싸움 뒤 · 피란 살림 · 먼 수항단.
첫 묶음(make_namhan.py → namhan.glb) · 두 번째(make_namhan2.py → namhan2.glb)와 같은 그림체: 또렷한 저폴리 + 꼭짓점 색 음영 + 구운 구석 그늘(AO). 바깥 것 위에는 눈.
도구(fin · slim_glb · hip …)는 make_namhan2.py 에서 그대로 옮겨 왔다(그 파일을 부르지 않는다).

좌표: 블렌더 z 위 · 앞 = -y · 미터(내보내면 three 에서 y 위 · 앞 = +z). 물체마다 원점 = 바닥 가운데(발밑) — 다른 것은 아래에 적었다.
읽는 쪽: kit.js 의 loadArt('namhan3') → art()/artInst()/artGeo() — 재질 이름 = 색, 꼭짓점 색 = 음영.
재질 이름이 약속: tint_cloth(보자기 천) 은 장면이 색을 정한다(art('nh_bundle', { cloth: 0x… })) · smoke(연기 덩이 회색 — 장면이 투명하게 하려면 이 재질 이름으로 찾는다).
     glow_coal = 스스로 빛남(숯불 · 꼭짓점 색 1).
글자 · 표지 · 나라 상징 · 피는 없다(북 가죽 · 차일 · 천은 민짜). 대포는 멀리 보이는 큰 물건으로만(사람을 겨누지 않음).
파일: 법선 8비트(KHR_mesh_quantization) · 꼭짓점 색 8비트 · 땅에 닿은 밑면은 버림 · 눈 면은 매끈.
(크기는 x · y · z 범위, 미터)

싸움 · 무너진 것
  nh_cannon        청 대포(바퀴 달린 나무 포가) — 포 몸 3.0 m 가 y +1.1(뒤 · 꼬리 꼭지 +1.26) → y −1.9(포구 · 앞 = −y), 포 몸 중심 z 0.95 · 굵기 지름 0.43→0.34.
                   바퀴 지름 1.2(x ±0.5 · 굴대 y −0.25 · z 0.6) · 볼(옆판) 둘이 꼬리(y +1.8)까지 땅에 닿음. 포 몸 · 볼 · 바퀴 위에 눈.  x ±1.0 · y −1.9…+1.92 · z 0…1.2.
  nh_smoke_puff    연기 덩이(둥근 덩이 일곱 · 재질 smoke · 부드러운 회색 음영) — x ±1.47 · y ±0.73 · z 0…1.78. 원점 = 밑 가운데(땅에 안 닿아도 됨 · 밑면 남김).
  nh_pillar_broken 부러진 붉은 기둥 — 주춧돌 0.72 × 0.72(z 0…0.29) · 기둥 지름 0.45 · 부러진 끝 z ≈1.48~1.63 + 나뭇조각 가시(꼭대기 ≈1.67).
                   쓰러진 윗동이 +x 쪽 땅에 누움(축 z 0.225 · (0.75, 0.45) 에서 z 로 0.28 rad 돌아 +x 로 2.1 m · 부러진 끝이 기둥 쪽 · 먼 끝에 단청 띠 + 주두 · 위에 눈).
                   x −0.75…3.02 · y −0.67…1.30 · z 0…1.67(원점 = 서 있는 밑동 가운데).
  nh_rubble        무너진 성돌 무더기(nh_wall 과 같은 화강암 돌 빛 · 돌 스물넷 · 눈 조금) — x ±1.38 · y ±1.1 · z 0…0.85.
  nh_crater        포탄 자국(눈 위 납작한 검은 자국 · 흙 테 · 튄 흙덩이 · 흙 묻은 회색 눈) — 검은 자국 ≈2.6 × 2.4, 흙덩이까지 x ±1.9 · y ±1.95 · z 0…0.13.
  nh_ladder        공성 사다리(길이 7 · 너비 0.68→0.54 · 디딤 19) — 70° 로 −y 쪽에 기대 선 꼴. 원점 = 두 발 가운데(땅).
                   꼭대기(두 기둥 끝 가운데) = (0, −2.39, 6.58). x ±0.39 · y −2.47…+0.06 · z 0…6.61.
  nh_rope_ladder   줄사다리 — 원점 = 위 가로대 가운데(가로대 x ±0.42). 두 줄(x ±0.22)이 z −6.0 까지 곧게 늘어지고 나무 디딤 19(0.3 간격).
                   가로대에서 쇠 갈고리 둘(x ±0.33)이 +y 로 넘어가 z 0.07 까지 내려옴(여장 너머에 거는 꼴 — 사다리는 −y 쪽 벽 면에 걸림).
                   x ±0.42 · y −0.06…+0.40 · z −6.0…+0.35.
  nh_altar_far     먼 수항단(300 m 밖에서 보는 큰 덩어리) — 흙 단 세 켜(11 × 9 → 8.2 × 6.8 → 5.6 × 5, 맨 위 z 5.6 · 단마다 돌 테 + 눈) · 앞(−y) 한 줄 계단(y −7.0 → −2.5) + 난간 돌 ·
                   맨 위 노란 차일(기둥 넷 · 4.4 × 3.6 · 꼭대기 ≈8.64) + 붉은 상 · 둘레 군막 다섯(둥근 펠트 셋 · 마루 군막 둘 · 지붕 눈).
                   단만 x ±5.56 · y ±4.56(계단 y −7.0) · 군막까지 x −10.6…10.8 · y −7.0…11.5 · z 0…8.64.
피란 살림
  nh_bundle        보자기 보따리(위에서 묶은 매듭 · 귀 둘 · 천 tint_cloth) — x ±0.25 · y ±0.22 · z 0…0.38.
  nh_bundle_open   풀어 펼친 보자기(0.8 × 0.8 · tint_cloth · 한 귀 접힘) 위에 접은 아이 저고리(연분홍 비단 · 흰 동정 · 붉은 고름 · 색동 소매 −x) — x ±0.4 · y ±0.4 · z 0…0.09.
  nh_pot           가마솥(무쇠 몸 · 넓은 전 지름 1.09(z 0.47~0.5) · 뚜껑 · 꼭지 · 귀 둘 x ±0.42) — 돌 고리(앞 −y 아궁이는 비움) 위 · 숯불 glow_coal · 삐져나온 장작 둘(−y).
                   x −0.59…0.56 · y −0.73…0.58 · z 0…0.85.
  nh_stretcher     들것(땅에 내려놓음) — 채 둘 y ±1.1(x ±0.3 · 채 중심 z 0.1 · 밑에 작은 발 넷) · 가로대 둘 · 처진 천 · 개어 놓은 솜이불(+y 쪽). x ±0.34 · y ±1.1 · z 0…0.19.
  nh_saddle        걸이(A자 다리 · 가로대 z 0.72~0.77 · 길이 y 1.0)에 얹은 안장 — 언치(붉은 천 · 남빛 단) · 앞가지(y −0.22) · 뒷가지(y +0.22 · 꼭대기 1.03) · 가죽 자리 · 등자 둘.
                   x ±0.35 · y ±0.5 · z 0…1.03. 앞 = −y.
  nh_drum          북틀에 건 큰 북(북 가죽 면 = ∓y · 앞 면이 −y · 지름 0.86 · 통 길이 0.6 · 중심 z 0.88 · 붉은 통 + 초록 띠 + 쇠못 둘레 · 옆 고리) — 틀(기둥 x ±0.62 · 위 가로대 + 눈).
                   x ±0.71 · y ±0.45 · z 0…1.46.
실행: blender -b --python kworld/tools/blender/make_namhan3.py            → kworld/scene/assets/namhan3.glb
      blender -b --python kworld/tools/blender/make_namhan3.py -- --preview <폴더>   → 내보낸 뒤 Cycles 로 묶음별 미리보기 그림(big · small · far · 키 1.7 사람 잣대)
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
    # 눈 · 돌 · 흙
    ('snow', 0xf4f8fb), ('snow_s', 0xdde7ef),
    ('stone', 0xb9b3a7), ('stone_l', 0xcfcabe), ('stone_d', 0x958f84), ('stone_top', 0xc7c1b4),
    ('rock', 0x8e8c86), ('rock_d', 0x6c6a66), ('rubble', 0x8a8478), ('soil', 0x8a6e52), ('soil_d', 0x6a543e),
    ('earth', 0xa48c6a), ('earth_d', 0x86704f), ('scorch', 0x3a3430), ('scorch_l', 0x5c544c), ('ash', 0x8c8884), ('char', 0x2e2824),
    # 나무 · 쇠
    ('wood', 0x8e6844), ('wood_d', 0x5e422a), ('wood_l', 0xbc9c6c), ('wood_old', 0x8a7458), ('log', 0x7c5e42), ('splinter', 0xd8b888),
    ('red', 0xa8402a), ('red_d', 0x7a2a1a), ('green', 0x3f8a6e), ('iron', 0x3c3c40), ('iron_l', 0x6a6e76), ('brass', 0xc89a3a), ('gold', 0xe0b040), ('dark', 0x2a2420),
    # 줄 · 천 · 가죽
    ('rope', 0xb69862), ('canvas', 0xf2eee4), ('canvas_d', 0xd6d0c2), ('felt', 0x5e5650), ('felt_l', 0x7c7268),
    ('quilt_b', 0xa8c4e0), ('quilt_bd', 0x7fa2c8), ('leather', 0x6a4630), ('saddle_red', 0x9a3226), ('silk_band', 0x2e3e62), ('drum_skin', 0xe8dab4),
    ('robe_pale', 0xf2dde0), ('robe_w', 0xfaf6ee), ('robe_r', 0xd0503a), ('robe_y', 0xe8c860), ('robe_g', 0x5aa07a), ('robe_blue', 0x3a5a8a),
    ('canopy', 0xe8c048), ('canopy_d', 0xc09a30),
    # 연기 · 불 · 색은 장면이
    ('smoke', 0xa4a4a6),
    ('glow_coal', 0xff7a2a), ('glow_fire_o', 0xff6a24),
    ('tint_cloth', 0x8a4a3a)]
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


# ═════════ 1 청 대포(바퀴 달린 나무 포가 · 포구 = −y) ═════════
BAR = [(0.17, 0.0), (0.215, 0.015), (0.215, 0.05), (0.2, 0.065), (0.198, 0.3), (0.215, 0.31), (0.215, 0.34), (0.185, 0.355),
       (0.168, 0.62), (0.185, 0.63), (0.185, 0.655), (0.152, 0.67), (0.142, 0.93), (0.166, 0.95), (0.17, 1.0)]
CY0, CY1, CZ = 1.1, -1.9, 0.95     # 포 몸: 뒤(약실) y +1.1 → 포구 y −1.9 · 중심 높이


def cannon():
    b = B()
    rr = random.Random(301)
    F = frame((0, CY0, CZ), (0, CY1, CZ))
    lath(b, F, BAR, 'iron', sy=1.0, seg=12, cap=True, jit=0.03)
    ndisc(b, (0, CY1 - 0.003, CZ), (0, -1, 0), 0.085, 10, 'dark')   # 포구 구멍(어두운 판)
    limb(b, (0, CY0, CZ), (0, CY0 + 0.13, CZ), 0.07, 0.045, 'iron', seg=8, cap=True, jit=0)   # 꼬리 꼭지
    b.ball(0.07, (0, CY0 + 0.19, CZ), 'iron', sub=1, jit=0)
    for s in (-1, 1):   # 포이(굴대 귀) — 볼 위에 얹힘
        limb(b, (s * 0.15, -0.25, CZ - 0.02), (s * 0.33, -0.25, CZ - 0.02), 0.06, 0.06, 'iron', seg=8, hint=(0, 0, 1), cap=True, jit=0)
    n0 = nf(b)   # 포 몸 위 눈(가운데가 도톰)

    def snow_bar(u, v):
        t = 0.08 + 0.8 * u
        y = CY0 + (CY1 - CY0) * t
        a = (v - 0.5) * 1.7
        r = interp(BAR, t) + 0.004 + 0.045 * (1 - (2 * v - 1) ** 2) * (0.75 + 0.25 * math.sin(u * 17 + 1.3))
        return (r * math.sin(a), y, CZ + r * math.cos(a))
    b.grid(12, 4, snow_bar, 'snow', jit=0.02)
    # 포가: 볼(옆판) 둘 · 가로대 · 굴대 · 바퀴
    cheek = [(-0.75, 0.55), (-0.75, 0.9), (-0.4, 0.93), (-0.33, 0.86), (-0.17, 0.86), (-0.1, 0.92), (0.35, 0.88), (0.5, 0.76),
             (1.8, 0.2), (1.8, 0.0), (1.52, 0.0), (0.4, 0.44), (-0.1, 0.5), (-0.5, 0.5)]
    for s in (-1, 1):
        n0 = nf(b)
        prism_x(b, cheek, s * 0.22 if s > 0 else -0.32, 0.32 if s > 0 else -0.22, 'wood', jit=0.03)
        paint(b, n0, lambda n, p: n.z > 0.75 and p.z > 0.3, 'snow')
        for y, z in ((-0.6, 0.72), (0.2, 0.67), (1.2, 0.36)):   # 쇠 띠
            b.box((0.115, 0.06, 0.4 if y < 1 else 0.3), (s * 0.27, y, z), 'iron', jit=0)
    for y, z, h in ((-0.62, 0.62, 0.12), (0.7, 0.52, 0.1), (1.6, 0.12, 0.12)):   # 가로대
        b.box((0.44, 0.12, h), (0, y, z), 'wood_d', jit=0.03)
    b.box((0.44, 0.42, 0.1), (0, 0.72, 0.68), 'wood_d', jit=0.03)   # 약실 받침(쐐기)
    b.box((0.34, 0.32, 0.05), (0, 0.7, 0.75), 'wood_l', rot=(0.06, 0, 0), jit=0.03)
    b.box((1.2, 0.13, 0.13), (0, -0.25, 0.6), 'wood_d', jit=0.03)   # 굴대
    for s in (-1, 1):
        n0 = nf(b)
        wheel(b, s * 0.5, -0.25, 0.6, 0.6)
        paint(b, n0, lambda n, p: n.z > 0.6 and p.z > 1.0, 'snow')
    # 꼬리 끝 고리 · 땅 눈 조금
    limb(b, (-0.12, 1.75, 0.12), (0.12, 1.75, 0.12), 0.03, 0.03, 'iron', seg=5, hint=(0, 0, 1), jit=0)
    for c, r, sd in (((0.0, 1.55, 0.0), 0.32, 1), ((0.75, -0.6, 0.0), 0.28, 2), ((-0.7, 0.3, 0.0), 0.3, 3)):
        v0 = nvt(b)
        snow_lump(b, c, r, 310 + sd, sc=(1.4, 1.0, 0.3))
        floor0(b, v0)
    fin(b, 'nh_cannon', smooth=0, shade=(0.8, 1.05), under=0.22, ao=0.6, ao_lo=0.45,
        note='청 대포(포 몸 3.0 · y +1.1 → 포구 −1.9 · 중심 z 0.95 · 바퀴 지름 1.2 · x ±0.5 · 꼬리 y +1.8 · 눈)')


cannon()


# ═════════ 2 연기 덩이 ═════════
def smoke_puff():
    b = B()
    for i, (c, r) in enumerate((((0.0, 0.0, 0.85), 0.82), ((-0.78, 0.12, 0.62), 0.62), ((0.82, -0.06, 0.66), 0.66), ((-0.3, -0.18, 1.38), 0.58),
                               ((0.38, 0.16, 1.42), 0.6), ((1.18, 0.12, 0.42), 0.4), ((-1.12, -0.1, 0.38), 0.36))):
        blob(b, c, r, 'smoke', sc=(1.0, 0.85, 0.86), seed=3200 + i, sub=2, flat=0.45, k=0.09, rot=i * 0.9, jit=0.025)
    drop(b, 0, to=0.0)
    fin(b, 'nh_smoke_puff', smooth=75, shade=(0.74, 1.04), under=0.3, ground=False, ao=0.8, ao_lo=0.62, ao_pow=1.2, nz=1.2,
        note='연기 덩이(덩이 일곱 · ≈3.1 × 1.6 × 2.0 · 원점 = 밑 가운데 · 재질 smoke)')


smoke_puff()


# ═════════ 3 보따리 · 풀어 놓은 보따리 ═════════
def bundle():
    b = B()
    blob(b, (0, 0, 0.16), 0.25, 'tint_cloth', sc=(1.0, 0.86, 0.68), seed=3301, sub=2, flat=0.35, k=0.07, jit=0.04)
    drop(b, 0, to=0.0)
    b.bm.verts.ensure_lookup_table()
    top = max(v.co.z for v in b.bm.verts)
    for s in (-1, 1):   # 묶은 매듭의 두 귀(납작하고 끝이 둥근 천 귀)
        b.ball(0.07, (s * 0.075, 0.0, top + 0.06), 'tint_cloth', sub=1, scale=(0.75, 0.32, 1.25), rot=(0, s * 0.75, 0.25 * s), f=wob(0.08, 3310 + s), tone=0.95, jit=0.03)
    b.ball(0.055, (0, 0, top + 0.01), 'tint_cloth', sub=1, scale=(1.25, 0.9, 0.8), tone=0.88, jit=0.02)
    for s in (-1, 1):   # 묶을 때 모인 주름 띠
        b.box((0.03, 0.34, 0.04), (s * 0.04, 0, top - 0.02), 'tint_cloth', rot=(0, s * 0.5, 0), tone=0.86, jit=0.02)
    fin(b, 'nh_bundle', smooth=40, shade=(0.8, 1.05), under=0.2, ao=0.2, ao_lo=0.5, note='보자기 보따리(≈0.5 × 0.43 · 높이 ≈0.42 · 천 tint_cloth)')


bundle()


def bundle_open():
    b = B()
    S = 0.4
    rr = random.Random(3401)

    def cloth(u, v):
        x, y = -S + 2 * S * u, -S + 2 * S * v
        k = max(abs(2 * u - 1), abs(2 * v - 1))
        z = 0.006 + 0.006 * mnoise.noise(Vector((x * 7, y * 7, 0.3))) + 0.02 * max(0.0, k - 0.82) / 0.18 * (0.5 + 0.5 * math.sin(u * 9 + v * 5))
        return (x, y, max(0.002, z))
    b.grid(8, 8, cloth, 'tint_cloth', jit=0.03)
    poly(b, 'tint_cloth', [(S - 0.02, S - 0.2, 0.012), (S - 0.2, S - 0.02, 0.012), (S - 0.17, S - 0.17, 0.016)], tone=0.85, jit=0)   # 한 귀 접힘
    up_faces(b, 0)
    # 접어 놓은 아이 저고리(연분홍 비단 · 흰 동정 · 색동 소매 · 고름)
    b.box((0.36, 0.27, 0.035), (0.0, 0.01, 0.0275), 'robe_pale', rot=(0, 0, 0.12), jit=0.02)
    b.box((0.31, 0.22, 0.03), (0.01, 0.0, 0.06), 'robe_pale', rot=(0, 0, 0.12), tone=0.96, jit=0.02)
    for k, m in enumerate(('robe_r', 'robe_y', 'robe_g', 'robe_blue', 'robe_r', 'robe_y')):   # 색동(접은 소매가 왼쪽으로 나옴)
        b.box((0.03, 0.13, 0.026), (-0.2 - k * 0.028, -0.04, 0.03), m, rot=(0, 0, 0.12), jit=0)
    obox(b, (-0.07, 0.11, 0.077), (0.06, -0.08, 0.077), 0.008, 0.035, 'robe_w', hint=(0, 0, 1), jit=0)   # 동정(깃)
    b.box((0.05, 0.16, 0.006), (0.075, -0.04, 0.078), 'robe_r', rot=(0, 0, 0.3), jit=0)   # 고름
    b.box((0.045, 0.12, 0.006), (0.105, -0.05, 0.084), 'robe_r', rot=(0, 0, 0.55), jit=0)
    fin(b, 'nh_bundle_open', smooth=0, shade=(0.88, 1.04), under=0.15, ao=0.15, ao_lo=0.55,
        note='풀어 놓은 보자기(0.8 × 0.8 · tint_cloth) 위 접은 아이 저고리(연분홍 · 색동 소매 · 높이 ≈0.08)')


bundle_open()


# ═════════ 4 사다리 · 줄사다리 ═════════
LAD_L, LAD_A = 7.0, math.radians(70)
LAD_TOP = (0.0, -LAD_L * math.cos(LAD_A), LAD_L * math.sin(LAD_A))


def ladder():
    b = B()
    d = Vector((0, -math.cos(LAD_A), math.sin(LAD_A)))
    W0, W1 = 0.34, 0.27   # 반너비(밑 · 위)
    for s in (-1, 1):
        obox(b, (s * W0, 0, 0), (s * W1, d.y * LAD_L, d.z * LAD_L), 0.09, 0.12, 'wood', hint=(1, 0, 0), jit=0.04)
    n = 0
    L = 0.32
    while L < LAD_L - 0.15:
        k = L / LAD_L
        w = W0 + (W1 - W0) * k
        c = d * L
        limb(b, (-w - 0.03, c.y, c.z), (w + 0.03, c.y, c.z), 0.03, 0.03, 'wood_l' if n % 3 else 'wood_old', seg=5, hint=(0, 1, 0), cap=True, jit=0.03)
        if n % 3 == 1:
            obox(b, (-w + 0.06, c.y, c.z + 0.032), (w - 0.06, c.y, c.z + 0.032), 0.045, 0.02, 'snow', jit=0.02)
        if n % 4 == 0:   # 새끼로 동인 자리
            for s in (-1, 1):
                b.box((0.11, 0.14, 0.05), (s * w, c.y, c.z), 'rope', rot=(math.pi / 2 - LAD_A, 0, 0), jit=0)
        L += 0.35
        n += 1
    for s in (-1, 1):   # 위 끝: 벽에 걸치는 쇠 갈고리 덮개
        p = d * (LAD_L - 0.06)
        b.box((0.11, 0.15, 0.14), (s * W1, p.y, p.z), 'iron', rot=(math.pi / 2 - LAD_A, 0, 0), jit=0)
    fin(b, 'nh_ladder', smooth=0, shade=(0.82, 1.04), under=0.2, ao=0.25, ao_lo=0.55,
        note='공성 사다리(길이 7 · 70° 로 −y 쪽에 기댐 · 원점 = 발 · 꼭대기 (0, −2.39, 6.58))')


ladder()


def rope_ladder():
    b = B()
    limb(b, (-0.42, 0, 0), (0.42, 0, 0), 0.045, 0.045, 'wood', seg=7, hint=(0, 0, 1), cap=True, jit=0.03)
    b.box((0.7, 0.07, 0.02), (0, 0, 0.045), 'snow', jit=0.02)
    for x in (-0.33, 0.33):   # 여장 너머(+y)로 거는 쇠 갈고리
        HK = [(x, 0.0, 0.0), (x, 0.0, 0.2), (x, 0.08, 0.31), (x, 0.24, 0.33), (x, 0.36, 0.24), (x, 0.38, 0.1)]
        for p0, p1 in zip(HK, HK[1:]):
            limb(b, p0, p1, 0.022, 0.022, 'iron', seg=5, hint=(1, 0, 0), cap=False, jit=0)
        b.cone(0.03, 0.005, 0.06, (x, 0.38, 0.07), 'iron', seg=5, rot=(math.pi, 0, 0), jit=0)
    RX = 0.22
    for s in (-1, 1):   # 두 가닥 줄(가로대를 감음)
        limb(b, (s * RX, 0, 0.0), (s * RX, 0.0, -6.0), 0.016, 0.016, 'rope', seg=4, hint=(1, 0, 0), cap=True, jit=0)
        b.box((0.07, 0.11, 0.11), (s * RX, 0, 0), 'rope', jit=0)
    z = -0.32
    n = 0
    while z > -5.85:
        b.box((0.52, 0.05, 0.035), (0, 0, z), 'wood_l' if n % 2 else 'wood', tone=0.92 + 0.08 * ((n * 7) % 3) / 2, jit=0.03)
        for s in (-1, 1):
            b.box((0.04, 0.06, 0.06), (s * RX, 0, z + 0.005), 'rope', jit=0)
        z -= 0.3
        n += 1
    fin(b, 'nh_rope_ladder', smooth=0, shade=(0.8, 1.04), under=0.15, ground=False, ao=0.12, ao_lo=0.6,
        note='줄사다리(원점 = 위 가로대 가운데 · 줄이 z −6.0 까지 · 너비 0.52 · 갈고리는 +y 로 넘어감)')


rope_ladder()


# ═════════ 5 가마솥 ═════════
def pot():
    b = B()
    rr = random.Random(501)
    NS = 9
    for i in range(NS):   # 솥을 받친 돌 고리(앞 −y 는 아궁이로 비움)
        a = -math.pi / 2 + (i + 1) * 2 * math.pi / (NS + 1)
        n0 = nf(b)
        r = rr.uniform(0.14, 0.17)
        b.ball(r, (math.cos(a) * 0.43, math.sin(a) * 0.43, 0.1), 'stone' if i % 3 else 'rock', sub=1, scale=(1.2, 1.0, 0.95), rot=(0, 0, a), f=wob(0.15, 510 + i), tone=rr.uniform(0.9, 1.05), jit=0.05)
        if math.sin(a) > 0.3:
            paint(b, n0, lambda n, p: n.z > 0.75 and math.hypot(p.x, p.y) > 0.45, 'snow')
    b.cone(0.36, 0.3, 0.03, (0, 0, 0.015), 'ash', seg=10, jit=0.03)
    for i in range(8):   # 숯불 · 숯
        a = rr.random() * 6.28
        dd = rr.uniform(0.0, 0.24)
        b.ball(rr.uniform(0.05, 0.075), (math.cos(a) * dd, math.sin(a) * dd - 0.04, 0.05), 'glow_coal' if i % 3 != 2 else 'char', sub=1, scale=(1.2, 1.0, 0.7), rot=(0, 0, a), f=wob(0.15, 520 + i), jit=0)
    for x0, x1 in ((-0.05, -0.18), (0.08, 0.22)):   # 아궁이로 삐져나온 장작(속 끝은 숯)
        limb(b, (x0, -0.12, 0.07), (x1, -0.72, 0.06), 0.045, 0.042, 'log', seg=6, hint=(0, 0, 1), cap=True, jit=0.03)
        b.ball(0.05, (x0, -0.1, 0.07), 'glow_coal', sub=1, scale=(1, 1.4, 1), jit=0)
    # 솥: 둥근 몸 · 넓은 전 · 뚜껑 · 꼭지 · 귀
    b.lathe([(0.04, 0.17), (0.2, 0.19), (0.31, 0.27), (0.38, 0.38), (0.41, 0.46), (0.53, 0.47), (0.545, 0.495), (0.41, 0.5), (0.4, 0.58), (0.385, 0.6)],
            (0, 0, 0), 'iron', seg=14, jit=0.03)
    b.lathe([(0.392, 0.6), (0.37, 0.64), (0.29, 0.7), (0.15, 0.74), (0.001, 0.75)], (0, 0, 0), 'iron_l', seg=14, cap=False, jit=0.03)
    b.lathe([(0.05, 0.745), (0.04, 0.79), (0.07, 0.82), (0.06, 0.84), (0.001, 0.845)], (0, 0, 0), 'iron', seg=8, cap=False, jit=0)
    for s in (-1, 1):
        b.box((0.07, 0.11, 0.06), (s * 0.42, 0, 0.55), 'iron', jit=0)
    fin(b, 'nh_pot', smooth=35, shade=(0.8, 1.05), under=0.2, ao=0.4, ao_lo=0.5, note='가마솥(전 지름 1.09 · 돌 고리 ≈1.25 · 높이 0.85 · 숯불 glow_coal)')
    glow_full(bpy.data.objects['nh_pot'])


pot()


# ═════════ 6 부러진 기둥 ═════════
def pillar_broken():
    b = B()
    R = 0.225
    b.box((0.72, 0.72, 0.22), (0, 0, 0.11), 'stone', jit=0.04)   # 주춧돌
    b.lathe([(0.32, 0.22), (0.3, 0.27), (0.26, 0.29)], (0, 0, 0), 'stone_l', seg=10, jit=0.03)
    jag_col(b, R, 0.29, 1.48, 601, jag=0.15)
    n0 = nf(b)
    b.lathe([(R + 0.004, 0.3), (R + 0.004, 0.36)], (0, 0, 0), 'red_d', seg=10, cap=False, jit=0)
    # 쓰러진 윗동(+x 쪽 땅 위 · 부러진 끝이 기둥 쪽 · 먼 끝에 주두 + 단청 띠)
    LP = 2.1
    Mx = Matrix.Translation((0.75, 0.45, R)) @ Matrix.Rotation(0.28, 4, 'Z')   # 쓰러진 토막의 축 = 이 틀의 +x
    jag_col(b, R, 0.0, LP, 602, M=Mx @ Matrix.Rotation(math.pi / 2, 4, 'Y'), jag=0.14, up=False)   # 기둥 z → +x
    b.lathe([(R + 0.005, 0.0), (R + 0.005, 0.16)], (0, 0, 0), 'green', seg=10, cap=False, f=lambda v: Mx @ Vector((v.z + LP - 0.32, v.y, -v.x)), jit=0)
    b.lathe([(R + 0.006, 0.0), (R + 0.006, 0.04)], (0, 0, 0), 'red_d', seg=10, cap=False, f=lambda v: Mx @ Vector((v.z + LP - 0.38, v.y, -v.x)), jit=0)
    b.box((0.2, 0.44, 0.44), (0, 0, 0), 'wood_d', f=lambda v: Mx @ Vector((v.x + LP + 0.1, v.y, v.z + 0.0)), jit=0.03)   # 주두
    n0 = nf(b)

    def snow_top(u, v):
        x = 0.22 + (LP - 0.4) * u
        a = (v - 0.5) * 1.5
        r = R + 0.004 + 0.035 * (1 - (2 * v - 1) ** 2) * (0.7 + 0.3 * math.sin(u * 11))
        return tuple(Mx @ Vector((x, r * math.sin(a), r * math.cos(a))))
    b.grid(8, 4, snow_top, 'snow', jit=0.02)
    for c, r, sd in (((-0.42, -0.3, 0.0), 0.26, 1), ((0.3, -0.45, 0.0), 0.22, 2), ((-0.3, 0.42, 0.0), 0.24, 3)):
        v0 = nvt(b)
        snow_lump(b, c, r, 600 + sd, sc=(1.4, 1.0, 0.32))
        floor0(b, v0)
    fin(b, 'nh_pillar_broken', smooth=0, shade=(0.8, 1.05), under=0.22, ao=0.5, ao_lo=0.45,
        note='부러진 붉은 기둥(지름 0.45 · 밑동 높이 ≈1.6 · 주춧돌 0.72 · 쓰러진 윗동 +x 쪽 땅 위 ≈2.4 m)')


pillar_broken()


# ═════════ 7 돌무더기 · 포탄 자국 ═════════
def rubble():
    b = B()
    rr = random.Random(701)
    n0 = nf(b)
    blob(b, (0, 0, 0.0), 1.0, 'rubble', sc=(1.15, 0.82, 0.66), seed=702, sub=2, flat=0.05, k=0.14, jit=0.06)
    floor0(b, 0)
    paint(b, n0, lambda n, p: n.z > 0.72, 'snow')
    H = lambda x, y: max(0.0, 0.66 * (1 - (x / 1.2) ** 2 - (y / 0.88) ** 2))
    placed = []
    tries = 0
    while len(placed) < 24 and tries < 2000:
        tries += 1
        x, y = rr.uniform(-1.2, 1.2), rr.uniform(-0.9, 0.9)
        if (x / 1.25) ** 2 + (y / 0.95) ** 2 > 1:
            continue
        s = rr.uniform(0.34, 0.58)
        if any(math.hypot(x - q[0], y - q[1]) < (s + q[2]) * 0.42 for q in placed):
            continue
        placed.append((x, y, s))
        z = H(x, y) * 0.92 + s * 0.16
        n0 = nf(b)
        b.box((s, s * 0.6, s * 0.48), (x, y, z), ('stone', 'stone_l', 'stone_d')[len(placed) % 3], rot=(rr.uniform(-0.45, 0.45), rr.uniform(-0.45, 0.45), rr.uniform(0, math.pi)),
              tone=rr.uniform(0.9, 1.06), jit=0.05)
        if len(placed) % 2:
            paint(b, n0, lambda n, p: n.z > 0.8, 'snow')
    for i in range(5):
        a = rr.uniform(0, 6.28)
        v0 = nvt(b)
        snow_lump(b, (math.cos(a) * 0.9, math.sin(a) * 0.62, 0.0), rr.uniform(0.2, 0.3), 710 + i, sc=(1.4, 1.0, 0.35))
        floor0(b, v0)
    fin(b, 'nh_rubble', smooth=0, shade=(0.8, 1.05), under=0.25, ao=0.6, ao_lo=0.45, note='무너진 성돌 무더기(≈2.6 × 1.9 · 높이 ≈0.9 · 눈 조금)')


rubble()


def crater():
    b = B()
    rr = random.Random(801)
    NA = 22
    RAD = [(0.0, 0.012), (0.55, 0.02), (0.9, 0.09), (1.02, 0.12), (1.15, 0.05), (1.32, 0.004)]
    MATS_ = ['scorch', 'scorch', 'soil_d', 'soil', 'scorch_l']

    def rf(u):
        a = u * 2 * math.pi
        return 1 + 0.12 * math.sin(3 * a + 0.7) + 0.08 * math.sin(5 * a + 2.1) + 0.05 * math.sin(9 * a)
    for j in range(len(RAD) - 1):
        def fn(u, v, j=j):
            r0, z0 = RAD[j]
            r1, z1 = RAD[j + 1]
            r = (r0 + (r1 - r0) * v) * rf(u)
            z = z0 + (z1 - z0) * v
            a = u * 2 * math.pi
            z += 0.012 * mnoise.noise(Vector((math.cos(a) * r * 3, math.sin(a) * r * 3, 0.5))) if 0 < j < 4 else 0.0
            return (math.cos(a) * r * 1.0, math.sin(a) * r * 0.9, max(0.003, z))
        if j == 0:   # 가운데(부채꼴 · 한 점에 모임)
            for i in range(NA):
                u0, u1 = i / NA, (i + 1) / NA
                poly(b, 'scorch', [(0, 0, 0.012), fn(u0, 1.0), fn(u1, 1.0)], tone=0.92, jit=0.04)
            continue
        b.grid(NA, 1, fn, MATS_[j], jit=0.05)
    up_faces(b, 0)
    for i in range(13):   # 튄 흙덩이 · 돌 조각
        a = rr.uniform(0, 6.28)
        d = rr.uniform(1.25, 2.1)
        s = rr.uniform(0.06, 0.14)
        v0 = nvt(b)
        b.ball(s, (math.cos(a) * d, math.sin(a) * d * 0.9, 0.0), 'soil_d' if i % 3 else 'rock_d', sub=1, scale=(1.3, 1.0, 0.55), rot=(0, 0, a), f=wob(0.2, 820 + i), jit=0.05)
        floor0(b, v0)
    for i in range(6):   # 흙이 묻은 회색 눈
        a = rr.uniform(0, 6.28)
        v0 = nvt(b)
        b.ball(rr.uniform(0.18, 0.28), (math.cos(a) * 1.5, math.sin(a) * 1.35, 0.0), 'snow_s', sub=1, scale=(1.5, 1.0, 0.2), rot=(0, 0, a), f=wob(0.2, 840 + i), jit=0.03)
        floor0(b, v0)
    fin(b, 'nh_crater', smooth=0, shade=(0.92, 1.03), under=0.1, ao=0.3, ao_lo=0.6, note='포탄 자국(눈 위 검은 자국 ≈2.6 × 2.4 · 흙 테 · 튄 흙덩이 · 높이 ≤ 0.15)')


crater()


# ═════════ 8 먼 수항단(높은 단 · 계단 · 노란 차일 · 군막) ═════════
def altar_far():
    b = B()
    TI = [(11.0, 9.0, 0.0, 2.0), (8.2, 6.8, 2.0, 4.0), (5.6, 5.0, 4.0, 5.6)]   # 너비 · 깊이 · 밑 · 위
    for i, (w, d, z0, z1) in enumerate(TI):
        n0 = nf(b)
        b.box((w, d, z1 - z0), (0, 0, (z0 + z1) / 2), 'earth' if i % 2 == 0 else 'earth_d', jit=0.03)
        paint(b, n0, lambda n, p: n.z > 0.9, 'snow')
        b.box((w + 0.12, d + 0.12, 0.22), (0, 0, z1 - 0.11), 'stone_d', jit=0.02)   # 테두리 돌
        b.box((w + 0.04, d + 0.04, 0.05), (0, 0, z1 + 0.02), 'snow', jit=0.02)
    # 앞(−y) 한 줄 계단: 땅 → 맨 위(5.6)
    NSt, RISE, RUN = 14, 5.6 / 14, 0.32
    yt = -TI[2][1] / 2
    for k in range(NSt):
        z = RISE * (k + 1)
        y0 = yt - RUN * (NSt - k)
        n0 = nf(b)
        b.box((2.2, yt - y0 + 0.05, RISE), (0, (y0 + yt) / 2, z - RISE / 2), 'stone', tone=1.0 if k % 2 else 0.94, jit=0.02)
        paint(b, n0, lambda n, p: n.z > 0.9, 'snow')
    for s in (-1, 1):   # 계단 옆 난간 돌
        prism_x(b, [(yt - RUN * NSt, 0.0), (yt - RUN * NSt, 0.55), (yt, 5.6 + 0.55), (yt + 0.1, 5.6 + 0.55), (yt + 0.1, 0.0)], s * 1.1 - 0.12, s * 1.1 + 0.12, 'stone_d', jit=0.02)
    # 위: 노란 차일(기둥 넷) + 상
    Z = 5.6
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.cone(0.09, 0.08, 2.0, (sx * 1.9, sy * 1.5, Z + 1.0), 'red', seg=6, cap=False, jit=0)
    for sx in (-1, 1):
        b.box((0.12, 3.3, 0.38), (sx * 2.05, 0, Z + 1.85), 'canopy_d', jit=0.02)
    for sy in (-1, 1):
        b.box((4.2, 0.12, 0.38), (0, sy * 1.65, Z + 1.85), 'canopy_d', jit=0.02)
    sq = lambda v: Vector(((v.x - v.y) * 0.7071 * 1.22, (v.x + v.y) * 0.7071, v.z))
    b.cone(2.55, 0.25, 0.75, (0, 0, Z + 2.4), 'canopy', seg=4, cap=True, f=sq, jit=0.02)
    b.ball(0.18, (0, 0, Z + 2.86), 'gold', sub=1, jit=0)
    b.box((1.8, 0.9, 0.85), (0, 0.6, Z + 0.43), 'red_d', jit=0.02)
    b.box((1.9, 1.0, 0.08), (0, 0.6, Z + 0.88), 'red', jit=0.02)
    # 둘레 군막(둥근 펠트 셋 · 마루 군막 둘) — 지붕은 눈
    rr = random.Random(851)
    for i, (x, y, kind, a) in enumerate(((-8.6, 1.5, 'r', 0), (8.8, 0.5, 'r', 0), (-7.2, 7.8, 'p', 0.3), (7.4, 7.6, 'p', -0.4), (0.0, 9.6, 'r', 0))):
        n0 = nf(b)
        if kind == 'r':
            b.lathe([(2.0, 0.0), (2.0, 1.35), (1.1, 2.3), (0.15, 2.65)], (x, y, 0), 'felt', seg=10, jit=0.03)
            b.box((0.9, 0.12, 1.2), (x, y - 1.98, 0.6), 'dark', rot=(0, 0, 0), jit=0)
        else:
            b.prism([(-1.6, 0.0), (1.6, 0.0), (0.0, 2.4)], 4.0, (x, y, 0), 'canvas', rot=(0, 0, a), jit=0.03)
        paint(b, n0, lambda n, p: n.z > 0.42, 'snow')
    fin(b, 'nh_altar_far', smooth=0, shade=(0.82, 1.05), under=0.25, ao=1.6, ao_lo=0.5,
        note='먼 수항단(흙 단 세 켜 11 × 9 · 맨 위 z 5.6 · 앞 계단 · 노란 차일 꼭대기 ≈8.6 · 둘레 군막 다섯 · 전체 ≈21 × 20)')


altar_far()


# ═════════ 9 들것 · 안장 · 북 ═════════
def stretcher():
    b = B()
    PZ, PX = 0.1, 0.3
    for s in (-1, 1):
        limb(b, (s * PX, -1.1, PZ), (s * PX, 1.1, PZ), 0.034, 0.034, 'wood', seg=6, hint=(0, 0, 1), cap=True, jit=0.03)
        limb(b, (s * PX, -0.8, PZ), (s * PX, 0.8, PZ), 0.042, 0.042, 'canvas_d', seg=6, hint=(0, 0, 1), cap=False, jit=0.02)   # 감아 맨 천
        for y in (-0.72, 0.72):
            b.box((0.07, 0.07, 0.07), (s * PX, y, 0.035), 'wood_d', jit=0)
    for y in (-0.86, 0.86):
        limb(b, (-PX, y, PZ), (PX, y, PZ), 0.022, 0.022, 'wood_d', seg=5, hint=(0, 1, 0), cap=False, jit=0)
    b.grid(4, 6, lambda u, v: (-PX + 2 * PX * u, -0.8 + 1.6 * v, PZ + 0.02 - 0.03 * math.sin(math.pi * u)), 'canvas', jit=0.03)
    b.box((0.48, 0.36, 0.05), (0, 0.42, 0.12), 'quilt_b', rot=(0, 0, 0.05), jit=0.03)   # 개어 놓은 솜이불
    b.box((0.46, 0.34, 0.045), (0.01, 0.42, 0.165), 'quilt_b', rot=(0, 0, 0.08), tone=0.94, jit=0.03)
    b.box((0.47, 0.06, 0.09), (0.0, 0.25, 0.145), 'quilt_bd', rot=(0, 0, 0.065), jit=0)
    fin(b, 'nh_stretcher', smooth=0, shade=(0.85, 1.04), under=0.18, ao=0.25, ao_lo=0.5, note='들것(채 둘 y 2.2 · x ±0.3 · 채 높이 z 0.1 · 천 · 개어 놓은 솜이불 · 높이 ≈0.19)')


stretcher()


def saddle():
    b = B()
    RZ = 0.72
    b.box((0.1, 1.0, 0.1), (0, 0, RZ), 'wood_old', jit=0.04)   # 걸이 나무(가로대)
    for y in (-0.42, 0.42):
        for s in (-1, 1):
            limb(b, (s * 0.03, y, RZ), (s * 0.32, y, 0.0), 0.035, 0.035, 'wood_old', seg=5, hint=(0, 1, 0), cap=True, jit=0.03)
        b.box((0.46, 0.05, 0.05), (0, y, 0.24), 'wood_d', jit=0.02)
    prof = [(-0.23, 0.44), (-0.21, 0.6), (-0.15, 0.73), (-0.06, 0.785), (0.06, 0.785), (0.15, 0.73), (0.21, 0.6), (0.23, 0.44)]

    def cl(u, v, o=0.0):
        p = interp([(p_[0], i / 7) for i, p_ in enumerate(prof)], u)
        z = interp([(p_[1], i / 7) for i, p_ in enumerate(prof)], u)
        return (p * (1 + o), -0.36 + 0.72 * v, z + o * 0.4)
    b.grid(7, 3, lambda u, v: cl(u, v), 'saddle_red', jit=0.03)   # 언치(안장 밑 천)
    for s in (-1, 1):   # 아래 단(남빛 · 천 바깥으로 살짝 띄움)
        b.grid(1, 3, lambda u, v, s=s: (s * (0.238 - 0.006 * u), -0.365 + 0.73 * v, 0.435 + 0.065 * u), 'silk_band', jit=0)
    ZS = 0.8
    for s in (-1, 1):   # 안장 옆 판
        obox(b, (s * 0.07, 0, ZS), (s * 0.19, 0, ZS - 0.2), 0.52, 0.03, 'wood_d', hint=(0, 1, 0), jit=0.02)
    for y, top in ((-0.22, 0.99), (0.22, 1.03)):   # 앞가지 · 뒷가지
        pts = [(-0.17, ZS), (-0.1, ZS), (-0.05, ZS + 0.06), (0.05, ZS + 0.06), (0.1, ZS), (0.17, ZS), (0.12, top - 0.05), (0.04, top), (-0.04, top), (-0.12, top - 0.05)]
        b.prism(pts, 0.05, (0, y, 0), 'wood', jit=0.02)
        b.box((0.22, 0.056, 0.02), (0, y, top - 0.02), 'brass', jit=0)
    b.box((0.2, 0.42, 0.05), (0, 0, ZS + 0.05), 'leather', jit=0.03)   # 앉는 자리
    for s in (-1, 1):   # 등자 끈 · 등자
        X = s * 0.235
        limb(b, (s * 0.14, 0.0, ZS - 0.04), (X, 0.0, 0.42), 0.012, 0.012, 'leather', seg=3, cap=False, jit=0)
        SP = [(X, -0.05, 0.42), (X, 0.05, 0.42), (X, 0.08, 0.3), (X, -0.08, 0.3), (X, -0.05, 0.42)]
        for p0, p1 in zip(SP, SP[1:]):
            limb(b, p0, p1, 0.012, 0.012, 'iron', seg=4, hint=(1, 0, 0), cap=False, jit=0)
        b.box((0.06, 0.17, 0.015), (X, 0, 0.3), 'iron', jit=0)
    fin(b, 'nh_saddle', smooth=0, shade=(0.8, 1.05), under=0.2, ao=0.3, ao_lo=0.5, note='걸이에 얹은 안장(걸이 1.0 × 0.64 · 가로대 z 0.77 · 언치 · 등자 · 높이 ≈1.03)')


saddle()


def drum():
    b = B()
    ZC, RD, HL = 0.88, 0.42, 0.3
    seg = 16
    b.lathe([(RD + 0.01, -HL), (RD + 0.035, -HL + 0.05)], (0, 0, ZC), 'green', seg=seg, cap=False, rot=(math.pi / 2, 0, 0), jit=0)
    b.lathe([(RD + 0.035, -HL + 0.05), (RD + 0.06, -0.14), (RD + 0.07, 0.0), (RD + 0.06, 0.14), (RD + 0.035, HL - 0.05)], (0, 0, ZC), 'red', seg=seg, cap=False, rot=(math.pi / 2, 0, 0), jit=0.02)
    b.lathe([(RD + 0.035, HL - 0.05), (RD + 0.01, HL)], (0, 0, ZC), 'green', seg=seg, cap=False, rot=(math.pi / 2, 0, 0), jit=0)
    for s in (-1, 1):   # 가죽 면(민짜) · 둘레 쇠못
        ndisc(b, (0, s * (HL + 0.002), ZC), (0, s, 0), RD + 0.012, seg, 'drum_skin')
        for k in range(20):
            a = k * 2 * math.pi / 20
            b.box((0.025, 0.02, 0.025), (math.cos(a) * (RD - 0.005), s * (HL + 0.004), ZC + math.sin(a) * (RD - 0.005)), 'brass', rot=(0, a, 0), jit=0)
    for s in (-1, 1):   # 옆 고리
        limb(b, (s * (RD + 0.06), 0, ZC), (s * 0.58, 0, ZC), 0.03, 0.03, 'iron', seg=5, hint=(0, 0, 1), cap=True, jit=0)
    # 북틀: 밑틀 둘 · 기둥 둘 · 버팀 · 위 가로대
    PX = 0.62
    for s in (-1, 1):
        b.box((0.12, 0.9, 0.12), (s * PX, 0, 0.06), 'wood_d', jit=0.03)
        b.box((0.11, 0.11, 1.3), (s * PX, 0, 0.12 + 0.65), 'wood', jit=0.03)
        for sy in (-1, 1):
            limb(b, (s * PX, sy * 0.4, 0.12), (s * PX, sy * 0.05, 0.62), 0.03, 0.03, 'wood', seg=4, hint=(1, 0, 0), cap=True, jit=0.02)
        b.box((0.13, 0.13, 0.06), (s * PX, 0, 1.43), 'wood_d', jit=0)
    b.box((1.42, 0.11, 0.09), (0, 0, 1.39), 'wood', jit=0.03)
    b.box((1.3, 0.08, 0.025), (0, 0, 1.447), 'snow', jit=0.02)
    b.box((1.36, 0.1, 0.08), (0, 0, 0.16), 'wood_d', jit=0.02)   # 밑 가로대
    fin(b, 'nh_drum', smooth=0, shade=(0.8, 1.05), under=0.2, ao=0.35, ao_lo=0.5,
        note='북틀에 건 큰 북(북 면 = ±y · 지름 0.86 · 길이 0.6 · 중심 z 0.88 · 틀 너비 1.42 · 높이 ≈1.46)')


drum()


# ═════════ 내보내기 ═════════
NAMES = ['nh_cannon', 'nh_smoke_puff', 'nh_bundle', 'nh_bundle_open', 'nh_ladder', 'nh_rope_ladder', 'nh_pot', 'nh_pillar_broken',
         'nh_rubble', 'nh_crater', 'nh_altar_far', 'nh_stretcher', 'nh_saddle', 'nh_drum']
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
export('namhan3.glb')
slim_glb(os.path.join(OUT, 'namhan3.glb'), qnorm=True)
GLB = os.path.join(OUT, 'namhan3.glb')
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
    if 'nh_rope_ladder' in O:
        O['nh_rope_ladder'].location.z = 6.35
    groups = {
        'big': (['nh_cannon', 'nh_ladder', 'nh_rope_ladder', 'nh_pillar_broken', 'nh_rubble', 'nh_pot', 'nh_drum', 'nh_crater', 'pv_person'], dict(cols=5, gap=0.8, elev=22, yaw=0.35)),
        'small': (['nh_bundle', 'nh_bundle_open', 'nh_stretcher', 'nh_saddle', 'nh_smoke_puff', 'pv_person'], dict(cols=6, gap=0.35, elev=26, yaw=0.3, add=0.5)),
        'far': (['nh_altar_far', 'pv_person', 'nh_cannon'], dict(cols=3, gap=3.0, elev=18, yaw=0.4)),
    }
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
