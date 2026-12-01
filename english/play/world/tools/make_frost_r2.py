"""마법 연구소 · 자리 ④ 「얼음과 불」 2판(Ice · Water · Snow)에 도착하는 것 — 대접 셋과 더 쌓인 눈 — 을 블렌더로 빚는다(학습설계 v1 · 묶음 8-1). 받아 온 모형 없음.
실행(화면 없이):  blender -b --python english/play/world/tools/make_frost_r2.py   → world/assets/frost_r2.glb (300KB · 삼각형 8천 아래)
빚는 틀(Mk)과 색(PAL)은 make_lab.py 것, 눈 · 얼음 색은 make_lab_frost.py · make_place_frost.py 의 것을 그대로 쓴다.
물체(이름이 약속이다 — 놀이 zones/lab/stations/frost.js 의 createR2 가 자리를 정한다):
  r2tray   대접 셋을 얹는 나무 쟁반(윗면 가운데가 원점 · 윗면 높이 0 · 가로 2.2 · 깊이 0.62 · 두께 0.05) — 대접 자리 세 곳에 옅은 고리 무늬
  r2bowl   작은 대접(바닥 가운데가 원점 · 테두리 반지름 0.28 · 높이 0.2 · 안쪽 바닥 0.04). 겉은 하늘빛 · 안은 크림 · 테두리에 흰 눈송이 띠
  r2ice    대접에서 언 얼음(바닥이 원점 · 반지름 0.22 · 높이 0.15 — 코드에서 물 높이만큼 늘인다)
  r2snow   대접에 쌓인 눈 더미(바닥이 원점 · 반지름 0.25 · 테두리 위로 소복이 — 높이 0.3)
  r2drift  더 쌓인 눈(제자리에 놓인 채로 — 장소 묶음에 들어간다): 탁자 왼쪽 뒤 가장자리의 눈 둑 · 탁자 왼쪽 끝 옆과 앞마당 왼쪽의 큰 눈 더미 · 뒤 눈 둔덕 앞의 눈 무더기
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z. 땅은 y = -2.5.
"""
import bpy, math, os, sys
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, PAL, rgb, mix, RX

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'frost_r2.glb'))
C = {k: rgb(v) for k, v in dict(ice='#dff3ff', ice2='#8fd0ff', snow='#ffffff', snow2='#cfe2f6', snow3='#b7cbe8', glaze='#bfe3f7', glaze2='#8cc8ec', flake='#ffffff').items()}
GROUND = -2.5
smooth = lambda t: max(0.0, min(1.0, t))
W = lambda x, y, z: Vector((x, -z, y))               # 놀이 좌표 → 블렌더 좌표

def dome(m, x, z, rx, rz, top, col, base, segs=14, rings=4, sharp=0.7):
    """땅(base)에 놓인 반쪽 알 — 눈 더미. (x, z) 가운데 · rx 가로 · rz 깊이 · 마루 높이 top(놀이 좌표)."""
    rows = []
    for i in range(rings):
        a = i / rings * math.pi / 2; k = math.cos(a) ** sharp; h = base + (top - base) * math.sin(a)
        rows.append([m.bm.verts.new(W(x + math.cos(j / segs * math.tau) * rx * k, h, z + math.sin(j / segs * math.tau) * rz * k)) for j in range(segs)])
    cap = m.bm.verts.new(W(x, top, z))
    for a, b in zip(rows, rows[1:]):
        for j in range(segs): m.bm.faces.new((a[j], a[(j + 1) % segs], b[(j + 1) % segs], b[j]))
    for j in range(segs): m.bm.faces.new((rows[-1][j], rows[-1][(j + 1) % segs], cap))
    vs = [v for r in rows for v in r] + [cap]; m._paint(vs, col); return vs

def tray(matte):
    m = Mk(); hw, hd, t = 1.1, 0.31, 0.05
    m.box((hw * 2, hd * 2, t), (0, 0, -t / 2), lambda p: mix(PAL['wood2'], PAL['wood'], 0.35 + 0.15 * math.sin(p.x * 9.0)), 0.025)
    for x in (-0.72, 0.0, 0.72):                                                                                   # 대접 자리: 옅은 고리
        m.torus(0.3, 0.012, (x, 0, 0.002), PAL["wood3"], rot=RX(90), segs=24, tube=4)
    for sx in (-1, 1): m.box((0.06, 0.18, 0.03), (sx * (hw - 0.05), 0, 0.012), PAL['wood3'], 0.01)                  # 양 끝 손잡이 턱
    m.done('r2tray', matte, ground=-t, ao=0.3)

