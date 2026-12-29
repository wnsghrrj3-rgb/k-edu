"""지하철 타고 가기 — 역마다의 그림 여덟 장(집 · 학교 · 시장 · 공원 · 도서관 · 병원 · 놀이터 · 바다) (bpy, 화면 없이 실행)
   blender -b --python special/scenes/subway/tools/make_places.py -- special/scenes/subway/img
   장면과 같은 화풍(둥근 모서리의 덩어리 · 부드러운 빛)으로 작은 모형을 지어 한 장씩 찍는다: place_<k>.png (384 × 384). 납작한 그림이 아니다.
   찍은 뒤 jpg 로 바꾸는 것은 도구가 한다(tools/places.mjs).
"""
import sys, os, math, bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo
from geo import mat, box, tube, lathe, ball, face, rslab, MX, Vector, PI

OUT, _ = geo.start()
ONLY = os.environ.get('PLACES', '')

mat('grass', '#8fca7a', 0.9); mat('path', '#e7d9b8', 0.9); mat('sand', '#f0dfae', 0.95); mat('water', '#58b6d8', 0.25); mat('foam', '#ffffff', 0.6)
mat('cream', '#f7efdc', 0.7); mat('white', '#ffffff', 0.6); mat('red', '#e0604f', 0.6); mat('orange', '#f0963c', 0.6); mat('yellow', '#f4c542', 0.6); mat('blue', '#4f8fd6', 0.6); mat('teal', '#3fa7a0', 0.6)
mat('green', '#4f9f5c', 0.8); mat('green2', '#6fb86a', 0.8); mat('brown', '#9a6a44', 0.8); mat('wood', '#c79a66', 0.7); mat('glass', '#bfe3f2', 0.2); mat('grey', '#b9c0c5', 0.5); mat('dark', '#4a5560', 0.6)
mat('pink', '#f2a6b4', 0.7); mat('purple', '#9a7fd0', 0.6); mat('steel', '#d5dadd', 0.3, 0.8)
BG = {'home': '#f6dcc0', 'school': '#f5e3a8', 'market': '#f6cdb8', 'park': '#cfe8c0', 'library': '#cddcf2', 'hospital': '#f6d3da', 'play': '#f8e0b4', 'sea': '#c4e6f0'}

def ground(m, r=2.3):
    lathe('g', m, 0, 0, [(0.0, -0.25), (r, -0.25), (r, -0.02), (r - 0.04, 0.0), (0.0, 0.0)], seg=48)
def tree(x, y, s=1.0, m='green'):
    tube('t', 'brown', (x, y, 0), (x, y, 0.7 * s), 0.09 * s, seg=10)
    for dx, dy, dz, r in ((0, 0, 1.15, 0.52), (-0.3, 0.1, 0.85, 0.36), (0.3, -0.1, 0.9, 0.38), (0.05, 0.25, 1.0, 0.34)): ball('t', m, (x + dx * s, y + dy * s, dz * s), r * s, sub=2)
def gable(g, m, x0, x1, y0, y1, z0, h, over=0.12):
    xm = (x0 + x1) / 2; a, b = (x0 - over, x1 + over); c, d = (y0 - over, y1 + over)
    face(g, m, [(a, c, z0), (xm, c, z0 + h), (xm, d, z0 + h), (a, d, z0)], out=(-1, 0, 1)); face(g, m, [(b, c, z0), (b, d, z0), (xm, d, z0 + h), (xm, c, z0 + h)], out=(1, 0, 1))
    face(g, 'cream', [(x0, y0, z0), (x1, y0, z0), (xm, y0, z0 + h * (1 - over / ((x1 - x0) / 2 + over)))], out=(0, -1, 0)); face(g, 'cream', [(x0, y1, z0), (x1, y1, z0), (xm, y1, z0 + h * (1 - over / ((x1 - x0) / 2 + over)))], out=(0, 1, 0))
    face(g, m, [(a, c, z0 - 0.05), (b, c, z0 - 0.05), (b, d, z0 - 0.05), (a, d, z0 - 0.05)], out=(0, 0, -1))
def window(g, x, y, z, w=0.36, h=0.4, ax='y'):
    if ax == 'y': box(g, 'white', x - w / 2 - 0.04, x + w / 2 + 0.04, y - 0.03, y + 0.01, z - 0.04, z + h + 0.04, bevel=0.015); box(g, 'glass', x - w / 2, x + w / 2, y - 0.045, y, z, z + h, bevel=0.01)

