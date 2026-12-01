"""세상에서 가장 큰 햄버거 2판 — 「도착」하는 것(몬스터의 주문 방울)을 블렌더로 빚는다. 받아 온 모형 없음.
실행(화면 없이):  blender -b --python english/play/world/tools/make_burger_r2.py   → world/assets/burger_r2.glb
물체 이름이 약속이다(모두 가운데가 원점):
  bubble(주문 방울 — 몽글한 흰 구름 + 왼쪽 아래로 이어지는 작은 방울 둘. 너비 1.5 · 높이 0.8쯤, 앞이 +z)
  slot(빈 자리 — 흐린 빵 한 장. 주문한 수만큼 방울 안에 놓인다) / token(채워진 자리 — 깨 뿌린 노릇한 빵 한 장. 한 장 얹을 때마다 하나씩 톡 채워진다)
  mini(작은 햄버거 한 개 — 말로 조를 때 방울에 뜬다. 수는 보여 주지 않는다)
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z. 색과 솜씨는 make_burger.py(1판 재료)에 맞춘다. 숫자 글씨는 없다 — 수는 빵의 개수로만 보인다.
"""
import bpy, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import make_lab as M
from make_lab import Mk, rgb, mix

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'burger_r2.glb'))
P = {k: rgb(v) for k, v in dict(white='#ffffff', cloud='#ffeedd', rim='#f29a83', bun='#e0a04e', bun2='#f6d9a4', seed='#fff4d6', ghost='#d6b993', ghost2='#e6d2b6',
     patty='#7a4326', patty2='#5a2f1a', cheese='#ffc93a', lettuce='#7cc95a', lettuce2='#a9e07f', tomato='#e8402f').items()}

def bun_top(m, r, at, col, col2, seeds=True):
    """깨 뿌린 윗빵(반지름 r). at = 밑면 가운데."""
    x, y, z = at; k = r / 0.42
    m.lathe([(0, 0), (0.4 * k, 0), (0.435 * k, 0.04 * k), (0.42 * k, 0.14 * k), (0.33 * k, 0.25 * k), (0.18 * k, 0.315 * k), (0, 0.335 * k)], lambda p: col2 if p.z < z + 0.02 * k else mix(col, col2, max(0, (p.z - z - 0.2 * k) * 2.2 / k)), (x, y, z), 24)
    if seeds:
        for i in range(9): a = i * 2.4; rr = (0.09 + 0.026 * i) * k; zz = z + (0.33 - 0.62 * (rr / k) ** 2 * 2.1) * k; m.ball(0.026 * k, (x + math.cos(a) * rr, y + math.sin(a) * rr, zz), P['seed'], (1.5, 0.8, 0.55), 6)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = M.material('burger_r2_matte', 0.85), M.material('burger_r2_gloss', 0.4)

    # ── 주문 방울: 납작한 흰 구름(뒤에 살구빛 테두리가 한 겹 비친다) + 몬스터 머리 쪽으로 이어지는 작은 방울 둘
    m = Mk(); D = 0.2                                                                       # 깊이(앞뒤)의 납작한 정도
    lumps = [(0, 0, 0.66, 0.34)] + [(0.56 * math.cos(a), 0.25 * math.sin(a), 0.21 + 0.03 * math.sin(a * 3), 0.21 + 0.03 * math.sin(a * 3)) for a in [i / 11 * math.tau for i in range(11)]]
    for x, z, rx, rz in lumps: m.ball(1.0, (x, 0.05, z), P['rim'], (rx * 1.08 + 0.022, rx * D * 0.6, rz * 1.08 + 0.022), 10)      # 테두리(뒤)
    for x, z, rx, rz in lumps: m.ball(1.0, (x, 0.0, z), lambda p: mix(P['cloud'], P['white'], min(1, max(0, 0.6 + p.z * 1.4))), (rx, rx * D, rz), 14)
    for x, z, r in ((-0.6, -0.47, 0.1), (-0.8, -0.64, 0.062)):
        m.ball(1.0, (x, 0.04, z), P['rim'], (r * 1.12 + 0.02, r * 0.5, r * 1.12 + 0.02), 12); m.ball(1.0, (x, 0.0, z), P['white'], (r, r * 0.6, r), 14)
    m.done('bubble', matte, ao=0.12, shade=0.04)

    # ── 빈 자리: 흐린 빵 한 장(깨 없음 — 아직 안 얹었다)
    m = Mk(); bun_top(m, 0.17, (0, 0, -0.068), P['ghost'], P['ghost2'], seeds=False); m.done('slot', matte, ao=0.1, shade=0.05)
    # ── 채워진 자리: 깨 뿌린 노릇한 빵 한 장(빈 자리보다 조금 크다 — 덮어 가린다)
    m = Mk(); bun_top(m, 0.2, (0, 0, -0.08), P['bun'], P['bun2']); m.done('token', matte, ao=0.22, shade=0.08)

    # ── 작은 햄버거 한 개(아랫빵 · 고기 · 치즈 · 상추 · 윗빵)
    m = Mk(); r = 0.2
    m.lathe([(0, -0.17), (r * 0.86, -0.17), (r, -0.15), (r * 1.02, -0.11), (r * 0.95, -0.085), (0, -0.08)], lambda p: P['bun2'] if p.z > -0.09 else P['bun'], segs=24)
    m.lathe([(0, -0.085), (r * 0.9, -0.085), (r * 1.0, -0.065), (r * 1.0, -0.035), (r * 0.9, -0.02), (0, -0.02)], lambda p: mix(P['patty2'], P['patty'], 0.5 + 0.5 * math.sin(p.x * 60) * math.sin(p.y * 55)), segs=24)
    m.box((r * 1.95, r * 1.95, 0.016), (0, 0, -0.012), P['cheese'], 0.006, rot=M.RZ(45))
    vs = m.lathe([(0, 0.0), (r * 0.6, -0.004), (r * 1.12, 0.004), (r * 1.16, 0.014), (r * 0.6, 0.012), (0, 0.012)], lambda p: mix(P['lettuce'], P['lettuce2'], min(1, math.hypot(p.x, p.y) / (r * 1.16))), segs=30)
    for v in vs: rr = math.hypot(v.co.x, v.co.y); a = math.atan2(v.co.y, v.co.x); v.co.z += 0.016 * math.sin(a * 7) * (rr / (r * 1.16)) ** 2
    bun_top(m, r * 1.02, (0, 0, 0.018), P['bun'], P['bun2'])
    m.done('mini', matte, ao=0.25, shade=0.08)

def export():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes')

if __name__ == '__main__':
    build(); export()
