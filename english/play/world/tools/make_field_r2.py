"""농장 운동장 · B1 「폴짝! 달려!」 2판에 「도착」하는 것 — 징검돌 · 그루터기 의자 · 낮은 굴(학습설계 v1 · 자료 data/learn.js 의 acts.B1.r2). 받아 온 모형 없음.
빚는 틀(Mk)과 놀이 좌표 W · 빛깔 C · dome · tuft · flower 는 make_field.py 것을 그대로 쓴다(그 울타리 길과 같은 솜씨와 색).
실행(화면 없이):  blender -b --python english/play/world/tools/make_field_r2.py   → english/play/world/assets/field_r2.glb (300KB 아래 · 삼각형 8천 아래)
물체 이름이 약속이다(놀이 zones/field/field.js 가 2판일 때만 받아 이름으로 집어 쓴다 — 자리는 놀이가 정한다):
  brook        길을 가로지르는 실개울(가운데가 원점 · 가는 쪽 x 로 너비 BROOK_W · z -1.05 ~ 1.5 — 토끼 길(z 0.85)까지 덮는다). 물 · 진흙 둑 · 자갈 · 갈대 · 토끼가 밟는 작은 돌 둘
  stone0~2     징검돌(밑 가운데가 원점 · 윗면 높이 약 0.1 · 반지름 약 0.24) — 놀이가 고고 길(z 0) 위 x = STONES 에 놓는다
  stump        그루터기 의자(밑 가운데가 원점 · 앉는 면 높이 SEAT = 0.44 · 반지름 0.36). 나이테 · 뿌리 · 작은 버섯
  burrow       낮은 굴(밑 가운데가 원점 · 높이 약 0.34). 풀 덮인 둔덕 앞(+z)에 까만 구멍 — 토끼가 들어갔다 나온다
좌표: 놀이 좌표(x 가는 쪽 · y 위 · z 카메라 쪽) → W 가 블렌더 좌표로 옮긴다. 땅은 y = 0. 고고의 키는 1.05(놀이에서 1.25 배).
"""
import bpy, math, os, sys, random
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, rgb, mix, RX, RY, RZ
from make_field import C, W, dome, tuft, flower, sm, sstep, TAU

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'field_r2.glb'))
BROOK_W, BROOK_Z = 1.9, (-1.05, 1.5)          # 실개울 너비(x) · 깊이 쪽 범위(z)
SEAT, STUMP_R = 0.44, 0.36                     # field.js 의 T2.SEAT 와 맞춘다
K = {k: rgb(v) for k, v in dict(stone='#bdb6a8', stone2='#e2dccd', stone3='#9a9284', moss='#7cc65a', bark='#8a5a36', bark2='#6b4328', bark3='#a5714a',
                                 ring='#ecc993', ring2='#c99a62', cap='#e9483c', dot='#fff6e8', hole='#2e2119', hole2='#4a3424', reed='#6fae4a', reed2='#9a7a44').items()}