def home():
    ground('grass'); box('p', 'path', -0.3, 0.3, -2.0, -0.9, 0.0, 0.02, bevel=0.01)
    box('h', 'cream', -1.0, 1.0, -0.8, 0.8, 0.0, 1.3, bevel=0.05); gable('h', 'red', -1.0, 1.0, -0.8, 0.8, 1.3, 0.95)
    box('h', 'brown', -0.24, 0.24, -0.84, -0.78, 0.0, 0.85, bevel=0.03); ball('h', 'yellow', (0.15, -0.86, 0.45), 0.04)
    window('h', -0.62, -0.8, 0.55); window('h', 0.62, -0.8, 0.55)
    box('h', 'red', 0.45, 0.75, 0.1, 0.4, 1.6, 2.35, bevel=0.03)
    tree(-1.6, -0.6, 0.85); ball('b', 'green2', (1.5, -1.0, 0.22), 0.3, squash=(1, 1, 0.8)); ball('b', 'pink', (1.45, -1.2, 0.42), 0.07); ball('b', 'yellow', (1.65, -1.05, 0.46), 0.07)
def school():
    ground('path'); box('s', 'cream', -1.5, 1.5, -0.5, 0.7, 0.0, 1.7, bevel=0.05); box('s', 'orange', -1.56, 1.56, -0.56, 0.76, 1.7, 1.86, bevel=0.04)
    box('s', 'cream', -0.45, 0.45, -0.75, -0.5, 0.0, 2.1, bevel=0.05); box('s', 'orange', -0.5, 0.5, -0.8, -0.45, 2.1, 2.24, bevel=0.04)
    box('s', 'white', -0.2, 0.2, -0.78, -0.74, 1.5, 1.9, bevel=0.19); box('s', 'brown', -0.24, 0.24, -0.79, -0.74, 0.0, 0.8, bevel=0.03)
    for x in (-1.15, -0.75, 0.75, 1.15):
        for z in (0.3, 1.05): window('s', x, -0.5, z, 0.28, 0.36)
    tube('f', 'steel', (1.9, -1.0, 0), (1.9, -1.0, 2.3), 0.035, seg=10); box('f', 'red', 1.92, 2.5 - 0.1, -1.01, -0.99, 1.85, 2.25, bevel=0.01)
    tree(-1.9, -0.9, 0.75, 'green2')
def market():
    ground('path'); box('m', 'wood', -1.4, 1.4, -0.3, 0.5, 0.0, 0.8, bevel=0.04)
    for x in (-1.36, 1.36): tube('m', 'wood', (x, -0.26, 0.8), (x, -0.26, 2.0), 0.05, seg=10); tube('m', 'wood', (x, 0.46, 0.8), (x, 0.46, 2.2), 0.05, seg=10)
    n = 8
    for i in range(n):
        x0 = -1.6 + 3.2 * i / n; x1 = -1.6 + 3.2 * (i + 1) / n; m = 'red' if i % 2 == 0 else 'white'
        face('aw', m, [(x0, -0.9, 1.75), (x1, -0.9, 1.75), (x1, 0.6, 2.3), (x0, 0.6, 2.3)], out=(0, -1, 2)); face('aw', m, [(x0, -0.9, 1.75), (x1, -0.9, 1.75), (x1, 0.6, 2.3), (x0, 0.6, 2.3)], out=(0, 1, -2))
        box('aw', m, x0, x1, -0.93, -0.89, 1.56, 1.76, bevel=0.03)
    for k, (cx, m) in enumerate(((-0.95, 'red'), (-0.3, 'orange'), (0.35, 'yellow'), (1.0, 'green2'))):
        box('cr', 'wood', cx - 0.28, cx + 0.28, -0.75, -0.25, 0.3, 0.62, bevel=0.03, M=MX((0, 0, 0.0), (1, 0, 0), (0, 0.97, 0.24)))
        for i in range(3):
            for j in range(2): ball('fr', m, (cx - 0.16 + 0.16 * i, -0.62 + 0.2 * j, 0.78 + 0.05 * j), 0.1)
def park():
    ground('grass');
    for i in range(9): a = -0.9 + i * 0.25; box('p', 'path', -0.28 + math.sin(a * 2) * 0.5, 0.28 + math.sin(a * 2) * 0.5, -2.0 + i * 0.45, -1.5 + i * 0.45, 0.0, 0.02, bevel=0.01)
    tree(-1.2, 0.5, 1.25); tree(1.3, 0.2, 1.0, 'green2'); tree(0.2, 1.3, 0.8)
    box('b', 'wood', 0.5, 1.6, -1.25, -0.9, 0.36, 0.42, bevel=0.02); box('b', 'wood', 0.5, 1.6, -0.9, -0.84, 0.5, 0.82, bevel=0.02)
    for x in (0.62, 1.48): box('b', 'dark', x - 0.035, x + 0.035, -1.2, -0.86, 0.0, 0.36, bevel=0.01); box('b', 'dark', x - 0.03, x + 0.03, -0.9, -0.85, 0.36, 0.8, bevel=0.01)
    for (x, y, m) in ((-0.9, -1.2, 'pink'), (-0.6, -1.4, 'yellow'), (-1.5, -0.9, 'white'), (-0.3, -0.9, 'pink')): tube('fl', 'green', (x, y, 0), (x, y, 0.2), 0.015, seg=6); ball('fl', m, (x, y, 0.24), 0.08)
