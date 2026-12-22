"""그림 카드 첫 벌 열아홉 장 + 길잡이의 지금-다음 여덟 장 (bpy, 화면 없이 실행)
   blender -b --python special/cards/tools/make_cards.py -- special/cards [카드 key …] [--samples 160] [--sheet] [--store 가게앞.jpg] [--garden 화단.jpg]
   · key 를 주지 않으면 블렌더로 짓는 열일곱 장과 한 판 그림을 모두 다시 찍는다. --sheet 는 한 판 그림(_sheet.jpg)만 다시 찍는다.
   · store 카드는 편의점 조각의 실제 화면을 잘라 쓴다(--store 로 1200×675 그림을 준다).
   블렌더 좌표: X 오른쪽 · Y 안쪽(벽 쪽) · Z 위. 1 = 1m. 카메라는 늘 −Y 쪽에서 본다.
   모든 카드가 같은 무대 규칙을 쓴다: 물건 크기 S 에 맞춰 카메라 거리 · 조리개 · 빛 상자가 같이 커지고,
   뒤에는 같은 벽(크림색 + 청록 띠 + 나무 걸레받이)이 흐리게 선다.
"""
import bpy, bmesh, sys, os, math, random
from mathutils import Vector, Matrix, Euler, noise

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else '.')
IMGDIR = os.path.join(OUT, 'img')
SAMPLES = 160; STORE = None; GARDEN = None; SHEET = False; KEYS = []
i = 1
while i < len(argv):
    a = argv[i]
    if a == '--samples': SAMPLES = int(argv[i + 1]); i += 1
    elif a == '--store': STORE = os.path.abspath(argv[i + 1]); i += 1
    elif a == '--garden': GARDEN = os.path.abspath(argv[i + 1]); i += 1
    elif a == '--sheet': SHEET = True
    else: KEYS.append(a)
    i += 1
W, H = [int(v) for v in os.environ.get('CARD_SIZE', '800x600').split('x')]   # 홈의 문 그림처럼 크게 찍을 때만 CARD_SIZE=1200x900
rad = math.radians

TEAL, YEL, CORAL, BLUE, GREEN, RED, PURPLE, PINK, CREAM, ORANGE = '#2f7f86', '#f2c14e', '#e07a5f', '#5b8fc7', '#7fb069', '#d9534f', '#9b7fc4', '#f0a6b8', '#f4efe4', '#ef8f3a'
WALL = '#ebe4d6'

# ───────────────────────── 바탕
def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

MAT = {}; STACK = []; rnd = random.Random(1)

def reset(seed=1):
    global rnd
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MAT.clear(); STACK.clear(); rnd = random.Random(seed)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    c = s.cycles; c.samples = SAMPLES; c.use_denoising = True; c.device = 'CPU'
    try: c.denoiser = 'OPENIMAGEDENOISE'
    except Exception as e: print('denoiser', e)
    c.max_bounces = 32; c.transmission_bounces = 32; c.transparent_max_bounces = 32; c.glossy_bounces = 16
    c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 6.0
    s.render.resolution_x = W; s.render.resolution_y = H; s.render.resolution_percentage = 100
    s.render.threads_mode = 'AUTO'
    for vt in ((os.environ.get('CARD_VIEW'),) if os.environ.get('CARD_VIEW') else ()) + ('Standard', 'AgX', 'Filmic'):
        try: s.view_settings.view_transform = vt; break
        except Exception as e: print('view', vt, e)
    for lk in ('None',):
        try: s.view_settings.look = lk; break
        except Exception as e: pass
    print('VIEW', s.view_settings.view_transform, s.view_settings.look)
    s.view_settings.exposure = 0.0
    return s

def link(o):
    bpy.context.scene.collection.objects.link(o)
    if STACK: o.parent = STACK[-1]
    return o

class G:
    """안에서 만든 것들을 한 덩어리로 묶어 옮기고 돌린다."""
    def __init__(s, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.0):
        e = bpy.data.objects.new('g', None); link(e); e.location = loc; e.rotation_euler = rot
        e.scale = (scale, scale, scale) if isinstance(scale, (int, float)) else scale; s.e = e
    def __enter__(s): STACK.append(s.e); return s.e
    def __exit__(s, *a): STACK.pop()

# ───────────────────────── 재질
def _new(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = [n for n in nt.nodes if n.bl_idname == 'ShaderNodeBsdfPrincipled'][0]
    MAT[name] = m; return m, nt, b

def _coord(nt, scale=(1, 1, 1)):
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = scale; nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); return mp

def _bump(nt, b, src, strength, dist=0.002):
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = strength; bp.inputs['Distance'].default_value = dist
    nt.links.new(src, bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); return bp

