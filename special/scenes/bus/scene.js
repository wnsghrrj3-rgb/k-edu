// 버스 타고 가기 장면. 횡단보도와 같은 동네의 길이다(같은 길 · 같은 나무 · 같은 하늘).
// 편의점의 거리(../store/assets/store.glb)와 횡단보도가 이어 붙인 길(../crossing/assets/crossing.glb)을 그대로 읽어 쓰고(고치지 않는다),
// 그 위에 이 장면의 것(assets/bus.glb: 초록 시내버스 · 정류장 기둥 · 긴 의자 · 귀 덮개)과 칠(노란 선), 번호 판 · 정류장 띠의 그림을 더한다.
// 좌표는 블렌더(X 오른쪽 · Y 가게 쪽 · Z 위)를 three(X · Y 위 · −Z)로 옮긴다. B(x, y, z).
// 버스 안의 자리는 버스 좌표로 적는다(X 앞 · Y 왼쪽(기사 쪽) · Z 위, 길바닥이 0). 버스는 늘 +X 로 달리므로 세계 자리 = 버스 자리 + (버스 x, LANE_Y, 길 높이).
// 타고 가는 동안 길은 진짜로 달리지 않는다: 동네(town)를 감추고 길가 그림 두 장과 바닥(tread)이 옆으로 흐른다.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { makeTextures } from '../store/textures.js';
import { plateDraw, stripDraw, signDraw } from './draw.js?v=4';
import { BASE_LOOK } from './setup.js?v=2';
import { LANE_Y, CURB_Y, LINE_Y, STOP_A, STOP_D, POLE_A, POLE_D, POLE_Y } from './route.js?v=1';

const B = (x, y, z = 0) => new THREE.Vector3(x, z, -y);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sm = (a, b, x) => ease((x - a) / (b - a));
const UP = V(0, 1, 0);

const QUALITY = {
  high: { px: 1.5, shadow: 4096, ao: true, bloom: true, dof: true, smaa: true },
  mid: { px: 1.0, shadow: 2048, ao: true, bloom: true, dof: false, smaa: true },
  low: { px: 0.8, shadow: 1024, ao: false, bloom: false, dof: false, smaa: false },
};
function noise2(seed) {
  const h = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return n - Math.floor(n); };
  const n1 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v; };
  return (x, y) => n1(x, y) * 0.5 + n1(x * 2.13, y * 2.13) * 0.3 + n1(x * 4.37, y * 4.37) * 0.2;
}

export { LANE_Y, CURB_Y, LINE_Y, STOP_A, STOP_D };
export const PANO_LEN = 104, NEAR_Y = -13.3;