def library():
    ground('path')
    cols = ['blue', 'red', 'yellow', 'teal', 'purple', 'orange']
    x = -1.35
    for i, (w, h) in enumerate(((0.36, 1.7), (0.3, 1.5), (0.42, 1.85), (0.28, 1.4), (0.38, 1.65))):
        box('bk', cols[i], x, x + w, -0.55, 0.55, 0.0, h, bevel=0.035); box('bk', 'white', x + 0.04, x + w - 0.04, -0.5, 0.5, h - 0.02, h + 0.0, bevel=0.005, seg=1)
        box('bk', 'white', x + 0.06, x + w - 0.06, -0.562, -0.55, h * 0.62, h * 0.8, bevel=0.004, seg=1); x += w + 0.02
    box('bk2', 'teal', 0.2, 1.7, -1.7, -0.75, 0.0, 0.22, bevel=0.035); box('bk2', 'white', 0.24, 1.66, -1.68, -0.79, 0.03, 0.19, bevel=0.01); box('bk2', 'teal', 0.2, 1.7, -1.7, -0.75, 0.2, 0.24, bevel=0.02)
    box('bk2', 'red', 0.35, 1.6, -1.6, -0.85, 0.24, 0.42, bevel=0.035)
def hospital():
    ground('grass'); box('p', 'path', -0.4, 0.4, -2.0, -0.7, 0.0, 0.02, bevel=0.01)
    box('h', 'white', -1.35, 1.35, -0.6, 0.7, 0.0, 2.0, bevel=0.06); box('h', 'teal', -1.4, 1.4, -0.65, 0.75, 2.0, 2.14, bevel=0.04)
    box('h', 'glass', -0.36, 0.36, -0.64, -0.6, 0.0, 0.85, bevel=0.02); box('h', 'teal', -0.6, 0.6, -0.95, -0.6, 0.9, 1.0, bevel=0.03)
    for x in (-0.95, 0.95):
        for z in (0.35, 1.2): window('h', x, -0.6, z, 0.34, 0.4)
    box('x', 'green2', -0.11, 0.11, -0.66, -0.6, 1.25, 1.85, bevel=0.03); box('x', 'green2', -0.3, 0.3, -0.66, -0.6, 1.44, 1.66, bevel=0.03)
    ball('b', 'green', (-1.75, -0.7, 0.25), 0.32, squash=(1, 1, 0.8)); ball('b', 'green', (1.75, -0.7, 0.25), 0.32, squash=(1, 1, 0.8))
def play():
    ground('sand')
    # 미끄럼틀
    for (x, y) in ((-1.3, 0.2), (-1.3, 0.8), (-0.7, 0.2), (-0.7, 0.8)): tube('s', 'blue', (x, y, 0), (x, y, 1.5), 0.045, seg=10)
    box('s', 'yellow', -1.36, -0.64, 0.14, 0.86, 1.1, 1.18, bevel=0.03)
    for k in range(5): tube('s', 'blue', (-1.5 - 0.0, 0.25, 0.2 + 0.2 * k), (-1.5, 0.75, 0.2 + 0.2 * k), 0.03, seg=8)
    tube('s', 'blue', (-1.5, 0.25, 0), (-1.5, 0.25, 1.45), 0.035, seg=8); tube('s', 'blue', (-1.5, 0.75, 0), (-1.5, 0.75, 1.45), 0.035, seg=8)
    Ms = MX((0.2, 0.5, 0.6), (0.86, 0.0, -0.52), (0.0, 1.0, 0.0)); box('s', 'red', -1.0, 1.0, -0.3, 0.3, -0.035, 0.035, bevel=0.03, M=Ms)
    for sy in (-0.32, 0.32): box('s', 'red', -1.0, 1.0, sy - 0.03, sy + 0.03, 0.0, 0.16, bevel=0.02, M=Ms)
    # 그네
    for x in (0.4, 1.8): tube('w', 'teal', (x, -1.4, 0), (x, -0.9, 1.7), 0.045, seg=10); tube('w', 'teal', (x, -0.4, 0), (x, -0.9, 1.7), 0.045, seg=10)
    tube('w', 'teal', (0.4, -0.9, 1.7), (1.8, -0.9, 1.7), 0.045, seg=10)
    for x in (0.9, 1.3): tube('w', 'steel', (x, -0.9, 1.7), (x, -0.9, 0.55), 0.012, seg=6)
    box('w', 'orange', 0.82, 1.38, -1.02, -0.78, 0.5, 0.56, bevel=0.02)
    ball('b', 'yellow', (-0.3, -1.3, 0.2), 0.2);
