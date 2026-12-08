"""기차 배달부 V3 · R3 「큰 나무 작은 나무」의 작은 모형 — 개구리 · 새 · 사과 · 연잎(블렌더로 직접 빚는다. 받아 온 모형 없음).
실행(화면 없이):  blender -b --python english/play/world/tools/make_trainq_r3.py   → world/assets/trainq_r3.glb
물체(원점은 바닥 가운데 · 앞 = 놀이의 +z): frog(앉은 개구리) · bird(몸) · birdWingL · birdWingR(어깨가 원점 — 코드가 파닥인다) · apple · lily(연잎과 꽃)
고고 · 오리 · 토끼와 한 식구로 보이게 둥글고 통통하게, 눈은 흰자 + 까만 눈동자 + 반짝임.
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z."""
import bpy, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import make_lab as M
from make_lab import Mk, rgb, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'trainq_r3.glb'))
C = {k: rgb(v) for k, v in dict(frog='#6fcf5a', frog2='#4fae47', belly='#e9f7c4', white='#ffffff', dark='#2d2540', pink='#ff9db0', bird='#4e9be8', bird2='#3a82cf', birdBelly='#fff3d6', beak='#ffb300',
     apple='#e8483c', apple2='#c9382f', stem='#7a5230', leaf='#5cb85f', lily='#58b86a', lily2='#3f9a55', flower='#ffc1d8', gold='#ffd24a').items()}

def eye(m, x, y, z, r, look=(0, -1, 0)):
    """흰자 + 눈동자 + 반짝임. look = 눈이 보는 쪽(블렌더 좌표)."""
    m.ball(r, (x, y, z), C['white'], (1, 1, 1), 16)
    px, py, pz = x + look[0] * r * 0.74, y + look[1] * r * 0.74, z + look[2] * r * 0.74      # 눈동자는 흰자 밖으로 조금 나와야 보인다
    m.ball(r * 0.6, (px, py, pz), C['dark'], (1, 0.62, 1), 12)
    m.ball(r * 0.2, (px - r * 0.2, py + look[1] * r * 0.4, pz + r * 0.24), C['white'], (1, 0.6, 1), 8)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True); matte = M.material('r3_matte', 0.8)
    # ── 개구리: 납작하고 통통한 몸 · 툭 튀어나온 눈 둘 · 접은 뒷다리
    m = Mk()
    m.ball(0.3, (0, 0, 0.2), C['frog'], (1.1, 1.0, 0.72), 28)                                   # 몸
    m.ball(0.22, (0, -0.1, 0.13), C['belly'], (1.0, 0.9, 0.62), 20)                              # 배
    for sx in (-1, 1):
        m.ball(0.115, (sx * 0.15, -0.1, 0.41), C['frog'], (1, 1, 1), 16); eye(m, sx * 0.15, -0.15, 0.43, 0.085, (0, -0.94, 0.34))
        m.ball(0.13, (sx * 0.27, 0.1, 0.1), C['frog2'], (0.8, 1.25, 0.75), 14)                   # 뒷다리(접힘)
        m.ball(0.075, (sx * 0.33, -0.08, 0.04), C['frog2'], (1.25, 1.5, 0.45), 12)               # 뒷발
        m.ball(0.06, (sx * 0.16, -0.26, 0.04), C['frog2'], (1.1, 1.3, 0.5), 12)                  # 앞발
        m.ball(0.04, (sx * 0.19, -0.26, 0.2), C['pink'], (1, 0.4, 0.7), 10)                      # 볼
    m.ball(0.085, (0, -0.268, 0.215), C['dark'], (1.25, 0.22, 0.16), 12)                           # 웃는 입(가는 금)
    for sx in (-1, 1): m.ball(0.02, (sx * 0.1, -0.262, 0.235), C['dark'], (1, 0.5, 1), 6)
    m.done('frog', matte, ao=0.4, shade=0.1)
    # ── 새: 둥근 몸 + 머리 + 부리 + 꼬리(날개는 따로)
    m = Mk()
    m.ball(0.2, (0, 0, 0.22), C['bird'], (1, 1.15, 0.95), 24); m.ball(0.14, (0, -0.02, 0.17), C['birdBelly'], (0.9, 1.0, 0.8), 18)
    m.ball(0.145, (0, -0.13, 0.42), C['bird'], (1, 1, 1), 20)
    m.lathe([(0, 0), (0.05, 0), (0, 0.13)], C['beak'], (0, -0.25, 0.4), 12, RX(90))
    for sx in (-1, 1): eye(m, sx * 0.075, -0.225, 0.45, 0.045)
    m.lathe([(0, 0), (0.075, 0), (0.03, 0.22), (0, 0.24)], C['bird2'], (0, 0.16, 0.2), 10, RX(-115))   # 꼬리
    for sx in (-1, 1): m.lathe([(0, 0), (0.012, 0), (0.012, 0.09), (0, 0.09)], C['beak'], (sx * 0.06, 0, 0.0), 6)
    m.ball(0.035, (0, -0.1, 0.57), C['bird2'], (0.6, 1.4, 1), 8)                                 # 머리 깃
    m.done('bird', matte, ao=0.4, shade=0.1)
    for sx, name in ((-1, 'birdWingL'), (1, 'birdWingR')):
        m = Mk(); m.ball(0.14, (sx * 0.1, 0.02, -0.03), C['bird2'], (0.85, 1.25, 0.32), 16); m.done(name, matte, ao=0.3, shade=0.05)
        bpy.data.objects[name].location = (sx * 0.17, 0.0, 0.27)
    # ── 사과
    m = Mk()
    m.ball(0.13, (0, 0, 0.125), C['apple'], (1, 1, 0.92), 22); m.ball(0.05, (0, 0, 0.235), C['apple2'], (1, 1, 0.35), 10)
    m.lathe([(0, 0), (0.012, 0), (0.012, 0.08), (0, 0.08)], C['stem'], (0, 0, 0.22), 6, RY(12)); m.ball(0.05, (0.06, 0, 0.3), C['leaf'], (1.3, 0.7, 0.25), 10)
    m.ball(0.03, (-0.05, -0.085, 0.17), C['white'], (1, 0.4, 1.5), 8)
    m.done('apple', matte, ao=0.35, shade=0.08)
    # ── 연잎과 꽃
    m = Mk()
    m.lathe([(0, 0), (0.3, 0), (0.31, 0.015), (0.3, 0.03), (0, 0.03)], C['lily'], (0, 0, 0), 20); m.box((0.2, 0.05, 0.05), (0.24, 0, 0.015), C['lily2'], 0.0)
    for i in range(6):
        a = i / 6 * math.tau; m.ball(0.06, (math.cos(a) * 0.07 - 0.08, math.sin(a) * 0.07 + 0.06, 0.075), C['flower'], (0.75, 0.75, 1.3), 10)
    m.ball(0.04, (-0.08, 0.06, 0.09), C['gold'], (1, 1, 1), 10)
    m.done('lily', matte, ao=0.3, shade=0.05)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes')

if __name__ == '__main__':
    build()
