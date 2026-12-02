"""기차 배달부 v2 「노선」 · 마을 노선(묶음 Q2-1)의 모형 한 벌과 낱말 그림을 블렌더로 빚고 굽는다. 받아 온 모형 없음.
빚는 틀(Mk)과 재질은 make_lab.py 것, 모서리 세우기(fin)는 make_train.py 의 TMk 것을 그대로 쓴다(지금 기차 train.glb 와 한 솜씨).
실행(화면 없이):  blender -b --python english/play/world/tools/make_trainq.py            → assets/trainq.glb + assets/trainq/w_*.png · k_*.png + shots/trainq_models_1.png
                  blender -b --python english/play/world/tools/make_trainq.py -- glb     → 모형만(그림은 굽지 않는다)
좌표: 블렌더 z 위 · 앞 -y → 내보내면 놀이 y 위 · 앞 +z(카메라 쪽). 물체마다 원점 = 바닥 가운데(땅 높이 0). 길이 단위는 지금 기차와 같다(짐칸 길이 1.7).
물체 이름이 약속이다(놀이 zones/trainq/ 가 이름으로 찾는다 — 묶음 물체는 빈 마디 아래 조각들):
  house  : house_base(풀밭 · 디딤돌 · 덤불) · house_wall(벽 — 꼭짓점 색은 흰색에 가깝고 그늘만, 재질 house_wall 의 색 = 집 색 · 기본 흰색) · house_roof(지붕 · 굴뚝)
           house_door(문 — 원점 = 왼쪽 돌쩌귀 · 놀이 y 축으로 돌리면 열린다) · house_win(창 — 재질 house_win · 불 켜기는 emissive) · house_trim(문틀 · 창틀 · 꽃 상자 · 섬돌)
  farm   : farm_wall(헛간 벽 — 재질 farm_wall 의 색 = 헛간 색 · 기본 나무 갈색 — 색 넷과 겹치지 않게) · farm_roof · farm_trim(흰 테 · X 문살 · 건초 창) · farm_rest(땅 · 울타리 · 건초)
  tree   : 한 조각(줄기 · 둥근 잎 · 풀밭). 크기는 코드가 scale 로
  pond   : pond_water(물 — 원점 = 물 가운데 바닥) · pond_rest(풀밭 · 모래 · 돌 · 부들 · 연잎 · 꽃)
  school : school_body(건물 · 종탑 · 시계 — 바늘만, 숫자 없음) · school_bell(종 — 원점 = 매단 곳 · 놀이 z 축으로 흔든다)
  shop   : shop_wall(벽 — 재질 shop_wall · 기본 살구) · shop_awning(빨강 · 흰 줄무늬 차양) · shop_door(문 — 원점 = 오른쪽 돌쩌귀) · shop_bell(문 방울 — 원점 = 매단 곳) · shop_rest(지붕 · 진열창 · 과일 상자 · 간판)
  park   : park_frame(그네 틀 — 재질 park_frame · 기본 주황) · park_swing(그네 — 원점 = 위 가로대 · 놀이 x 축으로 흔든다) · park_rest(풀밭 · 벤치 · 꽃밭 · 덤불)
  bridge : bridge_stone(둥근 돌다리) · bridge_water(아래 물과 둑)
  bucket : bucket_body(통 · 손잡이) · bucket_paint(물감 — 재질 bucket_paint 의 색 = 물감 색 · 기본 빨강)
  signal : signal_body(기둥 · 머리) · signal_red · signal_green(렌즈 — 재질이 따로 · 켤 때 emissive)
  platform : 한 조각(승강장 한 칸 — 너비 6 · 윗면 높이 PLAT_TOP)
  flag   : flag_pole · flag_cloth(깃발 천 — 원점 = 장대에 붙은 곳 · 집 그림, 글자 없음)
색을 입히는 조각(house_wall · farm_wall · shop_wall · park_frame · bucket_paint · house_win · signal_*)은 꼭짓점 색이 흰빛이고 재질의 baseColorFactor 가 색이다 → 코드가 material.color 만 바꾼다(재질을 clone 해서).
그림: assets/trainq/w_<낱말>.png(새 낱말 열여섯) · k_<열쇠의 : 를 _ 로>.png(고를 것) — 256×256 · 투명 바탕 · 글자 없음. EEVEE 로 굽는다.
  색 = 그 색 물감 통 · big/small = 큰 것과 작은 것이 나란한데 그 낱말 쪽만 또렷하고 다른 쪽은 흐리게(큰 것이 늘 왼쪽) · go = 초록 불 · stop = 빨간 불 신호등.
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, PAL, rgb, mix, RX, RY, RZ
from make_train import TMk

ROOT = os.path.normpath(os.path.join(HERE, '..'))
OUT = os.path.join(ROOT, 'assets', 'trainq.glb')
ICON_DIR = os.path.join(ROOT, 'assets', 'trainq')
SHOT = os.path.join(ROOT, 'shots', 'trainq_models_1.png')
PLAT_TOP = 0.45
# 색 넷 — 그림을 구울 때 입히는 색(sRGB). 놀이 코드도 이 값을 쓰면 그림과 모형이 같은 색이 된다
PAINT = dict(red='#e9483c', blue='#3f7fe0', yellow='#ffd23c', green='#4cb860')
K = {k: rgb(v) for k, v in dict(
    wall='#f5f2ec', roof='#8c5a48', roof2='#74483a', brick='#b5654a', wood='#c58f55', wood2='#9a6238', wood3='#7a4a25', cream='#fbf3df', glass='#bfe3f7', gold='#ffcf4a', gold2='#e8a62c',
    grass='#8ccf62', grass2='#73bd50', grass3='#a2dc74', dirt='#cdb183', stone='#cfc3ae', stone2='#a99a82', stone3='#e2d8c4', leaf='#5cb357', leaf2='#3f9a4b', leaf3='#8fd36a', trunk='#8a5c38',
    water='#5fb6e8', water2='#3d93d1', sand='#e5d29f', pink='#ff8fb8', white='#ffffff', yellow='#ffd23c', orange='#ff9238', apple='#8fd14f', slate='#6d6578', slate2='#57505f',
    red='#e5503c', dark='#3b3848', dark2='#2a2734', steel='#8e97a8', plat='#e6dcc6', plat2='#d6cab0', plat3='#c2b496', mustard='#f2c232', school='#f6dcaa', school2='#e9c48a', roofr='#d2523a', roofr2='#b3432f',
    hay='#f0cf6a', hay2='#d8b04c', bench='#b9774a', flagred='#e8574e').items()}
WHITE = Vector((0.96, 0.95, 0.93))                           # 색을 입힐 조각의 꼭짓점 색(흰빛 — 재질 색이 곱해진다)
sm = lambda t: max(0.0, min(1.0, t))

class QMk(TMk):
    """블렌더 좌표 그대로 빚는다(앞 = −y). 옆으로 민 다각형 · 원기둥 · 경사판을 더했다.
    상자의 모서리 깎기는 기본 한 번(삼각형을 아낀다) — 큰 몸통만 seg=3 으로 둥글게."""
    def box(s, size, at, col, bevel=0.03, rot=None, seg=1):
        r = bmesh.ops.create_cube(s.bm, size=1.0, matrix=Matrix.Translation(at) @ (rot.to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((size[0], size[1], size[2], 1)))
        vs = r['verts']
        if bevel > 0:
            es = list({e for v in vs for e in v.link_edges}); new = bmesh.ops.bevel(s.bm, geom=es, offset=min(bevel, min(size) * 0.45), segments=seg, profile=0.5, affect='EDGES')
            vs = [v for v in new['verts'] if v.is_valid] + [v for v in vs if v.is_valid]
        s._paint(vs, col); return vs
    def cyl(s, r, z0, z1, at, col, segs=14, r1=None, rot=None):
        return s.lathe([(0, z0), (r, z0), (r if r1 is None else r1, z1), (0, z1)], col, at, segs, rot)
    def prism(s, poly, a0, a1, col, axis='x'):
        """poly = [(u, z)…] 를 axis 쪽으로 a0 에서 a1 까지 민다(axis x 면 u = y, axis y 면 u = x)."""
        P = (lambda a, u, z: Vector((a, u, z))) if axis == 'x' else (lambda a, u, z: Vector((u, a, z)))
        f = [s.bm.verts.new(P(a0, u, z)) for u, z in poly]; b = [s.bm.verts.new(P(a1, u, z)) for u, z in poly]; n = len(poly)
        s.bm.faces.new(f); s.bm.faces.new(list(reversed(b)))
        for i in range(n): k = (i + 1) % n; s.bm.faces.new((f[i], f[k], b[k], b[i]))
        s._paint(f + b, col); return f + b
    def slab(s, p0, p1, half_w, t, col, over=0.0, bevel=0.02):
        """(y, z) 두 점을 잇는 경사판 — 앞에서 뒤로 적는다. over = 양 끝을 더 내민 길이."""
        dy, dz = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dy, dz); a = math.atan2(dz, dy)
        c = Vector((0, (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2)) + Vector((0, -math.sin(a), math.cos(a))) * (t / 2)
        return s.box((half_w * 2, L + over * 2, t), c, col, bevel, Matrix.Rotation(a, 3, 'X'))
    def squash(s, vs, sx=1, sy=1, sz=1, at=(0, 0, 0)):
        o = Vector(at)
        for v in vs: d = v.co - o; v.co = o + Vector((d.x * sx, d.y * sy, d.z * sz))

def tint(name, hexcol, rough=0.75):
    """꼭짓점 색 × 재질 색(baseColorFactor 로 내보내진다)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes.get('Principled BSDF'); b.inputs['Roughness'].default_value = rough
    at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Col'
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0; c = rgb(hexcol); mx.inputs[7].default_value = (c[0], c[1], c[2], 1)
    nt.links.new(at.outputs['Color'], mx.inputs[6]); nt.links.new(mx.outputs[2], b.inputs['Base Color']); return m
