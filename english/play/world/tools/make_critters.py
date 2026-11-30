"""오리 · 토끼 — 새 구역 넷(기차 · 운동장)의 작은 동물 둘을 블렌더로 빚는다. 받아 온 모형 없음.
실행(화면 없이):  blender -b --python english/play/world/tools/make_critters.py   → assets/duck.glb · assets/rabbit.glb
솜씨는 고고와 같게: 둥근 덩어리 + 그 동물의 표지 하나(오리 = 납작한 주황 부리 · 물갈퀴 발 · 작은 날개 / 토끼 = 긴 귀 · 솜 꼬리 · 앞니),
큼직한 눈(흰자 + 짙은 눈동자 + 반짝임), 볼, 꼭짓점 색(무늬 그림 없음 — 위가 밝고 틈새가 그늘진다).
뼈대는 없다. 움직이는 조각이 물체로 따로 있고(돌아가는 축이 물체 원점) engine/critter.js 가 돌린다. 물체 이름이 약속이다:
  오리  body › head › (beak · jaw · eyeL › pupilL · eyeR › pupilR · shutL · shutR · joyL · joyR) · body › wingL · wingR · tail  /  footL · footR(몸 밖 — 땅에 붙어 있다)
  토끼  body › head › (earL · earR · 눈들은 오리와 같다) · body › armL · armR · tail  /  footL · footR
  눈: eye = 흰자 · pupil = 눈동자와 빛점(눈 가운데를 축으로 돈다) · shut = 감은 눈 금 ◡(잠 · 깜박임) · joy = 웃는 눈 금 ◠. 눈 물체는 앞이 제 -y(three 에서는 +z)를 보게 돌려 두었다.
좌표: 블렌더 z 위 · 앞 -y · 왼쪽 +x → 내보내면 y 위 · 앞 +z(고고와 같다). 발바닥 가운데가 원점. 고고의 키 1.05 에 견주어 오리 0.5 · 토끼 0.5(귀 끝 0.75).
"""
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from make_lab import Mk, PAL, material, mix, rgb     # 빚는 틀 · 색 · 재질은 연구소 것과 같은 것을 쓴다

ASSETS = os.path.normpath(os.path.join(HERE, '..', 'assets'))
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1.0, max(0.0, (x - a) / (b - a))))
V = lambda *p: Vector(p)
C = {k: rgb(v) for k, v in dict(
    # 오리: 병아리 노랑 · 주황 부리와 발
    dTop='#ffe066', dMid='#ffd03a', dLow='#f2a92a', dBelly='#fff0b0', dWing='#ffc530', dWingTip='#f09a22', bill='#ff9d2e', billHi='#ffbd55', billLo='#e97f22', foot='#f58a26', footLo='#d96f1c',
    # 토끼: 크림 흰색 · 분홍 귓속
    rTop='#fffaf0', rMid='#fdf1e0', rLow='#f1dcc2', rBelly='#ffffff', earIn='#ffb3bf', nose='#ff8097', tooth='#fffdf4', pad='#f3c9c0',
    blush='#ff8a8a', white='#ffffff', pupil='#2a1a14', iris='#4a2f22', line='#3a2418').items()}

