// 햇살 미용실 장면. 블렌더로 만든 가게(assets/salon.glb)와 편의점의 사람 모델(../store/assets/people.glb)을 띄우고 빛 · 거울 · 사람(걷기 · 앉기 · 손) · 도구 · 머리카락 · 카메라를 맡는다.
// 차례(여덟 단계)는 flow.js 가 이 장면이 내놓은 것들로 엮는다.
// 좌표: 블렌더(X 오른쪽 · Y 안쪽 · Z 위)를 three(X · Y 위 · −Z 안쪽)로 옮겨 쓴다. B(x, y, z) 가 그 일을 한다.
// 그리는 방식(덧칠 차례 · 그리는 수준 · 연출 설정 읽기)은 편의점 scene.js 와 같게 맞췄다.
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
import { makeNav, spotsOf } from './route.js?v=1';

const B = (x, y, z) => new THREE.Vector3(x, z, -y);
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const QUALITY = {
  high: { px: 1.5, shadow: 2048, ao: true, bloom: true, dof: true, smaa: true, mirror: 1 },
  mid: { px: 1.0, shadow: 1024, ao: true, bloom: true, dof: false, smaa: true, mirror: 0.75 },
  low: { px: 0.8, shadow: 1024, ao: false, bloom: false, dof: false, smaa: false, mirror: 0.5 },
};

