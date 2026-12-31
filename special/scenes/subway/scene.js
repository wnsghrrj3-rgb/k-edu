// 지하철 타고 가기 장면. 지어낸 역 하나(개찰구 홀 · 승강장: assets/station.glb)와 열차(assets/train.glb 한 칸을 셋 이어 붙인다).
// 사람은 편의점의 모델 셋(../store/assets/people.glb)을 베껴 쓴다(새 사람 모델 없음). 걷기 · 팔 · 고개 · 덧칠은 버스 장면의 것을 그대로 옮겼다.
// 좌표는 블렌더(X 오른쪽 · Y 안쪽 · Z 위)를 three(X · Y 위 · −Z)로 옮긴다. B(x, y, z). 바닥은 어디나 z = 0(홀 · 승강장 · 열차 안).
// 홀은 y −7 … 8, 승강장은 y 30 … 35, 선로 가운데는 y 36.6. 두 곳은 화면 바꿈으로 잇는다(계단을 걷지 않는다).
// 열차는 +X 로 달린다. 열차 안의 자리는 열차 좌표(X 앞 · −Y 승강장 쪽)로 적는다: 세계 자리 = 열차 자리 + (열차 x, TRACK_Y).
// 승강장 덩어리(platG)는 역마다 다시 쓴다: 열차가 굴에 있는 동안 다음 역의 자리로 옮겨 놓고 이름 판을 다시 그린다.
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
import { boardDraw, nameDraw, stripDraw, plateDraw, exitDraw, mapDraw, loadPics } from './draw.js?v=3';
import { BASE_LOOK } from './setup.js?v=3';

const B = (x, y, z = 0) => new THREE.Vector3(x, z, -y);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const UP = V(0, 1, 0);

const QUALITY = {
  high: { px: 1.5, shadow: 4096, ao: true, bloom: true, dof: true, smaa: true },
  mid: { px: 1.0, shadow: 2048, ao: true, bloom: true, dof: false, smaa: true },
  low: { px: 0.8, shadow: 1024, ao: false, bloom: false, dof: false, smaa: false },
};
export const HOP = 96;      // 역과 역 사이(m). 진짜보다 훨씬 짧다: 한 칸을 가는 데 열 몇 초

