"""모험 기차 · T2 「왼쪽? 오른쪽?」 2판에 「도착」하는 것 — 갈림길의 그림 푯말과 버섯 숲 앞 굴(학습설계 v1 · 자료 data/learn.js 의 acts.T2.r2). 받아 온 모형 없음.
빚는 틀(TMk · 놀이 좌표 P · 빛깔 C)은 make_fork.py(← make_train.py ← make_lab.py 의 Mk · PAL) 것을 그대로 쓴다(그 숲 · 철길과 같은 솜씨와 색).
실행(화면 없이):  blender -b --python english/play/world/tools/make_fork_r2.py   → english/play/world/assets/fork_r2.glb (300KB 아래 · 삼각형 8천 아래)
물체 이름이 약속이다(놀이 zones/fork/fork.js 가 2판일 때만 받아 이름으로 집어 쓴다 — 자리는 놀이가 정한다):
  post2    푯말 기둥(밑 가운데가 원점 · 높이 POST_H)
  board    푯말 판(가운데가 원점 · 앞면이 +z(카메라 쪽) · 너비 BW · 높이 BH) — 그림은 놀이가 판 앞에 붙인다
  iHome · iFall · iBalloon · iApple · iBridge · iTunnel   그림(가운데가 원점 · 앞이 +z · 크기 약 0.8) — 숲 역 · 폭포 · 풍선 들판 · 사과밭 역 · 흔들다리 · 굴(버섯 숲)
  tunnel   굴 언덕(철길 가운데 땅이 원점 · 기차는 +z 쪽 입구로 들어가 −z 쪽으로 나온다 · 길이 TL · 구멍 반 너비 AW · 구멍 높이 AH)
좌표: 놀이 좌표(x 오른쪽 · y 위 · z 카메라 쪽).
"""
import bpy, math, os, sys, random
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from make_lab import material, rgb, mix, RZ
from make_train import TMk, P, RZP, ALONG_Z, sm
from make_fork import C, tuft, bloom

OUT = os.path.normpath(os.path.join(HERE, '..', 'assets', 'fork_r2.glb'))
POST_H, BW, BH = 1.05, 1.22, 1.04                       # fork.js 의 T2.SIGN 과 맞춘다
TL, AW, AWALL, OW, OH = 2.0, 0.86, 1.55, 1.85, 3.15     # 굴: 길이 · 구멍 반 너비 · 구멍 곧은 벽 높이(위는 반원 — 구멍 높이 AWALL + AW) · 언덕 반 너비 · 언덕 높이
K = {k: rgb(v) for k, v in dict(hill='#7cc35a', hill2='#5fae4c', hill3='#9ad673', hole='#2a2232', hole2='#120d18', face='#cfeef9').items()}

def board_and_post(matte):
    m = TMk()
    m.l([(0, 0), (0.075, 0), (0.065, POST_H + 0.1), (0, POST_H + 0.1)], 0, 0, 0, lambda p: C['wood3'] if int(p.z / 0.26) % 2 else C['wood'], 7)
    m.l([(0, 0), (0.2, 0), (0.15, 0.09), (0, 0.11)], 0, 0, 0, C['stone2'], 7)
    m.fin('post2', matte, ground=0, ao=0.3, shade=0.0)
    m = TMk()                                                                            # 판: 나무 테 · 크림 얼굴 · 위에 작은 금빛 못 둘
    m.b(BW, BH, 0.09, 0, 0, -0.02, lambda p: mix(C['wood2'], C['wood3'], sm((p.z + BH / 2) / BH)), bev=0.07)
    m.b(BW - 0.16, BH - 0.16, 0.04, 0, 0, 0.035, lambda p: mix(C['cream2'], C['cream'], sm((p.z + BH / 2) / BH)), bev=0.04)
    for sx in (-1, 1): m.o(0.045, sx * (BW / 2 - 0.1), BH / 2 - 0.1, 0.06, C['gold'], segs=6)
    m.fin('board', matte, angle=50, ao=0.25, shade=0.0)

