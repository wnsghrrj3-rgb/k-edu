# 햇살 편의점 점원 2(사람 몸 본에서 만든 점원). 블렌더 안에서 돌린다.
#   blender -b --python special/scenes/store/tools/make_clerk2.py
# 필요한 것: 블렌더 4.2 이상 + MPFB 확장(extensions.blender.org/add-ons/mpfb, 코드 GPL · 몸 본과 변형 값은 CC0).
# 몸 · 얼굴 · 손가락 · 뼈대는 MakeHuman 몸 본(CC0)에서 나온다. 도형을 이어 붙여 만들지 않는다.
# 피부 그림 · 머리카락 · 옷은 MakeHuman 「system assets」 묶음(CC0)이 깔려 있으면 그것을 쓰고,
# 없으면 몸 본에서 떠낸 임시 것을 쓴다(나온 파일의 extras.temp 에 무엇이 임시인지 적힌다).
# 움직임은 전부 이 파일에서 뼈를 돌려 만든다(Mixamo 파일은 공개 저장소에 올릴 수 없어 쓰지 않는다).
import bpy, bmesh, sys, os, math, importlib, json
import numpy as np
from mathutils import Vector, Matrix, Quaternion

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'assets', 'clerk2.glb')
EYES = os.environ.get('MH_EYES', '')          # MakeHuman 눈(low-poly.mhclo) 자리. 비우면 묶음에서 찾는다
FPS = 30

def di(p, k):
    for m in list(sys.modules):
        if m.endswith(p): return getattr(importlib.import_module(m), k)
    raise RuntimeError('MPFB 확장이 켜져 있지 않습니다: ' + p)

bpy.ops.wm.read_factory_settings(use_empty=True)
try: bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
except Exception: pass
if not any(m.endswith('mpfb.services.humanservice') for m in sys.modules):
    try: bpy.ops.preferences.addon_enable(module='bl_ext.blender_org.mpfb')
    except Exception: pass
HS = di('mpfb.services.humanservice', 'HumanService'); TS = di('mpfb.services.targetservice', 'TargetService')
HP = di('mpfb.entities.objectproperties', 'HumanObjectProperties'); AS = di('mpfb.services.assetservice', 'AssetService')
LS = di('mpfb.services.locationservice', 'LocationService')
bpy.context.scene.render.fps = FPS
TEMP = []

# ───────────────────────── 몸
body = HS.create_human()
for k, v in dict(gender=0.0, age=0.5, muscle=0.42, weight=0.45, height=0.45, proportions=0.55, african=0, asian=1, caucasian=0, cupsize=0.0, firmness=0.5).items():
    HP.set_value(k, v, entity_reference=body)
TS.reapply_macro_details(body)
TS.bake_targets(body)
rig = HS.add_builtin_rig(body, 'default')
rig.name = 'clerk2'; body.name = 'clerk2_body'

def find(sub, names):
    for n in names:
        try:
            p = AS.find_asset_absolute_path(n, asset_subdir=sub)
            if p: return p
        except Exception: pass
    return None