def sea():
    ground('water');
    ball('sd', 'sand', (-0.75, -1.15, -0.02), 1.3, squash=(1.0, 0.72, 0.09), sub=3)
    for (x, y, r) in ((0.6, 0.2, 0.25), (-0.9, 0.9, 0.3), (1.3, 1.1, 0.22), (0.1, 1.5, 0.25), (-1.5, 0.1, 0.2)): ball('wv', 'foam', (x, y, 0.0), r, squash=(1.6, 0.5, 0.18))
    # 돛단배
    lathe('bt', 'red', 0.9, 0.7, [(0.0, 0.02), (0.38, 0.1), (0.5, 0.32), (0.0, 0.32)], seg=20);
    tube('bt', 'wood', (0.9, 0.7, 0.3), (0.9, 0.7, 1.6), 0.03, seg=8)
    face('bt', 'white', [(0.94, 0.7, 0.5), (1.6, 0.7, 0.5), (0.94, 0.7, 1.55)], out=(0, -1, 0)); face('bt', 'white', [(0.94, 0.7, 0.5), (1.6, 0.7, 0.5), (0.94, 0.7, 1.55)], out=(0, 1, 0))
    face('bt', 'yellow', [(0.86, 0.7, 0.6), (0.4, 0.7, 0.6), (0.86, 0.7, 1.3)], out=(0, -1, 0)); face('bt', 'yellow', [(0.86, 0.7, 0.6), (0.4, 0.7, 0.6), (0.86, 0.7, 1.3)], out=(0, 1, 0))
    # 파라솔 · 공
    tube('um', 'wood', (-1.0, -1.2, 0.05), (-1.0, -1.2, 1.3), 0.03, seg=8)
    for i in range(8):
        a0, a1 = 2 * PI * i / 8, 2 * PI * (i + 1) / 8; m = 'red' if i % 2 == 0 else 'white'
        face('um', m, [(-1.0, -1.2, 1.5), (-1.0 + 0.85 * math.cos(a0), -1.2 + 0.85 * math.sin(a0), 1.15), (-1.0 + 0.85 * math.cos(a1), -1.2 + 0.85 * math.sin(a1), 1.15)], out=(math.cos((a0 + a1) / 2), math.sin((a0 + a1) / 2), 2))
        face('um', m, [(-1.0, -1.2, 1.5), (-1.0 + 0.85 * math.cos(a0), -1.2 + 0.85 * math.sin(a0), 1.15), (-1.0 + 0.85 * math.cos(a1), -1.2 + 0.85 * math.sin(a1), 1.15)], out=(-math.cos((a0 + a1) / 2), -math.sin((a0 + a1) / 2), -2))
    ball('bl', 'yellow', (-0.2, -1.5, 0.28), 0.2); ball('bl', 'blue', (-0.2, -1.5, 0.3), 0.19, squash=(1.06, 0.4, 1.0))

sc = bpy.context.scene
for e in ('BLENDER_EEVEE_NEXT', 'BLENDER_EEVEE'):
    try: sc.render.engine = e; break
    except Exception: pass
sc.render.resolution_x = sc.render.resolution_y = 384
try: sc.view_settings.view_transform = 'Standard'
except Exception: pass
try: sc.eevee.taa_render_samples = 48
except Exception: pass
wd = bpy.data.worlds.new('w'); wd.use_nodes = True; sc.world = wd; sc.render.film_transparent = True      # 바탕색은 jpg 로 바꿀 때 깐다(tools/places.mjs)
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.4; sun.angle = 0.25; so = bpy.data.objects.new('sun', sun); so.rotation_euler = (math.radians(48), 0, math.radians(-32)); sc.collection.objects.link(so)
cd = bpy.data.cameras.new('cam'); cd.lens = 72; co = bpy.data.objects.new('cam', cd); sc.collection.objects.link(co); sc.camera = co
P, Lk = Vector((4.6, -7.6, 5.0)), Vector((0, 0, 0.75)); co.location = P; co.rotation_euler = (Lk - P).to_track_quat('-Z', 'Y').to_euler()
for name, fn in (('home', home), ('school', school), ('market', market), ('park', park), ('library', library), ('hospital', hospital), ('play', play), ('sea', sea)):
    if ONLY and name not in ONLY.split(','): continue
    geo.ACC.clear(); fn(); obs = [geo.build(a) for a in geo.ACC.values()]
    wd.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = 0.42
    sc.render.filepath = os.path.join(OUT, 'place_' + name + '.png'); bpy.ops.render.render(write_still=True)
    for o in obs: me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
print('PLACES', OUT)
