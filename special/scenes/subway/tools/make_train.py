"""지하철 타고 가기 — 열차 한 칸 (bpy, 화면 없이 실행)
   blender -b --python special/scenes/subway/tools/make_train.py -- special/scenes/subway/assets [--render <그림 폴더>]
   좌표(칸 기준): +X 가는 쪽 · −Y 승강장 쪽(문이 열리는 쪽) · +Y 건너편 · +Z 위. 원점 = 칸 가운데의 바닥(z = 0 이 승강장 높이).
   만드는 것
     train.glb    car(빈 노드) 아래에 몸(car_body) · 안(car_in) · 유리(car_glass) · 자리(car_seats) · 손잡이(car_rails) + 따로 움직이는 노드
                  (door{0,1}_{a,b} 승강장 쪽 문짝 · car_wheel0~3) · 그림을 코드가 그리는 판(strip_n0 · strip_n1 · strip_f0 · strip_f1 문 위의 역 띠, side_plate0/1 옆의 가는 곳 판)
                  맨 위 노드 cab(맨 앞 칸에 붙이는 머리. 아래에 cab_plate)
     train.json   치수 · 문 · 자리 · 손잡이 · 못 지나가는 네모(solid)
   지어낸 열차다(상표 · 글자 · 광고판 없음). 노선 색은 재질 tr_line 하나다(장면이 다시 칠한다). 장면이 이 칸을 셋 이어 붙인다.
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo
from geo import mat, box, tube, lathe, ball, face, rslab, MX, uvquad, solid, sweep, Vector, ORIGIN, PARENT, PLACE, PI

OUT, RENDER = geo.start()

mat('tr_body', '#e9ecee', 0.3, 0.55); mat('tr_body2', '#cfd5d9', 0.32, 0.6); mat('tr_line', '#3fae5a', 0.35, 0.2); mat('tr_roof', '#b9c0c5', 0.5, 0.4); mat('tr_under', '#2a2d31', 0.7, 0.3)
mat('tr_glass', '#dff1f4', 0.04, alpha=0.22); mat('tr_rubber', '#1c1d1f', 0.9); mat('tr_steel', '#cfd4d8', 0.25, 0.9); mat('tr_rim', '#8d949a', 0.35, 0.9)
mat('tr_wall_in', '#f3efe4', 0.6); mat('tr_ceiling', '#fbfaf5', 0.7); mat('tr_floor', '#b7b2a6', 0.6); mat('tr_floor_edge', '#f1c232', 0.6); mat('tr_light', '#ffffff', 0.4, emit='#fff6e4', estr=1.6)
mat('tr_seat', '#3f8fb0', 0.95); mat('tr_seat2', '#e58a5a', 0.95); mat('tr_seat_shell', '#dfe2e3', 0.45); mat('tr_pole', '#f4c430', 0.35, 0.15); mat('tr_strap', '#e9e6dc', 0.7); mat('tr_ring', '#f7f5ee', 0.4)
mat('strip_panel', '#f7f7f2', 0.6); mat('plate', '#f4f4f0', 0.6); mat('tr_head', '#f8f5ea', 0.12, emit='#fff4dc', estr=1.2); mat('tr_tail', '#a02420', 0.2, emit='#c82a22', estr=0.3); mat('tr_black', '#15181b', 0.3, 0.3)
mat('tr_door', '#dfe3e6', 0.3, 0.55)

L2, W2 = 5.0, 1.45           # 길이의 반 · 폭의 반
WALL = 0.08                  # 벽 두께
CEIL, TOP = 2.25, 2.62       # 안 천장 · 지붕 꼭대기
DOOR_X = (-2.5, 2.5); DOOR_W = 1.3; DOOR_H = 1.9
SILL, WTOP = 0.86, 1.72      # 창의 아래 · 위
SEAT_TOP, SEAT_D = 0.43, 0.46
WR = 0.4; RAIL_TOP = -0.86
INFO = {}

# 옆벽의 칸 나눔(x): 막힌 곳 · 창 · 문
SEGS = [(-L2, -4.6, 's'), (-4.6, -3.4, 'w'), (-3.4, -3.15, 's'), (-3.15, -1.85, 'd'), (-1.85, -1.6, 's'), (-1.6, 1.6, 'w'), (1.6, 1.85, 's'), (1.85, 3.15, 'd'), (3.15, 3.4, 's'), (3.4, 4.6, 'w'), (4.6, L2, 's')]

def shell():
    for sy in (-1, 1):
        yo, yi = sy * W2, sy * (W2 - WALL); y0, y1 = min(yo, yi), max(yo, yi)
        for xa, xb, kind in SEGS:
            if kind == 's': box('car_body', 'tr_body', xa, xb, y0, y1, -0.05, CEIL + 0.05, bevel=0.004, seg=1)
            elif kind == 'w':
                box('car_body', 'tr_body', xa, xb, y0, y1, -0.05, SILL, bevel=0.004, seg=1); box('car_body', 'tr_body', xa, xb, y0, y1, WTOP, CEIL + 0.05, bevel=0.004, seg=1)
                box('car_glass', 'tr_glass', xa, xb, sy * (W2 - 0.03) - 0.006, sy * (W2 - 0.03) + 0.006, SILL, WTOP, bevel=0.002, seg=1)
                # 창틀(고무) · 가운데 살
                for (a, b, c, d) in ((xa, xb, SILL - 0.02, SILL + 0.02), (xa, xb, WTOP - 0.02, WTOP + 0.02)): box('car_trim', 'tr_rubber', a, b, sy * W2 - 0.012 if sy > 0 else sy * W2 - 0.004, sy * W2 + 0.004 if sy > 0 else sy * W2 + 0.012, c, d, bevel=0.003, seg=1)
                if xb - xa > 2:
                    for xm in (xa + (xb - xa) / 3, xa + 2 * (xb - xa) / 3): box('car_body', 'tr_body', xm - 0.035, xm + 0.035, y0, y1, SILL, WTOP, bevel=0.004, seg=1)
            else:
                box('car_body', 'tr_body', xa, xb, y0, y1, DOOR_H, CEIL + 0.05, bevel=0.004, seg=1)
        # 밖: 노선 색 띠 둘(허리 · 지붕 밑) — 문 자리는 문짝이 따로 칠한다
        for xa, xb, kind in SEGS:
            if kind == 'd': continue
            ya, yb = (sy * W2, sy * (W2 + 0.006)) if sy > 0 else (sy * (W2 + 0.006), sy * W2)
            box('car_stripe', 'tr_line', xa, xb, ya, yb, 0.5, 0.74, bevel=0.002, seg=1)
        ya, yb = (sy * W2, sy * (W2 + 0.006)) if sy > 0 else (sy * (W2 + 0.006), sy * W2)
        box('car_stripe', 'tr_line', -L2, L2, ya, yb, CEIL - 0.13, CEIL + 0.02, bevel=0.002, seg=1)
        # 안: 벽의 속판(자리 뒤 · 창 위)
        for xa, xb, kind in SEGS:
            yy0, yy1 = (sy * (W2 - WALL) - 0.004, sy * (W2 - WALL)) if sy > 0 else (sy * (W2 - WALL), sy * (W2 - WALL) + 0.004)
            if kind == 's': box('car_in', 'tr_wall_in', xa, xb, yy0, yy1, 0.0, CEIL, bevel=0.001, seg=1)
            elif kind == 'w': box('car_in', 'tr_wall_in', xa, xb, yy0, yy1, 0.0, SILL, bevel=0.001, seg=1); box('car_in', 'tr_wall_in', xa, xb, yy0, yy1, WTOP, CEIL, bevel=0.001, seg=1)
            else: box('car_in', 'tr_wall_in', xa, xb, yy0, yy1, DOOR_H, CEIL, bevel=0.001, seg=1)
    # 끝벽: 가운데가 뚫려 다음 칸으로 이어진다
    for sx in (-1, 1):
        xo, xi = sx * L2, sx * (L2 - WALL); x0, x1 = min(xo, xi), max(xo, xi)
        for (ya, yb) in ((-W2, -0.55), (0.55, W2)): box('car_body', 'tr_body', x0, x1, ya, yb, -0.05, CEIL + 0.05, bevel=0.004, seg=1)
        box('car_body', 'tr_body', x0, x1, -0.55, 0.55, 1.98, CEIL + 0.05, bevel=0.004, seg=1)
        xi0, xi1 = (sx * (L2 - WALL) - 0.004, sx * (L2 - WALL)) if sx > 0 else (sx * (L2 - WALL), sx * (L2 - WALL) + 0.004)
        for (ya, yb) in ((-W2 + WALL, -0.55), (0.55, W2 - WALL)): box('car_in', 'tr_wall_in', xi0, xi1, ya, yb, 0.0, CEIL, bevel=0.001, seg=1)
        # 이음 주름(고무)
        xa, xb = (sx * L2, sx * (L2 + 0.16)) if sx > 0 else (sx * (L2 + 0.16), sx * L2)
        for (ya, yb, za, zb) in ((-0.62, -0.55, -0.05, 2.05), (0.55, 0.62, -0.05, 2.05), (-0.62, 0.62, 1.98, 2.05), (-0.62, 0.62, -0.12, -0.05)): box('car_bellows', 'tr_rubber', xa, xb, ya, yb, za, zb, bevel=0.01)
        box('car_bellows', 'tr_floor', xa, xb, -0.55, 0.55, -0.05, 0.0, bevel=0.002, seg=1)
    # 바닥 · 문턱 · 천장 · 등
    face('car_floor', 'tr_floor', [(-L2, -W2 + WALL, 0), (L2, -W2 + WALL, 0), (L2, W2 - WALL, 0), (-L2, W2 - WALL, 0)], out=(0, 0, 1), uv=[(-L2, -W2), (L2, -W2), (L2, W2), (-L2, W2)])
    box('car_body', 'tr_under', -L2, L2, -W2 + 0.02, W2 - 0.02, -0.16, -0.001, bevel=0.01, seg=1)
    for dx in DOOR_X:
        for sy in (-1, 1):
            ya, yb = (sy * (W2 - 0.3), sy * W2) if sy > 0 else (sy * W2, sy * (W2 - 0.3))
            box('car_floor_edge', 'tr_floor_edge', dx - DOOR_W / 2, dx + DOOR_W / 2, ya, yb, 0.0, 0.005, bevel=0.002, seg=1)
    face('car_ceiling', 'tr_ceiling', [(-L2, -W2 + WALL, CEIL), (L2, -W2 + WALL, CEIL), (L2, W2 - WALL, CEIL), (-L2, W2 - WALL, CEIL)], out=(0, 0, -1))
    for sy in (-0.5, 0.5):
        x = -4.6
        while x < 4.5: box('car_lights', 'tr_light', x, x + 1.5, sy - 0.07, sy + 0.07, CEIL - 0.025, CEIL - 0.004, bevel=0.006, seg=1); x += 1.86
    for x in (-3.3, 0.0, 3.3): box('car_in', 'tr_seat_shell', x - 0.5, x + 0.5, -0.22, 0.22, CEIL - 0.03, CEIL - 0.002, bevel=0.01)      # 바람 나오는 곳
    # 지붕: 둥근 모서리 · 위의 상자 둘
    box('car_roof', 'tr_roof', -L2, L2, -W2, W2, CEIL + 0.04, TOP - 0.12, bevel=0.16, seg=5)
    for x in (-2.6, 2.6): box('car_roof', 'tr_roof', x - 1.3, x + 1.3, -0.8, 0.8, TOP - 0.14, TOP, bevel=0.05, seg=3)
    # 아래: 기계 상자들 · 바퀴 틀
    for (xa, xb) in ((-1.9, -0.3), (0.2, 1.8)):
        for sy in (-1, 1): box('car_under', 'tr_under', xa, xb, sy * 0.55 if sy > 0 else sy * 1.3, sy * 1.3 if sy > 0 else sy * 0.55, -0.62, -0.16, bevel=0.03)
    INFO['wheels'] = []; k = 0
    for bx in (-3.3, 3.3):
        box('car_under', 'tr_under', bx - 1.05, bx + 1.05, -1.0, 1.0, -0.42, -0.16, bevel=0.04)
        for sy in (-1, 1): box('car_under', 'tr_rim', bx - 1.0, bx + 1.0, sy * 0.88 - 0.05, sy * 0.88 + 0.05, -0.56, -0.38, bevel=0.03)
        for ax in (bx - 0.62, bx + 0.62):
            name = 'car_wheel%d' % k; k += 1; cz = RAIL_TOP + WR; ORIGIN[name] = (ax, 0.0, cz)
            for sy in (-1, 1):
                M = MX((ax, sy * 0.72, cz), (1, 0, 0), (0, 0, 1))
                vs, fs = geo.lathe_geo([(0.1, -0.06), (WR, -0.06), (WR + 0.03, -0.045), (WR + 0.03, -0.03), (WR, -0.02), (WR, 0.06), (0.1, 0.06)], 22)
                geo.acc(name).add([M @ Vector((v[0], v[1], v[2])) for v in vs], fs, 'tr_rim')
            tube(name, 'tr_under', (ax, -0.72, cz), (ax, 0.72, cz), 0.07, seg=10)
            INFO['wheels'].append([ax, cz])

def doors():
    """승강장 쪽(−Y) 문짝 넷은 따로 움직인다. 건너편(+Y) 문은 닫힌 채로 몸에 붙어 있다."""
    INFO['doors'] = []
    for i, dx in enumerate(DOOR_X):
        for sy in (-1, 1):
            for tag, sg in (('a', -1), ('b', 1)):
                xa, xb = (dx - DOOR_W / 2, dx - 0.004) if sg < 0 else (dx + 0.004, dx + DOOR_W / 2)
                name = 'door%d_%s' % (i, tag) if sy < 0 else 'car_doors_far'
                yc = sy * (W2 - 0.04); y0, y1 = yc - 0.022, yc + 0.022
                if sy < 0: ORIGIN[name] = ((xa + xb) / 2, yc, 0.0)
                box(name, 'tr_door', xa, xb, y0, y1, 0.0, 0.92, bevel=0.006, seg=1); box(name, 'tr_door', xa, xb, y0, y1, 1.7, DOOR_H, bevel=0.006, seg=1)
                box(name, 'tr_door', xa, xa + 0.07, y0, y1, 0.92, 1.7, bevel=0.006, seg=1); box(name, 'tr_door', xb - 0.07, xb, y0, y1, 0.92, 1.7, bevel=0.006, seg=1)
                box(name, 'tr_glass', xa + 0.06, xb - 0.06, yc - 0.006, yc + 0.006, 0.92, 1.7, bevel=0.002, seg=1)
                box(name, 'tr_rubber', (xb - 0.012) if sg < 0 else xa, xb if sg < 0 else (xa + 0.012), y0 - 0.002, y1 + 0.002, 0.0, DOOR_H, bevel=0.003, seg=1)
                yo0, yo1 = (y1, y1 + 0.004) if sy > 0 else (y0 - 0.004, y0)
                box(name, 'tr_line', xa, xb, yo0, yo1, 0.5, 0.74, bevel=0.001, seg=1)
                yi0, yi1 = (y0 - 0.003, y0) if sy > 0 else (y1, y1 + 0.003)
                box(name, 'tr_wall_in', xa + 0.01, xb - 0.01, yi0, yi1, 0.02, 0.9, bevel=0.001, seg=1)
        INFO['doors'].append({'x': dx, 'w': DOOR_W, 'h': DOOR_H, 'leaf': DOOR_W / 2})
        # 문 위의 역 띠(안쪽): 승강장 쪽 문 위(+Y 를 본다) · 건너편 문 위(−Y 를 본다)
        w, h = 2.0, 0.42; zc = CEIL - 0.03 - h / 2      # 문 위로 조금 내려온 화면(문 높이 1.9 에서 6cm 쯤 내려온다): 앉아서 봐도 크게 보이게
        for tag, sy in (('n', -1), ('f', 1)):
            yq = sy * (W2 - WALL - 0.012)
            box('car_in', 'tr_black', dx - w / 2 - 0.03, dx + w / 2 + 0.03, min(yq, sy * (W2 - WALL)), max(yq, sy * (W2 - WALL)), zc - h / 2 - 0.02, zc + h / 2 + 0.02, bevel=0.004, seg=1)
            uvquad('strip_%s%d' % (tag, i), 'strip_panel', (dx, yq - sy * 0.002, zc), (sy, 0, 0), (0, 0, 1), w, h)
        # 밖의 가는 곳 판(문 옆 위)
        uvquad('side_plate%d' % i, 'plate', (dx + 1.0 + 0.45, -W2 - 0.008, 1.98), (1, 0, 0), (0, 0, 1), 0.9, 0.2)
    INFO['strip'] = {'w': 2.0, 'h': 0.42, 'z': CEIL - 0.03 - 0.21, 'y': -(W2 - WALL - 0.014)}

def seats():
    """긴 의자: 양쪽 벽을 따라. 가운데 구간 일곱 자리, 끝 구간 두 자리씩. 문 옆에는 칸막이와 기둥"""
    INFO['seats'] = {'n': [], 'f': []}; INFO['poles'] = []
    for sy, side in ((-1, 'n'), (1, 'f')):
        yw = sy * (W2 - WALL)
        for (xa, xb) in ((-4.5, -3.5), (-1.5, 1.5), (3.5, 4.5)):
            n = int(round((xb - xa) / 0.44)); sw = (xb - xa) / n
            ya, yb = (yw - SEAT_D, yw) if sy > 0 else (yw, yw + SEAT_D)
            box('car_seats', 'tr_seat_shell', xa - 0.02, xb + 0.02, ya, yb, 0.1, SEAT_TOP - 0.06, bevel=0.02)
            for k in range(n):
                x0 = xa + k * sw; fab = 'tr_seat2' if (xa < -3 and k == 0) or (xa > 3 and k == n - 1) else 'tr_seat'
                box('car_seats', fab, x0 + 0.012, x0 + sw - 0.012, ya + (0.0 if sy > 0 else 0.03), yb - (0.03 if sy > 0 else 0.0), SEAT_TOP - 0.07, SEAT_TOP, bevel=0.03, seg=3)
                yb0, yb1 = (yw - 0.09, yw - 0.005) if sy > 0 else (yw + 0.005, yw + 0.09)
                box('car_seats', fab, x0 + 0.012, x0 + sw - 0.012, yb0, yb1, SEAT_TOP + 0.02, SILL - 0.03, bevel=0.03, seg=3)
                INFO['seats'][side].append([x0 + sw / 2, sy * (W2 - WALL - SEAT_D / 2 - 0.02)])
            solid(xa - 0.03, xb + 0.03, min(ya, yb), max(ya, yb))
            # 칸막이(문 쪽 끝) · 기둥
            for xe in (xa - 0.02, xb + 0.02):
                if abs(xe) > 4.4: continue
                box('car_seats', 'tr_seat_shell', xe - 0.02, xe + 0.02, min(ya, yb), max(ya, yb), 0.1, 1.15, bevel=0.012)
                px, py = xe, sy * (W2 - WALL - SEAT_D - 0.0)
                tube('car_rails', 'tr_pole', (px, py, 0.0), (px, py, CEIL), 0.019, seg=12); INFO['poles'].append([px, py])
            # 위의 긴 손잡이 · 고리
            ry = sy * (W2 - WALL - SEAT_D - 0.02)
            tube('car_rails', 'tr_steel', (xa - 0.02, ry, 1.9), (xb + 0.02, ry, 1.9), 0.016, seg=10)
            for xs in (xa + 0.3, xb - 0.3): tube('car_rails', 'tr_steel', (xs, ry, 1.9), (xs, ry, CEIL), 0.012, seg=8)
            m = int((xb - xa - 0.5) / 0.5) + 1
            for k in range(m):
                xs = xa + 0.25 + k * ((xb - xa - 0.5) / max(1, m - 1)) if m > 1 else (xa + xb) / 2
                box('car_rails', 'tr_strap', xs - 0.014, xs + 0.014, ry - 0.003, ry + 0.003, 1.7, 1.9, bevel=0.002, seg=1)
                pts = [(xs + 0.055 * math.cos(a), ry, 1.65 + 0.055 * math.sin(a)) for a in [2 * PI * q / 14 for q in range(14)]]
                sweep('car_rails', 'tr_ring', pts, 0.009, seg=6, closed=True)
    # 문 앞의 선 기둥(통로 가운데, 문마다 하나): 아이가 잡는 손잡이
    for dx in DOOR_X:
        tube('car_rails', 'tr_pole', (dx, 0.0, 0.0), (dx, 0.0, CEIL), 0.02, seg=12); solid(dx - 0.05, dx + 0.05, -0.05, 0.05)
    INFO['pole_hold'] = [DOOR_X[1], 0.0]

def cab():
    """맨 앞 칸의 머리(따로 놓는 노드. 원점 = 칸 끝 x = L2 의 바닥 가운데)"""
    g = 'cab'; PLACE[g] = (L2 + 0.0, 0.0, 0.0)
    def bx(m, x0, x1, y0, y1, z0, z1, **kw): box(g, m, x0 + L2, x1 + L2, y0, y1, z0, z1, **kw)
    ORIGIN[g] = (L2, 0.0, 0.0)
    bx('tr_body', 0.0, 1.25, -W2, W2, -0.05, CEIL + 0.05, bevel=0.14, seg=5)
    bx('tr_roof', 0.0, 1.2, -W2, W2, CEIL + 0.04, TOP - 0.12, bevel=0.16, seg=5)
    bx('tr_under', 0.0, 1.2, -W2 + 0.05, W2 - 0.05, -0.5, -0.04, bevel=0.06)
    bx('tr_black', 1.2, 1.262, -1.2, 1.2, 1.0, 2.0, bevel=0.03)      # 앞 유리(검은 유리)
    bx('tr_line', 1.2, 1.258, -W2 + 0.1, W2 - 0.1, 0.5, 0.74, bevel=0.01)
    for sy in (-1, 1):
        bx('tr_head', 1.21, 1.266, sy * 0.95 - 0.16, sy * 0.95 + 0.16, 0.2, 0.36, bevel=0.03); bx('tr_tail', 1.21, 1.264, sy * 0.62 - 0.1, sy * 0.62 + 0.1, 0.22, 0.34, bevel=0.03)
        ya, yb = (sy * W2 - 0.002, sy * (W2 + 0.006)) if sy > 0 else (sy * (W2 + 0.006), sy * W2 + 0.002)
        bx('tr_black', 0.25, 0.95, ya, yb, 1.0, 1.72, bevel=0.002, seg=1)
    uvquad('cab_plate', 'plate', (L2 + 1.264, 0.0, 2.14), (0, -1, 0), (0, 0, 1), 1.5, 0.2, group='cab')      # 머리 덩어리 안의 한 면(재질 plate)

shell(); doors(); seats(); cab()
solid(-L2, L2, -W2 - 0.02, -W2 + WALL); solid(-L2, L2, W2 - WALL, W2 + 0.02)
INFO.update({'len': 2 * L2, 'half_w': W2, 'wall': WALL, 'ceil': CEIL, 'top': TOP, 'seat_top': SEAT_TOP, 'seat_d': SEAT_D, 'sill': SILL, 'wtop': WTOP, 'wheel_r': WR, 'rail_top': RAIL_TOP, 'gap': 0.3,
             'kid_seat': INFO['seats']['f'][8], 'guard_seat': INFO['seats']['f'][7]})
OBS = geo.finish(OUT, 'train', INFO, 'car')

if RENDER:
    L = [(x, 0, 2.0, 120) for x in (-3.5, -1.2, 1.2, 3.5)] + [(8, -8, 4, 3000), (-6, -7, 3, 2000)]
    geo.render_shots(RENDER, [
        ('a_ext', (9.5, -8.5, 2.6), (0.5, 0.0, 1.0), 30), ('b_in', (-4.2, -0.2, 1.5), (3.0, 0.3, 1.1), 16), ('c_in_door', (1.6, 0.9, 1.35), (2.6, -1.45, 1.3), 18),
        ('d_seat', (0.9, -0.7, 1.5), (1.8, 1.4, 0.8), 18), ('e_front', (10.5, -2.2, 1.4), (5.5, 0.0, 1.1), 35),
    ], lights=L, world=(0.25, 0.27, 0.3))