def srgb(hx): return tuple(((c / 255) / 12.92 if c / 255 <= .04045 else ((c / 255 + .055) / 1.055) ** 2.4) for c in ((hx >> 16) & 255, (hx >> 8) & 255, hx & 255)) + (1,)
def mat(name, hx, rough=.8, metal=0.0, img=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(hx); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if img:
        t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = img; m.node_tree.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m

me = body.data
vg = {g.name: g.index for g in body.vertex_groups}
def in_group(name):
    gi = vg.get(name); s = set()
    if gi is None: return s
    for v in me.vertices:
        for g in v.groups:
            if g.group == gi and g.weight > 0.5: s.add(v.index)
    return s
G = {n: in_group(n) for n in ['body', 'helper-hair', 'helper-l-eye', 'helper-r-eye', 'helper-upper-teeth', 'helper-lower-teeth', 'helper-tongue',
                              'helper-l-eyelashes-1', 'helper-r-eyelashes-1', 'helper-l-eyelashes-2', 'helper-r-eyelashes-2']}

# 뼈 무게로 몸의 어느 곳인지 가른다
def dominant():
    out = {}
    for v in me.vertices:
        best, bw = None, 0
        for g in v.groups:
            n = body.vertex_groups[g.group].name
            if n in rig.data.bones and g.weight > bw: best, bw = n, g.weight
        out[v.index] = best or ''
    return out
DOM = dominant()
P0 = np.array([v.co[:] for v in me.vertices])
def region(v):
    n = DOM[v]
    if n.startswith(('toe', 'foot')): return 'foot'
    if n.startswith(('upperleg', 'lowerleg', 'pelvis')): return 'leg'
    if n.startswith(('spine', 'breast', 'clavicle', 'shoulder', 'root')): return 'torso'
    if n.startswith('upperarm'): return 'uarm'
    if n.startswith('lowerarm'): return 'larm'
    if n.startswith(('wrist', 'finger', 'metacarpal')): return 'hand'
    return 'head'
REG = {v: region(v) for v in G['body']}

# ───────────────────────── 피부 그림
def skin_image():
    p = find('skins', ['young_asian_female.mhmat', 'middleage_asian_female.mhmat'])
    if p:
        try:
            HS.set_character_skin(p, body, skin_type='GAMEENGINE'); return None
        except Exception as e: print('피부 묶음 실패', e)
    TEMP.append('skin')
    # 묶음이 없을 때: MPFB 가 함께 주는 가림 그림(입술 · 손톱 · 눈꺼풀, CC0)으로 살빛을 칠하고, 눈썹은 눈썹 변형 값이 움직이는 자리를 따라 그린다
    from PIL import Image, ImageDraw, ImageFilter
    S = 1024; tx = LS.get_mpfb_data('textures')
    def mask(n): return np.asarray(Image.open(os.path.join(tx, n)).convert('L').resize((S, S), Image.LANCZOS), dtype=np.float32) / 255
    base = np.array([226, 180, 150], np.float32); img = np.tile(base, (S, S, 1))
    def blend(m, col, k):
        nonlocal img; a = (m * k)[..., None]; img = img * (1 - a) + np.array(col, np.float32) * a
    blend(mask('mpfb_face.jpg'), (232, 168, 150), 0.25)
    blend(mask('mpfb_ears.jpg'), (222, 150, 135), 0.35)
    blend(mask('mpfb_eyelids.jpg'), (190, 140, 125), 0.45)
    blend(mask('mpfb_lips.jpg'), (196, 104, 104), 0.8)
    blend(mask('mpfb_fingernails.jpg'), (236, 200, 190), 0.7)
    blend(mask('mpfb_inside-mouth.jpg'), (120, 50, 55), 0.9)
    # 눈썹: 눈 위에 활 모양으로 점을 찍어, 앞에서 얼굴에 내려앉힌 자리를 그림에 옮긴다
    from mathutils.bvhtree import BVHTree
    bpolys = [p.index for p in me.polygons if all(v in G['body'] for v in p.vertices)]      # 도우미 면(머리카락 가닥 따위)은 빼고 살만
    bvh = BVHTree.FromPolygons([v.co[:] for v in me.vertices], [tuple(me.polygons[i].vertices) for i in bpolys]); uv = me.uv_layers[0].data
    bm_ = Image.new('L', (S, S), 0); d = ImageDraw.Draw(bm_)
    for sd, sg in (('L', 1), ('R', -1)):
        e = rig.data.bones['eye.' + sd].head_local
        for i in range(140):
            u = i / 139; x = e.x + sg * (-0.021 + 0.050 * u); z = e.z + 0.0175 + 0.0035 * math.sin(min(1, u / 0.7) * math.pi / 2) - 0.007 * max(0, u - 0.7) / 0.3
            th = 0.0019 * (1 - 0.6 * u) + 0.0006
            for j in range(-3, 4):
                hit = bvh.ray_cast(Vector((x, e.y - 0.2, z + th * j / 3)), Vector((0, 1, 0)))
                if hit[0] is None: continue
                poly = me.polygons[bpolys[hit[2]]]; vs = [me.vertices[k].co for k in poly.vertices]; ls = list(poly.loop_indices)
                # 맞은 자리에 가장 가까운 꼭짓점들의 거리로 섞는다
                w = [1 / (1e-6 + (hit[0] - c).length) for c in vs]; sw = sum(w)
                uu = sum(uv[l].uv[0] * k for l, k in zip(ls, w)) / sw; vv = sum(uv[l].uv[1] * k for l, k in zip(ls, w)) / sw
                r = S / 700; d.ellipse([uu * S - r, (1 - vv) * S - r, uu * S + r, (1 - vv) * S + r], fill=255)
    bm_ = bm_.filter(ImageFilter.GaussianBlur(S / 900))
    blend(np.asarray(bm_, np.float32) / 255, (58, 44, 38), 0.7)
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)); path = os.path.join(bpy.app.tempdir or '/tmp', 'clerk2_skin.jpg'); im.save(path, quality=90)
    return bpy.data.images.load(path)

