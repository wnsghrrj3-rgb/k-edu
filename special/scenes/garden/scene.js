// 텃밭 가꾸기 장면. 학교 건물 뒤 햇볕 드는 뜰: 왼쪽에 도구 걸이, 가운데에 나무 틀 화단, 오른쪽에 수돗가.
// 모델은 assets/garden.glb(tools/make_garden.py), 아이는 편의점의 아이(../store/assets/people.glb 의 kid)를 그대로 가져다 쓴다(고치지 않는다).
// 좌표는 블렌더(X 오른쪽 · Y 안쪽 · Z 위)를 three(X · Y 위 · −Z)로 옮긴다. B(x, y, z).
// 여기는 「보이는 것」만 맡는다: 자라는 모습 · 흙의 젖음 · 밤낮 · 아이의 걸음과 손짓 · 도구 · 물 · 카메라. 날과 단계는 flow.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { makeTextures } from '../store/textures.js';

const B = (x, y, z = 0) => new THREE.Vector3(x, z, -y);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const QUALITY = {
  high: { px: 1.5, shadow: 4096, ao: true, bloom: true, dof: true, smaa: true, tufts: 1, grass: 1, cards: 1, dust: true },
  mid: { px: 1.0, shadow: 2048, ao: true, bloom: true, dof: false, smaa: true, tufts: 0.7, grass: 0.4, cards: 0.5, dust: true },
  low: { px: 0.8, shadow: 1024, ao: false, bloom: false, dof: false, smaa: false, tufts: 0.4, grass: 0, cards: 0, dust: false },     // grass · cards · dust 는 ?look=2 에서만 쓴다
};
export const VFOV = 40;            // 16:9 일 때의 세로 화각. 먼저 까는 그림(img/poster_*.jpg)과 3D 가 어느 화면 비율에서도 겹치게 하는 기준

// ── 겉 무늬: 흙 · 풀 · 흙길(계산으로 만든다)
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function field(n, cells, seed) {
  const r = rng(seed), g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(n * n), s = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const fx = x / n * cells, fy = y / n * cells, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = s(fx - x0), ty = s(fy - y0);
    const a = g[(y0 % cells) * cells + (x0 % cells)], b = g[(y0 % cells) * cells + ((x0 + 1) % cells)], c = g[((y0 + 1) % cells) * cells + (x0 % cells)], d = g[((y0 + 1) % cells) * cells + ((x0 + 1) % cells)];
    out[y * n + x] = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  }
  return out;
}
function tex(n, fill, srgb) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = fill(x, y, y * n + x), i = (y * n + x) * 4; im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function bump(n, h, k) {
  return tex(n, (x, y) => { const l = h[y * n + ((x + n - 1) % n)], r = h[y * n + ((x + 1) % n)], u = h[((y + n - 1) % n) * n + x], d = h[((y + 1) % n) * n + x]; const nx = (l - r) * k, ny = (d - u) * k, m = Math.hypot(nx, ny, 1); return [(nx / m * 0.5 + 0.5) * 255, (ny / m * 0.5 + 0.5) * 255, (1 / m * 0.5 + 0.5) * 255]; }, false);
}
function groundTextures() {
  const N = 512, T = {};
  { // 흙: 512 = 0.5m. 굵고 잔 덩이, 드문 밝은 알갱이
    const a = field(N, 6, 3), b = field(N, 22, 7), c = field(N, 70, 11), d = field(N, 180, 19), h = new Float32Array(N * N);
    for (let i = 0; i < h.length; i++) h[i] = a[i] * 0.25 + b[i] * 0.35 + Math.abs(c[i] - 0.5) * 0.9 + d[i] * 0.3;
    T.soil = { map: tex(N, (x, y, i) => { const k = 0.62 + a[i] * 0.2 + b[i] * 0.22 + (c[i] - 0.5) * 0.3 + (d[i] - 0.5) * 0.22, s = d[i] > 0.9 ? 1.5 : 1; return [118 * k * s, 86 * k * s, 62 * k * s]; }, true), normal: bump(N, h, 3.2) };
  }
  { // 풀밭: 512 = 2.5m
    const a = field(N, 5, 23), b = field(N, 28, 29), c = field(N, 120, 31), h = new Float32Array(N * N); for (let i = 0; i < h.length; i++) h[i] = b[i] * 0.4 + c[i] * 0.6;
    T.grass = { map: tex(N, (x, y, i) => { const k = 0.78 + a[i] * 0.3 + (b[i] - 0.5) * 0.25 + (c[i] - 0.5) * 0.3, dry = sm(0.62, 0.9, a[i] * 0.6 + b[i] * 0.4); return [(98 + dry * 22) * k, (140 + dry * 6) * k, (70 - dry * 4) * k]; }, true), normal: bump(N, h, 2.0) };
  }
  { // 다져진 흙길: 512 = 1.2m. 잔돌이 박혀 있다
    const a = field(N, 5, 41), b = field(N, 40, 43), c = field(N, 150, 47), h = new Float32Array(N * N); for (let i = 0; i < h.length; i++) h[i] = b[i] * 0.5 + (c[i] > 0.78 ? 0.6 : c[i] * 0.3);
    T.path = { map: tex(N, (x, y, i) => { const k = 0.84 + a[i] * 0.2 + (b[i] - 0.5) * 0.18, st = c[i] > 0.78 ? 1.16 : 1; return [176 * k * st, 156 * k * st, 126 * k * st * (st > 1 ? 1.04 : 1)]; }, true), normal: bump(N, h, 2.4) };
  }
  return T;
}

