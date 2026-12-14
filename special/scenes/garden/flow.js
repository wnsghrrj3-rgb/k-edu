// 텃밭의 날과 그날의 단계. 장면(scene.js)이 준 것들로 아이의 걸음 · 손짓 · 도구 · 흙 · 물을 엮는다.
//   1 심는 날: 도구 들기 → 파기 → 씨 넣기 → 덮기 → 물 주기 → 제자리 → 손 씻기
//   2 살피는 날 · 3 잡초 뽑는 날 · 4 물 안 주는 날 · 5 벌레 보는 날 · 6 따는 날. 날마다 끝은 같다: 도구를 제자리에 → 손 씻기 → 끝
// 틀림은 없다. 다른 곳을 누르면 눌러야 할 곳이 은은하게 밝아질 뿐이다. 채소는 죽지 않는다.

import { makeRouter } from './route.js';

// 몸으로 하기(나중): 누르기로 다 된 뒤에 얹는다. 지금은 단계마다 어떤 몸짓이 될지만 적어 둔다.
// 인식은 케이모션(modelBase: '/kmotion/vendor/models/'), 방식은 따라 하기 놀이의 팔 잇기를 본보기로.
export const GESTURES = {
  dig: { name: '파기', move: '손을 아래로 두 번' },
  seed: { name: '씨 넣기', move: '손을 앞으로 내밀기' },
  cover: { name: '덮기', move: '두 손으로 쓸기' },
  water: { name: '물 주기', move: '팔을 기울여 머물기' },
  pick: { name: '따기', move: '손을 뻗어 쥐기' },
};

export const STEP_NAME = { tools: '도구 들기', dig: '흙 파기', seed: '씨 넣기', cover: '흙 덮기', water: '물 주기', home: '도구 제자리', wash: '손 씻기', look: '살펴보기', weed: '잡초 뽑기', nowater: '물 주지 않기', bug: '벌레 보기', pick: '열매 따기', rinse: '열매 씻기' };
export const DAY_NAME = [null, '심는 날', '살피는 날', '잡초 뽑는 날', '물 안 주는 날', '벌레 보는 날', '따는 날'];
// 날마다의 단계. weed · bug 를 끄면 그날은 살피는 날과 같다
export function daySteps(day, o = {}) {
  const plain = ['look', 'water', 'home', 'wash'];
  return { 1: ['tools', 'dig', 'seed', 'cover', 'water', 'home', 'wash'], 2: plain, 3: o.weed === false ? plain : ['look', 'tools', 'weed', 'water', 'home', 'wash'], 4: ['look', 'nowater', 'wash'], 5: o.bug === false ? plain : ['look', 'bug', 'water', 'home', 'wash'], 6: ['look', 'pick', 'rinse', 'wash'] }[day];
}
// 그날 아침의 자람(밤 사이 자란 뒤). 1일은 아직 심기 전이라 −1
export const stageOf = (day) => (day <= 1 ? -1 : day - 1);

const SAY = { gloves: '장갑을 껴요', trowel: '모종삽을 들어요', dig: '흙을 파요', packet: '씨 봉지를 들어요', seed: '씨를 넣어요', cover: '흙을 덮어요', can: '물뿌리개를 들어요', water: '물을 줘요', hang: '제자리에 걸어요',
  tap: '물을 틀어요', soap: '비누를 묻혀요', hands: '손을 문질러요', rinse: '헹궈요', towel: '수건으로 닦아요', look: '화단을 살펴봐요', weed: '잡초를 뽑아요', nowater: '흙을 만져 봐요', wet: '젖어 있어요', bug: '보기만 해요', pick: '빨간 것을 따요', rinsef: '열매를 씻어요' };

