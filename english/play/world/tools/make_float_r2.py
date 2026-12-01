"""마법 연구소 · 자리 ② 「둥둥 띄우기」 2판(High · Low)에 도착하는 것 — 구름 선반 — 을 블렌더로 빚는다(학습설계 v1 · 묶음 8-1). 받아 온 모형 없음.
실행(화면 없이):  blender -b --python english/play/world/tools/make_float_r2.py   → world/assets/float_r2.glb
물체(이름이 약속이다 — 놀이 zones/lab/stations/float.js 가 지붕 위 하늘에 놓는다):
  cshelf   구름 선반. **윗면 가운데가 원점**(윗면이 높이 0 — 방울이 그 위에 걸터앉는다) · 가로 2.9 · 두께 0.6 · 깊이 0.8.
           윗면은 선반처럼 판판하고 아래는 몽글몽글하다. 위는 희고(살짝 햇빛 노랑) 아래는 하늘빛.
  cpuff    꼬마 구름(아랫면 가운데가 원점 · 가로 0.62) — 구름 선반을 누르면 높이 뜬 방울마다 하나씩 날아가 얹힌다(이슬 모자 — 무거워져 내려앉는다).
색은 꼭짓점 색 · 재질 하나(놀이가 먼 구름과 같은 「빛을 받지 않는 흰 재질」로 바꿔 끼운다). 색은 make_place_float.py 의 구름 색에 햇빛 노랑 하나만 더했다.
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z.
"""
import bpy, math, os, sys
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import make_lab as M
from make_lab import Mk, rgb, mix

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'float_r2.glb'))
P = {k: rgb(v) for k, v in dict(cloud='#ffffff', cloud2='#c3def4', deep='#a9cdec', sun='#fff3c4').items()}
FLAT = 0.6                # 덩이의 높이 눌림(윗면이 판판해 보이게)

def tone(top, depth):
    """높이에 따른 색: 윗면은 희고 햇빛 노랑이 살짝 · 아래로 갈수록 하늘빛."""
    def c(p):
        k = max(0.0, min(1.0, (p.z - top) / depth + 1.0)); col = mix(P['deep'], P['cloud2'], min(1.0, k * 2.2)); col = mix(col, P['cloud'], max(0.0, (k - 0.3) / 0.5) ** 0.8 if k > 0.3 else 0.0)
        return mix(col, P['sun'], 0.55 * max(0.0, (k - 0.9) / 0.1)) if k > 0.9 else col
    return c

def puff(m, x, y, r, top, col, sy=0.78, segs=18):
    """윗면이 top 높이에 닿는 납작한 덩이."""
    m.ball(r, (x, y, top - r * FLAT), col, (1.0, sy, FLAT), segs)

def shelf(mat):
    m = Mk(); c = tone(0.0, 0.62)
    for x, r in ((-1.02, 0.44), (-0.46, 0.53), (0.14, 0.56), (0.72, 0.5), (1.14, 0.38)): puff(m, x, 0.0, r, 0.0, c)             # 등줄기(윗면이 한 줄로 판판하다)
    for x, r in ((-1.32, 0.27), (1.4, 0.24)): puff(m, x, 0.02, r, -0.05, c, 0.8, 14)                                       # 양 끝의 작은 덩이
    for x, y, r in ((-0.78, -0.3, 0.3), (-0.12, -0.34, 0.33), (0.5, -0.31, 0.3), (0.98, -0.24, 0.22)): puff(m, x, y, r, -0.1, c, 0.8, 14)   # 앞으로 내민 덩이(걸터앉은 방울의 밑을 살짝 가린다)
    for x, y, r in ((-0.6, 0.3, 0.3), (0.3, 0.32, 0.32)): puff(m, x, y, r, -0.06, c, 0.8, 12)                              # 뒤
    return m.done('cshelf', mat, ao=0.32, shade=0.0)

def cap(mat):
    m = Mk(); c = tone(0.26, 0.26)
    for x, r, t in ((-0.17, 0.17, 0.2), (0.02, 0.21, 0.26), (0.19, 0.15, 0.18)): m.ball(r, (x, 0.0, t - r * 0.62), c, (1.0, 0.85, 0.62), 14)
    return m.done('cpuff', mat, ao=0.25, shade=0.0)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); mat = M.material('float_r2_matte', 0.9)
    shelf(mat); cap(mat)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes')

if __name__ == '__main__':
    build()
