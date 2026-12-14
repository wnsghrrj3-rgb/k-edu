// 미용실에서 머리 자르기의 여덟 단계. 장면(scene.js)이 내놓은 사람 · 의자 · 도구 · 가운 · 머리카락을 차례로 엮는다.
//   1 들어가서 인사 → 2 기다리기 → 3 의자에 앉기 → 4 가운 두르기 → 5 머리 적시기 → 6 가위로 자르기 → 7 기계로 다듬기(고른 날만) → 8 털고 인사하기
// 틀림은 없다. 다른 곳을 누르면 눌러야 할 곳이 은은하게 밝아질 뿐이다. 도구는 머리에 오기 전에 먼저 만난다(아이가 누르기 전에는 머리로 가지 않는다).
// 가만히 있는 단계(6 · 7)는 누르지 않아도 띠가 차면 넘어간다. 「잠깐만요」를 누르면 미용사가 손을 멈추고, 다시 누르면 이어서 한다.

export const STEP_ID = ['greet', 'wait', 'sit', 'cape', 'spray', 'cut', 'clip', 'bye'];
export const STEP_NAME = { greet: '들어가서 인사', wait: '기다리기', sit: '의자에 앉기', cape: '가운 두르기', spray: '머리 적시기', cut: '가위로 자르기', clip: '기계로 다듬기', bye: '털고 인사하기' };
export const TOOL_NAME = { spray: '분무기', scissors: '가위', clipper: '이발기', brush: '솔' };
const TOOL_OF = { spray: 'spray', cut: 'scissors', clip: 'clipper' };