simg = skin_image()
M = {}
if simg is not None or not me.materials: M['skin'] = mat('c2_skin', 0xe2b496, .55, img=simg)
M.update(teeth=mat('c2_teeth', 0xeeeae0, .35), tongue=mat('c2_tongue', 0xb86a6e, .5), lash=mat('c2_lash', 0x1b1512, .7), hair=mat('c2_hair', 0x1e1714, .5),
         shirt=mat('c2_shirt', 0xf4f2ec, .8), vest=mat('c2_vest', 0x2f8f5b, .7), pants=mat('c2_pants', 0x2a2d36, .85), shoe=mat('c2_shoe', 0xeeeeee, .6))
for m in M.values(): m.use_fake_user = True

# ───────────────────────── 몸 본에서 조각 떠내기
def lift(name, pick, material, off=0.0, smooth=0, keep_groups=True):
    """pick(face 의 꼭짓점들) 이 참인 면을 새 물체로 떠낸다. 바깥으로 off 만큼 띄우고, 뼈 무게는 그대로 가져간다."""
    ob = body.copy(); ob.data = body.data.copy(); ob.name = name; bpy.context.scene.collection.objects.link(ob)
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not pick([v.index for v in f.verts])], context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    if smooth: bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True);
    for _ in range(max(0, smooth - 1)): bmesh.ops.smooth_vert(bm, verts=bm.verts, factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update()
    if off:
        for v in bm.verts: v.co += v.normal * off
    bm.to_mesh(ob.data); bm.free()
    ob.data.materials.clear(); ob.data.materials.append(material)
    for p in ob.data.polygons: p.use_smooth = True
    for m in list(ob.modifiers): ob.modifiers.remove(m)          # 몸 본의 가림(도우미 숨김) 같은 것은 떼고 뼈대만 다시 붙인다
    md = ob.modifiers.new('rig', 'ARMATURE'); md.object = rig; ob.parent = rig
    return ob

def bind(ob, fn):
    """뼈 무게를 새로 준다. fn(꼭짓점) → 뼈 이름."""
    for g in list(ob.vertex_groups):
        if g.name in rig.data.bones: ob.vertex_groups.remove(g)
    for v in ob.data.vertices:
        n = fn(v); (ob.vertex_groups.get(n) or ob.vertex_groups.new(name=n)).add([v.index], 1.0, 'REPLACE')

parts = []
allin = lambda s: (lambda vs: all(v in s for v in vs))
# 이 · 혀 · 속눈썹: 몸 본에 들어 있는 것
parts.append(lift('c2_teeth_up', allin(G['helper-upper-teeth']), M['teeth'])); bind(parts[-1], lambda v: 'head')
parts.append(lift('c2_teeth_lo', allin(G['helper-lower-teeth']), M['teeth'])); bind(parts[-1], lambda v: 'jaw')
parts.append(lift('c2_tongue', allin(G['helper-tongue']), M['tongue'])); bind(parts[-1], lambda v: 'jaw')
# 속눈썹 도우미 면은 비치는 그림이 있어야 해서(묶음에 들어 있다) 묶음이 없을 때는 넣지 않는다

# 옷과 머리카락
hairp = find('hair', ['bob01.mhclo', 'bob02.mhclo', 'short01.mhclo', 'ponytail01.mhclo'])
clothp = find('clothes', ['female_casualsuit01.mhclo', 'female_casualsuit02.mhclo'])
shoep = find('clothes', ['shoes01.mhclo', 'shoes02.mhclo'])
zc = lambda vs: sum(P0[v][2] for v in vs) / len(vs)
H = P0[list(G['body'])][:, 2].max()
hidden = set()
if clothp:
    for p, t in ((clothp, 'Clothes'), (shoep, 'Clothes')):
        if p: HS.add_mhclo_asset(p, body, asset_type=t)
else:
    TEMP.append('clothes')
    R = lambda vs, names: all(REG.get(v) in names for v in vs)
    pants = lambda vs: R(vs, ('leg', 'torso')) and zc(vs) < H * 0.585 and any(REG.get(v) == 'leg' for v in vs) or (R(vs, ('torso',)) and zc(vs) < H * 0.56)
    shirt = lambda vs: R(vs, ('torso', 'uarm')) and zc(vs) > H * 0.54 and zc(vs) < H * 0.838
    vest = lambda vs: R(vs, ('torso',)) and H * 0.555 < zc(vs) < H * 0.80 and abs(sum(P0[v][0] for v in vs) / len(vs)) < H * 0.098
    shoe = lambda vs: R(vs, ('foot',))
    parts += [lift('c2_pants', pants, M['pants'], 0.007, 3), lift('c2_shirt', shirt, M['shirt'], 0.012, 8), lift('c2_vest', vest, M['vest'], 0.034, 40), lift('c2_shoe', shoe, M['shoe'], 0.012, 4)]
    for f in me.polygons:
        vs = list(f.vertices)
        if pants(vs) or shirt(vs) or shoe(vs): hidden.update(vs)
if hairp: HS.add_mhclo_asset(hairp, body, asset_type='Hair')
else:
    # 임시 머리: 머리통의 머리카락 나는 곳을 떠서 띄운 짧은 머리
    TEMP.append('hair'); hv = [v for v in G['body'] if REG[v] == 'head']; top = P0[hv][:, 2].max(); hc = P0[[v for v in hv if P0[v][2] > top - 0.13]].mean(axis=0)
    def scalp(vs):
        for v in vs:
            if REG.get(v) != 'head': return False
            d = P0[v] - hc; d = d / (np.linalg.norm(d) + 1e-9)
            lim = 0.50 + 0.25 * max(0.0, -d[1]) if d[1] < 0.3 else 0.50 - 1.3 * (d[1] - 0.3)
            if d[2] < lim or (abs(P0[v][0] - hc[0]) > 0.066 and d[2] < 0.62): return False
        return True
    parts.append(lift('c2_hair', scalp, M['hair'], 0.014, 6))

# 눈
eyep = EYES if EYES and os.path.exists(EYES) else find('eyes', ['low-poly.mhclo'])
if eyep:
    eo = HS.add_mhclo_asset(eyep, body, asset_type='Eyes'); ei = os.path.join(os.path.dirname(eyep), '..', 'materials', 'brown_eye.png')
    eo = eo if hasattr(eo, 'data') else next((o for o in bpy.data.objects if o.type == 'MESH' and 'eye' in o.name.lower() or 'low-poly' in o.name.lower()), None)
    if eo and os.path.exists(ei):
        from PIL import Image as _I
        a = np.asarray(_I.open(ei).convert('RGB'), np.float32); sat = (a.max(axis=2) - a.min(axis=2)) / 255; k = np.clip(sat * 4, 0, 1)[..., None]      # 눈동자(빛깔 있는 곳)만 짙은 밤색으로
        g = a.mean(axis=2, keepdims=True); a = a * (1 - k) + (g * 0.42 + np.array([28, 16, 8], np.float32)) * k; ei2 = os.path.join(bpy.app.tempdir or '/tmp', 'clerk2_eye.jpg'); _I.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(ei2, quality=92)
        em = mat('c2_eye', 0xffffff, .18, img=bpy.data.images.load(ei2)); em.use_fake_user = True; eo.data.materials.clear(); eo.data.materials.append(em)
else:
    TEMP.append('eyes'); em = mat('c2_eye', 0xf2f0ec, .2); em.use_fake_user = True; parts.append(lift('c2_eyes', lambda vs: all(v in G['helper-l-eye'] or v in G['helper-r-eye'] for v in vs), em))

# 몸: 도우미 면과 옷에 덮인 살은 지운다(옷 가장자리 한 줄은 남긴다)
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bm.faces.ensure_lookup_table()
edge = set()
for f in bm.faces:
    ids = [v.index for v in f.verts]
    if any(i in hidden for i in ids) and not all(i in hidden for i in ids): edge.update(ids)
for _ in range(2):
    more = set()
    for f in bm.faces:
        ids = [v.index for v in f.verts]
        if any(i in edge for i in ids): more.update(ids)
    edge |= more
kill = [f for f in bm.faces if not all(v.index in G['body'] for v in f.verts) or all(v.index in hidden and v.index not in edge for v in f.verts)]
bmesh.ops.delete(bm, geom=kill, context='FACES'); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
bm.to_mesh(me); bm.free()
if 'skin' in M: me.materials.clear(); me.materials.append(M['skin'])
for p in me.polygons: p.use_smooth = True

# ───────────────────────── 뼈 줄이기: 발가락 · 혀 뼈의 무게를 부모에게 넘기고 뼈를 지운다(화면 부담을 던다)
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
for o in meshes:
    if o.parent != rig:
        o.parent = rig
    if not any(m.type == 'ARMATURE' for m in o.modifiers):
        md = o.modifiers.new('rig', 'ARMATURE'); md.object = rig
def merge_bones(pred, into_fn):
    names = [b.name for b in rig.data.bones if pred(b.name)]
    for o in meshes:
        for n in names:
            src = o.vertex_groups.get(n)
            if not src: continue
            tn = into_fn(n); dst = o.vertex_groups.get(tn) or o.vertex_groups.new(name=tn)
            for v in o.data.vertices:
                for g in v.groups:
                    if g.group == src.index and g.weight > 0: dst.add([v.index], g.weight, 'ADD')
            o.vertex_groups.remove(src)
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    for n in names: rig.data.edit_bones.remove(rig.data.edit_bones[n])
    bpy.ops.object.mode_set(mode='OBJECT')
merge_bones(lambda n: n.startswith('toe'), lambda n: 'foot.' + n[-1])
merge_bones(lambda n: n.startswith('tongue'), lambda n: 'jaw')
merge_bones(lambda n: n.startswith('breast'), lambda n: 'spine02')

# ───────────────────────── 움직임
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='POSE')
PB = rig.pose.bones
for b in PB: b.rotation_mode = 'QUATERNION'
ORDER = [b.name for b in rig.data.bones]            # 부모가 먼저
REST = {n: rig.data.bones[n].matrix_local.copy() for n in ORDER}
PAR = {n: (rig.data.bones[n].parent.name if rig.data.bones[n].parent else None) for n in ORDER}
AX = {'x': Vector((1, 0, 0)), 'y': Vector((0, 1, 0)), 'z': Vector((0, 0, 1))}

