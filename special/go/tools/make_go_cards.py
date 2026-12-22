"""길잡이 그림 한 벌 — 장면의 그 아이(scenes/store/assets/people.glb 의 kid)로 스스로 찍는다 (bpy, 화면 없이)
   blender -b --python special/go/tools/make_go_cards.py -- [열쇠 …] [--samples 96] [--size 1024] [--out 폴더] [--faces] [--hands] [--keep-png]
   · 열쇠: help stop rest give more home hurt toilet hungry thirsty sleepy loud bright hot cold good bad scared angry sad · body · s_stop s_wait s_hand · ask_adult
   · 열쇠를 주지 않으면 스물다섯 장을 모두 다시 찍는다. --faces 는 표정 판(_faces.jpg), --hands 는 손 조각 넷(_hands.jpg)만.
   · 내는 곳(--out 을 주지 않으면): special/go/cards/made/<열쇠>.webp (1024 로 찍어 512 로 줄임)
   무대: special/cards/tools/make_cards.py 와 같은 규칙(볼 것의 크기에 맞춘 카메라 거리 · 빛 상자 셋). 바탕만 다르다 — 벽 없이 옅은 크림색 한 가지, 발밑에 옅은 그림자만.
   좌표: Z 위 · 1 = 1m · 사람은 −Y 를 본다(카메라는 −Y 쪽) · 아이의 왼쪽이 +X.
   아이의 얼굴 조각(kid_eye · kid_brow · kid_mouth · kid_shine)과 벙어리 꼴 손은 떼어 내고, 표정 열 가지와 손가락 다섯인 손 조각 넷을 같은 재질로 다시 붙인다. 뼈는 더하지 않는다.
"""
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
GO = os.path.dirname(HERE)
PEOPLE = os.path.join(GO, '..', 'scenes', 'store', 'assets', 'people.glb')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SAMPLES = 96; SIZE = 1024; OUT = os.path.join(GO, 'cards', 'made'); DO_FACES = False; DO_HANDS = False; KEEP = False; KEYS = []
i = 0
while i < len(argv):
    a = argv[i]
    if a == '--samples': SAMPLES = int(argv[i + 1]); i += 1
    elif a == '--size': SIZE = int(argv[i + 1]); i += 1
    elif a == '--out': OUT = os.path.abspath(argv[i + 1]); i += 1
    elif a == '--faces': DO_FACES = True
    elif a == '--hands': DO_HANDS = True
    elif a == '--keep-png': KEEP = True
    else: KEYS.append(a)
    i += 1
os.makedirs(OUT, exist_ok=True)
D = math.radians
CREAM = '#FFFBF2'      # 길잡이 카드의 종이 빛과 같다(go.css --paper)

# ───────────────────────── 작은 도구 (make_people.py 와 같은 꼴)
def srgb(hx):
    h = hx.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (1.0,)

def nrm(v):
    v = np.asarray(v, float); n = np.linalg.norm(v)
    return v / n if n > 1e-12 else v

def cr(P, sub):
    P = np.asarray(P, float); n = len(P)
    if sub <= 1 or n < 2: return P
    out = []
    for i in range(n - 1):
        p0 = P[max(i - 1, 0)]; p1 = P[i]; p2 = P[i + 1]; p3 = P[min(i + 2, n - 1)]
        for k in range(sub):
            t = k / sub
            out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-1])
    return np.array(out)

def merge(parts):
    Vs = []; Fs = []; o = 0
    for V, F in parts:
        V = np.asarray(V, float); Vs.append(V); Fs += [tuple(int(i) + o for i in f) for f in F]; o += len(V)
    return np.vstack(Vs), Fs

def mirror(part):
    V, F = part; V = np.array(V, float); V[:, 0] *= -1
    return V, [tuple(reversed(f)) for f in F]

def loft(keys, sub=4, seg=20, cap0=.5, cap1=.5, hint=(0, 1, 0), ncap=3):
    """keys: (x, y, z, ru, rv[, 모난 정도]) 줄을 이어 붙인 덩이. 단면은 초타원. u = hint × 진행, v = 진행 × u."""
    K = np.array([list(k) + [2.0] * (6 - len(k)) for k in keys], float)
    K = cr(K, sub); n = len(K); C = K[:, :3]
    fr = []
    for i in range(n):
        T = nrm(C[min(i + 1, n - 1)] - C[max(i - 1, 0)])
        u = nrm(np.cross(np.asarray(hint, float), T)); v = np.cross(T, u)
        fr.append((T, u, v))
    rings = []
    def addcap(i, capk, first):
        T, u, v = fr[i]; h = capk * min(K[i, 3], K[i, 4]); sg = -1 if first else 1; seq = []
        for k in range(1, ncap + 1):
            a = k / (ncap + 1) * math.pi / 2
            seq.append((C[i] + sg * T * h * math.sin(a), u, v, K[i, 3] * math.cos(a), K[i, 4] * math.cos(a), K[i, 5]))
        return seq, C[i] + sg * T * h
    pole0 = C[0]; pole1 = C[-1]
    if cap0 > 0:
        seq, pole0 = addcap(0, cap0, True); rings += seq[::-1]
    for i in range(n): rings.append((C[i], fr[i][1], fr[i][2], K[i, 3], K[i, 4], K[i, 5]))
    if cap1 > 0:
        seq, pole1 = addcap(n - 1, cap1, False); rings += seq
    ang = np.arange(seg) / seg * math.tau; co = np.cos(ang); si = np.sin(ang)
    V = [pole0]
    for c, u, v, ru, rv, e in rings:
        ce = np.sign(co) * np.abs(co) ** (2 / e); se = np.sign(si) * np.abs(si) ** (2 / e)
        V += list(c[None, :] + ru * ce[:, None] * u[None, :] + rv * se[:, None] * v[None, :])
    V.append(pole1)
    F = []; nr = len(rings)
    def idx(i, j): return 1 + i * seg + (j % seg)
    for j in range(seg): F.append((0, idx(0, j + 1), idx(0, j)))
    for i in range(nr - 1):
        for j in range(seg): F.append((idx(i, j), idx(i, j + 1), idx(i + 1, j + 1), idx(i + 1, j)))
    last = len(V) - 1
    for j in range(seg): F.append((last, idx(nr - 1, j), idx(nr - 1, j + 1)))
    return np.array(V), F

def ell(c, r, R=None, seg=16, rings=10):
    V = [(0, 0, 1)]
    for i in range(1, rings):
        p = math.pi * i / rings
        for j in range(seg):
            a = math.tau * j / seg; V.append((math.sin(p) * math.cos(a), math.sin(p) * math.sin(a), math.cos(p)))
    V.append((0, 0, -1)); V = np.array(V) * np.asarray(r, float)
    if R is not None: V = V @ np.asarray(R).T
    V = V + np.asarray(c, float)
    F = []
    def idx(i, j): return 1 + (i - 1) * seg + (j % seg)
    for j in range(seg): F.append((0, idx(1, j), idx(1, j + 1)))
    for i in range(1, rings - 1):
        for j in range(seg): F.append((idx(i, j), idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)))
    last = len(V) - 1
    for j in range(seg): F.append((last, idx(rings - 1, j + 1), idx(rings - 1, j)))
    return V, F

def RX(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def RY(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def RZ(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def RA(ax, a):
    x, y, z = nrm(ax); c, s = math.cos(a), math.sin(a); C = 1 - c
    return np.array([[c + x * x * C, x * y * C - z * s, x * z * C + y * s],
                     [y * x * C + z * s, c + y * y * C, y * z * C - x * s],
                     [z * x * C - y * s, z * y * C + x * s, c + z * z * C]])
def arc_rot(a, b):
    """a 를 b 로 보내는 가장 짧은 돌림."""
    a = nrm(a); b = nrm(b); ax = np.cross(a, b); s = np.linalg.norm(ax); c = float(a @ b)
    if s < 1e-9: return np.eye(3) if c > 0 else RA(nrm(np.cross(a, [0, 1, 0]) if abs(a[1]) < .9 else np.cross(a, [1, 0, 0])), math.pi)
    return RA(ax / s, math.atan2(s, c))

# ───────────────────────── 이미 있는 그림 카드의 도구(special/cards/tools/make_cards.py)를 그대로 가져다 쓴다: 모양 도구 · 재질 · 방석
MC = {'__name__': 'make_cards_lib'}
_src = open(os.path.join(GO, '..', 'cards', 'tools', 'make_cards.py'), encoding='utf-8').read().split('# ═════════════════════════ ' + '실행')[0]
_argv = sys.argv; sys.argv = ['x']; exec(compile(_src, 'make_cards.py', 'exec'), MC); sys.argv = _argv

# ───────────────────────── 장면 · 재질
SC = None
MATS = {}

def reset():
    global SC
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear(); MC['MAT'].clear(); MC['STACK'].clear()
    s = bpy.context.scene; SC = s
    s.render.engine = 'CYCLES'
    c = s.cycles; c.samples = SAMPLES; c.use_denoising = True; c.device = 'CPU'
    try: c.denoiser = 'OPENIMAGEDENOISE'
    except Exception as e: print('denoiser', e)
    c.max_bounces = 12; c.transmission_bounces = 12; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 6.0; c.caustics_reflective = False; c.caustics_refractive = False
    s.render.resolution_x = SIZE; s.render.resolution_y = SIZE; s.render.resolution_percentage = 100
    s.render.film_transparent = True
    for vt in ('Standard',):
        try: s.view_settings.view_transform = vt
        except Exception as e: print('view', e)
    try: s.view_settings.look = 'None'
    except Exception: pass
    return s

def mat(name, hx, rough=.6, metal=0.0, **k):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = srgb(hx); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for key, inp in (('trans', 'Transmission Weight'), ('ior', 'IOR'), ('coat', 'Coat Weight'), ('alpha', 'Alpha')):
        if key in k: b.inputs[inp].default_value = k[key]
    if 'emit' in k:
        b.inputs['Emission Color'].default_value = srgb(k['emit']); b.inputs['Emission Strength'].default_value = k.get('estr', 1.0)
    MATS[name] = m
    return m

def mesh_obj(name, part, material, smooth=True, parent=None):
    V, F = part
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(V).tolist(), [], [tuple(int(i) for i in f) for f in F]); me.update()
    me.materials.append(material if not isinstance(material, str) else MATS[material])
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons)); me.update()
    ob = bpy.data.objects.new(name, me); SC.collection.objects.link(ob)
    if parent is not None: ob.parent = parent
    return ob

