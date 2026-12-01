"""마법 연구소 · 자리 ① 「커졌다 작아졌다」 2판(Long · Short)에 도착하는 것 — 지팡이에 달리는 깃털 — 을 블렌더로 빚는다(학습설계 v1 · 묶음 8-1). 받아 온 모형 없음.
실행(화면 없이):  blender -b --python english/play/world/tools/make_size_r2.py   → world/assets/size_r2.glb
물체(이름이 약속이다 — 놀이 zones/lab/stations/size.js 가 지팡이 자리에 놓는다):
  feather   깃털 한 장 + 묶은 리본. **지팡이의 별 가운데가 원점**(make_lab.py 의 wand 와 같은 원점 — 자루의 금띠(높이 -0.2)에 묶여 왼쪽 위로 뻗는다 · 길이 0.92)
            청록 깃 · 끝으로 갈수록 밝아지고 끝 가까이에 금빛 눈 무늬(공작 깃처럼) · 깃대는 크림색 · 리본은 산호색. 색은 꼭짓점 색.
지팡이(wand)는 lab.glb 의 것을 그대로 쓴다. 색은 make_lab.py 의 PAL 에 깃 색 넷만 더했다.
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z.
"""
import bpy, math, os, sys
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import make_lab as M
from make_lab import Mk, PAL, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'size_r2.glb'))
P = {k: rgb(v) for k, v in dict(teal='#0fb5a8', teal2='#087f8c', mint='#4fdcc4', tip='#b8f7e6', eye='#ffcf40', eye2='#f2706a', pupil='#4a3560', quill='#fbf3df', bow='#f2706a', bow2='#ff9f8f').items()}
LEN = 0.92               # 깃의 길이(자루에 묶인 곳에서 끝까지)
BASE = Vector((-0.012, -0.045, -0.215))   # 묶인 곳(자루의 금띠 · 자루 앞쪽으로 살짝 — 별을 가리지 않고 앞에 보이게)
ROWS = 64                # 길이 쪽 줄 수

def spine(u):
    """깃대의 길(0 = 묶인 곳 · 1 = 끝). 왼쪽으로 누워 나가다가 위로 휘어 오른다. → (자리, 가는 쪽, 옆 쪽)"""
    n = 40; p = BASE.copy(); d = Vector((0, 0, 1))
    for i in range(int(u * n) + 1):
        t = min(u, (i + 1) / n) - i / n
        if t <= 0: break
        a = math.radians(66 - 44 * ((i + 0.5) / n) ** 0.9); d = Vector((-math.sin(a), 0, math.cos(a))); p = p + d * (LEN * t)
    return p, d, Vector((d.z, 0, -d.x))          # 옆 = 깃대에 직각(위쪽 바깥)

def bump(u, at, w): return math.exp(-((u - at) / w) ** 2)

def width(u, side):
    """깃의 반 너비. side = +1 위쪽 날개(넓다) · -1 아래쪽 날개(좁다). 묶인 쪽은 깃대만 · 군데군데 갈라진 틈."""
    if u < 0.1: return 0.011
    k = (u - 0.1) / 0.9; w = 0.011 + (0.2 if side > 0 else 0.145) * math.sin(math.pi * k ** 0.62) ** 0.85
    if side > 0: w *= 1 - 0.42 * bump(u, 0.43, 0.022) - 0.3 * bump(u, 0.64, 0.018)
    else: w *= 1 - 0.38 * bump(u, 0.52, 0.02)
    return w

def colour(u, v):
    """u = 길이 쪽(0~1) · v = 단면에서의 자리(-1 아래 날개 끝 ~ 0 깃대 ~ +1 위 날개 끝)."""
    if u < 0.1 or abs(v) < 0.1: return P['quill']      # 깃대
    c = mix(mix(P['teal2'], P['teal'], min(1, u * 2.2)), P['mint'], max(0.0, (u - 0.45) / 0.55) ** 1.2); c = mix(c, P['tip'], max(0.0, (u - 0.9) / 0.1))
    c = mix(c, P['mint'], 0.2 * abs(v) ** 2)                                        # 날개 끝이 조금 밝다
    d = math.hypot((u - 0.77) / 0.11, v / 0.9)                                        # 눈 무늬(끝 가까이 · 깃대를 가운데에 두고)
    if d < 0.42: c = P['pupil']
    elif d < 0.72: c = P['eye2']
    elif d < 1.0: c = P['eye']
    return c

VS = [1, 0.82, 0.55, 0.28, 0.09, 0, -0.09, -0.28, -0.55, -0.82, -1]       # 단면에서 점이 놓이는 자리(깃대 가까이에 촘촘히 — 깃대의 크림색이 번지지 않게)
SECT = [(v, 1) for v in VS] + [(v, -1) for v in VS[-2:0:-1]]             # 앞면 한 줄 + 뒷면 한 줄

def feather(m):
    rows = []; n = len(SECT)
    for i in range(ROWS + 1):
        u = i / ROWS; p, d, s = spine(u); wu, wd = width(u, 1), width(u, -1); th = 0.016 * (1 - 0.6 * u) + 0.004; row = []
        for v, sg in SECT:
            w = wu if v >= 0 else wd
            cup = 0.05 * (abs(v) ** 1.6) * min(1.0, wu / 0.1) + 0.02 * math.sin(u * math.pi) * u   # 날개가 뒤로 살짝 오목 · 끝이 앞으로 휜다
            q = p + s * (w * v) + Vector((0, -sg * th * math.sqrt(max(0.0, 1 - v * v)) + cup - 0.03 * u * u, 0))
            vert = m.bm.verts.new(q); m.col[vert] = colour(u, v); row.append(vert)
        rows.append(row)
    for a, b in zip(rows, rows[1:]):
        for j in range(n):
            k = (j + 1) % n; m.bm.faces.new((a[j], a[k], b[k], b[j]))
    m.bm.faces.new(rows[0][::-1]); m.bm.faces.new(rows[-1])

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    soft = M.material('size_r2_soft', 0.55)
    m = Mk(); feather(m)
    # 묶은 리본: 자루를 감은 고리 + 나비매듭 둘 + 늘어진 끝 둘
    m.torus(0.034, 0.014, (0, 0, -0.222), P['bow'], rot=RX(90), segs=18, tube=8)
    for sx in (-1, 1):
        m.ball(0.05, (sx * 0.055, -0.045, -0.212), P['bow2'], (1.0, 0.45, 0.72), segs=14)
        m.lathe([(0, 0), (0.016, -0.01), (0.02, -0.1), (0, -0.115)], P['bow'], (sx * 0.022, -0.045, -0.225), 8, RY(sx * 16))
    m.ball(0.024, (0, -0.05, -0.214), P['bow'], segs=12)
    m.done('feather', soft, ao=0.35, shade=0.0)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes')

if __name__ == '__main__':
    build()
