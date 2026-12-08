// 둘 사이에 생기는 것. 모두 부드럽고 느리다. 번쩍이거나 터지지 않는다.
//   fx.rainbow.amount = 0…1   팔을 들고 있는 동안 또렷해진다
//   fx.kite.amount = 0…1      벌린 만큼 높이 오른다
//   fx.petals.puff()          손뼉 한 번에 꽃잎 한 줌
//   fx.butterfly.fly(a, b)    나비 한 마리가 a 에서 b 로
//   fx.sprout.grow()          일어설 때마다 자라 작은 나무가 된다 · fx.sprout.stage 0…1
//   fx.orb                    빛 구슬. show(p) · roll(a, b, 초) → 다 가면 onArrive · 지나간 길에 작은 꽃
//   fx.turn.at(p | null)      발밑의 차례 빛
//   fx.motes.puff(p)          여섯 가지에 없는 몸짓에도 무언가는 생긴다(민들레 씨)
import * as THREE from 'three';
import { clumpGeometry, rng } from '../landscape/common.js?v=2';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const softDisc = (() => { let tex = null; return () => { if (tex) return tex; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); tex = new THREE.CanvasTexture(c); return tex; }; })();

const RAINBOW_FRAG = /* glsl */`
precision highp float; varying vec2 vP; uniform float uAmt, uReveal, uSoft, uR0, uR1;
vec3 band(float t) {
  vec3 c0 = vec3(0.56, 0.40, 0.86), c1 = vec3(0.30, 0.52, 0.92), c2 = vec3(0.30, 0.74, 0.50), c3 = vec3(0.96, 0.84, 0.30), c4 = vec3(0.98, 0.56, 0.22), c5 = vec3(0.93, 0.28, 0.26);
  float x = t * 5.0; vec3 c = mix(c0, c1, smoothstep(0.0, 1.0, x)); c = mix(c, c2, smoothstep(1.0, 2.0, x)); c = mix(c, c3, smoothstep(2.0, 3.0, x)); c = mix(c, c4, smoothstep(3.0, 4.0, x)); c = mix(c, c5, smoothstep(4.0, 5.0, x)); return c;
}
void main() {
  float r = length(vP), t = (r - uR0) / (uR1 - uR0), ang = atan(vP.y, -vP.x) / 3.14159265;      // 0 = 왼쪽 끝 … 1 = 오른쪽 끝
  float edge = smoothstep(0.0, 0.22, t) * smoothstep(1.0, 0.78, t);
  float foot = smoothstep(0.0, 0.16, ang) * smoothstep(1.0, 0.84, ang);
  float rev = smoothstep(uReveal * 1.25 - 0.25, uReveal * 1.25, 1.0 - ang) ;
  rev = 1.0 - smoothstep(uReveal * 1.3 - 0.3, uReveal * 1.3, ang);
  float a = edge * foot * rev * uAmt;
  vec3 c = band(clamp(t, 0.0, 1.0)); c = mix(vec3(dot(c, vec3(0.3, 0.5, 0.2))) * 1.15 + 0.08, c, mix(0.55, 1.0, uSoft));
  gl_FragColor = vec4(c * (0.80 + 0.25 * uSoft), a * (0.50 + 0.28 * uSoft));
}`;