# ───────────────────────── 조각 ─────────────────────────
class Part:
    """물체 하나가 될 조각. 꼭짓점은 세계 자리로 빚고, 끝낼 때 제 원점(pivot) · 돌림(q) 기준으로 옮긴다."""
    def __init__(s, name, pivot, parent=None, mat='fur', q=None, ao=0.5):
        s.name, s.pivot, s.parent, s.mat, s.q, s.ao = name, Vector(pivot), parent, mat, q or Quaternion(), ao
        s.m = Mk(); s.open = set(); s.noao = set(); s.ob = None
    def ball(s, c, r, col, segs=20, rings=None, warp=None, rot=None):
        """공(반지름 셋)을 warp(단위 공의 점) 로 주물러 얹는다. col 은 색이거나 (단위 공의 점, 세계 자리) → 색."""
        r = (r, r, r) if isinstance(r, (int, float)) else r; c = Vector(c)
        vs = bmesh.ops.create_uvsphere(s.m.bm, u_segments=segs, v_segments=rings or segs // 2, radius=1.0)['verts']
        for v in vs:
            n = v.co.copy(); p = warp(n.copy()) if warp else n.copy(); p = Vector((p.x * r[0], p.y * r[1], p.z * r[2]))
            if rot: p = rot @ p
            s.m.col[v] = col(n, c + p) if callable(col) else col; v.co = c + p
        return vs
    def cap(s, c, R, axis, a0, a1, col, segs=14, rings=5):
        """공 껍질의 띠(축에서 잰 각 a0~a1 도) — 눈."""
        bm = s.m.bm; c = Vector(c); rot = Vector(axis).normalized().to_track_quat('Z', 'Y').to_matrix(); rows = []
        for i in range(rings + 1):
            a = math.radians(mix(a0, a1, i / rings)); row = []
            for j in range(1 if a < 1e-6 else segs):
                f = j / segs * math.tau; d = rot @ Vector((math.sin(a) * math.cos(f), math.sin(a) * math.sin(f), math.cos(a)))
                v = bm.verts.new(c + d * R); s.m.col[v] = col(d) if callable(col) else col; row.append(v)
            rows.append(row)
        for a, b in zip(rows, rows[1:]):
            for j in range(segs):
                k = (j + 1) % segs; f = bm.faces.new((a[0], b[j], b[k]) if len(a) == 1 else (a[j], b[j], b[k], a[k])); f.normal_update()
                if f.normal.dot(f.calc_center_median() - c) < 0: f.normal_flip()
                s.open.add(f)
    def sheet(s, rows, cols, front, noao=True):
        """점 줄들(줄마다 같은 수)을 이어 한 겹 살을 만든다 — 감은 눈 금 · 볼. front 쪽을 보게 뒤집는다."""
        bm = s.m.bm; vr = []
        for row, crow in zip(rows, cols):
            vs = [bm.verts.new(p) for p in row]
            for v, c in zip(vs, crow): s.m.col[v] = c
            if noao: s.noao.update(vs)
            vr.append(vs)
        for a, b in zip(vr, vr[1:]):
            for j in range(len(a) - 1):
                quad = [a[j], a[j + 1], b[j + 1], b[j]]; quad = [v for i, v in enumerate(quad) if all((v.co - w.co).length > 1e-7 for w in quad[:i])]
                if len(quad) < 3: continue
                f = bm.faces.new(quad); f.normal_update()
                if f.normal.dot(front) < 0: f.normal_flip()
                s.open.add(f)
    def bvh(s): return BVHTree.FromBMesh(s.m.bm)

def finish(parts, H, ground=0.0, shade=0.14, reach=0.15, aok=1.0):
    """모든 조각을 함께 놓고 틈새 그늘을 구운 뒤(조각끼리도 그늘진다) 물체로 만들어 부모를 잇는다. (삼각형 수)"""
    verts, polys = [], []
    for p in parts:
        bm = p.m.bm; closed = [f for f in bm.faces if f not in p.open]
        if closed: bmesh.ops.recalc_face_normals(bm, faces=closed)
        bm.verts.ensure_lookup_table(); bm.verts.index_update(); bm.normal_update(); off = len(verts)
        verts += [v.co.copy() for v in bm.verts]; polys += [[off + v.index for v in f.verts] for f in bm.faces]
    tree = BVHTree.FromPolygons(verts, polys); rnd = random.Random(5); dirs = []
    while len(dirs) < 26:
        d = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1)))
        if 0.05 < d.length < 1: dirs.append(d.normalized())
    mats = {}; tris = 0; byname = {p.name: p for p in parts}
    for p in parts:
        bm = p.m.bm; cols = []
        for v in bm.verts:
            c = p.m.col.get(v, PAL['cream']); k = 1.0
            if p.ao > 0 and v not in p.noao:
                co, n = v.co, v.normal; occ = tot = 0.0
                for d in dirs:
                    w = d.dot(n)
                    if w < 0: d, w = -d, -w
                    tot += w; hit = tree.ray_cast(co + n * 0.003, d, reach)
                    if hit[0] is not None: occ += w * (1 - hit[3] / reach)
                    elif d.z < -0.05 and (co.z - ground) / -d.z < reach: occ += w * (1 - (co.z - ground) / -d.z / reach)
                k = 1 - p.ao * aok * occ / tot
            if p.ao > 0: k *= mix(1 - shade, 1.0, sst(0.0, H, v.co.z))
            cols.append(c * k)
        qi = p.q.inverted()
        for v in bm.verts: v.co = qi @ (v.co - p.pivot)
        tris += sum(len(f.verts) - 2 for f in bm.faces)
        me = bpy.data.meshes.new(p.name); bm.to_mesh(me); bm.free()
        for poly in me.polygons: poly.use_smooth = True
        ca = me.color_attributes.new(name='Col', type='FLOAT_COLOR', domain='POINT')
        for i, c in enumerate(cols): ca.data[i].color = (c[0], c[1], c[2], 1.0)
        me.color_attributes.active_color = ca
        if p.mat not in mats: mats[p.mat] = material('critter_' + p.mat, dict(fur=0.72, eye=0.12, horn=0.42)[p.mat])
        me.materials.append(mats[p.mat])
        ob = bpy.data.objects.new(p.name, me); bpy.context.collection.objects.link(ob); p.ob = ob; ob.rotation_mode = 'QUATERNION'
        par = byname.get(p.parent)
        if par:
            pq = par.q.inverted(); ob.parent = par.ob; ob.location = pq @ (p.pivot - par.pivot); ob.rotation_quaternion = pq @ p.q
        else:
            ob.location = p.pivot; ob.rotation_quaternion = p.q
    return tris

