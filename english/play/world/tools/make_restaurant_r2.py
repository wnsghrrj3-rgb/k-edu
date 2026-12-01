"""몬스터 식당 2판 — 조리대에 「도착」하는 것(아이스크림 통 · 꿀단지)을 블렌더로 빚는다. 받아 온 모형 없음.
실행(화면 없이):  blender -b --python english/play/world/tools/make_restaurant_r2.py   → world/assets/restaurant_r2.glb
물체 이름이 약속이다: tray(둘을 받친 나무 쟁반 — 바닥이 높이 0) / tub(아이스크림 통 — 바닥 0, 가운데가 원점의 가로) / pot(꿀단지 — 바닥 0)
  / icecream(콘 아이스크림 — 가운데가 원점, 먹는 것) / honey(꿀이 듬뿍 묻은 꿀 막대 — 가운데가 원점, 먹는 것).
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z. 색과 솜씨는 make_food.py(식당 1판)에 맞춘다.
"""
import bpy, math, os, sys
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import make_lab as M
from make_lab import Mk, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'restaurant_r2.glb'))
P = {k: rgb(v) for k, v in dict(wood='#dba869', wood2='#b97c48', wood3='#9a6238', white='#ffffff', cream='#fbf1dc', sky='#83c9ea', sky2='#5aa9e6', coral='#f29a83', mint='#a9e4ef', ice='#e9f8ff',
     cone='#e0a45a', cone2='#c98a3e', honey='#ffb52e', honey2='#f08a12', honey3='#ffd766', pink='#ff9ebb', berry='#e23b4e', clay='#f3cf94', clay2='#d99548', label='#fff3de').items()}

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = M.material('r2_matte', 0.8), M.material('r2_gloss', 0.28)

    # ── 쟁반(둘을 한 묶음으로 보이게 — 새로 온 것의 자리)
    m = Mk(); m.box((1.02, 0.34, 0.045), (0, 0, 0.0225), lambda p: mix(P['wood'], P['wood2'], 0.2 + 0.14 * math.sin(p.x * 9)), 0.02)
    m.box((1.06, 0.38, 0.02), (0, 0, 0.01), P['wood3'], 0.008)
    for sx in (-1, 1): m.torus(0.07, 0.02, (sx * 0.53, 0, 0.03), P['coral'], rot=RX(90), segs=14, tube=8)                    # 양 끝의 손잡이 고리
    m.done('tray', matte, ground=0, ao=0.4, shade=0.05)

    # ── 아이스크림 통: 하늘빛 줄무늬 종이 통 + 안에 소복한 아이스크림 + 서리 낀 테두리
    m = Mk(); stripe = lambda p: P['white'] if math.sin(math.atan2(p.y, p.x) * 7) > 0.15 else P['sky']
    m.lathe([(0, 0), (0.15, 0), (0.165, 0.012), (0.2, 0.25), (0.205, 0.262), (0.19, 0.265), (0.185, 0.24), (0, 0.22)], stripe, segs=28)
    m.torus(0.2, 0.018, (0, 0, 0.258), P['sky2'], rot=RX(90), segs=28, tube=8)
    for x, y, r, c in ((-0.07, 0.03, 0.105, 'mint'), (0.08, 0.04, 0.1, 'ice'), (0.0, -0.07, 0.1, 'pink')): m.ball(r, (x, y, 0.245), P[c], (1, 1, 0.75), 16)   # 통 안의 세 덩이
    m.done('tub', matte, ground=0, ao=0.4, shade=0.1)

    # ── 꿀단지: 통통한 흙빛 단지 + 넘쳐 흐르는 꿀
    m = Mk(); m.lathe([(0, 0), (0.12, 0), (0.155, 0.02), (0.2, 0.1), (0.2, 0.17), (0.16, 0.25), (0.15, 0.27), (0.165, 0.3), (0.15, 0.31), (0.135, 0.28), (0, 0.27)], lambda p: mix(P['clay2'], P['clay'], min(1, p.z * 4)), segs=28)
    m.lathe([(0, 0.275), (0.14, 0.285), (0.15, 0.3), (0, 0.3)], P['honey'], segs=24)                                             # 찰랑이는 꿀
    for a, ln, w in ((-62, 0.2, 0.034), (-118, 0.12, 0.03)):                                                                     # 앞으로 흘러내린 꿀 두 줄(굵게 — 방울 끝이 통통하다)
        ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a)); r0 = 0.168
        m.ball(0.05, (ca * 0.15, sa * 0.15, 0.3), P['honey'], (1, 1, 0.7), 12)
        vs = m.lathe([(0, 0.01), (w, 0.0), (w, -ln * 0.7), (w * 1.35, -ln * 0.9), (w * 1.1, -ln - 0.02), (0, -ln - 0.035)], P['honey'], (0, 0, 0.3), 10)
        for v in vs:                                                                                                             # 단지의 배를 따라 흘러내리게 붙인다
            z = v.co.z; rr = 0.2 if z < 0.17 else 0.2 - (z - 0.17) / 0.08 * 0.04 if z < 0.25 else 0.168; v.co.x += ca * (rr + 0.006); v.co.y += sa * (rr + 0.006)
    m.done('pot', gloss, ground=0, ao=0.4, shade=0.1)

    # ── 콘 아이스크림(먹는 것): 와플 콘 + 민트빛 한 덩이 + 흰 한 덩이 + 서리 알갱이. 가운데가 원점
    m = Mk(); m.lathe([(0, -0.25), (0.035, -0.2), (0.1, -0.02), (0.112, 0.0), (0.1, 0.01), (0, 0.01)], lambda p: P['cone2'] if (math.sin(math.atan2(p.y, p.x) * 6 + p.z * 40) > 0.6) else P['cone'], segs=18)
    m.ball(0.125, (0, 0, 0.06), P['mint'], (1, 1, 0.9), 18); m.torus(0.105, 0.03, (0, 0, 0.015), P['mint'], rot=RX(90), segs=18, tube=8)
    m.ball(0.1, (0.01, 0, 0.19), P['ice'], (1, 1, 0.92), 16)
    for a, z in ((20, 0.2), (150, 0.17), (260, 0.23), (80, 0.07), (200, 0.08), (320, 0.06)): m.ball(0.016, (math.cos(math.radians(a)) * 0.095, math.sin(math.radians(a)) * 0.095, z), P['sky2'], (1, 1, 1), 6)   # 파란 알갱이(차갑다)
    m.done('icecream', matte, ao=0.3, shade=0.08)

    # ── 꿀 막대(먹는 것): 나무 막대 끝에 꿀이 듬뿍 — 방울이 뚝 떨어지려 한다. 가운데가 원점
    m = Mk(); m.lathe([(0, -0.25), (0.02, -0.245), (0.02, 0.0), (0, 0.0)], P['wood2'], segs=10)
    for i in range(4): m.lathe([(0, 0), (0.07 - 0.006 * abs(i - 1.5), 0.0), (0.075 - 0.006 * abs(i - 1.5), 0.016), (0, 0.032)], P['wood'], (0, 0, 0.0 + i * 0.045), 14)   # 꿀 막대의 주름 머리
    m.ball(0.12, (0, 0, 0.1), P['honey'], (1, 1, 1.05), 18); m.ball(0.07, (0.02, -0.03, 0.2), P['honey3'], (1, 1, 0.8), 12)
    m.ball(0.04, (0.07, -0.02, -0.02), P['honey'], (1, 1, 1.9), 10); m.ball(0.034, (0.075, -0.02, -0.085), P['honey3'], (1, 1, 1.25), 10)                              # 흘러내리는 방울
    m.done('honey', gloss, ao=0.25, shade=0.05)

def export():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes')

if __name__ == '__main__':
    build(); export()
