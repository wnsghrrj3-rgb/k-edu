// 버스 타고 가기의 차례. 여덟 단계: 기다리기 · 번호 보기 · 멈추면 타기 · 카드 찍기 · 자리에 앉기 · 타고 가기 · 벨 누르기 · 멈추면 내리기.
// 차례는 위에서 아래로 읽히는 한 줄의 이야기(script)다. 누르기를 기다리는 곳(tapOn)과 가만히 있는 곳(still)만 멈춘다.
//   도움 네 단계: 기다림 → 밝힘 → 발자국과 짧은 말 → 본보기(친구가 먼저 해 보이거나 보호자가 가리킨다). 그래도 가만히 있으면 보호자가 같이 한다. 틀림 표시는 없다.
//   지키는 것: 아이는 늘 노란 선 뒤에 선다 · 버스가 다 멈추고 문이 다 열린 뒤에야 문이 눌린다 · 앉은(잡은) 뒤에야 버스가 떠난다 · 벨은 한 번.
// 버스 안의 자리와 정류장의 자리는 모두 버스 좌표(route.js)로 적는다. 버스 밖에 선 사람은 세계 좌표로 움직인다(버스가 와도 따라 움직이지 않게).
import { makeRouter, spotsOf, LANE_Y, LINE_Y, STOP_A, STOP_D, POLE_D } from './route.js?v=1';
import { BASE, lookOf, annOf } from './setup.js?v=2';