export async function createScene(canvas, opt = {}) {
  const base = opt.base || './assets/', storeBase = opt.storeBase || '../store/assets/';
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(VFOV, 16 / 9, 0.08, 120);
  const loader = new GLTFLoader();
  // 그림 한 단계 올리기(?look=2): 모델은 garden2.glb, 꾸밈은 look2.js. 자리(garden.json)와 흐름은 같다
  const L2 = opt.look === 2 ? await import('./look2.js?v=1') : null, vfov = L2 ? L2.VFOV2 : VFOV; if (L2) camera.fov = vfov;
  const [gardenG, X, people] = await Promise.all([loader.loadAsync(base + (L2 ? 'garden2.glb' : 'garden.glb')), fetch(base + 'garden.json').then((r) => r.json()), loader.loadAsync(storeBase + 'people.glb')]);
  const texS = makeTextures(renderer), texG = groundTextures();
  const st = { t: 0, sway: 1 };
  const S = { calm: false, pace: 1, people: 1 };

  // ── 하늘: 낮 → 해 질 녘 → 별 뜬 밤 → 새벽 → 낮. 번쩍임 없이 색만 흐른다
  const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, night: { value: 0 }, cloud: { value: new THREE.Color(1, 0.99, 0.97) }, t: { value: 0 } };
  if (L2) skyU.sunD = { value: B(...L2.SUN2).normalize() };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: L2 ? L2.SKY2 : `uniform vec3 top, mid, low, cloud; uniform float night, t; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
      void main(){ float y = d.y; vec3 c = mix(low, mid, smoothstep(-0.02, 0.24, y)); c = mix(c, top, smoothstep(0.2, 0.9, y));
        vec2 p = d.xz / max(y + 0.18, 0.05) * 1.1 + vec2(t * 0.004, 0.0); float k = smoothstep(0.5, 0.78, fbm(p + vec2(3.0, 1.0))) * smoothstep(0.03, 0.3, y);
        c = mix(c, cloud, k * 0.8);
        vec2 sp = vec2(atan(d.z, d.x) * 40.0, y * 64.0); vec2 si = floor(sp); float r = h(si); vec2 sf = fract(sp) - 0.5 - (vec2(h(si + 3.1), h(si + 7.7)) - 0.5) * 0.6;
        float star = step(0.93, r) * smoothstep(0.16, 0.02, length(sf)) * smoothstep(0.02, 0.25, y) * (0.5 + 0.5 * h(si + 1.3));
        c += vec3(1.0, 0.97, 0.9) * star * night * (1.0 - k);
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  scene.add(sky);

  // ── 모델과 재질
  const root = gardenG.scene; scene.add(root);
  const mats = new Map();
  root.traverse((o) => { if (o.isMesh) { mats.set(o.material.name, o.material); o.castShadow = true; o.receiveShadow = true; } });
  const M = (n) => mats.get(n), O = (n) => root.getObjectByName(n);
  const setMap = (n, t, rep, tint) => { const m = M(n); if (!m) return; m.map = t.map; m.normalMap = t.normal || null; if (tint != null) m.color.set(tint); else m.color.set(0xffffff); m.needsUpdate = true; };
  const rep = (t, r) => { const o = {}; for (const k of ['map', 'normal']) if (t[k]) { o[k] = t[k].clone(); o[k].repeat.set(r, r); o[k].needsUpdate = true; } return o; };
  setMap('soil', rep(texG.soil, 2)); setMap('grass', rep(texG.grass, 0.4)); setMap('path', rep(texG.path, 1 / 1.2));
  { const w = rep(texS.wood, 1 / 0.6); for (const [n, c] of [['wood_bed', 0xe8c9a2], ['wood_bed_b', 0xd9b88e], ['wood_post', 0xc29c72], ['wood_rack', 0xf0d6b0], ['wood_dark', 0xa98a6c], ['sign_post', 0xd9b88e]]) setMap(n, w, 1, c); for (const n of ['fence', 'fence_post']) { const m = M(n); m.normalMap = w.normal; } }
  { const m = M('tile'); if (m) { const t = rep(texS.tile, 1 / 0.3); m.map = t.map; m.normalMap = t.normal; m.color.set(0xeef6f8); m.roughness = 0.3; } }
  for (const n of ['wall', 'wall_base', 'concrete', 'terracotta']) { const m = M(n); if (m) { m.normalMap = texS.plaster; m.normalScale.set(0.35, 0.35); } }
  { const m = M('win'); if (m) { m.roughness = 0.06; m.envMapIntensity = 2.0; } }
  for (const n of ['chrome', 'steel', 'basin']) { const m = M(n); if (m) m.envMapIntensity = 1.5; }
  M('soil_dark').color.set(0x2a1c14);
  O('yard').castShadow = false; O('school').castShadow = false;
  // 흙: 물이 닿은 자리는 짙고 조금 번들거린다. 포기 셋의 자리마다, 그리고 비 온 날은 온 화단이
  const wetU = { wetP: { value: X.plants.map((p) => new THREE.Vector2(p[0], -p[1])) }, wetA: { value: [0, 0, 0] }, wetAll: { value: 0 } };
  M('soil').onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, wetU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; uniform vec2 wetP[3]; uniform float wetA[3]; uniform float wetAll;\nfloat wh(vec2 p){ return fract(sin(dot(floor(p), vec2(127.1, 311.7))) * 43758.5453); }')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float wet = wetAll * (0.86 + 0.14 * wh(vWp.xz * 90.0));
        for (int i = 0; i < 3; i++) { float dd = distance(vWp.xz, wetP[i]) + (wh(vWp.xz * 140.0) - 0.5) * 0.02; wet = max(wet, wetA[i] * (1.0 - smoothstep(0.045 + 0.1 * wetA[i], 0.09 + 0.13 * wetA[i], dd))); }
        ${L2 ? 'wet *= 1.0 - 0.55 * smoothstep(0.205, 0.26, vWp.y);' : ''}
        diffuseColor.rgb *= mix(1.0, ${L2 ? '0.62' : '0.46'}, wet);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, ${L2 ? '0.78' : '0.5'}, wet);`);      // look 2: 낮은 해에 젖은 흙이 하얗게 되쏘지 않게
    // look 2 는 해를 마주 보는 각도라 흙의 되쏘는 빛이 젖은 자리를 덮는다. 마지막 색에서 한 번 더 짙게 해 물 준 자리가 또렷이 보이게 한다
    if (L2) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight *= mix(1.0, 0.42, wet);\n#include <opaque_fragment>');
  };
  // 잎의 작은 흔들림(움직이는 것은 이것뿐이다)
  const swayU = { swT: { value: 0 }, swA: { value: 1 } };
  const swayOn = (m, amp, inst) => { if (!m) return; m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, swayU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float swT, swA;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 swp = modelMatrix * ${inst ? 'instanceMatrix * ' : ''}vec4(0.0, 0.0, 0.0, 1.0); float ph = swp.x * 2.3 + swp.z * 1.7; float hh = max(transformed.y, 0.0);
        transformed.x += (sin(swT * 1.1 + ph) + 0.5 * sin(swT * 2.3 + ph * 1.7 + transformed.z * 9.0)) * ${amp.toFixed(4)} * hh * swA; transformed.z += sin(swT * 0.9 + ph * 1.3) * ${(amp * 0.6).toFixed(4)} * hh * swA; }`); }; };
  for (const n of ['leaf_a', 'leaf_b', 'leaf_c', 'leaf_young', 'stem', 'stem_low', 'petal', 'petal_core']) swayOn(M(n), 0.02);
  for (const n of ['weed', 'weed_b']) swayOn(M(n), 0.06);
  for (const n of ['leaf_a', 'leaf_b', 'leaf_c', 'leaf_young', 'weed', 'weed_b', 'calyx', 'petal']) { const m = M(n); if (m) { m.side = THREE.DoubleSide; m.shadowSide = THREE.DoubleSide; } }

  // 풀 포기를 뜰에 뿌린다(길 · 화단 · 도구 걸이 · 수돗가 자리는 비운다)
  const tufts = [];
  if (L2 && Q.grass > 0) O('proto_tuft').visible = false;      // look 2 는 낱 풀잎 잔디를 깐다(가장 낮은 수준에서만 예전 풀 포기)
  else { const proto = O('proto_tuft'); proto.visible = false; const r = rng(77), dummy = new THREE.Object3D(), path = X.path;
    const dPath = (x, y) => { let d = 9; for (let i = 0; i < path.length - 1; i++) { const [ax, ay] = path[i], [bx, by] = path[i + 1], vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); d = Math.min(d, Math.hypot(x - ax - vx * t, y - ay - vy * t)); } return d; };
    const spots = [];
    for (let k = 0; k < 9000 && spots.length < 2600; k++) {
      const near = r() < 0.6, x = near ? -4 + r() * 8 : -5 + r() * 13.4, y = near ? -2.2 + r() * 5 : -4 + r() * 9.2;
      if (dPath(x, y) < 0.62 + r() * 0.12) continue; if (Math.abs(x) < 0.82 && y > 0.1 && y < 1.1) continue;
      if (Math.abs(x - X.rack[0]) < 0.85 && Math.abs(y - X.rack[1]) < 0.16) continue; if (Math.abs(x - X.sink[0]) < 0.62 && Math.abs(y - X.sink[1]) < 0.36) continue;
      if (Math.hypot(x - X.stool[0], y - X.stool[1]) < 0.26 || Math.hypot(x - X.basket[0], y - X.basket[1]) < 0.2) continue;
      spots.push([x, y, 0.7 + r() * 0.9, r() * 6.28]);
    }
    proto.traverse((pm) => { if (!pm.isMesh) return; swayOn(pm.material, 0.16, true); pm.material.side = THREE.DoubleSide;
      const im = new THREE.InstancedMesh(pm.geometry, pm.material, spots.length);
      spots.forEach(([x, y, s, a], i) => { dummy.position.copy(B(x, y, 0)); dummy.rotation.set(0, a, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
      im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; im.count = Math.round(spots.length * Q.tufts); scene.add(im); tufts.push(im); });
  }

  // ── 빛
  const hemi = new THREE.HemisphereLight(0xdcecff, 0x8f9a6a, 0.55); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dc, 3.0);
  const sunAt = B(0, 0.6, 0); sun.position.copy(sunAt).add(B(7, -9, 13).normalize().multiplyScalar(30)); sun.target.position.copy(sunAt); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -5, near: 2, far: 70 });
  let look2 = null;
  if (L2) {      // 맑은 아침: 해는 화면 왼쪽 뒤에서 낮게, 그늘은 하늘빛으로 푸르스름하게
    sun.position.copy(sunAt).add(B(...L2.SUN2).normalize().multiplyScalar(30)); sun.shadow.radius = 4.5; sun.shadow.bias = -0.0022; sun.shadow.normalBias = 0.035; Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
    hemi.groundColor.set(0x9aa772); scene.fog = new THREE.FogExp2(0xe9eee6, 0.026);
    for (const n of ['trees', 'school', 'ivy', 'yard']) O(n).traverse((o) => { if (o.isMesh) o.castShadow = false; });      // 낮은 해에 학교 벽과 먼 나무의 그림자가 뜰을 덮지 않게
    look2 = L2.setupLook2({ scene, root, M, O, X, B, rng, texG, swayOn, sun, Q });
  }
  const moon = new THREE.DirectionalLight(0x9fb6e6, 0); moon.position.copy(B(-6, -4, 10)); scene.add(moon);

  // 밤낮: k 0 낮 → 0.28 해 질 녘 → 0.5 밤 → 0.76 새벽 → 1 낮
  const KEY = [
    { k: 0.0, top: 0x4f93d8, mid: 0xb4d6f1, low: 0xdce9f1, sun: 0xfff1dc, si: 3.0, hi: 0.55, hc: 0xdcecff, n: 0, ex: 1.0, cl: 0xfffcf7 },
    { k: 0.28, top: 0x4a6fae, mid: 0xe7b08c, low: 0xf6c89a, sun: 0xffb37a, si: 1.5, hi: 0.42, hc: 0xe6c8c0, n: 0, ex: 0.95, cl: 0xffd9c0 },
    { k: 0.5, top: 0x101c3c, mid: 0x1e3058, low: 0x33466c, sun: 0x7f95c8, si: 0.0, hi: 0.2, hc: 0x7f95c8, n: 1, ex: 0.9, cl: 0x4a5a82 },
    { k: 0.76, top: 0x5b84c0, mid: 0xf0c4a4, low: 0xfbe0b8, sun: 0xffc696, si: 1.6, hi: 0.42, hc: 0xe6d2c8, n: 0, ex: 0.96, cl: 0xffe6d2 },
    { k: 1.0, top: 0x4f93d8, mid: 0xb4d6f1, low: 0xdce9f1, sun: 0xfff1dc, si: 3.0, hi: 0.55, hc: 0xdcecff, n: 0, ex: 1.0, cl: 0xfffcf7 },
  ];
  if (L2) KEY.splice(0, KEY.length, ...L2.KEY2);
  const ca = new THREE.Color(), cb = new THREE.Color();
  const mixHex = (a, b, t, out) => out.copy(ca.set(a)).lerp(cb.set(b), t);
  function setTime(k) {
    k = Math.max(0, Math.min(1, k)); let i = 0; while (i < KEY.length - 2 && k > KEY[i + 1].k) i++;
    const a = KEY[i], b = KEY[i + 1], t = sm(a.k, b.k, k);
    mixHex(a.top, b.top, t, skyU.top.value); mixHex(a.mid, b.mid, t, skyU.mid.value); mixHex(a.low, b.low, t, skyU.low.value); mixHex(a.cl, b.cl, t, skyU.cloud.value);
    mixHex(a.sun, b.sun, t, sun.color); sun.intensity = lerp(a.si, b.si, t); hemi.intensity = lerp(a.hi, b.hi, t); mixHex(a.hc, b.hc, t, hemi.color);
    skyU.night.value = lerp(a.n, b.n, t); moon.intensity = 0.5 * skyU.night.value; renderer.toneMappingExposure = lerp(a.ex, b.ex, t);
    scene.environmentIntensity = (L2 ? 0.72 : 0.5) * lerp(0.5, 1, Math.min(1, sun.intensity / 3));     // 낮에 구운 둘레 빛이 밤을 밝히지 않게
    if (L2) scene.fog.color.copy(skyU.low.value).lerp(skyU.mid.value, 0.6);
    st.time = k;
  }

  // ── 자라는 모습. stage 0 흙 둔덕 · 1 떡잎 · 2 잎 네댓 · 3 지지대와 꽃 · 4 초록 열매 · 5 빨간 열매 넷 초록 둘
  const plants = [0, 1, 2].map((i) => ({ s: [null, O(`p${i}_s1`), O(`p${i}_s2`), O(`p${i}_s3`), O(`p${i}_s4`)], stake: O(`stake${i}`), mound: O(`mound${i}`), hole: O(`hole${i}`), seed: O(`seed${i}`), stage: -1, soil: 'flat' }));
  const fruitGreen = new THREE.Color(0x6fa23c), fruitRed = new THREE.Color(0xd9372a);
  const RED = [0, 1, 3, 4];            // 익는 넷. 2와 5는 아직 초록
  const fruits = X.fruits.map((f, k) => { const o = O(`fruit${k}`), home = o.position.clone(); let m = null;
    o.traverse((c) => { if (c.isMesh && c.material.name === 'fruit') { m = c.material = c.material.clone(); m.roughness = L2 ? 0.13 : 0.22; m.envMapIntensity = L2 ? 1.7 : 1.3; } });
    return { o, m, home, plant: f[0], red: RED.includes(k), at: 'plant', ripe: 0 }; });
  const setRipe = (k) => { for (const f of fruits) { f.ripe = f.red ? k : k * 0.12; f.m.color.copy(fruitGreen).lerp(fruitRed, f.ripe); } };
  // soil: 'flat' 고른 흙 · 'hole' 판 구멍 · 'seed' 씨가 든 구멍 · 'mound' 덮은 둔덕
  function setSoil(i, v) { const p = plants[i]; p.soil = v; p.hole.visible = v === 'hole' || v === 'seed'; p.seed.visible = v === 'seed'; p.mound.visible = v === 'mound'; }
  function setStage(i, stage, scale = 1) {
    const p = plants[i]; p.stage = stage; const body = Math.min(4, stage);
    for (let n = 1; n <= 4; n++) { p.s[n].visible = n === body; if (n === body) p.s[n].scale.setScalar(scale * (L2 && n === 1 ? 1.35 : 1)); }      // look 2: 떡잎이 멀리서도 읽히게 조금 크게
    p.stake.visible = stage >= 3; p.stake.scale.setScalar(stage >= 3 ? 1 : 0.01);
    if (stage >= 1) setSoil(i, 'flat'); else if (stage === 0) setSoil(i, 'mound');
    for (const f of fruits) if (f.plant === i && f.at === 'plant') { f.o.visible = stage >= 4; f.o.scale.setScalar(stage >= 4 ? scale : 0.01); }
  }
  function setGarden(stage, scale = 1) { for (let i = 0; i < 3; i++) setStage(i, stage, scale); setRipe(stage >= 5 ? 1 : 0); }
  for (const f of fruits) { f.o.visible = false; }
  const weeds = [O('weed0'), O('weed1')]; weeds.forEach((w) => { w.visible = false; });
  const bug = O('ladybug'); bug.visible = false;
  const tomorrow = O('tomorrow'); tomorrow.visible = false;
  for (let i = 0; i < 3; i++) setSoil(i, 'flat');
  for (const p of plants) p.mound.scale.set(1.5, 2.3, 1.5);     // 둔덕이 멀리서도 보이게
  setGarden(-1);

  // ── 주변이 비치는 그림
  const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  function bakeEnv() { const pm = new THREE.PMREMGenerator(renderer); const cc = new THREE.CubeCamera(0.2, 110, cube); cc.position.copy(B(0, -0.6, 1.2)); cc.update(renderer, scene); scene.environment = pm.fromCubemap(cube.texture).texture; scene.environmentIntensity = 0.5; pm.dispose(); }

  // ── 아이: 편의점의 아이 그대로. 걸음과 숨쉬기는 모델의 것, 쪼그려 앉기 · 손 뻗기 · 기울이기는 여기서 뼈를 덧돌린다
  const boneOf = (rootO, n) => { const re = new RegExp('^' + n.replace('.', '[.]?') + '(_[0-9]+)?$'); let hit = null; rootO.traverse((o) => { if (!hit && o.isBone && re.test(o.name)) hit = o; }); return hit; };
  function makeActor(src, ghost) {
    const o = ghost ? SkeletonUtils.clone(src) : src; const holder = new THREE.Group(); holder.add(o); o.position.set(0, 0, 0); scene.add(holder);
    o.traverse((c) => { if (c.isMesh) { c.castShadow = !ghost; c.receiveShadow = !ghost; c.frustumCulled = false;
      if (ghost) { const one = (m) => { const g = m.clone(); g.transparent = true; g.opacity = 0; g.depthWrite = false; return g; }; c.material = Array.isArray(c.material) ? c.material.map(one) : one(c.material); c.renderOrder = 4; } } });
    const mixer = new THREE.AnimationMixer(o), clips = {};
    for (const c of people.animations) if (c.name.startsWith('kid_')) clips[c.name.slice(4)] = mixer.clipAction(c);
    const a = { holder, root: o, mixer, clips, now: null, x: 0, y: 0, yaw: 0, want: null, path: null, seg: 0, end: null, bones: {}, ghost,
      G: { reach: 0, T: V(), reachL: 0, TL: V(), crouch: 0, lean: 0, carry: 0, carryL: 0, nod: 0, rub: 0 }, opacity: ghost ? 0 : 1 };
    for (const n of ['hips', 'spine', 'chest', 'neck', 'head', 'upperarm.L', 'forearm.L', 'hand.L', 'upperarm.R', 'forearm.R', 'hand.R', 'thigh.L', 'shin.L', 'foot.L', 'thigh.R', 'shin.R', 'foot.R']) a.bones[n] = boneOf(o, n);
    return a;
  }
  const kidSrc = people.scene.getObjectByName('kid');
  const kid = makeActor(kidSrc, false), friend = makeActor(kidSrc, true); friend.holder.visible = false;
  const play = (a, clip, fade = 0.3) => { if (!a.clips[clip] || a.now === clip) return; const next = a.clips[clip]; next.reset().play(); if (a.now) a.clips[a.now].crossFadeTo(next, fade, false); a.now = clip; };
  play(kid, 'idle', 0); play(friend, 'idle', 0);
  const badge = (() => { let c = null; kid.root.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m.name === 'kid_badgebg') c = m.color; }); }); return c; })();
  if (badge && M('ribbon')) M('ribbon').color.copy(badge);
  const turn = (a, b, k) => { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * Math.min(1, k); };
  const fwdOf = (a) => V(Math.sin(a.yaw), 0, Math.cos(a.yaw));
  const yawTo = (a, x, y) => Math.atan2(x - a.x, -(y - a.y));
  function place(a, x, y, yaw) { a.x = x; a.y = y; if (yaw != null) { a.yaw = yaw; a.want = null; } a.path = null; a.holder.position.copy(B(x, y, 0)); a.holder.rotation.y = a.yaw; }
  // 걸어가기: pts = [[x, y], …], 다 가면 yaw 로 돌아서고 end 를 부른다
  function walk(a, pts, yaw, end) { if (!pts.length || (pts.length === 1 && Math.hypot(pts[0][0] - a.x, pts[0][1] - a.y) < 0.04)) { a.want = yaw; end && end(); return; } a.path = pts; a.seg = 0; a.end = end; a.endYaw = yaw; play(a, 'walk', 0.25); }
  function moveTick(a, dt) {
    if (a.path) { let d = 0.95 * S.pace * dt;
      while (d > 0 && a.path) { const [tx, ty] = a.path[a.seg], dx = tx - a.x, dy = ty - a.y, L = Math.hypot(dx, dy);
        if (L <= d) { a.x = tx; a.y = ty; d -= L; if (++a.seg >= a.path.length) { a.path = null; play(a, 'idle', 0.35); a.want = a.endYaw; const e = a.end; a.end = null; e && e(); } }
        else { a.x += dx / L * d; a.y += dy / L * d; a.want = Math.atan2(dx, -dy); d = 0; } } }
    if (a.want != null) a.yaw = turn(a.yaw, a.want, dt * 5);
    a.holder.position.x = a.x; a.holder.position.z = -a.y; a.holder.rotation.y = a.yaw;
  }
  const pb = V(), pc = V(), dq = new THREE.Quaternion(), wq = new THREE.Quaternion(), pq = new THREE.Quaternion(), lq = new THREE.Quaternion(), AX = V(1, 0, 0);
  function aim(b, ch, dir, w) {
    if (!b || !ch || w <= 0.002) return; b.updateWorldMatrix(true, true);
    pb.setFromMatrixPosition(b.matrixWorld); pc.setFromMatrixPosition(ch.matrixWorld); pc.sub(pb).normalize();
    dq.setFromUnitVectors(pc, dir); b.getWorldQuaternion(wq).premultiply(dq); b.parent.getWorldQuaternion(pq).invert().multiply(wq); b.quaternion.slerp(pq, Math.min(1, w)); b.updateWorldMatrix(false, true);
  }
  const wpos = (o, out = V()) => { o.updateWorldMatrix(true, false); return out.setFromMatrixPosition(o.matrixWorld); };
  const POSE = { thigh: 1.75, shin: 2.25, foot: 0.5, spine: 0.34 };
  let footBase = null;
  function pose(a, t) {
    const g = a.G, bn = a.bones; a.holder.position.y = 0; a.holder.updateMatrixWorld(true);
    const f = fwdOf(a), right = V().crossVectors(f, UP);
    if (a === kid && footBase == null) footBase = Math.min(wpos(bn['foot.L']).y, wpos(bn['foot.R']).y);
    if (g.crouch > 0.002) {     // 쪼그려 앉기: 넓적다리는 앞으로, 정강이는 뒤로 접고, 발이 땅에 닿게 몸을 내린다
      const c = g.crouch;
      for (const s of ['L', 'R']) {
        const th = bn['thigh.' + s], sh = bn['shin.' + s], ft = bn['foot.' + s];
        aim(th, sh, V(0, -Math.cos(POSE.thigh * c), 0).addScaledVector(f, Math.sin(POSE.thigh * c)).addScaledVector(right, (s === 'L' ? -1 : 1) * 0.16 * c).normalize(), 1);
        aim(sh, ft, V(0, -Math.cos((POSE.thigh - POSE.shin) * c), 0).addScaledVector(f, Math.sin((POSE.thigh - POSE.shin) * c)).addScaledVector(right, (s === 'L' ? -1 : 1) * 0.05 * c).normalize(), 1);
      }
      const low = Math.min(wpos(bn['foot.L']).y, wpos(bn['foot.R']).y); a.holder.position.y = (footBase ?? 0.05) - low; a.holder.updateMatrixWorld(true);
    }
    const lean = g.lean + g.crouch * POSE.spine;
    if (lean > 0.002) aim(bn.spine, bn.chest, V().copy(UP).multiplyScalar(Math.cos(lean)).addScaledVector(f, Math.sin(lean)).normalize(), 1);
    if (g.nod > 0.002) aim(bn.neck, bn.head, V().copy(UP).multiplyScalar(Math.cos(g.nod * 0.5)).addScaledVector(f, Math.sin(g.nod * 0.5)).normalize(), 1);
    for (const [s, k, Tt, cy] of [['R', g.reach, g.T, g.carry], ['L', g.reachL, g.TL, g.carryL]]) {
      const ua = bn['upperarm.' + s], fa = bn['forearm.' + s], ha = bn['hand.' + s], sd = s === 'R' ? 1 : -1;
      if (cy > 0.002) { aim(ua, fa, V(0, -1, 0).addScaledVector(f, 0.3).addScaledVector(right, 0.1 * sd).normalize(), cy); aim(fa, ha, V().copy(f).addScaledVector(UP, -0.25).addScaledVector(right, -0.08 * sd).normalize(), cy); }
      if (k > 0.002) { const sp = wpos(ua); aim(ua, fa, V().copy(Tt).sub(sp).normalize().addScaledVector(UP, -0.2).addScaledVector(right, 0.12 * sd).normalize(), k); aim(fa, ha, V().copy(Tt).sub(wpos(fa)).normalize(), k); }
    }
    if (g.rub > 0.002) {        // 두 손을 몸 앞에 모아 문지른다
      const c = wpos(bn.chest).addScaledVector(f, 0.24).addScaledVector(UP, -0.14);
      for (const [s, sd] of [['R', 1], ['L', -1]]) { const ua = bn['upperarm.' + s], fa = bn['forearm.' + s], ha = bn['hand.' + s], tgt = V().copy(c).addScaledVector(right, sd * (0.015 + 0.02 * Math.sin(t * 7 + (sd > 0 ? 0 : 2)))).addScaledVector(UP, 0.02 * Math.sin(t * 7 + sd));
        aim(ua, fa, V().copy(tgt).sub(wpos(ua)).normalize().addScaledVector(UP, -0.35).addScaledVector(right, 0.3 * sd).normalize(), g.rub); aim(fa, ha, V().copy(tgt).sub(wpos(fa)).normalize(), g.rub); }
    }
  }
  const hand = (a, s = 'R', out = V()) => wpos(a.bones['hand.' + s], out);
  function setGhost(k) { friend.opacity = k; friend.holder.visible = k > 0.01; friend.root.traverse((c) => { if (c.isMesh) (Array.isArray(c.material) ? c.material : [c.material]).forEach((m) => { m.opacity = k * 0.5; }); }); }

  // ── 도구와 물건. at: 'home'(제자리) · 'hand'(손에) · 'free'(flow 가 자리를 정함)
  const prop = (name, grip, yawOff = 0) => { const o = O(name); return { name, o, home: o.position.clone(), homeQ: o.quaternion.clone(), at: 'home', grip: V(...grip), yawOff, tilt: 0, roll: 0, side: 'R', who: kid }; };
  const props = { trowel: prop('trowel', [0, -0.06, 0]), can: prop('can', [0, 0.222, 0], -Math.PI / 2), gloves: prop('gloves', [0, -0.05, 0]), packet: prop('packet', [0, 0, 0]), basket: prop('basket', [0, 0.29, 0]) };
  const gloveHands = ['L', 'R'].map((s) => { const g = O('glove_hand').clone(); g.visible = false; scene.add(g); if (s === 'L') g.scale.x = -1; return { s, o: g }; }); O('glove_hand').visible = false;
  const gq = new THREE.Quaternion(), gq2 = new THREE.Quaternion(), ZN = V(0, 0, -1), tmpV = V(), tmpV2 = V();
  function propTick() {
    for (const p of Object.values(props)) {
      if (p.at !== 'hand') continue; const a = p.who, h = hand(a, p.side, tmpV);
      gq.setFromAxisAngle(UP, a.yaw + p.yawOff); gq2.setFromAxisAngle(p.name === 'can' ? V(0, 0, 1) : AX, p.name === 'can' ? -p.tilt : p.tilt); gq.multiply(gq2);
      p.o.quaternion.copy(gq); tmpV2.copy(p.grip).applyQuaternion(gq); p.o.position.copy(h).sub(tmpV2);
    }
    for (const g of gloveHands) { if (!g.o.visible) continue; const fa = wpos(kid.bones['forearm.' + g.s], tmpV), h = hand(kid, g.s, tmpV2); tmpV.subVectors(h, fa).normalize(); g.o.quaternion.setFromUnitVectors(ZN, tmpV); g.o.position.copy(h).addScaledVector(tmpV, -0.012); }
  }
  const take = (name, side = 'R', who = kid) => { const p = props[name]; p.at = 'hand'; p.side = side; p.who = who; p.tilt = 0; p.o.visible = true; };
  const putHome = (name) => { const p = props[name]; p.at = 'home'; p.o.position.copy(p.home); p.o.quaternion.copy(p.homeQ); p.o.visible = true; };
  const wear = (on) => { gloveHands.forEach((g) => { g.o.visible = on; }); props.gloves.o.visible = !on; props.gloves.at = on ? 'worn' : 'home'; if (!on) putHome('gloves'); };

  // ── 물: 물뿌리개의 가는 물줄기와 수도꼭지의 물
  const dropTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.5, 'rgba(225,242,255,0.6)'); r.addColorStop(1, 'rgba(225,242,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const ND = 90, dropPos = new Float32Array(ND * 3), dropGeo = new THREE.BufferGeometry(); dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPos, 3));
  const drops = new THREE.Points(dropGeo, new THREE.PointsMaterial({ map: dropTex, size: 0.022, transparent: true, opacity: 0.85, depthWrite: false, color: 0xe6f4ff, sizeAttenuation: true })); drops.frustumCulled = false; drops.visible = false; scene.add(drops);
  const pour = { on: 0, from: V(), to: V() }, dr = rng(5), dph = Array.from({ length: ND }, () => [dr(), (dr() - 0.5) * 0.05, (dr() - 0.5) * 0.05]);
  const spout = (out = V()) => out.set(0.262, 0.2, 0).applyQuaternion(props.can.o.quaternion).add(props.can.o.position);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.0075, 1, 10, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xdff0fb, roughness: 0.05, transparent: true, opacity: 0.55, envMapIntensity: 2 })); stream.visible = false; scene.add(stream);
  const tap = { on: 0, want: 0 }, tapTop = B(...X.tap), basinY = X.basin_z;
  const lever = O('lever');
  function waterTick(dt) {
    drops.visible = pour.on > 0.02;
    if (drops.visible) { const g = 9.8, a = pour.from, b = pour.to, fall = Math.max(0.05, a.y - b.y), T = Math.sqrt(2 * fall / g);
      for (let i = 0; i < ND; i++) { const ph = (dph[i][0] + st.t * 1.6) % 1, on = dph[i][0] < pour.on ? 1 : 0, t = ph * T; dropPos[i * 3] = lerp(a.x, b.x, ph) + dph[i][1] * ph; dropPos[i * 3 + 1] = on ? a.y - 0.5 * g * t * t : -5; dropPos[i * 3 + 2] = lerp(a.z, b.z, ph) + dph[i][2] * ph; }
      dropGeo.attributes.position.needsUpdate = true; }
    tap.on += (tap.want - tap.on) * Math.min(1, dt * 4); stream.visible = tap.on > 0.03;
    if (stream.visible) { const L = (tapTop.y - basinY - 0.004) * Math.min(1, tap.on * 1.4); stream.scale.set(0.6 + 0.4 * tap.on, L, 0.6 + 0.4 * tap.on); stream.position.set(tapTop.x, tapTop.y - L / 2, tapTop.z); }
    lever.rotation.x = -0.5 * tap.on;
  }

  // ── 눌러야 할 곳의 은은한 빛, 바닥의 발자국
  const haloTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,220,120,0.10)'); gr.addColorStop(0.5, 'rgba(255,212,100,0.78)'); gr.addColorStop(0.72, 'rgba(255,218,124,0.35)'); gr.addColorStop(1, 'rgba(255,218,124,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); })();
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); halo.renderOrder = 9; scene.add(halo);
  const H = { on: 0, want: 0, at: V(), size: 0.3, pulse: 0 };
  const footTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const g = c.getContext('2d'); g.fillStyle = 'rgba(255,214,110,0.95)'; g.beginPath(); g.ellipse(32, 36, 17, 27, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 78, 12, 13, 0, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })();
  const feet = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.15), new THREE.MeshBasicMaterial({ map: footTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 3; scene.add(m); return m; });
  const FT = { on: 0, want: 0 };
  function footsTo(x, y) { const dx = x - kid.x, dy = y - kid.y, L = Math.hypot(dx, dy), n = Math.min(feet.length, Math.max(0, Math.floor(L / 0.3))), a = Math.atan2(dx, -dy);
    feet.forEach((m, i) => { m.visible = i < n; if (i >= n) return; const t = (i + 1) / (n + 0.6), sd = i % 2 ? 1 : -1; m.position.copy(B(kid.x + dx * t + Math.cos(a) * 0.07 * sd, kid.y + dy * t + Math.sin(a) * 0.07 * sd, 0.022)); m.rotation.z = -a + Math.PI; }); FT.want = n ? 1 : 0; }

  // ── 누르는 곳(보이지 않는 덩이)
  const hits = [];
  const hit = (name, pos, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(pos); m.name = name; scene.add(m); hits.push(m); return m; };
  const HIT = {};
  for (const n of ['trowel', 'can', 'gloves']) HIT[n] = hit(n, B(...X.hooks[n]).add(V(0, n === 'can' ? -0.12 : -0.14, 0.02)), n === 'can' ? 0.2 : 0.17);
  X.plants.forEach((p, i) => { HIT['spot' + i] = hit('spot' + i, B(p[0], p[1], p[2] + 0.1), 0.2); });
  HIT.packet = hit('packet', B(...X.packet), 0.13); HIT.tap = hit('tap', B(X.tap[0], X.tap[1] + 0.06, X.tap[2] + 0.07), 0.14); HIT.soap = hit('soap', B(...X.soap), 0.1); HIT.towel = hit('towel', B(X.towel[0], X.towel[1], X.towel[2] - 0.13), 0.17);
  HIT.basket = hit('basket', B(X.basket[0], X.basket[1], 0.12), 0.2); HIT.bed = hit('bed', B(0, 0.6, 0.2), 0.75);
  X.weeds.forEach((w, i) => { HIT['weed' + i] = hit('weed' + i, B(w[0], w[1], X.soil_z + 0.04), 0.1); });
  fruits.forEach((f, k) => { HIT['fruit' + k] = hit('fruit' + k, f.home.clone(), 0.055); });
  HIT.bug = hit('bug', V(), 0.07); HIT.hands = hit('hands', V(), 0.16);

  // ── 덧칠(편의점과 같은 차례): 먼 곳 흐림 · 맞닿는 곳의 그늘 · 빛 번짐 · 색
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) });
  const composer = new EffectComposer(renderer, rt);
  const pass = new RenderPass(scene, camera); composer.addPass(pass);
  let sceneBuffer = null; { const r0 = pass.render.bind(pass); pass.render = (r, w, rd, ...rest) => { sceneBuffer = rd; return r0(r, w, rd, ...rest); }; }
  const gtao = new GTAOPass(scene, camera, 4, 4); gtao.output = GTAOPass.OUTPUT.Default;
  gtao.updateGtaoMaterial({ radius: 0.22, distanceExponent: 1.3, thickness: 1.0, scale: 1.2, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  const dof = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: 0.08 }, far: { value: 120 }, focus: { value: L2 ? 5.6 : 6 }, range: { value: L2 ? 5 : 14 }, maxR: { value: L2 ? 5 : 2.2 }, px: { value: new THREE.Vector2(1, 1) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: L2 ? L2.DOF2 : `uniform sampler2D tDiffuse, tDepth; uniform float near, far, focus, range, maxR; uniform vec2 px; varying vec2 vUv;
      float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
      void main(){ float z = lin(texture2D(tDepth, vUv).x); float r = clamp((z - focus) / range, 0.0, 1.0) * maxR;
        vec4 c = texture2D(tDiffuse, vUv); if (r < 0.15) { gl_FragColor = c; return; }
        vec3 s = c.rgb; float w = 1.0;
        for (int i = 0; i < 10; i++) { float a = float(i) * 2.399963; float q = sqrt((float(i) + 0.5) / 10.0); vec2 o = vec2(cos(a), sin(a)) * q * r * px;
          float zz = lin(texture2D(tDepth, vUv + o).x); float k = step(focus, zz); s += texture2D(tDiffuse, vUv + o).rgb * k; w += k; }
        gl_FragColor = vec4(s / w, c.a); }`,
  });
  { const r0 = dof.render.bind(dof); dof.render = (...a) => { dof.uniforms.tDepth.value = sceneBuffer ? sceneBuffer.depthTexture : null; return r0(...a); }; }
  composer.addPass(dof); composer.addPass(gtao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), L2 ? 0.2 : 0.16, L2 ? 0.6 : 0.5, L2 ? 1.0 : 1.1); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: L2 ? L2.GRADE2 : 'uniform sampler2D tDiffuse; uniform float sat, gain; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain; gl_FragColor = vec4(g, c.a); }',
  });
  composer.addPass(grade);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  // ── 카메라. 화면 「나」: 화단, 아이의 어깨 너머 조금 위
  const view = (v) => ({ pos: B(v[0], v[1], v[2]), look: B(v[3], v[4], v[5]), zoom: v[6] || 1 });
  const VIEWS = L2 ? L2.CAMS2 : { bed: X.cam_bed, rack: X.cam_rack, sink: X.cam_sink };
  const cam = { ...view(VIEWS.bed), to: view(VIEWS.bed) };
  // look 2 는 세 화면만 좁은 화각으로 당겨 찍는다. 흐름이 자리를 직접 주는 가까운 화면은 지금과 같은 화각으로 보이게 맞춘다
  const camTo = (v, snap) => { const t = view(Array.isArray(v) ? v : VIEWS[v]); if (L2 && Array.isArray(v)) t.zoom *= VFOV / vfov; cam.to = t; if (snap || S.calm) { cam.pos.copy(t.pos); cam.look.copy(t.look); cam.zoom = t.zoom; } };
  let W = 0, Hh = 0;
  const fovFor = (aspect) => (aspect >= 16 / 9 ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(vfov) / 2) * (16 / 9) / aspect)) : vfov);
  function resize(w, h, dpr = 1) {
    const px = Math.min(dpr, Q.px) * (Q.px < 1 ? Q.px : 1);
    const pw = Math.max(2, Math.round(w * px)), ph = Math.max(2, Math.round(h * px));
    if (pw === W && ph === Hh) return; W = pw; Hh = ph;
    renderer.setPixelRatio(1); renderer.setSize(W, Hh, false); composer.setSize(W, Hh); gtao.setSize(W, Hh);
    camera.aspect = W / Hh; cam.baseFov = fovFor(camera.aspect); camera.fov = cam.baseFov * cam.zoom; camera.updateProjectionMatrix();
    dof.uniforms.px.value.set(1 / W, 1 / Hh); dof.uniforms.near.value = camera.near; dof.uniforms.far.value = camera.far;
    gtao.enabled = Q.ao; bloom.enabled = Q.bloom; dof.enabled = Q.dof; smaa.enabled = Q.smaa;
  }
  function applySense(d) {
    grade.uniforms.sat.value = [0.55, 0.82, 1.0][d.color] ?? 1; grade.uniforms.gain.value = [0.97, 1.0, 1.03][d.color] ?? 1;
    S.calm = d.motion === 0; S.people = [0.35, 0.7, 1][d.motion] ?? 1; S.pace = [0.8, 0.92, 1][d.motion] ?? 1; swayU.swA.value = [0.25, 0.7, 1][d.motion] ?? 1;
  }

  // ── 무당벌레: 잎 위를 천천히 걷는다(flow 가 길을 준다)
  const BUG = 2.4;     // 무당벌레는 화면에서 보이게 진짜보다 크게
  const bugS = { on: false, a: V(), b: V(), k: 0, fly: 0 };
  function bugTick() {
    if (!bug.visible) return; const p = tmpV.copy(bugS.a).lerp(bugS.b, bugS.k); p.y += Math.sin(bugS.k * Math.PI) * 0.012;
    if (bugS.fly > 0) { p.y += bugS.fly * bugS.fly * 0.9; p.x += bugS.fly * 0.5; p.z -= bugS.fly * 0.35; bug.scale.setScalar(Math.max(0.01, BUG * (1 - bugS.fly * 0.6))); } else bug.scale.setScalar(BUG);
    bug.position.copy(p); bug.rotation.set(0, Math.atan2(-(bugS.b.z - bugS.a.z), bugS.b.x - bugS.a.x), 0.25); HIT.bug.position.copy(p);
  }

  function tick(dt) {
    st.t += dt; skyU.t.value = st.t; swayU.swT.value = st.t;
    for (const a of [kid, friend]) { if (a === friend && !friend.holder.visible) continue; moveTick(a, dt); a.mixer.update(dt * (a.now === 'walk' ? S.pace : S.people)); pose(a, st.t); }
    propTick(); waterTick(dt); bugTick(); if (look2) look2.tick(st.t, S.calm, 1 - skyU.night.value);
    H.on += (H.want - H.on) * Math.min(1, dt * 1.6); H.pulse = Math.max(0, H.pulse - dt * 0.7);
    halo.material.opacity = Math.min(1, H.on * 0.9 + Math.sin(Math.min(1, H.pulse) * Math.PI) * 0.8); halo.visible = halo.material.opacity > 0.01;
    if (halo.visible) { halo.position.copy(H.at); halo.quaternion.copy(camera.quaternion); halo.scale.setScalar(H.size * (1 + 0.04 * Math.sin(st.t * 1.2))); }
    FT.on += (FT.want - FT.on) * Math.min(1, dt * 1.5); feet.forEach((m) => { m.material.opacity = FT.on * 0.8; }); if (FT.on < 0.01 && FT.want === 0) feet.forEach((m) => { m.visible = false; });
    HIT.hands.position.copy(hand(kid, 'R', tmpV)).lerp(hand(kid, 'L', tmpV2), 0.5);
    const k = S.calm ? 1 : 1 - Math.exp(-dt * 1.9 * S.pace);
    cam.pos.lerp(cam.to.pos, k); cam.look.lerp(cam.to.look, k); cam.zoom += (cam.to.zoom - cam.zoom) * k;
    if (Math.abs(camera.fov - cam.baseFov * cam.zoom) > 0.01) { camera.fov = cam.baseFov * cam.zoom; camera.updateProjectionMatrix(); }
    const sway = S.calm ? 0 : 0.008 * S.people;
    camera.position.set(cam.pos.x + Math.sin(st.t * 0.31) * sway, cam.pos.y + Math.sin(st.t * 0.23 + 1) * sway * 0.6, cam.pos.z); camera.lookAt(cam.look);
  }
  function render() { composer.render(); }
  // 작은 그림 한 장(순서 띠 · 팻말 · 끝 화면의 단추). v = [x, y, z, lx, ly, lz] 블렌더 좌표
  function snapshot(v, w = 160, h = 120, fov = 40) {
    const keep = [camera.position.clone(), camera.quaternion.clone(), camera.fov, halo.visible, FT.on];
    camera.position.copy(B(v[0], v[1], v[2])); camera.lookAt(B(v[3], v[4], v[5])); camera.fov = fov; halo.visible = false; feet.forEach((m) => { m.material.opacity = 0; }); camera.updateProjectionMatrix();
    composer.render();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const sw = renderer.domElement.width, sh = renderer.domElement.height, a = w / h; let cw = sw, ch = sw / a; if (ch > sh) { ch = sh; cw = sh * a; }
    g.drawImage(renderer.domElement, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, w, h);
    camera.position.copy(keep[0]); camera.quaternion.copy(keep[1]); camera.fov = keep[2]; halo.visible = keep[3]; camera.updateProjectionMatrix();
    return c;
  }
  // 팻말 · 씨 봉지 · 「내일」 팻말의 그림. 팻말과 봉지는 이 텃밭의 다 익은 방울토마토를 찍은 것이다
  function pictures() {
    const keepK = st.time; setTime(0);
    const before = plants.map((p) => p.stage), vis = [kid.holder.visible, tomorrow.visible]; kid.holder.visible = false; tomorrow.visible = false; setGarden(5);
    const f = fruits[0].home, shot = snapshot([f.x + 0.03, -f.z - 0.3, f.y + 0.05, f.x + 0.012, -f.z, f.y - 0.004], 320, 256, 17);
    before.forEach((s2, i) => setStage(i, s2)); setRipe(before[0] >= 5 ? 1 : 0); kid.holder.visible = vis[0]; tomorrow.visible = vis[1];
    const mk = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = false; return t; };
    const round = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    M('sign_face').map = mk(320, 256, (g) => { if (look2) { look2.sign(g, 320, 256); return; } g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, 320, 256); g.save(); round(g, 12, 12, 296, 232, 18); g.clip(); g.drawImage(shot, 12, 12, 296, 232); g.restore(); }); M('sign_face').color.set(0xffffff); M('sign_face').needsUpdate = true;
    const pm = M('packet_pic'); const pk = O('packet'), tmw = O('tomorrow');
    const picMat = (o, t) => o.traverse((c) => { if (c.isMesh && c.material.name === 'packet_pic') { c.material = pm.clone(); c.material.map = t; c.material.color.set(0xffffff); } });
    picMat(pk, mk(224, 256, (g) => { g.fillStyle = '#f3ead6'; g.fillRect(0, 0, 224, 256); g.save(); round(g, 16, 30, 192, 196, 16); g.clip(); g.drawImage(shot, 40, 0, 240, 256, 16, 30, 192, 196); g.restore(); }));
    // 「내일」: 달과 별이 있는 밤에서 해가 뜬 아침으로. 낱말 없이 색으로만
    picMat(tmw, mk(264, 204, (g) => { const a = g.createLinearGradient(0, 0, 264, 0); a.addColorStop(0, '#22335e'); a.addColorStop(0.46, '#3b4f84'); a.addColorStop(0.56, '#f2c79a'); a.addColorStop(1, '#bfe0f4'); g.fillStyle = a; g.fillRect(0, 0, 264, 204);
      const glow = (x, y, r, c0, c1) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
      glow(64, 84, 46, 'rgba(255,246,214,0.5)', 'rgba(255,246,214,0)'); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(64, 84, 26, 0, 7); g.fill(); g.fillStyle = '#2c3f70'; g.beginPath(); g.arc(75, 76, 22, 0, 7); g.fill();
      g.fillStyle = '#fff6da'; for (const [x, y, r] of [[26, 40, 3], [104, 44, 2.4], [40, 140, 2.6], [112, 128, 3], [84, 168, 2.2]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      glow(196, 96, 70, 'rgba(255,224,130,0.75)', 'rgba(255,224,130,0)'); g.fillStyle = '#ffd35a'; g.beginPath(); g.arc(196, 96, 34, 0, 7); g.fill();
      g.fillStyle = '#7fae52'; g.fillRect(132, 170, 132, 34); g.fillStyle = '#31466f'; g.fillRect(0, 170, 132, 34); }));
    setTime(keepK ?? 0);
  }

  setTime(0);
  resize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  place(kid, ...X.stand_home);
  tick(0); bakeEnv(); pictures();

  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName];
    sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    tufts.forEach((im) => { im.count = Math.round(im.instanceMatrix.count * Q.tufts); }); if (look2) look2.setQuality(Q);
    const w = W, h = Hh; W = 0; resize(opt.width || w, opt.height || h, opt.dpr || 1); return true;
  }
  const ray = new THREE.Raycaster();
  // 화면 자리(0~1이 아니라 화면 점). 말풍선을 아이 머리 위에 놓을 때 쓴다
  const screenOf = (v) => { const p = v.clone().project(camera); return p.z > 1 ? null : [(p.x / 2 + 0.5) * W, (0.5 - p.y / 2) * Hh]; };
  // 잘 보이는 화면 검사: 겨냥할 것(상자, 블렌더 좌표)이 화면 가운데에서 얼마나 떨어졌는지 · 얼마나 큰지 · 가리는 것이 있는지
  function sight(box) {
    camera.updateMatrixWorld(true); const [cx, cy, cz] = box.c, [sx, sy, sz] = box.s, P = [];
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) for (const dz of [-1, 1]) P.push(B(cx + dx * sx / 2, cy + dy * sy / 2, cz + dz * sz / 2).project(camera));
    const xs = P.map((p) => p.x), ys = P.map((p) => p.y), c = B(cx, cy, cz).project(camera);
    const solid = []; scene.traverse((o) => { if (!o.isMesh || hits.includes(o) || !o.material || o.material.visible === false || o.material.opacity < 0.2) return; let a = o, ok = true; while (a) { if (!a.visible) { ok = false; break; } a = a.parent; } if (ok) solid.push(o); });
    const blocked = [], from = camera.position.clone(), R = Math.max(sx, sy, sz) * 0.75;
    for (const t of [[0, 0, 0], [-1, 0, 0], [1, 0, 0], [0, 0, 1], [0, 0, -1]]) { const to = B(cx + t[0] * sx * 0.4, cy, cz + t[2] * sz * 0.4), d = to.clone().sub(from), L = d.length(); ray.set(from, d.normalize()); ray.far = Math.max(0.05, L - R);
      const h = ray.intersectObjects(solid, false)[0]; if (h) blocked.push(h.object.name || h.object.parent.name || '?'); }
    ray.far = Infinity; const k = kid.holder.position.clone().add(V(0, 0.7, 0)).project(camera);
    return { off: Math.abs(c.x) / 2, offY: Math.abs(c.y) / 2, h: (Math.max(...ys) - Math.min(...ys)) / 2, w: (Math.max(...xs) - Math.min(...xs)) / 2, blocked, kid: [+(k.x / 2 + 0.5).toFixed(2), +(0.5 - k.y / 2).toFixed(2)] };
  }
  const pick = (nx, ny) => { ray.setFromCamera(new THREE.Vector2(nx, ny), camera); return ray.intersectObjects(hits, false).map((h) => h.object.name); };
  return {
    THREE, B, V, scene, camera, renderer, tick, render, resize, applySense, lower, snapshot, pick, sight, screenOf, X, S, st, cam, camTo, VIEWS, setTime,
    plants, fruits, weeds, bug, bugS, tomorrow, setStage, setGarden, setSoil, setRipe, wet: wetU, RED,
    kid, friend, play, place, walk, turn, yawTo, fwdOf, hand, setGhost, props, take, putHome, wear, gloveHands, pour, spout, tap, HIT, H, FT, footsTo, O, M, POSE,
    get quality() { return qName; }, look: L2 ? 2 : 1,
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
