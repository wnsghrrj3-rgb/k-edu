"""음악 광장 「빠르게 느리게」(M1) 2판에 도착하는 것 — 악단의 무대와 악기 셋(학습설계 v1: 악기가 넷으로 늘고 악단 몬스터가 무대에 오른다 — 누른 악기만 소리를 낸다).
받아 온 모형 없음. 빚는 틀(Mk)은 make_lab.py 것 · 색은 make_music.py 의 광장 색과 같은 집안(산호 · 크림 · 금 · 청록).
실행(화면 없이):  blender -b --python english/play/world/tools/make_music_r2.py   → english/play/world/assets/music_r2.glb (300KB · 삼각형 8천 아래)
물체 이름이 약속이다(놀이 zones/music/music.js 가 2판일 때만 받아 이름으로 찾는다):
  band(악단 무대 — 둥근 무대 뒤쪽에 놓는 낮은 단 · 밑동 가운데가 원점 · 윗면 높이 0.7 · 너비 4.6 · 깊이 1.1 · 앞(+z)에 줄무늬 치마와 금빛 꼬마전구)
  horn(나팔 — 부는 끝이 원점 · 앞(+z)으로 0.5 · 끝에 벌어진 나팔꽃) · tuba(큰 나팔 — 몸 가운데가 원점 · 나팔꽃은 위 앞으로) ·
  xylo(실로폰 — 받침 밑동 가운데가 원점 · 건반 윗면 높이 0.5 · 무지개 건반 일곱이 가로로 · 앞(+z)으로 살짝 기울었다)
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z.
"""
import bpy, math, os, sys
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'music_r2.glb'))
TOP, WID, DEP = 0.7, 4.6, 1.1                          # 무대 윗면 높이 · 너비 · 깊이 — music.js 의 T.R2.TOP 과 맞춘다
C = {k: rgb(v) for k, v in dict(
    plank='#e2a868', plank2='#c98a4c', rimA='#f6e7cf', rimB='#e8705a', gold='#ffd35c', gold2='#e9a93a', brass='#ffd35c', brass2='#d99a2e', brass3='#fff0a8',
    cream='#fbefd8', coral='#ef7b62', teal='#57b7b0', teal2='#3f958f', wood='#c98a52', wood2='#a66c3c', post='#5b4a7a', bulb='#fff3c0',
    k1='#ef6b5a', k2='#f6a04c', k3='#ffd35c', k4='#7cc66a', k5='#57b7b0', k6='#6f9be0', k7='#9d7fd0').items()}
