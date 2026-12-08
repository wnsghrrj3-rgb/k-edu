// 골짜기: 큰 바위가 물길을 막고 있다. 두 손으로 밀면 바위가 묵직하게 조금 밀리고(미는 동안만), 비켜나면 막혀 있던 물이 흘러 작은 폭포가 된다.
// 물이 흐르면 아래에 풀이 돋고, 사슴 한 마리가 물을 마시러 온다.
//
//   valley.auto / valley.setLevel(v) / valley.level   민 거리 0(거둠) … 1(끝까지 밂)
//   valley.rest()                                      지금 값 언저리의 작은 숨
//   valley.move                                        바위가 비켜난 정도 0~1(읽고 쓰기). 뒤로 돌아오지 않는다
//   valley.rule { from, seconds }                      v 가 from 을 넘는 만큼만 밀린다. 끝까지 민 채로 seconds 초면 다 비켜난다
//   valley.on('open' | 'deer', fn)
import * as THREE from 'three';
import { clamp01, sstep, lerp, rng, fbm2, skyUniforms, makeSky, daySky, makeLevel, dayLights, rockGeometry, clumpGeometry, paintMaterial } from './common.js?v=2';
import { landUniforms, createGrass } from './grass.js?v=2';
import { SKY } from './shaders.js?v=2';
import { createDeer } from './deer.js?v=2';

const SILL_Z = -7.8;
const cx = (z) => 1.1 * Math.sin(z * 0.11 + 0.4) + 0.5 * Math.sin(z * 0.23);
const floorY = (z) => -0.055 * z + 1.35 * sstep(-6.5, -7.3, z) + 1.6 * sstep(-27, -30, z) + 2.4 * sstep(-48, -53, z);
const SILL_Y = floorY(SILL_Z);
function height(x, z) {
  const c = cx(z), dx = x - c, d = Math.abs(dx);
  let h = floorY(z) + 0.10 * (fbm2(x * 1.1, z * 1.1, 3) - 0.5) + 0.25 * (fbm2(x * 0.3 + 4, z * 0.3, 2) - 0.5);
  // 물길: 턱 아래로는 좁은 도랑, 턱 위로는 물이 고인 웅덩이, 턱에는 바위가 걸터앉은 홈
  if (z > -7.0) h -= 0.34 * (1 - sstep(0.45, 1.25, d + 0.25 * (fbm2(x * 0.9, z * 0.9, 2) - 0.5)));
  const pool = sstep(-27.5, -25.5, z) * sstep(-8.3, -8.9, z);
  if (pool > 0) { const bed = SILL_Y - 0.80 + 0.040 * (-8.6 - z); h = lerp(h, Math.min(h, bed), pool * (1 - sstep(1.9, 3.3, d + 0.5 * (fbm2(x * 0.5, z * 0.5, 2) - 0.5)))); }
  const sill = sstep(-8.9, -8.4, z) * sstep(-6.9, -7.3, z);
  if (sill > 0) h = lerp(h, SILL_Y + 0.12 - 0.50 * (1 - sstep(0.35, 0.80, d)), sill * (1 - sstep(2.6, 4.6, d)));
  if (z < -27.5) h -= 0.30 * (1 - sstep(0.45, 1.3, d));
  // 바위가 비켜나 앉을 오른쪽 턱
  const shelf = sstep(-10.0, -9.0, z) * sstep(-5.8, -6.6, z) * sstep(0.9, 1.6, dx) * (1 - sstep(4.6, 5.8, dx));
  h = lerp(h, SILL_Y + 0.16, shelf * 0.9);
  // 골짜기의 벽: 층층이 올라간다
  const wn = fbm2(x * 0.11 + 9, z * 0.11 + 3, 4), half = 3.3 + 1.6 * (fbm2(z * 0.09, 3.3, 2) - 0.5) + 0.9 * sstep(-2, 5, z);
  let w = 15 * Math.pow(sstep(half, half + 9 + 5 * wn, d), 1.25) + 30 * sstep(10, 55, d) * (0.6 + 0.8 * wn);
  w += 2.2 * (fbm2(x * 0.33, z * 0.33 + 7, 3) - 0.5) * sstep(half, half + 3, d);
  const step = 1.9, wq = Math.floor(w / step) * step, fr = (w - wq) / step; w = lerp(w, wq + step * sstep(0.25, 0.75, fr), 0.38);
  h += w;
  h += 70 * sstep(-70, -160, z) * (0.4 + 0.6 * fbm2(x * 0.02, z * 0.02, 3));     // 골짜기 끝의 먼 산
  return h;
}
const GL_CX = 'float vcx(float z) { return 1.1 * sin(z * 0.11 + 0.4) + 0.5 * sin(z * 0.23); }\n';

