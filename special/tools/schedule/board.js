// 시각 일과표의 판. 교실 벽에 걸린 나무 틀 · 천 · 그림 카드 · 「끝」 주머니를 만들고, 카드 넘기기를 맡는다.
// 단위는 미터. 벽은 z = 0, 보는 쪽이 +z. 모양은 모두 코드로 만든다(그림 파일은 카드 그림뿐).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeTextures, drawFace, drawTag } from './textures.js?v=3';
import { createWait } from './wait.js?v=3';

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const easeOut = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3));
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (t) => Math.min(1, Math.max(0, t));

// 그리는 수준. 느린 기기에서는 스스로 한 단계씩 내려간다. 형태 · 재질 · 빛은 그대로 두고 덧칠과 해상도만 줄인다.
const QUALITY = {
  high: { px: 2.0, shadow: 2048, ao: true, smaa: true },
  mid: { px: 1.0, shadow: 2048, ao: true, smaa: true },
  low: { px: 0.8, shadow: 1024, ao: false, smaa: false },
};

// ── 판의 치수
const BW = 1.70, BH = 0.90, FW = 0.05, FD = 0.034;      // 판 너비 · 높이, 틀 너비 · 두께
const Z0 = 0.008;                                         // 천의 높이(벽에서)
const NOW = { x: -0.07, y: 0.10, s: 0.60 };               // 「지금」: 카드 높이 0.45 = 판 높이의 절반
const NEXT = { x: 0.50, y: 0.10, s: 0.40 };               // 「다음」: 지금의 3분의 2
const ROW = { x0: -0.27, x1: 0.67, y: -0.27, s: 0.20, gap: 0.235 };
const POCKET = { x: -0.63, w: 0.28, top: -0.05, h: 0.22 };
const REST_Z = 0.012;                                     // 카드가 천에서 떠 있는 높이
const CARD_T = 0.013;                                     // 카드 두께(너비 1 일 때)
const PEEK0 = 0.03, DZ = 0.0042;                          // 주머니 위로 보이는 높이, 주머니 안 카드 사이
const PEG = { y: 0.61 };

function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
// 네모 안에 0…1 로 펴는 UV
function fitUV(geo, w, h) { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); uv.needsUpdate = true; return geo; }

function loadImage(src) { return new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; }); }

