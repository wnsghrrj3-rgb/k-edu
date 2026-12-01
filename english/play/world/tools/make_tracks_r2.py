"""꼬마 탐정 마을 · D2 「누구 발자국일까?」 2판(묶음 8-1 · 학습설계 v1 · 자료 data/learn.js 의 acts.D2.r2)에 「도착」하는 것을 블렌더로 빚는다. 받아 온 모형 없음.
빚는 틀(M · 색 C · 좌표 W)은 make_tracks.py(1판 마당) 것을 그대로 쓴다 — 같은 솜씨 · 같은 눈빛.
실행(화면 없이):  blender -b --python english/play/world/tools/make_tracks_r2.py   → english/play/world/assets/tracks_r2.glb (300KB 아래 · 삼각형 8천 아래)
물체 이름이 약속이다(놀이 zones/tracks/tracks.js 가 판이 2 일 때만 받아 이름으로 찾는다):
  log(속이 빈 큰 통나무 — 바닥 가운데가 원점 · 길게 놀이 x 쪽으로 눕는다 · 뚫린 입구가 -x 끝 · 위에 눈 · 등에 옹이 구멍 하나 — 토끼 둘이 입구로 숨고 아기 부엉이가 옹이 구멍에 숨는다)
  printRabbit(토끼 발자국 한 벌 — 긴 뒷발 둘 + 작은 앞발 둘 · 가운데가 원점 · 발끝이 +z. 코드가 크게 · 작게 여러 벌 찍는다 — 큰 토끼 · 작은 토끼)
좌표는 놀이 좌표(x 오른쪽 · y 위 · z 앞). 자리는 놀이 코드(tracks.js 의 T2)가 정한다.
"""
import bpy, math, os, sys, random
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import material, mix, RY
from make_tracks import M, C, W, sm

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'tracks_r2.glb'))
LOG_L, LOG_R, LOG_IN = 1.5, 0.44, 0.31          # 통나무 길이 · 겉 반지름 · 구멍 반지름
KNOT_X = 0.38                                     # 옹이 구멍 자리(통나무 가운데에서 +x 쪽으로)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); rnd = random.Random(31)
    matte = material('trk2_matte', 0.9)
    bark, bark2, ring, ring2, hollow = C['bark'], C['bark2'], C['woodE'], C['wood'], C['door']

    # ── 통나무: 놀이 x 를 따라 눕는다(입구 = -x 끝). lathe 의 축(블렌더 z)을 블렌더 x 로 돌린다
    m = M(); rot = RY(90); x0 = -LOG_L / 2
    barkc = lambda p: mix(bark2, bark, sm(0.5 + p.z / (LOG_R * 1.6)) * 0.85 + 0.15 * (0.5 + 0.5 * math.sin(p.x * 23 + p.y * 7)))
    # 겉 껍질(입구의 테 → 몸통 → 막힌 끝 — 끝은 나이테 색)
    m.lathe([(LOG_IN, 0.0), (LOG_R * 0.97, 0.0), (LOG_R, 0.05), (LOG_R * 1.02, LOG_L * 0.5), (LOG_R, LOG_L - 0.05), (LOG_R * 0.94, LOG_L)], barkc, W(x0, LOG_R, 0), 18, rot)
    m.lathe([(LOG_R * 0.94, LOG_L), (LOG_R * 0.6, LOG_L + 0.005), (0, LOG_L + 0.008)], lambda p: mix(ring2, ring, 0.5 + 0.5 * math.sin(math.hypot(p.y, p.z - LOG_R) * 40)), W(x0, LOG_R, 0), 18, rot)
    m.lathe([(LOG_IN, 0.0), (LOG_IN + 0.04, 0.003), (LOG_R * 0.97, 0.003)], ring, W(x0 - 0.004, LOG_R, 0), 18, rot)     # 입구의 밝은 나이테 테
    m.lathe([(LOG_IN, 0.0), (LOG_IN * 0.98, 0.14), (0, 0.16)], hollow, W(x0, LOG_R, 0), 18, rot)                       # 어두운 속(눈이 반짝이는 곳)
    # 눈: 등에 길게 얹힌 눈 · 입구 위로 살짝 흘러내린 눈
    for (x, r, sx) in ((-0.5, 0.26, 1.5), (-0.1, 0.3, 1.6), (0.32, 0.27, 1.4), (0.62, 0.22, 1.2)):
        m.gball(r, x, LOG_R * 2 - 0.05, 0, lambda p: mix(C['snow2'], C['snow'], sm(0.4 + (p.z - LOG_R * 2) / 0.2)), (sx, 0.42, 1.05), 10)
    m.gball(0.16, x0 + 0.04, LOG_R * 1.86, 0.08, C['snow'], (1.0, 0.55, 1.3), 8)
    # 옹이 구멍(등 — 아기 부엉이가 숨는 곳): 껍질 테 + 어두운 구멍
    m.torus(0.12, 0.045, W(KNOT_X, LOG_R * 2 + 0.02, 0.0), bark2, segs=14, tube=6)
    m.disc(KNOT_X, 0.0, 0.11, 0.11, hollow, LOG_R * 2 + 0.035, 12)
    # 곁가지 그루터기 하나 · 둘레의 눈 둔덕
    m.limb((0.1, LOG_R * 1.3, -LOG_R * 0.8), (0.18, LOG_R * 1.6, -LOG_R * 1.45), 0.07, 0.05, barkc, 6)
    m.gball(0.08, 0.18, LOG_R * 1.62, -LOG_R * 1.47, C['snow'], (1.3, 0.5, 1.3), 6)
    for i in range(9):
        a = i / 9 * math.tau; m.gball(0.2 + 0.05 * math.sin(i * 2.1), math.cos(a) * (LOG_L * 0.5 + 0.08), 0.0, math.sin(a) * (LOG_R + 0.12), lambda p: mix(C['snow2'], C['snow'], sm(p.z / 0.12)), (1.5, 0.35, 1.0), 7)
    # 고드름 몇 개(입구 위)
    for k in range(4):
        z = -0.18 + k * 0.12; m.glathe([(0.025, 0), (0, -0.09 - 0.04 * (k % 2))], C['ice'], x0 + 0.01, LOG_R * 1.78 - abs(z) * 0.35, z, 5)
    m.done('log', matte, ground=0, ao=0.4, shade=0.05)

    # ── 토끼 발자국 한 벌(긴 뒷발 둘이 앞에 나란히 · 작은 앞발 둘이 뒤에 앞뒤로 — 깡충 뛴 자국)
    m = M(); wc = C['snow3']
    for sx in (-1, 1): m.disc(sx * 0.055, 0.07, 0.034, 0.085, wc, 0, 9, sx * -6)
    m.disc(-0.012, -0.075, 0.026, 0.03, wc, 0, 8); m.disc(0.014, -0.15, 0.026, 0.03, wc, 0, 8)
    m.done('printRabbit', matte, ao=0.0, shade=0.0)

def export():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