def export(path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_apply=False, export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False)
    return os.path.getsize(path)

# ───────────────────────── 얼굴(둘이 같이 쓴다) ─────────────────────────
def face(parts, head, hc, tree, eye_dir, R, sink, toe, blush_dir, skin, blush_r=(0.030, 0.021)):
    """머리에 눈 둘(흰자 · 눈동자 · 빛점) · 감은 눈 금 · 웃는 눈 금 · 볼을 붙인다. tree = 머리 겉의 BVH, hc = 머리 가운데."""
    def on(p, d, lift):                                  # p 에서 d 반대쪽으로 쏘아 머리 겉에 닿은 자리(조금 띄운다)
        hit = tree.ray_cast(p + d * 0.4, -d, 1.0); return (hit[0] + d * lift) if hit[0] is not None else p
    for sx, n in ((1, 'L'), (-1, 'R')):
        d = Vector((eye_dir[0] * sx, eye_dir[1], eye_dir[2])).normalized(); surf = on(hc, d, 0.0)
        f = Vector((toe * sx, -1, 0.05)).normalized()    # 눈이 보는 쪽(살짝 바깥 · 위)
        c = surf - f * (R * sink); q = (-f).to_track_quat('Y', 'Z')
        eye = Part('eye' + n, c, 'head', 'eye', q, ao=0); rim = skin(c) * 0.62                                 # 눈가는 살색 그늘 — 흰 털 위에서도 눈이 또렷하다
        eye.cap(c, R, f, 0, 108, lambda dd, f=f: mix(C['white'] * mix(0.80, 1.0, sst(-0.75, 0.25, dd.z)), rim, 0.7 * sst(-0.05, -0.31, dd.dot(f))), 12, 4); parts.append(eye)
        pu = Part('pupil' + n, c, 'eye' + n, 'eye', q, ao=0)
        pu.cap(c, R * 1.014, f, 0, 36, lambda dd, f=f: mix(C['pupil'], C['iris'], sst(0.90, 0.82, dd.dot(f))), 12, 3)
        pu.cap(c, R * 1.03, (f + Vector((0.22, 0, 0.32))).normalized(), 0, 9.5, C['white'], 7, 1)        # 빛점(큰 것 · 작은 것) — 두 눈 모두 같은 쪽에
        pu.cap(c, R * 1.03, (f + Vector((-0.25, 0, -0.26))).normalized(), 0, 4.5, C['white'], 5, 1); parts.append(pu)
        X = q @ Vector((1, 0, 0)); Z = q @ Vector((0, 0, 1))
        for nm, sg in (('shut', -1), ('joy', 1)):        # 금: ◡(잠 · 깜박임) · ◠(웃음) — 머리 겉에 붙여 그린다
            ln = Part(nm + n, c, 'head', 'eye', q, ao=0); rows = [[], []]; N = 8
            for i in range(N + 1):
                u = -1 + 2 * i / N; x = u * R * 0.80; z = sg * R * (0.34 * (1 - u * u) - 0.14); t = R * 0.105 * (0.35 + 0.65 * math.sqrt(max(0.0, 1 - u * u)))
                for k, dz in ((0, t), (1, -t)): rows[k].append(on(c + X * x + Z * (z + dz), f, 0.0035))
            ln.sheet(rows, [[C['line']] * (N + 1)] * 2, f); parts.append(ln)
        # 볼: 가운데는 분홍, 가장자리는 살색이라 번져 보인다
        bd = Vector((blush_dir[0] * sx, blush_dir[1], blush_dir[2])).normalized(); bc = on(hc, bd, 0.0); t1 = bd.cross(Vector((0, 0, 1))).normalized(); t2 = bd.cross(t1).normalized(); N = 10
        ring = [on(bc + t1 * math.cos(j / N * math.tau) * blush_r[0] + t2 * math.sin(j / N * math.tau) * blush_r[1], bd, 0.0012) for j in range(N + 1)]; mid = on(bc, bd, 0.0028)
        head.sheet([[mid] * (N + 1), ring], [[mix(skin(mid), C['blush'], 0.62)] * (N + 1), [skin(p) for p in ring]], bd, noao=True)