def M(name, color='#cccccc', rough=0.5, metal=0.0, **k):
    """물리 기반 재질 하나. bump=(얼룩 크기, 세기[, 거리]) 로 잔 요철을 넣는다."""
    if name in MAT: return MAT[name]
    m, nt, b = _new(name)
    b.inputs['Base Color'].default_value = (*lin(color), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for key, inp in (('trans', 'Transmission Weight'), ('ior', 'IOR'), ('coat', 'Coat Weight'), ('coat_rough', 'Coat Roughness'), ('sheen', 'Sheen Weight'),
                     ('sss', 'Subsurface Weight'), ('estr', 'Emission Strength'), ('alpha', 'Alpha'), ('spec', 'Specular IOR Level')):
        if key in k: b.inputs[inp].default_value = k[key]
    if 'sss' in k: b.inputs['Subsurface Scale'].default_value = k.get('sss_scale', 0.01)
    if 'emit' in k: b.inputs['Emission Color'].default_value = (*lin(k['emit']), 1); b.inputs['Emission Strength'].default_value = k.get('estr', 1.0)
    if 'bump' in k:
        bp = k['bump']; n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bp[0]; n.inputs['Detail'].default_value = 4
        nt.links.new(_coord(nt).outputs['Vector'], n.inputs['Vector']); _bump(nt, b, n.outputs['Fac'], bp[1], bp[2] if len(bp) > 2 else 0.002)
    if 'tex' in k:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = k['tex']; t.extension = 'EXTEND'; nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    return m

def wood(name, c1='#c79a66', c2='#a9794a', rough=0.45, scale=1.0, axis='X', coat=0.0):
    """결이 있는 나무. axis 가 결의 방향."""
    if name in MAT: return MAT[name]
    m, nt, b = _new(name)
    sc = {'X': (1.2, 26, 26), 'Y': (26, 1.2, 26), 'Z': (26, 26, 1.2)}[axis]
    mp = _coord(nt, tuple(v * scale for v in sc))
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.0; n.inputs['Detail'].default_value = 6; n.inputs['Distortion'].default_value = 1.4
    nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = 0.32; r.color_ramp.elements[0].color = (*lin(c2), 1)
    r.color_ramp.elements[1].position = 0.7; r.color_ramp.elements[1].color = (*lin(c1), 1)
    nt.links.new(n.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    _bump(nt, b, n.outputs['Fac'], 0.12, 0.001)
    return m

def bricks(name, c1, c2, mortar, bw, rh, ms=0.003, rough=0.4, offset=0.5, grain=0.0, coat=0.0, bumpd=0.002, scale=1.0):
    """널마루(offset 0.5, 길쭉한 벽돌) 와 타일(offset 0) 을 같은 틀로 만든다."""
    if name in MAT: return MAT[name]
    m, nt, b = _new(name)
    mp = _coord(nt, (scale, scale, scale))
    br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = offset; br.inputs['Scale'].default_value = 1.0
    br.inputs['Color1'].default_value = (*lin(c1), 1); br.inputs['Color2'].default_value = (*lin(c2), 1); br.inputs['Mortar'].default_value = (*lin(mortar), 1)
    br.inputs['Mortar Size'].default_value = ms; br.inputs['Brick Width'].default_value = bw; br.inputs['Row Height'].default_value = rh
    try: br.inputs['Mortar Smooth'].default_value = 0.3
    except Exception: pass
    nt.links.new(mp.outputs['Vector'], br.inputs['Vector'])
    col = br.outputs['Color']
    if grain:
        mp2 = _coord(nt, (1.5 * scale, 40 * scale, 40 * scale)); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value = 5; n.inputs['Distortion'].default_value = 1.0
        nt.links.new(mp2.outputs['Vector'], n.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB'); g0 = 1 - grain; r.color_ramp.elements[0].color = (g0, g0, g0, 1); r.color_ramp.elements[1].color = (1, 1, 1, 1)
        nt.links.new(n.outputs['Fac'], r.inputs['Fac'])
        mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'MULTIPLY'; mx.inputs['Fac'].default_value = 1.0
        nt.links.new(col, mx.inputs['Color1']); nt.links.new(r.outputs['Color'], mx.inputs['Color2']); col = mx.outputs['Color']
    nt.links.new(col, b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat
    inv = nt.nodes.new('ShaderNodeInvert'); nt.links.new(br.outputs['Fac'], inv.inputs['Color']); _bump(nt, b, inv.outputs['Color'], 0.6, bumpd)
    return m

def glass(name, color='#ffffff', ior=1.5, rough=0.0, shadow=0.95):
    """유리 · 물. 빛이 꺾여 지나간다. 그림자는 빛이 새는 만큼 옅게 한다."""
    if name in MAT: return MAT[name]
    m, nt, b = _new(name)
    b.inputs['Base Color'].default_value = (*lin(color), 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Transmission Weight'].default_value = 1.0; b.inputs['IOR'].default_value = ior
    _leak(nt, b, color, shadow)
    return m

def _leak(nt, b, color, shadow):
    out = [n for n in nt.nodes if n.bl_idname == 'ShaderNodeOutputMaterial'][0]
    lp = nt.nodes.new('ShaderNodeLightPath'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); c = lin(color)
    tr.inputs['Color'].default_value = (shadow * (0.5 + 0.5 * c[0]), shadow * (0.5 + 0.5 * c[1]), shadow * (0.5 + 0.5 * c[2]), 1)
    mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Shadow Ray'], mx.inputs['Fac']); nt.links.new(b.outputs['BSDF'], mx.inputs[1]); nt.links.new(tr.outputs['BSDF'], mx.inputs[2])
    nt.links.new(mx.outputs['Shader'], out.inputs['Surface'])

def std():
    """편의점 조각과 같은 이름 · 같은 색의 재질들."""
    M('teal', TEAL, 0.4); M('teal_gloss', TEAL, 0.22, coat=0.4); M('plastic_white', '#f4f4f2', 0.35); M('plastic_dark', '#26292c', 0.4)
    M('chrome', '#e8eaec', 0.12, 1.0); M('alu', '#c9ccd0', 0.3, 0.95); M('rubber', '#1c1d1f', 0.85); M('metal_frame', '#3a3f43', 0.35, 0.9)
    M('wall', WALL, 0.9, bump=(180, 0.08, 0.0005)); M('paper', '#eceae2', 0.7); M('ceramic', '#f6f5f1', 0.08, coat=0.6)
    wood('wood', '#c79a66', '#a9794a'); wood('wood_light', '#dfc195', '#c9a474'); wood('wood_dark', '#8a633f', '#6e4c30')
    wood('desk', '#d9b98a', '#c39f6c', rough=0.38, scale=0.35, coat=0.25)
    bricks('planks', '#cfa873', '#c0965f', '#7a5a3a', 1.1, 0.11, 0.002, rough=0.32, grain=0.22, coat=0.3, bumpd=0.0008)
    bricks('gymfloor', '#e3bf85', '#d9b274', '#9a7648', 1.4, 0.07, 0.0012, rough=0.16, grain=0.14, coat=0.7, bumpd=0.0004)
    bricks('tile_floor', '#e9e6df', '#e4e1d9', '#bdb8ad', 0.3, 0.3, 0.004, rough=0.2, offset=0.0, coat=0.3, bumpd=0.001)
    bricks('tile_wall', '#eee9dd', '#ebe5d8', '#cfc8ba', 0.1, 0.1, 0.0025, rough=0.16, offset=0.0, coat=0.5, bumpd=0.0008)
    M('counter', '#f2efe8', 0.22, coat=0.3); M('laminate', '#efe7d6', 0.35, coat=0.2)

# ───────────────────────── 모양
def add(name, vs, fs, m, smooth=True, sharp=42, uvs=None, fmats=None, wn=False):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs], [], [tuple(f) for f in fs])
    for mm in (m if isinstance(m, (list, tuple)) else [m]): me.materials.append(MAT[mm] if isinstance(mm, str) else mm)
    if fmats:
        for p, k in zip(me.polygons, fmats): p.material_index = k
    if uvs:
        uv = me.uv_layers.new(name='uv')
        for p, fu in zip(me.polygons, uvs):
            if fu:
                for li, t in zip(p.loop_indices, fu): uv.data[li].uv = t
    if not uvs:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        try: me.set_sharp_from_angle(angle=rad(sharp))
        except Exception as e: print('sharp', e)
    me.update(); o = bpy.data.objects.new(name, me); link(o)
    if wn:
        md = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); md.keep_sharp = True; md.weight = 100
    return o

def _bm_obj(bm, m, name='o', smooth=True, sharp=42, wn=True):
    bm.verts.ensure_lookup_table()
    vs = [v.co.copy() for v in bm.verts]; fs = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    return add(name, vs, fs, m, smooth, sharp, wn=wn)

def rbox(m, sx, sy, sz, loc=(0, 0, 0), bevel=0.004, seg=3, rot=(0, 0, 0)):
    """모서리를 둥글린 상자. loc 은 한가운데."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co.x *= sx; v.co.y *= sy; v.co.z *= sz
    b = min(bevel, 0.48 * min(sx, sy, sz))
    if b > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=0.5, affect='EDGES')
    o = _bm_obj(bm, m, 'box'); o.location = loc; o.rotation_euler = rot; return o

def B(m, x0, x1, y0, y1, z0, z1, bevel=0.004, seg=3):
    return rbox(m, abs(x1 - x0), abs(y1 - y0), abs(z1 - z0), ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), bevel, seg)

def lathe(m, prof, loc=(0, 0, 0), seg=56, rot=(0, 0, 0), scale=(1, 1, 1), smooth=True, sharp=50, closed=False):
    """(반지름, 높이) 줄을 Z 축으로 돌린다. 반지름 0 인 끝은 한 점으로 모은다. closed 면 줄의 끝과 처음을 잇는다."""
    vs, fs, rings = [], [], []
    for r, z in prof:
        if r < 1e-9: rings.append([len(vs)]); vs.append((0, 0, z))
        else:
            rings.append(list(range(len(vs), len(vs) + seg)))
            for k in range(seg): a = 2 * math.pi * k / seg; vs.append((r * math.cos(a), r * math.sin(a), z))
    pairs = list(zip(rings[:-1], rings[1:])) + ([(rings[-1], rings[0])] if closed else [])
    for A, Bn in pairs:
        for k in range(seg):
            k2 = (k + 1) % seg
            if len(A) == 1 and len(Bn) == 1: continue
            if len(A) == 1: fs.append((A[0], Bn[k], Bn[k2]))
            elif len(Bn) == 1: fs.append((A[k], A[k2], Bn[0]))
            else: fs.append((A[k], A[k2], Bn[k2], Bn[k]))
    if not closed:
        if len(rings[0]) > 1: fs.append(tuple(reversed(rings[0])))
        if len(rings[-1]) > 1: fs.append(tuple(rings[-1]))
    o = add('lathe', vs, fs, m, smooth, sharp); o.location = loc; o.rotation_euler = rot; o.scale = scale; return o

def cyl(m, r, z0, z1, loc=(0, 0, 0), seg=40, bevel=0.0, rot=(0, 0, 0), r1=None):
    r1 = r if r1 is None else r1
    if bevel: prof = [(0, z0), (r - bevel, z0), (r, z0 + bevel), (r1, z1 - bevel), (r1 - bevel, z1), (0, z1)]
    else: prof = [(0, z0), (r, z0), (r1, z1), (0, z1)]
    return lathe(m, prof, loc, seg, rot)

def tube(m, pts, r, radii=None, cyclic=False, res=10, bres=5, caps=True, kind='BEZIER'):
    """점들을 부드럽게 잇는 둥근 막대. radii 로 굵기를 점마다 바꾼다."""
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = bres; cu.resolution_u = res; cu.use_fill_caps = caps
    sp = cu.splines.new(kind)
    if kind == 'BEZIER':
        sp.bezier_points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            bp = sp.bezier_points[i]; bp.co = p; bp.handle_left_type = 'AUTO'; bp.handle_right_type = 'AUTO'; bp.radius = radii[i] if radii else 1.0
    else:
        sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts): sp.points[i].co = (*p, 1); sp.points[i].radius = radii[i] if radii else 1.0
    sp.use_cyclic_u = cyclic
    cu.materials.append(MAT[m] if isinstance(m, str) else m)
    o = bpy.data.objects.new('tube', cu); link(o); return o

def ring(m, R, r, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), n=24):
    o = tube(m, [(R * math.cos(2 * math.pi * k / n), R * math.sin(2 * math.pi * k / n), 0) for k in range(n)], r, cyclic=True, res=4)
    o.location = loc; o.rotation_euler = rot; o.scale = scale; return o

def ball(m, r, loc=(0, 0, 0), scale=(1, 1, 1), seg=40, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r)
    o = _bm_obj(bm, m, 'ball', sharp=80, wn=False); o.location = loc; o.scale = scale; o.rotation_euler = rot; return o

def blob(m, r, loc=(0, 0, 0), scale=(1, 1, 1), amp=0.2, freq=1.5, seed=0, sub=3, rot=(0, 0, 0)):
    """울퉁불퉁한 덩어리(잎 뭉치 · 밥 · 구긴 종이 · 돌)."""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    for v in bm.verts:
        p = v.co * freq + Vector((seed * 7.3, seed * 1.9, seed * 3.1))
        k = r * (1 + amp * (noise.noise(p) + 0.5 * noise.noise(p * 2.7)))
        v.co = v.co * k
    o = _bm_obj(bm, m, 'blob', sharp=80, wn=False); o.location = loc; o.scale = scale; o.rotation_euler = rot; return o

def prism(m, pts, y0, y1, bevel=0.002, seg=2, loc=(0, 0, 0), rot=(0, 0, 0)):
    """(x, z) 옆모습을 Y 쪽으로 밀어낸 덩어리."""
    bm = bmesh.new(); vs = [bm.verts.new((x, y0, z)) for x, z in pts]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)]: v.co.y = y1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if bevel > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg, profile=0.5, affect='EDGES')
    o = _bm_obj(bm, m, 'prism'); o.location = loc; o.rotation_euler = rot; return o

def quad(m, x0, x1, y0, y1, z, uv=False):
    return add('quad', [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], m, smooth=False, uvs=[[(0, 0), (1, 0), (1, 1), (0, 1)]] if uv else None)

def arcbox(m, r0, r1, z0, z1, a0, a1, n=10):
    """둥근 테의 한 토막."""
    vs, fs = [], []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n; c, s = math.cos(a), math.sin(a)
        vs += [(r0 * c, r0 * s, z0), (r1 * c, r1 * s, z0), (r1 * c, r1 * s, z1), (r0 * c, r0 * s, z1)]
    for i in range(n):
        o = i * 4
        for k in range(4): fs.append((o + k, o + (k + 1) % 4, o + 4 + (k + 1) % 4, o + 4 + k))
    fs.append((0, 1, 2, 3)); fs.append((n * 4 + 3, n * 4 + 2, n * 4 + 1, n * 4))
    return add('arc', vs, fs, m, sharp=40)

def tree(x, y, s=1.0, seed=0):
    with G((x, y, 0), scale=s):
        tube('bark', [(0, 0, 0), (0.03, 0, 1.0), (-0.04, 0.03, 2.1), (0.02, 0, 3.0)], 0.14, radii=[1.2, 0.95, 0.8, 0.5])
        for k in range(6):
            a = k * 1.05 + seed
            blob(('leaf_a', 'leaf_b', 'leaf_c')[k % 3], 0.85, (math.cos(a) * 0.75, math.sin(a) * 0.75, 3.3 + (k % 3) * 0.45), amp=0.25, seed=seed + k)
        blob('leaf_a', 1.0, (0, 0, 4.0), amp=0.25, seed=seed + 9)

# ───────────────────────── 무대 · 카메라 · 빛
def stage(S, ground, wy=None, wall='wall', band=None, skirt=None, gsize=30):
    """바닥(또는 책상 위)과 뒤의 벽. 벽에는 청록 띠와 나무 걸레받이가 있다."""
    wy = 2.2 * S if wy is None else wy; g = gsize * max(S, 0.3)
    quad(ground, -g, g, -g, wy, 0)
    add('wallq', [(-g, wy, 0), (g, wy, 0), (g, wy, g), (-g, wy, g)], [(0, 1, 2, 3)], wall, smooth=False)
    sk = 0.10 * S if skirt is None else skirt
    if sk > 0: B('wood', -g, g, wy - 0.022 * max(S, 0.4), wy + 0.01, 0, sk, 0.006 * max(S, 0.4))
    z0, z1 = band if band else (0.30 * S, 0.46 * S)
    B('teal', -g, g, wy - 0.006 * max(S, 0.4), wy + 0.01, z0, z1, 0.002 * max(S, 0.4))
    return wy

def world(cam_color=WALL, strength=0.4):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'], sep.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position = 0.35; e[0].color = (0.55, 0.47, 0.38, 1); e[1].position = 0.62; e[1].color = (1.0, 0.98, 0.95, 1)
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; mr.inputs['From Max'].default_value = 1
    nt.links.new(sep.outputs['Z'], mr.inputs['Value']); nt.links.new(mr.outputs['Result'], r.inputs['Fac'])
    b1 = nt.nodes.new('ShaderNodeBackground'); b1.inputs['Strength'].default_value = strength; nt.links.new(r.outputs['Color'], b1.inputs['Color'])
    b2 = nt.nodes.new('ShaderNodeBackground'); b2.inputs['Color'].default_value = (*lin(cam_color), 1); b2.inputs['Strength'].default_value = 1.0
    lp = nt.nodes.new('ShaderNodeLightPath'); mx = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac']); nt.links.new(b1.outputs['Background'], mx.inputs[1]); nt.links.new(b2.outputs['Background'], mx.inputs[2])
    nt.links.new(mx.outputs['Shader'], out.inputs['Surface'])

def light(kind, loc, target, power, size=1.0, color=(1, 1, 1)):
    l = bpy.data.lights.new('l', kind); l.energy = power; l.color = color
    if kind == 'AREA': l.shape = 'DISK'; l.size = size
    if kind == 'SUN': l.angle = size
    o = bpy.data.objects.new('l', l); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

EL_TOP, EL_FRONT, AZ, LENS, DIST, EXPOSURE = 24.0, 10.0, 12.0, 70.0, 5.6, -0.8
def shoot(target, S, el=EL_TOP, az=AZ, blur=0.2, key=1.0, fill=1.0, sky=None, wstr=0.4, exposure=0.0, dist=DIST):
    """모든 카드가 쓰는 카메라와 빛. S(물건 크기)에 맞춰 거리 · 조리개 · 빛 상자가 같이 커진다."""
    s = bpy.context.scene; t = Vector(target); d = dist * S; a, e = rad(az), rad(el)
    cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); s.collection.objects.link(co); s.camera = co
    co.location = t + d * Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
    cam.lens = LENS; cam.sensor_width = 36; cam.clip_start = 0.05 * S; cam.clip_end = 2000
    cam.dof.use_dof = blur > 0; cam.dof.focus_distance = d
    if blur > 0: cam.dof.aperture_fstop = (LENS / 1000.0) / (blur * S)
    light("AREA", t + S * Vector((-3.4, -3.2, 4.8)), t, 700 * key * S * S, 3.4 * S, (1.0, 0.975, 0.94))        # 왼쪽 위 창에서 드는 빛
    light('AREA', t + S * Vector((4.2, -3.6, 1.6)), t, 110 * fill * S * S, 4.5 * S, (0.92, 0.96, 1.0))         # 오른쪽에서 받쳐 주는 빛
    light('AREA', t + S * Vector((1.6, 1.4, 4.6)), t, 200 * key * S * S, 2.0 * S, (1.0, 0.97, 0.92))           # 뒤에서 가장자리를 살리는 빛
    world(sky or WALL, wstr); s.view_settings.exposure = EXPOSURE + exposure + float(os.environ.get('CARD_EXP', '0'))

def render(path):
    s = bpy.context.scene; im = s.render.image_settings
    try: im.media_type = 'IMAGE'
    except Exception: pass
    im.file_format = 'JPEG'; im.quality = 90; im.color_mode = 'RGB'
    s.render.filepath = path; bpy.ops.render.render(write_still=True); print('WROTE', path)

def picture(name):
    p = os.path.join(IMGDIR, name)
    return bpy.data.images.load(p) if os.path.exists(p) else None

# ═════════════════════════ 카드
def pencil(length=0.175, col=YEL, r=0.0036):
    """누워 있는 연필(+X 쪽이 심)."""
    M('pencil_' + col, col, 0.3, coat=0.5); M('pencil_wood', '#e2c49a', 0.6); M('graphite', '#3a3a3d', 0.35, 0.3); M('eraser', '#e89aa5', 0.7); M('ferrule', '#d6c38a', 0.25, 1.0)
    with G() as g:
        L = length; c = rad(90)
        lathe('pencil_' + col, [(0, 0), (r, 0), (r, L - 0.03), (0, L - 0.03)], seg=6, rot=(0, c, 0), smooth=False)
        lathe('pencil_wood', [(r * 0.98, L - 0.03), (0.0012, L - 0.006)], seg=24, rot=(0, c, 0))
        lathe('graphite', [(0.0012, L - 0.006), (0.0002, L), (0, L)], seg=16, rot=(0, c, 0))
        lathe('ferrule', [(0, -0.012), (r * 1.06, -0.012), (r * 1.06, 0.0), (0, 0)], seg=24, rot=(0, c, 0))
        lathe('eraser', [(0, -0.021), (r * 0.8, -0.021), (r, -0.019), (r, -0.012), (0, -0.012)], seg=24, rot=(0, c, 0))
    return g

def card_study():
    std(); S = 0.128; stage(S, 'desk')
    M('cover', TEAL, 0.5, bump=(400, 0.1, 0.0003)); M('rule', '#6fa5c4', 0.7); M('rule_red', '#e2807a', 0.7); M('eraser_w', '#f3f3f0', 0.6); M('sleeve', BLUE, 0.5)
    with G((-0.012, 0.005, 0), (0, 0, rad(7))):
        rbox('cover', 0.306, 0.215, 0.003, (0, 0, 0.0015), 0.0012)
        for sx in (-1, 1):
            rbox('paper', 0.146, 0.205, 0.006, (sx * 0.0755, 0, 0.006), 0.0015)
            for k in range(11): quad('rule', sx * 0.0755 - 0.066, sx * 0.0755 + 0.066, 0.082 - k * 0.0165, 0.0829 - k * 0.0165, 0.00912)
            quad('rule_red', sx * 0.0755 - 0.052, sx * 0.0755 - 0.0511, -0.098, 0.098, 0.00913)
        for k in range(17): ring('chrome', 0.0062, 0.0007, (0, -0.092 + k * 0.0115, 0.0065), (rad(90), 0, 0))
    with G((-0.02, -0.02, 0.0128), (0, 0, rad(-22))): pencil()
    with G((-0.11, -0.135, 0.0038), (0, 0, rad(9))): pencil(0.15, CORAL)
    with G((0.105, -0.128, 0), (0, 0, rad(-15))):
        rbox('eraser_w', 0.042, 0.02, 0.011, (0, 0, 0.0055), 0.003); rbox('sleeve', 0.026, 0.0206, 0.0116, (0.004, 0, 0.0056), 0.0015)
    return dict(target=(0.005, -0.005, 0.01), S=S, blur=0.15)

def page(m, w, d, x0=0.0, x1=1.0, y0=0.0, y1=1.0, dz=0.0, sx=1, n=28, solid=True, tex=False):
    """펼친 책의 한쪽. 책등(x=0) 가까이에서 불룩 솟았다가 가장자리로 내려간다. sx=-1 이면 왼쪽."""
    def z(u): return 0.004 + 0.022 * (u ** 0.5) * ((1 - u) ** 0.8) * 1.6 + 0.006 * (1 - u)
    vs, fs, uvs = [], [], []
    for i in range(n + 1):
        u = x0 + (x1 - x0) * i / n; x = sx * u * w
        vs += [(x, -d / 2 + y0 * d, z(u) + dz), (x, -d / 2 + y1 * d, z(u) + dz)]
    for i in range(n):
        fs.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1)); a, b = i / n, (i + 1) / n
        if sx < 0: a, b = 1 - a, 1 - b
        uvs.append([(a, 0), (b, 0), (b, 1), (a, 1)])
    if solid:
        o = len(vs)
        for i in range(n + 1): vs += [(vs[2 * i][0], vs[2 * i][1], 0), (vs[2 * i + 1][0], vs[2 * i + 1][1], 0)]
        for i in range(n):
            fs.append((2 * i, 2 * i + 2, o + 2 * i + 2, o + 2 * i)); fs.append((2 * i + 1, 2 * i + 3, o + 2 * i + 3, o + 2 * i + 1)); uvs += [None, None]
        fs.append((2 * n, 2 * n + 1, o + 2 * n + 1, o + 2 * n)); uvs.append(None)
    return add('page', vs, fs, m, sharp=60, uvs=uvs if tex else None)

def card_morning():
    std(); S = 0.185; stage(S, 'desk')
    M('cover', CORAL, 0.5); M('page_edge', '#efe9dc', 0.8)
    a, b = picture('landscape.jpg'), picture('break.jpg')
    M('pic_a', '#9cc3d6', 0.45, **({'tex': a} if a else {})); M('pic_b', '#f2c14e', 0.45, **({'tex': b} if b else {}))
    with G((0, 0.0, 0), (0, 0, rad(-6))):
        rbox('cover', 0.50, 0.30, 0.004, (0, 0, 0.002), 0.0015)
        for sx, pm in ((-1, 'pic_a'), (1, 'pic_b')):
            with G((0, 0, 0.004)):
                page('paper', 0.238, 0.285, sx=sx)
                page(pm, 0.238, 0.285, 0.10, 0.93, 0.14, 0.90, dz=0.0004, sx=sx, solid=False, tex=True)
    M('cr_r', RED, 0.45); M('cr_b', BLUE, 0.45); M('cr_g', GREEN, 0.45); M('cr_y', YEL, 0.45); M('cr_wrap', '#f3eee2', 0.7)
    for k, (m, x, y, rz) in enumerate((('cr_r', 0.245, -0.165, 20), ('cr_b', 0.275, -0.14, 48), ('cr_g', -0.27, -0.17, -30), ('cr_y', 0.30, -0.19, 5))):
        with G((x, y, 0.0055), (0, rad(90), rad(rz))):
            lathe(m, [(0, 0), (0.0052, 0), (0.0055, 0.002), (0.0055, 0.062), (0.0018, 0.078), (0, 0.079)], seg=20)
            lathe('cr_wrap', [(0.0057, 0.012), (0.0057, 0.05)], seg=20)
    return dict(target=(0.0, -0.01, 0.02), S=S)

def card_water():
    std(); S = 0.105; stage(S, 'desk')
    glass('glass', '#f4fbfb', 1.5); glass('water', '#d8eef4', 1.33); M('coaster', '#d8c9a8', 0.8, bump=(600, 0.3, 0.0004))
    lathe('coaster', [(0, 0), (0.05, 0), (0.052, 0.002), (0.052, 0.005), (0.05, 0.007), (0, 0.007)], seg=64)
    z = 0.0074; h = 0.118
    lathe('glass', [(0, z), (0.029, z), (0.0312, z + 0.0015), (0.0316, z + 0.004), (0.0379, z + h - 0.003), (0.038, z + h - 0.001), (0.0376, z + h - 0.0002), (0.0370, z + h), (0.0364, z + h - 0.0002), (0.0360, z + h - 0.001), (0.03595, z + h - 0.003), (0.0298, z + 0.014), (0.0294, z + 0.0115), (0.027, z + 0.010), (0, z + 0.010)], seg=96, sharp=30)
    lathe('water', [(0, z + 0.0103), (0.0268, z + 0.0103), (0.0291, z + 0.0118), (0.0296, z + 0.0142), (0.03445, z + 0.0885), (0, z + 0.0885)], seg=96, sharp=30)
    # 뒤에 흐리게 놓인 물병
    M('jug', TEAL, 0.25, coat=0.5)
    with G((0.13, 0.15, 0)):
        lathe('jug', [(0, 0), (0.05, 0), (0.056, 0.006), (0.06, 0.1), (0.05, 0.17), (0.046, 0.2), (0.048, 0.21), (0.044, 0.21), (0.04, 0.2), (0, 0.2)], seg=64)
        tube('jug', [(0.055, 0, 0.17), (0.095, 0, 0.16), (0.1, 0, 0.1), (0.062, 0, 0.06)], 0.008)
    return dict(target=(0.0, 0.0, 0.066), S=S)

def toothbrush(col):
    M('tb_' + col, col, 0.3, coat=0.4); M('bristle', '#f6f6f2', 0.6); M('bristle_c', BLUE, 0.6)
    tube('tb_' + col, [(0, 0, 0), (0, 0.001, 0.05), (0, -0.001, 0.1), (0, 0.002, 0.135), (0, 0.002, 0.15)], 0.005, radii=[1.0, 1.15, 0.9, 0.55, 0.6])
    rbox('tb_' + col, 0.0115, 0.005, 0.03, (0, 0.002, 0.162), 0.0024)
    for i in range(3):
        for j in range(8):
            cyl('bristle_c' if j in (0, 7) or (i == 1 and j in (3, 4)) else 'bristle', 0.0014, 0, 0.0105 + 0.0008 * ((i + j) % 2), (-0.0034 + i * 0.0034, -0.0002, 0.1502 + j * 0.0034), seg=8, rot=(rad(90), 0, 0))

def card_brush():
    std(); S = 0.115; stage(S, 'counter', wall='tile_wall')
    M('cup', YEL, 0.3, coat=0.5); M('tube_w', '#f5f5f2', 0.4, coat=0.3); M('tube_band', TEAL, 0.4, coat=0.3)
    lathe('cup', [(0, 0), (0.029, 0), (0.031, 0.002), (0.037, 0.094), (0.0362, 0.095), (0.0352, 0.094), (0.0292, 0.006), (0, 0.006)], seg=72)
    with G((0.012, 0.006, 0.008), (rad(10), rad(13), rad(25))): toothbrush(CORAL)
    with G((-0.014, -0.004, 0.008), (rad(6), rad(-16), rad(-30))): toothbrush(TEAL)
    # 누운 치약
    with G((0.105, -0.055, 0.0), (0, 0, rad(-28))):
        vs, fs = [], []; n = 20; L = 0.12
        for i in range(n + 1):
            t = i / n; w = 0.019 - 0.001 * t; hh = 0.016 * (1 - t) ** 0.8 + 0.0008
            for k in range(20):
                a = 2 * math.pi * k / 20; vs.append((-L / 2 + L * (1 - t), w * math.cos(a) * (1 + 0.25 * t), 0.017 + hh * math.sin(a)))
        for i in range(n):
            for k in range(20): k2 = (k + 1) % 20; fs.append((i * 20 + k, i * 20 + k2, (i + 1) * 20 + k2, (i + 1) * 20 + k))
        fs.append(tuple(range(20))); fs.append(tuple(reversed(range(n * 20, n * 20 + 20))))
        add('tube', vs, fs, 'tube_w', sharp=70)
        lathe('tube_band', [(0, 0), (0.0085, 0), (0.0095, 0.002), (0.0085, 0.02), (0, 0.02)], (0.06, 0, 0.017), seg=24, rot=(0, rad(90), 0))
        lathe('tube_w', [(0.0125, 0), (0.0125, 0.004), (0.0, 0.004)], (0.056, 0, 0.017), seg=24, rot=(0, rad(90), 0))
    return dict(target=(0.012, 0.0, 0.078), S=S)

def card_break():
    std(); S = 0.19; stage(S, 'planks')
    U = 0.045
    for n_, c in (('bk_r', RED), ('bk_y', YEL), ('bk_b', BLUE), ('bk_g', GREEN), ('bk_t', TEAL), ('bk_o', ORANGE)): M(n_, c, 0.32, coat=0.35)
    wood('bk_w', '#e6cfa6', '#d2b582', rough=0.5, scale=3)
    def cube(m, x, y, z, rz=0, sx=1, sz=1): return rbox(m, U * sx, U, U * sz, (x, y, z + U * sz / 2), 0.004, 3, (0, 0, rad(rz)))
    # 탑
    cube('bk_r', -0.07, 0.0, 0, 4); cube('bk_b', 0.02, 0.0, 0, -3)
    arch = [(-U, 0), (-U / 2, 0)] + [(-U / 2 * math.cos(math.pi * k / 12), U / 2 * math.sin(math.pi * k / 12)) for k in range(1, 12)] + [(U / 2, 0), (U, 0), (U, U * 0.9), (-U, U * 0.9)]
    prism('bk_y', arch, -U / 2, U / 2, 0.003, loc=(-0.025, 0.0, U), rot=(0, 0, rad(1)))
    prism('bk_g', [(-U * 0.8, 0), (U * 0.8, 0), (0, U * 0.75)], -U / 2, U / 2, 0.004, loc=(-0.025, 0.0, U * 1.9))
    # 흩어진 것
    cyl('bk_t', U / 2, 0, U * 1.4, (0.115, -0.02, 0), seg=48, bevel=0.004)
    cube('bk_w', 0.105, -0.115, 0, 32); cube('bk_o', -0.165, -0.085, 0, -24)
    rbox('bk_b', U * 2, U, U / 2, (-0.03, -0.13, U / 4), 0.004, 3, (0, 0, rad(12)))
    cyl('bk_y', U / 2, 0, U, (0.2, -0.085, U / 2), seg=48, bevel=0.004, rot=(rad(90), 0, rad(35)))
    prism('bk_r', [(-U * 0.8, 0), (U * 0.8, 0), (0, U * 0.75)], -U / 2, U / 2, 0.004, loc=(-0.19, 0.03, 0), rot=(0, 0, rad(-40)))
    # 뒤쪽(흐리게)
    cube('bk_g', 0.2, 0.2, 0, 15); cube('bk_w', 0.2, 0.2, U, 40); cube('bk_o', -0.28, 0.22, 0, 10); cyl('bk_b', U / 2, 0, U * 1.4, (-0.12, 0.26, 0), seg=32, bevel=0.004)
    return dict(target=(-0.005, -0.02, 0.058), S=S)

def card_pe():
    std(); S = 0.2; wy = stage(S, 'gymfloor')
    M('ball', '#d9692b', 0.5, bump=(900, 0.5, 0.0006)); M('seam', '#1e1a18', 0.6); M('line', TEAL, 0.25, coat=0.6); M('cone', ORANGE, 0.4); M('ball2', TEAL, 0.4, bump=(900, 0.4, 0.0005)); M('line_w', '#f3efe4', 0.25, coat=0.6)
    add('line', [(-3, 0.085, 0.0004), (3, 0.34, 0.0004), (3, 0.40, 0.0004), (-3, 0.145, 0.0004)], [(0, 1, 2, 3)], 'line', smooth=False)
    add('line', [(-3, -0.33, 0.0004), (3, -0.08, 0.0004), (3, -0.045, 0.0004), (-3, -0.295, 0.0004)], [(0, 1, 2, 3)], 'line_w', smooth=False)
    R = 0.12
    with G((0, 0, R), (rad(18), rad(-24), rad(28))):
        ball('ball', R, seg=64)
        rr = R * 1.002; n = 40
        ring('seam', rr, 0.0022, n=n); ring('seam', rr, 0.0022, rot=(rad(90), 0, 0), n=n)
        for sx in (-1, 1):
            h = 0.56 * rr; r2 = math.sqrt(rr * rr - h * h)
            ring('seam', r2, 0.0022, loc=(sx * h, 0, 0), rot=(0, rad(90), 0), n=n)
    for x, y in ((-0.33, 0.3), (0.36, 0.33)):
        with G((x, y, 0)):
            rbox('cone', 0.15, 0.15, 0.012, (0, 0, 0.006), 0.004); lathe('cone', [(0.058, 0.01), (0.012, 0.2), (0.008, 0.205), (0, 0.205)], seg=40)
    ball('ball2', 0.09, (0.14, 0.3, 0.09))
    return dict(target=(0.0, 0.0, 0.11), S=S)

def card_lunch():
    std(); S = 0.172; stage(S, 'desk')
    M('steel', '#dcdee0', 0.26, 1.0); M('rice', '#f7f5ee', 0.55, sss=0.2, bump=(700, 0.6, 0.0008)); M('grain', '#fbfaf5', 0.45, sss=0.3)
    M('soup', '#b9742c', 0.06, coat=0.5); M('tofu', '#f1e8cf', 0.5); M('onion', '#6fae4f', 0.5); M('kimchi', '#c4391f', 0.3, coat=0.6, bump=(250, 0.5, 0.001)); M('kimchi_w', '#ecc79d', 0.35, coat=0.5)
    M('greens', '#3f7a35', 0.4, coat=0.3); M('sesame', '#f0e2b6', 0.5); M('egg', '#f5cf55', 0.5, bump=(300, 0.3, 0.0006)); M('egg_in', '#f9e08a', 0.5); M('carrot', ORANGE, 0.5)
    TW, TD, TH = 0.40, 0.29, 0.03
    slab = rbox('steel', TW, TD, TH, (0, 0, TH / 2), 0.012, 4)
    wells = [(-0.128, 0.068, 0.108, 0.10), (0.0, 0.068, 0.108, 0.10), (0.128, 0.068, 0.108, 0.10), (-0.095, -0.064, 0.175, 0.125), (0.095, -0.064, 0.175, 0.125)]
    bpy.context.view_layer.objects.active = slab
    for (x, y, w, d) in wells:
        c = rbox('steel', w, d, 0.06, (x, y, 0.008 + 0.03), 0.02, 6)
        md = slab.modifiers.new('cut', 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = c
        try: md.solver = 'EXACT'
        except Exception as e: print('solver', e)
        c.hide_render = True; c.hide_viewport = True; c.display_type = 'WIRE'
    bv = slab.modifiers.new('bv', 'BEVEL'); bv.width = 0.0035; bv.segments = 3; bv.limit_method = 'ANGLE'; bv.angle_limit = rad(50)
    try: slab.modifiers.move(len(slab.modifiers) - 1, len(slab.modifiers) - 1)
    except Exception: pass
    zb = 0.008
    # 밥
    x, y = wells[3][0], wells[3][1]
    blob('rice', 0.062, (x, y, zb + 0.006), (1.15, 0.82, 0.5), amp=0.16, freq=2.6, seed=3, sub=4)
    gm = None
    for k in range(520):
        a = rnd.uniform(0, 6.283); r = rnd.uniform(0, 1) ** 0.6
        px, py = x + math.cos(a) * r * 0.066, y + math.sin(a) * r * 0.047; pz = zb + 0.006 + 0.031 * math.sqrt(max(0.0, 1 - r * r)) * 0.98
        o = ball('grain', 0.0042, (px, py, pz + 0.0012), (1.0, 0.5, 0.5), seg=10, rot=(rnd.uniform(-0.5, 0.5), rnd.uniform(-0.5, 0.5), rnd.uniform(0, 3.14)))
        if gm is None: gm = o.data
        else: old = o.data; o.data = gm; bpy.data.meshes.remove(old)
    # 국
    x, y = wells[4][0], wells[4][1]
    rbox('soup', 0.165, 0.115, 0.012, (x, y, zb + 0.008), 0.004)
    for k in range(7): rbox('tofu', 0.014, 0.014, 0.012, (x + rnd.uniform(-0.055, 0.055), y + rnd.uniform(-0.035, 0.035), zb + 0.0125), 0.002, 2, (rnd.uniform(-0.3, 0.3), rnd.uniform(-0.3, 0.3), rnd.uniform(0, 3)))
    for k in range(12): ring('onion', 0.0045, 0.0012, (x + rnd.uniform(-0.065, 0.065), y + rnd.uniform(-0.04, 0.04), zb + 0.0146), (rnd.uniform(-0.2, 0.2), rnd.uniform(-0.2, 0.2), 0), n=10)
    # 김치
    x, y = wells[0][0], wells[0][1]
    for k in range(13):
        blob('kimchi_w' if k % 4 == 3 else 'kimchi', 0.017, (x + rnd.uniform(-0.028, 0.028), y + rnd.uniform(-0.024, 0.024), zb + 0.008 + rnd.uniform(0, 0.016)), (1.3, 0.9, 0.45), amp=0.35, freq=2.0, seed=k,
             rot=(rnd.uniform(-0.6, 0.6), rnd.uniform(-0.6, 0.6), rnd.uniform(0, 3)))
    # 나물
    x, y = wells[1][0], wells[1][1]
    for k in range(26):
        a = rnd.uniform(0, 6.283); cx, cy = x + rnd.uniform(-0.022, 0.022), y + rnd.uniform(-0.02, 0.02); z0 = zb + 0.006 + rnd.uniform(0, 0.016); L = rnd.uniform(0.02, 0.032)
        tube('greens', [(cx - math.cos(a) * L, cy - math.sin(a) * L, z0), (cx + rnd.uniform(-0.006, 0.006), cy + rnd.uniform(-0.006, 0.006), z0 + 0.006), (cx + math.cos(a) * L, cy + math.sin(a) * L, z0 - 0.001)], 0.0024, res=6, bres=3)
    for k in range(22): ball('sesame', 0.0013, (x + rnd.uniform(-0.03, 0.03), y + rnd.uniform(-0.026, 0.026), zb + 0.022 + rnd.uniform(0, 0.004)), (1.4, 0.9, 0.6), seg=8)
    # 달걀말이
    x, y = wells[2][0], wells[2][1]
    for k in range(4):
        with G((x - 0.03 + k * 0.02, y + 0.004 * (k % 2), zb + 0.016), (0, rad(-24), rad(8))):
            rbox('egg', 0.014, 0.052, 0.03, (0, 0, 0), 0.006, 4); rbox('egg_in', 0.0142, 0.036, 0.016, (0, 0, 0), 0.004, 3); rbox('carrot', 0.0144, 0.004, 0.004, (0, 0.008, 0.003), 0.001, 1); rbox('onion', 0.0144, 0.004, 0.004, (0, -0.01, -0.002), 0.001, 1)
    # 숟가락 · 젓가락
    with G((0.245, -0.01, 0), (0, 0, rad(4))):
        ball('steel', 0.021, (0, 0.075, 0.0045), (1.0, 1.35, 0.2), seg=32)
        tube('steel', [(0, 0.05, 0.004), (0, 0.02, 0.006), (0, -0.05, 0.004), (0, -0.115, 0.003)], 0.004, radii=[0.8, 0.7, 1.0, 1.3]).scale = (1, 1, 0.45)
        for dx in (0.03, 0.041): rbox('steel', 0.005, 0.21, 0.0035, (dx, -0.01, 0.00175), 0.0012, 2, (0, 0, rad(-1.5 if dx < 0.035 else 1.0)))
    return dict(target=(0.03, -0.01, 0.015), S=S)

def card_art():
    std(); S = 0.15; stage(S, 'desk')
    M('box', '#dfe4e7', 0.3, coat=0.3); M('pan', '#e4e3df', 0.4); M('ferr', '#cfd2d6', 0.22, 1.0); M('hair', '#5a3b22', 0.5, bump=(900, 0.5, 0.0004)); M('handle', TEAL, 0.25, coat=0.6); M('handle2', CORAL, 0.25, coat=0.6)
    glass('glass', '#f4fbfb', 1.5); glass('paintwater', '#9cc9e6', 1.33, shadow=0.6)
    cols = [RED, ORANGE, YEL, '#b7d968', GREEN, TEAL, '#58b6d6', BLUE, PURPLE, PINK, '#8a5a3a', '#2b2b30']
    with G((0.02, 0.02, 0), (0, 0, rad(4))):
        rbox('paper', 0.40, 0.29, 0.0012, (-0.02, -0.02, 0.0006), 0.0004, 1, (0, 0, rad(-8)))
        # 종이에 남은 붓 자국
        for k, (c, x, y, rz, L) in enumerate(((BLUE, -0.15, -0.085, 20, 0.05), (YEL, -0.105, -0.12, 10, 0.04), (RED, -0.17, -0.02, -5, 0.03))):
            M('st%d' % k, c, 0.25, coat=0.5); blob('st%d' % k, 0.02, (x, y, 0.0012), (L / 0.02, 0.55, 0.035), amp=0.25, freq=1.4, seed=k, rot=(0, 0, rad(rz)))
        # 물감 상자
        rbox('box', 0.255, 0.105, 0.014, (0.03, 0.03, 0.0082), 0.006, 4)
        for i in range(6):
            for j in range(2):
                x, y = 0.03 - 0.1 + i * 0.04, 0.03 - 0.021 + j * 0.042; nm = 'pc%d' % (j * 6 + i); M(nm, cols[j * 6 + i], 0.2, coat=0.7)
                lathe('pan', [(0.0165, 0.0148), (0.0172, 0.0156), (0.0165, 0.0164), (0.0155, 0.0156)], (x, y, 0), seg=40, closed=True)
                lathe(nm, [(0.0158, 0.0150), (0.0156, 0.0166), (0.013, 0.0176), (0.006, 0.0172), (0.0, 0.0168)], (x, y, 0), seg=40)
        # 뚜껑(섞는 판)
        rbox('box', 0.255, 0.105, 0.006, (0.03, 0.142, 0.0042), 0.003, 3)
        for k, (c, x, y, r) in enumerate(((BLUE, -0.03, 0.15, 0.02), ('#58b6d6', 0.0, 0.135, 0.014), (YEL, 0.08, 0.15, 0.018), (GREEN, 0.105, 0.132, 0.012))):
            M('pud%d' % k, c, 0.12, coat=0.8); blob('pud%d' % k, r, (x, y, 0.0072), (1.2, 0.9, 0.09), amp=0.2, seed=k + 5)
    # 붓(앞에 누운 것)
    def brush(hm, tipc, L=0.19):
        M('tip_' + tipc, tipc, 0.3, coat=0.5)
        lathe(hm, [(0, 0), (0.0022, 0), (0.0032, 0.01), (0.0046, L * 0.55), (0.0038, L * 0.72), (0.0036, L * 0.74)], seg=24)
        lathe('ferr', [(0.0038, L * 0.735), (0.004, L * 0.74), (0.0038, L * 0.86), (0.0042, L * 0.865), (0.0, L * 0.865)], seg=24)
        lathe('hair', [(0.0038, L * 0.862), (0.0044, L * 0.9), (0.0036, L * 0.95), (0.002, L * 0.975)], seg=24)
        lathe('tip_' + tipc, [(0.0020, L * 0.975), (0.0021, L * 0.976), (0.0009, L * 0.992), (0, L)], seg=24)
    with G((-0.095, -0.105, 0.0065), (0, rad(88.0), rad(14))): brush('handle', BLUE)
    # 물통과 꽂힌 붓
    with G((-0.155, 0.085, 0)):
        lathe('glass', [(0, 0), (0.036, 0), (0.0385, 0.001), (0.039, 0.003), (0.039, 0.006), (0.039, 0.082), (0.039, 0.085), (0.0386, 0.0862), (0.0379, 0.0866), (0.0372, 0.0862), (0.0368, 0.085), (0.0368, 0.082), (0.0368, 0.011), (0.0364, 0.008), (0.034, 0.006), (0, 0.006)], seg=80, sharp=30)
        lathe('paintwater', [(0, 0.0063), (0.0338, 0.0063), (0.0362, 0.0084), (0.0366, 0.011), (0.0366, 0.055), (0, 0.055)], seg=80, sharp=30)
        with G((-0.022, 0.008, 0.2), (rad(-8), rad(180 - 15), 0)): brush('handle2', RED)
    return dict(target=(0.0, 0.01, 0.022), S=S)

def card_music():
    std(); S = 0.235; stage(S, 'desk')
    wood('xwood', '#e0c08e', '#caa26d', rough=0.4, scale=2, coat=0.3); M('skin', '#f3ecda', 0.55, sss=0.1); M('jingle', '#d9c27a', 0.2, 1.0); M('mallet', RED, 0.3, coat=0.5); M('felt', '#3f4a4d', 0.9)
    cols = [RED, ORANGE, YEL, GREEN, '#3fa7a0', BLUE, PURPLE, PINK]
    # 실로폰
    with G((0.075, 0.07, 0), (0, 0, rad(-10))):
        n = 8; pitch = 0.04; x0 = -pitch * (n - 1) / 2
        for sy in (-1, 1):
            a = math.atan2(0.05, pitch * (n - 1))
            rbox('xwood', 0.36, 0.022, 0.026, (0, sy * 0.068, 0.013), 0.005, 3, (0, 0, -sy * a))
            rbox('felt', 0.34, 0.01, 0.003, (0, sy * 0.068, 0.027), 0.001, 1, (0, 0, -sy * a))
        for sx in (-1, 1): rbox('xwood', 0.02, 0.19 - (sx + 1) * 0.045, 0.02, (sx * 0.172, 0, 0.011), 0.005, 3)
        for k in range(n):
            L = 0.215 - k * 0.0165; nm = 'bar%d' % k; M(nm, cols[k], 0.25, 0.35, coat=0.8)
            rbox(nm, 0.032, L, 0.007, (x0 + k * pitch, 0, 0.0325), 0.0028, 3)
            for sy in (-1, 1): ball('chrome', 0.0028, (x0 + k * pitch, sy * (0.068 - (k - 3.5) * pitch * math.tan(a)), 0.0362), (1, 1, 0.6), seg=12)
    # 채
    for (x, y, rz) in ((0.03, -0.125, 12), (0.06, -0.165, -6)):
        with G((x, y, 0.011), (0, rad(90), rad(rz))):
            cyl('xwood', 0.0032, 0, 0.19, seg=16); ball('mallet', 0.011, (0, 0, 0.19))
    # 탬버린(실로폰 틀에 기대어 선다)
    R = 0.098; Hh = 0.046
    with G((-0.185, -0.085, 0.0), (rad(0), 0, rad(-18))):
        with G((0, 0, Hh / 2 + 0.0005), (0, 0, 0)):
            ns = 6; sl = rad(30)
            for k in range(ns):
                a0 = k * 2 * math.pi / ns
                arcbox('xwood', R - 0.007, R, -Hh / 2, Hh / 2, a0 + sl / 2, a0 + 2 * math.pi / ns - sl / 2, 10)
                arcbox('xwood', R - 0.007, R, -Hh / 2, -Hh / 2 + 0.009, a0 - sl / 2 - 0.01, a0 + sl / 2 + 0.01, 6); arcbox('xwood', R - 0.007, R, Hh / 2 - 0.009, Hh / 2, a0 - sl / 2 - 0.01, a0 + sl / 2 + 0.01, 6)
                cx, cy = (R - 0.0035) * math.cos(a0), (R - 0.0035) * math.sin(a0)
                cyl('chrome', 0.0012, -Hh / 2 + 0.004, Hh / 2 - 0.004, (cx, cy, 0), seg=8)
                for dz, tl in ((-0.004, 0.12), (0.004, -0.1)):
                    lathe('jingle', [(0.003, 0.0), (0.008, 0.0022), (0.02, 0.0005), (0.0205, 0.001), (0.008, 0.003), (0.003, 0.0012)], (cx, cy, dz), seg=28, rot=(tl, tl * 0.6, 0), closed=True)
            lathe('skin', [(0, Hh / 2), (R - 0.004, Hh / 2), (R + 0.0012, Hh / 2 - 0.001), (R + 0.0015, Hh / 2 - 0.008), (R, Hh / 2 - 0.0085), (0, Hh / 2 - 0.002)], seg=72)
    return dict(target=(-0.01, -0.015, 0.05), S=S)

def book(x, y, z, w, d, h, col, lean=0.0, band=True):
    """책등이 −Y(카메라 쪽)를 보고 선 책. (x, y, z) 는 왼쪽 앞 아래."""
    nm = 'bk_' + col; M(nm, col, 0.5, bump=(500, 0.08, 0.0003)); M('bk_band', '#f3ead2', 0.5); M('pages', '#f3efe4', 0.8, bump=(900, 0.2, 0.0003))
    with G((x, y, z), (0, lean, 0)):
        rbox('pages', w - 0.005, d - 0.006, h - 0.008, (w / 2, d / 2 + 0.002, h / 2), 0.001, 1)
        rbox(nm, w, 0.004, h, (w / 2, 0.002, h / 2), 0.0018, 2); rbox(nm, 0.003, d, h, (0.0015, d / 2, h / 2), 0.001, 1); rbox(nm, 0.003, d, h, (w - 0.0015, d / 2, h / 2), 0.001, 1)
        if band: rbox('bk_band', w + 0.0008, 0.0046, 0.014 if w < 0.035 else 0.03, (w / 2, 0.002, h * (0.8 if w < 0.035 else 0.7)), 0.0008, 1)

BOOKCOLS = [TEAL, CORAL, YEL, BLUE, GREEN, '#c96b4a', PURPLE, '#3c6e8f', '#e9d8a6', RED, '#58853c', ORANGE, '#7a9e9f', PINK]
def card_library():
    std(); S = 0.56; wy = stage(S, 'planks', wy=0.33, band=(0.96, 1.06), skirt=0.09)
    Wd, Dp, Ht, T = 1.16, 0.30, 0.80, 0.022
    for x in (-Wd / 2 + T / 2, Wd / 2 - T / 2): rbox('wood_light', T, Dp, Ht, (x, Dp / 2, Ht / 2), 0.004)
    zs = [0.06, 0.42, Ht - T / 2]
    for z in zs: rbox('wood_light', Wd - 2 * T + 0.002, Dp, T, (0, Dp / 2, z), 0.004)
    rbox('wood_light', Wd, 0.008, Ht - 0.04, (0, Dp - 0.004, Ht / 2 + 0.02), 0.002); rbox('wood_dark', Wd - 0.06, Dp - 0.04, 0.05, (0, Dp / 2 + 0.01, 0.025), 0.004)
    ci = 0
    for row, z0 in enumerate((zs[0] + T / 2, zs[1] + T / 2)):
        x = -Wd / 2 + T + 0.006; xe = Wd / 2 - T - 0.006; lay = (row == 0)
        while x < xe - 0.02:
            w = rnd.uniform(0.022, 0.05); h = rnd.uniform(0.2, 0.29); d = rnd.uniform(0.17, 0.215)
            if x + w > xe: break
            if lay and x > 0.12:        # 눕혀 쌓은 책 한 무더기
                zz = z0
                for k in range(4):
                    ww = rnd.uniform(0.03, 0.045); c = BOOKCOLS[(ci + k * 3) % len(BOOKCOLS)]; ln = rnd.uniform(0.2, 0.25); nm = 'bk_' + c; M(nm, c, 0.5); M('pages', '#f3efe4', 0.8)
                    rbox(nm, ln, 0.18, ww, (x + 0.13 + rnd.uniform(-0.01, 0.01), 0.04 + 0.09, zz + ww / 2), 0.003, 2); rbox('pages', ln - 0.008, 0.004, ww - 0.008, (x + 0.13, 0.04 - 0.0005 + 0.0, zz + ww / 2), 0.0005, 1)
                    zz += ww
                x += 0.28; lay = False; continue
            if rnd.random() < 0.12 and x + w + 0.07 < xe:
                book(x + 0.062, 0.035, z0, w, d, h, BOOKCOLS[ci % len(BOOKCOLS)], lean=rad(-14)); x += w + 0.075
            else:
                book(x, 0.03 + rnd.uniform(0, 0.02), z0, w, d, h, BOOKCOLS[ci % len(BOOKCOLS)]); x += w + 0.0015
            ci += rnd.choice((1, 2, 3))
    # 위에 올려 둔 것: 화분과 세워 둔 책
    M('pot', '#f1ece2', 0.25, coat=0.5); M('soil', '#4a3b2f', 0.95); M('leaf_a', '#6f9a4a', 0.6); M('leaf_b', '#58853c', 0.6)
    with G((-0.36, 0.15, Ht)):
        lathe('pot', [(0, 0), (0.05, 0), (0.07, 0.11), (0.074, 0.115), (0.07, 0.12), (0.062, 0.115), (0, 0.11)], seg=48)
        for k in range(9):
            a = k * 0.7; L = 0.11 + 0.05 * (k % 3)
            blob('leaf_a' if k % 2 else 'leaf_b', 0.05, (math.cos(a) * 0.05, math.sin(a) * 0.05, 0.13 + L * 0.5), (0.45, 0.16, L / 0.05 * 0.5), amp=0.08, seed=k, rot=(math.sin(a) * 0.5, -math.cos(a) * 0.5, a))
    book(0.18, 0.08, Ht, 0.03, 0.19, 0.25, YEL, lean=rad(9)); book(0.223, 0.08, Ht, 0.04, 0.19, 0.23, TEAL); book(0.265, 0.08, Ht, 0.026, 0.19, 0.26, CORAL)
    # 둥근 깔개
    M('rug', '#7d9a9b', 0.95, sheen=0.5, bump=(700, 0.5, 0.002))
    lathe('rug', [(0, 0), (0.62, 0), (0.63, 0.006), (0.62, 0.012), (0, 0.012)], (0.1, -0.52, 0), seg=96)
    return dict(target=(0.0, 0.1, 0.5), S=S, el=EL_FRONT)

def card_clean():
    std(); S = 0.42; wy = stage(S, 'planks', wy=0.2, band=(0.70, 0.80), skirt=0.09)
    M('straw', '#d9b765', 0.6, bump=(60, 0.3, 0.001)); M('straw2', '#c9a352', 0.6); M('stitch', CORAL, 0.6); M('crumple', '#f4f1ea', 0.8); M('teal_p', TEAL, 0.3, coat=0.4)
    # 빗자루(벽에 기대어 선다)
    with G((-0.17, 0.045, 0.0), (rad(-9), rad(-5), rad(8))):
        vs, fs = [], []
        for k in range(230):
            x0 = rnd.uniform(-0.03, 0.03); y0 = rnd.uniform(-0.012, 0.012); x1 = x0 * 4.6 + rnd.uniform(-0.012, 0.012); y1 = y0 * 2.2 + rnd.uniform(-0.006, 0.006); z1 = rnd.uniform(0.0, 0.012); r = 0.0028
            o = len(vs)
            for (cx, cy, cz, rr) in ((x1, y1, z1, r * 0.8), (x0, y0, 0.36, r)):
                vs += [(cx - rr, cy - rr, cz), (cx + rr, cy - rr, cz), (cx + rr, cy + rr, cz), (cx - rr, cy + rr, cz)]
            for q in range(4): fs.append((o + q, o + (q + 1) % 4, o + 4 + (q + 1) % 4, o + 4 + q))
            fs.append((o + 3, o + 2, o + 1, o))
        add('bristles', vs, fs, 'straw', smooth=False)
        rbox('teal_p', 0.11, 0.045, 0.085, (0, 0, 0.37), 0.014, 4)
        for z, w in ((0.2, 0.2), (0.265, 0.15)): rbox('stitch', w, 0.036 * (w / 0.15) ** 0.6, 0.007, (0, 0, z), 0.003, 2)
        cyl('wood_light', 0.0125, 0.39, 1.25, seg=24)
    # 쓰레받기
    with G((0.16, -0.06, 0.0), (0, 0, rad(-22))):
        Wp, Dp = 0.27, 0.23
        prism('teal_p', [(-Dp / 2, 0.0), (Dp / 2, 0.0), (Dp / 2, 0.006), (-Dp / 2, 0.0015)], -Wp / 2, Wp / 2, 0.0006, 1, rot=(0, 0, rad(90)))
        for sx in (-1, 1): prism('teal_p', [(-Dp / 2, 0.0), (Dp / 2, 0.0), (Dp / 2, 0.085), (-Dp / 2 + 0.02, 0.012)], sx * Wp / 2 - 0.003, sx * Wp / 2 + 0.003, 0.002, 2, rot=(0, 0, rad(90)))
        rbox('teal_p', Wp, 0.006, 0.085, (0, Dp / 2, 0.0425), 0.0025, 2)
        tube('teal_p', [(0, Dp / 2, 0.06), (0, Dp / 2 + 0.05, 0.09), (0, Dp / 2 + 0.1, 0.16), (0, Dp / 2 + 0.115, 0.25)], 0.013, radii=[1.3, 1.0, 1.0, 1.1])
        for k, (x, y, r) in enumerate(((-0.04, 0.03, 0.024), (0.05, 0.05, 0.019), (0.01, -0.03, 0.015))): blob('crumple', r, (x, y, r * 0.8 + 0.004), amp=0.45, freq=2.6, seed=k + 2, sub=3)
    for k, (x, y, r) in enumerate(((0.02, -0.25, 0.018), (-0.1, -0.2, 0.013), (0.27, -0.27, 0.012))): blob('crumple', r, (x, y, r * 0.8), amp=0.45, freq=2.6, seed=k + 12, sub=3)
    return dict(target=(0.02, 0.0, 0.34), S=S, el=EL_FRONT)

def shoe(col_rim=TEAL):
    """실내화 한 짝. 발끝이 +Y."""
    M('canvas', '#f7f6f1', 0.75, bump=(900, 0.25, 0.0004)); M('sole', '#efe9d8', 0.5); M('inside', '#4a4d50', 0.9); M('rim_' + col_rim, col_rim, 0.5); M('toecap', '#fbfaf6', 0.3, coat=0.4)
    L = 0.2; n = 30; seg = 24
    def wt(t): return 0.039 * (0.84 + 0.16 * min(1, t / 0.6)) * min(1, t / 0.07) ** 0.5 * min(1, (1 - t) / 0.22) ** 0.5
    def ht(t): return (0.058 - 0.024 * t) * min(1, t / 0.05) ** 0.45 * min(1, (1 - t) / 0.3) ** 0.6
    def surf(x, t):
        w = max(wt(t), 1e-5); c = min(1, abs(x) / w) ** (1 / 0.8); return 0.008 + ht(t) * max(0.0, 1 - c * c) ** 0.45
    vs, fs, fm = [], [], []
    ts = [0.004 + 0.992 * i / n for i in range(n + 1)]
    for t in ts:
        w, h = wt(t), ht(t)
        for k in range(seg):
            a = 2 * math.pi * k / seg; c, s_ = math.cos(a), math.sin(a)
            vs.append((w * (1 if c >= 0 else -1) * abs(c) ** 0.8, t * L, 0.008 + (h * abs(s_) ** 0.9 if s_ >= 0 else -0.003 * abs(s_))))
    for i in range(n):
        for k in range(seg): k2 = (k + 1) % seg; fs.append((i * seg + k, i * seg + k2, (i + 1) * seg + k2, (i + 1) * seg + k)); fm.append(1 if ts[i] > 0.74 else 0)
    fs.append(tuple(range(seg))); fm.append(0); fs.append(tuple(reversed(range(n * seg, n * seg + seg)))); fm.append(1)
    add('upper', vs, fs, ['canvas', 'toecap'], sharp=70, fmats=fm)
    # 밑창
    vs, fs = [], []
    for z in (0.0, 0.009):
        for i, t in enumerate(ts): vs.append((wt(t) * 1.06 + 0.001, t * L, z))
        for i, t in reversed(list(enumerate(ts))): vs.append((-wt(t) * 1.06 - 0.001, t * L, z))
    m_ = 2 * (n + 1)
    for k in range(m_): fs.append((k, (k + 1) % m_, m_ + (k + 1) % m_, m_ + k))
    fs.append(tuple(reversed(range(m_)))); fs.append(tuple(range(m_, 2 * m_)))
    add('sole', vs, fs, 'sole', sharp=50)
    # 발 넣는 곳
    ct, a_, b_ = 0.31, 0.025, 0.052
    vs, fs = [(0, ct * L, surf(0, ct) + 0.0008 - 0.004)], []
    for rr in (0.5, 1.0):
        for k in range(28):
            a = 2 * math.pi * k / 28; x = rr * a_ * math.cos(a); y = ct * L + rr * b_ * math.sin(a); vs.append((x, y, surf(x, y / L) + 0.0008 - 0.004 * (1 - rr)))
    for k in range(28): k2 = (k + 1) % 28; fs.append((0, 1 + k, 1 + k2)); fs.append((1 + k, 29 + k, 29 + k2, 1 + k2))
    add('open', vs, fs, 'inside', sharp=80)
    pts = []
    for k in range(28):
        a = 2 * math.pi * k / 28; x = a_ * math.cos(a); y = ct * L + b_ * math.sin(a); pts.append((x, y, surf(x, y / L) + 0.001))
    tube('rim_' + col_rim, pts, 0.0036, cyclic=True, res=4)
    # 발등의 고무 띠
    pts = []
    for k in range(9):
        x = (k / 8 * 2 - 1) * wt(0.66) * 0.96; pts.append((x, 0.66 * L, surf(x, 0.66) + 0.0006))
    o = tube('rim_' + col_rim, pts, 0.0016, res=4); o.scale = (1, 5.5, 1); o.location = (0, -0.66 * L * 4.5, 0)

def backpack(body=YEL, pocket=TEAL):
    M('bp_body', body, 0.7, sheen=0.3, bump=(900, 0.2, 0.0005)); M('bp_pocket', pocket, 0.7, sheen=0.3, bump=(900, 0.2, 0.0005)); M('zip', '#3b4246', 0.5, 0.4); M('mesh', '#566267', 0.8); M('refl', '#e8ecee', 0.25, 0.6)
    rbox('bp_body', 0.27, 0.14, 0.34, (0, 0, 0.17), 0.058, 6)
    rbox('bp_pocket', 0.2, 0.05, 0.16, (0, -0.062, 0.105), 0.026, 5)
    for sx in (-1, 1): rbox('mesh', 0.03, 0.09, 0.12, (sx * 0.135, 0, 0.09), 0.012, 3)
    tube('bp_pocket', [(-0.045, 0.02, 0.335), (-0.03, 0.02, 0.385), (0.03, 0.02, 0.385), (0.045, 0.02, 0.335)], 0.008)
    tube('zip', [(-0.095, -0.089, 0.165), (-0.05, -0.09, 0.178), (0.05, -0.09, 0.178), (0.095, -0.089, 0.165)], 0.0028)
    tube('zip', [(-0.128, -0.045, 0.2), (-0.11, -0.062, 0.29), (0, -0.068, 0.325), (0.11, -0.062, 0.29), (0.128, -0.045, 0.2)], 0.003)
    rbox('refl', 0.008, 0.004, 0.026, (0.1, -0.092, 0.15), 0.002, 2); rbox('refl', 0.05, 0.004, 0.012, (0, -0.0885, 0.06), 0.002, 2)

def card_arrive():
    std(); S = 0.36; wy = stage(S, 'planks', wy=0.36, band=(0.70, 0.80), skirt=0.09)
    Wd, Dp, Ht, T = 1.5, 0.33, 0.33, 0.02
    for z in (0.03, Ht - T / 2): rbox('wood_light', Wd, Dp, T, (0, Dp / 2, z), 0.004)
    for k in range(5): rbox('wood_light', T, Dp - 0.008, Ht - 0.03, (-Wd / 2 + T / 2 + k * (Wd - T) / 4 + (0.003 if k == 0 else -0.003 if k == 4 else 0), Dp / 2 + 0.004, (Ht + 0.02) / 2), 0.004)
    rbox('wood_light', Wd, 0.008, Ht - 0.03, (0, Dp - 0.004, Ht / 2 + 0.015), 0.002); rbox('wood_dark', Wd - 0.08, Dp - 0.05, 0.022, (0, Dp / 2 + 0.01, 0.011), 0.003)
    z0 = 0.04; cw = (Wd - T) / 4
    with G((-cw / 2 + 0.0, 0.0, z0), (0, 0, rad(180 - 8)), scale=1.18):
        with G((-0.047, -0.2, 0), (0, 0, rad(3))): shoe()
        with G((0.047, -0.19, 0), (0, 0, rad(-4))): shoe()
    with G((cw / 2 + cw, 0.04, z0), (0, 0, rad(180 + 10)), scale=1.0):
        with G((-0.047, -0.2, 0)): shoe(CORAL)
        with G((0.047, -0.195, 0), (0, 0, rad(-3))): shoe(CORAL)
    with G((cw * 0.55, 0.17, Ht), (0, 0, rad(-7))): backpack()
    # 벽의 옷걸이와 모자
    M('hat', '#f1d28a', 0.8, bump=(500, 0.4, 0.0008)); M('hatband', TEAL, 0.6)
    rbox('wood', 1.2, 0.02, 0.07, (0, wy - 0.012, 0.64), 0.008)
    for x in (-0.42, -0.14, 0.14, 0.42):
        tube('chrome', [(x, wy - 0.02, 0.64), (x, wy - 0.06, 0.635), (x, wy - 0.07, 0.66)], 0.006)
    with G((-0.42, wy - 0.075, 0.61), (rad(72), 0, 0)):
        lathe('hat', [(0.15, 0), (0.085, 0.004), (0.08, 0.05), (0.05, 0.075), (0, 0.08)], seg=56); lathe('hat', [(0.15, 0), (0.152, 0.002), (0.085, 0.007)], seg=56); lathe('hatband', [(0.0835, 0.008), (0.0825, 0.028)], seg=56)
    return dict(target=(0.02, 0.12, 0.33), S=S, el=EL_FRONT)

def cushion(m, a, T, piping=None, tuft=True, n=44):
    """네모 방석. 가운데를 단추로 눌렀다."""
    vs, fs = [], []
    def P(u, v, sgn):
        f = max(0.0, (1 - u ** 4) * (1 - v ** 4)) ** 0.38
        z = sgn * T / 2 * f
        if tuft: z *= 1 - 0.5 * math.exp(-(u * u + v * v) / 0.018)
        z *= 1 + 0.05 * noise.noise(Vector((u * 2.3, v * 2.3, sgn)))
        return (a * u * math.sqrt(1 - 0.16 * v * v), a * v * math.sqrt(1 - 0.16 * u * u), z)
    for sgn in (1, -1):
        o = len(vs)
        for i in range(n + 1):
            for j in range(n + 1): vs.append(P(-1 + 2 * i / n, -1 + 2 * j / n, sgn))
        for i in range(n):
            for j in range(n): fs.append((o + i * (n + 1) + j, o + (i + 1) * (n + 1) + j, o + (i + 1) * (n + 1) + j + 1, o + i * (n + 1) + j + 1))
    add('cushion', vs, fs, m, sharp=80)
    if piping:
        pts = []
        for k in range(80):
            t = k / 80 * 4; s = int(t); f = t - s; u, v = ((-1 + 2 * f, -1), (1, -1 + 2 * f), (1 - 2 * f, 1), (-1, 1 - 2 * f))[s]; p = P(u, v, 1); pts.append((p[0], p[1], 0))
        tube(piping, pts, 0.006, cyclic=True, res=3, kind='POLY')
    if tuft: ball(piping or m, 0.016, (0, 0, T / 2 * 0.5 * 1.02), (1, 1, 0.45), seg=20)

def card_rest():
    std(); S = 0.52
    M('cush', '#e3a857', 0.85, sheen=0.6, bump=(1400, 0.6, 0.0012)); M('cush_p', '#c98a3a', 0.8); M('cush2', TEAL, 0.85, sheen=0.6, bump=(800, 0.35, 0.0008)); M('cush2_p', '#256a70', 0.8)
    M('sky', '#cfe6f5', 0.5, emit='#d8ecfa', estr=3.2); M('leaf_a', '#6f9a4a', 0.8); M('leaf_b', '#58853c', 0.8); M('leaf_c', '#86ad5c', 0.8); M('bark', '#6b5441', 0.9)
    glass('pane', '#f3fbfb', 1.5, shadow=0.92); M('curtain', '#fbf7ee', 0.9, trans=0.35, sheen=0.4); M('blanket', '#f1e6d2', 0.95, sheen=0.6, bump=(500, 0.5, 0.001))
    g = 12; wy = 0.55
    quad('planks', -g, g, -g, wy + 0.2, 0)
    # 벽과 낮은 창
    X0, X1, Z0, Z1 = -0.82, 0.62, 0.30, 2.2
    for (a, b, c, d) in ((-g, X0, 0, 6), (X1, g, 0, 6), (X0, X1, 0, Z0), (X0, X1, Z1, 6)): B('wall', a, b, wy, wy + 0.16, c, d, 0)
    B('wood', -g, X0, wy - 0.02, wy, 0, 0.09, 0.005); B('wood', X1, g, wy - 0.02, wy, 0, 0.09, 0.005); B('wood', X0, X1, wy - 0.02, wy, 0, 0.09, 0.005)
    B('wood_light', X0 - 0.05, X1 + 0.05, wy - 0.07, wy + 0.17, Z0 - 0.035, Z0, 0.008)                       # 창턱
    for x in (X0, (X0 + X1) / 2, X1): B('wood_light', x - 0.03, x + 0.03, wy + 0.04, wy + 0.1, Z0, Z1, 0.006)
    for z in (Z0 + 0.03, 1.25): B('wood_light', X0, X1, wy + 0.046, wy + 0.094, z - 0.028, z + 0.028, 0.006)
    add('pane', [(X0, wy + 0.07, Z0), (X1, wy + 0.07, Z0), (X1, wy + 0.07, Z1), (X0, wy + 0.07, Z1)], [(0, 1, 2, 3)], 'pane', smooth=False)
    # 창밖
    add('skyq', [(-12, 12, -2), (12, 12, -2), (12, 12, 7), (-12, 12, 7)], [(0, 1, 2, 3)], 'sky', smooth=False)
    M('lawn', '#a9cf7e', 0.95); quad('lawn', -14, 14, wy + 0.2, 12, -0.15)
    tree(0.9, 7.5, 0.5, 1); tree(-2.4, 9.0, 0.6, 4); tree(3.2, 10.0, 0.65, 7)
    for k in range(14): blob(('leaf_a', 'leaf_b', 'leaf_c')[k % 3], 0.5, (-6 + k * 0.9, 10.8 + (k % 2) * 0.3, 0.2), (1.1, 0.8, 0.9), amp=0.25, seed=k)
    # 얇은 커튼
    vs, fs = [], []; n = 60
    for i in range(n + 1):
        x = X1 + 0.1 - 0.5 * i / n; y = wy - 0.05 + 0.03 * math.sin(i * 0.75) + 0.01 * math.sin(i * 0.31)
        vs += [(x, y, 0.06), (x + 0.03 * math.sin(i * 0.2), y, 2.3)]
    for i in range(n): fs.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    add('curtain', vs, fs, 'curtain', sharp=180)
    # 방석
    with G((-0.08, -0.02, 0.075), (0, 0, rad(14))): cushion('cush', 0.3, 0.16, 'cush_p')
    with G((0.36, 0.33, 0.21), (rad(68), 0, rad(-12))): cushion('cush2', 0.2, 0.11, 'cush2_p', tuft=False)
    with G((-0.62, 0.22, 0), (0, 0, rad(8))):
        for k in range(3): rbox('blanket', 0.34, 0.26, 0.035, (0, 0, 0.018 + k * 0.034), 0.016, 4, (0, 0, rad(k * 2 - 2)))
    light('SUN', (-2.0, 6.0, 5.4), (0.0, 0.0, 0.0), 4.5, rad(2.5), (1.0, 0.92, 0.78))
    return dict(target=(0.0, 0.1, 0.36), S=S, el=14.0, key=0.75, blur=0.16)

def card_toilet():
    std(); S = 1.16
    M('door', TEAL, 0.4, coat=0.2); M('door_in', '#3a8b92', 0.4, coat=0.2); M('seat', '#fbfaf7', 0.15, coat=0.5); M('roll', '#fbfaf6', 0.9, bump=(600, 0.3, 0.0006)); M('mat', '#8fb9bb', 0.95, sheen=0.5, bump=(600, 0.6, 0.002))
    g = 14; DW, DH = 0.9, 2.06
    quad('planks', -g, g, -g, 0.0, 0); quad('tile_floor', -1.3, 1.3, 0.0, 2.3, 0.0)
    for (a, b, c, d) in ((-g, -DW / 2, 0, 7), (DW / 2, g, 0, 7), (-DW / 2, DW / 2, DH, 7)): B('wall', a, b, 0, 0.14, c, d, 0)
    for sx in (-1, 1):
        B('wood', sx * g, sx * (DW / 2 + 0.07), -0.02, 0, 0, 0.09, 0.005); B('teal', sx * g, sx * (DW / 2 + 0.07), -0.006, 0.0, 0.98, 1.10, 0.002)
        B('wood_light', sx * DW / 2, sx * (DW / 2 + 0.07), -0.02, 0.15, 0, DH + 0.07, 0.006)
    B('wood_light', -DW / 2 - 0.066, DW / 2 + 0.066, -0.024, 0.154, DH - 0.004, DH + 0.074, 0.006)
    # 안쪽 벽(타일)
    add('w', [(-1.3, 2.3, 0), (1.3, 2.3, 0), (1.3, 2.3, 3), (-1.3, 2.3, 3)], [(0, 1, 2, 3)], 'tile_wall', smooth=False)
    for sx in (-1, 1): add('w', [(sx * 1.3, 0.14, 0), (sx * 1.3, 2.3, 0), (sx * 1.3, 2.3, 3), (sx * 1.3, 0.14, 3)], [(0, 1, 2, 3)], 'tile_wall', smooth=False)
    B('teal', -1.3, 1.3, 2.292, 2.3, 1.2, 1.3, 0.001)
    # 문짝(왼쪽 경첩, 바깥으로 열림)
    with G((-DW / 2, 0.0, 0), (0, 0, rad(-58))):
        rbox('door', DW - 0.01, 0.04, DH - 0.012, (DW / 2, 0, DH / 2 + 0.004), 0.006)
        for z, h in ((0.55, 0.78), (1.5, 0.82)): rbox('door_in', DW - 0.24, 0.044, h, (DW / 2, 0, z), 0.012, 3)
        for sy in (-1, 1):
            cyl('chrome', 0.026, 0, 0.012, (DW - 0.085, sy * 0.022, 1.0), rot=(rad(90 * sy), 0, 0), seg=24, bevel=0.003)
            tube('chrome', [(DW - 0.085, sy * 0.03, 1.0), (DW - 0.085, sy * 0.065, 1.0), (DW - 0.12, sy * 0.07, 1.0), (DW - 0.2, sy * 0.07, 1.0)], 0.009)
    # 변기
    with G((-0.30, 1.45, 0), (0, 0, rad(-10))):
        lathe('ceramic', [(0, 0), (0.12, 0), (0.125, 0.03), (0.105, 0.12), (0.13, 0.25), (0.185, 0.36), (0.196, 0.395), (0.19, 0.405), (0.15, 0.4), (0.13, 0.33), (0.07, 0.24), (0, 0.22)], (0, -0.03, 0), seg=64, scale=(1.0, 1.28, 1.0))
        pr = [(0.165 + 0.036 * math.cos(2 * math.pi * k / 14), 0.418 + 0.013 * math.sin(2 * math.pi * k / 14)) for k in range(14)]
        lathe('seat', pr, (0, -0.03, 0), seg=64, scale=(1.0, 1.28, 1.0), closed=True)
        lathe('seat', [(0, 0), (0.19, 0), (0.2, 0.01), (0.19, 0.02), (0, 0.024)], (0, 0.225, 0.68), seg=64, scale=(1.0, 1.28, 1.0), rot=(rad(97), 0, 0))
        rbox('ceramic', 0.42, 0.19, 0.40, (0, 0.36, 0.62), 0.03, 5); rbox('ceramic', 0.44, 0.21, 0.035, (0, 0.36, 0.835), 0.012, 3)
        cyl('chrome', 0.022, 0.85, 0.862, (0, 0.36, 0), seg=24, bevel=0.003)
        rbox('ceramic', 0.2, 0.3, 0.2, (0, 0.2, 0.13), 0.04, 4)
    lathe('mat', [(0, 0), (0.3, 0), (0.31, 0.008), (0.3, 0.016), (0, 0.016)], (-0.2, 0.8, 0), seg=64, scale=(1.25, 0.8, 1))
    # 휴지
    with G((-0.72, 2.24, 0.8), (0, rad(90), 0)):
        lathe('roll', [(0.022, 0), (0.055, 0), (0.055, 0.11), (0.022, 0.11)], seg=40, closed=True); cyl('chrome', 0.008, -0.02, 0.13, seg=12)
    light('AREA', (0.0, 1.2, 2.7), (0.0, 1.2, 0.0), 110, 1.2, (1.0, 0.98, 0.94))
    return dict(target=(0.0, 0.3, 1.04), S=S, el=EL_FRONT, az=13.0, blur=0.045)

def card_wash():
    std(); S = 0.3; stage(S, 'counter', wy=0.42, wall='tile_wall', band=(0.34, 0.44), skirt=0)
    glass('water', '#dff2f7', 1.33, shadow=0.9); M('soap', TEAL, 0.18, coat=0.6); M('towel', '#f2d9a0', 0.95, sheen=0.7, bump=(700, 0.6, 0.0015))
    sc = (1.22, 1.0, 1.0)
    lathe('ceramic', [(0, 0), (0.075, 0), (0.095, 0.008), (0.175, 0.09), (0.205, 0.135), (0.208, 0.143), (0.203, 0.147), (0.194, 0.143), (0.165, 0.092), (0.09, 0.024), (0.02, 0.016), (0, 0.016)], seg=96, scale=sc)
    lathe('chrome', [(0, 0.0165), (0.016, 0.0165), (0.019, 0.018), (0.016, 0.0195), (0.006, 0.0185), (0, 0.0185)], seg=32)
    # 고인 물 — 물줄기가 닿는 곳에서 잔물결이 퍼진다
    m, nt, b = _new('pool'); b.inputs['Base Color'].default_value = (*lin('#e2f3f7'), 1); b.inputs['Roughness'].default_value = 0.0; b.inputs['Transmission Weight'].default_value = 1.0; b.inputs['IOR'].default_value = 1.33
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'RINGS'; wv.rings_direction = 'Z'; wv.inputs['Scale'].default_value = 26; wv.inputs['Distortion'].default_value = 1.2; wv.inputs['Detail'].default_value = 1.5
    mp = _coord(nt); mp.inputs['Location'].default_value = (0, -0.03, 0); nt.links.new(mp.outputs['Vector'], wv.inputs['Vector']); _bump(nt, b, wv.outputs['Fac'], 0.35, 0.002); _leak(nt, b, '#e2f3f7', 0.97)
    lathe('pool', [(0, 0.014), (0.1, 0.014), (0.107, 0.038), (0, 0.038)], seg=96, scale=sc)
    # 꼭지
    cyl('chrome', 0.026, 0, 0.05, (0, 0.27, 0), seg=40, bevel=0.005)
    tube('chrome', [(0, 0.27, 0.03), (0, 0.27, 0.27), (0, 0.235, 0.335), (0, 0.13, 0.345), (0, 0.055, 0.32), (0, 0.035, 0.265)], 0.014, bres=8, res=16)
    cyl('chrome', 0.016, 0.245, 0.268, (0, 0.035, 0), seg=32, bevel=0.003)
    tube('chrome', [(0.02, 0.27, 0.045), (0.06, 0.262, 0.06), (0.105, 0.25, 0.085)], 0.0075, radii=[1.2, 1.0, 1.1])
    # 흐르는 물
    pr = [(0, 0.262)]
    for k in range(25):
        z = 0.262 - (0.262 - 0.036) * k / 24; pr.append((0.0068 * (1 - 0.32 * k / 24) * (1 + 0.07 * math.sin(k * 1.9)), z))
    pr += [(0.012, 0.04), (0.022, 0.0385), (0, 0.0375)]
    lathe('water', pr, (0, 0.035, 0), seg=28)
    for k in range(9):
        a = k * 0.7; ball('water', 0.0035 + 0.001 * (k % 3), (0.02 * math.cos(a) * (1 + k % 2), 0.035 + 0.02 * math.sin(a) * (1 + k % 2), 0.042 + 0.004 * (k % 3)), seg=12)
    # 물비누와 수건
    with G((0.345, 0.12, 0)):
        lathe('soap', [(0, 0), (0.03, 0), (0.035, 0.006), (0.035, 0.105), (0.03, 0.125), (0.013, 0.13), (0.013, 0.145), (0, 0.145)], seg=48)
        cyl('plastic_white', 0.014, 0.142, 0.158, seg=24, bevel=0.002); cyl('plastic_white', 0.004, 0.158, 0.19, seg=12)
        rbox('plastic_white', 0.016, 0.05, 0.012, (0, -0.016, 0.193), 0.004, 3)
    with G((-0.37, 0.07, 0), (0, 0, rad(12))):
        for k in range(3): rbox('towel', 0.15, 0.2, 0.022, (0, 0, 0.012 + k * 0.021), 0.01, 4, (0, 0, rad(k * 3 - 3)))
    return dict(target=(0.0, 0.06, 0.15), S=S)

def card_home():
    std(); S = 3.55
    M('asphalt', '#55585b', 0.85, bump=(40, 0.6, 0.01)); M('sidewalk', '#b9b3a6', 0.85, bump=(30, 0.3, 0.005)); M('curb', '#a9a59c', 0.8); M('yard', '#d6c39b', 0.95, bump=(8, 0.5, 0.02)); M('road_line', '#efe9d6', 0.7)
    M('pillar', '#d9d2c2', 0.8, bump=(30, 0.3, 0.004)); M('cap', '#bdb6a6', 0.7); M('iron', '#2c6f76', 0.4, 0.5); M('plate', '#b08d57', 0.3, 0.9)
    M('bus', '#f2b51d', 0.25, coat=0.7); M('bus_dark', '#2a2d30', 0.4); M('win', '#31475a', 0.05, 0.3, coat=1.0); M('tire', '#1a1b1d', 0.85); M('lamp', '#fff6da', 0.2, emit='#fff1c4', estr=1.5); M('lamp_r', '#d9534f', 0.25, coat=0.6); M('amber', '#f09a2a', 0.25, coat=0.6)
    M('bldg', '#e6dccb', 0.85); M('bldg_win', '#5d7f95', 0.1, 0.2, coat=0.8); M('leaf_a', '#6f9a4a', 0.8); M('leaf_b', '#58853c', 0.8); M('leaf_c', '#86ad5c', 0.8); M('bark', '#6b5441', 0.9)
    g = 80
    quad('asphalt', -g, g, -g, 0.0, 0); B('curb', -g, g, 0.0, 0.22, -0.1, 0.14, 0.03); B('sidewalk', -g, g, 0.2, 3.0, -0.1, 0.13, 0.0); quad('yard', -g, g, 3.0, 90, 0.12)
    for k in range(-6, 7): B('road_line', k * 4.0 - 1.2, k * 4.0 + 1.2, -6.2, -6.05, -0.01, 0.004, 0)
    # 교문
    GX0, GX1, GY = -4.4, -0.9, 3.2
    for x in (GX0, GX1):
        rbox('pillar', 0.7, 0.7, 2.5, (x, GY, 1.37), 0.03); rbox('cap', 0.84, 0.84, 0.16, (x, GY, 2.7), 0.04, 3); ball('cap', 0.2, (x, GY, 2.93))
        rbox('plate', 0.36, 0.02, 0.6, (x, GY - 0.36, 1.75), 0.008, 2)
    for (x0, x1) in ((-g / 2, GX0 - 0.35), (GX1 + 0.35, g / 2)):
        B('pillar', x0, x1, GY - 0.14, GY + 0.14, 0.12, 0.75, 0.02); B('cap', x0, x1, GY - 0.18, GY + 0.18, 0.75, 0.83, 0.02)
        n = int((x1 - x0) / 0.22)
        vs, fs = [], []
        for k in range(n):
            x = x0 + 0.11 + k * 0.22; o = len(vs); r = 0.018
            vs += [(x - r, GY - r, 0.83), (x + r, GY - r, 0.83), (x + r, GY + r, 0.83), (x - r, GY + r, 0.83), (x - r, GY - r, 1.75), (x + r, GY - r, 1.75), (x + r, GY + r, 1.75), (x - r, GY + r, 1.75)]
            for q in range(4): fs.append((o + q, o + (q + 1) % 4, o + 4 + (q + 1) % 4, o + 4 + q))
            fs.append((o + 4, o + 5, o + 6, o + 7))
        add('rail', vs, fs, 'iron', smooth=False); B('iron', x0, x1, GY - 0.03, GY + 0.03, 1.66, 1.72, 0.01)
    for hx, sgn in ((GX0 + 0.35, 1), (GX1 - 0.35, -1)):                # 열린 문짝
        with G((hx, GY, 0.14), (0, 0, rad(sgn * 78))):
            Lg = 1.35
            for z in (0.12, 1.0, 1.9): rbox('iron', Lg, 0.05, 0.06, (sgn * Lg / 2, 0, z), 0.012, 2)
            for k in range(8): rbox('iron', 0.035, 0.035, 1.84, (sgn * (0.03 + k * (Lg - 0.06) / 7), 0, 1.02), 0.008, 2)
    # 학교 건물과 나무
    B('bldg', -17, 13, 22, 30, 0, 11.5, 0.05); B('teal', -17, 13, 21.9, 22, 3.6, 4.0, 0.0); B('cap', -17.3, 13.3, 21.7, 30.3, 11.5, 11.9, 0.05)
    for fl in range(3):
        for k in range(11): B('bldg_win', -15.6 + k * 2.6, -13.8 + k * 2.6, 21.93, 22.05, 1.2 + fl * 3.6, 3.0 + fl * 3.6 - (0.0 if fl else 0.0), 0.02)
    B('teal', -3.9, -1.4, 21.5, 22.1, 0.1, 3.3, 0.05)
    for (x, y, s, sd) in ((-7.6, 6.5, 1.25, 1), (3.2, 8.5, 1.4, 5), (8.6, 6.0, 1.2, 9), (-13, 9, 1.5, 12), (12.5, 12, 1.5, 3)): tree(x, y, s, sd)
    blob('leaf_b', 0.7, (-6.0, 4.0, 0.5), (1.9, 0.8, 0.8), amp=0.25, seed=2); blob('leaf_c', 0.7, (1.2, 4.0, 0.5), (2.2, 0.8, 0.8), amp=0.25, seed=6); blob('leaf_a', 0.7, (5.6, 4.1, 0.5), (2.4, 0.8, 0.8), amp=0.25, seed=7)
    # 노란 버스(왼쪽이 앞)
    with G((-1.0, -2.2, 0), (0, 0, rad(3))):
        BL, BW = 5.4, 2.1
        prism('bus', [(0.0, 0.42), (BL, 0.42), (BL, 2.25), (BL - 0.12, 2.62), (1.25, 2.62), (0.5, 1.5), (0.0, 1.38)], -BW / 2, BW / 2, 0.14, 5)
        prism('win', [(0.56, 1.52), (1.3, 2.52), (1.36, 2.5), (0.64, 1.5)], -BW / 2 + 0.16, BW / 2 - 0.16, 0.02, 2)       # 앞 유리
        for sy in (-1, 1):
            y = sy * BW / 2
            prism('win', [(0.86, 1.58), (1.42, 2.4), (1.95, 2.4), (1.95, 1.58)], y - 0.012, y + 0.012, 0.05, 3)
            for k in range(3): rbox('win', 0.86, 0.03, 0.82, (2.52 + k * 0.98, y, 1.99), 0.07, 4)
            rbox('bus_dark', BL - 0.2, 0.024, 0.12, (BL / 2 + 0.05, y, 1.2), 0.01, 2)
            rbox('bus_dark', 0.02, 0.022, 1.0, (2.0, y, 1.0), 0.004, 1); rbox('chrome', 0.03, 0.03, 0.12, (1.9, y - sy * 0.0, 1.32), 0.008, 2)
            for wx in (1.05, 4.25):
                lathe('tire', [(0, 0), (0.33, 0), (0.42, 0.03), (0.44, 0.1), (0.44, 0.2), (0.42, 0.27), (0.33, 0.3), (0, 0.3)], (wx, y - sy * 0.26 + (0 if sy > 0 else 0), 0.44), seg=48, rot=(rad(90), 0, 0) if sy < 0 else (rad(-90), 0, 0))
                lathe('alu', [(0, 0.0), (0.24, 0.0), (0.25, 0.02), (0.12, 0.05), (0, 0.055)], (wx, y - sy * 0.26 + sy * 0.3, 0.44), seg=40, rot=(rad(-90 * sy), 0, 0))
                prism('bus_dark', [(-0.56, 0), (0.56, 0)] + [(0.56 * math.cos(math.pi * k / 14), 0.56 * math.sin(math.pi * k / 14)) for k in range(1, 14)], y - 0.016, y + 0.016, 0.004, 1, loc=(wx, 0, 0.44))
            tube('bus_dark', [(0.72, y, 1.75), (0.6, y + sy * 0.2, 1.8), (0.6, y + sy * 0.22, 1.95)], 0.02)
            rbox('bus_dark', 0.04, 0.12, 0.24, (0.6, y + sy * 0.25, 2.0), 0.02, 3)
        rbox('bus_dark', 0.2, BW + 0.04, 0.22, (0.04, 0, 0.5), 0.05, 3); rbox('bus_dark', 0.2, BW + 0.04, 0.22, (BL - 0.04, 0, 0.5), 0.05, 3)
        for sy in (-1, 1):
            rbox('lamp', 0.05, 0.3, 0.16, (-0.01, sy * 0.72, 0.92), 0.03, 3); rbox('amber', 0.05, 0.12, 0.12, (-0.01, sy * 0.95, 0.92), 0.03, 3)
            for xx in (1.5, BL - 0.3): rbox('amber', 0.2, 0.1, 0.06, (xx, sy * 0.6, 2.64), 0.025, 3)
        rbox('bus_dark', 0.03, 1.2, 0.3, (-0.005, 0, 1.12), 0.03, 3)
    return dict(target=(0.2, 0.0, 1.45), S=S, el=EL_FRONT, sky='#bfdcf0', blur=0.035, key=1.15, wstr=0.6)

def card_landscape():
    """해 뜨는 바다. 나중에 움직이는 풍경 조각의 실제 화면으로 바꾼다."""
    s = bpy.context.scene
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld'); bg = nt.nodes.new('ShaderNodeBackground'); sk = nt.nodes.new('ShaderNodeTexSky')
    for t in ('MULTIPLE_SCATTERING', 'SINGLE_SCATTERING', 'HOSEK_WILKIE'):
        try: sk.sky_type = t; break
        except Exception as e: print('sky', e)
    el = rad(4.2)
    try:
        sk.sun_elevation = el; sk.sun_rotation = 0.0; sk.sun_disc = True; sk.sun_size = rad(4.2); sk.sun_intensity = 0.35
        sk.air_density = 1.4; sk.aerosol_density = 2.2; sk.ozone_density = 2.0
    except Exception as e: print('sky params', e)
    d = Vector(sk.sun_direction) if hasattr(sk, 'sun_direction') else Vector((0, 1, 0.07))
    print('SUNDIR', tuple(d))
    nt.links.new(sk.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.22; nt.links.new(bg.outputs['Background'], out.inputs['Surface'])
    yaw = math.atan2(-d.x, d.y)                                   # 카메라가 해 쪽을 보게 장면 전체를 돌린다
    m, nt2, b = _new('sea')
    b.inputs['Base Color'].default_value = (*lin('#0f3f4f'), 1); b.inputs['Roughness'].default_value = 0.06; b.inputs['IOR'].default_value = 1.33
    mp = _coord(nt2, (0.9, 0.22, 1.0)); n1 = nt2.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 1.6; n1.inputs['Detail'].default_value = 5; n1.inputs['Roughness'].default_value = 0.62
    nt2.links.new(mp.outputs['Vector'], n1.inputs['Vector']); _bump(nt2, b, n1.outputs['Fac'], 0.55, 0.35)
    M('sand', '#d9c39a', 0.75, bump=(60, 0.25, 0.004)); M('wet', '#8d7a5c', 0.12, coat=0.6); M('foam', '#ffffff', 0.6, sss=0.2); M('rock', '#5b5148', 0.7, bump=(14, 0.8, 0.02))
    with G((0, 0, 0), (0, 0, yaw)) as root:
        quad('sea', -4000, 4000, 0, 9000, 0.0)
        # 모래밭: 카메라 앞에서 물 쪽으로 낮아진다
        vs, fs, fm = [], [], []; nx, ny = 70, 34
        def shore(x): return 7.5 + 1.2 * math.sin(x * 0.16) + 0.5 * math.sin(x * 0.41 + 1)
        for i in range(nx + 1):
            for j in range(ny + 1):
                x = -34 + 68 * i / nx; y = -6 + (shore(x) + 6 + 1.2) * j / ny; dd = shore(x) - y
                vs.append((x, y, 0.062 * dd + 0.03 * noise.noise(Vector((x * 0.5, y * 0.5, 0))) - 0.015))
        for i in range(nx):
            for j in range(ny):
                fs.append((i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1)); fm.append(1 if j >= ny - 9 else 0)
        add('sand', vs, fs, ['sand', 'wet'], sharp=80, fmats=fm)
        pts = [(x, shore(x) + 0.18 * math.sin(x * 1.3) + 0.1 * math.sin(x * 3.1), 0.012) for x in [-34 + k * 0.8 for k in range(86)]]
        o = tube('foam', pts, 0.07, res=3); o.scale = (1, 1, 0.3)
        pts = [(x, shore(x) + 2.6 + 0.3 * math.sin(x * 0.7), 0.0) for x in [-34 + k * 0.8 for k in range(86)]]
        o = tube('foam', pts, 0.05, res=3); o.scale = (1, 1, 0.3)
        blob('rock', 0.55, (-4.6, 6.6, 0.1), (1.5, 1.0, 0.7), amp=0.3, seed=2); blob('rock', 0.3, (-3.6, 6.0, 0.08), (1.2, 1.0, 0.7), amp=0.3, seed=5); blob('rock', 0.22, (5.2, 6.9, 0.05), (1.3, 1.0, 0.6), amp=0.3, seed=7)
        # 먼 섬 둘(수평선에 낮게)
        M('isle', '#5a6f86', 0.9)
        blob('isle', 1.0, (-1500, 3600, -6), (520, 160, 62), amp=0.25, freq=1.3, seed=3); blob('isle', 1.0, (-950, 3900, -6), (300, 120, 34), amp=0.25, freq=1.6, seed=8)
        blob('isle', 1.0, (1750, 4200, -6), (380, 140, 40), amp=0.25, freq=1.4, seed=11)
        cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); link(co); s.camera = co
        co.location = (0, 1.6, 1.35); co.rotation_euler = (rad(90 + 2.5), 0, 0); cam.lens = 30; cam.sensor_width = 36; cam.clip_end = 20000; cam.dof.use_dof = False
    s.view_settings.exposure = -1.0 + float(os.environ.get('CARD_EXP', '0'))
    return dict(custom=True)

# ───────────────────────── 길잡이의 지금-다음에 쓰는 곳 · 하는 것 여덟 장 (집 · 차 · 식당 · 놀이터 · 간식 · 옷 입기 · 잠 · 좋아하는 것)
def _outdoor():
    M('lawn', '#a9cf7e', 0.95, bump=(6, 0.4, 0.02)); M('leaf_a', '#6f9a4a', 0.8); M('leaf_b', '#58853c', 0.8); M('leaf_c', '#86ad5c', 0.8); M('bark', '#6b5441', 0.9)
    M('sidewalk', '#c9c2b3', 0.85, bump=(30, 0.3, 0.005)); M('asphalt', '#5b5e61', 0.85, bump=(40, 0.6, 0.01)); M('curb', '#a9a59c', 0.8)

def _wheel(x, y, r=0.32, sy=1):
    lathe('tire', [(0, 0), (r * 0.76, 0), (r * 0.96, 0.03), (r, 0.09), (r, 0.17), (r * 0.96, 0.23), (r * 0.76, 0.26), (0, 0.26)], (x, y + (0.13 if sy < 0 else -0.13), r), seg=48, rot=(rad(-90), 0, 0))
    lathe('alu', [(0, 0.0), (r * 0.56, 0.0), (r * 0.60, 0.02), (r * 0.3, 0.05), (0, 0.055)], (x, y - 0.13 if sy < 0 else y + 0.13, r), seg=40, rot=(rad(90 if sy < 0 else -90), 0, 0))

def card_house():
    std(); _outdoor(); S = 3.3; g = 80
    M('h_wall', '#f3ead6', 0.85, bump=(60, 0.15, 0.003)); M('h_roof', '#d9634f', 0.6, bump=(25, 0.3, 0.006)); M('h_door', TEAL, 0.4, coat=0.2); M('h_trim', '#fbf7ee', 0.6)
    M('h_win', '#bfe0ee', 0.1, 0.1, coat=0.8); M('h_knob', '#f2c14e', 0.3, 0.9); M('h_path', '#d9cdb4', 0.9, bump=(20, 0.4, 0.006)); M('h_flower', CORAL, 0.6); M('h_flower2', YEL, 0.6)
    quad('lawn', -g, g, -g, 90, 0)
    # 집 몸과 박공 지붕
    X, Y0, Y1, Hh, Rz = 2.3, 1.2, 4.6, 2.5, 4.2
    B('h_wall', -X, X, Y0, Y1, 0, Hh, 0.03)
    prism('h_wall', [(-X, Hh - 0.02), (X, Hh - 0.02), (0, Rz - 0.12)], Y0 + 0.02, Y1 - 0.02, 0.01, 1)
    for sgn in (-1, 1):
        L = math.hypot(X + 0.45, Rz - Hh + 0.33); a = math.atan2(Rz - Hh, X)
        with G((sgn * (X + 0.45) / 2 - sgn * 0.02, (Y0 + Y1) / 2, (Hh - 0.33 + Rz) / 2 + 0.15), (0, -sgn * a, 0)): rbox('h_roof', L, Y1 - Y0 + 0.7, 0.16, (0, 0, 0), 0.04, 3)
    rbox('h_roof', 0.5, 0.5, 1.1, (1.25, 3.4, 3.75), 0.03, 2); rbox('h_trim', 0.62, 0.62, 0.12, (1.25, 3.4, 4.34), 0.03, 2)
    # 문과 창
    rbox('h_trim', 1.14, 0.1, 2.02, (-0.75, Y0 - 0.02, 1.0), 0.02, 2); rbox('h_door', 0.94, 0.1, 1.86, (-0.75, Y0 - 0.06, 0.95), 0.03, 3); ball('h_knob', 0.06, (-0.43, Y0 - 0.14, 0.95))
    rbox('h_trim', 1.5, 0.3, 0.12, (-0.75, Y0 - 0.2, 0.06), 0.02, 2)
    rbox('h_trim', 1.3, 0.1, 1.2, (1.05, Y0 - 0.02, 1.45), 0.02, 2); rbox('h_win', 1.1, 0.1, 1.0, (1.05, Y0 - 0.05, 1.45), 0.02, 2)
    rbox('h_trim', 0.06, 0.12, 1.0, (1.05, Y0 - 0.06, 1.45), 0.01, 1); rbox('h_trim', 1.1, 0.12, 0.06, (1.05, Y0 - 0.06, 1.45), 0.01, 1)
    rbox('h_roof', 1.4, 0.3, 0.2, (1.05, Y0 - 0.14, 0.72), 0.04, 3)
    for k in range(7): ball('h_flower' if k % 2 else 'h_flower2', 0.085, (0.5 + k * 0.185, Y0 - 0.2 + 0.03 * (k % 3), 0.86)); blob('leaf_a', 0.1, (0.5 + k * 0.185, Y0 - 0.16, 0.8), amp=0.3, seed=k)
    lathe('h_win', [(0, 0), (0.3, 0), (0.3, 0.06), (0, 0.06)], (0, Y0 - 0.03, 3.25), seg=40, rot=(rad(90), 0, 0)); ring('h_trim', 0.3, 0.035, (0, Y0 - 0.04, 3.25), (rad(90), 0, 0))
    # 길과 뜰
    B('h_path', -1.3, -0.2, -6, Y0 - 0.3, -0.05, 0.03, 0.02)
    tree(-4.6, 4.4, 0.95, 2); tree(5.2, 6.5, 1.15, 6); tree(9.5, 9, 1.3, 9); tree(-10, 9, 1.3, 4)
    blob('leaf_b', 0.55, (-2.9, 1.0, 0.4), (1.3, 0.9, 0.9), amp=0.25, seed=3); blob('leaf_c', 0.5, (3.2, 1.0, 0.36), (1.2, 0.9, 0.9), amp=0.25, seed=5)
    return dict(target=(0.1, 2.0, 1.95), S=S, el=EL_FRONT, sky='#bfdcf0', blur=0.03, key=1.15, wstr=0.6)

def card_car():
    std(); _outdoor(); S = 2.25; g = 80
    M('car', TEAL, 0.25, coat=0.7); M('car_dark', '#2a2d30', 0.4); M('win', '#31475a', 0.05, 0.3, coat=1.0); M('tire', '#1a1b1d', 0.85); M('lamp', '#fff6da', 0.2, emit='#fff1c4', estr=1.5); M('lamp_r', '#d9534f', 0.25, coat=0.6)
    M('road_line', '#efe9d6', 0.7); M('bldg', '#e6dccb', 0.85)
    quad('asphalt', -g, g, -g, 2.0, 0); B('curb', -g, g, 2.0, 2.22, -0.1, 0.14, 0.03); B('sidewalk', -g, g, 2.2, 5.0, -0.1, 0.13, 0.0); quad('lawn', -g, g, 5.0, 90, 0.12)
    for k in range(-6, 7): B('road_line', k * 3.0 - 0.9, k * 3.0 + 0.9, -2.6, -2.48, -0.01, 0.004, 0)
    for (x, y, s, sd) in ((-5.5, 7.5, 1.0, 1), (4.2, 8.5, 1.15, 5), (10, 9.5, 1.2, 9), (-12, 10, 1.3, 12)): tree(x, y, s, sd)
    blob('leaf_b', 0.6, (-2.0, 5.6, 0.5), (2.2, 0.8, 0.8), amp=0.25, seed=2); blob('leaf_c', 0.6, (2.6, 5.7, 0.5), (2.4, 0.8, 0.8), amp=0.25, seed=6)
    # 차(왼쪽이 앞). 옆모습 꼴을 두께만큼 밀어 낸다
    CL, CW = 3.9, 1.7
    with G((-CL / 2, 0.2, 0), (0, 0, rad(4))):
        body = [(0.0, 0.34), (CL, 0.34), (CL, 0.86), (CL - 0.1, 0.98), (CL - 0.55, 1.02), (CL - 1.0, 1.46), (1.75, 1.5), (1.05, 1.0), (0.2, 0.9), (0.02, 0.76)]
        prism('car', body, -CW / 2, CW / 2, 0.11, 5)
        for sy in (-1, 1):
            y = sy * CW / 2
            prism('win', [(1.22, 1.02), (1.84, 1.42), (2.32, 1.42), (2.32, 1.02)], y - 0.014, y + 0.014, 0.05, 3)
            prism('win', [(2.42, 1.02), (2.42, 1.42), (CL - 1.06, 1.4), (CL - 0.68, 1.02)], y - 0.014, y + 0.014, 0.05, 3)
            rbox('car_dark', 0.16, 0.03, 0.035, (1.72, y + sy * 0.012, 0.9), 0.01, 2); rbox('car_dark', 0.16, 0.03, 0.035, (2.9, y + sy * 0.012, 0.9), 0.01, 2)
            for wx in (0.78, CL - 0.82):
                _wheel(wx, y - sy * 0.1, 0.34, sy)
                prism('car_dark', [(-0.44, 0), (0.44, 0)] + [(0.44 * math.cos(math.pi * k / 14), 0.44 * math.sin(math.pi * k / 14)) for k in range(1, 14)], y - 0.018, y + 0.018, 0.004, 1, loc=(wx, 0, 0.34))
            rbox('car_dark', 0.05, 0.1, 0.09, (1.2, y + sy * 0.09, 1.06), 0.02, 3)
        prism('win', [(1.12, 1.02), (1.8, 1.47), (1.86, 1.45), (1.2, 1.0)], -CW / 2 + 0.14, CW / 2 - 0.14, 0.02, 2)
        rbox('car_dark', 0.16, CW + 0.03, 0.16, (0.04, 0, 0.42), 0.04, 3); rbox('car_dark', 0.16, CW + 0.03, 0.16, (CL - 0.04, 0, 0.42), 0.04, 3)
        for sy in (-1, 1): rbox('lamp', 0.06, 0.3, 0.13, (0.03, sy * 0.58, 0.74), 0.03, 3); rbox('lamp_r', 0.06, 0.26, 0.12, (CL - 0.01, sy * 0.6, 0.86), 0.03, 3)
    return dict(target=(0.0, 0.2, 0.9), S=S, el=EL_FRONT, sky='#bfdcf0', blur=0.035, key=1.15, wstr=0.6)

def _chair(x, y, rz, seat='teal'):
    with G((x, y, 0), (0, 0, rz)):
        rbox(seat, 0.4, 0.4, 0.045, (0, 0, 0.44), 0.015, 3); rbox(seat, 0.4, 0.04, 0.3, (0, 0.19, 0.75), 0.015, 3)
        for (dx, dy) in ((-0.17, -0.17), (0.17, -0.17)): cyl('wood_light', 0.018, 0, 0.43, (dx, dy, 0))
        for dx in (-0.17, 0.17): cyl('wood_light', 0.018, 0, 0.9, (dx, 0.18, 0))

def card_restaurant():
    std(); S = 1.25; stage(S, 'planks', wy=1.5)
    M('cloth', '#fbf7ee', 0.9, sheen=0.5, bump=(500, 0.2, 0.0006)); M('plate', '#f6f5f1', 0.08, coat=0.6); M('rice', '#fdfcf7', 0.8, bump=(900, 0.6, 0.0012)); M('soup', '#d98a4a', 0.2, coat=0.5)
    M('side_g', '#7fb069', 0.7, bump=(700, 0.5, 0.001)); M('side_y', '#f2c14e', 0.6); M('side_r', '#d9634f', 0.6, bump=(700, 0.5, 0.001)); M('steel', '#dcdee0', 0.26, 1.0); M('shade', CORAL, 0.6, emit=CORAL, estr=0.15); M('bulb', '#fff6da', 0.2, emit='#fff1c4', estr=4.0)
    M('menu', '#2f7f86', 0.5); M('menu_p', '#fbf7ee', 0.7); M('vase', YEL, 0.25, coat=0.5); M('leaf', '#6f9a4a', 0.8); M('petal', CORAL, 0.6)
    # 식탁과 의자 둘
    lathe('wood', [(0, 0.70), (0.52, 0.70), (0.54, 0.715), (0.54, 0.735), (0.52, 0.75), (0, 0.75)], seg=72)
    lathe('wood_dark', [(0, 0), (0.24, 0), (0.25, 0.02), (0.06, 0.05), (0.05, 0.70), (0, 0.70)], seg=48)
    lathe('cloth', [(0, 0.751), (0.36, 0.751), (0.365, 0.754), (0.36, 0.757), (0, 0.757)], seg=72)
    _chair(-0.66, 0.1, rad(-78)); _chair(0.66, 0.1, rad(78))
    # 밥 · 국 · 반찬 · 수저
    def bowl(x, y, r, fill, fz=0.6):
        with G((x, y, 0.757), scale=r / 0.066):
            lathe('plate', [(0, 0), (0.030, 0), (0.033, 0.004), (0.036, 0.010), (0.060, 0.045), (0.066, 0.062), (0.0655, 0.066), (0.0635, 0.066), (0.061, 0.060), (0.034, 0.016), (0.028, 0.012), (0, 0.012)], seg=64, sharp=40)
            if fill == 'rice': ball('rice', 0.056, (0, 0, 0.05), (1, 1, 0.5))
            else: lathe(fill, [(0, 0.05), (0.0575, 0.05), (0.0575, 0.054), (0, 0.054)], seg=48)
    bowl(-0.11, -0.13, 0.075, 'rice'); bowl(0.09, -0.13, 0.08, 'soup')
    for (x, y, m) in ((-0.17, 0.1, 'side_g'), (0.0, 0.14, 'side_y'), (0.17, 0.1, 'side_r')):
        lathe('plate', [(0, 0.757), (0.05, 0.757), (0.07, 0.772), (0.071, 0.776), (0.068, 0.776), (0.048, 0.764), (0, 0.764)], (x, y, 0), seg=48)
        for k in range(5): ball(m, 0.017, (x + 0.022 * math.cos(k * 1.9), y + 0.022 * math.sin(k * 1.9), 0.775 + 0.004 * (k % 2)), (1.2, 1, 0.7))
    with G((0.245, -0.13, 0.758), (0, 0, rad(-6))):
        ball('steel', 0.019, (0, 0.07, 0.004), (1.0, 1.35, 0.2), seg=32); tube('steel', [(0, 0.05, 0.004), (0, 0.02, 0.005), (0, -0.05, 0.004), (0, -0.1, 0.003)], 0.004).scale = (1, 1, 0.45)
        for dx in (0.03, 0.045): cyl('steel', 0.0028, 0, 0.2, (dx, -0.1, 0.003), rot=(rad(-90), 0, 0))
    # 차림판과 꽃병, 위의 등
    with G((0.02, 0.3, 0.757), (rad(-14), 0, rad(4))): rbox('menu', 0.15, 0.012, 0.2, (0, 0, 0.1), 0.006, 2); rbox('menu_p', 0.11, 0.004, 0.035, (0, -0.008, 0.155), 0.002, 1); rbox('menu_p', 0.11, 0.004, 0.012, (0, -0.008, 0.11), 0.002, 1); rbox('menu_p', 0.11, 0.004, 0.012, (0, -0.008, 0.08), 0.002, 1); rbox('menu_p', 0.07, 0.004, 0.012, (-0.02, -0.008, 0.05), 0.002, 1)
    with G((-0.3, 0.2, 0.757)):
        lathe('vase', [(0, 0), (0.03, 0), (0.04, 0.03), (0.035, 0.07), (0.02, 0.1), (0.022, 0.11), (0.016, 0.11), (0, 0.105)], seg=40)
        for k in range(3):
            a = k * 2.1; tube('leaf', [(0, 0, 0.1), (0.02 * math.cos(a), 0.02 * math.sin(a), 0.17), (0.05 * math.cos(a), 0.05 * math.sin(a), 0.22)], 0.004); ball('petal', 0.026, (0.05 * math.cos(a), 0.05 * math.sin(a), 0.23))
    cyl('metal_frame', 0.006, 1.62, 3.0, (0, 0.05, 0)); lathe('shade', [(0.03, 1.62), (0.05, 1.6), (0.26, 1.4), (0.265, 1.385), (0.255, 1.385), (0.045, 1.585), (0, 1.59)], (0, 0.05, 0), seg=64); ball('bulb', 0.05, (0, 0.05, 1.43))
    light('POINT', (0, 0.05, 1.3), (0, 0, 0.75), 28, 0.1, (1.0, 0.9, 0.75))
    return dict(target=(0.0, 0.05, 0.86), S=S, el=17.0, blur=0.12, key=0.95)

def card_playground():
    std(); _outdoor(); S = 3.2; g = 80
    M('sand', '#e6d3a8', 0.95, bump=(18, 0.5, 0.02)); M('slide', YEL, 0.25, coat=0.6); M('pg_red', CORAL, 0.35, coat=0.4); M('pg_blue', BLUE, 0.35, coat=0.4); M('pg_teal', TEAL, 0.35, coat=0.4); M('pg_post', '#f4efe4', 0.4, coat=0.3)
    M('chain', '#b9bdc2', 0.3, 0.9); M('seat', '#26292c', 0.6); M('edge', '#c79a66', 0.7)
    quad('lawn', -g, g, -g, 90, 0); lathe('sand', [(0, 0), (5.6, 0), (5.7, 0.02), (5.6, 0.05), (0, 0.05)], (0.2, 1.6, 0), seg=96, scale=(1.25, 0.75, 1)); ring('edge', 5.65, 0.09, (0.2, 1.6, 0.05), scale=(1.25, 0.75, 1), n=96)
    # 미끄럼틀: 단 · 사다리 · 미끄럼판
    with G((-2.3, 2.2, 0.05), (0, 0, rad(-8))):
        for (dx, dy) in ((-0.5, -0.5), (0.5, -0.5), (-0.5, 0.5), (0.5, 0.5)): cyl('pg_post', 0.055, 0, 2.55, (dx, dy, 0), bevel=0.01); ball('pg_red', 0.085, (dx, dy, 2.58))
        rbox('pg_teal', 1.2, 1.2, 0.1, (0, 0, 1.45), 0.03, 3)
        for dy in (-0.5, 0.5): rbox('pg_red', 1.0, 0.05, 0.07, (0, dy, 2.1), 0.02, 2)
        rbox('pg_red', 0.05, 1.0, 0.07, (-0.5, 0, 2.1), 0.02, 2)
        prism('pg_blue', [(-0.62, 2.25), (0.62, 2.25), (0, 2.85)], -0.62, 0.62, 0.03, 2)
        for dy in (-0.32, 0.32): tube('pg_post', [(-0.56, dy, 1.45), (-1.25, dy, 0.0)], 0.04)
        for k in range(5): t = (k + 0.6) / 5.6; tube('pg_post', [(-0.56 - 0.69 * t, -0.32, 1.45 * (1 - t)), (-0.56 - 0.69 * t, 0.32, 1.45 * (1 - t))], 0.032)
        pts = [(0.55, 1.5), (1.2, 1.2), (2.3, 0.42), (2.9, 0.2), (3.3, 0.2)]
        prism('slide', pts + [(x, z - 0.06) for (x, z) in reversed(pts)], -0.36, 0.36, 0.015, 2)
        for dy in (-0.38, 0.38): prism('slide', [(x, z + 0.16) for (x, z) in pts] + [(x, z - 0.06) for (x, z) in reversed(pts)], dy - 0.03, dy + 0.03, 0.012, 2)
        cyl('pg_post', 0.04, 0, 0.2, (3.1, 0, 0))
    # 그네 둘
    with G((2.5, 2.6, 0.05), (0, 0, rad(10))):
        W2, Hs = 1.55, 2.6
        tube('pg_blue', [(-W2, 0, Hs), (W2, 0, Hs)], 0.06)
        for sx in (-1, 1):
            for sy in (-1, 1): tube('pg_blue', [(sx * W2, 0, Hs), (sx * (W2 + 0.12), sy * 0.95, 0)], 0.055)
        for (cx, sw) in ((-0.7, 9), (0.7, -5)):
            with G((cx, 0, Hs), (rad(sw), 0, 0)):
                for dx in (-0.24, 0.24): cyl('chain', 0.012, -1.95, 0, (dx, 0, 0))
                rbox('seat', 0.62, 0.24, 0.045, (0, 0, -1.96), 0.015, 3)
    for (x, y, s, sd) in ((-7.2, 7.5, 1.2, 1), (0.6, 9.5, 1.3, 5), (7.6, 7.0, 1.15, 9), (-13, 10, 1.4, 12), (13, 11, 1.4, 3)): tree(x, y, s, sd)
    blob('leaf_b', 0.7, (-4.6, 6.8, 0.5), (2.4, 0.8, 0.8), amp=0.25, seed=2); blob('leaf_c', 0.7, (4.2, 7.2, 0.5), (2.6, 0.8, 0.8), amp=0.25, seed=6)
    return dict(target=(0.2, 1.6, 1.4), S=S, el=13.0, sky='#bfdcf0', blur=0.03, key=1.15, wstr=0.6)

def card_snack():
    std(); S = 0.16; stage(S, 'desk')
    M('plate', '#f6f5f1', 0.08, coat=0.6); M('cookie', '#d9a45c', 0.8, bump=(260, 0.7, 0.0012)); M('choco', '#5a3a28', 0.5); M('apple', '#d9534f', 0.25, coat=0.5); M('apple_in', '#fbf3d6', 0.6, bump=(900, 0.2, 0.0004)); M('seed', '#4a3324', 0.5)
    M('milk', '#fdfdfa', 0.3); glass('glass', '#f4fbfb', 1.5); M('mat', TEAL, 0.9, sheen=0.5, bump=(900, 0.4, 0.0005)); M('nap', YEL, 0.9, sheen=0.4)
    rbox('mat', 0.4, 0.27, 0.004, (0, 0, 0.002), 0.002, 2)
    lathe('plate', [(0, 0.004), (0.07, 0.004), (0.105, 0.016), (0.107, 0.02), (0.104, 0.021), (0.068, 0.011), (0, 0.011)], (-0.045, 0, 0), seg=96)
    # 과자 셋
    for k, (x, y, rz, tz, tilt) in enumerate(((-0.085, -0.02, 0.3, 0.0115, 0), (-0.05, 0.035, 1.4, 0.0115, 0), (-0.062, 0.0, 2.2, 0.021, 9))):
        with G((x, y, tz), (rad(tilt), 0, rz)):
            lathe('cookie', [(0, 0), (0.03, 0), (0.034, 0.003), (0.034, 0.007), (0.029, 0.011), (0, 0.012)], seg=40)
            for j in range(6): a = j * 1.05 + k; ball('choco', 0.0042, (0.019 * math.cos(a) * (0.5 + 0.5 * (j % 2)), 0.019 * math.sin(a) * (0.5 + 0.5 * (j % 2)), 0.0105), (1, 1, 0.6))
    # 사과 조각 셋
    for k, (x, y, rz) in enumerate(((0.0, -0.045, 0.5), (0.02, -0.01, 0.9), (0.012, 0.03, 1.5))):
        with G((x, y, 0.0125), (rad(8), 0, rz)):
            prism('apple_in', [(0.034 * math.cos(math.pi * j / 12), 0.03 * math.sin(math.pi * j / 12)) for j in range(13)], -0.007, 0.007, 0.002, 2)
            prism('apple', [(0.035 * math.cos(math.pi * j / 12), 0.031 * math.sin(math.pi * j / 12)) for j in range(13)] + [(0.0325 * math.cos(math.pi * j / 12), 0.0285 * math.sin(math.pi * j / 12)) for j in range(12, -1, -1)], -0.0075, 0.0075, 0.0005, 1)
    # 우유 한 컵
    with G((0.125, 0.02, 0.004)):
        h = 0.1
        lathe('glass', [(0, 0), (0.029, 0), (0.0312, 0.0015), (0.0316, 0.004), (0.0379, h - 0.003), (0.038, h - 0.001), (0.0370, h), (0.0360, h - 0.001), (0.03595, h - 0.003), (0.0298, 0.014), (0.027, 0.010), (0, 0.010)], seg=96, sharp=30)
        lathe('milk', [(0, 0.0103), (0.0268, 0.0103), (0.0291, 0.0118), (0.0296, 0.0142), (0.0338, 0.078), (0, 0.078)], seg=96, sharp=30)
    with G((0.11, -0.09, 0.004), (0, 0, rad(18))): rbox('nap', 0.09, 0.09, 0.004, (0, 0, 0.002), 0.0015, 2)
    return dict(target=(0.02, 0.0, 0.04), S=S)

def card_dress():
    std(); S = 0.72; stage(S, 'planks', wy=0.62, band=(0.36, 0.44))
    M('tee', YEL, 0.9, sheen=0.6, bump=(900, 0.3, 0.0008)); M('tee_rib', '#d9a52f', 0.9, sheen=0.5); M('pants', '#5f7fa8', 0.9, sheen=0.5, bump=(1200, 0.4, 0.0008)); M('sock', '#fbf7ee', 0.9, sheen=0.6); M('sock_b', CORAL, 0.9, sheen=0.6)
    M('shoe_w', '#fbfaf6', 0.5); M('shoe_c', '#5bb0d9', 0.6); M('hanger', '#c79a66', 0.5); M('hook', '#c9ccd0', 0.3, 0.95); M('stool', TEAL, 0.4, coat=0.2)
    wy = 0.62
    # 벽의 옷걸이 봉과 옷걸이에 건 윗옷
    rbox('wood_light', 1.3, 0.03, 0.1, (0, wy - 0.02, 1.02), 0.01, 2)
    for x in (-0.42, 0.0, 0.42): cyl('hook', 0.008, 0, 0.07, (x, wy - 0.035, 1.02), rot=(rad(90), 0, 0)); ball('hook', 0.016, (x, wy - 0.105, 1.02))
    with G((0.0, wy - 0.105, 1.0)):
        tube('hook', [(0, 0, 0.02), (0, 0, -0.02), (0.012, 0, -0.045), (0, 0, -0.06)], 0.004)
        tube('hanger', [(-0.2, 0, -0.14), (0, 0, -0.06), (0.2, 0, -0.14)], 0.009)
        tee = [(-0.07, -0.07), (-0.035, -0.095), (0.035, -0.095), (0.07, -0.07), (0.2, -0.125), (0.29, -0.235), (0.215, -0.295), (0.165, -0.24), (0.165, -0.56), (-0.165, -0.56), (-0.165, -0.24), (-0.215, -0.295), (-0.29, -0.235), (-0.2, -0.125)]
        prism('tee', tee, -0.022, 0.022, 0.018, 4)
        prism('tee_rib', [(-0.072, -0.068), (-0.036, -0.1), (0.036, -0.1), (0.072, -0.068), (0.058, -0.06), (0.03, -0.085), (-0.03, -0.085), (-0.058, -0.06)], -0.026, 0.026, 0.004, 2)
        rbox('tee_rib', 0.33, 0.05, 0.02, (0, 0, -0.553), 0.006, 2)
    # 걸상 위에 갠 바지와 양말, 바닥의 신발
    with G((-0.42, 0.22, 0)):
        lathe('stool', [(0, 0.3), (0.17, 0.3), (0.18, 0.31), (0.18, 0.33), (0.17, 0.34), (0, 0.34)], seg=56)
        for k in range(3): a = k * math.tau / 3 + 0.5; tube('wood_light', [(0.1 * math.cos(a), 0.1 * math.sin(a), 0.3), (0.16 * math.cos(a), 0.16 * math.sin(a), 0)], 0.016)
        with G((0, 0, 0.34), (0, 0, rad(12))):
            rbox('pants', 0.26, 0.2, 0.035, (0, 0, 0.018), 0.014, 4); rbox('pants', 0.26, 0.2, 0.035, (0.005, 0.004, 0.05), 0.014, 4); rbox('pants', 0.26, 0.05, 0.012, (0.005, -0.07, 0.073), 0.005, 2)
        for k, sx in enumerate((-0.035, 0.04)):
            with G((sx, -0.02, 0.41), (0, 0, rad(-20 + k * 14))):
                tube('sock', [(0, 0.07, 0), (0, 0.0, 0), (0, -0.035, 0.002), (0.05, -0.05, 0.002)], 0.022, radii=[1.0, 1.0, 1.05, 0.9]).scale = (1, 1, 0.55); tube('sock_b', [(0, 0.075, 0), (0, 0.055, 0)], 0.0235).scale = (1, 1, 0.56)
    for k, (x, rz) in enumerate(((0.3, -14), (0.47, 6))):
        with G((x, 0.12, 0), (0, 0, rad(rz))):
            lathe('shoe_w', [(0, 0), (0.05, 0), (0.054, 0.006), (0.054, 0.014), (0, 0.014)], seg=40, scale=(1, 2.1, 1))
            ball('shoe_c', 0.05, (0, -0.045, 0.03), (0.98, 1.25, 0.62)); ball('shoe_c', 0.05, (0, 0.045, 0.045), (0.95, 1.0, 0.95)); ring('shoe_w', 0.036, 0.008, (0, 0.05, 0.085), n=20); ball('shoe_w', 0.03, (0, -0.085, 0.022), (1.1, 0.8, 0.6))
    return dict(target=(0.0, 0.2, 0.55), S=S, el=12.0, blur=0.12)

def card_sleep():
    std(); S = 1.55; g = 20; wy = 1.25
    M('night', '#26355c', 0.5, emit='#2c3d6b', estr=1.6); M('moon', '#fff3c4', 0.3, emit='#ffefb0', estr=5.0); M('star', '#fff8dc', 0.3, emit='#fff3c4', estr=6.0); glass('pane', '#f3fbfb', 1.5, shadow=0.92)
    M('n_wall', '#b9c3d6', 0.9, bump=(180, 0.08, 0.0005)); M('sheet', '#fbf7ee', 0.95, sheen=0.6, bump=(500, 0.3, 0.0008)); M('quilt', '#5b8fc7', 0.9, sheen=0.7, bump=(300, 0.5, 0.002)); M('quilt_b', '#f2c14e', 0.9, sheen=0.6)
    M('pillow', '#fdfcf8', 0.95, sheen=0.7, bump=(700, 0.3, 0.0008)); M('lampsh', '#f6d98a', 0.6, emit='#f7c860', estr=2.2, trans=0.2); M('bear', '#c99a62', 0.95, sheen=0.8, bump=(1500, 0.6, 0.001)); M('bear_d', '#3a2a20', 0.5); M('rug', '#e07a5f', 0.95, sheen=0.6, bump=(900, 0.5, 0.001))
    quad('planks', -g, g, -g, wy + 0.2, 0)
    X0, X1, Z0, Z1 = 0.25, 1.35, 1.05, 2.0
    for (a, b, c, d) in ((-g, X0, 0, 6), (X1, g, 0, 6), (X0, X1, 0, Z0), (X0, X1, Z1, 6)): B('n_wall', a, b, wy, wy + 0.16, c, d, 0)
    B('wood', -g, g, wy - 0.02, wy, 0, 0.1, 0.005); B('wood_light', X0 - 0.05, X1 + 0.05, wy - 0.06, wy + 0.17, Z0 - 0.035, Z0, 0.008)
    for x in (X0, (X0 + X1) / 2, X1): B('wood_light', x - 0.028, x + 0.028, wy + 0.04, wy + 0.1, Z0, Z1, 0.006)
    for z in (Z0 + 0.5 * (Z1 - Z0), Z1): B('wood_light', X0, X1, wy + 0.046, wy + 0.094, z - 0.026, z + 0.026, 0.006)
    add('skyq', [(-12, 6, -2), (12, 6, -2), (12, 6, 9), (-12, 6, 9)], [(0, 1, 2, 3)], 'night', smooth=False)
    ball('moon', 0.34, (2.1, 5.6, 4.35)); ball('night', 0.3, (2.26, 5.3, 4.47))
    for k, (x, z) in enumerate(((1.2, 4.1), (2.9, 3.6), (1.65, 3.45), (3.4, 4.7), (0.9, 4.9))): ball('star', 0.035 + 0.01 * (k % 2), (x, 5.7, z))
    # 침대
    with G((-0.25, 0.25, 0), (0, 0, rad(0))):
        BL, BW = 1.75, 0.95
        rbox('wood_light', BL + 0.08, BW + 0.08, 0.16, (0, 0, 0.2), 0.02, 3)
        for sx in (-1, 1):
            for sy in (-1, 1): rbox('wood_light', 0.07, 0.07, 0.14, (sx * (BL / 2 - 0.02), sy * (BW / 2 - 0.02), 0.07), 0.01, 2)
        rbox('wood_light', 0.06, BW + 0.1, 0.72, (-BL / 2 - 0.03, 0, 0.48), 0.025, 4); rbox('wood_light', 0.05, BW + 0.1, 0.36, (BL / 2 + 0.03, 0, 0.36), 0.02, 4)
        rbox('sheet', BL, BW, 0.2, (0, 0, 0.36), 0.05, 5)
        with G((-BL / 2 + 0.3, 0, 0.5), (0, 0, rad(90))): cushion('pillow', 0.3, 0.12, None, tuft=False)
        rbox('quilt', BL * 0.66, BW + 0.07, 0.1, (BL * 0.165, 0, 0.455), 0.045, 6); rbox('quilt_b', 0.13, BW + 0.075, 0.105, (-BL * 0.165 + 0.02, 0, 0.456), 0.045, 6)
        # 곰 인형이 베개 옆에
        with G((-BL / 2 + 0.42, -0.3, 0.52), (rad(-62), 0, rad(20)), 0.75):
            ball('bear', 0.1, (0, 0, 0.07), (1, 0.85, 1.1)); ball('bear', 0.085, (0, 0, 0.22)); ball('bear', 0.032, (-0.065, 0, 0.29)); ball('bear', 0.032, (0.065, 0, 0.29)); ball('pillow', 0.036, (0, -0.07, 0.205), (1, 0.7, 0.8)); ball('bear_d', 0.012, (0, -0.095, 0.215))
            for sx in (-1, 1): ball('bear_d', 0.009, (sx * 0.03, -0.075, 0.245)); ball('bear', 0.04, (sx * 0.1, -0.02, 0.1), (0.8, 0.8, 1.3)); ball('bear', 0.045, (sx * 0.06, -0.05, -0.02), (0.9, 1.2, 0.9))
    # 머리맡 작은 등, 깔개
    with G((-1.42, 0.55, 0)):
        rbox('wood', 0.4, 0.36, 0.48, (0, 0, 0.24), 0.015, 3); ball('hook', 0.018, (0, -0.19, 0.3)) if 'hook' in MAT else None
        lathe('wood_dark', [(0, 0.48), (0.07, 0.48), (0.075, 0.49), (0.02, 0.51), (0.014, 0.66), (0, 0.66)], seg=40)
        lathe('lampsh', [(0.06, 0.82), (0.065, 0.82), (0.115, 0.62), (0.11, 0.62)], seg=56)
        light('POINT', (0, 0, 0.72), (0, 0, 0), 9, 0.08, (1.0, 0.8, 0.5))
    lathe('rug', [(0, 0), (0.5, 0), (0.51, 0.006), (0.5, 0.012), (0, 0.012)], (0.2, -0.62, 0), seg=72, scale=(1.5, 0.75, 1))
    light('AREA', (1.4, 3.0, 2.6), (-0.2, 0.2, 0.5), 60, 1.2, (0.75, 0.84, 1.0))
    return dict(target=(-0.2, 0.3, 0.72), S=S, el=15.0, key=0.5, fill=0.8, blur=0.12, wstr=0.28, exposure=0.15)

def card_fav():
    std(); S = 0.21; stage(S, 'desk')
    M('box', TEAL, 0.5, bump=(300, 0.15, 0.0004)); M('lid', '#3b959c', 0.5); M('ribbon', YEL, 0.35, coat=0.3, sheen=0.5); M('star_c', CORAL, 0.5); M('star_y', '#f6d98a', 0.5); M('dot', '#fbf7ee', 0.6)
    a = 0.105; h = 0.13
    with G((0, 0, 0), (0, 0, rad(-20))):
        rbox('box', a * 2, a * 2, h, (0, 0, h / 2), 0.006, 3); rbox('lid', a * 2 + 0.014, a * 2 + 0.014, 0.036, (0, 0, h + 0.014), 0.006, 3)
        rbox('ribbon', 0.034, a * 2 + 0.018, h + 0.004, (0, 0, h / 2), 0.003, 2); rbox('ribbon', a * 2 + 0.018, 0.034, h + 0.004, (0, 0, h / 2), 0.003, 2)
        rbox('ribbon', 0.034, a * 2 + 0.02, 0.04, (0, 0, h + 0.014), 0.003, 2); rbox('ribbon', a * 2 + 0.02, 0.034, 0.04, (0, 0, h + 0.014), 0.003, 2)
        for (x, y, z) in ((-0.06, -a - 0.0005, 0.045), (0.055, -a - 0.0005, 0.09), (0.07, -a - 0.0005, 0.03), (-0.05, -a - 0.0005, 0.1), (a + 0.0005, -0.05, 0.05), (a + 0.0005, 0.06, 0.085), (a + 0.0005, 0.055, 0.03)): ball('dot', 0.009, (x, y, z), (1, 1, 1))
        # 리본 매듭: 고리 둘과 꼬리 둘
        z0 = h + 0.036
        for sx in (-1, 1):
            tube('ribbon', [(0, 0, z0), (sx * 0.035, 0, z0 + 0.05), (sx * 0.08, 0, z0 + 0.045), (sx * 0.075, 0, z0 + 0.012), (0, 0, z0 + 0.004)], 0.017, radii=[0.7, 1, 1, 1, 0.7]).scale = (1, 1.0, 1)
            tube('ribbon', [(0, 0, z0), (sx * 0.04, -0.03, z0 - 0.002), (sx * 0.085, -0.06, z0 - 0.03)], 0.014, radii=[0.8, 1, 0.9]).scale = (1, 1, 0.5)
        ball('ribbon', 0.02, (0, 0, z0 + 0.008), (1, 1, 0.8))
    # 곁에 색종이 별 둘
    for (x, y, m, rz, s) in ((-0.2, -0.06, 'star_c', 0.3, 1.0), (0.21, -0.09, 'star_y', 1.1, 0.8)):
        pts = [((0.03 if k % 2 == 0 else 0.013) * s * math.cos(k * math.pi / 5 + rz), (0.03 if k % 2 == 0 else 0.013) * s * math.sin(k * math.pi / 5 + rz)) for k in range(10)]
        prism(m, pts, -0.003, 0.003, 0.001, 1, loc=(x, y, 0.004), rot=(rad(90), 0, 0))
    return dict(target=(0.0, 0.0, 0.092), S=S)

CARDS = [
    ('arrive', '등교', '학교의 하루', card_arrive), ('morning', '아침 활동', '학교의 하루', card_morning), ('study', '공부', '학교의 하루', card_study),
    ('break', '쉬는 시간', '학교의 하루', card_break), ('lunch', '급식', '학교의 하루', card_lunch), ('brush', '양치', '학교의 하루', card_brush),
    ('pe', '체육', '학교의 하루', card_pe), ('music', '음악', '학교의 하루', card_music), ('art', '미술', '학교의 하루', card_art),
    ('library', '도서관', '학교의 하루', card_library), ('clean', '청소', '학교의 하루', card_clean), ('home', '집에 가기', '학교의 하루', card_home),
    ('wash', '손 씻기', '몸', card_wash), ('toilet', '화장실', '몸', card_toilet), ('water', '물 마시기', '몸', card_water), ('rest', '쉬기', '몸', card_rest),
    ('store', '편의점', '이 프로그램', None), ('landscape', '움직이는 풍경', '이 프로그램', card_landscape), ('garden', '텃밭', '이 프로그램', None),
]
# 길잡이의 지금-다음에 쓰는 여덟 장. 한 판 그림(_sheet.jpg)에는 넣지 않는다(그 판은 첫 벌 열아홉 장의 것)
MORE = [
    ('house', '집', '집과 바깥', card_house), ('car', '차', '집과 바깥', card_car), ('restaurant', '식당', '집과 바깥', card_restaurant), ('playground', '놀이터', '집과 바깥', card_playground),
    ('snack', '간식', '집과 바깥', card_snack), ('dress', '옷 입기', '집과 바깥', card_dress), ('sleep', '잠', '집과 바깥', card_sleep), ('fav', '좋아하는 것', '집과 바깥', card_fav),
]
ORDER = ['landscape', 'break'] + [c[0] for c in CARDS if c[0] not in ('landscape', 'break', 'store', 'garden', 'morning')] + ['morning'] + [c[0] for c in MORE]   # 그림책 속 그림으로 쓰는 두 장을 먼저

def make_card(key):
    fn = {c[0]: c[3] for c in CARDS + MORE}[key]
    reset(seed=sum(ord(ch) for ch in key))
    cfg = fn()
    if not cfg.get('custom'):
        kw = {k: v for k, v in cfg.items() if k not in ('target', 'S')}
        shoot(cfg['target'], cfg['S'], **kw)
    render(os.path.join(IMGDIR, key + '.jpg'))

def make_store(src, key='store', mid=0.492):
    """조각의 실제 화면(16:9)에서 볼 것을 가운데에 두고 4:3 으로 잘라 800×600 으로 줄인다(편의점 · 텃밭)."""
    import numpy as np
    reset()
    im = bpy.data.images.load(src); w, h = im.size
    a = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)
    cw = int(h * 4 / 3); cx = int(w * mid); x0 = max(0, min(w - cw, cx - cw // 2)); c = a[:, x0:x0 + cw, :].copy()
    out = bpy.data.images.new(key, cw, h); out.pixels.foreach_set(c.ravel()); out.scale(W, H)
    s = bpy.context.scene; s.view_settings.view_transform = 'Standard'
    try: s.view_settings.look = 'None'
    except Exception: pass
    im2 = s.render.image_settings
    try: im2.media_type = 'IMAGE'
    except Exception: pass
    im2.file_format = 'JPEG'; im2.quality = 88; im2.color_mode = 'RGB'
    out.save_render(os.path.join(IMGDIR, key + '.jpg'), scene=s); print('WROTE', key)

# ═════════════════════════ 한 판 그림
def rrect(w, h, r, n=8):
    pts = []
    for (cx, cy, a0) in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(n + 1): a = rad(a0 + 90 * k / n); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def card_obj(img, w=0.24, mg=0.008, th=0.0045):
    """두께와 둥근 모서리가 있는 카드 한 장(XZ 로 선다, 앞이 −Y)."""
    h = (w - 2 * mg) * 3 / 4 + 2 * mg
    o = prism('cardbody', rrect(w, h, 0.012), 0, th, 0.0012, 2)
    pw, ph = w - 2 * mg, h - 2 * mg; pts = rrect(pw, ph, 0.006, 5)
    nm = 'pic_' + os.path.basename(img.filepath); m, nt, b = _new(nm)
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = img; t.extension = 'EXTEND'; nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.32; b.inputs['Coat Weight'].default_value = 0.25; b.inputs['Coat Roughness'].default_value = 0.2
    add('pic', [(x, -0.0003, z) for x, z in pts], [tuple(range(len(pts)))], nm, smooth=False, uvs=[[(x / pw + 0.5, z / ph + 0.5) for x, z in pts]])
    return h

def make_sheet():
    reset(7); std(); s = bpy.context.scene
    s.render.resolution_x = 1920; s.render.resolution_y = 1080
    s.view_settings.view_transform = 'Standard'
    try: s.view_settings.look = 'None'
    except Exception: pass
    # 천: 가는 씨실 · 날실
    m, nt, b = _new('cloth'); b.inputs['Base Color'].default_value = (*lin('#7f9b9b'), 1); b.inputs['Roughness'].default_value = 0.95; b.inputs['Sheen Weight'].default_value = 0.4
    mp = _coord(nt); w1 = nt.nodes.new('ShaderNodeTexWave'); w1.inputs['Scale'].default_value = 420; w1.bands_direction = 'X'
    w2 = nt.nodes.new('ShaderNodeTexWave'); w2.inputs['Scale'].default_value = 420; w2.bands_direction = 'Z'
    nt.links.new(mp.outputs['Vector'], w1.inputs['Vector']); nt.links.new(mp.outputs['Vector'], w2.inputs['Vector'])
    mx = nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type = 'ADD'; mx.inputs['Fac'].default_value = 1.0; nt.links.new(w1.outputs['Fac'], mx.inputs['Color1']); nt.links.new(w2.outputs['Fac'], mx.inputs['Color2'])
    _bump(nt, b, mx.outputs['Color'], 0.5, 0.0006)
    M('cardbody', '#fbfaf6', 0.45, coat=0.15)
    CW, PX, PZ = 0.24, 0.272, 0.222; NC = 7     # 한 줄에 일곱 장. 마지막 줄은 가운데로 모은다
    IW, IH, FR = NC * PX + 0.05, 3 * PZ + 0.05, 0.05
    add('wallq', [(-6, 0.03, -4), (6, 0.03, -4), (6, 0.03, 4), (-6, 0.03, 4)], [(0, 1, 2, 3)], 'wall', smooth=False)
    rbox('cloth', IW + 0.02, 0.012, IH + 0.02, (0, 0.012, 0), 0.002, 1)
    for sz in (-1, 1): rbox('wood_light', IW + 2 * FR, 0.04, FR, (0, 0.006, sz * (IH + FR) / 2), 0.008, 3)
    for sx in (-1, 1): rbox('wood_light', FR, 0.04, IH + 0.002, (sx * (IW + FR) / 2, 0.006, 0), 0.008, 3).rotation_euler = (0, 0, 0)
    for k, (key, name, grp, fn) in enumerate(CARDS):
        p = os.path.join(IMGDIR, key + '.jpg')
        if not os.path.exists(p): print('없음', p); continue
        img = bpy.data.images.load(p); col, row = k % NC, k // NC; col += (NC - (len(CARDS) - row * NC)) / 2 if row == (len(CARDS) - 1) // NC else 0
        with G(((col - (NC - 1) / 2) * PX + rnd.uniform(-0.003, 0.003), 0.0, (1 - row) * PZ + rnd.uniform(-0.003, 0.003)), (0, rad(rnd.uniform(-1.3, 1.3)), 0)):
            card_obj(img, CW)
    cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); s.collection.objects.link(co); s.camera = co
    t = Vector((0, 0, 0.0)); d = 2.74 * NC / 6; a, e = rad(4), rad(3)
    co.location = t + d * Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))); co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler()
    cam.lens = 50; cam.sensor_width = 36; cam.dof.use_dof = False
    light('AREA', (-2.6, -2.4, 2.2), (0, 0, 0), 190, 1.6, (1.0, 0.97, 0.93)); light('AREA', (2.6, -3.0, 0.2), (0, 0, 0), 45, 3.0, (0.95, 0.97, 1.0))
    world(WALL, 0.3)
    s.cycles.samples = max(SAMPLES, 96); s.view_settings.exposure = 0.0
    render(os.path.join(IMGDIR, '_sheet.jpg'))

# ═════════════════════════ 실행
os.makedirs(IMGDIR, exist_ok=True)
if STORE: make_store(STORE)
if GARDEN: make_store(GARDEN, 'garden', 0.5)
if SHEET and not KEYS: make_sheet()
else:
    todo = [k for k in ORDER if (not KEYS or k in KEYS)] if not ((STORE or GARDEN) and not KEYS) else []
    for key in todo: make_card(key)
    if SHEET or (not KEYS and not STORE and not GARDEN): make_sheet()
