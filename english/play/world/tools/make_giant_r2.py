"""음악 광장 「쉿! 거인이 자요」(M2) 2판에 도착하는 것 — 새벽의 해(학습설계 v1: 하늘이 밤에서 새벽으로 밝아 온다 · 해가 뜨면 깨워야 한다). 받아 온 모형 없음. 빚는 틀(Mk)은 make_lab.py 것.
실행(화면 없이):  blender -b --python english/play/world/tools/make_giant_r2.py   → english/play/world/assets/giant_r2.glb (300KB · 삼각형 8천 아래)
물체 이름이 약속이다(놀이 zones/giant/giant.js 가 2판일 때만 받아 이름으로 찾는다 · 둘 다 빛을 받지 않는 재질로 바꿔 쓴다):
  sun(둥근 해 — 가운데가 원점 · 얼굴은 앞(+z): 볼 · 웃는 눈 · 웃는 입) · sunRays(햇살 열두 가닥 — 가운데가 원점 · 놀이가 천천히 돌린다)
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z. 반지름 1.5(놀이가 먼 하늘 z = -24.5 에 놓는다).
"""
import bpy, math, os, sys
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, rgb, mix, RX, RY

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'giant_r2.glb'))
R = 1.5
C = {k: rgb(v) for k, v in dict(core='#fff6c2', mid='#ffd764', rim='#ffab4a', ray='#ffc65a', ray2='#ff9a4a', cheek='#ff9a8a', line='#a8552e').items()}
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0.0, min(1.0, (x - a) / (b - a))))

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); flat = material('giant_r2_flat', 1.0)
    # 해: 살짝 볼록한 원반(가운데가 밝다) + 볼 · 감았다 웃는 눈 ◠ ◠ · 웃는 입 ◡
    m = Mk(); disc = lambda p: mix(mix(C['core'], C['mid'], sst(0.2, 0.8, math.hypot(p.x, p.z) / R)), C['rim'], sst(0.82, 1.0, math.hypot(p.x, p.z) / R))
    m.lathe([(0, 0.16), (R * 0.4, 0.14), (R * 0.75, 0.09), (R * 0.95, 0.03), (R, 0)], disc, (0, 0, 0), 36, RX(90))
    for sx in (-1, 1):
        m.ball(0.27, (sx * 0.78, -0.12, -0.2), C['cheek'], (1, 0.25, 0.8), 10)
        m.torus(0.2, 0.045, (sx * 0.5, -0.17, 0.2), C['line'], arc=math.radians(150), rot=RY(-15), segs=10, tube=5)
    m.torus(0.42, 0.05, (0, -0.17, 0.02), C['line'], arc=math.radians(110), rot=RY(-215), segs=12, tube=5)
    m.done('sun', flat, ao=0.0, shade=0.0)
    # 햇살: 길고 짧은 세모가 번갈아 열두 가닥(해 뒤에 깔린다)
    m = Mk()
    for i in range(12):
        a = i / 12 * math.tau; L = 0.85 if i % 2 else 0.5; w = 0.2; d = Vector((math.cos(a), 0, math.sin(a))); t = Vector((-math.sin(a), 0, math.cos(a)))
        vs = [m.bm.verts.new(d * (R + 0.14) + t * w + Vector((0, 0.05, 0))), m.bm.verts.new(d * (R + 0.14) - t * w + Vector((0, 0.05, 0))), m.bm.verts.new(d * (R + 0.14 + L) + Vector((0, 0.05, 0)))]
        m.bm.faces.new(vs); m._paint(vs[:2], C['ray']); m._paint(vs[2:], C['ray2'])
    m.done('sunRays', flat, ao=0.0, shade=0.0)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