# ───────────────────────── 오리 ─────────────────────────
def build_duck():
    bpy.ops.wm.read_factory_settings(use_empty=True); parts = []; H = 0.5
    skin = lambda p: mix(C['dLow'], C['dMid'], sst(0.0, 0.2, p.z)) if p.z < 0.2 else mix(C['dMid'], C['dTop'], sst(0.2, 0.48, p.z))
    # 몸: 달걀 모양 — 가슴이 통통하고 꽁무니가 위로 들렸다
    def bw(n):
        back = sst(0.0, 1.0, n.y); n.z += 0.42 * back * back; n.x *= 1 - 0.34 * back * back; n.y *= 1 + 0.10 * back; n.z += 0.06 * sst(0.0, 1.0, -n.y); return n
    def bcol(n, p):
        c = skin(p); e = math.hypot(p.x / 0.105, (p.z - 0.125) / 0.105); return mix(c, C['dBelly'], 0.75 * (1 - sst(0.55, 1.0, e)) * sst(-0.02, -0.10, p.y))
    body = Part('body', (0, 0.01, 0.07)); body.ball((0, 0.03, 0.165), (0.155, 0.185, 0.14), bcol, 20, 10, bw); parts.append(body)
    # 머리: 몸만큼 큰 둥근 머리(볼이 통통) + 정수리 깃털 둘
    hc = V(0, -0.062, 0.368)
    def hw(n): n.x *= 1 + 0.07 * sst(0.35, -0.55, n.z); n.y *= 1 + 0.04 * sst(0.2, -0.6, n.z); return n
    head = Part('head', (0, -0.03, 0.275), 'body'); head.ball(hc, (0.135, 0.128, 0.122), lambda n, p: skin(p), 20, 10, hw); tree = head.bvh()
    for (x, y, z), rx, ry, r in (((0.0, -0.045, 0.493), 30, 0, (0.016, 0.030, 0.034)), ((0.012, -0.012, 0.487), -22, 14, (0.013, 0.026, 0.028))):
        head.ball((x, y, z), r, C['dTop'], 6, 4, lambda n: Vector((n.x * (1 - 0.5 * sst(-0.2, 1, n.z)), n.y * (1 - 0.6 * sst(-0.2, 1, n.z)), n.z)), Matrix.Rotation(math.radians(rx), 3, 'X') @ Matrix.Rotation(math.radians(ry), 3, 'Y'))
    parts.append(head)
    face(parts, head, hc, tree, (0.46, -0.84, 0.30), 0.047, 0.50, 0.20, (0.70, -0.66, -0.20), skin)
    # 부리: 납작하고 넓적한 주황 숟가락(윗부리 · 아랫부리 — 아랫부리가 열린다)
    def uw(n): t = sst(0.2, -1.0, n.y); n.x *= 0.80 + 0.26 * t; n.z += 0.30 * t * t - 0.25 * (1 - t) * abs(n.x) ; n.z *= 1 - 0.25 * t; return n
    beak = Part('beak', (0, -0.165, 0.338), 'head', 'horn', ao=0.4); beak.ball((0, -0.207, 0.340), (0.066, 0.066, 0.024), lambda n, p: mix(C['bill'], C['billHi'], sst(-0.2, 1.0, n.z)), 12, 6, uw)
    parts.append(beak)
    jaw = Part('jaw', (0, -0.165, 0.330), 'head', 'horn', ao=0.4); jaw.ball((0, -0.198, 0.323), (0.052, 0.054, 0.015), lambda n, p: mix(C['billLo'], C['bill'], sst(-1.0, 0.6, n.z)), 10, 5, lambda n: Vector((n.x * (0.82 + 0.2 * sst(0.2, -1.0, n.y)), n.y, n.z))); parts.append(jaw)
    # 날개: 옆구리에 붙은 작은 물방울 — 끝이 뒤 · 위로 뾰족하다. 원점은 어깨
    for sx, n in ((1, 'L'), (-1, 'R')):
        def ww(v, sx=sx):
            b = sst(-0.4, 1.0, v.y); v.z *= 1 - 0.42 * b; v.z += 0.26 * b * b; v.x *= 1 - 0.15 * b; v.x += sx * 0.22 * (1 - v.y * v.y); return v
        w = Part('wing' + n, (0.128 * sx, -0.045, 0.232), 'body'); w.ball((0.138 * sx, 0.035, 0.178), (0.044, 0.106, 0.066), lambda v, p: mix(C['dWing'], C['dWingTip'], sst(0.1, 1.0, v.y)), 12, 6, ww); parts.append(w)
    # 꽁지: 위로 말린 작은 깃
    tail = Part('tail', (0, 0.175, 0.225), 'body')
    tail.ball((0, 0.215, 0.268), (0.046, 0.050, 0.042), lambda n, p: mix(C['dMid'], C['dTop'], sst(-0.5, 1.0, n.z)), 10, 5, lambda n: Vector((n.x * (1 - 0.55 * sst(-0.3, 1, n.z)), n.y * (1 - 0.55 * sst(-0.3, 1, n.z)) + 0.25 * sst(0, 1, n.z), n.z * 1.15)), Matrix.Rotation(math.radians(-28), 3, 'X')); parts.append(tail)
    # 발: 주황 물갈퀴(발가락 셋) + 짧은 다리. 원점은 엉덩이 — 몸 밖 물체라 몸이 기울어도 땅에 붙어 있다
    for sx, n in ((1, 'L'), (-1, 'R')):
        def fw(v):
            a = math.atan2(v.x, -v.y); fr = sst(-0.2, 0.7, -v.y); k = (0.42 + 0.58 * fr) * (1 + 0.20 * math.cos(8 * a) * sst(0.25, 0.75, math.cos(a)))
            return Vector((v.x * k * (1 + 0.25 * fr), v.y * (1 + 0.12 * math.cos(8 * a) * sst(0.25, 0.75, math.cos(a))), v.z))
        ft = Part('foot' + n, (0.068 * sx, 0.018, 0.075), None, 'horn', ao=0.45)
        ft.ball((0.072 * sx, -0.030, 0.0125), (0.058, 0.072, 0.0125), lambda v, p: mix(C['footLo'], C['foot'], sst(-0.3, 0.8, v.z)), 16, 4, fw, Matrix.Rotation(math.radians(-12 * sx), 3, 'Z'))
        ft.m.lathe([(0, 0.008), (0.017, 0.010), (0.015, 0.10), (0, 0.105)], C['foot'], (0.068 * sx, 0.014, 0.0), 6); parts.append(ft)
    tris = finish(parts, H); size = export(os.path.join(ASSETS, 'duck.glb')); print('CRITTER duck tris', tris, 'bytes', size, 'objects', len(parts))