export function createEffects(scene, S, ground = () => 0) {
  const fx = { tick, t: 0 };
  const R = rng(77);
  const soft = () => 0.35 + 0.65 * ((S.sat - 0.62) / 0.38);      // 연출이 가장 낮으면 옅고 적다. 그래도 분명히 보인다
  const many = () => (S.calm >= 1 ? 0.5 : S.calm > 0 ? 0.75 : 1);

  // ── 무지개: 둘 사이, 보는 쪽을 향해 선다
  const R0 = 0.80, R1 = 1.0;
  const rb = new THREE.Mesh(new THREE.RingGeometry(R0, R1, 120, 1, 0, Math.PI), new THREE.ShaderMaterial({
    uniforms: { uAmt: { value: 0 }, uReveal: { value: 0 }, uSoft: { value: 1 }, uR0: { value: R0 }, uR1: { value: R1 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: RAINBOW_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }));
  rb.renderOrder = 5; rb.visible = false; scene.add(rb);
  fx.rainbow = { mesh: rb, amount: 0, now: 0, reveal: 0, top: V(), set(center, half, height, faceTo) { rb.position.copy(center); rb.scale.set(half / ((R0 + R1) / 2), height / R1, 1); rb.lookAt(faceTo.x, center.y, faceTo.z); fx.rainbow.top.set(center.x, center.y + height * 0.9, center.z); fx.rainbow.half = half; fx.rainbow.h = height * 0.9; } };

  // ── 연: 마름모꼴 연이 둘 사이에서 떠오른다
  const kite = new THREE.Group(); kite.visible = false; scene.add(kite);
  const kiteBody = new THREE.Group(); kite.add(kiteBody);
  { const W = 0.36, T = 0.32, Bm = 0.58, bulge = 0.05;
    const quad = (ax, ay, bx, by, col) => { const g = new THREE.BufferGeometry(), N = 6, pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const u = i / N, v = j / N, x = ax * u * (1 - v), y = by * v; pos.push(x, y, -bulge * Math.sin(Math.PI * u) * Math.sin(Math.PI * v) * (1 - v) * 2.2); } for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 0.75, side: THREE.DoubleSide })); };
    kiteBody.add(quad(W, 0, 0, T, 0xE9705A), quad(-W, 0, 0, T, 0xF4E7C8), quad(W, 0, 0, -Bm, 0xF4E7C8), quad(-W, 0, 0, -Bm, 0x4E9E99));
    const wood = new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.9 });
    const sp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, T + Bm, 5), wood); sp1.position.set(0, (T - Bm) / 2, 0.006); const sp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, W * 2, 5), wood); sp2.rotation.z = Math.PI / 2; sp2.position.z = 0.006; kiteBody.add(sp1, sp2);
    kite.userData.tailTop = -Bm; }
  const TAILN = 22, tailGeo = new THREE.BufferGeometry(); tailGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((TAILN + 1) * 2 * 3), 3)); { const ix = []; for (let i = 0; i < TAILN; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } tailGeo.setIndex(ix); }
  const tail = new THREE.Mesh(tailGeo, new THREE.MeshStandardMaterial({ color: 0xF2B84B, roughness: 0.8, side: THREE.DoubleSide })); tail.frustumCulled = false; kite.add(tail);
  const bows = [0.3, 0.55, 0.8].map((k, i) => { const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), new THREE.MeshStandardMaterial({ color: [0xE9705A, 0x4E9E99, 0xF4E7C8][i], roughness: 0.8, flatShading: true })); b.scale.set(1.6, 0.8, 0.3); kite.add(b); return { b, k }; });
  const strGeo = new THREE.BufferGeometry(); strGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(17 * 3), 3));
  const string = new THREE.Line(strGeo, new THREE.LineBasicMaterial({ color: 0xf5f1e6, transparent: true, opacity: 0.75 })); string.frustumCulled = false; string.visible = false; scene.add(string);
  fx.kite = { amount: 0, now: 0, on: 0, base: V(), face: V(0, 0, 1), set(base, faceTo) { fx.kite.base.copy(base); fx.kite.face.copy(faceTo); }, pos: kite.position };

  // ── 꽃잎: 손뼉을 칠 때마다 둘 사이에서 흩날린다
  const NP = 150, petalGeo = (() => { const g = new THREE.PlaneGeometry(0.075, 0.105, 2, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setX(i, x * (1 - 0.75 * Math.pow(Math.abs(y) / 0.0525, 2.2))); p.setZ(i, 0.018 * (1 - Math.pow(x / 0.0375, 2)) + 0.012 * (y / 0.0525) ** 2); } g.computeVertexNormals(); return g; })();
  const petals = new THREE.InstancedMesh(petalGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NP); petals.frustumCulled = false; petals.count = NP; scene.add(petals);
  const PCOL = [0xF7C9D6, 0xFBE9EE, 0xF4A9BE, 0xFFF3D6, 0xF9D7A0].map((c) => new THREE.Color(c).multiplyScalar(0.86));
  const P = []; for (let i = 0; i < NP; i++) { P.push({ on: false, p: V(), v: V(), r: V(), w: V(), age: 0, life: 0, s: 1, gy: 0 }); petals.setColorAt(i, PCOL[i % PCOL.length]); }
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), s4 = V(), zero = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < NP; i++) petals.setMatrixAt(i, zero);
  fx.petals = { at: V(), count: 0, puff(n = 16) { n = Math.round(n * many()); let k = 0; for (const o of P) { if (o.on || k >= n) continue; k++; o.on = true; o.age = 0; o.life = 7 + 4 * R(); o.s = 0.8 + 0.6 * R();
        const a = R() * 6.283, sp = 0.25 + 0.45 * R(); o.p.copy(fx.petals.at).add(V((R() - 0.5) * 0.25, (R() - 0.5) * 0.2, (R() - 0.5) * 0.25)); o.v.set(Math.cos(a) * sp, 0.55 + 0.55 * R(), Math.sin(a) * sp * 0.7); o.r.set(R() * 6, R() * 6, R() * 6); o.w.set(1 + 2 * R(), 1 + 2 * R(), 1 + 2 * R()); o.gy = ground(o.p.x, o.p.z); } fx.petals.count++; } };

  // ── 나비
  const wingShape = (() => { const s = new THREE.Shape(); s.moveTo(0, 0.01); s.bezierCurveTo(0.02, 0.06, 0.10, 0.085, 0.125, 0.06); s.bezierCurveTo(0.135, 0.03, 0.09, 0.005, 0.06, -0.002); s.bezierCurveTo(0.10, -0.02, 0.095, -0.065, 0.055, -0.07); s.bezierCurveTo(0.025, -0.07, 0.005, -0.04, 0, -0.012); const g = new THREE.ShapeGeometry(s, 10), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getY(i)) / 0.13, e = 1 - 0.5 * ss(0.62, 1.0, d); c.push(e, e, e); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.rotateX(-Math.PI / 2); return g; })();
  const mkFly = (col) => { const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, side: THREE.DoubleSide, vertexColors: true }); const wl = new THREE.Group(), wr = new THREE.Group(), ml = new THREE.Mesh(wingShape, mat), mr = new THREE.Mesh(wingShape, mat); mr.scale.x = -1; wl.add(ml); wr.add(mr); const bg = new THREE.CapsuleGeometry(0.0075, 0.06, 3, 6); bg.rotateX(Math.PI / 2); g.add(new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 0.8 })), wl, wr); g.visible = false; g.scale.setScalar(1.7); scene.add(g); return { g, wl, wr, on: false, t: 0, a: V(), b: V(), dur: 6, away: V() }; };
  const flies = [0xF0A02A, 0x7FA8E8, 0xF4EFE2, 0xE9805E].map(mkFly);
  fx.butterfly = { count: 0, fly(a, b, dur = 6.5) { const f = flies.find((o) => !o.on) || flies[0]; f.on = true; f.t = 0; f.a.copy(a); f.b.copy(b); f.dur = dur; f.away.set(b.x + 3 + 3 * R(), b.y + 1.6, b.z - 7 - 4 * R()); f.g.visible = true; fx.butterfly.count++; return f; } };

  // ── 새싹 → 작은 나무
  const sproutG = new THREE.Group(); sproutG.visible = false; scene.add(sproutG);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x5d8a3a, roughness: 0.9 }), barkMat = new THREE.MeshStandardMaterial({ color: 0x8a6748, roughness: 1 }), leafMat = new THREE.MeshStandardMaterial({ color: 0x79b44a, roughness: 0.85, side: THREE.DoubleSide }), crownMat = new THREE.MeshStandardMaterial({ color: 0x6aa23c, roughness: 1, vertexColors: true });
  const leafGeo = (() => { const g = new THREE.PlaneGeometry(0.11, 0.2, 2, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + 0.1; p.setY(i, y); p.setX(i, x * Math.sin(Math.PI * Math.min(1, y / 0.2 * 0.95 + 0.04))); p.setZ(i, -0.03 * (x / 0.055) ** 2 + 0.05 * (y / 0.2) ** 2); } g.computeVertexNormals(); return g; })();
  const crownGeo = clumpGeometry(54, 0.33, 0.150, 21, 0.72);
  function makeTree() { const g = new THREE.Group(), trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1, 1, 8, 4), stemMat.clone()); trunk.geometry.translate(0, 0.5, 0); g.add(trunk); const leaves = []; for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(leafGeo, leafMat); l.rotation.order = 'YXZ'; g.add(l); leaves.push(l); } const crown = new THREE.Mesh(crownGeo, crownMat); g.add(crown); const st = { g, trunk, leaves, crown, s: 0 };
    st.shape = (s, t = 0) => { const h = 0.10 + 0.54 * ss(0, 1, s) * (0.4 + 0.6 * s), r = 0.012 + 0.034 * s * s; trunk.scale.set(r, h, r); trunk.material.color.lerpColors(stemMat.color, barkMat.color, ss(0.45, 0.9, s));
      for (let i = 0; i < 6; i++) { const l = leaves[i], born = i < 2 ? 0 : i < 4 ? 0.22 : 0.42, k = ss(born, born + 0.3, s) * (1 - ss(0.62, 0.92, s)), up = (i < 2 ? 1 : i < 4 ? 0.72 : 0.48); l.visible = k > 0.01; l.position.set(0, h * up, 0); l.scale.setScalar(k * (0.9 + 0.9 * s)); l.rotation.set(0.85 + 0.05 * Math.sin(t * 0.8 + i), i * Math.PI + (i >> 1) * 1.15, 0); }
      const ck = ss(0.5, 1, s); crown.visible = ck > 0.01; crown.position.set(0, h + 0.10 * ck, 0); crown.scale.setScalar(0.25 + 0.75 * ck); crown.rotation.y = 0.6; };
    return st; }
  const sprout = makeTree(); sproutG.add(sprout.g);
  const kept = [];      // 남은 나무들
  fx.sprout = { stage: 0, now: 0, steps: 5, count: 0, at(p) { sproutG.position.copy(p); }, grow() { fx.sprout.stage = Math.min(1, fx.sprout.stage + 1 / fx.sprout.steps); fx.sprout.count++; }, reset() { fx.sprout.stage = 0; fx.sprout.now = 0; },
    keep(p, s = 1, instant = true) { const t = makeTree(); t.g.position.copy(p); t.g.rotation.y = kept.length * 2.1; t.s = instant ? s : 0; t.to = s; t.shape(t.s); scene.add(t.g); kept.push(t); return t; }, kept };

  // ── 빛 구슬과 꽃길
  const orb = new THREE.Group(); orb.visible = false; scene.add(orb);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.93, 0.72) })); orb.add(core);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), new THREE.MeshStandardMaterial({ color: 0xfff4d8, roughness: 0.15, transparent: true, opacity: 0.35, depthWrite: false })); orb.add(shell);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDisc(), color: new THREE.Color(1.0, 0.86, 0.55), transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(0.5); orb.add(halo);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: softDisc(), color: new THREE.Color(0.9, 0.75, 0.42), transparent: true, opacity: 0.28, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); pool.renderOrder = 1.5; pool.visible = false; scene.add(pool);
  // 꽃길: 지나간 길에 작은 꽃이 핀다
  const NFL = 90, flGeo = (() => { const pos = [], col = [], idx = []; let n = 0; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283, c = Math.cos(a), s = Math.sin(a), px = -s, pz = c, b = n; pos.push(0, 0.012, 0, c * 0.03 + px * 0.016, 0.02, s * 0.03 + pz * 0.016, c * 0.03 - px * 0.016, 0.02, s * 0.03 - pz * 0.016, c * 0.056, 0.012, s * 0.056); for (let i = 0; i < 4; i++) col.push(1, 1, 1); idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); n += 4; } const b = n; pos.push(0, 0.024, 0); col.push(1.0, 0.72, 0.15); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; pos.push(Math.cos(a) * 0.014, 0.02, Math.sin(a) * 0.014); col.push(0.95, 0.62, 0.1); } for (let k = 0; k < 6; k++) idx.push(b, b + 1 + (k + 1) % 6, b + 1 + k); n += 7;
    pos.push(-0.003, -0.16, 0, 0.003, -0.16, 0, 0.003, 0.012, 0, -0.003, 0.012, 0); for (let i = 0; i < 4; i++) col.push(0.2, 0.45, 0.12); idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
  const trail = new THREE.InstancedMesh(flGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), NFL); trail.frustumCulled = false; scene.add(trail);
  const FCOL = [0xFFFFFF, 0xFBD3DD, 0xFFE9A8, 0xD9C9F5].map((c) => new THREE.Color(c)); const FL = []; for (let i = 0; i < NFL; i++) { trail.setMatrixAt(i, zero); trail.setColorAt(i, FCOL[i % 4]); }
  const O = { on: false, p: V(), from: V(), to: V(), k: 1, dur: 3, spin: 0, lift: 0, liftTo: 0, lastDrop: V(1e9, 0, 0), onArrive: null, glow: 0 };
  fx.orb = { state: O, pos: orb.position, rolling: false, show(p) { O.on = true; O.p.copy(p); O.k = 1; O.lastDrop.set(1e9, 0, 0); }, hide() { O.on = false; }, lift(v) { O.liftTo = v; },
    roll(a, b, dur = 3.2, fn = null, trail = true) { O.on = true; O.from.copy(a); O.to.copy(b); O.k = 0; O.dur = dur; O.onArrive = fn; fx.orb.rolling = true; O.trail = trail; if (trail) O.liftTo = 0; },
    hold(p, h, dur = 0.9) { fx.orb.roll(O.p.clone(), p, dur, null, false); O.liftTo = h; }, fade: 1,
    flowers: 0, clearTrail() { FL.length = 0; fx.orb.flowers = 0; for (let i = 0; i < NFL; i++) trail.setMatrixAt(i, zero); trail.instanceMatrix.needsUpdate = true; } };

  // ── 발밑의 차례 빛
  const turn = new THREE.Mesh(new THREE.RingGeometry(0.0, 0.62, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { uA: { value: 0 }, uT: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'precision highp float; varying vec2 vP; uniform float uA, uT; void main(){ float r = length(vP) / 0.62; float ring = smoothstep(0.52, 0.80, r) * (1.0 - smoothstep(0.86, 1.0, r)); float fill = (1.0 - smoothstep(0.0, 0.9, r)) * 0.38; float a = (ring * 0.75 + fill) * uA; gl_FragColor = vec4(vec3(1.0, 0.84, 0.50) * a, a); }',
  })); turn.renderOrder = 1.6; turn.visible = false; scene.add(turn);
  fx.turn = { to: null, now: 0, level: 1, at(p, level = 1) { if (p) { if (!fx.turn.to || fx.turn.to.distanceTo(p) > 0.05) { fx.turn.next = p.clone(); } fx.turn.level = level; } else fx.turn.next = null; fx.turn.want = !!p; }, want: false, next: null };

  // ── 민들레 씨: 여섯 가지에 없는 몸짓에도 둘 사이에 작은 것이 떠오른다
  const NM = 40, motes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.05), new THREE.MeshBasicMaterial({ map: softDisc(), color: new THREE.Color(1.0, 0.98, 0.9), transparent: true, opacity: 0.85, depthWrite: false }), NM); motes.frustumCulled = false; motes.renderOrder = 6; scene.add(motes);
  const M = []; for (let i = 0; i < NM; i++) { M.push({ on: false, p: V(), v: V(), age: 0, life: 0 }); motes.setMatrixAt(i, zero); }
  fx.motes = { count: 0, puff(p, n = 7) { n = Math.max(3, Math.round(n * many())); let k = 0; for (const o of M) { if (o.on || k >= n) continue; k++; o.on = true; o.age = 0; o.life = 5 + 3 * R(); o.p.copy(p).add(V((R() - 0.5) * 0.5, (R() - 0.5) * 0.3, (R() - 0.5) * 0.4)); o.v.set((R() - 0.3) * 0.25, 0.12 + 0.2 * R(), (R() - 0.5) * 0.2); } fx.motes.count++; } };

  // ── 길잡이 빛(도움 2단계): 팔이 가야 할 쪽으로 부드러운 빛의 띠가 천천히 움직인다
  const NG = 28, guide = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.16), new THREE.MeshBasicMaterial({ map: softDisc(), color: new THREE.Color(1.0, 0.86, 0.5), transparent: true, opacity: 0.30, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }), NG); guide.frustumCulled = false; guide.renderOrder = 7; scene.add(guide);
  for (let i = 0; i < NG; i++) guide.setMatrixAt(i, zero);
  fx.guide = { paths: null, on: 0, ph: 0, set(paths) { fx.guide.paths = paths; } };
  fx.clear = () => { fx.rainbow.amount = fx.rainbow.now = fx.rainbow.reveal = 0; fx.kite.amount = fx.kite.now = fx.kite.on = 0; for (const o of P) o.on = false; for (let i = 0; i < NP; i++) petals.setMatrixAt(i, zero); petals.instanceMatrix.needsUpdate = true; for (const f of flies) { f.on = false; f.g.visible = false; } fx.sprout.reset(); O.on = false; O.lift = O.liftTo = 0; fx.orb.rolling = false; O.onArrive = null; fx.orb.clearTrail(); fx.turn.want = false; fx.turn.next = null; fx.turn.to = null; fx.turn.now = 0; for (const o of M) o.on = false; for (let i = 0; i < NM; i++) motes.setMatrixAt(i, zero); motes.instanceMatrix.needsUpdate = true; fx.guide.paths = null; fx.guide.on = 0; };

  // ── 좋아하는 것: 기차를 좋아하는 아이의 무지개 위로는 작은 기차가 지나간다
  const train = new THREE.Group(); train.visible = false; scene.add(train);
  const cars = [];
  { const M2 = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), wheelG = new THREE.CylinderGeometry(0.022, 0.022, 0.012, 12).rotateX(Math.PI / 2), dark = M2(0x3a3f4a, 0.5);
    const car = (col, engine) => { const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.055, 0.075), M2(col)); body.position.y = 0.055; g.add(body);
      if (engine) { const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.10, 14).rotateZ(Math.PI / 2), M2(col)); boiler.position.set(0.03, 0.098, 0); const cab = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.078), M2(0xF2B84B)); cab.position.set(-0.048, 0.118, 0); const roof = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.012, 0.09), dark); roof.position.set(-0.048, 0.160, 0); const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.010, 0.045, 10), dark); ch.position.set(0.058, 0.145, 0); g.add(boiler, cab, roof, ch); }
      else { const top = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.04, 0.066), M2(0xF4E7C8)); top.position.y = 0.10; g.add(top); }
      for (const x of [-0.045, 0.045]) for (const z of [-0.04, 0.04]) { const w = new THREE.Mesh(wheelG, dark); w.position.set(x, 0.024, z); g.add(w); }
      train.add(g); cars.push(g); };
    car(0xD9604C, true); car(0x4E9E99, false); car(0x7FA8E8, false); }
  fx.train = { on: false, u: 0, ran: false, count: 0, like: null };
  const trainPt = (th, out) => out.set(Math.cos(th) * (R1 - 0.035), Math.sin(th) * (R1 - 0.035), 0).applyMatrix4(rb.matrixWorld);

  let camQ = new THREE.Quaternion();
  function tick(dt, t, camera) {
    fx.t = t; const sf = soft(); if (camera) camQ.copy(camera.quaternion);
    // 무지개
    { const r = fx.rainbow; r.now += (r.amount - r.now) * (1 - Math.exp(-dt / 0.9));
      r.reveal = r.amount > 0.02 ? Math.min(1, r.reveal + dt / 2.6) : (r.now < 0.03 ? 0 : r.reveal);
      const u = rb.material.uniforms; u.uAmt.value = Math.min(1, r.now * 1.1); u.uReveal.value = r.reveal; u.uSoft.value = sf; rb.visible = u.uAmt.value > 0.003; }
    // 기차: 무지개가 또렷해지면 한 번, 천천히 건너간다
    { const T = fx.train, want = fx.train.like === 'train' && S.praise >= 2;
      if (want && !T.on && !T.ran && fx.rainbow.now > 0.75 && fx.rainbow.reveal > 0.95) { T.on = true; T.u = 0; T.ran = true; T.count++; }
      if (fx.rainbow.now < 0.05) T.ran = false;
      if (T.on) { T.u += dt / 11; rb.updateMatrixWorld(); const a = V(), b = V(), sc = 0.9 * Math.min(1, fx.rainbow.now * 1.4);
        cars.forEach((c, i) => { const th = Math.PI * (0.80 - 0.60 * T.u) + i * 0.105; trainPt(th, a); trainPt(th - 0.02, b); c.position.copy(a); const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy, dz) || 1; c.quaternion.setFromUnitVectors(V(1, 0, 0), V(dx / L, dy / L, dz / L)); c.scale.setScalar(sc * ss(0, 0.06, T.u - i * 0.01) * (1 - ss(0.94, 1, T.u))); });
        if (T.u >= 1 || fx.rainbow.now < 0.2) T.on = false; }
      train.visible = T.on; }
    // 연
    { const k = fx.kite; k.on += ((k.amount > 0.04 ? 1 : 0) - k.on) * (1 - Math.exp(-dt / (k.amount > 0.04 ? 0.7 : 2.6))); k.now += (k.amount - k.now) * (1 - Math.exp(-dt / 0.55));
      kite.visible = string.visible = k.on > 0.01;
      if (kite.visible) { const wind = 1 - 0.6 * S.calm, hgt = 0.50 + 1.12 * k.now, sx = 0.16 * wind * Math.sin(t * 0.55) + 0.07 * wind * Math.sin(t * 1.3 + 1), sy = 0.07 * wind * Math.sin(t * 0.8 + 2);
        kite.position.set(k.base.x + sx + 0.20 * k.now, k.base.y + (hgt + sy) * ss(0, 1, k.on), k.base.z - 0.25 * k.now);
        kiteBody.lookAt(k.face.x, kite.position.y + 2.2, k.face.z); kiteBody.rotateZ(0.10 * wind * Math.sin(t * 0.7) + 0.05); const sc = ss(0, 0.6, k.on); kiteBody.scale.setScalar(sc);
        // 꼬리: 연 아래 끝에서 바람에 흘러내린다
        const tp = tailGeo.attributes.position, top = V(0, kite.userData.tailTop * sc, 0).applyQuaternion(kiteBody.quaternion), rightv = V(1, 0, 0).applyQuaternion(kiteBody.quaternion);
        for (let i = 0; i <= TAILN; i++) { const u = i / TAILN, L = 1.25 * sc * u, wx = 0.10 * u * Math.sin(t * 2.0 * wind - u * 7) * (0.4 + 0.6 * wind) - 0.25 * u * u * wind, wz = 0.06 * u * Math.sin(t * 1.6 - u * 5 + 1), x = top.x + wx, y = top.y - L * (1 - 0.18 * u), z = top.z + wz + 0.1 * u, w = 0.022 * (1 - 0.5 * u) * sc;
          tp.setXYZ(i * 2, x - rightv.x * w, y - rightv.y * w, z - rightv.z * w); tp.setXYZ(i * 2 + 1, x + rightv.x * w, y + rightv.y * w, z + rightv.z * w); }
        tp.needsUpdate = true; tailGeo.computeVertexNormals();
        for (const o of bows) { const i = Math.round(o.k * TAILN) * 2; o.b.position.set((tp.getX(i) + tp.getX(i + 1)) / 2, (tp.getY(i) + tp.getY(i + 1)) / 2, (tp.getZ(i) + tp.getZ(i + 1)) / 2); o.b.rotation.z = 0.6 * Math.sin(t * 1.5 + o.k * 9); o.b.scale.set(1.6 * sc, 0.8 * sc, 0.3 * sc); }
        // 줄
        const sp = strGeo.attributes.position, a = kite.position, b = V(k.base.x, k.base.y + 0.02, k.base.z); for (let i = 0; i <= 16; i++) { const u = i / 16, sag = 0.22 * Math.sin(Math.PI * u) * (0.3 + 0.7 * k.now); sp.setXYZ(i, a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - sag, a.z + (b.z - a.z) * u + sag * 0.4); } sp.needsUpdate = true; string.material.opacity = 0.7 * k.on; } }
    // 꽃잎
    { let any = false; for (let i = 0; i < NP; i++) { const o = P[i]; if (!o.on) continue; any = true; o.age += dt; const landed = o.p.y <= o.gy + 0.03;
        if (!landed) { o.v.y -= 0.55 * dt; o.v.multiplyScalar(Math.exp(-dt * 1.1)); o.v.x += Math.sin(t * 1.7 + i) * 0.25 * dt; o.v.z += Math.cos(t * 1.3 + i * 2) * 0.2 * dt; if (o.v.y < -0.22) o.v.y = -0.22; o.p.addScaledVector(o.v, dt); o.r.addScaledVector(o.w, dt); if (o.p.y < o.gy + 0.03) o.p.y = o.gy + 0.03; }
        const k = ss(0, 0.5, o.age) * (1 - ss(o.life - 2.2, o.life, o.age)); if (o.age >= o.life) { o.on = false; petals.setMatrixAt(i, zero); continue; }
        e4.set(landed ? -1.45 : o.r.x, o.r.y, landed ? 0 : o.r.z); q4.setFromEuler(e4); s4.setScalar(o.s * k); m4.compose(o.p, q4, s4); petals.setMatrixAt(i, m4); }
      if (any || fx.petals._dirty) petals.instanceMatrix.needsUpdate = true; fx.petals._dirty = any; }
    // 나비
    for (const f of flies) { if (!f.on) continue; f.t += dt; const flap = 6 + 5 * (1 - S.calm), u = f.t / f.dur; let x, y, z, sc = 1.7;
      if (u < 1) { const e = ss(0, 1, u); x = f.a.x + (f.b.x - f.a.x) * e + 0.22 * Math.sin(u * 9.0) * Math.sin(Math.PI * u); y = f.a.y + (f.b.y - f.a.y) * e + 0.55 * Math.sin(Math.PI * e) + 0.07 * Math.sin(f.t * 3.1); z = f.a.z + (f.b.z - f.a.z) * e + 0.18 * Math.cos(u * 7.0) * Math.sin(Math.PI * u); sc *= ss(0, 0.12, u); }
      else { const w = (f.t - f.dur), c = Math.min(1, w / 2.5), g2 = ss(0, 1, Math.max(0, (w - 2.5) / 7)); x = f.b.x + 0.28 * Math.sin(w * 1.3) * (1 - g2) + (f.away.x - f.b.x) * g2; y = f.b.y + 0.12 * c + 0.06 * Math.sin(w * 2.7) + (f.away.y - f.b.y) * g2; z = f.b.z + 0.22 * Math.cos(w * 1.3) * (1 - g2) - 0.22 + (f.away.z - f.b.z) * g2; sc *= 1 - ss(0.75, 1, g2); if (g2 >= 1) { f.on = false; f.g.visible = false; continue; } }
      const px = f.g.position.x, pz = f.g.position.z; f.g.position.set(x, y, z); if (Math.hypot(x - px, z - pz) > 1e-4) { const yaw = Math.atan2(x - px, z - pz) + Math.PI; let d = yaw - f.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); f.g.rotation.y += d * Math.min(1, dt * 5); } f.g.rotation.x = 0.25; f.g.scale.setScalar(sc);
      const w = 0.25 + 0.95 * (0.5 + 0.5 * Math.sin(f.t * flap * 2)); f.wl.rotation.z = w; f.wr.rotation.z = -w; }
    // 새싹
    { const s = fx.sprout; s.now += (s.stage - s.now) * (1 - Math.exp(-dt / 1.3)); sproutG.visible = s.now > 0.004; if (sproutG.visible) sprout.shape(s.now, t); for (const k of kept) if (k.s < k.to) { k.s = Math.min(k.to, k.s + dt / 6); k.shape(k.s, t); } }
    // 빛 구슬
    { orb.visible = O.on; pool.visible = O.on; O.glow += ((O.on ? 1 : 0) - O.glow) * (1 - Math.exp(-dt / 0.8));
      if (O.on) { if (O.k < 1) { O.k = Math.min(1, O.k + dt / O.dur); const e = ss(0, 1, O.k), px = O.p.x, pz = O.p.z; O.p.lerpVectors(O.from, O.to, e); O.spin += Math.hypot(O.p.x - px, O.p.z - pz) / 0.12;
            if (O.trail && O.p.distanceTo(O.lastDrop) > 0.15 && O.k > 0.05 && O.k < 0.96 && FL.length < NFL) { O.lastDrop.copy(O.p); const side2 = (FL.length % 2 ? 1 : -1) * (0.06 + 0.22 * R()); const fp = V(O.p.x + side2 * 0.45, 0, O.p.z + side2); fp.y = ground(fp.x, fp.z) + 0.15; FL.push({ p: fp, s: 0, to: 0.9 + 0.7 * R(), ry: R() * 6 }); fx.orb.flowers = FL.length; }
            if (O.k >= 1) { fx.orb.rolling = false; const fn = O.onArrive; O.onArrive = null; if (fn) fn(); } }
        O.lift += (O.liftTo - O.lift) * (1 - Math.exp(-dt / 0.5)); const gy0 = ground(O.p.x, O.p.z);
        orb.position.set(O.p.x, gy0 + 0.14 + O.lift, O.p.z); core.rotation.x = O.spin; const br = 0.9 + 0.06 * Math.sin(t * 1.1); core.scale.setScalar(br); halo.material.opacity = (0.16 + 0.14 * sf) * br; halo.scale.setScalar(0.50 + 0.10 * sf);
        pool.position.set(O.p.x, gy0 + 0.03, O.p.z); pool.material.opacity = (0.10 + 0.08 * sf) * Math.max(0, 1 - O.lift * 1.2); }
      let dirty = false; for (let i = 0; i < FL.length; i++) { const f = FL[i]; if (f.s < f.to) { f.s = Math.min(f.to, f.s + dt * 0.35); dirty = true; e4.set(0.12 * Math.sin(i), f.ry, 0.1 * Math.cos(i * 2)); q4.setFromEuler(e4); s4.setScalar(f.s); m4.compose(f.p, q4, s4); trail.setMatrixAt(i, m4); } } if (dirty) trail.instanceMatrix.needsUpdate = true; }
    // 차례 빛: 한쪽에서 천천히 꺼지고 다른 쪽에서 천천히 켜진다
    { const T = fx.turn; const moving = T.next && (!T.to || T.to.distanceTo(T.next) > 0.05); const want = T.want && !moving ? 1 : 0; T.now += (want - T.now) * (1 - Math.exp(-dt / 0.6)); if (moving && T.now < 0.04) { T.to = T.next.clone(); } if (!T.want && T.now < 0.01) T.to = null;
      turn.visible = !!T.to && T.now > 0.008; if (turn.visible) { turn.position.set(T.to.x, T.to.y + 0.03, T.to.z); turn.material.uniforms.uA.value = T.now * (0.30 + 0.22 * sf) * T.level; } T.level += (1 - T.level) * (1 - Math.exp(-dt / 1.5)); }
    // 길잡이 빛
    { const g = fx.guide; g.on += ((g.paths ? 1 : 0) - g.on) * (1 - Math.exp(-dt / 0.8)); g.ph = (g.ph + dt / (4.2 + 1.5 * S.calm)) % 1; let n = 0;
      if (g.on > 0.01 && g.paths) { const head = Math.min(1, g.ph / 0.72), gate = ss(0, 0.08, g.ph) * (1 - ss(0.80, 1.0, g.ph));
        for (const path of g.paths) { const K = Math.floor(NG / g.paths.length); for (let i = 0; i < K && n < NG; i++, n++) { const u = i / (K - 1), d = (u - head), w = Math.exp(-d * d / 0.018) + 0.10 * (u < head ? 1 : 0), x = u * (path.length - 1), i0 = Math.min(path.length - 2, Math.floor(x)), f = x - i0; s4.setScalar(Math.max(0.0001, (0.45 + 0.9 * w) * g.on * gate * (0.6 + 0.4 * sf))); m4.compose(V().lerpVectors(path[i0], path[i0 + 1], f), camQ, s4); guide.setMatrixAt(n, m4); } } }
      for (; n < NG; n++) guide.setMatrixAt(n, zero); guide.instanceMatrix.needsUpdate = true; }
    // 민들레 씨
    { let any = false; for (let i = 0; i < NM; i++) { const o = M[i]; if (!o.on) continue; any = true; o.age += dt; o.p.addScaledVector(o.v, dt); o.p.x += 0.05 * Math.sin(t * 1.1 + i) * dt; const k = ss(0, 0.8, o.age) * (1 - ss(o.life - 2, o.life, o.age)); if (o.age >= o.life) { o.on = false; motes.setMatrixAt(i, zero); continue; } s4.setScalar(k * (0.9 + 0.5 * Math.sin(i))); m4.compose(o.p, camQ, s4); motes.setMatrixAt(i, m4); } if (any || fx.motes._d) motes.instanceMatrix.needsUpdate = true; fx.motes._d = any; }
  }
  return fx;
}