def bowl(gloss):
    m = Mk()
    def col(p):
        r = math.hypot(p.x, p.y)
        if p.z > 0.185: return C['flake']                                                                         # 흰 테두리
        if r < 0.235 and p.z > 0.035: return PAL['cream']                                                         # 안쪽
        return mix(C['glaze2'], C['glaze'], smooth(p.z / 0.16))
    m.lathe([(0, 0), (0.17, 0), (0.24, 0.04), (0.28, 0.15), (0.285, 0.19), (0.27, 0.205), (0.25, 0.19), (0.215, 0.07), (0.15, 0.045), (0, 0.04)], col, segs=30)
    for i in range(6):                                                                                             # 겉의 눈송이 점 여섯
        a = i / 6 * math.tau; m.ball(0.026, (math.cos(a) * 0.262, math.sin(a) * 0.262, 0.11), C['flake'], (1, 1, 1), 6)
    m.done('r2bowl', gloss, ground=0, ao=0.3)

def ice(gloss):
    m = Mk(); m.lathe([(0, 0.0), (0.16, 0.0), (0.215, 0.05), (0.225, 0.11), (0.19, 0.15), (0, 0.155)], lambda p: mix(C['ice2'], C['ice'], smooth(p.z / 0.13)), segs=9)
    m.done('r2ice', gloss, ao=0.0, shade=0.0)

def snow(matte):
    m = Mk(); sn = lambda p: mix(C['snow2'], C['snow'], smooth(p.z / 0.22))
    m.lathe([(0, 0.3), (0.1, 0.29), (0.19, 0.24), (0.245, 0.15), (0.25, 0.06), (0.23, 0)], sn, segs=18)
    for x, y, r in ((0.13, 0.08, 0.08), (-0.12, -0.07, 0.09), (-0.05, 0.14, 0.07)): m.ball(r, (x, y, 0.2), sn, (1, 1, 0.75), 8)
    m.done('r2snow', matte, ao=0.2, shade=0.0)

def drift(matte):
    m = Mk(); sh = lambda base, h: (lambda p: mix(C['snow3'], C['snow'], smooth((p.z - base) / h) ** 0.7))
    # 탁자 왼쪽 뒤 가장자리의 눈 둑(놀이판 밖 — 물건이 미끄러지는 범위 z > -1.0 보다 뒤)
    for x, rx, h in ((-3.1, 0.42, 0.3), (-2.5, 0.5, 0.36), (-1.85, 0.45, 0.27), (-1.3, 0.34, 0.18)):
        dome(m, x, -1.17, rx, 0.17, h, sh(0.0, h), 0.0, segs=12, rings=3)
    # 탁자 왼쪽 앞 모서리의 눈 무더기(물건이 미끄러지는 범위 밖 — x < -3.0 · z > 0.9)
    for x, z, rx, rz, h in ((-3.32, 1.08, 0.36, 0.22, 0.3), (-2.92, 1.18, 0.26, 0.14, 0.17)):
        dome(m, x, z, rx, rz, h, sh(0.0, h), 0.0, segs=12, rings=3)
    # 탁자 왼쪽 앞 다리에 기대 쌓인 큰 눈 더미(가로 화면 왼쪽 아래 — 탁자 앞판 바로 밑까지) · 왼쪽 끝 옆 · 앞마당 왼쪽(세로 화면에서 탁자 아래로 보인다)
    for x, z, rx, rz, top in ((-2.9, 1.6, 1.45, 0.62, -0.62), (-1.3, 1.75, 0.9, 0.5, -1.1), (-4.55, 0.3, 1.0, 1.1, -0.1), (-4.35, -1.4, 0.85, 0.7, -0.5), (-3.1, 2.6, 1.5, 0.9, -1.6), (-1.2, 3.3, 1.1, 0.7, -2.0), (-5.3, 3.4, 1.4, 1.0, -1.7)):
        dome(m, x, z, rx, rz, top, sh(GROUND, top - GROUND), GROUND, segs=16, rings=5)
    # 뒤 눈 둔덕 앞(탁자 뒤 가장자리 위로 마루가 올라와 보인다)
    for x, z, rx, rz, top in ((-1.4, -2.3, 1.2, 0.7, -0.25), (-3.6, -2.5, 1.3, 0.8, -0.2)):
        dome(m, x, z, rx, rz, top, sh(GROUND, top - GROUND), GROUND, segs=16, rings=5)
    m.done('r2drift', matte, ground=GROUND, ao=0.25, shade=0.0)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); matte, gloss = material('frost_r2_matte', 0.86), material('frost_r2_gloss', 0.2)
    tray(matte); bowl(gloss); ice(gloss); snow(matte); drift(matte)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build()