def remesh(ob, voxel, smooth=2):
    m = ob.modifiers.new('rm', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.adaptivity = 0
    if smooth:
        m2 = ob.modifiers.new('sm', 'SMOOTH'); m2.factor = .5; m2.iterations = smooth
    apply_mods(ob)
    ob.data.polygons.foreach_set('use_smooth', [True] * len(ob.data.polygons)); ob.data.update()

def apply_mods(ob):
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); dg.update()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    old = ob.data; ob.modifiers.clear(); ob.data = me; bpy.data.meshes.remove(old)

def fix_normals(ob):
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(ob.data); bm.free(); ob.data.update()

# ───────────────────────── 사람 들이기
# 치수는 scenes/store/tools/make_people.py 의 것 그대로(얼굴 조각 · 손을 제자리에 다시 붙이려고)
PEOPLE_DIM = {
    'kid': dict(arm_deg=40, sh=(.112, .004, .890), ua=.172, fa=.158, hand=.108,
                H=dict(c=(0, -.004, 1.112), r=(.098, .106, .113)),
                face=dict(eye_z=-.017, eye_x=.036, eye_w=.0086, eye_h=.0118, lid=.72, brow_x=.037, brow_dz=.027, brow_w=.0125, brow_h=.0027, brow_rot=4, brow_arch=.002,
                          mouth_z=-.064, mouth_w=.015, mouth_h=.0028, smile=.0032)),
    'customer': dict(arm_deg=40, sh=(.172, .004, 1.330), ua=.28, fa=.25, hand=.178,
                H=dict(c=(0, -.004, 1.57), r=(.097, .108, .125)),
                face=dict(eye_z=-.008, eye_x=.035, eye_w=.0072, eye_h=.0088, lid=.62, brow_x=.036, brow_dz=.024, brow_w=.0145, brow_h=.0030, brow_rot=2, brow_arch=.0016,
                          mouth_z=-.078, mouth_w=.0155, mouth_h=.0026, smile=.0028)),
}
BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'shoulder.L', 'upperarm.L', 'forearm.L', 'hand.L', 'shoulder.R', 'upperarm.R', 'forearm.R', 'hand.R',
         'thigh.L', 'shin.L', 'foot.L', 'thigh.R', 'shin.R', 'foot.R']
PARENT = {'spine': 'hips', 'chest': 'spine', 'neck': 'chest', 'head': 'neck',
          'shoulder.L': 'chest', 'upperarm.L': 'shoulder.L', 'forearm.L': 'upperarm.L', 'hand.L': 'forearm.L',
          'shoulder.R': 'chest', 'upperarm.R': 'shoulder.R', 'forearm.R': 'upperarm.R', 'hand.R': 'forearm.R',
          'thigh.L': 'hips', 'shin.L': 'thigh.L', 'foot.L': 'shin.L', 'thigh.R': 'hips', 'shin.R': 'thigh.R', 'foot.R': 'shin.R'}

