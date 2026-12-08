// 들판: 이른 아침의 넓은 풀밭. 꽃봉오리가 가득하고, 팔을 벌리면 아이가 선 자리에서부터 꽃이 피어 번져 나간다.
//
//   field.auto / field.setLevel(v) / field.level   벌린 너비 0(모음) … 1(활짝). 바다의 물 높이와 같은 모양
//   field.rest()                                    지금 값 언저리에서 작게 혼자 숨 쉼
//   field.bloom                                     꽃밭이 번진 정도 0~1(읽고 쓰기). 줄어들지 않는다
//   field.rule { slow, fast, cycles, hold }         느리게 벌렸다 모을 때마다 꽃밭이 멀리 번진다. 벌린 채 hold 초 있으면 나비와 바람
//   field.on('tree' | 'butterfly', fn)
import * as THREE from 'three';
import { clamp01, sstep, lerp, rng, fbm2, skyUniforms, makeSky, daySky, makeLevel, dayLights, clumpGeometry } from './common.js?v=2';
import { LAND, landUniforms, createGrass } from './grass.js?v=2';

const TREE = { x: 15, z: -84 };
function height(x, z) {
  const r = Math.hypot(x, z);
  let h = 2.4 * (fbm2(x * 0.021 + 3.1, z * 0.021 + 7.7, 3) - 0.47) * sstep(1, 22, r);
  h += 0.18 * (fbm2(x * 0.16, z * 0.16, 2) - 0.5) * sstep(0.5, 6, r);
  h += 8.5 * Math.exp(-(((x - TREE.x) / 62) ** 2 + ((z - TREE.z) / 30) ** 2));            // 나무가 선 언덕
  h -= 3.5 * sstep(105, 180, -z) * (1 - sstep(260, 420, -z));                              // 언덕 너머의 낮은 땅
  h += 85 * sstep(260, 1000, r) * (0.25 + fbm2(x * 0.0021 + 9, z * 0.0021 + 2, 4));       // 먼 산
  return h;
}