def set_tint(m, c):
    for n in m.node_tree.nodes:
        if n.bl_idname == 'ShaderNodeMix': n.inputs[7].default_value = (c[0], c[1], c[2], 1)
def set_emit(m, c, k):
    b = m.node_tree.nodes.get('Principled BSDF'); b.inputs['Emission Color'].default_value = (c[0], c[1], c[2], 1); b.inputs['Emission Strength'].default_value = k

def group(name, kids):
    e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e)
    for k in kids: k.parent = e
    return e
def piv(ob, p):
    """조각의 원점을 p(블렌더 좌표)로 옮긴다 — 문 · 종 · 그네가 그 점을 축으로 돈다."""
    ob.data.transform(Matrix.Translation(-Vector(p))); ob.location = Vector(p); return ob
def fin(m, name, mat, **kw):
    kw.setdefault('ground', 0); kw.setdefault('ao', 0.42); kw.setdefault('shade', 0.1); return m.fin(name, mat, angle=kw.pop('angle', 50), **kw)

def bloom(m, x, y, z, col, k=1.0):
    m.cyl(0.015 * k, z, z + 0.18 * k, (x, y, 0), K['leaf2'], 4)
    m.ball(0.06 * k, (x, y, z + 0.2 * k), col, (1, 1, 0.6), 8); m.ball(0.028 * k, (x, y - 0.01, z + 0.23 * k), K['yellow'], segs=6)
def bush(m, x, y, r, z=0.0):
    col = lambda p, z0=z, r=r: mix(K['leaf2'], K['leaf3'], sm((p.z - z0) / (r * 1.8)))
    m.ball(r, (x, y, z + r * 0.8), col, (1, 1, 0.85), 10); m.ball(r * 0.7, (x + r * 0.6, y - r * 0.1, z + r * 0.6), col, segs=8); m.ball(r * 0.65, (x - r * 0.6, y + r * 0.05, z + r * 0.55), col, segs=8)
def pad(m, r, h=0.07, col=None, segs=26, sy=1.0):
    col = col or (lambda p: mix(K['grass2'], K['grass'], sm(p.z / h)))
    vs = m.lathe([(0, 0), (r, 0), (r + 0.03, h * 0.5), (r - 0.03, h), (0, h)], col, (0, 0, 0), segs); m.squash(vs, sy=sy); return vs