export function createFlow(s, opt = {}) {
  const { B, V, X, kid, friend, props, plants, fruits, weeds, HIT, H } = s;
  const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
  const F = { day: 1, steps: [], step: 0, sub: 0, busy: false, idle: 0, done: false, level: 0, stuck: false, waitSec: opt.wait || 6, night: 0, look: false };
  const listeners = [];
  const emit = (ev, a) => listeners.forEach((f) => f(ev, a));
  // 화단의 지금 모습(다시 그릴 때 · 작은 그림을 찍고 되돌릴 때 이것대로 놓는다)
  const GS = { stage: -1, soil: ['flat', 'flat', 'flat'], wet: [0, 0, 0], wetAll: 0, weeds: [false, false], picked: [], tomorrow: false, bug: false };
  function apply() {
    for (let i = 0; i < 3; i++) { s.setStage(i, GS.stage); if (GS.stage < 0) s.setSoil(i, GS.soil[i]); s.wet.wetA.value[i] = GS.wet[i]; }
    s.setRipe(GS.stage >= 5 ? 1 : 0); s.wet.wetAll.value = GS.wetAll;
    weeds.forEach((w, i) => { w.visible = GS.weeds[i]; w.scale.setScalar(1); w.position.y = X.soil_z; });
    fruits.forEach((f, k) => { if (f.at !== 'plant') return; f.o.visible = GS.stage >= 4 && !GS.picked.includes(k); });
    s.tomorrow.visible = GS.tomorrow; s.bug.visible = GS.bug;
  }

  // ── 차례로 하는 일
  const q = [];
  const tw = (d, on, end) => q.push({ d, t: 0, on, end });
  const wait = (d) => tw(d, null, null);
  const then = (fn) => tw(0, null, fn);
  function runQ(dt) {
    let left = dt * s.S.pace, guard = 0;
    while (q.length && guard++ < 30) { const a = q[0]; if (a.d <= 0) { q.shift(); a.end && a.end(); continue; }
      if (a.hold) { if (a.hold()) break; q.shift(); continue; }
      const use = Math.min(left, a.d - a.t); a.t += use; left -= use; a.on && a.on(ease(a.t / a.d)); if (a.t >= a.d - 1e-6) { q.shift(); a.end && a.end(); } if (left <= 1e-6) break; }
    F.busy = q.length > 0 || !!kid.path;
  }
  const until = (fn) => q.push({ d: 1, t: 0, hold: fn });      // fn 이 true 인 동안 기다린다

  // ── 자리
  const yawAt = (x, y, tx, ty) => Math.atan2(tx - x, -(ty - y));
  // 걷는 길: 화단 · 의자 · 바구니 · 걸이 · 수돗가를 뚫고 가지 않고 돌아간다(바구니는 제자리에 있을 때만 막는다)
  const route = makeRouter(X, (n) => n === 'basket' && !!(s.props && s.props.basket) && s.props.basket.at !== 'home');
  const pathTo = (a, x, y) => route([a.x, a.y], [x, y]);
  const RACK_IDLE = [X.rack[0] - 0.72, 0.62], SINK = [X.stand_sink[0], X.stand_sink[1]], HOME = X.stand_home;
  const bedAt = (i) => [X.plants[i][0] - 0.3, -0.05];
  const rackAt = (n) => [X.hooks[n][0] + (n === 'can' ? -0.02 : 0.02), 0.86];
  const where = () => (kid.x < -1.6 ? 'rack' : kid.x > 1.6 ? 'sink' : 'bed');
  const G = kid.G;
  // 걸어가기: 서 있다가(쪼그렸으면 일어나서) 걸어가 돌아선다
  function go(x, y, yaw, viewName) {
    let st = 0; const far = () => Math.hypot(kid.x - x, kid.y - y) >= 0.05;
    then(() => { if (viewName) camTo(viewName); });
    until(() => { if (!far() || G.crouch <= 0.01) return false; G.crouch = Math.max(0, G.crouch - 0.07); return true; });
    then(() => { if (!far()) { kid.want = yaw; st = 2; return; } st = 1; s.walk(kid, pathTo(kid, x, y), yaw, () => { st = 2; }); });
    until(() => st !== 2); then(() => { if (st === 2) st = 3; });
  }
  const reach = (side, pos, d = 0.45) => tw(d, (k) => { if (side === 'L') { G.reachL = Math.max(G.reachL, k); G.TL.copy(pos); } else { G.reach = Math.max(G.reach, k); G.T.copy(pos); } });
  const unreach = (side, d = 0.35) => tw(d, (k) => { if (side === 'L') G.reachL = Math.min(G.reachL, 1 - k); else G.reach = Math.min(G.reach, 1 - k); });
  const crouch = (to, d = 0.4) => { const from = { v: 0 }; then(() => { from.v = G.crouch; }); tw(d, (k) => { G.crouch = from.v + (to - from.v) * k; }); };
  const soilAt = (i, up = 0.02) => B(X.plants[i][0], X.plants[i][1], X.soil_z + up);
  const inHand = { R: null, L: null }, fruitHome = fruits[0].o.parent;
  const carryFix = () => { G.carry = inHand.R === 'can' ? 1 : 0; G.carryL = inHand.L === 'basket' ? 0.6 : inHand.L === 'packet' ? 0.75 : 0; };

  // ── 단계의 낱 일(sub). t = 누르는 곳, at = 그 일을 하러 서는 자리, do = 하는 일
  const SUB = {
    gloves: () => ({ t: 'gloves', say: 'gloves', at: rackAt('gloves'), view: 'rack', do() { go(...rackAt('gloves'), Math.PI, 'rack'); reach('R', HIT.gloves.position); then(() => { s.wear(true); fx('tap'); }); unreach('R'); } }),
    trowel: () => ({ t: 'trowel', say: 'trowel', at: rackAt('trowel'), view: 'rack', do() { go(...rackAt('trowel'), Math.PI, 'rack'); reach('R', HIT.trowel.position); then(() => { s.take('trowel', 'R'); inHand.R = 'trowel'; props.trowel.tilt = 0.25; fx('tap'); }); unreach('R'); } }),
    can: () => ({ t: 'can', say: 'can', at: rackAt('can'), view: 'rack', do() {
      go(...rackAt('can'), Math.PI, 'rack');
      if (inHand.R === 'trowel') then(() => { s.take('trowel', 'L'); inHand.L = 'trowel'; inHand.R = null; });
      reach('R', HIT.can.position); then(() => { s.take('can', 'R'); inHand.R = 'can'; }); tw(0.35, (k) => { G.reach = 1 - k; G.carry = k; }); } }),
    dig: (i) => ({ t: 'spot' + i, say: 'dig', at: bedAt(i), view: 'bed', do() { toBed(i); crouch(1);
      for (let n = 0; n < 2; n++) { tw(0.3, (k) => { G.reach = 0.55 + 0.45 * k; G.T.copy(soilAt(i, 0.03)); props.trowel.tilt = 0.25 + 0.75 * k; }); if (n === 1) then(() => { GS.soil[i] = 'hole'; s.setSoil(i, 'hole'); fx('dig'); }); tw(0.26, (k) => { G.reach = 1 - 0.45 * k; props.trowel.tilt = 1.0 - 0.75 * k; }); }
      unreach('R', 0.3); } }),
    packet: () => ({ t: 'packet', say: 'packet', at: [X.stool[0] - 0.36, X.stool[1] - 0.42], view: 'bed', do() { const p = [X.stool[0] - 0.36, X.stool[1] - 0.42]; go(p[0], p[1], yawAt(p[0], p[1], X.packet[0], X.packet[1]), 'bed');
      reach('L', HIT.packet.position); then(() => { s.take('packet', 'L'); inHand.L = 'packet'; props.packet.tilt = 1.2; fx('tap'); }); tw(0.35, (k) => { G.reachL = 1 - k; G.carryL = 0.75 * k; }); } }),
    seed: (i) => ({ t: 'spot' + i, say: 'seed', at: bedAt(i), view: 'bed', do() { toBed(i); crouch(1);
      tw(0.4, (k) => { G.reachL = k; G.carryL = 0.75 * (1 - k); G.TL.copy(soilAt(i, 0.14)); }); tw(0.3, (k) => { props.packet.tilt = 1.2 + 1.0 * k; }); then(() => { GS.soil[i] = 'seed'; s.setSoil(i, 'seed'); fx('tap'); }); tw(0.3, (k) => { props.packet.tilt = 2.2 - 1.0 * k; });
      // 셋에 다 넣으면 봉지는 주머니에 넣는다
      then(() => { if (GS.soil.every((v) => v === 'seed')) { props.packet.at = 'pocket'; props.packet.o.visible = false; inHand.L = null; } });
      tw(0.3, (k) => { G.reachL = 1 - k; G.carryL = inHand.L === 'packet' ? 0.75 * k : 0; }); } }),
    cover: (i) => ({ t: 'spot' + i, say: 'cover', at: bedAt(i), view: 'bed', do() { toBed(i); crouch(1);
      tw(0.35, (k) => { G.reach = k; G.T.copy(soilAt(i, 0.05)); props.trowel.tilt = 0.25 + 0.9 * k; }); then(() => { GS.soil[i] = 'mound'; s.setSoil(i, 'mound'); fx('dig'); });
      for (let n = 0; n < 2; n++) { tw(0.18, (k) => { G.reach = 1 - 0.25 * k; }); tw(0.18, (k) => { G.reach = 0.75 + 0.25 * k; }); }      // 토닥토닥
      unreach('R', 0.3); then(() => { props.trowel.tilt = 0.25; }); } }),
    water: (i) => ({ t: 'spot' + i, say: 'water', at: bedAt(i), view: 'bed', do() { toBed(i);
      const tgt = soilAt(i, GS.stage >= 3 ? 0.03 : 0.02), up = soilAt(i, 0.46).add(V(-0.12, 0, 0.26));
      tw(0.5, (k) => { G.reach = 0.8 * k; G.carry = 1 - k; G.T.copy(up); });
      tw(0.45, (k) => { props.can.tilt = 0.62 * k; });
      then(() => { fx('water'); });
      tw(1.5, (k) => { s.pour.on = Math.min(1, k * 4) * Math.min(1, (1 - k) * 5 + 0.2); s.spout(s.pour.from); s.pour.to.copy(tgt); GS.wet[i] = Math.max(GS.wet[i], k); s.wet.wetA.value[i] = GS.wet[i]; }, () => { s.pour.on = 0; });
      tw(0.4, (k) => { props.can.tilt = 0.62 * (1 - k); }); tw(0.4, (k) => { G.reach = 0.8 * (1 - k); G.carry = k; }); } }),
    hang: (n) => ({ t: n, say: 'hang', at: rackAt(n), view: 'rack', do() { go(...rackAt(n), Math.PI, 'rack');
      if (n === 'trowel') { const side = inHand.L === 'trowel' ? 'L' : 'R'; reach(side, HIT.trowel.position); then(() => { s.putHome('trowel'); inHand[side] = null; fx('tap'); }); unreach(side); }
      else if (n === 'can') { tw(0.4, (k) => { G.carry = 1 - k; G.reach = k; G.T.copy(HIT.can.position); }); then(() => { s.putHome('can'); inHand.R = null; fx('tap'); }); unreach('R'); }
      else { reach('R', HIT.gloves.position); then(() => { s.wear(false); fx('tap'); }); unreach('R'); }
      } }),
    // 손 씻기: 물 → 비누 → 문지르기 → 헹구기 → 수건
    tapOn: () => ({ t: 'tap', say: 'tap', at: SINK, view: 'sink', do() { toSink(); reach('R', HIT.tap.position, 0.4); then(() => { s.tap.want = 1; fx('water'); }); unreach('R', 0.3); underTap(0.9); } }),
    soap: () => ({ t: 'soap', say: 'soap', at: SINK, view: 'sink', do() { toSink(); reach('R', HIT.soap.position, 0.45); wait(0.25); unreach('R', 0.35); then(() => { foam(1); }); } }),
    rub: () => ({ t: 'hands', say: 'hands', at: SINK, view: 'sink', do() { toSink(); tw(0.35, (k) => { G.rub = k; }); wait(1.7); tw(0.3, (k) => { G.rub = 1 - k; }); } }),
    rinse: () => ({ t: 'tap', say: 'rinse', at: SINK, view: 'sink', do() { toSink(); underTap(1.3, () => foam(0)); reach('R', HIT.tap.position, 0.35); then(() => { s.tap.want = 0; }); unreach('R', 0.3); } }),
    towel: () => ({ t: 'towel', say: 'towel', at: SINK, view: 'sink', do() { toSink(); then(() => { kid.want = yawAt(kid.x, kid.y, X.towel[0], X.towel[1]); }); reach('R', HIT.towel.position, 0.45); reach('L', HIT.towel.position, 0.3);
      for (let n = 0; n < 2; n++) { tw(0.22, (k) => { G.reach = 1 - 0.2 * k; G.reachL = 1 - 0.2 * (1 - k); }); tw(0.22, (k) => { G.reach = 0.8 + 0.2 * k; G.reachL = 0.8 + 0.2 * (1 - k); }); }
      unreach('R', 0.3); unreach('L', 0.2); } }),
    look: () => ({ t: 'bed', say: 'look', at: [-0.62, -0.06], view: 'bed', do() { const p = [-0.62, -0.06]; go(p[0], p[1], yawAt(p[0], p[1], 0, 0.6), 'bed'); crouch(0.8, 0.5);
      then(() => { F.look = true; s.camTo(lookView()); emit('look', true); }); tw(0.5, (k) => { G.lean = 0.12 * k; }); wait(2.6);
      then(() => { F.look = false; camTo('bed'); emit('look', false); }); tw(0.4, (k) => { G.lean = 0.12 * (1 - k); G.crouch = 0.8 * (1 - k); }); } }),
    weed: (k) => ({ t: 'weed' + k, say: 'weed', at: [X.weeds[k][0] - 0.28, -0.05], view: 'bed', do() { const w = weeds[k], p = [X.weeds[k][0] - 0.28, -0.05]; go(p[0], p[1], yawAt(p[0], p[1], X.weeds[k][0], X.weeds[k][1]), 'bed'); crouch(1);
      reach('R', HIT['weed' + k].position, 0.4); then(() => fx('dig')); tw(0.5, (t) => { w.position.y = X.soil_z + 0.1 * t; w.rotation.z = 0.3 * t; G.T.copy(HIT['weed' + k].position).add(V(0, 0.1 * t, 0)); });
      tw(0.3, (t) => { w.scale.setScalar(1 - t); G.reach = 1 - t; }, () => { GS.weeds[k] = false; w.visible = false; }); } }),
    // 물 안 주는 날: 흙을 만져 보고(이미 젖어 있다), 물뿌리개를 들지 않고 돌아선다
    nowater: () => ({ t: 'bed', say: 'nowater', at: bedAt(1), view: 'bed', do() { toBed(1); crouch(1); reach('R', soilAt(1, 0.02), 0.5); then(() => { pulse('bed'); say('wet'); s.camTo(lookView()); }); wait(1.6);
      unreach('R', 0.35); then(() => camTo('bed')); crouch(0, 0.4); for (let n = 0; n < 2; n++) { tw(0.25, (k) => { G.nod = k * 0.8; }); tw(0.25, (k) => { G.nod = (1 - k) * 0.8; }); } } }),
    pick: (k) => ({ t: 'fruit' + k, say: 'pick', at: bedAt(fruits[k].plant), view: 'bed', do() { const f = fruits[k], i = f.plant;
      if (inHand.L !== 'basket') { const b = [X.basket[0] - 0.3, X.basket[1] - 0.12]; go(b[0], b[1], yawAt(b[0], b[1], X.basket[0], X.basket[1]), 'bed'); crouch(0.7, 0.3); reach('L', HIT.basket.position, 0.35);
        then(() => { s.take('basket', 'L'); inHand.L = 'basket'; }); tw(0.3, (t) => { G.reachL = 1 - t; G.carryL = 0.6 * t; G.crouch = 0.7 * (1 - t); }); }
      toBed(i); tw(0.3, (t) => { G.lean = 0.25 * t; }); reach('R', f.home, 0.45);
      tw(0.3, (t) => { f.o.rotation.y = t * 1.2; }); then(() => { f.at = 'hand'; fx('tap'); });
      tw(0.5, (t) => { G.T.copy(f.home).lerp(basketTop(), t); G.lean = 0.25 * (1 - t); });
      then(() => { f.at = 'basket'; props.basket.o.attach(f.o); const n = GS.picked.length; f.o.position.set(-0.035 + 0.07 * (n % 2), 0.05 + 0.012 * (n > 1), -0.03 + 0.06 * (n > 1 ? 1 : 0)); f.o.rotation.set(0.4 * n, n, 0.3); GS.picked.push(k); fx('tap'); });
      unreach('R', 0.3);
      if (GS.picked.length + 1 >= s.RED.length) { then(() => { s.camTo(basketView()); }); tw(0.5, (t) => { G.carryL = 0.6 + 0.4 * t; }); wait(1.6); then(() => camTo('bed')); tw(0.3, (t) => { G.carryL = 1 - 0.4 * t; }); } } }),
    // 열매 씻기: 바구니째 물에 대었다가 수돗가 옆에 내려놓는다
    rinsef: () => ({ t: 'tap', say: 'rinsef', at: SINK, view: 'sink', do() { toSink(); reach('R', HIT.tap.position, 0.4); then(() => { s.tap.want = 1; fx('water'); }); unreach('R', 0.3);
      const under = B(X.tap[0], X.tap[1] - 0.02, X.basin_z + 0.3);
      tw(0.5, (k) => { G.carryL = 0.6 * (1 - k); G.reachL = k; G.TL.copy(under); }); wait(1.5); reach('R', HIT.tap.position, 0.35); then(() => { s.tap.want = 0; }); unreach('R', 0.3);
      tw(0.5, (k) => { G.reachL = 1 - k; G.carryL = 0.6 * k; });
      then(() => { const p = props.basket; p.at = 'free'; inHand.L = null; G.carryL = 0; p.o.quaternion.identity(); p.o.position.copy(B(SINK[0] - 0.42, SINK[1] + 0.12, 0)); }); } }),
  };
  const toBed = (i) => { const p = bedAt(i); go(p[0], p[1], yawAt(p[0], p[1], X.plants[i][0], X.plants[i][1] - 0.1), 'bed'); };
  const toSink = () => go(SINK[0], SINK[1], yawAt(SINK[0], SINK[1], X.tap[0], X.tap[1] + 0.1), 'sink');
  const underTap = (d, mid) => { const p = B(X.tap[0], X.tap[1] - 0.02, X.basin_z + 0.14); tw(0.35, (k) => { G.reach = k; G.reachL = k; G.T.copy(p).add(V(0.04, 0, 0)); G.TL.copy(p).add(V(-0.04, 0, 0)); }); wait(d * 0.5); if (mid) then(mid); wait(d * 0.5); tw(0.3, (k) => { G.reach = 1 - k; G.reachL = 1 - k; }); };
  const basketTop = () => props.basket.o.position.clone().add(V(0, 0.2, 0));
  // ── 잘 보이는 화면(?view=clear): 파기 · 씨 넣기 · 덮기 · 잡초 · 따기에서는 화단 위에서 비스듬히 가까이 본다. 겨냥할 것이 가운데에 크게, 아이는 왼쪽에
  const CLOSE = { dig: 1, seed: 1, cover: 1, weed: 1, pick: 1 }, CLEAR = opt.view === 'clear';
  let closeV = null;
  const aimOf = (sub) => { if (!sub || !HIT[sub.t]) return null; const p = HIT[sub.t].position, f = /^fruit/.test(sub.t), w = /^weed/.test(sub.t), r = /^(trowel|can|gloves)$/.test(sub.t);
    return { name: sub.t, say: sub.say, c: [p.x, -p.z, f ? p.y - 0.02 : w ? p.y + 0.03 : r ? p.y : p.y - 0.04], s: f ? [0.14, 0.14, 0.14] : w ? [0.16, 0.16, 0.16] : r ? [0.22, 0.1, 0.32] : [0.24, 0.24, 0.14] }; };
  const closeOf = (sub) => { if (!CLEAR || !sub || !CLOSE[sub.say]) return null; const a = aimOf(sub); if (!a) return null; const [x, y, z] = a.c, f = /^fruit/.test(sub.t);
    // 아이가 화단 앞줄(y ≈ 0)을 걸어 다니므로 카메라는 그 줄보다 앞 · 위에 두고, 좁은 화각으로 당긴다
    return f ? [x + 0.5, y - 1.3, z + 0.62, x - 0.1, y, z - 0.04, 0.62] : [x + 0.55, y - 1.3, z + 1.0, x - 0.12, y, z, 0.9]; };
  // 도구 걸이: 같은 자리에서, 집을 도구 쪽으로 반쯤 돌려 본다(좁은 화면에서도 도구가 가운데 가까이 오게)
  const rackOf = (sub) => { if (!CLEAR || !sub || sub.view !== 'rack') return null; const a = aimOf(sub), R = s.VIEWS.rack; return a ? [R[0], R[1], R[2], (R[3] + a.c[0]) / 2, (R[4] + a.c[1]) / 2, (R[5] + a.c[2]) / 2, 1] : null; };
  let rackV = null;
  const camTo = (v) => s.camTo(v === 'bed' && closeV ? closeV : v === 'rack' && rackV ? rackV : v);
  const lookView = () => [0.35, -0.75, 0.86, -0.05, 0.6, 0.24, 0.9];
  const basketView = () => { const p = props.basket.o.position; return [p.x + 0.35, -p.z - 0.75, p.y + 0.6, p.x, -p.z, p.y + 0.08, 0.8]; };
  let foamK = 0; const foam = (k) => { foamK = k; emit('foam', k); };
  const fx = (n) => opt.fx && opt.fx(n);
  const say = (k) => opt.say && opt.say(SAY[k] || k);
  const pulse = (t) => { const m = HIT[t]; if (!m) return; H.at.copy(m.position); H.size = sizeOf(t); H.pulse = 1; };
  const sizeOf = (t) => (t === 'bed' ? 1.1 : t === 'can' ? 0.42 : /^fruit/.test(t) ? 0.13 : t === 'bug' ? 0.12 : /^weed/.test(t) ? 0.22 : t === 'hands' ? 0.3 : 0.34);

  // ── 그날의 단계를 짠다
  function build(id) {
    if (id === 'tools') return F.day === 1 ? [SUB.gloves(), SUB.trowel()] : [SUB.gloves()];
    if (id === 'dig') return [0, 1, 2].map((i) => SUB.dig(i));
    if (id === 'seed') return [SUB.packet(), ...[0, 1, 2].map((i) => SUB.seed(i))];
    if (id === 'cover') return [0, 1, 2].map((i) => SUB.cover(i));
    if (id === 'water') return [SUB.can(), ...[0, 1, 2].map((i) => SUB.water(i))];
    if (id === 'home') return ['trowel', 'can', 'gloves'].filter((n) => (n === 'gloves' ? props.gloves.at === 'worn' : props[n].at === 'hand')).map((n) => SUB.hang(n));
    if (id === 'wash') return [SUB.tapOn(), SUB.soap(), SUB.rub(), SUB.rinse(), SUB.towel()];
    if (id === 'look') return [SUB.look()];
    if (id === 'weed') return [0, 1].map((k) => SUB.weed(k));
    if (id === 'nowater') return [SUB.nowater()];
    if (id === 'bug') return [];
    if (id === 'pick') return s.RED.map((k) => SUB.pick(k));
    if (id === 'rinse') return [SUB.rinsef()];
    return [];
  }
  let subs = [];
  const cur = () => F.steps[F.step];
  const nextSub = () => subs[F.sub] || null;
  function setStep(n) {
    F.step = n; F.sub = 0; F.idle = 0; F.level = 0; clearHelp();
    if (n >= F.steps.length) { finishDay(); return; }
    subs = build(cur());
    if (cur() === 'home' && !subs.length) { setStep(n + 1); return; }
    if (cur() === 'bug') startBug(); else approach();
    emit('step', n);
  }
  // 다음 일이 있는 곳으로 스스로 걸어간다. 도구 걸이에서는 도구를 가리지 않는 옆자리에 선다
  function approach() {
    const nx = nextSub(); closeV = closeOf(nx); rackV = rackOf(nx); if (!nx) return;
    if (nx.view === 'rack') go(RACK_IDLE[0], RACK_IDLE[1], yawAt(RACK_IDLE[0], RACK_IDLE[1], X.rack[0] + 0.3, X.rack[1]), 'rack');
    else if (nx.view === 'sink') toSink();
    else if (where() !== 'bed') go(-1.0, -0.06, yawAt(-1.0, -0.06, 0, 0.6), 'bed');
    else then(() => camTo('bed'));
    F.busy = true;
  }
  // 한 번 나아간다(쉬운 누르기 · 맞는 곳을 눌렀을 때 · 자동 확인)
  function act(sub = nextSub()) {
    if (F.busy || F.done || F.night || !sub) return false;
    clearHelp(); emit('sub', { step: F.step, sub: F.sub, level: F.level }); closeV = closeOf(sub); rackV = rackOf(sub);
    sub.do(); then(() => { F.sub++; F.idle = 0; F.level = 0; if (F.sub >= subs.length) { carryFix(); setStep(F.step + 1); } else approach(); });
    F.busy = true; return true;
  }
  // 누르기. names = 그 점 아래의 누르는 곳들. 쉬운 누르기면 어디든 한 번 나아간다
  function tap(names, easy) {
    if (F.done || F.night) return null;
    if (cur() === 'bug') { bugPoke(); return 'wait'; }
    if (F.busy) return 'busy';
    const sub = nextSub(); if (!sub) return null;
    if (easy || names.includes(sub.t)) return act(sub) ? 'act' : null;
    // 물 안 주는 날에 물뿌리개를 누르면: 물뿌리개는 들리지 않고 흙이 한 번 밝아진다
    if (cur() === 'nowater' && names.includes('can')) { pulse('bed'); say('wet'); return 'nudge'; }
    // 같은 단계의 다른 차례(셋 가운데 아무거나)는 받아 준다
    const any = subs.findIndex((x, i) => i > F.sub && names.includes(x.t) && free(i));
    if (any > 0) { const [x] = subs.splice(any, 1); subs.splice(F.sub, 0, x); return act(x) ? 'act' : null; }
    pulse(sub.t); F.idle = Math.max(F.idle, F.waitSec * 0.5); return 'nudge';
  }
  const free = (i) => { const id = cur(); if (id === 'wash') return false; if ((id === 'seed' || id === 'water') && F.sub === 0) return false; return true; };

  // ── 도움 네 단계: 기다림 → 밝힘 → 바닥의 발자국과 짧은 말 → 본보기 친구
  const demo = { on: false, t: 0 };
  function clearHelp() { H.want = 0; s.FT.want = 0; if (demo.on) { demo.on = false; s.setGhost(0); friend.G.reach = 0; friend.G.crouch = 0; } }
  function helpTick(dt) {
    const sub = nextSub(); if (!sub || F.busy || F.done || F.night || cur() === 'bug') { F.stuck = false; return; }
    // 물어보기 단추가 있는 단계에서는 기다림이 끝나면 단추가 먼저 뜨고, 도움은 한 박자(hold 초) 늦게 오른다
    F.idle += dt; const W = F.waitSec, hold = opt.hold ? opt.hold() : 0, t = F.idle - hold, lv = t > W * 3 ? 3 : t > W * 2 ? 2 : t > W ? 1 : 0; F.stuck = F.idle > W;
    if (lv > F.level) { F.level = lv; emit('help', lv);
      if (lv >= 1) { const m = HIT[sub.t]; H.at.copy(m.position); H.size = sizeOf(sub.t); H.want = 1; }
      if (lv === 2) { s.footsTo(sub.at[0], sub.at[1]); say(sub.say); }
      if (lv === 3) { demo.on = true; demo.t = 0; s.place(friend, kid.x - 0.45, kid.y - 0.35, kid.yaw); s.play(friend, 'idle', 0); s.walk(friend, pathTo(friend, sub.at[0] - 0.12, sub.at[1] - 0.06), yawAt(sub.at[0], sub.at[1], HIT[sub.t].position.x, -HIT[sub.t].position.z), () => { demo.t = 0.001; }); }
    }
    if (demo.on) {     // 본보기 친구: 그 자리로 걸어가 손을 뻗어 보이고 사라진다. 그리고 아이에게 다시 기회를 준다
      const g = friend.G, low = HIT[sub.t].position.y < 0.45;
      if (demo.t <= 0) s.setGhost(Math.min(1, friend.opacity + dt * 1.5));
      else { demo.t += dt; const k = Math.min(1, demo.t / 0.6), out = Math.max(0, (demo.t - 2.4) / 0.8);
        g.crouch = low ? k * (1 - out) : 0; g.reach = k * (1 - out); g.T.copy(HIT[sub.t].position); s.setGhost(1 - out);
        if (out >= 1) { demo.on = false; s.setGhost(0); g.reach = 0; g.crouch = 0; F.idle = W * 2.2 + hold; F.level = 2; } }
    }
  }

  // ── 무당벌레: 누르지 않는 단계. 잎 위를 걸어 잎 끝에서 날아간다(8초 안팎)
  const bug = { t: 0, poke: 0, end: false };
  function startBug() {
    const p = X.plants[1]; s.bugS.a.copy(B(p[0] - 0.02, p[1] - 0.05, p[2] + 0.33)); s.bugS.b.copy(B(p[0] + 0.14, p[1] - 0.17, p[2] + 0.31)); s.bugS.k = 0; s.bugS.fly = 0; s.bug.visible = true; GS.bug = true; bug.t = 0; bug.poke = 0; bug.end = false;
    const st = [p[0] - 0.36, -0.05]; go(st[0], st[1], yawAt(st[0], st[1], p[0], p[1]), 'bed'); then(() => { s.camTo([0.55, -0.55, 0.72, p[0] + 0.05, p[1] - 0.1, p[2] + 0.3, 0.75]); emit('look', true); });
  }
  function bugPoke() { if (bug.poke > 0 || s.bugS.fly > 0) return; bug.poke = 1; pulse('bug'); say('bug'); emit('poke'); }
  function bugTick(dt) {
    if (cur() !== 'bug' || F.done || bug.end) return; if (kid.path || q.length) return;
    bug.t += dt * s.S.pace; s.bugS.k = Math.min(1, bug.t / 6.5);
    if (bug.poke > 0) { bug.poke = Math.max(0, bug.poke - dt / 1.6); const k = Math.sin(Math.min(1, (1 - bug.poke) * 1.0) * Math.PI); G.reach = 0.55 * k; G.T.copy(s.bug.position); }      // 손을 뻗다가 멈춘다
    if (bug.t > 6.5) { s.bugS.fly = Math.min(1.6, (bug.t - 6.5) / 1.4);
      if (s.bugS.fly >= 1.6) { bug.end = true; s.bug.visible = false; GS.bug = false; G.reach = 0; then(() => { s.camTo('bed'); emit('look', false); }); wait(0.5); then(() => setStep(F.step + 1)); F.busy = true; } }
  }

  // ── 하루가 지나간다: 해가 지고 별이 뜨고 다시 해가 뜬다. 그 사이 조금 자란다
  function night(toDay, end) {
    const to = stageOf(toDay), rain = toDay === 4, D = 6.2; F.night = 1; emit('night', true);
    s.camTo('bed'); kid.holder.visible = false;
    let swapped = false;
    tw(D, (k) => { s.setTime(k); F.night = Math.max(0.001, k);
      if (!swapped && k >= 0.5) { swapped = true; GS.stage = to; GS.tomorrow = false; GS.wet = rain ? [1, 1, 1] : [0, 0, 0]; GS.wetAll = rain ? 1 : 0; GS.weeds = toDay === 3 && opt.weed !== false ? [true, true] : [false, false]; GS.soil = ['flat', 'flat', 'flat']; apply(); }
      if (swapped) { const g = 0.8 + 0.2 * ease((k - 0.5) / 0.5); for (let i = 0; i < 3; i++) s.setStage(i, to, g); if (to >= 5) s.setRipe(ease((k - 0.55) / 0.4)); else s.setRipe(0); }
    }, () => { s.setTime(0); F.night = 0; apply(); emit('night', false); end && end(); });
  }
  // 아이가 걸어 들어온다
  function walkIn() { kid.holder.visible = true; s.place(kid, -2.3, -0.55, Math.PI / 2); s.play(kid, 'idle', 0); let ok = false; then(() => s.walk(kid, pathTo(kid, HOME[0], HOME[1]), HOME[2], () => { ok = true; })); until(() => !ok); }

  // 날을 연다. from = 'fresh'(그날 아침) · 'night'(어제 끝에서 밤을 지나) · 'done'(오늘 할 일을 마친 뒤)
  function startDay(day, from = 'fresh') {
    q.length = 0; clearHelp(); closeV = rackV = null; F.day = day; F.steps = daySteps(day, opt); F.done = false; F.busy = false; F.look = false;
    for (const n of ['trowel', 'can']) s.putHome(n); s.wear(false); props.packet.at = 'home'; s.putHome('packet'); props.packet.o.visible = day === 1; inHand.R = inHand.L = null; Object.assign(G, { reach: 0, reachL: 0, crouch: 0, lean: 0, carry: 0, carryL: 0, nod: 0, rub: 0 });
    resetBasket();
    s.tap.want = 0; foam(0); s.pour.on = 0;
    const prev = Math.max(-1, stageOf(day) - 1);
    if (from === 'night' && day >= 2) { Object.assign(GS, { stage: prev, soil: ['flat', 'flat', 'flat'], wet: day - 1 === 4 ? [1, 1, 1] : [1, 1, 1], wetAll: day - 1 === 4 ? 1 : 0, weeds: [false, false], picked: [], tomorrow: true, bug: false }); apply(); s.setTime(0); emit('day', day); night(day, () => { walkIn(); then(() => setStep(0)); }); F.busy = true; return; }
    Object.assign(GS, { stage: stageOf(day), soil: ['flat', 'flat', 'flat'], wet: day === 4 ? [1, 1, 1] : [0, 0, 0], wetAll: day === 4 ? 1 : 0, weeds: day === 3 && opt.weed !== false ? [true, true] : [false, false], picked: [], tomorrow: false, bug: false });
    s.setTime(0); emit('day', day);
    if (from === 'done') { doneState(); apply(); F.step = F.steps.length; F.done = true; kid.holder.visible = true; s.place(kid, HOME[0], HOME[1], HOME[2]); s.camTo('bed', true); emit('end', { again: true }); return; }
    apply(); kid.holder.visible = true; s.place(kid, HOME[0], HOME[1], HOME[2]); s.camTo('bed', true); setStep(0);
  }
  function resetBasket() { const p = props.basket; p.at = 'home'; p.o.position.copy(p.home); p.o.quaternion.copy(p.homeQ);
    fruits.forEach((f) => { if (f.o.parent !== fruitHome) fruitHome.add(f.o); f.o.rotation.set(0, 0, 0); f.at = 'plant'; f.o.position.copy(f.home); f.o.scale.setScalar(1); }); }
  // 그날 할 일을 마친 화단: 젖은 흙, (심는 날이면) 둔덕, 「내일」 팻말. 따는 날은 빨간 넷이 없고 초록 둘이 남는다
  function doneState() {
    if (F.day === 1) { GS.stage = 0; }
    GS.wet = [1, 1, 1]; GS.weeds = [false, false]; GS.bug = false; GS.tomorrow = F.day < 6; if (F.day === 6) GS.picked = [...s.RED]; if (F.day === 6) { const p = props.basket; if (p.at !== 'home') { p.at = 'free'; p.o.quaternion.identity(); p.o.position.copy(B(X.packet[0], X.packet[1], X.packet[2] - 0.004)); } }
  }
  function finishDay() {
    closeV = rackV = null; F.done = true; doneState(); apply();
    // 끝낼 때: 카메라가 화단으로 돌아가 멈춘다. 물뿌리개는 걸려 있고, 화단에 「내일」 팻말이 선다
    go(HOME[0], HOME[1], HOME[2], 'bed'); then(() => { emit('end', { again: false }); });
    F.busy = true;
  }
  // 한 번 더 살펴보기: 카메라가 화단 가까이 갔다가 돌아온다
  function lookAgain() { if (q.length) return; then(() => { s.camTo(lookView()); emit('look', true); }); wait(3.2); then(() => { s.camTo('bed'); emit('look', false); }); }

  function tick(dt) {
    runQ(dt);
    if (inHand.R === 'can' && G.reach < 0.02 && !q.length) G.carry = 1;
    // 손에 든 열매는 손을 따라간다
    for (const f of fruits) if (f.at === 'hand') f.o.position.copy(s.hand(kid, 'R')).add(V(0, -0.035, 0));
    helpTick(dt); bugTick(dt);
  }

  // 순서 띠의 작은 그림: 그 단계의 장면을 작게 찍는다(찍고 나서 화단을 되돌린다)
  function thumb(id, w = 160, h = 120) {
    const keepKid = kid.holder.visible, keepGS = JSON.parse(JSON.stringify(GS)), P = X.plants[1], tr = props.trowel.o, keepT = [tr.position.clone(), tr.quaternion.clone()], keepTap = s.tap.on;
    kid.holder.visible = false; let v, fov = 34;
    const near = (x, y, z, d = 0.5, hh = 0.32) => [x + d * 0.45, y - d, z + hh, x, y, z];
    if (id === 'tools') { v = [X.rack[0] + 0.5, 0.25, 1.12, X.rack[0] + 0.2, 1.3, 0.92]; fov = 30; }
    else if (id === 'dig') { GS.stage = -1; GS.soil = ['flat', 'hole', 'flat']; apply(); tr.position.copy(B(P[0] + 0.1, P[1] - 0.02, P[2] + 0.3)); tr.rotation.set(0.2, 0, 0.35); v = near(P[0] + 0.03, P[1], P[2] + 0.1, 0.62, 0.4); }
    else if (id === 'seed') { GS.stage = -1; GS.soil = ['flat', 'seed', 'flat']; apply(); v = near(P[0], P[1], P[2] + 0.01, 0.3, 0.24); fov = 28; }
    else if (id === 'cover') { GS.stage = -1; GS.soil = ['mound', 'mound', 'mound']; apply(); v = near(P[0], P[1], P[2] + 0.02, 0.5, 0.32); }
    else if (id === 'water') { v = [X.can_home[0] + 0.25, X.can_home[1] - 0.62, X.can_home[2] + 0.34, X.can_home[0] + 0.06, X.can_home[1], X.can_home[2] + 0.11]; fov = 36; }
    else if (id === 'home') { v = [X.rack[0] + 0.25, -0.35, 1.05, X.rack[0], 1.3, 0.88]; fov = 46; }
    else if (id === 'wash' || id === 'rinse') { s.tap.on = 1; s.tap.want = 1; s.tick(0.001); v = [X.tap[0] + 0.42, X.tap[1] - 0.7, X.tap[2] + 0.28, X.tap[0] + 0.02, X.tap[1], X.tap[2] - 0.08]; fov = 36; }
    else if (id === 'look') { v = [0.3, -0.65, 1.0, 0, 0.58, 0.26]; fov = 46; }
    else if (id === 'weed') { GS.weeds = [true, true]; apply(); v = near(X.weeds[0][0], X.weeds[0][1], X.soil_z + 0.04, 0.34, 0.24); }
    else if (id === 'nowater') { v = near(P[0], P[1], P[2], 0.5, 0.42); }
    else if (id === 'bug') { s.bug.visible = true; s.bugS.a.copy(B(P[0] - 0.02, P[1] - 0.05, P[2] + 0.33)); s.bugS.b.copy(B(P[0] + 0.14, P[1] - 0.17, P[2] + 0.31)); s.bugS.k = 0.5; s.bugS.fly = 0; s.tick(0.001); const b = s.bug.position; v = near(b.x, -b.z, b.y, 0.16, 0.08); fov = 30; }
    else if (id === 'pick') { GS.stage = 5; GS.picked = []; apply(); const f = fruits[0].home; v = near(f.x, -f.z, f.y, 0.3, 0.06); fov = 30; }
    else v = X.cam_bed;
    const c = s.snapshot(v, w, h, fov);
    Object.assign(GS, keepGS); apply(); tr.position.copy(keepT[0]); tr.quaternion.copy(keepT[1]); s.tap.on = keepTap; s.tap.want = keepTap > 0.5 ? 1 : 0; kid.holder.visible = keepKid; s.tick(0.001);
    return c.toDataURL('image/jpeg', 0.85);
  }
  const bedShot = (w = 240, h = 180) => { const kv = kid.holder.visible; kid.holder.visible = false; const c = s.snapshot([0.55, -1.25, 1.0, 0, 0.6, 0.3], w, h, 44); kid.holder.visible = kv; return c.toDataURL('image/jpeg', 0.85); };

  return { state: F, GS, on: (fn) => { listeners.push(fn); }, startDay, tap, act, tick, thumb, bedShot, lookAgain, night, apply, cur, nextSub, pulse, aim: () => aimOf(nextSub()), point(t) { const m = HIT[t]; if (!m) return; H.at.copy(m.position); H.size = sizeOf(t); H.pulse = 1; }, get subs() { return subs; }, get foam() { return foamK; }, help: { get level() { return F.level; } }, inHand };
}
