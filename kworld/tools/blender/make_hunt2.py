"""케이월드 「몰이」(구석기) 야영지 2차(2026-11-30 준호 「구석기에 움집처럼 보인다 — 더 막집처럼, 동굴·바위 그늘도 같이」) — hunt2.glb.
makjip2 = 듬성듬성 덮은 막집(옛 makjip 은 hunt.glb 에 그대로 두고 안 쓴다 — 새 파일이라 캐시와 안 부딪힌다) · rockshelter = 바위 그늘 + 동굴 어귀.
실행: python3 kworld/tools/blender/make_hunt2.py (bpy) 또는 blender -b --python …"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kw_lib import *

reset()
for n, c in [('hide', 0xb07a44), ('hide_l', 0xc8955a), ('hide_d', 0x94663a), ('hide_p', 0xdcb47c), ('dark', 0x2a1a10), ('wood', 0x7a5632), ('wood_d', 0x57391f), ('rope', 0xc8b080),
             ('stone', 0x9a968e), ('stone_d', 0x7d7a74), ('flintc', 0xc9c3b4), ('stickc', 0x8a5a2b), ('stick_d', 0x6e4520), ('dirt', 0x7a5a3a), ('rootleaf', 0x5aa040), ('rootleaf_d', 0x437f34),
             ('cliff_a', 0xa08a70), ('cliff_b', 0x8f7a62), ('cliff_c', 0xb09a7c), ('cliff_d', 0x77654f), ('moss', 0x6f9a48), ('moss_d', 0x557a3a), ('grass', 0x6fae4e), ('grass_d', 0x4f8a3e), ('reed', 0xc8b06a)]:
    mat(n, c)


def wob(k=0.12, seed=1):
    rr = random.Random(seed)
    table = {}

    def f(v):
        key = (round(v.x, 3), round(v.y, 3), round(v.z, 3))
        if key not in table:
            table[key] = 1 + (rr.random() - 0.5) * 2 * k
        return v * table[key]
    return f


def limb(b, p0, p1, r0, r1, m, seg=6, **k):
    """p0 에서 p1 로 가는 막대(p0 쪽 반지름 r0)."""
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    L = d.length
    b.cone(r0, r1, L, tuple((p0 + p1) / 2), m, seg=seg, rot=(0, math.acos(max(-1, min(1, d.z / L))), math.atan2(d.y, d.x)), **k)


def face(b, m, pts, out=None, tone=1.0, jit=0.08):
    """면 하나를 바로 얹는다(바깥쪽 = out 쪽)."""
    f = b.bm.faces.new([b.bm.verts.new(p) for p in pts])
    f.normal_update()
    if out is not None and f.normal.dot(Vector(out)) < 0:
        f.normal_flip()
    f.material_index = b._mi(m)
    f[b.tone] = tone
    f[b.jit] = jit


def sheet(b, m, nx, ny, fn, out, tone=1.0, jit=0.07):
    """fn(u, v) 로 휘어진 면(가죽). out = 바깥쪽을 알려 주는 함수(가운데 점 → 방향) 또는 방향."""
    vs = [[Vector(fn(i / nx, j / ny)) for j in range(ny + 1)] for i in range(nx + 1)]
    for i in range(nx):
        for j in range(ny):
            q = [vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]]
            c = (q[0] + q[1] + q[2] + q[3]) / 4
            face(b, m, q, out(c) if callable(out) else out, tone, jit)



# ───── 막집(2026-11-30 다시): 옮겨 다니며 잠깐 머무는 집 — 땅을 파지 않고, 나뭇가지를 기대 세워 묶고, 가죽·잎 달린 가지를 듬성듬성 걸쳤다.
#       뼈대가 위아래로 드러나고 앞이 크게 열려 있다(신석기 움집 = 땅을 파고 지붕을 다 덮은 집 과 한눈에 달라 보이게). 문 = 앞(-y)
b = B()
rr = random.Random(4)
n = 8
da = 2 * math.pi / n
a0 = -math.pi / 2 - da          # 0·1 칸이 열린 앞
R0, Ht = 1.5, 2.2
AP = Vector((0.08, 0.06, Ht))


def mk_pt(a, v, off=0.0, r=R0):
    base = Vector((math.cos(a) * (r + off), math.sin(a) * (r + off), 0))
    return tuple(base + (AP + Vector((math.cos(a) * off, math.sin(a) * off, 0)) - base) * v)


mk_out = lambda c: (c.x, c.y, 0.6)
for i in (0, 2, 3, 4, 5, 6, 7):          # 굵은 가지 일곱 — 길이가 제각각이고 꼭대기 위로 삐죽 나온다
    a = a0 + i * da + (rr.random() - 0.5) * 0.16
    r = R0 * (0.94 + rr.random() * 0.16)
    base = Vector((math.cos(a) * r, math.sin(a) * r, 0))
    tip = base + (AP - base) * (1.14 + rr.random() * 0.26)
    wd = 'wood' if i % 2 else 'wood_d'
    limb(b, base, tip, 0.062, 0.03, wd, seg=5, jit=0.07)
    if i in (2, 5):          # 곁가지가 남은 가지
        q = base + (AP - base) * 0.62
        limb(b, q, q + Vector((math.cos(a + 0.9) * 0.34, math.sin(a + 0.9) * 0.34, 0.36)), 0.028, 0.014, wd, seg=4)
for i in (2.5, 4.5, 6.5):          # 사이에 기대 놓은 가는 가지
    a = a0 + i * da
    limb(b, mk_pt(a, 0, 0.04), mk_pt(a, 0.86, 0.04), 0.034, 0.02, 'stickc', seg=4, jit=0.06)
for v in (0.36, 0.63):          # 가로로 엮은 가지 두 줄(열린 앞은 비움)
    for i in range(2, n):
        limb(b, mk_pt(a0 + i * da, v, 0.03), mk_pt(a0 + (i + 1) * da, v + (rr.random() - 0.5) * 0.05, 0.03), 0.022, 0.02, 'stick_d', seg=4)
b.cone(0.15, 0.12, 0.15, tuple(AP + Vector((0, 0, 0.02))), 'rope', seg=7, jit=0.05)
# 가죽 — 칸마다 따로, 아래도 위도 다 안 덮는다
for i, v0, v1, m in [(2, 0.16, 0.8, 'hide'), (4, 0.1, 0.84, 'hide_l'), (5, 0.2, 0.74, 'hide_d'), (7, 0.14, 0.8, 'hide')]:
    aa, ab = a0 + i * da - 0.05, a0 + (i + 1) * da + 0.05

    def fn(u, v, aa=aa, ab=ab, v0=v0, v1=v1):
        vv = v0 + (v1 - v0) * v + 0.045 * math.sin(u * 7.0 + aa * 3)          # 들쭉날쭉한 가장자리
        return mk_pt(aa + (ab - aa) * u, vv, 0.07 - 0.11 * math.sin(math.pi * u) * math.sin(math.pi * v))
    sheet(b, m, 3, 3, fn, mk_out, tone=0.94 + rr.random() * 0.12)
aa, ab = a0 + 6 * da, a0 + 7 * da          # 반만 걸친 가죽 + 덧댄 조각
sheet(b, 'hide_l', 2, 2, lambda u, v: mk_pt(aa + (ab - aa) * u, 0.12 + 0.36 * v + 0.05 * math.sin(u * 6), 0.08 - 0.08 * math.sin(math.pi * u)), mk_out, tone=1.02)
sheet(b, 'hide_p', 1, 1, lambda u, v: mk_pt(aa + 0.12 + 0.42 * u, 0.5 + 0.2 * v, 0.1), mk_out)
for a, v, w, hh, m in [(a0 + 4.5 * da, 0.34, 0.22, 0.15, 'hide_p'), (a0 + 2.45 * da, 0.5, 0.2, 0.13, 'hide_p')]:          # 기운 자리
    sheet(b, m, 1, 1, lambda u, vv, a=a, v=v, w=w, hh=hh: mk_pt(a + (u - 0.5) * w, v + vv * hh, 0.1), mk_out, jit=0.04)
# 잎 달린 가지를 기대 덮은 칸(가죽이 모자란 곳)
for k in range(7):
    a = a0 + 3 * da + (k + 0.5) * da / 7
    v1 = 0.62 + rr.random() * 0.2
    limb(b, mk_pt(a, 0, 0.1), mk_pt(a, v1, 0.1), 0.024, 0.014, 'stick_d', seg=4, jit=0.06)
    for t in (0.22, 0.45, 0.68, 0.9):
        c = Vector(mk_pt(a + (rr.random() - 0.5) * 0.1, v1 * t, 0.14))
        b.ball(0.2 + rr.random() * 0.08, tuple(c), ('rootleaf_d', 'moss_d', 'rootleaf')[(k + int(t * 10)) % 3], sub=1, scale=(1.0, 1.0, 0.55), rot=(rr.random(), rr.random(), a), jit=0.12, f=wob(0.22, 60 + k), tone=0.86 + rr.random() * 0.14)
# 안: 땅 그대로 — 마른 풀을 깔고 가죽 한 장
P = [(math.cos(t) * (1.12 + 0.12 * math.sin(t * 3)), math.sin(t) * (1.0 + 0.1 * math.cos(t * 2)) - 0.1, 0.035) for t in [k * 2 * math.pi / 9 for k in range(9)]]
face(b, 'reed', P, (0, 0, 1), tone=0.92, jit=0.1)
P = [(x * 0.62 + 0.1, y * 0.5 + 0.2, 0.06) for x, y, _ in P]
face(b, 'hide_p', P, (0, 0, 1), tone=0.96)
for i in (2, 3, 5, 6, 8):          # 가죽 자락을 누른 돌 몇 개
    a = a0 + i * da + 0.2
    r = 0.13 + rr.random() * 0.08
    b.ball(r, (math.cos(a) * (R0 + 0.16), math.sin(a) * (R0 + 0.16), r * 0.35), 'stone' if i % 2 else 'stone_d', sub=1, scale=(1.2, 1.0, 0.75), jit=0.1, f=wob(0.16, 30 + i))
# 곁에 묶어 둔 짐 — 떠날 때 메고 간다(남는 가지 다발 + 말아 둔 가죽)
for k in range(4):
    limb(b, (1.42 + k * 0.05, 0.5, 0.07 + (k % 2) * 0.07), (1.62 + k * 0.05, 2.0, 0.09 + (k % 2) * 0.07), 0.036, 0.026, 'wood' if k % 2 else 'stickc', seg=4, jit=0.06)
for y in (0.85, 1.6):
    limb(b, (1.36, y, 0.1), (1.74, y + 0.04, 0.1), 0.085, 0.085, 'rope', seg=6)
limb(b, (1.08, 1.5, 0.13), (1.3, 0.72, 0.13), 0.13, 0.12, 'hide_p', seg=7, jit=0.06)
limb(b, (1.13, 1.32, 0.13), (1.19, 1.1, 0.13), 0.14, 0.14, 'rope', seg=7)
b.done('makjip2', smooth=0, shade=(0.66, 1.1), under=0.3)

# ───── 바위 그늘 + 동굴 어귀(2026-11-30): 지붕처럼 내민 바위 밑에서 비·바람을 피한다. 가운데 어두운 구멍 = 동굴 어귀.
#       너비 8 · 깊이 5 · 앞 = -y. 바닥의 불 자리는 재와 돌만(불꽃은 장면이 얹는다)
b = B()
rr = random.Random(11)
RK = ('cliff_a', 'cliff_b', 'cliff_c', 'cliff_a', 'cliff_b')
for i, (x, y, r, sz) in enumerate([(-3.0, 1.5, 1.5, 1.35), (-1.5, 1.9, 1.5, 1.7), (0.1, 2.0, 1.55, 1.75), (1.7, 1.9, 1.5, 1.65), (3.1, 1.4, 1.45, 1.3)]):          # 뒷벽
    b.ball(r, (x, y, r * sz * 0.52), RK[i], sub=2, scale=(1.05, 0.86, sz), rot=(0, 0, i * 0.7), jit=0.09, f=wob(0.15, 70 + i), tone=0.92 + rr.random() * 0.1)
for i, (x, y, r, sz) in enumerate([(-3.5, -0.2, 1.15, 1.5), (3.55, -0.3, 1.05, 1.6), (-3.75, -1.55, 0.6, 0.9), (3.7, -1.5, 0.5, 0.8), (-2.5, 0.5, 0.8, 1.6), (2.55, 0.55, 0.8, 1.55)]):          # 옆 기둥 바위
    b.ball(r, (x, y, r * sz * 0.5), RK[(i + 2) % 5], sub=2, scale=(0.95, 1.0, sz), rot=(0, 0, i * 1.1), jit=0.09, f=wob(0.16, 80 + i), tone=(1.3 if r < 0.7 else 0.95) + rr.random() * 0.12)
# 내민 지붕 바위(앞으로 살짝 들림) + 그 위에 얹힌 바위
b.ball(1.0, (0.0, 0.25, 3.3), 'cliff_a', sub=3, scale=(4.5, 2.6, 0.72), rot=(0.3, 0.03, 0.04), jit=0.08, f=wob(0.1, 91))
b.ball(1.0, (0.2, 0.1, 3.03), 'cliff_d', sub=2, scale=(3.9, 2.2, 0.5), rot=(0.3, 0, 0), jit=0.05, f=wob(0.08, 92), tone=0.78)          # 그늘진 밑면
b.ball(1.0, (-1.3, 1.5, 3.95), 'cliff_c', sub=2, scale=(2.3, 1.5, 0.66), rot=(0, -0.08, 0.3), jit=0.08, f=wob(0.14, 93))
b.ball(1.0, (2.2, 1.6, 3.75), 'cliff_b', sub=2, scale=(1.7, 1.3, 0.55), rot=(0, 0.1, -0.2), jit=0.08, f=wob(0.14, 94))
for x, y, z, r in [(-2.4, 0.4, 3.95, 0.9), (0.6, 0.9, 4.2, 1.1), (2.6, 1.3, 4.2, 0.7), (-0.8, -1.2, 3.42, 0.6), (-1.6, 1.7, 4.55, 0.8)]:          # 이끼·풀
    b.ball(r, (x, y, z), 'moss' if rr.random() < 0.6 else 'moss_d', sub=1, scale=(1.0, 0.8, 0.16), rot=(0.1, 0, rr.random() * 3), jit=0.1, f=wob(0.2, int(x * 10) + 200))
blades_xy = [(-2.9, 0.6, 4.0), (-0.2, 1.4, 4.3), (1.4, 0.5, 4.1), (3.0, 1.5, 4.2), (-1.9, 2.0, 4.65)]
for x, y, z in blades_xy:
    for k in range(4):
        a = k * 1.7 + x
        limb(b, (x, y, z), (x + math.cos(a) * 0.14, y + math.sin(a) * 0.14, z + 0.38 + 0.1 * (k % 2)), 0.03, 0.004, 'grass' if k % 2 else 'grass_d', seg=3)
# 동굴 어귀 — 뒷벽 가운데 어두운 구멍과 둘레 돌
ARCH = [(-1.25, 0), (-1.34, 0.9), (-1.05, 1.62), (-0.45, 2.02), (0.3, 2.06), (0.95, 1.7), (1.3, 0.95), (1.28, 0)]
face(b, 'dark', [(x, 0.5, z) for x, z in ARCH], (0, -1, 0), tone=0.5, jit=0.0)
face(b, 'dark', [(x * 0.62, 0.46, z * 0.7) for x, z in ARCH], (0, -1, 0), tone=0.2, jit=0.0)          # 더 깊은 어둠
for i, (x, z) in enumerate(ARCH[1:-1]):
    b.ball(0.34 + (i % 3) * 0.06, (x * 1.12, 0.52, z * 1.06 + 0.05), RK[i % 5], sub=1, scale=(1.0, 0.8, 0.9), rot=(0, 0, i), jit=0.1, f=wob(0.2, 110 + i), tone=0.86)
# 바닥 — 밟아 다져진 흙 · 마른 풀 자리 · 가죽 · 불 피운 자리
P = [(math.cos(t) * (3.1 + 0.25 * math.sin(t * 3)), -0.95 + math.sin(t) * (1.75 + 0.15 * math.cos(t * 2)), 0.03) for t in [k * 2 * math.pi / 12 for k in range(12)]]
face(b, 'cliff_c', P, (0, 0, 1), tone=0.92, jit=0.05)
P = [(-1.75 + math.cos(t) * 0.95, -0.35 + math.sin(t) * 0.62, 0.05) for t in [k * 2 * math.pi / 8 for k in range(8)]]
face(b, 'reed', P, (0, 0, 1), tone=0.9, jit=0.1)
face(b, 'hide_p', [(x * 0.7 - 0.5, y * 0.75 - 0.05, 0.07) for x, y, _ in P], (0, 0, 1))
HX, HY = 1.25, -0.95
face(b, 'dark', [(HX + math.cos(t) * 0.42, HY + math.sin(t) * 0.42, 0.05) for t in [k * 2 * math.pi / 8 for k in range(8)]], (0, 0, 1), tone=0.7)
for k in range(8):
    a = k * 2 * math.pi / 8 + 0.2
    r = 0.13 + (k % 3) * 0.025
    b.ball(r, (HX + math.cos(a) * 0.5, HY + math.sin(a) * 0.5, r * 0.4), 'stone' if k % 2 else 'stone_d', sub=1, scale=(1.15, 1.0, 0.8), jit=0.1, f=wob(0.18, 130 + k))
for k in range(4):
    a = k * 1.6 + 0.4
    limb(b, (HX + math.cos(a) * 0.3, HY + math.sin(a) * 0.3, 0.07), (HX - math.cos(a) * 0.12, HY - math.sin(a) * 0.12, 0.2), 0.035, 0.025, 'stick_d' if k % 2 else 'dark', seg=4)
for x, y in [(2.4, -0.2), (2.62, -0.05), (2.5, 0.1)]:          # 벽에 기대 둔 창 자루
    limb(b, (x, y - 0.5, 0.02), (x + 0.12, y + 0.42, 1.95), 0.026, 0.018, 'stickc', seg=4)
for x, y, r in [(-0.4, -1.5, 0.09), (-0.2, -1.62, 0.07), (-0.55, -1.7, 0.06), (0.3, -1.9, 0.08)]:          # 떼어 낸 돌 조각
    b.ball(r, (x, y, 0.05), 'flintc', sub=1, scale=(1.3, 0.9, 0.5), jit=0.1, f=wob(0.25, int(x * 100) + 300))
b.done('rockshelter', smooth=0, shade=(0.6, 1.1), under=0.3)

export('hunt2.glb')