class Person:
    """people.glb 에서 한 사람을 들여, 얼굴 조각과 손을 떼어 낸 몸. 뼈대는 그대로."""
    def __init__(self, who='kid', colors=None, subdiv=1):
        self.who = who; self.dim = PEOPLE_DIM[who]
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.abspath(PEOPLE))
        new = [o for o in bpy.data.objects if o not in before]
        self.arm = next(o for o in new if o.type == 'ARMATURE' and o.name.split('.')[0] == who)
        self.mesh = next(o for o in new if o.type == 'MESH' and o.parent == self.arm)
        for o in new:
            if o not in (self.arm, self.mesh): bpy.data.objects.remove(o, do_unlink=True)
        self.arm.animation_data_clear()
        for pb in self.arm.pose.bones:
            pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = (1, 0, 0, 0); pb.location = (0, 0, 0); pb.scale = (1, 1, 1)
        self.R = {b.name: np.array(b.matrix_local.to_3x3()) for b in self.arm.data.bones}
        self.J = {b.name: np.array(b.head_local) for b in self.arm.data.bones}
        me = self.mesh.data
        self.m = {m.name.split('.')[0][len(who) + 1:]: m for m in me.materials}
        self.mi = {m.name.split('.')[0][len(who) + 1:]: i for i, m in enumerate(me.materials)}
        if colors:
            for k, hx in colors.items():
                b = next(n for n in self.m[k].node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = srgb(hx)
        # 얼굴 조각과 손을 뗀다
        gi = {g.name: g.index for g in self.mesh.vertex_groups}
        hand_v = set()
        for v in me.vertices:
            for g in v.groups:
                if g.group in (gi['hand.L'], gi['hand.R']) and g.weight > .99: hand_v.add(v.index)
        face_mi = {self.mi[k] for k in ('eye', 'shine', 'brow', 'mouth')}
        bm = bmesh.new(); bm.from_mesh(me)
        dead = [f for f in bm.faces if f.material_index in face_mi or (f.material_index == self.mi['skin'] and all(v.index in hand_v for v in f.verts))]
        # 카드의 아이는 가방을 벗고 있다(허리 위로 자르면 가방끈이 끊긴 띠처럼 보여서)
        bag_mi = {self.mi[k] for k in ('bag', 'bagtrim') if k in self.mi}
        dead += [f for f in bm.faces if f.material_index in bag_mi]
        dead = list(set(dead))
        bmesh.ops.delete(bm, geom=dead, context='FACES')
        loose = [v for v in bm.verts if not v.link_faces]
        bmesh.ops.delete(bm, geom=loose, context='VERTS')
        bm.to_mesh(me); bm.free(); me.update()
        if subdiv:
            arm_mod = [m for m in self.mesh.modifiers if m.type == 'ARMATURE']
            for m in arm_mod: self.mesh.modifiers.remove(m)
            sd = self.mesh.modifiers.new('sd', 'SUBSURF'); sd.levels = subdiv; sd.render_levels = subdiv
            apply_mods(self.mesh)
            m = self.mesh.modifiers.new('Armature', 'ARMATURE'); m.object = self.arm
            me = self.mesh.data
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update()
        # 머리 겉(살빛 · 목 위) — 얼굴 조각을 붙일 곳
        V = [v.co.copy() for v in me.vertices]; F = []
        zmin = self.dim['H']['c'][2] - self.dim['H']['r'][2] * 1.05
        for p in me.polygons:
            if p.material_index == self.mi['skin'] and all(V[i].z > zmin for i in p.vertices): F.append(tuple(p.vertices))
        self.head_bvh = BVHTree.FromPolygons(V, F)
        self.pose = {}; self.loc = np.zeros(3); self.extra = []
        self.G = {b: np.eye(3) for b in BONES}; self.P = dict(self.J)

    # ── 붙이는 조각: 쉬는 자세 좌표로 만든 그물을 뼈 하나에 통째로 묶는다
    def attach(self, name, part, material, bone, smooth=True):
        ob = mesh_obj(self.who + '_' + name, part, material, smooth)
        g = ob.vertex_groups.new(name=bone); g.add(list(range(len(ob.data.vertices))), 1.0, 'REPLACE')
        ob.parent = self.arm; m = ob.modifiers.new('Armature', 'ARMATURE'); m.object = self.arm
        self.extra.append(ob)
        return ob

    # ── 자세: bone → 부모 틀에서의 돌림(쉬는 자세 축으로 적는다. make_people.py 의 움직임과 같은 약속)
    def set(self, **rot):
        for k, v in rot.items(): self.pose[k.replace('_', '.')] = np.asarray(v, float)
        self.fk()
    def fk(self):
        for b in BONES:
            L = self.pose.get(b, np.eye(3))
            if b == 'hips': self.G[b] = L; self.P[b] = self.J[b] + self.loc
            else:
                p = PARENT[b]; self.G[b] = self.G[p] @ L; self.P[b] = self.P[p] + self.G[p] @ (self.J[b] - self.J[p])
    def point(self, bone, rest_pt):
        """쉬는 자세의 한 점이 지금 자세에서 있는 곳(그 뼈에 통째로 묶인 점)."""
        return self.P[bone] + self.G[bone] @ (np.asarray(rest_pt, float) - self.J[bone])
    def rest_arm_dir(self, side):
        a = D(self.dim['arm_deg']); sx = 1 if side == 'L' else -1
        return np.array([sx * math.cos(a), 0, -math.sin(a)])
    def hand_frame0(self, side):
        a = D(self.dim['arm_deg']); sx = 1 if side == 'L' else -1
        return np.array([sx * math.cos(a), 0, -math.sin(a)]), np.array([0, 1., 0]), np.array([sx * math.sin(a), 0, math.cos(a)])   # 손가락 쪽 · 새끼 쪽 · 손등 쪽
    def reach(self, side, wrist, pole=(0, 0, -1), fingers=None, palm=None, shrug=0.0, hbend=None):
        """손목을 wrist 에 둔다. pole = 팔꿈치가 향하는 쪽. fingers · palm = 손가락이 가리키는 쪽 · 손바닥이 보는 쪽(세계 좌표).
           fingers 를 주지 않으면 손은 아래팔을 그대로 잇는다."""
        S = side; sx = 1 if S == 'L' else -1
        if shrug: self.pose['shoulder.' + S] = RY(-sx * D(shrug))
        self.fk()
        a = self.rest_arm_dir(S); ps = self.P['upperarm.' + S]; Gp = self.G['shoulder.' + S]
        ua = np.linalg.norm(self.J['forearm.' + S] - self.J['upperarm.' + S]); fa = np.linalg.norm(self.J['hand.' + S] - self.J['forearm.' + S])
        w = np.asarray(wrist, float); v = w - ps; d = np.linalg.norm(v)
        d = max(min(d, (ua + fa) * .999), abs(ua - fa) * 1.02 + 1e-4); n = nrm(v); w = ps + n * d
        x = (ua * ua - fa * fa + d * d) / (2 * d); h = math.sqrt(max(ua * ua - x * x, 0))
        pl = np.asarray(pole, float); pl = pl - n * float(pl @ n); pl = nrm(pl) if np.linalg.norm(pl) > 1e-6 else nrm(np.cross(n, [1, 0, 0]))
        e = ps + n * x + pl * h
        Gu = arc_rot(Gp @ a, e - ps) @ Gp
        Gf = arc_rot(Gu @ a, w - e) @ Gu
        self.pose['upperarm.' + S] = Gp.T @ Gu; self.pose['forearm.' + S] = Gu.T @ Gf
        ex0, ey0, ez0 = self.hand_frame0(S); R0 = np.stack([ex0, ey0, ez0], axis=1)
        if fingers is None:
            Gh = Gf
            if palm is not None:      # 아래팔 축으로만 돌려 손바닥을 palm 쪽으로
                f = nrm(w - e); pn = np.asarray(palm, float); pn = nrm(pn - f * float(pn @ f)); back = -pn
                ey = np.cross(back, f) * sx; Gh = np.stack([f, ey, back], axis=1) @ R0.T
        else:
            f = nrm(fingers); pn = np.asarray(palm if palm is not None else (0, 0, -1), float); pn = nrm(pn - f * float(pn @ f)); back = -pn
            ey = np.cross(back, f) * sx; Gh = np.stack([f, ey, back], axis=1) @ R0.T
        self.pose['hand.' + S] = Gf.T @ Gh
        self.fk()
        return e
    def palm_to(self, side, pos, fingers, palm, pole=None, **kw):
        """손바닥 한가운데를 pos 에 둔다."""
        sx = 1 if side == 'L' else -1; f = nrm(fingers)
        return self.reach(side, np.asarray(pos, float) - f * self.dim['hand'] * getattr(self, 'hs', 1.0) * .53, pole=pole if pole is not None else (sx * .7, .25, -1), fingers=fingers, palm=palm, **kw)
    def hang(self, side, out=11, fwd=2, flex=11):
        """팔을 편히 내린다."""
        sx = 1 if side == 'L' else -1; ps = None
        self.fk(); ps = self.P['upperarm.' + side]
        ua = np.linalg.norm(self.J['forearm.' + side] - self.J['upperarm.' + side]); fa = np.linalg.norm(self.J['hand.' + side] - self.J['forearm.' + side])
        du = np.array([sx * math.sin(D(out)), -math.sin(D(fwd)), -math.cos(D(out))]); df = nrm(du + np.array([0, -math.sin(D(flex)), 0]))
        w = ps + nrm(du) * ua + df * fa
        self.reach(side, w, pole=(sx * .3, 1, 0), palm=(-sx, 0, 0))
    def apply(self):
        self.fk()
        for b in BONES:
            pb = self.arm.pose.bones[b]; L = self.pose.get(b); R = self.R[b]
            B = np.eye(3) if L is None else R.T @ L @ R
            pb.rotation_quaternion = Matrix(B.tolist()).to_quaternion()
        self.arm.pose.bones['hips'].location = Vector((self.R['hips'].T @ self.loc).tolist())
        bpy.context.view_layer.update()

    # ── 손 조각 넷(편 손바닥 · 주먹 · 엄지 세운 손 · 가리키는 손). 손가락 다섯.
    def hands(self, L='open', R='open', scale=1.2):
        """scale: 몸짓이 작은 카드에서도 읽히게 손을 조금 키운다."""
        self.hs = scale
        for side, kind in (('L', L), ('R', R)):
            if kind is None: continue
            part = hand_part(self.dim['hand'] * scale, kind)
            a = D(self.dim['arm_deg']); ex = np.array([math.cos(a), 0, -math.sin(a)]); ey = np.array([0, 1., 0]); ez = np.array([math.sin(a), 0, math.cos(a)])
            Rm = np.stack([ex, ey, ez], axis=1); wrist = np.array(self.dim['sh'], float) + ex * (self.dim['ua'] + self.dim['fa'])
            V, F = part; part = (V @ Rm.T + wrist, F)
            if side == 'R': part = mirror(part)
            ob = self.attach('hand' + side, part, self.m['skin'], 'hand.' + side)
            remesh(ob, self.dim['hand'] * scale * .014, smooth=2)
            g = ob.vertex_groups.get('hand.' + side) or ob.vertex_groups.new(name='hand.' + side)
            g.add(list(range(len(ob.data.vertices))), 1.0, 'REPLACE')
            m = ob.modifiers.new('Armature', 'ARMATURE'); m.object = self.arm

    # ── 얼굴: 머리 겉에 얹는 얇은 조각들
    def _proj(self, x, z, lift):
        H = self.dim['H']
        hit = self.head_bvh.ray_cast(Vector((x, -2., z)), Vector((0, 1, 0)))
        loc = np.array(hit[0]) if hit[0] is not None else np.array([x, H['c'][1] - H['r'][1], z])
        q = loc - np.array(H['c']); rx, ry, rz = H['r']; n = nrm([q[0] / rx ** 2, q[1] / ry ** 2, q[2] / rz ** 2])
        return loc + n * lift
    def patch(self, name, pts, material, lift=.0016, rings=3, bulge=.0008, center=None):
        """닫힌 테두리(pts: (x, z) 줄)를 채운 조각. 가운데에서 부채꼴로 채우므로 테두리는 가운데에서 다 보여야 한다."""
        pts = np.asarray(pts, float); c = pts.mean(0) if center is None else np.asarray(center, float); n = len(pts)
        V = [self._proj(c[0], c[1], lift + bulge)]
        for r in range(1, rings + 1):
            t = r / rings
            for p in pts:
                q = c + (p - c) * t; V.append(self._proj(q[0], q[1], lift + bulge * (1 - t * t) - (.0006 if r == rings else 0) * 0))
        F = []
        def idx(r, j): return 1 + (r - 1) * n + (j % n)
        for j in range(n): F.append((0, idx(1, j), idx(1, j + 1)))
        for r in range(1, rings):
            for j in range(n): F.append((idx(r, j), idx(r + 1, j), idx(r + 1, j + 1), idx(r, j + 1)))
        ob = self.attach(name, (np.array(V), F), material, 'head'); fix_face(ob); return ob
    def stroke(self, name, pts, width, material, lift=.0016, taper=.55, sub=5):
        """줄(pts: (x, z))을 따라가는 도톰한 선. 끝은 둥글게 가늘어진다."""
        P = cr(np.asarray(pts, float), sub); n = len(P); hw = width / 2
        Vc = []; rows = []
        for i in range(n):
            T = nrm(P[min(i + 1, n - 1)] - P[max(i - 1, 0)]); N = np.array([-T[1], T[0]])
            t = i / (n - 1); k = 1 - (1 - taper) * (abs(2 * t - 1) ** 3)
            rows.append((P[i] + N * hw * k, P[i], P[i] - N * hw * k))
        T0 = nrm(P[0] - P[1]); T1 = nrm(P[-1] - P[-2])
        V = []; F = []
        for a, m, b in rows:
            V += [self._proj(a[0], a[1], lift), self._proj(m[0], m[1], lift + width * .12), self._proj(b[0], b[1], lift)]
        for i in range(n - 1):
            o = i * 3
            F += [(o, o + 3, o + 4, o + 1), (o + 1, o + 4, o + 5, o + 2)]
        # 둥근 끝
        for end, (P0, T, o) in enumerate(((P[0], T0, 0), (P[-1], T1, (n - 1) * 3))):
            tip = P0 + T * hw * taper * .9; V.append(self._proj(tip[0], tip[1], lift)); k = len(V) - 1
            F += [(o, o + 1, k), (o + 1, o + 2, k)] if end == 0 else [(o + 1, o, k), (o + 2, o + 1, k)]
        ob = self.attach(name, (np.array(V), F), material, 'head'); fix_face(ob); return ob


def fix_face(ob):
    """얼굴 조각의 면이 모두 앞(−Y)을 보게."""
    me = ob.data
    bm = bmesh.new(); bm.from_mesh(me)
    for f in bm.faces:
        if f.normal.y > 0: f.normal_flip()
    bm.to_mesh(me); bm.free(); me.update()

def oval(cx, cz, hw, hh, n=20, e=2.0, top=1.0, bot=1.0, rot=0.0):
    pts = []
    for j in range(n):
        a = math.tau * j / n; c = math.cos(a); s = math.sin(a)
        u = hw * math.copysign(abs(c) ** (2 / e), c); w = hh * math.copysign(abs(s) ** (2 / e), s); w *= top if w > 0 else bot
        pts.append((cx + u * math.cos(rot) - w * math.sin(rot), cz + u * math.sin(rot) + w * math.cos(rot)))
    return pts

# ───────────────────────── 손 (왼손. 손목이 원점 · +x 손가락 쪽 · +z 손등 · −y 엄지 쪽)
FINGERS = (('index', -.190, .84, .078), ('middle', -.064, .92, .080), ('ring', .064, .87, .077), ('little', .186, .75, .068))
HAND_KINDS = {
    #          네 손가락 굽힘(뿌리 · 가운데 · 끝)                 벌림   엄지(벌림 · 앞으로 · 굽힘)
    'open':  dict(curl={f: (4, 6, 4) for f in ('index', 'middle', 'ring', 'little')}, splay=10, thumb=(36, 10, 8)),
    'flat':  dict(curl={f: (2, 3, 2) for f in ('index', 'middle', 'ring', 'little')}, splay=2.5, thumb=(22, 8, 6)),
    'cup':   dict(curl={f: (22, 26, 18) for f in ('index', 'middle', 'ring', 'little')}, splay=3, thumb=(34, 30, 14)),
    'fist':  dict(curl={f: (84, 100, 62) for f in ('index', 'middle', 'ring', 'little')}, splay=0, thumb=(30, 62, 58)),
    'thumb': dict(curl={f: (84, 100, 62) for f in ('index', 'middle', 'ring', 'little')}, splay=0, thumb=(78, 0, 0)),
    'point': dict(curl={'index': (0, 2, 2), 'middle': (84, 100, 62), 'ring': (84, 100, 62), 'little': (84, 100, 62)}, splay=0, thumb=(26, 66, 60)),
    'grip':  dict(curl={f: (52, 62, 40) for f in ('index', 'middle', 'ring', 'little')}, splay=2, thumb=(40, 44, 30)),
}

def hand_part(L, kind='open'):
    K = HAND_KINDS[kind]; P = []; hz = (0, 0, 1)
    # 손바닥(make_people.py 의 손과 같은 덩이)
    P.append(loft([(-.16 * L, 0, 0, .19 * L, .135 * L, 2.4), (.12 * L, -.005 * L, 0, .265 * L, .145 * L, 2.6),
                   (.36 * L, 0, -.005 * L, .285 * L, .135 * L, 2.8), (.47 * L, 0, -.008 * L, .275 * L, .115 * L, 2.8)],
                  sub=3, seg=20, cap0=.4, cap1=.5, hint=hz))
    for name, y, ln, r in FINGERS:
        c1, c2, c3 = (D(v) for v in K['curl'][name]); sp = D(K['splay']) * (y / .185)
        base = np.array([.44 * L, y * L, -.012 * L]); Lf = (ln - .44) * L
        seg = (Lf * .44, Lf * .31, Lf * .25)
        Rz = RZ(sp)
        pts = [base - Rz @ np.array([.05 * L, 0, 0]), base]; ang = 0.0; p = base.copy()
        for s, c in zip(seg, (c1, c2, c3)):
            ang += c; d = Rz @ np.array([math.cos(ang), 0, -math.sin(ang)])
            p = p + d * s * .5; pts.append(p.copy()); p = p + d * s * .5; pts.append(p.copy())
        rr = [r * L * k for k in (1.0, 1.02, 1.0, .99, .98, .96, .93, .88)]
        hint = Rz @ np.array([0, 1., 0])
        keys = [(q[0], q[1], q[2], rr[i], rr[i] * .96) for i, q in enumerate(pts)]
        P.append(loft(keys, sub=3, seg=12, cap0=.3, cap1=1.0, hint=tuple(-hint)))
    # 엄지: 벌림(손바닥 면에서 −y 쪽으로) · 앞으로(손바닥 쪽으로 나옴) · 끝마디 굽힘
    ab, fw, cu = (D(v) for v in K['thumb'])
    base = np.array([.13 * L, -.20 * L, -.03 * L])
    d1 = RA((1, 0, 0), -fw * .0) @ np.array([math.cos(ab), -math.sin(ab), 0])
    d1 = nrm(d1 + np.array([0, 0, -math.sin(fw)]) * 1.0)
    side = nrm(np.cross(d1, [0, 0, 1]))
    p1 = base + d1 * .24 * L
    d2 = nrm(RA(side, -cu * .5) @ d1) if kind not in ('fist', 'point', 'grip') else nrm(RA((1, 0, 0), 0) @ (d1 * math.cos(cu) + np.array([0, 1, 0]) * math.sin(cu)))
    p2 = p1 + d2 * .19 * L
    d3 = nrm(RA(side, -cu) @ d1) if kind not in ('fist', 'point', 'grip') else nrm(d2 * math.cos(cu * .6) + np.array([0, 1, 0]) * math.sin(cu * .6))
    p3 = p2 + d3 * .15 * L
    keys = [(base[0] - d1[0] * .06 * L, base[1] - d1[1] * .06 * L, base[2], .105 * L, .095 * L), (base[0], base[1], base[2], .10 * L, .092 * L),
            (p1[0], p1[1], p1[2], .092 * L, .086 * L), (p2[0], p2[1], p2[2], .088 * L, .082 * L), (p3[0], p3[1], p3[2], .080 * L, .074 * L)]
    if kind == 'thumb': keys = [(base[0] + (k[0] - base[0]) * .62, base[1] + (k[1] - base[1]) * .62, k[2], k[3] * 1.12, k[4] * 1.12) for k in keys]
    P.append(loft(keys, sub=3, seg=12, cap0=.4, cap1=1.0, hint=hz))
    V, F = merge(P); V[:, 0] += .17 * L          # 소매 끝에 손바닥이 걸리지 않게 조금 내밀고, 가는 손목으로 잇는다
    return merge([(V, F), loft([(-.12 * L, 0, 0, .15 * L, .115 * L, 2.3), (.04 * L, 0, 0, .165 * L, .12 * L, 2.3), (.17 * L, 0, 0, .19 * L, .13 * L, 2.4)], sub=2, seg=16, cap0=.6, cap1=.3, hint=hz)])

# ───────────────────────── 표정 열 가지
INK = '#231A17'
def face_mats(p):
    mat('f_eye', INK, .3); mat('f_shine', '#FFFFFF', .25); mat('f_brow', '#33241D', .6); mat('f_mouth', '#B8695D', .6)
    mat('f_in', '#7A3530', .7); mat('f_tongue', '#E58E88', .6); mat('f_blush', '#F2A39A', .8); mat('f_tear', '#8FD0F2', .15, coat=.6); mat('f_lid', '#D9A98A', .6); mat('f_plaster', '#EDC79E', .75); mat('f_pad', '#F8E9D2', .8)

#        눈: kind · 크기 · 위아래 옮김 · 눈빛 자리        눈썹: 높이 · 기울기(+ 안쪽이 올라감) · 굽음 · 굵기       입: kind · 너비 · 굽음/높이
FACES = {
    '편안':     dict(eye=('open', 1.0, 0, 0),      brow=(0.0, -4, .0020, 1.0),   mouth=('line', 1.0, .0034)),
    '웃음':     dict(eye=('open', 1.0, 0, 0, .78), brow=(.003, -2, .0032, 1.0),  mouth=('line', 1.35, .0078)),
    '활짝':     dict(eye=('arc', 1.25, 1, 0),         brow=(.005, -3, .0036, 1.0),  mouth=('grin', 1.5, .0125)),
    '부탁':     dict(eye=('open', 1.22, .001, 1),   brow=(.005, 17, .0012, 1.0),  mouth=('o', .52, .0038)),
    '단호':     dict(eye=('open', 1.0, 0, 0, .86),  brow=(-.0055, 0, 0, 1.25),    mouth=('line', .95, 0)),
    '찡그림':   dict(eye=('wince', 1.25, 0),        brow=(-.0035, 16, 0, 1.15),   mouth=('line', 1.05, -.0048)),
    '커진 눈':  dict(eye=('open', 1.34, .001, 0),   brow=(.0095, 3, .0038, 1.0),  mouth=('o', .42, .0036)),
    '찌푸림':   dict(eye=('open', 1.0, -.001, 0, .58), brow=(-.0068, -22, 0, 1.4), mouth=('line', .9, -.0040)),
    '처짐':     dict(eye=('down', 1.0, -.002, -1),  brow=(.0010, 20, .0008, 1.0), mouth=('line', .95, -.0044)),
    '반쯤 감음': dict(eye=('half', 1.1, 0, 0),      brow=(.0015, 2, .0024, 1.0),  mouth=('yawn', .62, .0125)),
    '더움':     dict(eye=('half', 1.05, 0, 0),      brow=(.0030, 14, .0010, 1.0), mouth=('o', .56, .0050)),
    '눈부심':   dict(eye=('open', 1.0, 0, 0, .34),  brow=(-.0048, 4, 0, 1.15),   mouth=('line', .95, -.0030)),
    '겁':       dict(eye=('open', 1.30, .001, 0),   brow=(.0075, 26, .0004, 1.0), mouth=('o', .78, .0070)),
    '추움':     dict(eye=('wince', 1.2, 0, 0),      brow=(.0015, 19, .0006, 1.0), mouth=('teeth', 1.05, .0052)),
    '감음':     dict(eye=('arc', 1.2, -1, 0),         brow=(.0010, 3, .0020, 1.0),  mouth=('line', .8, .0022)),
}

def face(p, name='편안', blush=False, tear=False, sweat=False, mouth=None, look=(0, 0)):
    """표정 하나를 얼굴에 얹는다. look = 눈동자가 보는 쪽(−1…1)."""
    face_mats(p); f = p.dim['face']; H = p.dim['H']; c = H['c']; F = dict(FACES[name])
    if mouth: F['mouth'] = mouth
    ez = c[2] + f['eye_z']; ew, eh = f['eye_w'], f['eye_h']
    E = tuple(F['eye']) + (0, 0, 0)[:max(0, 4 - len(F['eye']))]; kind, sc, dz, sh = E[:4]; lid = E[4] if len(E) > 4 else 1.0
    for sgn in (1, -1):
        ex = sgn * f['eye_x'] + look[0] * .0016; z0 = ez + dz + look[1] * .0016
        if kind in ('open', 'down', 'half'):
            top = f['lid'] * lid; bot = 1.0
            if kind == 'half': top = .12; bot = .9
            if kind == 'down': top = .40
            p.patch('eye', oval(ex, z0, ew * sc, eh * sc, top=top, bot=bot), 'f_eye', lift=.0012, bulge=.0012)
            if kind == 'open':
                sx = ex + ew * sc * .28; sz = z0 + eh * sc * top * (.38 if sh >= 0 else -.1) + (.0012 if sh > 0 else 0)
                p.patch('shine', oval(sx, sz, ew * sc * .30, ew * sc * .30, n=10), 'f_shine', lift=.0030, rings=2, bulge=.0004)
                if sc > 1.15: p.patch('shine', oval(ex - ew * sc * .30, z0 - eh * sc * .34, ew * sc * .15, ew * sc * .15, n=8), 'f_shine', lift=.0030, rings=1, bulge=.0003)
            if kind == 'down':
                p.patch('shine', oval(ex + ew * .25, z0 - eh * .30, ew * .24, ew * .24, n=10), 'f_shine', lift=.0030, rings=2, bulge=.0004)
            if kind in ('half', 'down'):   # 눈꺼풀 줄
                zt = z0 + eh * sc * top
                p.stroke('lid', [(ex - ew * sc * 1.25, zt - .0006), (ex, zt + .0006), (ex + ew * sc * 1.25, zt - .0006)], .0026, 'f_eye', lift=.0026)
        elif kind == 'arc':           # 감은 눈: sh=1 웃는 초승달(∩) · sh=−1 편히 감음(∪)
            w = ew * sc * 1.45; b = eh * .50 * dz_sign(dz); z0 -= dz
            p.stroke('eye', [(ex - w, z0 - b), (ex - w * .5, z0 + b * .45), (ex, z0 + b * .75), (ex + w * .5, z0 + b * .45), (ex + w, z0 - b)], .0042, 'f_eye', lift=.0018)
        elif kind == 'wince':         # 꼭 감음: 안쪽이 낮은 빗금 둘(＞ ＜)
            w = ew * sc * 1.35
            p.stroke('eye', [(ex + sgn * w, z0 + eh * .55), (ex - sgn * w * .9, z0 - eh * .05), (ex + sgn * w, z0 - eh * .62)], .0040, 'f_eye', lift=.0018, sub=2)
        # 눈썹
        bdz, rot, arch, thick = F['brow']
        bx = sgn * f['brow_x']; bz = ez + f['brow_dz'] + bdz; bw = f['brow_w'] * 1.08; a = D(rot)
        pts = []
        for t in (-1, -.5, 0, .5, 1):          # t = −1 안쪽 … 1 바깥쪽
            u = t * bw; w = arch * (1 - t * t) + (-t) * bw * math.tan(a)
            pts.append((bx + sgn * u, bz + w))
        p.stroke('brow', pts, f['brow_h'] * 2 * 1.25 * thick, 'f_brow', lift=.0020, taper=.7)
    # 입
    mk, mw, mb = F['mouth']; mz = c[2] + f['mouth_z']; w = f['mouth_w'] * mw
    if mk == 'line':
        p.stroke('mouth', [(-w, mz + mb), (-w * .5, mz + mb * .25), (0, mz), (w * .5, mz + mb * .25), (w, mz + mb)], f['mouth_h'] * 2 * 1.2, 'f_mouth', lift=.0016)
    elif mk == 'grin':      # 벌어져 웃는 입(위는 곧고 아래는 둥근 꼴) + 혀
        top = mz + mb * .30; pts = [(-w, top), (-w * .5, top - .0006), (0, top - .001), (w * .5, top - .0006), (w, top)]
        for k in range(1, 12):
            a = math.pi * k / 12; pts.append((w * math.cos(a) * .98, top - mb * math.sin(a) ** .8))
        p.patch('mouth', pts, 'f_in', lift=.0012, bulge=.0006, center=(0, top - mb * .4))
        p.patch('tongue', oval(0, top - mb * .70, w * .55, mb * .24, n=14), 'f_tongue', lift=.0022, rings=2, bulge=.0004)
    elif mk == 'teeth':     # 이를 맞물고 떠는 입
        p.patch('mouth', oval(0, mz - .001, w, mb, n=24, e=3.6), 'f_in', lift=.0012, bulge=.0005)
        p.patch('teeth', oval(0, mz - .001, w * .84, mb * .66, n=24, e=3.6), 'f_shine', lift=.0020, rings=2, bulge=.0003)
        p.stroke('bite', [(-w * .82, mz - .001), (0, mz - .001), (w * .82, mz - .001)], .0012, 'f_in', lift=.0027, sub=2)
    elif mk == 'o':
        p.patch('mouth', oval(0, mz - .001, w, mb, n=16), 'f_in', lift=.0012, bulge=.0008)
    elif mk == 'yawn':
        p.patch('mouth', oval(0, mz - .004, w, mb, n=20, top=.85), 'f_in', lift=.0012, bulge=.0008)
        p.patch('tongue', oval(0, mz - .004 - mb * .55, w * .62, mb * .30, n=14), 'f_tongue', lift=.0022, rings=2, bulge=.0004)
    if blush:
        for sgn in (1, -1): p.patch('blush', oval(sgn * (f['eye_x'] + .020), ez - .026, .0125, .0085, n=16), 'f_blush', lift=.0009, bulge=.0003)
    if tear:
        x = -f['eye_x'] - .004; z = ez - eh - .012
        pt = p._proj(x, z, .0035)
        p.attach('tear', loft([(pt[0], pt[1], pt[2] + .012, .0012, .0012), (pt[0], pt[1], pt[2] + .004, .0050, .0045), (pt[0], pt[1], pt[2] - .0015, .0062, .0052)], sub=4, seg=14, cap0=.8, cap1=1.0, hint=(0, 1, 0)), 'f_tear', 'head')
    if sweat:
        for (x, z, s) in ((f['eye_x'] + .036, ez + .030, 1.25), (-f['eye_x'] - .042, ez + .012, 1.0), (f['eye_x'] + .046, ez - .012, .85)):
            pt = p._proj(x, z, .004 * s)
            p.attach('sweat', loft([(pt[0], pt[1], pt[2] + .013 * s, .0012 * s, .0012 * s), (pt[0], pt[1], pt[2] + .004 * s, .0054 * s, .0046 * s), (pt[0], pt[1], pt[2] - .002 * s, .0066 * s, .0054 * s)], sub=4, seg=14, cap0=.8, cap1=1.0, hint=(0, 1, 0)), 'f_tear', 'head')

def dz_sign(v): return 1 if v >= 0 else -1

# ───────────────────────── 무대 · 카메라 · 빛 (make_cards.py 의 shoot 와 같은 빛 셋)
LENS = 70.0
def light(kind, loc, target, power, size=1.0, color=(1, 1, 1)):
    l = bpy.data.lights.new('l', kind); l.energy = power; l.color = color
    if kind == 'AREA': l.shape = 'DISK'; l.size = size
    o = bpy.data.objects.new('l', l); SC.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def world(strength=.55):
    w = bpy.data.worlds.new('w'); SC.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sep.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position = 0.35; e[0].color = (0.80, 0.75, 0.66, 1); e[1].position = 0.62; e[1].color = (1.0, 0.98, 0.95, 1)
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; mr.inputs['From Max'].default_value = 1
    nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], r.inputs['Fac'])
    b1 = nt.nodes.new('ShaderNodeBackground'); b1.inputs['Strength'].default_value = strength; nt.links.new(r.outputs['Color'], b1.inputs['Color'])
    nt.links.new(b1.outputs['Background'], out.inputs['Surface'])

