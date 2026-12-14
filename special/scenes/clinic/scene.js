// 동네 소아과 장면. 블렌더로 만든 병원(assets/clinic.glb)과 편의점의 사람 모델(../store/assets/people.glb)을 띄우고
// 빛 · 사람의 자세(앉기 · 손 뻗기 · 바라보기) · 도구 셋 · 문 · 차례 판 · 카메라를 맡는다. 차례(여덟 단계)는 flow.js.
// 좌표: 블렌더(X 오른쪽 · Y 안쪽 · Z 위)를 three(X · Y 위 · −Z 안쪽)로 옮겨 쓴다. B(x, y, z) 가 그 일을 한다.
// 그리는 방식(덧칠 차례 · 그리는 수준 · 연출 설정 읽기)은 편의점 · 미용실 scene.js 와 같게 맞췄다.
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

const B = (x, y, z = 0) => new THREE.Vector3(x, z, -y);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const UP = V(0, 1, 0);

const QUALITY = {
  high: { px: 1.5, shadow: 2048, ao: true, bloom: true, dof: true, smaa: true },
  mid: { px: 1.0, shadow: 1024, ao: true, bloom: true, dof: false, smaa: true },
  low: { px: 0.8, shadow: 1024, ao: false, bloom: false, dof: false, smaa: false },
};

