"""모험 기차 · T1 「출발! 멈춰!」 2판에 「도착」하는 것 — 건널목 신호등과 레버의 눈금판(학습설계 v1 · 자료 data/learn.js 의 acts.T1.r2). 받아 온 모형 없음.
빚는 틀(TMk · 놀이 좌표 P · 빛깔 C)은 make_train.py 것을 그대로 쓴다(그 기차 · 건널목과 같은 솜씨와 색).
실행(화면 없이):  blender -b --python english/play/world/tools/make_train_r2.py   → english/play/world/assets/train_r2.glb (300KB 아래 · 삼각형 8천 아래)
물체 이름이 약속이다(놀이 zones/train/train.js 가 2판일 때만 받아 이름으로 집어 쓴다 — 자리는 놀이가 정한다):
  signal  건널목 신호등(기둥 밑 가운데가 원점 · 높이 약 2.2). 등 둘의 자리: 빨강 (0, SIG_R, LENS_Z) · 초록 (0, SIG_G, LENS_Z) — 렌즈는 놀이가 lamp 를 붙인다. 꼭대기에 작은 금빛 종
  lamp    신호등 렌즈(가운데가 원점 · 볼록한 쪽이 +z(카메라 쪽) · 반지름 LAMP_R). 흰빛 — 놀이가 재질을 갈아 빨강 · 초록으로 켜고 끈다
  notch   레버 눈금판(레버 밑동이 원점 · 레버 뒤에 붙는 부채꼴 · 앞면이 +z). 눈금 둘: 빨강 = 선 각(-14°) · 초록 = 가는 각(36°, 느리게 ~ 빠르게의 가운데)
좌표: 놀이 좌표(x 오른쪽 · y 위 · z 카메라 쪽).
"""
import bpy, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import material, rgb, mix
from make_train import TMk, P, C, RZP, ALONG_Z, sm

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'train_r2.glb'))
SIG_R, SIG_G, LENS_Z, LAMP_R = 1.86, 1.42, 0.13, 0.16         # train.js 의 T2.SIG 와 맞춘다
NOTCH_R, NOTCH_A = 0.6, (-30.0, 66.0)                          # 눈금판 반지름 · 벌어진 각(위에서 +x 쪽으로 잰다 — 레버 각과 같은 잣대)
MARK = ((-14.0, 'red'), (36.0, 'green'))
K = {k: rgb(v) for k, v in dict(green='#3fcf6a', green2='#2a9e4c', redl='#ff4a3a', back='#2f2c3c', back2='#454157', hood='#3b3848').items()}

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = material('train2_matte', 0.8), material('train2_gloss', 0.35)

    # ── 신호등: 줄무늬 받침 · 기둥 · 둥근 등판(등 둘 + 챙) · 금빛 종
    m = TMk()
    m.b(0.46, 0.14, 0.46, 0, 0.07, 0, lambda p: C['yellow'] if int((p.x - p.y) * 9) % 2 else C['dark'], bev=0.03)        # 노랑 · 검정 빗금 받침
    m.l([(0, 0.12), (0.06, 0.12), (0.05, 1.12), (0.0, 1.12)], 0, 0, 0, lambda p: C['white'] if int(p.z / 0.2) % 2 else C['red'], 8)   # 기둥(빨강 · 하양 띠 — 건널목 표지와 같은 말씨)
    hy, hh = (SIG_R + SIG_G) / 2, SIG_R - SIG_G + 0.5
    m.b(0.5, hh, 0.12, 0, hy, 0.02, lambda p: mix(K['back'], K['back2'], sm((p.z - hy + hh / 2) / hh)), bev=0.06)       # 등판(위아래로 긴 둥근 판)
    m.b(0.58, hh + 0.08, 0.04, 0, hy, -0.05, C['teal2'], bev=0.03)                                                        # 등판 테(기관차의 청록)
    for y in (SIG_R, SIG_G):
        m.l([(LAMP_R + 0.035, 0), (LAMP_R + 0.035, 0.025), (LAMP_R + 0.005, 0.025), (LAMP_R + 0.005, 0)], 0, y, LENS_Z - 0.06, C['gold'], 18, ALONG_Z)   # 렌즈 테
        for dz in (0.0, 0.05, 0.1): m.torus(LAMP_R + 0.045, 0.026, P(0, y, LENS_Z - 0.02 + dz), K['hood'], arc=math.pi, segs=10, tube=5)   # 챙(위쪽 반 고리 셋을 겹쳐 앞으로 내민 꼴)
    m.b(0.12, 0.14, 0.1, 0, 1.18, 0, C['dark'])                                                                           # 등판과 기둥 이음
    m.l([(0, 0), (0.12, 0), (0.11, 0.06), (0.08, 0.14), (0.03, 0.19), (0, 0.2)], 0, hy + hh / 2 + 0.02, 0, C['gold'], 12)   # 종
    m.o(0.035, 0, hy + hh / 2 + 0.24, 0, C['gold2'], segs=6)
    m.fin('signal', gloss, angle=60, ground=0, ao=0.35, shade=0.0)

    # ── 렌즈(흰 볼록 — 놀이가 빛깔을 넣는다)
    m = TMk(); m.l([(LAMP_R, 0), (LAMP_R * 0.92, 0.05), (LAMP_R * 0.62, 0.095), (0, 0.115)], 0, 0, 0, C['white'], 18, ALONG_Z)
    m.fin('lamp', gloss, angle=80, ao=0.0, shade=0.0)

    # ── 레버 눈금판: 크림 부채꼴 · 금빛 테 · 이 · 눈금 둘(빨강 · 초록 홈)
    m = TMk(); a0, a1 = NOTCH_A; n = 16; c = m.bm.verts.new(P(0, 0, -0.04)); ring = []; back = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n); ring.append(m.bm.verts.new(P(math.sin(a) * NOTCH_R, math.cos(a) * NOTCH_R, -0.04)))
    for i in range(n): m.bm.faces.new((c, ring[i + 1], ring[i]))
    m._paint(ring + [c], lambda p: mix(C['cream2'], C['cream'], sm(p.z / NOTCH_R)))
    for i in range(n): a = math.radians(a0 + (a1 - a0) * (i + 0.5) / n); m.b(0.05, 0.08, 0.03, math.sin(a) * (NOTCH_R - 0.01), math.cos(a) * (NOTCH_R - 0.01), -0.035, C['gold2'], RZP(-(a0 + (a1 - a0) * (i + 0.5) / n)))   # 테의 이
    for deg, col in MARK:
        a = math.radians(deg); m.b(0.09, 0.3, 0.035, math.sin(a) * (NOTCH_R - 0.2), math.cos(a) * (NOTCH_R - 0.2), -0.02, K['redl'] if col == 'red' else K['green'], RZP(-deg), bev=0.02)
        m.o(0.06, math.sin(a) * (NOTCH_R + 0.06), math.cos(a) * (NOTCH_R + 0.06), -0.03, K['redl'] if col == 'red' else K['green'], segs=10)
    m.l([(0, 0), (0.1, 0), (0.1, 0.03), (0, 0.03)], 0, 0, -0.06, C['gold'], 10, ALONG_Z)
    m.fin('notch', matte, angle=60, ao=0.2, shade=0.0)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
