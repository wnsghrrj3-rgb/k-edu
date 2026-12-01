"""농장 운동장 · B2 「따라 해 봐!」 2판에 「도착」하는 것 — 북 달린 발판과 리본(학습설계 v1 · 자료 data/learn.js 의 acts.B2.r2). 받아 온 모형 없음. 빚는 틀(Mk)은 make_lab.py 것.
실행(화면 없이):  blender -b --python english/play/world/tools/make_barn_r2.py   → english/play/world/assets/barn_r2.glb (300KB 아래 · 삼각형 8천 아래)
물체 이름이 약속이다(놀이 zones/barn/barn.js 가 2판일 때만 받아 이름으로 집어 쓴다 — 전부 제 원점에 놓인 채로, 자리는 놀이가 정한다):
  board   둥근 발판(가운데 바닥이 원점 · 반지름 0.9 · 높이 BOARD_H 0.08 — 고고가 그 위에 선다. 코드가 y 축으로 한 바퀴 돌린다) — 청록 · 크림 바람개비 무늬와 금빛 별
  drum    발판 옆의 북(바닥 가운데가 원점 · 북 가죽이 +z(아이 쪽)를 본다 · 가죽 가운데 높이 0.42 · 반지름 0.36) + 발판에서 북까지 이어진 밟개(+x 쪽으로 뻗는다)
  beater  북채(굴대가 원점 — 코드가 x 축으로 돌려 가죽을 친다. 제자리는 북 가죽 앞 아래)
  stand   리본을 꽂아 두는 작은 나무통(바닥 가운데가 원점)
  wand    리본 막대(손잡이 끝이 원점 · 길이 0.78 · 끝에 금빛 구슬 — 리본 띠는 코드가 그린다)
좌표: 블렌더 z 위 · 앞 -y → 내보내면 y 위 · 앞 +z. W(x, y, z) 는 놀이 좌표를 블렌더 좌표로 옮긴다.
"""
import bpy, math, os, sys
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import Mk, material, rgb, mix, RX, RY, RZ

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'barn_r2.glb'))
BOARD_R, BOARD_H = 0.9, 0.08                         # barn.js 의 T2.BOARD_R · BOARD_H 와 맞춘다
C = {k: rgb(v) for k, v in dict(teal='#38b8b0', teal2='#2a9a98', cream='#fff3d6', gold='#ffd766', gold2='#e0a93a', red='#ec5a4c', red2='#c8403a', wood='#d9a05c', wood2='#a8703c', iron='#4a4458',
    head='#fff6e2', head2='#f1dcb4', pink='#ff8fb0', white='#ffffff').items()}
W = lambda x, y, z: Vector((x, -z, y)); TAU = math.tau; sm = lambda t: max(0.0, min(1.0, t))

def fan(m, y, r0, r1, n, cols, ph=0.0):
    """바람개비 무늬: 조각마다 꼭짓점이 따로(색이 또렷하다)."""
    for i in range(n):
        a0, a1 = ph + i / n * TAU, ph + (i + 1) / n * TAU; vs = [m.bm.verts.new(W(math.cos(a) * r, y, math.sin(a) * r)) for r, a in ((r0, a0), (r1, a0), (r1, a1), (r0, a1))]
        m.bm.faces.new(vs[::-1]); m._paint(vs, cols[i % len(cols)])

