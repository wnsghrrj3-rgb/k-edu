// 햇살 편의점 장면. 블렌더로 만든 모델(assets/store.glb · people.glb)을 띄우고 빛 · 반사 · 카메라를 맡는다.
// 좌표: 블렌더(X 오른쪽 · Y 가게 안쪽 · Z 위)를 three(X · Y 위 · −Z 안쪽)로 옮겨 쓴다. B(x, y, z) 가 그 일을 한다.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { makeTextures } from './textures.js';
import { createFlow } from './flow.js?v=30';
import { itemId, ITEMS } from './items.js?v=3';
import { buildOwn } from './ownmesh.js?v=2';

const B = (x, y, z) => new THREE.Vector3(x, z, -y);
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// 그리는 수준. 느린 기기에서는 스스로 한 단계씩 내려간다. 형태 · 재질 · 빛은 그대로 두고 덧칠(그늘 · 번짐 · 흐림)과 해상도만 줄인다.
const QUALITY = {
  high: { px: 1.5, shadow: 2048, ao: true, bloom: true, dof: true, smaa: true },
  mid: { px: 1.0, shadow: 1024, ao: true, bloom: true, dof: false, smaa: true },
  low: { px: 0.8, shadow: 1024, ao: false, bloom: false, dof: false, smaa: false },
};

