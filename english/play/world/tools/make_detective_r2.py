"""꼬마 탐정 마을 · D1 「어디 숨었지?」 2판에 「도착」하는 것 — 옷장과 큰 화분(학습설계 v1 · 자료 data/learn.js 의 acts.D1.r2). 받아 온 모형 없음.
빚는 틀(Mk)은 make_lab.py 것, 다락방의 꼴(M · 놀이 좌표 W)은 make_detective.py 것을 그대로 쓴다.
실행(화면 없이):  blender -b --python english/play/world/tools/make_detective_r2.py   → english/play/world/assets/detective_r2.glb (300KB 아래 · 삼각형 8천 아래)
물체 이름이 약속이다(놀이 zones/detective/detective.js 가 2판일 때만 받아 이름으로 집어 쓴다 — 전부 제 원점에 놓인 채로, 자리는 놀이가 정한다):
  wardrobe   옷장(바닥 가운데가 원점 · 가로 0.96 · 높이 1.9 · 깊이 0.52 — 문이 +z(아이 쪽)를 본다) — 하늘빛 몸 · 크림 판 · 금빛 손잡이 · 위에 분홍 모자 상자
    › wardL · wardR   왼쪽 · 오른쪽 문(바깥쪽 돌쩌귀가 원점 — 코드가 y 축으로 돌려 연다. 왼쪽 문엔 달 · 오른쪽 문엔 별)
    › clothes  안에 걸린 노란 비옷 · 줄무늬 목도리(옷걸이 봉이 원점 — 문을 열면 코드가 살랑 흔든다)
  plant      큰 화분(화분 바닥 가운데가 원점 · 화분 높이 0.48 · 반지름 0.3) › plantLeaves(흙 윗면이 원점 — 넓은 잎 여덟 · 높이 1.35까지. 코드가 흔들고 벌린다)
좌표: 놀이 좌표(x 오른쪽 · y 위 · z 앞)로 적고 W() 로 블렌더 좌표로 옮긴다. 고고의 키는 1.05.
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import material, rgb, mix, RX, RY, RZ
from make_detective import M, place, W

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'detective_r2.glb'))
WW, WH, WD = 0.96, 1.9, 0.52                    # 옷장 가로 · 높이 · 깊이(detective.js 의 T2 와 맞춘다)
DOOR_Y0, DOOR_Y1 = 0.2, 1.82                    # 문의 아래 · 위
POT_H, POT_R = 0.48, 0.3                        # 화분 높이 · 윗 반지름
C = {k: rgb(v) for k, v in dict(sky='#8cc0e6', sky2='#5f93c2', cream='#fbf3e2', cream2='#e9dcc0', gold='#ffd23d', gold2='#e0a93a', inside='#3a2c3e', rail='#c9a36a',
    coat='#ffd04a', coat2='#e8a92c', scarf1='#e9638a', scarf2='#fff6ea', hat='#f58fb0', hat2='#d86a92', ribbon='#6fc2c9',
    pot='#e27d52', pot2='#b95a36', band='#fbf3df', dot='#3fa7a0', soil='#5a3a26', leaf='#43a052', leaf2='#2a7d3e', leafT='#78c866', stalk='#3f9a4e').items()}
sm = lambda t: max(0.0, min(1.0, t))

def leaf(m, base, yaw, pitch, length, width, col):
    """넓은 잎 하나: 납작한 알(닫힌 꼴)을 base 에서 yaw(위에서 본 쪽) · pitch(위로 든 각)로 뻗는다. 줄기도 같이."""
    d = Vector((math.cos(math.radians(pitch)) * math.sin(math.radians(yaw)), math.sin(math.radians(pitch)), math.cos(math.radians(pitch)) * math.cos(math.radians(yaw))))   # 놀이 좌표의 방향
    stem_len = length * 0.55; tip = base + d * stem_len
    # 줄기(가는 원기둥) — 블렌더 좌표에서 z 축을 줄기 방향으로
    a, b = W(*base), W(*tip); dz = (b - a); R = Vector((0, 0, 1)).rotation_difference(dz.normalized()).to_matrix()
    m.lathe([(0.022, 0), (0.016, dz.length)], C['stalk'], a, 6, R)
    # 잎(줄기 끝에서 같은 쪽으로 조금 처진다)
    dl = Vector((d.x, d.y - 0.35, d.z)).normalized(); c = tip + dl * (length * 0.45)
    Rl = Vector((0, 1, 0)).rotation_difference(Vector((dl.x, -dl.z, dl.y))).to_matrix()        # 블렌더에서 잎의 긴 축(y)을 dl 로
    Mx = Matrix.Translation(W(*c)) @ Rl.to_4x4() @ Matrix.Diagonal((width, length * 0.5, 0.035, 1))
    vs = bmesh.ops.create_uvsphere(m.bm, u_segments=10, v_segments=6, radius=1.0, matrix=Mx)['verts']
    m._paint(vs, lambda p, c=c: mix(C['leaf2'], col, sm(0.35 + (p - W(*tip)).length / (length * 0.9))))

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte, gloss = material('det2_matte', 0.85), material('det2_gloss', 0.35)

    # ── 옷장 몸(바닥 가운데가 원점)
    m = M(); body = lambda p: mix(C['sky2'], C['sky'], sm(p.z / 1.4)); t = 0.05
    for sx in (-1, 1): m.gbox(t, WH - 0.12, WD, sx * (WW / 2 - t / 2), 0.1 + (WH - 0.12) / 2, 0, body, 0.02)              # 옆판
    m.gbox(WW, t, WD, 0, 0.1 + t / 2, 0, body, 0.02); m.gbox(WW, t, WD, 0, WH - 0.02 - t / 2, 0, body, 0.02)               # 바닥판 · 윗판
    m.gbox(WW - 0.04, WH - 0.14, 0.03, 0, 0.1 + (WH - 0.14) / 2, -WD / 2 + 0.015, C['inside'], 0.0)                         # 뒤판(안은 어둡다)
    m.gbox(WW + 0.1, 0.07, WD + 0.08, 0, WH + 0.0, 0.0, C['cream'], 0.025); m.gbox(WW + 0.04, 0.05, WD + 0.03, 0, WH - 0.06, 0.0, C['cream2'], 0.015)   # 머리 장식
    m.gbox(WW, 0.06, 0.03, 0, 0.13, WD / 2 - 0.01, C['cream'], 0.015)                                                         # 굽도리
    for sx in (-1, 1):
        for sz in (-1, 1): m.gball(0.06, sx * (WW / 2 - 0.08), 0.06, sz * (WD / 2 - 0.08), C['gold2'], (1, 1, 1), 8)           # 둥근 발
    m.gbox(WW - 0.1, 0.02, 0.025, 0, 1.52, -0.02, C['rail'], 0.008)                                                           # 옷걸이 봉
    # 위의 분홍 모자 상자
    m.glathe([(0, 0), (0.2, 0), (0.2, 0.16), (0, 0.16)], lambda p: C['hat'] if p.z < 0.12 + WH else C['hat2'], 0.18, WH + 0.035, -0.02, 16)
    m.glathe([(0, 0), (0.215, 0), (0.215, 0.04), (0, 0.04)], C['hat2'], 0.18, WH + 0.035 + 0.15, -0.02, 16)
    m.gbox(0.44, 0.03, 0.035, 0.18, WH + 0.12, -0.02, C['ribbon'], 0.01)
    place(m.done('wardrobe', matte, ground=0, ao=0.45, shade=0.12), 0, 0, 0)
    wardrobe = bpy.data.objects['wardrobe']

    # ── 문 둘(바깥쪽 돌쩌귀가 원점 · 문짝은 안쪽으로 뻗는다)
    dw, dh = WW / 2 - 0.04, DOOR_Y1 - DOOR_Y0
    for name, sx in (('wardL', 1), ('wardR', -1)):          # wardL 은 x -WW/2 에 돌쩌귀, +x 로 뻗는다
        m = M(); cx = sx * dw / 2
        m.gbox(dw - 0.008, dh, 0.04, cx, dh / 2, 0.0, lambda p: mix(C['sky2'], C['sky'], sm(0.3 + p.z / 1.6)), 0.018)
        m.gbox(dw - 0.12, dh * 0.38, 0.015, cx, dh * 0.72, 0.022, C['cream'], 0.012); m.gbox(dw - 0.12, dh * 0.38, 0.015, cx, dh * 0.27, 0.022, C['cream'], 0.012)   # 판 둘
        m.gball(0.04, sx * (dw - 0.07), dh * 0.5, 0.04, C['gold'], (1, 1, 0.9), 10)                                               # 손잡이
        if sx > 0:                                                                                                               # 달(왼쪽 문)
            for i in range(9):
                a = math.radians(-110 + i * 27.5); m.gball(0.03 - 0.012 * abs(i - 4) / 4, cx + math.cos(a) * 0.1 - 0.02, dh * 0.72 + math.sin(a) * 0.1, 0.034, C['gold'], (1, 1, 0.35), 6)
        else:                                                                                                                    # 별(오른쪽 문)
            c0 = W(cx, dh * 0.72, 0.034); pts = [(math.sin(i * math.pi / 5) * (0.12 if i % 2 == 0 else 0.05), math.cos(i * math.pi / 5) * (0.12 if i % 2 == 0 else 0.05)) for i in range(10)]
            for i in range(10): k = (i + 1) % 10; m.quad([c0, W(cx + pts[i][0], dh * 0.72 + pts[i][1], 0.034), W(cx + pts[k][0], dh * 0.72 + pts[k][1], 0.034)], C['gold'])
        place(m.done(name, matte, ao=0.15, shade=0.0), -sx * (WW / 2 - 0.02), DOOR_Y0, WD / 2 + 0.005, wardrobe)

    # ── 안에 걸린 옷(옷걸이 봉이 원점)
    m = M()
    m.torus(0.07, 0.008, W(-0.2, 0.02, 0), C['gold2'], arc=math.pi, rot=RX(0), segs=8, tube=4)                                  # 옷걸이 고리
    m.glathe([(0.0, -0.06), (0.16, -0.1), (0.23, -0.65), (0.25, -0.8), (0, -0.8)], lambda p: C['coat'] if p.z > -0.74 else C['coat2'], -0.2, 0, 0, 12)   # 노란 비옷
    for y in (-0.25, -0.42, -0.59): m.gball(0.025, -0.2, y, 0.21, C['coat2'], segs=6)
    for i in range(8): m.gbox(0.13, 0.08, 0.03, 0.2, -0.06 - i * 0.085, 0.0, C['scarf1'] if i % 2 == 0 else C['scarf2'], 0.01)  # 줄무늬 목도리
    m.gbox(0.15, 0.03, 0.035, 0.2, -0.02, 0.0, C['rail'], 0.008)
    place(m.done('clothes', matte, ao=0.2, shade=0.1), 0, 1.5, -0.02, wardrobe)

    # ── 큰 화분(바닥 가운데가 원점)
    m = M(); pc = lambda p: C['band'] if 0.3 < p.z < 0.38 else mix(C['pot2'], C['pot'], sm(p.z / 0.4))
    m.glathe([(0, 0), (0.33, 0), (0.34, 0.03), (0.3, 0.05), (0, 0.05)], C['pot2'], 0, 0, 0, 20)                               # 받침
    m.glathe([(0, 0.04), (0.21, 0.04), (0.26, 0.3), (0.27, 0.38), (POT_R + 0.03, 0.4), (POT_R + 0.03, POT_H), (POT_R - 0.02, POT_H), (POT_R - 0.03, POT_H - 0.04), (0, POT_H - 0.04)], pc, 0, 0, 0, 20)
    for i in range(10): a = i / 10 * math.tau; m.gball(0.025, math.cos(a) * 0.272, 0.34, math.sin(a) * 0.272, C['dot'], (1, 1, 1), 6)  # 띠의 점
    m.glathe([(0, 0), (POT_R - 0.03, 0), (0, 0.02)], C['soil'], 0, POT_H - 0.05, 0, 14)
    place(m.done('plant', matte, ground=0, ao=0.35, shade=0.1), 0, 0, 0)
    plant = bpy.data.objects['plant']
    m = M()                                                  # 잎 여덟(흙 윗면이 원점): (위에서 본 쪽, 든 각, 길이, 너비, 색)
    for yaw, pitch, L, wd, col in ((-95, 38, 0.62, 0.17, C['leaf']), (95, 40, 0.6, 0.17, C['leaf']), (-40, 55, 0.66, 0.18, C['leafT']), (40, 58, 0.64, 0.18, C['leafT']),
                                   (-150, 50, 0.55, 0.16, C['leaf']), (155, 48, 0.56, 0.16, C['leaf']), (0, 72, 0.7, 0.19, C['leafT']), (180, 66, 0.6, 0.17, C['leaf'])):
        leaf(m, Vector((0, 0.0, 0)), yaw, pitch, L, wd, col)
    place(m.done('plantLeaves', matte, ao=0.25, shade=0.15), 0, POT_H - 0.04, 0, plant)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