def shoot(target, frame, el=4.0, az=0.0, ground=True, key=1.0, fill=1.0, exposure=0.0):
    """target 을 한가운데에 두고 세로 frame(m)이 꽉 차게 찍는다. 바닥은 그림자만 받는다."""
    t = Vector(target); S = frame * .62; d = frame * LENS / 36.0; a, e = D(az), D(el)
    cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); SC.collection.objects.link(co); SC.camera = co
    co.location = t + d * Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
    cam.lens = LENS; cam.sensor_width = 36; cam.clip_start = 0.05; cam.clip_end = 200; cam.dof.use_dof = False
    light('AREA', t + S * Vector((-3.0, -3.6, 4.4)), t, 700 * key * S * S, 3.4 * S, (1.0, 0.975, 0.94))
    light('AREA', t + S * Vector((4.2, -3.6, 1.2)), t, 330 * fill * S * S, 4.5 * S, (0.93, 0.96, 1.0))
    light('AREA', t + S * Vector((1.6, 1.6, 4.6)), t, 200 * key * S * S, 2.0 * S, (1.0, 0.97, 0.92))
    world()
    if ground:
        me = bpy.data.meshes.new('ground'); g = 40.0
        me.from_pydata([(-g, -g, 0), (g, -g, 0), (g, g, 0), (-g, g, 0)], [], [(0, 1, 2, 3)]); me.update()
        me.materials.append(mat('ground', CREAM, .95))
        go = bpy.data.objects.new('ground', me); SC.collection.objects.link(go); go.is_shadow_catcher = True
    SC.view_settings.exposure = -0.8 + exposure

