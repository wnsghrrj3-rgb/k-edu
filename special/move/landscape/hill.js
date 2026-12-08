// 언덕: 맑은 낮, 풀 언덕 위에 열기구가 놓여 있다. 온몸을 크게 움직이면 열기구가 떠오르고(움직이는 동안만), 멈추면 아주 천천히 내려온다.
// 오를수록 세상이 넓게 보인다: 바다, 들판(피운 꽃밭), 골짜기(흘려보낸 물). 높이 오르면 구름 위로 올라가 햇빛이 든다.
//
//   hill.auto / hill.setLevel(v) / hill.level   몸의 값 0~1. 이 풍경은 값이 얼마나 크게 · 빠르게 바뀌는지(움직임의 세기)를 본다
//   hill.rest()                                  지금 값 언저리의 작은 숨(세기가 작아 열기구는 오르지 않는다)
//   hill.alt                                     열기구의 높이 0(땅) … 1(구름 위). 읽고 쓰기
//   hill.rule { from, full, rise, sink }         값이 바뀌는 빠르기가 from 을 넘으면 오르기 시작, full 이면 rise 초에 끝까지. 멈추면 sink 초에 걸쳐 내려온다
//   hill.world { bloom, flow }                   저 아래 들판의 꽃밭과 골짜기의 물(0~1). 들판 · 골짜기가 이미 있으면 그 값을 따른다
//   hill.on('above', fn)                         구름 위로 올라섰을 때
import * as THREE from 'three';
import { clamp01, sstep, lerp, rng, fbm2, skyUniforms, makeSky, daySky, makeLevel, dayLights, rockGeometry, clumpGeometry } from './common.js?v=2';
import { LAND, landUniforms, createGrass } from './grass.js?v=2';
import { SKY } from './shaders.js?v=2';

const H = 150, CLOUD = 138;                                   // 오르는 높이(m), 구름 층의 높이(바다에서부터)
const MEADOW = { x: -235, z: -200, r: 175 }, HOME = { x: -120, z: -95 };
const rz = (t) => -470 + 150 * t + 30 * Math.sin(t * 6);       // 물길의 가운데 줄. t 0(바다) … 1(바위가 막고 있던 곳)
const riverT = (x) => (x - 50) / 440;
function height(x, z) {
  const r = Math.hypot(x, z);
  let h = 9 + 8 * (fbm2(x * 0.0045 + 2.2, z * 0.0045 + 5.1, 4) - 0.45) + 1.2 * (fbm2(x * 0.03, z * 0.03, 2) - 0.5);
  // 들판: 넓고 평평한 풀밭
  const md = Math.hypot(x - MEADOW.x, z - MEADOW.z), mk = 1 - sstep(MEADOW.r * 0.75, MEADOW.r * 1.25, md);
  h = lerp(h, 8.5 + 1.2 * (fbm2(x * 0.012, z * 0.012, 2) - 0.5), mk);
  // 산: 오른쪽과 뒤쪽
  const mw = Math.max(sstep(250, 800, x * 0.85 - z * 0.22 + 110 * (fbm2(x * 0.003, z * 0.003, 2) - 0.5)), sstep(330, 900, z), 0.8 * sstep(800, 1600, -x + z * 0.3));
  h += mw * (70 + 300 * fbm2(x * 0.0021 + 7, z * 0.0021 + 1, 5));
  // 골짜기: 산에서 바다까지 물길이 파 놓은 길
  const t = riverT(x), dR = Math.abs(z - rz(Math.min(t, 1.5)));
  if (t > -0.25 && t < 1.6) { const bed = 1.2 + 46 * Math.pow(clamp01(t), 2.2) + 60 * sstep(1.12, 1.6, t), k = (1 - sstep(7, 60 + 110 * mw, dR)) * sstep(1.6, 1.3, t); h = lerp(h, Math.min(h, bed + 0.02 * dR), k); }
  // 바다: 앞쪽 멀리
  const zc = -450 + 130 * (fbm2(x * 0.0016 + 4, 1.7, 3) - 0.5) - 0.00016 * x * x - 1.7 * Math.max(0, x - 40) - 0.6 * Math.max(0, x - 400);
  h = lerp(h, -9, sstep(zc + 95, zc - 70, z)) ;
  // 열기구가 놓인 언덕
  h += 34 * Math.exp(-Math.pow(r / 70, 2)) * (1 - 0.35 * sstep(0, 14, r) * 0 ) - 3.0 * (1 - sstep(0, 26, r)) * Math.exp(-Math.pow(r / 70, 2));
  return h;
}

