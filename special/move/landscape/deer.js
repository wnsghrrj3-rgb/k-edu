// 사슴 한 마리. 뼈대(엉덩이 · 등 · 가슴 · 목 둘 · 머리 · 귀 · 꼬리 · 다리 넷의 세 마디)에 살을 붙였고, 걷기와 물 마시기는 마디를 돌려서 만든다.
// 모델은 여기서 직접 만든다. 바깥에서 받아 오는 것이 없다.
import * as THREE from 'three';

const TAN = [0.30, 0.185, 0.095], DARKTAN = [0.19, 0.115, 0.06], CREAM = [0.56, 0.50, 0.41], DARK = [0.035, 0.028, 0.024];
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// 뼈: [이름, 부모, 부모에서 본 자리]
const BONES = [
  ['hips', null, [-0.38, 0.86, 0]], ['spine', 'hips', [0.38, 0.02, 0]], ['chest', 'spine', [0.36, -0.01, 0]],
  ['neck1', 'chest', [0.12, 0.10, 0]], ['neck2', 'neck1', [0.13, 0.20, 0]], ['head', 'neck2', [0.12, 0.20, 0]],
  ['earL', 'head', [-0.03, 0.075, 0.055]], ['earR', 'head', [-0.03, 0.075, -0.055]], ['tail', 'hips', [-0.13, 0.03, 0]],
];
for (const [s, z] of [['L', 0.105], ['R', -0.105]]) {
  BONES.push(['thigh' + s, 'hips', [-0.02, -0.06, z]], ['shin' + s, 'thigh' + s, [0.10, -0.30, 0]], ['hock' + s, 'shin' + s, [-0.15, -0.24, 0]], ['hoofH' + s, 'hock' + s, [0.03, -0.24, 0]]);
  BONES.push(['upper' + s, 'chest', [0.03, -0.24, z * 0.95]], ['fore' + s, 'upper' + s, [0.015, -0.29, 0]], ['cannon' + s, 'fore' + s, [0.0, -0.30, 0]]);
}