def icons(matte):
    D = 0.05                                                                             # 그림의 앞쪽(판 얼굴보다 조금 앞)
    # 숲 역: 빨간 지붕 집 · 청록 문 · 금빛 종
    m = TMk(); m.b(0.5, 0.36, 0.06, 0, -0.16, D, C['wall'], bev=0.02)
    v = [m.bm.verts.new(P(x, y, z)) for z in (D - 0.04, D + 0.05) for x, y in ((-0.36, 0.02), (0.36, 0.02), (0, 0.33))]
    for f in ((v[0], v[1], v[2]), (v[5], v[4], v[3]), (v[0], v[3], v[4], v[1]), (v[1], v[4], v[5], v[2]), (v[2], v[5], v[3], v[0])): m.bm.faces.new(f)
    m._paint(v, lambda p: mix(C['roof2'], C['roof'], sm(p.z / 0.3)))
    m.b(0.13, 0.22, 0.03, -0.1, -0.23, D + 0.04, C['teal']); m.b(0.13, 0.11, 0.03, 0.12, -0.13, D + 0.04, C['sky'])
    m.b(0.6, 0.05, 0.05, 0, -0.35, D, C['plat2'])
    m.fin('iHome', matte, angle=50, ao=0.0, shade=0.0)
    # 폭포: 회색 바위 문에서 파란 물줄기 셋 · 흰 거품
    m = TMk(); rk = lambda p: mix(C['rock2'], C['rock3'], sm((p.z + 0.1) / 0.5))
    m.b(0.16, 0.62, 0.08, -0.27, -0.04, D, rk, bev=0.03); m.b(0.16, 0.62, 0.08, 0.27, -0.04, D, rk, bev=0.03); m.b(0.7, 0.14, 0.09, 0, 0.3, D, rk, bev=0.04)
    for i, x in enumerate((-0.11, 0.0, 0.11)): m.b(0.085, 0.54, 0.03, x, -0.02, D + 0.02, lambda p, i=i: mix(C['water2'], C['water3'], 0.5 + 0.5 * math.sin(p.z * 18 + i * 2)))
    for x in (-0.14, 0.0, 0.14): m.o(0.08, x, -0.3, D + 0.04, C['foam'], (1.1, 0.8, 0.4), segs=6)
    m.fin('iFall', matte, angle=50, ao=0.0, shade=0.0)
    # 풍선 들판: 빨강 · 노랑 풍선 둘과 끈
    m = TMk()
    for x, y, col, k in ((-0.13, 0.08, 'r1', 1.0), (0.15, 0.15, 'r3', 0.9)):
        m.o(0.18 * k, x, y, D + 0.02, lambda p, c=col: mix(C[c] * 0.8, C[c], sm((p.z - y + 0.1) / 0.3)), (0.95, 1.12, 0.45), segs=10)
        m.o(0.04 * k, x + 0.04, y + 0.08 * k, D + 0.09, C['white'], (1, 1, 0.4), segs=5)
        m.l([(0, 0), (0.03, 0), (0, 0.05)], x, y - 0.21 * k - 0.04, D + 0.02, C[col] * 0.8, 5)
        m.b(0.014, 0.3, 0.012, x * 0.6, y - 0.4 * k, D, C['dark'], RZP(-x * 30))
    m.fin('iBalloon', matte, angle=60, ao=0.0, shade=0.0)
    # 사과밭: 큰 사과 · 잎 · 꼭지
    m = TMk(); m.o(0.27, 0, -0.06, D + 0.02, lambda p: mix(C['apple2'], C['apple'], sm((p.z + 0.25) / 0.45)), (1.05, 0.95, 0.5), segs=12)
    m.o(0.06, -0.08, 0.04, D + 0.14, C['white'], (1, 1.3, 0.3), segs=5)
    m.b(0.04, 0.16, 0.04, 0.0, 0.25, D + 0.02, C['trunk'], RZP(-12)); m.o(0.1, 0.12, 0.27, D + 0.02, C['leaf'], (1.4, 0.6, 0.35), segs=6)
    m.fin('iApple', matte, angle=60, ao=0.0, shade=0.0)
    # 흔들다리: 물 위에 판자 다섯이 휘어 걸린 다리 · 말뚝 둘
    m = TMk(); m.b(0.72, 0.16, 0.03, 0, -0.27, D - 0.01, lambda p: mix(C['water2'], C['water3'], 0.5 + 0.5 * math.sin(p.x * 16)))
    for i in range(5):
        t = (i + 0.5) / 5; x = -0.3 + 0.6 * t; y = -0.02 - 0.09 * math.sin(math.pi * t)
        m.b(0.11, 0.07, 0.05, x, y, D + 0.02, mix(C['plank2'], C['plank'], i % 2), RZP(-(t - 0.5) * 40), bev=0.015)
    for sx in (-1, 1): m.b(0.05, 0.36, 0.05, sx * 0.34, 0.03, D + 0.03, C['wood']); m.o(0.04, sx * 0.34, 0.22, D + 0.04, C['gold'], segs=5)
    for i in range(6): t = i / 5; m.o(0.018, -0.34 + 0.68 * t, 0.17 - 0.1 * math.sin(math.pi * t), D + 0.05, C['rope'], segs=4)
    m.fin('iBridge', matte, angle=50, ao=0.0, shade=0.0)
    # 굴: 초록 언덕 · 까만 굴 구멍 · 철길 · 꼭대기 빨간 버섯
    m = TMk(); m.o(0.36, 0, -0.2, D, lambda p: mix(K['hill2'], K['hill3'], sm((p.z + 0.2) / 0.36)), (1.0, 0.95, 0.3), segs=12)
    m.b(0.74, 0.08, 0.1, 0, -0.33, D + 0.02, C['leaf2'])                                   # 언덕 밑을 자르는 풀 띠
    m.b(0.24, 0.16, 0.03, 0, -0.22, D + 0.1, K['hole2']); m.l([(0.12, 0), (0.12, 0.03), (0, 0.03)], 0, -0.14, D + 0.085, K['hole2'], 10, ALONG_Z)
    m.b(0.3, 0.035, 0.03, 0, -0.29, D + 0.13, C['rail'])
    m.l([(0, 0), (0.035, 0), (0.03, 0.1), (0, 0.1)], 0.02, 0.1, D + 0.06, C['stem'], 6)
    m.o(0.12, 0.02, 0.21, D + 0.06, C['cap'], (1.0, 0.6, 0.6), segs=8)
    for dx, dy in ((-0.05, 0.25), (0.07, 0.24)): m.o(0.022, 0.02 + dx, dy, D + 0.13, C['stem'], segs=4)
    m.fin('iTunnel', matte, angle=50, ao=0.0, shade=0.0)