// 열기구의 풍선: 위는 둥글고 아래로 좁아진다. 세로 조각(고어)마다 색이 다르다
function envelopeGeometry(R) {
  const GORES = 16, SEG = 5, RINGS = 34, pos = [], col = [], idx = [];
  const PAL = [[0.80, 0.22, 0.14], [0.90, 0.84, 0.70], [0.88, 0.56, 0.12], [0.90, 0.84, 0.70]], TEAL = [0.07, 0.30, 0.34];
  const prof = (s) => {
    if (s < 0.6) { const a = (s / 0.6) * 2.0; return [R * Math.sin(a), R * Math.cos(a)]; }
    const u = (s - 0.6) / 0.4, P = [[0.909, -0.416], [0.722, -0.825], [0.27, -1.12], [0.18, -1.5]], b = [(1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3];
    return [R * (b[0] * P[0][0] + b[1] * P[1][0] + b[2] * P[2][0] + b[3] * P[3][0]), R * (b[0] * P[0][1] + b[1] * P[1][1] + b[2] * P[2][1] + b[3] * P[3][1])];
  };
  for (let g = 0; g < GORES; g++) {
    const base = pos.length / 3;
    for (let j = 0; j <= RINGS; j++) {
      const s = j / RINGS, [r, y] = prof(s);
      for (let i = 0; i <= SEG; i++) {
        const w = i / SEG, phi = ((g + w) / GORES) * Math.PI * 2, puff = 1 + 0.030 * Math.sin(Math.PI * w) * sstep(0.02, 0.2, s);        // 조각마다 살짝 부푼다
        pos.push(Math.cos(phi) * r * puff, y, Math.sin(phi) * r * puff);
        let c = PAL[g % 4]; if (s < 0.085 || (s > 0.665 && s < 0.735) || s > 0.965) c = TEAL; else if (s > 0.64 && s < 0.76) c = PAL[1];
        const k = 0.94 + 0.06 * Math.sin(Math.PI * w); col.push(c[0] * k, c[1] * k, c[2] * k);
      }
    }
    for (let j = 0; j < RINGS; j++) for (let i = 0; i < SEG; i++) { const a = base + j * (SEG + 1) + i, b = a + 1, c = a + SEG + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

export function createHill(stage) {
  const { tx, S } = stage;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.2, 9000);
  const look = { exp: 1.0, bloom: 0.2 };
  const U = skyUniforms(tx); U.uCloudOff.value.set(0.62, 0.31); makeSky(scene, U);
  const LU = landUniforms(tx);
  const lights = dayLights(scene, U, { sun: 3.0, sky: 1.5 });
  scene.fog = new THREE.FogExp2(0x9fb4d0, 0.0004);
  const R = rng(77), HY = height(0, 0);

  // ── 세상: 언덕, 들판, 골짜기, 산, 바닷가. 가운데가 촘촘한 둥근 그물
  const TU = { ...LU, uBloom: { value: 0 }, uFlow: { value: 0 }, uT: { value: 0 }, uBal: { value: new THREE.Vector4(0, 0, 5, 0) }, uTree: { value: 0 } };
  {
    const NR = 300, NS = 288, pos = new Float32Array((NR + 1) * NS * 3), idx = [];
    for (let j = 0; j <= NR; j++) { const r = 0.4 + 5200 * Math.pow(j / NR, 2.5); for (let i = 0; i < NS; i++) { const a = (i / NS) * Math.PI * 2 + (j % 2) * Math.PI / NS, x = Math.cos(a) * r, z = Math.sin(a) * r, k = (j * NS + i) * 3; pos[k] = x; pos[k + 1] = height(x, z); pos[k + 2] = z; } }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NS; i++) { const a = j * NS + i, b = j * NS + (i + 1) % NS, c = a + NS, d = b + NS; if (j % 2) idx.push(a, b, c, b, d, c); else idx.push(a, d, c, a, b, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const land = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: TU,
      vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */`
        precision highp float; varying vec3 vP; varying vec3 vN;
        uniform float uBloom, uFlow, uT, uTree; uniform vec4 uBal;
        ${LAND}
        float rzf(float t) { return -470.0 + 150.0 * t + 30.0 * sin(t * 6.0); }
        void main() {
          vec3 N = normalize(vN); float h = vP.y, dist = distance(vP, cameraPosition), nearK = exp(-dist * 0.012);
          vec2 r1 = vec2(vP.x * 0.829 - vP.z * 0.559, vP.x * 0.559 + vP.z * 0.829);
          vec4 n1 = texture2D(tNoise, vP.xz * 0.0019), n2 = texture2D(tNoise, r1 * 0.0131), n3 = mix(vec4(0.5), texture2D(tNoise, r1 * 0.21), nearK), n4 = texture2D(tNoise, vP.xz * 0.047 + 0.23);
          float slope = 1.0 - N.y;
          // 풀밭 · 바위 · 높은 산
          vec3 grass = mix(vec3(0.034, 0.082, 0.020), vec3(0.098, 0.160, 0.036), n2.r * 0.7 + n1.b * 0.3) * (0.85 + 0.30 * n3.r);
          grass = mix(grass, vec3(0.120, 0.130, 0.045), smoothstep(0.50, 0.75, n1.r) * 0.45);
          grass = mix(grass, vec3(0.030, 0.070, 0.026), smoothstep(0.52, 0.70, n2.b) * smoothstep(0.35, 0.6, n1.b) * 0.7);            // 숲 그늘 같은 짙은 얼룩
          vec3 rock = mix(vec3(0.150, 0.140, 0.130), vec3(0.290, 0.270, 0.240), n2.b) * (0.8 + 0.4 * n4.r);
          vec3 col = mix(grass, rock, smoothstep(0.10, 0.30, slope + (n2.r - 0.5) * 0.14 + (n4.b - 0.5) * 0.08));
          col = mix(col, vec3(0.022, 0.058, 0.022) * (0.8 + 0.5 * n4.r), smoothstep(0.50, 0.64, n2.b * 0.6 + n1.b * 0.4) * smoothstep(30.0, 60.0, h) * smoothstep(0.34, 0.20, slope) * 0.85);   // 산의 숲
          col = mix(col, mix(rock, vec3(0.34, 0.33, 0.31), 0.5), smoothstep(150.0, 260.0, h + 60.0 * (n1.r - 0.5)) * 0.8);
          // 들판과 꽃밭: 아이가 피운 만큼 번져 있다
          float md = distance(vP.xz, vec2(${MEADOW.x.toFixed(1)}, ${MEADOW.z.toFixed(1)})) + (n1.r - 0.5) * 70.0, inM = (1.0 - smoothstep(${(MEADOW.r * 0.86).toFixed(1)}, ${(MEADOW.r * 1.12).toFixed(1)}, md)) * smoothstep(0.30, 0.10, slope);
          col = mix(col, mix(vec3(0.070, 0.140, 0.028), vec3(0.125, 0.195, 0.042), n2.r) * (0.85 + 0.3 * n3.b), inM);
          float dh = distance(vP.xz, vec2(${HOME.x.toFixed(1)}, ${HOME.z.toFixed(1)})), front = uBloom * 330.0;
          float open = smoothstep(front, front - 40.0, dh + (n2.b - 0.5) * 50.0) * step(0.002, uBloom) * inM;
          vec4 n5 = texture2D(tNoise, r1 * 0.115 + 0.57), n6 = texture2D(tNoise, vP.xz * 0.083 + 0.11);
          float fa = smoothstep(0.50, 0.60, n5.r * 0.5 + n6.a * 0.0 + n6.g * 0.0 + n6.b * 0.5 + (n2.r - 0.5) * 0.55), fb = smoothstep(0.52, 0.62, n5.b * 0.5 + n6.r * 0.5 + (n2.b - 0.5) * 0.55 + (n1.b - 0.5) * 0.3), fc = 0.0;
          col = mix(col, vec3(0.50, 0.14, 0.22), fa * 0.75 * open); col = mix(col, vec3(0.60, 0.46, 0.08), fb * 0.65 * open); col = mix(col, vec3(0.55, 0.53, 0.46), smoothstep(0.55, 0.64, n5.r * 0.5 + n6.r * 0.5 + (n1.r - 0.5) * 0.6) * 0.40 * open);
          // 물길: 마른 자갈길. 물을 흘려보냈으면 산에서 바다까지 물이 흐른다
          float t = (vP.x - 50.0) / 440.0, dR = abs(vP.z - rzf(min(t, 1.5))), wid = mix(13.0, 5.5, clamp(t, 0.0, 1.0)) * (0.85 + 0.3 * n2.r);
          float inR = step(-0.2, t) * step(t, 1.22);
          float bed = (1.0 - smoothstep(wid, wid * 1.9, dR)) * inR;
          col = mix(col, mix(vec3(0.20, 0.185, 0.160), vec3(0.34, 0.315, 0.275), n4.r), bed * 0.85);
          float tf = 1.0 - uFlow * 1.25;
          float water = (1.0 - smoothstep(wid * 0.55, wid * 0.80, dR)) * inR * max(smoothstep(tf - 0.03, tf + 0.03, t) * step(0.002, uFlow), smoothstep(1.02, 1.04, t) * (1.0 - 0.45 * uFlow)) * step(t, 1.2);
          // 모래톱과 얕은 물
          float sand = smoothstep(3.4, 1.0, h + (n2.r - 0.5) * 1.6);
          col = mix(col, vec3(0.40, 0.355, 0.265) * (0.85 + 0.3 * n3.r), sand);
          col = mix(col, vec3(0.20, 0.215, 0.185), smoothstep(0.9, 0.1, h) * 0.6);
          // 빛
          float sh = cloudShade(vP.xz);
          float bs = 1.0 - 0.50 * uBal.w * smoothstep(uBal.z, uBal.z * 0.35, distance(vP.xz, uBal.xy));                                  // 열기구의 그림자
          vec3 light = uSkyL * (0.55 + 0.45 * N.y) + uSunL * max(dot(N, uSunDirL), 0.0) * sh * bs;
          col *= light;
          if (water > 0.0) {
            vec3 V = normalize(cameraPosition - vP); float F = 0.04 + 0.96 * pow(1.0 - max(V.y, 0.0), 5.0);
            float rip = texture2D(tNoise, vec2(dR * 0.05, vP.x * 0.012 + uT * 0.05)).r;
            vec3 wc = mix(vec3(0.020, 0.085, 0.105), uSkyL * 1.9, clamp(F + 0.22, 0.0, 1.0)) * (0.8 + 0.4 * rip) * (0.6 + 0.4 * sh);
            wc += uSunL * 0.16 * smoothstep(0.62, 0.80, rip) * sh;
            col = mix(col, wc, water);
          }
          gl_FragColor = vec4(airFog(col, dist), 1.0);
        }`,
    }));
    land.frustumCulled = false; scene.add(land);
  }

  // ── 바다
  const SU = { ...U, uT: { value: 0 }, uFogS: { value: new THREE.Vector3() }, uFogKS: { value: 0.0004 }, uSunS: { value: new THREE.Vector3(1, 1, 1) } };
  {
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: SU,
      vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }',
      fragmentShader: /* glsl */`
        precision highp float; varying vec3 vP; uniform float uT, uFogKS; uniform vec3 uFogS, uSunS; uniform sampler2D tRipple;
        ${SKY}
        void main() {
          vec3 V = normalize(cameraPosition - vP); float dist = distance(vP, cameraPosition), k = exp(-dist * 0.0012);
          vec2 r = (texture2D(tRipple, vP.xz * 0.011 + vec2(0.004, 0.007) * uT).rg - 0.5) + (texture2D(tRipple, vP.xz * 0.037 + vec2(-0.011, 0.016) * uT + 0.4).rg - 0.5) * 0.7;
          vec3 N = normalize(vec3(-r.x * 0.22 * k, 1.0, -r.y * 0.22 * k));
          float ndv = max(dot(N, V), 0.02), F = 0.03 + 0.97 * pow(1.0 - ndv, 5.0);
          vec3 Rf = reflect(-V, N); Rf.y = abs(Rf.y);
          vec3 c = mix(vec3(0.010, 0.060, 0.115), skyReflect(normalize(Rf)), F);
          float big = texture2D(tNoise, vP.xz * 0.0007 + vec2(0.002, 0.001) * uT).r; c *= 0.86 + 0.28 * big;                    // 넓은 물빛의 얼룩
          float g = pow(max(dot(normalize(Rf), uSunDir), 0.0), 90.0); c += uSunS * g * 0.5;
          gl_FragColor = vec4(mix(c, uFogS, 1.0 - exp(-dist * uFogKS)), 1.0);
        }`,
    }));
    sea.position.y = 0; sea.frustumCulled = false; scene.add(sea);
  }

  // ── 나무들(높이 오르면 크기를 가늠하게 해 준다)과 들판 끝의 나무 한 그루
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4a7a2c, roughness: 1, vertexColors: true });
  {
    const geo = clumpGeometry(26, 1.0, 0.34, 12, 1.0), N = 2600, im = new THREE.InstancedMesh(geo, leafMat, N), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
    let i = 0, guard = 0;
    while (i < N && guard++ < 60000) {
      const a = R() * 6.283, rr = 75 + 1100 * Math.pow(R(), 1.5), x = Math.cos(a) * rr, z = Math.sin(a) * rr, h = height(x, z);
      if (h < 3.5 || h > 170 || Math.hypot(x - MEADOW.x, z - MEADOW.z) < MEADOW.r * 1.05) continue;
      if (fbm2(x * 0.006 + 31, z * 0.006 + 17, 3) < 0.47) continue;
      const t = riverT(x); if (t > -0.2 && t < 1.3 && Math.abs(z - rz(t)) < 22) continue;
      if (Math.abs(height(x + 3, z) - h) + Math.abs(height(x, z + 3) - h) > 3.2) continue;
      const s = 2.6 + 3.0 * R(); v.set(x, h + s * 0.75, z); q.setFromAxisAngle(up, R() * 6.28); sc.set(s, s * (1.0 + 0.5 * R()), s); m4.compose(v, q, sc); im.setMatrixAt(i, m4); im.setColorAt(i, col.setRGB(0.30 + 0.25 * R(), 0.42 + 0.25 * R(), 0.30 + 0.2 * R())); i++;
    }
    im.count = i; im.frustumCulled = false; scene.add(im);
  }
  const pinkMat = new THREE.MeshStandardMaterial({ color: 0x6f9a3c, roughness: 1, vertexColors: true });
  { const TX = MEADOW.x - 40, TZ = MEADOW.z - 60, tree = new THREE.Mesh(clumpGeometry(60, 5.5, 1.5, 9, 0.62), pinkMat); tree.position.set(TX, height(TX, TZ) + 7.5, TZ); scene.add(tree); }

  // ── 언덕 위의 풀과 돌
  const NG = stage.quality === 'low' ? 90000 : 150000, gp = new Float32Array(NG * 4);
  for (let i = 0; i < NG; i++) { const a = R() * 6.283, rr = 0.9 + 46 * Math.pow(R(), 0.85), x = Math.cos(a) * rr, z = 6 + Math.sin(a) * rr * 0.9; gp.set([x, height(x, z), z, 0.75 + 0.6 * R() + 0.02 * rr], i * 4); }
  const grass = createGrass(gp, LU, { height: 0.30, width: 0.016, widen: 0.14, root: [0.026, 0.066, 0.016], tip: [0.16, 0.265, 0.060] }); scene.add(grass.mesh);
  {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8d877c, roughness: 0.95 });
    for (const [x, z, s, sd] of [[-5.5, 6.5, 0.55, 3], [-6.6, 5.6, 0.28, 8], [6.8, 9.5, 0.42, 5], [3.2, 13.2, 0.2, 9], [-9.5, -3, 0.7, 12]]) { const m = new THREE.Mesh(rockGeometry(s, 3, sd, 0.3, [1.2, 0.7, 1]), stoneMat); m.position.set(x, height(x, z) + s * 0.25, z); m.rotation.y = sd; scene.add(m); }
  }

  // ── 열기구
  const balloon = new THREE.Group(); scene.add(balloon);
  const ER = 4.3, EY = 9.4;                                     // 풍선의 반지름, 풍선 가운데의 높이(바구니 바닥에서)
  const envMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide, emissive: 0xff9a4a, emissiveIntensity: 0 });
  const env = new THREE.Mesh(envelopeGeometry(ER), envMat); env.position.y = EY; balloon.add(env);
  {
    const wick = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: 0x2a211a, roughness: 0.8 }), rope = new THREE.MeshStandardMaterial({ color: 0x4a4034, roughness: 1 }), metal = new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.4, metalness: 0.7 });
    const bg = new THREE.CylinderGeometry(0.80, 0.70, 1.10, 28, 16, true), bp = bg.attributes.position, bc = [];
    for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i), y = bp.getY(i), sq = 1 / Math.pow(Math.pow(Math.abs(x), 6) + Math.pow(Math.abs(z), 6) + 1e-9, 1 / 6) * Math.hypot(x, z); bp.setX(i, x * (0.72 + 0.28 * sq)); bp.setZ(i, z * (0.72 + 0.28 * sq)); const row = Math.round((y / 1.10 + 0.5) * 16), cl = Math.round((Math.atan2(z, x) / 6.283 + 0.5) * 28), k = (row + cl) % 2 ? 1 : 0.72; bc.push(0.50 * k, 0.33 * k, 0.16 * k); }
    bg.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3)); bg.computeVertexNormals();
    const basket = new THREE.Mesh(bg, wick); basket.position.y = 0.55; balloon.add(basket);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 1.36), dark); floor.position.y = 0.04; balloon.add(floor);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.80, 0.055, 8, 4), dark); rim.rotation.set(Math.PI / 2, 0, Math.PI / 4); rim.scale.set(1.24, 1.24, 1); rim.position.y = 1.12; balloon.add(rim);
    const mouthY = EY - 1.5 * ER, mouthR = 0.18 * ER;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.03, 6, 20), metal); ring.rotation.x = Math.PI / 2; ring.position.y = 2.25; balloon.add(ring);
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.34, 12), metal); burner.position.y = 2.42; balloon.add(burner);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), mid = new THREE.Vector3(), yAx = new THREE.Vector3(0, 1, 0);
    const line = (x0, y0, z0, x1, y1, z1, th, mat) => { a.set(x0, y0, z0); b.set(x1, y1, z1); const len = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(th, th, len, 5), mat); mid.addVectors(a, b).multiplyScalar(0.5); m.position.copy(mid); m.quaternion.setFromUnitVectors(yAx, b.clone().sub(a).normalize()); balloon.add(m); };
    for (let i = 0; i < 4; i++) { const an = Math.PI / 4 + i * Math.PI / 2, cx = Math.cos(an), cz = Math.sin(an); line(cx * 0.92, 1.12, cz * 0.92, cx * 0.50, 2.25, cz * 0.50, 0.022, dark); }
    for (let i = 0; i < 8; i++) { const an = (i + 0.5) * Math.PI / 4, cx = Math.cos(an), cz = Math.sin(an); line(cx * 0.50, 2.25, cz * 0.50, cx * mouthR, mouthY, cz * mouthR, 0.012, rope); }
    for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2, s = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshStandardMaterial({ color: 0xb9a37c, roughness: 1 })); s.scale.y = 1.25; s.position.set(Math.cos(an) * 0.86, 0.62, Math.sin(an) * 0.86); balloon.add(s); line(Math.cos(an) * 0.84, 0.8, Math.sin(an) * 0.84, Math.cos(an) * 0.82, 1.12, Math.sin(an) * 0.82, 0.01, rope); }
    for (const m of balloon.children) { m.frustumCulled = false; }
  }
  // 불: 깜빡이지 않고 고르게 밝아졌다 어두워진다
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(0.3, 'rgba(255,170,80,0.55)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); glow.position.y = 2.95; glow.scale.set(1.0, 1.7, 1); balloon.add(glow);

  // ── 구름 층: 얇은 판 여러 장을 겹쳐 두께를 낸다. 아래에서는 뭉게구름, 위에서는 구름 바다
  const CU = { tNoise: { value: tx.noise }, uT: { value: 0 }, uCov: { value: 0.5 }, uSunC: { value: new THREE.Vector3(1, 1, 1) }, uSkyC: { value: new THREE.Vector3(0.5, 0.6, 0.8) }, uFogC: { value: new THREE.Vector3() }, uSunXZ: { value: new THREE.Vector2(0.5, -0.5) }, uLayer: { value: 0 } };
  const LAYERS = 7, decks = [];
  for (let i = 0; i < LAYERS; i++) {
    const u = { ...CU, uLayer: { value: i / (LAYERS - 1) } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(26000, 26000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }',
      fragmentShader: /* glsl */`
        precision highp float; varying vec3 vP; uniform sampler2D tNoise; uniform float uT, uCov, uLayer; uniform vec3 uSunC, uSkyC, uFogC; uniform vec2 uSunXZ;
        float dens(vec2 p) { vec2 q = p + vec2(uT * 9.0, uT * 3.0); return texture2D(tNoise, q * 0.00042).r * 0.62 + texture2D(tNoise, q * 0.0015 + 0.31).b * 0.28 + texture2D(tNoise, q * 0.0061 + 0.7).r * 0.10; }
        void main() {
          float dist = distance(vP, cameraPosition), up = step(vP.y, cameraPosition.y);
          float d = dens(vP.xz), mid = 1.0 - abs(uLayer * 2.0 - 1.0);                     // 가운데 판이 가장 넓고 위아래 판은 좁다 → 뭉게구름의 볼록한 꼴
          float th = uCov + 0.13 * (1.0 - mid) + 0.05 * uLayer;
          float a = smoothstep(th, th + 0.10, d);
          if (a < 0.004) discard;
          float lit = clamp(0.5 + (d - dens(vP.xz + uSunXZ * 120.0)) * 11.0, 0.0, 1.0);    // 해 쪽이 밝다
          vec3 top = mix(uSkyC * 0.80, uSunC, 0.15 + 0.85 * lit) * (0.66 + 0.34 * uLayer);
          vec3 under = mix(uSkyC * 0.60, uSunC * 0.72, smoothstep(0.30, 0.0, d - th)) * (0.72 + 0.28 * uLayer);   // 얇은 가장자리는 빛이 비쳐 환하다
          vec3 c = mix(under, top, up);
          float f = 1.0 - exp(-dist * 0.00022);
          gl_FragColor = vec4(mix(c, uFogC, f), a * 0.62 * (1.0 - smoothstep(6000.0, 12000.0, dist)));
        }`,
    }));
    m.position.y = CLOUD - 9 + 18 * (i / (LAYERS - 1)); m.frustumCulled = false; m.renderOrder = 10 + i; scene.add(m); decks.push(m);
  }
  // 구름 속을 지날 때 화면이 부드럽게 하얘진다
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }));
  veil.position.z = -0.5; veil.scale.set(4, 4, 1); veil.renderOrder = 50; veil.frustumCulled = false; camera.add(veil); scene.add(camera);

  // ── 상태와 규칙
  // 혼자 움직일 때: 한동안 통통 뛰다가 쉬기를 되풀이한다
  const lv = makeLevel(S, { period: 2.6, smooth: 0.05, pattern: (ph) => { const f = ph - Math.floor(ph); if (f > 0.74) return 0.08; const k = sstep(0, 0.05, f) * (1 - sstep(0.68, 0.74, f)); return 0.08 + 0.80 * k * Math.abs(Math.sin(f * Math.PI * 30)); } });
  const st = Object.assign(lv.st, { alt: 0, vy: 0, energy: 0, burn: 0, above: false, sunny: 0, cloudT: 0, windT: 0, shadeT: 0, spin: 0 });
  const rule = { from: 0.45, full: 1.8, rise: 22, sink: 110, autoCounts: true };
  const world = { bloom: 0, flow: 0, follow: true };
  const fns = { above: [] }, emit = (n) => fns[n].forEach((f) => f(hill));
  const c0 = new THREE.Vector3(), CAMY = height(2.6, 20) + 1.25, sunXZ = new THREE.Vector2();
  const TOP = CLOUD + 40 - HY;                                 // alt = 1 일 때 바구니의 높이(언덕에서부터)

  function tick(dt) {
    dt = Math.min(dt, 0.1); lv.tick(dt);
    // 움직임의 세기: 값이 바뀌는 빠르기. 움직이는 동안만 오르고, 멈추면 아주 천천히 내려온다
    const e = (!st.auto || (rule.autoCounts && st.amp >= 1)) ? sstep(rule.from, rule.full, st.speed) : 0;
    st.energy += (e - st.energy) * (1 - Math.exp(-dt / 0.6));
    const want = st.energy > 0.02 ? st.energy / rule.rise : (st.alt > 0 ? -1 / rule.sink : 0);
    st.vy += (want - st.vy) * (1 - Math.exp(-dt / 1.4));          // 묵직하게: 천천히 뜨고 천천히 멈춘다
    st.alt = clamp01(st.alt + st.vy * dt); if (st.alt <= 0 && st.vy < 0) st.vy = 0; if (st.alt >= 1 && st.vy > 0) st.vy = 0;
    st.burn += (st.energy - st.burn) * (1 - Math.exp(-dt / 0.9));
    st.windT += dt * S.flow; st.cloudT += dt * 0.0007 * S.drift; st.shadeT += dt * 0.003 * S.drift; st.spin += dt * 0.02 * S.drift;
    if (world.follow) { const f = stage.places.field, v = stage.places.valley; if (f) world.bloom = Math.max(world.bloom, f.bloom); if (v) world.flow = Math.max(world.flow, v.state.flow); }

    // 열기구와 카메라의 자리
    const a = st.alt, by = HY + 0.02 + TOP * a + 0.10 * S.sway * Math.sin(st.t * 0.5) * sstep(0, 0.04, a);
    balloon.position.set(0, by, 0); balloon.rotation.set(0.012 * S.sway * Math.sin(st.t * 0.37) * sstep(0, 0.05, a), 0.6 + st.spin, 0.010 * S.sway * Math.sin(st.t * 0.29 + 1) * sstep(0, 0.05, a));
    const k = sstep(0.0, 0.55, a), tr = (hill.travel || 0) * S.travel, out = Math.max(0, tr), inn = -Math.min(0, tr);
    const camY = CAMY + TOP * a + 4.5 * k - 10 * out * out + 2.0 * inn, camZ = 20 + 21 * k - 40 * out * out + 4 * inn, camX = 2.6 + 13 * k;
    camera.position.set(camX + 0.012 * S.sway * Math.sin(st.t * 0.31), camY + 0.008 * S.sway * Math.sin(st.t * 0.47 + 1), camZ);
    camera.rotation.set(lerp(0.285, -0.215, k) + 0.0016 * S.sway * Math.sin(st.t * 0.39 + 2) - 0.10 * out, lerp(0.10, 0.02, k) + 0.0022 * S.sway * Math.sin(st.t * 0.23) + 0.10 * out, 0, 'YXZ');
    camera.updateMatrixWorld();

    // 구름의 아래 · 속 · 위
    const cy = camera.position.y, inCloud = 1 - sstep(4, 16, Math.abs(cy - CLOUD)), over = sstep(CLOUD - 4, CLOUD + 12, cy);
    if (!st.above && over > 0.9) { st.above = true; emit('above'); } else if (st.above && over < 0.2) st.above = false;
    st.sunny += (over - st.sunny) * (1 - Math.exp(-dt / 1.5));
    daySky(U, { az: -0.62, el: 0.82, warm: 0, gain: S.sunGain * (0.9 + 0.1 * st.sunny), cover: lerp(0.40, 0.30, st.sunny) }); U.uCloudT.value = st.cloudT;
    const sunK = (0.72 + 0.28 * S.sunGain) * (0.94 + 0.10 * st.sunny);
    LU.uSunDirL.value.copy(U.uSunDir.value); LU.uSunL.value.set(1.85 * sunK, 1.74 * sunK, 1.48 * sunK); LU.uSkyL.value.set(0.24, 0.31, 0.42);
    LU.uFogCol.value.copy(U.uHor.value).multiplyScalar(0.72).addScaledVector(U.uMid.value, 0.42); LU.uFogK.value = 0.00034; LU.uShadeT.value = st.shadeT + 0.2;
    scene.fog.color.setRGB(LU.uFogCol.value.x, LU.uFogCol.value.y, LU.uFogCol.value.z); scene.fog.density = 0.00034;
    lights.set(c0.set(0, by + 6, 0), [1.0 * sunK, 0.97 * sunK, 0.90 * sunK], [0.55, 0.70, 1.0], [0.22, 0.28, 0.12]);
    look.exp = 1.0 + 0.10 * st.sunny * S.sunGain; look.bloom = S.bloom * (0.6 + 0.25 * st.sunny);
    TU.uBloom.value = world.bloom; TU.uFlow.value = world.flow; TU.uT.value = st.windT;
    // 열기구의 그림자: 해의 반대쪽 땅에. 높이 오를수록 크고 옅다
    const sd = U.uSunDir.value, hh = Math.max(0, by - HY) + EY, sx = -sd.x / sd.y * hh, sz = -sd.z / sd.y * hh;
    TU.uBal.value.set(sx, sz, 5.5 + 0.10 * hh, 1 / (1 + hh * 0.018));
    const tb = sstep(0.9, 1.0, world.bloom); pinkMat.color.setRGB(lerp(0.44, 1.0, tb), lerp(0.60, 0.62, tb), lerp(0.24, 0.70, tb));
    SU.uT.value = st.windT; SU.uFogS.value.copy(LU.uFogCol.value); SU.uSunS.value.set(6 * sunK, 5.6 * sunK, 4.6 * sunK);
    grass.uniforms.uT.value = st.windT; grass.uniforms.uWind.value = 0.35 + 0.55 * (1 - S.calm);
    envMat.emissiveIntensity = 0.10 * st.burn; glow.material.opacity = 0.85 * st.burn;
    // 구름
    sunXZ.set(sd.x, sd.z).normalize();
    for (const d of decks) { const u = d.material.uniforms; u.uT.value = st.cloudT * 1400; u.uCov.value = lerp(0.47, 0.41, st.sunny); u.uSunC.value.set(1.55 * sunK, 1.52 * sunK, 1.46 * sunK); u.uSkyC.value.set(0.62, 0.70, 0.86); u.uFogC.value.copy(LU.uFogCol.value); u.uSunXZ.value.copy(sunXZ); }
    veil.material.opacity = 0.88 * inCloud; veil.material.color.setRGB(0.80 + 0.25 * over, 0.83 + 0.24 * over, 0.88 + 0.20 * over); veil.visible = inCloud > 0.002;
  }

  const hill = {
    scene, camera, look, tick, state: st, rule, world, travel: 0, uniforms: { sky: U, land: TU },
    resize(w, h) { camera.aspect = w / h; camera.fov = camera.aspect >= 1.5 ? 48 : camera.aspect >= 1 ? 56 : 70; camera.updateProjectionMatrix(); },
    get auto() { return st.auto; }, set auto(v) { lv.setAuto(v); },
    setLevel: lv.setLevel, rest: lv.rest,
    get level() { return st.level; },
    get alt() { return st.alt; }, set alt(v) { st.alt = clamp01(v); st.vy = 0; },
    get progress() { return st.alt; },
    on(n, fn) { if (fns[n]) fns[n].push(fn); },
    info: () => `hill t=${st.t.toFixed(1)} level=${st.level.toFixed(2)} speed=${st.speed.toFixed(2)} energy=${st.energy.toFixed(2)} alt=${st.alt.toFixed(3)} vy=${st.vy.toFixed(4)} above=${st.above} sunny=${st.sunny.toFixed(2)} bloom=${world.bloom.toFixed(2)} flow=${world.flow.toFixed(2)} auto=${st.auto} amp=${st.amp}`,
  };
  return hill;
}