export function createFlow(s, opt = {}) {
  const { B, V, ease, SP, SPOT, kid, sty, cust, guard, friend, chair, cape, tools, hair, HIT, H } = s;
  const F = { steps: [], step: 0, sub: 0, busy: false, idle: 0, done: false, level: 0, stuck: false, waitSec: opt.wait || 6, machine: !!opt.machine, lv: opt.level || 1,
    waiting: false, meet: null, band: null, paused: false, pauses: 0, still: 0 };
  const listeners = [], emit = (ev, a) => listeners.forEach((f) => f(ev, a));
  const fx = (n) => opt.fx && opt.fx(n), say = (t, who = 'guide') => opt.say && opt.say(t, who), toolSound = (n, how) => opt.tool && opt.tool(n, how);

  // ── 차례로 하는 일(줄)
  const q = [];
  const tw = (d, on, end) => q.push({ d, t: 0, on, end });
  const wait = (d) => tw(d, null, null);
  const then = (fn) => tw(0, null, fn);
  const until = (fn) => q.push({ d: 1, t: 0, hold: fn });      // fn 이 참인 동안 기다린다
  function runQ(dt) {
    let left = dt * s.S.pace, guard2 = 0;
    while (q.length && guard2++ < 40) { const a = q[0]; if (a.hold) { if (a.hold()) break; q.shift(); continue; } if (a.d <= 0) { q.shift(); a.end && a.end(); continue; }
      const use = Math.min(left, a.d - a.t); a.t += use; left -= use; a.on && a.on(ease(a.t / a.d)); if (a.t >= a.d - 1e-6) { q.shift(); a.end && a.end(); } if (left <= 1e-6) break; }
    F.busy = q.length > 0;
  }
  // 걸어가서 돌아설 때까지 기다린다
  const go = (a, x, y, face) => { let ok = false; then(() => { if (!s.walkTo(a, x, y, face, () => { ok = true; })) ok = true; }); until(() => !ok); };
  const sitDown = (a, seat) => { let ok = false; then(() => s.sit(a, seat, () => { ok = true; })); until(() => !ok); };
  const standUp = (a) => { let ok = false; then(() => s.rise(a, () => { ok = true; })); until(() => !ok); };
  const G = (a, key, to, d = 0.4) => { let from = 0; then(() => { from = a.G[key]; }); tw(d, (k) => { a.G[key] = from + (to - from) * k; }); };
  const val = (o, key, to, d) => { let from = 0; then(() => { from = o[key]; }); tw(d, (k) => { o[key] = from + (to - from) * k; }); };

  // 줄과 따로, 때가 되면 한 번 하는 일(보호자가 뒤따라 들어오기 같은 것)
  const whens = [], when = (cond, fn) => whens.push({ cond, fn });
  let nodT = 0;

  // ── 자리와 앉는 곳
  const SOFA = SP.sofa, sofaSeat = (x) => ({ x, y: SOFA.y, top: SOFA.seat, yaw: Math.PI });
  const CHAIR = { x: SP.kid[0], y: SP.kid[1], top: SP.chair[2], yaw: Math.PI / 2, hump: 0.05, chair: true };
  const SIDE = SPOT.chair_side, WORK = SPOT.work, HEAD0 = SP.head;
  const headAt = (dx = 0, dy = 0, dz = 0) => B(HEAD0[0] + dx, HEAD0[1] + dy, HEAD0[2] + dz + s.LIFT * ease(chair.lift));
  const SHOW = () => B(0.62, 4.9, 1.2 + s.LIFT * ease(chair.lift));                    // 도구를 보여 주는 자리: 아이 눈앞(왼쪽 앞)
  const faceKid = (a) => s.yawTo(a.x, a.y, kid.x, kid.y);

  // ── 미용사의 손: 일하는 동안 손이 머리 둘레를 천천히 오간다. 「잠깐만요」면 내린다
  const work = { on: 0, want: 0, tool: null, t: 0, beat: 0, ear: 0 };
  function workTick(dt) {
    work.on += (work.want - work.on) * Math.min(1, dt * 3.2); const g = sty.G, t = (work.t += dt * (work.want > 0.5 ? 1 : 0));
    if (work.on < 0.01 && work.want === 0) return;
    const e = work.ear, who = work.who === 'cust' ? 0 : 1;
    const hx = who ? HEAD0[0] : SP.kid[0], lift = who ? s.LIFT * ease(chair.lift) : 0.12;
    g.TR.copy(B(hx - 0.18 - 0.03 * Math.sin(t * 1.3) + e * 0.02, HEAD0[1] - 0.07 + 0.07 * Math.sin(t * 0.55) + e * 0.05, HEAD0[2] + 0.09 + 0.04 * Math.sin(t * 0.9) - e * 0.1 + lift));
    g.TL.copy(B(hx - 0.1, HEAD0[1] - 0.2, HEAD0[2] - 0.02 + lift)); g.R = work.on; g.L = work.on * (work.tool === 'spray' ? 0.3 : 1);
    g.look = work.on; g.lookAt.copy(B(hx, HEAD0[1], HEAD0[2] + lift));
  }

  // ── 처음 모습: 가게 밖에 아이와 보호자, 안에는 앞 손님이 의자에 앉아 있고 미용사가 빗질을 하고 있다
  function reset() {
    q.length = 0; whens.length = 0; clearHelp(); Object.assign(F, { step: 0, sub: 0, busy: false, idle: 0, done: false, level: 0, stuck: false, waiting: false, meet: null, band: null, paused: false, pauses: 0, still: 0, choosing: false, chosen: false });
    F.steps = STEP_ID.filter((id) => id !== 'clip' || F.machine);
    for (const n in tools) s.putHome(n); s.clearHair(); Object.assign(chair, { rot: 0, lift: 0 }); Object.assign(cape, { on: 0, up: 0 }); s.mist.on = 0; s.roamOff();
    for (const a of [kid, sty, cust, guard]) { a.holder.visible = true; Object.assign(a.G, { bow: 0, nod: 0, wave: 0, lean: 0, R: 0, L: 0, lap: 1, look: 0 }); }
    s.place(kid, ...SPOT.out_kid, Math.PI); s.place(guard, ...SPOT.out_guard, Math.PI); s.place(sty, ...WORK, s.yawTo(WORK[0], WORK[1], HEAD0[0], HEAD0[1]));
    s.seatNow(cust, { x: SP.kid[0], y: SP.kid[1], top: SP.chair[2], yaw: Math.PI, chair: true }, SIDE);
    s.take('comb', 'R'); Object.assign(work, { on: 1, want: 1, tool: 'comb', who: 'cust', t: 0, ear: 0 });
    s.camTo('front', true); H.want = 0; s.FT.want = 0; s.setGhost(0);
  }

  // ── 도구 만나 보기(분무기 · 가위 · 이발기 모두 같은 차례): 선반에서 들고 → 아이 눈앞에 보여 주고 → 이름을 말하고 → 멀리서 작게 소리 한 번
  function meetTool(n) {
    then(() => { work.want = 0; F.meet = { tool: n, phase: 'fetch' }; emit('meet', F.meet); });
    go(sty, ...SPOT.tools, s.yawTo(SPOT.tools[0], SPOT.tools[1], SP.tool[n][0], SP.tool[n][1]));
    then(() => { sty.G.TR.copy(B(...SP.tool[n])); }); G(sty, 'R', 1, 0.4);
    then(() => { for (const k of ['R', 'L']) if (s.inHand[k]) s.putHome(s.inHand[k]); s.take(n, 'R'); if (n === 'scissors') s.take('comb', 'L'); fx('tap'); }); G(sty, 'R', 0, 0.3);
    then(() => s.camTo('meet')); go(sty, ...SPOT.show, s.yawTo(SPOT.show[0], SPOT.show[1], SP.kid[0], SP.kid[1]));
    then(() => { sty.G.TR.copy(SHOW()); sty.G.look = 1; sty.G.lookAt.copy(SHOW()); kid.G.look = 1; kid.G.lookAt.copy(SHOW()); F.meet.phase = 'show'; emit('meet', F.meet); }); G(sty, 'R', 1, 0.6);
    then(() => say(`${TOOL_NAME[n]}예요`, 'adult')); wait(1.5);
    then(() => { F.meet.phase = 'sound'; emit('meet', F.meet); toolSound(n, 'far'); }); if (n === 'scissors') tw(0.5, (k) => { tools.scissors.open = Math.sin(k * Math.PI); }); wait(1.4);
    then(() => { F.meet.phase = 'ready'; emit('meet', F.meet); });
  }
  // 아이가 「이제 해도 돼요」를 누른 뒤: 미용사가 의자 뒤로 돌아가고, 화면은 거울로
  function afterOk() {
    then(() => { say('이제 해도 돼요', 'kid'); F.meet = null; emit('meet', null); kid.G.look = 0; }); G(sty, 'R', 0, 0.4);
    go(sty, ...WORK, s.yawTo(WORK[0], WORK[1], HEAD0[0], HEAD0[1])); then(() => s.camTo('mirror')); wait(0.4);
  }
  // 가만히 있기: 띠가 찬다. 누르지 않아도 넘어간다
  function startBand(n) {
    then(() => { F.band = { tool: n, k: 0, dur: opt.band || (F.lv === 3 ? 22 : s.S.pace < 0.85 ? 18 : 13), said: false }; Object.assign(work, { want: 1, tool: n, who: 'kid', ear: 0, beat: 0 }); F.paused = false; emit('band', F.band); });
    until(() => !!F.band && F.band.k < 1);
    then(() => { work.want = 0; toolSound(n, 'stop'); F.band = null; F.paused = false; emit('band', null); fx('done'); }); wait(0.6);
  }
  function bandTick(dt) {
    const b = F.band; if (!b || F.paused) return; const p = s.S.pace; b.k = Math.min(1, b.k + dt * p / b.dur); F.still += dt;
    work.beat -= dt * p;
    if (b.tool === 'scissors') { tools.scissors.open = Math.max(0, Math.sin((1 - Math.max(0, work.beat) / 1.1) * Math.PI)) * (work.beat > 0.55 ? 1 : 0.2);
      if (work.beat <= 0) { work.beat = 1.1; s.snip(3, Math.sin(work.t) > 0 ? -1 : 1); toolSound('scissors', 'near'); hair.cut = Math.min(1, b.k * 0.75); } }
    if (b.tool === 'clipper') { if (work.beat <= 0) { work.beat = 0.45; s.snip(2, -1); toolSound('clipper', 'near'); hair.cut = Math.min(1, 0.75 + b.k * 0.25); }
      if (!b.said && b.k > 0.45) { b.said = true; say('귀 옆으로 가요', 'adult'); H.at.copy(headAt(-0.11, 0, -0.04)); H.size = 0.16; H.pulse = 1; }      // 귀 옆으로 가기 전에 먼저 알린다
      work.ear += ((b.k > 0.5 ? 1 : 0) - work.ear) * Math.min(1, dt * 1.5); }
  }
  function pause() {      // 「잠깐만요」: 손을 멈추고 도구를 내린다. 다시 누르면 이어서
    if (!F.band) return false;
    F.paused = !F.paused; if (F.paused) { F.pauses++; work.want = 0; toolSound(F.band.tool, 'stop'); say('네, 기다릴게요', 'adult'); } else { work.want = 1; say('다시 할게요', 'adult'); }
    emit('paused', F.paused); return true;
  }

  // ── 단계의 낱 일(sub). t = 누르는 곳(곳을 찾아 누르기) · at = 발자국이 가는 자리 · view = 누르기를 기다리는 화면 · pre = 기다리기 전에 저절로 일어나는 일 · do = 누른 뒤의 일
  const guardIn = () => { s.walkTo(guard, ...SPOT.door_in, null, () => s.walkTo(guard, ...SPOT.sofa_guard, Math.PI, () => s.sit(guard, sofaSeat(SOFA.guard)))); };
  const SUBS = {
    greet: () => [
      { t: 'door', say: 'door', at: SPOT.door_in, view: 'front', walk: true, do() { then(() => s.camTo('front')); go(kid, ...SPOT.door_out, Math.PI); then(() => { s.camTo('room'); when(() => kid.y > 0.3, guardIn); }); go(kid, ...SPOT.door_in, Math.PI); go(kid, ...SPOT.greet, s.yawTo(SPOT.greet[0], SPOT.greet[1], WORK[0], WORK[1])); } },
      { t: 'stylist', say: 'hello', view: 'hello', do() {
        then(() => { work.want = 0; sty.want = faceKid(sty); say('안녕하세요', 'kid'); }); G(kid, 'bow', 1, 0.5); wait(0.5); G(kid, 'bow', 0, 0.5);
        then(() => say('어서 와요', 'adult')); G(sty, 'wave', 1, 0.3); wait(1.1); G(sty, 'wave', 0, 0.3);
        then(() => { sty.want = s.yawTo(WORK[0], WORK[1], HEAD0[0], HEAD0[1]); work.want = 1; }); } },
    ],
    wait: () => [
      { t: 'sofa', say: 'sofa', at: SPOT.sofa_kid, view: 'sofa', walk: true, do() {
        then(() => s.camTo('room')); go(kid, ...SPOT.sofa_kid, Math.PI); sitDown(kid, sofaSeat(SOFA.kid));
        // 기다리기: 누르지 않는다. 앞 손님이 끝나면 넘어간다
        then(() => { F.waiting = true; emit('waiting', true); s.camTo('waiting'); }); wait(opt.waitTurn ?? 5);
        then(() => { work.want = 0; say('다 됐어요', 'adult'); }); wait(0.8); val(chair, 'rot', 1, 1.3); standUp(cust);
        then(() => { s.walkTo(cust, ...SPOT.door_in, null, () => s.walkTo(cust, ...SPOT.door_out, null, () => s.walkTo(cust, ...SPOT.out_far, null, () => { cust.holder.visible = false; }))); });
        wait(1.6); then(() => { sty.want = faceKid(sty); s.putHome('comb'); }); G(sty, 'wave', 1, 0.3); then(() => say('이제 와요', 'adult')); wait(1.0); G(sty, 'wave', 0, 0.3);
        then(() => { F.waiting = false; emit('waiting', false); }); } },
    ],
    sit: () => [
      { t: 'chair', say: 'chair', at: SIDE, view: 'seat', walk: true, do() {
        then(() => s.camTo('seat')); standUp(kid); go(kid, ...SIDE, Math.PI / 2); wait(0.2); sitDown(kid, CHAIR); wait(0.3);
        then(() => s.camTo('mirror')); val(chair, 'rot', 0, 1.5);
        then(() => { sty.want = s.yawTo(WORK[0], WORK[1], HEAD0[0], HEAD0[1]); H.at.copy(B(SP.chair[0], SP.chair[1] - 0.1, 0.3)); H.size = 0.7; H.pulse = 1; say('의자가 올라가요', 'adult'); });      // 올라가기 전에 먼저 알린다
        wait(1.3); val(chair, 'lift', 1, 2.4); wait(0.3); } },
    ],
    cape: () => [
      { t: 'cape', say: 'cape', view: 'cape',
        pre() { then(() => { sty.G.TR.copy(headAt(-0.24, -0.36, -0.2)); sty.G.TL.copy(headAt(-0.46, -0.14, -0.2)); cape.up = 1; }); G(sty, 'R', 1, 0.5); then(() => { sty.G.L = 1; }); val(cape, 'on', 1, 0.7); then(() => say('가운이에요', 'adult')); },      // 두르기 전에 펼쳐 보인다
        do() { then(() => s.camTo('mirror')); val(cape, 'up', 0, 1.1); then(() => fx('tap')); G(sty, 'R', 0, 0.4); then(() => { sty.G.L = 0; }); wait(0.4); } },
    ],
    spray: () => [
      { t: 'tool', say: 'spray', view: 'meet', tool: 'spray', pre() { meetTool('spray'); },
        do() { afterOk(); then(() => { Object.assign(work, { want: 1, tool: 'spray', who: 'kid', ear: 0 }); }); wait(0.7);
          for (let i = 0; i < 3; i++) { then(() => { toolSound('spray', 'near'); s.mist.from.copy(tools.spray.o.position).add(V(0.02, 0.1, 0)); s.mist.to.copy(headAt(0, 0, 0.08)); s.mist.on = 1; }); val(hair, 'wet', (i + 1) / 3, 0.6); then(() => { s.mist.on = 0; }); wait(0.5); }
          then(() => { work.want = 0; }); wait(0.5); } },
    ],
    cut: () => [{ t: 'tool', say: 'scissors', view: 'meet', tool: 'scissors', pre() { meetTool('scissors'); }, do() { afterOk(); startBand('scissors'); } }],
    clip: () => [{ t: 'tool', say: 'clipper', view: 'meet', tool: 'clipper', pre() { meetTool('clipper'); }, do() { afterOk(); startBand('clipper'); } }],
    bye: () => [
      { t: 'cape', say: 'brush', view: 'mirror',
        pre() { then(() => { work.want = 0; }); go(sty, ...SPOT.tools, s.yawTo(SPOT.tools[0], SPOT.tools[1], SP.tool.brush[0], SP.tool.brush[1])); then(() => { for (const k of ['R', 'L']) if (s.inHand[k]) s.putHome(s.inHand[k]); s.take('brush', 'R'); }); go(sty, ...WORK, s.yawTo(WORK[0], WORK[1], HEAD0[0], HEAD0[1])); then(() => say('머리카락을 털어요', 'adult')); },
        do() { then(() => { sty.G.TR.copy(headAt(-0.16, -0.1, -0.16)); }); G(sty, 'R', 1, 0.4);
          for (let i = 0; i < 3; i++) { tw(0.35, (k) => { sty.G.TR.copy(headAt(-0.16 + 0.3 * k, -0.12, -0.16 - 0.03 * Math.sin(k * 3.14))); }); if (i === 0) then(() => { s.brushOff(); fx('tap'); }); tw(0.3, (k) => { sty.G.TR.copy(headAt(0.14 - 0.3 * k, -0.12, -0.16)); }); }
          G(sty, 'R', 0, 0.3); then(() => { sty.G.TR.copy(headAt(0.2, -0.16, 0.2)); sty.G.TL.copy(headAt(-0.2, -0.16, 0.2)); sty.G.L = 1; }); G(sty, 'R', 1, 0.4);
          val(cape, 'up', 1, 0.8); val(cape, 'on', 0, 0.6); then(() => { sty.G.L = 0; cape.up = 0; }); G(sty, 'R', 0, 0.4); then(() => s.camTo('done')); wait(0.8); } },
      { t: 'me', say: 'mirror', view: 'done',
        do() { then(() => say('다 됐어요', 'adult')); then(() => { kid.G.lap = 0; }); G(kid, 'wave', 1, 0.4); wait(1.5); G(kid, 'wave', 0, 0.4); then(() => { kid.G.lap = 1; s.camTo('thanks'); s.walkTo(sty, ...SPOT.hello, null, () => { sty.want = faceKid(sty); }); s.rise(guard, () => s.walkTo(guard, ...SPOT.greet, Math.PI)); }); val(chair, 'lift', 0, 1.6); val(chair, 'rot', 1, 1.3); standUp(kid);
          then(() => { kid.want = faceKid2(); sty.want = faceKid(sty); }); wait(0.6); } },
      { t: 'stylist', say: 'thanks', view: 'thanks',
        do() { then(() => say('감사합니다', 'kid')); G(kid, 'bow', 1, 0.5); wait(0.5); G(kid, 'bow', 0, 0.5); then(() => say('또 와요', 'adult')); G(sty, 'wave', 1, 0.3);
          then(() => { s.camTo('room'); when(() => kid.y < 0.2, () => s.walkTo(guard, ...SPOT.door_in, null, () => s.walkTo(guard, ...SPOT.out_guard, 0))); });
          go(kid, ...SPOT.door_in, 0); then(() => { sty.G.wave = 0; s.camTo('front'); }); go(kid, ...SPOT.door_out, 0); go(kid, ...SPOT.out_kid, 0); then(() => s.camTo('end')); wait(1.2); } },
    ],
  };
  const faceKid2 = () => s.yawTo(kid.x, kid.y, sty.x, sty.y);

  let subs = [];
  const cur = () => F.steps[F.step];
  const nextSub = () => subs[F.sub] || null;
  function setStep(n) {
    F.step = n; F.sub = 0; F.idle = 0; F.level = 0; clearHelp();
    if (n >= F.steps.length) { F.done = true; emit('end', {}); return; }
    // 수준 층 3 · 살펴보고 정하기: 기계까지 할지를 아이가 고른다(그림 둘). 고를 때까지 미용사는 기다린다
    if (cur() === 'clip' && F.lv === 3 && opt.choose && !F.chosen) { F.choosing = true; emit('choose', true); return; }
    subs = SUBS[cur()](); emit('step', n); approach();
  }
  // 다음 일을 기다리는 모습으로: 화면을 맞추고, 미리 일어날 일(pre)을 한다
  function approach() {
    const nx = nextSub(); if (!nx) return; s.roamOff();
    then(() => { if (nx.view && !(nx.tool)) s.camTo(nx.view); }); if (nx.pre) nx.pre();
    then(() => { F.idle = 0; emit('ready', nx); }); F.busy = true;
  }
  function act(sub = nextSub()) {
    if (F.busy || F.done || !sub) return false;
    const lv = F.level; clearHelp(); s.roamOff(); emit('sub', { step: F.step, sub: F.sub, level: lv, say: sub.say });
    sub.do(); then(() => { F.sub++; F.idle = 0; F.level = 0; if (F.sub >= subs.length) setStep(F.step + 1); else approach(); });
    F.busy = true; return true;
  }
  // 누르기. names = 그 점 아래의 누르는 곳들 · floor = 그 점 아래의 바닥. 쉬운 누르기면 어디든 한 번 나아간다
  function tap(names, easy, floor) {
    if (F.done) return null;
    if (F.band || F.waiting) { if (F.waiting && nodT <= 0) nodT = 1; return 'wait'; }      // 기다리는 단계: 눌러도 띠는 멈추지 않고, 꾸짖지 않는다
    if (F.busy) return 'busy';
    const sub = nextSub(); if (!sub) return null;
    if (easy || names.includes(sub.t)) return act(sub) ? 'act' : null;
    if (sub.walk && floor && !names.length) return s.roamTo(floor[0], floor[1]) ? 'roam' : null;      // 곳을 찾아 누르기: 바닥을 누르면 그곳으로 걸어간다
    pulse(sub.t); F.idle = Math.max(F.idle, F.waitSec * 0.5); return 'nudge';
  }

  // ── 도움 네 단계: 기다림 → 밝힘 → 발자국과 짧은 말 → 본보기 친구
  const SHORT = { door: '문을 열어요', hello: '인사해요', sofa: '의자에 앉아요', chair: '큰 의자에 앉아요', cape: '가운을 둘러요', spray: '이제 해도 돼요', scissors: '이제 해도 돼요', clipper: '이제 해도 돼요', brush: '머리카락을 털어요', mirror: '거울을 봐요', thanks: '인사해요' };
  const SIZE = { door: 1.3, stylist: 1.0, sofa: 1.3, chair: 1.0, cape: 0.6, tool: 0.3, me: 0.5 };
  const demo = { on: false, t: 0 };
  const pulse = (t) => { const m = HIT[t]; if (!m) return; H.at.copy(m.position); H.size = SIZE[t] || 0.4; H.pulse = 1; };
  function clearHelp() { H.want = 0; s.FT.want = 0; if (demo.on) { demo.on = false; s.setGhost(0); friend.G.R = 0; } }
  function helpTick(dt) {
    const sub = nextSub(); if (!sub || F.busy || F.done) { F.stuck = false; return; }
    F.idle += dt; const W = F.waitSec, hold = opt.hold ? opt.hold() : 0, t = F.idle - hold, lv = t > W * 3 ? 3 : t > W * 2 ? 2 : t > W ? 1 : 0; F.stuck = F.idle > W;
    if (lv >= 1 && H.want) H.at.copy(HIT[sub.t].position);
    if (lv > F.level) { F.level = lv; emit('help', lv);
      if (lv >= 1) { if (s.roam.on) { s.roamOff(); s.camTo(sub.view); } H.at.copy(HIT[sub.t].position); H.size = SIZE[sub.t] || 0.4; H.want = 1; }
      if (lv === 2) { if (sub.at) s.footsTo(sub.at[0], sub.at[1]); say(SHORT[sub.say] || '', 'guide'); }
      if (lv === 3) { demo.on = true; demo.t = 0; const p = sub.at ? [kid.x - 0.4, kid.y - 0.3] : [1.5, 4.85]; s.place(friend, p[0], p[1], sub.at ? kid.yaw : s.yawTo(p[0], p[1], SP.kid[0], SP.kid[1])); friend.holder.visible = true;
        if (sub.at) s.walkTo(friend, sub.at[0] - 0.1, sub.at[1] - 0.1, null, () => { demo.t = 0.001; }); else demo.t = 0.001; }
    }
    if (demo.on) {     // 본보기 친구: 그 자리로 가서 손을 뻗어 보이고 사라진다. 그리고 아이에게 다시 기회를 준다
      const g = friend.G;
      if (demo.t <= 0) s.setGhost(Math.min(1, friend.opacity + dt * 1.5));
      else { demo.t += dt; const k = Math.min(1, demo.t / 0.6), out = Math.max(0, (demo.t - 2.4) / 0.8); s.setGhost(Math.min(1, Math.max(friend.opacity, k)) * (1 - out));
        g.R = k * (1 - out); g.TR.copy(HIT[sub.t].position); friend.want = s.yawTo(friend.x, friend.y, HIT[sub.t].position.x, -HIT[sub.t].position.z);
        if (out >= 1) { demo.on = false; s.setGhost(0); g.R = 0; F.idle = W * 2.2 + hold; F.level = 2; } }
    }
  }

  function tick(dt) {
    runQ(dt); workTick(dt); bandTick(dt); helpTick(dt);
    for (let i = whens.length - 1; i >= 0; i--) if (whens[i].cond()) whens.splice(i, 1)[0].fn();
    if (nodT > 0) { nodT = Math.max(0, nodT - dt * 1.2); kid.G.nod = Math.sin((1 - nodT) * Math.PI) * 0.25; }      // 기다리는 동안 누르면 고개를 한 번 끄덕일 뿐이다
  }
  function choose(yes) { if (!F.choosing) return; F.choosing = false; F.chosen = true; emit('choose', false); if (!yes) { F.steps = F.steps.filter((x) => x !== 'clip'); F.machine = false; emit('steps', F.steps); } setStep(F.step); }
  function start() { reset(); setStep(0); }
  // 기계까지 할지를 바꾼다(그 단계에 닿기 전에만)
  function setMachine(on) { const at = F.steps.indexOf('clip'), idx = F.steps.indexOf('cut'); if (F.done || (F.step > idx) || on === F.machine) return false; void at; F.machine = on; const id = cur(); F.steps = STEP_ID.filter((x) => x !== 'clip' || on); F.step = F.steps.indexOf(id); emit('steps', F.steps); return true; }

  return { state: F, on: (fn) => { listeners.push(fn); }, start, reset, tap, act, tick, pause, choose, cur, nextSub, pulse, setMachine, point: pulse, get subs() { return subs; }, work, aim: () => (nextSub() ? nextSub().t : null) };
}