def arch(n):
    """굴 구멍의 둘레(오른쪽 땅 → 오른 벽 → 반원 → 왼 벽 → 왼쪽 땅)를 길이로 고르게 n 점."""
    L1, L2 = AWALL, math.pi * AW; tot = 2 * L1 + L2; pts = []
    for i in range(n):
        d = tot * i / (n - 1)
        if d <= L1: pts.append((AW, d))
        elif d <= L1 + L2: a = (d - L1) / AW; pts.append((AW * math.cos(a), AWALL + AW * math.sin(a)))
        else: pts.append((-AW, AWALL - (d - L1 - L2)))
    return pts

def tunnel(matte):
    m = TMk(); rnd = random.Random(9); N, R = 15, 7
    inner = arch(N)
    def outer(k):
        out = []
        for i in range(N):
            a = math.pi * i / (N - 1); s = math.sin(a)
            out.append((math.cos(a) * OW * (0.9 + 0.1 * k), OH * k * (s ** 0.75) * (1 + 0.04 * math.sin(i * 2.3))))
        return out
    zs = [TL / 2 - TL * j / (R - 1) for j in range(R)]
    ks = [0.84 + 0.16 * math.sin(math.pi * j / (R - 1)) for j in range(R)]
    grass = lambda p: mix(mix(K['hill2'], K['hill'], sm(p.z / (OH * 0.7))), K['hill3'], 0.35 * sm(0.5 + 0.5 * math.sin(p.x * 3.1 + p.y * 2.3)))
    orows = [[m.bm.verts.new(P(x, y, z)) for x, y in outer(k)] for z, k in zip(zs, ks)]
    for a, b in zip(orows, orows[1:]):
        for i in range(N - 1): m.bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    m._paint([v for r in orows for v in r], grass)
    irows = [[m.bm.verts.new(P(x, y, z)) for x, y in inner] for z in zs]
    for j, (a, b) in enumerate(zip(irows, irows[1:])):
        for i in range(N - 1): m.bm.faces.new((a[i], b[i], b[i + 1], a[i + 1]))
    for j, r in enumerate(irows): m._paint(r, mix(K['hole'], K['hole2'], sm(j / 2.0)))
    for z, k, sg in ((zs[0], ks[0], 1), (zs[-1], ks[-1], -1)):                                    # 앞 · 뒤 얼굴(제 꼭짓점 — 바깥은 풀, 구멍 가는 돌빛)
        o = [m.bm.verts.new(P(x, y, z)) for x, y in outer(k)]; q = [m.bm.verts.new(P(x, y, z)) for x, y in inner]
        for i in range(N - 1): m.bm.faces.new((o[i], q[i], q[i + 1], o[i + 1]) if sg > 0 else (o[i], o[i + 1], q[i + 1], q[i]))
        m._paint(o, grass); m._paint(q, C['stone2'])
    for i in range(N - 2):                                                                       # 입구의 돌 테(아치 돌 — 카메라 쪽만)
        (x0, y0), (x1, y1) = inner[i], inner[i + 1]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; ang = math.degrees(math.atan2(y1 - y0, x1 - x0))
        nx, ny = (math.copysign(1, cx), 0) if cy < AWALL else (cx / AW, (cy - AWALL) / AW)
        m.b(math.hypot(x1 - x0, y1 - y0) * 0.92, 0.26, 0.16, cx + nx * 0.13, cy + ny * 0.13, zs[0] + 0.04, lambda p, i=i: mix(C['stone2'], C['stone'], 0.4 + 0.6 * (i % 2)), RZP(ang), bev=0.03)
    m.b(0.34, 0.3, 0.18, 0, AWALL + AW + 0.16, zs[0] + 0.06, C['gold2'], bev=0.04)                  # 이맛돌(금빛 쐐기)
    fl = [m.bm.verts.new(P(x, 0.165, z)) for z in (zs[0] - 0.02, 0.0, zs[-1] + 0.02) for x in (-AW, AW)]       # 굴 바닥 그늘(입구에서 안으로 어두워진다 — 철길 위를 덮는다)
    for i in range(2): m.bm.faces.new((fl[i * 2], fl[i * 2 + 1], fl[i * 2 + 3], fl[i * 2 + 2]))
    m._paint(fl, lambda p: mix(K['hole2'], K['hole'], sm((-p.y - zs[0] + 0.5) / 0.5)))
    for x, z, k, cap in ((-0.55, 0.35, 0.9, 'cap'), (0.45, -0.1, 1.1, 'r6'), (0.05, -0.65, 0.75, 'cap'), (-1.05, -0.4, 0.7, 'r3')):   # 꼭대기 버섯
        a = math.acos(max(-1, min(1, x / OW))); y = OH * (s := math.sin(a)) ** 0.75 * 0.97 - 0.06
        m.l([(0, 0), (0.1 * k, 0), (0.08 * k, 0.32 * k), (0, 0.32 * k)], x, y, z, C['stem'], 6); m.l([(0.3 * k, 0), (0.27 * k, 0.12 * k), (0.13 * k, 0.24 * k), (0, 0.27 * k)], x, y + 0.29 * k, z, C[cap], 9)
        for d in (0.1, -0.12): m.o(0.03 * k, x + d * k, y + 0.29 * k + 0.2 * k, z + 0.12 * k, C['stem'], segs=4)
    for x, z in ((-1.55, 0.9), (1.6, 0.85), (-1.7, -0.6), (1.75, -0.8)): m.o(0.3, x, 0.12, z, lambda p: mix(C['rock2'], C['rock3'], sm(p.z / 0.3)), (1.3, 0.7, 1), segs=6)
    for _ in range(6): x = rnd.choice((-1, 1)) * rnd.uniform(1.25, 1.95); tuft(m, x, rnd.uniform(-0.9, 1.1), rnd.uniform(1.0, 1.4), C['leaf'])
    for x, z, c in ((-1.3, 1.15, 'petal'), (1.35, 1.12, 'pink'), (-1.0, 1.2, 'lilac')): bloom(m, x, z, C[c], 1.6)
    m.fin('tunnel', matte, angle=70, ground=0, ao=0.35, shade=0.0)

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    matte = material('fork2_matte', 0.8)
    board_and_post(matte); icons(matte); tunnel(matte)

def export():
    bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
    print('EXPORTED', OUT, os.path.getsize(OUT), 'bytes', tris, 'tris')

if __name__ == '__main__':
    build(); export()