export function createDeer() {
  const bones = {}, list = [], world = {};
  for (const [name, parent, p] of BONES) { const b = new THREE.Bone(); b.name = name; b.position.set(...p); bones[name] = b; list.push(b); if (parent) bones[parent].add(b); world[name] = parent ? world[parent].clone().add(b.position) : b.position.clone(); }
  const bi = (n) => list.indexOf(bones[n]);
  const pos = [], col = [], idx = [], si = [], sw = [];
  const push = (p, c, a, b, w) => { pos.push(p.x, p.y, p.z); col.push(...c); si.push(bi(a), bi(b), 0, 0); sw.push(1 - w, w, 0, 0); return pos.length / 3 - 1; };

  // 길을 따라 살을 붙인다. pts: { p:[x,y,z], ry, rz, a, b, w, c(색 고르는 함수) }
  function loft(pts, SEG = 12, SUB = 4, colorOf) {
    const rings = [];
    const cr = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < SUB + (i === pts.length - 2 ? 1 : 0); s++) {
      const t = s / SUB, P = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
      const g = (k) => cr(P[0].p[k], P[1].p[k], P[2].p[k], P[3].p[k], t), h = (k) => Math.max(0.004, cr(P[0][k], P[1][k], P[2][k], P[3][k], t));
      const c = new THREE.Vector3(g(0), g(1), g(2)), c2 = new THREE.Vector3(cr(P[0].p[0], P[1].p[0], P[2].p[0], P[3].p[0], t + 0.05), cr(P[0].p[1], P[1].p[1], P[2].p[1], P[3].p[1], t + 0.05), cr(P[0].p[2], P[1].p[2], P[2].p[2], P[3].p[2], t + 0.05));
      const tan = c2.sub(c).normalize(), e = t * t * (3 - 2 * t);
      // 마디 사이의 무게: 두 점의 뼈가 같으면 그대로, 다르면 사이에서 부드럽게 넘어간다
      let a = P[1].a, b = P[1].b, w = P[1].w;
      if (P[2].a !== P[1].a || P[2].b !== P[1].b || P[2].w !== P[1].w) { const w1 = P[1].w, w2 = P[2].w; if (P[1].a === P[2].a && P[1].b === P[2].b) w = w1 + (w2 - w1) * e; else { const main1 = w1 > 0.5 ? P[1].b : P[1].a, main2 = w2 > 0.5 ? P[2].b : P[2].a; a = main1; b = main2; w = e; } }
      rings.push({ c, tan, ry: h('ry'), rz: h('rz'), a, b, w, u: (i + t) / (pts.length - 1) });
    }
    const first = pos.length / 3;
    for (const r of rings) {
      const up = new THREE.Vector3(0, 0, 1).cross(r.tan).normalize();     // 길에 수직인 「위」
      for (let k = 0; k < SEG; k++) {
        const th = (k / SEG) * Math.PI * 2, sy = Math.sin(th), cz = Math.cos(th);
        const p = r.c.clone().addScaledVector(up, sy * r.ry).add(new THREE.Vector3(0, 0, cz * r.rz));
        push(p, colorOf(r.u, sy, cz, p), r.a, r.b, r.w);
      }
    }
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < SEG; k++) { const a = first + i * SEG + k, b = first + i * SEG + (k + 1) % SEG, c = a + SEG, d = b + SEG; idx.push(a, c, b, b, c, d); }
  }
  const W = (n) => world[n];
  const P = (x, y, ry, rz, a, b, w, z = 0) => ({ p: [x, y, z], ry, rz, a, b, w });
  // 몸통 · 목 · 머리(엉덩이 끝에서 코끝까지 한 줄)
  loft([
    P(-0.545, 0.83, 0.03, 0.03, 'hips', 'hips', 0), P(-0.46, 0.815, 0.165, 0.125, 'hips', 'hips', 0), P(-0.24, 0.795, 0.205, 0.155, 'hips', 'spine', 0.35), P(-0.02, 0.775, 0.205, 0.165, 'hips', 'spine', 1),
    P(0.20, 0.785, 0.21, 0.160, 'spine', 'chest', 0.6), P(0.38, 0.815, 0.195, 0.135, 'spine', 'chest', 1), P(0.50, 0.93, 0.150, 0.096, 'chest', 'neck1', 0.75),
    P(0.585, 1.09, 0.112, 0.074, 'neck1', 'neck2', 0.6), P(0.68, 1.27, 0.084, 0.060, 'neck2', 'head', 0.5), P(0.745, 1.375, 0.078, 0.066, 'head', 'head', 0),
    P(0.84, 1.36, 0.064, 0.056, 'head', 'head', 0), P(0.95, 1.315, 0.043, 0.038, 'head', 'head', 0), P(1.005, 1.295, 0.024, 0.028, 'head', 'head', 0), P(1.02, 1.29, 0.006, 0.008, 'head', 'head', 0),
  ], 14, 4, (u, sy, cz, p) => {
    let c = mix3(TAN, CREAM, sm(-0.35, -0.85, sy) * (p.x < 0.45 ? 1 : 0.0));                 // 배는 밝다
    c = mix3(c, DARKTAN, sm(0.5, 1.0, sy) * 0.55);                                             // 등줄기는 짙다
    if (p.x > 0.45 && p.x < 0.78) c = mix3(c, CREAM, sm(-0.2, -0.9, sy) * 0.8);                // 목 아래의 흰 털
    if (p.x < -0.40) c = mix3(c, CREAM, sm(-0.40, -0.50, p.x) * sm(0.6, -0.3, sy));            // 엉덩이의 흰 자리
    if (p.x > 0.90) c = mix3(c, CREAM, sm(0.90, 0.96, p.x) * sm(0.3, -0.5, sy) * 0.8);         // 주둥이 아래
    if (p.x > 0.975) c = mix3(c, DARK, sm(0.975, 1.0, p.x));                                    // 코
    return c;
  });
  // 다리
  for (const s of ['L', 'R']) {
    const z = W('thigh' + s).z, t = W('thigh' + s), k = W('shin' + s), h = W('hock' + s), f = W('hoofH' + s);
    loft([
      { p: [t.x - 0.02, t.y + 0.10, z * 0.85], ry: 0.13, rz: 0.070, a: 'hips', b: 'thigh' + s, w: 0.55 }, { p: [t.x + 0.02, t.y - 0.10, z], ry: 0.115, rz: 0.066, a: 'thigh' + s, b: 'thigh' + s, w: 0 },
      { p: [k.x, k.y, z], ry: 0.062, rz: 0.046, a: 'thigh' + s, b: 'shin' + s, w: 0.5 }, { p: [(k.x + h.x) / 2 - 0.01, (k.y + h.y) / 2, z], ry: 0.040, rz: 0.032, a: 'shin' + s, b: 'shin' + s, w: 0 },
      { p: [h.x, h.y, z], ry: 0.034, rz: 0.026, a: 'shin' + s, b: 'hock' + s, w: 0.5 }, { p: [(h.x + f.x) / 2, (h.y + f.y) / 2, z], ry: 0.022, rz: 0.020, a: 'hock' + s, b: 'hock' + s, w: 0 },
      { p: [f.x, f.y + 0.02, z], ry: 0.024, rz: 0.022, a: 'hock' + s, b: 'hoofH' + s, w: 0.6 }, { p: [f.x + 0.02, f.y - 0.035, z], ry: 0.034, rz: 0.026, a: 'hoofH' + s, b: 'hoofH' + s, w: 0 }, { p: [f.x + 0.025, f.y - 0.062, z], ry: 0.030, rz: 0.024, a: 'hoofH' + s, b: 'hoofH' + s, w: 0 },
    ], 9, 3, (u, sy, cz, p) => (p.y < 0.075 ? DARK : mix3(mix3(TAN, CREAM, sm(0.3, -0.6, sy) * 0.5), DARKTAN, sm(0.5, 0.2, p.y) * 0.5)));
    const zf = W('upper' + s).z, a = W('upper' + s), e = W('fore' + s), c = W('cannon' + s);
    loft([
      { p: [a.x - 0.01, a.y + 0.10, zf * 0.9], ry: 0.10, rz: 0.058, a: 'chest', b: 'upper' + s, w: 0.5 }, { p: [a.x, a.y - 0.08, zf], ry: 0.072, rz: 0.050, a: 'upper' + s, b: 'upper' + s, w: 0 },
      { p: [e.x, e.y, zf], ry: 0.042, rz: 0.036, a: 'upper' + s, b: 'fore' + s, w: 0.5 }, { p: [(e.x + c.x) / 2, (e.y + c.y) / 2, zf], ry: 0.028, rz: 0.025, a: 'fore' + s, b: 'fore' + s, w: 0 },
      { p: [c.x, c.y, zf], ry: 0.030, rz: 0.026, a: 'fore' + s, b: 'cannon' + s, w: 0.5 }, { p: [c.x, c.y - 0.15, zf], ry: 0.020, rz: 0.019, a: 'cannon' + s, b: 'cannon' + s, w: 0 },
      { p: [c.x + 0.005, c.y - 0.245, zf], ry: 0.024, rz: 0.022, a: 'cannon' + s, b: 'cannon' + s, w: 0 }, { p: [c.x + 0.02, c.y - 0.275, zf], ry: 0.034, rz: 0.026, a: 'cannon' + s, b: 'cannon' + s, w: 0 }, { p: [c.x + 0.025, c.y - 0.30, zf], ry: 0.030, rz: 0.024, a: 'cannon' + s, b: 'cannon' + s, w: 0 },
    ], 9, 3, (u, sy, cz, p) => (p.y < 0.075 ? DARK : mix3(mix3(TAN, CREAM, sm(0.3, -0.6, sy) * 0.5), DARKTAN, sm(0.45, 0.15, p.y) * 0.5)));
    // 귀: 잎 꼴
    const eb = W('ear' + s), sgn = s === 'L' ? 1 : -1, first = pos.length / 3, NV = 6;
    for (let j = 0; j <= NV; j++) { const v = j / NV, w = 0.036 * Math.sin(Math.PI * Math.pow(v, 0.7)) + 0.004; for (const side of [-1, 0, 1]) { const p = new THREE.Vector3(eb.x - 0.02 * v + side * w * 0.9, eb.y + 0.135 * v, eb.z + sgn * (0.05 * v + 0.012 * (1 - Math.abs(side)))); push(p, side === 0 ? mix3(CREAM, [0.45, 0.30, 0.25], 0.5) : DARKTAN, 'ear' + s, 'ear' + s, 0); } }
    for (let j = 0; j < NV; j++) for (let q = 0; q < 2; q++) { const a0 = first + j * 3 + q; idx.push(a0, a0 + 1, a0 + 3, a0 + 1, a0 + 4, a0 + 3); }
    // 눈
    const ec = new THREE.Vector3(0.83, 1.385, sgn * 0.052), sph = new THREE.SphereGeometry(0.013, 8, 6), sp = sph.attributes.position, f0 = pos.length / 3;
    for (let i = 0; i < sp.count; i++) push(new THREE.Vector3(sp.getX(i), sp.getY(i), sp.getZ(i)).add(ec), DARK, 'head', 'head', 0);
    for (let i = 0; i < sph.index.count; i++) idx.push(f0 + sph.index.array[i]);
  }
  // 꼬리
  { const t = W('tail'); loft([{ p: [t.x + 0.04, t.y, 0], ry: 0.03, rz: 0.035, a: 'hips', b: 'tail', w: 0.5 }, { p: [t.x - 0.03, t.y - 0.04, 0], ry: 0.034, rz: 0.04, a: 'tail', b: 'tail', w: 0 }, { p: [t.x - 0.07, t.y - 0.12, 0], ry: 0.022, rz: 0.03, a: 'tail', b: 'tail', w: 0 }, { p: [t.x - 0.08, t.y - 0.16, 0], ry: 0.005, rz: 0.006, a: 'tail', b: 'tail', w: 0 }], 8, 3, (u, sy) => mix3(CREAM, DARKTAN, sm(-0.2, 0.6, sy))); }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx); g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  const mesh = new THREE.SkinnedMesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
  const root = new THREE.Group(); root.add(mesh); mesh.add(bones.hips); root.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(list));
  const HIP_Y = 0.86;

  // 자세: ph 걸음의 위상(0~1), walk 걷는 정도(0~1), drink 물 마시는 정도(0~1), t 시간(귀 · 꼬리의 잔움직임)
  function pose(ph, walk, drink, t, calm = 0) {
    const TAU = Math.PI * 2, b = bones;
    const leg = (o) => { const a = TAU * (ph + o), s = Math.sin(a), l = Math.max(0, Math.cos(a)); return [s, l * l * (3 - 2 * l)]; };
    for (const [s, o] of [['L', 0], ['R', 0.5]]) {
      const [sw2, lift] = leg(o);
      b['thigh' + s].rotation.z = (0.30 * sw2 + 0.06) * walk; b['shin' + s].rotation.z = -0.55 * lift * walk; b['hock' + s].rotation.z = 0.75 * lift * walk; b['hoofH' + s].rotation.z = -0.5 * lift * walk;
      const [sf, lf] = leg(o + 0.28);
      b['upper' + s].rotation.z = 0.27 * sf * walk + 0.16 * drink * (s === 'L' ? 1 : 0.55); b['fore' + s].rotation.z = 0.50 * lf * walk - 0.06 * drink; b['cannon' + s].rotation.z = -0.95 * lf * walk;
      b['upper' + s].rotation.x = (s === 'L' ? -1 : 1) * 0.10 * drink;        // 마실 때 앞다리를 조금 벌린다
    }
    b.hips.position.y = HIP_Y + 0.012 * Math.sin(2 * TAU * ph) * walk - 0.035 * drink;
    b.hips.rotation.z = 0.015 * Math.sin(2 * TAU * ph + 1) * walk + 0.03 * drink; b.spine.rotation.z = -0.05 * drink; b.chest.rotation.z = -0.02 * Math.sin(2 * TAU * ph) * walk - 0.20 * drink;
    const look = (1 - drink) * 0.10 * Math.sin(t * 0.37) * (1 - calm * 0.6);
    const sip = drink * 0.03 * Math.sin(t * 2.2);
    b.neck1.rotation.z = -0.07 * Math.sin(2 * TAU * ph + 0.5) * walk - 0.92 * drink + 0.10 * walk; b.neck1.rotation.y = look;
    b.neck2.rotation.z = 0.05 * Math.sin(2 * TAU * ph + 0.9) * walk - 0.72 * drink + sip; b.neck2.rotation.y = look * 0.8;
    b.head.rotation.z = -0.10 * walk - 0.06 * drink - sip; b.head.rotation.y = look * 0.6;
    const flick = Math.pow(Math.max(0, Math.sin(t * 0.9 + 1)), 24) * (1 - calm);
    b.earL.rotation.set(0.25 + 0.5 * flick, 0, -0.35 - 0.25 * drink); b.earR.rotation.set(-0.25 - 0.4 * Math.pow(Math.max(0, Math.sin(t * 0.7)), 24) * (1 - calm), 0, -0.35 - 0.25 * drink);
    b.tail.rotation.z = 0.2 + 0.5 * Math.pow(Math.max(0, Math.sin(t * 0.55 + 2)), 16) * (1 - calm);
  }
  pose(0, 0, 0, 0);
  return { root, mesh, bones, pose, STRIDE: 0.95 };      // 걸음 한 번(위상 1)에 나아가는 거리(m)
}