def brook(matte, gloss):
    """물(가운데가 살짝 밝은 띠 · 물결 무늬) + 둑. 위아래(z) 끝은 둥글게 좁아진다."""
    m = Mk(); hw = BROOK_W / 2; z0, z1 = BROOK_Z; nz, nx = 14, 9
    def edge(z):                                                          # 그 깊이에서 개울의 반너비(끝으로 갈수록 좁다 · 조금 구불구불)
        u = (z - z0) / (z1 - z0); return hw * (0.55 + 0.45 * math.sin(u * math.pi) ** 0.5) * (1 + 0.06 * math.sin(z * 5.3))
    def water(p):
        x, z = p.x, -p.y; e = edge(z); r = abs(x) / max(e, 1e-3)
        rip = 0.5 + 0.5 * math.sin(z * 9 + x * 3) * math.sin(x * 7 - z * 2)
        return mix(mix(C['water'], C['water2'], 0.25 + 0.45 * rip * (1 - r)), C['mud'], sstep(0.82, 1.0, r))
    rows = []
    for i in range(nz + 1):
        z = z0 + (z1 - z0) * i / nz; e = edge(z)
        rows.append([m.bm.verts.new(W(-e + 2 * e * j / nx, 0.006 if 0 < j < nx else 0.02, z)) for j in range(nx + 1)])
    for a, b in zip(rows, rows[1:]):
        for j in range(nx): m.bm.faces.new((a[j], a[j + 1], b[j + 1], b[j]))
    m._paint([v for r in rows for v in r], water)
    # 둑: 양쪽에 낮은 진흙 테(물보다 조금 높다) + 자갈
    for sd in (-1, 1):
        prev = None
        for i in range(nz + 1):
            z = z0 + (z1 - z0) * i / nz; e = edge(z)
            ring = [m.bm.verts.new(W(sd * (e + d), h, z)) for d, h in ((-0.02, 0.02), (0.06, 0.045), (0.16, 0.012))]
            if prev:
                for j in range(2): m.bm.faces.new((prev[j], prev[j + 1], ring[j + 1], ring[j]) if sd > 0 else (prev[j + 1], prev[j], ring[j], ring[j + 1]))
            m._paint(ring, lambda p: mix(C['mud2'], C['dirt3'], sm(p.z / 0.045)))
            prev = ring
    rnd = random.Random(7)
    for i in range(14):
        sd = rnd.choice((-1, 1)); z = rnd.uniform(z0 + 0.2, z1 - 0.2); x = sd * (edge(z) + rnd.uniform(0.02, 0.2))
        m.ball(rnd.uniform(0.03, 0.06), W(x, 0.02, z), mix(K['stone3'], K['stone2'], rnd.uniform(0, 1)), (1.3, 1, 0.55), 6)
    # 토끼 길(z 0.85)의 작은 돌 둘 · 물 위 잎 하나
    for x, r in ((-0.36, 0.13), (0.34, 0.12)):
        m.lathe([(0, 0), (r, 0), (r * 1.02, 0.03), (r * 0.8, 0.065), (0, 0.075)], lambda p: mix(K['stone3'], K['stone2'], sm(p.z / 0.07)), W(x, 0, 0.85), 10)
    m.ball(0.09, W(0.3, 0.012, -0.55), C['leaf2'], (1, 0.8, 0.12), 8)
    # 갈대: 뒤 끝은 키 크게, 앞 끝은 낮게(고고 발을 가리지 않게)
    for x, z, h in ((-0.5, z0 + 0.05, 0.34), (0.42, z0 + 0.08, 0.3), (-0.52, z1 - 0.02, 0.22), (0.5, z1 - 0.05, 0.2)):
        for a in (-12, 6, 18):
            m.lathe([(0, 0), (0.016, 0), (0.008, h * 0.92), (0, h)], lambda p, h=h: mix(K['reed'], C['grass3'], sm(p.z / h)), W(x + a * 0.003, 0, z), 4, RY(a))
        m.lathe([(0, 0), (0.024, 0.02), (0.026, 0.12), (0, 0.15)], K['reed2'], W(x + 0.02, h * 0.82, z), 6)
    m.done('brook', gloss, ao=0.15, shade=0.0)

def stones(matte):
    for i, (k, sx, rot) in enumerate(((1.0, 1.08, 10), (0.92, 1.0, 70), (1.04, 1.12, 140))):
        m = Mk(); r = 0.24 * k
        def col(p, r=r):
            a = math.atan2(p.y, p.x); top = sm((p.z - 0.05) / 0.05)
            base = mix(K['stone3'], mix(K['stone'], K['stone2'], 0.5 + 0.5 * math.sin(a * 3 + p.x * 9)), sm(p.z / 0.06) * 0.7 + 0.3)
            moss = top * sm(0.5 + 0.9 * math.sin(a * 2 + 1.3 + i) * math.cos(p.x * 11))
            return mix(base, K['moss'], moss * 0.7)
        m.lathe([(0, 0), (r * 0.92, 0), (r, 0.025), (r * 0.98, 0.06), (r * 0.82, 0.092), (r * 0.45, 0.105), (0, 0.108)], col, (0, 0, 0), 14)
        for v in m.bm.verts: v.co.x *= sx
        for v in m.bm.verts: v.co = RZ(rot) @ v.co
        m.done('stone%d' % i, matte, ground=0, ao=0.25, shade=0.0)

