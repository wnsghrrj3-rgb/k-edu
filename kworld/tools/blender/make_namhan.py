"""남한산성의 겨울 — 1636~37 병자호란 겨울 남한산성 장면 모델 — namhan.glb (2026-12-08).
간도(gando.glb · make_gando.py)·봉오동과 같은 그림체: 또렷한 저폴리 + 꼭짓점 색 음영 + 구운 구석 그늘(AO). 한겨울이라 바깥 것에는 모두 눈이 얹혀 있다.

좌표: 블렌더 z 위 · 앞 = -y · 미터(내보내면 three 에서 y 위 · 앞 = +z). 물체마다 원점 = 바닥 가운데(발밑) — 다른 것은 아래에 적었다.
읽는 쪽: kit.js 의 loadArt('namhan') → art()/artInst()/artGeo() — 재질 이름 = 색, 꼭짓점 색 = 음영.
재질 이름이 약속: tint_flag(방위 깃발 — 북 검정 · 동 파랑 · 남 빨강 · 서 흰색) · tint_banner(바깥 진영 깃대) · tint_robe(벼슬아치 옷) 은 장면이 색을 정한다.
     glow_fire_o · glow_fire_m · glow_fire_y · glow_coal = 불(스스로 빛남 — kit 가 'glow' 로 시작하는 재질을 따로 빛나는 조각으로 뗀다 · 꼭짓점 색 1).
글자·표지·나라 상징은 없다(깃발·휘장 천은 민짜).
파일: 법선은 8비트(KHR_mesh_quantization — three GLTFLoader 가 읽고 getX 는 −1…1 그대로) · 꼭짓점 색 8비트 · 땅에 닿은 밑면은 버림 · 눈 면은 매끈(꼭짓점 나눠 씀).

성
  nh_wall        성벽 한 마디 8 m(x −4…4) · 걷는 길 윗면 z 4.5 · 여장 꼭대기 ≈5.9. 바깥 면 = 앞(−y, 들여쌓기 y −1.5 → −1.25) · 안 면 y +1.25.
                 걷는 길(눈) y −0.75…+1.25(너비 2 m) · 여장 y −1.25…−0.75(타 넷 · 총안 셋씩). 양 끝(x = ±4)이 곧게 잘려 끝끼리 이으면 이음매 없이 이어진다
                 (돌 줄·눈 높낮이가 8 m 주기). 성벽 밑 눈 더미가 바깥 y −2.9 · 안 y +2.0 까지 나온다. 성문 · 무너진 마디와도 눈 높낮이가 맞물린다.
  nh_wall_lo     먼 거리용(같은 크기 · 같은 이음 · 돌 줄 없음).
  nh_wall_broken 같은 자리에 가운데가 무너진 마디(x −0.6…0.7 이 높이 1.2 까지 남음 · 양옆은 계단꼴) + 앞뒤로 쏟아진 돌무더기(눈).
  nh_gate        성문(x −5…5 · 너비 10 · 돌 몸 높이 4.5 · 바깥 면은 성벽과 같은 들여쌓기, 안쪽은 y +2.0 까지 깊음) — 무지개 문길(너비 3.4 · 높이 3.6 · y 로 뚫림)
                 + 문얼굴 나무틀(y −0.5) + 위에 문루(세 칸 · 팔작지붕 · 눈 · 꼭대기 ≈10.0). 걷는 길 z 4.5 는 성벽과 같다.
  nh_gate_door   문짝 한 짝(너비 1.55 · 높이 2.55(돌쩌귀 쪽) → 3.44(맞닿는 쪽) — 윗변이 무지개 꼴). 원점 = 돌쩌귀 아래 · +x 로 뻗음 · 두께 y ±0.07 · 앞뒤가 같다.
                 nh_gate 에 다는 자리(블렌더): 왼짝 돌쩌귀 (−1.57, −0.35, 0) 그대로 · 오른짝 (+1.57, −0.35, 0) 에 z 로 180° 돌림
                 (three: (∓1.57, 0, +0.35) · 오른짝 y 로 180°). 닫힘 = 0°, 안쪽(+y 블렌더 = three −z)으로 90° 까지 연다.
  nh_jangdae     수어장대 같은 두 층 장대(돌 기단 10.4×7.6 · 아래층 기둥 둘레 + 차양 지붕 · 위층 창호 + 팔작지붕 · 눈 · 높이 ≈9.9).
  nh_palace      행궁 내행전(돌 기단 15.6×8.4 · 앞 계단 · 일곱 칸 · 툇마루 · 창호 · 붉은 기둥 · 팔작지붕 ≈16×8.3 · 눈 · 높이 ≈8.2).
  nh_palace_gate 솟을삼문(너비 ≈8.4 · 가운데 칸 지붕이 높음 · 닫힌 붉은 문 · 길은 y 로).
  nh_palace_wall 기와 얹은 낮은 담 6 m(x −3…3 · 높이 ≈2.5 · 끝끼리 이어진다).
  nh_granary     곳간(다락 바닥 0.9 · 널벽 9×5 · 맞배 기와지붕 10.4×6.6 · 앞 가운데 두 짝 널문 · 돌계단).
  nh_stable      마구간(10.6×5.6 · 앞이 트인 외쪽 이엉지붕 · 뒤 널벽 · 칸막이 · 구유 넷 · 건초).
  nh_horse       말(길이 ≈2.15 · 머리 = 앞 −y · 높이(귀) ≈1.9 · 굴레).
살림
  nh_rice        가마니 하나(0.9 × 0.55 × 0.38 · 여섯 모 베개 꼴 · x 로 누움 · 새끼 두 줄).
  nh_rice_pile   가마니 열둘(6-4-2 · ≈2×1.8 · 높이 ≈1.1 · 위에 눈).
  nh_wood        장작 단(1 m · x 로 누움 · 새끼 두 줄).
  nh_wood_pile   큰 장작 더미(3 × 1.1 × 1.6 · 앞뒤에 통나무 마구리 · 말뚝 넷 · 위에 눈).
  nh_wood_pile_s 작은 장작 더미(≈1.4 m · 위에 눈).
  nh_fire        화톳불 자리(돌 고리 지름 ≈1.4 · 엇세운 장작 · 숯불 glow_coal). 불꽃은 nh_flame 을 원점(0,0,0)에 겹쳐 둔다.
  nh_flame       불꽃(원점 = 밑 가운데 · 높이 ≈1.25 · 혀 여섯 · 주황 → 노랑 · 모두 glow) — 장면이 키우고 흔든다.
  nh_ember       꺼진 불(숯 된 장작 · 재 · 돌 고리 · 눈 조금 · 빛 없음).
  nh_tent        조선 군막(흰 천 · 길이 y 4 · 너비 3.2 · 높이 2.5 · 앞(−y) 박공에 열린 문 · 위에 눈 · 줄 · 말뚝).
  nh_flag        방위 깃발(깃대 5.2 · 천 tint_flag 1.6 × 1.4 가 +x 로 날림 · 화염각 · 받침 돌).
  nh_flag_low    같은 깃발, 천이 축 늘어짐(사기 낮을 때).
  nh_cart_rice   손수레(길이 y 3.2: 끌채 끝 y −2.0 … 뒤 +1.2 · 바퀴 지름 1.1 · 원점 = 굴대 밑 땅) + 가마니 일곱.
  nh_cart_wood   같은 수레 + 장작 단 다섯 + 개어 묶은 솜옷·솜이불(하늘색·흰색).
  nh_cart_powder 같은 수레 + 작은 나무통 다섯 + 덮은 거적(위에 눈 조금).
마을
  nh_house_a     초가 세 칸(이엉 위 눈 · 흙벽 · 창호 · 널문 · 굴뚝 · 앞 왼쪽 싸리 울 한 토막 · ≈7.5×5.5).
  nh_house_b     초가 두 칸 + 옆에 붙인 헛간(장작 더미) · 뒤쪽 싸리 울(≈7.6×4.9).
  nh_house_tile  기와집(네 칸 · 툇마루 · 팔작지붕 9×5.8 · 눈).
  nh_house_ruin  헐린 집 터(기단 · 부러진 기둥 · 넘어진 도리 · 흩어진 이엉 · 흙벽 토막 · 눈).
  nh_fence       싸리 울 한 토막(3 m · x 로 · 끝끼리 이어진다).
  nh_well        돌 우물(지름 1.6 · 얼음 · 나무 틀과 도르래 · 두레박 · 높이 ≈1.75).
  nh_stall       장터 좌판(2.4 × 1.2 · 짚 이엉 차양 + 눈 · 바구니 셋(곡식 · 감 · 배추) · 옹기 하나 · 높이 ≈2.4).
  nh_jar_group   장독대(돌 단 2.6 × 1.5 + 옹기 넷 · 뚜껑 위 눈).
바깥 진영(나라 상징 없음)
  nh_camp_tent   둥근 펠트 막사(지름 5 · 높이 2.8 · 앞(−y) 문 · 지붕 위 눈).
  nh_banner      긴 깃대(7.2 m) + 가로대에 늘어진 천 tint_banner(1 × 3.3 · 제비꼬리).
  nh_torch_post  횃대(2.6 m · 쇠 바구니 위 불꽃 glow).
자연
  nh_pine · nh_pine_b  소나무(≈11 m · 9.5 m · 붉은 줄기 · 잎 판 위에 눈) · nh_pine_lo 먼 거리용.
  nh_bare        잎 진 나무(≈7 m · 굵은 가지 위에 눈).   nh_rock_snow 눈 덮인 바위(≈2.8 m).   nh_drift 눈 더미(4 × 2.4 × 0.6).
사람에 붙이는 것 — people.glb 사람(발밑 원점 · 머리 가운데 z 1.66 · 머리 상자 ±0.27 × ±0.25 · 어깨 z ≈1.3 · 앞 = −y)의 원점에 그대로 두면 맞는다.
  nh_hat_iksun   익선관(검정 · 테 z 1.78 · 지름 0.67(머리 상자 귀를 덮음) · 뒤 높은 산 + 위로 선 날개 둘 · 꼭대기 ≈2.36).
  nh_hat_samo    사모(검정 · 같은 테 · 뒤 산 + 양옆으로 뻗은 날개 x ±0.62).
  nh_robe_king   곤룡포(z 0.35…1.49 · 몸 둘레 x ±0.40~0.48 · y ±0.30~0.36 · 단면 둥근 네모(몸통 상자 귀가 안 나옴) · 둥근 깃 · 가슴·등·두 어깨 금빛 보 · 옥대) — 팔은 사람 팔(tint_shirt 를 robe_red 와 같은 색으로).
  nh_robe_official 같은 꼴 · 천 tint_robe · 가슴에 네모 흉배 · 각대.
  nh_robe_blue   곤룡포 꼴 · 푸른 민옷(0x3a5a8a · 금빛 없음 · 옥대) — 항복 장면.
  nh_quilt       팔에 안은 솜옷 보따리(≈0.6 m · 하늘색·흰색 · 가슴 앞 y −0.24…−0.66 · z 0.84…1.26 에 놓임 — 사람 발밑 원점).
실행: blender -b --python kworld/tools/blender/make_namhan.py            → kworld/scene/assets/namhan.glb
      blender -b --python kworld/tools/blender/make_namhan.py -- --preview <폴더>   → 내보낸 뒤 Cycles 로 묶음별 미리보기 그림"""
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
    # 눈·얼음
    ('snow', 0xf4f8fb), ('snow_s', 0xdde7ef), ('ice', 0xcde4f0), ('ice_d', 0x9cbccc),
    # 돌·흙
    ('stone', 0xb9b3a7), ('stone_l', 0xcfcabe), ('stone_d', 0x958f84), ('stone_top', 0xc7c1b4), ('mortar', 0x77716a), ('pave', 0xa8a296),
    ('rock', 0x8e8c86), ('rock_d', 0x6c6a66), ('rubble', 0x8a8478), ('soil', 0x8a6e52), ('soil_d', 0x6a543e), ('ash', 0x8c8884),
    # 나무·기와·단청
    ('wood', 0x8e6844), ('wood_d', 0x5e422a), ('wood_l', 0xbc9c6c), ('log', 0x7c5e42), ('log_d', 0x5a4430), ('log_end', 0xd6b680), ('char', 0x2e2824),
    ('red', 0xa8402a), ('red_d', 0x7a2a1a), ('green', 0x3f8a6e), ('green_l', 0x72b89c), ('blue', 0x3c5c9c),
    ('tile', 0x4e5664), ('tile_d', 0x363c48), ('ridge', 0x3c424e), ('dark', 0x2a2420), ('plaster', 0xeee6d2), ('paper', 0xeee6cc), ('lattice', 0x704e32),
    ('mud', 0xb89464), ('mud_d', 0x8a6a40), ('iron', 0x3c3c40), ('iron_l', 0x6a6e76), ('gold', 0xe0b040),
    # 짚·초가
    ('thatch', 0xcfa650), ('thatch_l', 0xe0bc6c), ('thatch_d', 0xa8823e), ('thatch_old', 0x9a8256),
    ('straw', 0xdcb86e), ('straw_d', 0xb29050), ('straw_l', 0xe8cc8a), ('rope', 0xb69862), ('hay', 0xd8c070), ('twig', 0x7a6450), ('twig_d', 0x55443a),
    # 천·살림
    ('canvas', 0xf2eee4), ('canvas_d', 0xd6d0c2), ('trim', 0x3c5c9c),
    ('felt', 0x5e5650), ('felt_d', 0x463f3a), ('felt_l', 0x7c7268),
    ('quilt_w', 0xf5f3ed), ('quilt_b', 0xa8c4e0), ('quilt_bd', 0x7fa2c8),
    ('onggi', 0x5a3626), ('onggi_l', 0x7a4c34), ('barrel', 0x9a7244), ('grain', 0xe8d48a), ('persimmon', 0xe8782c), ('cabbage', 0xb8d890),
    # 짐승
    ('horse', 0x8a5a36), ('horse_d', 0x4a3020), ('horse_l', 0xb08a64), ('hoof', 0x2e2622), ('ink', 0x1e1814),
    # 자연
    ('pine', 0x3a6a44), ('pine_l', 0x4e8256), ('pine_d', 0x264a32), ('pine_bark', 0xa0563a), ('pine_bark_d', 0x6a4a3a), ('bark', 0x5c4838), ('twig_b', 0x6e5a4c),
    # 옷·관
    ('hat_black', 0x1c1c22), ('hat_sheen', 0x34343e), ('robe_red', 0xc0302a), ('robe_gold', 0xf0c040), ('robe_blue', 0x3a5a8a), ('robe_belt', 0x3a2a22),
    ('jade', 0xd6e6d0), ('robe_white', 0xf5f3ed), ('badge_d', 0x2a3858),
    # 불 · 색은 장면이
    ('glow_fire_o', 0xff6a24), ('glow_fire_m', 0xffa23a), ('glow_fire_y', 0xffe27a), ('glow_coal', 0xff7a2a),
    ('tint_flag', 0xcc3a2c), ('tint_banner', 0x8a3a2a), ('tint_robe', 0x2f5a46), ('tassel', 0xd8402e)]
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


# ── 초가(둥근 우진각 이엉지붕) · 흙벽 · 창호 · 기단 · 장작 줄(make_bongo.py) ──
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
    TS = [0.0, 0.3, 0.65, 1.0]   # 남한산성: 위는 눈이 덮어 단을 줄임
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


def plinth(b, W, D, h=0.32, cx=0.0, cy=0.0, seed=1, back=False, step=1.35):
    """기단: 다진 흙 + 앞·옆을 두른 막돌."""
    rr = random.Random(seed)
    b.box((W, D, h + 0.02), (cx, cy, h / 2 - 0.01), 'soil', jit=0.04)
    edges = [(-1, None), (1, None), (None, -1)] + ([(None, 1)] if back else [])
    for ex, ey in edges:
        if ey is not None:
            n = max(2, int(W / step))
            for i in range(n):
                x = cx - W / 2 + (i + 0.5) * W / n
                b.box((W / n * 0.96, 0.22, h * rr.uniform(0.85, 1.05)), (x, cy + ey * (D / 2 - 0.08), h / 2 - 0.04), 'stone' if i % 3 else 'stone_d', rot=(0, 0, rr.uniform(-0.04, 0.04)), tone=rr.uniform(0.9, 1.08), jit=0.05)
        else:
            n = max(2, int(D / step))
            for i in range(n):
                y = cy - D / 2 + (i + 0.5) * D / n
                b.box((0.22, D / n * 0.96, h * rr.uniform(0.85, 1.05)), (cx + ex * (W / 2 - 0.08), y, h / 2 - 0.04), 'stone' if i % 3 else 'stone_d', tone=rr.uniform(0.9, 1.08), jit=0.05)


def firewood_row(b, x0, y0, n, rows, along='x', seed=1):
    rr = random.Random(seed)
    for row in range(rows):
        for k in range(n):
            pts = [(-0.08, -0.06), (0.08, -0.06), (0.0, 0.08)] if (k + row) % 2 else [(-0.08, -0.05), (0.07, -0.06), (0.06, 0.05), (-0.06, 0.07)]
            p = (x0 + k * 0.17 + 0.08 * (row % 2), y0, 0.07 + row * 0.14) if along == 'x' else (x0, y0 + k * 0.17 + 0.08 * (row % 2), 0.07 + row * 0.14)
            n1 = nf(b)
            b.prism(pts, 0.52, p, 'wood', rot=(0, rr.random() * 6.28, 0 if along == 'x' else math.pi / 2), tone=rr.uniform(0.88, 1.08), jit=0.05)
            paint(b, n1, (lambda nn, c: abs(nn.y) > 0.9) if along == 'x' else (lambda nn, c: abs(nn.x) > 0.9), 'log_end')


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


