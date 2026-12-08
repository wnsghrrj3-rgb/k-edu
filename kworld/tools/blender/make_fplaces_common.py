"""케이월드 「한 집안 백 년」 채우기 1 — 자리 묶음(fplaces · fplaces2) 공통 도구(2026-12-08).
A 차례 2~6 에서 코드 도형(상자 · 원기둥 · 원뿔)으로 쌓았던 것을 블렌더 모델로 바꾼다. kw_bake 방식(절차 재질 + 구석 그늘을 무늬 한 장에).
여기 도우미는 three 좌표(x 오른쪽 · y 위 · z 앞)로 받는다 — farm.js 의 숫자를 그대로 옮기려고. 블렌더로는 (x, -z, y)."""
import sys, os, math, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy, bmesh
from mathutils import Vector
from kw_lib import *
from kw_bake import *

PI = math.pi


def T(x, y, z):
    return (x, -z, y)


def setup(samples=20):
    reset_bake(samples=samples)
    # 나무(결 방향: Z = 세로 · X = three x · Y = three z)
    for nm, cols in (('wood', (0x4a3320, 0x7a5632, 0x9a7244)), ('wood_d', (0x2e2014, 0x4e3620, 0x6a4a2c)), ('wood_l', (0x8a6238, 0xb08650, 0xcaa46c))):
        m_wood(nm, cols=cols, axis='Z'); m_wood(nm + 'x', cols=cols, axis='X'); m_wood(nm + 'y', cols=cols, axis='Y')
    m_wood('plank', cols=(0x6a4c2c, 0x9a7646, 0xb89260), axis='X', scale=0.7); m_wood('planky', cols=(0x6a4c2c, 0x9a7646, 0xb89260), axis='Y', scale=0.7)
    m_wood('hull', cols=(0x3a281a, 0x5e4028, 0x7a5636), axis='X', scale=0.5)
    m_fur('rope', (0x9a8250, 0xc8b078, 0xe0cc98), axis='Z', scale=1.6); m_fur('ropex', (0x9a8250, 0xc8b078, 0xe0cc98), axis='X', scale=1.6)
    m_fur('straw', (0xa8842e, 0xd2ac50, 0xecd084), axis='Z', scale=0.9); m_fur('strawx', (0xa8842e, 0xd2ac50, 0xecd084), axis='X', scale=0.9); m_fur('straw_d', (0x7a5e24, 0xa8843c, 0xc8a85c), axis='Y', scale=0.9)
    m_thatch('thatch'); m_thatch('thatch_d', cols=(0x5e4a22, 0x8a7038, 0xb09254), old=0x5a4a30)
    m_stone('stone'); m_stone('stone_d', cols=(0x55524c, 0x7a766e, 0x969288)); m_stone('stone_l', cols=(0x9a968a, 0xbcb6a6, 0xd6d0c0), scale=2.2, moss=None); m_stone('stone_w', cols=(0xb0aa9c, 0xd0cabc, 0xe6e0d2), scale=2.6, moss=None)
    m_cloth('sail', 0xb8843a, weave=60.0, var=0.16); m_cloth('tint_flag', 0xf6f2ea, weave=70.0, var=0.05); m_cloth('cloth', 0xf0e8d4); m_cloth('cloth_b', 0x3a5a9a); m_cloth('cloth_r', 0xb0302a); m_cloth('cloth_k', 0x5a4a3a); m_cloth('cloth_y', 0xd8b24a)
    m_cloth('matw', 0xc8ac64, weave=26.0, var=0.2); m_cloth('net', 0xa49a78, weave=11.0, var=0.55)
    m_plain('paper', 0xf2e8cc, var=0.06, scale=8); m_plain('hanji', 0xffe6a8, var=0.08, scale=6); m_plain('ink', 0x1c1a18, var=0.2); m_plain('dark', 0x1e1a16, var=0.2); m_plain('iron', 0x2c2c32, rough=0.5, var=0.15, scale=18)
    m_plain('red', 0xa8402a, var=0.12, scale=12); m_plain('red_d', 0x7a2a20, var=0.15, scale=12); m_plain('white', 0xf0ece2, var=0.05); m_plain('skin', 0xe8cfa6, var=0.06); m_plain('cover_b', 0x34466e, var=0.12, scale=14); m_plain('cover_y', 0xc8a85a, var=0.12, scale=14)
    m_plain('brass', 0xc89a3a, rough=0.4, var=0.15, scale=20); m_plain('char', 0x1c1a18, var=0.3, scale=20); m_plain('ember', 0xff8a2a, var=0.3, scale=18); m_plain('ash', 0x8a8680, var=0.2, scale=16)
    m_mud('mud'); m_mud('clay', base=0x9c7652, dark=0x6e4e34, straw=0xb89a6a); m_plain('soil', 0x5a4028, var=0.3, scale=14)
    m_jar('jar')
    m_leaf('leaf', (0x3a6a2c, 0x5a9040, 0x86b85a)); m_leaf('leaf_d', (0x2e5226, 0x466e34, 0x64904a), cell=10); m_leaf('leaf_y', (0x77703e, 0x968c4c, 0xb4a862), cell=9); m_leaf('leaf_l', (0x5c9a3e, 0x86c05a, 0xb4dc84), cell=12)
    m_plain('twig', 0x5a4028, var=0.3, scale=20); m_plain('millet', 0xdcb44a, var=0.2, scale=30); m_plain('flower_w', 0xf4f0e6, var=0.05); m_plain('flower_p', 0x8a64c8, var=0.12, scale=20); m_plain('food_w', 0xf2ece0, var=0.06); m_plain('food_r', 0xc8482a, var=0.15, scale=20); m_plain('food_y', 0xe0b040, var=0.15, scale=20); m_plain('food_g', 0x6a9a40, var=0.15, scale=20); m_plain('food_b', 0x7a5230, var=0.15, scale=20)
    m_lines('paper_t'); m_lines('byeong', paper=0xe8dcc0, ink=0x4a5a4a, pitch=0.11, duty=0.3)