export async function createScene(canvas, opt = {}) {
  const base = opt.base || './assets/';
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;               // 톤 매핑은 마지막 단계(OutputPass)에서 한 번만 한다
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 120);

  // ── 받아 오기
  const loader = new GLTFLoader();
  const [gltf, data, people, itemSpots, bgl] = await Promise.all([
    loader.loadAsync(base + 'store.glb'),
    fetch(base + 'store.json').then((r) => r.json()),
    loader.loadAsync(base + 'people.glb').catch(() => null),
    opt.spots ? Promise.resolve(opt.spots) : fetch(base + 'items.json?v=3').then((r) => r.json()).catch(() => ({})),      // 살 것마다의 자리 · 서는 곳 · 화면(tools/make_items.mjs 가 만든다)
    loader.loadAsync(base + 'basket.glb?v=1').catch(() => null),      // 장보기 바구니(tools/make_basket.py). 가게 파일과 따로다
  ]);
  const SP = data.spots;
  const tex = makeTextures(renderer);

  // ── 하늘
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x5f9fdc) }, mid: { value: new THREE.Color(0xbfdcf2) }, low: { value: new THREE.Color(0xf3ece0) } },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top, mid, low; varying vec3 d; void main(){ float h = d.y; vec3 c = mix(low, mid, smoothstep(-0.02, 0.22, h)); c = mix(c, top, smoothstep(0.2, 0.9, h)); gl_FragColor = vec4(c, 1.0); }',
  }));
  scene.add(sky);

  // ── 재질 손보기
  const root = gltf.scene; scene.add(root);
  const mats = new Map();
  root.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => mats.set(m.name, m)); });
  const M = (n) => mats.get(n);
  const setMap = (n, t, rep, extra = {}) => { const m = M(n); if (!m) return; m.map = t.map || null; m.normalMap = t.normal || null; m.roughnessMap = t.rough || null; if (t.rough) m.roughness = 1; if (t.map) m.color.set(extra.tint || 0xffffff); Object.assign(m, extra.set || {}); [t.map, t.normal, t.rough].forEach((x) => { if (x) { x.repeat.set(rep, rep); } }); m.needsUpdate = true; };
  setMap('floor_tile', tex.tile, 1 / 1.2, { set: { envMapIntensity: 1.7 } });
  setMap('sidewalk', tex.paver, 1 / 1.6);
  setMap('asphalt', tex.asphalt, 1 / 3);
  setMap('wood', tex.wood, 1 / 1.2); setMap('wood_dark', tex.wood, 1 / 1.2, { tint: 0xa98a6c });
  setMap('facade', tex.panel, 1 / 1.2); setMap('ceiling', tex.ceil, 1 / 1.2);
  for (const n of ['wall_in', 'bldg_a', 'bldg_b', 'bldg_c', 'bldg_d']) { const m = M(n); if (m) { m.normalMap = tex.plaster; m.normalScale.set(0.25, 0.25); } }
  for (const n of ['led_panel', 'cold_led']) { const m = M(n); if (m) { m.emissiveIntensity = n === 'led_panel' ? 1.5 : 1.8; } }
  { const m = M('cold_in'); if (m) m.emissiveIntensity = 0.55; }
  { const m = M('signs'); if (m) { m.alphaTest = 0.5; m.transparent = false; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.map.anisotropy = 8; } }
  { const m = M('signs_lit'); if (m) { m.alphaTest = 0.5; m.transparent = false; m.emissiveIntensity = 0.75; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.map.anisotropy = 8; } }
  { const m = M('labels'); if (m) { m.map.anisotropy = 4; m.roughness = 0.42; m.envMapIntensity = 0.9; } }
  { const m = M('win_dark'); if (m) { m.roughness = 0.06; m.metalness = 0.0; m.envMapIntensity = 2.2; m.color.set(0x1d2a33); } }

  // 유리: 바깥 풍경이 비치고(비스듬히 볼수록 더), 안이 들여다보인다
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

  // ── 상품 본을 여러 번 찍어 진열대를 채운다
  const dummy = new THREE.Object3D();
  const coldLabels = M('labels').clone(); coldLabels.name = 'labels_cold'; coldLabels.emissive = new THREE.Color(0xffffff); coldLabels.emissiveMap = coldLabels.map; coldLabels.emissiveIntensity = 0.22;
  const coldPlain = {}, instMap = {};
  function instances(table, cold) {
    for (const [name, arr] of Object.entries(table)) {
      const proto = root.getObjectByName('proto_' + name); if (!proto) continue;
      const meshes = []; proto.traverse((o) => { if (o.isMesh) meshes.push(o); });
      for (const pm of meshes) {
        let mat = pm.material;
        if (cold) { if (mat.name === 'labels') mat = coldLabels; else { coldPlain[mat.name] ||= Object.assign(mat.clone(), { emissive: mat.color.clone(), emissiveIntensity: 0.25 }); mat = coldPlain[mat.name]; } }
        const im = new THREE.InstancedMesh(pm.geometry, mat, arr.length / 4);
        for (let i = 0; i < arr.length; i += 4) { dummy.position.set(arr[i], arr[i + 2], -arr[i + 1]); dummy.rotation.set(0, arr[i + 3], 0); dummy.updateMatrix(); im.setMatrixAt(i / 4, dummy.matrix); }
        im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); (instMap[(cold ? 'c:' : '') + name] ||= []).push(im);
      }
    }
  }
  // ── 「오늘의 물건」 칸(설계 10.1): 어른이 직접 넣은 물건(셋까지)을 눈높이 한 칸에 나란히 세운다. 칸의 자리 · 서는 곳 · 화면은 도구가 미리 정해 둔 것(assets/own.json, tools/make_items.mjs own=1)
  //    그 칸에 놓여 있던 것(살 것이 아닌 라떼 커피, 모자라면 옆의 것)을 치우고, 고른 모양의 물건에 사진을 입혀(ownmesh.js) 가게의 다른 물건과 같은 길(본 · 진열 표 · 자리 표)에 올린다. 가게 파일은 그대로다
  if (opt.own && opt.own.cell && opt.own.items && opt.own.items.length) {
    const C = opt.own.cell, n = C.n, T = [-n[1], n[0]], yaw = Math.atan2(n[0], -n[1]), lat = (x, y) => (x - C.pos[0]) * T[0] + (y - C.pos[1]) * T[1], dep = (x, y) => (x - C.pos[0]) * n[0] + (y - C.pos[1]) * n[1];
    const defs = opt.own.items.map((o) => ({ ...o, def: ITEMS.find((x) => x.id === o.id) })).filter((o) => o.def && o.img).slice(0, 3), gap = 0.04, tot = defs.reduce((a, o) => a + o.def.size[0], 0) + gap * (defs.length - 1);
    const hostD = (data.size[C.host] || [0.05, 0.05])[1], c0 = C.runC || 0, facing = (a) => { const s = Math.sin(a), c = -Math.cos(a), m = Math.abs(s) > Math.abs(c) ? [Math.sign(s), 0] : [0, Math.sign(c)]; return m[0] === n[0] && m[1] === n[1]; };
    // 라떼 커피의 그 덩이는 표에서 뺀다(살 것이 아니라 번호를 쓰는 곳이 없다)
    { const a = data.inst[C.host] || [], keep = [], run = (C.runW || 0.4) / 2 + 0.05; for (let i = 0; i < a.length; i += 4) if (!(facing(a[i + 3]) && Math.abs(a[i + 2] - C.pos[2]) < 0.03 && Math.abs(lat(a[i], a[i + 1]) - c0) < run && Math.abs(dep(a[i], a[i + 1])) < 0.35)) keep.push(a[i], a[i + 1], a[i + 2], a[i + 3]); data.inst[C.host] = keep; }
    // 넣은 것이 덩이보다 넓으면 옆의 것을 가린다(다른 물건의 번호는 그대로 둔다. 살 것의 자리로 잡힌 낱개는 건드리지 않는다)
    opt.own.hide = []; { const used = new Set(Object.entries(itemSpots).filter(([, sp]) => sp && !sp.cold).map(([id, sp]) => id + '|' + sp.idx)); for (const G of Object.values(opt.groups || {})) for (const [id, sp] of Object.entries(G.spots || {})) if (!sp.cold) used.add(id + '|' + sp.idx);
      for (const [name, a] of Object.entries(data.inst)) { if (name === C.host) continue; const hw = (data.size[name] || [0.1])[0] / 2; for (let i = 0; i < a.length; i += 4) if (facing(a[i + 3]) && Math.abs(a[i + 2] - C.pos[2]) < 0.03 && Math.abs(lat(a[i], a[i + 1]) - c0) < tot / 2 + 0.03 + hw && Math.abs(dep(a[i], a[i + 1])) < 0.35 && !used.has(name + '|' + i / 4)) opt.own.hide.push([name, i / 4]); } }
    let x = c0 - tot / 2;
    for (const o of defs) { const [w, d] = o.def.size, l = x + w / 2, back = hostD / 2 - d / 2, px = C.pos[0] + T[0] * l + n[0] * back, py = C.pos[1] + T[1] * l + n[1] * back; x += w + gap;
      root.add(buildOwn(o.id, o.def.shape, o.def.size, o.img)); data.size[o.id] = o.def.size.slice(); data.inst[o.id] = [px, py, C.pos[2], yaw];
      // 그 물건의 자리: 칸의 자리를 옆으로 그만큼 옮긴 것(서는 곳 · 집기 화면 · 집은 뒤 화면이 같이 옮겨 간다. 찾기 화면은 칸의 것 그대로)
      const sh = (p) => [p[0] + T[0] * l, p[1] + T[1] * l, ...p.slice(2)], r3 = (p) => p.map((v) => Math.round(v * 1000) / 1000), mv = (v) => ({ ...v, pos: r3(sh(v.pos)), look: r3(sh(v.look)) });
      itemSpots[o.id] = { ...C, idx: 0, pos: r3([px, py, C.pos[2]]), stand: r3(sh(C.stand)), at: r3(sh(C.at)), box: r3(sh(C.box)), aim: { c: r3(sh(C.aim.c)), s: C.aim.s }, views: { find: C.views.find, pick: mv(C.views.pick), after: mv(C.views.after), eye: mv(C.views.eye) }, run: 1 }; }
  }
  instances(data.inst, false); instances(data.inst_cold, true);
  if (opt.own && opt.own.hide) for (const [name, i] of opt.own.hide) hideInst(name, false, i);
  // ── 값표: 가게 모델의 선반 띠에는 물건과 상관없이 900 · 1000 · 1100… 이 차례로 찍혀 있었다(같은 물건 아래에 다른 값). 모델은 다시 굽지 않고,
  //    띠 그림의 숫자만 지우고(무늬 한 장을 여기서 고쳐 쓴다) 맨 앞줄 낱개마다 그 물건의 값이 적힌 값표를 띠 위에 붙인다. 살 것 하나의 값표만 노랗다
  const tagAt = {}; let tagHi = null;
  { const sm = M('signs'), img = sm && sm.map && sm.map.image;
    if (img) { const cv = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }), G = cv.getContext('2d'), k = img.width / 2048; G.drawImage(img, 0, 0);
      G.fillStyle = '#f4f4f0'; G.fillRect(0, 864 * k, 2048 * k, 64 * k);
      // 창의 포스터 셋: 가게 모델에 구워진 그림에는 납작한 그림 표시(물방울 · 세모 · 과자 조각)가 있었다. 모델은 다시 굽지 않고 여기서 글씨만으로 다시 그린다(tools/labels.html 의 poster 와 같은 그림. assets/signs.png 도 같이 고쳐 두었다)
      { const F = '"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif'; G.save(); G.scale(k, k); G.textAlign = 'center'; G.textBaseline = 'middle';
        for (const [x, bg, bg2, title, sub, band, ink] of [[0, '#dcecfb', '#a9cdef', '신선한 우유', '아침마다 들어와요', '#2d6fb8', '#1f4f8c'], [384, '#f4f1e8', '#d9d2bd', '삼각김밥', '든든한 한 끼', '#1e2a25', '#2d6b55'], [768, '#fbe3a1', '#f3c458', '새 과자', '바삭바삭', '#e08a1e', '#7a3d12']]) { const y = 352, w = 384, h = 512;
          const gr = G.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, bg); gr.addColorStop(1, bg2); G.fillStyle = gr; G.fillRect(x, y, w, h); G.fillStyle = band; G.fillRect(x, y, w, 96); G.font = `800 48px ${F}`; G.fillStyle = '#fff'; G.fillText('오늘', x + w / 2, y + 50);
          G.fillStyle = 'rgba(255,255,255,.55)'; G.beginPath(); G.roundRect(x + 28, y + 128, w - 56, h * 0.46, 26); G.fill(); const ws = title.split(' '), two = ws.length > 1 ? [ws[0], ws.slice(1).join(' ')] : [title]; G.fillStyle = ink; G.font = `900 ${two.length > 1 ? 84 : 70}px ${F}`;
          two.forEach((t, i) => G.fillText(t, x + w / 2, y + 128 + h * 0.23 + (i - (two.length - 1) / 2) * 96, w - 70)); G.fillStyle = band; G.fillRect(x + w / 2 - 60, y + h * 0.76, 120, 8); G.fillStyle = ink; G.font = `700 36px ${F}`; G.fillText(sub, x + w / 2, y + h * 0.87, w - 40); }
        G.restore(); }
      // 가게 이름(?shop=…): 간판과 계산대 화면의 이름을 그 자리에서 다시 그린다. 처음 간판과 같은 글씨 · 같은 색 띠 · 같은 해 그림(tools/labels.html 의 그리는 법 그대로). 긴 이름은 글씨를 줄여 해와 오른쪽 작은 글 사이에 넣는다
      if (opt.shop) { const F = '"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif', CREAM = '#FFF6E0', SUN = '#F6B93B', name = String(opt.shop);
        G.save(); G.scale(k, k); const gr = G.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#348b92'); gr.addColorStop(1, '#27727a'); G.fillStyle = gr; G.fillRect(0, 0, 2048, 256); G.fillStyle = CREAM; G.fillRect(0, 230, 2048, 26); G.fillStyle = SUN; G.fillRect(0, 230, 2048, 6);
        G.textAlign = 'center'; G.textBaseline = 'middle'; let px = 150; G.font = `900 ${px}px ${F}`; const w0 = G.measureText(name).width; if (w0 > 800) { px = Math.max(60, Math.floor(px * 800 / w0)); G.font = `900 ${px}px ${F}`; } const half = Math.min(400, G.measureText(name).width / 2);
        { const x = 1060 - half - 105, y = 112, r = 46; G.fillStyle = SUN; G.beginPath(); G.arc(x, y, r, 0, 7); G.fill(); G.strokeStyle = SUN; G.lineWidth = r * 0.22; G.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; G.beginPath(); G.moveTo(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35); G.lineTo(x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75); G.stroke(); } }
        G.fillStyle = CREAM; G.fillText(name, 1060, 112, 800); G.font = `700 44px ${F}`; G.fillStyle = 'rgba(255,246,224,.85)'; G.fillText('매일 가까운 가게', 1690, 126);
        G.fillStyle = '#0f2a33'; G.fillRect(1152, 736, 384, 128); G.font = `900 44px ${F}`; G.fillStyle = '#9fe3d8'; G.fillText('어서 오세요', 1344, 780); G.font = `700 26px ${F}`; G.fillStyle = '#5fb7ab'; G.fillText(name, 1344, 832, 360); G.restore(); }
      const t = new THREE.CanvasTexture(cv), o = sm.map; t.flipY = o.flipY; t.colorSpace = o.colorSpace; t.wrapS = o.wrapS; t.wrapT = o.wrapT; t.anisotropy = 8; t.channel = o.channel;
      for (const n of ['signs', 'signs_lit']) { const m = M(n); if (!m) continue; if (m.map && m.map.image === img) m.map = t; if (m.emissiveMap && m.emissiveMap.image === img) m.emissiveMap = t; m.needsUpdate = true; } }
    const price = Object.fromEntries(ITEMS.map((x) => [x.proto, x.price])), names = Object.keys(data.inst), COLS = 8, CW = 112, CH = 64, rows = Math.ceil(names.length / COLS);
    const cv = Object.assign(document.createElement('canvas'), { width: COLS * CW, height: rows * 2 * CH }), G = cv.getContext('2d');
    names.forEach((n, i) => { for (const hi of [0, 1]) { const x = (i % COLS) * CW, y = (Math.floor(i / COLS) + hi * rows) * CH; G.fillStyle = '#d9d9d2'; G.fillRect(x, y, CW, CH); G.fillStyle = hi ? '#ffd24d' : '#fff'; G.fillRect(x + 3, y + 3, CW - 6, CH - 6);
      G.fillStyle = '#333'; G.fillRect(x + 10, y + 10, 44, 6); G.fillStyle = '#1d1d1d'; G.font = '800 34px "Pretendard", "Noto Sans KR", "Malgun Gothic", sans-serif'; G.textAlign = 'center'; G.textBaseline = 'middle'; if (opt.price) G.fillText(String(price[n] || 1500), x + CW / 2, y + CH * 0.64); else { G.fillStyle = '#c9c9c2'; G.fillRect(x + 22, y + CH * 0.5, CW - 44, 8); G.fillRect(x + 34, y + CH * 0.72, CW - 68, 6); } } });      // 값 보이기를 끄면 값표에 숫자가 없다(빈 줄만)
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    // 맨 앞줄 낱개(같은 물건 · 같은 높이 · 같은 쪽을 보는 것 가운데 통로 쪽에 다른 것이 없는 것)와 그 선반의 앞 가장자리
    const U = []; names.forEach((name, ni) => { const a = data.inst[name], [w, d] = data.size[name], grp = {};
      for (let i = 0; i < a.length; i += 4) { if (a[i] >= 1.2) continue; const sn = Math.sin(a[i + 3]), cs = -Math.cos(a[i + 3]), n = Math.abs(sn) > Math.abs(cs) ? [Math.sign(sn), 0] : [0, Math.sign(cs)];
        const u = { name, ni, idx: i / 4, x: a[i], y: a[i + 1], z: a[i + 2], n, f: a[i] * n[0] + a[i + 1] * n[1], l: a[i] * -n[1] + a[i + 1] * n[0], w, v: 0 }; u.v = u.f + d / 2 + 0.03; (grp[n + '|' + u.z.toFixed(2)] ||= []).push(u); }
      for (const g of Object.values(grp)) for (const u of g) if (!g.some((o) => o !== u && o.f - u.f > 0.02 && o.f - u.f < 0.6 && Math.abs(o.l - u.l) < w * 0.6)) U.push(u); });
    const edge = {}; for (const u of U) (edge[u.n] ||= []).push(u.v);
    for (const k of Object.keys(edge)) { const a = edge[k].sort((p, q) => p - q), cl = []; for (const v of a) { const c = cl[cl.length - 1]; if (c && v - c[1] < 0.012) c[1] = v; else cl.push([v, v]); } edge[k] = cl; }
    const pos = [], uv = [], idx = [], quad = (u, hi, grow, out) => { const P = edge[u.n].find((c) => u.v >= c[0] - 1e-6 && u.v <= c[1] + 1e-6)[1] + out, tw = Math.min(0.06, u.w - 0.008) * grow / 2, th = 0.017 * grow, T = [-u.n[1], u.n[0]], cx = u.n[0] * P + T[0] * u.l, cy = u.n[1] * P + T[1] * u.l, cz = u.z - 0.02;
      const u0 = (u.ni % COLS) / COLS, v1 = 1 - (Math.floor(u.ni / COLS) + hi * rows) / (rows * 2), u1 = u0 + 1 / COLS, v0 = v1 - 1 / (rows * 2);
      return { p: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => B(cx + T[0] * tw * i, cy + T[1] * tw * i, cz + th * j)), t: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] }; };
    for (const u of U) { const q = quad(u, 0, 1, 0.0165), b = pos.length / 3; for (const p of q.p) pos.push(p.x, p.y, p.z); for (const t of q.t) uv.push(t[0], t[1]); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); tagAt[name_idx(u.name, u.idx)] = u; }
    function name_idx(n, i) { return n + '|' + i; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const tm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0 }); tm.name = 'price_tags'; const tags = new THREE.Mesh(geo, tm); tags.name = 'price_tags'; scene.add(tags);
    tagHi = new THREE.Mesh(new THREE.BufferGeometry(), tm); tagHi.name = 'price_tag_target'; tagHi.visible = false; tagHi.raycast = () => {}; scene.add(tagHi);
    tagHi.userData.set = (proto, i) => { const u = tagAt[proto + '|' + i]; tagHi.visible = !!u; if (!u) return; const q = quad(u, 1, 1.3, 0.0185), g = tagHi.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute(q.p.flatMap((p) => [p.x, p.y, p.z]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q.t.flat(), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); g.computeBoundingSphere(); };
  }
  // 상품 한 개를 따로 꺼내 쓸 때(손에 든 우유, 계산대 위 물건)
  function protoGroup(name) { const g = new THREE.Group(), proto = root.getObjectByName('proto_' + name); if (proto) proto.traverse((o) => { if (!o.isMesh) return; const m = new THREE.Mesh(o.geometry, o.material); if (o !== proto) { m.position.copy(o.position); m.quaternion.copy(o.quaternion); } m.castShadow = true; g.add(m); }); return g; }
  function hideInst(name, cold, i) { const z = new THREE.Matrix4().makeScale(0, 0, 0); for (const im of instMap[(cold ? 'c:' : '') + name] || []) { im.setMatrixAt(i, z); im.instanceMatrix.needsUpdate = true; } }
  // 냉장고 문 여덟 짝. 가게 파일에는 우유 칸의 문(fdoor_milk)만 따로 있고 나머지 일곱은 한 덩어리(cold_door · glass)다.
  // 가게 파일을 다시 굽지 않고, 여기서 그 덩어리의 세모꼴을 문마다 갈라 경첩 자리에 매단다. 그래서 어느 칸의 문이든 열린다.
  // 문 i 는 x = FX0 + i·FW 에서 시작한다. 짝수 칸은 손잡이가 오른쪽(경첩 왼쪽), 홀수 칸은 손잡이가 왼쪽(경첩 오른쪽)이다(make_store.py 의 cold_wall).
  const FX0 = -4.98, FW = (2.3 - FX0) / 8, FY = 8.21, fdoors = [];
  { const fm = root.getObjectByName('fdoor_milk'); if (fm) fdoors[2] = { g: fm, sign: -1 };
    root.updateMatrixWorld(true);
    const parts = []; for (const n of ['cold_door', 'glass']) { const o = root.getObjectByName(n); if (o) o.traverse((m) => { if (m.isMesh && (n === 'cold_door' || m.material.name === 'glass_cold')) parts.push(m); }); }
    const v = new THREE.Vector3();
    for (const m of parts) {
      const pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal, uv = m.geometry.attributes.uv, idx = m.geometry.index, n = idx ? idx.count : pos.count, by = {};
      for (let t = 0; t < n; t += 3) { let cx = 0, cz = 0; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(pos, idx ? idx.getX(t + k) : t + k).applyMatrix4(m.matrixWorld); cx += v.x / 3; cz += v.z / 3; }
        const i = Math.abs(-cz - FY) < 0.12 ? Math.max(0, Math.min(7, Math.floor((cx - FX0) / FW))) : 'rest'; (by[i] ||= []).push(t); }      // 문 자리가 아닌 유리(계산대의 유리 판)는 그대로 둔다
      const cut = (tris, ox, oz) => { const P = [], N = [], U = [];
        for (const t of tris) for (let k = 0; k < 3; k++) { const a = idx ? idx.getX(t + k) : t + k; v.fromBufferAttribute(pos, a).applyMatrix4(m.matrixWorld); P.push(v.x - ox, v.y, v.z - oz); if (nor) N.push(nor.getX(a), nor.getY(a), nor.getZ(a)); if (uv) U.push(uv.getX(a), uv.getY(a)); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (nor) geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return geo; };
      for (const [i, tris] of Object.entries(by)) {
        if (i === 'rest') continue;
        const even = i % 2 === 0, hx = even ? FX0 + i * FW + 0.05 : FX0 + (+i + 1) * FW - 0.05;
        if (!fdoors[i]) { const g = new THREE.Group(); g.name = 'fdoor_' + i; g.position.set(hx, 0, -FY); root.add(g); fdoors[i] = { g, sign: even ? -1 : 1 }; }
        const piece = new THREE.Mesh(cut(tris, hx, -FY), m.material); piece.name = 'fdoor_' + i; fdoors[i].g.add(piece);
      }
      if (by.rest) { const keep = new THREE.Mesh(cut(by.rest, 0, 0), m.material); keep.name = m.name; root.add(keep); }      // 가게 좌표 그대로(뿌리에 단다)
      m.visible = false; m.userData.split = true;
    } }
  // 냉장고 문 i 를 k(0 닫힘 ~ 1 열림)만큼 연다
  const fridge = (i, k) => { const d = fdoors[i]; if (d) d.g.rotation.y = d.sign * 1.5 * k; };      // 활짝(86도): 문짝이 열린 칸 앞을 가리지 않게
  root.traverse((o) => { if (o.name && o.name.startsWith('proto_')) o.visible = false; });
  root.traverse((o) => {
    if (!o.isMesh) return;
    const n = o.material.name;
    o.receiveShadow = !/glass|signs|led|sky/.test(n);
    o.castShadow = !/glass|signs|led_panel|cold_led|ceiling/.test(n) && !/^(Mesh_)?ceil/.test(o.parent?.name || '') && o.parent?.name !== 'ceil' && o.name !== 'ceil';
  });

  // ── 바구니(설계 6.2): 문 안쪽, 계산대 끝 창가에 바구니 더미가 놓여 있다. 가게 파일은 다시 굽지 않고 여기서 놓는다(가게 뿌리에 달아, 걷는 길이 더미를 비켜 가게 한다)
  //    목록이 둘 · 셋이면 아이가 맨 위의 것을 하나 들고 다닌다(손잡이를 세운 것). 더미의 것은 손잡이를 눕혀 포갠다
  const BSK = { at: [2.62, 0.5], stand: [2.05, 1.0], n: 4, rise: 0.066, base: 0.0, h: 0.2, k: 0.9 };
  const basketOne = (up) => { if (!bgl) return null; const g = bgl.scene.clone(true), drop = []; g.traverse((o) => { if (o.name === (up ? 'handle_down' : 'handle_up')) drop.push(o); }); for (const o of drop) o.parent.remove(o);
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
  const stackOf = []; let handBasket = null;
  if (bgl) { const st0 = new THREE.Group(); st0.name = 'basket_stack';
    for (let i = 0; i < BSK.n; i++) { const b = basketOne(false); b.position.copy(B(BSK.at[0], BSK.at[1], BSK.base + i * BSK.rise)); st0.add(b); stackOf.push(b); }
    root.add(st0); handBasket = basketOne(true); handBasket.scale.setScalar(BSK.k); handBasket.visible = false; scene.add(handBasket); }
  // 문 옆에 세워 둔 알림판: 가게 파일에는 우유 그림이 구워져 있어, 무엇을 사러 가든 맞는 말(가게 이름과 인사)을 그 앞에 덧붙인다
  { const cv = Object.assign(document.createElement('canvas'), { width: 312, height: 420 }), G = cv.getContext('2d'), F = '"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    G.fillStyle = '#f7f1e3'; G.fillRect(0, 0, 312, 420); G.fillStyle = '#2f7f86'; G.fillRect(0, 0, 312, 96); G.textAlign = 'center'; G.textBaseline = 'middle';
    G.fillStyle = '#fff'; G.font = `800 44px ${F}`; G.fillText(opt.shop || '햇살 편의점', 156, 50, 290); G.fillStyle = '#f2b530'; G.beginPath(); G.arc(156, 190, 46, 0, Math.PI * 2); G.fill();
    G.strokeStyle = '#f2b530'; G.lineWidth = 9; G.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; G.beginPath(); G.moveTo(156 + Math.cos(a) * 62, 190 + Math.sin(a) * 62); G.lineTo(156 + Math.cos(a) * 78, 190 + Math.sin(a) * 78); G.stroke(); }
    G.fillStyle = '#1f2a30'; G.font = `800 54px ${F}`; G.fillText('어서 오세요', 156, 330, 290);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.7), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 })); m.position.copy(B(2.35, -1.05 - 0.026, 0.55)); m.name = 'board_face'; m.raycast = () => {}; scene.add(m); }
  // ── 빛: 창으로 드는 낮 빛, 천장 조명, 냉장고 안의 빛
  const hemi = new THREE.HemisphereLight(0xdcecff, 0xa89c8a, 0.42); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
  sun.position.copy(B(-5.5, -9.5, 11)); sun.target.position.copy(B(0, 1, 0)); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 12, bottom: -8, near: 1, far: 40 }); sun.shadow.radius = 3;
  const lamps = [];
  for (const [x, y, i] of [[-3.8, 2.4, 2.0], [-1.4, 4.8, 2.2], [1.0, 2.4, 2.4], [1.0, 6.4, 2.1], [3.3, 3.4, 2.2], [-3.6, 7.0, 1.8]]) {
    const p = new THREE.PointLight(0xfff3e2, i, 7.5, 1.6); p.position.copy(B(x, y, 2.55)); scene.add(p); lamps.push(p);
  }
  for (const x of [-3.4, -0.4]) { const p = new THREE.PointLight(0xdcefff, 1.1, 3.6, 1.8); p.position.copy(B(x, 7.7, 1.3)); scene.add(p); lamps.push(p); }

  // ── 주변이 비치는 그림(반사): 가게 안 한가운데에서 한 번, 가게 앞에서 한 번 찍어 둔다
  const cubeIn = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }), cubeOut = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const glassA = glassMat(cubeOut.texture, 0xcfe6e6, 0.05, 1.0), glassC = glassMat(cubeIn.texture, 0xdff2f6, 0.04, 0.6);
  const glassMeshes = [];
  root.traverse((o) => { if (o.isMesh && !o.userData.split && /^glass/.test(o.material.name)) { o.material = o.material.name === 'glass_cold' ? glassC : glassA; o.renderOrder = 5; glassMeshes.push(o); } });
  function bakeEnv() {
    const pm = new THREE.PMREMGenerator(renderer);
    glassMeshes.forEach((g) => (g.visible = false));
    const c1 = new THREE.CubeCamera(0.1, 100, cubeIn); c1.position.copy(B(-0.3, 4.2, 1.5)); c1.update(renderer, scene);
    scene.environment = pm.fromCubemap(cubeIn.texture).texture; scene.environmentIntensity = 0.4;
    const c2 = new THREE.CubeCamera(0.1, 100, cubeOut); c2.position.copy(B(0.6, -2.2, 1.5)); c2.update(renderer, scene);
    glassMeshes.forEach((g) => (g.visible = true)); pm.dispose();
  }

  // ── 문
  const doorL = root.getObjectByName('door_L'), doorR = root.getObjectByName('door_R');
  const doorX = [doorL.position.x, doorR.position.x];
  const doorFrame = M('alu');
  const hit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.3, 0.3), new THREE.MeshBasicMaterial({ visible: false })); hit.position.copy(B(0.6, 0.0, 1.15)); hit.name = 'door'; scene.add(hit);
  // 눌러야 할 곳: 문 가장자리가 은은하게 밝아진 채로 있다(깜빡이지 않는다)
  const rim = new THREE.Group(); scene.add(rim);
  { const rm = new THREE.MeshBasicMaterial({ color: 0xf08a1c, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });      // 누를 곳의 주황(바닥 고리 · 고르기 테와 같은 빛깔)
    const bar = (x0, x1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(z1 - z0), 0.02), rm); m.position.copy(B((x0 + x1) / 2, -0.17, (z0 + z1) / 2)); rim.add(m); };
    bar(-0.36, -0.26, 0.0, 2.4); bar(1.46, 1.56, 0.0, 2.4); bar(-0.36, 1.56, 2.3, 2.4); rim.userData.mat = rm; }      // 굵은 테(멀리서도 「여기를 누른다」가 보이게)

  // ── 사람
  const actors = {};
  if (people) {
    for (const name of ['kid', 'clerk', 'customer']) {
      const o = people.scene.getObjectByName(name); if (!o) continue;
      const holder = new THREE.Group(); holder.add(o); o.position.set(0, 0, 0); scene.add(holder);
      o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false; } });
      const mixer = new THREE.AnimationMixer(o); const clips = {};
      for (const c of people.animations) if (c.name.startsWith(name + '_')) clips[c.name.slice(name.length + 1)] = mixer.clipAction(c);
      actors[name] = { holder, mixer, clips, now: null };
    }
  }
  // 블렌더의 자리와 방향(z 둘레 각. 0 이면 −Y 를 본다)에 세운다
  const place = (a, x, y, yaw) => { if (!a) return; a.holder.position.copy(B(x, y, 0)); a.holder.rotation.y = yaw; };
  const play = (a, clip, fade = 0.35) => { if (!a || !a.clips[clip] || a.now === clip) return; const next = a.clips[clip]; next.reset().play(); if (a.now) a.clips[a.now].crossFadeTo(next, fade, false); a.now = clip; };
  place(actors.kid, SP.kid[0], SP.kid[1], Math.PI); play(actors.kid, 'idle', 0);
  place(actors.clerk, SP.clerk[0], SP.clerk[1], SP.clerk[2]); play(actors.clerk, 'idle', 0);
  place(actors.customer, SP.customer[0], SP.customer[1], SP.customer[2]); play(actors.customer, 'idle', 0);
  if (actors.clerk) actors.clerk.mixer.setTime(1.3); if (actors.customer) actors.customer.mixer.setTime(2.1);

  // ── 덧칠: 맞닿는 곳의 그늘, 먼 곳 흐림, 빛 번짐, 색
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) });
  const composer = new EffectComposer(renderer, rt);
  const pass = new RenderPass(scene, camera); composer.addPass(pass);
  let sceneBuffer = null; { const r0 = pass.render.bind(pass); pass.render = (r, w, rd, ...rest) => { sceneBuffer = rd; return r0(r, w, rd, ...rest); }; }
  const gtao = new GTAOPass(scene, camera, 4, 4); gtao.output = GTAOPass.OUTPUT.Default;
  // 빛으로만 그리는 것(밝혀 주는 둥근 빛 · 바닥 고리 — 깊이를 쓰지 않는 반투명)은 그늘 계산에서 뺀다. 넣으면 그 네모만큼 그늘이 지워져 흰 네모가 떠 보인다
  { const r0 = gtao.render.bind(gtao); let list = null, n = 0; gtao.render = (...a) => {
      if (!list || n++ % 120 === 0) { list = []; scene.traverse((o) => { if (o.isSprite) list.push(o); if (o.isMesh && o.material && o.material.transparent && o.material.depthWrite === false && !o.material.isShaderMaterial && o.geometry && (o.geometry.type === 'PlaneGeometry' || o.geometry.type === 'RingGeometry' || o.geometry.type === 'CircleGeometry')) list.push(o); }); }
      const was = list.map((o) => o.visible); for (const o of list) o.visible = false; try { return r0(...a); } finally { list.forEach((o, i) => { o.visible = was[i]; }); } }; }
  gtao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  const dof = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: 0.1 }, far: { value: 120 }, focus: { value: 5 }, range: { value: 9 }, maxR: { value: 2.2 }, px: { value: new THREE.Vector2(1, 1) } },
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
  composer.addPass(dof); composer.addPass(gtao);      // 흐림을 먼저(장면의 깊이를 바로 읽어야 한다), 그늘은 그 뒤에
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.16, 0.4, 1.15); composer.addPass(bloom);
  const out = new OutputPass(); composer.addPass(out);
  // 색: 연출 설정의 「색과 빛」이 채도와 밝기를 정한다. 형태와 재질은 건드리지 않는다
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, gain; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain; gl_FragColor = vec4(g, c.a); }',
  });
  composer.addPass(grade);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  // ── 카메라: 아이의 어깨 뒤, 조금 위
  const cam = { pos: B(...SP.cam), look: B(...SP.cam_look), zoom: 1, zoomTo: 1 };
  let W = 0, Hh = 0, baseFov = 50;
  // 가까이 당겨 보기(잘 보이는 화면): 자리는 그대로 두고 화각만 좁힌다
  const setFov = () => { camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(baseFov) / 2) / cam.zoom)); camera.updateProjectionMatrix(); };
  function resize(w, h, dpr = 1) {
    const px = Math.min(dpr, Q.px) * (Q.px < 1 ? Q.px : 1);
    const pw = Math.max(2, Math.round(w * px)), ph = Math.max(2, Math.round(h * px));
    if (pw === W && ph === Hh) return; W = pw; Hh = ph;
    renderer.setPixelRatio(1); renderer.setSize(W, Hh, false); composer.setSize(W, Hh); gtao.setSize(W, Hh);
    camera.aspect = W / Hh; baseFov = camera.aspect >= 1.5 ? 50 : camera.aspect >= 1 ? 58 : 72; setFov();
    dof.uniforms.px.value.set(1 / W, 1 / Hh); dof.uniforms.near.value = camera.near; dof.uniforms.far.value = camera.far;
    gtao.enabled = Q.ao; bloom.enabled = Q.bloom; dof.enabled = Q.dof; smaa.enabled = Q.smaa;
  }

  // ── 연출 설정
  const S = { sat: 1, gain: 1, camMs: 1300, calm: false, people: 1, pace: 1 };
  function applySense(d) {
    S.sat = [0.5, 0.8, 1.0][d.color] ?? 1; S.gain = [0.96, 1.0, 1.04][d.color] ?? 1;
    S.camMs = [0, 2600, 1300][d.motion] ?? 1300; S.calm = d.motion === 0; S.pace = [0.72, 0.88, 1][d.motion] ?? 1; S.people = [0.35, 0.7, 1][d.motion] ?? 1;   // 가장 낮은 설정에서도 건너뛰지 않는다: 더 천천히, 흔들림 없이 걷는다
    grade.uniforms.sat.value = S.sat; grade.uniforms.gain.value = S.gain;
  }

  // ── 흐름: 문을 누르면 열리고, 아이가 들어가고, 카메라가 따라 들어간다
  const st = { t: 0, hint: 0, hintOn: false, door: 0, doorTo: 0, phase: 'front', walk: 0 };
  const A = B(...SP.kid), Z = B(...SP.kid_in), camA = B(...SP.cam), camZ = B(...SP.cam_in), lookA = B(...SP.cam_look), lookZ = B(...SP.cam_in_look), camC = B(0.85, -1.2, 1.66);
  function enter() {
    if (st.phase !== 'front') return false;
    st.phase = 'opening'; st.doorTo = 1; st.hintOn = false;
    return true;
  }

  // ── 가게 안 걷기: 정한 곳(냉장고 · 계산대 · 줄 · 문)을 누르거나, 아무 데나 누르면 아이가 그리로 걸어간다
  const MOVE = opt.move === 'spot' || opt.move === 'free' ? opt.move : 'both';
  const solid = []; root.updateMatrixWorld(true);
  const nav = (() => {
    const C = 0.1, [X0, X1, Y0, Y1] = SP.room, NX = Math.ceil((X1 - X0) / C), NY = Math.ceil((Y1 - Y0) / C);
    const raw = new Uint8Array(NX * NY), blk = new Uint8Array(NX * NY), reach = new Uint8Array(NX * NY);
    const I = (x) => Math.floor((x - X0) / C), J = (y) => Math.floor((y - Y0) / C), ok = (i, j) => i >= 0 && j >= 0 && i < NX && j < NY;
    const PX = (i) => X0 + (i + 0.5) * C, PY = (j) => Y0 + (j + 0.5) * C;
    const mark = (x, y) => { const i = I(x), j = J(y); if (ok(i, j)) raw[j * NX + i] = 1; };
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    const skip = (o) => { for (let q = o; q; q = q.parent) if (q === doorL || q === doorR || (q.name && q.name.startsWith('proto_'))) return true; return false; };
    // 가게 모델의 세모꼴 가운데 아이 키 높이에 걸리는 것을 바닥 모눈에 찍는다
    root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || skip(o) || o.userData.split) return; solid.push(o);
      const pos = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : pos.count;
      for (let t = 0; t < n; t += 3) {
        const g = (k, v) => v.fromBufferAttribute(pos, idx ? idx.getX(t + k) : t + k).applyMatrix4(o.matrixWorld);
        g(0, a); g(1, b); g(2, c);
        if (Math.max(a.y, b.y, c.y) < 0.12 || Math.min(a.y, b.y, c.y) > 1.5) continue;
        if (Math.max(a.x, b.x, c.x) < X0 || Math.min(a.x, b.x, c.x) > X1 || Math.max(-a.z, -b.z, -c.z) < Y0 || Math.min(-a.z, -b.z, -c.z) > Y1) continue;
        const m = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)), sN = Math.max(1, Math.ceil(m / 0.06));
        for (let u = 0; u <= sN; u++) for (let w = 0; w <= sN - u; w++) {
          const e = u / sN, f = w / sN, r = 1 - e - f, h = a.y * e + b.y * f + c.y * r; if (h < 0.12 || h > 1.5) continue;
          mark(a.x * e + b.x * f + c.x * r, -(a.z * e + b.z * f + c.z * r));
        }
      }
    });
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (i === 0 || j === 0 || i === NX - 1 || j === NY - 1) raw[j * NX + i] = 1;
    // 아이 몸 너비만큼 넓힌다
    const R = 0.25, K = Math.ceil(R / C);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (raw[j * NX + i]) for (let dj = -K; dj <= K; dj++) for (let di = -K; di <= K; di++) if ((di * di + dj * dj) * C * C <= R * R + 1e-6 && ok(i + di, j + dj)) blk[(j + dj) * NX + i + di] = 1;
    // 들어온 자리에서 걸어서 닿는 곳
    { const q = [[I(SP.kid_in[0]), J(SP.kid_in[1])]]; reach[q[0][1] * NX + q[0][0]] = 1;
      while (q.length) { const [i, j] = q.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + di, v = j + dj; if (ok(u, v) && !blk[v * NX + u] && !reach[v * NX + u]) { reach[v * NX + u] = 1; q.push([u, v]); } } } }
    const free = (x, y) => { const i = I(x), j = J(y); return ok(i, j) && reach[j * NX + i] === 1; };
    // 서 있는 사람(손님)의 자리: 길을 찾을 때 그 둘레를 비켜 간다. 사람이 자리를 뜨면 person(null) 로 푼다
    const dyn = new Uint8Array(NX * NY);
    const ppl = {};      // 서 있는 사람들(id 마다 한 자리). id 를 주지 않으면 줄을 서는 손님(0)
    function person(x, y, r = 0.5, id = 0) { if (x == null) delete ppl[id]; else ppl[id] = [x, y, r]; dyn.fill(0);
      for (const [px, py, pr] of Object.values(ppl)) { const k = Math.ceil(pr / C), i0 = I(px), j0 = J(py);
        for (let j = j0 - k; j <= j0 + k; j++) for (let i = i0 - k; i <= i0 + k; i++) if (ok(i, j) && (PX(i) - px) ** 2 + (PY(j) - py) ** 2 <= pr * pr) dyn[j * NX + i] = 1; } }
    const open2 = (x, y) => { const i = I(x), j = J(y); return ok(i, j) && reach[j * NX + i] === 1 && !dyn[j * NX + i]; };
    function nearest(x, y, maxR = 3) { if (free(x, y)) return [x, y]; let best = null, bd = maxR * maxR; const i0 = I(x), j0 = J(y), k = Math.ceil(maxR / C);
      for (let j = Math.max(0, j0 - k); j <= Math.min(NY - 1, j0 + k); j++) for (let i = Math.max(0, i0 - k); i <= Math.min(NX - 1, i0 + k); i++) if (reach[j * NX + i]) { const d = (PX(i) - x) ** 2 + (PY(j) - y) ** 2; if (d < bd) { bd = d; best = [PX(i), PY(j)]; } }
      return best; }
    function los(x0, y0, x1, y1) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / 0.04)); for (let t = 0; t <= n; t++) if (!open2(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n)) return false; return true; }
    function path(from, to) { return path1(from, to) || (dyn.some((v) => v) ? (() => { const keep = dyn.slice(); dyn.fill(0); const r = path1(from, to); dyn.set(keep); return r; })() : null); }   // 사람 자리 때문에 길이 없으면(그 자리가 가려는 곳이면) 사람 없이 찾는다
    function path1(from, to) {
      const si = I(from[0]), sj = J(from[1]), ti = I(to[0]), tj = J(to[1]), N = NX * NY, g = new Float32Array(N).fill(1e9), came = new Int32Array(N).fill(-1), done = new Uint8Array(N), open = [sj * NX + si];
      g[sj * NX + si] = 0; const hh = (k) => Math.hypot((k % NX) - ti, ((k / NX) | 0) - tj);
      while (open.length) {
        let bi = 0; for (let t = 1; t < open.length; t++) if (g[open[t]] + hh(open[t]) < g[open[bi]] + hh(open[bi])) bi = t;
        const k = open.splice(bi, 1)[0]; if (done[k]) continue; done[k] = 1; const i = k % NX, j = (k / NX) | 0; if (i === ti && j === tj) break;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const u = i + di, v = j + dj; if (!ok(u, v) || !reach[v * NX + u] || dyn[v * NX + u]) continue;
          if (di && dj && (!reach[j * NX + u] || !reach[v * NX + i])) continue; const n = v * NX + u, ng = g[k] + (di && dj ? 1.414 : 1); if (ng < g[n]) { g[n] = ng; came[n] = k; open.push(n); } }
      }
      if (came[tj * NX + ti] < 0 && !(si === ti && sj === tj)) return null;
      const pts = [to]; for (let k = came[tj * NX + ti]; k >= 0 && came[k] >= 0; k = came[k]) pts.push([PX(k % NX), PY((k / NX) | 0)]); pts.push(from); pts.reverse();
      // 곧게 갈 수 있는 데는 곧게
      const outP = [pts[0]]; let at = 0; while (at < pts.length - 1) { let nx = pts.length - 1; while (nx > at + 1 && !los(pts[at][0], pts[at][1], pts[nx][0], pts[nx][1])) nx--; outP.push(pts[nx]); at = nx; }
      return outP.slice(1);
    }
    const clear = (x, y) => { const i = I(x), j = J(y); return ok(i, j) && !raw[j * NX + i]; };
    // (x, y) 둘레 r 안에 가게의 것(진열대 · 벽 · 계산대)이 있는가. 걷는 길 검사가 쓴다
    const near = (x, y, r) => { const k = Math.ceil(r / C), i0 = I(x), j0 = J(y); for (let j = j0 - k; j <= j0 + k; j++) for (let i = i0 - k; i <= i0 + k; i++) { if (!ok(i, j)) return true; if (raw[j * NX + i] && (PX(i) - x) ** 2 + (PY(j) - y) ** 2 <= r * r) return true; } return false; };
    const dump = () => { let t = ''; for (let j = NY - 1; j >= 0; j -= 2) { for (let i = 0; i < NX; i += 1) t += raw[j * NX + i] ? '#' : reach[j * NX + i] ? '.' : blk[j * NX + i] ? '+' : ' '; t += '\n'; } return t; };
    return { nearest, path, los, clear, free, near, dump, person };
  })();
  // 정한 곳: 누르는 덩어리(안 보임)와 서는 자리, 보는 쪽
  // 살 것: 표(items.json)에 자리가 있는 것만 살 수 있다. 없으면 우유로(표가 아직 없을 때는 도구가 쓸 임시 자리로 연다)
  const BOOT = { idx: 0, cold: true, pos: (data.inst_cold.milk_white || [-2.7, 8.37, 0.6]).slice(0, 3), n: [0, -1], door: 2, stand: SP.milk_stand, face: Math.PI, place: '냉장고', at: [-2.705, 8.22, 1.15], box: [-2.705, 8.3, 1.15, 0.91, 0.5, 1.9],
    aim: { c: [-2.705, 8.22, 1.15], s: [0.91, 0.1, 1.9] }, views: { find: { pos: [-1.3, 0, 8], look: [-1.5, 4.5, 0.9], roof: true, open: [] }, pick: { pos: [-2.5, 7.0, 1.2], look: [-2.7, 8.37, 0.7], zoom: 1.5 }, after: { pos: [-2.5, 7.0, 1.2], look: [-2.6, 8.37, 0.7], zoom: 1 }, eye: { pos: [-1.05, 7.72, 1.32], look: [-2.65, 8.3, 0.8] } } };
  const item0 = itemSpots[itemId(opt.item)] ? itemId(opt.item) : 'milk_white'; if (!itemSpots[item0]) itemSpots[item0] = BOOT;
  const SPOTS = [
    { name: 'item', x: 0, y: 0, face: 0, box: [0, 0, 0, 1, 1, 1] },      // 살 것이 놓인 칸. 자리는 itemSpot 이 그때그때 옮긴다
    { name: 'counter', x: 1.85, y: 2.55, face: Math.PI / 2, box: [2.75, 2.6, 0.75, 1.0, 1.7, 1.5] },
    { name: 'line2', x: 1.85, y: 3.65, face: 0, box: [1.85, 3.65, 0.03, 0.6, 0.6, 0.06] },
    { name: 'line3', x: 1.85, y: 4.75, face: 0, box: [1.85, 4.75, 0.03, 0.6, 0.6, 0.06] },
    { name: 'door', x: 0.6, y: 1.25, face: 0, box: [0.6, 0.05, 1.15, 1.8, 0.3, 2.3] },
  ];
  const spotHits = [], glow = new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  for (const sp of SPOTS) {
    const [bx, by, bz, sx, sy, sz] = sp.box, m = new THREE.Mesh(new THREE.BoxGeometry(sx, sz, sy), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(B(bx, by, bz)); m.userData.spot = sp; scene.add(m); spotHits.push(m);
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.62), new THREE.MeshBasicMaterial({ visible: false })); f.position.copy(B(sp.x, sp.y, 0.03)); f.userData.spot = sp; scene.add(f); spotHits.push(f);
    const d = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.3, 40), glow); d.rotation.x = -Math.PI / 2; d.position.copy(B(sp.x, sp.y, 0.012)); d.renderOrder = 3; scene.add(d);
    sp.parts = [m, f, d];
  }
  // 살 것 앞의 바닥 고리는 따로: 밝은 바닥 · 흰 선반 위에서도 읽히게 짙은 주황에 어두운 테두리. 멀리서 내려다볼 때(찾기 화면) 크고 또렷하게
  const glowItem = glow.clone(); glowItem.color.set(0xf06400); SPOTS[0].parts[2].material = glowItem;
  const glowEdge = glow.clone(); glowEdge.color.set(0x3a2606);
  for (const [a, b] of [[0.3, 0.345], [0.155, 0.2]]) { const e = new THREE.Mesh(new THREE.RingGeometry(a, b, 40), glowEdge); e.renderOrder = 3; SPOTS[0].parts[2].add(e); }
  // 진열대에 가려진 고리의 부분은 옅은 그림자 고리로만 비친다(고리가 진열대를 뚫고 위에 떠 보이지 않게: 바닥에 놓인 것으로 읽힌다)
  // 가려진 곳에만 그리는 것(그림자 고리 · 빛기둥의 가려진 부분)은 가게 다음 · 사람 앞에 그린다: 진열대 너머로는 비치고, 사람 몸 위에는 덮이지 않는다(사람은 그 뒤에 그려져 제 모습대로 덮는다)
  const THRU = { transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: false, depthFunc: THREE.GreaterDepth };
  const glowGhost = new THREE.MeshBasicMaterial({ color: 0xf08a1c, opacity: 0, toneMapped: false, ...THRU });
  const ghostRing = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.3, 40), glowGhost); ghostRing.renderOrder = 0.5; ghostRing.raycast = () => {}; ghostRing.visible = false; SPOTS[0].parts[2].add(ghostRing);
  // 어깨 뒤에서 따라가는 화면: 가는 곳이 진열대 뒤여도 어디인지 보이게 고리 위에 은은한 빛기둥이 선다(진열대 너머로는 더 옅게 비친다). 깜빡이지 않고, 가까이 가면 걷힌다
  const TOPV = opt.view === 'top';
  const beam = new THREE.Group(), beamA = (() => { const cv = Object.assign(document.createElement('canvas'), { width: 4, height: 64 }), G = cv.getContext('2d'), gr = G.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0.1)'); G.fillStyle = gr; G.fillRect(0, 0, 4, 64);
    return new THREE.MeshBasicMaterial({ color: 0xf08a1c, map: new THREE.CanvasTexture(cv), transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, opacity: 0, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }); })(), beamB = beamA.clone(); Object.assign(beamB, THRU);      /* 빛기둥은 가게의 것 다음 · 사람 앞에 그린다: 뒤에 선 사람이 주황으로 물들지 않는다 */
  for (const m of [beamA, beamB]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.24, 2.3, 28, 1, true), m); e.position.y = 1.15; e.renderOrder = 0.5; e.raycast = () => {}; beam.add(e); } beam.visible = false; scene.add(beam);
  // 「다음」 단추가 없는 계단: 빛기둥 꼭대기에 아래를 가리키는 주황 표(진열대 위로 보인다. 누를 곳이 어디인지 알려 준다)
  const pin = opt.nonext ? (() => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 4), new THREE.MeshBasicMaterial({ color: 0xf06400, transparent: true, opacity: 0, toneMapped: false })); m.rotation.x = Math.PI; m.position.y = 2.02; m.renderOrder = 3; m.raycast = () => {}; beam.add(m); return m; })() : null;
  // 찾기 화면에서 아이 머리 위에 뜨는 이름표 「나」(내려다보면 손님과 아이가 비슷하게 보인다)
  const me = (() => { const cv = Object.assign(document.createElement('canvas'), { width: 160, height: 112 }), G = cv.getContext('2d');
    G.fillStyle = '#fff'; G.strokeStyle = '#2b2b2b'; G.lineWidth = 7; G.beginPath(); G.roundRect(6, 6, 148, 100, 50); G.fill(); G.stroke();
    G.fillStyle = '#1d1d1d'; G.font = '800 68px "Pretendard", "Noto Sans KR", "Malgun Gothic", sans-serif'; G.textAlign = 'center'; G.textBaseline = 'middle'; G.fillText('나', 80, 60);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0, depthTest: false, depthWrite: false, sizeAttenuation: false, toneMapped: false })); sp.scale.set(0.08, 0.056, 1); sp.renderOrder = 6; sp.visible = false; sp.raycast = () => {}; scene.add(sp);
    // 글자를 몰라도 알아보게: 아이의 얼굴 그림을 넣은 둥근 표로 바꾼다(얼굴은 장면에서 찍어 main 이 건넨다). 아래 꼬리가 아이를 가리킨다
    sp.userData.face = (url) => { const im = new Image(); im.onload = () => { cv.width = 200; cv.height = 236; const g = cv.getContext('2d'); g.fillStyle = '#f08a1c'; g.strokeStyle = '#3a2606'; g.lineWidth = 8; g.beginPath(); g.moveTo(72, 180); g.lineTo(100, 230); g.lineTo(128, 180); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(100, 100, 92, 0, Math.PI * 2); g.fill(); g.stroke();
      g.save(); g.beginPath(); g.arc(100, 100, 78, 0, Math.PI * 2); g.clip(); g.drawImage(im, 22, 22, 156, 156); g.restore(); t.dispose(); const t2 = new THREE.CanvasTexture(cv); t2.colorSpace = THREE.SRGBColorSpace; sp.material.map = t2; sp.material.needsUpdate = true; sp.scale.set(0.085, 0.1, 1); sp.center.set(0.5, 0); }; im.src = url; };
    return sp; })();
  // 살 것 하나: 진열된 것들 가운데 그 한 개만 따로 꺼내 조금 앞으로 · 조금 크게 · 조금 밝게 놓는다(「이것을 집는다」가 글 없이 보이게). 집으면 이것이 그대로 손으로 간다
  // 꺼내 둔 낱개는 marks 에 모은다. 살 것 하나면 하나, 갈래째 고를 때(설계 5.2)는 그 갈래의 것들이 함께 나와 있다
  const marks = [], markOf = {};
  function unmark(keep = null) { for (const m of marks.splice(0)) { if (m === keep) { marks.push(m); continue; } if (m.keep) for (const [im, mat] of m.keep) { im.setMatrixAt(m.i, mat); im.instanceMatrix.needsUpdate = true; } m.g.visible = false; } }
  function markUnit(spec, proto, o = {}) {
    if (!o.add) unmark();
    if (tagHi) tagHi.userData.set(o.add || spec.cold ? '' : proto, spec.idx);
    if (!proto || !data.size[proto]) return null;
    const ims = instMap[(spec.cold ? 'c:' : '') + proto] || [];
    const keep = ims.map((im) => { const m = new THREE.Matrix4(); im.getMatrixAt(spec.idx, m); return [im, m]; }); hideInst(proto, spec.cold, spec.idx);
    const g = markOf[proto] ||= (() => { const g = protoGroup(proto); g.traverse((o) => { if (!o.isMesh) return; const m = o.material.clone(); m.emissive = m.map ? new THREE.Color(0xffffff) : m.color.clone(); m.emissiveMap = m.map || null; o.material = m; }); scene.add(g); return g; })();
    g.traverse((o) => { if (o.isMesh) o.material.emissiveIntensity = spec.cold ? 0.14 : 0.16; });
    const [w, , h] = data.size[proto], [x, y, z] = spec.pos, n = spec.n;
    // 얼마나 키울지: 옆의 것 · 위 선반에 닿지 않는 만큼(위로 쏘아 선반까지의 틈을 잰다). 갈래째 고를 때는 o.k 까지(여럿이 한 화면에 들어도 하나하나가 읽히게)
    let k = o.k || Math.min(1.15, 1 + 0.024 / w); if (!o.k) { sray.set(B(x + n[0] * 0.02, y + n[1] * 0.02, z + h * 0.9), new THREE.Vector3(0, 1, 0)); sray.far = 0.4; const hit = sray.intersectObjects(solid, false)[0]; sray.far = Infinity; if (hit) k = Math.min(k, Math.max(1, (h * 0.9 + hit.distance - 0.006) / h)); }
    const out = o.k ? (spec.cold ? 0.03 : 0.09) + (k - 1) * data.size[proto][1] * 0.5 : 0.02;      // 갈래째 고를 때: 선반 앞으로 한 뼘 끌어내어 크게(위 선반에 닿지 않게 앞으로 나와 있다)
    g.scale.setScalar(k); g.position.copy(B(x + n[0] * out, y + n[1] * out, z)); g.rotation.set(0, Math.atan2(n[0], -n[1]), 0); g.visible = true; g.updateMatrixWorld(true); g.userData.k = k; g.userData.k0 = k;
    marks.push({ g, keep, i: spec.idx, proto }); return g;
  }
  // 살 것이 놓인 칸의 누르는 덩어리 · 서는 자리 · 바닥 고리를 그 물건의 자리로 옮긴다(상자는 1m 짜리를 늘려 쓴다)
  function spotAt(spec) {
    const sp = SPOTS[0], [m, f, d] = sp.parts, [bx, by, bz, sx, sy, sz] = spec.box; sp.x = spec.stand[0]; sp.y = spec.stand[1]; sp.face = spec.face; sp.box = spec.box;
    m.position.copy(B(bx, by, bz)); m.scale.set(sx, sz, sy); f.position.copy(B(sp.x, sp.y, 0.03)); d.position.copy(B(sp.x, sp.y, 0.012)); m.updateMatrixWorld(true); f.updateMatrixWorld(true);
  }
  // o.keep: 이미 나와 있는 그 낱개를 그대로 쓴다(갈래에서 고른 것: 다른 것들만 제자리로 돌아간다)
  function itemSpot(spec, proto, o = {}) {
    let held = null; const was = o.keep && marks.find((m) => m.proto === proto);
    if (was) { unmark(was); held = was.g; if (tagHi) tagHi.userData.set(spec.cold ? '' : proto, spec.idx); } else held = markUnit(spec, proto);
    spotAt(spec); return held;
  }
  // 갈래째 고르기: 그 갈래의 것들을 함께 꺼내 놓는다. 서는 자리 · 누르는 덩어리 · 바닥 고리는 갈래의 자리로
  // 갈래째 고를 때: 고를 수 있는 것만 제 빛깔로, 나머지 진열은 한 걸음 물러난 빛으로(무엇을 고르는 화면인지 글 없이 보이게). f(name) → 0~1(1 이면 제 빛깔). null 이면 모두 되돌린다
  const tintC = new THREE.Color();
  function tint(f) { for (const [key, ims] of Object.entries(instMap)) { const v = f ? f(key.replace(/^c:/, '')) : 1; for (const im of ims) { if (!f && !im.instanceColor) continue; if (im.userData.tint === v) continue; im.userData.tint = v; tintC.setScalar(v); for (let i = 0; i < im.count; i++) im.setColorAt(i, tintC); im.instanceColor.needsUpdate = true; } } }
  // 화면의 한 점에 놓인 진열 물건의 이름(맨 앞에 보이는 것). 꺼내 둔 낱개도 본다
  function hitItem(nx, ny) {
    ray.setFromCamera(new THREE.Vector2(nx, ny), camera); let best = null;
    for (const [key, ims] of Object.entries(instMap)) for (const h of ray.intersectObjects(ims, false)) { if (!best || h.distance < best.d) best = { d: h.distance, name: key.replace(/^c:/, '') }; break; }
    for (const m of marks) { const h = ray.intersectObject(m.g, true)[0]; if (h && (!best || h.distance < best.d + 0.05)) best = { d: h.distance, name: m.proto }; }
    const wall = ray.intersectObjects(solid, false).find((h) => !/^glass/.test(h.object.material.name || '')); if (best && wall && wall.distance < best.d - 0.02) return '';
    return best ? best.name : '';
  }
  function groupSpot(G) { unmark(); const out = G.ids.map((id) => markUnit(G.spots[id], id, { add: true, k: G.spots[id].cold ? 1.2 : 1.36 })); spotAt(G); return out; }
  // 갈래째 고르는 화면에서, 카메라와 고를 것 사이에 낀 다른 진열 물건(앞 진열대의 과자 봉지 같은 것)을 그 동안 치운다. 되돌리는 함수를 돌려준다
  function clearView(pos, targets, keep = []) { const from = B(...pos), hid = [];
    for (const [key, ims] of Object.entries(instMap)) { if (keep.includes(key.replace(/^c:/, ''))) continue; let hit = false;
      for (const t of targets) { const d = t.clone().sub(from), L = d.length(); sray.set(from, d.normalize()); sray.far = L - 0.2; if (sray.intersectObjects(ims, false).length) { hit = true; break; } }
      if (hit) for (const im of ims) if (im.visible) { im.visible = false; hid.push(im); } }
    sray.far = Infinity; return () => { for (const im of hid) im.visible = true; }; }
  const BYE_SPOT = { x: 0.6, y: 1.15 }, bye = () => flow.state.step === 8 && flow.state.sub === 'bye';      // 인사하고 나갈 때: 문 앞 깔개 위에 같은 고리
  const BSK_SPOT = { x: BSK.stand[0], y: BSK.stand[1] }, bsk = () => flow.state.step === 2 && flow.state.sub === 'basket';      // 바구니를 들 때: 더미 앞에 같은 고리
  const goSpot = () => (bye() ? BYE_SPOT : bsk() ? BSK_SPOT : flow.state.step === 5 ? (opt.odd === 'line' ? SPOTS[3] : SPOTS[2]) : SPOTS[0]);      // 지금 가는 곳: 줄 서기에서는 줄 끝, 그 밖에는 살 것 앞
  const itemTaken = () => { for (const m of marks) m.keep = null; };
  const itemKept = (g) => { const i = marks.findIndex((m) => m.g === g); if (i >= 0) { delete markOf[marks[i].proto]; marks.splice(i, 1); } };      // 바구니에 담았다: 다음 것을 꺼낼 때 이것이 숨겨지지 않게 꺼내 둔 것 모음에서 뺀다      // 집었다: 그 자리는 비어 있는 채로 둔다
  // 가는 곳 표시
  const goal = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), new THREE.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); goal.rotation.x = -Math.PI / 2; goal.renderOrder = 4; scene.add(goal);
  const kid = { x: SP.kid_in[0], y: SP.kid_in[1], yaw: Math.PI, want: Math.PI, cam: Math.PI, path: null, seg: 0, face: null, goalOn: 0, spots: 0 };
  const turn = (from, to, max) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return from + Math.max(-max, Math.min(max, d)); };
  // 「다음」 단추가 없는 계단: 갈 곳이 길모퉁이 뒤(진열대 너머)면, 서 있는 동안에는 거기까지 가는 길의 「곧게 보이는 첫 모퉁이」에 고리 · 빛기둥을 놓는다. 거기를 누르면 갈 곳까지 간다
  const way = { key: '', p: null };
  const wayOf = (x, y) => { if (!opt.nonext || TOPV || kid.path || st.phase !== 'inside') return [x, y]; const key = [x, y, Math.round(kid.x * 5), Math.round(kid.y * 5)].join(',');
    if (way.key !== key) { way.key = key; way.p = null; const to = nav.nearest(x, y), from = nav.nearest(kid.x, kid.y, 1.5), pth = to && from ? nav.path(from, to) : null; if (pth && pth.length > 1) way.p = Math.hypot(pth[0][0] - kid.x, pth[0][1] - kid.y) < 0.5 ? pth[1] : pth[0]; }
    return way.p || [x, y]; };
  const goShow = () => { const sp = goSpot(), w = flow.state.step === 3 || flow.state.step === 5 ? wayOf(sp.x, sp.y) : null; return w && (w[0] !== sp.x || w[1] !== sp.y) ? { ...sp, x: w[0], y: w[1] } : sp; };
  function walkTo(x, y, face = null) {
    if (st.phase !== 'inside') return false;
    const to = nav.nearest(x, y), from = nav.nearest(kid.x, kid.y, 1.5); if (!to || !from) return false;
    const pth = nav.path(from, to); if (!pth) return false;
    if (!pth.length) { kid.face = face; return true; }
    kid.path = pth; kid.seg = 0; kid.face = face; goal.position.copy(B(to[0], to[1], 0.014)); kid.goalOn = 1; play(actors.kid, 'walk', 0.25); return true;
  }
  function roam(dt) {
    if (kid.path) {
      let d = 0.82 * S.pace * dt;
      while (d > 0 && kid.path) { const [tx, ty] = kid.path[kid.seg], dx = tx - kid.x, dy = ty - kid.y, L = Math.hypot(dx, dy);
        if (L <= d) { kid.x = tx; kid.y = ty; d -= L; if (++kid.seg >= kid.path.length) { kid.path = null; kid.goalOn = 0; play(actors.kid, 'idle', 0.4); if (kid.face != null) kid.want = kid.face; } }
        else { kid.x += dx / L * d; kid.y += dy / L * d; kid.want = Math.atan2(dx, -dy); d = 0; } }
    }
    kid.yaw = turn(kid.yaw, kid.want, dt * 4.5); kid.cam = turn(kid.cam, kid.want, dt * 1.5 * S.pace);
    if (actors.kid) { actors.kid.holder.position.copy(B(kid.x, kid.y, 0)); actors.kid.holder.rotation.y = kid.yaw; }
    goal.material.opacity += (kid.goalOn * 0.5 - goal.material.opacity) * Math.min(1, dt * 4);
    kid.spots += (1 - kid.spots) * Math.min(1, dt * 0.8); glow.opacity = MOVE === 'free' || flow.state.step === 3 || flow.state.step === 4 || flow.state.step === 5 || bye() || bsk() ? 0 : kid.spots * 0.42;      // 찾고 집는 동안에는 줄 · 계산대의 고리를 끈다(가는 곳 고리와 헷갈린다)
    // 가는 곳 고리(진한 주황)는 하나다: 찾을 때는 살 것 앞, 줄을 설 때는 줄 끝으로 옮겨 간다(줄 끝이 진열대 뒤여도 누를 곳이 보이게)
    { const d = SPOTS[0].parts[2], gs = goShow(), far = camera.position.distanceTo(d.position), k = Math.max(0, Math.min(1, (far - 3.5) / 3)), on = flow.state.step === 3 || flow.state.step === 5 || bye() || bsk() ? 1 : 0; d.position.copy(B(gs.x, gs.y, bye() ? 0.03 : 0.012)); d.scale.setScalar(1 + 0.7 * k * on); glowItem.opacity = MOVE === 'free' ? 0 : kid.spots * (0.5 + 0.45 * (bsk() || bye() ? 1 : k * on)); glowEdge.opacity = glowItem.opacity; const through = TOPV ? k * on > 0.3 : false;      /* 어깨 뒤 화면: 진열대에 가린 고리는 그리지 않는다(물건 위에 얹힌 고리가 「이걸 집어라」로 읽힌다). 진열대 위로 솟은 빛기둥만 보인다. 「다음」 단추가 없는 계단에서는 빛기둥 위에 주황 표(pin)가 떠서 진열대 너머로도 갈 곳이 보이고, 그 기둥 어디를 눌러도 간다 */ glowGhost.opacity = through ? glowItem.opacity * (TOPV ? 0.3 : 0.55) : 0; ghostRing.visible = glowGhost.opacity > 0.01; if (!kid.thru) { kid.thru = 1; for (const a of Object.values(actors)) if (a && a.holder) a.holder.traverse((o) => { if (o.isMesh && !o.material.transparent) o.renderOrder = 1; }); }
      { const near = Math.max(0, Math.min(1, (far - 1.3) / 1.2, (Math.hypot(kid.x - gs.x, kid.y - gs.y) - 0.9) / 0.8)),      /* 아이가 다 와 가면 걷힌다(빛기둥이 아이를 덮지 않게) */ to = !TOPV && on && MOVE !== 'free' && st.phase === 'inside' ? kid.spots * near : 0; beam.position.copy(d.position); beamA.opacity += (to * 0.5 - beamA.opacity) * Math.min(1, dt * 3); beamB.opacity = 0; beam.visible = beamA.opacity > 0.01; if (pin) { pin.material.opacity = Math.min(0.95, beamA.opacity * 2.4); pin.position.y = 2.02 + 0.04 * Math.sin(performance.now() / 380); pin.rotation.y += dt * 1.2; } }      // 바구니 앞 · 나가는 문 앞의 고리는 가까이에서도 또렷하게(그 걸음에 누를 곳이 그것뿐이다)
      me.material.opacity = !TOPV || MOVE === 'free' || bye() ? 0 : kid.spots * k * on; /* 인사 화면에서는 아이가 그대로 보인다: 머리 위 표를 띄우지 않는다 */ me.visible = me.material.opacity > 0.02; me.position.copy(B(kid.x, kid.y, 1.42)); }      // 찾기 화면에서는 진열대 너머로도 보인다(가는 곳이 가려지지 않게)
    // 카메라: 어깨 뒤. 진열대나 벽에 막히면 그 앞까지만 물러난다
    if (!kid.camFix && cam.fixWas && kid.path) { let ax = kid.x, ay = kid.y, L = 0; for (let i = kid.seg; i < kid.path.length && L < 1.4; i++) { const [px, py] = kid.path[i]; L += Math.hypot(px - ax, py - ay); ax = px; ay = py; } kid.cam = L > 0.3 ? Math.atan2(ax - kid.x, -(ay - kid.y)) : kid.want; }      /* 첫 발이 옆으로 비켜서는 짧은 걸음이어도, 조금 앞(1.4m)의 가는 쪽을 등진다 */      // 정한 자리에서 어깨 뒤로 돌아오는 순간: 걷는 쪽의 등 뒤에서 시작한다(보던 쪽에서 천천히 돌아오면 그동안 아이 머리가 화면을 덮는다)
    // 뒤가 막히면 위로 올라가 내려다보지 않는다: 어깨 높이를 지키고, 뒤 → 비스듬한 뒤 → 옆 → 비스듬한 앞 → 앞 차례로 트인 쪽을 찾아 그리로 비낀다
    const hx = Math.sin(kid.cam), hy = -Math.cos(kid.cam), sd = (kid.sideNow = (kid.sideNow ?? 0.36) + ((kid.side ?? 0.36) - (kid.sideNow ?? 0.36)) * Math.min(1, dt * 1.5 * S.pace));
    const reach = (ux, uy, max) => { let f = 0.3; for (let t = 0.3; t <= max + 0.25; t += 0.05) { if (!nav.clear(kid.x + ux * t, kid.y + uy * t)) break; f = t; } return f; };
    const CAND = [0, 0.001, 0.9, -0.9, 1.57, -1.57, 2.3, -2.3, 3.14], dirOf = (a) => { if (a === 0) { const x = -hx * 2.0 + hy * sd, y = -hy * 2.0 - hx * sd, l = Math.hypot(x, y); return [x / l, y / l, l]; } const c = Math.cos(a), n = Math.sin(a); return [-(hx * c - hy * n), -(hx * n + hy * c), 2.0]; };
    let ang = kid.camAng ?? 0, d0 = dirOf(ang), far = reach(d0[0], d0[1], d0[2]);
    kid.camHold = Math.max(0, (kid.camHold || 0) - dt);      /* 비끼는 쪽을 바꾼 뒤 1.2초는 다시 바꾸지 않는다(아이가 돌아서는 동안 화면이 이리저리 넘어가지 않게). 아주 바짝 막히면 바로 바꾼다 */
    if (far < 0.75 || (!kid.camHold && (far < 1.1 || (ang !== 0 && reach(...dirOf(0)) >= 1.7)))) { let best = null; for (const a of CAND) { const d = dirOf(a), f = reach(d[0], d[1], d[2]); if (f >= 1.45) { best = [a, d, f]; break; } if (!best || f > best[2] + 0.15) best = [a, d, f]; } [ang, d0, far] = best; }
    const turned = ang !== (kid.camAng ?? 0); kid.camAng = ang; if (turned) kid.camHold = 1.2;
    const BL = d0[2], bx = d0[0] * BL, by = d0[1] * BL, dist = Math.max(0.6, Math.min(BL, far - 0.22)), k = 1 - Math.exp(-dt * 2.6 * S.pace);
    cam.zoomTo = (kid.camFix && kid.camFix.zoom) || 1; sightWant = kid.camFix && kid.camFix.open ? kid.camFix : null;
    // 가는 자리: 단계가 정한 자리(예: 냉장고 앞 옆모습)가 있으면 거기, 없으면 어깨 뒤. 높이는 아이 머리 조금 위(1.62~1.7m)를 넘지 않는다
    const fx = kid.camFix || null, near = 1 - Math.min(1, dist / BL), tp = fx ? B(...fx.pos) : B(kid.x + bx / BL * dist, kid.y + by / BL * dist, 1.62 + 0.08 * near),
      back = Math.abs(ang) < 0.01, ahead = back ? (2.6 - sd) * (1 - 0.7 * near) : 0.35, tl = fx ? B(...fx.look) : B(kid.x + hx * ahead, kid.y + hy * ahead, back ? 0.92 - 0.12 * near : 1.02);
    if (!fx && turned && cam.fixWas === fx && (camBlocked(cam.pos, tp) || camThruKid(cam.pos, tp))) kid.camCut = 1;      // 비끼는 쪽이 바뀔 때도 사이가 막혀 있으면 한 번에 바꾼다
    if (fx !== cam.fixWas) { cam.fixWas = fx; if (st.phase === 'inside' && !(fx && fx.roof) && (camBlocked(cam.pos, tp) || camThruKid(cam.pos, tp) || cam.pos.distanceTo(tp) > 2.6)) kid.camCut = 1; }      /* 멀리 날아가야 하는 자리도 바로 넘어간다(그동안 화면이 가게를 휙 돈다) */
    if (kid.camCut) { kid.camCut = 0; cam.pos.copy(tp); cam.look.copy(tl); cam.zoom = cam.zoomTo; setFov(); return; }
    cam.pos.lerp(tp, k); cam.look.lerp(tl, k);
  }
  // ── 가리는 것을 옅게: 높이 올라 가게 안을 내려다볼 때, 카메라와 볼 것 사이에 있는 천장 · 벽 · 진열대는 없애지 않고 비쳐 보이게 한다
  let sightWant = null; const faded = new Set(), sray = new THREE.Raycaster();
  function camBlocked(a, b) { const d = b.clone().sub(a), L = d.length(); if (L < 0.3) return false; sray.set(a, d.normalize()); sray.far = L; const h = sray.intersectObjects(solid, false); sray.far = Infinity; return h.some((x) => x.object.visible && !/^glass/.test(x.object.material.name || '')); }
  // 새 자리로 가는 곧은 길이 아이의 머리 바로 옆을 지나는가(지나면 그동안 머리가 화면을 덮는다)
  const ktA = new THREE.Vector3(), ktL = new THREE.Line3(), ktH = new THREE.Vector3(); function camThruKid(a, b) { ktH.copy(B(kid.x, kid.y, 1.2)); ktL.set(a, b).closestPointToPoint(ktH, true, ktA); return ktA.distanceTo(ktH) < 0.8 && ktA.distanceTo(a) > 0.25; }
  // 가는 곳(바닥 고리)이 지금 화면 안에 있는가: 없으면 「다음」 단추가 나선다
  const goV = new THREE.Vector3(); function goSeen() { const gs = goSpot(); goV.copy(B(gs.x, gs.y, 0.6)).project(camera); return goV.z < 1 && Math.abs(goV.x) < 0.92 && goV.y > -0.95 && goV.y < 0.8; }
  function sightTick(dt) {
    if (sightWant && !sightWant._occ) { const from = B(...sightWant.pos), occ = new Set();
      for (const t of sightWant.open) { const to = B(...t), d = to.clone().sub(from), L = d.length(); sray.set(from, d.normalize()); sray.far = L - 0.1;
        for (const h of sray.intersectObjects(solid, false)) if (!/^glass/.test(h.object.material.name || '') && h.object.material.isMeshStandardMaterial) occ.add(h.object); }
      // 지붕 쪽(천장 · 조명 판 · 매단 것의 윗부분)은 통째로
      if (sightWant.roof) for (const o of solid) { if (o.userData.lowY == null) { o.geometry.computeBoundingBox(); o.userData.lowY = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).min.y; } if (o.userData.lowY > 2.25 && o.material.isMeshStandardMaterial) { occ.add(o); o.userData.roof = true; } }
      sightWant._occ = occ; }
    const occ = sightWant ? sightWant._occ : null; if (occ) for (const o of occ) faded.add(o);
    for (const o of faded) { const to = occ && occ.has(o) ? 1 : 0, u = o.userData; u.fade = (u.fade || 0) + Math.sign(to - (u.fade || 0)) * Math.min(Math.abs(to - (u.fade || 0)), dt * (to ? 1.1 : 4.5) * S.pace);      /* 되돌아올 때는 빨리: 화면이 그 진열대 앞으로 미끄러져 가는 동안 반쯤 비치는 채로 남으면 뒤판에 물건 모양의 얼룩이 비친다 */
      if (u.fade > 0.004) { if (!u.m1) { u.m0 = o.material; u.m1 = o.material.clone(); u.m1.transparent = true; u.m1.depthWrite = false; } o.material = u.m1; u.m1.opacity = 1 - (u.roof ? 1 : 0.86) * ease(u.fade); o.visible = u.m1.opacity > 0.01; o.renderOrder = 2; }
      else { if (u.m0) o.material = u.m0; o.renderOrder = 0; o.visible = true; if (!to) faded.delete(o); } }
  }
  // 겨냥할 것이 화면에서 어디에 얼마나 크게 보이고, 가리는 것이 있는지 잰다(설계 5.3). box: { c: [x, y, z], s: [sx, sy, sz] } 블렌더 좌표
  // 한 자리에서 다른 자리가 막힘 없이 보이는가(블렌더 좌표). 물어보기에서 대답하는 사람을 비출 자리를 고를 때 쓴다
  function sees(a, b) { const o = B(a[0], a[1], a[2]), t = B(b[0], b[1], b[2]), d = t.clone().sub(o), L = d.length(); sray.set(o, d.normalize()); sray.far = L - 0.25; const h = sray.intersectObjects(solid, false); sray.far = Infinity; return !h.some((x) => !/^glass/.test(x.object.material.name || '')); }
  function sight(box) {
    scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    const [cx, cy, cz] = box.c, [sx, sy, sz] = box.s, P = [];
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) P.push(B(cx + i * sx / 2, cy + j * sy / 2, cz + k * sz / 2).project(camera));
    const xs = P.map((p) => p.x), ys = P.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const C = B(cx, cy, cz), right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const hw = Math.max(sx, sy) * 0.4, hh = sz * 0.4, pts = [C, ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => C.clone().addScaledVector(right, i * hw).addScaledVector(up, j * hh))];
    const blocked = [], r = Math.hypot(sx, sy, sz) / 2 + 0.06;
    for (const p of pts) { const d = p.clone().sub(camera.position), L = d.length(); sray.set(camera.position, d.normalize()); sray.far = L - r;
      for (const h of sray.intersectObjects(scene.children, true)) { const o = h.object, m = o.material; if (!o.visible || !m || m.visible === false || o === sky) continue; let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; if (!vis) continue;
        if (m.transparent && !(m.isShaderMaterial) && (m.opacity ?? 1) < 0.5) continue; if (m.isMeshBasicMaterial && m.transparent) continue;
        blocked.push(o.name || (o.parent && o.parent.name) || m.name || o.type); break; } }
    // 화면 한가운데로 쏜 선이 맨 먼저 닿는 곳이 이 상자 안인가(다른 것이 가운데를 차지하고 있지 않은가)
    let mid = false; { sray.setFromCamera(new THREE.Vector2(0, 0), camera); sray.far = 60;
      for (const h of sray.intersectObjects(scene.children, true)) { const o = h.object, m = o.material; if (!o.visible || !m || m.visible === false || o === sky) continue; let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false; if (!vis) continue;
        if (m.transparent && !(m.isShaderMaterial) && (m.opacity ?? 1) < 0.5) continue; if (m.isMeshBasicMaterial && m.transparent) continue;
        const q = h.point; mid = Math.abs(q.x - C.x) <= sx / 2 + 0.05 && Math.abs(q.y - C.y) <= sz / 2 + 0.05 && Math.abs(q.z - C.z) <= sy / 2 + 0.05; break; } sray.far = Infinity; }
    const kp = B(kid.x, kid.y, 0.8).project(camera);
    return { mid, off: Math.abs((x0 + x1) / 2) / 2, offY: Math.abs((y0 + y1) / 2) / 2, h: (y1 - y0) / 2, w: (x1 - x0) / 2, blocked, kid: [+(kp.x / 2 + 0.5).toFixed(2), +(0.5 - kp.y / 2).toFixed(2)] };
  }
  // ── 계산대의 손님 쪽 화면(설계 6.5): 가게 파일에 구운 작은 그림(「어서 오세요」) 자리를, 그 자리에서 그리는 판으로 바꾼다. 찍을 때마다 그 물건의 그림이 한 줄씩 쌓인다
  const pics = opt.pics || {};
  const screen = (() => { const cv = Object.assign(document.createElement('canvas'), { width: 512, height: 384 }), G = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const F = '"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif', rows = [], PR = !!opt.price; let greet = true, sum = 0, que = null; const qpic = {};
    // 값 보이기(설계 7.1): 줄마다 값이 붙고, 다 찍으면 아래에 합이 크게 뜬다. 끄면 숫자가 없다
    function draw() { G.fillStyle = '#0f2a33'; G.fillRect(0, 0, 512, 384); G.textBaseline = 'middle'; const RH = PR ? 92 : 122;
      if (que && !rows.length) {      // 줄이 긴 날: 앞 손님의 남은 물건이 그림 띠로 보인다. 하나 찍힐 때마다 하나씩 줄어든다(언제 끝나는지가 숫자 없이 보인다)
        const n = que.length, cols = 3, cw = 160, chh = 178; for (let i = 0; i < 6; i++) { const x = 16 + (i % cols) * cw, y = 10 + Math.floor(i / cols) * (chh + 8), on = i < n; G.fillStyle = on ? '#f4f1e8' : '#17414b'; G.beginPath(); G.roundRect(x, y, cw - 10, chh, 14); G.fill();
          const im = on && qpic[que[i]]; if (im && im.complete && im.width) { G.save(); G.beginPath(); G.roundRect(x + 4, y + 4, cw - 18, chh - 8, 10); G.clip(); const k = Math.max((cw - 18) / im.width, (chh - 8) / im.height) * 1.3, w = im.width * k, h = im.height * k;      /* 그림을 칸에 꽉 차게(둘레의 빈 바탕을 잘라 낸다): 멀리서도 무엇인지 보이게 */ G.drawImage(im, x + 4 + (cw - 18 - w) / 2, y + 4 + (chh - 8 - h) / 2, w, h); G.restore(); } }
        tex.needsUpdate = true; return; }
      if (!rows.length) { if (greet) { G.textAlign = 'center'; G.font = `900 76px ${F}`; G.fillStyle = '#9fe3d8'; G.fillText('어서 오세요', 256, 160); G.font = `700 44px ${F}`; G.fillStyle = '#5fb7ab'; G.fillText(opt.shop || '햇살 편의점', 256, 250, 460); } }
      else rows.forEach((id, i) => { const y = (PR ? 8 : 12) + i * RH, im = pics[id], it = ITEMS.find((x) => x.id === id) || {}, ph = RH - 22, pw = ph * 0.86; G.fillStyle = '#17414b'; G.beginPath(); G.roundRect(10, y, 492, RH - 8, 16); G.fill();
        if (im) { const sw = Math.min(im.width, im.height * 0.86), sh = sw / 0.86; G.save(); G.beginPath(); G.roundRect(18, y + 7, pw, ph, 10); G.clip(); G.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 18, y + 7, pw, ph); G.restore(); }
        G.textAlign = 'left'; G.font = `800 ${PR ? 40 : 50}px ${F}`; G.fillStyle = '#e8fff9'; G.fillText(it.w || '', 30 + pw, y + (RH - 8) / 2 + 2, PR ? 250 : 370);
        if (PR && it.price) { G.textAlign = 'right'; G.font = `800 40px ${F}`; G.fillStyle = '#ffe9a8'; G.fillText(it.price.toLocaleString('ko-KR'), 490, y + (RH - 8) / 2 + 2); } });
      if (PR && sum) { G.fillStyle = '#ffd24d'; G.beginPath(); G.roundRect(10, 288, 492, 88, 16); G.fill(); G.fillStyle = '#1d2a30'; G.textAlign = 'right'; G.font = `900 68px ${F}`; G.fillText(sum.toLocaleString('ko-KR') + '원', 488, 334); }
      tex.needsUpdate = true; }
    const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.35, 0.47), M('plastic_dark') || new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: 0.4 })); body.castShadow = true;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.33), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.95, roughness: 0.3 })); face.rotation.y = -Math.PI / 2; face.position.x = -0.0115; face.name = 'pos_screen';
    g.add(body, face); g.position.copy(B(2.89, 2.35, 1.375)); scene.add(g); draw();
    // 그림 띠의 그림: 장면이 뜨기 전(그리는 판이 아직 제 크기가 아닐 때)에 찍으면 흐릿하다. 그때 찍은 것은 판이 제 크기가 된 뒤 다시 찍는다(처음 보일 때부터 또렷하게)
    const qshoot = (id) => { const im = qpic[id] || (qpic[id] = new Image()); im.onload = draw; im.src = shootSet([id], { w: 300, h: 340, el: 0.25 }); qsize[id] = renderer.domElement.width; }, qsize = {};
    const qfresh = () => { if (!que) return; const W = renderer.domElement.width; if (W < 640 || !document.body.classList.contains('on')) { setTimeout(qfresh, 700); return; } for (const id of new Set(que)) if ((qsize[id] || 0) < W * 0.8) qshoot(id); };
    return { queue(ids) { que = ids && ids.length ? ids.slice() : null; for (const id of que || []) if (!qpic[id]) qshoot(id); if (que) setTimeout(qfresh, 300); draw(); }, add(id) { que = null; if (rows.length >= 3) rows.shift(); rows.push(id); draw(); }, reset(blank = false) { que = null; rows.length = 0; sum = 0; greet = !blank; draw(); }, pay(total) { sum = total; draw(); }, rows, redraw: draw, mesh: g }; })();
  // 「다 팔렸어요」: 그 칸의 그 물건만 치운다(같은 물건이 나란히 놓인 그 자리의 것들. 값표는 그대로 남아 빈 자리가 무엇의 자리인지 보인다)
  const soldIdx = {};
  function soldOut(id) { const sp = itemSpots[id]; if (!sp) return; const key = (sp.cold ? 'c:' : '') + id, ims = instMap[key] || []; if (!ims.length) return;
    if (!soldIdx[id]) soldIdx[id] = Array.from({ length: ims[0].count }, (_, i) => i);      // 다 팔렸다: 가게 안의 그 물건을 모두 치운다(다른 줄에 같은 것이 남아 있으면 「다 팔렸어요」가 거짓이 된다)
    // 빈 자리의 임자: 그 물건의 옅은 그림자 하나를 제자리에 남긴다(무엇의 자리인지 보이게. 누르는 것이 아니라 표시다)
    if (!soldIdx['~' + id]) { soldIdx['~' + id] = true; const m4 = new THREE.Matrix4(), at = B(sp.pos[0], sp.pos[1], sp.pos[2]), sc = new THREE.Vector3(), ps = new THREE.Vector3(), qt = new THREE.Quaternion();
      // 그 자리의 낱개는 이미 치워져 있을 수 있다(앞으로 나오는 낱개로 바뀌어 있다): 남아 있는 같은 물건 하나의 놓임새를 빌려 그 자리에 세운다
      let src = -1, best = 1e9; for (let i = 0; i < ims[0].count; i++) { ims[0].getMatrixAt(i, m4); m4.decompose(ps, qt, sc); const d = ps.distanceTo(at); if (sc.x > 0.01 && d < best) { best = d; src = i; } }      // 가장 가까운 것(같은 줄의 것이라 보는 쪽이 같다)
      if (src >= 0) for (const im of ims) { im.getMatrixAt(src, m4); m4.premultiply(im.matrixWorld); m4.decompose(ps, qt, sc); const mm = im.material.clone(); mm.transparent = true; mm.opacity = 0.3; mm.depthWrite = false; mm.side = THREE.FrontSide; const gm = new THREE.Mesh(im.geometry, mm); m4.setPosition(at); gm.matrixAutoUpdate = false; gm.matrix.copy(m4); gm.renderOrder = 3; gm.raycast = () => {}; scene.add(gm);
        // 옅은 그림자는 앞면만: 먼저 깊이만 적어 두어 뒷면(뒤집힌 글씨)이 앞면 너머로 겹쳐 비치지 않게 한다
        const dm = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.FrontSide, transparent: true }), dz = new THREE.Mesh(im.geometry, dm); dz.matrixAutoUpdate = false; dz.matrix.copy(m4); dz.renderOrder = 2.5; dz.raycast = () => {}; dz.castShadow = false; scene.add(dz); } }
    for (const i of soldIdx[id]) hideInst(id, sp.cold, i); }
  // 진열된 물건 하나를 살짝 흔든다(목록에 없는 것을 눌렀을 때. 틀림 표시가 아니다: 그 물건이 「나는 아니야」 하듯 한 번 흔들릴 뿐)
  const wig = { ims: null, i: 0, m0: [], t: 0 };
  function wiggle(nx, ny) {
    ray.setFromCamera(new THREE.Vector2(nx, ny), camera); let best = null;
    for (const [key, ims] of Object.entries(instMap)) { const h = ray.intersectObjects(ims, false)[0]; if (h && (!best || h.distance < best.d)) best = { d: h.distance, key, i: h.instanceId }; }
    if (!best || wig.ims) return ''; wig.ims = instMap[best.key]; wig.i = best.i; wig.t = 0; wig.m0 = wig.ims.map((im) => { const m = new THREE.Matrix4(); im.getMatrixAt(best.i, m); return m; }); return best.key.replace(/^c:/, '');
  }
  function wiggleTick(dt) { if (!wig.ims) return; wig.t += dt; const k = Math.min(1, wig.t / 0.7), a = Math.sin(wig.t * 20) * 0.16 * (1 - k), r = new THREE.Matrix4().makeRotationY(a);
    wig.ims.forEach((im, j) => { im.setMatrixAt(wig.i, wig.m0[j].clone().multiply(r)); im.instanceMatrix.needsUpdate = true; }); if (k >= 1) wig.ims = null; }
  // 찍어 두는 자리: 가게에서 멀리 떨어진 빈 곳에 바구니와 물건만 놓고 찍는다(목록 카드의 바구니 그림 · 끝 화면의 「산 것」 · 묶음 그림). 장면과 같은 모델 · 같은 빛이다
  //   ids: 물건들 · o.basket: 바구니에 담아서 · o.w, o.h · o.spin, o.el: 비스듬히(물건을 돌려 놓고, 조금 위에서)
  function shootSet(ids, o = {}) {
    const g = new THREE.Group(), SX = 0, SY = -60, SZ = -40, w = o.w || 320, h = o.h || 240; g.position.copy(B(SX, SY, SZ)); scene.add(g);
    const n = ids.length; let span = 0.44, tall = 0.42;
    { const bm = new THREE.MeshBasicMaterial({ color: 0xe6e2da }), back = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 12), bm); bm.side = THREE.BackSide; bm.fog = false; g.add(back); }      // 둘레는 한 가지 밝은 빛깔
    if (o.basket) { const b = basketOne(true); if (b) g.add(b); ids.forEach((id, i) => { const it = protoGroup(id); it.position.set((i - (n - 1) / 2) * 0.105 / 0.9, 0.016, 0); it.rotation.y = Math.PI / 2; g.add(it); }); g.rotation.y = -0.5; }
    else { const ks = ids.map((id) => (o.even ? Math.min(1.9, Math.max(1, 0.2 / (data.size[id] || [0, 0, 0.2])[2])) : 1)), ws = ids.map((id, i) => (data.size[id] || [0.1])[0] * ks[i]), tot = ws.reduce((a, b) => a + b, 0) + 0.05 * (n - 1); let x = -tot / 2; span = tot + 0.05; tall = Math.max(...ids.map((id, i) => (data.size[id] || [0, 0, 0.2])[2] * ks[i])) + 0.04; /* o.even: 작은 것을 조금 키워 키를 비슷하게(작은 우유가 점처럼 보이지 않게) */ if (o.turn) g.rotation.y = o.turn;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(5, 0.03, 3), (M('counter_top') || new THREE.MeshStandardMaterial({ color: 0xf2f0ea })).clone()); slab.position.y = -0.015; g.add(slab);
      ids.forEach((id, i) => { const it = protoGroup(id); it.position.set(x + ws[i] / 2, 0, 0); it.scale.setScalar(ks[i]); if (o.spin) it.rotation.y = o.spin; x += ws[i] + 0.05; g.add(it); }); }      // o.spin: 물건마다 제자리에서 조금 돌려 놓는다(앞과 옆이 같이 보여 입체로 읽힌다)
    g.updateMatrixWorld(true);
    const fov = 30, cv = renderer.domElement, d = Math.max(span / (w / h), tall) * Math.max(1, (w / h) / (cv.width / cv.height)) / (2 * Math.tan(fov * Math.PI / 360)) * (o.basket ? 1.25 : 1.12), cy = o.basket ? 0.2 : tall / 2 - 0.02, el = o.basket ? 0.62 : o.el == null ? 0.2 : o.el;
    const url = snapshot([SX, SY - d * Math.cos(el), SZ + cy + d * Math.sin(el), SX, SY, SZ + cy], w, h, fov);
    scene.remove(g); return url;
  }
  // 물건 하나(카드 · 연습용 돈 · 봉투 같은, 가게 파일에 없는 것)를 같은 자리 · 같은 빛에서 찍는다. obj 는 눕혀 놓은 대로 찍힌다. o.el: 내려다보는 각 · o.span, o.tall: 물건의 너비와 높이
  function shootObj(obj, o = {}) {
    const g = new THREE.Group(), SX = 0, SY = -60, SZ = -40, w = o.w || 300, h = o.h || 300; g.position.copy(B(SX, SY, SZ)); scene.add(g);
    { const bm = new THREE.MeshBasicMaterial({ color: 0xe6e2da }), back = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 12), bm); bm.side = THREE.BackSide; bm.fog = false; g.add(back); }
    const slab = new THREE.Mesh(new THREE.BoxGeometry(5, 0.03, 3), (M('counter_top') || new THREE.MeshStandardMaterial({ color: 0xf2f0ea })).clone()); slab.position.y = -0.015; slab.receiveShadow = true; g.add(slab);
    g.add(obj); if (o.turn) obj.rotation.y = o.turn; g.updateMatrixWorld(true);
    const fov = 30, span = o.span || 0.3, tall = o.tall || 0.2, el = o.el == null ? 0.9 : o.el, d = Math.max(span / (w / h), tall) / (2 * Math.tan(fov * Math.PI / 360)) * 1.18, cy = o.cy || 0;
    const url = snapshot([SX, SY - d * Math.cos(el), SZ + cy + d * Math.sin(el), SX, SY, SZ + cy], w, h, fov);
    scene.remove(g); return url;
  }
  // 오늘 산 것(설계 9장): 산 물건을 식탁 위에 꺼내 놓은 그림. 뒤쪽 선반에는 이 창에서 지금까지 산 물건이 종류마다 하나씩 놓여 있다. 봉투를 골랐으면 봉투가 옆에. 숫자 · 별 · 등수가 없다
  //   ids: 오늘 산 것 · shelf: 선반에 놓을 것(앞 판들에서 산 것) · o.bag: 봉투(장면의 그 봉투)
  function shootHome(ids, shelf = [], o = {}) {
    const g = new THREE.Group(), SX = 0, SY = -60, SZ = -40, w = o.w || 960, h = o.h || 480; g.position.copy(B(SX, SY, SZ)); scene.add(g);
    { const bm = new THREE.MeshBasicMaterial({ color: 0xefe7d8 }), back = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 12), bm); bm.side = THREE.BackSide; bm.fog = false; g.add(back); }
    const wood = new THREE.MeshStandardMaterial({ color: 0xc89a62, roughness: 0.72 }), wood2 = new THREE.MeshStandardMaterial({ color: 0xa97c48, roughness: 0.75 }), wall = new THREE.MeshBasicMaterial({ color: 0xf2e8d5 });
    const box = (sx, sy, sz, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; g.add(b); return b; };
    const TZ = 0.45, WZ = -0.8, BY = [0.62, 0.92], BW2 = 2.7;
    box(7, 3.2, 0.04, wall, 0, 1.2, WZ - 0.13);                                                  // 벽
    box(3.2, 0.05, 1.0, wood, 0, -0.025, TZ); box(3.2, 0.09, 0.04, wood2, 0, -0.07, TZ + 0.5);      // 식탁
    const kinds0 = [...new Set(shelf)].filter((id) => data.size[id]);      // 선반에 놓을 것이 아직 없으면(첫 판) 빈 선반을 그리지 않는다: 식탁 위의 오늘 산 것을 크게 보인다
    if (kinds0.length) for (const y of BY) { box(BW2, 0.03, 0.24, wood, 0, y - 0.015, WZ); for (const x of [-1.05, 1.05]) box(0.03, 0.12, 0.18, wood2, x, y - 0.09, WZ - 0.03); }      // 선반 둘(받침 달린 나무 판)
    // 선반: 종류마다 하나씩. 아래 판부터 채우고, 넘치면 조금 줄여 두 판에 다 놓는다
    { const kinds = [...new Set(shelf)].filter((id) => data.size[id]), big = (id, k) => Math.min(1.9, Math.max(1.25, 0.25 / data.size[id][2])) * k; let k = 1, rows = [];
      for (; k > 0.35; k -= 0.05) { rows = [[]]; let x = 0; for (const id of kinds) { const ww = data.size[id][0] * big(id, k) + 0.045; if (x + ww > BW2 - 0.16) { rows.push([]); x = 0; } rows[rows.length - 1].push(id); x += ww; } if (rows.length <= 2 && kinds.every((id) => data.size[id][2] * big(id, k) < 0.27)) break; }
      rows.slice(0, 2).forEach((row, r) => { const tot = row.reduce((a, id) => a + data.size[id][0] * big(id, k) + 0.045, 0); let x = -tot / 2; for (const id of row) { const kk = big(id, k), ww = data.size[id][0] * kk, it = protoGroup(id); it.scale.setScalar(kk); it.position.set(x + ww / 2, BY[r], WZ + 0.02); it.rotation.y = -0.18; x += ww + 0.045; g.add(it); } }); }
    // 식탁: 오늘 산 것을 나란히(작은 것은 조금 키워 키를 비슷하게). 봉투는 그 옆에
    { const n = ids.length, ks = ids.map((id) => Math.min(2.2, Math.max(1.2, 0.27 / (data.size[id] || [0, 0, 0.2])[2]))), ws = ids.map((id, i) => (data.size[id] || [0.1])[0] * ks[i]), bagW = o.bag ? 0.3 : 0, tot = ws.reduce((a, b) => a + b, 0) + 0.07 * (n - 1) + (bagW ? bagW + 0.13 : 0); let x = -tot / 2;
      if (o.bag) { o.bag.position.set(x + bagW / 2, 0, TZ - 0.05); o.bag.rotation.y = 0.35; o.bag.scale.setScalar(0.95); g.add(o.bag); x += bagW + 0.13; }
      ids.forEach((id, i) => { const it = protoGroup(id); it.position.set(x + ws[i] / 2, 0, TZ); it.scale.setScalar(ks[i]); it.rotation.y = -0.4; x += ws[i] + 0.07; g.add(it); }); }
    g.updateMatrixWorld(true);
    // 식탁이 앞에 크게, 선반은 뒤에 작게 보이는 자리. 그림의 가로세로에 맞춰 세로 보는 각을 잡는다(찍는 틀이 좁은 창에서도 같은 그림이 나오게)
    const cvs = renderer.domElement, a = w / h, fov = 2 * Math.atan(Math.tan(38 * Math.PI / 360) * Math.max(1, a / (cvs.width / cvs.height))) * 180 / Math.PI;
    const url = kinds0.length ? snapshot([SX, SY - 2.0, SZ + 0.62, SX, SY, SZ + 0.4], w, h, fov) : snapshot([SX, SY - 1.45, SZ + 0.36, SX, SY, SZ + 0.12], w, h, fov);      // 식탁 위의 것의 앞쪽 밑이 그림 아래에서 잘리지 않게 조금 물러나 낮게 본다
    scene.remove(g); return url;
  }
  const hint = (on) => { st.hintOn = on && st.phase === 'front'; };
  const basket = handBasket ? { hand: handBasket, at: BSK.at, stand: BSK.stand, face: Math.atan2(BSK.at[0] - BSK.stand[0], -(BSK.at[1] - BSK.stand[1])), top: BSK.base + (BSK.n - 1) * BSK.rise + BSK.h, h: BSK.h, grip: 0.369 * BSK.k,
    view: { pos: [0.55, 3.3, 2.05], look: [2.0, 0.85, 0.45], zoom: 1 }, take() { const b = stackOf.pop(); if (b) b.visible = false; basket.top -= BSK.rise; } } : null;
  const flow = createFlow({ wait: opt.wait || 0, nonext: !!opt.nonext, wayOf, odd: opt.odd || '', sold: opt.sold || null, vary: opt.vary | 0, soldOut, askSold: opt.askSold || null, onSold: opt.onSold || null, onSoldDrop: opt.onSoldDrop || null, pay: opt.pay || null, shop: opt.shop || '', shootObj, onPayAsk: opt.onPayAsk || null, onBagAsk: opt.onBagAsk || null, onPaid: opt.onPaid || null, onBill: opt.onBill || null, onEnough: opt.onEnough || null, onHey: opt.onHey || null, itemKept, clearView, list: opt.list || null, groups: opt.groups || {}, anyOrder: !!opt.anyOrder, pics, basket, screen, wiggle, beep: opt.beep || null, onGot: opt.onGot || null, onNext: opt.onNext || null, onScan: opt.onScan || null, pickDoor: (nx, ny) => pick(nx, ny) === 'door', sees, group: opt.group || null, hold: !!opt.hold, groupSpot, tint, hitItem, onChoose: opt.onChoose || null, guests: opt.guests === 0 ? 0 : opt.guests === 2 ? 2 : 1, item: item0, spots: itemSpots, itemSpot, guide: opt.guide || null, view: opt.view === 'eye' ? 'eye' : 'clear', say: opt.say, B, scene, camera, SP, data, actors, play, nav, kid, st, S, cam, turn, walkTo, enter, hint, protoGroup, hideInst, itemTaken, fridge, snapshot, camA, camC, lookA });
  // 냉장고 물건을 집는 화면: 유리에 비친 빛을 걷어 낸다(유리 너머가 바래 보이지 않고, 살 것이 제 빛깔로 보이게)
  let coldK = 0;
  function tick(dt) {
    st.t += dt;
    { const want = flow.coldOn() ? 1 : 0; if (Math.abs(want - coldK) > 0.001) { coldK += (want - coldK) * Math.min(1, dt * 3); glassC.uniforms.k.value = 0.6 * (1 - 0.9 * coldK); glassC.uniforms.baseA.value = 0.04 * (1 - coldK); } }
    for (const a of Object.values(actors)) a.mixer.update(dt * (a === actors.kid && a.now === 'walk' ? S.pace : S.people));
    // 문 가장자리 빛: 천천히 밝아지고 그대로 있다
    st.hint += ((st.hintOn ? 1 : 0) - st.hint) * Math.min(1, dt * 1.2);
    rim.userData.mat.opacity = st.hint * 0.96;
    // 문짝
    const sp = 0.75 * S.pace; st.door += Math.sign(st.doorTo - st.door) * Math.min(Math.abs(st.doorTo - st.door), dt * sp);
    const e = ease(st.door) * SP.door_slide; doorL.position.x = doorX[0] - e; doorR.position.x = doorX[1] + e;
    if (st.phase === 'opening' && st.door > 0.75) { st.phase = 'walking'; play(actors.kid, 'walk', 0.25); }
    if (st.phase === 'walking') {
      const dur = A.distanceTo(Z) / (0.82 * S.pace); st.walk = Math.min(1, st.walk + dt / dur);
      if (st.walk >= 1) { st.phase = 'inside'; play(actors.kid, 'idle', 0.4); st.doorTo = 0; }
    }
    if (st.phase === 'inside') roam(dt); else { cam.zoomTo = 1; sightWant = null; }
    sightTick(dt); if (Math.abs(cam.zoomTo - cam.zoom) > 1e-4) { const d = cam.zoomTo - cam.zoom; cam.zoom = Math.abs(d) < 0.002 ? cam.zoomTo : cam.zoom + d * (1 - Math.exp(-dt * 2.6 * S.pace)); setFov(); }
    if (st.phase !== 'inside' && st.phase !== 'out') {
      if (actors.kid) actors.kid.holder.position.lerpVectors(A, Z, st.walk);
      const k = ease(Math.max(0, (st.walk - 0.12) / 0.88));
      // 카메라는 문 가운데를 지나는 굽은 길로 들어간다(문설주를 스치지 않게)
      { const u = 1 - k; cam.pos.set(0, 0, 0).addScaledVector(camA, u * u).addScaledVector(camC, 2 * u * k).addScaledVector(camZ, k * k); }
      cam.look.lerpVectors(lookA, lookZ, k);
    }
    flow.tick(dt); wiggleTick(dt);
    // 가만히 있을 때의 아주 작은 흔들림(움직임 설정이 낮으면 없다)
    const sway = S.calm ? 0 : 0.012 * (S.people);
    camera.position.set(cam.pos.x + Math.sin(st.t * 0.31) * sway, cam.pos.y + Math.sin(st.t * 0.23 + 1) * sway * 0.6, cam.pos.z);
    camera.lookAt(cam.look);
    dof.uniforms.focus.value = 7.5; dof.uniforms.range.value = 9;
  }
  function render() { composer.render(); }
  // 장면을 작게 찍은 그림(순서 띠와 쉬기 버튼에 쓴다). 선 그림 대신 같은 3D 그림을 쓴다
  function snapshot(v, w = 160, h = 120, fov = 52) {
    const keep = [camera.position.clone(), camera.quaternion.clone(), camera.aspect, camera.fov, rim.visible]; for (const o of faded) if (o.userData.m0) o.material = o.userData.m0;
    camera.position.copy(B(v[0], v[1], v[2])); camera.lookAt(B(v[3], v[4], v[5])); camera.fov = fov; rim.visible = false; camera.updateProjectionMatrix();
    composer.render();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const sw = renderer.domElement.width, sh = renderer.domElement.height, a = w / h; let cw = sw, ch = sw / a; if (ch > sh) { ch = sh; cw = sh * a; }
    g.drawImage(renderer.domElement, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, w, h);
    camera.position.copy(keep[0]); camera.quaternion.copy(keep[1]); camera.fov = keep[3]; rim.visible = keep[4]; camera.updateProjectionMatrix();
    return c.toDataURL('image/jpeg', 0.82);
  }

  // 화면의 한 점이 문인지
  const ray = new THREE.Raycaster();
  function pick(nx, ny) { ray.setFromCamera(new THREE.Vector2(nx, ny), camera); return ray.intersectObject(hit, false).length > 0 ? 'door' : null; }
  // 누르기 하나로 모은다. 밖: 문 → 들어간다. 안: 아이 → 뒤로 돈다 / 정한 곳 → 그 앞으로 / 그 밖의 곳 → 거기까지
  function tap(nx, ny) {
    ray.setFromCamera(new THREE.Vector2(nx, ny), camera);
    if (st.phase === 'front') { if (flow.tap(nx, ny, null)) return 'flow'; return ray.intersectObject(hit, false).length > 0 && enter() ? 'door' : null; }
    if (st.phase !== 'inside') return null;
    { const sh0 = ray.intersectObjects(spotHits, false)[0]; if (flow.tap(nx, ny, sh0 ? sh0.object.userData.spot.name : null)) return 'flow'; }
    // 찾기 화면에서는 가는 곳 고리가 진열대 너머로도 보인다. 보이는 그 고리를 누르면(앞에 진열대가 있어도) 그 자리로 간다.
    //   위에서 내려다보면 걸어가는 아이의 몸이 고리와 겹쳐 보이는 때가 있다: 고리를 먼저 본다(아이를 누른 것으로 치면 그 자리에서 멈춰 돌아선다)
    if (MOVE !== 'free' && (flow.state.step === 3 || flow.state.step === 5)) { const sp = goSpot(), gw = goShow(), c = B(gw.x, gw.y, 0.02).project(camera), k = SPOTS[0].parts[2].scale.x * 0.36;
      const r = Math.max(0.07, ...[[k, 0], [0, k]].map(([dx, dy]) => { const e = B(gw.x + dx, gw.y + dy, 0.02).project(camera); return Math.hypot((e.x - c.x) * camera.aspect, e.y - c.y); }));
      if (c.z < 1 && Math.hypot((c.x - nx) * camera.aspect, c.y - ny) < r) return walkTo(sp.x, sp.y, sp.face) ? sp.name : null;
      if (opt.nonext && beam.visible) for (let z = 0.2; z <= 2.3; z += 0.15) { const e = B(gw.x, gw.y, z).project(camera); if (e.z < 1 && Math.hypot((e.x - nx) * camera.aspect, e.y - ny) < Math.max(r, 0.11)) return walkTo(sp.x, sp.y, sp.face) ? sp.name : null; } }      /* 빛기둥 · 그 위의 표를 눌러도 간다(진열대에 가린 바닥 고리 대신) */
    const kp = B(kid.x, kid.y, 0.8).project(camera);
    if (kp.z < 1 && Math.hypot((kp.x - nx) * camera.aspect, kp.y - ny) < 0.2) { kid.path = null; kid.goalOn = 0; play(actors.kid, 'idle', 0.3); kid.want += Math.PI; kid.face = null; return 'turn'; }
    const wall = ray.intersectObjects(solid, false)[0], sh = ray.intersectObjects(spotHits, false)[0];
    if (MOVE !== 'free' && sh && (!wall || sh.distance < wall.distance + 0.45)) { const sp = sh.object.userData.spot; return walkTo(sp.x, sp.y, sp.face) ? sp.name : null; }
    if (MOVE !== 'spot' && wall) return walkTo(wall.point.x, -wall.point.z) ? 'floor' : null;
    return null;
  }

  resize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  tick(0); bakeEnv(); flow.shoot();

  // 느리면 한 단계 내린다
  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName];
    sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    const w = W, h = Hh; W = 0; resize(opt.width || w, opt.height || h, opt.dpr || 1); return true;
  }
  return {
    scene, camera, renderer, tick, render, resize, pick, tap, walkTo, nav, kid, move: MOVE, enter, applySense, lower, actors, spots: SP, snapshot,
    hint, flow, sight, goSeen, wayAt: () => { const st5 = flow.state.step; if (st5 !== 3 && st5 !== 5) return null; const sp = goSpot(), g = goShow(); return g === sp ? null : B(g.x, g.y, 0.05); }, B, three: THREE, shootSet, shootHome, screen, basket, get phase() { return st.phase; }, get quality() { return qName; }, state: st, cam, item: item0, itemSpots,
    // 도구(tools/make_items.mjs · check_route.mjs)가 쓰는 것: 아이를 한 자리에 세우고, 냉장고 문을 열고, 카메라를 한 화면에 바로 놓는다(가리는 것을 옅게 하는 것까지)
    probe: { data, sees, fridge, hideInst, door: { x0: FX0, w: FW, y: FY },
      shootObj, groupSpot, meFace: (url) => me.userData.face(url), ring(spec, proto, far = true) { itemSpot(spec, proto); const d = SPOTS[0].parts[2]; d.scale.setScalar(far ? 1.7 : 1); glowItem.opacity = glowEdge.opacity = far ? 0.95 : 0.5; glowItem.depthTest = glowEdge.depthTest = !far; glowItem.needsUpdate = glowEdge.needsUpdate = true; me.visible = far; me.material.opacity = far ? 1 : 0; me.position.copy(B(kid.x, kid.y, 1.72)); },      // 찍어 볼 때: 찾기 화면의 가는 곳 고리
      kidAt(x, y, yaw = 0) { st.phase = 'inside'; kid.x = x; kid.y = y; kid.yaw = kid.want = kid.cam = yaw; kid.path = null; if (actors.kid) { actors.kid.holder.position.copy(B(x, y, 0)); actors.kid.holder.rotation.y = yaw; actors.kid.holder.updateMatrixWorld(true); } },
      look(v) { sightWant = v && v.open ? v : null; sightTick(60); cam.pos.copy(B(...v.pos)); cam.look.copy(B(...v.look)); cam.zoom = cam.zoomTo = v.zoom || 1; setFov(); camera.position.copy(cam.pos); camera.lookAt(cam.look); camera.updateMatrixWorld(true); } },
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