# ───────────────────────── 토끼 ─────────────────────────
def build_rabbit():
    bpy.ops.wm.read_factory_settings(use_empty=True); parts = []; H = 0.75
    skin = lambda p: mix(C['rLow'], C['rMid'], sst(0.0, 0.22, p.z)) if p.z < 0.22 else mix(C['rMid'], C['rTop'], sst(0.22, 0.5, p.z))
    # 몸: 엉덩이가 넓은 배 모양 · 하얀 배
    def bw(n): k = 1 + 0.10 * sst(0.3, -0.7, n.z); n.x *= k; n.y *= k; n.y += 0.10 * sst(0.2, -0.8, n.z); return n
    def bcol(n, p):
        c = skin(p); e = math.hypot(p.x / 0.10, (p.z - 0.15) / 0.115); return mix(c, C['rBelly'], 0.8 * (1 - sst(0.55, 1.0, e)) * sst(-0.02, -0.10, p.y))
    body = Part('body', (0, 0.02, 0.06)); body.ball((0, 0.02, 0.158), (0.150, 0.158, 0.152), bcol, 20, 10, bw); parts.append(body)
    # 머리: 볼이 넓은 둥근 머리 + 하얀 주둥이 · 분홍 코 · 앞니 둘
    hc = V(0, -0.038, 0.378)
    def hw(n): n.x *= 1 + 0.10 * sst(0.3, -0.6, n.z); n.y *= 1 + 0.03 * sst(0.2, -0.6, n.z); return n
    head = Part('head', (0, -0.012, 0.275), 'body'); head.ball(hc, (0.150, 0.138, 0.128), lambda n, p: skin(p), 20, 10, hw); tree = head.bvh()
    head.ball((0, -0.158, 0.345), (0.050, 0.030, 0.033), C['rBelly'], 10, 5)                                                    # 주둥이
    head.ball((0, -0.186, 0.360), (0.0165, 0.010, 0.0115), C['nose'], 6, 4)                                                    # 코
    for sx in (1, -1): head.ball((0.0085 * sx, -0.177, 0.305), (0.0082, 0.006, 0.0165), C['tooth'], 6, 3, lambda n: Vector((n.x, n.y, max(n.z, -0.8))))   # 앞니
    parts.append(head)
    face(parts, head, hc, tree, (0.47, -0.84, 0.26), 0.050, 0.50, 0.20, (0.74, -0.62, -0.24), skin, (0.030, 0.021))
    # 귀: 길쭉한 잎 모양 · 앞쪽이 분홍. 원점은 귀 뿌리
    for sx, n in ((1, 'L'), (-1, 'R')):
        base = V(0.062 * sx, -0.012, 0.482); rot = Matrix.Rotation(math.radians(9 * sx), 3, 'Y') @ Matrix.Rotation(math.radians(6), 3, 'X'); L = 0.145
        def ew(v): k = 0.62 + 0.38 * sst(-1.0, 0.0, v.z); v.x *= k; v.y *= 0.8 + 0.2 * k; v.y += 0.35 * sst(0.0, -1.0, v.y) * (1 - v.z * v.z); return v
        def ecol(v, p): return mix(C['rTop'], C['earIn'], 0.9 * sst(-0.3, -0.8, v.y) * sst(-0.95, -0.55, v.z) * sst(0.93, 0.6, v.z))
        ear = Part('ear' + n, base, 'head'); ear.ball(base + rot @ V(0, 0, L - 0.022), (0.043, 0.021, L), ecol, 10, 6, ew, rot); parts.append(ear)
    # 솜 꼬리
    tail = Part('tail', (0, 0.150, 0.105), 'body'); tail.ball((0, 0.182, 0.098), 0.056, C['rBelly'], 12, 6); parts.append(tail)
    # 앞발: 가슴 앞에 모은 작은 손. 원점은 어깨
    for sx, n in ((1, 'L'), (-1, 'R')):
        arm = Part('arm' + n, (0.105 * sx, -0.070, 0.245), 'body'); arm.ball((0.092 * sx, -0.122, 0.198), (0.034, 0.038, 0.056), lambda v, p: skin(p), 10, 5, None, Matrix.Rotation(math.radians(-24), 3, 'X') @ Matrix.Rotation(math.radians(-14 * sx), 3, 'Y')); parts.append(arm)
    # 뒷발: 길쭉하고 큰 발. 원점은 뒤꿈치 — 몸 밖 물체
    for sx, n in ((1, 'L'), (-1, 'R')):
        def fw(v): v.x *= 0.78 + 0.22 * sst(0.6, -0.8, v.y); v.z = max(v.z, -0.92); return v
        ft = Part('foot' + n, (0.088 * sx, 0.020, 0.045), None); ft.ball((0.090 * sx, -0.072, 0.034), (0.050, 0.098, 0.036), lambda v, p: mix(C['rLow'], C['rTop'], sst(-0.6, 0.6, v.z)), 10, 5, fw, Matrix.Rotation(math.radians(-10 * sx), 3, 'Z')); parts.append(ft)
    tris = finish(parts, H, shade=0.08, aok=0.75); size = export(os.path.join(ASSETS, 'rabbit.glb')); print('CRITTER rabbit tris', tris, 'bytes', size, 'objects', len(parts))

if __name__ == '__main__':
    build_duck(); build_rabbit()
