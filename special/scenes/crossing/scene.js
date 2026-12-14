// 횡단보도 장면. 편의점이 있는 그 동네의 길이다.
// 편의점의 모델(../store/assets/store.glb · people.glb)과 질감(../store/textures.js)을 그대로 가져다 쓰고(고치지 않는다),
// 그 길 위에 이 장면의 것(assets/crossing.glb: 신호등 · 점자 블록 · 차 · 이쪽 가로수)과 칠(횡단보도 줄 · 멈춤선 · 발자국)을 더한다.
// 좌표는 편의점과 같다: 블렌더(X 오른쪽 · Y 가게 안쪽 · Z 위)를 three(X · Y 위 · −Z)로 옮긴다. B(x, y, z).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { makeTextures } from '../store/textures.js';
import { createFlow } from './flow.js?v=5';

const B = (x, y, z) => new THREE.Vector3(x, z, -y);
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

const QUALITY = {
  high: { px: 1.5, shadow: 4096, ao: true, bloom: true, dof: true, smaa: true },
  mid: { px: 1.0, shadow: 2048, ao: true, bloom: true, dof: false, smaa: true },
  low: { px: 0.8, shadow: 1024, ao: false, bloom: false, dof: false, smaa: false },
};

// 고른 잡음(칠의 닳은 자국에 쓴다)
function noise2(seed) {
  const h = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return n - Math.floor(n); };
  const n1 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v; };
  return (x, y) => n1(x, y) * 0.5 + n1(x * 2.13, y * 2.13) * 0.3 + n1(x * 4.37, y * 4.37) * 0.2;
}