def m_leaf(name, cols, cell=7.0):
    """잎 뭉치: 잎사귀만 한 얼룩(밝은 잎 · 그늘진 잎) — make_fyard 와 같다."""
    m, nt, bs = nmat(name, 0.9)
    vo = N(nt, 'ShaderNodeTexVoronoi', Scale=cell); L(nt, coords(nt), vo.inputs['Vector'])
    n1 = N(nt, 'ShaderNodeTexNoise', Scale=2.0, Detail=3.0); L(nt, coords(nt), n1.inputs['Vector'])
    f = math1(nt, 'ADD', math1(nt, 'MULTIPLY', vo.outputs['Distance'], 0.9), math1(nt, 'MULTIPLY', n1.outputs['Fac'], 0.45))
    L(nt, ramp(nt, [(0.2, cols[0]), (0.5, cols[1]), (0.8, cols[2])], f).outputs['Color'], bs.inputs['Base Color'])
    return m


def m_lines(name, paper=0xf2e8cc, ink=0x3a3430, pitch=0.045, duty=0.42):
    """글줄이 있는 종이(펼친 책 · 장부): 세로줄(three x 로 나란히) — 글자는 없다, 먹 줄만."""
    m, nt, bs = nmat(name, 0.9)
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); L(nt, coords(nt), sep.inputs['Vector'])
    col = math1(nt, 'LESS_THAN', math1(nt, 'FRACT', math1(nt, 'DIVIDE', sep.outputs['X'], pitch)), duty)
    n1 = N(nt, 'ShaderNodeTexNoise', Scale=60.0, Detail=1.0); L(nt, coords(nt, (0.3, 1, 1)), n1.inputs['Vector'])
    dash = math1(nt, 'GREATER_THAN', n1.outputs['Fac'], 0.47)
    L(nt, mix(nt, rgb(paper), rgb(ink), math1(nt, 'MULTIPLY', math1(nt, 'MULTIPLY', col, dash), 0.8)), bs.inputs['Base Color'])
    return m


