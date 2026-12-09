// 손을 뻗어요. 풍선 하나가 떠올라 기다린다. 아이가 손을 뻗어 닿으면 터지지 않고 하늘로 올라가 떠 있는다. 여섯이 모이면 끝.
// 케이모션의 풍선 놀이에서 가져온 것은 「손이 닿았다」를 알아보는 것뿐이다. 점수 · 시간 · 문제 · 터짐은 없다.
// 곳과 두 아이는 따라 하기 놀이의 것(../copy/place.js)을 가져다 쓴다. 그 파일은 고치지 않는다.
import * as THREE from 'three';
import { createStage } from '../landscape/stage.js?v=2';
import { loadCast, gesture } from '../copy/actors.js?v=1';
import { createCopy, SPOT, height } from '../copy/place.js?v=1';
import { createKit, q, $, sense, armJoints } from './kit.js?v=1';

const kit = createKit({
  title: '손을 뻗어요',
  what: '풍선 하나가 떠올라 아이 곁에 머뭅니다. 손을 뻗어 닿으면 풍선이 하늘로 올라가 남습니다. 보고, 손을 뻗어 닿는 것을 익힙니다.',
  does: ['떠오른 풍선을 봅니다.', '손을 뻗어 풍선에 닿습니다(화면의 풍선을 눌러도 됩니다).', '여섯 풍선이 하늘에 모이면 끝납니다.'],
  layers: ['가까이 큰 풍선', '좌우 번갈아', '색을 보고'],
});
const canvas = $('view');
const cast = await loadCast();
const stage = createStage(canvas, { quality: q.get('q') || 'high', width: kit.size()[0], height: kit.size()[1], dpr: kit.size()[2], sense: sense.get() });
stage.define('reach', (s) => createCopy(s, cast, { look: q.get('look'), bloom: 0.3 }));
const place = stage.use('reach');
const applySense = (v) => { stage.applySense(v); place.slow = (v.speed ?? 0) === 0 ? 1.25 : 1; };
sense.on(applySense); applySense(sense.get());
window.addEventListener('resize', () => stage.setSize(...kit.size()));
place.body = kit.body;
const { hero, friend, scene, camera } = place;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const REST = gesture('up', 0);
// 주인공은 화면을 등지고 선다(아이의 왼손 · 오른손이 화면의 왼쪽 · 오른쪽이 되게). 친구는 비스듬히 마주 본다
const HP = [-0.30, -2.10], FP = SPOT.friend;
hero.place(HP[0], height(HP[0], HP[1]), HP[1], Math.PI); friend.place(FP[0], height(FP[0], FP[1]), FP[1], Math.atan2(HP[0] - FP[0], HP[1] - FP[1]) + 0.30);

// 주인공 · 친구의 팔을 이 놀이가 잠깐 맡을 때(누르기로 뻗을 때, 친구가 먼저 해 보일 때, 친구가 풍선을 들 때)
const over = { hero: null, friend: null };
for (const [who, a] of [['hero', hero], ['friend', friend]]) { const t = a.tick; a.tick = (dt, tt) => { if (over[who]) { a.target = over[who]; a.follow = 0.16; } t(dt, tt); }; }
const armPose = (sd, d) => { const P = { L: { ...REST.L }, R: { ...REST.R }, squat: 0, lean: 0 }; P[sd] = { u: d, f: d }; return P; };