export async function createScene(canvas, opt = {}) {
  const base = opt.base || './assets/', storeBase = opt.storeBase || '../store/assets/';
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.2, 140);

  const loader = new GLTFLoader();
  const [storeG, storeD, people, xingG, X] = await Promise.all([
    loader.loadAsync(storeBase + 'store.glb'), fetch(storeBase + 'store.json').then((r) => r.json()), loader.loadAsync(storeBase + 'people.glb').catch(() => null),
    loader.loadAsync(base + 'crossing.glb'), fetch(base + 'crossing.json').then((r) => r.json()),
  ]);
  const SP = storeD.spots, tex = makeTextures(renderer);
  const RZ = X.road.z;

  // ── 하늘: 맑은 낮. 옅은 구름이 조금 있다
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

  // ── 편의점과 그 거리(편의점 장면이 하는 재질 손보기를 그대로 옮겼다)
  const root = storeG.scene; scene.add(root);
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
        im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; scene.add(im);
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

  // 건너편 신호등 옆 가로수의 잎이 신호등의 빨간 사람을 가린다: 이 장면에서만 그 나무의 잎을 조금 올리고 줄인다(편의점의 모델 파일은 그대로다)
  { const lv = root.getObjectByName('leaves'), TX = 4.6, TY = -3.4;
    if (lv) lv.traverse((o) => { if (!o.isMesh) return; const g = o.geometry = o.geometry.clone(), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = -P.getZ(i); if (Math.abs(x - TX) < 2.3 && Math.abs(y - TY) < 2.3) { P.setX(i, TX + 0.35 + (x - TX) * 0.74); P.setZ(i, -(TY + 0.45 + (y - TY) * 0.74)); P.setY(i, P.getY(i) + 0.5); } }
      P.needsUpdate = true; g.computeBoundingBox(); g.computeBoundingSphere(); }); }

  // ── 이 장면의 모델
  const xr = xingG.scene; scene.add(xr);
  const xm = new Map(); xr.traverse((o) => { if (o.isMesh) xm.set(o.material.name, o.material); });
  // 차의 칠: 맑은 겉칠이 한 겹 더 있어 하늘과 가로수가 비친다
  const paints = {};
  xr.traverse((o) => {
    if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true;
    const n = o.material.name;
    if (n.startsWith('car_paint_')) { paints[n] ||= new THREE.MeshPhysicalMaterial({ name: n, color: o.material.color, roughness: 0.34, metalness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.5 }); o.material = paints[n]; }
    if (n === 'x_lens') o.castShadow = false;
  });
  const carGlass = new THREE.MeshPhysicalMaterial({ name: 'car_glass', color: 0x0c1114, roughness: 0.04, metalness: 0, ior: 2.3, envMapIntensity: 2.4 });   // 안은 어둡게만 보이고 겉에 하늘과 건물이 비친다
  xr.traverse((o) => { if (o.isMesh && o.material.name === 'car_glass') o.material = carGlass; });
  { const same = { x_asphalt: 'asphalt', x_sidewalk: 'sidewalk', x_curb: 'curb', x_line: 'road_line', x_bldg_a: 'bldg_d', x_bldg_b: 'bldg_c' };      // 이어 붙인 길과 건물은 편의점 거리의 재질을 그대로 쓴다
    xr.traverse((o) => { if (o.isMesh && same[o.material.name] && M(same[o.material.name])) o.material = M(same[o.material.name]); }); }
  { const m = xm.get('x_win'); if (m) { m.roughness = 0.06; m.metalness = 0; m.envMapIntensity = 2.2; } }
  { const m = xm.get('car_head'); if (m) m.emissiveIntensity = 0.12; }
  { const m = xm.get('car_rim'); if (m) m.envMapIntensity = 1.4; }
  for (const n of ['x_leaf_a', 'x_leaf_b', 'x_leaf_c']) { const m = xm.get(n), s = M(n.slice(2)); if (m && s) m.color.copy(s.color); }

  // ── 길 위의 칠. 그림 한 장을 길 면 바로 위에 깐다(닳은 자국까지 그림에 있다)
  function decal(x0, x1, y0, y1, z, ppm, fn, set = {}) {
    const W = Math.max(2, Math.round((x1 - x0) * ppm)), H = Math.max(2, Math.round((y1 - y0) * ppm));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const r = fn(x0 + (px + 0.5) / W * (x1 - x0), y1 - (py + 0.5) / H * (y1 - y0)), i = (py * W + px) * 4;
      d[i] = r[0]; d[i + 1] = r[1]; d[i + 2] = r[2]; d[i + 3] = Math.max(0, Math.min(1, r[3])) * 255;
    }
    g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 0.78, metalness: 0, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, ...set }));
    m.rotation.x = -Math.PI / 2; m.position.copy(B((x0 + x1) / 2, (y0 + y1) / 2, z)); m.receiveShadow = true; m.renderOrder = 2; scene.add(m); return m;
  }
  const nA = noise2(3), nB = noise2(11), nC = noise2(29);
  const LN = X.lanes, XW = X.xwalk;
  // 바퀴가 지나는 자리(차선 가운데에서 양쪽으로 0.78m)
  const track = (y) => { let k = 0; for (const ly of [LN.near.y, LN.far.y]) for (const s of [-0.78, 0.78]) { const d = (y - ly - s) / 0.26; k = Math.max(k, Math.exp(-d * d)); } return k; };
  // 흰 칠의 닳음: 가장자리가 이지러지고, 바퀴 자리가 더 벗겨지고, 잔 금이 간다
  const worn = (x, y, edge) => {
    const big = nA(x * 1.7, y * 1.7), mid = nB(x * 7, y * 7), fine = nC(x * 38, y * 38), t = track(y);
    let a = sm(0, 0.018 + mid * 0.02, edge) * (0.96 - 0.3 * sm(0.45, 0.8, big) - t * (0.2 + 0.38 * mid));
    if (fine > 0.74) a *= 0.45 + 0.5 * (1 - sm(0.74, 0.9, fine));
    const crack = Math.abs(nB(x * 2.6 + 5, y * 2.6) - 0.5); if (crack < 0.012) a *= 0.35;
    const dirt = 1 - 0.1 * big - t * 0.16 * mid;
    return [236 * dirt, 233 * dirt, 222 * dirt, a];
  };
  // 횡단보도 흰 줄 일곱
  decal(XW.x0, XW.x1, X.road.y0 + 0.2, X.road.y1 - 0.2, RZ + 0.006, 150, (x, y) => {
    const u = ((y - XW.first + XW.bar / 2) % XW.pitch + XW.pitch) % XW.pitch;
    if (u > XW.bar) return [0, 0, 0, 0];
    return worn(x, y, Math.min(u, XW.bar - u, x - XW.x0, XW.x1 - x));
  });
  // 차가 서는 멈춤선 둘
  for (const [ln, ya, yb] of [[LN.near, X.road.y0 + 0.22, X.road.mid - 0.16], [LN.far, X.road.mid + 0.16, X.road.y1 - 0.22]])
    decal(ln.stop - 0.22, ln.stop + 0.22, ya, yb, RZ + 0.006, 110, (x, y) => worn(x, y, Math.min(x - ln.stop + 0.22, ln.stop + 0.22 - x, y - ya, yb - y)));
  // 길 가장자리의 노란 줄(횡단보도 앞에서 끊긴다)
  for (const ye of [X.road.y0 + 0.32, X.road.y1 - 0.32])
    for (const [xa, xb] of [[-51, -25], [-25, XW.x0 - 0.5], [XW.x1 + 0.5, 25], [25, 51]])
      decal(xa, xb, ye - 0.075, ye + 0.075, RZ + 0.006, 60, (x, y) => { const r = worn(x, y * 3, Math.min(y - ye + 0.075, ye + 0.075 - y, x - xa, xb - x)); return [r[0] * 0.95, r[1] * 0.78, r[2] * 0.26, r[3] * 0.9]; });
  // 찻길의 바퀴 자국과 얼룩(아스팔트가 한 가지 색으로 보이지 않게)
  for (const [xa, xb] of [[-51, -17], [-17, 17], [17, 51]]) decal(xa, xb, X.road.y0 + 0.02, X.road.y1 - 0.02, RZ + 0.003, 24, (x, y) => {
    const t = track(y), big = nA(x * 0.5 + 9, y * 0.9), mid = nB(x * 2.2, y * 5);
    let a = t * (0.1 + 0.16 * mid) + 0.12 * sm(0.5, 0.85, big);
    for (const ln of [LN.near, LN.far]) { const dx = (x - (ln.stop - ln.dir * 1.6)) / 2.2, dy = (y - ln.y) / 0.5; a += 0.2 * Math.exp(-dx * dx - dy * dy) * (0.5 + mid); }   // 멈춤선 앞, 차가 서던 자리의 얼룩
    const patch = sm(0.62, 0.66, nA(x * 0.23 + 40, y * 0.4 + 3)); a += patch * 0.1;                                                                            // 덧씌운 자리
    return [14, 15, 17, a];
  }, { roughness: 0.6 });
  // 인도 끝의 노란 멈춤선과 노란 발자국
  { const [fx, fy] = X.feet, sy = X.stop_line;
    decal(XW.x0, XW.x1, sy - 0.75, sy + 0.07, 0.003, 170, (x, y) => {
      let k = sm(0, 0.012, Math.min(y - (sy - 0.05), sy + 0.05 - y, x - XW.x0 - 0.02, XW.x1 - 0.02 - x));
      for (const s of [-1, 1]) {
        const cx = fx + s * 0.105, toe = (x - cx - s * 0.012) / 0.052, ty = (y - (fy + 0.045)) / 0.085, heel = (x - cx) / 0.04, hy = (y - (fy - 0.085)) / 0.05;
        k = Math.max(k, 1 - sm(0.82, 1.0, toe * toe + ty * ty), 1 - sm(0.8, 1.0, heel * heel + hy * hy));
      }
      if (k <= 0) return [0, 0, 0, 0];
      const mid = nB(x * 9, y * 9), fine = nC(x * 46, y * 46);
      return [238, 190 + mid * 12, 46, k * (0.9 - 0.25 * sm(0.5, 0.85, nA(x * 3, y * 3))) * (fine > 0.8 ? 0.6 : 1)];
    }, { roughness: 0.7 });
  }

  // ── 신호등의 불. 색만이 아니라 사람의 모양으로도 구분된다: 빨강은 서 있는 사람, 초록은 걷는 사람
  function figure(kind, col) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#040506'; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
    const line = (w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    if (kind === 'stand') {
      g.beginPath(); g.arc(128, 50, 24, 0, 7); g.fill();
      line(46, 128, 100, 128, 150); line(17, 93, 94, 89, 152); line(17, 163, 94, 167, 152); line(21, 115, 158, 113, 228); line(21, 141, 158, 143, 228);
    } else {
      g.beginPath(); g.arc(142, 48, 24, 0, 7); g.fill();
      line(40, 134, 98, 124, 146); line(16, 144, 92, 170, 112, 186, 134); line(16, 122, 92, 98, 116, 84, 140);
      line(21, 128, 158, 158, 190, 172, 230); line(21, 120, 158, 104, 194, 74, 224);
    }
    g.globalCompositeOperation = 'multiply'; g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 2.2;          // 작은 등이 촘촘히 박힌 모양
    for (let i = 0; i <= 256; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.55)'); r.addColorStop(0.35, 'rgba(255,255,255,0.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const RED = 0xff4a38, GREEN = 0x38f0a8;
  const texStand = figure('stand', '#ff4a38'), texWalk = figure('walk', '#38f0a8');
  const signals = [];
  for (const S of [X.signal_far, X.signal_near]) {
    const yaw = S.face < 0 ? 0 : Math.PI, s = { lamps: {} };
    for (const [k, t, col] of [['red', texStand, RED], ['green', texWalk, GREEN]]) {
      const [x, y, z, w] = S[k];
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: t })); m.position.copy(B(x, y, z)); m.rotation.y = yaw; scene.add(m);
      const h = new THREE.Mesh(new THREE.PlaneGeometry(w * 3.4, w * 3.4), new THREE.MeshBasicMaterial({ map: haloTex, color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); h.position.copy(B(x, y + S.face * 0.03, z)); h.rotation.y = yaw; h.renderOrder = 6; scene.add(h);
      s.lamps[k] = { m, h };
    }
    // 남은 시간: 숫자 없이 줄어드는 막대
    const [bx, by, bz, bw, bh] = S.bar, c = document.createElement('canvas'); c.width = 32; c.height = 208;
    const bt = new THREE.CanvasTexture(c); bt.colorSpace = THREE.SRGBColorSpace;
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshBasicMaterial({ map: bt })); bm.position.copy(B(bx, by, bz)); bm.rotation.y = yaw; scene.add(bm);
    s.bar = { c, t: bt, m: bm }; signals.push(s);
  }
  function drawBar(s, left, col) {
    const g = s.bar.c.getContext('2d'), N = 10, lit = Math.round(left * N); g.fillStyle = '#040506'; g.fillRect(0, 0, 32, 208);
    for (let i = 0; i < N; i++) { g.fillStyle = i >= N - lit ? col : '#1a1d1f'; g.fillRect(5, 6 + i * 20, 22, 14); }   // 위에서부터 꺼진다
    s.bar.t.needsUpdate = true;
  }
  // 차 신호등(옆모습과 뒷모습만 보인다)
  const carLamps = [];
  for (const S of [X.car_signal_far, X.car_signal_near]) {
    const set = S.lamps.map(([x, y, z, w]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(w / 2, 24), new THREE.MeshBasicMaterial({ color: 0x111111 })); m.position.copy(B(x, y, z)); m.rotation.y = S.face_x > 0 ? Math.PI / 2 : -Math.PI / 2; scene.add(m); return m; });
    if (S.face_x > 0) set.reverse();            // 차에서 볼 때 왼쪽부터 빨강 · 노랑 · 초록
    carLamps.push(set);
  }

  // ── 차와 신호. 움직임은 flow.js 가 맡는다
  const cars = {};
  for (const name of Object.keys(X.cars)) { const o = cars[name] = xr.getObjectByName(name); if (o) { o.userData.wheels = []; o.traverse((c) => { if (/_wheel\d$/.test(c.name)) o.userData.wheels.push(c); }); } }
  const st = { t: 0 }; let pedNow = '', barNow = -1;
  // 걷는 사람 신호: v = 'red' | 'green', left = 남은 시간(0~1), bright = 알아본 순간 더 밝게, nudge = 빨간불에 횡단보도를 눌렀을 때 은은하게
  function setPed(v, left = 1, bright = 0, nudge = 0, dim = 0) {
    const red = v !== 'green', k = Math.sin(Math.min(1, nudge) * Math.PI);
    for (const s of signals) {
      s.lamps.red.m.material.color.setScalar(red ? 1.5 + 0.5 * k : 0.07); s.lamps.green.m.material.color.setScalar(red ? 0.07 : (1.45 + 0.5 * bright) * (1 - 0.8 * dim));
      s.lamps.red.h.material.opacity = red ? 0.5 + 0.4 * k : 0; s.lamps.green.h.material.opacity = red ? 0 : (0.5 + 0.4 * bright) * (1 - 0.8 * dim);
    }
    const bar = Math.round(left * 10);
    if (v !== pedNow || bar !== barNow) { for (const s of signals) drawBar(s, left, red ? '#ff5a44' : '#3cf0a8'); barNow = bar; }
    if (v !== pedNow) { for (const set of carLamps) { set[0].material.color.set(red ? 0x1a0d0c : 0xff4534); set[1].material.color.set(0x191508); set[2].material.color.set(red ? 0x3cf09a : 0x0c1a12); } pedNow = v; }
  }

  // ── 빛: 맑은 낮. 해는 왼쪽 뒤 높은 곳에 있어 이쪽 가로수의 그림자가 인도 끝과 횡단보도에 드리운다
  const hemi = new THREE.HemisphereLight(0xdcecff, 0xa89c8a, 0.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.9);
  const sunDir = new THREE.Vector3(-9, -2.6, 12).normalize(), sunAt = B(1.5, -7.5, 0);
  sun.position.copy(sunAt).add(B(sunDir.x, sunDir.y, sunDir.z).multiplyScalar(38)); sun.target.position.copy(sunAt); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035;
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -15, near: 2, far: 80 }); sun.shadow.radius = 3;
  for (const [x, y, i] of [[-2.6, 3.4, 2.6], [1.2, 3.0, 2.8], [-1.0, 6.6, 2.2], [3.2, 5.2, 2.0]]) { const p = new THREE.PointLight(0xfff3e2, i, 8.5, 1.6); p.position.copy(B(x, y, 2.55)); scene.add(p); }
  { const p = new THREE.PointLight(0xdcefff, 1.6, 4.4, 1.8); p.position.copy(B(-1.9, 7.7, 1.3)); scene.add(p); }

  // ── 주변이 비치는 그림: 길 한가운데에서 한 번 찍어 유리 · 차의 칠 · 금속에 쓴다
  const cube = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const glassA = glassMat(cube.texture, 0xcfe6e6, 0.05, 1.0), glassC = glassMat(cube.texture, 0xdff2f6, 0.04, 0.5), glassMeshes = [];
  root.traverse((o) => { if (o.isMesh && /^glass/.test(o.material.name)) { o.material = o.material.name === 'glass_cold' ? glassC : glassA; o.renderOrder = 5; glassMeshes.push(o); } });
  function bakeEnv() {
    const pm = new THREE.PMREMGenerator(renderer), hide = [...glassMeshes, ...Object.values(cars)];
    hide.forEach((g) => (g.visible = false));
    const cc = new THREE.CubeCamera(0.2, 120, cube); cc.position.copy(B(0.6, -8.4, 1.5)); cc.update(renderer, scene);
    scene.environment = pm.fromCubemap(cube.texture).texture; scene.environmentIntensity = 0.55;
    hide.forEach((g) => (g.visible = true)); pm.dispose();
  }

  // ── 사람: 주인공 아이(편의점의 모델 그대로), 건너편에서 기다리는 어른, 가게 안의 점원
  const actors = {};
  if (people) for (const name of ['kid', 'clerk', 'customer']) {
    const o = people.scene.getObjectByName(name); if (!o) continue;
    const holder = new THREE.Group(); holder.add(o); o.position.set(0, 0, 0); scene.add(holder);
    o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false; } });
    const mixer = new THREE.AnimationMixer(o), clips = {};
    for (const c of people.animations) if (c.name.startsWith(name + '_')) clips[c.name.slice(name.length + 1)] = mixer.clipAction(c);
    actors[name] = { holder, root: o, mixer, clips, now: null };
  }
  // 본보기 친구: 아이와 같은 모습의 비치는 사람. 도움의 넷째 단계에서만 나타난다
  if (actors.kid) {
    const o = SkeletonUtils.clone(actors.kid.root), holder = new THREE.Group(), mats = []; holder.add(o); scene.add(holder); holder.visible = false;
    o.traverse((c) => { if (c.isMesh) { c.castShadow = false; c.receiveShadow = false; c.frustumCulled = false; c.renderOrder = 4; const one = (m) => { const g = m.clone(); g.transparent = true; g.opacity = 0; g.depthWrite = false; mats.push(g); return g; }; c.material = Array.isArray(c.material) ? c.material.map(one) : one(c.material); } });
    const mixer = new THREE.AnimationMixer(o), clips = {};
    for (const c of people.animations) if (c.name.startsWith('kid_')) clips[c.name.slice(4)] = mixer.clipAction(c);
    actors.friend = { holder, root: o, mixer, clips, now: null, mats, ghost: true };
  }
  const setGhost = (k) => { const f = actors.friend; if (!f) return; f.holder.visible = k > 0.01; for (const m of f.mats) m.opacity = k * 0.5; };
  const place = (a, x, y, yaw) => { if (!a) return; a.holder.position.copy(B(x, y, 0)); a.holder.rotation.y = yaw; };
  const play = (a, clip, fade = 0.35) => { if (!a || !a.clips[clip] || a.now === clip) return; const next = a.clips[clip]; next.reset().play(); if (a.now) a.clips[a.now].crossFadeTo(next, fade, false); a.now = clip; };
  play(actors.kid, 'idle', 0);
  play(actors.customer, 'idle');      // 이 어른은 아이 옆에 서서 같이 건넌다(자리는 flow.js 가 정한다)
  place(actors.clerk, SP.clerk[0], SP.clerk[1], SP.clerk[2]); play(actors.clerk, 'idle');
  if (actors.clerk) actors.clerk.mixer.setTime(1.3); if (actors.friend) play(actors.friend, 'idle', 0);

  // ── 덧칠: 먼 곳 흐림, 맞닿는 곳의 그늘, 빛 번짐, 색 (편의점과 같은 차례)
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) });
  const composer = new EffectComposer(renderer, rt);
  const pass = new RenderPass(scene, camera); composer.addPass(pass);
  let sceneBuffer = null; { const r0 = pass.render.bind(pass); pass.render = (r, w, rd, ...rest) => { sceneBuffer = rd; return r0(r, w, rd, ...rest); }; }
  const gtao = new GTAOPass(scene, camera, 4, 4); gtao.output = GTAOPass.OUTPUT.Default;
  gtao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  const dof = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: 0.2 }, far: { value: 140 }, focus: { value: 14 }, range: { value: 16 }, maxR: { value: 2.0 }, px: { value: new THREE.Vector2(1, 1) } },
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
  // 그늘 계산은 떠 있는 점(눈길 점)을 네모로 알아 검게 칠한다: 그 계산 동안만 숨긴다
  { const r0 = gtao.render.bind(gtao); gtao.render = (...a) => { const gl = (flow && flow.noAO) || [], was = gl.map((m) => m.visible); gl.forEach((m) => { m.visible = false; }); r0(...a); gl.forEach((m, i) => { m.visible = was[i]; }); }; }
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.22, 0.5, 1.1); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, gain; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain; gl_FragColor = vec4(g, c.a); }',
  });
  composer.addPass(grade);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  // ── 카메라. 화면 「나」: 인도 끝, 아이의 어깨 뒤
  const cam = { pos: B(...X.cam_na), look: B(...X.cam_na_look), zoom: 1, to: { pos: B(...X.cam_na), look: B(...X.cam_na_look), zoom: 1 }, follow: null, baseFov: 54 };
  let W = 0, Hh = 0;
  function resize(w, h, dpr = 1) {
    const px = Math.min(dpr, Q.px) * (Q.px < 1 ? Q.px : 1);
    const pw = Math.max(2, Math.round(w * px)), ph = Math.max(2, Math.round(h * px));
    if (pw === W && ph === Hh) return; W = pw; Hh = ph;
    renderer.setPixelRatio(1); renderer.setSize(W, Hh, false); composer.setSize(W, Hh); gtao.setSize(W, Hh);
    camera.aspect = W / Hh; cam.baseFov = camera.aspect >= 1.5 ? 54 : camera.aspect >= 1 ? 62 : 76; camera.fov = cam.baseFov * cam.zoom; camera.updateProjectionMatrix();
    if (typeof applyZoom === 'function' && camera.view) applyZoom();
    dof.uniforms.px.value.set(1 / W, 1 / Hh); dof.uniforms.near.value = camera.near; dof.uniforms.far.value = camera.far;
    gtao.enabled = Q.ao; bloom.enabled = Q.bloom; dof.enabled = Q.dof; smaa.enabled = Q.smaa;
  }

  // ── 연출 설정: 채도와 움직임만 바뀐다. 형태 · 재질 · 빛은 그대로다
  const S = { calm: false, people: 1, pace: 1, sound: 0, motion: 0 };
  function applySense(d) {
    grade.uniforms.sat.value = [0.5, 0.8, 1.0][d.color] ?? 1; grade.uniforms.gain.value = [0.96, 1.0, 1.04][d.color] ?? 1;
    S.calm = d.motion === 0; S.people = [0.35, 0.7, 1][d.motion] ?? 1; S.pace = [0.72, 0.88, 1][d.motion] ?? 1; S.sound = d.sound; S.motion = d.motion;
  }

  const flow = createFlow({ B, scene, X, cars, actors, play, cam, S, setPed, haloTex, setGhost }, opt.flow || {});
  // 팔: 건널 때 아이가 오른손을 들고, 손을 잡을 때는 아이의 왼손과 어른의 오른손이 가운데에서 만난다
  const boneOf = (a, re) => { let r = null; if (a) a.holder.traverse((o) => { if (!r && re.test(o.name)) r = o; }); return r; };      // 세 사람의 뼈 이름이 같아 뒤에 번호가 붙는다
  const armR = boneOf(actors.kid, /^upperarm\.?R/), foreR = boneOf(actors.kid, /^forearm\.?R/);
  const kidUpL = boneOf(actors.kid, /^upperarm\.?L/), kidHandL = boneOf(actors.kid, /^hand\.?L/), adUpR = boneOf(actors.customer, /^upperarm\.?R/), adHandR = boneOf(actors.customer, /^hand\.?R/);
  const frArmR = boneOf(actors.friend, /^upperarm\.?R/), frForeR = boneOf(actors.friend, /^forearm\.?R/);
  const RAISE = { axis: new THREE.Vector3(1, 0, 0), ang: 2.45, q: new THREE.Quaternion() };
  const _a = new THREE.Vector3(), _h = new THREE.Vector3(), _d = new THREE.Vector3(), _T = new THREE.Vector3(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _oq = new THREE.Quaternion();
  // 위팔을 돌려 손이 T 를 가리키게 한다(k = 섞는 정도)
  function aimArm(up, hand, T, k) {
    if (!up || !hand || k <= 0.01) return;
    up.getWorldPosition(_a); hand.getWorldPosition(_h); _h.sub(_a).normalize(); _d.copy(T).sub(_a).normalize();
    _q.setFromUnitVectors(_h, _d); up.parent.getWorldQuaternion(_pq); up.getWorldQuaternion(_oq);
    up.quaternion.slerp(_pq.invert().multiply(_q).multiply(_oq), k);
  }
  function tick(dt) {
    st.t += dt;
    flow.tick(dt);
    for (const a of Object.values(actors)) a.mixer.update(dt * (a.now === 'walk' ? S.pace : S.people));
    if (armR && flow.state.raise > 0.01) { armR.quaternion.multiply(RAISE.q.setFromAxisAngle(RAISE.axis, RAISE.ang * flow.state.raise)); if (foreR) foreR.quaternion.slerp(RAISE.q.identity(), 0.7 * flow.state.raise); }
    if (frArmR && flow.state.fraise > 0.01) { frArmR.quaternion.multiply(RAISE.q.setFromAxisAngle(RAISE.axis, RAISE.ang * flow.state.fraise)); if (frForeR) frForeR.quaternion.slerp(RAISE.q.identity(), 0.7 * flow.state.fraise); }
    if (flow.state.grip > 0.01 && actors.kid && actors.customer) {
      actors.kid.holder.updateMatrixWorld(true); actors.customer.holder.updateMatrixWorld(true);
      kidUpL.getWorldPosition(_T); adUpR.getWorldPosition(_a); _T.lerp(_a, 0.5); _T.y = actors.kid.holder.position.y + 0.72;
      const T = _T.clone(); aimArm(kidUpL, kidHandL, T, flow.state.grip); aimArm(adUpR, adHandR, T, flow.state.grip);
    }
    // 카메라: 움직임이 가장 낮으면 미끄러지지 않고 정지 화면으로 넘어간다
    const k = S.calm ? (cam.follow ? Math.min(1, dt * 2.2) : 1) : 1 - Math.exp(-dt * 1.7 * S.pace);
    cam.pos.lerp(cam.to.pos, k); cam.look.lerp(cam.to.look, k); cam.zoom += (cam.to.zoom - cam.zoom) * k;
    if (Math.abs(camera.fov - cam.baseFov * cam.zoom) > 0.01) { camera.fov = cam.baseFov * cam.zoom; camera.updateProjectionMatrix(); }
    const sway = S.calm ? 0 : 0.012 * S.people * cam.zoom;
    camera.position.set(cam.pos.x + Math.sin(st.t * 0.31) * sway, cam.pos.y + Math.sin(st.t * 0.23 + 1) * sway * 0.6, cam.pos.z);
    camera.lookAt(cam.look);
  }
  // 확대: 화면의 한 부분만 크게 그린다. z = 배율(1~4), (cx, cy) = 보는 곳의 가운데(화면 왼쪽 위가 0, 0)
  const UZ = { z: 1, cx: 0.5, cy: 0.5 };
  function applyZoom() {
    UZ.z = Math.max(1, Math.min(4, UZ.z)); const w = 1 / UZ.z;
    UZ.cx = Math.max(w / 2, Math.min(1 - w / 2, UZ.cx)); UZ.cy = Math.max(w / 2, Math.min(1 - w / 2, UZ.cy));
    if (UZ.z > 1.001) camera.setViewOffset(W, Hh, (UZ.cx - w / 2) * W, (UZ.cy - w / 2) * Hh, W * w, Hh * w); else if (camera.view) camera.clearViewOffset();
  }
  // 화면의 한 점(px, py: 0~1)을 그 자리에 둔 채 배율을 바꾼다
  function zoomAt(z, px = 0.5, py = 0.5) { const w = 1 / UZ.z, fx = UZ.cx - w / 2 + px * w, fy = UZ.cy - w / 2 + py * w; UZ.z = Math.max(1, Math.min(4, z)); const w2 = 1 / UZ.z; UZ.cx = fx - px * w2 + w2 / 2; UZ.cy = fy - py * w2 + w2 / 2; applyZoom(); return UZ.z; }
  function panBy(dx, dy) { const w = 1 / UZ.z; UZ.cx -= dx * w; UZ.cy -= dy * w; applyZoom(); }
  // 누르기: 그 점 아래에 있는 누르는 곳들을 모아 흐름에 넘긴다
  const ray = new THREE.Raycaster();
  function tap(nx, ny, easy = false) { ray.setFromCamera(new THREE.Vector2(nx, ny), camera); return flow.tap(ray.intersectObjects(flow.hits, false).map((h) => h.object.name), easy); }
  function render() { composer.render(); }
  // 장면 속 한 점이 화면의 어디인가(화면 밖 · 카메라 뒤면 null)
  const screenOf = (v) => { const p = v.clone().project(camera); return p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1 ? null : [(p.x / 2 + 0.5) * window.innerWidth, (0.5 - p.y / 2) * window.innerHeight]; };
  // 잘 보이는 화면 검사(틀 2장 3번): 겨냥할 것(obj)이 가운데에서 얼마나 떨어졌나(화면 너비의 비율) · 화면 높이의 몇 %인가 · 다른 것이 가리나
  const solid = []; for (const r of [root, xr]) r.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !/glass/.test(o.material.name || '')) solid.push(o); });
  const sray = new THREE.Raycaster();
  function blockedAt(p, skip) { const d = p.clone().sub(camera.position), L = d.length(); sray.set(camera.position, d.normalize()); sray.far = L - 0.06; const out = []; for (const h of sray.intersectObjects(solid, false)) { let o = h.object, mine = false; while (o) { if (o === skip) mine = true; o = o.parent; } if (!mine) out.push(h.object.name); } sray.far = Infinity; return out; }
  // 걷는 길 검사(틀 2장 4번): 그 자리에 선 사람의 둘레(여덟 방향 · 두 높이)에서 가장 가까운 물건까지의 거리. 0.6 보다 멀면 0.6
  function clearAt(x, y) {
    let best = 0.6; const o = new THREE.Vector3(), d = new THREE.Vector3();
    for (const h of [0.35, 0.9]) for (let i = 0; i < 8; i++) { o.copy(B(x, y, h)); d.set(Math.cos(i * Math.PI / 4), 0, Math.sin(i * Math.PI / 4)); sray.set(o, d); sray.far = 0.6; const hit = sray.intersectObjects(solid, false)[0]; if (hit) best = Math.min(best, hit.distance); }
    sray.far = Infinity; return +best.toFixed(3);
  }
  // 그 점들 가운데 화면 밖이거나 가려진 것의 수
  const lostOf = (marks) => { camera.updateMatrixWorld(true); return marks.filter((m) => { const v = B(...m), p = v.clone().project(camera); return p.z > 1 || Math.abs(p.x) > 0.98 || Math.abs(p.y) > 0.98 || blockedAt(v, null).length > 0; }).length; };
  function sight(obj, marks = []) {
    camera.updateMatrixWorld(true); obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj), C = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (let i = 0; i < 8; i++) { const p = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), blocked = new Set();
    for (const p of [C, C.clone().add(new THREE.Vector3(0, sz.y * 0.3, 0)), C.clone().addScaledVector(right, Math.max(sz.x, sz.z) * 0.25), C.clone().addScaledVector(right, -Math.max(sz.x, sz.z) * 0.25)]) blockedAt(p, obj).forEach((n) => blocked.add(n));
    // 같이 보여야 하는 점들(멈춤선의 두 끝): 화면 안에 있고 가리지 않아야 한다
    const lost = marks.filter((m) => { const v = B(...m), p = v.clone().project(camera); return p.z > 1 || Math.abs(p.x) > 0.98 || Math.abs(p.y) > 0.98 || blockedAt(v, obj).length > 0; }).length;
    return { off: +Math.abs((x0 + x1) / 4).toFixed(3), h: +((y1 - y0) / 2).toFixed(3), blocked: [...blocked], lost };
  }

  setPed('red', 1);
  resize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  tick(0); bakeEnv();

  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName];
    sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    const w = W, h = Hh; W = 0; resize(opt.width || w, opt.height || h, opt.dpr || 1); return true;
  }
  return {
    THREE, B, scene, camera, renderer, tick, render, resize, applySense, lower, setPed, tap, flow, RAISE, zoomAt, panBy, screenOf, sight, lostOf, clearAt, cars, S, get zoom() { return UZ.z; }, actors, spots: X, cam, state: st,
    get quality() { return qName; },
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