const PETALS = 8;
function flowerGeometry() {
  // aPart: x = 종류(0 줄기, 1 꽃잎, 2 꽃술), y = 꽃잎의 각, z = 길이 쪽 0~1, w = 너비 쪽 -1~1
  const part = [], idx = []; let n = 0;
  for (let i = 0; i <= 3; i++) { part.push(0, 0, i / 3, -1, 0, 0, i / 3, 1); } for (let i = 0; i < 3; i++) { const a = n + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } n += 8;
  for (let k = 0; k < PETALS; k++) {
    const ang = (k / PETALS) * Math.PI * 2;
    for (let i = 0; i <= 3; i++) for (const w of [-1, 0, 1]) part.push(1, ang, i / 3, w);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const a = n + i * 3 + j; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
    n += 12;
  }
  part.push(2, 0, 0, 0); for (let k = 0; k < 8; k++) part.push(2, (k / 8) * Math.PI * 2, 1, 0); for (let k = 0; k < 8; k++) idx.push(n, n + 1 + k, n + 1 + (k + 1) % 8); n += 9;
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 4)); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex(idx);
  return g;
}
const FLOWER_VERT = /* glsl */`
attribute vec4 aPart, aPos, aRnd; attribute vec3 aCol;
uniform float uT, uWind, uFront, uBand; uniform vec3 uGust; uniform vec2 uHome;
varying vec3 vCol; varying float vDist;
${LAND}
void main() {
  vec3 root = aPos.xyz;
  float dist = distance(root, cameraPosition);
  float d = distance(root.xz, uHome);
  float open = smoothstep(0.0, 1.0, (uFront - d) / uBand + (aRnd.x - 0.5) * 0.8);
  float size = aPos.w * (1.0 + dist * 0.030) * (0.66 + 0.34 * open + 0.16 * sin(3.1416 * open));
  float hgt = (0.20 + 0.22 * aRnd.y) * (0.85 + 0.15 * open) * (1.0 + dist * 0.012);
  vec3 toCam = normalize(vec3(cameraPosition.x - root.x, 0.0, cameraPosition.z - root.z) + vec3(1e-4));
  vec3 side = vec3(toCam.z, 0.0, -toCam.x);
  float sway = sin(uT * 1.25 + root.x * 0.33 + root.z * 0.27 + aRnd.w * 2.0) * 0.6 + sin(uT * 2.3 + root.x * 0.9 - root.z * 0.6) * 0.25;
  float gust = uGust.z * exp(-pow((root.x * 0.5 + root.z * 0.866 - uGust.x) / 7.0, 2.0));
  vec2 wind = vec2(0.5, 0.866) * ((0.05 + 0.06 * sway) * uWind + gust * 0.45) * hgt;
  vec3 head = root + vec3(wind.x, hgt, wind.y);
  vec3 up = normalize(vec3(wind.x * 2.0 + (aRnd.z - 0.5) * 0.5, 1.0, wind.y * 2.0 + (aRnd.w - 0.5) * 0.5) * 0.80 + toCam * 0.62);
  vec3 ax = normalize(cross(up, vec3(0.31, 0.2, 0.93))), ay = cross(up, ax);
  vec3 p, c; float shade = 1.0;
  if (aPart.x < 0.5) {            // 줄기
    float t = aPart.z; p = root + vec3(wind.x * t * t, hgt * t, wind.y * t * t) + side * aPart.w * 0.0035 * (1.0 + dist * 0.10);
    c = vec3(0.07, 0.17, 0.04);
  } else if (aPart.x < 1.5) {     // 꽃잎: 봉오리일 때는 위로 모여 있다가 바깥으로 젖혀진다
    float t = aPart.z, a = aPart.y + aRnd.x * 6.0;
    vec3 rad = ax * cos(a) + ay * sin(a), tan2 = -ax * sin(a) + ay * cos(a);
    float tilt = mix(0.30 - 0.34 * t, 1.22 + 0.25 * t, open);
    vec3 along = up * cos(tilt) + rad * sin(tilt);
    float w = sin(3.1416 * pow(t, 0.75)) * mix(0.27, 0.30, open) + 0.02;
    p = head + (along * t * 1.0 + tan2 * aPart.w * w + up * (0.10 * abs(aPart.w) * w * open)) * size;
    vec3 bud = mix(vec3(0.09, 0.22, 0.05), aCol * 0.9, smoothstep(0.25, 0.9, t));
    c = mix(bud, aCol * (0.80 + 0.30 * t), open); shade = 0.78 + 0.22 * t + 0.10 * abs(aPart.w);
  } else {                        // 꽃술
    float a = aPart.y; vec3 rad = ax * cos(a) + ay * sin(a);
    p = head + (rad * aPart.z * 0.26 + up * (0.10 - 0.06 * aPart.z)) * size * open;
    c = mix(vec3(0.75, 0.48, 0.03), vec3(0.30, 0.16, 0.03), step(0.8, aRnd.y)) * (1.0 - 0.3 * aPart.z);
  }
  float sh = cloudShade(root.xz);
  vCol = c * shade * (uSkyL * 1.0 + uSunL * sh * 0.55); vDist = dist;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

export function createField(stage) {
  const { tx, S } = stage;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 6000);
  const camY = height(0, 0) + 1.15;
  const look = { exp: 1.0, bloom: 0.2 };
  const U = skyUniforms(tx); U.uCloudOff.value.set(0.42, 0.63);
  makeSky(scene, U);
  const LU = landUniforms(tx);

  // 땅: 카메라 발밑에서 퍼지는 부채꼴 그물
  const GU = { ...LU, uFront: { value: 0 }, uHome: { value: new THREE.Vector2(0, 0) } };
  {
    const RINGS = 210, SEGS = 200, R0 = 0.5, R1 = 1500, HALF = 1.5;
    const pos = new Float32Array((RINGS + 1) * (SEGS + 1) * 3), idx = [];
    for (let i = 0; i <= RINGS; i++) { const r = R0 * Math.pow(R1 / R0, i / RINGS); for (let j = 0; j <= SEGS; j++) { const a = -HALF + (2 * HALF * j) / SEGS, k = (i * (SEGS + 1) + j) * 3, x = Math.sin(a) * r, z = -Math.cos(a) * r; pos[k] = x; pos[k + 1] = height(x, z); pos[k + 2] = z; } }
    for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEGS; j++) { const a = i * (SEGS + 1) + j, b = a + 1, c = a + SEGS + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const ground = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: GU,
      vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */`
        precision highp float; varying vec3 vP; varying vec3 vN; uniform float uFront; uniform vec2 uHome;
        ${LAND}
        void main() {
          vec3 n = normalize(vN); float dist = distance(vP, cameraPosition), d = distance(vP.xz, uHome);
          vec4 a = texture2D(tNoise, vP.xz * 0.013), b = texture2D(tNoise, vP.xz * 0.11), c = texture2D(tNoise, vP.xz * 0.7);
          vec3 g = mix(vec3(0.060, 0.125, 0.030), vec3(0.150, 0.215, 0.050), a.r * 0.7 + b.b * 0.5);
          g = mix(g, vec3(0.21, 0.22, 0.075), smoothstep(0.55, 0.8, a.b) * 0.55);                   // 마른 풀이 섞인 자리
          g *= 0.72 + 0.5 * c.r;
          g = mix(g, vec3(0.16, 0.25, 0.06) * (0.8 + 0.4 * b.r), smoothstep(25.0, 60.0, dist) * (1.0 - smoothstep(200.0, 420.0, dist)));
          g = mix(g, vec3(0.045, 0.095, 0.040), smoothstep(300.0, 900.0, dist) * smoothstep(0.35, 0.6, a.r));   // 먼 산의 숲
          // 먼 꽃밭: 가까이는 꽃 하나하나가 따로 서 있고, 멀리서는 꽃빛이 풀밭에 점점이 얹힌다
          float on = smoothstep(uFront + 3.0, uFront - 3.0, d) * smoothstep(14.0, 40.0, dist) * (1.0 - smoothstep(170.0, 260.0, d));
          float pat = smoothstep(0.36, 0.62, b.r * 0.6 + a.b * 0.5);
          float dots = smoothstep(0.50, 0.80, texture2D(tNoise, vP.xz * 0.37).a * 0.6 + texture2D(tNoise, vP.xz * 1.9).a * 0.4 + 0.20 * smoothstep(40.0, 120.0, dist));
          float kind = fract(b.b * 3.0 + a.r * 2.0);
          vec3 fc = kind < 0.30 ? vec3(0.80, 0.78, 0.70) : kind < 0.55 ? vec3(0.85, 0.58, 0.08) : kind < 0.78 ? vec3(0.78, 0.22, 0.36) : vec3(0.44, 0.32, 0.78);
          g = mix(g, fc, on * pat * dots * 0.85);
          float sh = cloudShade(vP.xz);
          vec3 col = g * (uSkyL * (0.6 + 0.4 * n.y) + uSunL * sh * max(dot(n, uSunDirL), 0.0));
          gl_FragColor = vec4(airFog(col, dist), 1.0);
        }`,
    }));
    ground.frustumCulled = false; scene.add(ground);
  }

  // 풀: 가까울수록 촘촘하게
  const R = rng(11);
  const NG = stage.quality === 'low' ? 100000 : 170000, gp = new Float32Array(NG * 4);
  for (let i = 0; i < NG; i++) { const a = (R() * 2 - 1) * 1.12, r = 0.55 + 62 * Math.pow(R(), 1.75), x = Math.sin(a) * r, z = -Math.cos(a) * r; gp.set([x, height(x, z), z, 1 + r * 0.022], i * 4); }
  const grass = createGrass(gp, LU, { height: 0.27, width: 0.012, widen: 0.17 }); scene.add(grass.mesh);

  // 꽃: 무리 지어 핀다
  const KINDS = [[0.86, 0.85, 0.78], [0.90, 0.62, 0.05], [0.84, 0.20, 0.36], [0.46, 0.33, 0.82], [0.86, 0.34, 0.07]];
  const NF = 17000, fp = new Float32Array(NF * 4), fr = new Float32Array(NF * 4), fc = new Float32Array(NF * 3);
  for (let i = 0; i < NF;) {
    const a = (R() * 2 - 1) * 1.05, r = 0.9 + 50 * Math.pow(R(), 1.55), x = Math.sin(a) * r, z = -Math.cos(a) * r;
    const patch = fbm2(x * 0.16 + 20, z * 0.16 + 5, 2); if (patch < 0.40 && R() > 0.25) continue;
    const kn = fbm2(x * 0.07 + 50, z * 0.07 + 80, 2), k = KINDS[Math.min(4, Math.floor(((kn * 2.4 + R() * 0.35) % 1) * 5))];
    fp.set([x, height(x, z), z, 0.027 + 0.015 * R()], i * 4); fr.set([R(), R(), R(), R()], i * 4); fc.set([k[0] * (0.85 + 0.3 * R()), k[1] * (0.85 + 0.3 * R()), k[2] * (0.85 + 0.3 * R())], i * 3); i++;
  }
  const FU = { ...LU, uT: { value: 0 }, uWind: { value: 1 }, uGust: grass.uniforms.uGust, uFront: GU.uFront, uBand: { value: 2.4 }, uHome: GU.uHome };
  const fg = flowerGeometry(); fg.instanceCount = NF;
  fg.setAttribute('aPos', new THREE.InstancedBufferAttribute(fp, 4)); fg.setAttribute('aRnd', new THREE.InstancedBufferAttribute(fr, 4)); fg.setAttribute('aCol', new THREE.InstancedBufferAttribute(fc, 3));
  const flowers = new THREE.Mesh(fg, new THREE.ShaderMaterial({ uniforms: FU, side: THREE.DoubleSide, vertexShader: FLOWER_VERT, fragmentShader: `precision highp float; varying vec3 vCol; varying float vDist; ${LAND} void main(){ gl_FragColor = vec4(airFog(vCol, vDist), 1.0); }` }));
  flowers.frustumCulled = false; scene.add(flowers);

  // 멀리 언덕 위의 나무 한 그루. 꽃밭이 닿으면 꽃이 핀다
  const lights = dayLights(scene, U, { sun: 3.0, sky: 1.5 });
  scene.fog = new THREE.FogExp2(0x9fb4d0, 0.0016);
  const tree = new THREE.Group(); tree.position.set(TREE.x, height(TREE.x, TREE.z) - 0.2, TREE.z); scene.add(tree);
  {
    const bark = new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 1 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.62, 4.6, 10, 6), bark); const tp = trunk.geometry.attributes.position;
    for (let i = 0; i < tp.count; i++) { const y = tp.getY(i) + 2.3; tp.setX(i, tp.getX(i) + 0.05 * y * y * 0.3); } trunk.geometry.computeVertexNormals(); trunk.position.y = 2.3; tree.add(trunk);
    for (const [ax, az, len, ry] of [[0.6, 0.0, 3.2, 0.4], [-0.7, 0.3, 2.8, 2.4], [0.2, -0.7, 2.6, 4.3]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.22, len, 7), bark); b.position.set(ax * 1.1 + 0.4, 4.6 + len * 0.3, az * 1.1); b.rotation.set(az * 0.9, ry, -ax * 0.9); tree.add(b); }
    const leaf = new THREE.MeshStandardMaterial({ color: 0x4f7d2a, roughness: 1, vertexColors: true });
    const crown = new THREE.Mesh(clumpGeometry(190, 3.7, 0.80, 4, 0.62), leaf); crown.position.set(0.5, 6.9, 0); tree.add(crown);
    const pink = new THREE.MeshStandardMaterial({ color: 0xf3c3cf, roughness: 1, vertexColors: true });
    const blossom = new THREE.Mesh(clumpGeometry(260, 3.85, 0.52, 9, 0.62), pink); blossom.position.copy(crown.position); tree.add(blossom); tree.userData = { blossom, pink };
  }

  // 나비: 몸통에 날개 두 장이 경첩으로 달려 있다. 꽃 위에서 날아올라 꽃밭 위를 떠다닌다
  const wingShape = (() => { const s = new THREE.Shape(); s.moveTo(0, 0.01); s.bezierCurveTo(0.02, 0.06, 0.10, 0.085, 0.125, 0.06); s.bezierCurveTo(0.135, 0.03, 0.09, 0.005, 0.06, -0.002); s.bezierCurveTo(0.10, -0.02, 0.095, -0.065, 0.055, -0.07); s.bezierCurveTo(0.025, -0.07, 0.005, -0.04, 0, -0.012); return new THREE.ShapeGeometry(s, 10); })();
  { const p = wingShape.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getY(i)) / 0.13, e = 1 - 0.55 * sstep(0.62, 1.0, d); c.push(e, e, e); } wingShape.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); wingShape.rotateX(-Math.PI / 2); }
  const bodyGeo = new THREE.CapsuleGeometry(0.0075, 0.06, 3, 6); bodyGeo.rotateX(Math.PI / 2);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 0.8 });
  const BCOL = [0xf0a02a, 0xf4efe2, 0x7fa8e8, 0xf2d24a, 0xe9805e];
  const flies = [];
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: BCOL[i % 5], roughness: 0.7, side: THREE.DoubleSide, vertexColors: true });
    const wl = new THREE.Group(), wr = new THREE.Group(), ml = new THREE.Mesh(wingShape, mat), mr = new THREE.Mesh(wingShape, mat); mr.scale.x = -1; wl.add(ml); wr.add(mr);
    g.add(new THREE.Mesh(bodyGeo, bodyMat), wl, wr); g.visible = false; g.scale.setScalar(0.5 + 0.2 * R()); scene.add(g);
    const a = (R() * 2 - 1) * 0.55, r = 3.5 + 7 * R();
    flies.push({ g, wl, wr, on: false, t: 0, x0: Math.sin(a) * r, z0: -Math.cos(a) * r, ph: R() * 6.28, rad: 0.8 + 1.6 * R(), spd: 0.35 + 0.3 * R(), top: 0.7 + 1.1 * R(), dir: R() < 0.5 ? -1 : 1 });
  }

  // ── 상태와 규칙
  const lv = makeLevel(S, { period: 1.35, pattern: (ph) => { const f = ph - Math.floor(ph); return f < 0.30 ? sstep(0, 0.30, f) : f < 0.58 ? 1 : f < 0.88 ? 1 - sstep(0.58, 0.88, f) : 0; } });
  const st = Object.assign(lv.st, { grow: 0, front: 0, hold: 0, held: false, gust: -1, flies: 0, tree: 0, treeOn: false, shadeT: 0, cloudT: 0, windT: 0 });
  const rule = { slow: 0.9, fast: 1.6, cycles: 6, hold: 1.2, autoCounts: true };
  const fns = { tree: [], butterfly: [] }, emit = (n) => fns[n].forEach((f) => f(field));
  const FAR = 215, reach = (g) => 2.2 + (FAR - 2.2) * Math.pow(g, 1.75);
  const c0 = new THREE.Vector3();

  function tick(dt) {
    dt = Math.min(dt, 0.1);
    const dv = lv.tick(dt);
    // 느리게 벌렸다 모을수록 꽃밭이 멀리 번진다(빠르게 흔들면 번지지 않는다). 핀 꽃은 지지 않는다
    const slow = 1 - sstep(rule.slow, rule.fast, st.speed);
    if (!st.auto || (rule.autoCounts && st.amp >= 1)) st.grow = clamp01(st.grow + (Math.abs(dv) * slow) / (2 * rule.cycles));
    st.front = Math.max(st.front, reach(st.grow) + (4 + 14 * st.grow) * st.level);
    // 벌린 채 잠시 있으면 나비가 날아오르고 바람이 풀을 쓸고 지나간다
    if (st.level > 0.72 && st.speed < 0.25) { st.hold += dt; if (!st.held && st.hold > rule.hold) { st.held = true; st.gust = 0; const add = S.praise === 0 && S.calm === 1 ? 2 : 4; let n = 0; for (const f of flies) if (!f.on && n < add) { f.on = true; f.t = 0; f.g.visible = true; n++; st.flies++; } emit('butterfly'); } } else if (st.level < 0.5) { st.hold = 0; st.held = false; }
    if (st.gust >= 0) { st.gust += dt / 6.5; if (st.gust > 1) st.gust = -1; }
    if (!st.treeOn && st.grow >= 0.97) { st.treeOn = true; emit('tree'); }
    if (st.treeOn) st.tree = Math.min(1, st.tree + dt / 5);
    st.windT += dt * S.flow; st.shadeT += dt * 0.004 * S.drift; st.cloudT += dt * 0.0007 * S.drift;

    daySky(U, { az: -0.95, el: 0.40, warm: 0.5, gain: S.sunGain, cover: 0.485 }); U.uCloudT.value = st.cloudT;
    LU.uSunDirL.value.copy(U.uSunDir.value); LU.uSunL.value.set(1.55, 1.36, 1.05).multiplyScalar(0.7 + 0.3 * S.sunGain); LU.uSkyL.value.set(0.30, 0.40, 0.58);
    LU.uFogCol.value.copy(U.uHor.value).multiplyScalar(0.62).addScaledVector(U.uMid.value, 0.55); LU.uFogK.value = 0.0011; LU.uShadeT.value = st.shadeT;
    scene.fog.color.setRGB(LU.uFogCol.value.x, LU.uFogCol.value.y, LU.uFogCol.value.z); scene.fog.density = 0.0011;
    lights.set(c0.set(TREE.x, 8, TREE.z), [1, 0.9, 0.72], [0.55, 0.7, 1.0], [0.20, 0.26, 0.10]);
    look.exp = 1.0; look.bloom = S.bloom * 0.7;
    GU.uFront.value = st.front;
    const gs = st.gust < 0 ? 0 : Math.sin(Math.PI * st.gust) * (0.45 + 0.55 * (1 - S.calm));
    grass.uniforms.uT.value = st.windT; grass.uniforms.uWind.value = 0.35 + 0.65 * (1 - S.calm); grass.uniforms.uGust.value.set(-45 + 120 * Math.max(0, st.gust), 0, gs);
    FU.uT.value = st.windT; FU.uWind.value = grass.uniforms.uWind.value;
    const B = tree.userData; B.blossom.scale.setScalar(lerp(0.80, 1.0, sstep(0, 1, st.tree))); B.blossom.visible = st.tree > 0.01; B.pink.color.setRGB(lerp(0.10, 0.90, st.tree), lerp(0.22, 0.55, st.tree), lerp(0.05, 0.62, st.tree));
    // 나비
    const flap = 5.5 + 5.5 * (1 - S.calm);
    for (const f of flies) {
      if (!f.on) continue; f.t += dt;
      const rise = sstep(0, 3.5, f.t), a = f.ph + f.t * f.spd * f.dir, r = f.rad * (0.3 + 0.7 * rise);
      const x = f.x0 + Math.cos(a) * r + 0.5 * Math.sin(f.t * 0.23 + f.ph), z = f.z0 + Math.sin(a) * r * 0.8, y = height(x, z) + 0.32 + f.top * rise + 0.10 * Math.sin(f.t * 2.4 + f.ph) + 0.05 * Math.sin(f.t * flap);
      f.g.position.set(x, y, z); f.g.rotation.set(0.25, -a - (f.dir > 0 ? Math.PI / 2 : -Math.PI / 2) + Math.PI / 2 * (1 - f.dir), 0);
      const w = 0.25 + 0.95 * (0.5 + 0.5 * Math.sin(f.t * flap * 2 + f.ph)); f.wl.rotation.z = w; f.wr.rotation.z = -w;
    }
    // 카메라: 풀밭에 선 아이의 눈높이. 넘어갈 때는 꽃밭 위로 떠올라 앞으로 나아간다
    const sw = S.sway, tr = (field.travel || 0) * S.travel, out = Math.max(0, tr), inn = -Math.min(0, tr);
    camera.position.set(0.012 * sw * Math.sin(st.t * 0.31), camY + 0.008 * sw * Math.sin(st.t * 0.47 + 1) + 7 * out * out + 1.2 * inn * inn, -26 * out * out + 2.4 * inn);
    camera.rotation.set(-0.045 + 0.0016 * sw * Math.sin(st.t * 0.39 + 2) - 0.07 * out - 0.04 * inn, 0.0022 * sw * Math.sin(st.t * 0.23), 0, 'YXZ');
    camera.updateMatrixWorld();
  }

  const field = {
    scene, camera, look, tick, state: st, rule, travel: 0, uniforms: { sky: U, land: LU, ground: GU },
    resize(w, h) { camera.aspect = w / h; camera.fov = camera.aspect >= 1.5 ? 48 : camera.aspect >= 1 ? 56 : 70; camera.updateProjectionMatrix(); },
    get auto() { return st.auto; }, set auto(v) { lv.setAuto(v); },
    setLevel: lv.setLevel, rest: lv.rest,
    get level() { return st.level; },
    get bloom() { return st.grow; }, set bloom(v) { st.grow = clamp01(v); st.front = Math.max(st.front, reach(st.grow)); if (st.grow < 0.97) { st.treeOn = false; st.tree = 0; } },
    get progress() { return st.grow; },
    reset() { st.grow = 0; st.front = 0; st.treeOn = false; st.tree = 0; for (const f of flies) { f.on = false; f.g.visible = false; } st.flies = 0; },
    on(n, fn) { if (fns[n]) fns[n].push(fn); },
    info: () => `field t=${st.t.toFixed(1)} level=${st.level.toFixed(2)} grow=${st.grow.toFixed(3)} front=${st.front.toFixed(1)} flies=${st.flies} tree=${st.tree.toFixed(2)} auto=${st.auto} amp=${st.amp}`,
  };
  return field;
}