class Pose:
    """뼈마다 쉬는 자세 기준(몸 전체 좌표)의 돌림을 모았다가 한 번에 푼다. X 오른쪽(점원의 왼쪽) · −Y 앞 · Z 위."""
    def __init__(s): s.rot = {}; s.aim = {}; s.loc = Vector((0, 0, 0))
    def r(s, bone, axis, deg):          # 쉬는 자세에서의 축으로 돌린다(부모가 어떻게 서 있든 그 뼈만의 굽힘)
        q = Quaternion(AX[axis] if isinstance(axis, str) else Vector(axis).normalized(), math.radians(deg)); s.rot[bone] = q @ s.rot.get(bone, Quaternion()); return s
    def to(s, bone, d, roll=0.0):       # 뼈가 이 방향을 보게 한다(마지막 자세 기준)
        s.aim[bone] = (Vector(d).normalized(), roll); return s
    def solve(s):
        arm = {}; out = {}
        for n in ORDER:
            p = PAR[n]; base = (arm[p] @ REST[p].inverted() @ REST[n]) if p else REST[n].copy()
            head = base.to_translation(); R = base.to_3x3()
            if n in s.rot:
                # 쉬는 자세 좌표의 돌림을 지금 부모 자세로 옮긴다
                pr = (arm[p].to_3x3() @ REST[p].to_3x3().inverted()) if p else Matrix.Identity(3)
                q = s.rot[n].to_matrix(); R = (pr @ q @ pr.inverted()) @ R
            if n in s.aim:
                d, roll = s.aim[n]; cur = (R @ Vector((0, 1, 0))).normalized(); R = cur.rotation_difference(d).to_matrix() @ R
                if roll: R = Matrix.Rotation(math.radians(roll), 3, d) @ R
            m = R.to_4x4(); m.translation = head + (s.loc if n == 'root' else Vector((0, 0, 0)))
            arm[n] = m
            pm = (arm[p] @ REST[p].inverted() @ REST[n]) if p else REST[n]
            out[n] = (pm.inverted() @ m)
        return out