// ── 풍선: 터지지 않는다. 닿으면 살짝 눌렸다가 줄이 풀려 하늘로 올라가 남는다
const COLORS = [0xE9806A, 0xF2C14E, 0x7FB7A4, 0x8FB4E0, 0xD9A2C8, 0xF4EFE2];
const ballGeo = (() => { const g = new THREE.SphereGeometry(1, 36, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y < 0 ? 1 - 0.30 * Math.pow(-y, 1.6) : 1; p.setXYZ(i, p.getX(i) * k, y * 1.16, p.getZ(i) * k); } g.computeVertexNormals(); return g; })();
const knotGeo = new THREE.ConeGeometry(0.10, 0.13, 12); knotGeo.translate(0, -1.2, 0);
const disc = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t; })();
const NS = 12;
function makeBalloon(color, R) {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0, emissive: color, emissiveIntensity: 0.10 });
  const ball = new THREE.Mesh(ballGeo, mat), knot = new THREE.Mesh(knotGeo, mat); const inner = new THREE.Group(); inner.add(ball, knot); inner.scale.setScalar(R); g.add(inner);
  const shine = new THREE.Sprite(new THREE.SpriteMaterial({ map: disc, color: 0xffffff, transparent: true, opacity: 0.34, depthWrite: false })); shine.scale.setScalar(R * 0.75); shine.position.set(-R * 0.34, R * 0.52, R * 0.72); g.add(shine);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: disc, color: new THREE.Color(1.0, 0.9, 0.62), transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); halo.scale.setScalar(R * 3.4); g.add(halo);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NS + 1) * 3), 3));
  const string = new THREE.Line(sg, new THREE.LineBasicMaterial({ color: 0xf5f1e6, transparent: true, opacity: 0.8 })); string.frustumCulled = false; scene.add(string);
  g.traverse((o) => { o.renderOrder = 3; o.frustumCulled = false; }); string.renderOrder = 3; scene.add(g);
  return { g, inner, mat, halo, string, R, color, state: 'rise', t: 0, pos: V(), home: V(), from: V(), sky: V(), tie: V(), free: 0, glow: 0, sq: 0, ph: Math.random() * 6, sd: 'R', target: true, hit: 0, point: 0, show: 0 };
}
function drawString(b, t) {
  const p = b.string.geometry.attributes.position, top = V(b.pos.x, b.pos.y - b.R * 1.33, b.pos.z), len = 0.42 + b.R, sway = 0.05 * Math.sin(t * 0.7 + b.ph);
  const loose = V(top.x + sway, top.y - len, top.z), endp = V().lerpVectors(b.tie, loose, ease(b.free));
  for (let i = 0; i <= NS; i++) { const k = i / NS, bow = Math.sin(k * Math.PI) * (0.05 + 0.05 * b.free) * Math.sin(t * 0.9 + b.ph + k * 2); p.setXYZ(i, top.x + (endp.x - top.x) * k + bow, top.y + (endp.y - top.y) * k, top.z + (endp.z - top.z) * k); }
  p.needsUpdate = true; b.string.material.opacity = 0.8 * b.show;
}