clamp01 = lambda t: max(0.0, min(1.0, t))

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = material('music_r2_matte', 0.8), material('music_r2_gloss', 0.28)

    # ── 악단 무대: 모서리가 둥근 낮은 단(윗면 나무 널 · 앞은 산호 · 크림 세로 줄무늬 치마 · 윗단 금빛 테 · 앞 모서리에 꼬마전구 아홉)
    m = Mk(); hw, hd = WID / 2, DEP / 2; N = 14
    m.box((WID, DEP, TOP), (0, 0, TOP / 2), lambda p: C['plank'] if p.z > TOP - 0.02 else C['coral'], 0.08)
    for j in range(N):                                                                                                       # 앞 치마: 세로 줄무늬 판(줄마다 따로 — 색이 번지지 않게)
        x = (j + 0.5 - N / 2) * WID / N; m.box((WID / N * 0.98, 0.03, TOP - 0.14), (x, -hd - 0.012, TOP / 2 - 0.01), C['cream'] if j % 2 else C['coral'], 0.0)
    for j in range(7): m.box((0.03, DEP - 0.2, 0.012), ((j - 3) * WID / 7.4, 0, TOP + 0.003), C['plank2'], 0.0)                 # 윗면 널 틈
    m.box((WID + 0.04, 0.06, 0.07), (0, -hd - 0.02, TOP - 0.035), C['gold'], 0.02); m.box((WID + 0.04, 0.05, 0.06), (0, -hd - 0.015, 0.04), C['gold2'], 0.02)   # 위아래 금빛 테
    for i in range(9):                                                                                                       # 꼬마전구(앞 윗모서리)
        x = (i - 4) / 4 * (hw - 0.25); m.ball(0.055, (x, -hd - 0.02, TOP - 0.1), C['bulb'], segs=8)
    for sx in (-1, 1):                                                                                                       # 양 끝의 둥근 기둥머리(금빛 공)
        m.lathe([(0.09, 0), (0.07, 0.3), (0.05, 0.32)], C['post'], (sx * (hw - 0.12), -hd + 0.12, TOP), 10); m.ball(0.1, (sx * (hw - 0.12), -hd + 0.12, TOP + 0.38), C['gold'], segs=10)
    m.box((1.3, 0.34, 0.2), (0, -hd - 0.17, 0.1), lambda p: mix(C['plank2'], C['plank'], clamp01(p.z / 0.2)), 0.03)         # 가운데 앞 디딤판
    m.done('band', matte, ground=0, ao=0.35, shade=0.08)

    # ── 나팔(부는 끝이 원점 · 앞 -y 로 0.5): 가는 관 → 벌어진 나팔꽃 · 위에 단추 셋 · 아래로 감긴 고리
    m = Mk(); br = lambda p: mix(C['brass2'], C['brass'], 0.5 + 0.5 * math.sin(p.y * 40))
    m.lathe([(0.0, -0.01), (0.03, 0.0), (0.024, 0.04), (0.02, 0.32), (0.03, 0.38), (0.06, 0.44), (0.12, 0.49), (0.135, 0.5), (0.11, 0.5), (0.0, 0.47)], br, (0, 0, 0), 18, RX(90))
    for k in range(3): m.lathe([(0.018, 0), (0.018, 0.08), (0.03, 0.085), (0.03, 0.1), (0, 0.105)], C['brass3'], (0, -0.14 - k * 0.055, 0.015), 8)
    m.torus(0.05, 0.016, (0, -0.2, -0.05), C['brass2'], rot=RZ(90) @ RX(0), segs=14, tube=6)
    m.done('horn', gloss, ao=0.15, shade=0.0)

    # ── 큰 나팔(몸 가운데가 원점): 세운 통 · 둥글게 감긴 관 · 위로 활짝 벌어진 나팔꽃(조금 앞으로 기울었다)
    m = Mk(); br = lambda p: mix(C['brass2'], C['brass'], clamp01(0.55 + p.z * 1.4))
    m.lathe([(0.0, -0.27), (0.1, -0.27), (0.13, -0.22), (0.13, 0.1), (0.1, 0.16), (0.08, 0.2)], br, (0, 0, 0), 20)
    m.torus(0.17, 0.045, (0, 0, -0.04), C['brass2'], rot=RX(90), segs=20, tube=8)
    m.lathe([(0.08, 0.0), (0.085, 0.08), (0.12, 0.18), (0.2, 0.25), (0.29, 0.28), (0.3, 0.29), (0.26, 0.29), (0.0, 0.22)], lambda p: mix(C['brass'], C['brass3'], clamp01((p.z - 0.3) * 3)), (0, 0.02, 0.18), 24, RX(-14))
    for k in range(3): m.ball(0.032, (0.13, -0.02 - k * 0.06, 0.02 + k * 0.03), C['brass3'], segs=8)
    m.done('tuba', gloss, ao=0.2, shade=0.0)

    # ── 실로폰(받침 밑동 가운데가 원점 · 건반 윗면 0.5): 나무 틀 둘 · 무지개 건반 일곱(왼쪽이 길고 오른쪽이 짧다) · X 자 다리
    m = Mk(); cols = [C['k1'], C['k2'], C['k3'], C['k4'], C['k5'], C['k6'], C['k7']]; tilt = RX(-12); base = Vector((0, 0, 0.44))
    for sy in (-1, 1): m.box((0.92, 0.05, 0.05), base + tilt @ Vector((0, sy * 0.13, 0)), C['wood2'], 0.015, tilt)
    for i, c in enumerate(cols):
        x = (i - 3) * 0.125; L = 0.36 - i * 0.022
        m.box((0.1, L, 0.035), base + tilt @ Vector((x, 0, 0.045)), c, 0.012, tilt)
        for sy in (-1, 1): m.ball(0.012, base + tilt @ Vector((x, sy * 0.13, 0.068)), C['brass3'], segs=6)
    for sx in (-1, 1):
        for sy in (-1, 1): m.lathe([(0.02, 0), (0.02, 0.47)], C['wood'], (sx * 0.34, sy * 0.12, 0), 6, Matrix.Rotation(math.radians(sy * 12), 3, 'X'))
        m.box((0.04, 0.3, 0.04), (sx * 0.34, 0, 0.12), C['wood2'], 0.01)
    m.done('xylo', gloss, ground=0, ao=0.25, shade=0.04)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