SIDE = {'L': 1, 'R': -1}      # L 은 +X 쪽
def fingers(P, side, curl, spread=0.0, index=None, thumb=None):
    sg = SIDE[side]
    for f in (2, 3, 4, 5):
        c = (index if (f == 2 and index is not None) else curl) * (1 + (f - 2) * 0.08)
        for j, k in ((1, 0.9), (2, 1.0), (3, 0.7)): P.r(f'finger{f}-{j}.{side}', 'y', sg * c * k)
        if spread: P.r(f'finger{f}-1.{side}', 'z', sg * spread * (f - 3.5))
    t = curl * 0.5 if thumb is None else thumb
    for j, k in ((1, 0.3), (2, 0.6), (3, 0.7)): P.r(f'finger1-{j}.{side}', 'z', -sg * t * k)

def arm(P, side, up, low, hand=None, hand_roll=0.0, up_roll=0.0):
    """위팔 · 아래팔 · 손이 볼 방향."""
    P.to(f'upperarm01.{side}', up, up_roll); P.to(f'lowerarm01.{side}', low)
    P.to(f'wrist.{side}', hand or low, hand_roll)

def base(t, P=None, amt=1.0, arms=True):
    """서 있는 기본 자세 + 숨쉬기 + 아주 작은 몸 흔들림. t 는 초."""
    P = P or Pose(); br = math.sin(t * 2 * math.pi / 4.0); sw = math.sin(t * 2 * math.pi / 8.0)
    P.r('spine03', 'x', -1.2 * br * amt).r('spine02', 'x', -0.8 * br * amt).r('spine01', 'x', 0.6 * br * amt)
    P.r('clavicle.L', 'y', -1.0 * br * amt).r('clavicle.R', 'y', 1.0 * br * amt)
    P.r('spine05', 'y', 0.6 * sw * amt).r('spine04', 'y', -0.4 * sw * amt).r('neck01', 'y', -0.3 * sw * amt)
    P.r('head', 'x', 0.5 * math.sin(t * 2 * math.pi / 8.0 + 1) * amt)
    if arms:
        for sd in 'LR':
            sg = SIDE[sd]; k = 0.012 * br * amt
            arm(P, sd, (sg * 0.16 + sg * k, -0.03, -1), (sg * 0.10, -0.22, -1), (sg * 0.04, -0.2, -1), hand_roll=0)
            fingers(P, sd, 22 + 2 * br * amt)
    return P