// ── 자리. 처음 둘은 손 가까이(어깨 높이 양옆), 그다음부터 조금씩 멀리 · 높이
const gy = (x, z) => place.spots.G(x, z).y;
const bone = (a, sd) => a.bones['upperarm.' + sd].getWorldPosition(V());
const ARM = hero.bones['forearm.R'].position.length() + hero.bones['hand.R'].position.length() + 0.07;
const SIGN = { L: -1, R: 1 };
const nrm = (d) => { const l = Math.hypot(...d) || 1; return d.map((x) => x / l); };
// [바깥, 위, 앞] · 얼마나 멀리(0 = 내린 손, 1 = 팔을 다 뻗은 곳)
const PLAN = {
  1: [['R', [0.90, 0.34, 0.24], 0.80], ['L', [0.90, 0.34, 0.24], 0.80], ['R', [0.80, 0.56, 0.22], 0.88], ['L', [0.80, 0.56, 0.22], 0.88], ['R', [0.42, 0.88, 0.20], 0.92], ['L', [0.42, 0.88, 0.20], 1.0]],
  2: [['R', [0.96, 0.10, 0.26], 0.72], ['L', [0.96, 0.10, 0.26], 0.72], ['R', [-0.50, 0.80, 0.34], 0.94], ['L', [-0.50, 0.80, 0.34], 0.94], ['R', [-0.78, 0.52, 0.36], 1.0], ['L', [-0.78, 0.52, 0.36], 1.0]],
  3: [['R', [0.92, 0.22, 0.30], 0.78], ['L', [0.92, 0.22, 0.30], 0.78], ['R', [0.80, 0.52, 0.28], 0.86], ['L', [0.80, 0.52, 0.28], 0.86], ['R', [0.92, 0.10, 0.36], 0.82], ['L', [0.60, 0.74, 0.28], 0.92]],
};
const RESTDIR = nrm([REST.R.u[0] * 0.52 + REST.R.f[0] * 0.48, REST.R.u[1] * 0.52 + REST.R.f[1] * 0.48, REST.R.u[2] * 0.52 + REST.R.f[2] * 0.48]);
const restHand = (sd) => bone(hero, sd).add(hero.dir(REST[sd].u, SIGN[sd], V()).multiplyScalar(ARM * 0.52)).add(hero.dir(REST[sd].f, SIGN[sd], V()).multiplyScalar(ARM * 0.48));
function spotFor(sd, d, far, R) { const s = SIGN[sd], sh = bone(hero, sd), full = sh.clone().add(hero.dir(nrm(d), s, V()).multiplyScalar(ARM + R * 0.55)); return V().lerpVectors(restHand(sd), full, far * G.range); }
const SKY = [[-2.9, 2.35, -5.2], [-1.6, 2.85, -6.2], [-0.3, 2.45, -5.6], [1.1, 2.95, -6.4], [2.3, 2.4, -5.4], [3.6, 2.8, -6.2]];
const skyFor = (i, pair = 0) => { const s = SKY[i % SKY.length], x = place.mid.x + s[0] + pair * 0.5, z = place.mid.z + s[2] - pair * 0.3; return V(x, gy(x, z) + s[1] + pair * 0.34, z); };

// ── 놀이
const G = { round: 0, balloons: [], live: [], gap: 1.2, range: 1, seen: 0, maxExt: 0, held: null, endT: 0, reach: null, reachT: 0, showT: 0, roundT: 0, state: 'idle', done: 0 };
const help = kit.ladder((lv) => {
  const b = G.live.find((x) => x.target); if (!b) return;
  if (lv === 0) { over.friend = G.held ? holdPose : null; return; }
  if (lv === 1) { b.near = 1; kit.cap('풍선이 아이 쪽으로 다가오고 밝아집니다.', '닿지 못해도 틀린 것이 아닙니다. 기다렸다가 풍선이 먼저 가까이 갑니다.'); }
  if (lv === 2) { b.near = 2; G.showT = 3.2; kit.cap('친구가 먼저 손을 뻗어 보입니다.', '말로 재촉하지 않고, 화면 속 친구가 같은 동작을 천천히 보여 줍니다.'); }
  if (lv === 3) kit.cap('어른에게 「옆에서 같이 해 주세요」라고 알립니다.', '여기까지 와도 놀이는 멈추지 않고 그대로 기다립니다.');
});
const holdPose = { L: { u: nrm([0.34, -0.62, 0.70]), f: nrm([0.10, 0.72, 0.68]) }, R: { ...REST.R }, squat: 0, lean: 0 };