def palja(b, w, d, z0, h, over=1.0, lift=0.6, vb=0.6, nx=12, ns=4, nv=3, gable='wood_d', cx=0.0, cy=0.0, vs=0.3, ceil=True, seed=1, rid='ridge', snow=True):
    """팔작 기와지붕(조선): 네 귀가 들린 처마 · 위 양옆에 합각 · 눈이 덮고 처마 띠만 기와가 보인다. w·d = 기둥 둘레 크기, z0 = 처마 높이, h = 처마 → 용마루."""
    Wx, Dy = w / 2 + over, d / 2 + over
    rh = max(0.4, Wx - Dy * 0.9)

    def zp(v):
        return z0 + h * (v ** 1.45)

    def xe(v):
        return Wx - (Wx - rh) * min(1.0, v / vb)

    def lf(c, v):
        return lift * (abs(c) ** 3) * max(0.0, 1 - v / vb) ** 2

    def front(u, v, s, dz=0.0):
        c = 2 * u - 1
        return (cx + c * xe(v), cy + s * Dy * (1 - v), zp(v) + lf(c, v) + dz)

    def side(t, sv, s, dz=0.0):
        v = sv * vb
        c = 2 * t - 1
        return (cx + s * (Wx - (Wx - rh) * sv), cy + c * Dy * (1 - v), zp(v) + lf(c, v) + dz)
    zb, yb = zp(vb), Dy * (1 - vb)
    for s in (-1, 1):
        slope(b, lambda u, v, dz, s=s: front(u, v, s, dz), nx, nv, vs=vs, seed=seed + s, snow=snow)
        slope(b, lambda u, v, dz, s=s: side(u, v, s, dz), ns, 2, vs=min(0.8, vs / vb * 0.75), seed=seed + 4 + s, snow=snow)
        b.grid(nx, 1, lambda u, v, s=s: front(u, 0, s, -0.2 * v), 'tile_d', jit=0.02)     # 처마 끝(서까래 마구리 띠)
        b.grid(ns, 1, lambda u, v, s=s: side(u, 0, s, -0.2 * v), 'tile_d', jit=0.02)
        b.grid(max(2, nx // 2), 1, lambda u, v, s=s: front(u, v * 0.55, s, -0.2), 'dark', jit=0)   # 처마 밑
        b.grid(2, 1, lambda u, v, s=s: side(u, v * 0.9, s, -0.2), 'dark', jit=0)
        b.prism([(-yb, zb), (yb, zb), (0, z0 + h)], 0.12, (cx + s * rh, cy, 0), gable, rot=(0, 0, math.pi / 2), jit=0.03)   # 합각
        b.box((0.16, 2 * yb + 0.2, 0.14), (cx + s * rh, cy, zb + 0.06), rid, jit=0.03)
        for t in (-1, 1):   # 추녀마루 · 합각 내림마루 · 추녀 끝
            uc = (s + 1) / 2
            p0, pm, p1 = (Vector(front(uc, q, t, 0.08)) for q in (0.0, vb * 0.5, vb))
            limb(b, tuple(p0), tuple(pm), 0.11, 0.11, rid, seg=3, hint=(0, 0, 1), cap=False, jit=0.02)
            limb(b, tuple(pm), tuple(p1), 0.11, 0.11, rid, seg=3, hint=(0, 0, 1), cap=False, jit=0.02)
            limb(b, tuple(p1), (cx + s * rh, cy, z0 + h + 0.06), 0.1, 0.1, rid, seg=3, hint=(0, 0, 1), cap=False, jit=0.02)
            b.box((0.2, 0.2, 0.3), tuple(p0 + Vector((0, 0, 0.12))), rid, rot=(0, -s * 0.4, 0), jit=0.03)
    b.box((2 * rh + 0.36, 0.34, 0.3), (cx, cy, z0 + h + 0.1), rid, jit=0.03)   # 용마루
    if snow:
        b.box((2 * rh + 0.2, 0.26, 0.07), (cx, cy, z0 + h + 0.27), 'snow', jit=0.02)
    for s in (-1, 1):
        b.box((0.3, 0.36, 0.48), (cx + s * (rh + 0.12), cy, z0 + h + 0.3), rid, rot=(0, -s * 0.3, 0), jit=0.03)
    if ceil:   # 반자(트인 곳 밑에서 눈 판 뒷면이 보이지 않게)
        e = 0.15
        quad(b, 'dark', [(cx - w / 2 - e, cy - d / 2 - e, z0 + 0.08), (cx + w / 2 + e, cy - d / 2 - e, z0 + 0.08), (cx + w / 2 + e, cy + d / 2 + e, z0 + 0.08), (cx - w / 2 - e, cy + d / 2 + e, z0 + 0.08)], jit=0)
    return Wx, Dy


def matbae(b, w, d, z0, h, ox=0.5, oy=0.8, lift=0.25, nx=10, nv=3, gable='wood_d', cx=0.0, cy=0.0, vs=0.3, ceil=True, seed=1, rid='ridge', m='tile', ends=(True, True), snow=True):
    """맞배 기와지붕(용마루 = x): 박공 끝에 박공판과 세모 벽. ends = (−x 끝, +x 끝) 에 박공을 둘지."""
    W, Dy = w / 2 + ox, d / 2 + oy

    def P(u, v, s, dz=0.0):
        c = 2 * u - 1
        return (cx + c * W, cy + s * Dy * (1 - v), z0 + h * (v ** 1.35) + lift * abs(c) ** 4 * (1 - v) ** 2 + dz)
    for s in (-1, 1):
        slope(b, lambda u, v, dz, s=s: P(u, v, s, dz), nx, nv, vs=vs, seed=seed + s, m=m, snow=snow)
        b.grid(nx, 1, lambda u, v, s=s: P(u, 0, s, -0.16 * v), 'tile_d', jit=0.02)
        b.grid(max(2, nx // 2), 1, lambda u, v, s=s: P(u, v * 0.5, s, -0.16), 'dark', jit=0)
    for k, e in enumerate((-1, 1)):
        if not ends[k]:
            continue
        u = (e + 1) / 2
        for s in (-1, 1):
            limb(b, P(u, 0, s, -0.05), P(u, 1, s, -0.05), 0.08, 0.08, 'wood_d', seg=4, hint=(0, 0, 1), jit=0.02)
        b.prism([(-d / 2 - 0.05, z0 - 0.15), (d / 2 + 0.05, z0 - 0.15), (0, z0 + h - 0.08)], 0.12, (cx + e * w / 2, cy, 0), gable, rot=(0, 0, math.pi / 2), jit=0.03)
    b.box((2 * W + 0.1, 0.3, 0.26), (cx, cy, z0 + h + 0.08), rid, jit=0.03)
    if snow:
        b.box((2 * W, 0.22, 0.06), (cx, cy, z0 + h + 0.23), 'snow', jit=0.02)
    if ceil:
        quad(b, 'dark', [(cx - w / 2, cy - d / 2, z0 + 0.04), (cx + w / 2, cy - d / 2, z0 + 0.04), (cx + w / 2, cy + d / 2, z0 + 0.04), (cx - w / 2, cy + d / 2, z0 + 0.04)], jit=0)
    return W, Dy


def hip_ring(b, Xo, Yo, zo, Xi, Yi, zi, lift=0.35, nx=10, ns=6, cx=0.0, cy=0.0, vs=0.32, seed=1, rid='ridge'):
    """둘레를 두른 차양(아래층 지붕): 바깥 네모(Xo, Yo, zo) → 안 네모(Xi, Yi, zi)."""
    def F(u, v, s, dz=0.0):
        c = 2 * u - 1
        return (cx + c * (Xo + (Xi - Xo) * v), cy + s * (Yo + (Yi - Yo) * v), zo + (zi - zo) * v ** 1.2 + lift * abs(c) ** 3 * (1 - v) ** 2 + dz)

    def S(u, v, s, dz=0.0):
        c = 2 * u - 1
        return (cx + s * (Xo + (Xi - Xo) * v), cy + c * (Yo + (Yi - Yo) * v), zo + (zi - zo) * v ** 1.2 + lift * abs(c) ** 3 * (1 - v) ** 2 + dz)
    for s in (-1, 1):
        slope(b, lambda u, v, dz, s=s: F(u, v, s, dz), nx, 2, vs=vs, seed=seed + s)
        slope(b, lambda u, v, dz, s=s: S(u, v, s, dz), ns, 2, vs=vs, seed=seed + 5 + s)
        b.grid(nx, 1, lambda u, v, s=s: F(u, 0, s, -0.16 * v), 'tile_d', jit=0.02)
        b.grid(ns, 1, lambda u, v, s=s: S(u, 0, s, -0.16 * v), 'tile_d', jit=0.02)
        for t in (-1, 1):
            uc = (s + 1) / 2
            limb(b, F(uc, 0, t, 0.07), F(uc, 1, t, 0.07), 0.1, 0.09, rid, seg=3, hint=(0, 0, 1), cap=False, jit=0.02)
            b.box((0.18, 0.18, 0.26), tuple(Vector(F(uc, 0, t, 0.17))), rid, rot=(0, -s * 0.4, 0), jit=0.03)


def thatch_snow(b, P, ts=0.34, NU=24, nv=2, th=0.11, seed=1):
    """이엉지붕 위에 덮인 눈(처마 쪽 끝은 울퉁불퉁, 처마 띠는 이엉이 보인다)."""
    def tsu(u):
        a = u * 2 * math.pi
        return min(0.8, max(0.12, ts + 0.09 * mnoise.noise(Vector((math.cos(a) * 1.3 + seed, math.sin(a) * 1.3, 0.7)))))

    def fn(u, v):
        t = tsu(u) + (1 - tsu(u)) * v
        return tuple(roof_pt(t, u, P) + roof_n(t, u, P) * (0.03 + th * min(1.0, v * 2.5)))
    b.grid(NU, nv, fn, 'snow', jit=0.03)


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


wall('nh_wall', 11, note='성벽 8 m(바깥 = −y · 걷는 길 z 4.5 · 여장 넷 · 끝끼리 이어짐)')
wall('nh_wall_lo', 11, lo=True, note='성벽 먼 거리용')


def wall_broken():
    b = B()
    rr = random.Random(77)
    cols = [(-4.0, -2.3, ZT), (-2.3, -1.75, 3.7), (-1.75, -1.15, 2.85), (-1.15, -0.6, 2.0), (-0.6, 0.7, 1.2), (0.7, 1.25, 2.25), (1.25, 1.85, 3.25), (1.85, 4.0, ZT)]
    for xa, xb, zt in cols:
        wall_core(b, xa, xb, zt)
        top = zt - 0.12 if zt == ZT else zt
        n = max(2, round(top / 0.62))
        face_y(b, rr, xa, xb, rows(0.32, top, n, 0.95), 0.95, yo, -1)
        face_y(b, rr, xa, xb, rows(0.0, top, n, 0.95), 0.85, lambda z: YI, 1)
        if zt < ZT:   # 무너진 윗면: 드러난 속돌 + 눈
            b.box((xb - xa - 0.04, YI - yo(zt) - 0.2, 0.12), ((xa + xb) / 2, (yo(zt) + YI) / 2, zt + 0.03), 'snow', jit=0.03)
    b.box((WL, 0.3, 0.32), (0, YO0 - 0.08, 0.16), 'stone_d', jit=0.04)   # 지대석(한 줄)
    for xa, xb in ((-4.0, -2.3), (1.85, 4.0)):
        b.box((xb - xa, 0.3, 0.12), ((xa + xb) / 2, YO1 + 0.06, ZT - 0.06), 'stone_top', jit=0.02)
        walk_snow(b, xa, xb, PY1, YI, ZT, nx=3, seed=11)
    yeojang(b, rr, -3.94, -2.36)
    yeojang(b, rr, 1.91, 2.96)
    yeojang(b, rr, 3.02, 3.94)
    # 쏟아진 돌무더기(바깥 앞 · 틈 · 안쪽) — 윗면은 눈
    for c, r, sc, sd in (((0.05, -2.25, -0.25), 1.0, (2.4, 1.25, 1.05), 1), ((0.1, -0.2, 0.2), 1.0, (1.6, 2.1, 1.25), 2), ((0.2, 1.9, -0.2), 0.8, (1.9, 1.0, 0.95), 3)):
        n0 = nf(b)
        blob(b, c, r, 'rubble', sc=sc, seed=40 + sd, sub=2 if sd < 3 else 1, flat=0.25, k=0.16, jit=0.06)
        paint(b, n0, lambda n, p: n.z > 0.5, 'snow')
    for i in range(7):   # 흩어진 성돌
        a = rr.uniform(0, math.pi)
        x = rr.uniform(-2.6, 2.6)
        y = rr.choice((-1, 1)) * rr.uniform(1.6, 3.1) - 0.3
        s = rr.uniform(0.32, 0.5)
        z = max(0.12, 0.9 - abs(x) * 0.3 - abs(y + 0.3) * 0.18)
        n0 = nf(b)
        b.box((s, s * 0.65, s * 0.55), (x, y, z), 'stone' if i % 3 else 'stone_l', rot=(rr.uniform(-0.4, 0.4), rr.uniform(-0.4, 0.4), a), tone=rr.uniform(0.9, 1.06), jit=0.05)
        if i % 2:
            paint(b, n0, lambda n, p: n.z > 0.8, 'snow')
    drift_strip(b, -4.0, -2.0, YO0 - 0.22, -1, nx=2, seed=12, h=0.5, reach=1.0)
    drift_strip(b, 2.0, 4.0, YO0 - 0.22, -1, nx=2, seed=12, h=0.5, reach=1.0)
    fin(b, 'nh_wall_broken', smooth=0, shade=(0.8, 1.05), under=0.25, ao=1.0, ao_lo=0.45, note='무너진 성벽 마디(같은 8 m · 가운데 틈 · 돌무더기 · 눈)')


wall_broken()


# ═════════ 2 성문 · 문짝 ═════════
GX = 5.0                      # 성문 반너비
GYI = 2.0                     # 성문 안 면 y(성벽보다 깊다)
AW, ASP, ATOP = 1.7, 2.6, 3.6  # 문길 반너비 · 무지개 시작 높이 · 꼭대기
R_A = (AW ** 2 + (ATOP - ASP) ** 2) / (2 * (ATOP - ASP))
ZC_A = ATOP - R_A
TH0 = math.atan2(ASP - ZC_A, AW)
HINGE_X, HINGE_Y, LEAF_W = 1.57, -0.35, 1.55


def arch_z(x, r=None):
    r = r or R_A
    return ZC_A + math.sqrt(max(0.0, r * r - x * x))


def gate():
    b = B()
    rr = random.Random(301)
    for s in (-1, 1):   # 문길 양옆 육축
        xa, xb = (-GX, -AW) if s < 0 else (AW, GX)
        wall_core(b, xa, xb, yi=GYI)
        b.box((xb - xa, 0.3, 0.32), ((xa + xb) / 2, YO0 - 0.08, 0.16), 'stone_d', jit=0.04)
        face_y(b, rr, xa, xb, rows(0.32, ZT - 0.12, 9, 0.92), 1.1, yo, -1)
        face_y(b, rr, xa, xb, rows(0.0, ZT - 0.04, 7, 0.93), 1.1, lambda z: GYI, 1)
        face_x(b, rr, YI + 0.02, GYI, rows(0.0, ZT - 0.04, 8, 0.93), 0.75, s * GX, s)
    N = 10
    for i in range(N):   # 무지개 위 벽(앞 · 뒤)
        xa = -AW + 2 * AW * i / N
        xb = xa + 2 * AW / N
        for yf in (yo, lambda z: GYI):
            quad(b, 'stone', [(xa, yf(arch_z(xa)), arch_z(xa)), (xb, yf(arch_z(xb)), arch_z(xb)), (xb, yf(ZT), ZT), (xa, yf(ZT), ZT)], tone=0.93 + 0.08 * (i % 2), jit=0.04)
    prof = [(-AW, 0.0)] + [(R_A * math.cos(a), ZC_A + R_A * math.sin(a)) for a in [math.pi - TH0 + (2 * TH0 - math.pi) * k / 8 for k in range(9)]] + [(AW, 0.0)]
    for k in range(len(prof) - 1):   # 문길 속(무지개 천장 · 옆벽)
        (xa, za), (xb, zb) = prof[k], prof[k + 1]
        quad(b, 'stone_d', [(xa, yo(za), za), (xb, yo(zb), zb), (xb, GYI, zb), (xa, GYI, za)], tone=0.9 + 0.1 * (k % 2), jit=0.04)
    for j in range(5):   # 문길 바닥 박석
        y0 = YO0 + (GYI - YO0) * j / 5
        y1 = YO0 + (GYI - YO0) * (j + 1) / 5
        quad(b, 'pave', [(-AW, y0 + 0.02, 0.02), (AW, y0 + 0.02, 0.02), (AW, y1 - 0.02, 0.02), (-AW, y1 - 0.02, 0.02)], tone=0.92 + 0.1 * (j % 2), jit=0.04)
    NV = 9
    for yf, o in ((yo, -0.05), (lambda z: GYI, 0.05)):   # 홍예석(무지개 돌) · 이맛돌
        for k in range(NV):
            a0 = math.pi - TH0 + (2 * TH0 - math.pi) * k / NV + 0.012
            a1 = math.pi - TH0 + (2 * TH0 - math.pi) * (k + 1) / NV - 0.012
            r0, r1 = R_A, R_A + (0.55 if k == NV // 2 else 0.46)
            pts = [(r * math.cos(a), ZC_A + r * math.sin(a)) for r, a in ((r0, a0), (r0, a1), (r1, a1), (r1, a0))]
            quad(b, 'stone_top' if k == NV // 2 else 'stone_l', [(x, yf(z) + o, z) for x, z in pts], tone=rr.uniform(0.94, 1.06), jit=0.03)
        for s in (-1, 1):   # 문설주 돌(큰 돌 둘)
            for za, zb in ((0.04, 1.3), (1.34, ASP - 0.03)):
                xa, xb = s * AW, s * (AW + 0.55)
                quad(b, 'stone_l', [(xa, yf(za) + o, za), (xb, yf(za) + o, za), (xb, yf(zb) + o, zb), (xa, yf(zb) + o, zb)], tone=rr.uniform(0.94, 1.04), jit=0.03)
    face_y(b, rr, -AW, AW, [ATOP + 0.57, ZT - 0.12], 0.8, yo, -1, g=0.04)   # 무지개 위 한 켜(이맛돌 위)
    # 문얼굴(나무틀) — 문짝 돌쩌귀가 그 안쪽(y −0.35)
    for s in (-1, 1):
        b.box((0.24, 0.26, ASP), (s * AW, -0.5, ASP / 2), 'wood_d', jit=0.03)
    ar = [(R_A - 0.07) * math.cos(a) for a in [math.pi - TH0 + (2 * TH0 - math.pi) * k / 6 for k in range(7)]]
    for k in range(6):
        xa, xb = ar[k], ar[k + 1]
        obox(b, (xa, -0.5, arch_z(xa, R_A - 0.07)), (xb, -0.5, arch_z(xb, R_A - 0.07)), 0.26, 0.14, 'wood_d', hint=(0, 1, 0), jit=0.02)
    # 위: 미석 · 여장 · 걷는 길 눈
    b.box((2 * GX, 0.3, 0.12), (0, YO1 + 0.06, ZT - 0.06), 'stone_top', jit=0.02)
    for i in range(5):
        yeojang(b, rr, -GX + 2.0 * i + 0.06, -GX + 2.0 * (i + 1) - 0.06)
    walk_snow(b, -GX, GX, PY1, GYI, ZT, nx=10, seed=11, xk=0.8, ymid=PY1 + (YI - PY1) * 0.55)   # 끝(±5)이 성벽 끝(±4)과 같은 높낮이
    drift_strip(b, -GX, -AW - 0.3, YO0 - 0.22, -1, nx=3, seed=12, h=0.5, reach=1.0, xk=0.8)
    drift_strip(b, AW + 0.3, GX, YO0 - 0.22, -1, nx=3, seed=12, h=0.5, reach=1.0, xk=0.8)
    # 문루(세 칸 · 두 칸 · 기둥 붉음 · 난간 · 팔작지붕)
    MY, MZ = 0.7, ZT + 0.12
    XS, YS = (-3.2, -1.07, 1.07, 3.2), (-0.45, 1.85)
    b.box((7.0, 2.8, 0.14), (0, MY, MZ + 0.05), 'wood_d', jit=0.03)   # 마루 귀틀
    b.box((6.8, 2.6, 0.06), (0, MY, MZ + 0.13), 'wood_l', jit=0.03)
    HP = 2.45
    for x in XS:
        for y in YS:
            post(b, x, y, MZ + 0.08, HP, r=0.16, m='red', base=False)
    for y in YS:   # 난간
        b.box((6.4, 0.07, 0.07), (0, y, MZ + 0.72), 'red_d', jit=0)
        b.box((6.4, 0.05, 0.05), (0, y, MZ + 0.4), 'red_d', jit=0)
        for k in range(12):
            x = -3.0 + k * 6.0 / 11
            if abs(x) < 0.5 and y > 1:
                continue
            bal(b, x, y, MZ + 0.35, MZ + 0.71)
    for s in (-1, 1):
        b.box((0.07, 2.3, 0.07), (s * 3.2, MY, MZ + 0.72), 'red_d', jit=0)
    ZB = MZ + 0.08 + HP + 0.12
    for y in YS:   # 창방 · 평방 · 익공
        b.box((7.0, 0.3, 0.3), (0, y, ZB), 'green', jit=0.02)
        for o in (-0.16, 0.16):
            quad(b, 'blue', [(-3.5, y + o, ZB - 0.145), (3.5, y + o, ZB - 0.145), (3.5, y + o, ZB - 0.095), (-3.5, y + o, ZB - 0.095)], jit=0)
    for s in (-1, 1):
        b.box((0.3, 2.6, 0.3), (s * 3.2, MY, ZB), 'green', jit=0.02)
    palja(b, 6.4, 2.3, ZB + 0.3, 1.85, over=1.05, lift=0.5, vb=0.58, nx=10, ns=4, nv=3, gable='red_d', cy=MY, seed=31)
    fin(b, 'nh_gate', smooth=0, shade=(0.78, 1.05), under=0.25, ao=1.2, ao_lo=0.45, note='성문(너비 10 · 무지개 문길 3.4×3.6 · 문루 · 문짝 돌쩌귀 (±1.57,−0.35,0))')


gate()


def gate_door():
    """문짝 한 짝: 널 넷 + 쇠띠 셋 + 둥근 못 + 문고리(앞뒤 같은 꼴). 원점 = 돌쩌귀 아래, +x 로 뻗음."""
    b = B()
    rr = random.Random(321)
    R2 = R_A - 0.14
    xs = [LEAF_W * k / 6 for k in range(7)]
    top = [arch_z(HINGE_X - x, R2) - 0.02 for x in xs]
    b.prism([(0, 0.02)] + [(LEAF_W, 0.02)] + [(x, z) for x, z in reversed(list(zip(xs, top)))], 0.14, (0, 0, 0), 'wood', jit=0.04)
    for side in (-1, 1):
        for k in range(1, 4):   # 널 이음 줄
            x = LEAF_W * k / 4
            zt = arch_z(HINGE_X - x, R2) - 0.06
            quad(b, 'wood_d', [(x - 0.015, side * 0.072, 0.05), (x + 0.015, side * 0.072, 0.05), (x + 0.015, side * 0.072, zt), (x - 0.015, side * 0.072, zt)], jit=0)
    for z in (0.45, 1.35, 2.2):   # 쇠띠 · 못
        b.box((LEAF_W - 0.04, 0.17, 0.12), (LEAF_W / 2, 0, z), 'iron', jit=0.02)
        for k in range(5):
            xk = 0.15 + k * (LEAF_W - 0.3) / 4
            for o in (-0.092, 0.092):
                quad(b, 'iron_l', [(xk - 0.03, o, z - 0.03), (xk + 0.03, o, z - 0.03), (xk + 0.03, o, z + 0.03), (xk - 0.03, o, z + 0.03)], jit=0)
    b.box((0.08, 0.16, 2.4), (0.04, 0, 1.25), 'wood_d', jit=0.02)   # 돌쩌귀 쪽 굵은 울거미
    for side in (-1, 1):   # 문고리
        HP = [(LEAF_W - 0.22 + 0.09 * math.cos(a), side * 0.11, 1.62 + 0.09 * math.sin(a)) for a in [-math.pi / 2 + k * math.pi / 3 for k in range(7)]]
        for p0, p1 in zip(HP, HP[1:]):
            limb(b, p0, p1, 0.012, 0.012, 'iron', seg=3, jit=0)
        ndisc(b, (LEAF_W - 0.22, side * 0.088, 1.71), (0, side, 0), 0.07, 6, 'iron_l')
    fin(b, 'nh_gate_door', smooth=0, shade=(0.8, 1.05), under=0.2, ground=False, ao=0.4, ao_lo=0.6, note='문짝 한 짝(원점 = 돌쩌귀 아래 · +x 1.55 · 윗변 무지개)')


gate_door()


# ═════════ 3 수어장대(두 층 장대) ═════════
def jangdae():
    b = B()
    rr = random.Random(401)
    BW, BD, BH = 10.4, 7.6, 0.9
    b.box((BW, BD, BH), (0, 0, BH / 2), 'mortar', jit=0.03)
    face_y(b, rr, -BW / 2, BW / 2, [0.0, 0.48, BH - 0.02], 1.35, lambda z: -BD / 2, -1)
    face_y(b, rr, -BW / 2, BW / 2, [0.0, 0.48, BH - 0.02], 1.35, lambda z: BD / 2, 1)
    for s in (-1, 1):
        face_x(b, rr, -BD / 2, BD / 2, [0.0, 0.48, BH - 0.02], 1.35, s * BW / 2, s)
    b.box((BW + 0.12, BD + 0.12, 0.08), (0, 0, BH), 'stone_top', jit=0.03)
    for k in range(3):   # 앞 계단
        b.box((3.0, 0.4, BH * (k + 1) / 3), (0, -BD / 2 - 0.2 - (2 - k) * 0.4, BH * (k + 1) / 6), 'stone_l' if k % 2 else 'stone', jit=0.04)
    for k in range(3):
        quad(b, 'snow', [(-1.45, -BD / 2 - (2 - k) * 0.4 - 0.36, BH * (k + 1) / 3 + 0.01), (1.45, -BD / 2 - (2 - k) * 0.4 - 0.36, BH * (k + 1) / 3 + 0.01),
                          (1.45, -BD / 2 - (2 - k) * 0.4 - 0.12, BH * (k + 1) / 3 + 0.01), (-1.45, -BD / 2 - (2 - k) * 0.4 - 0.12, BH * (k + 1) / 3 + 0.01)], jit=0.02)
    for s in (-1, 1):   # 기단 가장자리 눈(처마 밖)
        b.box((BW - 0.1, 0.5, 0.1), (0, s * (BD / 2 - 0.25), BH + 0.07), 'snow', jit=0.03)
        b.box((0.5, BD - 1.1, 0.1), (s * (BW / 2 - 0.25), 0, BH + 0.07), 'snow', jit=0.03)
    XS = (-3.75, -2.25, -0.75, 0.75, 2.25, 3.75)
    H1 = 2.65
    for x in XS:
        for y in (-2.4, 2.4):
            post(b, x, y, BH, H1, r=0.17, base=False)
    for s in (-1, 1):
        for y in (-0.8, 0.8):
            post(b, s * 3.75, y, BH, H1, r=0.17, base=False)
    for x in (-2.25, -0.75, 0.75, 2.25):   # 고주(위층 마루까지 · 그 위는 벽 속)
        for y in (-1.2, 1.2):
            post(b, x, y, BH, H1 + 1.2, r=0.18, base=False, seg=5)
    Z1 = BH + 0.12 + H1
    for s in (-1, 1):   # 아래층 창방 · 익공
        b.box((7.9, 0.3, 0.28), (0, s * 2.4, Z1 + 0.1), 'green', jit=0.02)
        b.box((0.3, 5.1, 0.28), (s * 3.75, 0, Z1 + 0.1), 'green', jit=0.02)
    quad(b, 'dark', [(-3.9, -2.55, Z1 + 0.25), (3.9, -2.55, Z1 + 0.25), (3.9, 2.55, Z1 + 0.25), (-3.9, 2.55, Z1 + 0.25)], jit=0)   # 아래층 반자
    hip_ring(b, 4.6, 3.25, Z1 + 0.42, 2.45, 1.4, Z1 + 1.2, lift=0.35, nx=8, ns=5, seed=41)
    Z2 = Z1 + 1.15
    b.box((5.2, 3.0, 0.14), (0, 0, Z2), 'wood_d', jit=0.03)   # 위층 마루
    for s in (-1, 1):   # 위층 난간
        b.box((5.2, 0.06, 0.06), (0, s * 1.5, Z2 + 0.6), 'red_d', jit=0)
        b.box((0.06, 3.0, 0.06), (s * 2.6, 0, Z2 + 0.6), 'red_d', jit=0)
        for k in range(9):
            bal(b, -2.4 + k * 0.6, s * 1.5, Z2 + 0.08, Z2 + 0.58)
        for k in range(4):
            bal(b, s * 2.6, -1.05 + k * 0.7, Z2 + 0.08, Z2 + 0.58, axis='y')
    HW = 2.0
    b.box((4.4, 2.3, HW), (0, 0, Z2 + 0.07 + HW / 2), 'plaster', jit=0.02)   # 위층 벽
    for x in (-1.5, 0.0, 1.5):
        for s in (-1, 1):
            qlat(b, (x, s * 1.15), Z2 + 0.35, 1.15, 1.4, side=s, nv=3, nh=3, frame='green')
    for s in (-1, 1):
        qlat(b, (s * 2.2, 0.0), Z2 + 0.45, 1.6, 1.2, side=s, axis='y', nv=4, nh=3, frame='green')
    Z3 = Z2 + 0.07 + HW
    for s in (-1, 1):
        b.box((5.0, 0.3, 0.28), (0, s * 1.2, Z3 + 0.1), 'green', jit=0.02)
        b.box((0.3, 2.7, 0.28), (s * 2.25, 0, Z3 + 0.1), 'green', jit=0.02)
        quad(b, 'blue', [(-2.5, s * 1.36, Z3 - 0.065), (2.5, s * 1.36, Z3 - 0.065), (2.5, s * 1.36, Z3 - 0.015), (-2.5, s * 1.36, Z3 - 0.015)], jit=0)
        for x in (-2.25, -0.75, 0.75, 2.25):
            b.box((0.34, 0.56, 0.18), (x, s * 1.2, Z3 + 0.32), 'red', jit=0.03)
    palja(b, 4.5, 2.4, Z3 + 0.38, 2.1, over=1.25, lift=0.55, vb=0.6, nx=10, ns=4, nv=3, gable='red_d', seed=43)
    fin(b, 'nh_jangdae', smooth=0, shade=(0.78, 1.05), under=0.25, ao=1.2, ao_lo=0.45, note='수어장대(두 층 · 돌 기단 10.4×7.6 · 차양 + 팔작지붕 · 눈)')


jangdae()


# ═════════ 4 행궁 ═════════
def palace():
    b = B()
    rr = random.Random(501)
    PW, PD, PH = 15.6, 8.4, 0.9
    b.box((PW, PD, PH), (0, 0, PH / 2), 'mortar', jit=0.03)
    face_y(b, rr, -PW / 2, PW / 2, [0.0, 0.45, PH - 0.02], 1.4, lambda z: -PD / 2, -1)
    face_y(b, rr, -PW / 2, PW / 2, [0.0, 0.45, PH - 0.02], 1.6, lambda z: PD / 2, 1)
    for s in (-1, 1):
        face_x(b, rr, -PD / 2, PD / 2, [0.0, 0.45, PH - 0.02], 1.5, s * PW / 2, s)
    b.box((PW + 0.12, PD + 0.12, 0.08), (0, 0, PH), 'stone_top', jit=0.03)
    for k in range(3):   # 가운데 돌계단
        z = PH * (k + 1) / 3
        y = -PD / 2 - 0.2 - (2 - k) * 0.4
        b.box((3.4, 0.4, z), (0, y, z / 2), 'stone_l' if k % 2 else 'stone', jit=0.04)
        quad(b, 'snow', [(-1.65, y - 0.16, z + 0.01), (1.65, y - 0.16, z + 0.01), (1.65, y + 0.1, z + 0.01), (-1.65, y + 0.1, z + 0.01)], jit=0.02)
    for s in (-1, 1):
        b.box((0.3, 1.25, PH + 0.18), (s * 1.85, -PD / 2 - 0.6, (PH + 0.18) / 2), 'stone_d', jit=0.04)   # 소맷돌
        b.box((0.34, 1.25, 0.08), (s * 1.85, -PD / 2 - 0.6, PH + 0.2), 'snow', jit=0.02)
    ZF = PH + 0.1
    XS = [-6.3 + 1.8 * i for i in range(8)]
    HC = 2.9
    b.box((12.9, 1.25, 0.14), (0, -1.95, ZF + 0.36), 'wood_l', jit=0.03)   # 툇마루
    for k in range(9):
        quad(b, 'wood_d', [(-5.6 + k * 1.4 - 0.012, -2.57, ZF + 0.435), (-5.6 + k * 1.4 + 0.012, -2.57, ZF + 0.435), (-5.6 + k * 1.4 + 0.012, -1.33, ZF + 0.435), (-5.6 + k * 1.4 - 0.012, -1.33, ZF + 0.435)], jit=0)
    for x in XS:
        post(b, x, -2.6, ZF, HC, r=0.19)
        b.box((0.32, 0.32, HC), (x, 2.6, ZF + HC / 2 + 0.1), 'red', jit=0.03)
        b.box((0.3, 0.3, HC - 0.4), (x, -1.3, ZF + 0.42 + (HC - 0.4) / 2), 'red', jit=0.03)
    for s in (-1, 1):
        b.box((0.3, 0.3, HC), (s * 6.3, 0.65, ZF + HC / 2 + 0.1), 'red', jit=0.03)
    b.box((12.5, 3.75, HC + 0.3), (0, 0.65, ZF + 0.4 + (HC + 0.3) / 2), 'plaster', jit=0.02)   # 몸채 벽
    b.box((12.6, 3.85, 0.42), (0, 0.65, ZF + 0.21), 'stone_l', jit=0.03)   # 고막이
    for x in XS[:-1]:   # 앞 분합문 일곱
        qlat(b, (x + 0.9, -1.3 - 0.13), ZF + 0.55, 1.42, 2.2, side=-1, nv=4, nh=3, frame='lattice')
    for s in (-1, 1):
        qlat(b, (s * 6.25, -0.15), ZF + 1.2, 1.1, 1.1, side=s, axis='y', nv=3, nh=3)
        qlat(b, (s * 6.25, 1.6), ZF + 1.2, 1.1, 1.1, side=s, axis='y', nv=3, nh=3)
    for x in (-4.5, 0.0, 4.5):
        qlat(b, (x, 2.53), ZF + 1.3, 1.3, 1.0, side=1, nv=3, nh=2)
    ZB = ZF + 0.12 + HC
    for y in (-2.6, 2.6):   # 창방 · 평방 · 익공(모로 단청)
        b.box((13.2, 0.34, 0.32), (0, y, ZB + 0.1), 'green', jit=0.02)
        quad(b, 'blue', [(-6.6, y * 1.07, ZB - 0.095), (6.6, y * 1.07, ZB - 0.095), (6.6, y * 1.07, ZB - 0.045), (-6.6, y * 1.07, ZB - 0.045)], jit=0)
        b.box((13.3, 0.38, 0.14), (0, y, ZB + 0.32), 'red_d', jit=0.02)
        for x in (XS if y < 0 else ()):
            b.box((0.4, 0.62, 0.2), (x, y, ZB + 0.5), 'green_l', jit=0.03)
    for s in (-1, 1):
        b.box((0.34, 5.5, 0.32), (s * 6.3, 0, ZB + 0.1), 'green', jit=0.02)
    palja(b, 12.6, 5.2, ZB + 0.6, 3.0, over=1.55, lift=0.85, vb=0.6, nx=12, ns=4, nv=3, gable='plaster', seed=51)
    fin(b, 'nh_palace', smooth=0, shade=(0.78, 1.05), under=0.25, ao=1.4, ao_lo=0.45, note='행궁 내행전(기단 15.6×8.4 · 일곱 칸 · 팔작지붕 · 눈)')


palace()


def palace_gate():
    b = B()
    b.box((8.6, 2.6, 0.3), (0, 0, 0.15), 'stone', jit=0.04)
    b.box((8.7, 2.7, 0.06), (0, 0, 0.3), 'stone_top', jit=0.03)
    for s in (-1, 1):
        b.box((3.0, 0.5, 0.16), (0, s * 1.55, 0.08), 'stone_l', jit=0.04)
        b.box((8.5, 0.35, 0.08), (0, s * 1.12, 0.36), 'snow', bevel=0.02, jit=0.02)
    for x, hh in ((-3.9, 2.85), (-1.3, 3.75), (1.3, 3.75), (3.9, 2.85)):
        for y in (-0.55, 0.55):
            post(b, x, y, 0.3, hh, r=0.16, base=False)
    for xc, w, hd in ((0.0, 2.3, 3.0), (-2.6, 2.3, 2.45), (2.6, 2.3, 2.45)):   # 닫힌 문 두 짝 + 쇠띠 · 문 위 판
        for s in (-1, 1):
            b.box((w / 2 - 0.02, 0.1, hd), (xc + s * w / 4, 0, 0.34 + hd / 2), 'red', tone=1.0 if s < 0 else 0.94, jit=0.04)
        for z in (0.34 + hd * 0.25, 0.34 + hd * 0.75):
            for o in (-0.062, 0.062):
                quad(b, 'iron', [(xc - w / 2 + 0.05, o, z - 0.04), (xc + w / 2 - 0.05, o, z - 0.04), (xc + w / 2 - 0.05, o, z + 0.04), (xc - w / 2 + 0.05, o, z + 0.04)], jit=0)
        for o in (-0.062, 0.062):
            quad(b, 'red_d', [(xc - 0.025, o, 0.34), (xc + 0.025, o, 0.34), (xc + 0.025, o, 0.34 + hd), (xc - 0.025, o, 0.34 + hd)], jit=0)
        top = 3.75 + 0.3 if xc == 0 else 2.85 + 0.3
        b.box((w, 0.08, top - 0.34 - hd), (xc, 0, 0.34 + hd + (top - 0.34 - hd) / 2), 'red_d', jit=0.03)
    for xc, w, z in ((0.0, 2.9, 4.05), (-2.6, 2.9, 3.15), (2.6, 2.9, 3.15)):
        for y in (-0.55, 0.55):
            b.box((w, 0.28, 0.26), (xc, y, z + 0.13), 'green', jit=0.02)
        b.box((0.28, 1.4, 0.26), (xc - w / 2 + 0.15, 0, z + 0.13), 'green', jit=0.02)
        b.box((0.28, 1.4, 0.26), (xc + w / 2 - 0.15, 0, z + 0.13), 'green', jit=0.02)
    matbae(b, 2.6, 1.1, 4.32, 1.25, ox=0.55, oy=0.95, lift=0.3, nx=6, nv=2, gable='red_d', seed=61)
    for s in (-1, 1):
        matbae(b, 2.6, 1.1, 3.42, 1.05, ox=0.25, oy=0.85, lift=0.25, nx=4, nv=2, gable='red_d', cx=s * 2.65, seed=62 + s, ends=(s < 0, s > 0))
    fin(b, 'nh_palace_gate', smooth=0, shade=(0.78, 1.05), under=0.25, ao=1.0, ao_lo=0.45, note='솟을삼문(너비 ≈8.4 · 닫힌 문 · 길 = y)')


palace_gate()


def palace_wall():
    b = B()
    rr = random.Random(521)
    L = 6.0
    b.box((L, 0.9, 0.62), (0, 0, 0.31), 'mortar', jit=0.03)
    for s in (-1, 1):
        face_y(b, rr, -L / 2, L / 2, [0.0, 0.32, 0.6], 0.8, lambda z, s=s: s * 0.45, s)
    b.box((L, 0.72, 1.35), (0, 0, 0.62 + 0.675), 'plaster', jit=0.02)
    for s in (-1, 1):
        quad(b, 'stone_d', [(-L / 2, s * 0.362, 0.62), (L / 2, s * 0.362, 0.62), (L / 2, s * 0.362, 0.75), (-L / 2, s * 0.362, 0.75)], tone=0.95, jit=0)
    matbae(b, L, 0.72, 2.02, 0.38, ox=0.0, oy=0.32, lift=0.0, nx=8, nv=2, ends=(False, False), ceil=False, seed=71)
    b.box((L, 0.74, 0.08), (0, 0, 1.99), 'tile_d', jit=0.02)
    fin(b, 'nh_palace_wall', smooth=0, shade=(0.8, 1.05), under=0.25, ao=0.7, ao_lo=0.5, note='기와 담 6 m(x · 끝끼리 이어짐 · 높이 ≈2.5)')


palace_wall()


# ═════════ 5 곳간 · 마구간 · 말 ═════════
def granary():
    b = B()
    W, D, ZF, HW = 9.0, 5.0, 0.9, 2.35
    for x in (-4.4, 0.0, 4.4):
        for y in (-2.4, 2.4):
            b.box((0.5, 0.5, 0.16), (x, y, 0.08), 'stone', rot=(0, 0, 0.3 * x), jit=0.05)
            b.cone(0.14, 0.13, ZF - 0.1, (x, y, (ZF - 0.1) / 2 + 0.1), 'wood_d', seg=6, cap=False, jit=0.03)
    b.box((W + 0.3, D + 0.3, 0.2), (0, 0, ZF), 'wood_d', jit=0.03)
    b.box((W, D, HW), (0, 0, ZF + 0.1 + HW / 2), 'wood', jit=0.03)
    for s in (-1, 1):   # 널 이음 줄
        for k in range(7):
            x = -W / 2 + (k + 1) * W / 8
            if s < 0 and abs(x) < 1.1:
                continue
            quad(b, 'wood_d', [(x - 0.02, s * (D / 2 + 0.01), ZF + 0.1), (x + 0.02, s * (D / 2 + 0.01), ZF + 0.1), (x + 0.02, s * (D / 2 + 0.01), ZF + 0.1 + HW), (x - 0.02, s * (D / 2 + 0.01), ZF + 0.1 + HW)], jit=0)
        for k in range(3):
            y = -D / 2 + (k + 1) * D / 4
            quad(b, 'wood_d', [(s * (W / 2 + 0.01), y - 0.02, ZF + 0.1), (s * (W / 2 + 0.01), y + 0.02, ZF + 0.1), (s * (W / 2 + 0.01), y + 0.02, ZF + 0.1 + HW), (s * (W / 2 + 0.01), y - 0.02, ZF + 0.1 + HW)], jit=0)
    for x in (-4.5, -1.5, 1.5, 4.5):   # 기둥 · 띠장
        for y in (-D / 2, D / 2):
            b.box((0.2, 0.2, HW + 0.1), (x, y, ZF + 0.1 + HW / 2), 'wood_d', jit=0.03)
    for s in (-1, 1):
        b.box((W + 0.2, 0.2, 0.16), (0, s * D / 2, ZF + HW), 'wood_d', jit=0.03)
        b.box((0.2, D + 0.2, 0.16), (s * W / 2, 0, ZF + HW), 'wood_d', jit=0.03)
        b.box((0.2, 0.22, HW + 0.1), (s * W / 2, 0, ZF + 0.1 + HW / 2), 'wood_d', jit=0.03)
    for s in (-1, 1):   # 앞 두 짝 널문(닫힘) · 쇠 장식 · 자물쇠
        x = s * 0.5
        quad(b, 'wood_l', [(x - 0.48, -D / 2 - 0.03, ZF + 0.15), (x + 0.48, -D / 2 - 0.03, ZF + 0.15), (x + 0.48, -D / 2 - 0.03, ZF + 2.05), (x - 0.48, -D / 2 - 0.03, ZF + 2.05)], tone=1.0 if s < 0 else 0.93, jit=0.04)
        for z in (ZF + 0.5, ZF + 1.7):
            quad(b, 'iron', [(x - 0.46, -D / 2 - 0.05, z), (x + 0.46, -D / 2 - 0.05, z), (x + 0.46, -D / 2 - 0.05, z + 0.08), (x - 0.46, -D / 2 - 0.05, z + 0.08)], jit=0)
    b.box((1.2, 0.12, 0.14), (0, -D / 2 - 0.05, ZF + 2.12), 'wood_d', jit=0.02)
    b.box((0.14, 0.1, 0.2), (0, -D / 2 - 0.08, ZF + 1.1), 'iron', jit=0)
    for k in range(2):   # 돌계단
        b.box((1.6, 0.42, ZF * (k + 1) / 2.2), (0, -D / 2 - 0.25 - (1 - k) * 0.42, ZF * (k + 1) / 4.4), 'stone' if k else 'stone_l', jit=0.04)
    matbae(b, W, D, ZF + HW + 0.15, 1.65, ox=0.7, oy=0.8, lift=0.3, nx=12, nv=3, gable='wood_d', seed=81)
    fin(b, 'nh_granary', smooth=0, shade=(0.78, 1.05), under=0.25, ao=1.0, ao_lo=0.45, note='곳간(다락 0.9 · 널벽 9×5 · 맞배 10.4×6.6 · 두 짝 널문 · 눈)')


granary()


def stable():
    b = B()
    W, D = 9.6, 4.4
    XS = (-4.8, -2.4, 0.0, 2.4, 4.8)
    for x in XS:
        b.cone(0.11, 0.1, 2.2, (x, -D / 2, 1.1), 'wood', seg=5, cap=False, jit=0.04)
        b.cone(0.11, 0.1, 2.8, (x, D / 2, 1.4), 'wood', seg=5, cap=False, jit=0.04)
        limb(b, (x, -D / 2, 2.14), (x, D / 2, 2.74), 0.07, 0.07, 'wood_d', seg=4, jit=0.03)
    for y, z in ((-D / 2, 2.14), (D / 2, 2.74)):
        limb(b, (-5.0, y, z), (5.0, y, z), 0.1, 0.1, 'wood_d', seg=5, hint=(0, 0, 1), jit=0.03)

    def P(u, v, dz=0.0):
        return (-5.3 + 10.6 * u, -2.95 + 5.75 * v, 2.28 + 0.78 * v + 0.06 * math.sin(u * 19.0) * (1 - v) + dz)
    slope(b, P, 10, 3, vs=0.28, m='thatch', th=0.13, tones=(1.0, 0.88), under='thatch_d', seed=91)
    b.grid(10, 1, lambda u, v: P(u, 0, -0.18 * v), 'thatch_d', jit=0.05)
    b.box((W, 0.1, 2.85), (0, D / 2 + 0.06, 1.43), 'wood', jit=0.03)   # 뒤 널벽
    for k in range(16):
        x = -W / 2 + (k + 0.5) * W / 16
        quad(b, 'wood_d', [(x - 0.02, D / 2, 0.05), (x + 0.02, D / 2, 0.05), (x + 0.02, D / 2, 2.8), (x - 0.02, D / 2, 2.8)], jit=0)
    for s in (-1, 1):   # 옆 널벽(반)
        b.box((0.1, D, 1.3), (s * W / 2, 0, 0.65), 'wood', jit=0.03)
    for x in (-2.4, 0.0, 2.4):   # 칸막이
        for z in (0.55, 1.05):
            limb(b, (x, D / 2, z), (x, 0.3, z - 0.05), 0.045, 0.04, 'wood_l', seg=4, jit=0.03)
        b.cone(0.07, 0.06, 1.15, (x, 0.3, 0.57), 'wood', seg=5, cap=False, jit=0.03)
    for xc in (-3.6, -1.2, 1.2, 3.6):   # 구유(건초 담김)
        b.box((1.6, 0.5, 0.8), (xc, D / 2 - 0.4, 0.4), 'wood_d', jit=0.04)
        quad(b, 'hay', [(xc - 0.74, D / 2 - 0.62, 0.81), (xc + 0.74, D / 2 - 0.62, 0.81), (xc + 0.74, D / 2 - 0.18, 0.81), (xc - 0.74, D / 2 - 0.18, 0.81)], jit=0.04)
    blob(b, (-4.0, -1.0, 0.1), 0.7, 'hay', sc=(1.3, 1.1, 0.7), seed=95, sub=1, flat=0.3, k=0.18)
    blob(b, (4.1, -0.6, 0.05), 0.55, 'hay', sc=(1.2, 1.0, 0.6), seed=96, sub=1, flat=0.3, k=0.15)
    fin(b, 'nh_stable', smooth=0, shade=(0.78, 1.05), under=0.25, ao=1.0, ao_lo=0.45, note='마구간(10.6×5.6 · 앞이 트임 · 외쪽 이엉지붕 + 눈 · 구유 넷)')


stable()


def horse():
    b = B()
    F = frame((0, 0.62, 1.15), (0, -0.62, 1.2))
    lath(b, F, [(0.1, 0.0), (0.22, 0.06), (0.27, 0.25), (0.26, 0.55), (0.28, 0.82), (0.22, 0.96), (0.08, 1.0)], 'horse', sy=1.25, seg=9)
    limb(b, (0, -0.44, 1.28), (0, -0.78, 1.66), 0.22, 0.14, 'horse', seg=7, hint=(1, 0, 0), jit=0.03)   # 목(짧고 앞으로)
    H = frame((0, -0.76, 1.74), (0, -1.24, 1.44))   # 머리(앞으로 길게 · 조금 숙임)
    lath(b, H, [(0.1, 0.0), (0.13, 0.16), (0.115, 0.5), (0.09, 0.86), (0.05, 1.0)], 'horse', sy=1.18, seg=7)
    fcone(b, H, 0.86, 1.0, 0.08, 0.05, 'horse_d', seg=7)   # 코끝
    fcone(b, H, 0.56, 0.62, 0.118, 0.115, 'rope', seg=7, cap=False)   # 굴레(코 띠)
    limb(b, (-0.12, -0.83, 1.76), (0.12, -0.83, 1.76), 0.015, 0.015, 'rope', seg=3, jit=0)   # 이마 띠
    for s in (-1, 1):
        b.cone(0.04, 0.008, 0.14, (s * 0.07, -0.77, 1.86), 'horse', seg=4, rot=(0.15, s * 0.25, 0), jit=0)   # 귀
        ndisc(b, (s * 0.118, -0.93, 1.685), (s, -0.25, 0.1), 0.026, 5, 'ink')   # 눈
        limb(b, (s * 0.1, -1.06, 1.55), (s * 0.1, -0.84, 1.76), 0.012, 0.012, 'rope', seg=3, jit=0)   # 볼 띠
    for k in range(5):   # 갈기
        t = k / 4
        b.box((0.06, 0.17, 0.18), (0, -0.4 - 0.36 * t, 1.5 + 0.3 * t), 'horse_d', rot=(0.8, 0, 0), jit=0.04)
    b.box((0.05, 0.1, 0.12), (0, -0.86, 1.82), 'horse_d', rot=(-0.9, 0, 0), jit=0)   # 앞머리털
    for s in (-1, 1):   # 앞다리(굵게)
        x = s * 0.14
        limb(b, (x, -0.45, 1.05), (x, -0.47, 0.55), 0.11, 0.075, 'horse', seg=6, jit=0.03)
        limb(b, (x, -0.47, 0.55), (x, -0.46, 0.12), 0.068, 0.058, 'horse', seg=6, jit=0.03)
        b.cone(0.082, 0.07, 0.13, (x, -0.46, 0.065), 'hoof', seg=6, jit=0)
    for s in (-1, 1):   # 뒷다리(오금이 뒤로)
        x = s * 0.15
        limb(b, (x, 0.42, 1.15), (x, 0.6, 0.58), 0.15, 0.08, 'horse', seg=6, jit=0.03)
        limb(b, (x, 0.6, 0.58), (x, 0.52, 0.12), 0.068, 0.058, 'horse', seg=6, jit=0.03)
        b.cone(0.082, 0.07, 0.13, (x, 0.52, 0.065), 'hoof', seg=6, jit=0)
    limb(b, (0, 0.64, 1.37), (0, 0.8, 1.12), 0.07, 0.09, 'horse_d', seg=5, jit=0.04)   # 꼬리
    limb(b, (0, 0.8, 1.12), (0, 0.84, 0.62), 0.09, 0.04, 'horse_d', seg=5, jit=0.04)
    fin(b, 'nh_horse', smooth=40, shade=(0.8, 1.05), under=0.2, note='말(길이 ≈2.1 · 높이 ≈1.9 · 머리 = −y · 굴레)')


horse()


# ═════════ 6 가마니 · 장작 ═════════
def sack(b, c, rz=0.0, k=1.0, seed=1, ropes=True, snow=False):
    """가마니(짚 섬): 둥근 베개 꼴(x 로 누움) + 새끼 두 줄."""
    L, Wd, Hh = 0.9 * k, 0.55 * k, 0.38 * k
    rr = random.Random(seed)

    def f(v):   # 굴대 z → x 로 눕히고, 여섯 모의 윗면이 평평하게
        a = math.atan2(v.y, v.x) + math.pi / 6
        rr_ = math.hypot(v.x, v.y)
        return Vector((v.z, math.sin(a) * rr_ * Wd / 2, math.cos(a) * rr_ * Hh / 2))
    n0 = nf(b)
    b.lathe([(0.78, -L / 2), (1.0, 0.0), (0.78, L / 2)], tuple(c), 'straw', seg=6, rot=(0, 0, rz), f=f, tone=rr.uniform(0.92, 1.05), jit=0.06)
    if snow:
        paint(b, n0, lambda n, p: n.z > 0.75, 'snow')
    if ropes:
        d = Vector((math.cos(rz), math.sin(rz), 0))
        for t in (-0.26, 0.26):
            q = Vector(c) + d * t * L
            b.box((0.04 * k, Wd * 0.92, Hh + 0.02), tuple(q), 'rope', rot=(0, 0, rz), jit=0)


b = B()
sack(b, (0, 0, 0.19), seed=1001)
b.box((0.12, 0.2, 0.05), (0.48, 0.0, 0.2), 'straw_d', rot=(0, 0.3, 0), jit=0.04)
fin(b, 'nh_rice', smooth=34, shade=(0.8, 1.05), note='가마니(0.9 × 0.55 × 0.38 · x 로 누움)')

b = B()
rr = random.Random(1011)
for layer, ys, z in ((0, (-0.58, 0.0, 0.58), 0.19), (1, (-0.29, 0.29), 0.54), (2, (0.0,), 0.89)):
    for y in ys:
        for x in (-0.47, 0.47):
            sack(b, (x + rr.uniform(-0.04, 0.04), y + rr.uniform(-0.03, 0.03), z), rz=rr.uniform(-0.06, 0.06), seed=1012 + int(x * 10 + y * 100 + z * 1000), ropes=(layer == 2), snow=(layer == 2 or (layer == 1 and abs(y) > 0.2) or (layer == 0 and abs(y) > 0.5)))
fin(b, 'nh_rice_pile', smooth=34, shade=(0.78, 1.05), note='가마니 열둘(6-4-2 · ≈1.9×1.8 · 높이 ≈1.1 · 위에 눈)')


def bundle(b, c, L=1.0, r=0.17, axis='x', seed=1, n=9, ropes=True, solid=False):
    """장작 단: 가는 장작 아홉을 새끼 두 줄로 묶음. solid = 한 덩이(여섯 모 통 + 양 끝 마구리 판 셋 — 수레 위처럼 멀리 볼 때)."""
    rr = random.Random(seed)
    c = Vector(c)
    d = Vector((1, 0, 0)) if axis == 'x' else Vector((0, 1, 0))
    sd = Vector((0, 1, 0)) if axis == 'x' else Vector((1, 0, 0))
    if solid:
        F = frame(tuple(c - d * L / 2), tuple(c + d * L / 2), (0, 0, 1))
        n0 = nf(b)
        fcone(b, F, 0, 1, r * 0.95, r * 0.95, 'log', seg=6, tone=rr.uniform(0.92, 1.05), jit=0.06)
        paint(b, n0, lambda nn, p: abs(nn.dot(d)) > 0.9, 'log_d')
        for e in (-1, 1):
            for u, w in ((-0.4, -0.3), (0.42, -0.25), (0.0, 0.42)):
                o = sd * u * r + Vector((0, 0, w * r))
                cc = c + d * e * (L / 2 + 0.012) + o
                ndisc(b, tuple(cc), tuple(d * e), r * 0.36, 5, 'log_end', tone=rr.uniform(0.88, 1.06))
        for t in (-0.25, 0.25):
            limb(b, tuple(c + d * (t * L - 0.03)), tuple(c + d * (t * L + 0.03)), r * 1.02, r * 1.02, 'rope', seg=6, cap=False, hint=(0, 0, 1), jit=0)
        return
    pts = [(0, 0)] + [(math.cos(a) * r * 0.62, math.sin(a) * r * 0.62) for a in [i * 2 * math.pi / (n - 1) for i in range(n - 1)]]
    for i, (u, w) in enumerate(pts):
        o = sd * u + Vector((0, 0, w))
        l2 = L * rr.uniform(0.9, 1.05) / 2
        sh = rr.uniform(-0.05, 0.05)
        n0 = nf(b)
        limb(b, tuple(c + o - d * (l2 - sh)), tuple(c + o + d * (l2 + sh)), r * 0.36, r * 0.33, 'log' if i % 3 else 'wood_l', seg=4, hint=(0, 0, 1), tone=rr.uniform(0.9, 1.08), jit=0.05)
        paint(b, n0, lambda nn, p: abs(nn.dot(d)) > 0.9, 'log_end')
    if ropes:
        for t in (-0.25, 0.25):
            limb(b, tuple(c + d * (t * L - 0.03)), tuple(c + d * (t * L + 0.03)), r * 1.0, r * 1.0, 'rope', seg=5, cap=False, hint=(0, 0, 1), jit=0)


b = B()
bundle(b, (0, 0, 0.17), seed=1101)
fin(b, 'nh_wood', smooth=30, shade=(0.8, 1.05), note='장작 단(1 m · x 로 누움)')


def disc(b, c, r, n, m, axis_y=-1, tone=1.0):
    """y 쪽을 보는 n 각 판 하나(통나무 마구리)."""
    pts = [(c[0] + math.cos(a) * r, c[1], c[2] + math.sin(a) * r) for a in [i * 2 * math.pi / n + 0.3 for i in range(n)]]
    poly(b, m, pts, tone=tone, jit=0.05)


def wood_pile():
    b = B()
    rr = random.Random(1201)
    Lx, Dy, Hz = 3.0, 1.1, 1.55
    b.box((Lx, Dy, Hz), (0, 0, Hz / 2), 'log_d', jit=0.04)
    for s in (-1, 1):   # 옆면: 껍질 결
        quad(b, 'log', [(s * (Lx / 2 + 0.01), -Dy / 2, 0.0), (s * (Lx / 2 + 0.01), Dy / 2, 0.0), (s * (Lx / 2 + 0.01), Dy / 2, Hz), (s * (Lx / 2 + 0.01), -Dy / 2, Hz)], jit=0.08)
    R = 0.19
    nrow = int(Hz / (R * 1.75))
    for side in (-1, 1):
        for j in range(nrow):
            z = R + j * (Hz - 2 * R) / (nrow - 1)
            n = int(Lx / (2 * R)) - (j % 2)
            for i in range(n):
                x = -Lx / 2 + R + (j % 2) * R + i * 2 * R + rr.uniform(-0.02, 0.02)
                r = R * rr.uniform(0.82, 0.98)
                disc(b, (x, side * (Dy / 2 + rr.uniform(0.01, 0.06)), z + rr.uniform(-0.02, 0.02)), r, 5, 'log_end', tone=rr.uniform(0.84, 1.06))
    for s in (-1, 1):   # 버팀 말뚝
        for y in (-0.4, 0.4):
            limb(b, (s * (Lx / 2 + 0.09), y, -0.05), (s * (Lx / 2 + 0.11), y, Hz + 0.15), 0.06, 0.05, 'wood_d', seg=4, jit=0.04)

    def top(u, v):
        x = -Lx / 2 - 0.08 + (Lx + 0.16) * u
        y = -Dy / 2 - 0.1 + (Dy + 0.2) * v
        e = max(abs(2 * u - 1), abs(2 * v - 1))
        return (x, y, Hz + 0.16 * (1 - e ** 4) + 0.03 * math.sin(x * 4.0 + y * 3.0) - 0.08 * (e > 0.99))
    b.grid(6, 3, top, 'snow', jit=0.03)
    fin(b, 'nh_wood_pile', smooth=0, shade=(0.8, 1.05), under=0.2, ao=0.6, note='큰 장작 더미(3 × 1.1 × 1.55 · 위에 눈)')


wood_pile()

b = B()
rr = random.Random(1301)
for j, (zs, xs) in enumerate(((0.1, (-0.4, -0.13, 0.14, 0.41)), (0.27, (-0.27, 0.0, 0.27)), (0.44, (-0.13, 0.14)))):
    for x in xs:
        n0 = nf(b)
        limb(b, (x, -0.5 + rr.uniform(-0.05, 0.05), zs), (x + rr.uniform(-0.03, 0.03), 0.5 + rr.uniform(-0.05, 0.05), zs), 0.1, 0.095, 'log' if (j + int(x * 10)) % 2 else 'log_d', seg=5, hint=(0, 0, 1), tone=rr.uniform(0.9, 1.06), jit=0.05)
        paint(b, n0, lambda nn, p: abs(nn.y) > 0.9, 'log_end')
        if j == 2 or x in (-0.4, 0.41, -0.27, 0.27):
            paint(b, n0, lambda nn, p: nn.z > 0.6 and abs(nn.y) < 0.5, 'snow')
limb(b, (-0.6, 0.3, 0.06), (0.62, -0.25, 0.08), 0.07, 0.065, 'log', seg=5, hint=(0, 0, 1), jit=0.05)
fin(b, 'nh_wood_pile_s', smooth=30, shade=(0.8, 1.05), note='작은 장작 더미(≈1.3 m · 위에 눈)')


# ═════════ 7 화톳불 · 불꽃 · 꺼진 불 ═════════
def stone_ring(b, R=0.62, n=7, seed=1, snow=False):
    rr = random.Random(seed)
    for i in range(n):
        a = i * 2 * math.pi / n + rr.uniform(-0.1, 0.1)
        n0 = nf(b)
        b.ball(rr.uniform(0.15, 0.2), (math.cos(a) * R, math.sin(a) * R, 0.07), 'stone' if i % 3 else 'stone_d', sub=1, scale=(1.3, 1.0, 0.8), rot=(0, 0, a), f=wob(0.15, seed + i), tone=rr.uniform(0.9, 1.06), jit=0.05)
        if snow:
            paint(b, n0, lambda nn, p: nn.z > 0.6, 'snow')


def fire(name, lit=True):
    b = B()
    rr = random.Random(1401 if lit else 1451)
    stone_ring(b, seed=1402, snow=not lit)
    b.cone(0.5, 0.45, 0.04, (0, 0, 0.01), 'ash', seg=9, jit=0.05)
    if lit:
        for i in range(5):   # 엇세운 장작
            a = i * 2 * math.pi / 5 + 0.3
            n0 = nf(b)
            limb(b, (math.cos(a) * 0.42, math.sin(a) * 0.42, 0.02), (math.cos(a) * 0.06, math.sin(a) * 0.06, 0.62), 0.055, 0.04, 'log', seg=5, jit=0.05)
            paint(b, n0, lambda nn, p: p.z > 0.4, 'char')
        for i in range(3):
            a = i * 2.1
            limb(b, (math.cos(a) * 0.4, math.sin(a) * 0.4, 0.06), (math.cos(a + 2.6) * 0.4, math.sin(a + 2.6) * 0.4, 0.07), 0.06, 0.055, 'log_d', seg=5, hint=(0, 0, 1), jit=0.05)
        for i in range(4):   # 숯불
            a = rr.random() * 6.28
            d = rr.uniform(0.0, 0.3)
            b.ball(rr.uniform(0.05, 0.09), (math.cos(a) * d, math.sin(a) * d, 0.04), 'glow_coal', sub=1, scale=(1.2, 1, 0.6), jit=0)
        ob = fin(b, name, smooth=30, shade=(0.8, 1.05), note='화톳불 자리(돌 고리 · 장작 · 숯불 glow_coal · 불꽃은 nh_flame)')
        glow_full(ob)
        return
    for i in range(5):   # 숯 된 장작(무너짐)
        a = i * 2 * math.pi / 5 + 0.7
        limb(b, (math.cos(a) * 0.38, math.sin(a) * 0.38, 0.05), (math.cos(a + 2.3) * 0.12, math.sin(a + 2.3) * 0.12, 0.12 + 0.04 * (i % 2)), 0.05, 0.035, 'char', seg=5, jit=0.05)
    for i in range(2):
        a = rr.random() * 6.28
        snow_lump(b, (math.cos(a) * 0.95, math.sin(a) * 0.95, 0.02), 0.25, 1460 + i)
    fin(b, name, smooth=30, shade=(0.8, 1.05), note='꺼진 불(숯 · 재 · 돌 고리 · 눈 조금)')


fire('nh_fire')
fire('nh_ember', lit=False)


def tongue(b, base, h, r, lean, m, seed, seg=5):
    """불꽃 혀 하나: 아래가 불룩, 위로 가늘게 휘어 오른다."""
    prof = [(r * 0.7, 0.0), (r, h * 0.16), (r * 0.8, h * 0.42), (r * 0.42, h * 0.72), (0.004, h)]
    lx, ly = lean

    def f(v):
        k = (max(0.0, v.z) / h) ** 1.6
        return Vector((v.x + lx * k + 0.035 * math.sin(v.z * 7 + seed), v.y + ly * k, v.z))
    b.lathe(prof, tuple(base), m, seg=seg, f=f, jit=0)


b = B()
tongue(b, (0, 0, 0.0), 0.85, 0.24, (0.0, 0.02), 'glow_fire_y', 1, seg=6)
for i, (h, r) in enumerate(((1.2, 0.17), (0.95, 0.16), (1.05, 0.16))):
    a = i * 2 * math.pi / 3 + 0.4
    tongue(b, (math.cos(a) * 0.17, math.sin(a) * 0.17, 0.05), h, r, (math.cos(a) * 0.12, math.sin(a) * 0.12), 'glow_fire_o', 10 + i)
for i, h in enumerate((0.7, 0.75)):
    a = i * math.pi + 0.4 + math.pi / 3
    tongue(b, (math.cos(a) * 0.2, math.sin(a) * 0.2, 0.02), h, 0.15, (math.cos(a) * 0.1, math.sin(a) * 0.1), 'glow_fire_m', 20 + i)
glow_full(fin(b, 'nh_flame', smooth=40, shade=(1, 1), under=0, ground=False, ao=0.2, note='불꽃(원점 = 밑 · 높이 ≈1.2 · 모두 glow)'))


# ═════════ 8 군막 · 깃발 ═════════
def tent():
    b = B()
    L, W, H = 4.0, 3.2, 2.5

    def S(s):
        def P(u, v, dz=0.0):
            y = -L / 2 + L * u
            sag = 0.1 * math.sin(math.pi * v) * (1 - 0.5 * abs(2 * u - 1)) + 0.05 * math.sin(math.pi * u) * v
            return (s * (W / 2 * (1 - v) + dz * 0.6), y, 0.1 + (H - 0.1) * v - sag + dz * 0.8)
        return P
    for s in (-1, 1):
        P = S(s)
        slope(b, P, 4, 3, vs=0.42, m='canvas', th=0.09, tones=(1.0, 0.94), seed=1500 + s)
        b.grid(4, 1, lambda u, v, P=P: P(u, 0.02 + 0.07 * v, 0.012), 'trim', jit=0.02)
    for e in (-1, 1):   # 박공(앞은 문)
        y = e * L / 2
        poly(b, 'canvas', [(-W / 2, y, 0.1), (W / 2, y, 0.1), (0, y, H)], jit=0.03)
        if e < 0:
            poly(b, 'dark', [(-0.55, y - 0.01, 0.1), (0.55, y - 0.01, 0.1), (0, y - 0.01, 1.75)], jit=0)
            poly(b, 'canvas_d', [(0.0, y - 0.02, 1.75), (0.55, y - 0.02, 0.1), (1.0, y - 0.05, 0.35)], jit=0.03)
            poly(b, 'canvas_d', [(0.0, y - 0.02, 1.75), (-0.55, y - 0.02, 0.1), (-0.95, y - 0.05, 0.4)], jit=0.03)
        limb(b, (0, y + e * 0.04, 0.0), (0, y + e * 0.04, H + 0.22), 0.05, 0.045, 'wood', seg=5, jit=0.03)
        b.ball(0.06, (0, y + e * 0.04, H + 0.25), 'tassel', sub=1, jit=0)
        limb(b, (0, y + e * 0.04, H + 0.15), (0, y + e * 1.5, 0.0), 0.012, 0.012, 'rope', seg=3, jit=0)
        b.box((0.06, 0.06, 0.3), (0, y + e * 1.5, 0.08), 'wood_d', rot=(e * 0.3, 0, 0), jit=0)
    limb(b, (0, -L / 2 - 0.04, H + 0.02), (0, L / 2 + 0.04, H + 0.02), 0.045, 0.045, 'wood', seg=5, hint=(0, 0, 1), jit=0.03)
    for s in (-1, 1):   # 옆 줄 · 말뚝
        for y in (-1.2, 1.2):
            limb(b, (s * W / 2 * 0.98, y, 0.15), (s * (W / 2 + 0.6), y, 0.0), 0.01, 0.01, 'rope', seg=3, jit=0)
            b.box((0.05, 0.05, 0.22), (s * (W / 2 + 0.6), y, 0.06), 'wood_d', jit=0)
        snow_lump(b, (s * (W / 2 + 0.05), 0.3 * s, 0.03), 0.4, 1510 + s, sc=(0.8, 2.2, 0.45))
    fin(b, 'nh_tent', smooth=0, shade=(0.84, 1.04), under=0.25, ao=0.7, ao_lo=0.5, note='조선 군막(흰 천 · y 4 × x 3.2 × 2.5 · 앞 문 · 위에 눈)')


tent()


def flag(name, low=False):
    b = B()
    rr = random.Random(1601)
    b.lathe([(0.065, 0.0), (0.055, 2.5), (0.045, 5.15)], (0, 0, 0), 'wood', seg=6, jit=0.03)
    b.ball(0.08, (0, 0, 5.2), 'gold', sub=1, jit=0)
    b.cone(0.07, 0.02, 0.3, (0, 0, 5.0), 'tassel', seg=6, rot=(math.pi, 0, 0), jit=0)
    for i in range(4):   # 받침 돌 · 눈
        a = i * math.pi / 2 + 0.4
        n0 = nf(b)
        b.ball(rr.uniform(0.2, 0.26), (math.cos(a) * 0.26, math.sin(a) * 0.26, 0.08), 'stone', sub=1, scale=(1.2, 1, 0.75), f=wob(0.15, 1602 + i), jit=0.05)
        paint(b, n0, lambda n, p: n.z > 0.55, 'snow')
    Z0, Z1, WF = 3.45, 4.85, 1.6
    if not low:
        def fl(u, v):
            x = 0.05 + WF * u
            return (x, 0.13 * math.sin(u * math.pi * 1.7) * u, Z0 + (Z1 - Z0) * v - 0.12 * u * u)
        b.grid(6, 3, fl, 'tint_flag', jit=0.03)
        for k in range(6):   # 화염각(아래 · 바깥 가장자리 톱니)
            u0, u1 = k / 6, (k + 1) / 6
            p0, p1 = Vector(fl(u0, 0)), Vector(fl(u1, 0))
            pm = (p0 + p1) / 2 + Vector((0.04, 0, -0.17))
            poly(b, 'tint_flag', [tuple(p0), tuple(p1), tuple(pm)], tone=0.72, jit=0)
            p0, p1 = Vector(fl(u0, 1)), Vector(fl(u1, 1))
            poly(b, 'tint_flag', [tuple(p0), tuple(p1), tuple((p0 + p1) / 2 + Vector((0.04, 0, 0.15)))], tone=0.72, jit=0)
        for k in range(3):
            p0, p1 = Vector(fl(1, k / 3)), Vector(fl(1, (k + 1) / 3))
            poly(b, 'tint_flag', [tuple(p0), tuple(p1), tuple((p0 + p1) / 2 + Vector((0.17, 0.02, 0)))], tone=0.72, jit=0)
        note = '방위 깃발(깃대 5.2 · 천 tint_flag 1.6×1.4 가 +x 로 · 화염각)'
    else:
        def fl(u, v):
            # u = 천 너비 방향(이제 아래로 늘어짐), v = 깃대에 맨 쪽(아래 → 위)
            drop = 1.45 * u * (0.75 + 0.25 * (1 - v))
            return (0.05 + 0.32 * u + 0.05 * math.sin(v * 6 + u * 3), 0.1 * math.sin(u * math.pi * 2.5 + v * 2) * u, Z0 + (Z1 - Z0) * v - drop)
        b.grid(5, 4, fl, 'tint_flag', jit=0.03)
        for k in range(4):
            p0, p1 = Vector(fl(1, k / 4)), Vector(fl(1, (k + 1) / 4))
            poly(b, 'tint_flag', [tuple(p0), tuple(p1), tuple((p0 + p1) / 2 + Vector((0.03, 0.0, -0.15)))], tone=0.72, jit=0)
        note = '방위 깃발 · 천이 늘어짐(사기 낮을 때)'
    fin(b, name, smooth=0, shade=(0.82, 1.04), under=0.15, note=note)


flag('nh_flag')
flag('nh_flag_low', low=True)


# ═════════ 9 수레 셋(앞 = −y · 끌채 끝 y −2.0 · 원점 = 굴대 밑 땅) ═════════
def wheel(b, x, R=0.55, w=0.09, n=8, ns=3):
    b.lathe([(R, -w / 2), (R, w / 2), (R - 0.07, w / 2), (R - 0.07, -w / 2), (R, -w / 2)], (x, 0, R), 'wood_d', seg=n, cap=False, rot=(0, math.pi / 2, 0), jit=0.03)
    for k in range(ns):   # 바퀴살(지름으로 셋 = 여섯 살)
        a = k * math.pi / ns + 0.2
        limb(b, (x, -math.cos(a) * (R - 0.06), R - math.sin(a) * (R - 0.06)), (x, math.cos(a) * (R - 0.06), R + math.sin(a) * (R - 0.06)), 0.024, 0.024, 'wood', seg=3, cap=False, jit=0.03)
    b.cone(0.09, 0.07, 0.24, (x, 0, R), 'wood_d', seg=6, rot=(0, math.pi / 2, 0), jit=0.03)


def cart_base(b):
    for x in (-0.8, 0.8):
        wheel(b, x)
    limb(b, (-0.92, 0, 0.55), (0.92, 0, 0.55), 0.04, 0.04, 'wood_d', seg=5, hint=(0, 0, 1), jit=0.02)
    b.box((0.1, 0.5, 0.2), (-0.5, 0, 0.66), 'wood_d', jit=0.03)
    b.box((0.1, 0.5, 0.2), (0.5, 0, 0.66), 'wood_d', jit=0.03)
    for s in (-1, 1):   # 바탕 틀 + 끌채
        limb(b, (s * 0.55, 1.18, 0.78), (s * 0.55, -1.0, 0.78), 0.05, 0.05, 'wood', seg=4, hint=(0, 0, 1), jit=0.03)
        limb(b, (s * 0.55, -1.0, 0.78), (s * 0.42, -2.0, 0.72), 0.05, 0.038, 'wood', seg=4, hint=(0, 0, 1), jit=0.03)
    limb(b, (-0.45, -1.92, 0.73), (0.45, -1.92, 0.73), 0.035, 0.035, 'wood_d', seg=4, hint=(0, 0, 1), jit=0.02)
    b.box((1.2, 2.1, 0.06), (0, 0.08, 0.84), 'wood_l', jit=0.04)
    for k in range(4):
        quad(b, 'wood_d', [(-0.6, -0.97 + k * 0.52 + 0.26, 0.875), (0.6, -0.97 + k * 0.52 + 0.26, 0.875), (0.6, -0.97 + k * 0.52 + 0.28, 0.875), (-0.6, -0.97 + k * 0.52 + 0.28, 0.875)], jit=0)
    for s in (-1, 1):
        b.box((0.05, 2.1, 0.22), (s * 0.62, 0.08, 0.98), 'wood', jit=0.04)
        b.box((1.24, 0.05, 0.22), (0, 0.08 + s * 1.05, 0.98), 'wood', jit=0.04)
    limb(b, (0, -1.55, 0.75), (0, -1.6, 0.0), 0.035, 0.03, 'wood_d', seg=4, jit=0.03)   # 받침 막대


def rope_over(b, y, zt, wdt=0.62):
    pts = [(-wdt, y, 0.9), (-wdt * 0.8, y, zt * 0.85), (0, y, zt), (wdt * 0.8, y, zt * 0.85), (wdt, y, 0.9)]
    for p0, p1 in zip(pts, pts[1:]):
        limb(b, p0, p1, 0.014, 0.014, 'rope', seg=3, jit=0)


b = B()
cart_base(b)
rr = random.Random(1701)
for i, y in enumerate((-0.72, -0.2, 0.32, 0.84)):
    sack(b, (rr.uniform(-0.03, 0.03), y, 1.05), rz=rr.uniform(-0.05, 0.05), k=0.95, seed=1702 + i, ropes=False)
for i, y in enumerate((-0.46, 0.06, 0.58)):
    sack(b, (rr.uniform(-0.03, 0.03), y, 1.38), rz=rr.uniform(-0.06, 0.06), k=0.92, seed=1710 + i, ropes=(i == 1))
for y in (-0.6, 0.7):
    rope_over(b, y, 1.6)
fin(b, 'nh_cart_rice', smooth=30, shade=(0.8, 1.05), note='쌀 수레(길이 y 3.2 · 원점 = 굴대 밑 · 가마니 일곱)')

b = B()
cart_base(b)
for i, x in enumerate((-0.36, 0.0, 0.36)):
    bundle(b, (x, 0.42, 1.06), L=1.2, r=0.18, axis='y', seed=1720 + i, solid=True)
bundle(b, (-0.18, 0.4, 1.36), L=1.15, r=0.17, axis='y', seed=1724, solid=True)
bundle(b, (0.18, 0.44, 1.36), L=1.15, r=0.17, axis='y', seed=1725, solid=True)
for k, (m, z, s) in enumerate((('quilt_b', 1.0, 1.0), ('quilt_w', 1.16, 0.97), ('quilt_bd', 1.31, 0.94), ('quilt_w', 1.45, 0.9))):
    b.box((1.05 * s, 0.75 * s, 0.15), (0.02 * (k % 2), -0.55, z), m, rot=(0, 0, 0.04 * (k - 1.5)), bevel=0.05, jit=0.03) if k == 3 else b.box((1.05 * s, 0.75 * s, 0.15), (0.02 * (k % 2), -0.55, z), m, rot=(0, 0, 0.04 * (k - 1.5)), jit=0.03)
b.box((0.06, 0.8, 0.62), (0, -0.55, 1.22), 'rope', jit=0)
rope_over(b, 0.4, 1.62)
fin(b, 'nh_cart_wood', smooth=30, shade=(0.8, 1.05), note='장작 · 솜옷 수레(장작 단 다섯 · 개어 묶은 솜옷 넷)')

b = B()
cart_base(b)
rr = random.Random(1731)
for i, (x, y) in enumerate(((-0.3, -0.62), (0.3, -0.62), (-0.3, 0.0), (0.3, 0.0), (0.0, 0.62))):
    b.lathe([(0.2, 0.0), (0.24, 0.2), (0.2, 0.42)], (x, y, 0.87), 'barrel', seg=7, jit=0.04, tone=rr.uniform(0.9, 1.06))
    b.lathe([(0.233, 0.19), (0.243, 0.23)], (x, y, 0.87), 'iron', seg=7, cap=False, jit=0)


def mat_drape(u, v):
    x = -0.75 + 1.5 * u
    y = -0.95 + 1.2 * v
    e = abs(2 * u - 1)
    return (x, y, 1.33 - 0.42 * e ** 2.2 + 0.03 * math.sin(v * 9.0))


n0 = nf(b)
b.grid(6, 3, mat_drape, 'straw', jit=0.05)
stripes(b, n0, 3, (1.0, 0.88))
for k, (x, y) in enumerate(((-0.15, -0.55), (0.2, 0.05))):
    snow_lump(b, (x, y, 1.31), 0.22, 1740 + k, sc=(1.5, 1.1, 0.2))
for y in (-0.55, 0.45):
    rope_over(b, y, 1.36, 0.6)
fin(b, 'nh_cart_powder', smooth=30, shade=(0.8, 1.05), note='화약 수레(작은 통 다섯 · 거적 덮음 · 눈 조금)')


# ═════════ 10 초가 · 기와집 · 집터 · 울 ═════════
def fence(b, p0, p1, h=1.15, seed=1, snow=True):
    """싸리 울: 들쭉날쭉 꽂은 싸리 띠(한 겹) + 말뚝 + 가로 띠 + 위에 눈."""
    rr = random.Random(seed)
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    L = d.length
    n = max(4, int(L / 0.22))
    for i in range(n):
        a = p0 + d * (i / n)
        c = p0 + d * ((i + 1) / n)
        ha, hc = h * rr.uniform(0.86, 1.04), h * rr.uniform(0.86, 1.04)
        quad(b, 'twig' if i % 3 else 'twig_d', [(a.x, a.y, 0.0), (c.x, c.y, 0.0), (c.x, c.y, hc), (a.x, a.y, ha)], tone=rr.uniform(0.88, 1.08), jit=0.04)
    nposts = max(2, int(L / 1.4) + 1)
    for k in range(nposts):
        q = p0 + d * (k / (nposts - 1))
        limb(b, (q.x, q.y, -0.05), (q.x, q.y, h + 0.12), 0.045, 0.04, 'wood_d', seg=4, jit=0.04)
    sd = Vector((-d.y, d.x, 0)).normalized() * 0.04
    for z in (0.35, h - 0.25):
        for s in (-1,):
            limb(b, tuple(p0 + sd * s + Vector((0, 0, z))), tuple(p1 + sd * s + Vector((0, 0, z))), 0.018, 0.018, 'twig_d', seg=3, hint=(0, 0, 1), jit=0)
    if snow:
        limb(b, tuple(p0 + Vector((0, 0, h * 0.97))), tuple(p1 + Vector((0, 0, h * 0.97))), 0.06, 0.06, 'snow', seg=4, hint=(0, 0, 1), jit=0.03)


b = B()
fence(b, (-1.5, 0, 0), (1.5, 0, 0), seed=1801)
fin(b, 'nh_fence', smooth=0, shade=(0.8, 1.05), under=0.2, ao=0.5, note='싸리 울 3 m(x · 끝끼리 이어짐 · 위에 눈)')


def chimney(b, x, y, h):
    b.box((0.55, 0.55, h), (x, y, h / 2), 'stone', jit=0.06)
    for k in range(int(h / 0.32)):
        quad(b, 'stone_d', [(x - 0.29, y - 0.285, 0.3 + k * 0.32), (x + 0.29, y - 0.285, 0.3 + k * 0.32), (x + 0.29, y - 0.285, 0.33 + k * 0.32), (x - 0.29, y - 0.285, 0.33 + k * 0.32)], jit=0)
    b.box((0.4, 0.4, 0.04), (x, y, h + 0.005), 'dark', jit=0)
    snow_lump(b, (x + 0.12, y, h + 0.02), 0.2, int(x * 10) + 3, sc=(1.0, 1.4, 0.4))


def house_a():
    b = B()
    W, D, z0 = 5.4, 3.0, 0.32
    plinth(b, W + 0.9, D + 0.9, z0, seed=1)
    frame_walls(b, W, D, z0, 2.0, posts=(-W / 2, -0.9, 0.9, W / 2))
    qlat(b, (0.0, -D / 2), z0 + 0.12, 1.1, 1.55, nv=4, nh=3)
    qlat(b, (-1.8, -D / 2), z0 + 0.12, 0.75, 1.45, nv=2, nh=3)
    qlat(b, (1.8, -D / 2), z0 + 0.1, 0.8, 1.55, nv=4, nh=2, frame='wood_d', paper='wood')
    qlat(b, (-1.2, D / 2), z0 + 0.95, 0.6, 0.55, side=1, nv=2, nh=2)
    b.box((0.75, 0.45, 0.16), (0.0, -D / 2 - 0.86, 0.06), 'stone', bevel=0.04, jit=0.05)
    zE = z0 + 2.2
    P = thatch_roof(b, W, D, zE, zE + 1.6, over=0.6, NU=22, seed=1, ropes=False)
    thatch_snow(b, P, NU=22, seed=1)
    chimney(b, W / 2 + 0.75, 0.6, 1.6)
    b.box((0.9, 0.34, 0.26), (W / 2 + 0.4, 0.6, 0.15), 'mud_d', jit=0.05)
    fence(b, (-3.6, -2.8, 0), (-1.2, -2.8, 0), seed=11)
    fence(b, (-3.6, -2.8, 0), (-3.6, -1.2, 0), seed=12)
    for k, (x, y) in enumerate(((-3.1, 1.9), (3.0, -1.9))):
        snow_lump(b, (x, y, 0.0), 0.55, 30 + k, sc=(1.6, 0.9, 0.4))
    fin(b, 'nh_house_a', smooth=30, shade=(0.78, 1.04), under=0.3, ao=0.9, ao_lo=0.46, note='초가 세 칸(이엉 위 눈 · 굴뚝 · 싸리 울 · ≈7×5)')


def house_b():
    b = B()
    W, D, z0 = 4.4, 2.8, 0.3
    plinth(b, W + 0.8, D + 0.8, z0, seed=2)
    frame_walls(b, W, D, z0, 1.95, posts=(-W / 2, 0.0, W / 2))
    qlat(b, (-1.1, -D / 2), z0 + 0.12, 0.9, 1.5, nv=2, nh=3)
    qlat(b, (1.1, -D / 2), z0 + 0.1, 0.85, 1.5, nv=4, nh=2, frame='wood_d', paper='wood')
    qlat(b, (-W / 2, 0.2), z0 + 0.95, 0.55, 0.5, side=-1, axis='y', nv=2, nh=2)
    zE = z0 + 2.15
    P = thatch_roof(b, W, D, zE, zE + 1.45, over=0.55, NU=20, seed=2, ropes=False)
    thatch_snow(b, P, NU=20, seed=2, ts=0.3)
    # 오른쪽 헛간(외쪽 이엉 · 장작)
    for y in (-1.2, 1.2):
        b.cone(0.08, 0.07, 1.75, (W / 2 + 1.55, y, 0.87), 'wood', seg=5, cap=False, jit=0.04)

    def P2(u, v, dz=0.0):
        return (W / 2 + 1.85 - 1.75 * v, -1.55 + 3.1 * u, 1.72 + 0.55 * v + dz)
    slope(b, P2, 4, 2, vs=0.3, m='thatch', th=0.1, tones=(1.0, 0.88), under='thatch_d', seed=21)
    rrw = random.Random(22)   # 헛간 장작 더미(상자 + 마구리 판)
    b.box((0.5, 1.3, 0.5), (W / 2 + 0.32, 0.0, 0.25), 'log_d', jit=0.05)
    for j in range(3):
        for i in range(5 - j % 2):
            ndisc(b, (W / 2 + 0.58, -0.52 + i * 0.26 + 0.13 * (j % 2), 0.09 + j * 0.16), (1, 0, 0), 0.085, 5, 'log_end', tone=rrw.uniform(0.86, 1.06))
    b.box((0.54, 1.34, 0.06), (W / 2 + 0.32, 0.0, 0.53), 'snow', jit=0.03)
    fence(b, (-W / 2 - 0.5, 2.3, 0), (W / 2 + 1.6, 2.3, 0), seed=23)
    chimney(b, -W / 2 - 0.7, 0.9, 1.5)
    for k, (x, y) in enumerate(((-2.9, -1.9), (2.0, -2.0))):
        snow_lump(b, (x, y, 0.0), 0.5, 40 + k, sc=(1.6, 0.9, 0.4))
    fin(b, 'nh_house_b', smooth=30, shade=(0.78, 1.04), under=0.3, ao=0.9, ao_lo=0.46, note='초가 두 칸 + 헛간 · 뒤 싸리 울(≈7×5)')


house_a()
house_b()


def house_tile():
    b = B()
    rr = random.Random(1901)
    W, D, z0 = 7.0, 3.8, 0.55
    b.box((W + 1.6, D + 1.4, z0), (0, 0, z0 / 2), 'mortar', jit=0.03)
    face_y(b, rr, -(W + 1.6) / 2, (W + 1.6) / 2, [0.0, z0 - 0.02], 0.9, lambda z: -(D + 1.4) / 2, -1)
    b.box((W + 1.7, D + 1.5, 0.06), (0, 0, z0), 'stone_top', jit=0.03)
    frame_walls(b, W, D, z0, 2.4, posts=(-3.5, -1.75, 0.0, 1.75, 3.5), wall='plaster')
    for x, dr in ((-2.625, False), (-0.875, True), (0.875, True), (2.625, False)):
        if dr:
            qlat(b, (x, -D / 2 - 0.02), z0 + 0.2, 1.3, 1.95, side=-1, nv=3, nh=4)
        else:
            qlat(b, (x, -D / 2 - 0.02), z0 + 0.9, 1.2, 1.0, side=-1, nv=3, nh=2)
    for x in (-1.75, 1.75):
        qlat(b, (x, D / 2 + 0.02), z0 + 1.1, 0.9, 0.7, side=1, nv=2, nh=2)
    for s in (-1, 1):
        qlat(b, (s * (W / 2 + 0.02), 0.0), z0 + 1.0, 0.9, 0.8, side=s, axis='y', nv=2, nh=2)
    b.box((W, 0.9, 0.12), (0, -D / 2 - 0.45, z0 + 0.36), 'wood_l', jit=0.03)   # 툇마루
    for x in (-3.3, 0.0, 3.3):
        b.box((0.12, 0.12, 0.34), (x, -D / 2 - 0.82, z0 + 0.15), 'wood_d', jit=0.02)
    b.box((1.0, 0.45, 0.2), (0, -D / 2 - 1.15, z0 - 0.05), 'stone_l', bevel=0.03, jit=0.04)
    palja(b, W, D, z0 + 2.6, 2.0, over=1.0, lift=0.6, vb=0.6, nx=10, ns=4, nv=3, gable='plaster', seed=19)
    chimney(b, W / 2 + 0.55, D / 2 + 0.75, 1.9)
    fin(b, 'nh_house_tile', smooth=30, shade=(0.78, 1.04), under=0.3, ao=1.0, ao_lo=0.46, note='기와집 네 칸(툇마루 · 팔작지붕 9×5.8 · 눈)')


house_tile()


def house_ruin():
    b = B()
    rr = random.Random(1951)
    W, D = 5.4, 3.4
    plinth(b, W, D, 0.3, seed=5, back=True)

    def sn(u, v):
        x = -W / 2 + 0.15 + (W - 0.3) * u
        y = -D / 2 + 0.15 + (D - 0.3) * v
        return (x, y, 0.33 + 0.07 * (1 + mnoise.noise(Vector((x * 0.8, y * 0.8, 3.0)))))
    b.grid(6, 4, sn, 'snow', jit=0.03)
    for i, (x, y, h, tx, ty) in enumerate(((-2.5, -1.5, 1.7, 0.05, 0.0), (0.0, -1.5, 0.75, 0.0, 0.08), (2.5, -1.5, 1.2, -0.1, 0.0), (-2.5, 1.5, 0.9, 0.0, 0.0), (2.5, 1.5, 1.9, 0.0, -0.06))):
        n0 = nf(b)
        limb(b, (x, y, 0.3), (x + tx * h, y + ty * h, 0.3 + h), 0.12, 0.11, 'wood_d' if i % 2 else 'wood', seg=5, jit=0.05)
        b.cone(0.11, 0.02, 0.22, (x + tx * h, y + ty * h, 0.3 + h + 0.08), 'wood_d', seg=5, rot=(0.3, 0.2 * i, 0), jit=0.05)
        if i in (0, 2, 4):
            snow_lump(b, (x + tx * h, y + ty * h, 0.3 + h + 0.02), 0.13, 1960 + i, sc=(1.0, 1.0, 0.5))
    limb(b, (-2.4, -1.4, 1.95), (1.6, -0.2, 0.36), 0.11, 0.1, 'wood', seg=5, hint=(0, 0, 1), jit=0.05)   # 넘어진 도리
    limb(b, (-1.9, -1.32, 2.08), (1.1, -0.15, 0.55), 0.06, 0.06, 'snow', seg=4, hint=(0, 0, 1), jit=0.03)
    b.box((1.7, 0.28, 0.9), (-1.6, D / 2 - 0.2, 0.75), 'mud', jit=0.06, f=lambda v: Vector((v.x, v.y, v.z - 0.25 * max(0.0, v.x + 0.3) * (v.z > 0))))
    b.box((1.2, 0.34, 0.1), (-1.85, D / 2 - 0.2, 1.22), 'snow', bevel=0.03, jit=0.03)
    for k, (x, y, r) in enumerate(((1.2, 0.6, 0.75), (-0.6, 0.2, 0.6), (3.3, -0.8, 0.55))):
        n0 = nf(b)
        blob(b, (x, y, 0.3 if abs(x) < 2.7 else 0.0), r, 'thatch_old' if k % 2 else 'thatch_d', sc=(1.5, 1.1, 0.45), seed=1970 + k, sub=2 if k < 2 else 1, flat=0.3, k=0.2)
        paint(b, n0, lambda n, p: n.z > 0.62, 'snow')
    for i in range(4):
        a = rr.random() * 6.28
        d = rr.uniform(2.9, 3.6)
        n0 = nf(b)
        b.ball(rr.uniform(0.14, 0.22), (math.cos(a) * d, math.sin(a) * d * 0.7, 0.06), 'stone', sub=1, scale=(1.3, 1.0, 0.7), f=wob(0.15, 1980 + i), jit=0.05)
        paint(b, n0, lambda n, p: n.z > 0.6, 'snow')
    fin(b, 'nh_house_ruin', smooth=30, shade=(0.78, 1.04), under=0.3, ao=0.9, ao_lo=0.46, note='헐린 집 터(기단 · 부러진 기둥 · 넘어진 도리 · 이엉 무더기 · 눈)')


house_ruin()


# ═════════ 11 우물 · 좌판 · 장독대 ═════════
def well():
    b = B()
    rr = random.Random(2001)
    for k in range(3):   # 돌 켜 셋
        z0 = k * 0.22
        n0 = nf(b)
        b.lathe([(0.78, z0), (0.8, z0 + 0.11), (0.78, z0 + 0.22)], (0, 0, 0), 'stone', seg=10, cap=False, jit=0.05, rot=(0, 0, k * 0.31))
        b.bm.faces.ensure_lookup_table()
        for i in range(n0, nf(b)):
            b.bm.faces[i][b.tone] = (0.86, 1.0, 0.93, 1.05)[((i - n0) // 2 + k) % 4]
    b.lathe([(0.8, 0.66), (0.82, 0.74), (0.56, 0.76), (0.54, 0.68), (0.54, 0.3)], (0, 0, 0), 'stone_top', seg=10, cap=False, jit=0.04)
    poly(b, 'ice', [(math.cos(a) * 0.545, math.sin(a) * 0.545, 0.54) for a in [i * 2 * math.pi / 10 for i in range(10)]], jit=0.03)
    for k in range(3):
        a = rr.random() * 6.28
        limb(b, (math.cos(a) * 0.1, math.sin(a) * 0.1, 0.545), (math.cos(a + 0.4) * 0.5, math.sin(a + 0.4) * 0.5, 0.545), 0.008, 0.008, 'ice_d', seg=3, hint=(0, 0, 1), jit=0)
    for k in range(3):
        a = k * 2.1 + 0.4
        snow_lump(b, (math.cos(a) * 0.68, math.sin(a) * 0.68, 0.74), 0.19, 2010 + k, sc=(1.5, 1.0, 0.35))
    for s in (-1, 1):   # 틀 · 도르래 · 두레박
        b.ball(0.18, (s * 0.98, 0, 0.05), 'stone', sub=1, scale=(1.2, 1.2, 0.6), jit=0.05)
        limb(b, (s * 0.98, 0, 0.0), (s * 0.95, 0, 1.72), 0.065, 0.055, 'wood', seg=5, jit=0.04)
    limb(b, (-1.08, 0, 1.62), (1.08, 0, 1.62), 0.055, 0.05, 'wood_d', seg=5, hint=(0, 0, 1), jit=0.03)
    limb(b, (-1.0, 0, 1.69), (1.0, 0, 1.69), 0.045, 0.045, 'snow', seg=4, hint=(0, 0, 1), jit=0.03)
    limb(b, (-0.25, 0, 1.45), (0.25, 0, 1.45), 0.1, 0.1, 'wood_l', seg=7, hint=(0, 0, 1), jit=0.03)
    for s in (-1, 1):
        limb(b, (s * 0.25, 0, 1.45), (s * 0.3, 0, 1.62), 0.025, 0.025, 'wood_d', seg=4, jit=0)
    limb(b, (0.0, -0.1, 1.45), (0.0, -0.1, 1.12), 0.012, 0.012, 'rope', seg=3, jit=0)
    b.lathe([(0.1, 0.84), (0.13, 1.08)], (0, -0.1, 0), 'wood', seg=8, jit=0.04)
    for z in (0.88, 1.03):
        b.lathe([(0.11 + (z - 0.84) * 0.125, z), (0.115 + (z - 0.84) * 0.125, z + 0.025)], (0, -0.1, 0), 'iron', seg=8, cap=False, jit=0)
    HP = [(0.13 * math.cos(a), -0.1, 1.08 + 0.05 * math.sin(a)) for a in [k * math.pi / 4 for k in range(5)]]
    for p0, p1 in zip(HP, HP[1:]):
        limb(b, p0, p1, 0.008, 0.008, 'iron', seg=3, jit=0)
    fin(b, 'nh_well', smooth=30, shade=(0.8, 1.05), under=0.25, note='돌 우물(지름 1.6 · 얼음 · 틀 · 두레박 · 높이 ≈1.75)')


well()


def onggi(b, x, y, z, s, seed):
    b.lathe([(0.2 * s, 0.0), (0.33 * s, 0.15 * s), (0.38 * s, 0.42 * s), (0.33 * s, 0.68 * s), (0.22 * s, 0.8 * s)], (x, y, z), 'onggi', seg=7, jit=0.04)
    b.lathe([(0.27 * s, 0.8 * s), (0.2 * s, 0.87 * s)], (x, y, z), 'onggi_l', seg=7, cap=False, jit=0.04)
    b.lathe([(0.25 * s, 0.85 * s), (0.13 * s, 0.95 * s), (0.01, 0.99 * s)], (x, y, z), 'snow', seg=7, cap=False, f=wob(0.12, seed), jit=0.03)


def stall():
    b = B()
    rr = random.Random(2101)
    b.box((2.4, 1.2, 0.08), (0, 0, 0.74), 'wood_l', jit=0.04)
    b.box((2.4, 0.04, 0.3), (0, -0.6, 0.58), 'wood', jit=0.04)
    for sx in (-1, 1):
        for sy in (-1, 1):
            limb(b, (sx * 1.1, sy * 0.5, 0.0), (sx * 1.1, sy * 0.5, 0.72), 0.04, 0.04, 'wood_d', seg=4, jit=0.03)
        limb(b, (sx * 1.25, -0.7, 0.0), (sx * 1.25, -0.7, 1.76), 0.05, 0.045, 'wood', seg=5, jit=0.03)
        limb(b, (sx * 1.25, 0.7, 0.0), (sx * 1.25, 0.7, 2.12), 0.05, 0.045, 'wood', seg=5, jit=0.03)
    for y, z in ((-0.7, 1.73), (0.7, 2.08)):
        limb(b, (-1.35, y, z), (1.35, y, z), 0.04, 0.04, 'wood_d', seg=4, hint=(0, 0, 1), jit=0.03)

    def P(u, v, dz=0.0):
        return (-1.5 + 3.0 * u, -1.05 + 2.1 * v, 1.8 + 0.5 * v + 0.04 * math.sin(u * 13.0) + dz)
    slope(b, P, 5, 2, vs=0.3, m='straw', th=0.08, tones=(1.0, 0.86), under='straw_d', seed=2102)
    b.grid(5, 1, lambda u, v: P(u, 0, -0.12 * v), 'straw_d', jit=0.05)
    for k, (x, m, n) in enumerate(((-0.8, 'grain', 0), (0.0, 'persimmon', 4), (0.8, 'cabbage', 3))):
        b.lathe([(0.12, 0.0), (0.24, 0.1), (0.27, 0.15)], (x, -0.1, 0.78), 'straw_d', seg=8, jit=0.05)
        if n == 0:
            b.ball(0.24, (x, -0.1, 0.9), m, sub=2, scale=(1.0, 1.0, 0.3), jit=0.04)
        else:
            for i in range(n):
                a = i * 2 * math.pi / n
                d = 0.1 if n > 3 else 0.08
                r = 0.06 if n > 3 else 0.11
                b.ball(r, (x + math.cos(a) * d, -0.1 + math.sin(a) * d, 0.98), m, sub=1, scale=(1, 1, 0.85), jit=0.04)
            if n > 3:
                b.ball(0.065, (x, -0.1, 1.06), m, sub=1, jit=0.04)
    onggi(b, 0.6, 0.38, 0.78, 0.55, 2110)
    fin(b, 'nh_stall', smooth=30, shade=(0.8, 1.05), under=0.25, note='장터 좌판(2.4×1.2 · 짚 차양 + 눈 · 곡식 · 감 · 배추 · 옹기)')


stall()


def jar_group():
    b = B()
    rr = random.Random(2201)
    b.box((2.6, 1.5, 0.35), (0, 0, 0.175), 'mortar', jit=0.03)
    face_y(b, rr, -1.3, 1.3, [0.0, 0.34], 0.55, lambda z: -0.75, -1)
    face_y(b, rr, -1.3, 1.3, [0.0, 0.34], 0.55, lambda z: 0.75, 1)
    for s in (-1, 1):
        face_x(b, rr, -0.75, 0.75, [0.0, 0.34], 0.55, s * 1.3, s)
    b.box((2.66, 1.56, 0.04), (0, 0, 0.35), 'stone_top', jit=0.03)
    for k, (x, y, s) in enumerate(((-0.7, 0.28, 1.0), (0.3, 0.3, 1.1), (-0.2, -0.4, 0.7), (0.75, -0.38, 0.6))):
        onggi(b, x, y, 0.37, s, 2210 + k)
    for k, (x, y) in enumerate(((-1.15, -0.55), (1.12, 0.5))):
        snow_lump(b, (x, y, 0.37), 0.22, 2220 + k, sc=(1.4, 1.0, 0.35))
    fin(b, 'nh_jar_group', smooth=30, shade=(0.8, 1.05), under=0.25, note='장독대(돌 단 2.6×1.5 · 옹기 다섯 · 뚜껑 위 눈)')


jar_group()


# ═════════ 12 바깥 진영(둥근 막사 · 깃대 · 횃대) ═════════
def camp_tent():
    b = B()
    R = 2.5
    b.lathe([(R, 0.0), (R, 1.5)], (0, 0, 0), 'felt', seg=12, cap=False, jit=0.06)
    b.lathe([(R + 0.08, 1.45), (1.6, 2.15), (0.5, 2.6), (0.42, 2.66)], (0, 0, 0), 'felt_d', seg=12, cap=False, jit=0.06)
    b.lathe([(0.42, 2.66), (0.3, 2.74), (0.02, 2.75)], (0, 0, 0), 'felt_l', seg=12, cap=False, jit=0.04)
    for z in (0.8,):
        b.lathe([(R + 0.025, z), (R + 0.025, z + 0.06)], (0, 0, 0), 'rope', seg=12, cap=False, jit=0)
    b.lathe([(R + 0.1, 1.47), (R + 0.1, 1.53)], (0, 0, 0), 'rope', seg=12, cap=False, jit=0)

    def snw(v):   # 아래 끝만 들쭉날쭉 — 넓어지면 지붕 비탈(0.71)을 따라 내려가 지붕 위에 붙어 있게
        if v.z > 1.9:
            return v
        a = math.atan2(v.y, v.x)
        rr0 = math.hypot(v.x, v.y)
        dr_ = 0.16 * math.sin(a * 3.0 + 0.7) + 0.08 * math.sin(a * 5.0 + 1.3)
        k = (rr0 + dr_) / rr0
        return Vector((v.x * k, v.y * k, v.z - 0.71 * dr_))
    b.lathe([(2.05, 1.86), (1.4, 2.32), (0.6, 2.62), (0.4, 2.75)], (0, 0, 0), 'snow', seg=12, cap=False, f=snw, jit=0.03)
    b.box((1.1, 0.14, 1.35), (0, -R + 0.02, 0.67), 'wood_d', jit=0.03)   # 문틀
    quad(b, 'dark', [(-0.42, -R - 0.06, 0.04), (0.42, -R - 0.06, 0.04), (0.42, -R - 0.06, 1.24), (-0.42, -R - 0.06, 1.24)], jit=0)
    limb(b, (-0.5, -R - 0.12, 1.3), (0.5, -R - 0.12, 1.3), 0.08, 0.08, 'felt_l', seg=6, hint=(0, 0, 1), jit=0.04)
    for k in range(6):
        a = k * math.pi / 3 + math.pi / 6
        limb(b, (math.cos(a) * (R + 0.08), math.sin(a) * (R + 0.08), 1.5), (math.cos(a) * (R + 1.0), math.sin(a) * (R + 1.0), 0.0), 0.012, 0.012, 'rope', seg=3, jit=0)
        b.box((0.05, 0.05, 0.22), (math.cos(a) * (R + 1.0), math.sin(a) * (R + 1.0), 0.06), 'wood_d', jit=0)
    for k in range(3):
        a = k * 2.2 + 0.8
        snow_lump(b, (math.cos(a) * (R + 0.15), math.sin(a) * (R + 0.15), 0.0), 0.5, 2310 + k, sc=(1.0, 1.8, 0.4))
    fin(b, 'nh_camp_tent', smooth=30, shade=(0.8, 1.05), under=0.25, ao=0.8, ao_lo=0.5, note='둥근 펠트 막사(지름 5 · 높이 2.75 · 앞 문 · 위에 눈)')


camp_tent()

b = B()
rr = random.Random(2401)
b.lathe([(0.08, 0.0), (0.065, 3.5), (0.05, 7.2)], (0, 0, 0), 'wood_d', seg=6, jit=0.03)
b.ball(0.1, (0, 0, 7.27), 'gold', sub=1, jit=0)
b.cone(0.09, 0.03, 0.45, (0, 0, 7.0), 'tassel', seg=6, rot=(math.pi, 0, 0), jit=0)
limb(b, (0.0, 0.0, 6.65), (1.15, 0.0, 6.65), 0.03, 0.03, 'wood_d', seg=4, hint=(0, 0, 1), jit=0)


def bn(u, v):
    x = 0.1 + 1.0 * u
    return (x, 0.13 * math.sin(v * math.pi * 2.2 + u * 1.5) * v, 6.6 - 3.2 * v)


b.grid(2, 8, bn, 'tint_banner', jit=0.03)
pL, pR = Vector(bn(0, 1)), Vector(bn(1, 1))
pM = (pL + pR) / 2
poly(b, 'tint_banner', [tuple(pL), tuple(pM + Vector((0, 0, 0.3))), tuple(pL + Vector((0.05, 0, -0.45)))], tone=0.85, jit=0)
poly(b, 'tint_banner', [tuple(pM + Vector((0, 0, 0.3))), tuple(pR), tuple(pR + Vector((-0.05, 0, -0.45)))], tone=0.85, jit=0)
for i in range(5):
    a = i * 2 * math.pi / 5
    n0 = nf(b)
    b.ball(rr.uniform(0.22, 0.3), (math.cos(a) * 0.3, math.sin(a) * 0.3, 0.08), 'rock', sub=1, scale=(1.2, 1, 0.75), f=wob(0.15, 2402 + i), jit=0.05)
    paint(b, n0, lambda n, p: n.z > 0.55, 'snow')
fin(b, 'nh_banner', smooth=0, shade=(0.82, 1.04), under=0.15, note='긴 깃대(7.2 m · 늘어진 천 tint_banner 1×3.3 · 제비꼬리)')

b = B()
rr = random.Random(2501)
limb(b, (0, 0, -0.1), (0.02, 0, 2.3), 0.06, 0.05, 'wood_d', seg=5, jit=0.04)
b.lathe([(0.1, 2.25), (0.17, 2.36), (0.22, 2.52)], (0.02, 0, 0), 'iron', seg=6, cap=False, jit=0.02)
for k in range(6):
    a = k * math.pi / 3
    limb(b, (0.02 + math.cos(a) * 0.1, math.sin(a) * 0.1, 2.25), (0.02 + math.cos(a) * 0.23, math.sin(a) * 0.23, 2.55), 0.012, 0.012, 'iron', seg=3, jit=0)
b.cone(0.17, 0.15, 0.06, (0.02, 0, 2.36), 'log_d', seg=6, jit=0.03)
tongue(b, (0.02, 0, 2.38), 0.55, 0.15, (0.0, 0.03), 'glow_fire_o', 31, seg=5)
tongue(b, (0.07, -0.05, 2.4), 0.38, 0.1, (0.04, -0.03), 'glow_fire_y', 32, seg=5)
tongue(b, (-0.04, 0.05, 2.4), 0.42, 0.1, (-0.04, 0.02), 'glow_fire_m', 33, seg=5)
for i in range(3):
    a = i * 2 * math.pi / 3 + 0.3
    n0 = nf(b)
    b.ball(rr.uniform(0.17, 0.22), (math.cos(a) * 0.2, math.sin(a) * 0.2, 0.06), 'rock', sub=1, scale=(1.2, 1, 0.75), f=wob(0.15, 2502 + i), jit=0.05)
    paint(b, n0, lambda n, p: n.z > 0.55, 'snow')
glow_full(fin(b, 'nh_torch_post', smooth=0, shade=(0.82, 1.04), under=0.15, note='횃대(2.6 m · 쇠 바구니 위 불꽃 glow)'))


# ═════════ 13 자연(소나무 · 잎 진 나무 · 바위 · 눈 더미) ═════════
def pine(name, seed, H, lean, bow, pads, r0=0.3, note=''):
    """소나무: 굽은 붉은 줄기(아래는 잿빛 갈색) + 가지 + 납작한 잎 판(윗면 = 눈 · 밑면 = 짙은 초록)."""
    b = B()
    rr = random.Random(seed)
    n0 = nf(b)
    P = trunk(b, H * 0.8, r0, 'pine_bark_d', seg=7, lean=lean, bow=bow, rings=[(r0 * 1.35, 0.0), (r0, 0.7), (r0 * 0.85, H * 0.3), (r0 * 0.6, H * 0.55), (r0 * 0.36, H * 0.8)])
    paint(b, n0, lambda n, p: p.z > H * 0.28, 'pine_bark')
    for i, (x, y, z, r, sx) in enumerate(pads):
        st = P(min(z * 0.86, H * 0.76))
        tip = Vector((x, y, z - r * 0.15))
        limb(b, tuple(st), tuple(tip), max(0.08, r0 * 0.45), 0.06, 'pine_bark', seg=4, cap=False, jit=0.04)
        n0 = nf(b)
        blob(b, (x, y, z), r, 'pine' if i % 2 else 'pine_l', sc=(sx, sx * 0.85, 0.36), seed=seed * 7 + i, sub=2, flat=0.25, k=0.16, rot=rr.random() * 6.28)
        paint(b, n0, lambda n, p: n.z > 0.5, 'snow')
        paint(b, n0, lambda n, p: n.z < -0.35, 'pine_d')
    fin(b, name, smooth=40, shade=(0.74, 1.05), under=0.15, note=note)


pine('nh_pine', 2601, 11.0, (0.06, 0.02), (0.6, 0.15), [(1.6, 0.2, 8.2, 1.3, 1.7), (-0.4, 0.4, 10.4, 1.1, 1.8), (-1.4, -0.3, 7.6, 1.0, 1.5), (0.9, -0.6, 9.6, 1.0, 1.5), (2.4, 0.5, 6.6, 0.8, 1.4), (0.0, -0.7, 8.9, 0.85, 1.35)],
     note='소나무(≈11 m · 붉은 줄기 · 잎 판 위 눈)')
pine('nh_pine_b', 2701, 9.5, (-0.1, 0.03), (-0.5, 0.2), [(-1.8, 0.2, 7.0, 1.2, 1.7), (-0.6, -0.3, 8.8, 1.1, 1.6), (0.7, 0.4, 7.6, 0.9, 1.5), (-2.6, -0.5, 5.8, 0.75, 1.4), (0.2, -0.7, 6.3, 0.7, 1.3)], r0=0.26,
     note='소나무 둘째(≈9.5 m · 한쪽으로 기움)')

b = B()
b.cone(0.3, 0.1, 9.4, (0.3, 0, 4.7), 'pine_bark', seg=4, cap=False, rot=(0, 0.06, 0), jit=0.04)
for i, (x, y, z, r, sx) in enumerate(((1.3, 0.1, 8.0, 1.6, 1.6), (-0.4, 0.2, 9.7, 1.3, 1.7), (-1.2, -0.3, 7.2, 1.2, 1.5))):
    n0 = nf(b)
    b.ball(r, (x, y, z), 'pine', sub=1, scale=(sx, sx * 0.85, 0.42), rot=(0, 0, i * 1.1), f=wob(0.12, 2800 + i), jit=0.06)
    paint(b, n0, lambda n, p: n.z > 0.5, 'snow')
    paint(b, n0, lambda n, p: n.z < -0.35, 'pine_d')
fin(b, 'nh_pine_lo', smooth=0, shade=(0.74, 1.05), under=0.15, note='소나무 먼 거리용')


def bare():
    b = B()
    rr = random.Random(2901)
    P = trunk(b, 3.1, 0.22, 'bark', seg=6, lean=(0.03, 0.0), bow=(0.12, 0.05))
    top = P(3.0)
    up = Vector((0, 0, 1))

    def branch(p, d, L, r, depth):
        q = p + d * L
        limb(b, tuple(p), tuple(q), r, r * 0.6, 'bark' if depth < 2 else 'twig_b', seg=(5, 4, 3)[depth], cap=False, jit=0.04)
        if depth < 2 and d.z < 0.92:   # 가지 위에 얹힌 눈
            limb(b, tuple(p + up * r * 0.85 + d * L * 0.08), tuple(q + up * r * 0.5), r * 0.6, r * 0.3, 'snow', seg=3, cap=False, jit=0.03)
        if depth < 2:
            for k in range(2 if depth else 3):
                a = rr.uniform(-1.0, 1.0)
                side = d.cross(up)
                if side.length < 1e-3:
                    side = Vector((1, 0, 0))
                nd = (d + side.normalized() * a * 0.9 + up * rr.uniform(0.2, 0.6)).normalized()
                branch(q, nd, L * rr.uniform(0.55, 0.7), r * 0.58, depth + 1)
    for k in range(3):
        a = k * 2 * math.pi / 3 + rr.uniform(-0.3, 0.3)
        branch(top, Vector((math.cos(a) * 0.7, math.sin(a) * 0.7, 0.72)).normalized(), 2.0, 0.13, 0)
    branch(top, Vector((0.1, 0.05, 1.0)).normalized(), 1.8, 0.12, 1)
    snow_lump(b, tuple(top + Vector((0, 0, 0.05))), 0.2, 2950, sc=(1.0, 1.0, 0.5))
    fin(b, 'nh_bare', smooth=34, shade=(0.74, 1.05), under=0.12, note='잎 진 나무(≈7 m · 가지 위 눈)')


bare()

b = B()
for i, (c, r, sc) in enumerate((((0, 0, 0.35), 0.9, (1.3, 1.0, 0.8)), ((1.05, 0.45, 0.12), 0.5, (1.2, 1.0, 0.8)), ((-0.9, -0.4, 0.05), 0.35, (1.2, 1.0, 0.7)))):
    n0 = nf(b)
    b.ball(r, c, 'rock', sub=2 if i == 0 else 1, scale=sc, rot=(0, 0, i * 1.3), f=wob(0.2, 3000 + i), jit=0.06)
    paint(b, n0, lambda n, p: n.z > 0.5, 'snow')
    paint(b, n0, lambda n, p: n.z < -0.2, 'rock_d')
fin(b, 'nh_rock_snow', smooth=0, shade=(0.8, 1.05), under=0.2, note='눈 덮인 바위(≈2.6 m)')

b = B()


def dr(v):
    a = math.atan2(v.y, v.x)
    q = 1 + 0.18 * mnoise.noise(Vector((math.cos(a) * 1.5, math.sin(a) * 1.5, 0.3)))
    return Vector((v.x * q, v.y * q, v.z * (1 + 0.15 * mnoise.noise(Vector((v.x, v.y, 1.7))))))


b.lathe([(1.0, -0.05), (0.92, 0.12), (0.62, 0.38), (0.3, 0.54), (0.02, 0.6)], (0, 0, 0), 'snow', seg=12, scale=(2.0, 1.2, 1.0), f=dr, jit=0.03)
fin(b, 'nh_drift', smooth=40, shade=(0.88, 1.03), under=0.3, ao=0.4, ao_lo=0.6, note='눈 더미(4 × 2.4 × 0.6)')


# ═════════ 14 사람에 붙이는 것(people.glb 사람 발밑 원점 · 머리 가운데 z 1.66) ═════════
HY = 0.01


def cap_base(b, back=0.0):
    b.lathe([(0.335, 1.78), (0.338, 1.86), (0.326, 1.95), (0.28, 2.02), (0.12, 2.062)], (0, HY, 0), 'hat_black', seg=12, jit=0.02)
    b.lathe([(0.341, 1.78), (0.343, 1.82)], (0, HY, 0), 'hat_sheen', seg=12, cap=False, jit=0)
    b.lathe([(0.25, 1.95), (0.255, 2.06 + back), (0.19, 2.18 + back), (0.08, 2.21 + back)], (0, 0.1, 0), 'hat_black', seg=8, scale=(1, 0.72, 1), jit=0.02)


b = B()
cap_base(b)
for s in (-1, 1):   # 위로 선 날개(소각)
    b.cone(0.085, 0.085, 0.014, (s * 0.12, 0.27, 2.2), 'hat_black', seg=8, rot=(math.pi / 2, 0, 0), scale=(1.0, 1.0, 1.0), f=lambda v: Vector((v.x, v.y * 1.9, v.z)), jit=0)
    b.box((0.03, 0.03, 0.1), (s * 0.12, 0.25, 2.07), 'hat_black', jit=0)
fin(b, 'nh_hat_iksun', smooth=40, shade=(0.9, 1.15), under=0.1, ground=False, ao=0.25, ao_lo=0.6, note='익선관(검정 · 위로 선 날개 둘)')

b = B()
cap_base(b, back=0.04)
for s in (-1, 1):   # 옆으로 뻗은 날개(양각)
    b.cone(0.08, 0.08, 0.012, (s * 0.46, 0.2, 2.02), 'hat_black', seg=8, rot=(math.pi / 2, 0, 0), f=lambda v: Vector((v.x * 2.0, v.y, v.z)), jit=0)
    b.box((0.16, 0.025, 0.025), (s * 0.27, 0.2, 2.02), 'hat_black', jit=0)
fin(b, 'nh_hat_samo', smooth=40, shade=(0.9, 1.15), under=0.1, ground=False, ao=0.25, ao_lo=0.6, note='사모(검정 · 양옆 날개 x ±0.62)')


def robe(name, m, kind, note=''):
    """곤룡포 꼴 겉옷: 어깨(z ≈1.4) → 정강이(z 0.35), 둥근 깃 · 띠 · 보(흉배). 단면은 둥근 네모(사람 몸통 상자 귀가 안 삐져나오게)."""
    b = B()

    def q(a):
        return (abs(math.cos(a)) ** 2.6 + abs(math.sin(a)) ** 2.6) ** (-1 / 2.6)

    def ell(v):
        a = math.atan2(v.y, v.x)
        k = 0.75 + 0.25 * min(1.0, max(0.0, (v.z - 1.36) / 0.1))
        return Vector((v.x * q(a), v.y * q(a) * k, v.z))
    prof = [(0.47, 0.35), (0.455, 0.55), (0.43, 0.78), (0.405, 0.97), (0.4, 1.12), (0.4, 1.25), (0.395, 1.34), (0.35, 1.405), (0.24, 1.445), (0.17, 1.46)]
    b.lathe(prof, (0, 0, 0), m, seg=12, cap=False, f=ell, jit=0.03)
    b.lathe([(0.476, 0.35), (0.468, 0.42)], (0, 0, 0), m, seg=12, cap=False, f=ell, tone=0.82, jit=0)
    b.lathe([(0.275, 1.443), (0.235, 1.462), (0.185, 1.472)], (0, 0, 0), m, seg=12, cap=False, f=ell, tone=0.8, jit=0)   # 둥근 깃
    b.lathe([(0.18, 1.468), (0.172, 1.49)], (0, 0, 0), 'robe_white', seg=12, cap=False, f=ell, jit=0)

    def belt(v):
        v = ell(v)
        return Vector((v.x, v.y, v.z - 0.05 * max(0.0, -v.y / 0.32)))
    b.lathe([(0.425, 0.95), (0.43, 1.01)], (0, 0, 0), 'robe_belt', seg=12, cap=False, f=lambda v: belt(Vector((v.x, v.y * 1.04, v.z))), jit=0)
    for k in range(6):
        a = -math.pi / 2 + (k - 2.5) * 0.42
        x, y = math.cos(a) * 0.437 * q(a), math.sin(a) * 0.437 * 0.78 * q(a)
        ndisc(b, (x, y, 0.98 - 0.05 * max(0.0, -y / 0.32)), (math.cos(a), math.sin(a) / 0.78, 0), 0.033, 4, 'robe_gold' if kind == 'official' else 'jade')
    if kind == 'king':   # 보 넷(가슴 · 등 · 두 어깨): 금빛 둥근 판 + 안쪽 붉은 판
        for c, n, r in (((0, -0.307, 1.13), (0, -1, 0), 0.13), ((0, 0.307, 1.13), (0, 1, 0), 0.13),
                        ((-0.374, 0.0, 1.383), (-0.75, 0, 0.66), 0.095), ((0.374, 0.0, 1.383), (0.75, 0, 0.66), 0.095)):
            nn = Vector(n).normalized()
            ndisc(b, c, nn, r, 10, 'robe_gold')
            ndisc(b, tuple(Vector(c) + nn * 0.006), nn, r * 0.68, 8, m, tone=0.75)
    elif kind == 'official':   # 네모 흉배(학 한 마리를 흰 점과 날개 두 획으로만)
        quad(b, 'robe_gold', [(-0.15, -0.308, 0.97), (0.15, -0.308, 0.97), (0.15, -0.308, 1.27), (-0.15, -0.308, 1.27)], jit=0)
        quad(b, 'badge_d', [(-0.125, -0.313, 0.995), (0.125, -0.313, 0.995), (0.125, -0.313, 1.245), (-0.125, -0.313, 1.245)], jit=0)
        ndisc(b, (0.0, -0.317, 1.14), (0, -1, 0), 0.04, 6, 'robe_white')
        for s in (-1, 1):
            quad(b, 'robe_white', [(s * 0.02, -0.317, 1.15), (s * 0.11, -0.317, 1.19), (s * 0.11, -0.317, 1.21), (s * 0.02, -0.317, 1.17)], jit=0)
    fin(b, name, smooth=40, shade=(0.86, 1.05), under=0.15, ground=False, ao=0.3, ao_lo=0.55, note=note)


robe('nh_robe_king', 'robe_red', 'king', note='곤룡포(붉은 · 금빛 보 넷 · 옥대 · z 0.35~1.47)')
robe('nh_robe_official', 'tint_robe', 'official', note='벼슬아치 단령(tint_robe · 네모 흉배 · 각대)')
robe('nh_robe_blue', 'robe_blue', 'plain', note='푸른 민옷(0x3a5a8a · 금빛 없음)')

b = B()
for k, (m, z, w) in enumerate((('quilt_b', 0.94, 1.0), ('quilt_w', 1.06, 0.96), ('quilt_b', 1.17, 0.9))):
    b.box((0.6 * w, 0.32 * w, 0.13), (0.0, -0.44, z), m, rot=(0.12, 0, 0.05 * (k - 1)), bevel=0.055, jit=0.03)
b.box((0.06, 0.36, 0.38), (0.1, -0.44, 1.05), 'quilt_bd', rot=(0.12, 0, 0), bevel=0.02, jit=0)
b.ball(0.045, (0.1, -0.62, 1.12), 'quilt_bd', sub=1, jit=0)
fin(b, 'nh_quilt', smooth=34, shade=(0.86, 1.04), under=0.15, ground=False, ao=0.25, ao_lo=0.6, note='솜옷 보따리(≈0.6 m · 가슴 앞 y −0.44 · z 0.9~1.25 · 사람 발밑 원점)')


# ═════════ 내보내기 ═════════
NAMES = ['nh_wall', 'nh_wall_lo', 'nh_wall_broken', 'nh_gate', 'nh_gate_door', 'nh_jangdae',
         'nh_palace', 'nh_palace_gate', 'nh_palace_wall', 'nh_granary', 'nh_stable', 'nh_horse',
         'nh_rice', 'nh_rice_pile', 'nh_wood', 'nh_wood_pile', 'nh_wood_pile_s', 'nh_fire', 'nh_flame', 'nh_ember',
         'nh_tent', 'nh_flag', 'nh_flag_low', 'nh_cart_rice', 'nh_cart_wood', 'nh_cart_powder',
         'nh_house_a', 'nh_house_b', 'nh_house_tile', 'nh_house_ruin', 'nh_fence', 'nh_well', 'nh_stall', 'nh_jar_group',
         'nh_camp_tent', 'nh_banner', 'nh_torch_post',
         'nh_pine', 'nh_pine_b', 'nh_pine_lo', 'nh_bare', 'nh_rock_snow', 'nh_drift',
         'nh_hat_iksun', 'nh_hat_samo', 'nh_robe_king', 'nh_robe_official', 'nh_robe_blue', 'nh_quilt']
have = {o.name for o in bpy.context.scene.objects}
print('MISSING', [n for n in NAMES if n not in have], 'EXTRA', [n for n in have if n not in NAMES])
TOT = 0
for n in NAMES:
    s = STATS.get(n)
    if not s:
        continue
    TOT += s['tris']
    print('STAT %-18s tris %5d  x %6.2f..%5.2f  y %6.2f..%5.2f  z %5.2f..%5.2f  %s' % (n, s['tris'], s['x'][0], s['x'][1], s['y'][0], s['y'][1], s['z'][0], s['z'][1], ','.join(s['mats'])))
print('TOTAL TRIS', TOT)
export('namhan.glb')
slim_glb(os.path.join(OUT, 'namhan.glb'), qnorm=True)
GLB = os.path.join(OUT, 'namhan.glb')
print('FILE', GLB, os.path.getsize(GLB), 'bytes')


def glb_names(path):
    """내보낸 glb 를 다시 읽어 노드 이름을 확인한다."""
    import struct
    import json
    d = open(path, 'rb').read()
    L = struct.unpack('<I', d[12:16])[0]
    j = json.loads(d[20:20 + L])
    return [nd.get('name') for nd in j['nodes']], j


_nm, _j = glb_names(GLB)
print('GLB NODES', len(_nm), 'MISSING IN GLB', [n for n in NAMES if n not in _nm], 'MATERIALS', len(_j.get('materials', [])))


# ═════════ 미리보기(-- --preview <폴더>) ═════════
def pv(path, objs, look=None, dist=1.0, elev=28, yaw=0.0, res=(1400, 800), samples=20, layout=True, cols=4, gap=2.0, lens=50):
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
    r = max(ext.x * 1.45, ext.y * 1.2, ext.z * 2.2) * dist + 2.0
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
        'fort': (['nh_wall', 'nh_wall_lo', 'nh_wall_broken', 'nh_gate', 'nh_jangdae'], dict(cols=3, gap=2.0, elev=26)),
        'palace': (['nh_palace', 'nh_palace_gate', 'nh_palace_wall', 'nh_granary', 'nh_stable', 'nh_house_tile'], dict(cols=3, gap=2.0, elev=30)),
        'town': (['nh_house_a', 'nh_house_b', 'nh_house_ruin', 'nh_fence', 'nh_well', 'nh_stall', 'nh_jar_group', 'nh_tent', 'nh_camp_tent'], dict(cols=3, gap=1.5, elev=30)),
        'props': (['nh_rice', 'nh_rice_pile', 'nh_wood', 'nh_wood_pile', 'nh_wood_pile_s', 'nh_fire', 'nh_ember', 'nh_flame', 'nh_horse', 'nh_quilt', 'nh_gate_door'], dict(cols=6, gap=0.6, elev=26)),
        'carts': (['nh_cart_rice', 'nh_cart_wood', 'nh_cart_powder', 'nh_flag', 'nh_flag_low', 'nh_banner', 'nh_torch_post'], dict(cols=7, gap=0.8, elev=18)),
        'nature': (['nh_pine', 'nh_pine_b', 'nh_pine_lo', 'nh_bare', 'nh_rock_snow', 'nh_drift'], dict(cols=6, gap=1.0, elev=14)),
    }
    if '--objs' in ARGV:
        groups['check'] = (ARGV[ARGV.index('--objs') + 1].split(','), dict(cols=int(ARGV[ARGV.index('--cols') + 1]) if '--cols' in ARGV else 4, gap=1.0,
                                                                            elev=float(ARGV[ARGV.index('--elev') + 1]) if '--elev' in ARGV else 24,
                                                                            yaw=float(ARGV[ARGV.index('--yaw') + 1]) if '--yaw' in ARGV else 0.0,
                                                                            dist=float(ARGV[ARGV.index('--dist') + 1]) if '--dist' in ARGV else 1.0))
    only = ARGV[ARGV.index('--only') + 1].split(',') if '--only' in ARGV else list(groups) + ['gatecheck', 'people']
    for gname in only:
        if gname in groups:
            names, kw = groups[gname]
            pv(os.path.join(PREVIEW, gname + '.png'), [O[n] for n in names if n in O], **kw)
    if 'gatecheck' in only:   # 성문 + 문짝 두 짝(하나는 반쯤 열림) + 이웃 성벽 둘 + 무너진 마디 — 이음 확인
        g, dL = O['nh_gate'], O['nh_gate_door']
        dR = dL.copy()
        sc.collection.objects.link(dR)
        dL.location = (-HINGE_X, HINGE_Y, 0)
        dR.location = (HINGE_X, HINGE_Y, 0)
        dR.rotation_euler = (0, 0, math.pi + 0.9)
        w1, w2 = O['nh_wall'], O['nh_wall'].copy()
        sc.collection.objects.link(w2)
        w1.location = (-9.0, 0, 0)
        w2.location = (9.0 + 4.0 - 4.0, 0, 0)
        w3 = O['nh_wall_broken']
        w3.location = (17.0, 0, 0)
        g.location = (0, 0, 0)
        for yaw, tag in ((0.35, 'gatecheck'), (2.7, 'gatecheck_in')):
            pv(os.path.join(PREVIEW, tag + '.png'), [g, dL, dR, w1, w2, w3], layout=False, elev=20, yaw=yaw, dist=0.7, res=(1600, 800))
        dL.location = (0, 0, 0)
        w1.location = (0, 0, 0)
        w3.location = (0, 0, 0)
        bpy.data.objects.remove(dR)
        bpy.data.objects.remove(w2)
    if 'people' in only:   # 관 · 옷을 people.glb 사람에 얹어 자리 확인(내보낸 뒤라 glb 에는 안 들어감)
        before = set(O)
        bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, 'people.glb'))
        imp = [o for o in O if o not in before]
        keep = {'head', 'torso', 'armL', 'armR', 'legL', 'legR'}
        base = [o for o in imp if o.type == 'MESH' and o.name.split('.')[0] in keep]
        for o in imp:
            if o.type == 'MESH':
                o.hide_render = True
        sets = [('nh_hat_iksun', 'nh_robe_king'), ('nh_hat_samo', 'nh_robe_official'), ('nh_hat_iksun', 'nh_robe_blue'), ('nh_quilt',)]
        shown = []
        for i, st in enumerate(sets):
            x = (i - 1.5) * 1.5
            for o in base:
                c = o.copy()
                sc.collection.objects.link(c)
                c.location = c.location + Vector((x, 0, 0))
                c.hide_render = False
                shown.append(c)
            for n in st:
                c = O[n].copy()
                sc.collection.objects.link(c)
                c.location = (x, 0, 0)
                shown.append(c)
        for yaw, tag in ((0.35, 'people'), (2.6, 'people_back')):
            pv(os.path.join(PREVIEW, tag + '.png'), shown, layout=False, elev=10, yaw=yaw, dist=0.9, look=(0, 0, 1.25), res=(1500, 800), lens=60)