export async function createScene(canvas, opt = {}) {
  const base = opt.base || './assets/', storeBase = opt.storeBase || '../store/assets/';
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot, alpha: false });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0c0e);
  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.08, 160);

  const loader = new GLTFLoader();
  const [people, stG, ST, trG, TD, PICS] = await Promise.all([
    loader.loadAsync(storeBase + 'people.glb'), loader.loadAsync(base + 'station.glb'), fetch(base + 'station.json').then((r) => r.json()),
    loader.loadAsync(base + 'train.glb'), fetch(base + 'train.json').then((r) => r.json()), loadPics(opt.picBase || './'),
  ]);
  const tex = makeTextures(renderer), LOOK = opt.look || BASE_LOOK;
  const PL = ST.plat, HL = ST.hall, TRACK_Y = PL.track_y, LINE_Y = PL.line_y, PSD_Y = ST.psd_y, CAR = TD.len + TD.gap;
  const KDOOR = TD.doors[1].x;      // 아이가 타는 문: 가운데 칸의 앞쪽 문(열차 좌표 x). 열차가 서면 승강장의 넷째 안전문과 맞는다

  // ── 역: 홀은 제자리, 승강장 덩어리는 따로 모아 역마다 옮긴다
  const root = stG.scene; scene.add(root);
  const hallG = new THREE.Group(); hallG.name = 'hallG'; const platG = new THREE.Group(); platG.name = 'platG'; scene.add(hallG, platG);
  { const top = root.getObjectByName('station'), kids = [...top.children];
    for (const c of kids) (/^(plat_|psd|track|rails|sleepers|name_pillar|name_track)/.test(c.name) ? platG : hallG).add(c); }
  const mats = new Map(); for (const g of [hallG, platG]) g.traverse((o) => { if (o.isMesh) mats.set(o.material.name, o.material); });
  const M = (n) => mats.get(n);
  const setMap = (n, t, rep, extra = {}) => { const m = M(n); if (!m) return; const cl = (x) => { if (!x) return null; const c = x.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rep, rep); c.anisotropy = 8; c.needsUpdate = true; return c; };
    m.map = cl(t.map); m.normalMap = cl(t.normal); m.roughnessMap = cl(t.rough); if (t.rough) m.roughness = 1; if (t.map) m.color.set(extra.tint || 0xffffff); Object.assign(m, extra.set || {}); m.needsUpdate = true; };
  setMap('st_floor', tex.tile, 1 / 1.2, { set: { envMapIntensity: 1.3 } });
  setMap('st_wall_low', tex.tile, 1 / 0.6, { tint: 0xf4ecd8, set: { envMapIntensity: 0.8 } });
  setMap('st_wall', tex.panel, 1 / 1.2, { tint: 0xfbf6ea }); setMap('st_ceiling', tex.ceil, 1 / 1.2);
  setMap('wood', tex.wood, 1 / 1.2);
  { const m = M('st_light'); if (m) m.emissiveIntensity = 1.7; } { const m = M('daylight'); if (m) { m.emissiveIntensity = 5.5; m.toneMapped = true; } } { const m = M('screen'); if (m) m.emissiveIntensity = 0.9; } { const m = M('gate_arrow'); if (m) m.emissiveIntensity = 1.6; }
  for (const n of ['st_steel', 'gate_body']) { const m = M(n); if (m) { m.envMapIntensity = 1.2; m.roughness = 0.32; } }
  const lineMats = []; { const m = M('st_line'); if (m) lineMats.push(m); }

  // ── 유리
  const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const glassMat = (tint, baseA, k) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, name: 'glass',
    uniforms: { env: { value: cube.texture }, tint: { value: new THREE.Color(tint) }, baseA: { value: baseA }, k: { value: k } },
    vertexShader: 'varying vec3 wp; varying vec3 wn; void main(){ vec4 w = modelMatrix * vec4(position,1.0); wp = w.xyz; wn = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform samplerCube env; uniform vec3 tint; uniform float baseA, k; varying vec3 wp; varying vec3 wn;
      void main(){ vec3 v = normalize(wp - cameraPosition); vec3 n = normalize(wn); if (dot(n, v) > 0.0) n = -n;
        float f = 0.09 + 0.91 * pow(1.0 - max(dot(-v, n), 0.0), 5.0); vec3 r = reflect(v, n);
        vec3 e = textureCube(env, vec3(-r.x, r.y, r.z)).rgb;
        float a = clamp(baseA + f * k, 0.0, 0.95); gl_FragColor = vec4(mix(tint * 0.3, e, clamp(f * k / max(a, 0.001), 0.0, 1.0)), a); }`,
  });
  const stGlass = glassMat(0xd4ecee, 0.07, 0.8), trGlass = glassMat(0xd8ecec, 0.05, 0.7), glassMeshes = [];
  for (const g of [hallG, platG]) g.traverse((o) => { if (!o.isMesh) return; const n = o.material.name;
    if (n === 'st_glass') { o.material = stGlass; o.renderOrder = 5; o.castShadow = false; glassMeshes.push(o); return; }
    o.receiveShadow = !/light|daylight|screen|board|poster/.test(n); o.castShadow = !/ceil|light|daylight|tunnel|board|poster|track_bed/.test(n) && !/ceil|lights|stairwall|track_wall/.test(o.name); });

  // ── 그림을 그리는 판들. 판마다 그림 한 장(캔버스)
  const quadTex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = false; return { c, t }; };
  const meshOf = (o) => (o ? (o.isMesh ? o : o.children.find((k) => k.isMesh)) : null);
  function panel(node, w, h, glow = 0.45) { const mesh = meshOf(node); if (!mesh) return null; const q = quadTex(w, h); mesh.material = new THREE.MeshStandardMaterial({ map: q.t, emissive: 0xffffff, emissiveMap: q.t, emissiveIntensity: glow, roughness: 0.6 }); mesh.castShadow = false; q.mesh = mesh; return q; }
  const find = (n) => hallG.getObjectByName(n) || platG.getObjectByName(n);
  const PAN = { L: panel(find('board_L'), 1280, 360), R: panel(find('board_R'), 1280, 360), hall: panel(find('name_hall'), 880, 200), exit: panel(find('exit_sign'), 720, 168, 0.6), map: panel(find('map_board'), 1080, 552, 0.25),
    pillar: [0, 1].map((i) => panel(find('name_pillar' + i), 400, 448)), track: [0, 1].map((i) => panel(find('name_track' + i), 880, 240, 0.35)), psd: ST.psd.map((_, i) => panel(find('psd_strip' + i), 1280, 224, 0.5)) };
  const boardCanvas = (side) => (PAN[side] ? PAN[side].c : null);
  // 방향 판: side 가 'L' 이면 왼쪽 판이 우리 쪽. glow: { L, R } 누른 판의 띠가 밝아진다
  const dir = { ours: opt.oursSide === 'R' ? 'R' : 'L', glow: { L: 0, R: 0 }, want: { L: 0, R: 0 }, drawn: { L: -1, R: -1 } };
  function drawBoards(force = false) { for (const s of ['L', 'R']) { if (!PAN[s]) continue; if (!force && Math.abs(dir.glow[s] - dir.drawn[s]) < 0.03) continue; dir.drawn[s] = dir.glow[s]; boardDraw(PAN[s].c, LOOK, s === dir.ours ? 'ours' : 'other', s, PICS, dir.glow[s]); PAN[s].t.needsUpdate = true; PAN[s].mesh.material.emissiveIntensity = 0.45 + 0.35 * dir.glow[s]; } }
  // 역 이름 판들: i 번째 역으로 다시 그린다(홀과 승강장을 따로)
  const at = { hall: -1, plat: -1 };
  function nameHall(i) { if (at.hall === i) return; at.hall = i; if (PAN.hall) { nameDraw(PAN.hall.c, LOOK, i, PICS); PAN.hall.t.needsUpdate = true; } }
  function namePlat(i) { if (at.plat === i) return; at.plat = i; for (const p of [...PAN.pillar, ...PAN.track]) if (p) { nameDraw(p.c, LOOK, i, PICS); p.t.needsUpdate = true; } for (const p of PAN.psd) if (p) { stripDraw(p.c, LOOK, i, 0, PICS); p.t.needsUpdate = true; } }
  drawBoards(true); nameHall(0); namePlat(0);
  if (PAN.exit) { exitDraw(PAN.exit.c, LOOK); PAN.exit.t.needsUpdate = true; } if (PAN.map) { mapDraw(PAN.map.c, LOOK, PICS); PAN.map.t.needsUpdate = true; }

  // ── 개찰구: 날개 · 카드 대는 곳의 불
  const gate = { flaps: [], lamps: {}, k: [0, 0, 0], want: [0, 0, 0], dirn: [1, 1, 1], card: {}, cardWant: {} };
  for (let li = 0; li < 3; li++) { for (const s of ['a', 'b']) { const f = hallG.getObjectByName(`flap${li}_${s}`); if (f) { f.userData.lane = li; f.userData.sg = s === 'a' ? 1 : -1; gate.flaps.push(f); } }
    for (const s of ['i', 'o']) { const n = `reader_lamp${li}${s}`, mesh = meshOf(hallG.getObjectByName(n)); if (!mesh) continue; mesh.material = new THREE.MeshStandardMaterial({ color: 0x24303a, emissive: 0x3cf07a, emissiveIntensity: 0.12, roughness: 0.3 }); mesh.castShadow = false; gate.lamps[li + s] = mesh.material; gate.card[li + s] = 0; gate.cardWant[li + s] = 0; } }
  const readerAt = (lane, side) => { const r = ST.readers.find((x) => x.lane === lane && x.side === side); return r ? B(r.c[0], r.c[1], r.c[2]) : V(); };

  // ── 열차: 세 칸. 가운데 칸에 아이가 탄다. 맨 앞 칸에 머리
  const carProto = trG.scene.getObjectByName('car'), cabProto = trG.scene.getObjectByName('cab');
  const tm = new Map(); trG.scene.traverse((o) => { if (o.isMesh) tm.set(o.material.name, o.material); });
  { const p = tm.get('tr_body'); if (p) { p.roughness = 0.34; p.metalness = 0.5; p.envMapIntensity = 1.2; } const l = tm.get('tr_light'); if (l) l.emissiveIntensity = 1.5; const h = tm.get('tr_head'); if (h) h.emissiveIntensity = 2.2; const ln = tm.get('tr_line'); if (ln) lineMats.push(ln); const f = tm.get('tr_floor'); if (f) f.roughness = 0.55; }
  function makeTrain(which = 'ours') {
    const o = new THREE.Group(); o.name = 'train_' + which; scene.add(o);
    const t = { o, which, x: -200, v: 0, door: 0, doorW: 0, leaves: [], wheels: [], cars: [], strips: [], plates: [], lights: [] };
    for (let i = 0; i < 3; i++) { const c = carProto.clone(true); c.position.copy(B((i - 1) * CAR, 0, 0)); o.add(c); t.cars.push(c);
      if (i === 2) { const cb = cabProto.clone(true); cb.position.copy(B(TD.len / 2, 0, 0)); c.add(cb); }
      if (i === 0) { const cb = cabProto.clone(true); cb.position.copy(B(-TD.len / 2, 0, 0)); cb.rotation.y = Math.PI; c.add(cb); } }
    o.traverse((c) => {
      if (c.isMesh) { const n = c.material.name; c.frustumCulled = false; c.castShadow = !/glass|light|plate|strip_panel|roof|ceiling|head|tail/.test(n) && !/roof|ceiling|lights/.test(c.name); c.receiveShadow = !/glass|light|plate|strip_panel/.test(n);
        if (n === 'tr_glass') { c.material = trGlass; c.renderOrder = 5; c.castShadow = false; } }
      if (/^door[01]_[ab]$/.test(c.name)) { t.leaves.push(c); c.userData.p0 = c.position.clone(); c.userData.sg = c.name.endsWith('a') ? -1 : 1; }
      if (/^car_wheel\d$/.test(c.name)) t.wheels.push(c);
    });
    // 가는 곳 판(앞 머리 · 문 옆)
    o.traverse((c) => { if (c.isMesh && c.material.name === 'plate') { const big = c.name === 'cab' || (c.parent && c.parent.name === 'cab'), q = quadTex(big ? 960 : 720, big ? 128 : 160); plateDraw(q.c, LOOK, which, PICS); q.t.needsUpdate = true; const mm = new THREE.MeshStandardMaterial({ map: q.t, emissive: 0xffffff, emissiveMap: q.t, emissiveIntensity: 0.7, roughness: 0.6 });
      if (Array.isArray(c.material)) c.material = c.material.map((x) => (x.name === 'plate' ? mm : x)); else c.material = mm; c.castShadow = false; t.plates.push(q); } });
    return t;
  }
  // 머리 덩어리는 재질이 여럿인 한 메시일 수 있다: 판만 골라 바꾼다(GLTF 는 재질마다 메시를 나눠 주므로 위의 것으로 충분하다)
  const train = makeTrain('ours'), train2 = makeTrain('other'); train2.o.visible = false;
  // 문 위의 역 띠(우리 열차의 모든 칸에 같은 그림 한 장)
  const strip = { ...quadTex(1280, 268), pos: 0, drawn: -9, glowDrawn: -1, meshes: [] };
  train.o.traverse((c) => { if (c.isMesh && c.material.name === 'strip_panel') strip.meshes.push(c); });
  { const mm = new THREE.MeshStandardMaterial({ map: strip.t, emissive: 0xffffff, emissiveMap: strip.t, emissiveIntensity: 0.55, roughness: 0.6 }); for (const m of strip.meshes) { m.material = mm; m.castShadow = false; } strip.mat = mm; }
  train2.o.traverse((c) => { if (c.isMesh && c.material.name === 'strip_panel') c.material = new THREE.MeshStandardMaterial({ color: 0xe9ecee, roughness: 0.8 }); });
  for (const x of [-3.2, 0, 3.2]) { const p = new THREE.PointLight(0xfff4e4, 1.3, 6, 1.4); p.position.copy(B(x, 0, TD.ceil - 0.25)); train.cars[1].add(p); }
  const S = { sat: 1, gain: 1, calm: false, cut: false, pace: 1, live: 1, motion: 1, sound: 1 };
  // 안전문: 열차 문과 같이 열린다. 승강장 좌표의 문짝들
  const psd = { leaves: [], k: 0, want: 0 };
  platG.traverse((c) => { if (/^psd\d_[ab]$/.test(c.name)) { psd.leaves.push(c); c.userData.p0 = c.position.clone(); c.userData.sg = c.name.endsWith('a') ? -1 : 1; } });
  function tickTrain(t, dt) {
    t.x += t.v * dt; t.o.position.copy(B(t.x, TRACK_Y, 0));
    if (t.v) for (const w of t.wheels) w.rotation.z -= t.v * dt / TD.wheel_r;
    t.door += Math.sign(t.doorW - t.door) * Math.min(Math.abs(t.doorW - t.door), dt * 0.75 * S.pace);
    const k = ease(t.door); for (const leaf of t.leaves) leaf.position.copy(leaf.userData.p0).add(B(leaf.userData.sg * (TD.doors[0].leaf - 0.02) * k, 0, 0));
  }
  function tickPsd(dt) { psd.k += Math.sign(psd.want - psd.k) * Math.min(Math.abs(psd.want - psd.k), dt * 0.75 * S.pace); const k = ease(psd.k); for (const leaf of psd.leaves) leaf.position.copy(leaf.userData.p0).add(B(leaf.userData.sg * (PL.door_w / 2 - 0.02) * k, 0, 0)); }

  // ── 굴: 열차를 따라가는 어두운 통 + 벽의 작은 등(세계의 자리에 서 있어 뒤로 흘러간다)
  const tunnel = new THREE.Group(); tunnel.name = 'tunnel'; scene.add(tunnel);
  const tun = { lampsN: null, lampsF: null, near: [], gap: 9 };
  { const dark = new THREE.MeshStandardMaterial({ color: 0x24272b, roughness: 0.95 }), bed = new THREE.MeshStandardMaterial({ color: 0x35322f, roughness: 0.95 }), L = 150, y0 = PL.y[1], y1 = PL.y[1] + 3.25;
    const plane = (w, h, mat) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    const b = plane(L, y1 - y0 + 0.4, bed); b.rotation.x = -Math.PI / 2; b.position.copy(B(0, (y0 + y1) / 2, PL.pit - 0.012)); tunnel.add(b);
    const f = plane(L, 5.6, dark); f.position.copy(B(0, y1 + 0.03, 1.6)); f.rotation.y = Math.PI; f.material = dark.clone(); f.material.side = THREE.DoubleSide; tunnel.add(f);
    const c = plane(L, y1 - y0 + 0.4, dark); c.rotation.x = Math.PI / 2; c.position.copy(B(0, (y0 + y1) / 2, 4.23)); tunnel.add(c);
    for (const ry of [TRACK_Y - 0.72, TRACK_Y + 0.72]) { const r = new THREE.Mesh(new THREE.BoxGeometry(L, 0.14, 0.07), new THREE.MeshStandardMaterial({ color: 0x7d8388, roughness: 0.35, metalness: 0.9 })); r.position.copy(B(0, ry, PL.pit + 0.16)); tunnel.add(r); }
    for (let i = 0; i < 2; i++) { const n = plane(1, 5.6, dark.clone()); n.material.side = THREE.DoubleSide; tun.near.push(n); scene.add(n); }
    const lg = new THREE.BoxGeometry(0.5, 0.09, 0.05), lm = new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xfff0d0, emissiveIntensity: 2.2 });
    tun.lampsN = new THREE.InstancedMesh(lg, lm, 18); tun.lampsF = new THREE.InstancedMesh(lg, lm, 18); for (const m of [tun.lampsN, tun.lampsF]) { m.frustumCulled = false; scene.add(m); } }
  const plat = { x: 0 };      // 승강장 덩어리가 놓인 곳(세계 x)
  const _d = new THREE.Object3D();
  function tickTunnel() {
    const cx = Math.round(train.x / 2) * 2; tunnel.position.x = cx; platG.position.x = plat.x;
    const y0 = PL.y[1] - 0.005, a0 = cx - 75, a1 = plat.x + PL.x[0], b0 = plat.x + PL.x[1], b1 = cx + 75;
    for (const [m, s, e] of [[tun.near[0], a0, Math.min(a1, b1)], [tun.near[1], Math.max(b0, a0), b1]]) { const on = e - s > 0.1; m.visible = on; if (on) { m.scale.x = e - s; m.position.copy(B((s + e) / 2, y0, 1.6)); } }
    const g0 = Math.floor((train.x - 80) / tun.gap) * tun.gap;
    for (let i = 0; i < 18; i++) { const x = g0 + i * tun.gap, inSt = x > plat.x + PL.x[0] - 1 && x < plat.x + PL.x[1] + 1;
      _d.position.copy(B(x, y0 + 0.04, 2.3)); _d.scale.setScalar(inSt ? 0.0001 : 1); _d.updateMatrix(); tun.lampsN.setMatrixAt(i, _d.matrix);
      _d.position.copy(B(x + 4.5, PL.y[1] + 3.25 - 0.03, 2.3)); _d.scale.setScalar(x + 4.5 > plat.x + PL.x[0] - 1 && x + 4.5 < plat.x + PL.x[1] + 1 ? 0.0001 : 1); _d.updateMatrix(); tun.lampsF.setMatrixAt(i, _d.matrix); }
    tun.lampsN.instanceMatrix.needsUpdate = true; tun.lampsF.instanceMatrix.needsUpdate = true;
  }
  // 승강장을 i 번째 역으로: 자리와 이름 판
  function platTo(i) { plat.x = i * HOP; namePlat(i); platG.position.x = plat.x; }

  // ── 빛: 땅속이다. 고른 흰 빛 + 위에서 내려오는 빛 하나(발밑 그늘) + 홀 · 승강장의 따뜻한 등 몇
  const hemi = new THREE.HemisphereLight(0xfff9ee, 0xb9b0a0, 0.62); scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff6e8, 1.25); const keyDir = B(-0.28, -0.42, 1).normalize(); scene.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(Q.shadow, Q.shadow); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  Object.assign(key.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
  const focus = { x: 1e9, y: 1e9 };
  function keyTo(p) { const sx = Math.round(p.x / 2) * 2, sy = Math.round(-p.z / 2) * 2; if (sx === focus.x && sy === focus.y) return; focus.x = sx; focus.y = sy; const at = B(sx, sy, 0); key.position.copy(at).addScaledVector(keyDir, 14); key.target.position.copy(at); key.target.updateMatrixWorld(); }
  for (const [x, y] of [[-4.5, -4], [4.5, -4], [0, 3.5], [-5, 6], [5, 6]]) { const p = new THREE.PointLight(0xfff0dc, 2.2, 11, 1.6); p.position.copy(B(x, y, 2.5)); hallG.add(p); }
  { const p = new THREE.PointLight(0xdfeeff, 24, 16, 1.3); p.position.copy(B(0, HL.y[0] - 2.2, 3.2)); hallG.add(p); }      // 나가는 계단으로 드는 밖의 빛
  for (const x of [-9, 0, 9]) { const p = new THREE.PointLight(0xfff0dc, 2.2, 12, 1.6); p.position.copy(B(x, PL.y[0] + 2.4, 2.4)); platG.add(p); }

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
    const a = { id, holder, root: o, mixer, clips, mats: own, bone: (n) => bones[n.replace('.', '')], now: '', x: 0, y: 0, z: 0, yaw: 0, want: 0, path: null, seg: 0, face: null, then: null, speed: 1, ride: null, keep: false,
      sitK: 0, sitWant: 0, seat: null, arm: { L: { t: V(), k: 0, want: 0, bend: 0.75 }, R: { t: V(), k: 0, want: 0, bend: 0.75 } }, look: { t: V(), k: 0, want: 0 }, lean: { x: 0, z: 0, wx: 0, wz: 0 }, nod: 0, opacity: 1, shown: true, head: V(), chest: V() };
    o.updateWorldMatrix(true, true); { const hb = a.bone('head'); a.headF = V(0, 0, 1).applyQuaternion(hb.getWorldQuaternion(new THREE.Quaternion()).invert()); }
    if (clips.idle) { clips.idle.play(); a.now = 'idle'; } mixer.setTime(id.length * 0.37 + id.charCodeAt(0) * 0.11); o.updateWorldMatrix(true, true);
    a.hipY = V().setFromMatrixPosition(a.bone('hips').matrixWorld).y; a.headY = V().setFromMatrixPosition(a.bone('head').matrixWorld).y;
    actors[id] = a; return a;
  }
  const BAG = /^(bag|bagtrim|badgebg|badge)$/;
  const kid = makeActor('kid', 'kid', {}, BAG);                                                                              // 목걸이 줄(cord)은 그대로 둔다: 목걸이 카드
  const guard = makeActor('guard', 'customer', { jacket: 0xd9a88c, top: 0xf3e9da, bottom: 0x6d7f96 });
  const staff = makeActor('staff', 'clerk', { top: 0xf2efe8, apron: 0x34507a, aprontrim: 0x25406a, bottom: 0x3f4854 });       // 역무원: 남색 조끼
  const ghost = makeActor('ghost', 'kid', { top: 0x7fb4d8, bottom: 0x8a7a66, hair: 0x3a2a22 }, BAG);                          // 본보기 친구(도움 넷째 단계에서만 비쳐 보인다)
  const TINTS = [{ jacket: 0x8fa9a0, top: 0xe9e2d2, bottom: 0x5b5148, hair: 0x4b3a2e }, { top: 0xcfb7d6, apron: 0xcfb7d6, aprontrim: 0xcfb7d6, bottom: 0x6a6f80, hair: 0x2c2622 }, { jacket: 0xb9a48a, bottom: 0x4f5a66 }, { top: 0xe8d9b8, apron: 0xe8d9b8, aprontrim: 0xe8d9b8 },
    { jacket: 0x7f93b0, top: 0xf0ead8 }, { top: 0xb8d2c0, apron: 0xb8d2c0, aprontrim: 0xb8d2c0, hair: 0x5a4636 }, { jacket: 0xc7a0a0, bottom: 0x6b5d57, hair: 0x3a2f2a }, { top: 0xd8c7a8, apron: 0xd8c7a8, aprontrim: 0xd8c7a8, bottom: 0x57606e }];
  const folk = []; for (let i = 0; i < (opt.folk ?? 8); i++) folk.push(makeActor('p' + i, i % 2 ? 'clerk' : 'customer', TINTS[i % TINTS.length]));
  const pal = makeActor('pal', 'kid', { top: 0xf0c56a, bottom: 0x5f6f8a, hair: 0x2c2622 }, BAG);                             // 열차 안의 또래

  // 귀 덮개(「시끄러워요」 하면 곁의 어른이 씌워 준다). 아이의 머리뼈에 붙는다
  const muff = (() => { const hb = kid.bone('head'); if (!hb) return null; const g = new THREE.Group(), o = new THREE.Group(); g.add(o); hb.add(g); kid.root.updateWorldMatrix(true, true);
    const cupM = new THREE.MeshStandardMaterial({ color: 0x5b7fb8, roughness: 0.55 }), bandM = new THREE.MeshStandardMaterial({ color: 0x3f5f96, roughness: 0.5 }), padM = new THREE.MeshStandardMaterial({ color: 0xe9e4d6, roughness: 0.8 });
    for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.05, 22, 14), cupM); c.scale.set(0.6, 1, 1); c.position.set(sx * 0.098, 0, 0); c.castShadow = true; const pd = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.011, 8, 22), padM); pd.rotation.y = Math.PI / 2; pd.position.set(sx * 0.076, 0, 0); o.add(c, pd); }
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.113, 0.011, 8, 30, Math.PI + 0.5), bandM); band.rotation.z = -0.25; band.position.y = 0.03; band.scale.z = 1.5; band.castShadow = true; o.add(band);
    const q = hb.getWorldQuaternion(new THREE.Quaternion()).invert(); g.quaternion.copy(q); const sc = hb.getWorldScale(V()); g.scale.set(1 / sc.x, 1 / sc.y, 1 / sc.z);
    const hp = V().setFromMatrixPosition(hb.matrixWorld); g.position.copy(hb.worldToLocal(hp.clone().add(V(0, 0.085, 0.005)))); g.visible = false; return g; })();

  const _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _wq = new THREE.Quaternion(), _q0 = new THREE.Quaternion();
  function aim(b, child, dirv, k = 1) {
    if (!b || !child || k <= 0.001) return; _q0.copy(b.quaternion); b.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
    _a.setFromMatrixPosition(b.matrixWorld); _b.setFromMatrixPosition(child.matrixWorld).sub(_a).normalize();
    _q.setFromUnitVectors(_b, _c.copy(dirv).normalize()); b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq);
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

  // 사람의 자리: a.ride 가 열차(train · train2)면 열차 좌표, 아니면 세계 좌표
  const ox = (a) => (a.ride ? a.ride.x : 0), oy = (a) => (a.ride ? TRACK_Y : 0);
  const wx = (a) => a.x + ox(a), wy = (a) => a.y + oy(a);
  function place(a, x, y, yaw = a.yaw, ride = null) { a.ride = ride; a.x = x; a.y = y; a.z = 0; a.yaw = a.want = yaw; a.path = null; a.then = null; a.sitK = a.sitWant = 0; a.seat = null; play(a, 'idle', 0); }
  function walk(a, pts, face = null, then = null) { a.face = face; a.then = then; a.sitWant = 0; a.seat = null; if (!pts || !pts.length) { arrive(a); return; } a.path = pts; a.seg = 0; if (a.clips.walk) play(a, 'walk', 0.25); }
  function arrive(a) { a.path = null; play(a, 'idle', 0.35); if (a.face != null) a.want = a.face; const t = a.then; a.then = null; if (t) t(); }
  // 앉는다. seat: { x, y, h, yaw }(a 와 같은 좌표, h 는 앉는 면의 높이)
  function sit(a, seat, now = false) { a.seat = seat; a.sitWant = 1; a.want = seat.yaw; a.fromX = a.x; a.fromY = a.y; a.fromZ = a.z; if (now) { a.sitK = 1; a.yaw = seat.yaw; a.x = seat.x; a.y = seat.y; } }
  function stand(a, x, y) { if (!a.seat) return; a.sitWant = 0; a.fromX = x; a.fromY = y; a.fromZ = 0; a.x = x; a.y = y; }
  const setShown = (a, on) => { a.shown = on; a.holder.visible = on && a.opacity > 0.01; };
  function setOpacity(a, o) { a.opacity = o; const t = o < 0.995; for (const m of a.mats) { m.transparent = t; m.opacity = o; m.depthWrite = !t || o > 0.6; } a.holder.visible = a.shown && o > 0.01; a.root.traverse((c) => { if (c.isMesh) c.castShadow = o > 0.8; }); }
  // 승강장(세계 좌표)에 선 사람을 열차 좌표로 옮겨 적는다(열차가 멈춰 있을 때만 부른다). 거꾸로도
  function toTrain(a, t = train) { if (a.ride === t) return; if (a.ride) toWorld(a); a.x -= t.x; a.y -= TRACK_Y; a.ride = t; if (a.path) a.path = a.path.map((p) => [p[0] - t.x, p[1] - TRACK_Y]); }
  function toWorld(a) { if (!a.ride) return; const t = a.ride; a.x += t.x; a.y += TRACK_Y; a.ride = null; if (a.path) a.path = a.path.map((p) => [p[0] + t.x, p[1] + TRACK_Y]); }

  function tickActor(a, dt) {
    a.mixer.update(dt * (a.now === 'walk' ? S.pace : S.live));
    if (a.path) { let d = 0.82 * a.speed * S.pace * dt;
      while (d > 0 && a.path) { const [tx, ty] = a.path[a.seg], dx = tx - a.x, dy = ty - a.y, L = Math.hypot(dx, dy);
        if (L <= d) { a.x = tx; a.y = ty; d -= L; if (++a.seg >= a.path.length) arrive(a); } else { a.x += dx / L * d; a.y += dy / L * d; if (!a.keep) a.want = Math.atan2(dx, -dy); d = 0; } } }
    a.yaw = turn(a.yaw, a.want, dt * 4.2 * S.pace);
    a.sitK += Math.sign(a.sitWant - a.sitK) * Math.min(Math.abs(a.sitWant - a.sitK), dt * 0.9 * S.pace);
    const k = ease(a.sitK);
    let px = a.x, py = a.y, pz = a.z;
    if (a.seat && k > 0) { const sz = a.seat.h - a.hipY + 0.045 * (a.headY / 1.1); px = a.fromX + (a.seat.x - a.fromX) * k; py = a.fromY + (a.seat.y - a.fromY) * k; pz = a.fromZ + (sz - a.fromZ) * k; if (a.sitK >= 1) { a.x = a.seat.x; a.y = a.seat.y; } }
    a.holder.position.copy(B(px + ox(a), py + oy(a), pz)); a.holder.rotation.y = a.yaw;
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
  // 열차 좌표의 한 점 → 세계(three) · 승강장 좌표(역 파일의 자리)의 한 점 → 세계
  const PT = (lx, ly, lz, t = train) => B(lx + t.x, ly + TRACK_Y, lz);
  const PP = (x, y, z) => B(x + plat.x, y, z);

  // ── 누를 곳: 안 보이는 덩어리와 은은한 밝힘
  const HIT = {}, hitList = [];
  const hitBox = (name, parent, c, size) => { const m = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[2], size[1]), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(c); m.name = name; m.userData.size = size; parent.add(m); HIT[name] = m; hitList.push(m); return m; };
  { const gl = ST.gate.lanes[1], ri = ST.readers.find((r) => r.lane === 1 && r.side === 'i'), ro = ST.readers.find((r) => r.lane === 0 && r.side === 'o');
    hitBox('card_in', hallG, B(ri.c[0], ri.c[1], ri.c[2] + 0.06), [0.5, 0.56, 0.42]); hitBox('card_out', hallG, B(ro.c[0], ro.c[1], ro.c[2] + 0.06), [0.5, 0.56, 0.42]);
    hitBox('gate', hallG, B((gl[0] + gl[1]) / 2, ST.gate.y, 0.7), [gl[1] - gl[0] + 0.5, ST.gate.len, 1.4]);
    for (const s of ['L', 'R']) { const b = ST.boards[s]; hitBox('sign_' + s, hallG, B(b.c[0], b.c[1] - 0.02, b.c[2]), [b.w, 0.06, b.h]); hitBox('board_' + s, hallG, B(b.c[0], b.c[1] - 0.02, b.c[2] - 0.55), [b.w + 0.1, 0.3, b.h + 1.3]); }      // 판과 그 아래 내려가는 곳까지 한 덩어리
    hitBox('exit', hallG, B(0, HL.y[0] + 0.3, 1.2), [4.4, 0.8, 2.4]);
    const dx = PL.doors[3];
    hitBox('spot', platG, B(dx, LINE_Y - 0.7, 0.5), [1.7, 1.1, 1.0]);
    hitBox('pdoor', platG, B(dx, PSD_Y, 1.05), [PL.door_w + 0.5, 0.5, 2.1]);
    hitBox('pstrip', platG, B(ST.psd[3].strip[0], ST.psd[3].strip[1], ST.psd[3].strip[2]), [ST.psd[3].strip[3], 0.1, ST.psd[3].strip[4]]);
    const car = train.cars[1], K = TD.kid_seat, G = TD.guard_seat;
    hitBox('door', car, B(KDOOR, -TD.half_w + 0.05, 1.0), [TD.doors[1].w + 0.3, 0.4, 2.0]);
    hitBox('seat', car, B((K[0] + G[0]) / 2, K[1], 0.7), [1.0, 0.7, 1.1]);
    hitBox('pole', car, B(TD.pole_hold[0], TD.pole_hold[1], 1.05), [0.34, 0.34, 1.7]);
    hitBox('strip', car, B(KDOOR, -TD.strip.y, TD.strip.z), [TD.strip.w, 0.08, TD.strip.h]);      // 건너편 문 위의 띠(앉은 아이가 올려다보는 것)
    hitBox('door2', train2.cars[1], B(KDOOR, -TD.half_w + 0.05, 1.0), [TD.doors[1].w + 0.3, 0.4, 2.0]); }
  const ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 60, 128, 128, 126); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.5, 'rgba(255,255,255,0.35)'); r.addColorStop(0.72, 'rgba(255,255,255,1)'); r.addColorStop(0.9, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, color: 0xff9a00, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false })); halo.renderOrder = 6; scene.add(halo); const hint = { name: null, k: 0, want: 0 };
  function setHint(name) { if (name && HIT[name]) { hint.name = name; hint.want = 1; } else hint.want = 0; }
  // 노란 선이 밝아진다(열차가 서기 전에 문을 눌렀을 때) · 카드 대는 곳의 초록 점
  const softTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d'), r = g.createLinearGradient(0, 0, 0, 32); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.5, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 32); const e = g.createLinearGradient(0, 0, 256, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(0.12, 'rgba(0,0,0,0)'); e.addColorStop(0.88, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = e; g.fillRect(0, 0, 256, 32); return new THREE.CanvasTexture(c); })();
  const lineGlow = new THREE.Mesh(new THREE.PlaneGeometry(7, 0.9), new THREE.MeshBasicMaterial({ map: softTex, color: 0xffd23a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); lineGlow.rotation.x = -Math.PI / 2; lineGlow.renderOrder = 7; scene.add(lineGlow);
  const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const spotOf = (color, size) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.scale.setScalar(size); m.renderOrder = 6; scene.add(m); return m; };
  const cardDot = spotOf(0x7dffa8, 0.34);
  const fxs = { stripGlow: 0, stripWant: 0, lineGlow: 0, lineWant: 0, lineX: 0, head: 0 };
  // 바닥의 발자국: 아이에서 설 자리까지. pts: [[x, y], …](세계 좌표)
  const feet = []; { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(32, 58, 17, 30, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 16, 14, 11, 0, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c);
    const fm = new THREE.MeshBasicMaterial({ map: t, color: 0xd9861a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.25), fm); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 3; scene.add(m); feet.push(m); } feet.mat = fm; feet.want = 0; }
  function setFeet(pts) {
    if (!pts || pts.length < 2) { feet.want = 0; return; } let len = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); len += l; }
    const n = Math.min(feet.length, Math.max(2, Math.round(len / 0.36)));
    for (let i = 0; i < feet.length; i++) { const m = feet[i]; if (i >= n) { m.visible = false; continue; } let d = len * (i + 0.6) / n, j = 0; while (j < seg.length - 1 && d > seg[j]) { d -= seg[j]; j++; } const t = seg[j] ? d / seg[j] : 0, a = pts[j], b = pts[j + 1], ang = Math.atan2(b[0] - a[0], -(b[1] - a[1])), side = (i % 2 ? 1 : -1) * 0.07;
      const x = a[0] + (b[0] - a[0]) * t + Math.cos(ang) * side, y = a[1] + (b[1] - a[1]) * t + Math.sin(ang) * side;
      m.position.copy(B(x, y, 0.014)); m.rotation.z = -ang + Math.PI; m.visible = true; }
    feet.want = 1;
  }

  function bakeEnv(where = 'hall') {
    const pm = new THREE.PMREMGenerator(renderer), hide = [...glassMeshes, train.o, train2.o, halo, lineGlow, ...Object.values(actors).map((a) => a.holder)], vis = hide.map((g) => g.visible);
    hide.forEach((g) => (g.visible = false));
    const cc = new THREE.CubeCamera(0.2, 60, cube); cc.position.copy(where === 'plat' ? PP(0, PL.y[0] + 2.5, 1.5) : B(0, -2.5, 1.5)); cc.update(renderer, scene);
    scene.environment = pm.fromCubemap(cube.texture).texture; scene.environmentIntensity = 0.5;
    hide.forEach((g, i) => (g.visible = vis[i])); pm.dispose();
  }

  // ── 덧칠(버스와 같은 차례)
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) });
  const composer = new EffectComposer(renderer, rt);
  const pass = new RenderPass(scene, camera); composer.addPass(pass);
  let sceneBuffer = null; { const r0 = pass.render.bind(pass); pass.render = (r, w, rd, ...rest) => { sceneBuffer = rd; return r0(r, w, rd, ...rest); }; }
  const gtao = new GTAOPass(scene, camera, 4, 4); gtao.output = GTAOPass.OUTPUT.Default;
  gtao.updateGtaoMaterial({ radius: 0.32, distanceExponent: 1.4, thickness: 1.2, scale: 0.95, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  const dof = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: 0.1 }, far: { value: 160 }, focus: { value: 14 }, range: { value: 16 }, maxR: { value: 1.6 }, px: { value: new THREE.Vector2(1, 1) } },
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
  { const g0 = gtao.render.bind(gtao); gtao.render = (...a) => { const list = [halo, lineGlow, cardDot, ...feet], vis = list.map((o) => o.visible); list.forEach((o) => { o.visible = false; }); g0(...a); list.forEach((o, i) => { o.visible = vis[i]; }); }; }
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.14, 0.45, 1.2); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, gain; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain; gl_FragColor = vec4(g, c.a); }',
  });
  composer.addPass(grade);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  // ── 카메라: 화면마다 정해 둔 자리. { v: [카메라 x, y, z, 보는 곳 x, y, z, 화각 곱], car: 열차 좌표 · plat: 승강장 좌표(역마다 옮겨진다) }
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
  const viewPts = (v) => { const f = v.car ? PT : v.plat ? PP : B; return [f(v.v[0], v.v[1], v.v[2]), f(v.v[3], v.v[4], v.v[5])]; };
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
  function paint(look = LOOK) { for (const m of lineMats) m.color.set(look.color.paint); }
  paint();

  const st = { t: 0 };
  function tick(dt) {
    st.t += dt;
    tickTrain(train, dt); if (train2.o.visible) tickTrain(train2, dt); tickPsd(dt); tickTunnel();
    for (const a of Object.values(actors)) if (a.holder.visible || a.path) tickActor(a, dt);
    // 개찰구의 날개 · 불
    for (let li = 0; li < 3; li++) gate.k[li] += Math.sign(gate.want[li] - gate.k[li]) * Math.min(Math.abs(gate.want[li] - gate.k[li]), dt * 2.2 * S.pace);
    for (const f of gate.flaps) { const li = f.userData.lane; f.rotation.y = f.userData.sg * gate.dirn[li] * ease(gate.k[li]) * 1.45; }
    for (const k of Object.keys(gate.lamps)) { gate.card[k] += (gate.cardWant[k] - gate.card[k]) * Math.min(1, dt * 6); gate.lamps[k].emissiveIntensity = 0.12 + 3.0 * gate.card[k]; }
    { const on = Math.max(gate.card['1i'] || 0, gate.card['0o'] || 0), out = (gate.card['0o'] || 0) > (gate.card['1i'] || 0); cardDot.position.copy(readerAt(out ? 0 : 1, out ? 'o' : 'i')).add(V(0, 0.03, 0)); cardDot.material.opacity = on * 0.9; cardDot.visible = on > 0.01; }
    for (const s of ['L', 'R']) dir.glow[s] += (dir.want[s] - dir.glow[s]) * Math.min(1, dt * 3); drawBoards();
    fxs.stripGlow += (fxs.stripWant - fxs.stripGlow) * Math.min(1, dt * 3);
    if (Math.abs(strip.pos - strip.drawn) > 0.004 || Math.abs(fxs.stripGlow - strip.glowDrawn) > 0.02) { strip.drawn = strip.pos; strip.glowDrawn = fxs.stripGlow; stripDraw(strip.c, LOOK, strip.pos, fxs.stripGlow, PICS); strip.t.needsUpdate = true; strip.mat.emissiveIntensity = 0.55 + 0.4 * fxs.stripGlow; }
    fxs.lineGlow += (fxs.lineWant - fxs.lineGlow) * Math.min(1, dt * 4); lineGlow.material.opacity = 0.85 * fxs.lineGlow; lineGlow.visible = fxs.lineGlow > 0.01; lineGlow.position.copy(PP(fxs.lineX, LINE_Y, 0.02));
    hint.k += (hint.want - hint.k) * Math.min(1, dt * 1.6); halo.material.opacity = (0.86 + 0.14 * Math.sin(st.t * 2.4)) * hint.k; halo.visible = hint.k > 0.01;
    if (hint.name && HIT[hint.name]) { const m = HIT[hint.name], sz = m.userData.size; m.getWorldPosition(halo.position); halo.scale.set(Math.max(sz[0], sz[1]) * 1.5 + 0.3, sz[2] * 1.3 + 0.3, 1); }
    feet.mat.opacity += (feet.want * 0.95 - feet.mat.opacity) * Math.min(1, dt * 2);
    // 카메라. 열차 좌표의 화면은 열차를 따라가고, follow 가 있으면 보는 곳이 그것을 따라간다
    if (cam.v) { const [p, l] = viewPts(cam.v); cam.tp.copy(p); cam.tl.copy(l); if (cam.follow) cam.tl.copy(cam.follow()); }
    const cr = cam.first ? 1 : S.cut ? 1 : (cam.v && cam.v.car && Math.abs(train.v) > 0.01) ? 1 : Math.min(1, dt * 1.7 * S.pace); cam.pos.lerp(cam.tp, cr); cam.look.lerp(cam.tl, cam.follow ? Math.max(cr, Math.min(1, dt * 5)) : cr);
    if (Math.abs(cam.fovK - cam.tf) > 0.0005) { cam.fovK += (cam.tf - cam.fovK) * cr; camera.fov = baseFov() * cam.fovK; camera.updateProjectionMatrix(); }
    camera.position.copy(cam.pos); camera.lookAt(cam.look); camera.updateMatrixWorld();
    keyTo(cam.look);
    dof.uniforms.focus.value = camera.position.distanceTo(cam.look) + 5; dof.uniforms.range.value = 12;
  }
  function render() { composer.render(); }

  // 장면을 작게 찍은 그림(순서 띠 · 고르기 그림). v: 세계 좌표 [카메라 x, y, z, 보는 곳 x, y, z]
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

  const screenOf = (v) => { const p = v.clone().project(camera); return p.z > 1 ? null : [(p.x / 2 + 0.5), (0.5 - p.y / 2)]; };
  const ray = new THREE.Raycaster();
  function pick(nx, ny) { ray.setFromCamera(new THREE.Vector2(nx, ny), camera); return ray.intersectObjects(hitList.filter((m) => { let o = m; while (o) { if (!o.visible) return false; o = o.parent; } return true; }), false).map((h) => h.object.name); }
  // 잘 보이는 화면: 겨냥할 것이 화면 어디에 얼마나 크게, 가려지지 않고 보이는가
  const _box = new THREE.Box3(), _wp = V();
  function sight(name) {
    const m = HIT[name]; if (!m) return null; m.updateWorldMatrix(true, false); const [sx, sy, sz] = m.userData.size; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (let i = 0; i < 8; i++) { const p = V((i & 1 ? 1 : -1) * sx / 2, (i & 2 ? 1 : -1) * sz / 2, (i & 4 ? 1 : -1) * sy / 2).applyMatrix4(m.matrixWorld).project(camera); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const ctr = m.getWorldPosition(_wp).clone(), dirv = ctr.clone().sub(camera.position), dist = dirv.length(); dirv.normalize(); ray.set(camera.position, dirv); ray.near = 0.05; ray.far = dist;
    const blocked = []; _box.setFromObject(m).expandByScalar(0.16);
    const statics = []; for (const r of [hallG, platG, train.o, ...(train2.o.visible ? [train2.o] : [])]) if (r.visible) r.traverse((o) => { if (o.isMesh && o.visible && !o.isInstancedMesh && o.material && o.material.visible !== false && o.material.name !== 'glass' && !(o.material.transparent && o.material.opacity < 0.5)) statics.push(o); });
    for (const h of ray.intersectObjects(statics, false)) { if (_box.containsPoint(h.point)) continue; blocked.push(h.object.name || h.object.material.name); break; }
    for (const a of Object.values(actors)) { if (!a.holder.visible || a.opacity < 0.9) continue; const p = a.holder.position, top = a.sitK > 0.5 ? a.headY * 0.75 : a.headY + 0.12, bx = new THREE.Box3(V(p.x - 0.17, p.y, p.z - 0.17), V(p.x + 0.17, p.y + top, p.z + 0.17)), hp = ray.ray.intersectBox(bx, V()); if (hp && hp.distanceTo(camera.position) < dist - 0.2 && !_box.containsPoint(hp)) blocked.push(a.id); }
    ray.near = 0; ray.far = Infinity;
    return { off: Math.abs((x0 + x1) / 4), h: (Math.min(1, y1) - Math.max(-1, y0)) / 2, w: (x1 - x0) / 2, blocked };
  }

  resize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName];
    key.shadow.mapSize.set(Q.shadow, Q.shadow); if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; }
    const w = W, h = Hh; W = 0; resize(opt.width || w, opt.height || h, opt.dpr || 1); return true;
  }
  return {
    THREE, B, V, D, PT, PP, scene, camera, renderer, hallG, platG, tunnel, ST, TD, PL, HL, S, st, cam, VIEWS, actors, kid, guard, staff, ghost, pal, folk, train, train2, psd, gate, dir, strip, fxs, hint, HIT, plat, LOOK, PICS, muff,
    TRACK_Y, LINE_Y, PSD_Y, KDOOR, CAR, HOP,
    boardCanvas, tickTrain, tick, render, resize, applySense, lower, snapshot, faceShot, screenOf, pick, sight, camTo, bakeEnv, platTo, nameHall, namePlat, drawBoards, readerAt, paint,
    place, walk, sit, stand, play, reach, lookAt, handPos, fwdOf, rightOf, yawTo, setShown, setOpacity, setHint, setFeet, toTrain, toWorld, wx, wy,
    get quality() { return qName; },
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
