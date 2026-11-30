"""마을의 새 집 넷(묶음 7-0 — 새 구역 넷으로 들어가는 문)을 블렌더로 빚는다. 받아 온 모형 없음.
실행(화면 없이):  blender -b --python english/play/world/tools/make_village2.py   → world/assets/village2.glb
물체: village2(기차역 · 탐정의 집 · 음악 광장의 회전목마 · 농장 헛간 — 제자리에. 언덕 위 세 집 아래, 길 앞쪽 풀밭에 나란히).
자리는 make_forest.py 의 땅과 같은 식으로 높이를 잰다(HOUSES — 놀이 intro.js 의 T.PLACE 와 맞춘다). 글자 없이 그림만으로 무엇을 하는 곳인지 보이게: 기차 · 돋보기 · 북과 목마 · 건초와 울타리.
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z.
"""
import bpy, math, os, sys
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import make_lab as M
from make_lab import Mk, rgb, mix, RX, RY, RZ
import make_forest as F

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'village2.glb'))
P = dict(F.P); P.update({k: rgb(v) for k, v in dict(brick='#d9705a', brick2='#b8523f', teal='#3f8f95', teal2='#2c6b74', night='#3d4a78', engine='#e8493f', engine2='#2f3a55', steam='#ffffff', glass='#cfeefa', tent='#ff9ebb', tent2='#fff3d6',
     barn='#d9503f', barn2='#a8382c', hay='#f0cf6a', hay2='#d9b24e', rail='#8a8f9a', drum='#f08a3c', horse='#f7ebd5', mane='#9b8ad4').items()})