def star(m, at, r, col, R=None, depth=0.012):
    """다섯 꼭지 별(납작) — at 을 가운데로, 블렌더 xz 평면(앞을 본다)에. R 을 주면 눕힌다."""
    M = Matrix.Translation(at) @ (R.to_4x4() if R else Matrix.Identity(4)); c = m.bm.verts.new(M @ Vector((0, -depth, 0))); ring = []
    for i in range(10): a = math.pi / 2 + i * TAU / 10; k = r if i % 2 == 0 else r * 0.45; ring.append(m.bm.verts.new(M @ Vector((math.cos(a) * k, 0, math.sin(a) * k))))
    for i in range(10): m.bm.faces.new((c, ring[i], ring[(i + 1) % 10]))
    m._paint(ring + [c], col)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = material('barn2_matte', 0.8), material('barn2_gloss', 0.35)
    # ── 둥근 발판
    m = Mk(); m.lathe([(0, 0), (BOARD_R, 0), (BOARD_R + 0.02, 0.02), (BOARD_R + 0.02, BOARD_H - 0.015), (BOARD_R, BOARD_H), (BOARD_R - 0.07, BOARD_H), (0, BOARD_H)], lambda p: C['red'] if math.hypot(p.x, p.y) > BOARD_R - 0.08 else C['cream'], (0, 0, 0), 32)
    fan(m, BOARD_H + 0.004, 0.2, BOARD_R - 0.08, 12, (C['teal'], C['cream']))
    fan(m, BOARD_H + 0.006, 0.0, 0.22, 10, (C['gold'],)); star(m, W(0, BOARD_H + 0.009, 0), 0.17, C['red'], RX(-90), 0.0)
    for i in range(12): a = (i + 0.5) / 12 * TAU; m.ball(0.028, W(math.cos(a) * (BOARD_R - 0.035), BOARD_H + 0.004, math.sin(a) * (BOARD_R - 0.035)), C['gold'], (1, 1, 0.5), 6)
    m.done('board', matte, ground=0, ao=0.2, shade=0.0)
    # ── 북(가죽이 +z) + 밟개
    m = Mk(); R0, D, Y = 0.36, 0.34, 0.42; shell = lambda p: mix(C['red2'], C['red'], 0.55 + 0.45 * math.sin(math.atan2(p.z - Y, p.x) * 6))
    m.lathe([(R0, -D / 2), (R0, D / 2)], shell, W(0, Y, 0), 24, RX(90))
    for z in (-D / 2, D / 2): m.torus(R0 + 0.005, 0.028, W(0, Y, -z), C['gold'], rot=RZ(0), segs=24, tube=6)
    m.lathe([(0, 0), (R0 - 0.02, 0)], lambda p: mix(C['head2'], C['head'], sm(1 - math.hypot(p.x, p.z - Y) / R0)), W(0, Y, D / 2 + 0.004), 24, RX(90))       # 앞 가죽
    m.lathe([(R0 - 0.02, 0), (0, 0)], C['head2'], W(0, Y, -D / 2 - 0.004), 24, RX(90))
    star(m, W(0, Y, D / 2 + 0.012), 0.2, C['gold'])
    for i in range(6): a = i / 6 * TAU + 0.26; m.box((0.035, D * 0.8, 0.035), W(math.cos(a) * (R0 + 0.012), Y + math.sin(a) * (R0 + 0.012), 0), C['gold2'], 0.0)                      # 조임쇠
    for sx in (-1, 1): m.box((0.06, 0.06, 0.2), W(sx * 0.27, 0.08, D / 2 - 0.03), C['iron'], 0.0, RY(sx * 24)); m.ball(0.045, W(sx * 0.31, 0.03, D / 2 - 0.03), C['iron'], segs=6)        # 다리
    m.box((0.6, 0.2, 0.03), W(0.42, 0.075, D / 2 + 0.26), lambda p: mix(C['wood2'], C['wood'], 0.5 + 0.5 * math.sin(p.x * 40)), 0.0, RY(-9))                                             # 밟개(발판 위로 비스듬히)
    m.box((0.12, 0.16, 0.035), W(0.66, 0.125, D / 2 + 0.26), C['gold'], 0.0, RY(-9)); m.box((0.3, 0.06, 0.05), W(0.02, 0.03, D / 2 + 0.26), C['iron'], 0.0)
    m.done('drum', gloss, ground=0, ao=0.3, shade=0.0)
    m = Mk(); m.lathe([(0, 0), (0.018, 0), (0.018, 0.3), (0, 0.3)], C['iron'], (0, 0, 0), 6); m.ball(0.075, (0, 0, 0.33), C['cream'], segs=10); m.ball(0.03, (0, 0, 0), C['gold'], segs=6)
    m.done('beater', matte, ao=0.0, shade=0.0)
    # ── 리본 통 · 막대
    m = Mk(); m.lathe([(0, 0), (0.14, 0), (0.17, 0.2), (0.17, 0.24), (0.135, 0.24), (0.12, 0.05), (0, 0.05)], lambda p: mix(C['wood2'], C['wood'], 0.5 + 0.5 * math.sin(math.atan2(p.y, p.x) * 8)), (0, 0, 0), 14)
    for h in (0.05, 0.19): m.torus(0.15 + h * 0.1, 0.014, (0, 0, h), C['iron'], rot=RX(90), segs=14, tube=4)
    m.done('stand', matte, ground=0, ao=0.3, shade=0.0)
    m = Mk(); m.lathe([(0, 0), (0.024, 0), (0.02, 0.74), (0, 0.74)], lambda p: C['cream'] if int(p.z / 0.093) % 2 else C['pink'], (0, 0, 0), 8); m.ball(0.05, (0, 0, 0.77), C['gold'], segs=10); m.ball(0.032, (0, 0, 0.0), C['gold'], segs=6)
    m.done('wand', gloss, ao=0.0, shade=0.0)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