export async function createScene(canvas, opt = {}) {
  const base = opt.base || './assets/', storeBase = opt.storeBase || '../store/assets/', xingBase = opt.xingBase || '../crossing/assets/';
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot, alpha: !!opt.shot });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 140);

  const loader = new GLTFLoader(), img = (src) => new Promise((res) => { const t = new THREE.TextureLoader().load(src, () => res(t), undefined, () => res(null)); });
  const [storeG, storeD, people, xingG, X, busG, BD, panoFar, panoNear] = await Promise.all([
    loader.loadAsync(storeBase + 'store.glb'), fetch(storeBase + 'store.json').then((r) => r.json()), loader.loadAsync(storeBase + 'people.glb'),
    loader.loadAsync(xingBase + 'crossing.glb'), fetch(xingBase + 'crossing.json').then((r) => r.json()),
    loader.loadAsync(base + 'bus.glb'), fetch(base + 'bus.json').then((r) => r.json()),
    opt.pano === false ? null : img('img/pano_far.webp'), opt.pano === false ? null : img('img/pano_near.webp'),
  ]);
  const tex = makeTextures(renderer), RZ = X.road.z, FLOOR = BD.floor, STEP = BD.step;
  const town = new THREE.Group(); town.name = 'town'; scene.add(town);       // 동네의 서 있는 것 모두. 타고 가는 동안 감춘다

  // ── 하늘(횡단보도와 같다). 버스를 따라간다
  const sky = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x4f93d8) }, mid: { value: new THREE.Color(0xb4d6f1) }, low: { value: new THREE.Color(0xefe9de) } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top, mid, low; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
      void main(){ float y = d.y; vec3 c = mix(low, mid, smoothstep(-0.02, 0.22, y)); c = mix(c, top, smoothstep(0.2, 0.9, y));
        vec2 p = d.xz / max(y + 0.18, 0.05) * 1.15; float k = smoothstep(0.52, 0.78, fbm(p + vec2(3.0, 1.0))) * smoothstep(0.03, 0.3, y);
        c = mix(c, vec3(1.0, 0.99, 0.97), k * 0.8); gl_FragColor = vec4(c, 1.0); }`,
  }));
  scene.add(sky);

  // ── 편의점과 그 거리(횡단보도 장면이 하는 재질 손보기를 그대로)
  const root = storeG.scene; town.add(root);
  const mats = new Map();
  root.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => mats.set(m.name, m)); });
  const M = (n) => mats.get(n);
  const setMap = (n, t, rep, extra = {}) => { const m = M(n); if (!m) return; m.map = t.map || null; m.normalMap = t.normal || null; m.roughnessMap = t.rough || null; if (t.rough) m.roughness = 1; if (t.map) m.color.set(extra.tint || 0xffffff); Object.assign(m, extra.set || {}); [t.map, t.normal, t.rough].forEach((x) => { if (x) x.repeat.set(rep, rep); }); m.needsUpdate = true; };
  setMap('floor_tile', tex.tile, 1 / 1.2, { set: { envMapIntensity: 1.7 } });
  setMap('sidewalk', tex.paver, 1 / 1.6); setMap('asphalt', tex.asphalt, 1 / 3);
  setMap('wood', tex.wood, 1 / 1.2); setMap('wood_dark', tex.wood, 1 / 1.2, { tint: 0xa98a6c });
  setMap('facade', tex.panel, 1 / 1.2); setMap('ceiling', tex.ceil, 1 / 1.2);
  for (const t of [tex.paver, tex.asphalt]) for (const k of ['map', 'normal', 'rough']) if (t[k]) t[k].anisotropy = 8;
  for (const n of ['wall_in', 'bldg_a', 'bldg_b', 'bldg_c', 'bldg_d']) { const m = M(n); if (m) { m.normalMap = tex.plaster; m.normalScale.set(0.25, 0.25); } }
  for (const n of ['led_panel', 'cold_led']) { const m = M(n); if (m) m.emissiveIntensity = n === 'led_panel' ? 1.5 : 1.8; }
  { const m = M('cold_in'); if (m) m.emissiveIntensity = 0.55; }
  { const m = M('signs'); if (m) { m.alphaTest = 0.5; m.transparent = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.map.anisotropy = 8; } }
  { const m = M('signs_lit'); if (m) { m.alphaTest = 0.5; m.transparent = false; m.emissiveIntensity = 0.9; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.map.anisotropy = 8; } }
  { const m = M('labels'); if (m) { m.map.anisotropy = 4; m.roughness = 0.42; m.envMapIntensity = 0.9; } }
  { const m = M('win_dark'); if (m) { m.roughness = 0.06; m.metalness = 0.0; m.envMapIntensity = 2.2; m.color.set(0x1d2a33); } }
  const glassMat = (cube, tint, baseA, k) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { env: { value: cube }, tint: { value: new THREE.Color(tint) }, baseA: { value: baseA }, k: { value: k } },
    vertexShader: 'varying vec3 wp; varying vec3 wn; void main(){ vec4 w = modelMatrix * vec4(position,1.0); wp = w.xyz; wn = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform samplerCube env; uniform vec3 tint; uniform float baseA, k; varying vec3 wp; varying vec3 wn;
      void main(){ vec3 v = normalize(wp - cameraPosition); vec3 n = normalize(wn); if (dot(n, v) > 0.0) n = -n;
        float f = 0.09 + 0.91 * pow(1.0 - max(dot(-v, n), 0.0), 5.0); vec3 r = reflect(v, n);
        vec3 e = textureCube(env, vec3(-r.x, r.y, r.z)).rgb;
        float a = clamp(baseA + f * k, 0.0, 0.95); gl_FragColor = vec4(mix(tint * 0.25, e, clamp(f * k / max(a, 0.001), 0.0, 1.0)), a); }`,
  });
  // 진열대의 상품(길 건너에서도 유리 너머로 가게 안이 차 보이게)
  const dummy = new THREE.Object3D();
  const coldLabels = M('labels').clone(); coldLabels.emissive = new THREE.Color(0xffffff); coldLabels.emissiveMap = coldLabels.map; coldLabels.emissiveIntensity = 0.22;
  const coldPlain = {};
  function instances(table, cold) {
    for (const [name, arr] of Object.entries(table)) {
      const proto = root.getObjectByName('proto_' + name); if (!proto) continue;
      proto.traverse((pm) => {
        if (!pm.isMesh) return; let mat = pm.material;
        if (cold) { if (mat.name === 'labels') mat = coldLabels; else { coldPlain[mat.name] ||= Object.assign(mat.clone(), { emissive: mat.color.clone(), emissiveIntensity: 0.25 }); mat = coldPlain[mat.name]; } }
        const im = new THREE.InstancedMesh(pm.geometry, mat, arr.length / 4);
        for (let i = 0; i < arr.length; i += 4) { dummy.position.set(arr[i], arr[i + 2], -arr[i + 1]); dummy.rotation.set(0, arr[i + 3], 0); dummy.updateMatrix(); im.setMatrixAt(i / 4, dummy.matrix); }
        im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; town.add(im);
      });
    }
  }
  instances(storeD.inst, false); instances(storeD.inst_cold, true);
  root.traverse((o) => { if (o.name && o.name.startsWith('proto_')) o.visible = false; });
  root.traverse((o) => {
    if (!o.isMesh) return; const n = o.material.name;
    o.receiveShadow = !/glass|signs|led|sky/.test(n);
    o.castShadow = !/glass|signs|led_panel|cold_led|ceiling/.test(n) && o.parent?.name !== 'ceil' && o.name !== 'ceil';
  });

  // ── 횡단보도 장면이 이어 붙인 길 · 신호등 · 가로수. 차 넷 가운데 둘만 건너편 차선에서 가끔 지나간다
  const xr = xingG.scene; town.add(xr);
  const xm = new Map(); xr.traverse((o) => { if (o.isMesh) xm.set(o.material.name, o.material); });
  const paints = {};
  xr.traverse((o) => {
    if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; const n = o.material.name;
    if (n.startsWith('car_paint_')) { paints[n] ||= new THREE.MeshPhysicalMaterial({ name: n, color: o.material.color, roughness: 0.34, metalness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.5 }); o.material = paints[n]; }
    if (n === 'x_lens') o.castShadow = false;
  });
  const carGlass = new THREE.MeshPhysicalMaterial({ name: 'car_glass', color: 0x0c1114, roughness: 0.04, metalness: 0, ior: 2.3, envMapIntensity: 2.4 });
  xr.traverse((o) => { if (o.isMesh && o.material.name === 'car_glass') o.material = carGlass; });
  { const same = { x_asphalt: 'asphalt', x_sidewalk: 'sidewalk', x_curb: 'curb', x_line: 'road_line', x_bldg_a: 'bldg_d', x_bldg_b: 'bldg_c' };
    xr.traverse((o) => { if (o.isMesh && same[o.material.name] && M(same[o.material.name])) o.material = M(same[o.material.name]); }); }
  { const m = xm.get('x_win'); if (m) { m.roughness = 0.06; m.metalness = 0; m.envMapIntensity = 2.2; } }
  { const m = xm.get('car_head'); if (m) m.emissiveIntensity = 0.12; }
  for (const n of ['x_leaf_a', 'x_leaf_b', 'x_leaf_c']) { const m = xm.get(n), s = M(n.slice(2)); if (m && s) m.color.copy(s.color); }
  const cars = {};
  for (const name of Object.keys(X.cars)) { const o = cars[name] = xr.getObjectByName(name); if (o) { o.userData.wheels = []; o.traverse((c) => { if (/_wheel\d$/.test(c.name)) o.userData.wheels.push(c); }); o.visible = false; } }

  // ── 길 위의 칠: 그림 한 장을 길 면 바로 위에 깐다
  function decal(parent, x0, x1, y0, y1, z, ppm, fn, set = {}) {
    const W = Math.max(2, Math.round((x1 - x0) * ppm)), H = Math.max(2, Math.round((y1 - y0) * ppm));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const r = fn(x0 + (px + 0.5) / W * (x1 - x0), y1 - (py + 0.5) / H * (y1 - y0)), i = (py * W + px) * 4;
      d[i] = r[0]; d[i + 1] = r[1]; d[i + 2] = r[2]; d[i + 3] = Math.max(0, Math.min(1, r[3])) * 255;
    }
    g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.78, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, ...set }));
    m.rotation.x = -Math.PI / 2; m.position.copy(B((x0 + x1) / 2, (y0 + y1) / 2, z)); m.receiveShadow = true; m.renderOrder = 2; parent.add(m); return m;
  }
  const nA = noise2(3), nB = noise2(11), nC = noise2(29);
  const LN = X.lanes, XW = X.xwalk;
  const track = (y) => { let k = 0; for (const ly of [LN.near.y, LN.far.y]) for (const s of [-0.78, 0.78]) { const d = (y - ly - s) / 0.26; k = Math.max(k, Math.exp(-d * d)); } return k; };
  const worn = (x, y, edge) => {
    const big = nA(x * 1.7, y * 1.7), mid = nB(x * 7, y * 7), fine = nC(x * 38, y * 38), t = track(y);
    let a = sm(0, 0.018 + mid * 0.02, edge) * (0.96 - 0.3 * sm(0.45, 0.8, big) - t * (0.2 + 0.38 * mid));
    if (fine > 0.74) a *= 0.45 + 0.5 * (1 - sm(0.74, 0.9, fine));
    const dirt = 1 - 0.1 * big - t * 0.16 * mid;
    return [236 * dirt, 233 * dirt, 222 * dirt, a];
  };
  decal(town, XW.x0, XW.x1, X.road.y0 + 0.2, X.road.y1 - 0.2, RZ + 0.006, 90, (x, y) => {
    const u = ((y - XW.first + XW.bar / 2) % XW.pitch + XW.pitch) % XW.pitch; if (u > XW.bar) return [0, 0, 0, 0];
    return worn(x, y, Math.min(u, XW.bar - u, x - XW.x0, XW.x1 - x));
  });
  for (const [ln, ya, yb] of [[LN.near, X.road.y0 + 0.22, X.road.mid - 0.16], [LN.far, X.road.mid + 0.16, X.road.y1 - 0.22]])
    decal(town, ln.stop - 0.22, ln.stop + 0.22, ya, yb, RZ + 0.006, 80, (x, y) => worn(x, y, Math.min(x - ln.stop + 0.22, ln.stop + 0.22 - x, y - ya, yb - y)));
  for (const ye of [X.road.y0 + 0.32, X.road.y1 - 0.32])
    for (const [xa, xb] of [[-51, -25], [-25, XW.x0 - 0.5], [XW.x1 + 0.5, 25], [25, 51]])
      decal(town, xa, xb, ye - 0.075, ye + 0.075, RZ + 0.006, 50, (x, y) => { const r = worn(x, y * 3, Math.min(y - ye + 0.075, ye + 0.075 - y, x - xa, xb - x)); return [r[0] * 0.95, r[1] * 0.78, r[2] * 0.26, r[3] * 0.9]; });
  // 노란 선: 인도 가장자리의 굵은 선. 아이가 서는 자리는 늘 이 뒤다(두 정류장 모두)
  const yellow = (x, y, x0, x1) => { const k = sm(0, 0.014, Math.min(y - (LINE_Y - 0.085), LINE_Y + 0.085 - y, x - x0, x1 - x)); if (k <= 0) return [0, 0, 0, 0]; const mid = nB(x * 9, y * 9), fine = nC(x * 46, y * 46); return [240, 192 + mid * 12, 40, k * (0.94 - 0.2 * sm(0.5, 0.85, nA(x * 3, y * 3))) * (fine > 0.82 ? 0.7 : 1)]; };
  for (const [x0, x1] of [[STOP_A - 9.2, STOP_A + 3.4], [STOP_D - 5.4, STOP_D + 6.0]]) decal(town, x0, x1, LINE_Y - 0.1, LINE_Y + 0.1, 0.004, 110, (x, y) => yellow(x, y, x0, x1), { roughness: 0.7 });

  // ── 신호등: 이 장면에서는 걷는 사람 빨강 · 차 초록으로 그대로 있다(횡단보도는 멀리 보일 뿐이다)
  { const figure = (col) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#040506'; g.fillRect(0, 0, 128, 128); g.strokeStyle = g.fillStyle = col; g.lineCap = 'round';
      g.beginPath(); g.arc(64, 25, 12, 0, 7); g.fill(); const line = (w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
      line(23, 64, 50, 64, 75); line(8, 46, 47, 44, 76); line(8, 82, 47, 84, 76); line(10, 57, 79, 56, 114); line(10, 71, 79, 72, 114); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const stand = figure('#ff4a38');
    for (const S of [X.signal_far, X.signal_near]) { const yaw = S.face < 0 ? 0 : Math.PI;
      for (const [k, on] of [['red', 1], ['green', 0]]) { const [x, y, z, w] = S[k]; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: stand, color: on ? 0xffffff : 0x111111 })); m.material.color.multiplyScalar(on ? 1.4 : 0.6); m.position.copy(B(x, y, z)); m.rotation.y = yaw; town.add(m); } }
    for (const S of [X.car_signal_far, X.car_signal_near]) { const set = S.lamps.map(([x, y, z, w]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 24), new THREE.MeshBasicMaterial({ color: 0x111111 })); m.position.copy(B(x, y, z)); m.rotation.y = S.face_x > 0 ? Math.PI / 2 : -Math.PI / 2; town.add(m); return m; }); if (S.face_x > 0) set.reverse(); set[0].material.color.set(0x1a0d0c); set[1].material.color.set(0x191508); set[2].material.color.set(0x3cf09a); } }

  // ── 빛: 맑은 낮. 해는 횡단보도와 같은 쪽. 그늘을 재는 네모는 보는 곳(focus)을 따라간다
  const hemi = new THREE.HemisphereLight(0xdcecff, 0xa89c8a, 0.55); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.9);
  const sunDir = B(-9, -2.6, 12).normalize(); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -15, near: 2, far: 80 }); sun.shadow.radius = 3;
  const focus = { x: STOP_A, got: 1e9 };
  function sunTo(x) { const sx = Math.round(x / 2) * 2; if (sx === focus.got) return; focus.got = sx; const at = B(sx + 1.5, -9.5, 0); sun.position.copy(at).addScaledVector(sunDir, 38); sun.target.position.copy(at); sun.target.updateMatrixWorld(); sky.position.x = sx; }
  sunTo(focus.x);

  // ── 주변이 비치는 그림
  const cube = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const glassA = glassMat(cube.texture, 0xcfe6e6, 0.05, 1.0), glassC = glassMat(cube.texture, 0xdff2f6, 0.04, 0.5), glassMeshes = [];
  root.traverse((o) => { if (o.isMesh && /^glass/.test(o.material.name)) { o.material = o.material.name === 'glass_cold' ? glassC : glassA; o.renderOrder = 5; glassMeshes.push(o); } });
  const busGlass = glassMat(cube.texture, 0xd8ecec, 0.035, 0.75);

  // ── 버스. 초록 3번(나무)이 우리 버스이고, 주황 7번(해)은 수준 층 3에서 먼저 오는 다른 버스다
  const busProto = busG.scene.getObjectByName('bus');
  const bm = new Map(); busG.scene.traverse((o) => { if (o.isMesh) bm.set(o.material.name, o.material); });
  { const p = bm.get('bus_paint'); if (p) { p.roughness = 0.36; p.metalness = 0.2; p.envMapIntensity = 1.3; } for (const n of ['bus_light']) { const m = bm.get(n); if (m) m.emissiveIntensity = 2.2; } { const m = bm.get('bus_head'); if (m) m.emissiveIntensity = 0.15; }
    for (const n of ['bus_seat']) { const m = bm.get(n); if (m) m.roughness = 0.9; } }
  const plateTex = (num) => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, t, num }; };
  const LOOK = opt.look || BASE_LOOK;      // 우리 버스 · 다른 버스의 번호와 색, 정류장 이름(맞추기 한 장에서 온다). 버스 파일은 다시 굽지 않고 여기서 다시 칠한다
  function makeBus(src, look, paint) {
    const num = look.num;
    const o = src; scene.add(o);
    const b = { o, num, x: -60, v: 0, door: { f: 0, fw: 0, r: 0, rw: 0 }, leaves: {}, wheels: [], hits: {}, lamp: {}, plates: {} };
    o.traverse((c) => {
      if (c.isMesh) { c.castShadow = !/glass|light|plate|strip_panel/.test(c.material.name); c.receiveShadow = !/glass|light/.test(c.material.name); c.frustumCulled = false;
        if (c.material.name === 'bus_glass') { c.material = busGlass; c.renderOrder = 5; c.castShadow = false; }
        else if (paint && c.material.name === 'bus_paint') { paint.m ||= Object.assign(c.material.clone(), { name: 'bus_paint' }); paint.m.color.set(paint.color); c.material = paint.m; } }
      if (/^door_[fr]_[ab]$/.test(c.name)) { b.leaves[c.name.slice(5)] = c; c.userData.p0 = c.position.clone(); }
      if (/^bus_wheel\d$/.test(c.name)) b.wheels.push(c);
    });
    // 번호 판 셋: 색 · 숫자 · 그림이 같이 있다. 그늘에서도 읽히게 스스로 조금 빛난다
    for (const n of ['plate_front', 'plate_side', 'plate_rear']) { const c = o.getObjectByName(n); if (!c) continue; const mesh = c.isMesh ? c : c.children.find((k) => k.isMesh); if (!mesh) continue;
      const pt = plateTex(num); pt.c.width = n === 'plate_side' ? 384 : 640; pt.c.height = n === 'plate_side' ? 256 : 140; plateDraw(pt.c, look, n === 'plate_side' ? 'tall' : 'wide'); pt.t.needsUpdate = true;
      pt.t.flipY = false;      // 모델의 그림 자리 그대로(앞 · 뒤 판은 거꾸로 서 있었다. 3은 뒤집혀도 3이라 드러나지 않았고, 두 자리 번호에서 드러난다)
      mesh.material = new THREE.MeshStandardMaterial({ map: pt.t, emissive: 0xffffff, emissiveMap: pt.t, emissiveIntensity: 0.55, roughness: 0.6 }); mesh.castShadow = false; b.plates[n] = mesh; }
    return b;
  }
  const bus7src = busProto.clone(true);
  const bus3 = makeBus(busProto, LOOK.ours, LOOK.ours.paint == null ? null : { color: LOOK.ours.paint }), bus7 = makeBus(bus7src, LOOK.other, LOOK.other.paint == null ? null : { color: LOOK.other.paint });
  // 주황 버스는 겉만 쓰인다: 안의 작은 것들은 그리지 않는다
  for (const n of ['strip_panel', 'bell', 'bell_lamp', 'card_reader', 'card_lamp']) { const c = bus7.o.getObjectByName(n); if (c) c.visible = false; }
  bus7.o.visible = false;
  const leafW = { f: BD.doors.front.leaf, r: BD.doors.rear.leaf };
  function tickBus(b, dt) {
    b.x += b.v * dt; b.o.position.copy(B(b.x, LANE_Y, RZ));
    if (b.v) for (const w of b.wheels) w.rotation.z -= b.v * dt / BD.wheel_r;
    for (const d of ['f', 'r']) { b.door[d] += Math.sign(b.door[d + 'w'] - b.door[d]) * Math.min(Math.abs(b.door[d + 'w'] - b.door[d]), dt * 0.9 * S.pace);
      const k = b.door[d], out = ease(Math.min(1, k * 3.2)), slide = ease(clamp((k - 0.18) / 0.82, 0, 1));
      for (const [s, sg] of [['a', 1], ['b', -1]]) { const leaf = b.leaves[d + '_' + s]; if (leaf) leaf.position.copy(leaf.userData.p0).add(B(sg * (leafW[d] + 0.01) * slide, -0.075 * out, 0)); } }
  }
  // 버스 안의 등 · 벨 · 카드 대는 곳의 불 · 정류장 띠
  const lampMat = (name, color) => { const c = bus3.o.getObjectByName(name); if (!c) return null; const mesh = c.isMesh ? c : c.children.find((k) => k.isMesh); if (!mesh) return null; mesh.material = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, emissive: color, emissiveIntensity: 0, roughness: 0.3 }); mesh.castShadow = false; return mesh.material; };
  const bellLamp = lampMat('bell_lamp', 0xff3a2a), cardLamp = lampMat('card_lamp', 0x3cf07a);
  const fxs = { bell: 0, bellWant: 0, bellGlow: 0, card: 0, cardWant: 0, stripGlow: 0, stripWant: 0, lineGlow: 0, lineWant: 0, hold: 0 };
  for (const [x, y] of [[2.4, 0], [-0.2, 0], [-2.8, 0]]) { const p = new THREE.PointLight(0xfff4e4, 2.0, 5.5, 1.5); p.position.copy(B(x, y, FLOOR + 2.0)); bus3.o.add(p); }
  // 벨의 자리. 자리가 없는 날에는 아이가 잡는 기둥에도 벨을 하나 단다(창가의 벨은 손이 닿지 않는다)
  const bellAt = B(BD.bell[0], BD.bell[1] - 0.05, BD.bell[2]);
  function poleBell() {
    const bn = bus3.o.getObjectByName('bell'), ln = bus3.o.getObjectByName('bell_lamp'); if (!bn) return; const at = B(BD.bell[0], BD.bell[1], BD.bell[2]), g = new THREE.Group();
    for (const n of [bn, ln]) { if (!n) continue; const c = n.clone(true); c.position.sub(at); g.add(c); }
    g.rotation.y = Math.PI / 2; g.position.copy(B(BD.pole_hold[0] + 0.035, BD.pole_hold[1], FLOOR + 1.02)); bus3.o.add(g); bellAt.copy(B(BD.pole_hold[0] + 0.09, BD.pole_hold[1], FLOOR + 1.02)); if (HIT.bell) HIT.bell.position.copy(bellAt);
  }
  const strip = { c: document.createElement('canvas'), pos: 0, drawn: -1, glowDrawn: -1, mesh: null };
  { strip.c.width = 1024; strip.c.height = 128; const t = new THREE.CanvasTexture(strip.c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; strip.t = t;
    const c = bus3.o.getObjectByName('strip_panel'), mesh = c && (c.isMesh ? c : c.children.find((k) => k.isMesh));
    if (mesh) { mesh.material = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.5, roughness: 0.7 }); mesh.castShadow = false; strip.mesh = mesh; }
    // 띠의 뒷면(버스 밖에서 창 너머로 보이는 쪽)은 글씨가 뒤집혀 보이므로 민판으로 덮는다
    { const st = BD.strip, back = new THREE.Mesh(new THREE.PlaneGeometry(st.x1 - st.x0 + 0.04, st.z1 - st.z0 + 0.04), new THREE.MeshStandardMaterial({ color: 0xe9ecee, roughness: 0.8 })); back.rotation.y = Math.PI; back.position.copy(B((st.x0 + st.x1) / 2, st.y + 0.035, (st.z0 + st.z1) / 2)); bus3.o.add(back); }
    // 같은 띠를 통로 위에 한 장 더 건다(천장에 매단 안내판): 창 위의 띠는 앉은 자리 바로 위라 화면에서 누워 보이고 내릴 곳 칸이 화면 밖으로 나간다. 이 판은 아이 뒤쪽 통로 위에서 앞을 보고 있어 내릴 곳 이름이 바로 읽힌다
    { const w = 1.6, h = w / 8, g = new THREE.Group(), face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3, roughness: 0.7 })), frame = new THREE.MeshStandardMaterial({ color: 0x59646b, roughness: 0.6 });
      face.position.x = 0.021; face.rotation.y = Math.PI / 2; g.add(face, new THREE.Mesh(new THREE.BoxGeometry(0.04, h + 0.05, w + 0.05), frame));
      for (const z of [-w * 0.36, w * 0.36]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), frame); rod.position.set(0, h / 2 + 0.15, z); g.add(rod); }
      g.position.copy(B(0.3, 0.36, BD.ceil - 0.25 - h / 2)); bus3.o.add(g); strip.board = face; strip.boardAt = g; } }

  // ── 정류장: 기둥(위의 판에 버스 그림과 번호) · 긴 의자. 타는 곳과 내리는 곳은 동네에 서 있고, 지나가는 정류장의 기둥은 길과 함께 흐른다
  const proto = (n) => busG.scene.getObjectByName(n);
  function stopPole(kind) {
    const o = proto('stop_pole').clone(true); o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    const sg = o.getObjectByName('stop_sign'), cv = document.createElement('canvas'); cv.width = cv.height = 256; signDraw(cv, kind, LOOK); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = false;      // 판의 그림이 거꾸로 서 있었다(버스가 뒤집혀 보였다). 번호가 두 자리가 되면 바로 드러나므로 바로 세운다
    if (sg) sg.traverse((c) => { if (c.isMesh) { c.material = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 }); c.castShadow = false; } });
    scene.add(o); return o;
  }
  const poles = { a: stopPole('start'), bakery: stopPole('via1'), play: stopPole('via2'), d: stopPole('to') };
  poles.a.position.copy(B(STOP_A + POLE_A, POLE_Y, 0)); poles.d.position.copy(B(STOP_D + POLE_D, POLE_Y, 0)); poles.bakery.position.copy(B(0, POLE_Y, 0)); poles.play.position.copy(B(0, POLE_Y, 0)); poles.bakery.visible = poles.play.visible = false;
  const benches = [];
  for (const [x, y] of [[STOP_A - 3.3, -14.62], [STOP_D + 3.4, -14.62]]) { const o = proto('stop_bench').clone(true); o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); o.position.copy(B(x, y, 0)); town.add(o); benches.push(o); }
  for (const n of ['stop_pole', 'stop_bench', 'earmuff']) { const o = proto(n); if (o) o.visible = false; }

  // ── 타고 가는 동안의 길: 길가 그림 두 장(건너편 · 이쪽)과 바닥이 옆으로 흐른다. u = 흘러간 거리(m)
  const tread = new THREE.Group(); tread.visible = false; scene.add(tread);
  const tr = { u: 0, v: 0, k: 0, want: 0, mats: [] };
  { const fade = (m) => { m.transparent = true; m.opacity = 0; tr.mats.push(m); return m; };
    const pano = (t, y, flip) => { if (!t) return null; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1); t.anisotropy = 8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(PANO_LEN * 2, 14), fade(new THREE.MeshBasicMaterial({ map: t, toneMapped: true, alphaTest: 0.02 }))); m.position.copy(B(0, y, RZ + 7)); if (flip) m.rotation.y = Math.PI; m.renderOrder = 1; tread.add(m); return t; };
    tr.far = pano(panoFar, X.road.y1 + 0.02, false); tr.near = pano(panoNear, NEAR_Y, true);
    const cl = (t, rx, ry) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c; };
    const flat = (w, d, y, z, mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.copy(B(0, y, z)); m.receiveShadow = true; tread.add(m); return m; };
    const L = PANO_LEN * 2, rw = X.road.y1 - CURB_Y;
    tr.road = { map: cl(tex.asphalt.map, L / 3, rw / 3), n: tex.asphalt.normal && cl(tex.asphalt.normal, L / 3, rw / 3), r: tex.asphalt.rough && cl(tex.asphalt.rough, L / 3, rw / 3) };
    flat(L, rw, (X.road.y1 + CURB_Y) / 2, RZ + 0.004, fade(new THREE.MeshStandardMaterial({ map: tr.road.map, normalMap: tr.road.n, roughnessMap: tr.road.r, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })));
    tr.walk = { map: cl(tex.paver.map, L / 1.6, 1.0), n: tex.paver.normal && cl(tex.paver.normal, L / 1.6, 1.0), r: tex.paver.rough && cl(tex.paver.rough, L / 1.6, 1.0) };
    flat(L, CURB_Y - NEAR_Y, (CURB_Y + NEAR_Y) / 2, 0.004, fade(new THREE.MeshStandardMaterial({ map: tr.walk.map, normalMap: tr.walk.n, roughnessMap: tr.walk.r, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })));
    // 길 가운데의 끊긴 흰 줄
    { const c = document.createElement('canvas'); c.width = 256; c.height = 8; const g = c.getContext('2d'); g.fillStyle = 'rgba(232,228,214,0.86)'; g.fillRect(0, 0, 80, 8); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(L / 6, 1); tr.dash = t;
      flat(L, 0.15, X.road.mid, RZ + 0.008, fade(new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.3, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); }
    // 인도 턱 · 노란 선 · 길 가장자리 줄(끊기지 않으니 흐르지 않아도 된다)
    const bar = (y0, y1, z0, z1, color, rough = 0.8) => { const m = new THREE.Mesh(new THREE.BoxGeometry(L, z1 - z0, y1 - y0), fade(new THREE.MeshStandardMaterial({ color, roughness: rough }))); m.position.copy(B(0, (y0 + y1) / 2, (z0 + z1) / 2)); m.receiveShadow = true; tread.add(m); };
    bar(CURB_Y, X.road.y0, RZ, 0.024, 0x9c9890); bar(LINE_Y - 0.085, LINE_Y + 0.085, 0.004, 0.012, 0xe9bc30, 0.7); bar(X.road.y0 + 0.25, X.road.y0 + 0.39, RZ + 0.004, RZ + 0.01, 0xd9b04a, 0.8); }
  const world = { ride: false };
  function tickTread(dt) {
    tr.u += tr.v * dt;
    tr.k += Math.sign(tr.want - tr.k) * Math.min(Math.abs(tr.want - tr.k), dt * (S.cut ? 9 : 1.6));
    const on = tr.k > 0.001; tread.visible = on; town.visible = tr.k < 0.999; for (const b of benches) b.visible = town.visible;
    if (!on) return;
    tread.position.x = bus3.x;
    for (const m of tr.mats) { m.opacity = tr.k; m.transparent = tr.k < 0.999; m.depthWrite = tr.k > 0.5; }
    const m1 = (v) => ((v % 1) + 1) % 1; if (tr.far) tr.far.offset.x = m1((bus3.x - PANO_LEN / 2 + tr.u) / PANO_LEN); if (tr.near) tr.near.offset.x = m1((-PANO_LEN / 2 - bus3.x - tr.u) / PANO_LEN);
    for (const t of [tr.road.map, tr.road.n, tr.road.r]) if (t) t.offset.x = (tr.u / 3) % 1; for (const t of [tr.walk.map, tr.walk.n, tr.walk.r]) if (t) t.offset.x = (tr.u / 1.6) % 1; tr.dash.offset.x = (tr.u / 6) % 1;
  }

  // ── 사람. 편의점의 모델 셋(kid · clerk · customer)을 베껴 쓴다
  const actors = {};
  function makeActor(id, src, tint = {}, hide = null) {
    const o = skClone(people.scene.getObjectByName(src)); const holder = new THREE.Group(); holder.add(o); o.position.set(0, 0, 0); scene.add(holder);
    const own = [];
    o.traverse((c) => { if (!c.isMesh) return; c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false; const part = c.material.name.replace(src + '_', ''); c.material = c.material.clone(); c.material.name = part; own.push(c.material);
      if (tint[part] != null) c.material.color.set(tint[part]); if (hide && hide.test(part)) c.visible = false; });
    const mixer = new THREE.AnimationMixer(o), clips = {};
    for (const c of people.animations) if (c.name.startsWith(src + '_')) clips[c.name.slice(src.length + 1)] = mixer.clipAction(c);
    const bones = {}; o.traverse((c) => { if (c.isBone) bones[c.name.replace(/_\d+$/, '').replace('.', '')] = c; });
    const a = { id, holder, root: o, mixer, clips, mats: own, bone: (n) => bones[n.replace('.', '')], now: '', x: 0, y: 0, z: 0, yaw: 0, want: 0, path: null, seg: 0, face: null, then: null, speed: 1, ride: false, carry: false,
      sitK: 0, sitWant: 0, seat: null, arm: { L: { t: V(), k: 0, want: 0, bend: 0.75 }, R: { t: V(), k: 0, want: 0, bend: 0.75 } }, look: { t: V(), k: 0, want: 0 }, lean: { x: 0, z: 0, wx: 0, wz: 0 }, nod: 0, opacity: 1, shown: true, head: V(), chest: V() };
    o.updateWorldMatrix(true, true); { const hb = a.bone('head'); a.headF = V(0, 0, 1).applyQuaternion(hb.getWorldQuaternion(new THREE.Quaternion()).invert()); }
    if (clips.idle) { clips.idle.play(); a.now = 'idle'; } mixer.setTime(id.length * 0.37 + id.charCodeAt(0) * 0.11); o.updateWorldMatrix(true, true);
    a.hipY = V().setFromMatrixPosition(a.bone('hips').matrixWorld).y; a.headY = V().setFromMatrixPosition(a.bone('head').matrixWorld).y;
    actors[id] = a; return a;
  }
  const BAG = /^(bag|bagtrim|badgebg|badge)$/;
  const kid = makeActor('kid', 'kid', {}, BAG);                                                                           // 목걸이 줄(cord)은 그대로 둔다: 목걸이 카드
  const guard = makeActor('guard', 'customer', { jacket: 0xd9a88c, top: 0xf3e9da, bottom: 0x6d7f96 });
  const driver = makeActor('driver', 'clerk', { top: 0xf2efe8, apron: 0x3f7fc4, aprontrim: 0x2f66a6, bottom: 0x4a5560 });   // 기사: 파란 조끼
  const pal = makeActor('pal', 'kid', { top: 0x7fb4d8, bottom: 0x8a7a66, hair: 0x3a2a22 }, BAG);                           // 먼저 와 있던 친구
  const p1 = makeActor('p1', 'customer', { jacket: 0x8fa9a0, top: 0xe9e2d2, bottom: 0x5b5148, hair: 0x4b3a2e });
  const p2 = makeActor('p2', 'clerk', { top: 0xcfb7d6, apron: 0xcfb7d6, aprontrim: 0xcfb7d6, bottom: 0x6a6f80, hair: 0x2c2622 });
  const ghost = makeActor('ghost', 'kid', { top: 0x7fb4d8, bottom: 0x8a7a66, hair: 0x3a2a22 }, BAG);                       // 본보기 친구(도움 넷째 단계에서만 비쳐 보인다)
  const extras = [];
  if (opt.full) for (let i = 0; i < 6; i++) extras.push(makeActor('e' + i, i % 2 ? 'clerk' : 'customer', [{ jacket: 0xb9a48a, bottom: 0x4f5a66 }, { top: 0xe8d9b8, apron: 0xe8d9b8, aprontrim: 0xe8d9b8 }, { jacket: 0x7f93b0, top: 0xf0ead8 }, { top: 0xb8d2c0, apron: 0xb8d2c0, aprontrim: 0xb8d2c0, hair: 0x5a4636 }, { jacket: 0xc7a0a0, bottom: 0x6b5d57, hair: 0x3a2f2a }, { top: 0xd8c7a8, apron: 0xd8c7a8, aprontrim: 0xd8c7a8, bottom: 0x57606e }][i]));

  const _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _wq = new THREE.Quaternion(), _q0 = new THREE.Quaternion();
  function aim(b, child, dir, k = 1) {
    if (!b || !child || k <= 0.001) return; _q0.copy(b.quaternion); b.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
    _a.setFromMatrixPosition(b.matrixWorld); _b.setFromMatrixPosition(child.matrixWorld).sub(_a).normalize();
    _q.setFromUnitVectors(_b, _c.copy(dir).normalize()); b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq);
    b.quaternion.copy(_pq.invert().multiply(_q).multiply(_wq)); if (k < 1) b.quaternion.copy(_q0.slerp(b.quaternion, k)); b.updateWorldMatrix(false, true);
  }
  function twist(b, axis, r) {
    if (!b || Math.abs(r) < 0.001) return; b.updateWorldMatrix(true, false); b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq);
    _q.setFromAxisAngle(axis, r); b.quaternion.copy(_pq.invert().multiply(_q).multiply(_wq)); b.updateWorldMatrix(false, true);
  }
  const fwdOf = (a, out = V()) => out.set(Math.sin(a.yaw), 0, Math.cos(a.yaw)), rightOf = (a, out = V()) => out.set(Math.cos(a.yaw), 0, -Math.sin(a.yaw));
  const D = (a, lx, ly, lz) => V(Math.cos(a.yaw) * lx + Math.sin(a.yaw) * lz, ly, -Math.sin(a.yaw) * lx + Math.cos(a.yaw) * lz);
  const yawTo = (x, y, tx, ty) => Math.atan2(tx - x, -(ty - y));
  const turn = (from, to, max) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return from + clamp(d, -max, max); };
  const play = (a, clip, fade = 0.3) => { if (!a.clips[clip] || a.now === clip) return; const next = a.clips[clip]; next.reset().play(); if (a.now && a.clips[a.now]) a.clips[a.now].crossFadeTo(next, fade, false); a.now = clip; };

  const S = { sat: 1, gain: 1, calm: false, cut: false, pace: 1, live: 1, motion: 1, sound: 1 };
  // 자리의 높이. 버스 안(버스 좌표): 문 안쪽의 낮은 단은 STEP, 그 밖은 FLOOR. 버스 밖(세계 좌표): 인도 0, 찻길 RZ
  const inBus = (lx, ly) => Math.abs(lx) < BD.len / 2 && ly > -BD.half_w - 0.02 && ly < BD.half_w;
  const onStep = (lx, ly) => ly < -BD.half_w + 0.45 && ((lx > BD.doors.front.x0 - 0.05 && lx < BD.doors.front.x1 + 0.05) || (lx > BD.doors.rear.x0 - 0.05 && lx < BD.doors.rear.x1 + 0.05));
  const zLocal = (lx, ly) => (inBus(lx, ly) ? RZ + (onStep(lx, ly) ? STEP : FLOOR) : ly + LANE_Y < CURB_Y + 0.33 ? 0 : RZ);
  const wx = (a) => a.x + (a.ride ? bus3.x : 0), wy = (a) => a.y + (a.ride ? LANE_Y : 0);
  function place(a, x, y, yaw = a.yaw, ride = false) { a.ride = ride; a.x = x; a.y = y; a.yaw = a.want = yaw; a.path = null; a.then = null; a.sitK = a.sitWant = 0; a.seat = null; a.z = ride ? zLocal(x, y) : zLocal(x - bus3.x, y - LANE_Y); if (!ride && !inBus(x - bus3.x, y - LANE_Y)) a.z = y < CURB_Y + 0.33 ? 0 : RZ; play(a, 'idle', 0); }
  function walk(a, pts, face = null, then = null) { a.face = face; a.then = then; a.sitWant = 0; a.seat = null; if (!pts || !pts.length) { arrive(a); return; } a.path = pts; a.seg = 0; if (a.clips.walk) play(a, 'walk', 0.25); }
  function arrive(a) { a.path = null; play(a, 'idle', 0.35); if (a.face != null) a.want = a.face; const t = a.then; a.then = null; if (t) t(); }
  // 앉는다. seat: { x, y, h, yaw }(버스 좌표, h 는 길바닥에서 잰 앉는 면의 높이)
  function sit(a, seat, now = false) { a.seat = seat; a.sitWant = 1; a.want = seat.yaw; a.fromX = a.x; a.fromY = a.y; a.fromZ = a.z; if (now) { a.sitK = 1; a.yaw = seat.yaw; a.x = seat.x; a.y = seat.y; } }
  function stand(a, x, y) { if (!a.seat) return; a.sitWant = 0; a.fromX = x; a.fromY = y; a.fromZ = zLocal(x, y); a.x = x; a.y = y; }
  const setShown = (a, on) => { a.shown = on; a.holder.visible = on && a.opacity > 0.01; };
  function setOpacity(a, o) { a.opacity = o; const t = o < 0.995; for (const m of a.mats) { m.transparent = t; m.opacity = o; m.depthWrite = !t || o > 0.6; } a.holder.visible = a.shown && o > 0.01; a.root.traverse((c) => { if (c.isMesh) c.castShadow = o > 0.8; }); }
  // 바깥(세계 좌표)에 선 사람을 버스 좌표로 옮겨 적는다(버스가 멈춰 있을 때만 부른다). 거꾸로도
  function toBus(a) { if (a.ride) return; a.x -= bus3.x; a.y -= LANE_Y; a.ride = true; if (a.path) a.path = a.path.map((p) => [p[0] - bus3.x, p[1] - LANE_Y]); }
  function toWorld(a) { if (!a.ride) return; a.x += bus3.x; a.y += LANE_Y; a.ride = false; }

  function tickActor(a, dt) {
    a.mixer.update(dt * (a.now === 'walk' ? S.pace : S.live));
    if (a.path) { let d = 0.82 * a.speed * S.pace * dt;
      while (d > 0 && a.path) { const [tx, ty] = a.path[a.seg], dx = tx - a.x, dy = ty - a.y, L = Math.hypot(dx, dy);
        if (L <= d) { a.x = tx; a.y = ty; d -= L; if (++a.seg >= a.path.length) arrive(a); } else { a.x += dx / L * d; a.y += dy / L * d; if (!a.keep) a.want = Math.atan2(dx, -dy); d = 0; } } }
    if (a.carry && tr.v > 0) { if (a.path) { a.path = null; play(a, 'idle', 0.3); } a.x -= tr.v * dt; }                                       // 지나가는 정류장에 내린 사람은 길과 함께 뒤로 흘러간다
    a.yaw = turn(a.yaw, a.want, dt * 4.2 * S.pace);
    a.sitK += Math.sign(a.sitWant - a.sitK) * Math.min(Math.abs(a.sitWant - a.sitK), dt * 0.9 * S.pace);
    const k = ease(a.sitK), lx = a.ride ? a.x : a.x - bus3.x, ly = a.ride ? a.y : a.y - LANE_Y, zt = zLocal(lx, ly);
    a.z += (zt - a.z) * Math.min(1, dt * 9);
    let px = a.x, py = a.y, pz = a.z;
    if (a.seat && k > 0) { const sz = RZ + a.seat.h - a.hipY + 0.045 * (a.headY / 1.1); px = a.fromX + (a.seat.x - a.fromX) * k; py = a.fromY + (a.seat.y - a.fromY) * k; pz = a.fromZ + (sz - a.fromZ) * k; if (a.sitK >= 1) { a.x = a.seat.x; a.y = a.seat.y; } }
    a.holder.position.copy(B(px + (a.ride ? bus3.x : 0), py + (a.ride ? LANE_Y : 0), pz)); a.holder.rotation.y = a.yaw;
    if (k > 0.001) for (const s of ['L', 'R']) { const sg = s === 'L' ? -1 : 1;
      aim(a.bone('thigh.' + s), a.bone('shin.' + s), D(a, sg * 0.07, -0.05, 1), k); aim(a.bone('shin.' + s), a.bone('foot.' + s), D(a, 0, -1, 0.1), k);
      aim(a.bone('upperarm.' + s), a.bone('forearm.' + s), D(a, sg * 0.14, -1, 0.22), k * (1 - a.arm[s].k)); aim(a.bone('forearm.' + s), a.bone('hand.' + s), D(a, -sg * 0.22, -0.5, 1), k * (1 - a.arm[s].k)); }
    a.lean.x += (a.lean.wx - a.lean.x) * Math.min(1, dt * 3); a.lean.z += (a.lean.wz - a.lean.z) * Math.min(1, dt * 3);
    if (Math.abs(a.lean.x) > 0.002) twist(a.bone('spine'), rightOf(a, _a), a.lean.x); if (Math.abs(a.lean.z) > 0.002) twist(a.bone('spine'), fwdOf(a, _a), a.lean.z);
    for (const s of ['L', 'R']) { const r = a.arm[s]; r.k += (r.want - r.k) * Math.min(1, dt * 3.2 * S.pace); if (r.k < 0.01) continue;
      const u = a.bone('upperarm.' + s), f = a.bone('forearm.' + s), h = a.bone('hand.' + s); if (!u) continue; u.updateWorldMatrix(true, false); const sh = V().setFromMatrixPosition(u.matrixWorld);
      aim(u, f, V().copy(r.t).sub(sh).normalize().addScaledVector(UP, -r.bend).normalize(), r.k); f.updateWorldMatrix(true, false); aim(f, h, V().copy(r.t).sub(V().setFromMatrixPosition(f.matrixWorld)), r.k); }
    a.look.k += (a.look.want - a.look.k) * Math.min(1, dt * 2.5);
    const hb = a.bone('head'), nb = a.bone('neck');
    if (hb && (a.look.k > 0.01 || Math.abs(a.nod) > 0.001)) { hb.updateWorldMatrix(true, false); _b.setFromMatrixPosition(hb.matrixWorld); const to = V().copy(a.look.t).sub(_b), f = fwdOf(a), r = rightOf(a);
      const yw = clamp(Math.atan2(to.dot(r), to.dot(f)), -1.15, 1.15) * a.look.k, pt = clamp(Math.atan2(to.y, Math.hypot(to.dot(r), to.dot(f))), -0.7, 0.5) * a.look.k - a.nod;
      const want = V().copy(f).multiplyScalar(Math.cos(yw) * Math.cos(pt)).addScaledVector(r, Math.sin(yw) * Math.cos(pt)).addScaledVector(UP, Math.sin(pt)).normalize(), kk = Math.max(a.look.k, Math.min(1, Math.abs(a.nod) * 8));
      for (const [b, part] of [[nb, 0.5], [hb, 1]]) { if (!b) continue; hb.updateWorldMatrix(true, false); const cur = V().copy(a.headF).applyQuaternion(hb.getWorldQuaternion(_wq)).normalize(); const qq = new THREE.Quaternion().setFromUnitVectors(cur, want); qq.slerp(new THREE.Quaternion(), 1 - part * kk);
        b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq); b.quaternion.copy(_pq.invert().multiply(qq).multiply(_wq)); b.updateWorldMatrix(false, true); } }
    a.root.updateWorldMatrix(true, true); if (hb) a.head.setFromMatrixPosition(hb.matrixWorld); const cb = a.bone('chest'); if (cb) a.chest.setFromMatrixPosition(cb.matrixWorld);
  }
  const handPos = (a, s, out = V()) => out.setFromMatrixPosition(a.bone('hand.' + s).matrixWorld);
  const reach = (a, s, p, bend = 0.75) => { const r = a.arm[s]; if (p) { r.t.copy(p); r.want = 1; r.bend = bend; } else r.want = 0; };
  const lookAt = (a, p) => { if (p) { a.look.t.copy(p); a.look.want = 1; } else a.look.want = 0; };
  // 버스 좌표의 한 점 → 세계(three)
  const PB = (lx, ly, lz) => B(lx + bus3.x, ly + LANE_Y, lz + RZ);

  // 귀 덮개: 「시끄러워요」 하면 보호자가 씌워 준다
  const muff = (() => { const src = proto('earmuff'); if (!src) return null; const o = src.clone(true); o.visible = false; o.traverse((c) => { if (c.isMesh) c.castShadow = true; }); const hb = kid.bone('head'); if (!hb) return null;
    const g = new THREE.Group(); g.add(o); o.position.set(0, 0, 0); hb.add(g); kid.root.updateWorldMatrix(true, true);
    // 머리뼈 좌표에서 세계의 축에 맞춘다(아이가 +Z 를 보고 선 처음 자세)
    const q = hb.getWorldQuaternion(new THREE.Quaternion()).invert(); g.quaternion.copy(q); const s = hb.getWorldScale(V()); g.scale.set(1 / s.x, 1 / s.y, 1 / s.z);
    const hp = V().setFromMatrixPosition(hb.matrixWorld); g.position.copy(hb.worldToLocal(hp.clone().add(V(0, 0.085, 0.005)))); o.visible = true; g.visible = false; return g; })();

  // ── 누를 곳: 안 보이는 덩어리와 은은한 밝힘. 버스에 붙은 것은 버스를 따라간다
  const HIT = {}, hitList = [];
  const hitBox = (name, parent, c, size) => { const m = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[2], size[1]), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(c); m.name = name; m.userData.size = size; parent.add(m); HIT[name] = m; hitList.push(m); return m; };
  { const df = BD.doors.front, dr = BD.doors.rear, K = BD.seats.kid, st = BD.strip;
    hitBox('spot', scene, B(STOP_A + 0.1, LINE_Y - 0.75, 0.5), [1.6, 1.1, 1.0]);
    for (const [b, sfx] of [[bus3, ''], [bus7, '7']]) {
      { const c = BD.plates.side.c, f = BD.plates.front.c; hitBox('plate' + sfx, b.o, B(c[0], c[1] - 0.02, c[2]), [BD.plates.side.w + 0.5, 0.12, BD.plates.side.h + 0.4]); // 다가오는 버스는 앞면이 보인다: 앞면 통째가 「번호 보기」의 누를 곳이다(번호 판은 그 위쪽에 있고, 견주는 카드가 화면에 크게 뜬다)
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.5, 2.4), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(B(f[0], f[1], 1.45)); m.name = 'plate' + sfx; m.userData.size = [0.3, 2.4, 2.5]; b.o.add(m); hitList.push(m); HIT['front' + sfx] = m; }
      hitBox('door' + sfx, b.o, B((df.x0 + df.x1) / 2, -BD.half_w + 0.05, 1.3), [df.x1 - df.x0 + 0.1, 0.3, 2.1]); }
    hitBox('card', bus3.o, B(BD.card[0], BD.card[1], BD.card[2]), [0.34, 0.34, 0.4]);
    hitBox('seat', bus3.o, B(K[0], (K[1] + BD.seats.guardian[1]) / 2, FLOOR + 0.65), [0.6, 1.0, 1.0]);
    hitBox('pole', bus3.o, B(BD.pole_hold[0], BD.pole_hold[1], FLOOR + 1.1), [0.3, 0.3, 1.6]);
    hitBox('bell', bus3.o, B(BD.bell[0], BD.bell[1] - 0.03, BD.bell[2]), [0.3, 0.14, 0.3]);
    hitBox('rdoor', bus3.o, B((dr.x0 + dr.x1) / 2, -BD.half_w + 0.05, 1.3), [dr.x1 - dr.x0 + 0.1, 0.3, 2.1]);
    hitBox('strip', bus3.o, B((st.x0 + st.x1) / 2, st.y - 0.02, (st.z0 + st.z1) / 2), [st.x1 - st.x0, 0.06, st.z1 - st.z0]); }
  const ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 60, 128, 128, 126); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.5, 'rgba(255,255,255,0.35)'); r.addColorStop(0.72, 'rgba(255,255,255,1)'); r.addColorStop(0.9, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, color: 0xff9a00, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false })); halo.renderOrder = 6; scene.add(halo); const hint = { name: null, k: 0, want: 0 };
  function setHint(name) { if (name && HIT[name]) { hint.name = name; hint.want = 1; } else hint.want = 0; }
  // 노란 선이 밝아진다(버스가 멈추기 전에 문을 눌렀을 때) · 벨이 은은히 밝아진다(내릴 곳이 다음 칸일 때)
  const softTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d'), r = g.createLinearGradient(0, 0, 0, 32); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.5, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 32); const e = g.createLinearGradient(0, 0, 256, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(0.12, 'rgba(0,0,0,0)'); e.addColorStop(0.88, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = e; g.fillRect(0, 0, 256, 32); return new THREE.CanvasTexture(c); })();
  const lineGlow = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.9), new THREE.MeshBasicMaterial({ map: softTex, color: 0xffd23a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); lineGlow.rotation.x = -Math.PI / 2; lineGlow.renderOrder = 7; scene.add(lineGlow);
  const lineGlowAt = (x) => { lineGlow.position.copy(B(x - 1.5, LINE_Y, 0.02)); };
  const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const spotOf = (color, size) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.scale.setScalar(size); m.renderOrder = 6; scene.add(m); return m; };
  const bellDot = spotOf(0xffb060, 0.34), cardDot = spotOf(0x7dffa8, 0.2);
  // 바닥의 발자국: 아이에서 설 자리까지. pts: [[x, y, z], …](세계 좌표)
  const feet = []; { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(32, 58, 17, 30, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 16, 14, 11, 0, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c);
    const fm = new THREE.MeshBasicMaterial({ map: t, color: 0xd9861a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.25), fm); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 3; scene.add(m); feet.push(m); } feet.mat = fm; feet.want = 0; }
  function setFeet(pts) {
    if (!pts || pts.length < 2) { feet.want = 0; return; } let len = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); len += l; }
    const n = Math.min(feet.length, Math.max(2, Math.round(len / 0.36)));
    for (let i = 0; i < feet.length; i++) { const m = feet[i]; if (i >= n) { m.visible = false; continue; } let d = len * (i + 0.6) / n, j = 0; while (j < seg.length - 1 && d > seg[j]) { d -= seg[j]; j++; } const t = seg[j] ? d / seg[j] : 0, a = pts[j], b = pts[j + 1], ang = Math.atan2(b[0] - a[0], -(b[1] - a[1])), side = (i % 2 ? 1 : -1) * 0.07;
      const x = a[0] + (b[0] - a[0]) * t + Math.cos(ang) * side, y = a[1] + (b[1] - a[1]) * t + Math.sin(ang) * side;
      m.position.copy(B(x, y, zLocal(x - bus3.x, y - LANE_Y) + 0.014)); m.rotation.z = -ang + Math.PI; m.visible = true; }
    feet.want = 1;
  }

  function bakeEnv() {
    const pm = new THREE.PMREMGenerator(renderer), hide = [...glassMeshes, bus3.o, bus7.o, ...Object.values(actors).map((a) => a.holder)], vis = hide.map((g) => g.visible);
    hide.forEach((g) => (g.visible = false));
    const cc = new THREE.CubeCamera(0.2, 120, cube); cc.position.copy(B(STOP_A + 2, -9.4, 1.6)); cc.update(renderer, scene);
    scene.environment = pm.fromCubemap(cube.texture).texture; scene.environmentIntensity = 0.55;
    hide.forEach((g, i) => (g.visible = vis[i])); pm.dispose();
  }

  // ── 덧칠(횡단보도와 같은 차례)
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) });
  const composer = new EffectComposer(renderer, rt);
  const pass = new RenderPass(scene, camera); composer.addPass(pass);
  let sceneBuffer = null; { const r0 = pass.render.bind(pass); pass.render = (r, w, rd, ...rest) => { sceneBuffer = rd; return r0(r, w, rd, ...rest); }; }
  const gtao = new GTAOPass(scene, camera, 4, 4); gtao.output = GTAOPass.OUTPUT.Default;
  gtao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.4, thickness: 1.2, scale: 1.12, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  const dof = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: 0.1 }, far: { value: 140 }, focus: { value: 14 }, range: { value: 16 }, maxR: { value: 1.8 }, px: { value: new THREE.Vector2(1, 1) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse, tDepth; uniform float near, far, focus, range, maxR; uniform vec2 px; varying vec2 vUv;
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
  { const g0 = gtao.render.bind(gtao); gtao.render = (...a) => { const list = [halo, lineGlow, bellDot, cardDot, ...feet], vis = list.map((o) => o.visible); list.forEach((o) => { o.visible = false; }); g0(...a); list.forEach((o, i) => { o.visible = vis[i]; }); }; }
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.16, 0.45, 1.15); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, gain; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain; gl_FragColor = vec4(g, c.a); }',
  });
  composer.addPass(grade);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  // ── 카메라: 화면마다 정해 둔 자리. [카메라 x, y, z, 보는 곳 x, y, z, 화각 곱]. bus: true 면 버스 좌표(버스를 따라간다)
  const VIEWS = opt.views || {};
  const cam = { pos: V(), look: V(), tp: V(), tl: V(), fovK: 1, tf: 1, name: '', first: true, v: null, follow: null };
  let W = 0, Hh = 0;
  const baseFov = () => (camera.aspect >= 1.5 ? 50 : camera.aspect >= 1.2 ? 58 : camera.aspect >= 1 ? 62 : 74);
  function resize(w, h, dpr = 1) {
    const px = Math.min(dpr, Q.px) * (Q.px < 1 ? Q.px : 1), pw = Math.max(2, Math.round(w * px)), ph = Math.max(2, Math.round(h * px));
    if (pw === W && ph === Hh) return; W = pw; Hh = ph;
    renderer.setPixelRatio(1); renderer.setSize(W, Hh, false); composer.setSize(W, Hh); gtao.setSize(W, Hh);
    camera.aspect = W / Hh; camera.fov = baseFov() * cam.fovK; camera.updateProjectionMatrix();
    dof.uniforms.px.value.set(1 / W, 1 / Hh); dof.uniforms.near.value = camera.near; dof.uniforms.far.value = camera.far;
    gtao.enabled = Q.ao; bloom.enabled = Q.bloom; dof.enabled = Q.dof; smaa.enabled = Q.smaa;
  }
  const viewPts = (v) => (v.bus ? [PB(v.v[0], v.v[1], v.v[2]), PB(v.v[3], v.v[4], v.v[5])] : [B(v.v[0], v.v[1], v.v[2]), B(v.v[3], v.v[4], v.v[5])]);
  function camTo(name, cut = false) {
    const v = typeof name === 'string' ? VIEWS[name] : name; if (!v) return; cam.name = typeof name === 'string' ? name : 'free'; cam.v = v; cam.follow = v.follow || null; cam.tf = v.v[6] || 1;
    const [p, l] = viewPts(v); cam.tp.copy(p); cam.tl.copy(l);
    if (cut || S.cut || cam.first || v.cut) { cam.pos.copy(cam.tp); cam.look.copy(cam.tl); cam.fovK = cam.tf; cam.first = false; camera.fov = baseFov() * cam.fovK; camera.updateProjectionMatrix(); }
  }

  function applySense(d) {
    S.sat = [0.55, 0.82, 1.0][d.color] ?? 1; S.gain = [0.97, 1.0, 1.03][d.color] ?? 1;
    S.calm = d.motion === 0; S.cut = d.motion === 0; S.pace = [0.8, 0.9, 1][d.motion] ?? 1; S.live = [0.35, 0.7, 1][d.motion] ?? 1; S.motion = d.motion; S.sound = d.sound;
    grade.uniforms.sat.value = S.sat; grade.uniforms.gain.value = S.gain;
  }

  const st = { t: 0 };
  function tick(dt) {
    st.t += dt;
    tickBus(bus3, dt); if (bus7.o.visible) tickBus(bus7, dt);
    tickTread(dt);
    for (const a of Object.values(actors)) if (a.holder.visible || a.path) tickActor(a, dt);
    // 불빛들
    fxs.bell += (fxs.bellWant - fxs.bell) * Math.min(1, dt * 6); if (bellLamp) bellLamp.emissiveIntensity = 3.2 * fxs.bell;
    fxs.card += (fxs.cardWant - fxs.card) * Math.min(1, dt * 6); if (cardLamp) cardLamp.emissiveIntensity = 0.15 + 3.0 * fxs.card;
    { bellDot.position.copy(bellAt).add(bus3.o.position); bellDot.material.color.set(fxs.bell > 0.1 ? 0xff5a3a : 0xffc070); bellDot.material.opacity = Math.max(fxs.bell * 0.8, fxs.bellGlow * (0.45 + 0.2 * Math.sin(st.t * 2.2))); bellDot.scale.setScalar(fxs.bell > 0.1 ? 0.16 : 0.34); bellDot.visible = bellDot.material.opacity > 0.01;
      cardDot.position.copy(PB(BD.card[0], BD.card[1], BD.card[2] + 0.04)); cardDot.material.opacity = fxs.card * 0.9; cardDot.visible = fxs.card > 0.01; }
    fxs.stripGlow += (fxs.stripWant - fxs.stripGlow) * Math.min(1, dt * 3);
    if (strip.mesh && (Math.abs(strip.pos - strip.drawn) > 0.004 || Math.abs(fxs.stripGlow - strip.glowDrawn) > 0.02)) { strip.drawn = strip.pos; strip.glowDrawn = fxs.stripGlow; stripDraw(strip.c, strip.pos, fxs.stripGlow, LOOK); strip.t.needsUpdate = true; strip.mesh.material.emissiveIntensity = 0.5 + 0.5 * fxs.stripGlow; if (strip.board) strip.board.material.emissiveIntensity = 0.3 + 0.4 * fxs.stripGlow; }
    fxs.lineGlow += (fxs.lineWant - fxs.lineGlow) * Math.min(1, dt * 4); lineGlow.material.opacity = 0.85 * fxs.lineGlow; lineGlow.visible = fxs.lineGlow > 0.01;
    hint.k += (hint.want - hint.k) * Math.min(1, dt * 1.6); halo.material.opacity = (0.86 + 0.14 * Math.sin(st.t * 2.4)) * hint.k; halo.visible = hint.k > 0.01;
    if (hint.name && HIT[hint.name]) { const m = HIT[hint.name], sz = m.userData.size; m.getWorldPosition(halo.position); halo.scale.set(Math.max(sz[0], sz[1]) * 1.7 + 0.3, sz[2] * 1.4 + 0.3, 1); }
    feet.mat.opacity += (feet.want * 0.95 - feet.mat.opacity) * Math.min(1, dt * 2);
    sunTo(focus.x);
    // 카메라. 버스 좌표의 화면은 버스를 따라가고, follow 가 있으면 보는 곳이 그것을 따라간다
    if (cam.v) { const [p, l] = viewPts(cam.v); cam.tp.copy(p); cam.tl.copy(l); if (cam.follow) cam.tl.copy(cam.follow()); }
    const cr = cam.first ? 1 : S.cut ? 1 : Math.min(1, dt * 1.7 * S.pace); cam.pos.lerp(cam.tp, cr); cam.look.lerp(cam.tl, cam.follow ? Math.max(cr, Math.min(1, dt * 5)) : cr);
    if (Math.abs(cam.fovK - cam.tf) > 0.0005) { cam.fovK += (cam.tf - cam.fovK) * cr; camera.fov = baseFov() * cam.fovK; camera.updateProjectionMatrix(); }
    camera.position.copy(cam.pos); camera.lookAt(cam.look); camera.updateMatrixWorld();      // 버스가 떠나고 멈출 때 화면은 흔들리지 않는다(카메라에 흔들림을 넣지 않는다)
    dof.uniforms.focus.value = camera.position.distanceTo(cam.look) + 6; dof.uniforms.range.value = 14;
  }
  // 버스를 다른 곳으로 옮겨 놓는다(동네가 감춰진 동안). 카메라 · 해 · 하늘이 같이 간다
  function shift(dx) { bus3.x += dx; cam.pos.x += dx; cam.look.x += dx; cam.tp.x += dx; cam.tl.x += dx; focus.x += dx; sunTo(focus.x); }
  function render() { composer.render(); }

  // 장면을 작게 찍은 그림(순서 띠 · 고르기 그림)
  function snapshot(v, w = 160, h = 120, fov = 50) {
    const keep = [camera.position.clone(), camera.quaternion.clone(), camera.fov, halo.visible]; halo.visible = false; feet.forEach((m) => { m.userData.v = m.visible; m.visible = false; });
    camera.position.copy(B(v[0], v[1], v[2])); camera.lookAt(B(v[3], v[4], v[5])); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    composer.render();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), sw = renderer.domElement.width, sh = renderer.domElement.height, a = w / h; let cw = sw, ch = sw / a; if (ch > sh) { ch = sh; cw = sh * a; }
    g.drawImage(renderer.domElement, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, w, h);
    camera.position.copy(keep[0]); camera.quaternion.copy(keep[1]); camera.fov = keep[2]; camera.updateProjectionMatrix(); halo.visible = keep[3]; feet.forEach((m) => { m.visible = m.userData.v; });
    return c.toDataURL('image/jpeg', 0.85);
  }
  const faceShot = (a, px = 128) => { const f = fwdOf(a), h = a.head, e = V().copy(h).addScaledVector(f, 0.85).add(V(0, 0.02, 0)); return snapshot([e.x, -e.z, e.y, h.x, -h.z, h.y + 0.03], px, px, 24); };
  // 길가 그림 한 장을 찍는다(도구가 부른다): 길에서 옆을 똑바로 본 그림. 하늘은 비워 둔다
  function panoShot(side, w = 8192, h = 1104) {
    const hide = [sky, bus3.o, bus7.o, halo, lineGlow, tread, ...Object.values(poles), ...Object.values(actors).map((a) => a.holder), ...Object.values(cars).filter(Boolean)], vis = hide.map((o) => o.visible); hide.forEach((o) => { o.visible = false; }); town.visible = true; benches.forEach((b) => { b.visible = true; });
    const oc = new THREE.OrthographicCamera(-PANO_LEN / 2, PANO_LEN / 2, 14, 0, 0.02, 70), far = side === 'far';
    oc.position.copy(B(0, far ? X.road.y1 + 0.02 : CURB_Y, RZ)); oc.lookAt(B(0, far ? 50 : -50, RZ)); oc.updateMatrixWorld();
    const keep = [W, Hh]; renderer.setSize(w, h, false); renderer.setClearColor(0x000000, 0); renderer.toneMapping = THREE.NoToneMapping; renderer.clear(); renderer.render(scene, oc); renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const url = renderer.domElement.toDataURL('image/webp', 0.86);
    renderer.setSize(keep[0], keep[1], false); hide.forEach((o, i) => { o.visible = vis[i]; }); return url;
  }

  const screenOf = (v) => { const p = v.clone().project(camera); return p.z > 1 ? null : [(p.x / 2 + 0.5), (0.5 - p.y / 2)]; };
  const ray = new THREE.Raycaster();
  function pick(nx, ny) { ray.setFromCamera(new THREE.Vector2(nx, ny), camera); return ray.intersectObjects(hitList.filter((m) => { let o = m; while (o) { if (!o.visible) return false; o = o.parent; } return true; }), false).map((h) => h.object.name); }
  // 잘 보이는 화면: 겨냥할 것이 화면 어디에 얼마나 크게, 가려지지 않고 보이는가
  const _box = new THREE.Box3(), _wp = V();
  function sight(name) {
    const m = HIT[name]; if (!m) return null; m.updateWorldMatrix(true, false); const [sx, sy, sz] = m.userData.size; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (let i = 0; i < 8; i++) { const p = V((i & 1 ? 1 : -1) * sx / 2, (i & 2 ? 1 : -1) * sz / 2, (i & 4 ? 1 : -1) * sy / 2).applyMatrix4(m.matrixWorld).project(camera); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const ctr = m.getWorldPosition(_wp).clone(), dir = ctr.clone().sub(camera.position), dist = dir.length(); dir.normalize(); ray.set(camera.position, dir); ray.near = 0.05; ray.far = dist;
    const blocked = []; _box.setFromObject(m).expandByScalar(0.16);
    const statics = []; for (const r of [town, bus3.o, ...(bus7.o.visible ? [bus7.o] : []), ...Object.values(poles)]) if (r.visible) r.traverse((o) => { if (o.isMesh && o.visible && !o.isInstancedMesh && o.material && o.material.visible !== false && o.material !== busGlass && !/glass/.test(o.material.name || '') && !(o.material.transparent && o.material.opacity < 0.5)) statics.push(o); });
    for (const h of ray.intersectObjects(statics, false)) { if (_box.containsPoint(h.point)) continue; blocked.push(h.object.name || h.object.material.name); break; }
    for (const a of Object.values(actors)) { if (!a.holder.visible || a.opacity < 0.9) continue; const p = a.holder.position, top = a.sitK > 0.5 ? a.headY * 0.75 : a.headY + 0.12, bx = new THREE.Box3(V(p.x - 0.17, p.y, p.z - 0.17), V(p.x + 0.17, p.y + top, p.z + 0.17)), hp = ray.ray.intersectBox(bx, V()); if (hp && hp.distanceTo(camera.position) < dist - 0.2 && !_box.containsPoint(hp)) blocked.push(a.id); }
    ray.near = 0; ray.far = Infinity;
    return { off: Math.abs((x0 + x1) / 4), h: (Math.min(1, y1) - Math.max(-1, y0)) / 2, w: (x1 - x0) / 2, blocked };
  }

  resize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName];
    sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    const w = W, h = Hh; W = 0; resize(opt.width || w, opt.height || h, opt.dpr || 1); return true;
  }
  return {
    THREE, B, V, D, PB, scene, camera, renderer, town, tread, tr, X, BD, RZ, S, st, cam, VIEWS, actors, kid, guard, driver, pal, p1, p2, ghost, extras, bus3, bus7, cars, poles, fxs, strip, hint, HIT, focus, muff, sky,
    tick, render, resize, applySense, lower, snapshot, faceShot, panoShot, screenOf, pick, sight, camTo, bakeEnv, shift, poleBell, makeBus, tickBus,
    place, walk, sit, stand, play, reach, lookAt, handPos, fwdOf, rightOf, yawTo, setShown, setOpacity, setHint, setFeet, lineGlowAt, toBus, toWorld, zLocal, wx, wy,
    get quality() { return qName; },
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