export async function createBoard(canvas, opt = {}) {
  // 혼자 쓰기: 판 없이 기다리기 그릇만 크게. 같은 벽, 같은 빛, 넓은 선반 위
  const solo = opt.only === 'wait';
  const SHELF = solo ? { x: 0.06, y: -0.36, w: 1.56, d: 0.3, t: 0.026, k: 2.6 } : { x: 1.3, y: -0.37, w: 0.74, d: 0.24, t: 0.018, k: 1.8 };
  const SHELF_TOP = SHELF.y + SHELF.t + 0.008;
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot });
  renderer.localClippingEnabled = true;       // 판 안에서만 보이는 것(덮개, 드나드는 카드)을 틀의 안쪽 가장자리에서 자른다
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0xf3f0e9, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 16 / 9, 0.5, 30);
  const T = makeTextures();

  // 둘레가 비치는 빛(나무의 윤, 카드 겉의 얇은 윤)
  { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.25; pm.dispose(); }

  // ── 받아 오기: 카드 목록과 그림
  const base = opt.cardsBase || '../../cards/';
  const all = await fetch(base + 'cards.json').then((r) => r.json()).catch(() => []);
  const want = solo ? [] : (opt.cards && opt.cards.length ? opt.cards : ['arrive', 'study', 'break', 'lunch', 'home']);
  const picked = want.map((k) => all.find((c) => c.key === k)).filter(Boolean);
  const images = await Promise.all(picked.map((c) => loadImage(base + c.img)));
  const list = picked.filter((_, i) => images[i]).map((c) => ({ key: c.key, name: c.name, img: images[picked.indexOf(c)] }));
  const N = list.length;

  // ── 벽
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.94, metalness: 0, normalMap: T.wallN, normalScale: new THREE.Vector2(0.22, 0.22) }));
  T.wallN.repeat.set(14 / 0.9, 9 / 0.9); wall.receiveShadow = true; scene.add(wall);

  // ── 나무
  const woodMat = (off, tint = 0xffffff) => { const map = T.wood.clone(), nm = T.woodN.clone(); for (const t of [map, nm]) { t.repeat.set(1 / 0.3, 1 / 0.3); t.offset.set(off, off * 1.7); t.needsUpdate = true; } return new THREE.MeshStandardMaterial({ map, normalMap: nm, normalScale: new THREE.Vector2(0.35, 0.35), color: tint, roughness: 0.46, metalness: 0 }); };
  const shadowed = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };

  // ── 판: 틀 네 가닥(모서리는 맞대어 깎았다) + 천
  const board = new THREE.Group(); scene.add(board); board.visible = !solo;
  const hang = new THREE.Group(); scene.add(hang); hang.visible = !solo;
  {
    const piece = (len, off) => {
      const s = new THREE.Shape(); s.moveTo(-len / 2, 0); s.lineTo(len / 2, 0); s.lineTo(len / 2 - FW, FW); s.lineTo(-len / 2 + FW, FW); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: FD - 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelOffset: -0.006, bevelSegments: 4, curveSegments: 4 });
      g.translate(0, 0, 0.006);
      return shadowed(new THREE.Mesh(g, woodMat(off, off > 0.4 ? 0xfaf3e8 : 0xffffff)));
    };
    const b = piece(BW, 0.07); b.position.set(0, -BH / 2, 0);
    const t = piece(BW, 0.31); t.rotation.z = Math.PI; t.position.set(0, BH / 2, 0);
    const l = piece(BH, 0.53); l.rotation.z = -Math.PI / 2; l.position.set(-BW / 2, 0, 0);
    const r = piece(BH, 0.79); r.rotation.z = Math.PI / 2; r.position.set(BW / 2, 0, 0);
    board.add(b, t, l, r);
    // 뒤판(틀 뒤로 벽이 비치지 않게)과 천
    const cw = BW - FW * 2 + 0.02, ch = BH - FW * 2 + 0.02;
    T.cloth.map.repeat.set(cw / 0.08, ch / 0.08); T.cloth.normal.repeat.set(cw / 0.08, ch / 0.08);
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), new THREE.MeshPhysicalMaterial({ map: T.cloth.map, normalMap: T.cloth.normal, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 1, metalness: 0, sheen: 0.5, sheenRoughness: 0.7, sheenColor: new THREE.Color(0x9fd0d2) }));
    cloth.position.z = Z0; cloth.receiveShadow = true; board.add(cloth);
  }
  // 걸이: 벽의 나무못 하나와 끈
  {
    const peg = shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.05, 6, 20), woodMat(0.2, 0xe9d3b0)));
    peg.rotation.x = Math.PI / 2; peg.position.set(0, PEG.y, 0.03); hang.add(peg);
    const cordMat = new THREE.MeshStandardMaterial({ color: 0xc9b48e, roughness: 0.95 });
    const top = BH / 2 - 0.012;
    const path = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.52, top, 0.01), new THREE.Vector3(-0.26, top + (PEG.y + 0.014 - top) * 0.5, 0.022), new THREE.Vector3(-0.012, PEG.y + 0.012, 0.034), new THREE.Vector3(0, PEG.y + 0.02, 0.036), new THREE.Vector3(0.012, PEG.y + 0.012, 0.034), new THREE.Vector3(0.26, top + (PEG.y + 0.014 - top) * 0.5, 0.022), new THREE.Vector3(0.52, top, 0.01)], false, 'catmullrom', 0.05);
    hang.add(shadowed(new THREE.Mesh(new THREE.TubeGeometry(path, 80, 0.0042, 8, false), cordMat)));
    for (const x of [-0.52, 0.52]) { const eye = shadowed(new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.003, 8, 20), new THREE.MeshStandardMaterial({ color: 0xb9a37a, roughness: 0.4, metalness: 0.75 }))); eye.position.set(x, top + 0.004, 0.012); eye.rotation.y = Math.PI / 2; hang.add(eye); }
  }
  // 작은 선반: 기다리기 그릇이 놓이는 자리
  {
    const g = new THREE.ExtrudeGeometry(roundRect(SHELF.w, SHELF.d, 0.014), { depth: SHELF.t, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelOffset: -0.004, bevelSegments: 3, curveSegments: 8 });
    g.translate(0, 0, 0.004); g.rotateX(-Math.PI / 2); g.translate(0, 0, SHELF.d / 2 + 0.002);
    const plank = shadowed(new THREE.Mesh(g, woodMat(0.62))); plank.position.set(SHELF.x, SHELF.y, 0); scene.add(plank);
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.098, 0); s.lineTo(0.098, -0.012); s.quadraticCurveTo(0.03, -0.022, 0.014, -0.09); s.lineTo(0, -0.09); s.closePath();
    const bk = solo ? 1.9 : 1.6;
    for (const dx of solo ? [-0.56, 0, 0.56] : [-0.25, 0.25]) {
      const bg = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelOffset: -0.003, bevelSegments: 2, curveSegments: 10 });
      bg.translate(0, 0, -0.006); bg.rotateY(-Math.PI / 2);
      const br = shadowed(new THREE.Mesh(bg, woodMat(0.15 + dx * 0.3))); br.scale.setScalar(bk); br.position.set(SHELF.x + dx, SHELF.y, 0.002); scene.add(br);
    }
  }

  // ── 천 위의 것들(천의 높이를 0 으로)
  const onCloth = new THREE.Group(); onCloth.position.z = Z0; board.add(onCloth);

  // 「끝」 주머니: 앞판은 카드가 들어올수록 불룩해진다
  const pocket = { fill: 0, shown: -1 };
  {
    const PU = 30, PV = 18, HR = 8, nSheet = (PU + 1) * (PV + 1), nHem = (PU + 1) * (HR + 1);
    const pos = new Float32Array((nSheet + nHem) * 3), uv = new Float32Array((nSheet + nHem) * 2), idx = [];
    for (let j = 0; j <= PV; j++) for (let i = 0; i <= PU; i++) { const k = j * (PU + 1) + i; uv[k * 2] = i / PU; uv[k * 2 + 1] = j / PV; }
    for (let j = 0; j < PV; j++) for (let i = 0; i < PU; i++) { const a = j * (PU + 1) + i, b = a + 1, c = a + PU + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
    for (let i = 0; i <= PU; i++) for (let k = 0; k <= HR; k++) { const n = nSheet + i * (HR + 1) + k; uv[n * 2] = i / PU; uv[n * 2 + 1] = 0.93 + 0.05 * Math.cos((k / HR) * Math.PI * 2); }
    for (let i = 0; i < PU; i++) for (let k = 0; k < HR; k++) { const a = nSheet + i * (HR + 1) + k, b = a + 1, c = a + HR + 1, d = c + 1; idx.push(a, c, d, a, d, b); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
    const sm = (t) => ease(clamp01(t));
    const depth = (u, v, fill) => {
      const s = sm(Math.min(u, 1 - u) / 0.1), b = sm(v / 0.14);
      const mouth = 0.011 + fill * DZ, belly = (0.014 + 0.0065 * fill) * Math.pow(Math.sin(Math.PI * u), 0.8) * Math.sin(Math.PI * Math.pow(v, 0.85));
      return 0.0016 + s * b * (mouth + belly);
    };
    const sag = (u, v) => -0.008 * Math.sin(Math.PI * u) * sm((v - 0.55) / 0.45);     // 입구 가운데가 조금 처진다
    pocket.build = (fill) => {
      if (Math.abs(fill - pocket.shown) < 1e-4) return; pocket.shown = fill;
      for (let j = 0; j <= PV; j++) for (let i = 0; i <= PU; i++) {
        const u = i / PU, v = j / PV, k = (j * (PU + 1) + i) * 3;
        pos[k] = POCKET.x + (u - 0.5) * POCKET.w; pos[k + 1] = POCKET.top - POCKET.h + v * POCKET.h + sag(u, v); pos[k + 2] = depth(u, v, fill);
      }
      // 윗단: 접어 박아 도톰하다
      for (let i = 0; i <= PU; i++) { const u = i / PU, zc = depth(u, 0.96, fill), edge = sm(Math.min(u, 1 - u) / 0.04);
        for (let k = 0; k <= HR; k++) { const a = (k / HR) * Math.PI * 2, n = (nSheet + i * (HR + 1) + k) * 3; pos[n] = POCKET.x + (u - 0.5) * POCKET.w; pos[n + 1] = POCKET.top - 0.011 + sag(u, 1) + Math.cos(a) * 0.0125; pos[n + 2] = zc + 0.0006 + Math.sin(a) * (0.0012 + 0.0022 * edge); } }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    };
    T.pocketCloth.normal.repeat.set(POCKET.w / 0.08, POCKET.h / 0.08);
    const mesh = shadowed(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: T.pocket, normalMap: T.pocketCloth.normal, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 1, sheen: 0.4, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xf3ead6), side: THREE.DoubleSide })));
    mesh.frustumCulled = false; onCloth.add(mesh); pocket.mesh = mesh; pocket.build(0);
  }

  // 아래 줄: 카드가 많으면 줄 안에 다 들어오도록 조금씩 작아진다
  const rows = Math.max(1, N - 2), RS = Math.min(ROW.s, 1.14 / (rows * 1.09)), rowGap = rows > 5 ? RS * 1.09 : ROW.gap, rowX0 = -0.37 + RS / 2;
  const slot = (i) => (i === 0 ? { ...NOW } : i === 1 ? { ...NEXT } : { x: rowX0 + (i - 2) * rowGap, y: ROW.y, s: RS });   // 차례 i(0 = 지금)의 자리

  // 「지금」 「다음」 글자 표(표현이 그림만이 아닐 때)
  const tags = [];
  for (const [word, p] of [['지금', NOW], ['다음', NEXT]]) {
    const w = 0.118, h = 0.047;
    const g = new THREE.ExtrudeGeometry(roundRect(w, h, 0.009), { depth: 0.0012, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelOffset: -0.0008, bevelSegments: 2, curveSegments: 6 });
    fitUV(g, w, h);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: drawTag(T, word), roughness: 1, transparent: true, opacity: 0 }));
    m.position.set(p.x, Math.min(BH / 2 - FW - 0.03, p.y + p.s * 0.375 + 0.036), 0.001); m.castShadow = false; m.receiveShadow = true; m.visible = false; onCloth.add(m); tags.push(m);
  }

  // ── 카드: 두께가 있고 모서리가 둥근 물건. 옆면은 종이, 앞면은 그림, 뒷면은 종이
  const R = 0.045, BV = 0.0025;
  const bodyGeo = new THREE.ExtrudeGeometry(roundRect(1, 0.75, R), { depth: CARD_T - BV * 2, bevelEnabled: true, bevelThickness: BV, bevelSize: BV, bevelOffset: -BV, bevelSegments: 3, curveSegments: 10 });
  bodyGeo.translate(0, 0, BV);
  const faceGeo = fitUV(new THREE.ShapeGeometry(roundRect(1 - BV * 2, 0.75 - BV * 2, R - BV), 10), 1 - BV * 2, 0.75 - BV * 2);
  const IN = BH / 2 - FW;   // 틀 안쪽 가장자리
  const clipLo = new THREE.Plane(new THREE.Vector3(0, 1, 0), IN), clipHi = new THREE.Plane(new THREE.Vector3(0, -1, 0), IN), clipR = new THREE.Plane(new THREE.Vector3(-1, 0, 0), BW / 2 - FW);
  const inBoard = solo ? {} : { clippingPlanes: [clipLo, clipHi], clipShadows: true };
  const paper = new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.7, ...inBoard });
  const backMat = new THREE.MeshStandardMaterial({ map: T.back, roughness: 0.8, ...inBoard });
  const makeCard = (c, i, parent) => {
    const g = new THREE.Group(), cv = document.createElement('canvas');
    const map = new THREE.CanvasTexture(drawFace(cv, c.img, '')); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const body = shadowed(new THREE.Mesh(bodyGeo, paper));
    const face = new THREE.Mesh(faceGeo, new THREE.MeshStandardMaterial({ map, roughness: 0.5, envMapIntensity: 0.8, ...inBoard })); face.position.z = CARD_T + 0.0003; face.receiveShadow = true;
    const back = new THREE.Mesh(faceGeo, backMat); back.rotation.y = Math.PI; back.position.z = -0.0003; back.receiveShadow = true;
    g.add(body, face, back); parent.add(g);
    const p = i >= 0 ? slot(i) : { x: 0, y: 0, s: 1 };
    return body.userData.ref = { ...c, i, g, cv, map, body, pose: { x: p.x, y: p.y, z: REST_Z, s: p.s, ry: 0, rz: 0 }, place: 'board', order: -1 };
  };
  const cards = list.map((c, i) => makeCard(c, i, onCloth));
  const put = (c) => { const p = c.pose; c.g.position.set(p.x, p.y, p.z); c.g.scale.setScalar(p.s); c.g.rotation.set(0, p.ry, p.rz); };
  cards.forEach(put);

  // 「지금」 카드 가장자리의 은은한 빛
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(T.haloSize[0], T.haloSize[1]), new THREE.MeshBasicMaterial({ map: T.halo, color: 0xfff1c4, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  halo.visible = false; halo.renderOrder = 2; onCloth.add(halo);
  const glow = { v: 0, to: 0, hold: 0 };
  // 기다린 뒤에 할 일(「다음」 카드)의 가장자리 빛: 꽃이 핀 뒤에 켜져 그대로 머문다. 카드에 붙어 함께 움직인다
  const halo2 = new THREE.Mesh(halo.geometry, halo.material.clone()); halo2.renderOrder = 2; halo2.position.z = -0.004; halo2.visible = false;
  const glow2 = { v: 0, to: 0, card: null };
  // 누른 카드가 곧바로 밝아진다(「받았다」는 표시). 넘어가는 중에 눌러도 켜진다
  const halo3 = new THREE.Mesh(halo.geometry, halo.material.clone()); halo3.renderOrder = 2; halo3.visible = false; onCloth.add(halo3);
  const flash = { v: 0, card: null };
  const noAO = [], transit = new Set();   // transit: 틀의 가장자리에서 잘려 드나드는 중인 것(그늘 계산은 잘린 모양을 모른다)

  // 혼자 쓰기: 기다린 뒤에 할 일의 카드 한 장이 그릇 옆에 벽에 기대어 선다
  let after = null;
  if (solo) {
    const c = all.find((x) => x.key === opt.after), img = c ? await loadImage(base + c.img) : null;
    if (img) { after = makeCard({ key: c.key, name: c.name, img }, -1, scene); const s = 0.46, lean = 0.2; after.g.scale.setScalar(s); after.g.rotation.x = -lean; after.g.position.set(0.56, SHELF_TOP + 0.002 + s * 0.375 * Math.cos(lean), 0.085 + s * 0.375 * Math.sin(lean) - 0.01); }
  }

  // ── 기다리기 그릇
  const wait = createWait({ k: SHELF.k, onDone: () => { glow2.to = 1; if (opt.onBloom) opt.onBloom(); } });
  wait.group.position.set(solo ? -0.2 : SHELF.x + 0.012 * SHELF.k, SHELF_TOP, 0.002 + SHELF.d / 2); scene.add(wait.group);

  // ── 빛: 창으로 비스듬히 드는 낮 빛(창살 모양 그대로 벽에 떨어진다) + 방 안의 고른 빛
  const hemi = new THREE.HemisphereLight(0xffffff, 0xe6e2da, 0.9); scene.add(hemi);
  const sun = new THREE.SpotLight(0xfffcf8, 2.6, 0, 0.44, 0, 0); sun.map = T.window;
  const SUN = new THREE.Vector3(-3.6, 2.9, 3.6), AIM = new THREE.Vector3(0.12, 0.06, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.camera.near = 3.5; sun.shadow.camera.far = 9; sun.shadow.bias = -0.00035; sun.shadow.normalBias = 0.0015; sun.shadow.radius = 2;
  scene.add(sun, sun.target);
  // 물이 얼마 남지 않으면 선반에 닿는 빛이 아주 조금 밝아진다
  const lamp = new THREE.PointLight(0xffe6c0, 0, 1.3 * SHELF.k, 1.6); lamp.position.set(wait.group.position.x, SHELF_TOP + 0.3 * SHELF.k, 0.34 * SHELF.k); scene.add(lamp);
  let lt = 0;
  const aimLight = () => { const dx = Math.sin(lt * 0.042) * 0.26, dy = Math.sin(lt * 0.027 + 0.8) * 0.07; sun.position.set(SUN.x + dx, SUN.y + dy, SUN.z); sun.target.position.set(AIM.x + dx, AIM.y + dy, 0); sun.target.updateMatrixWorld(); };
  aimLight();

  // ── 덧칠: 맞닿는 곳의 그늘, 색
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const gtao = new GTAOPass(scene, camera, 4, 4); gtao.output = GTAOPass.OUTPUT.Default;
  gtao.updateGtaoMaterial({ radius: 0.06, distanceExponent: 1.2, thickness: 1.0, scale: 1.0, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
  // 유리 · 가는 싹 · 가장자리 빛은 그늘 계산에서 뺀다(속이 찬 덩어리처럼 둘레가 어두워지지 않게)
  { const r0 = gtao.render.bind(gtao); gtao.render = (...a) => { const gl = [...wait.group.userData.glass, wait.group.userData.thin, halo, halo2, halo3, ...noAO, ...transit], was = gl.map((m) => m.visible); gl.forEach((m) => { m.visible = false; }); r0(...a); gl.forEach((m, i) => { m.visible = was[i]; }); }; }
  composer.addPass(gtao);
  composer.addPass(new OutputPass());
  // 색: 연출 설정의 「색과 빛」이 채도와 밝기를 정한다. 형태와 재질은 건드리지 않는다
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 }, warm: { value: new THREE.Vector3(1, 1, 1) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, gain; uniform vec3 warm; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain * warm; gl_FragColor = vec4(g, c.a); }',
  });
  composer.addPass(grade);
  // 쉬기: 판이 흐려지고 창가의 빛만 남는다
  const blurs = [0, 1.3].map((rot) => { const b = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, px: { value: new THREE.Vector2(1, 1) }, r: { value: 0 }, k: { value: 0 }, rot: { value: rot } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 px; uniform float r, k, rot; varying vec2 vUv;
      void main(){ vec3 s = vec3(0.0); for (int i = 0; i < 36; i++) { float a = float(i) * 2.399963 + rot, q = sqrt((float(i) + 0.5) / 36.0); s += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * q * r * px).rgb; }
        s /= 36.0; gl_FragColor = vec4(mix(s, vec3(0.972, 0.962, 0.94), k), 1.0); }`,
  }); b.enabled = false; composer.addPass(b); return b; });
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;

  // ── 카메라: 판과 걸이, 선반이 모두 들어오게 물러선다. 넓은 화면에서는 판이 가운데에 온다
  const BOUND = solo ? { x0: -0.8, x1: 0.92, y0: SHELF.y - 0.24, y1: SHELF_TOP + 0.64 } : { x0: -BW / 2 - 0.07, x1: SHELF.x + SHELF.w / 2 + 0.15, y0: -BH / 2 - 0.07, y1: PEG.y + 0.06 };
  let W = 0, H = 0;
  function resize(w, h, dpr = 1) {
    const px = Math.min(dpr, Q.px) * (Q.px < 1 ? Q.px : 1);
    const pw = Math.max(2, Math.round(w * px)), ph = Math.max(2, Math.round(h * px));
    if (pw === W && ph === H) return; W = pw; H = ph;
    renderer.setPixelRatio(1); renderer.setSize(W, H, false); composer.setSize(W, H); gtao.setSize(W, H);
    gtao.enabled = Q.ao; smaa.enabled = Q.smaa;
    const asp = W / H, tan = Math.tan((camera.fov * Math.PI) / 360);
    const bw = BOUND.x1 - BOUND.x0, bh = BOUND.y1 - BOUND.y0;
    const d = Math.max(bh / 2 / tan, bw / 2 / (tan * asp)) + 0.14;      // 앞으로 나온 것(선반)만큼 조금 더
    const hw = d * tan * asp, hh = d * tan;
    const cx = Math.min(BOUND.x0 + hw, Math.max(BOUND.x1 - hw, 0)), cy = Math.min(BOUND.y0 + hh, Math.max(BOUND.y1 - hh, 0.02));
    camera.aspect = asp; camera.updateProjectionMatrix(); home.set(cx, cy, d); placeCamera();
    for (const b of blurs) b.uniforms.px.value.set(1 / W, 1 / H);
  }
  // 마지막 카드 뒤에는 「끝」 주머니 쪽으로 조금 다가간다
  const home = new THREE.Vector3(), view = { v: 0, to: 0 }, NEAR = { x: -0.3, y: -0.02, k: 0.72 };
  function placeCamera() {
    const k = ease(view.v), x = lerp(home.x, NEAR.x, k), y = lerp(home.y, NEAR.y, k), d = home.z * lerp(1, NEAR.k, k);
    camera.position.set(x, y + (solo ? 0.3 : 0), d + (solo ? 0.12 : 0)); camera.lookAt(x, y, 0);   // 혼자 쓰기에서는 조금 위에서 내려다본다(수면이 보이게)
  }

  // ── 연출 설정
  const S = { motion: 0, color: 0, speed: 0, express: 0, praise: 0, pace: 1.3, drift: 0, words: false };
  function applySense(v) {
    S.motion = v.motion | 0; S.color = v.color | 0; S.speed = v.speed | 0; S.express = v.express | 0; S.praise = v.praise | 0;
    S.pace = [1.3, 1][S.speed] ?? 1; if (S.motion === 1) S.pace *= 1.12;
    S.drift = [0, 0.5, 1][S.motion] ?? 0;
    grade.uniforms.sat.value = [0.55, 0.8, 1.0][S.color] ?? 1; grade.uniforms.gain.value = [1.025, 1.0, 1.02][S.color] ?? 1;
    if (S.color === 0) grade.uniforms.warm.value.set(1.006, 1.0, 0.984); else grade.uniforms.warm.value.set(1, 1, 1);   // 채도를 낮춰도 벽은 따뜻한 흰색으로 남는다
    sun.intensity = [2.5, 2.6, 2.8][S.color] ?? 2.6;                                 // 창의 빛
    const words = S.express > 0;
    if (words !== S.words) { S.words = words; for (const c of after ? [...cards, after] : cards) { drawFace(c.cv, c.img, words ? c.name : ''); c.map.needsUpdate = true; } }
  }

  // ── 움직임: 시간표에 올린 조각들을 차례로 돌린다
  const tweens = [];
  const tw = (delay, dur, fn, done) => tweens.push({ t: -delay, dur: Math.max(dur, 1e-4), fn, done });
  const st = { index: 0, total: N, busy: false, done: N === 0, fill: 0, pocketed: 0, level: 'day', resting: false, entering: '' };
  const now = () => cards[st.index] || null;

  // 주머니 안에서의 자리
  const peekStep = N > 1 ? Math.min(0.022, 0.1 / (N - 1)) : 0;
  const restY = (order) => POCKET.top + PEEK0 + order * peekStep - ROW.s * 0.375;
  const inZ = (order, fill) => 0.003 + Math.max(0, fill - 1 - order) * DZ;
  function settlePocket() { for (const c of cards) if (c.place === 'pocket') { c.pose.z = inZ(c.order, st.fill); put(c); } pocket.build(st.fill); }

  function next() {
    const c = now(); if (!c || st.busy) return false;
    st.busy = true; glow.to = 0; glow.hold = 0; glow2.to = 0;
    const P = S.pace, flip = S.motion > 0, from = { ...c.pose }, order = st.pocketed, n0 = st.index;
    const low = st.level !== 'day';   // 덮개가 있으면 그 아래로 낮게 지나간다
    const tLift = 0.5 * P, tFly = 1.7 * P, tDrop = 0.95 * P;
    const liftZ = flip ? 0.07 : 0.035;
    const above = POCKET.top + (order > 0 ? PEEK0 + (order - 1) * peekStep : 0) + ROW.s * 0.375 + 0.03;   // 먼저 들어간 카드의 위쪽보다 높이
    const endZ = inZ(order, order);
    // 1) 살짝 떠오른다
    tw(0, tLift, (k, raw) => { c.pose.z = lerp(from.z, liftZ, k); c.pose.s = from.s * (1 + 0.03 * k - 0.045 * Math.sin(Math.PI * clamp01(raw / 0.42))); put(c); });
    // 2) 천천히 뒤집히며 주머니 위로 간다(움직임이 가장 낮으면 뒤집지 않고 옮긴다)
    tw(tLift, tFly, (k, raw) => {
      c.pose.x = lerp(from.x, POCKET.x, ease(raw)); c.pose.y = lerp(from.y, above, ease(raw)) + Math.sin(Math.PI * raw) * 0.035;
      c.pose.s = lerp(from.s * 1.03, ROW.s, ease(clamp01(raw / 0.9)));
      c.pose.z = lerp(liftZ, endZ, ease(clamp01((raw - 0.55) / 0.45)));
      // 뒤집히는 동안에는 도는 쪽 가장자리가 천에 닿지 않을 만큼 더 뜬다
      if (flip) { c.pose.ry = -Math.PI * ease(clamp01((raw - 0.04) / 0.8)); c.pose.rz = Math.sin(Math.PI * raw) * 0.07; c.pose.z = Math.max(c.pose.z, Math.abs(Math.sin(c.pose.ry)) * c.pose.s * 0.5 + 0.014); }
      put(c);
    }, () => { c.place = 'pocket'; c.order = order; st.pocketed++; });
    if (flip) tw(tLift + tFly * 0.12, 0.01, () => {}, () => opt.onFlip && opt.onFlip());
    else tw(tLift, 0.01, () => {}, () => opt.onFlip && opt.onFlip());
    // 3) 주머니로 들어간다. 먼저 들어간 카드는 앞으로 밀리고 주머니가 불룩해진다
    tw(tLift + tFly, tDrop, (k, raw) => {
      st.fill = order + ease(clamp01(raw / 0.5));
      c.pose.y = lerp(above, restY(order), ease(clamp01((raw - 0.12) / 0.88)));
      settlePocket(); put(c);
    });
    // 4) 「다음」이 가운데로 미끄러지며 커져 「지금」이 된다
    const t4 = tLift + tFly * 0.82, d4 = 1.25 * P;
    // rise 가 있으면 옆으로 먼저 가고 나서 올라간다(「지금」 카드의 모서리를 스치지 않게)
    const glide = (card, to, delay, dur, hop, rise = false) => { if (!card) return; const a = { ...card.pose }; tw(delay, dur, (k, raw) => { const kx = rise ? ease(clamp01(raw / 0.75)) : k, ky = rise ? ease(clamp01((raw - 0.3) / 0.7)) : k; card.pose.x = lerp(a.x, to.x, kx); card.pose.y = lerp(a.y, to.y, ky); card.pose.s = lerp(a.s, to.s, ky); card.pose.z = REST_Z + Math.sin(Math.PI * raw) * hop; put(card); }); };
    glide(cards[n0 + 1], slot(0), t4, d4, st.level === 'one' ? 0.003 : 0.03);
    // 5) 아래 줄의 맨 앞이 올라와 「다음」이 되고, 아래 줄이 한 칸씩 당겨진다
    const t5 = t4 + d4 * 0.85, d5 = 1.25 * P;
    glide(cards[n0 + 2], slot(1), t5, d5, low ? 0.003 : 0.045, true);
    let end = Math.max(tLift + tFly + tDrop, cards[n0 + 1] ? t4 + d4 : 0, cards[n0 + 2] ? t5 + d5 : 0);
    for (let j = n0 + 3; j < N; j++) { const t6 = t5 + d5 * 0.62 + (j - n0 - 3) * 0.14 * P, d6 = 0.85 * P; glide(cards[j], slot(j - n0 - 1), t6, d6, low ? 0.002 : 0.012); end = Math.max(end, t6 + d6); }
    st.index = n0 + 1;
    tw(end + 0.05, 0.01, () => {}, () => { st.busy = false; st.done = st.index >= N; if (st.done) finale(); });
    return true;
  }

  // 「지금」 카드 가장자리가 은은하게 밝아진다(깜빡이지 않는다: 천천히 밝아졌다가 천천히 가라앉는다)
  function hint() { if (st.busy || !now()) return false; glow.to = 1; glow.hold = 1.6; return true; }

  const ray = new THREE.Raycaster();
  function pick(nx, ny) { ray.setFromCamera({ x: nx, y: ny }, camera); const h = ray.intersectObjects(cards.filter((c) => c.g.visible).map((c) => c.body), false)[0]; return h ? h.object.userData.ref : null; }
  // 누르기: 「지금」이면 넘기고, 다른 카드면 「지금」을 밝힌다. 그 밖에는 아무 일도 없다
  function press(nx, ny) { if (rest.to) return false; const c = pick(nx, ny); if (!c || c.place !== 'board') return false; flash.card = c; flash.v = 1; return true; }
  function tap(nx, ny) {
    if (st.busy || rest.to) return null;
    const c = pick(nx, ny); if (!c) return null;
    // 「지금」 카드가 이 프로그램의 조각이면 넘기지 않고 그 조각으로 들어간다
    if (c === now()) return PIECES.includes(c.key) ? (enter() ? 'enter' : null) : next() ? 'next' : null;
    const rel = cards.indexOf(c) - st.index; if ((rel >= 2 && lv.rowTo) || (rel === 1 && lv.nextTo)) return null;   // 덮개 아래의 카드는 눌리지 않는다
    if (c.place === 'board') return hint() ? 'hint' : null;
    return null;
  }


  // ── 보는 층: 한 장(「지금」만) · 두 장(「지금」과 「다음」) · 하루(판 전체). 판과 카드는 그대로이고 천 덮개가 가릴 뿐이다
  const lv = { row: 0, rowTo: 0, next: 0, nextTo: 0 };
  const cover = (w, h, clips) => {
    const g = new THREE.ExtrudeGeometry(roundRect(w, h, 0.012), { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelOffset: -0.0015, bevelSegments: 2, curveSegments: 6 }); fitUV(g, w, h);
    const map = T.coverCloth.map.clone(), nm = T.coverCloth.normal.clone(); for (const t of [map, nm]) { t.repeat.set(w / 0.08, h / 0.08); t.needsUpdate = true; }
    const m = shadowed(new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map, normalMap: nm, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 1, sheen: 0.5, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xb5dcdc), clippingPlanes: clips, clipShadows: true })));
    m.visible = false; onCloth.add(m); return m;
  };
  const COVER_Z = 0.027;
  const rowCover = cover(1.2, 0.24, [clipLo]), nextCover = cover(0.535, 0.56, [clipHi, clipR]);
  function placeCovers() {
    rowCover.visible = lv.row > 0.001; rowCover.position.set(0.2, -0.28 - (1 - ease(lv.row)) * 0.27, COVER_Z);
    nextCover.visible = lv.next > 0.001; nextCover.position.set(0.5325 + (1 - ease(lv.next)) * 0.58, 0.12, COVER_Z + 0.0005);
    for (const [m, v] of [[rowCover, lv.row], [nextCover, lv.next]]) { if (v > 0.001 && v < 0.999) transit.add(m); else transit.delete(m); }
  }
  function setLevel(name, now = false) {
    if (!['one', 'two', 'day'].includes(name) || solo) return false;
    st.level = name; lv.rowTo = name === 'day' ? 0 : 1; lv.nextTo = name === 'one' ? 1 : 0;
    if (now) { lv.row = lv.rowTo; lv.next = lv.nextTo; placeCovers(); }
    return true;
  }

  // ── 일과가 바뀔 때: 「바뀌어요」 표(두 쪽을 가리키는 천 조각)가 얹히고, 옛 카드가 아래로 빠지고 새 카드가 위에서 내려와 꽂힌다
  const mark = (() => {
    const s = new THREE.Shape(); [[-0.5, 0], [-0.2, 0.27], [-0.2, 0.105], [0.2, 0.105], [0.2, 0.27], [0.5, 0], [0.2, -0.27], [0.2, -0.105], [-0.2, -0.105], [-0.2, -0.27]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.022, bevelOffset: -0.022, bevelSegments: 4 }); g.translate(0, 0, 0.012); fitUV(g, 1, 0.54);
    const map = T.markCloth.map.clone(), nm = T.markCloth.normal.clone(); for (const t of [map, nm]) { t.repeat.set(5, 2.7); t.needsUpdate = true; }
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, normalMap: nm, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 1, transparent: true, opacity: 0 }));
    m.visible = false; m.receiveShadow = true; onCloth.add(m); return m;
  })();
  async function change(i, key) {
    i = Number(i); const old = cards[i], info = all.find((c) => c.key === key);
    if (!old || !info || st.busy || rest.to || old.place !== 'board' || i < st.index || old.key === key) return false;
    st.busy = true;
    const img = await loadImage(base + info.img); if (!img) { st.busy = false; return false; }
    const rel = i - st.index, p = slot(rel), hidden = (rel >= 2 && lv.rowTo) || (rel === 1 && lv.nextTo);
    const nc = makeCard({ key, name: info.name, img }, rel, onCloth); nc.i = i; if (S.words) { drawFace(nc.cv, img, info.name); nc.map.needsUpdate = true; }
    cards[i] = nc; if (glow2.card === old) { glow2.card = null; halo2.removeFromParent(); }
    // 덮개 아래에 있는 카드는 보이지 않으니 조용히 바꾼다
    if (hidden) { old.g.removeFromParent(); put(nc); st.busy = false; return true; }
    const P = S.pace, tOn = 1.5 * P, hold = 2.4 * P, tOut = 1.8 * P, tIn = 1.8 * P, tOff = 1.3 * P, top = REST_Z + CARD_T * p.s, fly = p.s > 0.5 ? 0.017 : 0.0215;
    const yOut = -IN - p.s * 0.375 - 0.03, yIn = IN + p.s * 0.375 + 0.03;
    nc.pose.y = yIn; nc.pose.z = fly; put(nc); nc.g.visible = false; transit.add(old.g); transit.add(nc.g);
    mark.scale.setScalar(p.s * 0.5); mark.position.set(p.x, p.y, top + 0.07); mark.visible = true; mark.castShadow = true;
    tw(0, tOn, (k) => { mark.material.opacity = Math.min(1, k * 1.6); mark.position.z = lerp(top + 0.07, top + 0.002, k); });
    const t1 = tOn + hold;
    tw(t1, 0.6 * P, (k) => { mark.position.z = top + 0.002 + 0.035 * k; });                    // 표가 살짝 들리고
    tw(t1 + 0.35 * P, tOut, (k, raw) => { old.pose.z = lerp(REST_Z, fly, ease(clamp01(raw / 0.15))); old.pose.y = lerp(p.y, yOut, ease(clamp01((raw - 0.08) / 0.92))); put(old); }, () => { old.g.removeFromParent(); transit.delete(old.g); });
    const t2 = t1 + 0.35 * P + tOut * 0.7;
    tw(t2, tIn, (k, raw) => { nc.g.visible = true; nc.pose.y = lerp(yIn, p.y, ease(clamp01(raw / 0.9))); nc.pose.z = lerp(fly, REST_Z, ease(clamp01((raw - 0.85) / 0.15))); put(nc); }, () => transit.delete(nc.g));
    tw(t2 + tIn, 0.6 * P, (k) => { mark.position.z = top + 0.037 - 0.035 * k; });               // 새 카드 위에 내려앉았다가
    tw(t2 + tIn + 1.2 * P, tOff, (k) => { mark.material.opacity = 1 - k; mark.position.z = top + 0.002 + 0.07 * k; }, () => { mark.visible = false; mark.castShadow = false; st.busy = false; });   // 걷힌다
    return true;
  }

  // ── 마지막 카드: 주머니 둘레가 은은하게 밝아지고(조용한 표시), 표현이 그림만이 아니면 한 줄이 붙는다
  const pocketGlow = new THREE.Mesh(halo.geometry, halo.material.clone()); pocketGlow.position.set(POCKET.x, POCKET.top - POCKET.h / 2 + 0.004, 0.0018); pocketGlow.scale.set(0.3, 0.325, 1); pocketGlow.visible = false; onCloth.add(pocketGlow); noAO.push(pocketGlow);
  const endTag = (() => { const w = 0.5, h = 0.075, g = new THREE.ExtrudeGeometry(roundRect(w, h, 0.012), { depth: 0.0012, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelOffset: -0.0008, bevelSegments: 2, curveSegments: 6 }); fitUV(g, w, h);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: drawTag(T, '오늘 할 일을 다 했어요.', 800), roughness: 1, transparent: true, opacity: 0 })); m.position.set(-0.12, 0.02, 0.001); m.receiveShadow = true; m.visible = false; onCloth.add(m); return m; })();
  const fin = { v: 0, to: 0 };
  function finale() { view.to = 1; fin.to = 1; if (opt.onPraise) opt.onPraise(S.praise); }

  // ── 조각으로 이어지기: 「지금」 카드가 떠올라 커지며 화면을 채운다. 그 뒤의 이동은 바깥(main)이 맡는다
  const PIECES = ['store', 'landscape', 'study', 'garden', 'clinic', 'crossing', 'haircut', 'bus', 'subway'];
  function enter() {
    const c = now(); if (!c || st.busy || rest.to) return false;
    st.busy = true; st.entering = c.key; glow.to = 0; glow2.to = 0; clipLo.constant = clipHi.constant = 99;
    const P = S.pace, from = { ...c.pose }, tan = Math.tan((camera.fov * Math.PI) / 360);
    const ph = S.words ? 0.581 : 0.697, up = S.words ? 0.067 : 0;                                         // 카드 안의 그림 칸(낱말 띠가 있으면 위쪽으로 치우쳐 있다)
    const D = Math.min((from.s * 0.947) / (2 * tan * camera.aspect), (from.s * ph) / (2 * tan)) * 0.97;   // 이만큼 가까이 오면 그림이 화면을 덮는다
    const to = { x: camera.position.x, y: camera.position.y - up * from.s, z: camera.position.z - D - Z0 - CARD_T * from.s };
    tw(0, 0.5 * P, (k) => { c.pose.z = lerp(from.z, 0.06, k); put(c); });
    tw(0.5 * P, 1.9 * P, (k) => { c.pose.x = lerp(from.x, to.x, k); c.pose.y = lerp(from.y, to.y, k); c.pose.z = lerp(0.06, to.z, k * k); c.body.castShadow = c.pose.z < 0.35; put(c); }, () => { if (opt.onEnter) opt.onEnter(c.key, st.index); });
    return true;
  }

  // ── 쉬기
  const rest = { v: 0, to: 0 };
  function setRest(on = !rest.to) { rest.to = on ? 1 : 0; st.resting = !!on; return st.resting; }

  // ── 돌아왔을 때: 지금이 몇 번째인지에서 시작한다(앞의 카드는 이미 주머니에 들어 있다)
  function jump(at, flipped) {
    at = Math.max(0, Math.min(N, at | 0)); if (!at) return;
    cards.forEach((c, i) => {
      if (i < at) { c.place = 'pocket'; c.order = i; Object.assign(c.pose, { x: POCKET.x, y: restY(i), z: inZ(i, at), s: ROW.s, ry: flipped ? -Math.PI : 0, rz: 0 }); }
      else Object.assign(c.pose, slot(i - at));
      put(c);
    });
    st.index = st.pocketed = st.fill = at; st.done = at >= N; pocket.build(at);
  }
  const later = (sec, fn) => tw(sec, 0.01, () => {}, fn);

  function tick(dt, real = dt) {
    for (let i = 0; i < tweens.length; i++) {
      const a = tweens[i]; a.t += dt; if (a.t < 0) continue;
      const raw = Math.min(1, a.t / a.dur); a.fn(ease(raw), raw);
      if (raw >= 1) { tweens.splice(i--, 1); if (a.done) a.done(); }
    }
    // 빛이 아주 천천히 움직인다(움직임이 낮으면 멈춘다)
    if (S.drift > 0) { lt += dt * S.drift; aimLight(); }
    // 글자 표
    const tagTo = S.express > 0 ? 1 : 0;
    tags.forEach((m, i) => { const on = tagTo && (i === 0 ? st.index < N : st.index + 1 < N) ? 1 : 0; const o = m.material.opacity, v = o + Math.sign(on - o) * Math.min(Math.abs(on - o), dt / 0.6); m.material.opacity = v; m.visible = v > 0.002; });
    // 가장자리 빛
    if (glow.hold > 0) { glow.hold -= dt; if (glow.hold <= 0) glow.to = 0; }
    glow.v += Math.sign(glow.to - glow.v) * Math.min(Math.abs(glow.to - glow.v), dt / (glow.to ? 0.7 : 1.1));
    const c = now();
    if (c && glow.v > 0.002) { halo.visible = true; halo.position.set(c.pose.x, c.pose.y, 0.0022); halo.scale.setScalar(c.pose.s); halo.material.opacity = 0.5 * ease(glow.v); } else halo.visible = false;
    if (flash.v > 0) { flash.v = Math.max(0, flash.v - dt / 0.8); const f = flash.card, on = flash.v > 0.002 && f && f.place === 'board'; halo3.visible = !!on; if (on) { halo3.position.set(f.pose.x, f.pose.y, 0.0024); halo3.scale.setScalar(f.pose.s); halo3.material.opacity = 0.85 * flash.v; } }
    // 보는 층의 덮개
    { const sp = dt / (2.0 * S.pace); if (lv.row !== lv.rowTo || lv.next !== lv.nextTo) { lv.row += Math.sign(lv.rowTo - lv.row) * Math.min(Math.abs(lv.rowTo - lv.row), sp); lv.next += Math.sign(lv.nextTo - lv.next) * Math.min(Math.abs(lv.nextTo - lv.next), sp); placeCovers(); } }
    // 마지막: 다가가기, 주머니 둘레의 빛, 한 줄
    if (view.v !== view.to) { view.v += Math.sign(view.to - view.v) * Math.min(Math.abs(view.to - view.v), dt / (3.4 * S.pace)); placeCamera(); }
    fin.v += Math.sign(fin.to - fin.v) * Math.min(Math.abs(fin.to - fin.v), dt / 2.2);
    pocketGlow.visible = fin.v > 0.002; pocketGlow.material.opacity = 0.6 * ease(fin.v);
    { const on = S.express > 0 ? fin.v : 0; endTag.material.opacity = ease(on); endTag.visible = on > 0.002; }
    // 쉬기
    if (rest.v !== rest.to) rest.v += Math.sign(rest.to - rest.v) * Math.min(Math.abs(rest.to - rest.v), dt / 1.6);
    { const k = ease(rest.v); for (const b of blurs) { b.enabled = k > 0.001; b.uniforms.r.value = k * 34 * (H / 768); b.uniforms.k.value = k * 0.16; } }
    // 기다리기 그릇(시간은 멈춘 화면에서도 흐르도록 실제로 지난 시간을 쓴다)
    wait.tick(real, S);
    wait.group.position.y = SHELF_TOP + (wait.group.userData.lift || 0) * SHELF.k; wait.group.scale.setScalar(SHELF.k * (wait.group.userData.grow || 1));
    lamp.intensity = wait.near * 0.09 * SHELF.k * SHELF.k;
    const tc = after || (st.busy ? null : cards[st.index + 1]) || null;
    if (glow2.to && tc && tc !== glow2.card) { glow2.card = tc; tc.g.add(halo2); }
    glow2.v += Math.sign(glow2.to - glow2.v) * Math.min(Math.abs(glow2.to - glow2.v), dt / (glow2.to ? 1.4 : 0.8));
    halo2.visible = glow2.v > 0.002 && !!glow2.card; halo2.material.opacity = (after ? 0.85 : 0.55) * ease(glow2.v);
  }
  function render() { composer.render(); }

  resize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  if (!solo) { setLevel(opt.level || 'day', true); jump(opt.at, opt.flipped); }

  // 느리면 한 단계 내린다
  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName];
    sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    const w = W, h = H; W = 0; resize(opt.width || w, opt.height || h, opt.dpr || 1); return true;
  }

  return {
    scene, camera, renderer, tick, render, next, hint, tap, press, pick, all, textures: T, applySense, lower, cards, pocket, after,
    // 보는 층 · 일과 바뀜 · 조각으로 들어가기 · 쉬기 · 조금 뒤에 하기
    setLevel, change, enter, rest: setRest, later, pieces: PIECES,
    // 기다리기: start(ms) · pause() · resume() · more(ms) · stop() · state { on, left, total, done, paused }
    wait: { start: (ms) => { glow2.to = 0; return wait.start(ms); }, pause: wait.pause, resume: wait.resume, more: wait.more, stop: () => { glow2.to = 0; return wait.stop(); }, state: wait.state, get near() { return wait.near; }, get bloom() { return wait.bloom; } },
    state: st, get quality() { return qName; },
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