export function createValley(stage) {
  const { tx, S } = stage;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 3000);
  const CAM = { x: cx(3.4) - 0.9, z: 3.4 }, camY = height(CAM.x, CAM.z) + 1.15;
  const look = { exp: 1.0, bloom: 0.2 };
  const U = skyUniforms(tx); U.uCloudOff.value.set(0.15, 0.55); makeSky(scene, U);
  const LU = landUniforms(tx);
  const lights = dayLights(scene, U, { sun: 3.0, sky: 1.15, shadow: { r: 26, far: 160, dist: 70, bias: -0.0008, normalBias: 0.06 }, shadowSize: stage.Q.shadow });
  scene.fog = new THREE.FogExp2(0x9fb4d0, 0.004);
  const R = rng(31);

  // ── 땅: 물길 가까이가 촘촘한 그물
  const TU = { tNoise: { value: tx.noise }, uFlow: { value: 0 }, uFront: { value: -99 }, uGreen: { value: 0 }, uSillY: { value: SILL_Y } };
  {
    const NX = 320, NZ = 320, pos = new Float32Array((NX + 1) * (NZ + 1) * 3), idx = [];
    for (let j = 0; j <= NZ; j++) { const v = j / NZ, z = 9 - 20 * v - 230 * Math.pow(v, 2.6); for (let i = 0; i <= NX; i++) { const u = (i / NX) * 2 - 1, x = cx(z) + Math.sign(u) * (16 * Math.abs(u) + 62 * Math.pow(Math.abs(u), 3.2)), k = (j * (NX + 1) + i) * 3; pos[k] = x; pos[k + 1] = height(x, z); pos[k + 2] = z; } }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const mat = paintMaterial(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), TU, GL_CX + 'uniform sampler2D tNoise; uniform float uFlow, uFront, uGreen, uSillY;', /* glsl */`
      vec3 n = normalize(vWn); float flat1 = smoothstep(0.62, 0.92, n.y);
      float d = abs(vWp.x - vcx(vWp.z));
      // 무늬는 서로 다른 각도 · 크기로 겹쳐 되풀이가 보이지 않게 하고, 멀어지면 잔 무늬를 지운다
      float dist = distance(vWp, cameraPosition), nearK = exp(-dist * 0.07), midK = exp(-dist * 0.022);
      vec2 r1 = vec2(vWp.x * 0.829 - vWp.z * 0.559, vWp.x * 0.559 + vWp.z * 0.829), r2 = vec2(vWp.x * 0.391 + vWp.z * 0.920, -vWp.x * 0.920 + vWp.z * 0.391);
      vec4 na = texture2D(tNoise, vWp.xz * 0.045), nb = texture2D(tNoise, r1 * 0.137), nc = texture2D(tNoise, vec2(vWp.x + vWp.z, vWp.y * 1.7) * 0.11);
      vec4 nd = mix(vec4(0.5), 0.5 * (texture2D(tNoise, r2 * 0.71) + texture2D(tNoise, r1 * 0.43 + 0.37)), midK);
      vec4 ns = mix(vec4(0.5, 0.0, 0.5, 0.5), texture2D(tNoise, vec2(vWp.x * 0.62 + vWp.z * 0.78, vWp.y * 2.1) * 0.19), midK);
      vec4 nf = mix(vec4(0.5), 0.5 * (texture2D(tNoise, r1 * 2.3) + texture2D(tNoise, r2 * 1.47 + 0.61)), nearK);
      vec4 ng = mix(vec4(0.5, 0.0, 0.5, 0.5), texture2D(tNoise, r2 * 4.9), exp(-dist * 0.16));
      // 바위: 켜켜이 쌓인 결
      float band = mix(0.5, smoothstep(0.05, 0.95, sin(vWp.y * 2.3 + nc.r * 7.0 + na.b * 5.0) * 0.5 + 0.5), 0.35 + 0.65 * midK);
      vec3 rock = mix(vec3(0.165, 0.150, 0.132), vec3(0.275, 0.250, 0.215), band * 0.45 + nc.b * 0.35 + nb.r * 0.2);
      rock = mix(rock, vec3(0.30, 0.225, 0.155), smoothstep(0.40, 0.85, na.r) * 0.40);
      rock *= mix(0.72 + 0.55 * ns.b, 0.80 + 0.40 * nd.r, flat1) * (0.85 + 0.30 * nb.b);
      rock *= 1.0 - 0.45 * smoothstep(0.55, 0.75, ns.g) * (1.0 - flat1);          // 갈라진 금
      rock *= 1.0 - 0.22 * smoothstep(0.30, 0.0, band) * (1.0 - flat1);             // 층 사이의 그늘진 틈
      // 바닥의 자갈과 흙
      float peb = clamp(0.5 + (nf.r - 0.5) * 0.9 + (ng.b - 0.5) * 1.3 + (ng.a - 0.5) * 0.35 * exp(-dist * 0.3), 0.0, 1.0);
      vec3 gravel = mix(vec3(0.105, 0.097, 0.088), vec3(0.235, 0.215, 0.188), peb) * (0.82 + 0.36 * nd.b) * (1.0 - 0.45 * smoothstep(0.35, 0.8, ng.g));
      vec3 soil = mix(vec3(0.135, 0.105, 0.072), vec3(0.215, 0.175, 0.120), nb.r) * (0.75 + 0.5 * nf.b);
      float bedK = 1.0 - smoothstep(1.0, 2.6, d);
      vec3 floorC = mix(soil, gravel, max(bedK, smoothstep(0.35, 0.75, nb.b)));
      col = mix(rock, floorC, flat1 * (1.0 - smoothstep(4.0, 9.0, d)));
      // 벽 위 · 층 위의 풀과 이끼
      float high = smoothstep(4.5, 8.0, d);
      col = mix(col, mix(vec3(0.060, 0.115, 0.030), vec3(0.130, 0.185, 0.050), nb.r) * (0.7 + 0.6 * nd.r), flat1 * high * smoothstep(0.30, 0.55, na.b + 0.25 * flat1));
      col = mix(col, vec3(0.085, 0.120, 0.045), (1.0 - flat1) * smoothstep(0.50, 0.85, nc.r) * 0.45);       // 벽에 붙은 이끼
      // 물이 닿은 곳은 짙다: 웅덩이 가장자리, 그리고 물이 흘러 내려온 도랑
      float wetPool = (1.0 - smoothstep(uSillY - 0.02, uSillY + 0.18, vWp.y)) * step(vWp.z, -8.3) * step(-27.5, vWp.z);
      float wetBed = uFlow * smoothstep(uFront + 0.6, uFront - 0.6, vWp.z) * (1.0 - smoothstep(0.75, 1.45, d)) * step(-7.4, vWp.z);
      float seep = (1.0 - uFlow) * (1.0 - smoothstep(0.25, 0.75, d + 0.3 * (nb.r - 0.5))) * smoothstep(-6.2, -6.9, vWp.z) * step(-7.6, vWp.z);       // 막힌 물이 바위 밑으로 배어 나온 자국
      col *= 1.0 - 0.50 * max(max(wetPool, wetBed), seep * 0.8);
      // 물이 흐른 뒤 돋는 풀빛
      float gz = uGreen * (1.0 - smoothstep(3.6, 5.6, d)) * smoothstep(0.8, 1.5, d) * step(-7.0, vWp.z) * flat1;
      col = mix(col, mix(vec3(0.055, 0.110, 0.028), vec3(0.120, 0.180, 0.045), nb.r), gz * smoothstep(0.25, 0.6, nb.b + 0.35 * uGreen));
    `, { key: 'valley-ground' });
    const ground = new THREE.Mesh(g, mat); ground.castShadow = true; ground.receiveShadow = true; ground.frustumCulled = false; scene.add(ground);
  }

  // ── 큰 바위와 잔돌
  const rockMat = (key) => paintMaterial(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 }), { tNoise: { value: tx.noise } }, 'uniform sampler2D tNoise;', /* glsl */`
      vec3 n = normalize(vWn); vec4 a = texture2D(tNoise, vWp.xy * 0.11 + vWp.z * 0.07), b = texture2D(tNoise, vWp.zy * 0.37 + vWp.x * 0.29);
      col = mix(vec3(0.19, 0.175, 0.16), vec3(0.40, 0.37, 0.33), a.r * 0.6 + b.b * 0.4) * (0.72 + 0.5 * b.r);
      col = mix(col, vec3(0.30, 0.22, 0.15), smoothstep(0.55, 0.8, a.b) * 0.4);
      col = mix(col, vec3(0.075, 0.115, 0.040) * (0.7 + 0.6 * b.r), smoothstep(0.35, 0.85, n.y) * smoothstep(0.38, 0.62, a.g + a.r * 0.5) * 0.85);   // 위쪽의 이끼
    `, { key });
  const boulder = new THREE.Mesh(rockGeometry(1.28, 5, 7, 0.26, [1.12, 0.88, 1.0]), rockMat('boulder')); boulder.castShadow = true; boulder.receiveShadow = true; scene.add(boulder);
  const B0 = new THREE.Vector3(cx(SILL_Z) + 0.05, SILL_Y - 0.38 + 0.98, SILL_Z + 0.05), B1 = new THREE.Vector3(cx(SILL_Z) + 3.25, SILL_Y + 0.16 + 1.02, SILL_Z - 0.35);
  {
    const geos = [rockGeometry(1, 3, 11, 0.3, [1.2, 0.7, 1]), rockGeometry(1, 3, 23, 0.34, [1, 0.8, 1.3]), rockGeometry(1, 3, 37, 0.28, [0.9, 0.9, 1.1])], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    geos.forEach((geo, gi) => {
      const N = 46, im = new THREE.InstancedMesh(geo, rockMat('stone'), N);
      for (let i = 0; i < N; i++) {
        const z = 8 - 42 * R(), side = R() < 0.5 ? -1 : 1, d = R() < 0.45 ? 0.7 + 0.9 * R() : 1.6 + 3.4 * R(), x = cx(z) + side * d, s = (d < 1.6 ? 0.10 + 0.16 * R() : 0.14 + 0.5 * R() * R());
        if (Math.abs(z - SILL_Z) < 2.2 && Math.abs(x - cx(z)) < 5) { v.set(40 + i, -20, 0); } else v.set(x, height(x, z) + s * 0.18, z);
        e.set(R() * 6, R() * 6, R() * 6); q.setFromEuler(e); sc.setScalar(s); m4.compose(v, q, sc); im.setMatrixAt(i, m4);
      }
      im.castShadow = true; im.receiveShadow = true; scene.add(im);
    });
  }
  // 벽 위의 덤불
  {
    const leaf = new THREE.MeshStandardMaterial({ color: 0x5d8a35, roughness: 1, vertexColors: true }), geo = clumpGeometry(34, 1.15, 0.42, 5, 0.6), N = 240, im = new THREE.InstancedMesh(geo, leaf, N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
    let i = 0, guard = 0;
    while (i < N && guard++ < 20000) {
      const z = -3 - 80 * R(), x = cx(z) + (R() < 0.5 ? -1 : 1) * (9 + 30 * R()), h = height(x, z), sl = Math.abs(height(x + 0.6, z) - h) + Math.abs(height(x, z + 0.6) - h);
      if (sl > 0.5 || h - floorY(z) < 2.5) continue;
      const s = 0.6 + 0.9 * R(); v.set(x, h + 0.35 * s, z); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * 6.28); sc.set(s, s * (0.8 + 0.5 * R()), s); m4.compose(v, q, sc); im.setMatrixAt(i, m4); im.setColorAt(i, col.setRGB(0.75 + 0.5 * R(), 0.8 + 0.4 * R(), 0.6 + 0.5 * R())); i++;
    }
    im.count = i; im.castShadow = true; im.receiveShadow = true; scene.add(im);
  }

  // ── 물: 웅덩이, 폭포, 아래로 흐르는 물줄기
  const WU = { ...U, uT: { value: 0 }, uFlow: { value: 0 }, uFront: { value: -99 }, uFall: { value: 0 }, uSunW: { value: new THREE.Vector3(1, 1, 1) }, uShade: { value: 0.55 }, uFogW: { value: new THREE.Vector3() } };
  const WATER_VERT = 'varying vec3 vP; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
  const WATER_PARS = `precision highp float; varying vec3 vP; varying vec2 vUv; uniform float uT, uFlow, uFront, uFall, uShade; uniform vec3 uSunW, uFogW; uniform sampler2D tRipple;\n${SKY}\n${GL_CX}`;
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(16, 22, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: WU, transparent: true, depthWrite: false, vertexShader: WATER_VERT,
    fragmentShader: WATER_PARS + /* glsl */`
      void main() {
        vec3 V = normalize(cameraPosition - vP);
        vec2 r = (texture2D(tRipple, vP.xz * 0.21 + vec2(0.010, 0.016) * uT).rg - 0.5) + (texture2D(tRipple, vP.xz * 0.63 + vec2(-0.02, 0.03) * uT + 0.4).rg - 0.5) * 0.6;
        // 물이 빠져나가기 시작하면 턱의 홈 쪽으로 끌리는 물결이 생긴다
        float pull = uFlow * smoothstep(7.0, 0.5, distance(vP.xz, vec2(vcx(-8.4), -8.4)));
        r += (texture2D(tRipple, vP.xz * vec2(0.5, 0.25) + vec2(0.0, -0.22) * uT).rg - 0.5) * 1.2 * pull;
        vec3 N = normalize(vec3(-r.x * 0.16, 1.0, -r.y * 0.16));
        float ndv = max(dot(N, V), 0.02), F = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
        vec3 R = reflect(-V, N); R.y = abs(R.y);
        // 골짜기의 물: 위쪽은 하늘을, 옆쪽은 그늘진 벽을 비춘다
        vec3 refl = mix(vec3(0.060, 0.058, 0.050), skyReflect(normalize(R)), smoothstep(0.30, 0.75, R.y)) * mix(uShade, 1.0, smoothstep(0.3, 0.8, R.y));
        vec3 body = vec3(0.020, 0.062, 0.050) * (0.6 + 0.4 * uShade);
        vec3 c = mix(body, refl, F);
        float f = 1.0 - exp(-distance(vP, cameraPosition) * 0.004); c = mix(c, uFogW, f);
        gl_FragColor = vec4(c, 0.90);
      }`,
  }));
  pool.position.set(cx(-17), SILL_Y - 0.06, -18.5); pool.renderOrder = 2; scene.add(pool);
  // 폭포: 홈에서 떨어지는 물의 얇은 판. 위에서부터 내려오며 생긴다
  const FALL = { x: cx(-7.2), y: SILL_Y - 0.36, z: -7.15, drop: SILL_Y - 0.36 - (floorY(-6.2) - 0.30), out: 0.85 };
  const fall = (() => {
    const NV = 18, NU = 6, pos = [], uv = [], idx = [];
    for (let j = 0; j <= NV; j++) { const v = j / NV, t = Math.pow(v, 0.62); for (let i = 0; i <= NU; i++) { const u = i / NU - 0.5; pos.push(FALL.x + u * (0.62 + 0.22 * v), FALL.y - FALL.drop * t * t - 0.04 * (1 - 4 * u * u) * (1 - v) + 0.04, FALL.z + FALL.out * t + 0.07 * (1 - 4 * u * u)); uv.push(u + 0.5, v); } }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    return new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: WU, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: WATER_VERT,
      fragmentShader: WATER_PARS + /* glsl */`
        void main() {
          float v = vUv.y, u = vUv.x;
          if (v > uFall) discard;
          float n1 = texture2D(tNoise, vec2(u * 0.55, v * 0.20 - uT * 0.42)).r, n2 = texture2D(tNoise, vec2(u * 1.7 + 0.3, v * 0.45 - uT * 0.75)).b;
          float streak = smoothstep(0.30, 0.75, n1 * 0.6 + n2 * 0.5);
          float edge = smoothstep(0.0, 0.16, u) * smoothstep(1.0, 0.84, u);
          float a = edge * (0.55 + 0.45 * streak) * smoothstep(uFall, uFall - 0.12, v) * (0.35 + 0.65 * uFlow);
          vec3 c = mix(vec3(0.20, 0.34, 0.34), vec3(0.92, 0.96, 0.98), streak * (0.45 + 0.55 * v)) * (uSunW * 0.55 + uHor * 0.35);
          gl_FragColor = vec4(c, a * 0.93);
        }`,
    }));
  })(); fall.renderOrder = 4; scene.add(fall);
  // 물줄기: 도랑을 따라 흘러 내려온다(앞머리가 아래로 나아간다)
  const stream = (() => {
    const NV = 90, NU = 4, pos = [], uv = [], idx = [];
    for (let j = 0; j <= NV; j++) { const v = j / NV, z = -6.75 + 16.5 * v; for (let i = 0; i <= NU; i++) { const u = i / NU - 0.5; pos.push(cx(z) + u * 2.6, floorY(z) - 0.215, z); uv.push(u + 0.5, v); } }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    return new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: WU, transparent: true, depthWrite: false, vertexShader: WATER_VERT,
      fragmentShader: WATER_PARS + /* glsl */`
        void main() {
          float head = smoothstep(uFront + 0.1, uFront - 1.2, vP.z);
          if (head <= 0.0) discard;
          vec3 V = normalize(cameraPosition - vP);
          vec2 q = vec2(vP.x - vcx(vP.z), vP.z);
          vec2 r = (texture2D(tRipple, q * vec2(0.9, 0.35) + vec2(0.0, -0.55) * uT).rg - 0.5) + (texture2D(tRipple, q * vec2(1.9, 0.8) + vec2(0.1, -0.9) * uT).rg - 0.5) * 0.6;
          vec3 N = normalize(vec3(-r.x * 0.30, 1.0, -r.y * 0.30));
          float ndv = max(dot(N, V), 0.02), F = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
          vec3 R = reflect(-V, N); R.y = abs(R.y);
          vec3 refl = mix(vec3(0.060, 0.058, 0.050), skyReflect(normalize(R)), smoothstep(0.30, 0.75, R.y)) * mix(uShade, 1.0, smoothstep(0.3, 0.8, R.y));
          float lace = texture2D(tNoise, q * vec2(0.5, 0.16) + vec2(0.0, -0.20) * uT).g;
          float under = smoothstep(2.4, 0.2, length(vec2(q.x * 1.6, vP.z + 6.25)));                         // 폭포 아래의 흰 물
          float streaks = smoothstep(0.55, 0.85, texture2D(tNoise, q * vec2(1.3, 0.10) + vec2(0.0, -0.16) * uT).r);
          float foam = clamp(lace * (0.9 * under) + under * 0.6 + streaks * 0.07 + smoothstep(uFront - 0.9, uFront, vP.z) * 0.6, 0.0, 1.0);
          vec3 c = mix(vec3(0.022, 0.055, 0.046), refl, clamp(F * 1.5 + 0.06, 0.0, 1.0));
          c = mix(c, vec3(0.80, 0.86, 0.88) * (uSunW * 0.45 + uHor * 0.40) , foam * 0.85);
          float side = smoothstep(0.0, 0.10, vUv.x) * smoothstep(1.0, 0.90, vUv.x) * smoothstep(0.0, 0.03, vUv.y);
          float a = head * side * (0.72 + 0.25 * F + 0.3 * foam) * uFlow;
          gl_FragColor = vec4(c, clamp(a, 0.0, 0.94));
        }`,
    }));
  })(); stream.renderOrder = 3; scene.add(stream);
  // 폭포 아래의 물안개
  const NM = 90, mp = new Float32Array(NM * 3), ma = new Float32Array(NM), mist = [];
  for (let i = 0; i < NM; i++) mist.push({ t: R() * 3, life: 2.2 + R() * 2.2, x: (R() - 0.5) * 0.9, z: R() * 0.5, vx: (R() - 0.5) * 0.3, vy: 0.25 + 0.45 * R(), vz: 0.15 + 0.3 * R() });
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('aAlpha', new THREE.BufferAttribute(ma, 1));
  const mm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uCol: { value: new THREE.Color(1, 1, 1) }, uPx: { value: 800 } },
    vertexShader: 'attribute float aAlpha; varying float vA; uniform float uPx; void main(){ vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * 0.42 / -mv.z; }',
    fragmentShader: 'varying float vA; uniform vec3 uCol; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.0, d); gl_FragColor = vec4(uCol, a * a * vA * 0.10); }',
  });
  const mistPts = new THREE.Points(mg, mm); mistPts.frustumCulled = false; mistPts.renderOrder = 5; scene.add(mistPts);

  // ── 물이 흐른 뒤 돋는 풀, 사슴
  const NGr = 38000, gp = new Float32Array(NGr * 4);
  for (let i = 0; i < NGr;) { const z = -6.6 + 15 * R(), side = R() < 0.5 ? -1 : 1, d = 1.15 + 3.9 * Math.pow(R(), 1.4), x = cx(z) + side * d, h = height(x, z); if (Math.abs(height(x + 0.3, z) - h) > 0.22) continue; gp.set([x, h, z, 0.55 + 0.6 * R() * (1 - d / 6)], i * 4); i++; }
  const grass = createGrass(gp, LU, { height: 0.26, width: 0.014, widen: 0.10, root: [0.022, 0.055, 0.014], tip: [0.12, 0.215, 0.05] }); scene.add(grass.mesh);
  const deer = createDeer(); deer.root.visible = false; scene.add(deer.root);
  const DEER = { from: new THREE.Vector3(cx(-5.6) + 8.6, 0, -9.2), to: new THREE.Vector3(cx(-4.6) + 1.42, 0, -4.6) };

  // ── 상태와 규칙
  const lv = makeLevel(S, { period: 1.0, pattern: (ph) => { const f = ph - Math.floor(ph); return f < 0.26 ? sstep(0, 0.26, f) : f < 0.62 ? 1 : f < 0.82 ? 1 - sstep(0.62, 0.82, f) : 0; } });
  const st = Object.assign(lv.st, { move: 0, open: false, openT: 0, flow: 0, front: -99, fallK: 0, green: 0, deerOn: false, deerT: 0, deerWalk: 0, drink: 0, cloudT: 0, waterT: 0, push: 0 });
  const rule = { from: 0.15, seconds: 14 };
  const fns = { open: [], deer: [] }, emit = (n) => fns[n].forEach((f) => f(valley));
  const c0 = new THREE.Vector3(), q0 = new THREE.Quaternion(), ax = new THREE.Vector3(0.12, 0.05, -1).normalize();

  function tick(dt) {
    dt = Math.min(dt, 0.1); lv.tick(dt);
    // 미는 동안만 바위가 움직인다. 손을 거두면 그 자리에 선다(뒤로 굴러오지 않는다)
    const push = (st.auto && st.amp < 1) ? 0 : clamp01((st.level - rule.from) / (1 - rule.from));       // 작은 숨으로 쉬는 동안에는 밀리지 않는다
    st.push += (push - st.push) * (1 - Math.exp(-dt / 0.35));          // 묵직하게: 힘이 천천히 실린다
    if (st.move < 1) st.move = Math.min(1, st.move + (st.push * dt) / rule.seconds);
    if (!st.open && st.move >= 1) { st.open = true; st.openT = 0; emit('open'); }
    if (st.open) {
      st.openT += dt; const T = st.openT;
      st.fallK = sstep(0.2, 1.9, T); st.flow = sstep(0.2, 5.0, T); st.front = -6.9 + 17.5 * sstep(1.3, 8.5, T); st.green = sstep(6.0, 17.0, T);
      if (!st.deerOn && T > 10.0) { st.deerOn = true; st.deerT = 0; deer.root.visible = true; emit('deer'); }
    }
    st.waterT += dt * (0.6 + 0.4 * S.flow); st.cloudT += dt * 0.0007 * S.drift;

    daySky(U, { az: -1.05, el: 0.80, warm: 0, gain: S.sunGain, cover: 0.52 }); U.uCloudT.value = st.cloudT;
    const sunK = 0.72 + 0.28 * S.sunGain;
    lights.set(c0.set(cx(-8) + 0.5, 2.5, -9), [1.0 * sunK, 0.96 * sunK, 0.86 * sunK], [0.50, 0.66, 1.0], [0.26, 0.23, 0.18]);
    LU.uSunDirL.value.copy(U.uSunDir.value); LU.uSunL.value.set(0.9, 0.85, 0.72); LU.uSkyL.value.set(0.26, 0.33, 0.44); LU.uFogCol.value.copy(U.uHor.value).multiplyScalar(0.6).addScaledVector(U.uMid.value, 0.5); LU.uFogK.value = 0.004; LU.uShadeT.value = 9;
    scene.fog.color.setRGB(LU.uFogCol.value.x, LU.uFogCol.value.y, LU.uFogCol.value.z);
    look.exp = 1.0; look.bloom = S.bloom * 0.6;
    // 바위: 옆 턱으로 굴러 올라간다
    const m = st.move, e = m * m * (3 - 2 * m);
    boulder.position.lerpVectors(B0, B1, e); boulder.position.y += 0.20 * Math.sin(Math.PI * e) + 0.012 * st.push * Math.sin(st.t * 1.3) * (m < 1 ? 1 : 0);
    boulder.quaternion.setFromAxisAngle(ax, -2.35 * e).multiply(q0.setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.5));
    // 물
    TU.uFlow.value = st.flow; TU.uFront.value = st.front; TU.uGreen.value = st.green;
    WU.uT.value = st.waterT; WU.uFlow.value = st.flow; WU.uFront.value = st.front; WU.uFall.value = st.fallK; WU.uSunW.value.set(1.5 * sunK, 1.45 * sunK, 1.3 * sunK); WU.uFogW.value.copy(LU.uFogCol.value);
    pool.position.y = SILL_Y - 0.06 - 0.20 * st.flow; fall.visible = st.fallK > 0; stream.visible = st.flow > 0;
    const mk = st.flow * sstep(1.2, 3.0, st.openT) * (0.45 + 0.55 * (1 - S.calm));
    for (let i = 0; i < NM; i++) {
      const p = mist[i]; p.t += dt * (0.5 + 0.5 * S.flow); if (p.t > p.life) { p.t -= p.life; }
      const k = p.t / p.life; mp[i * 3] = FALL.x + p.x + p.vx * p.t; mp[i * 3 + 1] = FALL.y - FALL.drop + 0.1 + p.vy * p.t * (1 - 0.3 * k); mp[i * 3 + 2] = FALL.z + FALL.out + p.z + p.vz * p.t;
      ma[i] = Math.sin(Math.PI * k) * mk;
    }
    mg.attributes.position.needsUpdate = true; mg.attributes.aAlpha.needsUpdate = true; mistPts.visible = mk > 0.001; mm.uniforms.uCol.value.setRGB(0.9 * sunK, 0.93 * sunK, 0.95 * sunK);
    grass.uniforms.uGrow.value = st.green; grass.mesh.visible = st.green > 0.001; grass.uniforms.uT.value = st.waterT; grass.uniforms.uWind.value = 0.25 + 0.45 * (1 - S.calm);
    // 사슴: 오른쪽 기슭에서 걸어와 물가에 서고, 고개를 숙여 물을 마신다
    if (st.deerOn) {
      st.deerT += dt * (0.75 + 0.25 * S.flow);
      const dist = DEER.from.distanceTo(DEER.to), speed = 0.80, walkT = dist / speed, k = clamp01(st.deerT / walkT), ke = k < 0.9 ? k : 0.9 + 0.1 * (1 - Math.pow(1 - (k - 0.9) / 0.1, 2));
      const go = k < 1 ? sstep(0, 0.06, k) * (1 - sstep(0.93, 1.0, k)) : 0;
      st.deerWalk += dt * (0.75 + 0.25 * S.flow) * speed * go / deer.STRIDE;
      const x = lerp(DEER.from.x, DEER.to.x, ke), z = lerp(DEER.from.z, DEER.to.z, ke) + 0.7 * Math.sin(Math.PI * ke);
      const hd = Math.atan2(-(DEER.to.z - DEER.from.z + 0.7 * Math.PI * Math.cos(Math.PI * ke)), DEER.to.x - DEER.from.x);
      deer.root.position.set(x, height(x, z) - 0.01, z); deer.root.rotation.y = hd + 0.25 * sstep(0.8, 1.0, k);
      const after = st.deerT - walkT;
      // 마시다가 가끔 고개를 든다
      const cyc = after > 1 ? (after - 1) % 13 : -1; st.drink = cyc < 0 ? 0 : sstep(0, 1.8, cyc) * (1 - sstep(8.5, 10.2, cyc));
      deer.pose(st.deerWalk, go, st.drink, st.t, S.calm);
    }
    // 카메라: 물길 옆에 선 아이의 눈높이. 넘어갈 때는 물길을 따라 위로 오른다
    const sw = S.sway, tr = (valley.travel || 0) * S.travel, out = Math.max(0, tr), inn = -Math.min(0, tr);
    camera.position.set(CAM.x + 0.012 * sw * Math.sin(st.t * 0.31), camY + 0.008 * sw * Math.sin(st.t * 0.47 + 1) + 9 * out * out + 1.0 * inn * inn, CAM.z - 5 * out * out + 2.2 * inn);
    camera.rotation.set(0.035 + 0.0016 * sw * Math.sin(st.t * 0.39 + 2) + 0.22 * out + 0.03 * inn, 0.04 + 0.0022 * sw * Math.sin(st.t * 0.23), 0, 'YXZ');
    camera.updateMatrixWorld();
  }

  const valley = {
    scene, camera, look, tick, state: st, rule, travel: 0, deer, uniforms: { sky: U, water: WU, ground: TU },
    resize(w, h) { camera.aspect = w / h; camera.fov = camera.aspect >= 1.5 ? 48 : camera.aspect >= 1 ? 56 : 70; camera.updateProjectionMatrix(); mm.uniforms.uPx.value = h / (2 * Math.tan((camera.fov * Math.PI) / 360)); },
    get auto() { return st.auto; }, set auto(v) { lv.setAuto(v); },
    setLevel: lv.setLevel, rest: lv.rest,
    get level() { return st.level; },
    get move() { return st.move; }, set move(v) { st.move = clamp01(v); if (st.move < 1) { st.open = false; st.openT = 0; st.flow = 0; st.fallK = 0; st.front = -99; st.green = 0; st.deerOn = false; st.drink = 0; deer.root.visible = false; } },
    get progress() { return st.move; },
    skip(sec) { if (st.open) st.openT += sec; },
    on(n, fn) { if (fns[n]) fns[n].push(fn); },
    info: () => `valley t=${st.t.toFixed(1)} level=${st.level.toFixed(2)} move=${st.move.toFixed(3)} open=${st.open} openT=${st.openT.toFixed(1)} flow=${st.flow.toFixed(2)} green=${st.green.toFixed(2)} deer=${st.deerOn} drink=${st.drink.toFixed(2)} auto=${st.auto} amp=${st.amp}`,
  };
  return valley;
}