# ───────────────────────── 물체 ─────────────────────────
def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = material('trainq_matte', 0.8), material('trainq_gloss', 0.34)
    T = {n: tint(n, h, r) for n, h, r in (('house_wall', '#ffffff', 0.8), ('house_win', '#ffffff', 0.25), ('farm_wall', '#c98a5a', 0.8), ('shop_wall', '#ffd3a1', 0.8), ('park_frame', '#ff9238', 0.5),
                                         ('bucket_paint', '#e9483c', 0.3), ('signal_red', '#ffffff', 0.3), ('signal_green', '#ffffff', 0.3))}
    objs = {}

    # ── 집(벽 1.5 × 1.2 · 처마 높이 1.21 · 용마루 1.95 · 풀밭 반지름 1.3)
    hb = 0.06; HW, HD, HH = 1.5, 1.2, 1.15; top = hb + HH
    m = QMk(); pad(m, 1.28, hb)
    for i, (x, y) in enumerate(((0.02, -0.82), (-0.06, -1.0), (0.04, -1.16))): m.ball(0.11, (x, y, hb), K['stone3'] if i % 2 else K['stone'], (1.2, 0.9, 0.3), 10)
    bush(m, -1.0, -0.35, 0.2, hb); bush(m, 1.02, 0.15, 0.18, hb); bloom(m, 0.85, -0.75, hb, K['pink'], 0.9); bloom(m, -0.75, -0.85, hb, K['yellow'], 0.8)
    base = fin(m, 'house_base', matte, ao=0.3)
    m = QMk(); m.box((HW, HD, HH), (0, 0, hb + HH / 2), WHITE, 0.05, seg=3); m.prism([(-HD / 2, top - 0.02), (HD / 2, top - 0.02), (0, 1.86)], -HW / 2 + 0.02, HW / 2 - 0.02, WHITE)
    wall = fin(m, 'house_wall', T['house_wall'], ao=0.5, shade=0.18)
    m = QMk(); shingle = lambda p: K['roof2'] if (p.z * 9.0) % 1.0 < 0.22 else K['roof']
    m.slab((-HD / 2 - 0.2, top - 0.12), (0, 1.88), HW / 2 + 0.14, 0.1, shingle, 0.04); m.slab((0, 1.88), (HD / 2 + 0.2, top - 0.12), HW / 2 + 0.14, 0.1, shingle, 0.04)
    m.cyl(0.075, -HW / 2 - 0.16, HW / 2 + 0.16, (0, 0, 1.97), K['roof2'], 10, rot=RY(90))
    m.box((0.24, 0.24, 0.55), (0.42, 0.26, 1.82), K['brick'], 0.03); m.box((0.3, 0.3, 0.07), (0.42, 0.26, 2.1), K['roof2'], 0.02)
    roof = fin(m, 'house_roof', matte)
    fy = -HD / 2
    m = QMk(); m.box((0.42, 0.06, 0.58), (0, fy - 0.03, hb + 0.29), K['wood'], 0.02); m.cyl(0.21, 0, 0.06, (0, fy, hb + 0.58), K['wood'], 16, rot=RX(90))
    m.box((0.02, 0.07, 0.5), (0, fy - 0.035, hb + 0.3), K['wood2'], 0); m.ball(0.035, (0.13, fy - 0.08, hb + 0.36), K['gold'], segs=8)
    door = piv(fin(m, 'house_door', matte), (-0.21, fy - 0.03, hb))
    m = QMk(); m.box((0.54, 0.04, 0.66), (0, fy - 0.005, hb + 0.33), K['cream'], 0.02); m.cyl(0.27, 0, 0.04, (0, fy + 0.015, hb + 0.62), K['cream'], 16, rot=RX(90))
    m.box((0.7, 0.3, 0.06), (0, fy - 0.15, hb + 0.03), K['stone'], 0.02)
    for x in (-0.46, 0.46):
        m.box((0.42, 0.04, 0.42), (x, fy - 0.005, 0.8), K['cream'], 0.02); m.box((0.36, 0.06, 0.03), (x, fy - 0.05, 0.8), K['cream'], 0); m.box((0.03, 0.06, 0.36), (x, fy - 0.05, 0.8), K['cream'], 0)
        m.box((0.46, 0.16, 0.1), (x, fy - 0.08, 0.55), K['wood2'], 0.02)
        for j, c in enumerate((K['pink'], K['yellow'], K['pink'])): m.ball(0.055, (x - 0.13 + j * 0.13, fy - 0.1, 0.63), c, segs=8)
    for sx in (-1, 1): m.box((0.04, 0.4, 0.4), (sx * (HW / 2 + 0.005), 0, 0.8), K['cream'], 0.02)
    trim = fin(m, 'house_trim', matte, ao=0.25)
    m = QMk()
    for x in (-0.46, 0.46): m.box((0.32, 0.05, 0.32), (x, fy - 0.03, 0.8), lambda p: mix(K['glass'], K['white'], sm((p.z - 0.64) / 0.32) * 0.5), 0)
    for sx in (-1, 1): m.box((0.05, 0.32, 0.32), (sx * (HW / 2 + 0.03), 0, 0.8), K['glass'], 0)
    win = fin(m, 'house_win', T['house_win'], ao=0.0, shade=0.0, ground=None)
    objs['house'] = group('house', [base, wall, roof, door, trim, win])

    # ── 농장(헛간 1.5 × 1.3 · 꼭대기 1.85 · 울타리까지 너비 2.6)
    BW, BD = 1.5, 1.3; bt = hb + 1.0; gam = [(-BD / 2, bt), (-BD / 2 + 0.17, bt + 0.45), (0, bt + 0.74), (BD / 2 - 0.17, bt + 0.45), (BD / 2, bt)]
    m = QMk(); m.box((BW, BD, 1.0), (0, 0, hb + 0.5), WHITE, 0.04, seg=3); m.prism(gam, -BW / 2 + 0.02, BW / 2 - 0.02, WHITE)
    m.box((0.62, 0.05, 0.72), (0, -BD / 2 - 0.02, hb + 0.36), WHITE * 0.86, 0.01)
    fwall = fin(m, 'farm_wall', T['farm_wall'], ao=0.5, shade=0.18)
    m = QMk(); g2 = [(-BD / 2 - 0.16, bt - 0.12)] + gam[1:4] + [(BD / 2 + 0.16, bt - 0.12)]
    for a, b in zip(g2, g2[1:]): m.slab(a, b, BW / 2 + 0.12, 0.09, lambda p: K['slate2'] if (p.x * 5.0) % 1.0 < 0.12 else K['slate'], 0.03)
    froof = fin(m, 'farm_roof', matte)
    m = QMk(); y0 = -BD / 2 - 0.05
    for x in (-0.31, 0.31): m.box((0.06, 0.04, 0.74), (x, y0, hb + 0.37), K['cream'], 0)
    m.box((0.68, 0.04, 0.06), (0, y0, hb + 0.72), K['cream'], 0); m.box((0.68, 0.04, 0.06), (0, y0, hb + 0.36), K['cream'], 0)
    for sgn in (-1, 1): m.box((0.06, 0.03, 0.8), (0, y0 - 0.005, hb + 0.36), K['cream'], 0, RY(sgn * 41))
    for sx in (-1, 1):
        for sy in (-1, 1): m.box((0.07, 0.07, 1.0), (sx * (BW / 2), sy * (BD / 2), hb + 0.5), K['cream'], 0)
    m.box((0.34, 0.04, 0.3), (0, -BD / 2 - 0.02, bt + 0.3), K['cream'], 0.01); m.box((0.24, 0.05, 0.2), (0, -BD / 2 - 0.03, bt + 0.3), K['hay'], 0)
    ftrim = fin(m, 'farm_trim', matte, ao=0.2)
    m = QMk(); pad(m, 1.32, hb, lambda p: mix(K['grass2'], K['grass'], sm(p.z / hb)))
    for sx in (-1, 1):
        xs = sx * 1.12
        for y in (-0.75, -0.35, 0.05, 0.45): m.box((0.07, 0.07, 0.42), (xs, y, hb + 0.21), K['wood'], 0.01)
        for z in (0.2, 0.36): m.box((0.04, 1.3, 0.05), (xs, -0.15, hb + z), K['wood2'], 0)
    for x, y in ((0.75, -0.95), (0.42, -1.05)): m.cyl(0.2, -0.17, 0.17, (x, y, hb + 0.2), lambda p: K['hay2'] if abs(p.x % 0.1) < 0.02 else K['hay'], 14, rot=RY(90))
    m.ball(0.28, (-0.75, -0.95, hb), lambda p: mix(K['hay2'], K['hay'], sm(p.z / 0.25)), (1.2, 1, 0.75), 12)
    frest = fin(m, 'farm_rest', matte, ao=0.35)
    objs['farm'] = group('farm', [fwall, froof, ftrim, frest])

    # ── 나무(키 2.2 · 너비 1.5) — 한 조각
    m = QMk(); pad(m, 0.55, 0.05)
    m.lathe([(0, 0.05), (0.17, 0.05), (0.12, 0.3), (0.1, 1.0), (0, 1.0)], K['trunk'], (0, 0, 0), 10)
    col = lambda p: mix(K['leaf2'], K['leaf3'], sm((p.z - 0.8) / 1.4))
    m.ball(0.62, (0, 0, 1.42), col, (1, 1, 0.92), 16); m.ball(0.44, (-0.46, 0.05, 1.12), col, segs=12); m.ball(0.45, (0.47, -0.04, 1.16), col, segs=12); m.ball(0.42, (0.05, -0.18, 1.82), col, segs=12)
    objs['tree'] = fin(m, 'tree', matte, ao=0.45, shade=0.14)

    # ── 연못(너비 2.6 · 깊이 1.9)
    m = QMk(); pad(m, 1.3, 0.05, sy=0.72); vs = m.lathe([(0, 0.05), (1.08, 0.05), (1.06, 0.075), (0, 0.075)], K['sand'], (0, 0, 0), 26); m.squash(vs, sy=0.72)
    import random; rnd = random.Random(3)
    for i in range(11):
        a = i / 11 * math.tau + 0.2; r = 1.0 + rnd.uniform(-0.03, 0.04)
        m.ball(0.1 + rnd.uniform(0, 0.05), (math.cos(a) * r, math.sin(a) * r * 0.72, 0.07), K['stone'] if i % 3 else K['stone2'], (1.2, 1.0, 0.6), 8)
    for i in range(5):
        x, y, h = -0.82 + i * 0.09, 0.32 + (i % 2) * 0.1, 0.62 + (i % 3) * 0.12
        m.cyl(0.018, 0.07, h, (x, y, 0), K['leaf2'], 5); m.ball(0.045, (x, y, h + 0.03), K['trunk'], (1, 1, 2.8), 8)
        m.ball(0.06, (x + 0.06, y - 0.03, 0.25), K['leaf'], (0.35, 0.2, 2.6), 6)
    for x, y, r in ((0.25, -0.15, 0.15), (-0.3, -0.25, 0.12), (0.55, 0.2, 0.13)): m.ball(r, (x, y, 0.11), K['leaf'], (1, 1, 0.14), 12)
    m.ball(0.05, (0.25, -0.12, 0.14), K['pink'], (1, 1, 0.7), 8); bloom(m, 1.05, -0.45, 0.05, K['pink'], 0.8); bloom(m, -1.1, -0.3, 0.05, K['yellow'], 0.7)
    prest = fin(m, 'pond_rest', matte, ao=0.35)
    m = QMk(); vs = m.lathe([(0, 0.085), (0.95, 0.085), (0.96, 0.09), (0, 0.1)], lambda p: mix(K['water2'], K['water'], sm(math.hypot(p.x, p.y / 0.72) / 0.95)), (0, 0, 0), 26); m.squash(vs, sy=0.72)
    pwater = fin(m, 'pond_water', gloss, ao=0.0, shade=0.0, ground=None)
    objs['pond'] = group('pond', [pwater, prest])

    # ── 학교(너비 2.4 · 종탑 꼭대기 2.75) — 가운데 앞으로 나온 종탑이 표지
    m = QMk(); m.box((2.6, 1.7, 0.06), (0, 0, 0.03), lambda p: mix(K['grass2'], K['grass'], 0.5), 0.03)
    SW, SD, ST = 2.1, 1.0, 1.05; m.box((SW, SD, ST), (0, 0.15, hb + ST / 2), lambda p: mix(K['school2'], K['school'], sm(p.z / 0.4)), 0.04)
    eave, ridge = (0.15 - SD / 2 - 0.15, hb + ST - 0.1), (0.15, hb + ST + 0.42); m.slab(eave, ridge, SW / 2 + 0.1, 0.09, K['roofr'], 0.02); m.slab(ridge, (0.15 + SD / 2 + 0.15, hb + ST - 0.1), SW / 2 + 0.1, 0.09, K['roofr'], 0.02)
    m.prism([(0.15 - SD / 2, hb + ST - 0.02), (0.15 + SD / 2, hb + ST - 0.02), (0.15, hb + ST + 0.4)], -SW / 2 + 0.02, SW / 2 - 0.02, K['school'])
    tx, ty = 0.68, -0.36                                                  # 종탑(너비 · 앞 자리)
    m.box((tx, tx, 1.62), (0, ty, hb + 0.81), lambda p: mix(K['school2'], K['school'], sm(p.z / 0.4)), 0.03)
    m.box((tx + 0.08, tx + 0.08, 0.08), (0, ty, hb + 1.66), K['cream'], 0.02)
    for sx in (-1, 1):
        for sy in (-1, 1): m.box((0.11, 0.11, 0.48), (sx * (tx / 2 - 0.055), ty + sy * (tx / 2 - 0.055), hb + 1.94), K['cream'], 0.02)
    m.box((tx + 0.1, tx + 0.1, 0.09), (0, ty, hb + 2.22), K['cream'], 0.02)
    m.lathe([(0, 0), (0.54, 0), (0, 0.5)], K['roofr'], (0, ty, hb + 2.26), 4, RZ(45)); m.ball(0.06, (0, ty, hb + 2.78), K['gold'], segs=8)
    cz = hb + 1.32; m.cyl(0.19, 0, 0.04, (0, ty - tx / 2, cz), K['cream'], 18, rot=RX(90)); m.cyl(0.155, 0, 0.05, (0, ty - tx / 2, cz), K['white'], 18, rot=RX(90))
    m.box((0.025, 0.02, 0.12), (0, ty - tx / 2 - 0.06, cz + 0.05), K['dark'], 0); m.box((0.09, 0.02, 0.025), (0.04, ty - tx / 2 - 0.06, cz), K['dark'], 0)
    m.box((0.46, 0.04, 0.66), (0, ty - tx / 2 - 0.01, hb + 0.33), K['wood2'], 0.02); m.box((0.02, 0.06, 0.6), (0, ty - tx / 2 - 0.02, hb + 0.32), K['wood3'], 0)
    m.cyl(0.23, 0, 0.04, (0, ty - tx / 2 + 0.01, hb + 0.66), K['wood2'], 16, rot=RX(90))
    m.box((0.8, 0.3, 0.05), (0, ty - tx / 2 - 0.15, hb + 0.02), K['stone'], 0.02)
    for x in (-0.9, -0.58, 0.58, 0.9):
        m.box((0.24, 0.04, 0.36), (x, 0.15 - SD / 2 - 0.01, hb + 0.6), K['cream'], 0.015); m.box((0.18, 0.05, 0.3), (x, 0.15 - SD / 2 - 0.02, hb + 0.6), K['glass'], 0)
        m.box((0.18, 0.06, 0.025), (x, 0.15 - SD / 2 - 0.03, hb + 0.6), K['cream'], 0)
    sbody = fin(m, 'school_body', matte)
    m = QMk(); bz = hb + 2.15
    m.lathe([(0, 0), (0.035, 0), (0.06, -0.03), (0.09, -0.12), (0.115, -0.24), (0.15, -0.3), (0.14, -0.315), (0, -0.315)], lambda p: mix(K['gold2'], K['gold'], sm((p.z - bz + 0.3) / 0.3)), (0, ty, bz), 16)
    m.ball(0.045, (0, ty, bz - 0.31), K['dark'], segs=8); m.cyl(0.015, -0.28, 0.0, (0, ty, bz), K['dark'], 5)
    sbell = piv(fin(m, 'school_bell', gloss, ground=None, ao=0.2), (0, ty, bz))
    objs['school'] = group('school', [sbody, sbell])

    # ── 가게(너비 1.8 · 키 1.75) — 줄무늬 차양 · 과일 상자가 표지
    m = QMk(); PW, PD, PH = 1.7, 1.1, 1.25; m.box((PW, PD, PH), (0, 0.1, hb + PH / 2), WHITE, 0.04, seg=3)
    swall = fin(m, 'shop_wall', T['shop_wall'], ao=0.5, shade=0.16)
    fy = 0.1 - PD / 2
    m = QMk(); m.box((2.4, 1.7, 0.06), (0, 0, 0.03), K['stone3'], 0.03)
    m.box((PW + 0.16, PD + 0.12, 0.12), (0, 0.1, hb + PH + 0.06), K['wood3'], 0.03); m.box((PW + 0.08, PD + 0.04, 0.16), (0, 0.1, hb + PH + 0.2), K['wood2'], 0.02)
    m.box((0.95, 0.06, 0.26), (0, fy - 0.02, hb + PH + 0.22), K['cream'], 0.02); m.box((1.03, 0.05, 0.32), (0, fy - 0.005, hb + PH + 0.22), K['leaf2'], 0.02)
    for x in (-0.18, 0.0, 0.18): m.ball(0.06, (x, fy - 0.06, hb + PH + 0.22), (K['red'], K['orange'], K['apple'])[int(x * 10 + 2) % 3], segs=8)
    m.box((0.82, 0.04, 0.62), (-0.36, fy - 0.01, hb + 0.62), K['wood2'], 0.015); m.box((0.72, 0.05, 0.52), (-0.36, fy - 0.02, hb + 0.62), K['glass'], 0)
    m.box((0.56, 0.04, 0.84), (0.42, fy - 0.005, hb + 0.42), K['wood2'], 0.015)
    for x, fruit in ((-0.6, K['orange']), (-0.15, K['apple'])):
        m.box((0.4, 0.3, 0.22), (x, fy - 0.3, hb + 0.11), lambda p: K['wood2'] if (p.z * 14) % 1 < 0.25 else K['wood'], 0.01)
        for i in range(6): m.ball(0.065, (x - 0.12 + (i % 3) * 0.12, fy - 0.36 + (i // 3) * 0.12, hb + 0.25), fruit, segs=8)
    m.box((0.06, 0.25, 0.04), (0.42, fy - 0.12, hb + 0.96), K['dark'], 0)
    srest = fin(m, 'shop_rest', matte)
    m = QMk(); stripe = lambda p: K['red'] if int((p.x + 0.9) / 0.225 + 100) % 2 == 0 else K['cream']
    m.slab((fy - 0.42, hb + 0.95), (fy - 0.02, hb + 1.18), 0.92, 0.05, stripe, 0.0, 0.01)
    for i in range(8): x = -0.79 + i * 0.225; m.ball(0.112, (x, fy - 0.43, hb + 0.95), K['red'] if i % 2 == 0 else K['cream'], (1, 0.35, 0.8), 10)
    for sx in (-1, 1): m.box((0.03, 0.03, 0.3), (sx * 0.9, fy - 0.38, hb + 0.8), K['wood3'], 0)
    sawn = fin(m, 'shop_awning', matte, ao=0.2)
    m = QMk(); m.box((0.44, 0.05, 0.76), (0.42, fy - 0.03, hb + 0.38), K['wood'], 0.015); m.box((0.32, 0.06, 0.4), (0.42, fy - 0.035, hb + 0.5), K['glass'], 0)
    m.ball(0.03, (0.25, fy - 0.08, hb + 0.38), K['gold'], segs=8)
    sdoor = piv(fin(m, 'shop_door', matte), (0.64, fy - 0.03, hb))
    m = QMk(); bz = hb + 0.94
    m.lathe([(0, 0), (0.02, 0), (0.04, -0.03), (0.055, -0.09), (0.075, -0.13), (0, -0.13)], K['gold'], (0.42, fy - 0.22, bz), 12); m.ball(0.022, (0.42, fy - 0.22, bz - 0.135), K['gold2'], segs=6)
    sbell = piv(fin(m, 'shop_bell', gloss, ground=None, ao=0.1), (0.42, fy - 0.22, bz))
    objs['shop'] = group('shop', [swall, srest, sawn, sdoor, sbell])

    # ── 공원(풀밭 반지름 1.3 · 그네 키 1.5) — 그네가 표지
    m = QMk(); pad(m, 1.3, 0.06)
    for x in (-1.0, -0.6): m.box((0.06, 0.06, 0.24), (x, -0.62, 0.18), K['wood3'], 0)
    m.box((0.6, 0.24, 0.05), (-0.8, -0.62, 0.3), K['bench'], 0.015); m.box((0.6, 0.04, 0.18), (-0.8, -0.5, 0.45), K['bench'], 0.015)
    for x in (-1.0, -0.6): m.box((0.04, 0.04, 0.2), (x, -0.5, 0.36), K['wood3'], 0)
    m.lathe([(0, 0.06), (0.36, 0.06), (0.36, 0.1), (0, 0.11)], K['dirt'], (0.75, -0.62, 0), 16)
    for i in range(7): a = i / 7 * math.tau; bloom(m, 0.75 + math.cos(a) * 0.24, -0.62 + math.sin(a) * 0.24, 0.1, (K['pink'], K['yellow'], K['white'], K['red'])[i % 4], 0.9)
    bloom(m, 0.75, -0.62, 0.1, K['pink'], 1.1); bush(m, -0.95, 0.55, 0.26, 0.06); bush(m, 1.0, 0.45, 0.22, 0.06)
    prest2 = fin(m, 'park_rest', matte, ao=0.35)
    m = QMk(); topz = 1.48
    for sx in (-1, 1):
        for sy in (-1, 1):
            a = math.degrees(math.atan2(0.42, topz)) * sy
            m.cyl(0.045, 0, topz / math.cos(math.radians(a)) + 0.02, (sx * 0.62, sy * 0.42, 0.06), WHITE, 8, rot=RX(a))
    m.cyl(0.05, -0.72, 0.72, (0, 0, topz + 0.06), WHITE, 10, rot=RY(90))
    for sx in (-1, 1): m.ball(0.075, (sx * 0.72, 0, topz + 0.06), WHITE, segs=8)
    pframe = fin(m, 'park_frame', T['park_frame'], ao=0.25, ground=None)
    m = QMk()
    for x in (-0.2, 0.2): m.cyl(0.012, 0.42, topz + 0.03, (x, 0, 0), K['steel'], 5)
    m.box((0.52, 0.22, 0.05), (0, 0, 0.42), K['red'], 0.015)
    pswing = piv(fin(m, 'park_swing', matte, ground=None, ao=0.1), (0, 0, topz + 0.03))
    objs['park'] = group('park', [prest2, pframe, pswing])

    # ── 돌다리(너비 2.6 · 다리 윗면 0.95 · 아래로 물이 앞뒤로 흐른다)
    m = QMk(); stonec = lambda p: mix(K['stone2'], K['stone3'], 0.5 + 0.5 * math.sin(p.x * 11.0 + p.z * 7.0) * math.cos(p.z * 9.0 - p.x * 3.0))
    for sx in (-1, 1): m.box((0.75, 0.72, 0.95), (sx * 0.925, 0, 0.475), stonec, 0.03)
    m.box((1.1, 0.72, 0.2), (0, 0, 0.84), stonec, 0.02)
    R0, R1, zc = 0.5, 0.72, 0.12
    for i in range(9):
        a = math.pi * (i + 0.5) / 9; r = (R0 + R1) / 2
        m.box((0.2, 0.76, R1 - R0), (math.cos(a) * r, 0, zc + math.sin(a) * r), K['stone3'] if i % 2 else K['stone'], 0.025, RY(90 - math.degrees(a)))
    m.box((2.66, 0.8, 0.1), (0, 0, 0.98), K['stone2'], 0.03)
    for sy in (-1, 1):
        m.box((2.66, 0.1, 0.2), (0, sy * 0.35, 1.13), stonec, 0.03)
        for x in (-1.28, 1.28): m.box((0.16, 0.14, 0.32), (x, sy * 0.35, 1.18), K['stone'], 0.03)
    bstone = fin(m, 'bridge_stone', matte, ao=0.45)
    m = QMk()
    for sx in (-1, 1): m.box((0.95, 2.0, 0.12), (sx * 1.0, 0, 0.06), lambda p: mix(K['grass2'], K['grass'], sm(p.z / 0.12)), 0.04)
    m.box((1.2, 2.3, 0.04), (0, 0, 0.03), lambda p: mix(K['water2'], K['water'], 0.5 + 0.5 * math.sin(p.y * 6.0)), 0.01)
    for x, y in ((-0.45, -0.85), (0.5, 0.8), (0.42, -0.95)): m.ball(0.08, (x, y, 0.05), K['stone'], (1.2, 1, 0.6), 8)
    bush(m, -1.15, -0.7, 0.16, 0.12); bloom(m, 1.1, -0.75, 0.12, K['yellow'], 0.8)
    bwater = fin(m, 'bridge_water', gloss, ao=0.3)
    objs['bridge'] = group('bridge', [bstone, bwater])

    # ── 물감 통(키 0.55 · 반지름 0.3)
    m = QMk(); band = lambda p: K['steel'] if p.z < 0.06 or p.z > 0.47 else K['cream']
    m.lathe([(0, 0.0), (0.22, 0.0), (0.24, 0.03), (0.285, 0.5), (0.3, 0.52), (0.285, 0.535), (0.265, 0.51), (0.22, 0.07), (0, 0.07)], band, (0, 0, 0), 24)
    m.torus(0.305, 0.014, (0, 0, 0.5), K['steel'], arc=math.pi, segs=14, tube=6); [m.ball(0.03, (sx * 0.3, 0, 0.5), K['steel'], segs=6) for sx in (-1, 1)]
    bbody = fin(m, 'bucket_body', gloss, ao=0.35)
    m = QMk(); m.lathe([(0, 0.44), (0.262, 0.44), (0.27, 0.455), (0.2, 0.465), (0, 0.47)], WHITE, (0, 0, 0), 24)
    m.ball(0.07, (0.02, -0.29, 0.44), WHITE, (1, 0.45, 1.3), 10); m.ball(0.05, (0.02, -0.285, 0.34), WHITE, (0.9, 0.5, 1.6), 8); m.ball(0.04, (0.02, -0.282, 0.25), WHITE, (1, 1, 1), 8)
    m.ball(0.06, (-0.14, -0.27, 0.46), WHITE, (1, 0.5, 1.1), 8)
    m.ball(0.16, (0.16, -0.36, 0.0), WHITE, (1.3, 1, 0.12), 12)
    bpaint = fin(m, 'bucket_paint', T['bucket_paint'], ao=0.15, shade=0.0, ground=None)
    objs['bucket'] = group('bucket', [bbody, bpaint])

    # ── 신호등(키 1.85) — 위 빨강 · 아래 초록
    m = QMk(); m.lathe([(0, 0), (0.2, 0), (0.2, 0.06), (0.12, 0.1), (0, 0.1)], K['dark'], (0, 0, 0), 14); m.cyl(0.05, 0.08, 1.12, (0, 0, 0), K['dark2'], 10)
    m.box((0.36, 0.28, 0.66), (0, 0, 1.45), K['dark'], 0.1, seg=3); m.ball(0.05, (0, 0, 1.82), K['dark2'], segs=8)
    for z in (1.6, 1.3):
        m.slab((-0.3, z + 0.11), (-0.12, z + 0.14), 0.13, 0.025, K['dark2'], 0, 0.005)
        m.cyl(0.115, 0, 0.02, (0, -0.135, z), K['dark2'], 18, rot=RX(90))
    sbody2 = fin(m, 'signal_body', matte, ao=0.3)
    lens = lambda z, c: (lambda m: (m.lathe([(0, 0), (0.095, 0), (0.095, 0.02), (0.07, 0.045), (0, 0.055)], c, (0, -0.15, z), 18, RX(90)), m)[1])(QMk())
    sred = fin(lens(1.6, rgb('#ff4a3a')), 'signal_red', T['signal_red'], ao=0.0, shade=0.0, ground=None)
    sgrn = fin(lens(1.3, rgb('#3fdc6a')), 'signal_green', T['signal_green'], ao=0.0, shade=0.0, ground=None)
    objs['signal'] = group('signal', [sbody2, sred, sgrn])

    # ── 승강장 한 칸(너비 6 · 깊이 2.2 · 윗면 높이 PLAT_TOP)
    m = QMk(); m.box((6.0, 2.2, PLAT_TOP - 0.06), (0, 0, (PLAT_TOP - 0.06) / 2), K['plat3'], 0.03)
    for i in range(10):
        for j in range(3): m.box((0.58, 0.58, 0.06), (-2.7 + i * 0.6, 0.6 - j * 0.6, PLAT_TOP - 0.03), K['plat'] if (i + j) % 2 else K['plat2'], 0)
    m.box((6.0, 0.22, 0.065), (0, -0.99, PLAT_TOP - 0.03), K['mustard'], 0.012)
    for x in (-2.1, -1.5):
        for y in (0.55, 0.85): m.box((0.06, 0.06, 0.24), (x, y, PLAT_TOP + 0.12), K['dark'], 0)
    m.box((0.85, 0.36, 0.05), (-1.8, 0.7, PLAT_TOP + 0.26), K['bench'], 0.015); m.box((0.85, 0.05, 0.22), (-1.8, 0.88, PLAT_TOP + 0.44), K['bench'], 0.015)
    m.cyl(0.04, PLAT_TOP, PLAT_TOP + 1.7, (2.3, 0.75, 0), K['dark'], 8); m.ball(0.14, (2.3, 0.75, PLAT_TOP + 1.78), K['cream'], segs=12); m.cyl(0.17, 0, 0.06, (2.3, 0.75, PLAT_TOP + 1.88), K['dark'], 10, r1=0.05)
    for x in (-2.75, 0.6): m.box((0.42, 0.42, 0.32), (x, 0.82, PLAT_TOP + 0.16), K['brick'], 0.03); bush(m, x, 0.82, 0.18, PLAT_TOP + 0.3)
    objs['platform'] = fin(m, 'platform', matte, ao=0.35, shade=0.06)

    # ── 「마을」 깃발(장대 키 1.7 · 천 0.75 × 0.48 — 흰 집 그림)
    m = QMk(); m.cyl(0.03, 0, 1.66, (0, 0, 0), K['steel'], 8); m.ball(0.06, (0, 0, 1.7), K['gold'], segs=10); m.lathe([(0, 0), (0.12, 0), (0.1, 0.06), (0, 0.06)], K['dark'], (0, 0, 0), 10)
    fpole = fin(m, 'flag_pole', gloss, ao=0.2)
    m = QMk(); m.box((0.75, 0.025, 0.48), (0.03 + 0.375, 0, 1.31), K['flagred'], 0.008)
    hx = 0.42; hp = [(hx - 0.14, 1.17), (hx + 0.14, 1.17), (hx + 0.14, 1.33), (hx + 0.2, 1.33), (hx, 1.47), (hx - 0.2, 1.33), (hx - 0.14, 1.33)]
    m.prism(hp, -0.02, 0.02, K['white'], axis='y'); m.prism([(hx - 0.04, 1.17), (hx + 0.04, 1.17), (hx + 0.04, 1.27), (hx - 0.04, 1.27)], -0.024, 0.024, K['flagred'], axis='y')
    fcloth = piv(fin(m, 'flag_cloth', matte, ao=0.0, shade=0.0, ground=None), (0.03, 0, 1.55))
    objs['flag'] = group('flag', [fpole, fcloth])
    return objs, T

def export():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes')

# ───────────────────────── 그림 굽기 ─────────────────────────
PLACES = ['house', 'farm', 'tree', 'pond', 'school', 'shop', 'park', 'bridge']
COLORS = ['red', 'blue', 'yellow', 'green']
TINTED = dict(house='house_wall', farm='farm_wall', shop='shop_wall', park='park_frame')
def keys():
    ks = []
    for c in [None] + COLORS:
        for s in [None, 'big', 'small']:
            ks.append(('house', c, s))
    ks += [('farm', c, None) for c in [None] + COLORS]
    for p in ['tree', 'pond', 'school', 'shop', 'park', 'bridge']: ks += [(p, None, s) for s in [None, 'big', 'small']]
    ks += [(p, c, None) for p in ('shop', 'park') for c in COLORS]
    return ks
def keyname(p, c, s): return ':'.join([p] + sorted(x for x in (c, s) if x))      # 꾸밈은 알파벳 차례(열쇠 약속)

def setup_render(scene, w, h, transparent=True):
    scene.render.engine = 'BLENDER_EEVEE'; scene.render.film_transparent = transparent; scene.render.resolution_x = w; scene.render.resolution_y = h; scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'; scene.render.image_settings.color_mode = 'RGBA'; scene.view_settings.view_transform = 'Standard'; scene.view_settings.look = 'None'
    scene.eevee.taa_render_samples = 32
    wd = bpy.data.worlds.new('w'); scene.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes.get('Background'); bg.inputs[0].default_value = (0.82, 0.88, 1.0, 1); bg.inputs[1].default_value = 0.85
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); scene.collection.objects.link(sun); sun.data.energy = 3.2; sun.data.angle = math.radians(12)
    sun.rotation_euler = (math.radians(48), math.radians(-18), math.radians(-32))
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); scene.collection.objects.link(cam); scene.camera = cam; return cam

def world_pts(roots):
    pts = []
    for r in roots:
        for o in [r] + list(r.children_recursive):
            if o.type == 'MESH':
                M = o.matrix_world; pts += [M @ Vector(c) for c in o.bound_box]
    return pts

def aim(cam, roots, el=24, yaw=24, pad=1.12, ortho=True, aspect=1.0):
    bpy.context.view_layer.update(); pts = world_pts(roots)
    c = sum(pts, Vector()) / len(pts); d = Vector((math.sin(math.radians(yaw)), -math.cos(math.radians(yaw)), math.tan(math.radians(el)))).normalized()
    q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix(); loc = c + d * 30
    cs = [R.transposed() @ (p - loc) for p in pts]; xs = [p.x for p in cs]; ys = [p.y for p in cs]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2; loc = loc + R @ Vector((cx, cy, 0))
    cam.location = loc; cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = q
    cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(max(xs) - min(xs), (max(ys) - min(ys)) * aspect) * pad; cam.data.clip_end = 100

def place_root(o, x=0.0, s=1.0):
    o.location = (x, 0, 0); o.scale = (s, s, s)

def render_to(scene, path):
    scene.render.filepath = path; bpy.ops.render.render(write_still=True)

def faded_under(top_path, under_path, out_path):
    """top 은 그대로, under 는 흐리게(빛바래고 · 번지고 · 옅게) 깔아 하나로."""
    import numpy as np
    def load(p):
        im = bpy.data.images.load(p); a = np.array(im.pixels[:], dtype=np.float32).reshape(im.size[1], im.size[0], 4); w, h = im.size; bpy.data.images.remove(im); return a, w, h
    A, w, h = load(top_path); B, _, _ = load(under_path)
    lum = (B[..., 0] * 0.3 + B[..., 1] * 0.59 + B[..., 2] * 0.11)[..., None]
    rgbB = B[..., :3] * 0.3 + lum * 0.7; rgbB = rgbB * 0.55 + 0.45; prem = np.concatenate([rgbB * B[..., 3:4], B[..., 3:4]], -1)
    for _ in range(2):
        acc = np.zeros_like(prem)
        for dy in (-2, -1, 0, 1, 2):
            for dx in (-2, -1, 0, 1, 2): acc += np.roll(np.roll(prem, dy, 0), dx, 1)
        prem = acc / 25.0
    prem *= 0.62
    aA = A[..., 3:4]; out_rgb = A[..., :3] * aA + prem[..., :3] * (1 - aA); out_a = aA + prem[..., 3:4] * (1 - aA)
    out = np.concatenate([np.where(out_a > 1e-5, out_rgb / np.maximum(out_a, 1e-5), 0), out_a], -1)
    im = bpy.data.images.new('cmp', w, h, alpha=True); im.pixels.foreach_set(out.reshape(-1)); im.filepath_raw = out_path; im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im)