def _png(path, samples=None, ground=True):
    im = SC.render.image_settings
    try: im.media_type = 'IMAGE'
    except Exception: pass
    im.file_format = 'PNG'; im.color_mode = 'RGBA'; im.color_depth = '8'
    g = bpy.data.objects.get('ground')
    if g: g.hide_render = not ground
    keep = (SC.cycles.samples, SC.cycles.use_denoising)
    if samples: SC.cycles.samples = samples; SC.cycles.use_denoising = False
    SC.render.filepath = path; bpy.ops.render.render(write_still=True)
    SC.cycles.samples, SC.cycles.use_denoising = keep
    from PIL import Image
    a = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32) / 255
    os.remove(path)
    return a

def render(name, shadow=.5, save=True):
    """찍어서 크림 바탕에 얹는다. 바닥의 그림자는 옅게(shadow). 열쇠 그림은 512 webp 로 줄인다."""
    from PIL import Image
    a = _png(os.path.join(OUT, name + '_raw.png'))
    bg = np.array([int(CREAM[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
    al = a[..., 3:4]; rgb = a[..., :3]
    if bpy.data.objects.get('ground'):
        ao = _png(os.path.join(OUT, name + '_mask.png'), samples=12, ground=False)[..., 3:4]      # 사람 · 물건만의 자리
        sh = np.clip(al - ao, 0, 1); out = rgb * al + bg * (1 - np.minimum(ao, al) - sh * shadow)
    else: out = rgb * al + bg * (1 - al)
    img = Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8))
    if not save: return img
    if name.startswith('_'): img.save(os.path.join(OUT, name + '.jpg'), quality=90)
    else:
        img.resize((512, 512), Image.LANCZOS).save(os.path.join(OUT, name + '.webp'), quality=88, method=6)
        if KEEP: img.save(os.path.join(OUT, name + '_1024.png'))
    print('WROTE', name)
    return img

# ───────────────────────── 표정 판 · 손 판 (관문 1)
def kid(face_name='편안', hands=('open', 'open'), **fk):
    p = Person('kid'); face(p, face_name, **fk); p.hands(*hands); p.hang('L'); p.hang('R')
    return p

def make_faces():
    from PIL import Image
    global SIZE
    names = ['편안', '웃음', '활짝', '부탁', '단호', '찡그림', '커진 눈', '찌푸림', '처짐', '반쯤 감음']
    tiles = []
    for n in names:
        reset(); SC.render.resolution_x = SC.render.resolution_y = 420
        p = kid(n); p.apply()
        shoot((0, 0, 1.105), .34, el=2, ground=False)
        tiles.append(render('_face_' + n, save=False))
    W = 420; sheet = Image.new('RGB', (W * 5 + 6 * 12, W * 2 + 3 * 12), (244, 241, 234))
    for k, t in enumerate(tiles): sheet.paste(t, (12 + (k % 5) * (W + 12), 12 + (k // 5) * (W + 12)))
    sheet.save(os.path.join(OUT, '_faces.jpg'), quality=90); print('WROTE _faces.jpg')

def make_hands():
    from PIL import Image
    tiles = []
    for kind in ('open', 'fist', 'thumb', 'point'):
        reset(); SC.render.resolution_x = SC.render.resolution_y = 420
        p = Person('kid'); face(p, '편안'); p.hands(kind, kind)
        w = (.19, -.17, .87)
        if kind == 'open': p.reach('L', w, pole=(.6, .3, -1), fingers=(0, 0, 1), palm=(0, -1, 0))
        elif kind == 'fist': p.reach('L', w, pole=(.6, .3, -1), fingers=(0, -.3, 1), palm=(1, -1, 0))
        elif kind == 'thumb': p.reach('L', (.17, -.24, .88), pole=(.6, .3, -1), fingers=(-.45, -1, .05), palm=(-1, -.2, 0))
        else: p.reach('L', w, pole=(.6, .3, -1), fingers=(.15, -.1, 1), palm=(1, -1, 0))
        p.hang('R'); p.apply()
        shoot((.17, -.19, .925), .30, el=3, ground=False)
        tiles.append(render('_hand_' + kind, save=False))
    W = 420; sheet = Image.new('RGB', (W * 4 + 5 * 12, W + 24), (244, 241, 234))
    for k, t in enumerate(tiles): sheet.paste(t, (12 + k * (W + 12), 12))
    sheet.save(os.path.join(OUT, '_hands.jpg'), quality=90); print('WROTE _hands.jpg')

CARDS = {}
def card(fn): CARDS[fn.__name__[2:] if fn.__name__.startswith('c_') else fn.__name__] = fn; return fn

# ═════════════════════════ 곁의 물건 (한 장에 하나만. 모양 도구와 치수는 그림 카드 한 벌의 것)
def G(*a, **k): return MC['G'](*a, **k)
def prop_mats():
    MC['std']()
    M = MC['M']
    M('cush', '#e3a857', 0.85, sheen=0.6, bump=(1400, 0.6, 0.0012)); M('cush_p', '#c98a3a', 0.8)
    M('bowl', '#8cc9cb', 0.18, coat=0.5); M('bowl_in', '#fbfaf6', 0.25); M('steel', '#dcdee0', 0.26, 1.0)
    M('seat', '#fbfaf7', 0.15, coat=0.5)
    M('house', '#f3ead6', 0.85); M('roof', '#d9634f', 0.6); M('door', '#2f7f86', 0.4, coat=0.2); M('pane', '#bfe0ee', 0.15, coat=0.6); M('trim', '#fbf7ee', 0.6)
    M('sun', '#f7c531', 0.45, emit='#f7c531', estr=0.55); M('sign', '#d93a2f', 0.35, coat=0.3); M('sign_w', '#fbfaf6', 0.4); M('pole', '#c9ccd0', 0.3, 0.95)
    M('fan', '#8cc9cb', 0.7); M('fan_r', '#2f7f86', 0.5); M('pole_w', '#c99a62', 0.6)
    MC['glass']('cupw', '#eefaff', 1.45, shadow=0.9); M('water', '#58b4ec', 0.10, coat=0.6); M('table', '#d9b98a', 0.45)

def bowl(loc=(0, 0, 0), rot=(0, 0, 0), s=1.0, spoon=False):
    """빈 그릇(밥그릇 꼴)."""
    with G(loc, rot, s):
        MC['lathe']('bowl', [(0, 0), (0.030, 0), (0.033, 0.004), (0.036, 0.010), (0.060, 0.045), (0.066, 0.062), (0.0655, 0.066), (0.0635, 0.066), (0.061, 0.060), (0.034, 0.016), (0.028, 0.012), (0, 0.012)], seg=64, sharp=40)
        if spoon: spoon_obj((0.045, -0.02, 0.066), (D(4), D(-58), D(-20)))

def spoon_obj(loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    """숟가락(급식 카드의 것). 자루가 +Y 가 아니라 −Y 쪽으로 눕는다."""
    with G(loc, rot, s):
        MC['ball']('steel', 0.021, (0, 0.075, 0.0045), (1.0, 1.35, 0.2), seg=32)
        MC['tube']('steel', [(0, 0.05, 0.004), (0, 0.02, 0.006), (0, -0.05, 0.004), (0, -0.115, 0.003)], 0.004, radii=[0.8, 0.7, 1.0, 1.3]).scale = (1, 1, 0.45)

def cup(loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    """물이 든 컵(물 마시기 카드의 컵 꼴. 작은 그림에서도 보이게 맑은 유리 대신 흰 컵과 파란 물)."""
    with G(loc, rot, s):
        z = 0.0; h = 0.105
        MC['lathe']('cupw', [(0, z), (0.029, z), (0.0312, z + 0.0015), (0.0316, z + 0.004), (0.0379, z + h - 0.003), (0.038, z + h - 0.001), (0.0370, z + h), (0.0360, z + h - 0.001), (0.03595, z + h - 0.003), (0.0298, z + 0.014), (0.027, z + 0.010), (0, z + 0.010)], seg=72, sharp=30)
        MC['lathe']('water', [(0, z + 0.0125), (0.0288, z + 0.0125), (0.0296, z + 0.016), (0.0338, z + 0.080), (0, z + 0.080)], seg=72, sharp=30)

def toilet(loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    """변기(화장실 카드의 것)."""
    lathe = MC['lathe']; rbox = MC['rbox']; cyl = MC['cyl']
    with G(loc, rot, s):
        lathe('ceramic', [(0, 0), (0.12, 0), (0.125, 0.03), (0.105, 0.12), (0.13, 0.25), (0.185, 0.36), (0.196, 0.395), (0.19, 0.405), (0.15, 0.4), (0.13, 0.33), (0.07, 0.24), (0, 0.22)], (0, -0.03, 0), seg=64, scale=(1.0, 1.28, 1.0))
        pr = [(0.165 + 0.036 * math.cos(2 * math.pi * k / 14), 0.418 + 0.013 * math.sin(2 * math.pi * k / 14)) for k in range(14)]
        lathe('seat', pr, (0, -0.03, 0), seg=64, scale=(1.0, 1.28, 1.0), closed=True)
        lathe('seat', [(0, 0), (0.19, 0), (0.2, 0.01), (0.19, 0.02), (0, 0.024)], (0, 0.225, 0.68), seg=64, scale=(1.0, 1.28, 1.0), rot=(D(97), 0, 0))
        rbox('ceramic', 0.42, 0.19, 0.40, (0, 0.36, 0.62), 0.03, 5); rbox('ceramic', 0.44, 0.21, 0.035, (0, 0.36, 0.835), 0.012, 3)
        cyl('chrome', 0.022, 0.85, 0.862, (0, 0.36, 0), seg=24, bevel=0.003)
        rbox('ceramic', 0.2, 0.3, 0.2, (0, 0.2, 0.13), 0.04, 4)

def house(loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    """작은 집: 벽 · 세모 지붕 · 문 · 창 하나."""
    rbox = MC['rbox']; prism = MC['prism']
    with G(loc, rot, s):
        W, Dp, Hh = 0.86, 0.66, 0.60
        rbox('house', W, Dp, Hh, (0, 0, Hh / 2), 0.012)
        prism('house', [(-W / 2 + 0.01, Hh - 0.01), (W / 2 - 0.01, Hh - 0.01), (0, Hh + 0.40)], -Dp / 2 + 0.01, Dp / 2 - 0.01, 0.004, 1)
        for sx in (-1, 1):
            with G((sx * 0.245, 0, Hh + 0.215), (0, sx * math.atan2(0.42, W / 2 + 0.06), 0)):
                rbox('roof', 0.70, Dp + 0.14, 0.05, (0, 0, 0), 0.012, 3)
        rbox('roof', 0.06, Dp + 0.14, 0.06, (0, 0, Hh + 0.445), 0.02, 3)
        rbox('door', 0.22, 0.03, 0.40, (-0.17, -Dp / 2, 0.20), 0.012, 3); MC['ball']('sun', 0.016, (-0.10, -Dp / 2 - 0.02, 0.20))
        rbox('trim', 0.27, 0.03, 0.25, (0.19, -Dp / 2, 0.36), 0.012, 3); rbox('pane', 0.22, 0.034, 0.20, (0.19, -Dp / 2, 0.36), 0.008, 2)
        rbox('trim', 0.022, 0.04, 0.20, (0.19, -Dp / 2, 0.36), 0.004, 1); rbox('trim', 0.22, 0.04, 0.022, (0.19, -Dp / 2, 0.36), 0.004, 1)

def sun(loc=(0, 0, 0), r=0.07):
    """밝은 해: 둥근 것과 짧은 살 여덟."""
    with G(loc):
        MC['ball']('sun', r, (0, 0, 0))
        for k in range(8):
            a = math.tau * k / 8
            with G((math.cos(a) * r * 1.62, 0, math.sin(a) * r * 1.62), (0, -a + math.pi / 2, 0)):
                MC['lathe']('sun', [(0, -r * .30), (r * .16, -r * .26), (r * .19, 0), (r * .16, r * .26), (0, r * .30)], seg=20)

def fan(loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    """둥근 부채: 자루 끝이 loc, 부채 낯은 −Y 를 본다."""
    with G(loc, rot, s):
        MC['lathe']('pole_w', [(0, -.012), (.0085, -.010), (.0075, .10), (0, .10)], seg=24)
        MC['lathe']('fan', [(0, -.003), (.082, -.003), (.085, 0), (.082, .003), (0, .003)], (0, 0, .165), seg=64, rot=(math.pi / 2, 0, 0))
        MC['lathe']('fan_r', [(.079, -.0045), (.086, -.0045), (.0885, 0), (.086, .0045), (.079, .0045)], (0, 0, .165), seg=64, rot=(math.pi / 2, 0, 0))

def stop_sign(loc=(0, 0, 0), rot=(0, 0, 0), s=1.0):
    """글자 없는 빨간 팔각 표지판."""
    prism = MC['prism']
    with G(loc, rot, s):
        MC['cyl']('pole', 0.022, 0, 1.30, seg=24)
        MC['cyl']('pole', 0.07, 0, 0.02, seg=32, bevel=0.006)
        o8 = lambda r: [(r * math.cos(math.tau * (k + .5) / 8), r * math.sin(math.tau * (k + .5) / 8)) for k in range(8)]
        prism('sign_w', o8(0.30), -0.034, -0.014, 0.004, 2, loc=(0, 0, 1.36))
        prism('sign', o8(0.262), -0.042, -0.030, 0.004, 2, loc=(0, 0, 1.36))

# ═════════════════════════ 카드 스물다섯 장 (뜻과 몸짓 = 길잡이 그림 지시문 [나] 1~25)
WAIST = dict(target=(0, -.02, .945), frame=.70, el=4, ground=False)   # 허리 위: 가슴 높이에서. 얼굴이 카드 높이의 1/3 을 넘는다
FULL = dict(target=(0, 0, .655), frame=1.40, el=6)                    # 온몸: 머리끝부터 발끝까지
def W(**k): d = dict(WAIST); d.update(k); return d
def Fu(**k): d = dict(FULL); d.update(k); return d

def the_kid(face_name, L='open', R='open', **fk):
    p = Person('kid'); face(p, face_name, **fk); p.hands(L, R); p.hang('L', out=12); p.hang('R', out=12)
    return p

@card
def c_help():      # 1 한 손을 높이 들어 부르고 다른 손은 손바닥을 위로 내밀며, 올려다보며 부탁하는 얼굴
    p = the_kid('부탁', 'cup', 'open', look=(0, 1), mouth=('o', .62, .0056))
    p.set(spine=RX(D(-3)), neck=RX(D(-6)), head=RX(D(-9)))
    p.palm_to('L', (.150, -.30, .965), fingers=(.28, -1, .45), palm=(-.25, .2, 1), pole=(.5, .2, -1), shrug=6)
    p.reach('R', (-.215, -.07, 1.185), pole=(-1, .2, -.4), fingers=(-.08, -.05, 1), palm=(.1, -1, 0), shrug=12)
    p.apply(); shoot(**W(el=8, target=(-.01, -.05, .985), frame=.80))

@card
def c_stop():      # 2 한 손바닥을 앞으로 쭉 내밀어 막는 몸짓, 단호한 얼굴
    p = the_kid('단호')
    p.palm_to('R', (-.105, -.40, .955), fingers=(.05, -.10, 1), palm=(0, -1, -.05), pole=(-1, .3, -.5))
    p.apply(); shoot(**W(az=17, el=5))

@card
def c_rest():      # 3 방석에 앉아 어깨를 내리고 눈을 감은 채 숨을 내쉬는 모습(온몸)
    p = the_kid('감음', 'flat', 'flat', mouth=('o', .34, .0030))
    prop_mats()
    with G((0, .03, .078), (0, 0, D(10))): MC['cushion']('cush', 0.33, 0.16, 'cush_p')
    p.loc = np.array([0, .04, -.375])
    p.set(hips=RX(D(-6)), spine=RX(D(9)), chest=RX(D(7)), neck=RX(D(2)), head=RX(D(6)),
          thigh_L=RY(D(9)) @ RX(D(-103)), shin_L=RX(D(62)), foot_L=RX(D(40)),
          thigh_R=RY(D(-9)) @ RX(D(-103)), shin_R=RX(D(62)), foot_R=RX(D(40)), shoulder_L=RY(D(7)), shoulder_R=RY(D(-7)))
    for sd, sx in (('L', 1), ('R', -1)):
        p.palm_to(sd, (sx * .115, -.215, .305), fingers=(sx * .1, -1, -.25), palm=(0, -.2, -1), pole=(sx * 1, .6, -.2))
    p.apply(); shoot(target=(0, -.06, .40), frame=1.04, el=9, az=-16)

@card
def c_give():      # 4 두 손바닥을 나란히 모아 앞으로 내민 받는 손, 기대하는 얼굴
    p = the_kid('웃음', 'cup', 'cup')
    for sd, sx in (('L', 1), ('R', -1)):
        p.palm_to(sd, (sx * .040, -.31, .835), fingers=(-sx * .10, -1, .16), palm=(-sx * .16, .15, 1), pole=(sx * 1, .3, -.6))
    p.apply(); shoot(**W(el=17, target=(0, -.06, .94), frame=.72))

@card
def c_more():      # 5 한 손에 빈 그릇을 들어 내밀고 다른 손으로 그릇 안을 가리킴
    p = the_kid('웃음', 'cup', 'point')
    prop_mats()
    p.palm_to('L', (.075, -.30, .775), fingers=(-.35, -1, .25), palm=(-.2, -.35, 1), pole=(1, .3, -.6))
    bowl((.04, -.335, .815), (D(14), D(4), 0), 1.3)
    p.reach('R', (-.125, -.27, .975), pole=(-1, .3, -.2), fingers=(.62, -.36, -.70), palm=(.4, .3, -1))
    p.apply(); shoot(**W(el=14, az=5, target=(0, -.07, .93), frame=.73))

@card
def c_home():      # 6 아이 옆에 작은 집, 아이가 그 집을 손으로 가리킴
    p = the_kid('웃음', 'open', 'point')
    prop_mats(); house((-.36, .38, 0), (0, 0, D(12)), .96)
    p.loc = np.array([.42, -.06, 0]); p.set(head=RZ(D(-12)) @ RY(D(-4)), spine=RZ(D(-5)))
    p.reach('R', (.15, -.22, .90), pole=(-.3, .3, -1), fingers=(-1, -.1, .0), palm=(0, .3, -1))
    p.apply(); shoot(**Fu(target=(-.02, 0, .66), frame=1.42))

@card
def c_hurt():      # 7 한 손으로 아픈 머리를 감싸고 찡그린 얼굴, 볼에 반창고, 눈물 한 방울
    p = the_kid('찡그림', 'open', 'flat', tear=True, mouth=('teeth', .82, .0046))
    f = p.dim['face']; c = p.dim['H']['c']; x0 = f['eye_x'] + .012; z0 = c[2] + f['eye_z'] - .034
    p.patch('plaster', oval(x0, z0, .024, .0105, n=28, e=4.5, rot=D(-28)), 'f_plaster', lift=.0016, rings=2, bulge=.0006)
    p.patch('pad', oval(x0, z0, .0085, .0075, n=16, e=4.0, rot=D(-28)), 'f_pad', lift=.0030, rings=2, bulge=.0003)
    p.set(spine=RX(D(5)), chest=RX(D(4)), neck=RX(D(2)) @ RY(D(5)), head=RX(D(5)) @ RY(D(9)), shoulder_R=RY(D(12)))
    p.palm_to('R', (-.086, -.075, 1.175), fingers=(.55, -.05, .85), palm=(.75, .35, -.55), pole=(-1, -.3, -.3))
    p.apply(); shoot(**W(az=6, target=(0, -.02, .955), frame=.72))

@card
def c_toilet():    # 8 변기 옆에 서서 변기를 손으로 가리킴(온몸)
    p = the_kid('편안', 'open', 'point')
    prop_mats(); MC['M']('mat', '#8fb9bb', 0.95, sheen=0.5)
    toilet((-.36, .10, 0), (0, 0, D(-24)), 1.0)
    MC['lathe']('mat', [(0, 0), (0.3, 0), (0.31, 0.008), (0.3, 0.016), (0, 0.016)], (-.36, -.08, 0), seg=64, scale=(1.45, 1.25, 1))
    p.loc = np.array([.40, -.06, 0]); p.set(head=RZ(D(-8)), spine=RZ(D(-5)))
    p.reach('R', (.15, -.22, .80), pole=(-.3, .3, -1), fingers=(-1, -.1, -.45), palm=(0, .3, -1))
    p.apply(); shoot(**Fu(target=(-.02, 0, .655), frame=1.40, exposure=-.12))

@card
def c_hungry():    # 9 한 손으로 배를 문지르고, 앞에 빈 그릇과 숟가락
    p = the_kid('처짐', 'flat', 'open', look=(0, -1))
    prop_mats()
    MC['rbox']('table', 1.5, .34, .035, (0, -.36, .655), 0.012, 3)
    bowl((.045, -.37, .673), (0, 0, 0), 1.35); spoon_obj((-.125, -.37, .676), (0, 0, D(10)), 1.75)
    p.set(chest=RX(D(5)), neck=RX(D(4)), head=RX(D(9)))
    p.palm_to('L', (-.01, -.150, .775), fingers=(-1, -.05, -.10), palm=(0, 1, .1), pole=(1, -.1, -.3))
    p.apply(); shoot(**W(el=9, target=(0, -.09, .905), frame=.74))

@card
def c_thirsty():   # 10 물이 든 컵을 두 손으로 들고 마시려는 모습
    p = the_kid('편안', 'grip', 'grip', mouth=('o', .40, .0034), look=(0, -1))
    prop_mats()
    cup((0, -.245, .835), (D(-10), 0, 0), 1.3)
    for sd, sx in (('L', 1), ('R', -1)):
        p.palm_to(sd, (sx * .066, -.240, .872), fingers=(-sx * .55, -1, .12), palm=(-sx, .25, 0), pole=(sx * 1, .2, -.7))
    p.set(head=RX(D(5)))
    p.apply(); shoot(**W(az=-12, el=8))

@card
def c_sleepy():    # 11 눈을 반쯤 감고 크게 하품하며 한 손으로 입을 가림
    p = the_kid('반쯤 감음', 'open', 'flat')
    p.set(neck=RY(D(4)) @ RX(D(-4)), head=RY(D(7)) @ RX(D(-8)), shoulder_R=RY(D(6)))
    p.palm_to('R', (-.060, -.175, 1.012), fingers=(.80, -.20, .50), palm=(.2, 1, .1), pole=(-1, .1, -.5))
    p.apply(); shoot(**W(az=-14))

@card
def c_loud():      # 12 두 손으로 두 귀를 꼭 막고 눈을 찡그림
    p = the_kid('찡그림', 'flat', 'flat')
    p.set(head=RX(D(4)), shoulder_L=RY(D(-12)), shoulder_R=RY(D(12)))
    for sd, sx in (('L', 1), ('R', -1)):
        p.palm_to(sd, (sx * .142, -.072, 1.100), fingers=(-sx * .10, .05, 1), palm=(-sx, .75, 0), pole=(sx * 1, -.25, -.45))
    p.apply(); shoot(**W(target=(0, -.02, .955)))

@card
def c_bright():    # 13 해 쪽으로 한 손을 들어 가리고 고개를 돌려 눈을 가늘게 뜸, 위쪽 구석에 밝은 해
    p = the_kid('눈부심', 'flat', 'open')
    prop_mats(); sun((.265, -.05, 1.235), .066)
    p.set(neck=RZ(D(-8)), head=RZ(D(-13)) @ RX(D(4)) @ RY(D(-6)), shoulder_L=RY(D(-10)))
    p.palm_to('L', (.118, -.175, 1.150), fingers=(-.55, -.05, .85), palm=(.8, -.35, .5), pole=(1, -.2, -.6))
    p.apply(); shoot(**W(target=(.02, -.02, .965), frame=.73))

@card
def c_hot():       # 14 이마에 땀방울이 맺히고 한 손에 든 부채로 부채질
    p = the_kid('더움', 'open', 'grip', sweat=True, blush=True)
    prop_mats(); fan((-.180, -.262, .835), (D(-6), D(-13), D(-22)), 1.0)
    p.set(neck=RX(D(-4)), head=RY(D(5)) @ RX(D(-6)))
    p.palm_to('R', (-.198, -.245, .885), fingers=(.55, -1, .12), palm=(1, .25, 0), pole=(-1, .2, -.7))
    p.apply(); shoot(**W(az=4, target=(-.03, -.02, .945)))

@card
def c_cold():      # 15 두 팔로 몸을 감싸 안고 어깨를 움츠려 떠는 모습
    p = the_kid('추움', 'cup', 'cup')
    p.set(spine=RX(D(6)), chest=RX(D(5)), neck=RX(D(-4)), head=RX(D(3)), shoulder_L=RY(D(-16)), shoulder_R=RY(D(16)))
    p.palm_to('R', (.118, -.128, .850), fingers=(.8, .5, .3), palm=(-.35, 1, .05), pole=(-.7, -.6, -1))
    p.palm_to('L', (-.122, -.100, .785), fingers=(-.8, .5, .3), palm=(.35, 1, .05), pole=(.7, -.3, -1))
    p.apply(); shoot(**W())

@card
def c_good():      # 16 활짝 웃으며 한 손 엄지를 세움
    p = the_kid('활짝', 'open', 'thumb')
    p.set(head=RY(D(-5)))
    p.reach('R', (-.150, -.30, .925), pole=(-1, .4, -.8), fingers=(.42, -1, .06), palm=(1, .25, 0))
    p.apply(); shoot(**W(az=-6))

@card
def c_bad():       # 17 고개를 옆으로 돌리고 두 팔을 가슴 앞에서 엇갈려 엑스 모양
    p = the_kid('찌푸림', 'flat', 'flat', mouth=('line', .9, -.0044))
    p.set(neck=RZ(D(16)), head=RZ(D(22)) @ RX(D(-3)))
    p.reach('R', (.078, -.275, .950), pole=(-.6, .1, -1), palm=(.25, -1, 0))
    p.reach('L', (-.078, -.165, .950), pole=(.6, .1, -1), palm=(-.25, -1, 0))
    p.apply(); shoot(**W())

@card
def c_scared():    # 18 어깨를 움츠리고 두 손을 볼에 댐, 눈이 커지고 눈썹이 처지고 입이 벌어짐
    p = the_kid('겁', 'flat', 'flat')
    p.set(spine=RX(D(-5)), neck=RX(D(2)), head=RX(D(1)), shoulder_L=RY(D(-19)), shoulder_R=RY(D(19)))
    for sd, sx in (('L', 1), ('R', -1)):
        p.palm_to(sd, (sx * .083, -.118, 1.030), fingers=(sx * .30, .12, 1), palm=(-sx, .62, .1), pole=(sx * .45, -.1, -1))
    p.apply(); shoot(**W())

@card
def c_angry():     # 19 눈썹을 찌푸리고 두 주먹을 쥠, 볼이 붉음
    p = the_kid('찌푸림', 'fist', 'fist', blush=True)
    p.set(head=RX(D(6)), shoulder_L=RY(D(-12)), shoulder_R=RY(D(12)))
    for sd, sx in (('L', 1), ('R', -1)):
        p.reach(sd, (sx * .185, -.115, .735), pole=(sx * .5, 1, .1), palm=(-sx * 1, .2, 0))
    p.apply(); shoot(**W(target=(0, -.02, .93), frame=.73))

@card
def c_sad():       # 20 고개를 숙이고 입꼬리가 내려감, 눈물 한 방울
    p = the_kid('처짐', 'open', 'open', tear=True, look=(0, -1))
    p.set(spine=RX(D(4)), chest=RX(D(5)), neck=RX(D(8)), head=RX(D(11)) @ RY(D(-5)), shoulder_L=RY(D(8)), shoulder_R=RY(D(-8)))
    p.hang('L', out=7, fwd=6); p.hang('R', out=7, fwd=6)
    p.apply(); shoot(**W(el=-3))

@card
def c_body():      # 21 정면으로 똑바로 서서 두 팔을 조금 벌린 온몸
    p = the_kid('편안')
    p.hang('L', out=27, fwd=1, flex=5); p.hang('R', out=27, fwd=1, flex=5)
    p.apply(); shoot(target=(0, 0, .635), frame=1.33, el=3)

@card
def c_s_stop():    # 22 글자 없는 빨간 팔각형 표지판 앞에 두 발을 모으고 딱 멈춰 선 모습(온몸)
    p = the_kid('단호')
    prop_mats(); stop_sign((-.36, .14, 0), (0, 0, D(8)), .86)
    p.loc = np.array([.24, -.06, 0])
    p.set(thigh_L=RY(D(-4.5)), thigh_R=RY(D(4.5)), foot_L=RY(D(4.5)), foot_R=RY(D(-4.5)))
    p.hang('L', out=8, fwd=0, flex=4); p.hang('R', out=8, fwd=0, flex=4)
    p.apply(); shoot(target=(-.06, 0, .735), frame=1.52, el=5)

def adult(x, colors=None):
    a = Person('customer', colors=colors); face(a, '편안'); a.hands('open', 'open', scale=1.05); a.loc = np.array([x, .02, 0]); a.hang('L', out=9); a.hang('R', out=9)
    return a

@card
def c_s_wait():    # 23 어른 옆에 조금 떨어져 나란히 서서 두 손을 앞에 모으고 기다리는 모습(온몸)
    p = the_kid('편안', 'flat', 'flat')
    a = adult(-.47); a.hang('L', out=4, fwd=-3); a.apply()
    p.loc = np.array([.15, 0, 0])
    p.palm_to('R', (.135, -.135, .650), fingers=(.9, -.1, -.45), palm=(0, 1, .1), pole=(-1, .2, -.4))
    p.palm_to('L', (.155, -.150, .640), fingers=(-.9, -.1, -.45), palm=(0, 1, .1), pole=(1, .2, -.4))
    p.apply(); shoot(target=(-.13, 0, .655), frame=1.40, el=6)

@card
def c_s_hand():    # 24 아이가 어른의 손을 꼭 잡고 선 모습(무릎 위, 어른은 가슴 아래만)
    p = the_kid('웃음', 'open', 'grip')
    a = Person('customer'); face(a, '편안'); a.hands('flat', 'open', scale=1.05); a.loc = np.array([-.40, .02, 0]); a.hang('R', out=9)
    a.reach('L', (-.40 + .200, -.01, .870), pole=(.15, 1, -.3), fingers=(.15, -.05, -1), palm=(1, -.1, .15)); a.apply()
    p.loc = np.array([.10, 0, 0])
    p.palm_to('R', (-.168, -.030, .800), fingers=(-.25, -.6, -.75), palm=(-1, .1, .2), pole=(-.3, 1, -.6))
    p.apply(); shoot(target=(-.12, 0, .80), frame=1.0, el=5)

@card
def c_ask_adult(): # 25 처음 보는 어른 한 사람이 무릎을 굽혀 몸을 낮추고 앞을 보며 다정하게 묻는 모습(허리 위, 웃는 얼굴)
    a = Person('customer', colors=dict(jacket='#4F86B8', top='#F4EEDD')); face(a, '웃음'); a.hands('open', 'open', scale=1.05)
    a.loc = np.array([0, .14, -.46])
    a.set(hips=RX(D(24)), spine=RX(D(7)), chest=RX(D(3)), neck=RX(D(-14)), head=RX(D(-14)) @ RY(D(8)),
          thigh_L=RX(D(-100)), shin_L=RX(D(100)), thigh_R=RX(D(-100)), shin_R=RX(D(100)))
    for sd, sx in (('L', 1), ('R', -1)):
        a.reach(sd, (sx * .135, -.43, .43), pole=(sx * 1, .5, 0), palm=(0, 0, -1))
    a.apply(); shoot(target=(0, -.10, .905), frame=.80, el=3, ground=False)

# ═════════════════════════ 실행
if __name__ == '__main__':
    if DO_FACES: make_faces()
    if DO_HANDS: make_hands()
    if not (DO_FACES or DO_HANDS) or KEYS:
        for key in (KEYS or list(CARDS)):
            reset(); CARDS[key](); render(key)