def stump(matte):
    m = Mk(); R, H = STUMP_R, SEAT
    def bark(p):
        a = math.atan2(p.y, p.x); g = 0.5 + 0.5 * math.sin(a * 15 + math.sin(p.z * 9) * 0.8)
        return mix(mix(K['bark2'], K['bark'], g), K['bark3'], 0.35 * sm((p.z - H * 0.7) / (H * 0.3)))
    m.lathe([(0, 0), (R * 1.25, 0), (R * 1.08, 0.06), (R * 1.0, 0.16), (R * 0.98, H - 0.04), (R * 1.0, H - 0.01), (R * 0.97, H)], bark, (0, 0, 0), 18)
    def rings(p):
        r = math.hypot(p.x, p.y) / R; return mix(K['ring2'], K['ring'], 0.5 + 0.5 * math.sin(r * 26)) if r < 0.9 else K['bark3']
    m.lathe([(R * 0.97, 0), (R * 0.66, 0.006), (R * 0.33, 0.01), (0, 0.012)], rings, (0, 0, H), 18)
    for a in (20, 110, 200, 290):                                          # 뿌리 넷
        c, s_ = math.cos(math.radians(a)), math.sin(math.radians(a))
        m.ball(0.11, W(c * R * 1.15, 0.04, s_ * R * 1.15), bark, (1.6, 1.0, 0.55), 8)
    # 작은 버섯 둘(앞 왼쪽) · 풀 몇 포기
    for x, z, h, r in ((-0.3, 0.3, 0.12, 0.07), (-0.2, 0.4, 0.08, 0.05)):
        m.lathe([(0, 0), (0.018, 0), (0.016, h), (0, h)], C['white'], W(x, 0, z), 5)
        m.ball(r, W(x, h, z), lambda p, h=h, r=r: K['cap'] if p.z > h + r * 0.15 else C['white'], (1, 1, 0.65), 8)
        m.ball(r * 0.22, W(x + r * 0.35, h + r * 0.55, z + r * 0.3), K['dot'], segs=4)
    tuft(m, 0.42, 0.18, 0.6); tuft(m, 0.3, -0.36, 0.7); tuft(m, -0.42, -0.2, 0.55)
    flower(m, 0.4, 0.34, C['pink'], h=0.2, r=0.06)
    m.done('stump', matte, ground=0, ao=0.35, shade=0.05)

def burrow(matte):
    m = Mk()
    mound = lambda p: mix(mix(C['dirt3'], C['dirt2'], sm(p.z / 0.12)), mix(C['grass2'], C['grass'], sm((p.z - 0.2) / 0.14)), sm((p.z - 0.12) / 0.12))
    dome(m, 0, 0, 0.6, 0.46, 0.34, mound, segs=16, rings=5, sharp=0.75)
    # 구멍: 앞(+z)에 까만 타원 — 둔덕 면에 반쯤 묻힌 납작한 공 둘(안쪽이 더 어둡다)
    m.ball(0.2, W(0, 0.14, 0.33), lambda p: mix(K['hole'], K['hole2'], sm((p.z - 0.04) / 0.2) * 0.4), (1.15, 0.5, 0.95), 14)
    m.ball(0.22, W(0, 0.12, 0.36), C['dirt3'], (1.2, 0.18, 0.5), 12)             # 구멍 아래 흙 턱
    for x, z in ((-0.25, 0.48), (0.28, 0.5), (0.05, 0.56)): m.ball(0.06, W(x, 0.01, z), C['dirt2'], (1.4, 1, 0.5), 6)   # 파낸 흙
    tuft(m, -0.2, -0.05, 0.6); tuft(m, 0.18, 0.02, 0.7); tuft(m, 0.0, -0.25, 0.5); tuft(m, 0.42, -0.1, 0.45)
    flower(m, -0.38, 0.1, C['sun'], h=0.18, r=0.05); flower(m, 0.32, -0.22, C['purple'], h=0.22, r=0.055)
    m.done('burrow', matte, ground=0, ao=0.4, shade=0.0)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = material('field2_matte', 0.88), material('field2_gloss', 0.18)
    brook(matte, gloss); stones(matte); stump(matte); burrow(matte)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