function clearAll() { for (const b of G.balloons) { scene.remove(b.g, b.string); b.string.geometry.dispose(); } G.balloons = []; G.live = []; G.held = null; over.hero = over.friend = null; place.friendGaze = place.heroGaze = null; }
function start() { clearAll(); place.reset(); G.round = 0; G.done = 0; G.gap = 1.6; G.state = 'gap'; G.endT = 0; help.reset(); kit.cap('풍선 하나가 떠오릅니다.', '한 번에 하나만 나옵니다. 화면에 글자도 숫자도 없습니다.'); }
function spawn() {
  const plan = PLAN[kit.layer][G.round], R = kit.layer === 1 ? 0.135 : 0.115, n = G.round; G.live = [];
  const add = (sd, d, far, color, target) => { const b = makeBalloon(color, R); b.sd = sd; b.d = nrm(d); b.far = far; b.target = target; b.home.copy(spotFor(sd, d, far, R)); b.from.copy(b.home).add(V(0, -0.75, 0)); b.pos.copy(b.from); b.tie.set(b.home.x, gy(b.home.x, b.home.z) + 0.02, b.home.z); b.index = n; G.balloons.push(b); G.live.push(b); return b; };
  if (kit.layer === 3) {
    const c = COLORS[n % 5], other = COLORS[(n + 2) % 5], oth = plan[0] === 'R' ? 'L' : 'R';
    add(plan[0], plan[1], plan[2], c, true); add(oth, [0.92, 0.2, 0.3], 0.8, other, false);
    const h = makeBalloon(c, 0.115); h.state = 'held'; h.target = false; h.index = n; h.pos.copy(friend.hand('L', V())).add(V(0, -0.4, 0)); G.balloons.push(h); G.held = h; over.friend = holdPose;
    kit.cap('친구가 든 풍선과 같은 색 풍선에 손을 뻗습니다.', '다른 색에 닿아도 아무 일도 일어나지 않습니다. 틀렸다는 표시가 없습니다.');
  } else { add(plan[0], plan[1], plan[2], COLORS[n % COLORS.length], true); if (n > 0) kit.cap('다음 풍선이 떠올라 기다립니다.', '시간 제한이 없습니다. 아이가 손을 뻗을 때까지 그대로 있습니다.'); }
  G.state = 'wait'; G.roundT = 0; help.reset();
}
function touched(b) {
  b.state = 'squish'; b.t = 0; b.sky.copy(skyFor(b.index)); G.done++; kit.stats.rounds.push({ help: help.level, sec: +G.roundT.toFixed(1) }); help.reset(); over.friend = null; G.showT = 0;
  kit.snd.note(b.index % 5, 0.07, 2.0); kit.snd.note((b.index + 2) % 5, 0.045, 2.4, 0.5);
  for (const o of G.live) if (o !== b) { o.state = 'fade'; o.t = 0; }
  if (G.held) { const h = G.held; h.state = 'float'; h.t = 0; h.from.copy(h.pos); h.sky.copy(skyFor(b.index, 1)); G.held = null; }
  place.friendGaze = b.pos; place.heroGaze = b.pos; G.state = 'gap'; G.gap = 3.2; G.round++;
  kit.cap('풍선이 하늘로 올라가 떠 있습니다.', '터지지 않습니다. 점수 대신 해낸 것이 장면에 남습니다. 번쩍임도 큰 소리도 없습니다.');
}

// 누르기: 화면의 풍선을 누르면 주인공이 그쪽으로 손을 뻗는다
const scr = V();
canvas.addEventListener('pointerdown', (e) => {
  if (!kit.live || G.state !== 'wait') return; const r = canvas.getBoundingClientRect(); let best = null, bd = 1e9;
  for (const b of G.live) { if (b.state !== 'wait' && b.state !== 'rise') continue; scr.copy(b.pos).project(camera); const x = (scr.x * 0.5 + 0.5) * r.width, y = (-scr.y * 0.5 + 0.5) * r.height; scr.copy(b.pos).add(V(0, b.R, 0)).project(camera); const rad = Math.abs((-scr.y * 0.5 + 0.5) * r.height - y), d = Math.hypot(e.clientX - r.left - x, e.clientY - r.top - y); if (d < Math.max(rad * 2.1, 64) && d < bd) { bd = d; best = b; } }
  if (best) { G.reach = best; G.reachT = 2.4; help.t = Math.min(help.t, help.level * kit.wait); }
});

