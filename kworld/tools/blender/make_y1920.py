"""독립군의 1920년 — 채우기 1(2026-12-08): 뒤에 코드 도형(상자 · 원기둥 · 공 · 평면)으로 쌓았던 것들을 블렌더 모델로 — y1920.glb
그림체는 bongo.glb · gando.glb 와 같다(또렷한 저폴리 + 꼭짓점 색 음영 + 구운 구석 그늘). 도구는 make_y1920_tools.py(make_gando.py 의 것 그대로).

무엇이 들었나(놀이의 자리 · 크기 · 돌림 중심은 예전 코드 도형에 맞췄다 — 놀이는 그대로, 보이는 것만):
  신호     y_sigcloth(천 1.1×0.75 · 원점 = 천 가운데 · tint_cloth) · y_sigstick(천을 맨 막대) · y_knot(나무에 묶은 붉은 천 0.5×0.9 · tint_flag) ·
           y_flag_pole(긴 장대 3.4 m · 원점 = 가운데) · y_mark_pole(눈길 표시 막대 1.9 m · tint_flag) · y_cut_mark(자작나무 칼자국)
  3막      y_map_stump(회의 자리 그루터기 + 종이 지도) · y_mound_fire(불씨 덮은 흙 r 1.3) · y_heap(파낸 흙더미 r 1.1) · y_pit_floor · y_pit_rim(빈 구덩이)
  5막      y_bell_frame(종 틀 · 눈) · y_bell(쇠북 · 원점 = 매단 곳) · y_frost_cap(모자 위 서리) · y_snow_drift(매끈한 눈 둔덕) · y_stub_snow(눈 쓴 그루터기) · y_sled(짐 실은 발구)
  자리 둘   y_tub(함지박) · y_tub_rice(밥 · 원점 = 밥 바닥) · y_salt_bowl(소금물 자배기) · y_basket_wide(광주리) · y_riceball(주먹밥) · y_water_jar(물동이) ·
           y_hand_basket(감자 · 짚신 바구니) · y_shoes_bundle(짚신 다섯 켤레) · y_wash_post · y_wash_line · y_wash_cloth(빨랫줄의 옷 · tint_cloth) ·
           y_sack_back(등에 진 자루) · y_gate_post · y_gate_bar(검문 차단목 14.4 m · 원점 = 돌림 축) · y_coat_bundle(겨울옷 묶음 · tint_cloth)
  어귀     y_jangseung_a · y_jangseung_b(장승 한 쌍 · 글자 없음)
  겨울 눈   y_snow_house · _house_b · _house_c · _school · _shed · _stack · _jars · _firewood · _well · _cart · _rock_a · _rock_b · _rock_c · _bush · _bush_b · _log · _cliff ·
           _birch · _birch_b · _larch · _oak · _pine · _birch_lo · _larch_lo · _oak_lo · _pine_lo(겨울 숲의 나무 잎 덩이 위 눈)
           — bongo.glb 의 그 모델을 읽어 「위를 보는 면」 위에 눈 겹을 얹은 것(같은 자리 · 같은 크기 · 같은 돌림으로 겹쳐 놓으면 꼭 맞는다).

좌표: 블렌더 z 위 · 앞 = -y · 미터(three 에서 y 위 · 앞 = +z). 따로 적지 않은 것은 원점 = 바닥 가운데.
재질 이름이 약속: tint_cloth(천 색) · tint_flag(붉은 천) 은 장면이 색을 정한다.
실행: blender -b --python kworld/tools/blender/make_y1920.py            → kworld/scene/assets/y1920.glb
      blender -b --python kworld/tools/blender/make_y1920.py -- --preview <폴더>   → 묶음별 미리보기 그림"""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_y1920_tools import *   # noqa: F401,F403 — kw_lib(B · mat · reset · export · OUT …) + 도구

ARGV = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
PREVIEW = ARGV[ARGV.index('--preview') + 1] if '--preview' in ARGV else None

# ═════════ 0 bongo.glb 에서 눈을 얹을 모델의 면을 읽어 둔다(읽고 나서 판을 비운다) ═════════
SNOW_SRC = ['bo_house', 'bo_house_b', 'bo_house_c', 'bo_school', 'bo_shed', 'bo_stack', 'bo_jars', 'bo_firewood', 'bo_well', 'bo_cart', 'bo_rock_a', 'bo_rock_b', 'bo_rock_c', 'bo_bush', 'bo_bush_b', 'bo_log', 'bo_cliff',
            'bo_birch', 'bo_birch_b', 'bo_birch_lo', 'bo_larch', 'bo_larch_lo', 'bo_oak', 'bo_oak_lo', 'bo_pine', 'bo_pine_lo']
SRC = {}
reset()
try:
    bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, 'bongo.glb'))
    for o in bpy.context.scene.objects:
        if o.type != 'MESH' or o.name not in SNOW_SRC:
            continue
        me = o.data
        SRC[o.name] = [([tuple(me.vertices[i].co) for i in p.vertices], me.materials[p.material_index].name.split('.')[0], tuple(p.normal)) for p in me.polygons]
    print('SNOW SRC', {k: len(v) for k, v in SRC.items()})
except Exception as e:   # bongo.glb 가 없으면 눈 겹만 빠진다
    print('SNOW SRC FAIL', e)

reset()
PAL = [
    ('wood', 0x8e6844), ('wood_d', 0x5e422a), ('wood_l', 0xbc9c6c), ('log', 0x7c5e42), ('log_d', 0x5a4430), ('log_end', 0xd6b680),
    ('bark', 0x5c4838), ('bark_d', 0x433428), ('birch_w', 0xe8e2d2), ('blaze', 0xfff0cc), ('pole_w', 0xd8c8a0), ('band_d', 0x3a3430),
    ('straw', 0xdcb86e), ('straw_d', 0xb29050), ('straw_l', 0xe8cc8a), ('rope', 0xb69862), ('sack', 0xd8c79c), ('sack_d', 0xb8a476),
    ('rice', 0xfaf8f2), ('rice_s', 0xe9e3d2), ('potato', 0xc9a86c), ('potato_d', 0xa8864e),
    ('snow', 0xf5f8fa), ('snow_s', 0xdde6ee), ('soil', 0x8a6a4a), ('soil_d', 0x6a5038), ('soil_l', 0xa08060), ('soil_fill', 0x8a6a3e), ('ash', 0x6e6660),
    ('stone', 0xa6a298), ('stone_d', 0x807c74), ('bronze', 0x8a6a3a), ('bronze_d', 0x5e4826), ('bronze_l', 0xb08c50), ('iron', 0x3c3c40),
    ('jar', 0x8a5a3a), ('jar_d', 0x6a4028), ('jar_l', 0xa87650), ('clay_g', 0x86888a), ('clay_gd', 0x66686c), ('water', 0x7ab8e8), ('gourd', 0xd9c27c),
    ('paper', 0xe8d8b0), ('paper_d', 0xc8b68a), ('ink_bl', 0x3a6aa0), ('ink_br', 0x6a4a2a), ('ink_red', 0xc03020),
    ('jang', 0x8a6a48), ('jang_d', 0x5a3e26), ('jang_l', 0xa8855c), ('paint_w', 0xf0e6d0), ('paint_d', 0x2a1a10), ('paint_r', 0xc03a2a), ('hat', 0x2a2420),
    ('quilt', 0x7a6a8a), ('quilt_d', 0x5a4e6a), ('cloth_g', 0xcfccc2), ('cloth_n', 0x58729e),
    ('tint_cloth', 0xf4f2ec), ('tint_flag', 0xc8402e)]
for _n, _c in PAL:
    mat(_n, _c)

rnd = random.Random(1920)


def ring_paint(b, n0, seg, m, every=2, off=0):
    """돌려 만든 조각의 세로 줄을 하나 걸러 다른 재질로(엮은 바구니 · 통의 널)."""
    paint(b, n0, lambda n, c: int((math.atan2(c.y, c.x) + math.pi) / (2 * math.pi / seg) + off) % every == 0 and abs(n.z) < 0.8, m)


def clods(b, n, r0, r1, seed, mats=('soil', 'soil_l', 'soil_d'), size=(0.08, 0.17), z=0.0, sq=0.6):
    rr = random.Random(seed)
    for i in range(n):
        a = rr.random() * 6.283
        d = rr.uniform(r0, r1)
        s = rr.uniform(*size)
        b.ball(s, (math.cos(a) * d, math.sin(a) * d, z + s * sq * 0.5), mats[i % len(mats)], sub=1, scale=(1.2, 1.0, sq), rot=(0, 0, a), f=wob(0.16, seed + i), jit=0.06)


def stones(b, c, n, r, seed, size=(0.07, 0.13), m=('stone', 'stone_d')):
    rr = random.Random(seed)
    for i in range(n):
        a = i * 6.283 / n + rr.uniform(-0.3, 0.3)
        s = rr.uniform(*size)
        b.ball(s, (c[0] + math.cos(a) * r, c[1] + math.sin(a) * r, c[2] + s * 0.4), m[i % len(m)], sub=1, scale=(1.25, 1.0, 0.7), rot=(0, 0, a), f=wob(0.14, seed + i), jit=0.05)