export async function createScene(canvas, opt = {}) {
  const base = opt.base || './assets/', peopleUrl = opt.people || '../store/assets/people.glb';
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 120);

  const loader = new GLTFLoader();
  const [gltf, data, people] = await Promise.all([
    loader.loadAsync(base + 'salon.glb?v=2'),
    fetch(base + 'salon.json?v=2').then((r) => r.json()),
    loader.loadAsync(peopleUrl).catch(() => null),
  ]);
  const SP = data.spots;
  const tex = makeTextures(renderer);

  // ── 하늘(창밖)
  scene.background = new THREE.Color(0xbcd8f0);

  // ── 재질 손보기
  const root = gltf.scene; scene.add(root);
  const mats = new Map();
  root.traverse((o) => { if (o.isMesh) mats.set(o.material.name, o.material); });
  const M = (n) => mats.get(n);
  const setMap = (n, t, rep, tint = 0xffffff) => { const m = M(n); if (!m) return; m.map = t.map || null; m.normalMap = t.normal || null; m.roughnessMap = t.rough || null; if (t.rough) m.roughness = 1; m.color.set(tint); m.needsUpdate = true; [t.map, t.normal, t.rough].forEach((x) => { if (x) x.repeat.set(rep, rep); }); };
  setMap('floor', tex.wood, 1 / 1.2); M('floor').envMapIntensity = 1.2;
  { const m = M('wood'); m.map = tex.wood.map; m.normalMap = tex.wood.normal; m.color.set(0xffffff); } { const m = M('wood_dark'); m.map = tex.wood.map; m.normalMap = tex.wood.normal; m.color.set(0x9a7658); }
  setMap('ceiling', tex.ceil, 1 / 1.2); setMap('sidewalk', tex.paver, 1 / 1.6); setMap('asphalt', tex.asphalt, 1 / 3);
  for (const n of ['bldg', 'bldg_b']) { const m = M(n); m.emissive = m.color.clone(); m.emissiveIntensity = 0.28; }
  M('shop_glow').emissiveIntensity = 0.3; M('shop_door').emissiveIntensity = 0.25;
  for (const n of ['wall', 'wall_accent', 'bldg']) { const m = M(n); if (m) { m.normalMap = tex.plaster; m.normalScale.set(0.3, 0.3); } }
  M('glow_warm').emissiveIntensity = 2.2; M('led_strip').emissiveIntensity = 1.4;
  { const m = M('glass'); m.transparent = true; m.opacity = 0.12; m.roughness = 0.03; m.metalness = 0; m.envMapIntensity = 0.5; m.depthWrite = false; }
  { const m = M('spray'); m.transparent = true; m.opacity = 0.75; }
  { const m = M('leather'); m.envMapIntensity = 1.3; } { const m = M('win_dark'); m.envMapIntensity = 2; }
  // 가운: 천의 부드러운 윤기
  { const o = M('cape'), m = new THREE.MeshStandardMaterial({ name: 'cape', color: o.color, roughness: 0.7, side: THREE.DoubleSide }); root.traverse((c) => { if (c.isMesh && c.material === o) c.material = m; }); mats.set('cape', m); }
  root.traverse((o) => {
    if (!o.isMesh) return; const n = o.material.name;
    o.receiveShadow = !/glow|led|glass/.test(n); o.castShadow = !/glow|led|glass|ceiling/.test(n);
    if (/leaf/.test(n)) o.material.side = THREE.DoubleSide;
    if (n === 'cape') { o.castShadow = false; o.receiveShadow = false; o.traverse((c) => { if (c.isMesh && c.geometry.index && !c.geometry.userData.flip) { const ix = c.geometry.index; for (let i = 0; i < ix.count; i += 3) { const t = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, t); } const nn = c.geometry.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i)); c.geometry.userData.flip = true; } }); }      // 천의 바깥이 앞면이 되게 뒤집는다(그늘 효과가 천 대신 속의 몸을 보고 얼룩을 그리던 까닭)                 // 얇은 천이 제 그림자로 얼룩지지 않게
  });
  // 길 건너 편의점 간판: 편의점의 간판 그림을 그대로 붙인다
  { const t = await new THREE.TextureLoader().loadAsync(opt.signs || '../store/assets/signs.png').catch(() => null);
    if (t) { t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1, 0.25); t.offset.set(0, 0.75); t.anisotropy = 8;
      const [x, y, z, w, h] = SP.sign, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, color: 0xc8c8c8, transparent: true, alphaTest: 0.4 })); m.position.copy(B(x, y, z)); m.rotation.y = Math.PI; scene.add(m); } }
  const S = { sat: 1, gain: 1, calm: false, pace: 1, live: 1 };
  const extrasList = [];

  // ── 빛: 큰 창으로 드는 낮 빛, 의자 위의 따뜻한 등, 거울 위의 긴 등
  const hemi = new THREE.HemisphereLight(0xe8eefc, 0xb89a78, 0.34); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 3.6);
  sun.position.copy(B(-5.5, -9.0, 9.5)); sun.target.position.copy(B(-0.2, 2.6, 0)); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 34 }); sun.shadow.radius = 4;
  const lamps = [];
  for (const [x, y, z] of SP.lamps) { const p = new THREE.PointLight(0xffdcae, 2.6, 6.5, 1.7); p.position.copy(B(x, y, z - 0.16)); scene.add(p); lamps.push(p); }
  for (const [x, y] of SP.down) { const p = new THREE.PointLight(0xfff0dc, 1.1, 6, 1.7); p.position.copy(B(x, y, SP.room[4] - 0.25)); scene.add(p); lamps.push(p); }
  { const p = new THREE.PointLight(0xffe8c8, 1.5, 4, 1.6); p.position.copy(B(0.6, SP.room[3] - 0.5, 2.3)); scene.add(p); lamps.push(p); }   // 거울 위의 긴 등이 얼굴을 밝힌다

  // ── 사람 다섯: 주인공(kid) · 미용사(clerk, 앞치마를 입은 어른) · 앞 손님(customer) · 보호자(어른을 하나 더 세워 옷과 머리 색을 바꿈) · 본보기 친구(주인공과 같은 모습, 비쳐 보임)
  // 걸음과 숨쉬기는 모델의 것이고, 앉기 · 인사 · 손 뻗기는 여기서 뼈를 덧돌린다. 걷는 길은 route.js 가 물건을 돌아가게 잡는다
  const UP = new THREE.Vector3(0, 1, 0), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const nav = makeNav(SP), SPOT = spotsOf(SP);
  const boneOf = (rootO, n) => { const re = new RegExp('^' + n.replace('.', '[.]?') + '(_[0-9]+)?$'); let hit = null; rootO.traverse((o) => { if (!hit && o.isBone && re.test(o.name)) hit = o; }); return hit; };
  const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'upperarm.L', 'forearm.L', 'hand.L', 'upperarm.R', 'forearm.R', 'hand.R', 'thigh.L', 'shin.L', 'foot.L', 'thigh.R', 'shin.R', 'foot.R'];
  const wpos = (o, out = V()) => { o.updateWorldMatrix(true, false); return out.setFromMatrixPosition(o.matrixWorld); };
  // 다른 사람의 걸음을 빌려 올 때: 뼈 이름 끝의 번호(_1 · _2)를 그 사람의 것으로 바꾼다
  const borrow = (clip, to) => { const c = clip.clone(); for (const t of c.tracks) t.name = t.name.replace(/^([A-Za-z]+)(_[0-9]+)?\./, (m, n) => n + to + '.'); return c; };
  const SRC = {};
  function makeActor(name, o = {}) {
    const src = SRC[o.from || name] || (SRC[o.from || name] = people.scene.getObjectByName(o.from || name)), obj = o.clone ? SkeletonUtils.clone(src) : src;
    const holder = new THREE.Group(); holder.add(obj); obj.position.set(0, 0, 0); scene.add(holder);
    obj.traverse((c) => { if (!c.isMesh) return; c.castShadow = !o.ghost; c.receiveShadow = !o.ghost; c.frustumCulled = false;
      if (o.ghost || o.tint) { const one = (m) => { const g = m.clone(); g.name = m.name; if (o.ghost) { g.transparent = true; g.opacity = 0; g.depthWrite = false; } const t = o.tint && o.tint[m.name.replace(/^[a-z]+_/, '')]; if (t) g.color.set(t); return g; }; c.material = Array.isArray(c.material) ? c.material.map(one) : one(c.material); if (o.ghost) c.renderOrder = /hair/.test(Array.isArray(c.material) ? c.material.map((m) => m.name).join(' ') : c.material.name) ? 5 : 4; }      // 비쳐 보이는 친구: 머리카락을 머리보다 나중에 그린다
      if (o.hide && o.hide.test(c.material.name)) c.visible = false; });
    const mixer = new THREE.AnimationMixer(obj), clips = {}, kind = o.from || name; let sfx = ''; obj.traverse((c) => { if (c.isBone && /^hips/.test(c.name)) sfx = c.name.slice(4); });
    for (const c of people.animations) { const [who, what] = c.name.split('_'); if (who === kind) clips[what] = mixer.clipAction(c); }
    if (!clips.walk) { const w = people.animations.find((c) => c.name === 'customer_walk'); if (w) clips.walk = mixer.clipAction(borrow(w, sfx)); }
    const a = { name, holder, root: obj, mixer, clips, now: null, x: 0, y: 0, yaw: 0, want: null, path: null, seg: 0, end: null, endYaw: null, bones: {}, ghost: !!o.ghost, opacity: o.ghost ? 0 : 1, speed: o.speed || 1,
      seat: null, sitK: 0, sitWant: 0, sitEnd: null, thighY: 0.585,
      G: { bow: 0, nod: 0, wave: 0, lean: 0, R: 0, TR: V(), L: 0, TL: V(), lap: 1, look: 0, lookAt: V() } };
    for (const n of BONES) a.bones[n] = boneOf(obj, n);
    return a;
  }
  const kid = makeActor('kid', { speed: 0.82, hide: /^kid_(bag|bagtrim|badgebg|badge)$/ });      // 미용실에서는 가방을 벗어 두었다(가방 조각만 그리지 않는다)
  const sty = makeActor('clerk');
  const cust = makeActor('customer');
  const guard = makeActor('guard', { from: 'clerk', clone: true, hide: /^clerk_apron/, tint: { top: 0xd8937c, hair: 0x4a3328, bottom: 0x4d5a6b } });
  const friend = makeActor('friend', { from: 'kid', clone: true, ghost: true, speed: 0.82, hide: /^kid_(bag|bagtrim|badgebg|badge)$/ }); friend.holder.visible = false;
  const actors = { kid, sty, cust, guard, friend }, ALL = [kid, sty, cust, guard, friend];
  const play = (a, clip, fade = 0.3) => { if (!a.clips[clip] || a.now === clip) return; const next = a.clips[clip]; next.reset().play(); if (a.now) a.clips[a.now].crossFadeTo(next, fade, false); a.now = clip; };
  for (const a of ALL) { play(a, 'idle', 0); a.mixer.setTime(a === sty ? 1.3 : a === guard ? 0.6 : 0); a.holder.updateMatrixWorld(true); a.thighY = wpos(a.bones['thigh.L']).y; a.headY = wpos(a.bones.head).y; }
  const turnTo = (a, b, k) => { const d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * Math.min(1, k); };
  const fwdOf = (a) => V(Math.sin(a.yaw), 0, Math.cos(a.yaw));
  const yawTo = (x0, y0, x1, y1) => Math.atan2(x1 - x0, -(y1 - y0));
  function place(a, x, y, yaw) { a.x = x; a.y = y; if (yaw != null) { a.yaw = yaw; a.want = null; } a.path = null; a.end = null; a.seat = null; a.sitK = a.sitWant = 0; a.holder.position.copy(B(x, y, 0)); a.holder.rotation.y = a.yaw; play(a, 'idle', 0.2); }
  // 걸어가기: 물건을 돌아가는 길로. 다 가면 face 로 돌아서고 end 를 부른다. 길이 없으면 false
  function walkTo(a, x, y, face = null, end = null) {
    const from = nav.nearest(a.x, a.y, 1.5), to = nav.nearest(x, y); if (!from || !to) return false;
    const pts = nav.path(from, to); if (!pts) return false;
    if (Math.hypot(to[0] - a.x, to[1] - a.y) < 0.04) { a.path = null; if (face != null) a.want = face; play(a, 'idle', 0.3); end && end(); return true; }
    a.path = pts; a.seg = 0; a.end = end; a.endYaw = face; play(a, 'walk', 0.25); return true;
  }
  function moveTick(a, dt) {
    if (a.path) { let d = a.speed * S.pace * dt; st.moved += a === kid ? d : 0;
      while (d > 0 && a.path) { const [tx, ty] = a.path[a.seg], dx = tx - a.x, dy = ty - a.y, L = Math.hypot(dx, dy);
        if (L <= d) { a.x = tx; a.y = ty; d -= L; if (++a.seg >= a.path.length) { a.path = null; play(a, 'idle', 0.35); if (a.endYaw != null) a.want = a.endYaw; const e = a.end; a.end = null; e && e(); } }
        else { a.x += dx / L * d; a.y += dy / L * d; a.want = Math.atan2(dx, -dy); d = 0; } } }
    if (a.want != null) a.yaw = turnTo(a.yaw, a.want, dt * 4.5 * S.pace);
  }
  // 앉기와 일어나기: 앉을 곳을 등지고 서서, 몸을 앞으로 조금 숙이며 뒤로 내려앉는다. 일어날 때는 거꾸로
  //   seat = { x, y, top(앉는 곳 높이), yaw(앉아서 보는 쪽), hump(올라앉는 의자면 넘는 높이), chair(주인공의 미용 의자면 참) }
  function sit(a, seat, end) { a.seat = seat; a.sitWant = 1; a.sitEnd = end || null; a.want = seat.yaw; a.path = null; play(a, 'idle', 0.3); }
  function rise(a, end) { if (!a.seat) { end && end(); return; } a.sitWant = 0; a.sitEnd = end || null; }
  function seatNow(a, seat, stand) { a.seat = seat; a.sitK = a.sitWant = 1; a.x = stand[0]; a.y = stand[1]; a.yaw = seat.yaw; a.want = null; a.path = null; play(a, 'idle', 0); }
  const chair = { rot: 0, lift: 0 };      // rot: 0 거울 쪽 → 1 옆(올라앉는 쪽) · lift: 0 → 1 올라감
  const LIFT = 0.08, CH = SP.chair, chairYaw = () => -Math.PI / 2 * ease(chair.rot);
  function sitTick(a, dt) {
    const s = a.seat; if (!s) { a.holder.position.set(a.x, 0, -a.y); a.holder.rotation.y = a.yaw; return 0; }
    const d = a.sitWant - a.sitK; if (Math.abs(d) > 1e-6) { a.sitK += Math.sign(d) * Math.min(Math.abs(d), dt * 0.62 * S.pace); if (Math.abs(a.sitWant - a.sitK) <= 1e-6) { a.sitK = a.sitWant; const e = a.sitEnd; a.sitEnd = null; if (a.sitWant === 0) a.seat = null; e && e(); } }
    const k = ease(a.sitK), h = (s.top + 0.07 - a.thighY) * k + (s.hump || 0) * Math.sin(Math.PI * k) + (s.chair ? LIFT * ease(chair.lift) * k : 0);
    a.holder.position.copy(B(a.x + (s.x - a.x) * k, a.y + (s.y - a.y) * k, h));
    if (s.chair && a.sitK >= 1) a.yaw = Math.PI + chairYaw();
    a.holder.rotation.y = a.yaw; return k;
  }
  // 뼈 하나를 돌려, 그 뼈에서 다음 뼈로 가는 쪽이 dir(세계 좌표)을 보게 한다
  const pb = V(), pc = V(), dq = new THREE.Quaternion(), wq = new THREE.Quaternion(), pq = new THREE.Quaternion();
  function aim(b, ch, dir, w) {
    if (!b || !ch || w <= 0.002) return; b.updateWorldMatrix(true, true);
    pb.setFromMatrixPosition(b.matrixWorld); pc.setFromMatrixPosition(ch.matrixWorld); pc.sub(pb).normalize();
    dq.setFromUnitVectors(pc, dir); b.getWorldQuaternion(wq).premultiply(dq); b.parent.getWorldQuaternion(pq).invert().multiply(wq); b.quaternion.slerp(pq, Math.min(1, w)); b.updateWorldMatrix(false, true);
  }
  const tmpA = V(), tmpB = V();
  function pose(a, k, t) {
    const g = a.G, bn = a.bones; a.holder.updateMatrixWorld(true);
    const f = fwdOf(a), right = V().crossVectors(f, UP);
    if (k > 0.002) {                                       // 앉은 다리: 넓적다리는 앞으로, 정강이는 아래로
      for (const s of ['L', 'R']) { const sd = s === 'L' ? -1 : 1;
        aim(bn['thigh.' + s], bn['shin.' + s], V().copy(f).addScaledVector(UP, -0.06).addScaledVector(right, 0.07 * sd).normalize(), k);
        aim(bn['shin.' + s], bn['foot.' + s], V(0, -1, 0).addScaledVector(f, 0.08).normalize(), k);
        if (g.lap > 0.002 && !(s === 'R' ? g.R > 0.5 : g.L > 0.5)) {     // 손은 무릎 위에
          aim(bn['upperarm.' + s], bn['forearm.' + s], V(0, -1, 0).addScaledVector(f, 0.28).addScaledVector(right, 0.12 * sd).normalize(), k * g.lap);
          aim(bn['forearm.' + s], bn['hand.' + s], V().copy(f).addScaledVector(UP, -0.5).addScaledVector(right, -0.22 * sd).normalize(), k * g.lap); }
      }
    }
    const lean = g.lean + g.bow * 0.42 + (a.seat ? Math.sin(Math.PI * k) * 0.5 : 0);      // 앉고 일어나는 사이에는 몸이 앞으로 숙여진다
    if (lean > 0.002) aim(bn.spine, bn.chest, V().copy(UP).multiplyScalar(Math.cos(lean)).addScaledVector(f, Math.sin(lean)).normalize(), 1);
    const nod = g.nod + g.bow * 0.5;
    if (nod > 0.002) aim(bn.neck, bn.head, V().copy(UP).multiplyScalar(Math.cos(nod)).addScaledVector(f, Math.sin(nod)).normalize(), 1);
    if (g.look > 0.002) { const hp = wpos(bn.head, tmpA), d = tmpB.copy(g.lookAt).sub(hp); d.y = Math.max(-0.5, Math.min(0.2, d.y)) * 0.6; d.normalize(); const side = d.dot(right), fw = Math.max(0.2, d.dot(f));      // 고개를 그쪽으로 조금 돌린다
      aim(bn.neck, bn.head, V().copy(UP).addScaledVector(f, -d.y * 0.6).addScaledVector(right, 0).normalize(), g.look * 0.6); if (bn.head) bn.head.rotateY(-Math.atan2(side, fw) * 0.55 * g.look); }
    if (g.wave > 0.002) { const ua = bn['upperarm.R'], fa = bn['forearm.R'], ha = bn['hand.R'], sw = Math.sin(t * 6) * 0.35;      // 손 흔들기
      aim(ua, fa, V().copy(right).addScaledVector(UP, 0.25).addScaledVector(f, 0.3).normalize(), g.wave); aim(fa, ha, V().copy(UP).addScaledVector(right, sw).addScaledVector(f, 0.15).normalize(), g.wave); }
    for (const [s, w, T] of [['R', g.R, g.TR], ['L', g.L, g.TL]]) {      // 손을 한 곳으로 가져간다(팔꿈치는 아래로 처지게)
      if (w <= 0.002) continue; const ua = bn['upperarm.' + s], fa = bn['forearm.' + s], ha = bn['hand.' + s], sp = wpos(ua, tmpA);
      aim(ua, fa, tmpB.copy(T).sub(sp).normalize().addScaledVector(UP, -0.7).normalize(), w); aim(fa, ha, tmpB.copy(T).sub(wpos(fa, tmpA)).normalize(), w);
    }
  }
  const hand = (a, s = 'R', out = V()) => wpos(a.bones['hand.' + s], out);
  const headOf = (a, out = V()) => wpos(a.bones.head, out).add(tmpB.set(0, 0.09, 0));
  function setGhost(k) { friend.opacity = k; friend.holder.visible = k > 0.01; friend.root.traverse((c) => { if (c.isMesh) (Array.isArray(c.material) ? c.material : [c.material]).forEach((m) => { m.opacity = k * 0.5; }); }); }

  // ── 따로 움직이는 것: 주인공의 의자(돌고 오르내린다) · 가운 · 문짝 · 표시등 · 도구 여섯
  const O = (n) => root.getObjectByName(n);
  const pivot = (obj, c) => { const g = new THREE.Group(); g.position.copy(c); obj.parent.add(g); g.add(obj); obj.position.copy(c).negate(); return g; };
  const chairP = pivot(O('chair_kid'), B(CH[0], CH[1], 0)), capeP = pivot(O('cape'), B(CH[0], CH[1], 0)), capeMat = M('cape'), bandMat = M('cape_band');
  const cape = { on: 0, up: 0 };            // on: 보이는 정도 · up: 1 이면 어깨 위로 들려 있다(두르기 전에 펼쳐 보인다)
  const doorP = pivot(O('door'), B(SP.door.hinge[0], SP.door.hinge[1], 0)), door = { k: 0, want: 0, auto: true };
  const poleP = pivot(O('pole'), B(SP.pole[0], SP.pole[1], 0));
  const tools = {};
  { const sc = new THREE.Group(); sc.position.copy(B(...SP.tool.scissors)); root.add(sc); const c = sc.position;
    const a = O('tool_scissors_a'), b = O('tool_scissors_b'); sc.add(a, b); a.position.copy(c).negate(); b.position.copy(c).negate();
    const ga = new THREE.Group(), gb = new THREE.Group(); sc.add(ga, gb); ga.add(a); gb.add(b);
    tools.scissors = { o: sc, blades: [ga, gb], home: c.clone(), at: 'home', open: 0 };
    for (const n of ['spray', 'comb', 'clipper', 'dryer', 'brush']) { const p = pivot(O('tool_' + n), B(...SP.tool[n])); tools[n] = { o: p, home: p.position.clone(), at: 'home' }; } }
  // 손에 든 도구의 놓임새: 받침 위에서는 눕혀 있고(날이 거울 쪽), 들면 세운다
  const HOLD = { spray: [0, 0.6, 0], scissors: [1.35, 0.5, 0.2], comb: [1.4, 0.4, 0.3], clipper: [1.3, 0.3, 0], dryer: [0.6, 0, 0], brush: [1.2, 0.3, 0] }, eul = new THREE.Euler(), holdQ = new THREE.Quaternion(), idQ = new THREE.Quaternion();
  const inHand = { R: null, L: null };
  const REACH = { scissors: 0.12, comb: 0.11, clipper: 0.12, brush: 0.1, dryer: 0.1 }, tmpC = new THREE.Vector3();
  function take(n, side = 'R') { const t = tools[n]; if (!t) return; if (inHand[side] && inHand[side] !== n) putHome(inHand[side]); t.at = side; inHand[side] = n; }
  function putHome(n) { const t = tools[n]; if (!t) return; if (t.at === 'R' || t.at === 'L') inHand[t.at] = null; t.at = 'home'; t.o.position.copy(t.home); t.o.quaternion.identity(); if (t.blades) { t.open = 0; t.blades.forEach((g) => g.rotation.set(0, 0, 0)); } }
  function toolTick(t) {
    for (const n in tools) { const tl = tools[n]; if (tl.at !== 'R' && tl.at !== 'L') continue;
      const h = hand(sty, tl.at, tmpA), fa = sty.bones['forearm.' + tl.at]; tmpB.set(0, 1, 0); if (fa) { wpos(fa, tmpB).sub(h).negate().normalize(); }      // 손목에서 손끝 쪽으로: 도구가 손에 가리지 않게 손끝 너머에 든다
      if (n === 'spray') tl.o.position.copy(h).addScaledVector(tmpB, 0.05).add(tmpC.set(0, -0.09, 0)); else tl.o.position.copy(h).addScaledVector(tmpB, REACH[n] || 0.1);
      eul.set(HOLD[n][0], sty.yaw + HOLD[n][1], HOLD[n][2], 'YXZ'); tl.o.quaternion.setFromEuler(eul);
      if (tl.blades) { tl.blades[0].rotation.y = tl.open * 0.32; tl.blades[1].rotation.y = -tl.open * 0.32; } }
    void t;
  }

  // ── 잘려 내려앉는 머리카락 · 분무기의 물안개 · 머리 모양
  const hairMat = (() => { let m = null; kid.root.traverse((c) => { if (c.isMesh && c.material.name === 'kid_hair') m = c.material; }); return m; })();
  const hairU = { uCut: { value: 0 } }, hairCol = hairMat ? hairMat.color.clone() : new THREE.Color(0x2a2220);
  if (hairMat) { hairMat.onBeforeCompile = (sh) => { sh.uniforms.uCut = hairU.uCut; sh.vertexShader = 'uniform float uCut;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed -= normal * uCut * 0.014;'); }; hairMat.needsUpdate = true; }
  const hair = { cut: 0, wet: 0 };
  const NH = 150, clipGeo = new THREE.BoxGeometry(0.022, 0.0016, 0.003), clips3 = new THREE.InstancedMesh(clipGeo, new THREE.MeshStandardMaterial({ color: hairCol, roughness: 0.6 }), NH); clips3.frustumCulled = false; clips3.castShadow = false; clips3.count = 0; scene.add(clips3);
  const CL = [], dummy = new THREE.Object3D(); let rs = 7; const rnd = () => { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
  function snip(n = 3, side = -1) {       // 머리 옆에서 몇 가닥이 떨어진다
    const h = headOf(kid, V());
    for (let i = 0; i < n && CL.length < NH; i++) { const a = rnd() * 6.28, r = 0.07 + rnd() * 0.05; CL.push({ p: V(h.x + side * 0.02 + Math.cos(a) * r, h.y - 0.02 - rnd() * 0.08, h.z + Math.sin(a) * r * 0.8 + 0.03), v: V((rnd() - 0.5) * 0.25, 0.1, (rnd() - 0.5) * 0.25), r: V(rnd() * 6, rnd() * 6, rnd() * 6), ph: rnd() * 6, rest: false, gone: 0 }); }
  }
  function brushOff() { for (const c of CL) if (c.rest === 'cape') { c.rest = false; c.v.set((rnd() - 0.5) * 0.5, 0.2, 0.3 + rnd() * 0.4); c.off = true; } }
  function clearHair() { CL.length = 0; clips3.count = 0; hair.cut = 0; hair.wet = 0; }
  function hairTick(dt, t) {
    const kx = CH[0], kz = -CH[1], capeOn = cape.on > 0.5 && cape.up < 0.3;
    for (const c of CL) { if (c.rest) continue;
      c.v.y -= 2.2 * dt; c.v.y = Math.max(c.v.y, -0.55); c.v.x += Math.sin(t * 5 + c.ph) * 0.6 * dt; c.v.z += Math.cos(t * 4 + c.ph) * 0.6 * dt; c.v.x *= 1 - dt * 1.5; c.v.z *= 1 - dt * 1.5;
      c.p.addScaledVector(c.v, dt); c.r.x += dt * 3; c.r.z += dt * 2;
      const dx = c.p.x - kx, dz = c.p.z - kz, r = Math.hypot(dx, dz), lift = LIFT * ease(chair.lift), capeY = 1.05 + lift - Math.max(0, r - 0.06) * 1.25;
      if (capeOn && !c.off && r < 0.3 && c.p.y <= capeY && capeY > 0.68) { c.p.y = capeY + 0.004; c.rest = 'cape'; c.r.x = 0.2 + (rnd() - 0.5) * 0.6; c.r.z = (rnd() - 0.5) * 0.6; }
      else if (c.p.y <= 0.006) { c.p.y = 0.006; c.rest = 'floor'; c.r.x = 0; c.r.z = 0; } }
    clips3.count = CL.length;
    for (let i = 0; i < CL.length; i++) { const c = CL[i]; dummy.position.copy(c.p); dummy.rotation.set(c.r.x, c.r.y, c.r.z); dummy.updateMatrix(); clips3.setMatrixAt(i, dummy.matrix); }
    if (CL.length) clips3.instanceMatrix.needsUpdate = true;
    hairU.uCut.value += (hair.cut - hairU.uCut.value) * Math.min(1, dt * 2);
    if (hairMat) { const w = 1 - 0.22 * hair.wet; hairMat.color.copy(hairCol).multiplyScalar(w); hairMat.roughness = 0.75 - 0.4 * hair.wet; }
  }
  const mistTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(0.5, 'rgba(235,246,255,0.35)'); r.addColorStop(1, 'rgba(235,246,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const NM = 70, mistPos = new Float32Array(NM * 3), mistGeo = new THREE.BufferGeometry(); mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPos, 3));
  const mistPts = new THREE.Points(mistGeo, new THREE.PointsMaterial({ map: mistTex, size: 0.05, transparent: true, opacity: 0, depthWrite: false, color: 0xf2f8ff, sizeAttenuation: true })); mistPts.frustumCulled = false; mistPts.visible = false; scene.add(mistPts);
  const mist = { on: 0, from: V(), to: V() }, mph = Array.from({ length: NM }, () => [rnd(), (rnd() - 0.5), (rnd() - 0.5), rnd()]);
  function mistTick(dt, t) {
    mistPts.material.opacity += ((mist.on > 0.02 ? 0.5 : 0) - mistPts.material.opacity) * Math.min(1, dt * 5); mistPts.visible = mistPts.material.opacity > 0.01; if (!mistPts.visible) return;
    for (let i = 0; i < NM; i++) { const ph = (mph[i][0] + t * 1.1) % 1, sp = 0.02 + ph * 0.13; mistPos[i * 3] = mist.from.x + (mist.to.x - mist.from.x) * ph + mph[i][1] * sp; mistPos[i * 3 + 1] = mist.from.y + (mist.to.y - mist.from.y) * ph + mph[i][2] * sp - ph * ph * 0.03; mistPos[i * 3 + 2] = mist.from.z + (mist.to.z - mist.from.z) * ph + (mph[i][3] - 0.5) * sp; }
    mistGeo.attributes.position.needsUpdate = true;
  }

  // ── 거울: 거울 건너편에 세운 카메라로 방을 한 번 더 그려 그 그림을 거울 면에 입힌다
  const mir = (() => {
    const [x0, x1, my, z0, z1] = SP.mirror;
    const rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType });
    const tm = new THREE.Matrix4();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.ShaderMaterial({
      uniforms: { map: { value: rt.texture }, tm: { value: tm }, tint: { value: new THREE.Color(0.93, 0.94, 0.93) } },
      vertexShader: 'uniform mat4 tm; varying vec4 vU; varying vec2 vP; void main(){ vP = uv; vU = tm * vec4(position, 1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D map; uniform vec3 tint; varying vec4 vU; varying vec2 vP;
        void main(){ vec3 c = texture2DProj(map, vU).rgb * tint; vec2 e = min(vP, 1.0 - vP); float edge = smoothstep(0.0, 0.012, min(e.x * 0.37, e.y));   // 가장자리의 모따기
          gl_FragColor = vec4(mix(c * 0.72 + 0.05, c, edge), 1.0); }`,
    }));
    mesh.position.copy(B((x0 + x1) / 2, my, (z0 + z1) / 2)); mesh.name = 'mirror'; scene.add(mesh); mesh.updateMatrixWorld();
    const vcam = new THREE.PerspectiveCamera(), n = new THREE.Vector3(0, 0, 1), P = mesh.position.clone();
    const v = new THREE.Vector3(), cp = new THREE.Vector3(), rot = new THREE.Matrix4(), look = new THREE.Vector3(), tg = new THREE.Vector3(), plane = new THREE.Plane(), planes = [plane], none = [];
    function update() {
      cp.setFromMatrixPosition(camera.matrixWorld); v.subVectors(P, cp); if (v.dot(n) > 0) return;
      v.reflect(n).negate().add(P);
      rot.extractRotation(camera.matrixWorld); look.set(0, 0, -1).applyMatrix4(rot).add(cp);
      tg.subVectors(P, look).reflect(n).negate().add(P);
      vcam.position.copy(v); vcam.up.set(0, 1, 0).applyMatrix4(rot).reflect(n); vcam.lookAt(tg);
      vcam.near = camera.near; vcam.far = camera.far; vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(camera.projectionMatrix);
      tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse).multiply(mesh.matrixWorld);
      // 거울 면 뒤쪽(벽 속)은 그리지 않는다
      plane.setFromNormalAndCoplanarPoint(n, P); renderer.clippingPlanes = planes;
      const keep = renderer.getRenderTarget(); mesh.visible = false; extras(false);
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, vcam); renderer.setRenderTarget(keep); renderer.clippingPlanes = none; mesh.visible = true; extras(true);
    }
    return { mesh, rt, update, vcam };
  })();
  let extrasKeep = null;
  const extras = (on) => { if (!on) { if (!extrasKeep) extrasKeep = extrasList.map((o) => o.visible); for (const o of extrasList) o.visible = false; } else if (extrasKeep) { extrasList.forEach((o, i) => { o.visible = extrasKeep[i]; }); extrasKeep = null; } };      // 거울 속과 비치는 그림에는 고리 · 빛 · 발자국을 그리지 않는다

  // ── 주변이 비치는 그림(반사): 방 한가운데에서 한 번 찍어 둔다
  function bakeEnv() {
    const pm = new THREE.PMREMGenerator(renderer), cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
    mir.mesh.visible = false; extras(false);
    const c = new THREE.CubeCamera(0.1, 100, cube); c.position.copy(B(0.0, 3.2, 1.4)); c.update(renderer, scene);
    scene.environment = pm.fromCubemap(cube.texture).texture; scene.environmentIntensity = 0.5;
    mir.mesh.visible = true; extras(true); pm.dispose(); cube.dispose();
  }

  // ── 덧칠: 맞닿는 곳의 그늘, 먼 곳 흐림, 빛 번짐, 색
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) });
  const composer = new EffectComposer(renderer, rt);
  const pass = new RenderPass(scene, camera); composer.addPass(pass);
  let sceneBuffer = null; { const r0 = pass.render.bind(pass); pass.render = (r, w, rd, ...rest) => { sceneBuffer = rd; return r0(r, w, rd, ...rest); }; }
  const gtao = new GTAOPass(scene, camera, 4, 4); gtao.output = GTAOPass.OUTPUT.Default;
  gtao.updateGtaoMaterial({ radius: 0.4, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  const dof = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: 0.1 }, far: { value: 120 }, focus: { value: 5 }, range: { value: 9 }, maxR: { value: 2.0 }, px: { value: new THREE.Vector2(1, 1) } },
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
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.08, 0.3, 1.35); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, gain; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain; gl_FragColor = vec4(g, c.a); }',
  });
  composer.addPass(grade);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  // ── 눌러야 할 곳의 은은한 빛, 바닥의 발자국, 가 볼 곳의 고리(곳을 찾아 누르기에서 걸어 다닐 때)
  const haloTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 8, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,220,120,0.10)'); gr.addColorStop(0.5, 'rgba(255,212,100,0.78)'); gr.addColorStop(0.72, 'rgba(255,218,124,0.35)'); gr.addColorStop(1, 'rgba(255,218,124,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); })();
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false })); halo.renderOrder = 9; scene.add(halo);
  const H = { on: 0, want: 0, at: V(), size: 0.3, pulse: 0 };
  const footTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const g = c.getContext('2d'); g.fillStyle = 'rgba(255,214,110,0.95)'; g.beginPath(); g.ellipse(32, 36, 17, 27, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 78, 12, 13, 0, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })();
  const feet = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.15), new THREE.MeshBasicMaterial({ map: footTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 3; scene.add(m); return m; });
  const FT = { on: 0, want: 0 };
  // 발자국: 지금 선 자리에서 그곳까지, 물건을 돌아가는 길을 따라 놓는다
  function footsTo(x, y) {
    const from = nav.nearest(kid.x, kid.y, 1.5), to = nav.nearest(x, y), pts = from && to ? nav.path(from, to) : null; let n = 0, px = kid.x, py = kid.y, carry = 0.3;
    for (const q of pts || []) { const dx = q[0] - px, dy = q[1] - py, L = Math.hypot(dx, dy), a = Math.atan2(dx, -dy); let d = carry;
      while (d < L && n < feet.length) { const sd = n % 2 ? 1 : -1, m = feet[n++]; m.visible = true; m.position.copy(B(px + dx / L * d + Math.cos(a) * 0.07 * sd, py + dy / L * d + Math.sin(a) * 0.07 * sd, 0.012)); m.rotation.z = -a + Math.PI; d += 0.3; }
      carry = d - L; px = q[0]; py = q[1]; }
    for (let i = n; i < feet.length; i++) feet[i].visible = false; FT.want = 1;
  }
  const rings = [], glow = new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const PLACES = [['door', SP.door.in], ['sofa', SPOT.sofa_kid], ['chair', SPOT.chair_side]];
  for (const [, p] of PLACES) { const d = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.3, 40), glow); d.rotation.x = -Math.PI / 2; d.position.copy(B(p[0], p[1], 0.012)); d.renderOrder = 3; scene.add(d); rings.push(d); }
  const goal = new THREE.Mesh(new THREE.CircleGeometry(0.16, 32), new THREE.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0, toneMapped: false, depthWrite: false })); goal.rotation.x = -Math.PI / 2; goal.renderOrder = 4; scene.add(goal);
  extrasList.push(...rings, goal, halo, ...feet);

  // ── 누르는 곳(안 보이는 덩어리). 이름으로 찾는다. 도구와 가운은 미용사의 손을 따라다닌다
  const HIT = {}, hits = [];
  const hit = (name, c, sz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sz[0], sz[2], sz[1]), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(B(...c)); m.name = name; m.userData.size = sz; scene.add(m); HIT[name] = m; hits.push(m); return m; };
  hit('door', [1.32, -0.05, 1.1], [0.95, 0.2, 2.2]); hit('sofa', [-1.25, 0.62, 0.5], [1.8, 0.66, 0.84]); hit('chair', [CH[0], CH[1], 0.62], [0.72, 0.9, 1.2]);
  hit('stylist', [0, 0, 1], [0.6, 0.5, 1.7]); hit('cape', [0, 0, 1], [0.5, 0.3, 0.3]); hit('tool', [0, 0, 1], [0.3, 0.3, 0.3]); hit('mirror', [(SP.mirror[0] + SP.mirror[1]) / 2, SP.mirror[2], (SP.mirror[3] + SP.mirror[4]) / 2], [SP.mirror[1] - SP.mirror[0], 0.1, SP.mirror[4] - SP.mirror[3]]);
  hit('kid', [0, 0, 0.7], [0.5, 0.5, 1.3]);
  hit('me', [CH[0], SP.mirror[2], 1.25], [0.5, 0.06, 0.5]);      // 거울 속의 나(카메라에서 보이는 자리로 틀마다 옮긴다)
  const floorHit = new THREE.Mesh(new THREE.PlaneGeometry(SP.room[1] - SP.room[0], SP.room[3] + 2.2), new THREE.MeshBasicMaterial({ visible: false })); floorHit.rotation.x = -Math.PI / 2; floorHit.position.copy(B((SP.room[0] + SP.room[1]) / 2, (SP.room[3] - 2.2) / 2, 0.001)); scene.add(floorHit);

  // ── 카메라. 화면 다섯: 가(가게 앞) · 나(들어와서 본 가게 안) · 다(의자 뒤에서 본 거울) · 라(도구를 눈앞에서) · 마(거울 가까이)
  // [x, y, z, 보는 곳 x, y, z, 화각 배수]
  const VIEWS = {
    front: [-0.35, -4.9, 1.6, 1.25, 0.0, 1.1, 0.9],
    room: [2.2, 0.75, 1.95, -0.45, 3.3, 0.7, 1.12],
    end: [-0.4, -5.8, 1.7, 1.45, -0.5, 0.5, 0.9],
    thanks: [2.4, 2.0, 1.6, 0.8, 3.45, 0.95, 1.0],
    waiting: [2.2, 0.75, 1.95, -0.8, 2.6, 0.75, 1.25],
    hello: [1.9, 0.9, 1.8, 0.3, 4.25, 0.95, 0.95],
    sofa: [1.6, 3.0, 1.7, -1.2, 0.75, 0.6, 1.0],
    cape: [1.75, 3.05, 1.62, 0.56, 4.5, 1.1, 0.9],
    seat: [2.3, 2.9, 1.55, 0.95, 4.62, 0.86, 0.9],
    mirror: SP.cam ? [...SP.cam, ...SP.cam_look, SP.cam_zoom || 0.8] : [1.5, 3.25, 1.72, 0.72, 5.96, 1.3, 0.8],
    meet: [1.78, 4.3, 1.47, 0.5, 4.98, 1.2, 0.74],
    done: [1.16, 3.95, 1.5, 0.96, 5.96, 1.3, 0.62],
  };
  const cam = { pos: V(), look: V(), zoom: 1, to: { pos: V(), look: V(), zoom: 1 }, name: 'front', follow: false, yaw: Math.PI };
  function camTo(v, cut = false) {
    const a = typeof v === 'string' ? VIEWS[v] : v; if (!a) return; cam.name = typeof v === 'string' ? v : 'free'; cam.follow = false;
    cam.to.pos.copy(B(a[0], a[1], a[2])); cam.to.look.copy(B(a[3], a[4], a[5])); cam.to.zoom = a[6] || 1;
    if (cut || S.calm) { cam.pos.copy(cam.to.pos); cam.look.copy(cam.to.look); cam.zoom = cam.to.zoom; }
  }
  let W = 0, Hh = 0;
  const baseFov = () => (camera.aspect >= 1.5 ? 50 : camera.aspect >= 1 ? 58 : 72);
  function resize(w, h, dpr = 1) {
    const px = Math.min(dpr, Q.px) * (Q.px < 1 ? Q.px : 1);
    const pw = Math.max(2, Math.round(w * px)), ph = Math.max(2, Math.round(h * px));
    if (pw === W && ph === Hh) return; W = pw; Hh = ph;
    renderer.setPixelRatio(1); renderer.setSize(W, Hh, false); composer.setSize(W, Hh); gtao.setSize(W, Hh);
    mir.rt.setSize(Math.round(W * Q.mirror), Math.round(Hh * Q.mirror));
    camera.aspect = W / Hh; camera.fov = baseFov() * cam.zoom; camera.updateProjectionMatrix();
    dof.uniforms.px.value.set(1 / W, 1 / Hh); dof.uniforms.near.value = camera.near; dof.uniforms.far.value = camera.far;
    gtao.enabled = Q.ao; bloom.enabled = Q.bloom; dof.enabled = Q.dof; smaa.enabled = Q.smaa;
  }

  // ── 연출 설정: 가장 낮을 때는 채도와 움직임만 줄어든다. 형태 · 재질 · 빛은 그대로다
  function applySense(d) {
    S.sat = [0.5, 0.8, 1.0][d.color] ?? 1; S.gain = [0.96, 1.0, 1.04][d.color] ?? 1;
    S.calm = d.motion === 0; S.pace = [0.8, 0.9, 1][d.motion] ?? 1; S.live = [0.35, 0.7, 1][d.motion] ?? 1;
    grade.uniforms.sat.value = S.sat; grade.uniforms.gain.value = S.gain;
  }

  // ── 걸어 다니기(곳을 찾아 누르기에서만): 바닥을 누르면 그곳으로 가고, 화면이 어깨 뒤에서 따라간다
  const roam = { on: false, goalOn: 0 };
  function roamTo(x, y) { if (kid.seat) return false; const to = nav.nearest(x, y); if (!to) return false; if (!walkTo(kid, to[0], to[1])) return false; roam.on = true; cam.follow = true; cam.yaw = kid.yaw; goal.position.copy(B(to[0], to[1], 0.014)); roam.goalOn = 1; return true; }
  function roamLook(a) { if (kid.seat || kid.path) return false; roam.on = true; cam.follow = true; kid.want = (kid.want ?? kid.yaw) + a; cam.yaw = kid.want; return true; }
  function roamOff() { roam.on = false; cam.follow = false; roam.goalOn = 0; }

  const st = { t: 0, moved: 0, first: true };
  const _cp = V(), _cl = V();
  function tick(dt) {
    st.t += dt;
    // 문: 사람이 가까이 오면 열린다(누가 지나가는 동안 열려 있다)
    if (door.auto) { let near = false; for (const a of ALL) if (a.holder.visible && a !== friend && Math.hypot(a.x - 1.32, a.y) < 1.0) near = true; door.want = near ? 1 : 0; }
    door.k += Math.sign(door.want - door.k) * Math.min(Math.abs(door.want - door.k), dt * 1.4 * S.pace); doorP.rotation.y = 1.45 * ease(door.k);
    poleP.rotation.y = S.calm ? 0 : st.t * 1.1 * S.live;
    chairP.rotation.y = capeP.rotation.y = chairYaw(); chairP.position.y = capeP.position.y = LIFT * ease(chair.lift);
    for (const a of ALL) { if (!a.holder.visible) continue; moveTick(a, dt); a.mixer.update(dt * (a.now === 'walk' ? S.pace : S.live)); const k = sitTick(a, dt); pose(a, k, st.t); }
    toolTick(st.t); hairTick(dt, st.t); mistTick(dt, st.t);
    // 가운: 들려 있다가(up) 어깨에 놓인다
    { const o = Math.max(0, Math.min(1, cape.on)), u = ease(cape.up); capeP.visible = o > 0.01; capeMat.transparent = bandMat.transparent = o < 1; capeMat.opacity = bandMat.opacity = o; capeMat.depthWrite = bandMat.depthWrite = o >= 1; capeP.position.y += 0.12 * u + 0.34 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0); capeP.position.x = CH[0] - 0.36 * u; capeP.position.z = -CH[1] + 0.26 * u; capeP.scale.setScalar(1 - 0.14 * u); }
    // 누르는 곳이 따라다닌다
    HIT.stylist.position.copy(B(sty.x, sty.y, 0.9)); HIT.kid.position.copy(kid.holder.position).add(tmpB.set(0, 0.65, 0));
    HIT.cape.position.copy(B(CH[0] - 0.36 * ease(cape.up), CH[1] - 0.26 * ease(cape.up), 1.15 + LIFT * ease(chair.lift) - 0.1 * ease(cape.up)));
    if (inHand.R) HIT.tool.position.copy(tools[inHand.R].o.position);
    { const hd = headOf(kid, tmpA), mz = -SP.mirror[2], iz = 2 * mz - hd.z, k = (mz - cam.to.pos.z) / (iz - cam.to.pos.z); HIT.me.position.set(cam.to.pos.x + (hd.x - cam.to.pos.x) * k, cam.to.pos.y + (hd.y - cam.to.pos.y) * k, mz + 0.02); }
    H.on += (H.want - H.on) * Math.min(1, dt * 1.6); H.pulse = Math.max(0, H.pulse - dt * 0.7);
    halo.material.opacity = Math.min(1, H.on * 0.9 + Math.sin(Math.min(1, H.pulse) * Math.PI) * 0.8); halo.visible = halo.material.opacity > 0.01;
    if (halo.visible) { halo.position.copy(H.at); halo.quaternion.copy(camera.quaternion); halo.scale.setScalar(H.size * (1 + 0.04 * Math.sin(st.t * 1.2))); }
    FT.on += (FT.want - FT.on) * Math.min(1, dt * 1.5); feet.forEach((m) => { m.material.opacity = FT.on * 0.8; }); if (FT.on < 0.01 && FT.want === 0) feet.forEach((m) => { m.visible = false; });
    glow.opacity += ((roam.on ? 0.42 : 0) - glow.opacity) * Math.min(1, dt * 2); roam.goalOn = kid.path && roam.on ? 1 : Math.max(0, roam.goalOn - dt * 2); goal.material.opacity = 0.5 * roam.goalOn;
    // 카메라
    if (cam.follow) {
      if (kid.path) cam.yaw = turnTo(cam.yaw, kid.want ?? kid.yaw, dt * 0.9 * S.pace);
      const fx = Math.sin(cam.yaw), fy = -Math.cos(cam.yaw), [RX0, RX1, , RY1] = SP.room;
      let cx = kid.x - fx * 2.1 + fy * 0.3, cy = kid.y - fy * 2.1 - fx * 0.3; cx = Math.max(RX0 + 0.3, Math.min(RX1 - 0.3, cx)); cy = Math.max(kid.y < 0.2 ? -3.5 : 0.28, Math.min(RY1 - 0.5, cy));
      cam.to.pos.copy(B(cx, cy, 1.66)); cam.to.look.copy(B(kid.x + fx * 1.3, kid.y + fy * 1.3, 1.0)); cam.to.zoom = 1;
    }
    const r = st.first || S.calm ? 1 : Math.min(1, dt * 2.2 * S.pace); st.first = false;
    cam.pos.lerp(cam.to.pos, r); cam.look.lerp(cam.to.look, r); cam.zoom += (cam.to.zoom - cam.zoom) * r;
    const fov = baseFov() * cam.zoom; if (Math.abs(fov - camera.fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const sway = S.calm ? 0 : 0.008 * S.live;
    camera.position.set(cam.pos.x + Math.sin(st.t * 0.31) * sway, cam.pos.y + Math.sin(st.t * 0.23 + 1) * sway * 0.6, cam.pos.z);
    camera.lookAt(cam.look); camera.updateMatrixWorld();
    dof.uniforms.focus.value = 6.5; dof.uniforms.range.value = 8;
  }
  function render() { mir.update(); composer.render(); }

  // 작은 그림 한 장(할 일 카드 · 끝 화면의 단추)
  function snapshot(v, w = 320, h = 240) {
    const keep = [camera.position.clone(), camera.quaternion.clone(), camera.fov, halo.visible]; const a = typeof v === 'string' ? VIEWS[v] : v;
    camera.position.copy(B(a[0], a[1], a[2])); camera.lookAt(B(a[3], a[4], a[5])); camera.fov = baseFov() * (a[6] || 1); halo.visible = false; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    mir.update(); composer.render();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const sw = renderer.domElement.width, sh = renderer.domElement.height, ar = w / h; let cw = sw, ch = sw / ar; if (ch > sh) { ch = sh; cw = sh * ar; }
    g.drawImage(renderer.domElement, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, w, h);
    camera.position.copy(keep[0]); camera.quaternion.copy(keep[1]); camera.fov = keep[2]; halo.visible = keep[3]; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    return c;
  }

  const ray = new THREE.Raycaster();
  const screenOf = (v) => { const p = v.clone().project(camera); return p.z > 1 ? null : [(p.x / 2 + 0.5) * window.innerWidth, (0.5 - p.y / 2) * window.innerHeight]; };
  const solidsNow = (skip = () => false) => { const out = []; scene.traverse((o) => { if (!o.isMesh || hits.includes(o) || o === floorHit || extrasList.includes(o) || o === mir.mesh || o === clips3 || !o.material || o.material.visible === false || (o.material.transparent && o.material.opacity < 0.3) || skip(o)) return; let a = o, ok = true; while (a) { if (!a.visible) { ok = false; break; } a = a.parent; } if (ok) out.push(o); }); return out; };
  const under = (o, top) => { let a = o; while (a) { if (a === top) return true; a = a.parent; } return false; };
  // 잘 보이는 화면 검사: 겨냥할 것(이름)이 화면 가운데에서 얼마나 떨어졌는지 · 얼마나 큰지 · 가리는 것이 있는지
  function sight(name) {
    const m = HIT[name]; if (!m) return null; camera.updateMatrixWorld(true); const c0 = m.position, [sx, sy, sz] = m.userData.size, P = [];
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) for (const dz of [-1, 1]) P.push(V(c0.x + dx * sx / 2, c0.y + dz * sz / 2, c0.z + dy * sy / 2).project(camera));
    const xs = P.map((p) => p.x), ys = P.map((p) => p.y), c = c0.clone().project(camera);
    const own = name === 'stylist' ? sty.holder : name === 'kid' ? kid.holder : name === 'cape' ? capeP : name === 'tool' && inHand.R ? tools[inHand.R].o : name === 'chair' ? chairP : null;
    const solid = solidsNow((o) => (own && under(o, own)) || (name === 'door' && under(o, doorP)) || (name === 'tool' && under(o, sty.holder)) || (name === 'cape' && under(o, kid.holder)) || (name === 'chair' && under(o, capeP)));
    const blocked = [], from = camera.position.clone(), R = Math.max(sx, sy, sz) * 0.6;
    for (const t of [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]]) { const to = V(c0.x + t[0] * sx * 0.3, c0.y + t[1] * sz * 0.3, c0.z), d = to.clone().sub(from), L = d.length(); ray.set(from, d.normalize()); ray.far = Math.max(0.05, L - R);
      const h = ray.intersectObjects(solid, false)[0]; if (h) { let n = h.object; while (n && !n.name) n = n.parent; blocked.push((n && n.name) || '?'); } }
    ray.far = Infinity;
    return { off: Math.abs(c.x) / 2, offY: Math.abs(c.y) / 2, h: Math.min(1, (Math.max(...ys) - Math.min(...ys)) / 2), w: (Math.max(...xs) - Math.min(...xs)) / 2, blocked: [...new Set(blocked)] };
  }
  // 거울 속에 그 사람의 얼굴이 가리지 않고 보이는가: 카메라 → 거울 → 얼굴로 가는 빛길에 다른 것이 없는지, 거울 안에 드는지, 얼마나 큰지
  function mirrorSight(a) {
    camera.updateMatrixWorld(true); const head = headOf(a, V()), mz = -SP.mirror[2], img = V(head.x, head.y, 2 * mz - head.z), from = camera.position.clone();
    const d = img.clone().sub(from), tHit = (mz - from.z) / d.z, on = from.clone().addScaledVector(d, tHit);      // 거울 면에서 꺾이는 자리
    const inX = on.x > SP.mirror[0] + 0.03 && on.x < SP.mirror[1] - 0.03, inZ = on.y > SP.mirror[3] + 0.03 && on.y < SP.mirror[4] - 0.03;
    const p = img.clone().project(camera), top = V(img.x, img.y + 0.1, img.z).project(camera), bot = V(img.x, img.y - 0.12, img.z).project(camera);
    const own = a.holder, solid = solidsNow((o) => under(o, own) || (a === kid && under(o, capeP)) || (a === sty && Object.values(tools).some((t) => under(o, t.o))));
    const blocked = []; const seg = (p0, p1, cut) => { const dd = p1.clone().sub(p0), L = dd.length(); ray.set(p0, dd.normalize()); ray.far = Math.max(0.02, L - cut); const h = ray.intersectObjects(solid, false)[0]; if (h) { let n = h.object; while (n && !n.name) n = n.parent; blocked.push((n && n.name) || '?'); } };
    for (const dy of [0.06, -0.04]) { const o2 = on.clone(); o2.y += dy * tHit; const h2 = head.clone(); h2.y += dy; seg(from, o2, 0.01); seg(o2, h2, 0.1); }
    ray.far = Infinity;
    return { x: +(p.x / 2 + 0.5).toFixed(3), y: +(0.5 - p.y / 2).toFixed(3), h: +((top.y - bot.y) / 2).toFixed(3), inMirror: inX && inZ, blocked: [...new Set(blocked)] };
  }
  const names = (nx, ny) => { ray.setFromCamera(new THREE.Vector2(nx, ny), camera); return ray.intersectObjects(hits, false).map((h) => h.object.name); };
  const floorAt = (nx, ny) => { ray.setFromCamera(new THREE.Vector2(nx, ny), camera); const f = ray.intersectObject(floorHit, false)[0]; return f ? [f.point.x, -f.point.z] : null; };

  camTo('front', true);
  resize(opt.width || 1280, opt.height || 720, opt.dpr || 1);
  { const keepV = ALL.map((a) => a.holder.visible); ALL.forEach((a) => { a.holder.visible = false; }); extras(false); capeP.visible = false; camera.position.copy(cam.pos); camera.lookAt(cam.look); camera.updateMatrixWorld(); bakeEnv(); extras(true); ALL.forEach((a, i) => { a.holder.visible = keepV[i]; }); }
  st.first = true;

  function lower() {
    if (qName === 'low') return false; qName = qName === 'high' ? 'mid' : 'low'; Q = QUALITY[qName];
    sun.shadow.mapSize.set(Q.shadow, Q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    const w = W, h = Hh; W = 0; resize(opt.width || w, opt.height || h, opt.dpr || 1); return true;
  }
  return {
    THREE, B, V, ease, scene, camera, renderer, tick, render, applySense, lower, snapshot, sight, mirrorSight, screenOf, names, floorAt, SP, SPOT, S, st, cam, camTo, VIEWS, nav,
    actors, kid, sty, cust, guard, friend, play, place, walkTo, sit, rise, seatNow, yawTo, hand, headOf, setGhost,
    chair, cape, door, tools, take, putHome, inHand, hair, snip, brushOff, clearHair, mist, HIT, H, FT, footsTo, roam, roamTo, roamLook, roamOff, LIFT, mir,
    get quality() { return qName; },
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