def icons(objs, T):
    import shutil
    os.makedirs(ICON_DIR, exist_ok=True); scene = bpy.context.scene; cam = setup_render(scene, 256, 256)
    tmp = os.path.join(ICON_DIR, '_tmp'); os.makedirs(tmp, exist_ok=True)
    defaults = {n: tuple(next(x for x in m.node_tree.nodes if x.bl_idname == 'ShaderNodeMix').inputs[7].default_value)[:3] for n, m in T.items()}
    def show(only):
        for n, o in objs.items():
            vis = n in only
            for x in [o] + list(o.children_recursive): x.hide_render = not vis
    def paint(place, color):
        for p, mn in TINTED.items(): set_tint(T[mn], defaults[mn])
        if color: set_tint(T[TINTED[place]], rgb(PAINT[color]))
    def single(name, path, el=24, yaw=24):
        o = objs[name]; place_root(o); show([name]); aim(cam, [o], el, yaw); render_to(scene, path)
    def sized(name, which, path):
        o = objs[name]; bigS, smallS = 1.0, 0.55
        bpy.context.view_layer.update(); xs = [p.x for p in world_pts([o])]; w = (max(xs) - min(xs)) if xs else 1.0
        xb, xsml = -w * 0.5 * bigS - 0.06, w * 0.5 * smallS + 0.06                    # 큰 것은 왼쪽 · 작은 것은 오른쪽
        # 두 자리를 다 넣은 틀로 카메라를 잡는다(같은 물체를 두 번 놓을 수 없으니 자리마다 따로 굽는다)
        show([name]); place_root(o, xb, bigS); bpy.context.view_layer.update(); pb = world_pts([o]); place_root(o, xsml, smallS); bpy.context.view_layer.update(); ps = world_pts([o])
        aim_pts(cam, pb + ps)
        pa = os.path.join(tmp, 'a.png'); pbp = os.path.join(tmp, 'b.png')
        if which == 'big': place_root(o, xb, bigS); render_to(scene, pa); place_root(o, xsml, smallS); render_to(scene, pbp)
        else: place_root(o, xsml, smallS); render_to(scene, pa); place_root(o, xb, bigS); render_to(scene, pbp)
        faded_under(pa, pbp, path); place_root(o)
    def aim_pts(cam, pts, el=22, yaw=20, pad=1.1):
        c = sum(pts, Vector()) / len(pts); d = Vector((math.sin(math.radians(yaw)), -math.cos(math.radians(yaw)), math.tan(math.radians(el)))).normalized()
        q = (-d).to_track_quat('-Z', 'Y'); R = q.to_matrix(); loc = c + d * 30
        cs = [R.transposed() @ (p - loc) for p in pts]; xs = [p.x for p in cs]; ys = [p.y for p in cs]
        loc = loc + R @ Vector(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, 0))
        cam.location = loc; cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = q; cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(max(xs) - min(xs), max(ys) - min(ys)) * pad; cam.data.clip_end = 100
    n = 0
    # 낱말 그림
    for c in COLORS:
        paint(None, None); set_tint(T['bucket_paint'], rgb(PAINT[c])); single('bucket', os.path.join(ICON_DIR, 'w_%s.png' % c), 26, 18); n += 1
    set_tint(T['bucket_paint'], defaults['bucket_paint'])
    for which, lit, dim in (('go', 'signal_green', 'signal_red'), ('stop', 'signal_red', 'signal_green')):
        col = rgb('#3fdc6a') if lit == 'signal_green' else rgb('#ff4a3a')
        set_emit(T[lit], col, 1.6); set_tint(T[lit], (1, 1, 1)); set_emit(T[dim], (0, 0, 0), 0.0); set_tint(T[dim], (0.12, 0.12, 0.14))
        p = os.path.join(ICON_DIR, 'w_%s.png' % which); o = objs['signal']; place_root(o); show(['signal'])
        aim_pts(cam, [Vector((x, y, z)) for x in (-0.3, 0.3) for y in (-0.2, 0.2) for z in (0.55, 1.9)], 10, 14, 1.05); render_to(scene, p); shutil.copyfile(p, os.path.join(ICON_DIR, 'k_%s.png' % which)); n += 2
    for nm in ('signal_red', 'signal_green'): set_emit(T[nm], (0, 0, 0), 0.0); set_tint(T[nm], (1, 1, 1))
    paint(None, None)
    for p in PLACES: single(p, os.path.join(ICON_DIR, 'w_%s.png' % p)); n += 1
    sized('tree', 'big', os.path.join(ICON_DIR, 'w_big.png')); sized('tree', 'small', os.path.join(ICON_DIR, 'w_small.png')); n += 2
    # 고를 것의 그림
    for p, c, s in keys():
        paint(p, c); path = os.path.join(ICON_DIR, 'k_%s.png' % keyname(p, c, s).replace(':', '_'))
        if s: sized(p, s, path)
        else: single(p, path)
        n += 1
    paint(None, None); shutil.rmtree(tmp, ignore_errors=True); print('ICONS', n)