def jipsin(b, c, rz=0.0, k=1.0, tilt=0.0, m='straw'):
    """짚신 한 짝: 길쭉한 바닥 + 앞코 + 뒤축 고리. 길이 ≈ 0.27k, 앞 = +y(돌리기 전)."""
    v0 = nvt(b)
    b.ball(1.0, (0, 0, 0.018 * k), m, sub=1, scale=(0.05 * k, 0.135 * k, 0.018 * k), f=lambda v: Vector((v.x * (1.0 + 0.25 * v.y), v.y, v.z)), jit=0.05)
    b.ball(1.0, (0, 0.085 * k, 0.04 * k), 'straw_l', sub=1, scale=(0.046 * k, 0.05 * k, 0.03 * k), f=lambda v: Vector((v.x, v.y, max(v.z, -0.3))), jit=0.04)
    for s in (-1, 1):
        limb(b, (s * 0.04 * k, -0.02 * k, 0.03 * k), (s * 0.034 * k, -0.115 * k, 0.07 * k), 0.008 * k, 0.008 * k, 'straw_d', seg=3, jit=0)
    limb(b, (-0.034 * k, -0.115 * k, 0.07 * k), (0.034 * k, -0.115 * k, 0.07 * k), 0.009 * k, 0.009 * k, 'straw_d', seg=3, hint=(0, 0, 1), jit=0)
    xform(b, v0, Matrix.Translation(Vector(c)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'Y'))


# ═════════ 1 신호(천 · 막대 · 매듭 · 표시) ═════════
b = B()


def clothf(u, v):
    x = -0.55 + 1.1 * u
    z = -0.375 + 0.75 * v - 0.05 * u * u * (1 - v)
    y = 0.07 * math.sin(u * 6.0 + v * 1.3) * (0.2 + 0.8 * u) + 0.02 * math.sin(v * 5 + u * 3)
    return (x, y, z)
b.grid(9, 5, clothf, 'tint_cloth', jit=0.03)
fin(b, 'y_sigcloth', smooth=50, shade=(0.9, 1.04), under=0.0, ao=0.2, ao_lo=0.75, ground=False, note='신호 천(1.1×0.75 · 원점 = 천 가운데 · 바람에 물결 · tint_cloth)')

b = B()
limb(b, (-0.6, 0.0, -1.5), (-0.585, 0.0, 0.47), 0.024, 0.017, 'wood_d', seg=5, jit=0.05)
for z in (0.34, -0.34):
    b.ball(0.034, (-0.575, 0.0, z), 'rope', sub=1, jit=0)
    limb(b, (-0.575, -0.03, z), (-0.56, -0.05, z - 0.1), 0.008, 0.006, 'rope', seg=3, jit=0)
fin(b, 'y_sigstick', smooth=30, shade=(0.85, 1.04), ground=False, note='신호 천을 맨 막대(천 왼쪽 끝 x = -0.59 · 아래로 1.5)')

b = B()
b.ball(0.07, (0.0, -0.02, 0.37), 'tint_flag', sub=1, scale=(1.3, 0.9, 0.85), jit=0.05)   # 매듭
for s_, L, ph, w in ((-1, 0.8, 0.0, 0.13), (1, 0.56, 1.3, 0.11)):   # 한데 늘어진 두 가닥(하나는 길고 하나는 짧다)
    def tail(u, v, s_=s_, L=L, ph=ph, w=w):
        return (s_ * 0.035 + 0.05 * math.sin(u * 3.2 + ph) * u + (v - 0.5) * w * (1 - 0.3 * u), -0.03 - s_ * 0.012 + 0.05 * math.sin(u * 5 + ph) * u, 0.35 - L * u)
    b.grid(6, 1, tail, 'tint_flag', tone=1.0 if s_ < 0 else 0.92, jit=0.05)
for s_ in (-1, 1):   # 고 둘
    hp_ = [(s_ * 0.03, -0.02, 0.38), (s_ * 0.15, -0.03, 0.46), (s_ * 0.22, -0.02, 0.39), (s_ * 0.12, -0.02, 0.33), (s_ * 0.03, -0.02, 0.36)]
    for p0, p1 in zip(hp_, hp_[1:]):
        obox(b, p0, p1, 0.012, 0.07, 'tint_flag', hint=(0, 1, 0), jit=0.04)
limb(b, (0.0, 0.0, 0.38), (0.0, 0.24, 0.42), 0.03, 0.028, 'tint_flag', seg=5, jit=0.03)   # 줄기 쪽으로 감아 맨 끈
fin(b, 'y_knot', smooth=40, shade=(0.88, 1.04), under=0.0, ao=0.2, ao_lo=0.65, ground=False, note='나무에 묶은 천(0.5×0.9 · 매듭 + 두 가닥 · 원점 = 가운데 · tint_flag)')

b = B()
limb(b, (0.0, 0.0, -1.7), (0.012, 0.0, 0.0), 0.04, 0.036, 'wood_d', seg=6, jit=0.05)
limb(b, (0.012, 0.0, 0.0), (0.0, 0.0, 1.7), 0.036, 0.03, 'wood_d', seg=6, jit=0.05)
for z in (1.52, 0.84):
    b.lathe([(0.046, z), (0.046, z + 0.045)], (0, 0, 0), 'rope', seg=6, cap=False, jit=0)
fin(b, 'y_flag_pole', smooth=30, shade=(0.85, 1.04), ground=False, note='긴 장대(3.4 m · 원점 = 가운데)')

b = B()
limb(b, (0.0, 0.0, -0.15), (0.03, 0.01, 0.95), 0.045, 0.036, 'wood_d', seg=5, jit=0.06)
limb(b, (0.03, 0.01, 0.95), (0.0, 0.0, 1.9), 0.036, 0.026, 'wood_d', seg=5, jit=0.06)
b.ball(0.045, (0.01, -0.01, 1.74), 'tint_flag', sub=1, jit=0.03)
b.grid(5, 2, lambda u, v: (0.02 + 0.6 * u, 0.05 * math.sin(u * 5.5) * u, 1.53 + 0.34 * v - 0.07 * u * u), 'tint_flag', jit=0.04)
fin(b, 'y_mark_pole', smooth=40, shade=(0.88, 1.04), under=0.0, ao=0.25, ao_lo=0.7, note='눈길 표시 막대(1.9 m · 붉은 천 0.6×0.34 · tint_flag)')

# 칼자국: 원점에서 뒤로(+y) 0.4 떨어진 줄기(반지름 ≈0.15) 겉에 붙는다 — 예전 평면의 자리를 그대로 쓰려고
b = B()
RT, YC = 0.158, 0.4


def blaze(u, v):
    a = -0.85 + 1.7 * u
    k = 1 - 0.55 * abs(2 * v - 1) ** 2.2   # 위아래가 좁은 버들잎 꼴
    return (RT * math.sin(a * k), YC - RT * math.cos(a * k), -0.27 + 0.54 * v)
n1 = nf(b)
b.grid(4, 6, blaze, 'blaze', jit=0.03)
paint(b, n1, lambda n, c: abs(c.x) < 0.02 and abs(c.z) < 0.2, 'log_end')
for s in (-1, 1):   # 말려 올라간 껍질
    b.grid(1, 4, lambda u, v, s=s: (s * (RT * math.sin(0.85 * (1 - 0.55 * abs(2 * v - 1) ** 2.2)) + 0.012 + 0.03 * u), YC - RT * math.cos(0.8) - 0.03 * u - 0.012, -0.24 + 0.48 * v), 'birch_w', jit=0.04)
b.box((0.16, 0.012, 0.012), (0.0, YC - RT - 0.004, 0.05), 'bark_d', rot=(0, 0.5, 0), jit=0)
b.box((0.13, 0.012, 0.012), (0.01, YC - RT - 0.004, -0.06), 'bark_d', rot=(0, 0.42, 0), jit=0)
fin(b, 'y_cut_mark', smooth=50, shade=(0.94, 1.03), under=0.0, ao=0.12, ao_lo=0.8, ground=False, note='칼자국(0.27×0.54 · 줄기 가운데 = 원점 뒤 0.4 · 앞 = -y)')


# ═════════ 2 3막 — 회의 자리 그루터기 지도 · 흙더미 · 구덩이 ═════════
b = B()
n1 = nf(b)
b.lathe([(0.52, -0.75), (0.58, -0.1), (0.62, 0.0), (0.5, 0.1), (0.45, 0.32), (0.43, 0.56), (0.41, 0.6)], (0, 0, 0), 'bark', seg=11, f=wob(0.06, 32), jit=0.07)
paint(b, n1, lambda n, c: n.z > 0.7 and c.z > 0.5, 'log_end')
for i in range(5):
    a = i * 1.257 + 0.3
    limb(b, (math.cos(a) * 0.4, math.sin(a) * 0.4, 0.2), (math.cos(a) * 1.0, math.sin(a) * 1.0, -0.22), 0.14, 0.05, 'bark_d', seg=5, jit=0.06)
