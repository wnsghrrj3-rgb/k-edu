// 풍경들이 함께 쓰는 조각: 하늘(바다와 같은 함수), 값 하나를 다루는 틀(혼자 움직임 · 넣은 값 · 작은 숨), 낮의 빛, 돌 · 덤불 꼴.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { SKY_VERT, SKY_FRAG } from './shaders.js?v=2';

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// 값 무늬(매끄러운 2D). 땅의 높이를 셈할 때 쓴다
export function noise2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const h = (a, b) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm2(x, y, oct = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * noise2(x * f, y * f); a *= 0.5; f *= 2.03; } return s; }

// ── 하늘: 바다와 같은 셰이더에 색만 달리 넣는다
const V3 = () => new THREE.Vector3();
export function skyUniforms(tx) {
  return {
    tNoise: { value: tx.noise }, tRipple: { value: tx.ripple },
    uZen: { value: V3() }, uMid: { value: V3() }, uHor: { value: V3() }, uGlow: { value: V3() }, uHalo: { value: V3() }, uCloudLit: { value: V3() }, uCloudDark: { value: V3() }, uLand: { value: V3() }, uSunDisk: { value: V3() },
    uSunDir: { value: V3() }, uCloudT: { value: 0 }, uStars: { value: 0 }, uCover: { value: 0.5 }, uRidge: { value: 0 }, uCloudOff: { value: new THREE.Vector2(0.3, 0.2) },
  };
}
export function makeSky(scene, U) {
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ uniforms: U, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky); return sky;
}
// 낮 하늘의 색. warm 0(한낮) … 1(이른 아침)
export function daySky(U, { az = 0.6, el = 0.6, warm = 0, gain = 1, cover = 0.5 }) {
  const m = (a, b) => [lerp(a[0], b[0], warm), lerp(a[1], b[1], warm), lerp(a[2], b[2], warm)];
  U.uZen.value.set(...m([0.030, 0.120, 0.480], [0.040, 0.130, 0.430]));
  U.uMid.value.set(...m([0.085, 0.230, 0.620], [0.130, 0.250, 0.560]));
  U.uHor.value.set(...m([0.420, 0.580, 0.800], [0.640, 0.620, 0.600]));
  U.uGlow.value.set(...m([0.10, 0.09, 0.07], [0.30, 0.19, 0.09])).multiplyScalar(0.55 + 0.45 * gain);
  U.uHalo.value.set(...m([0.9, 0.8, 0.6], [0.9, 0.62, 0.34])).multiplyScalar(gain);
  U.uCloudLit.value.set(...m([1.15, 1.12, 1.08], [1.20, 1.02, 0.86]));
  U.uCloudDark.value.set(...m([0.40, 0.47, 0.62], [0.42, 0.44, 0.58]));
  U.uSunDisk.value.set(...m([9, 8, 6.5], [8, 6, 3.6])).multiplyScalar(gain);
  U.uSunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
  U.uCover.value = cover; U.uStars.value = 0;
}

// ── 값 하나(0~1)를 다루는 틀. 바다의 물 높이와 같은 모양이다.
//   auto = true 면 pattern(phase) 대로 혼자 움직이고, false 면 setLevel 로 넣은 값을 따른다. rest() 는 지금 값 언저리의 작은 숨.
export function makeLevel(S, { pattern, period = 1, smooth = 0.07, start = 0 }) {
  const st = { t: 0, auto: true, input: start, level: start, phase: 0, speed: 0, vel: 0, amp: 1, base: 0, held: 0 };
  const breath = (ph) => { const f = ph - Math.floor(ph); return f < 0.42 ? 0.5 - 0.5 * Math.cos(Math.PI * f / 0.42) : 0.5 + 0.5 * Math.cos(Math.PI * (f - 0.42) / 0.58); };
  return {
    st,
    tick(dt) {
      st.t += dt; const before = st.level;
      if (st.auto) { if (st.amp >= 1) { st.phase += dt / (S.period * period); st.input = pattern(st.phase); } else { st.phase += dt / S.period; st.input = st.base + st.amp * breath(st.phase); } }
      st.level += (st.input - st.level) * (1 - Math.exp(-dt / smooth));
      const dv = st.level - before; st.vel = dv / dt; st.speed += (Math.abs(st.vel) - st.speed) * (1 - Math.exp(-dt / 0.35));
      return dv;
    },
    setLevel(v) { if (Number.isFinite(v)) st.input = clamp01(v); },
    setAuto(v) { v = !!v; if (v === st.auto && st.amp >= 1) return; st.auto = v; st.amp = 1; st.base = 0; },
    rest(amp = 0.14) { const x = clamp01(st.level); st.amp = amp; st.base = Math.min(1 - amp, Math.max(0, x - amp * 0.5)); const f = clamp01((x - st.base) / amp); st.phase = (0.42 * Math.acos(1 - 2 * f)) / Math.PI; st.auto = true; },
  };
}

