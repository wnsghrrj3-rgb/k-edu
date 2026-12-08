// 돌고래 한 마리. 몸통은 등뼈 열 마디에 살을 붙인 것이고, 뛰어오를 때 마디마다 포물선 길을 따라간다.
// (머리가 지나간 길을 몸이 뒤따르므로 물 밖으로 휘어 나왔다가 머리부터 휘어 들어간다. 꼬리는 따로 위아래로 친다.)
// 모델은 여기서 직접 만든다. 바깥에서 받아 오는 것이 없다.
import * as THREE from 'three';

const L = 2.5, NB = 10;           // 몸길이(m), 등뼈 마디 수
// 몸의 단면: u = 0(주둥이 끝) … 1(꼬리 자루 끝). 값은 몸길이에 대한 비율 [u, 위, 아래, 너비]
const PROFILE = [
  [0.000, 0.003, 0.003, 0.003], [0.025, 0.012, 0.015, 0.013], [0.070, 0.016, 0.020, 0.018], [0.095, 0.040, 0.027, 0.034],
  [0.150, 0.066, 0.048, 0.056], [0.260, 0.086, 0.076, 0.075], [0.390, 0.092, 0.085, 0.080], [0.540, 0.082, 0.074, 0.066],
  [0.690, 0.060, 0.050, 0.041], [0.820, 0.040, 0.032, 0.019], [0.920, 0.024, 0.020, 0.009], [0.985, 0.014, 0.012, 0.005], [1.000, 0.004, 0.004, 0.003],
];
function profile(u) {
  let i = 0; while (i < PROFILE.length - 2 && PROFILE[i + 1][0] < u) i++;
  const a = PROFILE[Math.max(0, i - 1)], b = PROFILE[i], c = PROFILE[i + 1], d = PROFILE[Math.min(PROFILE.length - 1, i + 2)];
  const t = Math.min(1, Math.max(0, (u - b[0]) / (c[0] - b[0])));
  const out = [0, 0, 0];
  for (let k = 1; k <= 3; k++) {   // 캣멀롬(간격이 고르지 않아 기울기를 눌러 준다)
    const m1 = (c[k] - a[k]) / (c[0] - a[0]) * (c[0] - b[0]), m2 = (d[k] - b[k]) / (d[0] - b[0]) * (c[0] - b[0]);
    const t2 = t * t, t3 = t2 * t;
    out[k - 1] = Math.max(0.002, (2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[k] + (t3 - t2) * m2) * L;
  }
  return out;
}

function build() {
  const pos = [], col = [], idx = [], si = [], sw = [];
  const DARK = [0.050, 0.064, 0.085], FLANK = [0.17, 0.20, 0.24], BELLY = [0.60, 0.60, 0.58];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const push = (x, y, z, c) => {
    pos.push(x, y, z); col.push(...c);
    const f = Math.min(NB - 1, Math.max(0, (0.5 - x / L) * (NB - 1))), i0 = Math.min(NB - 2, Math.floor(f)), w = f - i0;
    si.push(i0, i0 + 1, 0, 0); sw.push(1 - w, w, 0, 0);
    return pos.length / 3 - 1;
  };
  // 몸통
  const SEG = 18, ST = 56;
  for (let s = 0; s <= ST; s++) {
    const u = s / ST, [top, bot, wid] = profile(u), x = L * (0.5 - u);
    const cy = u < 0.1 ? -0.012 * L * (1 - u / 0.1) : 0;       // 주둥이는 살짝 아래에 있다
    for (let k = 0; k < SEG; k++) {
      const th = (k / SEG) * Math.PI * 2, sy = Math.sin(th), cz = Math.cos(th);
      const y = cy + (sy > 0 ? top : bot) * sy, z = wid * Math.sign(cz) * Math.pow(Math.abs(cz), 0.85);
      const c = mix(mix(BELLY, FLANK, sm(-0.75, -0.15, sy)), DARK, sm(-0.05, 0.55, sy));
      push(x, y, z, c);
    }
  }
  for (let s = 0; s < ST; s++) for (let k = 0; k < SEG; k++) {
    const a = s * SEG + k, b = s * SEG + (k + 1) % SEG, c = a + SEG, d = b + SEG;
    idx.push(a, b, c, b, d, c);
  }
  // 지느러미: 얇은 날개 꼴. root 에서 span 쪽으로 뻗고, chord 쪽(뒤)으로 폭이 있다
  function fin(root, span, chord, len, rootChord, sweep, thick, c, curve = 1.5) {
    const sp = new THREE.Vector3(...span).normalize(), ch = new THREE.Vector3(...chord).normalize(), nr = new THREE.Vector3().crossVectors(sp, ch).normalize(), r0 = new THREE.Vector3(...root);
    const NV = 9, NC = 7, ids = [[], []];
    for (let side = 0; side < 2; side++) for (let j = 0; j <= NV; j++) {
      const v = j / NV, lead = sweep * Math.pow(v, curve) * len, cw = rootChord * (Math.pow(1 - v, 0.75) * 0.92 + 0.08) * (1 - 0.9 * Math.pow(v, 6));
      for (let i = 0; i <= NC; i++) {
        const t = i / NC, th = thick * (1 - 0.8 * v) * Math.sqrt(Math.max(0, 4 * t * (1 - t))) * (1.25 - 0.5 * t) * (side ? -1 : 1);
        const p = r0.clone().addScaledVector(sp, v * len).addScaledVector(ch, lead + t * cw).addScaledVector(nr, th);
        ids[side].push(push(p.x, p.y, p.z, c));
      }
    }
    for (let side = 0; side < 2; side++) for (let j = 0; j < NV; j++) for (let i = 0; i < NC; i++) {
      const a = ids[side][j * (NC + 1) + i], b = a + 1, c2 = a + NC + 1, d = c2 + 1;
      if (side) idx.push(a, b, c2, b, d, c2); else idx.push(a, c2, b, b, c2, d);
    }
  }
  const pr = (u) => profile(u);
  { const u = 0.44, [top] = pr(u); fin([L * (0.5 - u), top * 0.9, 0], [-0.18, 1, 0], [-1, -0.08, 0], 0.115 * L, 0.150 * L, 0.72, 0.012 * L, DARK, 1.35); }      // 등지느러미
  for (const s of [1, -1]) {
    const u = 0.255, [, bot, wid] = pr(u);
    fin([L * (0.5 - u), -bot * 0.55, s * wid * 0.80], [-0.50, -0.52, s * 0.69], [-1, 0.1, 0], 0.150 * L, 0.070 * L, 0.55, 0.006 * L, FLANK, 1.4);                    // 가슴지느러미
    fin([L * (0.5 - 0.972), 0, s * 0.002 * L], [-0.38, 0, s * 0.93], [-1, 0, 0], 0.135 * L, 0.082 * L, 0.50, 0.005 * L, DARK, 1.3);                                     // 꼬리지느러미
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function createDolphin(scene, opt = {}) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.0, side: THREE.DoubleSide });
  const mesh = new THREE.SkinnedMesh(build(), mat); mesh.frustumCulled = false; mesh.visible = false;
  const bones = []; for (let i = 0; i < NB; i++) { const b = new THREE.Bone(); b.position.set(L * (0.5 - i / (NB - 1)), 0, 0); mesh.add(b); bones.push(b); }
  const holder = new THREE.Group(); holder.add(mesh); scene.add(holder); holder.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones));

  // 물보라: 작은 물방울들. 포물선으로 날았다가 떨어진다
  const NP = 520, pp = new Float32Array(NP * 3), pa = new Float32Array(NP), pv = [], pg = new THREE.BufferGeometry();
  for (let i = 0; i < NP; i++) { pv.push({ x: 0, y: 0, z: 0, life: 0, on: false }); pp[i * 3 + 1] = -50; }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('aAlpha', new THREE.BufferAttribute(pa, 1));
  const pm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uCol: { value: new THREE.Color(1, 1, 1) }, uPx: { value: 600 } },
    vertexShader: 'attribute float aAlpha; varying float vA; uniform float uPx; void main(){ vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = max(1.6, uPx * 0.10 / -mv.z); }',
    fragmentShader: 'varying float vA; uniform vec3 uCol; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.25, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(uCol, a * 0.8); }',
  });
  const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; holder.add(pts);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  function spray(x, n, power, dir) {
    let made = 0;
    for (let i = 0; i < NP && made < n; i++) {
      const v = pv[i]; if (v.on) continue; made++;
      const a = rnd() * Math.PI * 2, r = rnd() * 0.35, up = (0.7 + rnd() * rnd() * 4.2) * power, out = rnd() * 1.3 * power;
      v.on = true; v.life = 0; v.max = 0.9 + rnd() * 0.9; v.x = Math.cos(a) * out + dir * 0.8 * power; v.y = up; v.z = Math.sin(a) * out * 0.8;
      pp[i * 3] = x + Math.cos(a) * r; pp[i * 3 + 1] = 0.02; pp[i * 3 + 2] = Math.sin(a) * r;
    }
  }

  // 뛰는 길: 포물선(머리 기준). 물속 구간은 같은 포물선을 이어 쓴다(물에 가려 보이지 않는다)
  const G = 7.0, VY = 4.7, VX = 3.0, AIR = 2 * VY / G;
  const path = (tau) => [VX * tau, VY * tau - 0.5 * G * tau * tau];
  const T0 = -1.2, T1 = AIR + 1.4, TABN = 240, tab = [];      // 길이에 따른 표
  { let acc = 0, prev = path(T0); for (let i = 0; i <= TABN; i++) { const tau = T0 + (T1 - T0) * i / TABN, p = path(tau); acc += Math.hypot(p[0] - prev[0], p[1] - prev[1]); tab.push([acc, tau]); prev = p; } }
  const tauAt = (s) => { if (s <= tab[0][0]) return T0; for (let i = 1; i <= TABN; i++) if (tab[i][0] >= s) { const a = tab[i - 1], b = tab[i]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0] || 1); } return T1; };
  const sAt = (tau) => { const f = Math.min(TABN - 1e-6, Math.max(0, (tau - T0) / (T1 - T0) * TABN)), i = Math.floor(f); return tab[i][0] + (tab[i + 1][0] - tab[i][0]) * (f - i); };

  const st = { on: false, tau: 0, done: false, splash: [{ x: 0, z: 0, age: -1, power: 0 }, { x: 0, z: 0, age: -1, power: 0 }], did: [false, false, false] };
  const tmp = new THREE.Vector3();
  function pose() {
    const sH = sAt(st.tau);
    for (let i = 0; i < NB; i++) {
      const f = i / (NB - 1), tau = tauAt(sH - f * L), p = path(tau);
      let ang = Math.atan2(VY - G * tau, VX);
      // 꼬리 치기: 뒤로 갈수록 크게, 머리에서 꼬리로 흘러가는 물결. 물 밖으로 나올 때 세고, 꼭대기에서 잦아든다
      const beat = 0.85 * Math.exp(-Math.pow((st.tau - 0.05) / 0.45, 2)) + 0.25 * Math.exp(-Math.pow((st.tau - AIR) / 0.5, 2));
      const ph = st.tau * 13.0 - f * 2.6, amp = beat * f * f;
      ang += 0.42 * amp * Math.cos(ph);
      const off = 0.11 * amp * Math.sin(ph), nx = -Math.sin(ang), ny = Math.cos(ang);
      bones[i].position.set(p[0] + nx * off, p[1] + ny * off, 0); bones[i].rotation.set(0, 0, ang);
    }
  }
  function worldOf(x) { tmp.set(x, 0, 0); return holder.localToWorld(tmp); }

  return {
    mesh, material: mat, spray: pm, state: st, length: L, air: AIR,
    place(x, z, yaw) { holder.position.set(x, 0, z); holder.rotation.set(0, yaw, 0); holder.updateMatrixWorld(true); },
    jump() { if (st.on) return false; st.on = true; st.done = false; st.tau = -0.55; st.did = [false, false, false]; mesh.visible = true; pose(); return true; },
    tick(dt) {
      for (const s of st.splash) if (s.age >= 0) { s.age += dt; if (s.age > 9) s.age = -1; }
      let any = false;
      for (let i = 0; i < NP; i++) {
        const v = pv[i]; if (!v.on) continue; any = true; v.life += dt; v.y -= 6.5 * dt;
        pp[i * 3] += v.x * dt; pp[i * 3 + 1] += v.y * dt; pp[i * 3 + 2] += v.z * dt;
        pa[i] = Math.min(1, v.life * 8) * Math.max(0, 1 - v.life / v.max);
        if (v.life > v.max || pp[i * 3 + 1] < -0.05) { v.on = false; pa[i] = 0; pp[i * 3 + 1] = -50; }
      }
      if (any || st.on) { pg.attributes.position.needsUpdate = true; pg.attributes.aAlpha.needsUpdate = true; }
      if (!st.on) return;
      st.tau += dt; pose();
      // 물을 뚫고 나올 때와 들어갈 때 물이 튄다. 물 위에는 둥근 거품 자국이 퍼진다
      if (!st.did[0] && st.tau >= 0) { st.did[0] = true; const w = worldOf(0); st.splash[0] = { x: w.x, z: w.z, age: 0, power: 0.7 }; spray(0, 150, 0.8, 0.6); }
      if (!st.did[1] && st.tau >= AIR) { st.did[1] = true; const x = VX * AIR, w = worldOf(x); st.splash[1] = { x: w.x, z: w.z, age: 0, power: 1.0 }; spray(x, 230, 1.0, 0.5); }
      if (!st.did[2] && st.tau >= AIR + 0.42) { st.did[2] = true; spray(VX * AIR + 0.3, 100, 0.7, 0.2); }      // 꼬리가 들어가며 한 번 더
      if (st.tau > AIR + 1.25) { st.on = false; st.done = true; mesh.visible = false; }
    },
  };
}