for r in (0.14, 0.27):   # 나이테
    b.lathe([(r, 0.603), (r + 0.012, 0.603)], (0, 0, 0), 'wood_l' if r < 0.2 else 'wood', seg=11, cap=False, jit=0)
v0 = nvt(b)
PZ = 0.618


def P(cx, cy, lift=0.0):
    """지도 그림 좌표(128×96) → 종이 위 점(가장자리는 그루터기 밖으로 살짝 처진다)."""
    x = cx / 128.0 - 0.5
    y = (0.5 - cy / 96.0) * 0.75
    r = math.hypot(x, y)
    return Vector((x, y, PZ + lift - 0.55 * max(0.0, r - 0.4) ** 1.5))
n1 = nf(b)
b.grid(8, 6, lambda u, v: tuple(P(u * 128, (1 - v) * 96)), 'paper', jit=0.03)
paint(b, n1, lambda n, c: abs(c.x) > 0.47 or abs(c.y) > 0.345, 'paper_d')
river = [(10, 80), (28, 71), (46, 66), (62, 66), (80, 60), (98, 44), (118, 20)]
ribbon(b, [P(x, y, 0.004) for x, y in river], [Vector((0, 0, 1))] * len(river), 0.024, 'ink_bl', lift=0.0, jit=0)
for cx, cy in ((30, 30), (60, 22), (90, 50)):   # 산 셋
    t = bmesh.new()
    t.faces.new([t.verts.new(P(cx - 10, cy + 8, 0.004)), t.verts.new(P(cx + 10, cy + 8, 0.004)), t.verts.new(P(cx, cy - 8, 0.004))])
    b._take(t, 'ink_br', jit=0)