def key(P, f):
    for n, m in P.solve().items():
        b = PB[n]; q = m.to_quaternion()
        if b.rotation_quaternion.dot(q) < 0 and f > 0: q.negate()
        b.rotation_quaternion = q; b.keyframe_insert('rotation_quaternion', frame=f)
        if n == 'root': b.location = m.to_translation(); b.keyframe_insert('location', frame=f)

ease = lambda x: 0 if x <= 0 else 1 if x >= 1 else x * x * (3 - 2 * x)
def lerpP(a, b, k):
    """두 자세 사이. 방향은 섞고 돌림은 구면 보간."""
    P = Pose()
    for n in set(a.rot) | set(b.rot): P.rot[n] = a.rot.get(n, Quaternion()).slerp(b.rot.get(n, Quaternion()), k)
    for n in set(a.aim) | set(b.aim):
        da, ra = a.aim.get(n, b.aim.get(n)); db, rb = b.aim.get(n, a.aim.get(n)); P.aim[n] = (da.slerp(db, k), ra + (rb - ra) * k)
    P.loc = a.loc.lerp(b.loc, k); return P

FWD = Vector((0, -1, 0))
# 자세들(숨쉬기 위에 얹는다)
def p_wait(t):
    P = base(t)
    for sd in 'LR':
        sg = SIDE[sd]; arm(P, sd, (sg * 0.22, -0.10, -1), (-sg * 0.62, -0.62, -0.42), (-sg * 0.8, -0.3, -0.45), hand_roll=sg * 20); fingers(P, sd, 30)
    P.r('spine05', 'y', 1.2 * math.sin(t * 2 * math.pi / 6.0)); P.r('head', 'y', 2.0 * math.sin(t * 2 * math.pi / 6.0 + 0.6))
    return P
