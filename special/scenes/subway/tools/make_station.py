"""지하철 타고 가기 — 역(개찰구 홀 · 승강장) (bpy, 화면 없이 실행)
   blender -b --python special/scenes/subway/tools/make_station.py -- special/scenes/subway/assets [--render <그림 폴더>]
   좌표: +X 오른쪽 · +Y 안쪽(홀에서는 승강장 쪽, 승강장에서는 선로 쪽) · +Z 위. 바닥 z = 0.
   한 파일에 두 곳이 떨어져 놓인다: 홀(y −7 … 8) · 승강장(y 30 … 38). 장면이 둘 사이를 화면 바꿈으로 잇는다.
   만드는 것
     station.glb   station(빈 노드) 아래에 hall_* · plat_* 덩어리 + 따로 움직이는 노드
                   (flap{0,1,2}_{a,b} 개찰구 날개 · reader_lamp{0,1,2}{i,o} 카드 대는 곳의 불 · psd{0..5}_{a,b} 안전문)
                   그림을 코드가 그리는 판(UV 0~1): board_L · board_R(방향 판) · name_hall · name_pillar0/1 · name_track0/1 · psd_strip{0..5}(문 위의 역 띠) · exit_sign
     station.json  치수 · 개찰구 · 판 · 문 · 못 지나가는 네모(solid)
   지어낸 역이다(상표 · 로고 · 광고 없음). 노선 색은 재질 st_line 하나다(장면이 다시 칠한다).
"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo
from geo import mat, box, tube, lathe, ball, face, rslab, MX, uvquad, solid, Vector, ORIGIN, PARENT, PI

OUT, RENDER = geo.start()

# ───────────────────────── 재질
mat('st_floor', '#e4e1da', 0.35); mat('st_floor_dark', '#8f959a', 0.5); mat('st_wall', '#efe9dc', 0.55); mat('st_wall_low', '#d9d2c2', 0.5)
mat('st_ceiling', '#f4f2ec', 0.8); mat('st_ceil_dark', '#3a3f45', 0.8); mat('st_light', '#ffffff', 0.4, emit='#fff6e4', estr=1.6)
mat('st_line', '#3fae5a', 0.42, 0.05); mat('st_steel', '#c9ced2', 0.28, 0.9); mat('st_steel_dark', '#6f777e', 0.4, 0.7); mat('st_black', '#1d2023', 0.5, 0.2)
mat('st_yellow', '#f1c232', 0.6); mat('st_glass', '#dff1f4', 0.04, alpha=0.22); mat('st_rubber', '#2a2c2f', 0.9)
mat('gate_body', '#dfe3e6', 0.3, 0.75); mat('gate_top', '#30373e', 0.35, 0.3); mat('gate_flap', '#f08a2c', 0.45); mat('gate_pad', '#2c4a66', 0.3)
mat('gate_lamp', '#7f948a', 0.3, emit='#5fd08a', estr=0.0); mat('gate_arrow', '#3ac27a', 0.4, emit='#3ac27a', estr=0.7)
mat('board', '#f7f7f2', 0.6); mat('board_frame', '#2f363c', 0.45, 0.3)
mat('booth', '#e9e4d8', 0.5); mat('booth_trim', '#3f7f86', 0.45, 0.2); mat('machine', '#d7dce0', 0.35, 0.5); mat('machine_face', '#33414e', 0.35); mat('screen', '#bfe3ee', 0.2, emit='#bfe3ee', estr=0.5)
mat('wood', '#c79a66', 0.6); mat('stair', '#b7b3aa', 0.7); mat('stair_edge', '#f1c232', 0.6); mat('daylight', '#ffffff', 0.5, emit='#eaf4ff', estr=3.0)
mat('track_bed', '#4a4743', 0.95); mat('rail', '#8a8f94', 0.3, 0.9); mat('tunnel', '#2b2e33', 0.9); mat('tunnel_panel', '#474c52', 0.8); mat('sleeper', '#6b665e', 0.9)
mat('plant', '#4f9a5b', 0.8); mat('pot', '#b9886a', 0.7); mat('poster', '#f7f7f2', 0.6)

def flat(g, m, x0, x1, y0, y1, z, up=True, s=1.0):
    face(g, m, [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], out=(0, 0, 1 if up else -1), uv=[(x0 * s, y0 * s), (x1 * s, y0 * s), (x1 * s, y1 * s), (x0 * s, y1 * s)])
def wall(g, m, a, b, z0, z1, out):
    L = math.hypot(b[0] - a[0], b[1] - a[1])
    face(g, m, [(a[0], a[1], z0), (b[0], b[1], z0), (b[0], b[1], z1), (a[0], a[1], z1)], out=out, uv=[(0, z0), (L, z0), (L, z1), (0, z1)])

INFO = {}

# ═════════════════════════ 개찰구 홀
HX0, HX1, HY0, HY1, HZ = -8.0, 8.0, -7.0, 8.0, 3.0
GATE_Y = 0.0
CAB = [(-1.675, -1.375), (-0.775, -0.475), (0.475, 0.775), (1.375, 1.675)]      # 개찰구 몸통 넷의 x
LANES = [(-1.375, -0.775), (-0.475, 0.475), (0.775, 1.375)]                      # 길 셋(가운데가 넓다)
CAB_LEN, CAB_H = 1.6, 1.0
OPEN_L, OPEN_R = (-4.6, -1.6), (1.6, 4.6)                                        # 안쪽 벽의 내려가는 곳 둘
EXIT = (-2.3, 2.3)                                                               # 나가는 계단의 폭

def hall():
    g = 'hall_floor'
    flat(g, 'st_floor', HX0, HX1, HY0, HY1, 0.0, s=1.0)
    # 점자 길(노란 띠): 들어오는 곳에서 가운데 개찰구까지, 개찰구에서 두 내려가는 곳으로
    for (x0, x1, y0, y1) in ((-0.15, 0.15, HY0, GATE_Y - 1.2), (-0.15, 0.15, GATE_Y + 1.2, 4.0), (-3.25, 3.25, 3.85, 4.15), (-3.25, -2.95, 4.15, HY1), (2.95, 3.25, 4.15, HY1)):
        box('hall_guide', 'st_yellow', x0, x1, y0, y1, 0.0, 0.006, bevel=0.002, seg=1)
    for x in (-0.15 + 0.05 * i for i in range(7)):
        for y in (GATE_Y - 1.5 + 0.05 * j for j in range(7)): pass
    # 벽: 아래는 타일, 가운데 노선 색 띠, 위는 판
    def wallband(a, b, out):
        wall('hall_wall', 'st_wall_low', a, b, 0.0, 1.12, out); wall('hall_band', 'st_line', a, b, 1.12, 1.30, out); wall('hall_wall', 'st_wall', a, b, 1.30, HZ, out)
    wallband((HX0, HY0), (HX0, HY1), (1, 0, 0)); wallband((HX1, HY0), (HX1, HY1), (-1, 0, 0))
    for a, b in (((HX0, HY1), (OPEN_L[0], HY1)), ((OPEN_L[1], HY1), (OPEN_R[0], HY1)), ((OPEN_R[1], HY1), (HX1, HY1))): wallband(a, b, (0, -1, 0))
    for a, b in (((HX0, HY0), (EXIT[0], HY0)), ((EXIT[1], HY0), (HX1, HY0))): wallband(a, b, (0, 1, 0))
    for (o0, o1) in (OPEN_L, OPEN_R): wall('hall_wall', 'st_wall', (o0, HY1), (o1, HY1), 2.35, HZ, (0, -1, 0))
    wall('hall_wall', 'st_wall', (EXIT[0], HY0), (EXIT[1], HY0), 2.45, HZ, (0, 1, 0))
    # 걸레받이 · 문틀
    for (x0, x1, y0, y1) in ((HX0, HX0 + 0.03, HY0, HY1), (HX1 - 0.03, HX1, HY0, HY1), (HX0, OPEN_L[0], HY1 - 0.03, HY1), (OPEN_L[1], OPEN_R[0], HY1 - 0.03, HY1), (OPEN_R[1], HX1, HY1 - 0.03, HY1), (HX0, EXIT[0], HY0, HY0 + 0.03), (EXIT[1], HX1, HY0, HY0 + 0.03)):
        box('hall_trim', 'st_steel_dark', x0, x1, y0, y1, 0.0, 0.1, bevel=0.004, seg=1)
    for (o0, o1), y, zt in ((OPEN_L, HY1, 2.35), (OPEN_R, HY1, 2.35), (EXIT, HY0, 2.45)):
        for x in (o0, o1): box('hall_trim', 'st_steel', x - 0.05, x + 0.05, y - 0.07, y + 0.07, 0.0, zt, bevel=0.01)
        box('hall_trim', 'st_steel', o0 - 0.05, o1 + 0.05, y - 0.07, y + 0.07, zt, zt + 0.1, bevel=0.01)
    # 천장: 판 + 긴 등 네 줄 + 가운데 어두운 홈
    flat('hall_ceil', 'st_ceiling', HX0, HX1, HY0, HY1, HZ, up=False, s=1.0)
    for y in (-4.6, -1.6, 1.6, 4.9):
        box('hall_ceil_trim', 'st_ceil_dark', HX0 + 0.6, HX1 - 0.6, y - 0.2, y + 0.2, HZ - 0.035, HZ + 0.01, bevel=0.004, seg=1)
        for x0 in (-6.8, -3.3, 0.2, 3.7): box('hall_lights', 'st_light', x0, x0 + 3.1, y - 0.11, y + 0.11, HZ - 0.06, HZ - 0.03, bevel=0.01)
    # 기둥 둘(둥근 기둥 · 스테인리스 밑동 · 노선 색 고리)
    for x, y in ((-4.6, -3.2), (4.6, -3.2)):
        lathe('hall_pillar', 'st_wall', x, y, [(0.3, 0.0), (0.3, HZ)], seg=24, cap0=False, cap1=False)
        lathe('hall_pillar_trim', 'st_steel', x, y, [(0.325, 0.0), (0.325, 0.5), (0.3, 0.52)], seg=24, cap0=False, cap1=False)
        lathe('hall_band', 'st_line', x, y, [(0.3, 1.1), (0.308, 1.12), (0.308, 1.3), (0.3, 1.32)], seg=24, cap0=False, cap1=False)
        solid(x - 0.34, x + 0.34, y - 0.34, y + 0.34)
    for (x0, x1, y0, y1) in ((HX0 - 0.3, HX0, HY0, HY1), (HX1, HX1 + 0.3, HY0, HY1), (HX0, OPEN_L[0], HY1, HY1 + 0.3), (OPEN_L[1], OPEN_R[0], HY1, HY1 + 0.3), (OPEN_R[1], HX1, HY1, HY1 + 0.3), (HX0, EXIT[0], HY0 - 0.3, HY0), (EXIT[1], HX1, HY0 - 0.3, HY0)): solid(x0, x1, y0, y1)

def gates():
    """개찰구: 몸통 넷 · 날개 여섯 · 카드 대는 곳(들어갈 때 · 나올 때) · 양옆의 유리 울타리"""
    y0, y1 = GATE_Y - CAB_LEN / 2, GATE_Y + CAB_LEN / 2
    for i, (x0, x1) in enumerate(CAB):
        g = 'gate_body'
        box(g, 'gate_body', x0, x1, y0, y1, 0.06, CAB_H - 0.05, bevel=0.03, seg=3)
        box(g, 'st_black', x0 + 0.02, x1 - 0.02, y0 + 0.02, y1 - 0.02, 0.0, 0.07, bevel=0.005, seg=1)
        box(g, 'gate_top', x0 - 0.008, x1 + 0.008, y0 - 0.008, y1 + 0.008, CAB_H - 0.06, CAB_H, bevel=0.022, seg=3)
        for ye, sg in ((y0, -1), (y1, 1)):      # 끝의 화살표 불(지나가도 되는 길)
            box('gate_arrow', 'gate_arrow', x0 + 0.09, x1 - 0.09, ye - 0.004 if sg < 0 else ye - 0.002, ye + 0.002 if sg < 0 else ye + 0.004, 0.62, 0.74, bevel=0.002, seg=1)
        solid(x0, x1, y0, y1)
    INFO['readers'] = []
    for li, (lx0, lx1) in enumerate(LANES):
        cx0, cx1 = CAB[li + 1]      # 길의 오른쪽 몸통에 카드 대는 곳이 있다
        for tag, yc, sg in (('i', y0 + 0.36, -1), ('o', y1 - 0.36, 1)):
            c = Vector(((cx0 + cx1) / 2, yc, CAB_H + 0.035)); tilt = math.radians(24) * sg
            M = MX(c, (1, 0, 0), (0, math.cos(tilt), -math.sin(tilt) * 1.0))
            rslab('gate_pad', 'gate_pad', 0.25, 0.3, 0.05, 0.05, M)
            n = Vector((0, math.sin(tilt), math.cos(tilt)))
            Ml = MX(c + n * 0.027, (1, 0, 0), (0, math.cos(tilt), -math.sin(tilt)))
            name = 'reader_lamp%d%s' % (li, tag)
            rslab(name, 'gate_lamp', 0.17, 0.2, 0.006, 0.035, Ml)
            INFO['readers'].append({'lane': li, 'side': tag, 'c': list(c + n * 0.03), 'n': list(n)})
        # 날개 둘: 길 가운데에서 만난다. 열리면 몸통 안으로 들어간다
        w = (lx1 - lx0) / 2 - 0.012
        for tag, xa, sgn in (('a', lx0, 1), ('b', lx1, -1)):
            name = 'flap%d_%s' % (li, tag); ORIGIN[name] = (xa, GATE_Y, 0.0)
            M = MX((xa + sgn * w / 2, GATE_Y, 0.62), (1, 0, 0), (0, 0, 1))
            rslab(name, 'gate_flap', w, 0.56, 0.03, 0.09, M)
    INFO['gate'] = {'y': GATE_Y, 'len': CAB_LEN, 'h': CAB_H, 'cab': [list(c) for c in CAB], 'lanes': [list(l) for l in LANES]}
    # 울타리: 스테인리스 기둥 + 유리
    for xa, xb in ((HX0, CAB[0][0]), (CAB[3][1], HX1)):
        n = max(1, int(round(abs(xb - xa) / 1.6)))
        for k in range(n + 1):
            x = xa + (xb - xa) * k / n
            if 0 < k < n or True: tube('hall_fence', 'st_steel', (x, GATE_Y, 0.0), (x, GATE_Y, 1.1), 0.025, seg=10)
        tube('hall_fence', 'st_steel', (xa, GATE_Y, 1.1), (xb, GATE_Y, 1.1), 0.022, seg=10)
        box('hall_fence_glass', 'st_glass', min(xa, xb) + 0.04, max(xa, xb) - 0.04, GATE_Y - 0.006, GATE_Y + 0.006, 0.12, 1.02, bevel=0.002, seg=1)
        solid(min(xa, xb), max(xa, xb), GATE_Y - 0.08, GATE_Y + 0.08)

def boards():
    """방향 판 둘(내려가는 곳 위) · 역 이름 판 · 나가는 곳 판. 그림은 장면이 그린다"""
    INFO['boards'] = {}
    for tag, (o0, o1) in (('L', OPEN_L), ('R', OPEN_R)):
        cx = (o0 + o1) / 2; w, h = 3.2, 0.9; c = (cx, HY1 - 0.16, 2.35 + 0.05 + h / 2 - 0.28)
        c = (cx, HY1 - 0.2, 2.42)
        box('board_frames', 'board_frame', cx - w / 2 - 0.05, cx + w / 2 + 0.05, HY1 - 0.2, HY1 - 0.1, c[2] - h / 2 - 0.05, c[2] + h / 2 + 0.05, bevel=0.015)
        uvquad('board_' + tag, 'board', (cx, HY1 - 0.203, c[2]), (1, 0, 0), (0, 0, 1), w, h)
        INFO['boards'][tag] = {'c': [cx, HY1 - 0.203, c[2]], 'w': w, 'h': h, 'open': [o0, o1]}
    # 역 이름 판: 두 내려가는 곳 사이의 벽
    w, h = 2.2, 0.5; box('board_frames', 'board_frame', -w / 2 - 0.04, w / 2 + 0.04, HY1 - 0.05, HY1, 1.55 - 0.04, 1.55 + h + 0.04, bevel=0.012)
    uvquad('name_hall', 'board', (0, HY1 - 0.052, 1.55 + h / 2), (1, 0, 0), (0, 0, 1), w, h); INFO['boards']['name_hall'] = {'c': [0, HY1 - 0.052, 1.55 + h / 2], 'w': w, 'h': h}
    # 나가는 곳 판: 나가는 계단 위(안에서 보인다)
    w, h = 1.8, 0.42; box('board_frames', 'board_frame', -w / 2 - 0.04, w / 2 + 0.04, HY0 + 0.08, HY0 + 0.16, 2.62 - 0.04, 2.62 + h + 0.04 - 0.3, bevel=0.012)
    uvquad('exit_sign', 'board', (0, HY0 + 0.163, 2.62 + h / 2 - 0.15), (-1, 0, 0), (0, 0, 1), w, h); INFO['boards']['exit_sign'] = {'c': [0, HY0 + 0.163, 2.62 + h / 2 - 0.15], 'w': w, 'h': h}

def stairs_hall():
    """내려가는 계단 둘(안쪽) · 나가는 계단(앞쪽, 밖의 빛)"""
    for (o0, o1) in (OPEN_L, OPEN_R):
        n = 10
        for k in range(n):
            ya = HY1 + 0.3 * k; z = -0.17 * (k + 1)
            box('hall_stairs', 'stair', o0, o1, ya, ya + 0.3 + 0.3, z - 0.3, z, bevel=0.006, seg=1)
            box('hall_stairs_edge', 'stair_edge', o0, o1, ya - 0.002, ya + 0.045, z - 0.002, z + 0.004, bevel=0.002, seg=1)
        flat('hall_floor', 'st_floor', o0, o1, HY1 - 0.001, HY1 + 0.3, 0.0)
        ye = HY1 + 0.3 * n + 0.6
        wall('hall_stairwall', 'st_wall_low', (o0, HY1), (o0, ye), -2.2, 2.35, (1, 0, 0)); wall('hall_stairwall', 'st_wall_low', (o1, HY1), (o1, ye), -2.2, 2.35, (-1, 0, 0))
        wall('hall_stairwall', 'st_ceil_dark', (o0, ye), (o1, ye), -2.2, 2.35, (0, -1, 0))
        face('hall_stairwall', 'st_ceiling', [(o0, HY1, 2.35), (o1, HY1, 2.35), (o1, ye, 0.2), (o0, ye, 0.2)], out=(0, 0, -1))
        for x in (o0 + 0.07, o1 - 0.07):
            tube('hall_rail', 'st_steel', (x, HY1 + 0.05, 0.9), (x, HY1 + 0.3 * n, 0.9 - 0.17 * n), 0.022)
            tube('hall_rail', 'st_steel', (x, HY1 + 0.05, 0.0), (x, HY1 + 0.05, 0.9), 0.022)
        box('hall_lights', 'st_light', (o0 + o1) / 2 - 0.5, (o0 + o1) / 2 + 0.5, HY1 + 0.9, HY1 + 1.1, 1.72, 1.76, bevel=0.01)
    # 나가는 계단: 위로. 끝에 밖의 빛
    n = 11; o0, o1 = EXIT
    for k in range(n):
        yb = HY0 - 0.3 * k; z = 0.17 * (k + 1)
        box('hall_stairs', 'stair', o0, o1, yb - 0.3, yb, 0.0 if k == 0 else z - 0.4, z, bevel=0.006, seg=1)
        box('hall_stairs_edge', 'stair_edge', o0, o1, yb - 0.045, yb + 0.002, z - 0.002, z + 0.004, bevel=0.002, seg=1)
    ye = HY0 - 0.3 * n; zt = 0.17 * n
    box('hall_stairs', 'stair', o0, o1, ye - 2.4, ye, zt - 0.4, zt, bevel=0.006, seg=1)
    wall('hall_stairwall', 'st_wall_low', (o0, HY0), (o0, ye - 2.4), 0.0, 4.6, (1, 0, 0)); wall('hall_stairwall', 'st_wall_low', (o1, HY0), (o1, ye - 2.4), 0.0, 4.6, (-1, 0, 0))
    face('hall_stairwall', 'st_ceiling', [(o0, HY0, 2.45), (o1, HY0, 2.45), (o1, ye - 2.4, 4.6), (o0, ye - 2.4, 4.6)], out=(0, 0, -1))
    face('hall_day', 'daylight', [(o0, ye - 2.4, zt), (o1, ye - 2.4, zt), (o1, ye - 2.4, 4.6), (o0, ye - 2.4, 4.6)], out=(0, 1, 0))
    for x in (o0 + 0.07, o1 - 0.07, 0.0):
        tube('hall_rail', 'st_steel', (x, HY0 - 0.05, 0.9), (x, ye, 0.9 + zt), 0.022); tube('hall_rail', 'st_steel', (x, HY0 - 0.05, 0.0), (x, HY0 - 0.05, 0.9), 0.022)
    INFO['exit'] = {'x': [o0, o1], 'y': HY0, 'top': [ye, zt]}

def booth_and_things():
    """역무원 자리 · 표 사는 기계 둘 · 긴 의자 · 화분 · 쓰레기통"""
    x0, x1, y0, y1 = 3.4, 6.2, -2.6, -0.9
    box('booth', 'booth', x0, x1, y0, y1, 0.0, 1.0, bevel=0.02); box('booth', 'booth_trim', x0 - 0.03, x1 + 0.03, y0 - 0.03, y1 + 0.03, 1.0, 1.06, bevel=0.012)
    for x in (x0 + 0.04, x1 - 0.04):
        for y in (y0 + 0.04, y1 - 0.04): box('booth', 'booth_trim', x - 0.035, x + 0.035, y - 0.035, y + 0.035, 1.06, 2.3, bevel=0.008)
    box('booth', 'booth_trim', x0 - 0.05, x1 + 0.05, y0 - 0.05, y1 + 0.05, 2.3, 2.46, bevel=0.02)
    box('booth_glass', 'st_glass', x0 + 0.08, x1 - 0.08, y0 + 0.01, y0 + 0.02, 1.08, 2.28, bevel=0.002, seg=1); box('booth_glass', 'st_glass', x0 + 0.01, x0 + 0.02, y0 + 0.08, y1 - 0.08, 1.08, 2.28, bevel=0.002, seg=1)
    box('booth', 'st_light', x0 + 0.3, x1 - 0.3, y0 + 0.5, y1 - 0.5, 2.27, 2.3, bevel=0.005, seg=1)
    box('booth', 'wood', x0 - 0.16, x0 + 0.02, y0 + 0.3, y1 - 0.3, 0.98, 1.02, bevel=0.01)      # 창구의 턱(아이 쪽)
    box('booth', 'wood', x0 + 0.25, x0 + 0.85, y0 + 0.2, y1 - 0.2, 0.7, 0.74, bevel=0.01); box('booth', 'machine_face', x0 + 0.5, x0 + 0.56, y0 + 0.55, y0 + 1.05, 0.78, 1.12, bevel=0.01); box('booth', 'screen', x0 + 0.56, x0 + 0.565, y0 + 0.58, y0 + 1.02, 0.81, 1.09, bevel=0.003, seg=1)
    box('booth', 'st_wall', x1 - 0.06, x1 - 0.02, y0 + 0.06, y1 - 0.06, 1.06, 2.28, bevel=0.004, seg=1); box('booth', 'st_wall', x0 + 0.06, x1 - 0.06, y1 - 0.06, y1 - 0.02, 1.06, 2.28, bevel=0.004, seg=1)
    solid(x0, x1, y0, y1); INFO['booth'] = {'x': [x0, x1], 'y': [y0, y1], 'staff': [x0 - 0.75, (y0 + y1) / 2], 'inside': [(x0 + x1) / 2, (y0 + y1) / 2]}
    # 표 사는 기계 둘(왼쪽 벽)
    for k, yc in enumerate((-4.9, -3.7)):
        box('machines', 'machine', HX0 + 0.02, HX0 + 0.62, yc - 0.5, yc + 0.5, 0.0, 1.9, bevel=0.03, seg=3)
        box('machines', 'machine_face', HX0 + 0.62, HX0 + 0.64, yc - 0.42, yc + 0.42, 0.75, 1.75, bevel=0.01)
        box('machines', 'screen', HX0 + 0.64, HX0 + 0.648, yc - 0.3, yc + 0.3, 1.2, 1.62, bevel=0.004, seg=1)
        box('machines', 'st_steel', HX0 + 0.62, HX0 + 0.7, yc - 0.3, yc + 0.3, 0.86, 0.9, bevel=0.01); box('machines', 'st_black', HX0 + 0.64, HX0 + 0.65, yc - 0.22, yc + 0.22, 0.95, 1.08, bevel=0.004, seg=1)
        box('machines', 'st_line', HX0 + 0.02, HX0 + 0.63, yc - 0.5, yc + 0.5, 1.9, 1.98, bevel=0.01)
        solid(HX0, HX0 + 0.66, yc - 0.52, yc + 0.52)
    # 긴 의자(오른쪽 벽) · 화분 둘 · 쓰레기통
    def bench(g, x0, x1, y0, y1):
        box(g, 'wood', x0, x1, y0, y1, 0.4, 0.45, bevel=0.012)
        for x in (x0 + 0.12, x1 - 0.12) if (x1 - x0) > (y1 - y0) else ((x0 + x1) / 2,):
            for y in ((y0 + y1) / 2,) if (x1 - x0) > (y1 - y0) else (y0 + 0.12, y1 - 0.12):
                box(g, 'st_steel_dark', x - 0.03, x + 0.03, y - 0.03, y + 0.03, 0.0, 0.4, bevel=0.006, seg=1) if False else None
        if (x1 - x0) > (y1 - y0):
            for x in (x0 + 0.14, x1 - 0.14): box(g, 'st_steel_dark', x - 0.025, x + 0.025, y0 + 0.04, y1 - 0.04, 0.0, 0.4, bevel=0.006, seg=1)
        else:
            for y in (y0 + 0.14, y1 - 0.14): box(g, 'st_steel_dark', x0 + 0.04, x1 - 0.04, y - 0.025, y + 0.025, 0.0, 0.4, bevel=0.006, seg=1)
        solid(x0, x1, y0, y1)
    bench('hall_bench', HX1 - 0.55, HX1 - 0.1, -5.6, -3.8)
    def plant(g, x, y):
        lathe(g, 'pot', x, y, [(0.16, 0.0), (0.22, 0.42), (0.2, 0.42), (0.19, 0.38)], seg=14, cap1=False)
        for i in range(7):
            a = i * 2.4; r = 0.11 + 0.03 * (i % 3)
            ball(g, 'plant', (x + math.cos(a) * r * 0.9, y + math.sin(a) * r * 0.9, 0.62 + 0.09 * (i % 4)), 0.17 + 0.02 * (i % 2), squash=(1, 1, 1.15), sub=2)
        solid(x - 0.2, x + 0.2, y - 0.2, y + 0.2)
    plant('hall_plants', HX1 - 0.45, -6.4); plant('hall_plants', HX0 + 0.45, -6.4); plant('hall_plants', 0.0, HY1 - 0.4)
    lathe('hall_bin', 'st_steel', HX1 - 0.4, -2.9, [(0.17, 0.0), (0.17, 0.72), (0.14, 0.76), (0.06, 0.76)], seg=16); solid(HX1 - 0.6, HX1 - 0.2, -3.1, -2.7)
    # 노선 그림 판(글자 없는 그림 한 장: 장면이 그리지 않으면 빈 판) — 왼쪽 벽
    box('board_frames', 'board_frame', HX0, HX0 + 0.04, -1.9, 0.9 - 0.9, 1.25, 2.25, bevel=0.01)
    uvquad('map_board', 'poster', (HX0 + 0.043, -0.95, 1.75), (0, -1, 0), (0, 0, 1), 1.8, 0.92); INFO['boards']['map_board'] = {'c': [HX0 + 0.043, -0.95, 1.75], 'w': 1.8, 'h': 0.92}

# ═════════════════════════ 승강장
PX0, PX1, PY0, PY1, PZ = -16.0, 16.0, 30.0, 35.0, 2.9
PSD_Y = PY1 - 0.16                      # 안전문의 가운데
LINE_Y = PY1 - 0.85                     # 노란 선의 가운데
TRACK_Y = PY1 + 1.6                     # 선로 가운데(열차의 가운데)
PIT = -1.1
DOORS = [-12.8, -7.8, -2.5, 2.5, 7.8, 12.8]      # 열차 문의 가운데 x (세 칸 · 칸마다 둘)
DOOR_W = 1.3
STAIR = (-1.6, 1.6)                     # 홀에서 내려온 계단이 닿는 곳(뒤쪽 벽)

def platform():
    g = 'plat_floor'
    flat(g, 'st_floor', PX0, PX1, PY0, PY1, 0.0)
    box('plat_edge', 'st_floor_dark', PX0, PX1, PY1 - 0.32, PY1, -0.25, 0.002, bevel=0.004, seg=1)
    # 노란 선(올록볼록한 띠)
    box('plat_line', 'st_yellow', PX0, PX1, LINE_Y - 0.15, LINE_Y + 0.15, 0.0, 0.008, bevel=0.003, seg=1)
    # 벽(뒤) · 계단 닿는 곳
    def wallband(a, b, out):
        wall('plat_wall', 'st_wall_low', a, b, 0.0, 1.12, out); wall('plat_band', 'st_line', a, b, 1.12, 1.30, out); wall('plat_wall', 'st_wall', a, b, 1.30, PZ, out)
    wallband((PX0, PY0), (STAIR[0], PY0), (0, 1, 0)); wallband((STAIR[1], PY0), (PX1, PY0), (0, 1, 0))
    wall('plat_wall', 'st_wall', (STAIR[0], PY0), (STAIR[1], PY0), 2.35, PZ, (0, 1, 0))
    for x in STAIR: box('plat_trim', 'st_steel', x - 0.05, x + 0.05, PY0 - 0.07, PY0 + 0.07, 0.0, 2.35, bevel=0.01)
    box('plat_trim', 'st_steel', STAIR[0] - 0.05, STAIR[1] + 0.05, PY0 - 0.07, PY0 + 0.07, 2.35, 2.45, bevel=0.01)
    n = 11
    for k in range(n):
        yb = PY0 - 0.3 * k; z = 0.17 * (k + 1)
        box('plat_stairs', 'stair', STAIR[0], STAIR[1], yb - 0.3, yb, 0.0 if k == 0 else z - 0.4, z, bevel=0.006, seg=1)
        box('plat_stairs_edge', 'stair_edge', STAIR[0], STAIR[1], yb - 0.045, yb + 0.002, z - 0.002, z + 0.004, bevel=0.002, seg=1)
    ye = PY0 - 0.3 * n - 0.4
    wall('plat_stairwall', 'st_wall_low', (STAIR[0], PY0), (STAIR[0], ye), 0.0, 4.4, (1, 0, 0)); wall('plat_stairwall', 'st_wall_low', (STAIR[1], PY0), (STAIR[1], ye), 0.0, 4.4, (-1, 0, 0))
    wall('plat_stairwall', 'st_wall', (STAIR[0], ye), (STAIR[1], ye), 0.0, 4.4, (0, 1, 0))
    face('plat_stairwall', 'st_ceiling', [(STAIR[0], PY0, 2.35), (STAIR[1], PY0, 2.35), (STAIR[1], ye, 4.4), (STAIR[0], ye, 4.4)], out=(0, 0, -1))
    for x in (STAIR[0] + 0.07, STAIR[1] - 0.07):
        tube('plat_rail', 'st_steel', (x, PY0 - 0.05, 0.9), (x, PY0 - 0.3 * n, 0.9 + 0.17 * n), 0.022); tube('plat_rail', 'st_steel', (x, PY0 - 0.05, 0.0), (x, PY0 - 0.05, 0.9), 0.022)
    box('plat_lights', 'st_light', -0.5, 0.5, PY0 - 1.3, PY0 - 1.1, 3.05, 3.09, bevel=0.01)
    box('plat_trim', 'st_steel_dark', PX0, STAIR[0], PY0, PY0 + 0.03, 0.0, 0.1, bevel=0.004, seg=1); box('plat_trim', 'st_steel_dark', STAIR[1], PX1, PY0, PY0 + 0.03, 0.0, 0.1, bevel=0.004, seg=1)
    # 양끝 벽(터널 쪽은 뚫려 있다)
    wallband((PX0, PY0), (PX0, PY1), (1, 0, 0)); wallband((PX1, PY0), (PX1, PY1), (-1, 0, 0))
    # 천장 + 등 두 줄
    flat('plat_ceil', 'st_ceiling', PX0, PX1, PY0, PY1 + 0.3, PZ, up=False)
    for y in (PY0 + 1.3, PY0 + 3.5):
        box('plat_ceil_trim', 'st_ceil_dark', PX0 + 0.4, PX1 - 0.4, y - 0.2, y + 0.2, PZ - 0.035, PZ + 0.01, bevel=0.004, seg=1)
        x = PX0 + 0.9
        while x + 2.9 < PX1: box('plat_lights', 'st_light', x, x + 2.9, y - 0.11, y + 0.11, PZ - 0.06, PZ - 0.03, bevel=0.01); x += 3.4
    # 기둥 둘(네모 · 노선 색 띠 · 역 이름 판)
    INFO['pillars'] = []
    for k, x in enumerate((-6.2, 6.2)):
        y = PY0 + 2.1
        box('plat_pillar', 'st_wall', x - 0.3, x + 0.3, y - 0.3, y + 0.3, 0.0, PZ, bevel=0.03, seg=3)
        box('plat_pillar_trim', 'st_steel', x - 0.315, x + 0.315, y - 0.315, y + 0.315, 0.0, 0.45, bevel=0.03, seg=3)
        box('plat_band', 'st_line', x - 0.306, x + 0.306, y - 0.306, y + 0.306, 1.12, 1.30, bevel=0.03, seg=3)
        sgn = 1 if x < 0 else -1      # 판은 가운데(아이가 서는 쪽)를 본다
        box('plat_frames', 'board_frame', x + sgn * 0.3, x + sgn * 0.33, y - 0.27, y + 0.27, 1.5, 2.1, bevel=0.008)
        uvquad('name_pillar%d' % k, 'board', (x + sgn * 0.332, y, 1.8), (0, sgn, 0), (0, 0, 1), 0.5, 0.56)
        INFO['pillars'].append({'x': x, 'y': y, 'plate': [x + sgn * 0.332, y, 1.8, 0.5, 0.56]})
        solid(x - 0.34, x + 0.34, y - 0.34, y + 0.34)
    # 긴 의자 둘(뒤쪽 벽에 붙여서) · 등받이
    INFO['benches'] = []
    for x0 in (-5.2, 3.2):
        x1 = x0 + 2.0; y0, y1 = PY0 + 0.12, PY0 + 0.6
        box('plat_bench', 'wood', x0, x1, y0, y1, 0.4, 0.45, bevel=0.012); box('plat_bench', 'wood', x0, x1, y0 - 0.02, y0 + 0.04, 0.55, 0.85, bevel=0.012)
        for x in (x0 + 0.14, x1 - 0.14): box('plat_bench', 'st_steel_dark', x - 0.025, x + 0.025, y0, y1 - 0.04, 0.0, 0.4, bevel=0.006, seg=1); box('plat_bench', 'st_steel_dark', x - 0.02, x + 0.02, y0 - 0.02, y0 + 0.02, 0.4, 0.8, bevel=0.005, seg=1)
        solid(x0, x1, PY0, y1); INFO['benches'].append({'x': [x0, x1], 'y': (y0 + y1) / 2 + 0.02, 'top': 0.45})
    for (x0, x1, y0, y1) in ((PX0 - 0.3, PX0, PY0, PY1), (PX1, PX1 + 0.3, PY0, PY1), (PX0, STAIR[0], PY0 - 0.3, PY0), (STAIR[1], PX1, PY0 - 0.3, PY0)): solid(x0, x1, y0, y1)

def psd():
    """안전문: 문 여섯 쌍 · 사이의 유리 벽 · 위의 띠(문 위의 역 띠가 놓인다)"""
    y0, y1 = PSD_Y - 0.05, PSD_Y + 0.05; top = 2.05; INFO['psd'] = []
    edges = [PX0]
    for dx in DOORS: edges += [dx - DOOR_W / 2, dx + DOOR_W / 2]
    edges.append(PX1)
    # 위의 띠(머리 판)와 그 위 천장까지의 막음
    box('psd_head', 'st_steel_dark', PX0, PX1, y0 - 0.04, y1 + 0.04, top, top + 0.5, bevel=0.01)
    box('psd_head', 'st_black', PX0, PX1, y0, y1, top + 0.5, PZ, bevel=0.004, seg=1)
    for i in range(0, len(edges), 2):      # 문 사이의 유리 벽
        xa, xb = edges[i], edges[i + 1]
        box('psd_fixed', 'st_steel', xa, xb, y0, y1, 0.0, 0.12, bevel=0.006, seg=1)
        n = max(1, int(round((xb - xa) / 1.3)))
        for k in range(n + 1):
            x = xa + (xb - xa) * k / n; box('psd_fixed', 'st_steel', x - 0.035, x + 0.035, y0 - 0.01, y1 + 0.01, 0.0, top, bevel=0.008)
        box('psd_glass', 'st_glass', xa + 0.03, xb - 0.03, PSD_Y - 0.008, PSD_Y + 0.008, 0.12, top, bevel=0.002, seg=1)
        box('psd_fixed', 'st_steel', xa, xb, y0 + 0.01, y1 - 0.01, 1.0, 1.05, bevel=0.005, seg=1)
        solid(xa, xb, y0 - 0.05, PY1 + 0.02)
    for i, dx in enumerate(DOORS):
        for tag, sgn in (('a', -1), ('b', 1)):      # a 는 왼쪽 문짝(−x 로 열린다), b 는 오른쪽 문짝
            name = 'psd%d_%s' % (i, tag); xa, xb = (dx - DOOR_W / 2, dx) if sgn < 0 else (dx, dx + DOOR_W / 2); ORIGIN[name] = ((xa + xb) / 2, PSD_Y + 0.035, 0.0)
            yy0, yy1 = PSD_Y + 0.01, PSD_Y + 0.06
            box(name, 'st_steel', xa, xb, yy0, yy1, 0.02, 0.2, bevel=0.006, seg=1); box(name, 'st_steel', xa, xb, yy0, yy1, top - 0.1, top, bevel=0.006, seg=1)
            box(name, 'st_steel', xa, xa + 0.06, yy0, yy1, 0.02, top, bevel=0.006, seg=1); box(name, 'st_steel', xb - 0.06, xb, yy0, yy1, 0.02, top, bevel=0.006, seg=1)
            box(name, 'st_glass', xa + 0.05, xb - 0.05, yy0 + 0.018, yy0 + 0.032, 0.2, top - 0.1, bevel=0.002, seg=1)
            box(name, 'st_line', xa + 0.06, xb - 0.06, yy0 - 0.001, yy0 + 0.004, 0.95, 1.03, bevel=0.002, seg=1)      # 문짝의 노선 색 줄(문이라는 표)
        w, h = 2.4, 0.42
        uvquad('psd_strip%d' % i, 'board', (dx, y0 - 0.043, top + 0.25), (1, 0, 0), (0, 0, 1), w, h)
        INFO['psd'].append({'x': dx, 'w': DOOR_W, 'strip': [dx, y0 - 0.043, top + 0.25, w, h]})
        box('plat_door_mark', 'st_yellow', dx - DOOR_W / 2, dx + DOOR_W / 2, LINE_Y + 0.15, PY1 - 0.34, 0.0, 0.006, bevel=0.002, seg=1) if False else None
    INFO['psd_y'] = PSD_Y; INFO['psd_top'] = top

def track():
    """선로 구덩이 · 레일 · 건너편 터널 벽(역 이름 판 둘)"""
    y0, y1 = PY1, PY1 + 3.25; X0, X1 = PX0 - 30, PX1 + 30
    flat('track_bed', 'track_bed', X0, X1, y0, y1, PIT)
    wall('track_wall', 'tunnel', (X0, y0), (X1, y0), PIT, -0.25, (0, 1, 0))
    wall('track_wall', 'tunnel', (X0, y1), (X1, y1), PIT, 4.2, (0, -1, 0))
    flat('track_wall', 'tunnel', X0, X1, y0 + 0.3, y1, 4.2, up=False)
    for ry in (TRACK_Y - 0.72, TRACK_Y + 0.72):
        box('rails', 'rail', X0, X1, ry - 0.035, ry + 0.035, PIT + 0.1, PIT + 0.24, bevel=0.01, seg=1)
    x = X0 + 0.3
    while x < X1: box('sleepers', 'sleeper', x - 0.11, x + 0.11, TRACK_Y - 1.15, TRACK_Y + 1.15, PIT, PIT + 0.11, bevel=0.01, seg=1); x += 0.62
    # 건너편 벽의 판들(역 안쪽 구간만 밝은 판)
    x = PX0
    while x < PX1: box('track_panels', 'tunnel_panel', x + 0.05, x + 2.6, y1 - 0.06, y1 - 0.01, 0.2, 2.6, bevel=0.01); x += 2.67
    box('track_band', 'st_line', PX0, PX1, y1 - 0.075, y1 - 0.05, 1.15, 1.33, bevel=0.004, seg=1)
    INFO['name_track'] = []
    for k, x in enumerate((-5.15, 5.15)):
        w, h = 2.2, 0.6; box('plat_frames', 'board_frame', x - w / 2 - 0.04, x + w / 2 + 0.04, y1 - 0.11, y1 - 0.07, 1.55, 2.25, bevel=0.012)
        uvquad('name_track%d' % k, 'board', (x, y1 - 0.113, 1.9), (-1, 0, 0), (0, 0, 1), w, h); INFO['name_track'].append([x, y1 - 0.113, 1.9, w, h])
    # 터널 입구(양끝): 승강장 끝의 막음 벽
    for xe, out in ((PX0, 1), (PX1, -1)):
        wall('track_wall', 'tunnel', (xe, PY1 - 0.21), (xe, PY1), -0.25, PZ, (out, 0, 0))

hall(); gates(); boards(); stairs_hall(); booth_and_things()
platform(); psd(); track()

INFO.update({
    'hall': {'x': [HX0, HX1], 'y': [HY0, HY1], 'ceil': HZ, 'open_l': list(OPEN_L), 'open_r': list(OPEN_R)},
    'plat': {'x': [PX0, PX1], 'y': [PY0, PY1], 'ceil': PZ, 'line_y': LINE_Y, 'track_y': TRACK_Y, 'pit': PIT, 'doors': DOORS, 'door_w': DOOR_W, 'stair': list(STAIR)},
})
geo.finish(OUT, 'station', INFO, 'station')

if RENDER:
    L = [(x, y, 2.5, 260) for x in (-5, 0, 5) for y in (-4.5, -1, 3, 6)] + [(x, PY0 + 2.4, 2.5, 260) for x in (-12, -6, 0, 6, 12)] + [(0, HY0 - 4, 3.5, 500)]
    geo.render_shots(RENDER, [
        ('a_hall_in', (0.3, -6.2, 1.7), (0.0, 2.0, 1.3), 20), ('b_gate', (0.9, -2.6, 1.6), (0.3, 0.0, 0.9), 26), ('c_boards', (0.0, 1.6, 1.6), (0.0, 8.0, 2.0), 17),
        ('d_hall_back', (0.5, 6.5, 1.7), (0.0, -7.0, 1.3), 18), ('e_plat', (-3.5, 30.8, 1.7), (3.0, 35.0, 1.3), 17), ('f_plat_long', (-13.0, 31.5, 1.7), (8.0, 34.0, 1.2), 22),
        ('g_psd', (2.3, 32.2, 1.5), (2.5, 35.0, 1.5), 20), ('h_top', (0, 0, 24), (0, 0.01, 0), 30),
    ], lights=L)
