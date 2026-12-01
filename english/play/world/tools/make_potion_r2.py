"""마법 연구소 · 자리 ③ 「무지개 물약」 2판(Purple · Orange · Green)에 도착하는 것 — 걸이에 더 걸리는 빈 병 셋 — 을 블렌더로 빚는다(학습설계 v1 · 묶음 8-1). 받아 온 모형 없음.
실행(화면 없이):  blender -b --python english/play/world/tools/make_potion_r2.py   → world/assets/potion_r2.glb
빚는 도구(Mk · PAL · material)는 make_lab.py 의 것을 그대로 쓴다. 솜씨는 make_lab_potion.py 의 병 넷과 맞춘다(유리 · 속 물 · 목 띠 · 코르크가 따로 — 색과 유리 재질은 놀이 코드가 입힌다).
빈 병은 큰 병 넷의 **사이사이**(걸이의 -0.7 · 0 · 0.7)에 걸린다 — 빨강과 노랑 사이 · 노랑과 파랑 사이 · 파랑과 하양 사이. 큰 병의 목 사이에 들어가게 작고 동글다(몸 반지름 0.145 · 길이 0.42).
물체 이름이 약속이다(놀이 zones/lab/stations/potion.js 가 자리를 정한다):
  hooks                걸이에 더 달린 금빛 고리 셋 + 작은 별 장식(가로대 가운데가 원점 — lab_potion.glb 의 rail 과 같은 원점)
  kglass_N · kliq_N · kband_N · kcork_N   (N = 0 · 1 · 2 — 매달린 꼭대기가 원점, 몸은 아래로)  0 동글 병 · 1 물방울 병 · 2 납작 병
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z.
"""
import bpy, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import make_lab as L
from make_lab import Mk, PAL, mix, rgb, RX, RY, RZ

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'potion_r2.glb'))
XS = (-0.7, 0.0, 0.7)                                                                  # 걸이에서의 자리(놀이 파일 T.R2.xs 와 맞춘다)
HANG = 0.065                                                                           # 병 입에서 매단 꼭대기까지(줄 고리)
# 병의 옆모습(반지름, 바닥에서의 높이) — 셋이 다르게
SHAPE = [
    [(0, 0), (0.07, 0.004), (0.122, 0.045), (0.145, 0.125), (0.126, 0.205), (0.072, 0.258), (0.05, 0.285), (0.048, 0.33), (0.064, 0.352)],      # 동글 병
    [(0, 0), (0.055, 0.0), (0.128, 0.04), (0.145, 0.1), (0.118, 0.18), (0.068, 0.25), (0.05, 0.29), (0.048, 0.335), (0.064, 0.356)],            # 물방울 병(아래가 통통)
    [(0, 0), (0.1, 0.0), (0.14, 0.03), (0.145, 0.105), (0.132, 0.15), (0.08, 0.215), (0.052, 0.262), (0.048, 0.33), (0.064, 0.352)],            # 납작 병(어깨가 넓다)
]

def _r_at(prof, z):
    for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
        if z0 <= z <= z1 and z1 > z0: return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
    return prof[-1][0]

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = L.material('potion_r2_matte', 0.7), L.material('potion_r2_gloss', 0.26)
    # ── 걸이에 더 달린 고리 셋(큰 병의 고리보다 조금 크게 · 작은 별이 하나씩 달려 새로 달린 것임이 보인다)
    m = Mk()
    for x in XS:
        m.torus(0.04, 0.013, (x, 0, -0.045), PAL['gold'], rot=RY(0), segs=14, tube=6)
        m.ball(0.03, (x, -0.05, 0.0), PAL['star'], (1, 0.6, 1), segs=10)
        for i in range(5):
            a = math.radians(90 + i * 72); m.ball(0.02, (x + math.cos(a) * 0.04, -0.05, math.sin(a) * 0.04), PAL['gold'], (1, 0.6, 1), segs=8)
    m.done('hooks', gloss, ao=0.15, shade=0.0)
    # ── 빈 병 셋(매달린 꼭대기가 원점)
    for n, prof in enumerate(SHAPE):
        H = prof[-1][1]; dz = -(H + HANG); at = (0, 0, dz)
        m = Mk(); m.lathe(prof, PAL['glass'], at, segs=20); m.done('kglass_%d' % n, gloss, ao=0.0, shade=0.0)
        top = H * 0.66; inner = [(0, 0.016)] + [(max(r - 0.018, 0.025), max(z, 0.016)) for r, z in prof[1:] if z < top] + [(max(_r_at(prof, top) - 0.018, 0.025), top), (0, top)]
        m = Mk(); m.lathe(inner, PAL['white'], at, segs=16); m.done('kliq_%d' % n, gloss, ao=0.0, shade=0.0)
        m = Mk(); z = H - 0.045; r = _r_at(prof, z)
        m.torus(r + 0.01, 0.02, (0, 0, dz + z), PAL['gold'], rot=RX(90), segs=16, tube=8)                                              # 목 띠(금빛 — 아직 색이 없다)
        m.torus(0.04, 0.009, (0, 0, -0.035), PAL['cream'] * 0.85, rot=RY(0), segs=12, tube=6)                                          # 매단 줄 고리
        m.done('kband_%d' % n, gloss, ao=0.15, shade=0.0)
        m = Mk(); m.lathe([(0, -0.025), (0.04, -0.025), (0.052, 0.026), (0.046, 0.04), (0, 0.044)], PAL['wood'], (0, 0, dz + H), 10); m.done('kcork_%d' % n, matte, ao=0.1, shade=0.0)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes')

if __name__ == '__main__':
    build()