def p_receive(t):
    P = base(t); P.r('spine03', 'x', -5).r('neck02', 'x', -4)
    arm(P, 'R', (-0.18, -0.55, -0.8), (-0.02, -1, 0.12), (0.0, -1, 0.05), hand_roll=-95); fingers(P, 'R', 8, thumb=5)
    return P
def p_give(t):
    P = base(t); P.r('spine03', 'x', -6).r('neck02', 'x', -3)
    for sd in 'LR':
        sg = SIDE[sd]; arm(P, sd, (sg * 0.2, -0.6, -0.75), (-sg * 0.22, -1, 0.1), (-sg * 0.3, -1, 0.05), hand_roll=sg * 60); fingers(P, sd, 28, thumb=20)
    return P
def p_card(t):
    P = base(t); P.r('spine03', 'x', -4).r('spine04', 'z', -8).r('head', 'z', -6)
    arm(P, 'R', (-0.35, -0.5, -0.8), (-0.35, -0.9, -0.25), (-0.3, -0.9, -0.3), hand_roll=-70); fingers(P, 'R', 6, spread=3, thumb=4)
    return P
def p_point(t, side='R'):
    sg = SIDE[side]; P = base(t); P.r('spine04', 'z', sg * 10).r('head', 'z', sg * 16).r('neck02', 'z', sg * 8)
    d = Vector((sg * 0.72, -0.66, 0.02)); arm(P, side, d + Vector((0, 0, -0.18)), d + Vector((0, 0, 0.10)), d, hand_roll=-sg * 10)
    fingers(P, side, 78, index=4, thumb=40)
    return P
def p_bow(t, k):
    P = base(t); P.r('spine05', 'x', -9 * k).r('spine03', 'x', -8 * k).r('neck01', 'x', -6 * k).r('head', 'x', -5 * k); return P
def p_wave(t, w):
    P = base(t); a = math.sin(w * math.pi * 2) * 0.22
    arm(P, 'R', (-0.55, -0.35, -0.55), (-0.25 + a, -0.35, 1), (-0.2 + a * 1.6, -0.3, 1), hand_roll=160); fingers(P, 'R', 5, spread=4, thumb=3)
    return P
def p_scan_hold(t):
    P = base(t); P.r('spine03', 'x', -7).r('neck02', 'x', -9).r('head', 'x', -6)
    arm(P, 'L', (0.25, -0.5, -0.8), (-0.25, -0.95, -0.05), (-0.3, -0.9, -0.1), hand_roll=70); fingers(P, 'L', 32, thumb=24)
    arm(P, 'R', (-0.3, -0.35, -0.9), (0.05, -0.9, 0.0), (0.2, -0.9, -0.2), hand_roll=-40); fingers(P, 'R', 55, index=30, thumb=35)
    return P
def p_scan_hit(t):
    P = p_scan_hold(t)
    arm(P, 'R', (-0.22, -0.5, -0.82), (0.22, -0.95, 0.02), (0.4, -0.85, -0.25), hand_roll=-40)
    return P

CLIPS = {}
def bake(name, secs, fn, loop=True):
    act = bpy.data.actions.new(name); rig.animation_data_create(); rig.animation_data.action = act
    n = int(round(secs * FPS)); step = 3
    frames = list(range(0, n, step)) + [n]
    for f in frames:
        t = f / FPS; key(fn(t if not (loop and f == n) else 0.0, f / n), f)
    act.use_fake_user = True; CLIPS[name] = act; rig.animation_data.action = None
    return act
