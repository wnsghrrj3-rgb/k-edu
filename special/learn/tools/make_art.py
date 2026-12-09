"""학습(수와 한글)의 재료 그림 (bpy, 화면 없이 실행)
   blender -b --python special/learn/tools/make_art.py -- special/learn/art [이름 …] [--samples 128]
   그림 카드 한 벌(special/cards/tools/make_cards.py)의 재질 · 모양 도우미 · 빛을 그대로 불러 쓴다(같은 무대, 같은 빛).
   · 물건(milk cup spoon apple) · 바구니(basket, basket_front) · 손(hand): 바탕이 비치는 PNG. 바닥에 드리운 그림자까지 담긴다
   · bg: 벽과 나무 선반, 책상(1920×1080)   · door: 홈의 문 그림(선반 위 바구니와 우유 셋, 1200×900)
   우유는 편의점 조각의 모델(scenes/store/assets/store.glb 의 proto_milk_white)을 그대로 불러온다.
"""
import bpy, sys, os, math
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUTDIR = os.path.abspath(argv[0] if argv else os.path.join(ROOT, 'learn', 'art'))
NAMES = [a for a in argv[1:] if not a.startswith('--') and not a.isdigit()]
SAMP = int(argv[argv.index('--samples') + 1]) if '--samples' in argv else 128
src = open(os.path.join(ROOT, 'cards', 'tools', 'make_cards.py'), encoding='utf-8').read()
src = src[:src.index('# ═════════════════════════ 실행')]
_argv = sys.argv; sys.argv = ['x', '--', OUTDIR, '--samples', str(SAMP)]
exec(compile(src, 'make_cards.py', 'exec'), globals()); sys.argv = _argv
os.makedirs(OUTDIR, exist_ok=True)
STORE = os.path.join(ROOT, 'scenes', 'store', 'assets', 'store.glb')

def size(w, h):
    s = bpy.context.scene; s.render.resolution_x = w; s.render.resolution_y = h

def out(name, alpha=True):
    s = bpy.context.scene; im = s.render.image_settings
    try: im.media_type = 'IMAGE'
    except Exception: pass
    s.render.film_transparent = alpha
    if alpha: im.file_format = 'PNG'; im.color_mode = 'RGBA'; im.compression = 60; p = os.path.join(OUTDIR, name + '.png')
    else: im.file_format = 'JPEG'; im.quality = 90; im.color_mode = 'RGB'; p = os.path.join(OUTDIR, name + '.jpg')
    s.render.filepath = p; bpy.ops.render.render(write_still=True); print('WROTE', p)

def catcher(r=3.0, z=0.0):
    o = quad('desk', -r, r, -r, r, z); o.is_shadow_catcher = True; return o