HOUSES = dict(train=(7.3, 0.9), detective=(8.9, 1.25), music=(10.5, 1.65), field=(12.1, 2.2))      # 블렌더 (x, y) — 길 아래 풀밭에 왼쪽 앞에서 오른쪽 뒤로
def gz(x, y): return 2.1 * max(0, min(1, (x - 3.0) / 6.5)) ** 1.6 * max(0, min(1, (y + 0.4) / 3.0)) + 0.05 * math.sin(x * 1.3) * math.sin(y * 1.1)   # make_forest.py 의 땅 높이

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); matte = M.material('village2_matte', 0.85)
    m = Mk()
    # ── 기차역: 낮은 집 + 시계 + 승강장, 앞에 작은 빨간 기관차
    x, y = HOUSES['train']; z = gz(x, y) - 0.06
    m.box((1.05, 0.7, 0.62), (x, y, z + 0.31), P['cream'], 0.04); m.box((1.25, 0.95, 0.1), (x, y, z + 0.66), P['brick'], 0.03); m.lathe([(0, 0), (0.52, 0), (0.34, 0.3), (0, 0.42)], P['brick2'], (x, y, z + 0.7), 4, RZ(45))
    m.lathe([(0, 0), (0.15, 0), (0.15, 0.04), (0, 0.04)], P['white'], (x, y - 0.38, z + 0.98), 16, RX(90)); m.torus(0.15, 0.03, (x, y - 0.38, z + 0.98), P['dark'])                       # 시계
    m.box((0.02, 0.02, 0.1), (x, y - 0.41, z + 1.02), P['dark'], 0.0); m.box((0.08, 0.02, 0.02), (x + 0.03, y - 0.41, z + 0.98), P['dark'], 0.0)
    m.box((0.24, 0.05, 0.36), (x - 0.3, y - 0.35, z + 0.2), P['wood2'], 0.02); m.box((0.3, 0.05, 0.22), (x + 0.28, y - 0.35, z + 0.36), P['glow'], 0.02)
    m.box((1.5, 0.3, 0.1), (x, y - 0.55, z + 0.05), P['rock'], 0.02)                                                                                                                         # 승강장
    for i in range(2): m.box((1.7, 0.03, 0.03), (x, y - 0.82 - i * 0.2, gz(x, y - 0.9) + 0.03), P['rail'], 0.0)                                                                                           # 철길
    for i in range(7): m.box((0.06, 0.34, 0.03), (x - 0.75 + i * 0.25, y - 0.92, gz(x, y - 0.9) + 0.012), P['bark2'], 0.0)
    ex, ey, ez = x - 0.2, y - 0.92, gz(x, y - 0.9) + 0.05                                                                                                                                                # 기관차
    m.lathe([(0, 0), (0.15, 0), (0.15, 0.48), (0.13, 0.5), (0, 0.5)], P['engine'], (ex - 0.16, ey, ez + 0.2), 14, RY(90)); m.box((0.3, 0.32, 0.36), (ex + 0.38, ey, ez + 0.27), P['engine'], 0.04)
    m.box((0.36, 0.36, 0.05), (ex + 0.38, ey, ez + 0.47), P['engine2'], 0.02); m.lathe([(0, 0), (0.05, 0), (0.05, 0.14), (0.085, 0.2), (0, 0.2)], P['engine2'], (ex - 0.04, ey, ez + 0.33), 10)
    for dx in (-0.06, 0.16, 0.4): m.lathe([(0, 0), (0.085, 0), (0.085, 0.04), (0, 0.04)], P['engine2'], (ex + dx, ey - 0.19, ez + 0.085), 12, RX(90)); m.ball(0.03, (ex + dx, ey - 0.2, ez + 0.085), P['gold'], (1, 0.5, 1), 8)
    for i, r in enumerate((0.09, 0.12, 0.15)): m.ball(r, (ex - 0.02 + i * 0.1, ey, ez + 0.66 + i * 0.17), P['steam'], (1, 1, 0.9), 12)                                                   # 김
    # ── 탐정의 집: 키 크고 살짝 기운 청록 집 + 뾰족 지붕 + 큰 돋보기 간판
    x, y = HOUSES['detective']; z = gz(x, y) - 0.06
    m.box((0.8, 0.66, 1.15), (x, y, z + 0.575), P['teal'], 0.05, RY(-3)); m.lathe([(0, 0), (0.66, 0), (0.3, 0.5), (0, 0.95)], P['night'], (x + 0.05, y, z + 1.14), 4, RZ(45))
    m.box((0.22, 0.05, 0.42), (x - 0.02, y - 0.33, z + 0.23), P['wood2'], 0.02); m.lathe([(0, 0), (0.13, 0), (0.13, 0.04), (0, 0.04)], P['glow'], (x + 0.02, y - 0.34, z + 0.84), 16, RX(90)); m.torus(0.13, 0.03, (x + 0.02, y - 0.34, z + 0.84), P['teal2'])
    gx, gy, gz2 = x + 0.62, y - 0.3, z + 0.7                                                                                                                                                # 돋보기
    m.torus(0.24, 0.05, (gx, gy, gz2), P['gold']); m.lathe([(0, 0), (0.22, 0), (0.22, 0.02), (0, 0.02)], P['glass'], (gx, gy + 0.01, gz2), 20, RX(90))
    m.lathe([(0, 0), (0.045, 0), (0.045, 0.36), (0, 0.36)], P['wood2'], (gx + 0.18, gy, gz2 - 0.18), 10, RY(135)); m.box((0.05, 0.05, 0.5), (gx + 0.18, gy + 0.05, z + 0.2), P['bark2'], 0.01)
    # ── 음악 광장: 줄무늬 지붕의 작은 회전목마 + 앞에 큰 북
    x, y = HOUSES['music']; z = gz(x, y) - 0.06
    m.lathe([(0, 0), (0.62, 0), (0.62, 0.1), (0, 0.1)], P['tent2'], (x, y, z), 20)
    stripe = lambda p, x=x, y=y: P['tent'] if int((math.atan2(p.y - y, p.x - x) / math.tau + 1) * 10) % 2 else P['tent2']
    m.lathe([(0.7, 0), (0.7, 0.07), (0.55, 0.1), (0, 0.5)], stripe, (x, y, z + 0.82), 20); m.lathe([(0, 0), (0.05, 0), (0.05, 0.86), (0, 0.86)], P['gold'], (x, y, z + 0.05), 10); m.ball(0.07, (x, y, z + 1.36), P['gold'], (1, 1, 1), 10)
    for i in range(4):
        a = i / 4 * math.tau + 0.5; hx, hy = x + math.cos(a) * 0.42, y + math.sin(a) * 0.42; hz = z + 0.34 + 0.07 * (i % 2)
        m.lathe([(0, 0), (0.015, 0), (0.015, 0.74), (0, 0.74)], P['gold'], (hx, hy, z + 0.1), 6)
        m.ball(0.12, (hx, hy, hz), P['horse'] if i % 2 else P['mane'], (1.25, 0.8, 0.85), 12); m.ball(0.075, (hx + 0.12, hy, hz + 0.09), P['horse'] if i % 2 else P['mane'], (1, 0.8, 1), 10)
    dx, dy = x + 0.15, y - 0.85; dz = gz(dx, dy)                                                                                                                                           # 큰 북
    m.lathe([(0, 0), (0.2, 0), (0.22, 0.14), (0.2, 0.28), (0, 0.28)], P['drum'], (dx, dy, dz), 16); m.lathe([(0, 0.27), (0.19, 0.27), (0, 0.3)], P['cream'], (dx, dy, dz), 16); m.torus(0.205, 0.022, (dx, dy, dz + 0.27), P['gold'], rot=RX(90))
    # ── 농장: 빨간 헛간 + 흰 테두리 문 + 건초 + 울타리
    x, y = HOUSES['field']; z = gz(x, y) - 0.06
    m.box((1.1, 0.78, 0.7), (x, y, z + 0.35), P['barn'], 0.04); m.box((0.86, 0.84, 0.86), (x, y, z + 0.7), P['barn2'], 0.03, RY(45))                                                          # 모로 세운 상자 = 맞배지붕
    m.box((0.4, 0.05, 0.46), (x, y - 0.4, z + 0.25), P['cream'], 0.02); m.box((0.3, 0.06, 0.36), (x, y - 0.41, z + 0.22), P['barn2'], 0.02)
    for sx in (-1, 1): m.box((0.04, 0.07, 0.48), (x + sx * 0.0, y - 0.42, z + 0.22), P['cream'], 0.0, RY(sx * 38))
    m.lathe([(0, 0), (0.09, 0), (0.09, 0.03), (0, 0.03)], P['cream'], (x, y - 0.43, z + 0.98), 12, RX(90))
    m.lathe([(0, 0), (0.17, 0), (0.17, 0.26), (0, 0.26)], lambda p: mix(P['hay'], P['hay2'], 0.5 + 0.5 * math.sin(p.z * 60)), (x - 0.98, y - 0.5, gz(x - 0.98, y - 0.5) + 0.17), 14, RY(90))               # 건초
    for i in range(5):
        fx, fy = x - 1.2 + i * 0.3, y - 0.95; fz = gz(fx, fy); m.box((0.05, 0.05, 0.3), (fx, fy, fz + 0.14), P['cream'], 0.01)
        if i < 4: m.box((0.3, 0.03, 0.04), (fx + 0.15, fy, (fz + gz(fx + 0.3, fy)) / 2 + 0.2), P['cream'], 0.0, RY(-math.degrees(math.atan2(gz(fx + 0.3, fy) - fz, 0.3))))
    m.done('village2', matte, ao=0.3, shade=0.0)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes')
    for k, (x, y) in HOUSES.items(): print('PLACE', k, [round(x, 2), round(gz(x, y) + 0.55, 2), round(-y, 2)])

if __name__ == '__main__':
    build()