// ── 낮의 빛(표준 재질용): 하늘빛 + 해 + 그림자
export function dayLights(scene, U, { sun = 3.0, sky = 1.6, shadow = null, shadowSize = 2048 }) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, sky); scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xffffff, sun); scene.add(dir); scene.add(dir.target);
  if (shadow) {
    dir.castShadow = true; dir.shadow.mapSize.set(shadowSize, shadowSize);
    const c = dir.shadow.camera; c.left = -shadow.r; c.right = shadow.r; c.top = shadow.r; c.bottom = -shadow.r; c.near = 1; c.far = shadow.far || 200; c.updateProjectionMatrix();
    dir.shadow.bias = shadow.bias ?? -0.0006; dir.shadow.normalBias = shadow.normalBias ?? 0.04;
  }
  const set = (center, sunCol, skyCol, groundCol) => {
    dir.position.copy(U.uSunDir.value).multiplyScalar(shadow ? (shadow.dist || 80) : 100).add(center); dir.target.position.copy(center); dir.target.updateMatrixWorld();
    dir.color.setRGB(...sunCol); hemi.color.setRGB(...skyCol); hemi.groundColor.setRGB(...groundCol);
  };
  return { hemi, dir, set };
}

// ── 꼴: 울퉁불퉁한 돌(공을 무늬로 민 것), 덤불 · 나무 갓(작은 덩이 여럿)
export function rockGeometry(r, detail = 4, seed = 1, rough = 0.28, squash = [1, 0.8, 1]) {
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new THREE.Vector3(), o = seed * 13.7;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let n = fbm2(v.x * 1.3 + o, v.y * 1.3 + v.z * 1.7 + o, 4) - 0.5 + 0.5 * (fbm2(v.z * 3.1 - o, v.x * 3.1 + v.y * 2.3, 3) - 0.5);
    const facet = Math.abs(fbm2(v.x * 2.2 + v.y * 2.0 + o * 2, v.z * 2.2 - v.y, 2) - 0.5) * 0.5;       // 깨진 면
    const k = r * (1 + rough * n * 1.6 - facet * 0.35);
    p.setXYZ(i, v.x * k * squash[0], v.y * k * squash[1], v.z * k * squash[2]);
  }
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); const m = mergeVertices(g, 1e-4); m.computeVertexNormals(); return m;
}
export function clumpGeometry(count, spread, size, seed = 3, flat = 0.75) {
  const R = rng(seed), pos = [], nor = [], col = [], idx = []; const base = new THREE.IcosahedronGeometry(1, 1), bp = base.attributes.position, bi = base.index ? base.index.array : null;
  for (let c = 0; c < count; c++) {
    const a = R() * 6.283, rr = Math.sqrt(R()) * spread, cy = (R() - 0.25) * spread * flat, cx = Math.cos(a) * rr * (1 - 0.4 * Math.max(0, cy / spread)), cz = Math.sin(a) * rr * (1 - 0.4 * Math.max(0, cy / spread));
    const s = size * (0.6 + 0.7 * R()), start = pos.length / 3, shade = 0.75 + 0.5 * R();
    for (let i = 0; i < bp.count; i++) {
      const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), w = 1 + 0.25 * (noise2(x * 2 + c, y * 2 + z * 2) - 0.5);
      pos.push(cx + x * s * w, cy + y * s * 0.8 * w, cz + z * s * w);
      // 덩이마다 따로 둥글지 않게: 갓 전체의 가운데에서 바깥을 보는 쪽으로 눕힌 법선
      const nx = cx + x * s * 0.6, ny = cy + y * s * 0.6 + spread * 0.25, nz = cz + z * s * 0.6, nl = Math.hypot(nx, ny, nz) || 1;
      nor.push(nx / nl, ny / nl, nz / nl); const light = shade * (0.72 + 0.28 * clamp01(0.5 + (cy + y * s) / spread)); col.push(light, light, light);
    }
    if (bi) for (let i = 0; i < bi.length; i++) idx.push(start + bi[i]); else for (let i = 0; i < bp.count; i++) idx.push(start + i);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}

// 표준 재질의 바탕색을 셰이더 조각으로 바꾼다(그림자 · 안개 · 빛은 three 의 것을 그대로 쓴다). body 는 vec3 col 을 고친다
export function paintMaterial(mat, uniforms, pars, body, opt = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;' + (opt.vpars || ''))
      .replace('#include <fog_vertex>', '#include <fog_vertex>\n vec4 wp4 = modelMatrix * vec4(transformed, 1.0); vWp = wp4.xyz; vWn = normalize(mat3(modelMatrix) * objectNormal);' + (opt.vbody || ''));
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;\n' + pars)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 col = diffuseColor.rgb; float rough = 1.0; ' + body + ' diffuseColor.rgb = col; }');
  };
  mat.customProgramCacheKey = () => (opt.key || 'paint') + pars.length + body.length;
  return mat;
}