export async function createScene(canvas, opt = {}) {
  const base = opt.base || './assets/', peopleUrl = opt.people || '../store/assets/people.glb';
  let qName = QUALITY[opt.quality] ? opt.quality : 'high', Q = QUALITY[qName];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.shot });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.08, 80);

  const loader = new GLTFLoader();
  const [gltf, data, people] = await Promise.all([loader.loadAsync(base + 'clinic.glb'), fetch(base + 'clinic.json').then((r) => r.json()), loader.loadAsync(peopleUrl)]);
  const SP = data.spots, tex = makeTextures(renderer);
  scene.background = new THREE.Color(0xcfe4f4);

  // ── 재질 손보기(이름이 있는 것만)
  const root = gltf.scene; scene.add(root);
  const mats = new Map(); root.traverse((o) => { if (o.isMesh) mats.set(o.material.name, o.material); });
  const tune = (n, fn) => { const m = mats.get(n); if (m) fn(m); };
  const setMap = (n, t, rep, tint = 0xffffff) => tune(n, (m) => { m.map = t.map || null; m.normalMap = t.normal || null; m.roughnessMap = t.rough || null; if (t.rough) m.roughness = 1; m.color.set(tint); m.needsUpdate = true; [t.map, t.normal, t.rough].forEach((x) => { if (x) x.repeat.set(rep, rep); }); });
  tune('floor', (m) => { m.normalMap = tex.wood.normal; m.normalScale.set(0.45, 0.45); tex.wood.normal.repeat.set(1 / 1.2, 1 / 1.2); m.envMapIntensity = 0.9; m.roughness = Math.min(m.roughness, 0.62); });
  tune('wood', (m) => { m.normalMap = tex.wood.normal; m.normalScale.set(0.5, 0.5); }); tune('wood_dark', (m) => { m.normalMap = tex.wood.normal; m.normalScale.set(0.5, 0.5); });
  setMap('sidewalk', tex.paver, 1 / 1.6); setMap('asphalt', tex.asphalt, 1 / 3);
  for (const n of ['wall', 'wall_accent', 'ceiling']) tune(n, (m) => { m.normalMap = tex.plaster; m.normalScale.set(0.25, 0.25); });
  for (const [n, m] of mats) {
    if (/glass/.test(n)) { m.transparent = true; m.opacity = 0.14; m.roughness = 0.04; m.metalness = 0; m.envMapIntensity = 0.6; m.depthWrite = false; }
    if (/glow|lamp_on|led/.test(n)) m.emissiveIntensity = Math.max(m.emissiveIntensity, 2.0);
    if (/^bldg|sky|backdrop/.test(n)) { m.emissive = m.color.clone(); m.emissiveIntensity = 0.3; }
    if (/leaf|curtain|paper|page/.test(n)) m.side = THREE.DoubleSide;
    if (/curtain/.test(n)) { m.transparent = true; m.opacity = Math.min(m.opacity, 0.82); }
  }
  root.traverse((o) => { if (!o.isMesh) return; const n = o.material.name; o.receiveShadow = !/glow|led|glass/.test(n); o.castShadow = !/glow|led|glass|ceiling|curtain/.test(n); });
  const node = (n) => root.getObjectByName(n) || null;

  // ── 빛: 앞 창과 진찰실 창으로 드는 낮 빛, 따뜻한 등
  const hemi = new THREE.HemisphereLight(0xf2f0ff, 0xc9a67c, 0.5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.6);
  sun.position.copy(B(8.5, -7.5, 9.5)); sun.target.position.copy(B(0, 3, 0)); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); sun.shadow.radius = 4;
  const lamps = [];
  { const L = (SP.lamps || []).slice(0, 7); for (const [x, y, z] of L) { const p = new THREE.PointLight(0xffe2ba, 2.2, 7, 1.6); p.position.copy(B(x, y, z - 0.2)); scene.add(p); lamps.push(p); } }
  { const p = new THREE.PointLight(0xfff0dc, 1.6, 5, 1.5); p.position.copy(B(2.9, 2.6, 2.2)); scene.add(p); lamps.push(p); }      // 진찰실의 얼굴을 밝히는 빛

  // ── 사람. 편의점의 모델 셋(kid · clerk · customer)을 베껴 다섯 사람으로 쓴다
  //   kid 주인공 · guard 보호자(customer) · doc 의사(clerk, 옅은 하늘색 윗옷) · desk 접수 선생님(clerk, 살구색) · pal 앞 손님이자 본보기 친구(kid, 다른 옷 색)
  const actors = {};
  function makeActor(id, src, tint = {}, hide = null) {
    const o = skClone(people.scene.getObjectByName(src)); const holder = new THREE.Group(); holder.add(o); o.position.set(0, 0, 0); scene.add(holder);
    const own = [];
    o.traverse((c) => { if (!c.isMesh) return; c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false; const part = c.material.name.replace(src + '_', ''); c.material = c.material.clone(); c.material.name = part; own.push(c.material);
      if (tint[part] != null) c.material.color.set(tint[part]); if (hide && hide.test(part)) c.visible = false; });
    const mixer = new THREE.AnimationMixer(o), clips = {};
    for (const c of people.animations) if (c.name.startsWith(src + '_')) clips[c.name.slice(src.length + 1)] = mixer.clipAction(c);
    const bones = {}; o.traverse((c) => { if (c.isBone) bones[c.name.replace(/_\d+$/, '').replace('.', '')] = c; });
    const a = { id, holder, root: o, mixer, clips, mats: own, bone: (n) => bones[n.replace('.', '')], now: '', x: 0, y: 0, z: 0, yaw: 0, want: 0, path: null, seg: 0, face: null, then: null, speed: 1,
      sitK: 0, sitWant: 0, seat: null, arm: { L: { t: V(), k: 0, want: 0, bend: 0.75 }, R: { t: V(), k: 0, want: 0, bend: 0.75 } }, look: { t: V(), k: 0, want: 0 }, lean: { x: 0, z: 0, wx: 0, wz: 0 }, breath: 0, nod: 0, opacity: 1, shown: true, head: V(), chest: V() };
    o.updateWorldMatrix(true, true); { const hb = a.bone('head'); a.headF = V(0, 0, 1).applyQuaternion(hb.getWorldQuaternion(new THREE.Quaternion()).invert()); }      // 머리뼈 좌표에서 「앞」
    if (clips.idle) { clips.idle.play(); a.now = 'idle'; } mixer.setTime(id.length * 0.37); o.updateWorldMatrix(true, true);
    a.hipY = V().setFromMatrixPosition(a.bone('hips').matrixWorld).y; a.headY = V().setFromMatrixPosition(a.bone('head').matrixWorld).y;
    a.legL = V().setFromMatrixPosition(a.bone('shin.L').matrixWorld).distanceTo(V().setFromMatrixPosition(a.bone('foot.L').matrixWorld));
    actors[id] = a; return a;
  }
  const kid = makeActor('kid', 'kid', {}, /^(bag|bagtrim|badgebg|badge|cord)$/);
  const guard = makeActor('guard', 'customer', { jacket: 0xd9a88c, top: 0xf3e9da, bottom: 0x6d7f96 });
  const doc = makeActor('doc', 'clerk', { top: 0xa9d2ee, apron: 0xa9d2ee, aprontrim: 0x8fc0e2, bottom: 0x6f8296 });           // 새하얀 가운이 아니라 옅은 하늘색
  const desk = makeActor('desk', 'clerk', { top: 0xf6e3c8, apron: 0xf2b8a0, aprontrim: 0xe59f86, bottom: 0x7d6f66, hair: 0x4a3528 });
  const pal = makeActor('pal', 'kid', { top: 0x8fcfb6, bottom: 0x5a6d8a, hair: 0x3a2a22 }, /^(bag|bagtrim|badgebg|badge|cord)$/);

  // 뼈 하나를 돌려, 그 뼈에서 다음 뼈로 가는 쪽이 dir(세계 좌표)을 보게 한다
  const _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _wq = new THREE.Quaternion(), _q0 = new THREE.Quaternion();
  function aim(b, child, dir, k = 1) {
    if (!b || !child || k <= 0.001) return; _q0.copy(b.quaternion); b.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
    _a.setFromMatrixPosition(b.matrixWorld); _b.setFromMatrixPosition(child.matrixWorld).sub(_a).normalize();
    _q.setFromUnitVectors(_b, _c.copy(dir).normalize()); b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq);
    b.quaternion.copy(_pq.invert().multiply(_q).multiply(_wq)); if (k < 1) b.quaternion.copy(_q0.slerp(b.quaternion, k)); b.updateWorldMatrix(false, true);
  }
  // 뼈를 세계 좌표의 축으로 조금 돌린다(고개 돌리기 · 몸 기울이기)
  function twist(b, axis, r) {
    if (!b || Math.abs(r) < 0.001) return; b.updateWorldMatrix(true, false); b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq);
    _q.setFromAxisAngle(axis, r); b.quaternion.copy(_pq.invert().multiply(_q).multiply(_wq)); b.updateWorldMatrix(false, true);
  }
  const fwdOf = (a, out = V()) => out.set(Math.sin(a.yaw), 0, Math.cos(a.yaw)), rightOf = (a, out = V()) => out.set(Math.cos(a.yaw), 0, -Math.sin(a.yaw));
  const D = (a, lx, ly, lz) => V(Math.cos(a.yaw) * lx + Math.sin(a.yaw) * lz, ly, -Math.sin(a.yaw) * lx + Math.cos(a.yaw) * lz);
  const yawTo = (x, y, tx, ty) => Math.atan2(tx - x, -(ty - y));
  const turn = (from, to, max) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return from + clamp(d, -max, max); };
  const play = (a, clip, fade = 0.3) => { if (!a.clips[clip] || a.now === clip) return; const next = a.clips[clip]; next.reset().play(); if (a.now && a.clips[a.now]) a.clips[a.now].crossFadeTo(next, fade, false); a.now = clip; };

  const S = { sat: 1, gain: 1, calm: false, cut: false, pace: 1, live: 1 };
  function place(a, x, y, yaw = a.yaw) { a.x = x; a.y = y; a.yaw = a.want = yaw; a.path = null; a.then = null; a.sitK = a.sitWant = 0; a.seat = null; play(a, 'idle', 0); }
  function walk(a, pts, face = null, then = null) { a.face = face; a.then = then; a.sitWant = 0; a.seat = null; if (!pts || !pts.length) { arrive(a); return; } a.path = pts; a.seg = 0; if (a.clips.walk) play(a, 'walk', 0.25); }
  function arrive(a) { a.path = null; play(a, 'idle', 0.35); if (a.face != null) a.want = a.face; const t = a.then; a.then = null; if (t) t(); }
  // 앉는다. seat: { x, y, h, yaw }. 지금 선 자리에서 의자로 옮겨 앉는다
  function sit(a, seat, now = false) { a.seat = seat; a.sitWant = 1; a.want = seat.yaw; a.fromX = a.x; a.fromY = a.y; if (now) { a.sitK = 1; a.yaw = seat.yaw; } }
  function stand(a, x, y) { if (!a.seat) return; a.sitWant = 0; a.fromX = x; a.fromY = y; a.x = x; a.y = y; }
  const setShown = (a, on) => { a.shown = on; a.holder.visible = on && a.opacity > 0.01; };
  function setOpacity(a, o) { a.opacity = o; const t = o < 0.995; for (const m of a.mats) { m.transparent = t; m.opacity = o; m.depthWrite = !t || o > 0.6; } a.holder.visible = a.shown && o > 0.01; a.root.traverse((c) => { if (c.isMesh) c.castShadow = o > 0.8; }); }

  function tickActor(a, dt) {
    a.mixer.update(dt * (a.now === 'walk' ? S.pace : S.live));
    if (a.path) { let d = 0.82 * a.speed * S.pace * dt;
      while (d > 0 && a.path) { const [tx, ty] = a.path[a.seg], dx = tx - a.x, dy = ty - a.y, L = Math.hypot(dx, dy);
        if (L <= d) { a.x = tx; a.y = ty; d -= L; if (++a.seg >= a.path.length) arrive(a); } else { a.x += dx / L * d; a.y += dy / L * d; a.want = Math.atan2(dx, -dy); d = 0; } } }
    a.yaw = turn(a.yaw, a.want, dt * 4.2 * S.pace);
    a.sitK += Math.sign(a.sitWant - a.sitK) * Math.min(Math.abs(a.sitWant - a.sitK), dt * 0.9 * S.pace);
    const k = ease(a.sitK); let px = a.x, py = a.y, pz = a.z;
    if (a.seat && k > 0) { const sz = a.seat.h - a.hipY + 0.045 * (a.headY / 1.1); px = a.fromX + (a.seat.x - a.fromX) * k; py = a.fromY + (a.seat.y - a.fromY) * k; pz = sz * k; if (a.sitK >= 1) { a.x = a.seat.x; a.y = a.seat.y; } }
    a.holder.position.copy(B(px, py, pz)); a.holder.rotation.y = a.yaw;
    // 자세: 앉기
    if (k > 0.001) for (const s of ['L', 'R']) { const sg = s === 'L' ? -1 : 1;
      aim(a.bone('thigh.' + s), a.bone('shin.' + s), D(a, sg * 0.07, -0.05, 1), k); aim(a.bone('shin.' + s), a.bone('foot.' + s), D(a, 0, -1, 0.1), k);
      aim(a.bone('upperarm.' + s), a.bone('forearm.' + s), D(a, sg * 0.14, -1, 0.22), k * (1 - a.arm[s].k)); aim(a.bone('forearm.' + s), a.bone('hand.' + s), D(a, -sg * 0.22, -0.5, 1), k * (1 - a.arm[s].k)); }
    // 몸 기울이기 · 숨
    a.lean.x += (a.lean.wx - a.lean.x) * Math.min(1, dt * 3); a.lean.z += (a.lean.wz - a.lean.z) * Math.min(1, dt * 3);
    if (Math.abs(a.lean.x) > 0.002) twist(a.bone('spine'), rightOf(a, _a), a.lean.x); if (Math.abs(a.lean.z) > 0.002) twist(a.bone('spine'), fwdOf(a, _a), a.lean.z);
    { const ch = a.bone('chest'); if (ch) ch.scale.setScalar(1 + 0.04 * a.breath); }
    // 손 뻗기
    for (const s of ['L', 'R']) { const r = a.arm[s]; r.k += (r.want - r.k) * Math.min(1, dt * 3.2 * S.pace); if (r.k < 0.01) continue;
      const u = a.bone('upperarm.' + s), f = a.bone('forearm.' + s), h = a.bone('hand.' + s); if (!u) continue; u.updateWorldMatrix(true, false); const sh = V().setFromMatrixPosition(u.matrixWorld);
      aim(u, f, V().copy(r.t).sub(sh).normalize().addScaledVector(UP, -r.bend).normalize(), r.k); f.updateWorldMatrix(true, false); aim(f, h, V().copy(r.t).sub(V().setFromMatrixPosition(f.matrixWorld)), r.k); }
    // 바라보기: 목과 머리를 반씩 돌린다
    a.look.k += (a.look.want - a.look.k) * Math.min(1, dt * 2.5);
    const hb = a.bone('head'), nb = a.bone('neck');
    if (hb && (a.look.k > 0.01 || Math.abs(a.nod) > 0.001)) { hb.updateWorldMatrix(true, false); _b.setFromMatrixPosition(hb.matrixWorld); const to = V().copy(a.look.t).sub(_b), f = fwdOf(a), r = rightOf(a);
      // 보려는 쪽: 몸의 앞에서 너무 벗어나지 않게 다듬고, 바라보기 세기만큼만 섞는다. 끄덕임(nod)은 그 위에 더한다
      const yw = clamp(Math.atan2(to.dot(r), to.dot(f)), -1.15, 1.15) * a.look.k, pt = clamp(Math.atan2(to.y, Math.hypot(to.dot(r), to.dot(f))), -0.7, 0.5) * a.look.k - a.nod;
      const want = V().copy(f).multiplyScalar(Math.cos(yw) * Math.cos(pt)).addScaledVector(r, Math.sin(yw) * Math.cos(pt)).addScaledVector(UP, Math.sin(pt)).normalize(), kk = Math.max(a.look.k, Math.min(1, Math.abs(a.nod) * 8));
      for (const [b, part] of [[nb, 0.5], [hb, 1]]) { if (!b) continue; hb.updateWorldMatrix(true, false); const cur = V().copy(a.headF).applyQuaternion(hb.getWorldQuaternion(_wq)).normalize(); const qq = new THREE.Quaternion().setFromUnitVectors(cur, want); qq.slerp(new THREE.Quaternion(), 1 - part * kk);
        b.getWorldQuaternion(_wq); b.parent.getWorldQuaternion(_pq); b.quaternion.copy(_pq.invert().multiply(qq).multiply(_wq)); b.updateWorldMatrix(false, true); } }
    a.root.updateWorldMatrix(true, true); if (hb) a.head.setFromMatrixPosition(hb.matrixWorld); const cb = a.bone('chest'); if (cb) a.chest.setFromMatrixPosition(cb.matrixWorld);
  }
  const handPos = (a, s, out = V()) => out.setFromMatrixPosition(a.bone('hand.' + s).matrixWorld);
  const reach = (a, s, p, bend = 0.75) => { const r = a.arm[s]; if (p) { r.t.copy(p); r.want = 1; r.bend = bend; } else r.want = 0; };
  const lookAt = (a, p) => { if (p) { a.look.t.copy(p); a.look.want = 1; } else a.look.want = 0; };

  // ── 따로 움직이는 것: 문 둘 · 도구 셋 · 약 종이 · 그림책 · 의사의 의자
  const doors = { entry: 0, entryWant: 0, exam: 0, examWant: 0 };
  // 화면 구도를 맞추려고 코드가 옮겨 놓는 것(route.js 의 MOVED): 수레(도구와 함께) · 보호자 의자 · 의사 의자
  for (const [name, [dx, dy, rot = 0]] of Object.entries(opt.moved || {})) {
    const names = name === 'cart' ? ['cart', 'steth_tray', 'steth_head', 'penlight', 'thermo'] : [name], c = B(SP[name][0], SP[name][1], 0);
    for (const n of names) { const o = node(n); if (!o) continue; if (rot) { o.position.sub(c).applyAxisAngle(UP, rot).add(c); o.rotateOnWorldAxis(UP, rot); } o.position.add(B(dx, dy, 0)); }
  }
  const home = (o) => { if (o) { o.userData.p0 = o.position.clone(); o.userData.q0 = o.quaternion.clone(); } return o; };
  const doorEntry = home(node('door_entry')), doorExam = home(node('door_exam')), slip = home(node('slip')), bookNode = home(node('book')), docChair = home(node('doc_chair'));
  if (docChair) { const m = (opt.moved || {}).doc_chair || [0, 0]; docChair.userData.x0 = SP.doc_chair[0] + m[0]; docChair.userData.y0 = SP.doc_chair[1] + m[1]; }
  const tools = {};
  for (const [k, n] of [['steth', 'steth_head'], ['penlight', 'penlight'], ['thermo', 'thermo']]) { const o = home(node(n)); if (o) tools[k] = { o, pos: o.position.clone(), quat: o.quaternion.clone(), tp: o.position.clone(), tq: o.quaternion.clone(), axis: k === 'steth' ? V(0, -1, 0) : V(1, 0, 0) }; }
  // 블렌더의 축을 three 로: 닿는 면 -Z(블렌더) = -Y(three), 앞 끝 +X 는 그대로
  const stethTray = node('steth_tray'); if (tools.steth) tools.steth.o.visible = false;
  let held = null;                     // 의사가 든 도구의 이름
  // 청진기의 고무관: 든 동안에만 집음판에서 의사의 목으로 이어 그린다
  const tubeMat = new THREE.MeshStandardMaterial({ color: 0x4a5a6a, roughness: 0.55 }); let tube = null;
  function drawTube() {
    if (tube) { scene.remove(tube); tube.geometry.dispose(); tube = null; } if (held !== 'steth' || !tools.steth) return;
    const t = tools.steth, back = V(0, 1, 0).applyQuaternion(t.o.quaternion), p0 = t.o.position.clone().addScaledVector(back, 0.025), neck = doc.head.clone().add(V(0, -0.2, 0)).addScaledVector(fwdOf(doc), 0.1);
    const mid = p0.clone().lerp(neck, 0.5); mid.y -= 0.12 + p0.distanceTo(neck) * 0.12;
    tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, p0.clone().addScaledVector(back, 0.05).add(V(0, -0.03, 0)), mid, neck.clone().add(V(0, -0.06, 0)), neck]), 28, 0.0065, 6), tubeMat); tube.castShadow = true; scene.add(tube);
  }
  // 불빛 막대의 빛: 벽이나 얼굴에 닿는 둥근 빛과 앞 끝의 작은 빛
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const spotOf = (color, size) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.scale.setScalar(size); m.renderOrder = 5; scene.add(m); return m; };
  const beamSpot = spotOf(0xffd870, 0.34), beamTip = spotOf(0xfff4d8, 0.05), beepDot = spotOf(0xffd98a, 0.07);
  const fxs = { beam: 0, beamWant: 0, beamAt: V(), beep: 0 };
  // 「아」 하고 벌린 입: 머리뼈에 붙인 작고 둥근 그늘
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshStandardMaterial({ color: 0x8a3a3a, roughness: 0.8 })); mouth.scale.set(0.001, 0.001, 0.001); mouth.visible = false;
  { let box = null; kid.root.traverse((c) => { if (c.isMesh && c.material.name === 'mouth') { c.geometry.computeBoundingBox(); box = c.geometry.boundingBox.clone(); box.applyMatrix4(c.matrixWorld); kid.mouthMesh = c; } });
    const hb = kid.bone('head'); if (box && hb) { const ctr = box.getCenter(V()); hb.worldToLocal(ctr); mouth.position.copy(ctr); hb.add(mouth); kid.mouthW = box.max.x - box.min.x; } }
  const face = { open: 0, openWant: 0 };
  // 무릎 위의 펼친 그림책: 누르면 한 장 넘어간다
  const lap = new THREE.Group(); lap.visible = false; scene.add(lap);
  const pageTex = (i) => { const c = document.createElement('canvas'); c.width = 128; c.height = 160; const g = c.getContext('2d'); const bg = ['#fdf1c9', '#d9efe6', '#fbe0d6', '#dfe9f8', '#f3e3f3', '#e8f3d2'][i % 6], fg = ['#f2a65a', '#6fb39c', '#e98b7a', '#7fa3d6', '#b68bc4', '#9bbf5e'][(i + 2) % 6]; g.fillStyle = bg; g.fillRect(0, 0, 128, 160); g.fillStyle = fg;
    const k = i % 4; g.beginPath(); if (k === 0) g.arc(64, 74, 34, 0, 7); else if (k === 1) { g.moveTo(64, 30); g.lineTo(104, 110); g.lineTo(24, 110); } else if (k === 2) g.roundRect(30, 44, 68, 68, 16); else { g.arc(46, 78, 22, 0, 7); g.arc(84, 78, 22, 0, 7); } g.fill(); g.fillStyle = 'rgba(60,50,40,0.25)'; g.fillRect(24, 132, 80, 6); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const pages = []; { const pm = (i) => new THREE.MeshStandardMaterial({ map: pageTex(i), roughness: 0.9, side: THREE.DoubleSide });
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.008, 0.26), new THREE.MeshStandardMaterial({ color: 0xe9a15c, roughness: 0.7 })); cover.position.y = -0.006; cover.castShadow = true; lap.add(cover);
    for (let i = 0; i < 3; i++) { const g = new THREE.PlaneGeometry(0.195, 0.25); g.rotateX(-Math.PI / 2); g.translate(0.0975, 0, 0); const p = new THREE.Mesh(g, pm(i)); p.position.y = 0.001 + i * 0.0006; lap.add(p); pages.push(p); }
    pages[0].rotation.z = Math.PI; pages[2].visible = false; }
  const bookSt = { on: 0, n: 2, flip: -1 };
  function flipPage() { if (bookSt.flip >= 0) return false; bookSt.flip = 0; const p = pages[2]; p.material.map = pages[1].material.map; p.visible = true; p.rotation.z = 0; bookSt.n++; pages[1].material.map = pageTex(bookSt.n); pages[1].material.needsUpdate = true; return true; }

  // ── 차례 판: 진찰실 문 그림 → 앞 사람 → 나. 앞 사람이 들어가면 내 그림이 한 칸 앞으로 온다. 숫자와 시간은 없다
  const board = { k: 0, want: 0, glow: 0, glowWant: 0, faces: {}, canvas: document.createElement('canvas'), dirty: true, mesh: null };
  { const [cx, by, cz, w, h] = SP.board; board.canvas.width = 512; board.canvas.height = Math.round(512 * h / w); const t = new THREE.CanvasTexture(board.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; board.tex = t;
    board.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); board.mesh.position.copy(B(cx, by - 0.012, cz)); scene.add(board.mesh); }
  function drawBoard() {
    const c = board.canvas, g = c.getContext('2d'), W = c.width, H = c.height, k = ease(board.k), r = H * 0.33, cy = H * 0.5, xs = [W * 0.17, W * 0.5, W * 0.83];
    g.fillStyle = '#f4ead6'; g.fillRect(0, 0, W, H);
    // 진찰실 문
    g.fillStyle = '#d9a66b'; g.beginPath(); g.roundRect(xs[0] - r * 0.62, cy - r, r * 1.24, r * 2, r * 0.18); g.fill(); g.fillStyle = '#f6ecd9'; g.beginPath(); g.arc(xs[0], cy - r * 0.42, r * 0.26, 0, 7); g.fill(); g.fillStyle = '#8a6238'; g.beginPath(); g.arc(xs[0] + r * 0.38, cy + r * 0.1, r * 0.08, 0, 7); g.fill();
    // 가는 쪽을 알리는 작은 세모 둘
    g.fillStyle = '#d8c9a8'; for (const x of [(xs[0] + xs[1]) / 2, (xs[1] + xs[2]) / 2]) { g.beginPath(); g.moveTo(x - r * 0.16, cy); g.lineTo(x + r * 0.12, cy - r * 0.2); g.lineTo(x + r * 0.12, cy + r * 0.2); g.fill(); }
    const pic = (im, x, a, ring) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; if (ring) { g.fillStyle = `rgba(255,214,120,${0.55 + 0.45 * board.glow})`; g.beginPath(); g.arc(x, cy, r * (1.13 + 0.06 * board.glow), 0, 7); g.fill(); }
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x, cy, r * 1.04, 0, 7); g.fill(); g.beginPath(); g.arc(x, cy, r * 0.96, 0, 7); g.clip(); if (im && im.complete && im.naturalWidth) g.drawImage(im, x - r, cy - r, r * 2, r * 2); else { g.fillStyle = '#dfe9ec'; g.fillRect(x - r, cy - r, r * 2, r * 2); } g.restore(); };
    pic(board.faces.pal, xs[1] + (xs[0] - xs[1]) * k, 1 - k, false); pic(board.faces.kid, xs[2] + (xs[1] - xs[2]) * k, 1, true);
    board.tex.needsUpdate = true;
  }

  // ── 누를 곳: 안 보이는 덩어리(누르기 · 잘 보이는 화면 검사)와 은은한 밝힘
  const HIT = {}, hitList = [];
  const hitBox = (name, cx, cy, cz, sx, sy, sz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sz, sy), new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(B(cx, cy, cz)); m.name = name; m.userData.size = [sx, sy, sz]; scene.add(m); HIT[name] = m; hitList.push(m); return m; };
  { const de = SP.door_entry, dx = SP.door_exam, ch = SP.chairs, st = SP.stool, sh = SP.shelf, bd = SP.board;
    hitBox('door', de.hinge[0] + de.w / 2, de.hinge[1], 1.05, de.w, 0.16, 2.1);
    hitBox('clerk', SP.clerk[0], SP.clerk[1], 1.1, 0.6, 0.5, 1.2);
    hitBox('chair', ch[3][0], ch[3][1], 0.5, 0.5, 0.5, 0.9);
    hitBox('exam', dx.x, (dx.y0 + dx.y1) / 2, 1.05, 0.2, dx.y1 - dx.y0, 2.1);
    hitBox('stool', st[0], st[1], 0.3, 0.44, 0.44, 0.6);
    hitBox('slip', SP.slip[0], SP.slip[1], SP.slip[2] + 0.1, 0.2, 0.1, 0.26);
    hitBox('shelf', (sh[0] + sh[1]) / 2, (sh[2] + sh[3]) / 2, sh[4] / 2, sh[1] - sh[0] + 0.1, sh[3] - sh[2], sh[4]);
    hitBox('board', bd[0], bd[1] - 0.05, bd[2], bd[3], 0.1, bd[4]); }
  const ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 60, 128, 128, 126); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.5, 'rgba(255,255,255,0.35)'); r.addColorStop(0.72, 'rgba(255,255,255,1)'); r.addColorStop(0.9, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, color: 0xff9a00, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false })); halo.renderOrder = 6; scene.add(halo); const hint = { name: null, k: 0, want: 0 };
  function setHint(name) { if (name && HIT[name]) { hint.name = name; hint.want = 1; } else hint.want = 0; }
  // 바닥의 발자국: 아이에서 설 자리까지
  const feet = []; { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(32, 58, 17, 30, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 16, 14, 11, 0, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c);
    const fm = new THREE.MeshBasicMaterial({ map: t, color: 0xd9861a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.25), fm); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 3; scene.add(m); feet.push(m); } feet.mat = fm; feet.want = 0; }
  function setFeet(pts) {      // pts: [[x, y], …] 걸어갈 길(없으면 지운다)
    if (!pts || pts.length < 2) { feet.want = 0; return; } let len = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); len += l; }
    const n = Math.min(feet.length, Math.max(2, Math.round(len / 0.34)));
    for (let i = 0; i < feet.length; i++) { const m = feet[i]; if (i >= n) { m.visible = false; continue; } let d = len * (i + 0.6) / n, j = 0; while (j < seg.length - 1 && d > seg[j]) { d -= seg[j]; j++; } const t = seg[j] ? d / seg[j] : 0, a = pts[j], b = pts[j + 1], ang = Math.atan2(b[0] - a[0], -(b[1] - a[1])), side = (i % 2 ? 1 : -1) * 0.07;
      m.position.copy(B(a[0] + (b[0] - a[0]) * t + Math.cos(ang) * side, a[1] + (b[1] - a[1]) * t + Math.sin(ang) * side, 0.012)); m.rotation.z = -ang + Math.PI; m.visible = true; }
    feet.want = 1;
  }

  // ── 주변이 비치는 그림
  function bakeEnv() { const pm = new THREE.PMREMGenerator(renderer), cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType }); const vis = Object.values(actors).map((a) => a.holder.visible); Object.values(actors).forEach((a) => { a.holder.visible = false; });
    const c = new THREE.CubeCamera(0.1, 60, cube); c.position.copy(B(-1.4, 3.0, 1.4)); c.update(renderer, scene); scene.environment = pm.fromCubemap(cube.texture).texture; scene.environmentIntensity = 0.55; Object.values(actors).forEach((a, i) => { a.holder.visible = vis[i]; }); pm.dispose(); cube.dispose(); }

  // ── 덧칠: 맞닿는 곳의 그늘, 먼 곳 흐림, 빛 번짐, 색
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) });
  const composer = new EffectComposer(renderer, rt);
  const pass = new RenderPass(scene, camera); composer.addPass(pass);
  let sceneBuffer = null; { const r0 = pass.render.bind(pass); pass.render = (r, w, rd, ...rest) => { sceneBuffer = rd; return r0(r, w, rd, ...rest); }; }
  const gtao = new GTAOPass(scene, camera, 4, 4); gtao.output = GTAOPass.OUTPUT.Default;
  gtao.updateGtaoMaterial({ radius: 0.4, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  const dof = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, near: { value: 0.1 }, far: { value: 80 }, focus: { value: 5 }, range: { value: 9 }, maxR: { value: 1.8 }, px: { value: new THREE.Vector2(1, 1) } },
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
  { const g0 = gtao.render.bind(gtao); gtao.render = (...a) => { const list = [halo, beamSpot, beamTip, beepDot, ...feet], vis = list.map((o) => o.visible); list.forEach((o) => { o.visible = false; }); g0(...a); list.forEach((o, i) => { o.visible = vis[i]; }); }; }      // 빛 조각은 그늘 계산에서 뺀다(검은 네모로 찍히지 않게)
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.08, 0.3, 1.3); composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, sat: { value: 1 }, gain: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, gain; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)); vec3 g = mix(vec3(l), c.rgb, sat) * gain; gl_FragColor = vec4(g, c.a); }',
  });
  composer.addPass(grade);
  const smaa = new SMAAPass(4, 4); composer.addPass(smaa);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;

  // ── 카메라: 화면마다 정해 둔 자리. [카메라 x, y, z, 보는 곳 x, y, z, 화각 곱]
  const VIEWS = opt.views || {};
  const cam = { pos: V(), look: V(), tp: V(), tl: V(), fovK: 1, tf: 1, name: '', first: true };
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
  function camTo(name, cut = false) { const v = typeof name === 'string' ? VIEWS[name] : name; if (!v) return; cam.name = typeof name === 'string' ? name : 'free'; cam.tp.copy(B(v[0], v[1], v[2])); cam.tl.copy(B(v[3], v[4], v[5])); cam.tf = v[6] || 1; if (cut || S.cut || cam.first) { cam.pos.copy(cam.tp); cam.look.copy(cam.tl); cam.fovK = cam.tf; cam.first = false; camera.fov = baseFov() * cam.fovK; camera.updateProjectionMatrix(); } }

  function applySense(d) {
    S.sat = [0.55, 0.82, 1.0][d.color] ?? 1; S.gain = [0.97, 1.0, 1.03][d.color] ?? 1;
    S.calm = d.motion === 0; S.cut = d.motion === 0; S.pace = [0.8, 0.9, 1][d.motion] ?? 1; S.live = [0.35, 0.7, 1][d.motion] ?? 1;
    grade.uniforms.sat.value = S.sat; grade.uniforms.gain.value = S.gain;
  }

  const st = { t: 0 };
  function tick(dt) {
    st.t += dt;
    for (const a of Object.values(actors)) if (a.holder.visible || a.path) tickActor(a, dt);
    // 문
    doors.entry += (doors.entryWant - doors.entry) * Math.min(1, dt * 2.2 * S.pace); doors.exam += (doors.examWant - doors.exam) * Math.min(1, dt * 2.2 * S.pace);
    if (doorEntry) doorEntry.quaternion.copy(doorEntry.userData.q0).multiply(_q.setFromAxisAngle(UP, -1.45 * ease(doors.entry)));
    if (doorExam) doorExam.position.copy(doorExam.userData.p0).add(B(0, (SP.door_exam.slide || 1.0) * ease(doors.exam), 0));
    // 의사의 의자는 의사를 따라 구른다
    if (docChair && doc.seat) docChair.position.copy(docChair.userData.p0).add(B(doc.seat.x - docChair.userData.x0, doc.seat.y - docChair.userData.y0, 0));
    // 도구: 정해 준 자리로 부드럽게 간다. 든 도구에는 의사의 오른손이 따라간다
    const r = 1 - Math.exp(-dt * 3.4 * S.pace);
    for (const k in tools) { const t = tools[k]; t.pos.lerp(t.tp, r); t.quat.slerp(t.tq, r); t.o.position.copy(t.pos); t.o.quaternion.copy(t.quat); }
    if (held && tools[held]) { const t = tools[held], tip = V().copy(t.axis).applyQuaternion(t.quat); reach(doc, 'R', V().copy(t.pos).addScaledVector(tip, held === 'steth' ? -0.05 : -0.03), 0.55); } else reach(doc, 'R', null);
    drawTube();
    // 불빛 · 삑
    fxs.beam += (fxs.beamWant - fxs.beam) * Math.min(1, dt * 4); beamSpot.material.opacity = 0.95 * fxs.beam; beamTip.material.opacity = fxs.beam; beamSpot.position.copy(fxs.beamAt); beamSpot.scale.setScalar(fxs.beamSize || 0.34); beamSpot.visible = beamTip.visible = fxs.beam > 0.01;
    if (tools.penlight) beamTip.position.copy(tools.penlight.pos).addScaledVector(V(1, 0, 0).applyQuaternion(tools.penlight.quat), 0.075);
    fxs.beep = Math.max(0, fxs.beep - dt * 0.9); beepDot.material.opacity = Math.min(1, fxs.beep * 1.6); beepDot.visible = fxs.beep > 0.01; if (tools.thermo) beepDot.position.copy(tools.thermo.pos).add(V(0, 0.035, 0));
    // 입
    face.open += (face.openWant - face.open) * Math.min(1, dt * 4); { const o = face.open, w = (kid.mouthW || 0.03); mouth.visible = o > 0.02; mouth.scale.set(w * (0.75 + 0.2 * o), w * 0.95 * o, w * 0.5); if (kid.mouthMesh) kid.mouthMesh.visible = o < 0.3; }
    // 그림책
    bookSt.on += ((lap.visible ? 1 : 0) - bookSt.on) * Math.min(1, dt * 3);
    if (lap.visible) { const f = fwdOf(kid), hL = handPos(kid, 'L'), hR = handPos(kid, 'R'); lap.position.copy(hL).lerp(hR, 0.5).addScaledVector(f, 0.06).add(V(0, 0.05, 0)); lap.rotation.set(0, kid.yaw, 0); lap.rotateX(-0.5);
      if (bookSt.flip >= 0) { bookSt.flip += dt * 1.6 * S.pace; const p = pages[2]; p.rotation.z = Math.PI * ease(Math.min(1, bookSt.flip)); if (bookSt.flip >= 1) { bookSt.flip = -1; pages[0].material.map = p.material.map; pages[0].material.needsUpdate = true; p.visible = false; } } }
    // 차례 판
    { const k0 = board.k, g0 = board.glow; board.k += Math.sign(board.want - board.k) * Math.min(Math.abs(board.want - board.k), dt * 0.5 * S.pace); board.glow += (board.glowWant - board.glow) * Math.min(1, dt * 3); if (board.dirty || k0 !== board.k || Math.abs(g0 - board.glow) > 0.004) { board.dirty = false; drawBoard(); } }
    // 밝힘 · 발자국
    hint.k += (hint.want - hint.k) * Math.min(1, dt * 1.6); halo.material.opacity = (0.86 + 0.14 * Math.sin(performance.now() / 420)) * hint.k; halo.visible = hint.k > 0.01;
    if (hint.name && HIT[hint.name]) { const m = HIT[hint.name], sz = m.userData.size; halo.position.copy(m.position); halo.scale.set(Math.max(sz[0], sz[1]) * 2.0 + 0.3, sz[2] * 1.5 + 0.3, 1); }
    feet.mat.opacity += (feet.want * 0.95 - feet.mat.opacity) * Math.min(1, dt * 2);
    // 카메라
    const cr = cam.first ? 1 : S.cut ? 1 : Math.min(1, dt * 1.7 * S.pace); cam.pos.lerp(cam.tp, cr); cam.look.lerp(cam.tl, cr);
    if (Math.abs(cam.fovK - cam.tf) > 0.0005) { cam.fovK += (cam.tf - cam.fovK) * cr; camera.fov = baseFov() * cam.fovK; camera.updateProjectionMatrix(); }
    const sway = S.calm ? 0 : 0.008 * S.live;
    camera.position.set(cam.pos.x + Math.sin(st.t * 0.31) * sway, cam.pos.y + Math.sin(st.t * 0.23 + 1) * sway * 0.6, cam.pos.z); camera.lookAt(cam.look); camera.updateMatrixWorld();
    dof.uniforms.focus.value = camera.position.distanceTo(cam.look) + 2.2; dof.uniforms.range.value = 7;
  }
  function render() { composer.render(); }

  // 장면을 작게 찍은 그림(순서 띠 · 차례 판의 얼굴 · 고르기 그림)
  function snapshot(v, w = 160, h = 120, fov = 50) {
    const keep = [camera.position.clone(), camera.quaternion.clone(), camera.fov, halo.visible]; halo.visible = false; feet.forEach((m) => { m.userData.v = m.visible; m.visible = false; });
    camera.position.copy(B(v[0], v[1], v[2])); camera.lookAt(B(v[3], v[4], v[5])); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    composer.render();
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), sw = renderer.domElement.width, sh = renderer.domElement.height, a = w / h; let cw = sw, ch = sw / a; if (ch > sh) { ch = sh; cw = sh * a; }
    g.drawImage(renderer.domElement, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, w, h);
    camera.position.copy(keep[0]); camera.quaternion.copy(keep[1]); camera.fov = keep[2]; camera.updateProjectionMatrix(); halo.visible = keep[3]; feet.forEach((m) => { m.visible = m.userData.v; });
    return c.toDataURL('image/jpeg', 0.85);
  }
  // 얼굴 한 장(차례 판 · 물어보기 단추)
  function faceShot(a, px = 128) { const f = fwdOf(a), h = a.head, e = V().copy(h).addScaledVector(f, 0.85).add(V(0, 0.02, 0)); return snapshot([e.x, -e.z, e.y, h.x, -h.z, h.y + 0.03], px, px, 24); }
  function setBoardFaces(urls) { for (const k in urls) { const im = new Image(); im.onload = () => { board.dirty = true; }; im.src = urls[k]; board.faces[k] = im; } board.dirty = true; }

  const screenOf = (v) => { const p = v.clone().project(camera); return p.z > 1 ? null : [(p.x / 2 + 0.5), (0.5 - p.y / 2)]; };
  const ray = new THREE.Raycaster();
  function pick(nx, ny) { ray.setFromCamera(new THREE.Vector2(nx, ny), camera); const hs = ray.intersectObjects(hitList, false); return hs.map((h) => h.object.name); }
  // 잘 보이는 화면: 겨냥할 것이 화면 어디에 얼마나 크게, 가려지지 않고 보이는가
  const _box = new THREE.Box3();
  function sight(name) {
    const m = HIT[name]; if (!m) return null; m.updateMatrixWorld(); const [sx, sy, sz] = m.userData.size; let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (let i = 0; i < 8; i++) { const p = V((i & 1 ? 1 : -1) * sx / 2, (i & 2 ? 1 : -1) * sz / 2, (i & 4 ? 1 : -1) * sy / 2).applyMatrix4(m.matrixWorld).project(camera); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    const ctr = m.position.clone(), dir = ctr.clone().sub(camera.position), dist = dir.length(); dir.normalize(); ray.set(camera.position, dir); ray.near = 0.05; ray.far = dist;
    const blocked = []; _box.setFromObject(m).expandByScalar(0.14);
    const statics = []; root.traverse((o) => { if (o.isMesh && o.visible && !(o.material.transparent && o.material.opacity < 0.5)) statics.push(o); });
    for (const h of ray.intersectObjects(statics, false)) { if (_box.containsPoint(h.point)) continue; blocked.push(h.object.name || h.object.material.name); break; }
    for (const a of Object.values(actors)) { if (!a.holder.visible || a.id === name || (name === 'clerk' && a === desk)) continue; const p = a.holder.position, bx = new THREE.Box3(V(p.x - 0.17, p.y, p.z - 0.17), V(p.x + 0.17, p.y + a.headY + 0.12, p.z + 0.17)), hp = ray.ray.intersectBox(bx, V()); if (hp && hp.distanceTo(camera.position) < dist - 0.2 && !_box.containsPoint(hp)) blocked.push(a.id); }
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
    THREE, B, V, D, scene, camera, renderer, root, SP, S, st, cam, VIEWS, actors, kid, guard, doc, desk, pal, tools, doors, fxs, face, board, lap, hint, HIT, slip, bookNode, stethTray,
    tick, render, resize, applySense, lower, snapshot, faceShot, setBoardFaces, screenOf, pick, sight, camTo, bakeEnv,
    place, walk, sit, stand, play, reach, lookAt, handPos, fwdOf, rightOf, yawTo, setShown, setOpacity, setHint, setFeet, flipPage,
    hold(name) { held = name; if (stethTray && tools.steth) { stethTray.visible = name !== 'steth'; tools.steth.o.visible = name === 'steth'; } },
    get held() { return held; },
    toolTo(name, pos, dir) { const t = tools[name]; if (!t) return; if (!pos) { t.tp.copy(t.o.userData.p0); t.tq.copy(t.o.userData.q0); return; } t.tp.copy(pos); if (dir) t.tq.setFromUnitVectors(t.axis, V().copy(dir).normalize()); },
    get quality() { return qName; },
    setSize(w, h, dpr) { opt.width = w; opt.height = h; opt.dpr = dpr; resize(w, h, dpr); },
  };
}