class K(B):
    """three 좌표로 얹는 B."""

    def bx(self, sx, sy, sz, x, y, z, m, ry=0.0, rx=0.0, rz=0.0, **k):
        k.setdefault('jit', 0)
        return self.box((sx, sz, sy), T(x, y, z), m, rot=(rx, -rz, ry), **k)

    def sg(self, a, c, r0, r1, m, n=7, **k):
        k.setdefault('jit', 0)
        return seg(self, T(*a), T(*c), r0, r1, m, n=n, **k)

    def cyl(self, r0, r1, h, x, y, z, m, axis='y', n=10, **k):
        """원기둥(뿔대): axis = 축 방향(three). 가운데가 (x, y, z). r0 = 축 −쪽 끝 반지름."""
        k.setdefault('jit', 0)
        rot = {'y': (0, 0, 0), 'x': (0, PI / 2, 0), 'z': (PI / 2, 0, 0)}[axis]
        return self.cone(r0, r1, h, T(x, y, z), m, seg=n, rot=rot, **k)

    def torus(self, R, r, x, y, z, m, axis='y', n=18, k=6, **kw):
        """고리: 원 단면을 돌려 만든다."""
        kw.setdefault('jit', 0)
        prof = [(R + r * math.cos(i * 2 * PI / k), r * math.sin(i * 2 * PI / k)) for i in range(k + 1)]
        rot = {'y': (0, 0, 0), 'x': (0, PI / 2, 0), 'z': (PI / 2, 0, 0)}[axis]
        return self.lathe(prof, T(x, y, z), m, seg=n, cap=False, rot=rot, **kw)

    def bl(self, r, x, y, z, m, sc=(1, 1, 1), sub=2, **k):
        k.setdefault('jit', 0)
        return self.ball(r, T(x, y, z), m, sub=sub, scale=(sc[0], sc[2], sc[1]), **k)

    def lt(self, prof, x, y, z, m, n=12, axis='y', **k):
        k.setdefault('jit', 0)
        rot = {'y': (0, 0, 0), 'x': (0, PI / 2, 0), 'z': (PI / 2, 0, 0)}[axis]
        return self.lathe(prof, T(x, y, z), m, seg=n, rot=rot, **k)

    def slab(self, nu, nv, fn, th, m, **k):
        """휘어진 얇은 판(돛 · 깃발 · 거적) — 닫힌 덩이라 양쪽에서 다 보인다. fn(u, v) → three (x, y, z)."""
        k.setdefault('jit', 0)
        t = bmesh.new()
        P = [[Vector(T(*fn(i / nu, j / nv))) for j in range(nv + 1)] for i in range(nu + 1)]
        def nrm(i, j):
            a = P[min(i + 1, nu)][j] - P[max(i - 1, 0)][j]; c = P[i][min(j + 1, nv)] - P[i][max(j - 1, 0)]
            n = a.cross(c)
            return n.normalized() if n.length > 1e-9 else Vector((0, 0, 1))
        F = [[t.verts.new(P[i][j] + nrm(i, j) * th / 2) for j in range(nv + 1)] for i in range(nu + 1)]
        Bk = [[t.verts.new(P[i][j] - nrm(i, j) * th / 2) for j in range(nv + 1)] for i in range(nu + 1)]
        for i in range(nu):
            for j in range(nv):
                t.faces.new((F[i][j], F[i + 1][j], F[i + 1][j + 1], F[i][j + 1]))
                t.faces.new((Bk[i][j + 1], Bk[i + 1][j + 1], Bk[i + 1][j], Bk[i][j]))
        for i in range(nu):
            t.faces.new((F[i + 1][0], F[i][0], Bk[i][0], Bk[i + 1][0])); t.faces.new((F[i][nv], F[i + 1][nv], Bk[i + 1][nv], Bk[i][nv]))
        for j in range(nv):
            t.faces.new((F[0][j], F[0][j + 1], Bk[0][j + 1], Bk[0][j])); t.faces.new((F[nu][j + 1], F[nu][j], Bk[nu][j], Bk[nu][j + 1]))
        return self._take(t, m, (0, 0, 0), **k)

    def loft(self, rings, m, **k):
        """고리(점 수가 같은 three 점 목록)들을 차례로 이어 닫힌 덩이를 만든다 — 양 끝은 막는다. 배 몸통 · 지붕."""
        k.setdefault('jit', 0)
        t = bmesh.new()
        V = [[t.verts.new(T(*p)) for p in ring] for ring in rings]
        n = len(rings[0])
        for a, c in zip(V, V[1:]):
            for i in range(n):
                t.faces.new((a[i], a[(i + 1) % n], c[(i + 1) % n], c[i]))
        t.faces.new(list(reversed(V[0]))); t.faces.new(V[-1])
        return self._take(t, m, (0, 0, 0), **k)

    def repaint(self, n0, pred, m):
        """n0 번째 뒤로 얹은 면 가운데 pred(가운데 점 three, 면 방향 three) 가 참인 면의 재질을 바꾼다."""
        self.bm.faces.ensure_lookup_table(); self.bm.normal_update(); mi = self._mi(m)
        for i in range(n0, len(self.bm.faces)):
            f = self.bm.faces[i]; c = f.calc_center_median(); nn = f.normal
            if pred((c.x, c.z, -c.y), (nn.x, nn.z, -nn.y)):
                f.material_index = mi

    def nf(self):
        self.bm.faces.ensure_lookup_table()
        return len(self.bm.faces)

    def rock(self, sx, sy, sz, x, y, z, m, seed=1, rough=0.06, p=0.5, sub=2, **k):
        """모난 돌덩이: 공을 네모지게 부풀리고 꼭짓점을 조금씩 흔든다."""
        k.setdefault('jit', 0)
        rr = random.Random(seed); table = {}
        def f(v):
            key = (round(v.x, 4), round(v.y, 4), round(v.z, 4))
            if key not in table:
                table[key] = 1 + (rr.random() - 0.5) * 2 * rough
            n = v.normalized(); q = Vector((math.copysign(abs(n.x) ** p, n.x), math.copysign(abs(n.y) ** p, n.y), math.copysign(abs(n.z) ** p, n.z)))
            return Vector((q.x * sx / 2, q.y * sz / 2, q.z * sy / 2)) * table[key]
        return self.ball(1.0, T(x, y, z), m, sub=sub, f=f, **k)

    def blob(self, r, x, y, z, m, flat=0.7, seed=1, rings=6, sg=8, wob=0.26, **k):
        """울퉁불퉁한 둥근 덩이(잎 뭉치 · 덤불)."""
        k.setdefault('jit', 0)
        prof = [(max(0.02, math.sin(PI * i / (rings - 1))) * r, -math.cos(PI * i / (rings - 1)) * r * flat) for i in range(rings)]
        rr = random.Random(seed); table = {}
        def f(v):
            key = (round(v.x, 3), round(v.y, 3), round(v.z, 3))
            if key not in table:
                table[key] = 1 + (rr.random() - 0.5) * wob
            return v * table[key]
        return self.lathe(prof, T(x, y, z), m, seg=sg, cap=False, f=f, **k)

    def lash(self, x, y, z, r, m='rope', axis='y', h=0.14):
        """묶은 자리(새끼줄 감은 매듭)."""
        return self.cyl(r, r, h, x, y, z, m, axis=axis, n=8)


OBJ = []


def fin(b, name, origin=(0, 0, 0), smooth=38, tint=('tint_flag',)):
    """origin = three 좌표의 돌림 중심(모델 원점)."""
    o = b.done(name, origin=T(*origin), smooth=smooth, shade=(1, 1), under=0)
    smooth_obj(o, smooth)
    OBJ.append(mask_by(o, r=tint))
    return o


def bake(pack, size=2048, weight=None, preview_cols=8, **kw):
    PREVIEW = '--preview' in sys.argv
    for o in OBJ:
        print('FACES', o.name, len(o.data.polygons), 'dims', tuple(round(v, 2) for v in o.dimensions))
    bake_set(OBJ, pack, size=size, normal=False, keep_color=True, ao_lo=0.42, uv_angle=70, uv_weight=weight or {}, **kw)
    if PREVIEW:
        preview(os.path.join(OUT, '_tex', pack + '_preview.png'), OBJ, cols=preview_cols, gap=1.2, samples=16, dist=0.75, elev=26)