const tmp = V(), tmp2 = V(), tmp3 = V();
function toBody(a, s, v) { return nrm([v.dot(a.right) * s, v.y, v.dot(a.fwd)]); }
function game(dt, t) {
  G.roundT += dt;
  if (G.state === 'gap') { G.gap -= dt; if (G.gap <= 0) { if (G.round >= 6) { G.state = 'end'; G.endT = 0; place.friendDo('wave', { still: 0.2 }); } else spawn(); } }
  if (G.state === 'end') { G.endT += dt; if (G.endT > 3.4 && !kit.ended) { place.friendRelease(); kit.cap('여섯 풍선이 하늘에 모였습니다. 아래 그림 둘은 「한 번 더」와 「돌아가기」입니다.', '여섯 번이면 끝납니다. 길게 끌지 않습니다.', true); kit.finish(start); } }
  // 그 아이가 움직이는 범위: 처음 30초 동안 가장 크게 뻗은 것을 1 로 삼는다(작게 움직이는 아이에게는 풍선이 더 가까이 뜬다)
  if (kit.body.seen) { G.seen += dt; for (const sd of ['L', 'R']) G.maxExt = Math.max(G.maxExt, hero.hand(sd, tmp).distanceTo(restHand(sd))); if (G.seen > 6 && G.seen < 36) G.range = Math.min(1, Math.max(0.5, G.maxExt / (ARM * 1.25))); }
  if (G.state === 'wait') {
    help.tick(dt);
    // 친구가 먼저 해 보인다(도움 2단계)
    if (G.showT > 0) { G.showT -= dt; const b = G.live.find((x) => x.target); if (b) over.friend = G.held ? { ...holdPose, R: { u: b.d, f: b.d } } : armPose(b.sd, b.d); if (G.showT <= 0) { over.friend = G.held ? holdPose : null; if (help.level >= 2) G.showT = -1; } }
    if (G.showT < 0 && help.level >= 2) { G.showT -= dt; if (G.showT < -kit.wait * 0.6) G.showT = 3.2; }
  }
  // 누른 풍선 쪽으로 주인공이 손을 뻗는다
  if (G.reach) { G.reachT -= dt; const b = G.reach; if (G.reachT <= 0 || (b.state !== 'wait' && b.state !== 'rise' && b.state !== 'glide' && G.reachT < 1.5)) { G.reach = null; over.hero = null; } else { const sh = bone(hero, b.sd); over.hero = armPose(b.sd, toBody(hero, SIGN[b.sd], tmp.copy(b.pos).sub(sh).normalize())); } }
}
function balloons(dt, t) {
  const live = kit.live;
  for (const b of G.balloons) {
    b.t += dt; b.show = Math.min(1, b.show + dt / 0.9);
    let squash = 0;
    if (b.state === 'rise') { const k = ease(b.t / 2.6); b.pos.lerpVectors(b.from, b.home, k); if (b.t >= 2.6) { b.state = 'wait'; b.t = 0; } }
    else if (b.state === 'wait') {
      // 도움 1단계부터: 풍선이 내린 손 쪽으로 다가온다
      const want = tmp.copy(b.home); if (b.near) want.lerp(tmp2.copy(restHand(b.sd)).add(tmp3.copy(b.home).sub(restHand(b.sd)).normalize().multiplyScalar(b.R + 0.16)), b.near >= 2 ? 0.72 : 0.5);
      want.y += 0.018 * Math.sin(t * 0.9 + b.ph); want.x += 0.008 * Math.sin(t * 0.6 + b.ph * 2);
      b.pos.lerp(want, 1 - Math.exp(-dt / 1.1));
    } else if (b.state === 'glide') { b.pos.lerp(tmp.copy(hero.hand(b.hand, tmp2)).add(tmp3.copy(b.pos).sub(tmp2).setLength(b.R * 0.9)), 1 - Math.exp(-dt / 0.22)); if (b.t > 0.7) touched(b); }
    else if (b.state === 'squish') { squash = Math.sin(Math.min(1, b.t / 0.7) * Math.PI); if (b.t >= 0.7) { b.state = 'float'; b.t = 0; b.from.copy(b.pos); } }
    else if (b.state === 'float') { const k = ease(b.t / 6.5); b.free = Math.min(1, b.t / 1.4); b.pos.lerpVectors(b.from, b.sky, k); b.pos.x += 0.12 * Math.sin(k * Math.PI) * Math.sin(b.ph); if (b.t >= 6.5) { b.state = 'sky'; b.t = 0; } }
    else if (b.state === 'sky') { b.free = 1; b.pos.set(b.sky.x + 0.07 * Math.sin(t * 0.23 + b.ph), b.sky.y + 0.06 * Math.sin(t * 0.31 + b.ph * 1.7), b.sky.z); }
    else if (b.state === 'held') { const h = friend.hand('L', tmp); b.tie.copy(h); b.free = 0; const want = tmp2.set(h.x + 0.04, h.y + 0.46, h.z); if (b.t < 0.05) b.pos.copy(want); b.pos.lerp(want, 1 - Math.exp(-dt / 0.5)); b.pos.y += 0.0006 * Math.sin(t * 0.9 + b.ph); }
    else if (b.state === 'fade') { b.show = Math.max(0, b.show - dt / 0.9 - dt / 0.9); b.pos.y += 0.05 * dt; }
    // 닿았는가: 손이 풍선에 닿거나, 풍선 쪽으로 손을 내밀고 있으면(반쯤만 뻗어도) 풍선이 손으로 온다
    if (live && b.target && (b.state === 'wait' || (b.state === 'rise' && b.t > 1.4))) {
      let hit = false, point = false, hand = b.sd;
      for (const sd of ['L', 'R']) { const H = hero.hand(sd, tmp), sh = bone(hero, sd), dist = H.distanceTo(b.pos), c = hero.cur[sd], a = nrm([c.u[0] * 0.52 + c.f[0] * 0.48, c.u[1] * 0.52 + c.f[1] * 0.48, c.u[2] * 0.52 + c.f[2] * 0.48]), moved = Math.acos(Math.min(1, a[0] * RESTDIR[0] + a[1] * RESTDIR[1] + a[2] * RESTDIR[2])) > 0.42; if (moved && dist < b.R + 0.10) { hit = true; hand = sd; } else if (moved && hero.dir(a, SIGN[sd], tmp2).angleTo(tmp3.copy(b.pos).sub(sh)) < 0.5) { point = true; hand = sd; } }
      b.hit = hit ? b.hit + dt : 0; b.point = point || hit ? b.point + dt : Math.max(0, b.point - dt * 2);
      if (b.hit > 0.12 || b.point > 0.5) { b.state = 'glide'; b.t = hit ? 0.45 : 0; b.hand = hand; }
    }
    b.glow += (((b.near && b.state === 'wait') ? 1 : 0) - b.glow) * (1 - Math.exp(-dt / 0.9));
    b.halo.material.opacity = 0.30 * b.glow * b.show; b.mat.emissiveIntensity = 0.10 + 0.22 * b.glow;
    const s = ease(b.show); b.g.position.copy(b.pos); b.g.scale.set(s * (1 + 0.10 * squash), s * (1 - 0.13 * squash), s * (1 + 0.10 * squash)); b.g.rotation.z = 0.05 * Math.sin(t * 0.5 + b.ph);
    b.g.visible = b.show > 0.002; b.string.visible = b.g.visible; drawString(b, t);
  }
}
kit.onRest = (v) => { place.calm = v; if (v) kit.cap('쉬는 자리입니다. 화면 아무 곳이나 누르면 하던 곳으로 돌아옵니다.', '쉬는 동안에는 시간이 흐르지 않습니다. 쉬는 것도 아이가 고릅니다.'); else kit.cap('하던 곳으로 돌아왔습니다.', '쉬고 와도 처음부터 다시 하지 않습니다.'); };
kit.onLayer = () => { if (kit.started) start(); };
kit.onStart(start);
kit.game = G; kit.place = place; kit.armJoints = armJoints; kit.help = help;
let T = 0;
kit.run(stage, (dt) => { T += dt; if (kit.live) game(dt, T); stage.tick(dt); balloons(dt, T); kit.snd.tick({ rainbow: 0, kite: 0, rolling: false, roll: 0, calm: kit.resting, gust: 0 }); });
