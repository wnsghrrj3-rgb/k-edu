# 장보기 바구니(골라 사기 설계 6.2). 가게 파일(store.glb)은 다시 굽지 않고, 바구니만 작은 파일 하나로 따로 만든다.
#   blender -b --python special/scenes/store/tools/make_basket.py -- special/scenes/store/assets/basket.glb
# 가게와 같은 화풍: 낮은 면 수 · 둥글린 모서리 없이 반듯한 막대 · 가게 간판의 청록. 빛과 그늘은 장면(scene.js)이 입힌다.
# 물체 셋: basket(몸통. 바닥 가운데가 원점) · handle_up(손잡이를 세운 것: 들고 다닐 때) · handle_down(손잡이를 눕힌 것: 쌓아 둘 때)
import bpy, bmesh, sys, math
from mathutils import Vector, Matrix

out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'basket.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, color, rough=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; c = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    b.inputs['Base Color'].default_value = (*[x ** 2.2 for x in c], 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = 0
    return m
TEAL, DARK, GRIP = mat('basket_teal', '#2f8a90', 0.5), mat('basket_dark', '#23666c', 0.5), mat('basket_grip', '#f3e6c0', 0.55)

# 크기(m): 위 0.40 × 0.28 · 바닥 0.33 × 0.22 · 높이 0.20
TW, TD, BW, BD, H = 0.40, 0.28, 0.33, 0.22, 0.20

def bar(bm, p0, p1, w, t, up):
    """p0 → p1 을 잇는 반듯한 막대. w: 옆 너비 · t: 두께(up 쪽)"""
    p0, p1 = Vector(p0), Vector(p1); z = (p1 - p0); L = z.length; z.normalize()
    y = Vector(up) - z * Vector(up).dot(z); y.normalize(); x = y.cross(z)
    M = Matrix((x, y, z)).transposed().to_4x4(); M.translation = (p0 + p1) / 2
    r = bmesh.ops.create_cube(bm, size=1.0);
    for v in r['verts']: v.co = M @ Vector((v.co.x * w, v.co.y * t, v.co.z * L))

def obj(name, build, material):
    bm = bmesh.new(); build(bm); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(material); return o

def corners(w, d, z): return [Vector((-w / 2, -d / 2, z)), Vector((w / 2, -d / 2, z)), Vector((w / 2, d / 2, z)), Vector((-w / 2, d / 2, z))]

def body(bm):
    Z0, T = 0.012, 0.007
    b, t = corners(BW, BD, Z0), corners(TW, TD, H)
    # 바닥 판
    r = bmesh.ops.create_cube(bm, size=1.0)
    for v in r['verts']: v.co = Vector((v.co.x * (BW + 0.006), v.co.y * (BD + 0.006), 0.006 + v.co.z * 0.012))
    for i in range(4):
        j = (i + 1) % 4; mid = (b[i] + b[j] + t[i] + t[j]) / 4; n = Vector((mid.x, mid.y, 0)); n.normalize()
        lerp = lambda a, c, u: a + (c - a) * u
        at = lambda u, v: lerp(lerp(b[i], b[j], u), lerp(t[i], t[j], u), v)
        # 가로 띠 셋: 아래 · 가운데 · 위(위는 두껍게: 테두리)
        for v, w in ((0.1, 0.034), (0.52, 0.016), (0.93, 0.03)): bar(bm, at(0, v), at(1, v), w, T, n)
        # 세로 살
        L = (b[j] - b[i]).length; k = max(4, round(L / 0.034))
        for s in range(k + 1): bar(bm, at(s / k, 0.0), at(s / k, 1.0), 0.011, T * 0.9, n)
    # 위 테두리(바깥으로 조금 나온 입술)
    tt = corners(TW + 0.014, TD + 0.014, H)
    for i in range(4): bar(bm, tt[i], tt[(i + 1) % 4], 0.016, 0.012, (0, 0, 1))

def handle(up):
    def build(bm):
        # 긴 변 가운데의 두 축에서 올라와 위에서 만나는 손잡이 둘(나란히 2.4cm). 눕히면 테두리 밖으로 내려앉는다
        for side in (-1, 1):
            pts = []; half = TW / 2 - 0.045; rise = 0.165
            for k in range(0, 13):
                a = math.pi * k / 12; x = -math.cos(a) * half; h = math.sin(a) ** 0.6 * rise
                if up: pts.append(Vector((x, side * 0.012, H + 0.004 + h)))
                else: pts.append(Vector((x, side * (TD / 2 + 0.012 + h * 0.16), H + 0.002 - h * 0.5)))
            for a, c in zip(pts, pts[1:]): bar(bm, a, c, 0.012, 0.009, (0, side, 0.3) if up else (0, 0, 1))
    return build

def grip(up):
    def build(bm):
        if up: bar(bm, (-0.07, 0, H + 0.004 + 0.165), (0.07, 0, H + 0.004 + 0.165), 0.04, 0.02, (0, 0, 1))
        else:
            for side in (-1, 1): y = side * (TD / 2 + 0.012 + 0.165 * 0.16); bar(bm, (-0.07, y, H + 0.002 - 0.0825), (0.07, y, H + 0.002 - 0.0825), 0.018, 0.014, (0, 0, 1))
    return build

b = obj('basket', body, TEAL)
hu = obj('handle_up', handle(True), DARK); gu = obj('grip_up', grip(True), GRIP); gu.parent = hu
hd = obj('handle_down', handle(False), DARK); gd = obj('grip_down', grip(False), GRIP); gd.parent = hd
hu.parent = b; hd.parent = b
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True, export_yup=True)
print('바구니:', out, '세모꼴', sum(len(o.data.polygons) * 2 for o in (b, hu, gu, hd, gd)))