bake('idle', 8, lambda t, u: base(t))
bake('wait', 12, lambda t, u: p_wait(t))                              # 12초: 숨(4) · 흔들림(8, 6)이 모두 맞아떨어진다... 6은 12에 맞는다
bake('receive', 8, lambda t, u: p_receive(t))
bake('give', 8, lambda t, u: p_give(t))
bake('card', 8, lambda t, u: p_card(t))
bake('point_r', 8, lambda t, u: p_point(t, 'R'))
bake('point_l', 8, lambda t, u: p_point(t, 'L'))
bake('scan_ready', 8, lambda t, u: p_scan_hold(t))
# 한 번 하고 끝나는 것
bake('greet', 2.8, lambda t, u: lerpP(lerpP(base(t), p_wave(t, u * 2.2), ease(min(u / 0.2, (1 - u) / 0.22))), p_bow(t, 1), 0.0) if True else None, loop=False)
bake('bow', 2.0, lambda t, u: p_bow(t, math.sin(ease(u) * math.pi)), loop=False)
bake('scan', 1.6, lambda t, u: lerpP(p_scan_hold(t), p_scan_hit(t), math.sin(ease(u) * math.pi)), loop=False)
# 얼굴만: 눈 깜빡임 · 입 벌림 · 웃음(다른 움직임 위에 덧얹는다)
def face_clip(name, secs, fn):
    act = bpy.data.actions.new(name); rig.animation_data.action = act; n = int(round(secs * FPS))
    names = None
    for f in range(0, n + 1):
        P = fn(f / n); sol = P.solve(); names = names or list(P.rot)
        for b in names:
            q = sol[b].to_quaternion(); PB[b].rotation_quaternion = q; PB[b].keyframe_insert('rotation_quaternion', frame=f)
    act.use_fake_user = True; CLIPS[name] = act; rig.animation_data.action = None
    for b in names: PB[b].rotation_quaternion = Quaternion()
LID_UP = float(os.environ.get('LID_UP', -30)); LID_LO = float(os.environ.get('LID_LO', 6))
def p_blink(k):
    P = Pose()
    for sd in 'LR': P.r(f'orbicularis03.{sd}', 'x', -LID_UP * k); P.r(f'orbicularis04.{sd}', 'x', -LID_LO * k)
    return P
def p_jaw(k):
    P = Pose(); P.r('jaw', 'x', float(os.environ.get('JAW', 11)) * k); return P
def p_smile(k):
    P = Pose()
    for sd in 'LR':
        sg = SIDE[sd]
        for b in (f'oris07.{sd}', f'oris03.{sd}', f'levator05.{sd}'):
            if b in PB: P.r(b, 'y', sg * float(os.environ.get('SMILE', 9)) * k)
    return P
face_clip('blink', 0.2, lambda u: p_blink(math.sin(u * math.pi)))
face_clip('jaw', 1.0, p_jaw)          # 0 다문 입 → 1 벌린 입. 화면에서 말소리에 맞춰 시간을 옮긴다
face_clip('smile', 1.0, p_smile)
bpy.ops.object.mode_set(mode='OBJECT')

# ───────────────────────── 내보내기
rig['temp'] = ','.join(TEMP)
rig['about'] = 'MakeHuman base mesh + targets + rig (CC0). Built with MPFB. Animations authored in tools/make_clerk2.py.'
for a in bpy.data.actions: a.use_fake_user = True
# 움직임마다 따로 내보내도록 줄(NLA)에 올린다
ad = rig.animation_data
for name, act in CLIPS.items():
    tr = ad.nla_tracks.new(); tr.name = name; st = tr.strips.new(name, 0, act); st.name = name
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
    if o == rig or o.parent == rig: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath(OUT), export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='NLA_TRACKS',
                          export_skins=True, export_extras=True, export_yup=True, export_apply=False, export_image_format='JPEG', export_jpeg_quality=85,
                          export_optimize_animation_size=True, export_optimize_animation_keep_anim_armature=False, export_force_sampling=True, export_frame_step=3,
                          export_morph=False, export_def_bones=False)
tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
print('CLERK2', json.dumps({'out': os.path.abspath(OUT), 'kb': os.path.getsize(OUT) // 1024, 'tris': tris, 'bones': len(rig.data.bones), 'clips': list(CLIPS), 'temp': TEMP}))