b.lathe([(0.04, 0.0), (0.04, 0.006)], tuple(P(100, 70, 0.002)), 'ink_red', seg=8, jit=0)
for p0, p1 in (((3, 3), (125, 3)), ((125, 3), (125, 93)), ((125, 93), (3, 93)), ((3, 93), (3, 3))):
    mid = ((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2)
    ribbon(b, [P(*p0, 0.003), P(*mid, 0.003), P(*p1, 0.003)], [Vector((0, 0, 1))] * 3, 0.014, 'ink_br', lift=0.0, jit=0)
for cx, cy, s in ((14, 16, 0.05), (112, 84, 0.045)):   # 눌러 둔 돌
    b.ball(s, tuple(P(cx, cy, s * 0.5)), 'stone', sub=1, scale=(1.3, 1.0, 0.7), f=wob(0.12, int(cx)), jit=0.05)
xform(b, v0, Matrix.Rotation(0.3, 4, 'Z'))
fin(b, 'y_map_stump', smooth=40, shade=(0.74, 1.05), note='회의 자리 그루터기(높이 0.6 · 땅속 0.75) + 종이 지도 1.0×0.75(강 · 산 셋 · 붉은 점)')


def mound(name, R, seed, note):
    b = B()
    tab = {}
    rr = random.Random(seed)

    def f(v):
        key = (round(v.x, 3), round(v.y, 3), round(v.z, 3))
        if key not in tab:
            tab[key] = 1 + (rr.random() - 0.5) * 0.16
        v = v * tab[key]
        v.z = max(v.z, -0.12 * R)
        return v
    n1 = nf(b)
    b.ball(R, (0, 0, 0), 'soil', sub=3, f=f, jit=0.08)
    paint(b, n1, lambda n, c: n.z > 0.82, 'soil_l')
    paint(b, n1, lambda n, c: n.z < 0.3 and c.z < 0.3 * R, 'soil_d')
    for i in range(9):   # 겉에 붙은 흙덩이
        a = rr.random() * 6.283
        e = rr.uniform(0.25, 1.2)
        s = rr.uniform(0.07, 0.13) * R
        p = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * R * 0.97
        b.ball(s, tuple(p), ('soil_l', 'soil_d', 'soil')[i % 3], sub=1, scale=(1.2, 1.0, 0.8), f=wob(0.15, seed + i), jit=0.06)
    fin(b, name, smooth=50, shade=(0.78, 1.05), under=0.1, ao=0.5, ao_lo=0.55, note=note)
mound('y_mound_fire', 1.3, 201, '불씨를 덮은 흙(반지름 1.3 반공 — 장면이 높이를 0.32 로 눌러 쓴다)')
mound('y_heap', 1.1, 207, '파낸 흙더미(반지름 1.1 반공 — 장면이 (1.2, 0.5, 1) 로 눌러 쓴다)')

b = B()
pts = [(1.35 * (1 + 0.06 * math.sin(i * 2.3)) * math.cos(i * 6.283 / 18), 1.35 * (1 + 0.06 * math.sin(i * 2.3)) * math.sin(i * 6.283 / 18)) for i in range(18)]
t = bmesh.new()
c0 = t.verts.new((0, 0, 0))
ri = [t.verts.new((x * 0.55, y * 0.55, 0)) for x, y in pts]
ro = [t.verts.new((x, y, 0)) for x, y in pts]
for i in range(18):
    j = (i + 1) % 18
    t.faces.new((c0, ri[i], ri[j]))
    t.faces.new((ri[i], ro[i], ro[j], ri[j]))
n1 = nf(b)
b._take(t, 'soil_fill', jit=0.05)
paint(b, n1, lambda n, c: math.hypot(c.x, c.y) < 0.5, 'soil')
fin(b, 'y_pit_floor', smooth=0, shade=(1.0, 1.0), under=0.0, ao=0.1, ao_lo=1.0, ground=False, note='구덩이 바닥(반지름 1.35 판 — 장면이 어둡게 곱해 「빈 구멍」으로 쓰다가, 메우면 제 흙빛으로)')

b = B()
n1 = nf(b)
b.lathe([(1.2, 0.0), (1.3, 0.1), (1.48, 0.12), (1.72, 0.0)], (0, 0, 0), 'soil', seg=18, cap=False, f=wob(0.05, 221), jit=0.08)
paint(b, n1, lambda n, c: math.hypot(c.x, c.y) < 1.3, 'soil_d')
clods(b, 16, 1.28, 1.62, 223, size=(0.09, 0.2), z=0.04)
fin(b, 'y_pit_rim', smooth=40, shade=(0.8, 1.05), ao=0.4, note='구덩이 둘레 흙(파낸 가장자리 · 반지름 1.2~1.7)')


# ═════════ 3 5막 — 종 · 서리 · 눈 둔덕 · 그루터기 · 발구 ═════════
b = B()
for s in (-1, 1):
    x = s * 0.75
    n1 = nf(b)
    b.lathe([(0.125, -0.35), (0.115, 0.0), (0.1, 1.4), (0.09, 2.6), (0.085, 2.72)], (x, 0, 0), 'log', seg=7, f=wob(0.035, 300 + s), jit=0.06)
    paint(b, n1, lambda n, c: n.z > 0.8, 'log_end')
    for t in (-1, 1):   # 앞뒤 버팀목
        limb(b, (x, t * 0.62, -0.1), (x, t * 0.07, 1.05), 0.055, 0.045, 'log_d', seg=5, jit=0.05)
    stones(b, (x, 0, 0), 4, 0.2, 310 + s)
    b.ball(0.3, (x + s * 0.05, 0.0, -0.06), 'snow', sub=2, scale=(1.3, 1.5, 0.42), f=wob(0.08, 320 + s), jit=0.03)
    b.ball(0.1, (x, 0.0, 2.74), 'snow', sub=1, scale=(1.1, 1.1, 0.55), jit=0.03)
    for p0, p1 in (((x - 0.1, -0.1, 2.72), (x + 0.1, 0.1, 2.6)), ((x - 0.1, 0.1, 2.72), (x + 0.1, -0.1, 2.6))):   # 가로대를 동여맨 새끼
        limb(b, p0, p1, 0.014, 0.014, 'rope', seg=3, jit=0)
n1 = nf(b)
limb(b, (-1.0, 0.0, 2.66), (1.0, 0.0, 2.665), 0.085, 0.078, 'log', seg=7, hint=(0, 0, 1), jit=0.06)
paint(b, n1, lambda n, c: abs(n.x) > 0.9, 'log_end')
b.ball(1.0, (0.0, 0.0, 2.745), 'snow', sub=2, scale=(0.62, 0.115, 0.07), f=lambda v: Vector((v.x * (1 + 0.1 * math.sin(v.x * 9)), v.y, max(v.z, -0.25) * (1 + 0.3 * math.sin(v.x * 7 + 1)))), jit=0.03)
limb(b, (0.0, 0.0, 2.56), (0.0, 0.0, 2.68), 0.022, 0.022, 'iron', seg=5, jit=0)
fin(b, 'y_bell_frame', smooth=40, shade=(0.76, 1.05), note='종 틀(기둥 둘 x ±0.75 · 가로대 높이 2.66 · 눈 · 버팀목 · 종 매단 곳 = (0, 0, 2.6))')

b = B()
limb(b, (0.0, 0.0, 0.03), (0.0, 0.0, -0.1), 0.024, 0.024, 'iron', seg=5, jit=0)
b.lathe([(0.03, -0.085), (0.12, -0.1), (0.18, -0.15), (0.205, -0.28), (0.235, -0.47), (0.295, -0.6), (0.345, -0.645), (0.33, -0.655)], (0, 0, 0), 'bronze', seg=12, cap=False, jit=0.05)
b.lathe([(0.31, -0.65), (0.27, -0.59), (0.21, -0.46), (0.18, -0.28), (0.13, -0.15)], (0, 0, 0), 'bronze_d', seg=12, cap=False, jit=0.03)
for z, r in ((-0.3, 0.212), (-0.56, 0.277)):   # 띠
    b.lathe([(r, z), (r + 0.012, z - 0.012), (r + 0.006, z - 0.03)], (0, 0, 0), 'bronze_l', seg=12, cap=False, jit=0)
limb(b, (0.0, 0.0, -0.13), (0.0, 0.0, -0.57), 0.011, 0.011, 'iron', seg=4, jit=0)
b.ball(0.05, (0.0, 0.0, -0.6), 'iron', sub=1, jit=0)
limb(b, (0.0, 0.0, -0.64), (0.02, -0.02, -1.22), 0.012, 0.012, 'rope', seg=4, jit=0)
b.ball(0.032, (0.02, -0.02, -1.25), 'rope', sub=1, jit=0)
fin(b, 'y_bell', smooth=50, shade=(0.8, 1.06), under=0.1, ao=0.3, ao_lo=0.5, ground=False, note='쇠북(원점 = 매단 곳 · 몸 -0.09~-0.65 · 아가리 반지름 0.345 · 치는 줄 -1.25 까지)')

b = B()
b.ball(0.21, (0, 0, 0), 'snow', sub=2, f=wob(0.1, 351), jit=0.04)
fin(b, 'y_frost_cap', smooth=50, shade=(0.93, 1.03), under=0.0, ao=0.1, ao_lo=0.85, ground=False, note='모자 위 서리(반지름 0.21 덩이 — 장면이 납작하게 눌러 쓴다)')

b = B()
tabd = {}
rrd = random.Random(361)


def drift(v):
    key = (round(v.x, 3), round(v.y, 3), round(v.z, 3))
    if key not in tabd:
        tabd[key] = 1 + (rrd.random() - 0.5) * 0.04
    v = v * tabd[key]
    v.z = max(v.z, 0.0)
    r = math.hypot(v.x, v.y)
    if r > 0.86:   # 가장자리가 땅으로 얇게 퍼진다
        k = 1 + (r - 0.86) * 0.9
        v.x *= k
        v.y *= k
    return v
n1 = nf(b)
b.ball(1.0, (0, 0, 0), 'snow', sub=3, scale=(3.0, 2.65, 0.75), f=drift, jit=0.02)
paint(b, n1, lambda n, c: n.z < 0.45, 'snow_s')
fin(b, 'y_snow_drift', smooth=70, shade=(0.93, 1.03), under=0.0, ao=0.6, ao_lo=0.8, note='매끈한 눈 둔덕(6.8×6.0 · 높이 0.75 · 원점 = 바닥 가운데)')

b = B()
n1 = nf(b)
b.lathe([(0.2, -0.3), (0.17, 0.0), (0.145, 0.4), (0.13, 0.66), (0.11, 0.7)], (0, 0, 0), 'bark', seg=7, f=wob(0.06, 371), jit=0.07)
paint(b, n1, lambda n, c: n.z > 0.7, 'log_end')
for i in range(3):   # 부러진 결
    a = i * 2.1 + 0.4
    b.cone(0.045, 0.004, 0.2, (math.cos(a) * 0.07, math.sin(a) * 0.07, 0.76), 'wood_l', seg=4, jit=0.05)
limb(b, (0.1, 0.0, 0.3), (0.34, 0.06, 0.5), 0.035, 0.015, 'bark_d', seg=4, jit=0.05)   # 남은 가지
b.ball(0.15, (-0.02, 0.02, 0.72), 'snow', sub=2, scale=(1.15, 1.1, 0.5), f=wob(0.08, 373), jit=0.03)
b.ball(0.34, (0.03, 0.0, -0.05), 'snow', sub=2, scale=(1.2, 1.1, 0.4), f=wob(0.08, 375), jit=0.03)
fin(b, 'y_stub_snow', smooth=40, shade=(0.78, 1.05), note='눈 쓴 부러진 그루터기(높이 0.8 · 땅속 0.3)')

# 발구(눈길 썰매): 날 둘 + 가로대 + 짐(자루 · 누비 말이 · 상자 · 새끼)
b = B()
for s in (-1, 1):
    x = s * 0.36
    pts = [(x, 0.95, 0.05), (x, 0.3, 0.045), (x, -0.5, 0.045), (x, -0.85, 0.1), (x, -1.08, 0.24), (x, -1.2, 0.42)]
    for p0, p1 in zip(pts, pts[1:]):
        obox(b, p0, p1, 0.07, 0.09, 'wood', hint=(1, 0, 0), jit=0.05)
    for y in (0.7, 0.05, -0.55):   # 날 위 짧은 기둥
        b.box((0.06, 0.06, 0.2), (x, y, 0.19), 'wood_d', jit=0.05)
    limb(b, (x, 0.9, 0.3), (x, -0.75, 0.3), 0.035, 0.035, 'log', seg=5, jit=0.05)   # 긴 살대
for y in (0.7, 0.05, -0.55):
    limb(b, (-0.46, y, 0.3), (0.46, y, 0.3), 0.035, 0.035, 'log_d', seg=5, hint=(0, 0, 1), jit=0.05)
for i in range(5):   # 바닥 널
    b.box((0.13, 1.55, 0.025), (-0.3 + i * 0.15, 0.08, 0.345), 'wood_l' if i % 2 else 'wood', jit=0.06)
rrs = random.Random(381)
for i, (x, y, z, rz) in enumerate(((-0.16, 0.45, 0.52, 0.2), (0.17, 0.4, 0.52, -0.15), (0.0, 0.42, 0.78, 1.5))):   # 자루 셋
    b.ball(1.0, (x, y, z), 'sack' if i != 1 else 'sack_d', sub=2, scale=(0.2, 0.3, 0.16), rot=(0, 0, rz), f=wob(0.07, 383 + i), jit=0.05)
v0 = nvt(b)   # 누비 이불 말이
b.lathe([(0.02, -0.36), (0.15, -0.34), (0.16, 0.0), (0.15, 0.34), (0.02, 0.36)], (0, 0, 0), 'quilt', seg=9, f=wob(0.04, 389), jit=0.05)
for z in (-0.2, 0.2):
    b.lathe([(0.165, z - 0.015), (0.165, z + 0.015)], (0, 0, 0), 'rope', seg=9, cap=False, jit=0)
xform(b, v0, Matrix.Translation((0.0, -0.32, 0.52)) @ Matrix.Rotation(math.pi / 2, 4, 'Y'))
b.box((0.42, 0.3, 0.24), (0.0, -0.02, 0.48), 'wood_d', bevel=0.015, jit=0.06)   # 궤짝
b.box((0.44, 0.32, 0.03), (0.0, -0.02, 0.61), 'wood', jit=0.05)
for y in (0.42, -0.3):   # 짐을 동여맨 새끼
    for p0, p1 in (((-0.4, y, 0.33), (-0.3, y, 0.66)), ((-0.3, y, 0.66), (0.0, y, 0.8 if y > 0 else 0.7)), ((0.0, y, 0.8 if y > 0 else 0.7), (0.3, y, 0.66)), ((0.3, y, 0.66), (0.4, y, 0.33))):
        limb(b, p0, p1, 0.013, 0.013, 'rope', seg=3, jit=0)
for s in (-1, 1):   # 끄는 줄(앞 = -y 로 늘어져 눈 위에)
    for p0, p1 in (((s * 0.36, -1.18, 0.4), (s * 0.22, -1.6, 0.06)), ((s * 0.22, -1.6, 0.06), (s * 0.05, -2.05, 0.03))):
        limb(b, p0, p1, 0.014, 0.014, 'rope', seg=3, jit=0)
limb(b, (-0.2, -2.05, 0.035), (0.2, -2.05, 0.035), 0.022, 0.022, 'wood_d', seg=4, hint=(0, 0, 1), jit=0)
b.ball(0.2, (0.0, 0.42, 0.9), 'snow', sub=1, scale=(1.3, 1.5, 0.25), f=wob(0.1, 391), jit=0.03)   # 짐 위에 앉은 눈
b.ball(0.16, (0.0, -0.3, 0.68), 'snow', sub=1, scale=(1.6, 1.0, 0.22), f=wob(0.1, 393), jit=0.03)
fin(b, 'y_sled', smooth=38, shade=(0.76, 1.05), note='짐 실은 발구(너비 0.9 · 길이 2.2 + 끄는 줄 · 앞 = -y)')


# ═════════ 4 자리 둘 — 마당 살림 ═════════
b = B()
n1 = nf(b)
b.lathe([(0.74, 0.0), (0.82, 0.03), (1.04, 0.3), (1.1, 0.4), (1.04, 0.42), (0.98, 0.35), (0.02, 0.335)], (0, 0, 0), 'wood', seg=14, f=wob(0.02, 401), jit=0.06)
paint(b, n1, lambda n, c: n.z > 0.5 and c.z > 0.3, 'wood_l')
paint(b, n1, lambda n, c: c.z < 0.06, 'wood_d')
for s in (-1, 1):   # 손잡이 귀
    b.box((0.2, 0.3, 0.07), (s * 1.13, 0, 0.37), 'wood', bevel=0.02, jit=0.05)
fin(b, 'y_tub', smooth=30, shade=(0.76, 1.05), note='함지박(반지름 1.1 · 높이 0.42 · 안 바닥 0.335)')

b = B()
n1 = nf(b)
b.lathe([(0.97, 0.0), (0.96, 0.035), (0.8, 0.09), (0.46, 0.13), (0.02, 0.145)], (0, 0, 0), 'rice', seg=14, f=wob(0.035, 411), jit=0.04)
paint(b, n1, lambda n, c: n.z < 0.75 and c.z < 0.08, 'rice_s')
for i, (x, y) in enumerate(((0.3, 0.2), (-0.35, 0.1), (0.05, -0.38), (-0.1, 0.42), (0.5, -0.2))):   # 푼 자국(봉긋한 덩이)
    b.ball(0.16, (x, y, 0.1), 'rice', sub=1, scale=(1.2, 1.0, 0.45), f=wob(0.1, 413 + i), jit=0.04)
fin(b, 'y_tub_rice', smooth=50, shade=(0.9, 1.03), under=0.0, ao=0.3, ao_lo=0.75, ground=False, note='함지박의 밥(반지름 0.97 · 원점 = 밥 바닥 가운데 — 함지박 0.345 높이에 얹는다)')

b = B()
n1 = nf(b)
b.lathe([(0.32, 0.0), (0.36, 0.02), (0.5, 0.23), (0.53, 0.27), (0.48, 0.275), (0.44, 0.22), (0.02, 0.2)], (0, 0, 0), 'clay_g', seg=12, f=wob(0.02, 421), jit=0.05)
paint(b, n1, lambda n, c: c.z < 0.05, 'clay_gd')
b.cone(0.447, 0.447, 0.006, (0, 0, 0.232), 'water', seg=12, jit=0.02)
b.ball(0.13, (0.18, -0.08, 0.25), 'gourd', sub=2, scale=(1.0, 1.0, 0.55), f=lambda v: Vector((v.x, v.y, min(v.z, 0.02))), jit=0.04)   # 바가지
limb(b, (0.27, -0.12, 0.26), (0.45, -0.2, 0.3), 0.022, 0.016, 'gourd', seg=4, jit=0.03)
fin(b, 'y_salt_bowl', smooth=40, shade=(0.78, 1.05), note='소금물 자배기(반지름 0.53 · 높이 0.27 · 물 · 바가지)')

b = B()
n1 = nf(b)
b.lathe([(0.37, 0.0), (0.4, 0.02), (0.49, 0.25), (0.52, 0.3), (0.5, 0.325), (0.47, 0.29), (0.385, 0.05), (0.02, 0.035)], (0, 0, 0), 'straw', seg=16, f=wob(0.015, 431), jit=0.06)
ring_paint(b, n1, 16, 'straw_l')
paint(b, n1, lambda n, c: n.z > 0.5 and c.z < 0.1, 'straw_d')
for z, r in ((0.31, 0.512), (0.12, 0.44)):   # 테
    b.lathe([(r, z - 0.014), (r + 0.016, z), (r, z + 0.014)], (0, 0, 0), 'straw_d', seg=16, cap=False, jit=0.03)
fin(b, 'y_basket_wide', smooth=30, shade=(0.76, 1.05), note='광주리(반지름 0.52 · 높이 0.33 · 안 바닥 0.035)')

b = B()
b.ball(0.1, (0, 0, 0), 'rice', sub=2, scale=(1.0, 1.0, 0.84), f=wob(0.07, 441), jit=0.05)
fin(b, 'y_riceball', smooth=50, shade=(0.88, 1.03), under=0.05, ao=0.08, ao_lo=0.8, ground=False, note='주먹밥(반지름 0.1 · 원점 = 가운데)')

b = B()
n1 = nf(b)
b.lathe([(0.1, -0.23), (0.17, -0.2), (0.225, -0.06), (0.22, 0.08), (0.16, 0.18), (0.14, 0.205), (0.175, 0.235), (0.15, 0.24), (0.125, 0.2), (0.02, 0.19)], (0, 0, 0), 'jar', seg=11, f=wob(0.02, 451), jit=0.05)
paint(b, n1, lambda n, c: c.z > 0.19 and n.z > 0.2, 'jar_l')
paint(b, n1, lambda n, c: c.z < -0.15, 'jar_d')
b.cone(0.129, 0.129, 0.006, (0, 0, 0.205), 'water', seg=11, jit=0.02)
for s in (-1, 1):   # 귀
    limb(b, (s * 0.2, 0, 0.1), (s * 0.27, 0, 0.04), 0.022, 0.022, 'jar_l', seg=4, jit=0.03)
    limb(b, (s * 0.27, 0, 0.04), (s * 0.22, 0, -0.04), 0.022, 0.022, 'jar_l', seg=4, jit=0.03)
fin(b, 'y_water_jar', smooth=45, shade=(0.78, 1.06), ground=False, note='물동이(너비 0.45 · 높이 0.47 · 원점 = 몸 가운데)')

b = B()
n1 = nf(b)
b.lathe([(0.16, -0.14), (0.18, -0.125), (0.25, 0.1), (0.275, 0.14), (0.25, 0.15), (0.23, 0.1), (0.17, -0.09), (0.02, -0.1)], (0, 0, 0), 'straw', seg=12, f=wob(0.02, 461), jit=0.06)
ring_paint(b, n1, 12, 'straw_l')
b.lathe([(0.262, 0.128), (0.28, 0.142), (0.262, 0.156)], (0, 0, 0), 'straw_d', seg=12, cap=False, jit=0.03)
hp = [(math.cos(a) * 0.255, 0.0, 0.14 + math.sin(a) * 0.24) for a in [i * math.pi / 6 for i in range(7)]]   # 손잡이
for p0, p1 in zip(hp, hp[1:]):
    limb(b, p0, p1, 0.016, 0.016, 'straw_d', seg=4, hint=(0, 1, 0), jit=0.03)
for i, (x, y, s) in enumerate(((-0.08, 0.05, 0.075), (0.07, 0.08, 0.07), (0.02, -0.08, 0.08), (-0.1, -0.07, 0.06), (0.12, -0.03, 0.062))):   # 감자
    b.ball(s, (x, y, 0.07 + (i % 2) * 0.03), 'potato' if i % 3 else 'potato_d', sub=1, scale=(1.25, 1.0, 0.85), rot=(0, 0, i * 1.1), f=wob(0.12, 463 + i), jit=0.05)
jipsin(b, (-0.03, 0.14, 0.15), rz=0.5, k=0.9, tilt=-0.5)   # 가장자리에 걸친 짚신 한 켤레
jipsin(b, (0.06, 0.15, 0.16), rz=0.2, k=0.9, tilt=-0.4)
fin(b, 'y_hand_basket', smooth=38, shade=(0.78, 1.05), ground=False, note='손바구니(반지름 0.27 · 몸 -0.14~0.15 · 손잡이 0.38 · 감자 · 짚신 · 원점 = 몸 가운데)')

b = B()
for i in range(5):   # 다섯 켤레 — 기와처럼 비스듬히 겹쳐 새끼에 꿴다
    x = -0.36 + i * 0.18
    tl = 0.5 - i * 0.2
    jipsin(b, (x, 0.0, 0.05 + (i % 2) * 0.02), rz=0.08 * (i - 2), k=1.35, tilt=tl)
    jipsin(b, (x + 0.03, 0.012, 0.085 + (i % 2) * 0.02), rz=0.08 * (i - 2) + 0.06, k=1.35, tilt=tl)
rope_pts = [(-0.5, -0.15, 0.1), (-0.3, -0.155, 0.17), (0.0, -0.16, 0.2), (0.3, -0.155, 0.17), (0.5, -0.15, 0.1)]
for p0, p1 in zip(rope_pts, rope_pts[1:]):
    limb(b, p0, p1, 0.013, 0.013, 'rope', seg=4, hint=(0, 0, 1), jit=0)
for s in (-1, 1):
    limb(b, (s * 0.5, -0.15, 0.1), (s * 0.56, -0.1, 0.01), 0.013, 0.008, 'rope', seg=3, jit=0)
fin(b, 'y_shoes_bundle', smooth=40, shade=(0.78, 1.05), note='짚신 다섯 켤레 꾸러미(너비 ≈1.0 · 깊이 0.37 · 새끼에 꿴 것)')

b = B()
n1 = nf(b)
b.lathe([(0.09, -0.35), (0.082, 0.0), (0.066, 1.9), (0.06, 2.08)], (0, 0, 0), 'log_d', seg=6, f=wob(0.04, 481), jit=0.06)
for t in (-1, 1):   # 줄을 거는 갈래(앞뒤)
    limb(b, (0, 0, 2.02), (0, t * 0.1, 2.26), 0.04, 0.026, 'log_d', seg=4, jit=0.05)
stones(b, (0, 0, 0), 3, 0.14, 483)
fin(b, 'y_wash_post', smooth=30, shade=(0.76, 1.05), note='빨랫줄 기둥(높이 2.26 · 줄 걸이 2.05 · 땅속 0.35)')

b = B()
lp = [(-2.6 + i * 0.65, 0.0, 0.03 - 0.12 * (1 - ((i - 4) / 4.0) ** 2)) for i in range(9)]
for p0, p1 in zip(lp, lp[1:]):
    limb(b, p0, p1, 0.013, 0.013, 'rope', seg=4, hint=(0, 0, 1), jit=0)
for s in (-1, 1):
    b.ball(0.03, (s * 2.6, 0, 0.03), 'rope', sub=1, jit=0)
fin(b, 'y_wash_line', smooth=30, shade=(0.9, 1.03), under=0.0, ground=False, note='빨랫줄(5.2 m · 가운데가 0.12 처짐 · 원점 = 두 끝 높이의 가운데)')

# 빨랫줄에 넌 윗도리: 앞판은 길게, 뒤판은 줄 너머로 짧게, 소매 둘이 늘어진다 — 0.95×1.05, 원점 = 가운데
b = B()
TOPZ = 0.5
b.grid(4, 6, lambda u, v: (-0.3 + 0.6 * u + 0.02 * math.sin(v * 4), -0.03 - 0.03 * math.sin(u * 3.14) * (1 - v) - 0.02 * math.sin(v * 7 + u * 2) * (1 - v), -0.52 + (TOPZ + 0.52) * v), 'tint_cloth', jit=0.05)   # 앞판
b.grid(4, 3, lambda u, v: (-0.3 + 0.6 * u, 0.03 + 0.03 * math.sin(u * 3.14) * (1 - v), 0.05 + (TOPZ - 0.05) * v), 'tint_cloth', tone=0.9, jit=0.05)   # 뒤판
b.grid(4, 1, lambda u, v: (-0.3 + 0.6 * u, -0.03 + 0.06 * v, TOPZ + 0.012 * math.sin(v * 3.14)), 'tint_cloth', jit=0.03)   # 줄에 걸친 어깨
for s in (-1, 1):   # 소매
    b.grid(2, 4, lambda u, v, s=s: (s * (0.3 + 0.17 * u), -0.035 - 0.02 * u + 0.015 * math.sin(v * 5), 0.02 - 0.1 * u + (TOPZ - 0.02 + 0.1 * u) * v), 'tint_cloth', tone=0.94, jit=0.05)
    b.grid(2, 2, lambda u, v, s=s: (s * (0.3 + 0.17 * u), 0.03, 0.22 + (TOPZ - 0.22) * v), 'tint_cloth', tone=0.88, jit=0.05)
b.box((0.2, 0.012, 0.05), (0.0, -0.045, 0.42), 'cloth_g', rot=(0, 0.0, 0), jit=0)   # 깃
for i in range(3):   # 단추
    b.ball(0.018, (0.0, -0.055, 0.28 - i * 0.2), 'bronze_d', sub=1, jit=0)
b.box((0.6, 0.012, 0.045), (0.0, -0.05, -0.05), 'bark_d', jit=0)   # 허리띠 자리
fin(b, 'y_wash_cloth', smooth=40, shade=(0.86, 1.04), under=0.0, ao=0.25, ao_lo=0.65, ground=False, note='빨랫줄에 넌 윗도리(0.95×1.05 · 원점 = 가운데 · 위 끝 0.5 가 줄 · tint_cloth)')

b = B()
b.ball(1.0, (0, 0, 0), 'sack', sub=2, scale=(0.23, 0.15, 0.17), f=wob(0.06, 501), jit=0.05)
limb(b, (0.19, 0.0, 0.05), (0.3, 0.0, 0.11), 0.05, 0.02, 'sack_d', seg=5, jit=0.04)   # 묶은 귀
b.lathe([(0.046, -0.012), (0.046, 0.012)], (0.24, 0, 0.08), 'rope', seg=6, cap=False, rot=(0, 1.1, 0), jit=0)
for s in (-1, 1):   # 멜빵(앞 = -y 가 지는 사람 등 쪽)
    for p0, p1 in (((s * 0.12, -0.13, 0.12), (s * 0.13, -0.22, 0.0)), ((s * 0.13, -0.22, 0.0), (s * 0.12, -0.13, -0.13))):
        limb(b, p0, p1, 0.012, 0.012, 'rope', seg=3, jit=0)
fin(b, 'y_sack_back', smooth=40, shade=(0.8, 1.05), ground=False, note='등에 진 작은 자루(0.5×0.3×0.34 · 원점 = 가운데 · 멜빵 = 앞)')

b = B()
b.box((0.26, 0.26, 1.6), (0, 0, 0.4), 'wood_d', f=wob(0.015, 511), bevel=0.025, jit=0.06)   # -0.4 ~ 1.2
for t in (-1, 1):   # 막대를 받는 두 갈래(막대는 x 로 눕는다)
    b.box((0.2, 0.07, 0.42), (0, t * 0.145, 1.26), 'wood', bevel=0.012, jit=0.05)
    limb(b, (0, t * 0.6, -0.08), (0, t * 0.12, 0.72), 0.05, 0.042, 'wood', seg=5, jit=0.05)
for z in (0.98, 1.06):
    b.lathe([(0.2, z), (0.2, z + 0.035)], (0, 0, 0), 'rope', seg=4, cap=False, rot=(0, 0, math.pi / 4), jit=0)
stones(b, (0, 0, 0), 5, 0.25, 513, size=(0.09, 0.15))
fin(b, 'y_gate_post', smooth=30, shade=(0.76, 1.05), note='검문 차단목 기둥(높이 1.47 · 받침 갈래 사이 = 막대 자리 1.12 · 땅속 0.4)')

b = B()
n1 = nf(b)
limb(b, (-1.15, 0.0, 0.0), (14.4, 0.0, 0.0), 0.098, 0.07, 'pole_w', seg=7, hint=(0, 0, 1), jit=0.05)
paint(b, n1, lambda n, c: abs(n.x) > 0.9, 'log_end')
for i in range(5):   # 검은 띠 다섯
    x = 1.6 + i * 2.8
    r = 0.098 - (x + 1.15) / 15.55 * 0.028 + 0.007
    limb(b, (x - 0.35, 0, 0), (x + 0.35, 0, 0), r, r - 0.001, 'band_d', seg=7, hint=(0, 0, 1), cap=False, jit=0)
b.ball(0.22, (-0.95, 0.0, -0.36), 'stone', sub=2, scale=(1.0, 0.9, 1.05), f=wob(0.1, 523), jit=0.06)   # 균형 돌
for t in (-1, 1):
    limb(b, (-0.95, t * 0.02, 0.1), (-0.95 + t * 0.13, 0.0, -0.3), 0.016, 0.016, 'rope', seg=3, jit=0)
b.lathe([(0.105, -0.02), (0.105, 0.02)], (-0.95, 0, 0), 'rope', seg=6, cap=False, rot=(0, math.pi / 2, 0), jit=0)
fin(b, 'y_gate_bar', smooth=40, shade=(0.86, 1.04), under=0.15, ao=0.3, ground=False, note='검문 차단목(14.4 m · 원점 = 돌림 축 · +x 로 뻗는다 · 검은 띠 다섯 · 짧은 끝에 균형 돌)')


# ═════════ 5 장승 한 쌍(글자 없음 · 얼굴 = 앞 -y) ═════════
def jang(name, kind, note):
    b = B()
    sd = 600 + kind * 20
    b.lathe([(0.45, -0.5), (0.42, 0.0), (0.39, 0.8), (0.365, 1.9), (0.35, 2.6), (0.335, 3.1), (0.3, 3.2)], (0, 0, 0), 'jang', seg=10, f=wob(0.03, sd), jit=0.07)
    for i in range(7):   # 세로로 갈라진 나뭇결
        a = 1.2 + i * 0.62
        z0 = 0.3 + (i * 37 % 10) * 0.12
        limb(b, (math.cos(a) * 0.405, math.sin(a) * 0.405, z0), (math.cos(a) * 0.365, math.sin(a) * 0.365, z0 + 0.9), 0.016, 0.01, 'jang_d', seg=3, jit=0)
    zf = 2.45
    yf = -0.335
    for s in (-1, 1):
        b.ball(0.1, (s * 0.15, yf, zf + 0.2), 'paint_w', sub=2, scale=(1.15, 0.55, 1.3 if kind == 0 else 1.1), jit=0.02)   # 퉁방울눈
        b.ball(0.045, (s * 0.15, yf - 0.05, zf + 0.19), 'paint_d', sub=1, scale=(1.0, 0.5, 1.1), jit=0)
        if kind == 0:
            limb(b, (s * 0.04, yf - 0.02, zf + 0.34), (s * 0.29, yf + 0.06, zf + 0.46), 0.04, 0.026, 'paint_d', seg=4, jit=0)   # 치켜 올라간 눈썹
        else:
            limb(b, (s * 0.05, yf - 0.02, zf + 0.37), (s * 0.28, yf + 0.06, zf + 0.34), 0.03, 0.022, 'paint_d', seg=4, jit=0)
            b.ball(0.07, (s * 0.21, yf + 0.03, zf - 0.08), 'paint_r', sub=1, scale=(1.0, 0.35, 1.0), jit=0)   # 연지
    b.prism([(-0.075, -0.2), (0.075, -0.2), (0.03, 0.2), (-0.03, 0.2)], 0.13, (0, yf - 0.05, zf), 'jang_l', f=lambda v: Vector((v.x, v.y * (0.5 + 0.5 * (0.2 - v.z) / 0.4), v.z)), jit=0.04)   # 주먹코
    b.box((0.38, 0.06, 0.15), (0, yf - 0.012, zf - 0.38), 'paint_d', jit=0)   # 입
    b.box((0.33, 0.06, 0.1), (0, yf - 0.028, zf - 0.38), 'paint_w', jit=0.02)
    for i in range(4):
        b.box((0.014, 0.06, 0.1), (-0.12 + i * 0.08, yf - 0.032, zf - 0.38), 'paint_d', jit=0)
    if kind == 0:   # 수염 세 가닥
        for dx in (-0.1, 0.0, 0.1):
            limb(b, (dx, yf - 0.03, zf - 0.47), (dx * 1.5, yf - 0.0, zf - 0.8), 0.022, 0.008, 'paint_d', seg=3, jit=0)
    b.lathe([(0.352, 2.93), (0.36, 3.0), (0.345, 3.1)], (0, 0, 0), 'paint_r', seg=10, cap=False, jit=0.03)   # 머리띠
    if kind == 0:   # 벙거지
        b.lathe([(0.47, 3.17), (0.5, 3.21), (0.48, 3.27), (0.41, 3.31), (0.4, 3.5), (0.37, 3.59), (0.22, 3.63), (0.02, 3.63)], (0, 0, 0), 'hat', seg=12, jit=0.04)
    else:   # 넓은 머리판 + 가로 비녀
        b.lathe([(0.5, 3.17), (0.53, 3.22), (0.5, 3.3), (0.36, 3.38), (0.02, 3.43)], (0, 0, 0), 'hat', seg=12, jit=0.04)
        limb(b, (-0.62, 0.0, 3.3), (0.62, 0.0, 3.3), 0.03, 0.03, 'jang_l', seg=4, hint=(0, 0, 1), jit=0)
    stones(b, (0, 0, 0), 7, 0.52, sd + 5, size=(0.12, 0.2))
    stones(b, (0, 0, 0.12), 4, 0.42, sd + 9, size=(0.09, 0.14))
    fin(b, name, smooth=38, shade=(0.74, 1.05), note=note)
jang('y_jangseung_a', 0, '장승(높이 3.63 · 높은 머리판 · 치켜 올라간 눈썹 · 수염 · 밑동 돌무더기 · 글자 없음)')
jang('y_jangseung_b', 1, '장승 짝(높이 3.43 · 머리판과 비녀 · 연지 · 글자 없음)')


# ═════════ 6 겨울 눈 — bongo 모델의 「위를 보는 면」 위에 얹는 눈 겹 ═════════
def snowcap(name, src, pred, t=0.09, seed=1, edge=0.35, note='', skirt=True):
    faces = SRC.get(src)
    if not faces:
        print('SNOW SKIP', name)
        return None
    tmp = bmesh.new()
    cache = {}

    def V(co):
        key = (round(co[0], 3), round(co[1], 3), round(co[2], 3))
        if key not in cache:
            cache[key] = tmp.verts.new(co)
        return cache[key]
    nrm = {}
    for vs, m, n in faces:
        cz = sum(c[2] for c in vs) / len(vs)
        if not pred(m, n, cz, vs):
            continue
        fv = []
        for c in vs:
            v = V(c)
            if v not in fv:
                fv.append(v)
            nrm.setdefault(v, Vector((0, 0, 0)))
            nrm[v] += Vector(n)
        if len(fv) < 3:
            continue
        try:
            tmp.faces.new(fv)
        except ValueError:
            pass
    base = list(tmp.faces)
    if not base:
        tmp.free()
        print('SNOW EMPTY', name)
        return None
    tmp.edges.ensure_lookup_table()
    bnd = [e for e in tmp.edges if len(e.link_faces) == 1]
    bv = {v for e in bnd for v in e.verts}
    rr = random.Random(seed)
    top = {}
    for v in list(tmp.verts):
        n = nrm[v].normalized() if nrm[v].length > 1e-6 else Vector((0, 0, 1))
        d = (n * 0.55 + Vector((0, 0, 0.45))).normalized()
        k = edge if v in bv else 1.0 + (rr.random() - 0.5) * 0.5
        top[v] = tmp.verts.new(v.co + d * t * k)
    for f in base:
        try:
            tmp.faces.new([top[v] for v in f.verts])
        except ValueError:
            pass
    for e in (bnd if skirt else []):   # 나무 위 눈은 옆 띠 없이 윗면만(가장자리가 잎에 거의 붙어 틈이 안 보인다 — 조각 수 절반)
        a, c = e.verts
        try:
            tmp.faces.new((a, c, top[c], top[a]))
        except ValueError:
            pass
    bmesh.ops.delete(tmp, geom=base, context='FACES_ONLY')
    b = B()
    n1 = nf(b)
    b._take(tmp, 'snow', jit=0.03)
    b.bm.normal_update()
    paint(b, n1, lambda n, c: abs(n.z) < 0.35, 'snow_s')
    return fin(b, name, smooth=55, shade=(0.95, 1.03), under=0.0, ao=0.25, ao_lo=0.82, ground=False, note=note)


ROOF = lambda m, n, cz, vs: m.startswith('thatch') and n[2] > 0.2   # noqa: E731
snowcap('y_snow_house', 'bo_house', ROOF, 0.1, 701, note='bo_house 지붕 눈')
snowcap('y_snow_house_b', 'bo_house_b', ROOF, 0.1, 702, note='bo_house_b 지붕 눈')
snowcap('y_snow_house_c', 'bo_house_c', ROOF, 0.1, 703, note='bo_house_c 지붕 눈')
snowcap('y_snow_school', 'bo_school', ROOF, 0.11, 704, note='bo_school 지붕 눈')
snowcap('y_snow_shed', 'bo_shed', ROOF, 0.09, 705, note='bo_shed 지붕 눈')
snowcap('y_snow_stack', 'bo_stack', lambda m, n, cz, vs: n[2] > 0.42 and cz > 1.0, 0.09, 706, note='bo_stack(낟가리) 꼭대기 눈')
snowcap('y_snow_jars', 'bo_jars', lambda m, n, cz, vs: n[2] > 0.7 and cz > 0.12, 0.05, 707, edge=0.5, note='bo_jars(장독대) 뚜껑 · 단 위 눈')
snowcap('y_snow_firewood', 'bo_firewood', lambda m, n, cz, vs: n[2] > 0.5 and cz > 0.75, 0.06, 708, edge=0.5, note='bo_firewood(장작) 위 눈')
snowcap('y_snow_well', 'bo_well', lambda m, n, cz, vs: n[2] > 0.75 and cz > 0.35 and m != 'water', 0.05, 709, edge=0.5, note='bo_well(우물) 위 눈')
snowcap('y_snow_cart', 'bo_cart', lambda m, n, cz, vs: n[2] > 0.8 and cz > 0.5, 0.05, 710, edge=0.5, note='bo_cart(수레) 위 눈')
for _k, _t in (('a', 0.1), ('b', 0.07), ('c', 0.08)):
    snowcap('y_snow_rock_' + _k, 'bo_rock_' + _k, lambda m, n, cz, vs: n[2] > 0.5 and cz > 0.12, _t, 720 + ord(_k), edge=0.3, note='bo_rock_%s 위 눈' % _k)

snowcap('y_snow_bush', 'bo_bush', lambda m, n, cz, vs: n[2] > 0.3 and cz > 0.55, 0.08, 731, edge=0.3, note='bo_bush(덤불) 위 눈')
snowcap('y_snow_bush_b', 'bo_bush_b', lambda m, n, cz, vs: n[2] > 0.3 and cz > 0.7, 0.08, 732, edge=0.3, note='bo_bush_b(덤불) 위 눈')
snowcap('y_snow_log', 'bo_log', lambda m, n, cz, vs: n[2] > 0.55 and cz > 0.4 and m in ('log', 'log_d', 'moss', 'log_end'), 0.07, 733, edge=0.3, note='bo_log(쓰러진 나무) 위 눈')
snowcap('y_snow_cliff', 'bo_cliff', lambda m, n, cz, vs: n[2] > 0.5, 0.14, 734, edge=0.3, note='bo_cliff(바위벽) 위 눈')

# 겨울옷 묶음: 누빈 솜옷 세 벌을 개어 쌓고 새끼줄로 열십자로 묶었다(높이 0.58 — 위에 이불 말이를 얹는 자리) · tint_cloth
b = B()
for _i, (_z, _sx, _sy, _rz, _tn) in enumerate(((0.1, 0.36, 0.27, 0.0, 0.86), (0.29, 0.34, 0.26, 0.12, 1.0), (0.47, 0.32, 0.245, -0.08, 0.93))):
    b.ball(1.0, (0.01 * _i, 0.0, _z), 'tint_cloth', sub=2, scale=(_sx, _sy, 0.105), f=wob(0.05, 810 + _i), rot=(0, 0, _rz), tone=_tn, jit=0.04)
for _k in range(5):   # 맨 위 솜옷의 누빈 줄
    b.box((0.012, 0.4, 0.012), (-0.2 + _k * 0.1, 0.0, 0.565 - 0.012 * abs(_k - 2)), 'cloth_g', rot=(0, 0, -0.08), jit=0)
b.box((0.2, 0.05, 0.03), (0.0, -0.2, 0.55), 'cloth_g', rot=(0.3, 0, -0.08), jit=0.02)   # 접힌 깃
b.box((0.035, 0.545, 0.6), (0.0, 0.0, 0.29), 'rope', jit=0.02)   # 새끼줄(세로)
b.box((0.725, 0.035, 0.6), (0.0, 0.0, 0.29), 'rope', jit=0.02)   # 새끼줄(가로)
b.ball(0.05, (0.0, 0.0, 0.6), 'rope', sub=1, jit=0.1)   # 매듭
fin(b, 'y_coat_bundle', smooth=50, shade=(0.84, 1.04), under=0.2, ao=0.3, ao_lo=0.5, note='겨울옷 묶음(누빈 솜옷 세 벌 · 0.76×0.6×0.62 · tint_cloth)')

# 겨울 숲: 나무 잎 덩이 위의 눈(가까운 나무 · 먼 나무 모델 둘 다 — 숲의 그 나무와 같은 자리에 겹친다)
LEAFY = lambda m: (m.startswith('leaf') or m.startswith('larch') or m.startswith('pine') or m.startswith('oak')) and 'bark' not in m   # noqa: E731
for _n, _nz, _t in (('birch', 0.62, 0.13), ('birch_b', 0.62, 0.13), ('larch', 0.72, 0.12), ('oak', 0.62, 0.14), ('pine', 0.5, 0.13)):
    snowcap('y_snow_' + _n, 'bo_' + _n, lambda m, n, cz, vs, _nz=_nz: LEAFY(m) and n[2] > _nz, _t, 740 + len(_n), edge=0.2, note='bo_%s 잎 위 눈' % _n, skirt=False)
for _n, _nz, _t in (('birch_lo', 0.08, 0.2), ('larch_lo', 0.25, 0.2), ('oak_lo', 0.08, 0.22), ('pine_lo', 0.1, 0.2)):
    snowcap('y_snow_' + _n, 'bo_' + _n, lambda m, n, cz, vs, _nz=_nz: LEAFY(m) and n[2] > _nz, _t, 760 + len(_n), edge=0.3, note='bo_%s(먼 나무) 위 눈' % _n, skirt=False)

# ═════════ 내보내기 ═════════
NAMES = ['y_sigcloth', 'y_sigstick', 'y_knot', 'y_flag_pole', 'y_mark_pole', 'y_cut_mark',
         'y_map_stump', 'y_mound_fire', 'y_heap', 'y_pit_floor', 'y_pit_rim',
         'y_bell_frame', 'y_bell', 'y_frost_cap', 'y_snow_drift', 'y_stub_snow', 'y_sled',
         'y_tub', 'y_tub_rice', 'y_salt_bowl', 'y_basket_wide', 'y_riceball', 'y_water_jar', 'y_hand_basket', 'y_shoes_bundle',
         'y_wash_post', 'y_wash_line', 'y_wash_cloth', 'y_sack_back', 'y_gate_post', 'y_gate_bar', 'y_coat_bundle',
         'y_jangseung_a', 'y_jangseung_b',
         'y_snow_house', 'y_snow_house_b', 'y_snow_house_c', 'y_snow_school', 'y_snow_shed', 'y_snow_stack', 'y_snow_jars', 'y_snow_firewood', 'y_snow_well', 'y_snow_cart',
         'y_snow_rock_a', 'y_snow_rock_b', 'y_snow_rock_c', 'y_snow_bush', 'y_snow_bush_b', 'y_snow_log', 'y_snow_cliff',
         'y_snow_birch', 'y_snow_birch_b', 'y_snow_larch', 'y_snow_oak', 'y_snow_pine', 'y_snow_birch_lo', 'y_snow_larch_lo', 'y_snow_oak_lo', 'y_snow_pine_lo']
have = {o.name for o in bpy.context.scene.objects}
print('MISSING', [n for n in NAMES if n not in have], 'EXTRA', [n for n in have if n not in NAMES])
TOT = 0
for n in NAMES:
    s = STATS.get(n)
    if not s:
        continue
    TOT += s['tris']
    print('STAT %-18s tris %5d  h %.2f  x %.2f..%.2f  y %.2f..%.2f  z %.2f..%.2f  %s' % (n, s['tris'], s['z'][1], s['x'][0], s['x'][1], s['y'][0], s['y'][1], s['z'][0], s['z'][1], ','.join(s['mats'])))
print('TOTAL TRIS', TOT)
export('y1920.glb')
slim_glb(os.path.join(OUT, 'y1920.glb'))
print('FILE', os.path.join(OUT, 'y1920.glb'), os.path.getsize(os.path.join(OUT, 'y1920.glb')), 'bytes')


# ═════════ 미리보기(-- --preview <폴더>) ═════════
if PREVIEW:
    os.makedirs(PREVIEW, exist_ok=True)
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
        'signal': ['y_sigcloth', 'y_sigstick', 'y_knot', 'y_flag_pole', 'y_mark_pole', 'y_cut_mark', 'y_bell', 'y_water_jar', 'y_hand_basket', 'y_sack_back', 'y_riceball', 'y_frost_cap', 'y_wash_cloth', 'y_wash_line'],
        'act3': ['y_map_stump', 'y_mound_fire', 'y_heap', 'y_pit_floor', 'y_pit_rim', 'y_gate_post', 'y_gate_bar'],
        'act5': ['y_bell_frame', 'y_snow_drift', 'y_stub_snow', 'y_sled', 'y_jangseung_a', 'y_jangseung_b'],
        'yard': ['y_tub', 'y_tub_rice', 'y_salt_bowl', 'y_basket_wide', 'y_shoes_bundle', 'y_wash_post', 'y_coat_bundle'],
        'snow': ['y_snow_house', 'y_snow_house_b', 'y_snow_house_c', 'y_snow_school', 'y_snow_shed', 'y_snow_stack', 'y_snow_jars', 'y_snow_firewood', 'y_snow_well', 'y_snow_cart', 'y_snow_rock_a', 'y_snow_rock_b', 'y_snow_rock_c', 'y_snow_bush', 'y_snow_bush_b', 'y_snow_log', 'y_snow_cliff'],
        'trees': ['y_snow_birch', 'y_snow_birch_b', 'y_snow_larch', 'y_snow_oak', 'y_snow_pine', 'y_snow_birch_lo', 'y_snow_larch_lo', 'y_snow_oak_lo', 'y_snow_pine_lo'],
    }
    cfg = {'signal': dict(cols=7, gap=0.5, elev=14, dist=0.8), 'act3': dict(cols=4, gap=1.0, elev=30), 'act5': dict(cols=6, gap=1.0, elev=18), 'yard': dict(cols=7, gap=0.5, elev=32, dist=0.8), 'snow': dict(cols=5, gap=1.5, elev=34), 'trees': dict(cols=5, gap=2.0, elev=16)}
    only = ARGV[ARGV.index('--only') + 1].split(',') if '--only' in ARGV else list(groups)
    FLOAT = {'y_sigcloth': 1.2, 'y_sigstick': 1.6, 'y_knot': 1.0, 'y_flag_pole': 1.75, 'y_cut_mark': 1.0, 'y_bell': 1.4, 'y_water_jar': 0.3, 'y_hand_basket': 0.2, 'y_sack_back': 0.3, 'y_riceball': 0.15, 'y_frost_cap': 0.3, 'y_wash_cloth': 0.8, 'y_wash_line': 0.3, 'y_gate_bar': 1.1, 'y_tub_rice': 0.05, 'y_pit_floor': 0.03}
    for n, z in FLOAT.items():
        if n in O:
            O[n].location.z = z
    for g in only:
        objs = [O[n] for n in groups[g] if n in O]
        kw_bake.preview(os.path.join(PREVIEW, g + '.png'), objs=objs, res=(1600, 900), samples=24, **cfg[g])