export const STEP_NAME = { wait: '기다리기', num: '번호 보기', board: '멈추면 타기', card: '카드 찍기', seat: '자리에 앉기', ride: '타고 가기', bell: '벨 누르기', off: '멈추면 내리기' };
export const TODAY = { on: ['wait', 'num', 'board', 'card', 'seat'], off: ['ride', 'bell', 'off'], all: ['wait', 'num', 'board', 'card', 'seat', 'ride', 'bell', 'off'] };
export const TODAY_NAME = { on: '타기까지', off: '내리기만', all: '처음부터 끝까지' };
export const NAME = '별이';
// 사람들이 하는 말(말풍선 · 말소리). 소리 파일로 만들 때 이 표를 읽는다. who: kid 아이 · guard 보호자 · bus 버스의 안내 소리
//   우리 버스의 이름 · 정류장 이름이 든 말은 맞춘 값(setup.js)으로 짓는다. 처음 값이면 예전 문장 그대로다(녹음된 말소리가 그대로 쓰인다)
export const sayOf = (st = BASE) => { const L = lookOf(st); return {
  pre_door: ['guard', '문이 치익 하고 열려요'], back: ['guard', '한 걸음 뒤로'], ours: ['guard', '우리 버스예요'], wait: ['guard', '기다려요'],
  not_ours: ['guard', `우리는 ${L.ours.name}이에요`], not_this: ['kid', '이 버스 아니에요'],
  not_yet: ['guard', '우리는 아직이에요'], bell_early: ['guard', `아직이에요. ${st.via[1]} 다음이에요`], bell_done: ['guard', '눌렀어요. 이제 기다려요'], next_off: ['guard', '다음에 내려요'],
  ann_bakery: ['bus', annOf(st.via[0], BASE.via[0])], ann_play: ['bus', annOf(st.via[1], BASE.via[1])], ann_library: ['bus', annOf(st.to, BASE.to)],
  muff: ['guard', '귀 덮개를 써요'], arrived: ['guard', '다 왔어요'],
}; };
export const SAY = sayOf(BASE);
// 도움이 길을 알려 줄 때의 짧은 말
export const NUDGE = { plate: '번호를 봐요', door: '문으로 타요', card: '카드를 대요', seat: '자리에 앉아요', pole: '기둥을 잡아요', bell: '벨을 눌러요', rdoor: '문으로 내려요' };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function createFlow(s, opt = {}) {
  const { BD, kid, guard, driver, pal, p1, p2, ghost, bus3, bus7, tr, B, V, PB, fxs } = s;
  const P = spotsOf(BD), routeA = makeRouter(BD, 'a'), routeD = makeRouter(BD, 'd');
  const df = BD.doors.front, dr = BD.doors.rear, FX = (df.x0 + df.x1) / 2, DX = (dr.x0 + dr.x1) / 2, XA = STOP_A - FX, XD = STOP_D - DX;
  const U1 = 46, U2 = 95, UD = XD - XA, PANO = 104;      // 빵집 · 놀이터까지 흘러갈 거리(m). 도서관은 UD + 104·n: 그때 길가 그림이 진짜 동네와 꼭 맞는다
  const level = opt.level || 1, todayKey = TODAY[opt.do] ? opt.do : 'all', noSeat = !!opt.noSeat, FL = BD.floor, PI = Math.PI;
  const F = { steps: [...TODAY[todayKey]], step: 0, id: TODAY[todayKey][0], busy: true, idle: 0, level: 0, stuck: false, done: false, waitSec: opt.wait || 5, wait: null, hold: null, t: 0, at: 'a', auto: false,
    hands: false, doorF: false, doorR: false, palClear: false, seated: false, other: false, notOurs: false, cardK: 0, cardOn: false, pressing: false, autoHold: false, loud: false,
    earlyDoor: 0, earlyOff: 0, bellEarly: 0, bellAfter: 0, bellRings: 0, bellAt: '', wrongDoor: 0, cardWith: false, lineBad: 0, roadSteps: 0, movedUnseated: 0, noise: 0, stops: 0, ridePhase: '' };
  const listeners = [], emit = (ev, a) => listeners.forEach((fn) => fn(ev, a));
  const K = BD.seats.kid, G = BD.seats.guardian, R = BD.seats.right, seatAt = (x, y) => ({ x, y, h: BD.seat_top, yaw: PI / 2 });
  const SEAT = { kid: seatAt(K[0], K[1]), guard: seatAt(G[0], G[1]), pal: seatAt(R[1][0], R[1][1]), p1: seatAt(0.2, 0.98), p2: seatAt(-1.6, 0.52), palNo: seatAt(0.2, 0.52), driver: { x: BD.driver_hip[0], y: BD.driver_hip[1], h: BD.driver_hip[2], yaw: PI / 2 } };
  const knee = (seat) => [seat.x + 0.37, seat.y], aisleAt = (seat, y = 0.02) => [seat.x + 0.37, y];
  const POLE = BD.pole_hold, P_K = [POLE[0] + 0.38, POLE[1] + 0.06], P_G = [POLE[0] + 0.98, -0.08];
  let route = routeA;
  const baseX = () => (F.at === 'd' ? XD : XA);
  const L2W = (p) => [p[0] + baseX(), p[1] + LANE_Y], here = (a) => (a.ride ? [a.x, a.y] : [a.x - baseX(), a.y - LANE_Y]);

  // ── 카메라 자리. 정류장은 세계 좌표(블렌더), 버스 안은 버스 좌표(bus: true, 버스를 따라간다)
  { const ka = XA + P.wait_k[0], kd = XD + P.off_k[0];
    Object.assign(s.VIEWS, {
      stop: { v: [ka + 1.75, -14.5, 1.78, ka - 2.3, -10.6, 1.12, 1.16] },                       // 가: 아이 어깨 뒤에서 찻길 쪽
      come: { v: [ka + 2.47, -13.54, 1.78, ka - 3.01, -10.19, 1.2, 1.16] },                       // 번호 보기: 「가」에서 오른쪽으로 1.2m 옮긴 자리. 정류장 기둥의 판이 버스 앞 번호 판을 가리지 않고, 보호자의 말풍선도 번호 판 왼쪽에 놓인다
      door: { v: [STOP_A + 2.35, -14.6, 1.7, STOP_A - 0.5, -11.3, 1.25, 0.92] },          // 나: 앞문 · 계단 두 칸 · 번호 판
      card: { bus: true, v: [2.3, -0.7, FL + 1.5, 3.3, 0.05, FL + 0.85, 1.05] },
      aisle: { bus: true, v: [3.0, -0.95, FL + 1.7, K[0], 0.75, FL + 0.55, 1.2] },   // 다: 통로 쪽에서 자리들
      ride: { bus: true, v: [2.9, 0.42, FL + 1.3, 1.25, 1.2, FL + 1.36, 1.3] }, // 아이 · 보호자 · 창 · 벨 · 정류장 띠가 한 화면에
      hold: { bus: true, v: [-0.62, -0.98, FL + 1.78, 0.95, 0.25, FL + 0.95, 1.2] },
      holdoff: { bus: true, v: [-1.75, 0.95, FL + 1.85, 0.0, -0.8, FL + 0.9, 1.15] },
      rear: { bus: true, v: [3.2, 0.92, FL + 1.62, 0.2, -0.45, FL + 0.85, 1.2] },
      off: { v: [kd + 2.6, -14.72, 1.78, kd - 1.6, -11.0, 1.1, 1.16] },                           // 라: 내리는 정류장
    }, opt.views || {}); }

  // ── 줄글을 틀마다 조금씩 나아가게 하는 것들
  function* secs(n) { let t = 0; while (t < n) t += (yield) || 0; }
  function* until(fn, max = 60) { let t = 0; while (!fn() && t < max) t += (yield) || 0; }
  const bg = []; const spawn = (g) => { g.next(); bg.push(g); };      // 뒤에서 함께 도는 일(버스가 와서 서는 것 · 다른 손님이 타고 내리는 것)
  const go = (a, to, face = null, then = null, direct = false) => { const path = direct ? [to] : route(here(a), to); s.walk(a, a.ride ? path : path.map(L2W), face, then); };
  function* walkTo(a, to, face = null, direct = false) { let ok = false; go(a, to, face, () => { ok = true; }, direct); yield* until(() => ok, 40); }
  const SAYS = opt.says || SAY;
  const say = (key) => { const [who, text] = SAYS[key]; return opt.bubble ? opt.bubble(who, text) : 1.2; };
  function* talk(key, extra = 0.35) { yield* secs(Math.max(0.9, say(key)) + extra); }
  function* sitDown(a, seat) { s.sit(a, seat); yield* until(() => a.sitK >= 1, 6); }
  function* standUp(a, at) { s.stand(a, at[0], at[1]); yield* until(() => a.sitK <= 0, 6); a.seat = null; }
  function setStep(id) { F.step = F.steps.indexOf(id); F.id = id; F.idle = 0; F.level = 0; F.stuck = false; emit('step', F.step); }
  const fx = (n) => { if (opt.fx) opt.fx(n); };

  // 누르기를 기다린다. target: 누를 곳의 이름. ready(): 아직 누를 때가 아니면 false(그때 누르면 early 가 일어난다). stand: 본보기 친구가 걸어가 보일 자리
  function* tapOn(target, o = {}) {
    F.wait = { target, ...o }; F.tapped = false; F.auto = false; F.busy = false; F.idle = 0; F.level = 0; F.stuck = false; emit('wait', F.wait);
    while (!F.tapped) yield;
    const auto = F.auto; F.auto = false; if (auto) emit('with', F.id); clearHelp(); F.wait = null; F.busy = true; F.stuck = false; emit('wait', null); if (!auto) fx('tap'); return auto;
  }
  // 누르지 않고 기다리는 곳. 눌러도 꾸짖지 않는다(poke 가 있으면 그 일이 일어난다)
  function* still(sec, poke = null) { F.hold = { poke }; F.busy = false; F.idle = 0; let t = 0; while (t < sec) t += (yield) || 0; F.hold = null; F.busy = true; }
  function* stillUntil(fn, poke = null, max = 90) { F.hold = { poke }; F.busy = false; F.idle = 0; let t = 0; while (!fn() && t < max) t += (yield) || 0; F.hold = null; F.busy = true; }

  // ── 도움 네 단계
  const gh = { on: false, t: 0, phase: 0 }, point = { on: false, t: 0 };
  function clearHelp() { s.setHint(null); s.setFeet(null); if (gh.on) { gh.on = false; s.setOpacity(ghost, 0); s.setShown(ghost, false); } pointOff(); }
  const free = () => (F.hands ? 'L' : 'R');      // 보호자의 빈손(정류장에서는 오른손으로 아이의 손을 잡고 있다)
  const pointOff = () => { if (!point.on) return; point.on = false; s.reach(guard, free(), null); s.lookAt(guard, null); };
  const hitPos = (name) => { const h = s.HIT[name]; return h ? h.getWorldPosition(V()) : kid.head.clone(); };
  const pointAt = (p, side = 'R') => { const c = guard.chest.clone(); s.lookAt(guard, p); s.reach(guard, side, c.add(p.clone().sub(c).setLength(0.5)), 0.4); };
  const feetTo = (stand) => { const pts = [here(kid), ...route(here(kid), stand)].map((p) => [p[0] + (kid.ride ? bus3.x : baseX()), p[1] + LANE_Y]); s.setFeet(pts); };
  function helpTick(dt) {
    if (!F.wait || F.busy) { pointOff(); return; } const w = F.wait, hold = opt.hold ? opt.hold() : 0, W = w.W || F.waitSec;
    if (w.ready && !w.ready()) { F.idle = 0; return; }       // 아직 누를 때가 아니면 도움의 시계가 가지 않는다
    F.idle += dt; F.stuck = F.idle > W * 0.7;
    const lv = gh.on || point.on ? 3 : F.idle > W * 3.3 + hold ? 3 : F.idle > W * 2 + hold ? 2 : F.idle > W + hold ? 1 : 0;
    if (lv > F.level) { F.level = lv; emit('help', lv);
      if (lv >= 1) s.setHint(w.target);
      if (lv === 2) { if (w.stand) feetTo(w.stand); if (opt.say && NUDGE[w.target]) opt.say(NUDGE[w.target]); }
      if (lv === 3) {
        if (w.stand && !w.point) { gh.on = true; gh.t = 0; gh.phase = 0; const h = here(kid); s.place(ghost, h[0] + 0.42, h[1] - 0.05, kid.yaw, true); ghost.ride = kid.ride; if (!kid.ride) { ghost.x = kid.x + 0.42; ghost.y = kid.y - 0.05; }
          s.setShown(ghost, true); s.setOpacity(ghost, 0.02); go(ghost, w.stand, w.face ?? null, () => { gh.phase = 1; gh.t = 0; }); }
        else { point.on = true; point.t = 0; pointAt(hitPos(w.target), kid.ride && F.seated ? 'L' : free()); } } }
    // 본보기가 끝나도 가만히 있으면 보호자가 같이 한다(같이 한 것으로 남는다)
    if (point.on) { point.t += dt; if (point.t > 2.6) { pointOff(); F.auto = true; F.tapped = true; } }
    if (gh.on) { gh.t += dt; if (gh.phase === 0) s.setOpacity(ghost, Math.min(0.55, ghost.opacity + dt * 1.2));
      else if (gh.t > 0.9) { s.setOpacity(ghost, Math.max(0, ghost.opacity - dt * 1.2)); if (ghost.opacity <= 0.01) { gh.on = false; s.setShown(ghost, false); F.auto = true; F.tapped = true; } } }
  }

  // ── 버스가 길을 달린다(정류장에 오고 떠날 때). 타고 가는 동안은 버스가 아니라 길이 흐른다(tr)
  const drv = new Map();
  const drive = (b, to, vmax = 6.2, acc = 1.25) => drv.set(b, { to, vmax, acc });
  function driveTick(dt) {
    for (const [b, d] of drv) { const dist = d.to - b.x;
      if (dist <= 0.003) { b.x = d.to; b.v = 0; drv.delete(b); continue; }
      const want = Math.min(d.vmax, Math.sqrt(2 * d.acc * 0.7 * dist) + 0.05); b.v += clamp(want - b.v, -d.acc * 2.2 * dt, d.acc * dt); if (b.v * dt > dist) b.v = dist / Math.max(dt, 1e-4); }
  }
  const stopped = (b) => !drv.has(b) && b.v === 0;
  // 길이 흐른다: U 까지 T 초에 부드럽게 갔다 선다(처음과 끝의 빠르기 · 빨라지기가 0 이라 덜컹하지 않는다)
  const mv = { u0: 0, U: 0, D: 0, T: 0, t: 0, v0: 0, on: false, fresh: false, cruise: null };
  const moveTo = (U, T, v0 = 0) => Object.assign(mv, { U, T, t: 0, v0: Math.min(v0, 1.9 * (U - tr.u) / T), on: true, fresh: true, cruise: null });
  function flowTick(dt) {
    if (mv.on) { if (mv.fresh) { mv.fresh = false; mv.u0 = tr.u; mv.D = mv.U - tr.u; }
      mv.t = Math.min(mv.T, mv.t + dt); const k = mv.t / mv.T, S5 = k * k * k * (k * (6 * k - 15) + 10), g = k - k * k * k * k * (k * k - 3 * k + 2.5);      // 처음 빠르기 v0 에서 부드럽게 이어 받아, 끝에서는 빠르기도 빨라지기도 0 이 된다
      const u = mv.u0 + mv.v0 * mv.T * g + (mv.D - 0.5 * mv.v0 * mv.T) * S5;
      tr.v = Math.max(0, (u - tr.u) / Math.max(dt, 1e-4)); if (mv.t >= mv.T) { mv.on = false; mv.done = true; } }
    else if (mv.cruise != null) tr.v += clamp(mv.cruise - tr.v, -1.2 * dt, 0.9 * dt);
    else if (mv.done) { tr.v = 0; mv.done = false; }
  }
  function* runTo(U, T) { moveTo(U, T); yield* until(() => !mv.on, T + 5); yield; tr.v = 0; tr.u = U; }

  // ── 문
  const openDoor = (b, d) => { b.door[d + 'w'] = 1; fx('door'); }, closeDoor = (b, d) => { b.door[d + 'w'] = 0; fx('door'); };
  // 아직 누를 때가 아닌데 문을 눌렀다: 노란 선이 밝아지고 보호자가 손바닥을 들어 「기다려요」 한다
  let palmT = 0;
  function early(kind) {
    if (kind === 'door') { F.earlyDoor++; fxs.lineWant = 1; s.lineGlowAt(baseX() + P.wait_k[0]); } else F.earlyOff++;
    palmT = 2.2; const c = guard.chest.clone().addScaledVector(s.fwdOf(guard), 0.3).add(V(0, 0.16, 0)); s.reach(guard, free(), c, 0.1); s.lookAt(guard, kid.head); say('wait'); emit('early', kind);
  }

  // ── 다른 손님. 먼저 와 있던 친구(pal)가 앞서 타고, 놀이터에서 내린다. 앉아 있던 손님(p1)은 빵집에서 내린다
  function* palBoard() {
    yield* secs(0.5); s.toBus(pal); pal.keep = false; let n = 0; const seat = noSeat ? SEAT.palNo : SEAT.pal;
    s.walk(pal, [...route(here(pal), P.f_out), P.f_step, P.f_in, P.card_p], null, () => { n = 1; }); yield* until(() => n === 1, 20);
    s.reach(pal, 'R', PB(BD.card[0], BD.card[1], BD.card[2] + 0.03), 0.3); yield* secs(0.8); fx('beep'); fxs.cardWant = 1; yield* secs(0.7); fxs.cardWant = 0; s.reach(pal, 'R', null);
    go(pal, aisleAt(seat, noSeat ? 0.05 : -0.05), null, () => { n = 2; }); yield* until(() => pal.x < 2.75, 10); F.palClear = true; yield* until(() => n === 2, 20);
    yield* walkTo(pal, knee(seat), PI / 2, true); yield* sitDown(pal, seat);
  }
  function* alight(a, seat, side) {
    yield* standUp(a, knee(seat)); yield* walkTo(a, aisleAt(seat, side), null, true); yield* walkTo(a, [P.r_aisle[0], side]); let n = 0;
    s.walk(a, [P.r_in, P.r_step, P.r_out, [P.r_out[0] + 0.5, -2.75], [P.r_out[0] + 3.4, -2.85]], null, () => { n = 1; }); yield* until(() => a.y < -1.6, 12); a.carry = true; F.alighted = true; yield* until(() => n === 1 || tr.v > 0, 12);
    yield* until(() => a.x < -30, 40); s.setShown(a, false); a.carry = false;
  }

  // ── 처음 자리
  const seatNow = (a, seat) => { s.place(a, seat.x, seat.y, seat.yaw, true); s.sit(a, seat, true); a.fromX = a.x; a.fromY = a.y; a.fromZ = a.z; };
  function crowd() { const L = BD.seats.left, spots = noSeat ? [L[0], L[1], L[2], L[3], R[0], R[1]] : []; s.extras.forEach((e, i) => { if (spots[i]) { seatNow(e, seatAt(spots[i][0], spots[i][1])); s.setShown(e, true); } else s.setShown(e, false); }); }
  function setup() {
    for (const a of [ghost]) { s.setShown(a, false); s.setOpacity(a, 0); }
    seatNow(driver, SEAT.driver); if (noSeat) s.poleBell();
    seatNow(p1, SEAT.p1); seatNow(p2, SEAT.p2); crowd(); s.lookAt(p2, PB(-3, -3, 1.2));
    bus7.o.visible = false; bus7.x = -90; tr.u = 0; tr.v = 0; tr.k = tr.want = 0; s.strip.pos = 0;
    if (todayKey === 'off') {      // 내리기만: 버스 안, 빵집을 지난 곳에서 시작한다
      F.at = 'a'; bus3.x = XA; seatNow(pal, noSeat ? SEAT.palNo : SEAT.pal); s.setShown(p1, false);
      if (noSeat) { s.place(kid, P_K[0], P_K[1], -PI / 2, true); s.place(guard, P_G[0], P_G[1], -PI / 2, true); F.holding = true; } else { seatNow(kid, SEAT.kid); seatNow(guard, SEAT.guard); }
      F.seated = true; tr.u = U1; tr.k = tr.want = 1; s.strip.pos = 1; s.camTo(noSeat ? 'hold' : 'ride', true); s.focus.x = bus3.x; return;
    }
    F.at = 'a'; bus3.x = XA - 80; bus3.v = 0; bus3.o.visible = false;
    s.place(kid, ...L2W(P.wait_k), PI); s.place(guard, ...L2W(P.wait_g), PI); s.place(pal, ...L2W(P.wait_p), PI); F.hands = true; s.lookAt(pal, B(XA - 30, LANE_Y, 1.5));
    s.camTo('stop', true); s.focus.x = STOP_A;
  }
  // 관문 1 의 그림 둘: 정류장(멈춘 초록 버스 · 노란 선 뒤에 손잡은 아이와 보호자) · 버스 안(앉은 아이와 보호자 · 창 · 벨 · 띠 · 기사)
  function pose(which) {
    setup(); bus3.o.visible = true; bus3.x = XA; bus3.v = 0;
    if (which === 'stop') { bus3.door.f = bus3.door.fw = 1; s.lookAt(kid, PB(BD.plates.side.c[0], BD.plates.side.c[1], BD.plates.side.c[2])); s.lookAt(guard, kid.head); seatNow(pal, SEAT.pal); s.camTo('stop', true); }
    else { seatNow(kid, SEAT.kid); seatNow(guard, SEAT.guard); seatNow(pal, SEAT.pal); F.hands = false; tr.k = tr.want = 1; tr.u = 30; s.strip.pos = 0.6; s.lookAt(kid, PB(BD.bell[0], BD.bell[1], BD.bell[2])); s.lookAt(guard, kid.head); s.camTo('ride', true); }
  }

  // ── 여덟 단계
  const has = (id) => F.steps.includes(id);
  function* arriveA(b) {      // 버스가 와서 선다. 다 멈춘 뒤에 문이 열린다
    b.o.visible = true; b.x = XA - 37; b.v = 5.2; drive(b, XA); yield* until(() => stopped(b), 60); yield* secs(0.5); openDoor(b, 'f'); yield* until(() => b.door.f >= 0.99, 5); if (b === bus3) { F.doorF = true; spawn(palBoard()); } else F.door7 = true;
  }
  function* stepBack() { kid.keep = guard.keep = pal.keep = true; say('back'); go(guard, P.back_g, PI, null, true); go(pal, P.back_p, PI, null, true); yield* walkTo(kid, P.back_k, PI, true); }
  function* script() {
    yield* secs(0.3);
    if (has('wait')) {
      // 1 기다리기: 노란 선 뒤에서 기다린다(누르지 않는다). 버스가 오기 전에 문 소리를 미리 알려 준다
      setStep('wait'); const T = opt.waitLen || 7;
      yield* still(T * 0.35); F.hold = {}; F.busy = false; s.lookAt(guard, kid.head); yield* talk('pre_door', 0.4); s.lookAt(guard, null); yield* still(T * 0.3);
      // (수준 층 3) 주황 7번이 먼저 온다. 타지 않고 보낸다
      if (level === 3) {
        spawn(arriveA(bus7)); F.watch = bus7; yield* stillUntil(() => XA - bus7.x < 17, null, 40); s.camTo('come'); yield* stepBack(); emit('match', 'other');
        F.other = true; F.notOurs = false; emit('other', true);
        const poke = (names) => { if (names.includes('door7') && !F.notOurs) { F.wrongDoor++; emit('cardglow'); say('not_ours'); } };
        yield* stillUntil(() => F.notOurs || !!F.door7, poke, 40); let t = 0; F.hold = { poke }; F.busy = false; while (!F.notOurs && t < (opt.otherWait || 12)) t += (yield) || 0; F.hold = null; F.busy = true;
        if (F.notOurs) { yield* talk('not_this', 0.2); F.choseNot = true; } else { s.lookAt(guard, kid.head); yield* talk('not_ours', 0.2); s.lookAt(guard, null); }
        F.other = false; emit('other', false); emit('match', 0); yield* until(() => !!F.door7, 30); closeDoor(bus7, 'f'); yield* until(() => bus7.door.f <= 0.01, 5); drive(bus7, XA + 80, 6.5); F.watch = null; s.camTo('stop');
        kid.keep = guard.keep = pal.keep = true; go(guard, P.wait_g, PI, null, true); go(pal, P.wait_p, PI, null, true); yield* walkTo(kid, P.wait_k, PI, true); yield* stillUntil(() => bus7.x > XA + 26, null, 30); bus7.o.visible = bus7.x < 45;
      }
      // 2 번호 보기: 멀리서 버스가 보이면 넘어간다. 다가오면 보호자가 손을 잡고 한 걸음 뒤로 물러난다
      spawn(arriveA(bus3)); F.watch = bus3; setStep('num'); s.camTo('come'); emit('match', 'ours');
      spawn((function* () { yield* until(() => XA - bus3.x < 17, 40); yield* stepBack(); })());
      yield* tapOn('plate', { point: true, ready: () => XA - bus3.x < 11 });
      s.lookAt(kid, hitPos('plate')); guard.nod = 0.14; yield* talk('ours', 0.1); guard.nod = 0; emit('match', 0);
      // 3 멈추면 타기: 버스가 다 멈추고 문이 다 열린 뒤에야 문이 눌린다
      setStep('board'); yield* until(() => XA - bus3.x < 9, 40); s.camTo('door'); F.watch = null; s.lookAt(kid, PB(FX, -BD.half_w, 1.3)); s.lookAt(guard, null);
      yield* tapOn('door', { ready: () => F.doorF, early: () => early('door'), stand: P.f_step });
      yield* until(() => F.palClear, 16);
      F.hands = false; s.reach(kid, 'L', null); s.reach(guard, 'R', null); s.lookAt(kid, null); s.toBus(kid); s.toBus(guard); kid.keep = guard.keep = false;
      let in1 = false; s.walk(kid, [...route(here(kid), P.f_out), P.f_step, P.f_in, P.card_k], yawK(P.card_k, BD.card), () => { in1 = true; });
      spawn((function* () { yield* secs(1.1); s.walk(guard, [...route(here(guard), P.f_out), P.f_step, P.card_g], yawK(P.card_g, BD.card)); })());
      yield* until(() => kid.y > -BD.half_w - 0.1, 20); s.camTo('card'); s.lookAt(driver, kid.head); driver.nod = 0.12; yield* until(() => in1, 20); driver.nod = 0;
      // 4 카드 찍기: 카드를 대고 「삑」 할 때까지 기다린다. 못 찍어도 틀림이 아니다
      setStep('card'); yield* cardStep();
      // 5 자리에 앉기(자리가 없는 날: 기둥을 두 손으로 잡는다). 버스는 앉은(잡은) 뒤에 떠난다
      setStep('seat'); s.camTo(noSeat ? 'hold' : 'aisle'); s.lookAt(driver, null); yield* secs(0.5);
      if (noSeat) {
        yield* tapOn('pole', { stand: P_K, face: -PI / 2 });
        spawn((function* () { yield* secs(1.3); yield* walkTo(guard, P_G, -PI / 2); })()); yield* walkTo(kid, P_K, -PI / 2); F.holding = true; yield* secs(0.9); yield* until(() => !guard.path, 12);
      } else {
        yield* tapOn('seat', { stand: aisleAt(SEAT.kid), face: PI / 2 });
        spawn((function* () { yield* secs(1.2); yield* walkTo(guard, [G[0] + 1.0, 0.0]); yield* until(() => kid.sitK > 0.5, 20); yield* walkTo(guard, aisleAt(SEAT.guard)); yield* walkTo(guard, knee(SEAT.guard), PI / 2, true); yield* sitDown(guard, SEAT.guard); })());
        yield* walkTo(kid, aisleAt(SEAT.kid)); yield* walkTo(kid, knee(SEAT.kid), PI / 2, true); yield* sitDown(kid, SEAT.kid); s.camTo('ride'); yield* until(() => guard.sitK >= 1, 20);
      }
      F.seated = true; fx('done'); s.lookAt(guard, kid.head); guard.nod = 0.1; yield* secs(0.8); guard.nod = 0; s.lookAt(guard, null);
      closeDoor(bus3, 'f'); F.doorF = false; yield* until(() => bus3.door.f <= 0.01, 5); yield* secs(0.4);
      if (!has('ride')) { tr.want = 1; s.camTo(noSeat ? 'hold' : 'ride'); yield* runTo(22, 6.5); return finish(); }
    }
    // 6 타고 가기: 앉아서 간다(누르지 않는다). 정류장 둘을 지난다. 정류장 띠 위의 작은 버스가 한 칸씩 간다
    setStep('ride'); s.camTo(noSeat ? 'hold' : 'ride'); tr.want = 1; const T = opt.rideLen || 10, dwell = 0.4;
    const ridePoke = (names) => { if (names.includes('bell') && F.id === 'ride') { F.bellEarly++; fxs.stripWant = 1; stripT = 2.8; pointAt(hitPos('strip'), 'L'); pointT = 2.4; say('bell_early'); } };
    F.hold = { poke: ridePoke }; F.busy = false;
    for (const [i, U, key, who, seat, side] of [[1, U1, 'ann_bakery', p1, SEAT.p1, 0.1], [2, U2, 'ann_play', pal, noSeat ? SEAT.palNo : SEAT.pal, noSeat ? 0.1 : -0.05]]) {
      if (tr.u >= U - 0.01) continue;
      F.ridePhase = 'go' + i; s.lookAt(kid, PB(K[0] + 2.2, 4.5, 1.6)); const u0 = tr.u, p0 = s.strip.pos; let told = false;
      moveTo(U, T * (U - u0) / (U === U1 ? U1 : U2 - U1));
      while (mv.on) { yield; s.strip.pos = p0 + (i - p0) * clamp((tr.u - u0) / (U - u0), 0, 1); if (!told && U - tr.u < 14) { told = true; say(key); } }
      yield; tr.v = 0; tr.u = U; s.strip.pos = i; F.stops++; F.ridePhase = 'stop' + i;
      // 정류장에 선다: 다른 손님 한 사람이 내린다. 보호자가 띠를 가리키며 「우리는 아직이에요」 한다
      yield* secs(0.5); openDoor(bus3, 'r'); yield* until(() => bus3.door.r >= 0.99, 5); F.alighted = false; if (who.shown !== false && who.seat) spawn(alight(who, seat, side)); else F.alighted = true;
      s.lookAt(kid, PB(DX, -1.2, 1.2)); if (i === 1) { yield* secs(1.2); pointAt(hitPos('strip'), 'L'); pointT = 2.6; fxs.stripWant = 1; stripT = 2.8; s.lookAt(kid, hitPos('strip')); yield* talk('not_yet', 0.3); }
      yield* until(() => F.alighted, 16); yield* secs(dwell); closeDoor(bus3, 'r'); yield* until(() => bus3.door.r <= 0.01, 5); yield* secs(0.4);
    }
    F.hold = null; F.busy = true;
    // 7 벨 누르기: 다음 칸이 내릴 곳이다. 벨이 은은히 밝아진다. 한 번 누르면 불이 켜지고, 다시 눌러도 아무 일도 없다
    setStep('bell'); F.ridePhase = 'bell'; mv.cruise = opt.cruise || 4.6; fxs.bellGlow = 1; s.lookAt(kid, hitPos('bell')); s.lookAt(guard, hitPos('strip'));
    spawn((function* () { const p0 = 2, u0 = tr.u; while (!F.bellAt) { yield; s.strip.pos = Math.min(2.45, p0 + (tr.u - u0) / 110); } })());
    const withG = yield* tapOn('bell', { W: opt.bellWait || 7.5, point: true });
    s.lookAt(guard, null); const bp = hitPos('bell');
    F.bellReach = true; if (withG) { s.reach(guard, 'L', bp, 0.2); s.lookAt(guard, bp); } s.reach(kid, noSeat ? 'R' : 'L', bp, 0.25); yield* secs(0.75);
    ring(); F.bellAt = withG ? 'with' : 'ontime'; fxs.bellGlow = 0; yield* secs(0.5); F.bellReach = false; s.reach(kid, noSeat ? 'R' : 'L', null); s.reach(guard, 'L', null);
    // 벨의 불을 본 아이가 보호자를 올려다보고, 보호자가 웃으며 끄덕인다(연출 높을 때)
    if (s.S.live >= 1) { s.lookAt(kid, guard.head); yield* secs(0.6); s.lookAt(guard, kid.head); guard.nod = 0.14; yield* secs(0.9); guard.nod = 0; }
    // 도서관까지: 길가 그림이 진짜 동네와 꼭 맞는 곳에서 선다
    { let U3 = UD + PANO; while (U3 < tr.u + 18) U3 += PANO; const D = U3 - tr.u; F.U3 = U3; moveTo(U3, Math.max(5, D / (D < 60 ? 3.4 : 5.5)), tr.v); }
    const again = (names) => { if (!names.length || names.includes('bell')) { F.bellAfter++; pointAt(hitPos('bell'), 'L'); pointT = 2.2; if (!F.toldBell) { F.toldBell = true; say('bell_done'); } } };
    spawn((function* () { const p0 = s.strip.pos, u0 = tr.u; let told = false; while (mv.on) { yield; s.strip.pos = p0 + (3 - p0) * clamp((tr.u - u0) / (F.U3 - u0), 0, 1); if (!told && F.U3 - tr.u < 16) { told = true; say('ann_library'); } }
      yield; tr.v = 0; s.strip.pos = 3; F.stops++;
      // 다 섰다: 동네가 돌아오고(길가 그림과 꼭 맞는 자리), 뒷문이 열린다
      s.shift(XD - bus3.x); tr.u = 0; F.at = 'd'; route = routeD; tr.want = 0; yield* secs(0.6); openDoor(bus3, 'r'); yield* until(() => bus3.door.r >= 0.99, 5); F.doorR = true; })());
    s.lookAt(kid, PB(K[0] + 2.2, 4.5, 1.6)); yield* stillUntil(() => F.U3 - tr.u < 15, again, 80);
    // 8 멈추면 내리기: 다 멈추기 전에는 일어나지 않는다. 내려서 인도 안쪽으로 두 걸음 간다. 버스가 떠나면 끝이다
    setStep('off'); F.ridePhase = 'off'; s.camTo(noSeat ? 'holdoff' : 'rear'); s.lookAt(kid, PB(DX, -1.1, 1.3));
    yield* tapOn('rdoor', { ready: () => F.doorR, early: () => early('off'), stand: P.r_in });
    s.lookAt(kid, null); s.lookAt(guard, null); if (F.holding) { F.holding = false; s.reach(kid, 'L', null); s.reach(kid, 'R', null); s.reach(guard, 'R', null); }
    const outK = () => { s.toWorld(kid); go(kid, P.off_k, PI, () => { k8 = true; }, true); }, outG = () => { s.toWorld(guard); go(guard, P.off_g, PI, () => { g8 = true; }, true); }; let k8 = false, g8 = false;
    if (noSeat) { s.walk(guard, [...route(here(guard), P.r_aisle), P.r_in, P.r_step, P.r_out], null, outG); yield* secs(1.3); s.walk(kid, [...route(here(kid), P.r_in), P.r_step, P.r_out], null, outK); }
    else {
      yield* standUp(guard, knee(SEAT.guard)); yield* walkTo(guard, aisleAt(SEAT.guard), null, true); s.walk(guard, [...route(here(guard), P.r_aisle), P.r_in, P.r_step, P.r_out], null, outG);
      yield* standUp(kid, knee(SEAT.kid)); yield* walkTo(kid, aisleAt(SEAT.kid), null, true); s.walk(kid, [...route(here(kid), P.r_aisle), P.r_in, P.r_step, P.r_out], null, outK);
    }
    yield* until(() => kid.y < -BD.half_w + 0.3 || !kid.ride, 30); s.camTo('off'); yield* until(() => k8 && g8, 30); F.hands = true;
    s.lookAt(kid, PB(DX, -1.2, 1.5)); yield* secs(0.5); closeDoor(bus3, 'r'); F.doorR = false; yield* until(() => bus3.door.r <= 0.01, 5); yield* secs(0.4);
    drive(bus3, XD + 90, 6.5, 1.1); F.watch = bus3; yield* until(() => bus3.x > XD + 15, 30); s.lookAt(guard, kid.head); yield* talk('arrived', 0.2);
    return finish();
  }
  function finish() { F.done = true; F.busy = true; F.step = F.steps.length; F.id = 'end'; emit('step', F.step); fx('done'); emit('end'); }
  const yawK = (from, to) => s.yawTo(from[0], from[1], to[0], to[1]);
  let stripT = 0, pointT = 0;
  // 벨: 소리는 한 번만 난다
  function ring() { if (fxs.bellWant) return; fxs.bellWant = 1; F.bellRings++; fx('bell'); }
  // 카드 찍기: 카드를 대고 1초를 기다리면 「삑」. 쉬운 누르기는 한 번 누르면 대고 있는다. 곳을 찾아 누르기는 누르고 있어야 띠가 찬다(떼면 띠가 도로 줄 뿐이다)
  function* cardStep() {
    F.wait = { target: 'card', holdDown: true, point: true }; F.tapped = false; F.auto = false; F.autoHold = false; F.pressing = false; F.busy = false; F.idle = 0; F.level = 0; F.cardK = 0; emit('wait', F.wait);
    const at = () => PB(BD.card[0], BD.card[1], BD.card[2] + 0.035); let k = 0, shown = false;
    while (k < 1) { const dt = (yield) || 0; if (F.auto && !F.cardWith) emit('with', F.id); if (F.auto) { F.autoHold = true; F.cardWith = true; s.reach(guard, 'R', at(), 0.25); F.wait.ready = () => false; }
      const on = F.pressing || F.autoHold; if (on) { s.reach(kid, 'R', at(), 0.3); if (kid.arm.R.k > 0.8) k += dt / (opt.cardSec || 1.0); F.idle = Math.min(F.idle, F.auto ? 1e9 : 0); } else { k = Math.max(0, k - dt * 1.4); if (k <= 0) s.reach(kid, 'R', null); }
      F.cardK = clamp(k, 0, 1); if (on !== shown) { shown = on; F.cardOn = on; emit('cardband', on); } }
    clearHelp(); F.wait = null; F.auto = false; F.busy = true; F.pressing = false; emit('wait', null); F.cardK = 1; fx('beep'); fxs.cardWant = 1; yield* secs(0.9); emit('cardband', false); F.cardOn = false; s.reach(kid, 'R', null); s.reach(guard, 'R', null); yield* secs(0.5); fxs.cardWant = 0;
  }

  // 우리 버스가 정류장에 서 있는 그림 셋(할 일 카드 · 번호 보기 · 멈추면 타기)을 그 자리에서 찍는다. 번호나 색을 맞춘 판에서만 부른다(순서 띠의 그림이 그 버스로 보이게)
  function thumbs() {
    const keep = { x: bus3.x, vis: bus3.o.visible, f: bus3.door.f, fw: bus3.door.fw }, c = BD.plates.side.c, ka = XA + P.wait_k[0], out = {};
    bus3.o.visible = true; bus3.x = XA; bus3.door.f = bus3.door.fw = 1; s.tickBus(bus3, 0);
    out.goal = s.snapshot([ka + 1.75, -14.5, 1.78, ka - 2.3, -10.6, 1.12], 480, 270, 62);
    out.num = s.snapshot([XA + c[0] + 0.5, -14.2, 1.75, XA + c[0], LANE_Y + c[1], c[2]], 240, 180, 26);
    out.board = s.snapshot([STOP_A + 2.35, -14.6, 1.7, STOP_A - 0.5, -11.3, 1.25], 240, 180, 52);
    bus3.x = keep.x; bus3.o.visible = keep.vis; bus3.door.f = keep.f; bus3.door.fw = keep.fw; s.tickBus(bus3, 0);
    return out;
  }
  let gen = null;
  function start(mode = 'run') { if (mode !== 'run') { pose(mode); gen = null; F.busy = true; return; } setup(); gen = script(); gen.next(); }
  function tick(dt) {
    F.t += dt; driveTick(dt); flowTick(dt);
    if (gen && !F.done) { const r = gen.next(dt); if (r.done) gen = null; }
    for (let i = bg.length - 1; i >= 0; i--) if (bg[i].next(dt).done) bg.splice(i, 1);
    helpTick(dt);
    // 손잡기: 정류장에서 보호자와 아이가 손을 잡고 있다
    if (F.hands && !point.on && palmT <= 0) { const side = 'L', os = 'R', a = kid.chest, b = guard.chest, m = V((a.x * 0.56 + b.x * 0.44), a.y - 0.3, (a.z * 0.56 + b.z * 0.44)); s.reach(kid, side, m, 0.9); s.reach(guard, os, m, 0.9); }
    if (palmT > 0) { palmT -= dt; if (palmT <= 0) { fxs.lineWant = 0; s.reach(guard, free(), null); s.lookAt(guard, null); } }
    if (stripT > 0) { stripT -= dt; if (stripT <= 0) fxs.stripWant = 0; }
    if (pointT > 0) { pointT -= dt; if (pointT <= 0 && !point.on) { s.reach(guard, 'L', null); s.lookAt(guard, null); } }
    // 기둥 잡기(자리가 없는 날): 두 손으로 기둥을 잡고, 보호자는 한 손으로 잡는다
    if (F.holding) { const p = (z) => PB(POLE[0], POLE[1], FL + z); s.reach(kid, 'L', p(0.86), 0.2); if (!F.bellReach) s.reach(kid, 'R', p(0.98), 0.2); s.reach(guard, 'R', PB(POLE[0] + 0.02, POLE[1], FL + 1.45), 0.3); }
    // 기사의 두 손은 늘 운전대에 있다(버스가 움직이므로 틀마다 다시 잰다)
    s.reach(driver, 'L', PB(BD.steer[0] - 0.02, BD.steer[1] + 0.17, BD.steer[2] + 0.02), 0.5); s.reach(driver, 'R', PB(BD.steer[0] - 0.02, BD.steer[1] - 0.17, BD.steer[2] + 0.02), 0.5);
    // 오는 버스를 본다
    if (F.watch) { const b = F.watch, p = B(b.x + BD.len / 2, LANE_Y, 2.3); if (!kid.ride) s.lookAt(kid, p); if (!point.on && palmT <= 0 && !guard.ride) s.lookAt(guard, p); }
    // 지나가는 정류장의 기둥은 길과 함께 흐른다. 타는 곳 · 내리는 곳의 기둥은 동네와 함께 보인다
    { const on = s.tread.visible; for (const [k, U] of [['bakery', U1], ['play', U2]]) { const dx = U - tr.u, o = s.poles[k]; o.visible = on && Math.abs(dx) < 60 && F.at === 'a'; if (o.visible) o.position.x = bus3.x + dx + DX + POLE_D; }
      s.poles.a.visible = s.poles.d.visible = s.town.visible; }
    s.focus.x = kid.ride ? bus3.x + 2 : baseX() + (F.at === 'd' ? DX : FX);
    // 지키는 것을 틀마다 잰다: 노란 선 앞에 선 틀 · 찻길에 닿은 틀 · 앉기(잡기) 전에 버스가 움직인 틀
    { const lx = kid.ride ? kid.x : kid.x - bus3.x, ly = kid.ride ? kid.y : kid.y - LANE_Y, inside = Math.abs(lx) < BD.len / 2 && ly > -BD.half_w - 0.02 && ly < BD.half_w, wy = ly + LANE_Y;
      const open = F.at === 'a' ? F.doorF : F.doorR, still0 = bus3.v === 0 && tr.v === 0;
      if (!inside && wy > LINE_Y - 0.1 && !(open && still0)) F.lineBad++;
      if (!inside && wy > -11.5) F.roadSteps++;
      if (inside && !still0 && !(kid.sitK >= 1 || F.holding)) F.movedUnseated++; F.kidWy = inside ? null : wy; }
    F.noise = kid.ride ? 0.25 + 0.5 * clamp(tr.v / 9, 0, 1) : 0.22 + (F.watch ? 0.4 * clamp(1 - Math.abs(F.watch.x - baseX()) / 40, 0, 1) : 0);
  }
  // 누르기. names: 누른 곳에 있는 것들의 이름(곳을 찾아 누르기), easy: 화면 어디를 눌러도 지금 일이 나아간다
  function tap(names = [], easy = false) {
    if (F.done) return null;
    if (F.wait && !F.busy) { const w = F.wait, hit = easy || names.includes(w.target);
      if (w.holdDown) { if (easy) { F.autoHold = true; return 'act'; } if (!hit) { s.setHint(w.target); return 'hint'; } return 'hold'; }
      if (hit) { if (w.ready && !w.ready()) { if (w.early) w.early(); return 'early'; } F.tapped = true; return 'act'; }
      s.setHint(w.target); F.idle = Math.max(F.idle, 0); return 'hint'; }
    if (F.hold) { if (F.hold.poke) F.hold.poke(names); return 'wait'; }
    return 'busy';
  }
  // 누르고 있기(카드). 곳을 찾아 누르기에서만 쓴다
  const press = (on, names = []) => { if (!F.wait || !F.wait.holdDown || F.busy) { F.pressing = false; return false; } F.pressing = !!on && names.includes('card'); return F.pressing; };
  const notOurs = () => { if (F.other && !F.notOurs) { F.notOurs = true; return true; } return false; };
  // 「시끄러워요」: 보호자가 귀 덮개를 씌워 준다. 소리가 낮아진다
  function loud() { if (F.loud || !s.muff) return false; F.loud = true; spawn((function* () { s.lookAt(guard, kid.head); s.reach(guard, 'L', kid.head.clone().add(V(0, 0.1, 0)), 0.2); yield* secs(1.0); s.muff.visible = true; emit('loud', true); yield* secs(0.6); s.reach(guard, 'L', null); s.lookAt(guard, null); })()); return true; }
  function pointTo(name) { if (name === 'strip') { fxs.stripWant = 1; stripT = 2.8; if (kid.ride && F.seated) { pointAt(hitPos('strip'), 'L'); pointT = 2.4; } } else if (name === 'card3') emit('cardglow'); else if (name === 'driver') { driver.nod = 0.14; s.lookAt(driver, kid.head); setTimeout(() => { driver.nod = 0; }, 1200); } }
  return { thumbs, state: F, P, SEAT, XA, XD, U1, U2, on: (fn) => { listeners.push(fn); }, start, tick, tap, press, notOurs, loud, point: pointTo, target: () => (F.wait && !F.busy ? F.wait.target : null), ready: () => !!(F.wait && !F.busy && (!F.wait.ready || F.wait.ready())), drive, stopped };
}