def milk(loc=(0, 0, 0), rz=0.0):
    """편의점의 흰 우유 갑을 그대로 불러온다."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=STORE)
    new = [o for o in bpy.data.objects if o not in before]; keep = [o for o in new if o.name.startswith('proto_milk_white')][0]
    mw = keep.matrix_world.copy(); keep.parent = None; keep.matrix_world = mw
    for o in new:
        if o is not keep: bpy.data.objects.remove(o, do_unlink=True)
    zs = [(keep.matrix_world @ Vector(c)).z for c in keep.bound_box]; xs = [(keep.matrix_world @ Vector(c)).x for c in keep.bound_box]; ys = [(keep.matrix_world @ Vector(c)).y for c in keep.bound_box]
    keep.location = Vector(keep.location) + Vector((loc[0] - (min(xs) + max(xs)) / 2, loc[1] - (min(ys) + max(ys)) / 2, loc[2] - min(zs)))
    keep.rotation_mode = 'XYZ'; keep.rotation_euler.z += rz
    if STACK: keep.parent = STACK[-1]
    return keep

def cup():
    M('cup', YEL, 0.18, coat=0.6); M('cup_in', '#fbf6ea', 0.2, coat=0.4)
    h = 0.088
    lathe('cup', [(0, 0), (0.030, 0), (0.033, 0.003), (0.0385, h - 0.002), (0.0388, h), (0.0372, h + 0.0006), (0.036, h - 0.001)], seg=80, sharp=30)
    lathe('cup_in', [(0.036, h - 0.001), (0.0312, 0.008), (0.028, 0.005), (0, 0.005)], seg=80, sharp=30)
    tube('cup', [(0.036, 0, 0.068), (0.062, 0, 0.066), (0.066, 0, 0.040), (0.05, 0, 0.022), (0.034, 0, 0.022)], 0.0058, res=14)

def spoon():
    M('steel', '#dfe2e5', 0.16, 1.0)
    with G((0, 0, 0.0625), (rad(90), rad(-22), 0), 0.7):
        ball('steel', 0.021, (0, 0.058, 0.0), (1.0, 1.36, 0.22), seg=40)
        tube('steel', [(0, 0.034, 0.0), (0, 0.012, 0.003), (0, -0.045, 0.001), (0, -0.092, 0.0)], 0.0042, radii=[0.8, 0.7, 1.0, 1.35], res=14).scale = (1, 1, 0.5)

def apple():
    M('apple', '#cf3a2e', 0.28, coat=0.5, sss=0.1, sss_scale=0.004); M('stem', '#6b4a2e', 0.7); M('leafa', '#5c9a45', 0.5)
    prof = []
    for k in range(41):
        t = k / 40; a = math.pi * t; r = 0.0435 * math.sin(a) ** 0.82 * (1.0 + 0.10 * math.cos(a)); z = 0.039 - 0.039 * math.cos(a) * (1.0 - 0.10 * math.sin(a) ** 6)
        z += 0.007 * (math.exp(-(t / 0.10) ** 2) - math.exp(-((1 - t) / 0.12) ** 2)); prof.append((max(r, 0.0), z))
    lathe('apple', prof, seg=96, sharp=180)
    tube('stem', [(0, 0, 0.066), (0.002, 0, 0.082), (0.007, 0, 0.094)], 0.0022, radii=[1.0, 0.9, 1.1])
    ball('leafa', 0.016, (0.02, 0.002, 0.088), (1.0, 0.42, 0.12), seg=24, rot=(0, rad(-28), rad(8)))

BR, BH = 0.105, 0.098
def basket(loc=(0, 0, 0)):
    wood('wicker', '#d9b47c', '#b98d54', rough=0.6, scale=3.0); M('wicker_in', '#8f6a3e', 0.8)
    with G(loc):
        r0, r1 = BR * 0.80, BR
        lathe('wicker', [(0, 0), (r0, 0), (r0 + 0.004, 0.004), (r1, BH), (r1 - 0.004, BH + 0.002), (r1 - 0.008, BH)], seg=72, sharp=30)
        lathe('wicker_in', [(r1 - 0.008, BH), (r0 - 0.004, 0.008), (0, 0.008)], seg=72, sharp=30)
        n = 9
        for k in range(n):
            t = (k + 0.5) / n; ring('wicker', r0 + (r1 - r0) * t + 0.0035, 0.0052, (0, 0, 0.004 + BH * t * 0.94), n=40)
        ring('wicker', r1 - 0.002, 0.0075, (0, 0, BH + 0.001), n=40)
        for k in range(22):
            a = 2 * math.pi * k / 22; tube('wicker', [((r0 + 0.006) * math.cos(a), (r0 + 0.006) * math.sin(a), 0.002), ((r1 + 0.005) * math.cos(a), (r1 + 0.005) * math.sin(a), BH)], 0.003, res=2)

def hand():
    M('skin', '#f1c9a6', 0.55, sss=0.25, sss_scale=0.006); M('cuff', TEAL, 0.7, sheen=0.4)
    with G((0, 0, 0), (0, rad(-18), 0)):
        rbox('skin', 0.070, 0.030, 0.070, (0, 0, 0.060), 0.014, 5)
        tube('skin', [(-0.021, 0, 0.088), (-0.022, 0, 0.120), (-0.023, 0, 0.163)], 0.0112, radii=[1.05, 1.0, 0.9], res=12)                          # 가리키는 손가락
        for i, x in enumerate((-0.001, 0.016, 0.031)): tube('skin', [(x, 0.002, 0.090), (x, -0.012, 0.104), (x, -0.022, 0.090), (x, -0.020, 0.074)], 0.0108 - i * 0.0008, res=12)   # 접은 손가락 셋
        tube('skin', [(-0.034, 0, 0.050), (-0.047, -0.006, 0.066), (-0.040, -0.016, 0.084), (-0.022, -0.020, 0.086)], 0.0112, radii=[1.1, 1.0, 0.95, 0.9], res=12)     # 엄지
        tube('skin', [(0, 0, 0.030), (0, 0, 0.012)], 0.027, res=4).scale = (1, 0.52, 1)
        lathe('cuff', [(0, -0.03), (0.034, -0.03), (0.036, -0.026), (0.036, 0.012), (0.033, 0.016), (0, 0.016)], seg=48, scale=(1, 0.6, 1))

def horn():
    """다시 듣기 단추의 그림: 작은 나팔."""
    M('horn', TEAL, 0.25, coat=0.5); M('horn_in', '#f4efe4', 0.4); M('horn_rim', YEL, 0.3, coat=0.4)
    with G((0, 0, 0.06), (0, rad(64), 0)):
        lathe('horn', [(0, -0.05), (0.012, -0.05), (0.014, -0.046), (0.016, -0.01), (0.046, 0.05), (0.044, 0.051)], seg=64, sharp=30)
        lathe('horn_in', [(0.044, 0.051), (0.015, -0.008), (0, -0.008)], seg=64, sharp=30)
        ring('horn_rim', 0.046, 0.0042, (0, 0, 0.0505), n=40)
        lathe('horn_rim', [(0, -0.062), (0.0135, -0.062), (0.016, -0.058), (0.016, -0.05), (0, -0.05)], seg=48)

EL, SOBJ = 7.0, 0.0575
def piece(name, build, target, S=SOBJ, px=480, el=EL, az=0.0, front=False, shadow=True):
    reset(seed=7); std(); build()
    if shadow: catcher()
    shoot(target, S, el=el, az=az, blur=0.0)
    if front: c = bpy.context.scene.camera.data; c.clip_end = DIST * S + 0.004
    size(px, px); out(name)

def room(shelf_z=0.345, wy=0.42):
    """벽과 나무 선반, 책상. 선반 윗면의 높이를 돌려준다."""
    S = 0.37; stage(S, 'desk', wy=wy, band=(1.4, 1.5), skirt=0)
    B('wood_light', -1.6, 1.6, wy - 0.17, wy + 0.01, shelf_z - 0.024, shelf_z, 0.005)
    for x in (-0.62, 0.0, 0.62):
        B('wood', x - 0.012, x + 0.012, wy - 0.13, wy + 0.005, shelf_z - 0.034, shelf_z - 0.024, 0.003); B('wood', x - 0.012, x + 0.012, wy - 0.014, wy + 0.005, shelf_z - 0.15, shelf_z - 0.024, 0.003)
    return S, shelf_z, wy

def make_bg():
    reset(seed=3); std(); S, sz, wy = room()
    shoot((0, 0, 0.215), S, el=EL, az=0.0, blur=0.0); size(1920, 1080); out('bg', alpha=False)

def make_door():
    reset(seed=3); std(); S = 0.125; stage(S, 'desk', wy=0.34, band=(0.24, 0.27), skirt=0)
    basket((0.055, 0.0, 0.0))
    milk((0.02, 0.012, 0.046), 0.35); milk((0.095, -0.004, 0.04), -0.25); milk((-0.135, -0.03, 0.0), 0.12)
    shoot((-0.02, 0, 0.078), S, el=11.0, az=8.0, blur=0.1); size(1200, 900); out('door', alpha=False)

JOBS = {
    'milk': lambda: piece('milk', lambda: milk(), (0, 0, 0.058)),
    'cup': lambda: piece('cup', cup, (0.012, 0, 0.050)),
    'spoon': lambda: piece('spoon', spoon, (0.012, 0, 0.066)),
    'apple': lambda: piece('apple', apple, (0, 0, 0.050)),
    'basket': lambda: piece('basket', lambda: basket(), (0, 0, 0.062), S=0.115, px=640),
    'basket_front': lambda: piece('basket_front', lambda: basket(), (0, 0, 0.062), S=0.115, px=640, front=True, shadow=False),
    'hand': lambda: piece('hand', hand, (-0.01, 0, 0.075), S=0.075, px=420, shadow=False),
    'again': lambda: piece('again', horn, (0.004, 0, 0.066), S=0.062, px=320, shadow=False),
    'bg': make_bg, 'door': make_door,
}
for n in (NAMES or list(JOBS)): JOBS[n]()