def lineup(objs, T):
    """물체 전부를 나란히 — shots/trainq_models_1.png(1280×800)."""
    scene = bpy.context.scene; cam = scene.camera or setup_render(scene, 1280, 800, False)
    scene.render.resolution_x, scene.render.resolution_y = 1280, 800; scene.render.film_transparent = False
    for o in objs.values():
        for x in [o] + list(o.children_recursive): x.hide_render = False
    rows = (['house', 'farm', 'tree', 'pond'], ['school', 'shop', 'park', 'bridge'], ['bucket', 'signal', 'flag', 'platform'])
    for row, y in zip(rows, (8.0, 0.0, -8.0)):
        x = 0.0
        for n in row:
            o = objs[n]; o.location = (0, 0, 0); o.scale = (1, 1, 1); bpy.context.view_layer.update(); xs = [p.x for p in world_pts([o])]; w = max(xs) - min(xs)
            o.location = (x + w / 2 - 6.0, y, 0); x += w + 0.6
    gm = QMk(); gm.box((60, 30, 0.02), (0, 0, -0.011), rgb('#cfe6b4'), 0); fin(gm, 'ground_tmp', material('g', 0.9), ao=0, shade=0, ground=None)
    roots = [o for o in objs.values()]
    aim(cam, roots, el=24, yaw=0, pad=1.04, aspect=1280 / 800)
    os.makedirs(os.path.dirname(SHOT), exist_ok=True); render_to(scene, SHOT); print('SHOT', SHOT)

if __name__ == '__main__':
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    objs, T = build(); export()
    if 'glb' not in argv:
        icons(objs, T); lineup(objs, T)
