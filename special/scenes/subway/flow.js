// 지하철 타고 가기의 차례. 여덟 단계: 카드 찍기 · 방향 보기 · 기다리기 · 내린 뒤에 타기 · 자리 잡기 · 타고 가기 · 내릴 역에서 내리기 · 나가며 카드 찍기.
// 차례는 위에서 아래로 읽히는 한 줄의 이야기(script)다. 누르기를 기다리는 곳(tapOn)과 가만히 있는 곳(still)만 멈춘다.
//   도움 네 단계: 기다림 → 밝힘 → 발자국과 짧은 말 → 본보기(친구가 먼저 해 보이거나 어른이 가리킨다). 그래도 가만히 있으면 어른이 같이 한다. 틀림 표시는 없다.
//   지키는 것: 아이는 늘 노란 선 뒤에 선다 · 내리는 사람이 다 내린 뒤에야 문이 눌린다 · 문이 닫히는 중에는 눌리지 않는다(놓치면 다음 열차가 온다) ·
//             앉은(잡은) 뒤에 문이 닫히고, 문이 닫힌 뒤에 열차가 움직인다 · 내릴 역에서는 문이 아이를 기다려 준다 · 벨이 없다.
// 자리: 홀은 세계 좌표, 승강장은 승강장 좌표(+ 역의 자리 s.plat.x), 열차 안은 열차 좌표(a.ride = 열차).
import { BASE_SETUP, lookOf } from './setup.js?v=3';

export const STEP_NAME = { card: '카드 찍기', dir: '방향 보기', wait: '기다리기', board: '내린 뒤에 타기', seat: '자리 잡기', ride: '타고 가기', off: '내릴 역에서 내리기', exit: '나가며 카드 찍기' };
export const TODAY = { all: ['card', 'dir', 'wait', 'board', 'seat', 'ride', 'off', 'exit'], in: ['card', 'dir', 'wait', 'board', 'seat'], ride: ['ride', 'off'], out: ['off', 'exit'] };
export const TODAY_NAME = { all: '처음부터 끝까지', in: '타기까지', ride: '타고 가기', out: '내리기' };
// 사람들이 하는 말(말풍선 · 말소리). who: kid 아이 · guard 곁의 어른 · staff 역무원 · train 열차의 안내 소리 · gate 개찰구의 안내 소리
export const sayOf = (st = BASE_SETUP) => { const L = lookOf(st), to = L.to.name, mid = L.stops.slice(1, -1), o = {
  pre_train: ['guard', '열차가 들어와요. 바람이 불어요'], wait: ['guard', '기다려요'], first_off: ['guard', '먼저 내려요'], missed: ['guard', '괜찮아요. 다음 열차가 와요'],
  dir_ours: ['guard', `${L.ours.name} 가는 쪽으로 가요`], dir_other: ['guard', `그쪽은 ${L.other.name} 가는 쪽이에요`],
  not_ours: ['guard', `이 열차는 ${L.other.name} 가는 열차예요`], not_this: ['kid', '이 열차 아니에요'],
  not_yet: ['guard', '우리는 아직이에요'], next_ours: ['guard', '다음이에요. 문 앞에 서요'], get_off: ['guard', '내려요'], excuse: ['kid', '내릴게요'],
  card_again: ['gate', '다시 대 주세요'], help_me: ['kid', '도와주세요'], help_gate: ['staff', '이쪽으로 지나가요'],
  ann_next: ['train', `다음 역은 ${to}`], ann_to: ['train', `이번 역은 ${to}`],
  muff: ['guard', '귀 덮개를 써요'], arrived: ['guard', '다 왔어요'],
}; mid.forEach((m, i) => { o['ann' + (i + 1)] = ['train', `이번 역은 ${m.name}`]; }); return o; };
export const SAY = sayOf(BASE_SETUP);
// 도움이 길을 알려 줄 때의 짧은 말
export const NUDGE = { card: '카드를 대요', board: '방향 판을 봐요', pdoor: '문으로 타요', seat: '자리에 앉아요', pole: '손잡이를 잡아요', stand: '문 앞에 서요', door: '문으로 내려요', excuse: '「내릴게요」 해요', helpme: '「도와주세요」 해요' };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function createFlow(s, opt = {}) {
  const { kid, guard, staff, ghost, pal, folk, train, train2, TD, PL, ST, V, B, PT, fxs, HOP, LINE_Y, TRACK_Y, gate } = s, KD = s.KDOOR, PI = Math.PI;
  const LK = s.LOOK, N = LK.hops, level = opt.level || 1, todayKey = TODAY[opt.do] ? opt.do : 'all', crowd = opt.odd === 'crowd', badCard = opt.odd === 'card', noSeat = !!opt.noSeat || crowd, apart = !!opt.apart;
  const SIDE = s.dir.ours, OTHER = SIDE === 'L' ? 'R' : 'L', OX = ST.boards[SIDE].c[0];
  const F = { steps: [...TODAY[todayKey]], step: 0, id: TODAY[todayKey][0], busy: true, idle: 0, level: 0, stuck: false, done: false, waitSec: opt.wait || 5, wait: null, hold: null, t: 0, auto: false, where: 'hall', st: 0,
    hands: false, holding: false, seated: false, other: false, notOurs: false, cardK: 0, cardOn: false, pressing: false, autoHold: false, loud: false, doorOpen: false, clear: false, closing: false,
    wrongDir: 0, missed: 0, earlyOn: 0, earlyOff: 0, earlyLine: 0, wrongDoor: 0, cardFail: 0, cardWith: false, cardHelp: false, lineBad: 0, movedUnseated: 0, movedOpen: 0, noise: 0, stops: 0, phase: '', excused: false, kidWy: null };
  const listeners = [], emit = (ev, a) => listeners.forEach((fn) => fn(ev, a));
  const f = TD.seats.f, n = TD.seats.n, seatAt = (p) => ({ x: p[0], y: p[1], h: TD.seat_top, yaw: p[1] > 0 ? 0 : PI });      // 건너편(+Y) 긴 의자에 앉으면 승강장 쪽(−Y)을 본다
  const SEAT = { kid: seatAt(f[7]), guard: seatAt(f[8]) }, knee = (seat) => [seat.x, seat.y - Math.sign(seat.y) * 0.5];
  const RD_IN = ST.readers.find((r) => r.lane === 1 && r.side === 'i').c, RD_OUT = ST.readers.find((r) => r.lane === 0 && r.side === 'o').c;
  // ── 자리들
  const H = { start_k: [0.06, -3.3], start_g: [-0.5, -3.5], card_k: [0.1, -1.0], card_g: [-0.22, -1.85], look_k: [0.1, 3.6], look_g: [-0.48, 3.45], down_k: [OX + 0.28, 7.3], down_g: [OX - 0.28, 7.15],
    up_k: [OX - 0.28, 7.25], up_g: [OX + 0.3, 7.1], out_k: [-0.1, 1.02], out_g: [0.42, 1.9], end_k: [-0.1, -3.4], end_g: [0.46, -3.2], bye_k: [-0.1, -5.3], bye_g: [0.46, -5.1] };
  const P = { in_k: [0.45, PL.y[0] + 0.75], in_g: [-0.1, PL.y[0] + 0.6], spot_k: [KD - 0.98, LINE_Y - 0.62], spot_g: [KD - 1.52, LINE_Y - 0.72], off_k: [KD - 0.3, LINE_Y - 0.7], off_g: [KD + 0.26, LINE_Y - 0.8], stair_k: [0.4, PL.y[0] + 0.75], stair_g: [0.96, PL.y[0] + 0.62] };
  const T = { in_k: [[KD - 0.22, -2.5], [KD - 0.22, -1.0], [KD - 0.3, -0.12]], in_g: [[KD + 0.22, -2.6], [KD + 0.22, -1.0], [KD + 0.36, -0.42]], pole_k: [KD - 0.36, 0.06], pole_g: [KD + 0.05, 0.47],
    out_k: [[KD - 0.22, -0.4], [KD - 0.22, -1.0], [KD - 0.22, -2.6]], out_g: [[KD + 0.24, -0.45], [KD + 0.24, -1.0], [KD + 0.26, -2.7]] };
  const POLE = TD.pole_hold, W = (p) => [p[0] + s.plat.x, p[1]];      // 승강장 좌표 → 세계
  const LY = (y) => y - TRACK_Y;      // 승강장의 y → 열차 좌표의 y

  // ── 카메라 자리. 홀은 세계 좌표, 승강장은 { plat: true }, 열차 안은 { car: true }
  Object.assign(s.VIEWS, {
    hall: { v: [1.7, -6.3, 1.75, -0.1, 0.4, 1.15, 0.9] },                                         // 가: 들어온 곳에서 개찰구와 방향 판까지
    card: { v: [1.22, -2.25, 1.6, 0.42, -0.4, 1.02, 0.8] },                                        // 카드 대는 곳이 크게(아이의 오른쪽 뒤에서: 손과 카드가 가리지 않는다)
    dir: { v: [0.0, 0.7, 2.05, 0.0, 7.8, 1.5, 0.92] },                                            // 방향 판 둘이 나란히
    plat: { plat: true, v: [KD + 2.3, PL.y[0] + 0.9, 1.85, KD - 1.9, PL.y[1] + 0.3, 1.2, 0.95] },  // 나: 노란 선 뒤의 아이 · 안전문 · 들어오는 열차
    door: { plat: true, v: [KD + 2.3, PL.y[0] + 2.0, 1.7, KD - 0.6, PL.y[1] + 1.2, 1.2, 0.9] },    // 문이 열리고 내리는 사람 · 타기
    seat: { car: true, v: [1.7, -1.22, 1.7, 0.95, 1.25, 0.8, 1.0] },                               // 다: 문 옆에서 본 긴 의자
    ride: { car: true, v: [0.9, -1.12, 1.38, 1.9, 1.36, 1.5, 0.74] },                              // 앉은 아이와 곁의 어른 · 건너편 문 위의 띠가 한 화면에
    hold: { car: true, v: [1.0, -1.15, 1.55, 2.45, 1.3, 1.6, 0.86] },                              // 손잡이를 잡고 선 아이와 문 위의 띠
    doorin: { car: true, v: [1.15, 1.12, 1.6, 2.5, -1.4, 1.2, 0.9] },                              // 내릴 문 앞에 선 아이(문이 열리면 승강장이 보인다)
    alight: { plat: true, v: [KD - 2.5, PL.y[0] + 1.7, 1.7, KD + 0.3, PL.y[1] + 0.2, 1.15, 0.95] },
    gateout: { v: [-1.55, 2.7, 1.62, -0.42, 0.2, 1.0, 0.86] },                                     // 나가는 카드 대는 곳 · 그 너머 밖의 빛
    out: { v: [1.5, 0.9, 1.8, -0.1, -6.6, 1.3, 0.9] },                                             // 라: 나가는 계단과 밖의 빛
  }, opt.views || {});

  // ── 줄글을 틀마다 조금씩 나아가게 하는 것들
  function* secs(sec) { let t = 0; while (t < sec) t += (yield) || 0; }
  function* until(fn, max = 60) { let t = 0; while (!fn() && t < max) t += (yield) || 0; }
  const bg = []; const spawn = (g) => { g.next(); bg.push(g); };
  function* walkTo(a, pts, face = null) { let ok = false; s.walk(a, pts, face, () => { ok = true; }); yield* until(() => ok, 40); }
  const SAYS = opt.says || SAY;
  const say = (key) => { const e = SAYS[key]; if (!e) return 1; return opt.bubble ? opt.bubble(e[0], e[1]) : 1.2; };
  function* talk(key, extra = 0.35) { yield* secs(Math.max(0.9, say(key)) + extra); }
  function* sitDown(a, seat) { s.sit(a, seat); yield* until(() => a.sitK >= 1, 6); }
  function* standUp(a, at) { s.stand(a, at[0], at[1]); yield* until(() => a.sitK <= 0, 6); a.seat = null; }
  function setStep(id) { if (!F.steps.includes(id)) return; F.step = F.steps.indexOf(id); F.id = id; F.idle = 0; F.level = 0; F.stuck = false; emit('step', F.step); }
  const fx = (name) => { if (opt.fx) opt.fx(name); };
  const yawK = (from, to) => s.yawTo(from[0], from[1], to[0], to[1]);
  const worldOf = (a, p) => (a.ride ? [p[0] + a.ride.x, p[1] + TRACK_Y] : p);
  // 화면 바꿈(홀 ↔ 승강장): 잠깐 가렸다가 연다. 계단을 걷지 않는다
  function* cut(fn) { emit('veil', true); yield* secs(0.55); fn(); yield; yield; emit('veil', false); yield* secs(0.45); }

  // 누르기를 기다린다. target: 누를 곳. o.ready(): 아직 누를 때가 아니면 false(그때 누르면 o.early) · o.stand / o.path: 본보기 친구가 걸어가 보일 자리(아이와 같은 좌표) · o.miss(names): 다른 곳을 눌렀을 때
  //   o.gone(): 참이 되면 기다림을 거둔다('gone' 을 돌려준다. 열차가 떠날 때) · o.keep: 도움의 시계를 이어 간다
  function* tapOn(target, o = {}) {
    const idle0 = o.keep ? F.idle : 0, lv0 = o.keep ? F.level : 0;
    F.wait = { target, ...o }; F.tapped = false; F.auto = false; F.busy = false; F.idle = idle0; F.level = 0; F.stuck = false; emit('wait', F.wait); if (lv0) F.idle = Math.max(F.idle, 0);
    while (!F.tapped) { yield; if (o.gone && o.gone()) { clearHelp(); F.wait = null; F.busy = true; emit('wait', null); return 'gone'; } }
    const auto = F.auto; F.auto = false; if (auto) emit('with', F.id); clearHelp(); F.wait = null; F.busy = true; F.stuck = false; emit('wait', null); if (!auto) fx('tap'); return auto ? 'with' : 'tap';
  }
  function* still(sec, poke = null) { F.hold = { poke }; F.busy = false; F.idle = 0; let t = 0; while (t < sec) t += (yield) || 0; F.hold = null; F.busy = true; }
  function* stillUntil(fn, poke = null, max = 90) { F.hold = { poke }; F.busy = false; F.idle = 0; let t = 0; while (!fn() && t < max) t += (yield) || 0; F.hold = null; F.busy = true; }

  // ── 도움 네 단계
  const gh = { on: false, t: 0, phase: 0 }, point = { on: false, t: 0 };
  function clearHelp() { s.setHint(null); s.setFeet(null); if (gh.on) { gh.on = false; s.setOpacity(ghost, 0); s.setShown(ghost, false); } pointOff(); }
  // 곁의 어른이 아이의 어느 쪽에 있는가 → 맞잡는 손 · 빈손
  const sideOf = () => { const c = Math.cos(kid.yaw), sn = Math.sin(kid.yaw), dx = s.wx(guard) - s.wx(kid), dy = s.wy(guard) - s.wy(kid); return (-c * dx + sn * -dy) >= 0 ? 'R' : 'L'; };      // 아이의 오른쪽에 있으면 'R'
  const free = () => (F.hands ? (sideOf() === 'L' ? 'L' : 'R') : 'R');      // 손을 잡고 있으면 어른의 바깥쪽 손
  let pointArm = 'R';
  const pointOff = () => { if (!point.on) return; point.on = false; s.reach(guard, pointArm, null); s.lookAt(guard, null); };
  const hitPos = (name) => { const h = s.HIT[name]; return h ? h.getWorldPosition(V()) : kid.head.clone(); };
  const armFor = (p) => { const c = guard.chest, fw = s.fwdOf(guard), d = p.clone().sub(c), right = -(Math.cos(guard.yaw) * d.x - Math.sin(guard.yaw) * d.z); void fw; return right >= 0 ? 'R' : 'L'; };
  const pointAt = (p, arm = null) => { const a = arm || (F.hands ? free() : armFor(p)), c = guard.chest.clone(); pointArm = a; s.lookAt(guard, p); s.reach(guard, a, c.add(p.clone().sub(c).setLength(0.5)), 0.4); return a; };
  const feetTo = (pts) => s.setFeet([[s.wx(kid), s.wy(kid)], ...pts.map((p) => worldOf(kid, p))]);
  function helpTick(dt) {
    if (!F.wait || F.busy) { pointOff(); return; } const w = F.wait, hold = opt.hold ? opt.hold() : 0, Wt = w.W || F.waitSec;
    if (w.ready && !w.ready()) return;       // 아직 누를 때가 아니면 도움의 시계가 가지 않는다(멈춰 있을 뿐, 되돌리지 않는다)
    F.idle += dt; F.stuck = F.idle > Wt * 0.7;
    const lv = gh.on || point.on ? 3 : F.idle > Wt * 3.3 + hold ? 3 : F.idle > Wt * 2 + hold ? 2 : F.idle > Wt + hold ? 1 : 0;
    if (lv > F.level) { F.level = lv; emit('help', lv);
      if (lv >= 1) { s.setHint(w.target); if (w.btn) emit('glow', w.btn); }
      if (lv === 2) { if (w.stand) feetTo([...(w.path || []), w.stand]); if (opt.say && NUDGE[w.nudge || w.target]) opt.say(NUDGE[w.nudge || w.target]); }
      if (lv === 3) {
        if (w.stand && !w.point) { gh.on = true; gh.t = 0; gh.phase = 0; s.place(ghost, kid.x + 0.4, kid.y - 0.04, kid.yaw, kid.ride); s.setShown(ghost, true); s.setOpacity(ghost, 0.02); s.walk(ghost, [...(w.path || []), w.stand], w.face ?? null, () => { gh.phase = 1; gh.t = 0; }); }
        else { point.on = true; point.t = 0; pointAt(hitPos(w.target)); } } }
    // 본보기가 끝나도 가만히 있으면 곁의 어른이 같이 한다(같이 한 것으로 남는다)
    if (point.on) { point.t += dt; if (point.t > 2.6) { pointOff(); F.auto = true; F.tapped = true; } }
    if (gh.on) { gh.t += dt; if (gh.phase === 0) s.setOpacity(ghost, Math.min(0.55, ghost.opacity + dt * 1.2));
      else if (gh.t > 0.9) { s.setOpacity(ghost, Math.max(0, ghost.opacity - dt * 1.2)); if (ghost.opacity <= 0.01) { gh.on = false; s.setShown(ghost, false); F.auto = true; F.tapped = true; } } }
  }

  // ── 열차가 달린다. in: 굴에서 들어와 선다 · out: 떠난다 · hop: 한 역을 간다(처음과 끝의 빠르기가 0 이라 덜컹하지 않는다)
  const mv = new Map(), CURVE = { hop: (k) => k * k * k * (k * (6 * k - 15) + 10), in: (k) => 1 - (1 - k) ** 3, out: (k) => k * k * k };
  const move = (t, x1, sec, kind) => mv.set(t, { x0: t.x, x1, T: sec, t: 0, kind, end: false });
  function moveTick(dt) { for (const [t, m] of mv) { if (m.end) { t.v = 0; t.x = m.x1; mv.delete(t); continue; } m.t = Math.min(m.T, m.t + dt); const X = m.x0 + (m.x1 - m.x0) * CURVE[m.kind](m.t / m.T); t.v = (X - t.x) / Math.max(dt, 1e-4); if (m.t >= m.T) m.end = true; } }
  const moving = (t) => mv.has(t);
  function* runTo(t, x1, sec, kind = 'hop') { move(t, x1, sec, kind); yield* until(() => !mv.has(t), sec + 5); }
  // 문(열차의 문과 승강장의 안전문이 같이 움직인다)
  const openDoors = (t) => { t.doorW = 1; s.psd.want = 1; fx('door'); }, closeDoors = (t) => { t.doorW = 0; s.psd.want = 0; fx('door'); };
  // 아직 누를 때가 아닌데 눌렀다: 노란 선이 밝아지고(승강장) 곁의 어른이 손바닥을 들어 말한다
  let palmT = 0, palmArm = 'R';
  function early(kind) {
    if (kind === 'line') { F.earlyLine++; fxs.lineWant = 1; fxs.lineX = KD; } else if (kind === 'on') { F.earlyOn++; fxs.lineWant = 1; fxs.lineX = KD; } else F.earlyOff++;
    palmT = 2.2; palmArm = free(); const c = guard.chest.clone().addScaledVector(s.fwdOf(guard), 0.3).add(V(0, 0.16, 0)); s.reach(guard, palmArm, c, 0.1); s.lookAt(guard, kid.head); say(kind === 'on' ? 'first_off' : 'wait'); emit('early', kind);
  }

  // ── 다른 사람들. 0 · 1 내리는 두 사람 · 2 · 3 열차 안에 앉은 사람 · 4 다른 문에서 타는 사람 · 5 승강장 의자 · 6 · 7 홀
  const seatNow = (a, seat, t = train) => { s.setShown(a, true); s.place(a, seat.x, seat.y, seat.yaw, t); s.sit(a, seat, true); a.fromX = a.x; a.fromY = a.y; a.fromZ = a.z; };
  const standAt = (a, x, y, yaw, ride = null) => { s.setShown(a, true); s.place(a, x, y, yaw, ride); };
  const away = (a) => { s.setShown(a, false); a.path = null; a.ride = null; };
  function hallFolk(out = false) {
    standAt(staff, ST.booth.staff[0], ST.booth.staff[1], -PI / 2);
    standAt(folk[7], -7.1, -0.95, -PI / 2); s.lookAt(folk[7], B(-7.95, -0.95, 1.75));
    if (!out) { standAt(folk[6], 1.08, 4.6, 0); spawn((function* () { yield* secs(1.2); gate.dirn[2] = -1; let ok = false; s.walk(folk[6], [[1.08, 1.0]], null, () => { ok = true; }); yield* until(() => ok, 20); gate.cardWant['2o'] = 1; yield* secs(0.5); gate.want[2] = 1; yield* secs(0.3); gate.cardWant['2o'] = 0;
      ok = false; s.walk(folk[6], [[1.08, -1.3], [1.5, -6.6]], null, () => { ok = true; }); yield* until(() => folk[6].y < -1.0, 20); gate.want[2] = 0; yield* until(() => ok, 30); away(folk[6]); })()); }
  }
  // 열차 안: 앉은 사람들. 자리가 없는 날은 가까운 자리가 다 찼다
  function carFolk() {
    seatNow(folk[2], seatAt(n[3])); seatNow(folk[3], seatAt(n[5]));
    if (noSeat) { seatNow(folk[5], seatAt(f[6])); seatNow(folk[6], seatAt(f[7])); seatNow(folk[7], seatAt(f[8])); }
  }
  function platFolk(i) {      // i 번째 역의 승강장에 선 사람들
    if (!noSeat) { if (i % 2 === 0) { const b = ST.benches[1]; s.setShown(folk[5], true); s.place(folk[5], ...W([(b.x[0] + b.x[1]) / 2 + 0.4, b.y + 0.3]), PI); s.sit(folk[5], { x: (b.x[0] + b.x[1]) / 2 + 0.4 + s.plat.x, y: b.y, h: b.top, yaw: PI }, true); } else away(folk[5]); }
  }
  function* getOff(a, d = 0, to = [[KD + 0.35, 33.5], [KD - 0.3, 31.7], [0.9, PL.y[0] + 0.6]]) {      // 열차에서 내려 계단 쪽으로 간다
    yield* secs(d); let ok = false; s.walk(a, [[KD + 0.12, -1.0], [KD + 0.2, -2.7]], null, () => { ok = true; }); yield* until(() => ok, 20); s.toWorld(a); a.out = true; ok = false; s.walk(a, to.map(W), null, () => { ok = true; }); yield* until(() => ok, 30); away(a);
  }

  // ── 처음 자리
  function setup() {
    for (const a of [ghost, pal, ...folk]) { s.setShown(a, false); } s.setOpacity(ghost, 0);
    train.x = -120; train.v = 0; train.door = train.doorW = 0; train2.o.visible = false; train2.x = -160; s.psd.k = s.psd.want = 0; s.strip.pos = 0; s.platTo(0); s.nameHall(0);
    if (todayKey === 'ride' || todayKey === 'out') {      // 열차 안에서 시작한다: 타고 가기는 타는 역에서 문이 닫힌 채 · 내리기는 내릴 역 하나 앞에서
      const i0 = todayKey === 'out' ? N - 1 : 0; F.where = 'car'; F.st = i0; s.platTo(i0); platFolk(i0); train.x = i0 * HOP; carFolk();
      if (noSeat) { standAt(kid, T.pole_k[0], T.pole_k[1], PI / 2, train); standAt(guard, T.pole_g[0], T.pole_g[1], 0, train); F.holding = true; } else { seatNow(kid, SEAT.kid); seatNow(guard, SEAT.guard); }
      if (crowd) { standAt(folk[1], KD - 0.3, -0.8, 0, train); standAt(folk[4], KD + 0.34, -0.78, 0, train); }
      F.seated = true; s.strip.pos = i0; s.camTo(noSeat ? 'hold' : 'ride', true); s.bakeEnv('plat'); return;
    }
    F.where = 'hall'; hallFolk(); standAt(kid, H.start_k[0], H.start_k[1], PI); standAt(guard, H.start_g[0], H.start_g[1], PI); F.hands = !apart; s.camTo('hall', true); s.bakeEnv('hall');
  }
  // 그림(나1 · 먼저 까는 그림)
  function pose(which) {
    setup(); const kp = (a, p, yaw, ride = null) => standAt(a, p[0], p[1], yaw, ride);
    if (which === 'hall') { kp(kid, [0.06, -1.9], PI); kp(guard, [-0.5, -2.1], PI); s.camTo('hall', true); }
    else if (which === 'plat') { F.where = 'plat'; train.x = 0; carFolk(); platFolk(0); kp(kid, W(P.spot_k), PI); kp(guard, W(P.spot_g), PI); kp(folk[4], W([PL.doors[4] - 0.6, LINE_Y - 0.7]), PI); s.camTo('plat', true); s.bakeEnv('plat'); }
    else { F.where = 'car'; F.hands = false; train.x = 0; carFolk(); seatNow(kid, SEAT.kid); seatNow(guard, SEAT.guard); s.strip.pos = 0.6; s.lookAt(kid, hitPos('strip')); s.lookAt(guard, kid.head); s.camTo('ride', true); s.bakeEnv('plat'); }
  }

  // ── 카드 찍기: 카드를 대고 1초를 기다리면 「삑」. 쉬운 누르기는 한 번 누르면 대고 있는다. 곳을 찾아 누르기는 누르고 있어야 띠가 찬다(떼면 띠가 도로 줄 뿐이다)
  function* cardHold(which) {
    const key = which === 'in' ? '1i' : '0o', rd = which === 'in' ? RD_IN : RD_OUT, target = which === 'in' ? 'card_in' : 'card_out', at = () => B(rd[0], rd[1], rd[2] + 0.04);
    F.wait = { target, holdDown: true, point: true, nudge: 'card' }; F.tapped = false; F.auto = false; F.autoHold = false; F.pressing = false; F.busy = false; F.idle = 0; F.level = 0; F.cardK = 0; emit('wait', F.wait);
    let k = 0, shown = false;
    while (k < 1) { const dt = (yield) || 0; if (F.auto && !F.cardWith) emit('with', F.id); if (F.auto) { F.autoHold = true; F.cardWith = true; s.reach(guard, armFor(at()), at(), 0.25); F.wait.ready = () => false; }
      const on = F.pressing || F.autoHold; if (on) { s.reach(kid, 'R', at(), 0.3); if (kid.arm.R.k > 0.8) k += dt / (opt.cardSec || 1.0); F.idle = Math.min(F.idle, F.auto ? 1e9 : 0); } else { k = Math.max(0, k - dt * 1.4); if (k <= 0) s.reach(kid, 'R', null); }
      F.cardK = clamp(k, 0, 1); if (on !== shown) { shown = on; F.cardOn = on; emit('cardband', on); } }
    clearHelp(); F.wait = null; F.auto = false; F.autoHold = false; F.busy = true; F.pressing = false; emit('wait', null); F.cardK = 1; return key;
  }
  function* cardStep(which) {
    const lamp = gate.lamps[which === 'in' ? '1i' : '0o'];
    // (뜻밖의 일) 카드가 안 찍혀요: 「다시 대 주세요」 → 한 번 더 → 그래도면 「도와주세요」 → 역무원이 문을 열어 준다
    if (badCard && which === 'in') { for (let i = 0; i < 2; i++) { const key = yield* cardHold(which); F.cardFail++; if (lamp) lamp.emissive.set(0xff6a3c); gate.cardWant[key] = 1; fx('nope'); emit('cardband', false); F.cardOn = false; s.reach(kid, 'R', null); s.reach(guard, 'L', null); s.reach(guard, 'R', null); yield* talk('card_again', 0.2); gate.cardWant[key] = 0; yield* secs(0.4); if (lamp) lamp.emissive.set(0x3cf07a); }
      emit('helpme', true); s.lookAt(staff, kid.head); const r = yield* tapOn('helpme', { btn: 'helpme', point: false, W: Math.min(F.waitSec, 6) }); emit('helpme', false); F.cardHelp = true; if (r === 'tap') yield* talk('help_me', 0.2); else { s.lookAt(guard, staff.head); yield* secs(0.8); s.lookAt(guard, null); }
      staff.nod = 0.12; s.reach(staff, 'R', staff.chest.clone().add(V(-0.45, 0.05, 0.1)), 0.3); yield* talk('help_gate', 0.1); staff.nod = 0; return; }
    const key = yield* cardHold(which); fx('beep'); gate.cardWant[key] = 1; yield* secs(0.9); emit('cardband', false); F.cardOn = false; s.reach(kid, 'R', null); s.reach(guard, 'L', null); s.reach(guard, 'R', null); yield* secs(0.4); gate.cardWant[key] = 0;
  }

  // ── 열차가 와서 선다. 다 멈춘 뒤에 문이 열린다
  function* arrive(t, x) { t.o.visible = true; t.x = x - 52; t.v = 0; fx('train'); yield* runTo(t, x, opt.arriveLen || 8.5, 'in'); yield* secs(0.6); openDoors(t); yield* until(() => t.door >= 0.99, 5); }
  function* depart(t, hide = true) { closeDoors(t); yield* until(() => t.door <= 0.01, 5); yield* secs(0.5); fx('train'); yield* runTo(t, t.x + 75, 9, 'out'); if (hide) { t.o.visible = false; } }
  const has = (id) => F.steps.includes(id);

  function* script() {
    yield* secs(0.3);
    if (has('card')) {
      // 1 카드 찍기: 개찰구로 걸어가 카드 대는 곳에 카드를 댄다. 「삑」 하고 날개가 열리면 지나간다
      setStep('card'); yield* secs(opt.lookLen ?? 1.6); s.walk(guard, [H.card_g], PI); yield* walkTo(kid, [H.card_k], PI); s.camTo('card'); F.hands = false; s.reach(kid, 'L', null); s.reach(guard, 'R', null); yield* secs(0.5);
      yield* cardStep('in');
      gate.dirn[1] = 1; gate.want[1] = 1; fx('gate'); s.lookAt(staff, null); s.reach(staff, 'R', null); yield* secs(0.6);
      spawn((function* () { yield* until(() => kid.y > -0.2, 20); let ok = false; s.walk(guard, [[0.02, -1.0]], PI, () => { ok = true; }); yield* until(() => ok, 10); gate.cardWant['1i'] = 1; yield* secs(0.45); gate.cardWant['1i'] = 0; yield* walkTo(guard, [[0, -0.85], [0, 0.95], H.look_g], PI); gate.want[1] = 0; F.gateDone = true; })());
      spawn((function* () { yield* until(() => kid.y > -0.35, 20); s.camTo('dir'); })());
      yield* walkTo(kid, [[0, -0.85], [0, 0.95], H.look_k], PI); yield* until(() => F.gateDone, 20); F.hands = !apart;
    }
    if (has('dir')) {
      // 2 방향 보기: 방향 판 둘 가운데 내 가는 곳 카드와 같은 것. 다른 판을 누르면 그 판의 띠가 밝아져 카드와 나란히 보일 뿐이다
      setStep('dir'); s.camTo('dir'); let off = 0;
      const miss = (names) => { if (names.includes('board_' + OTHER)) { F.wrongDir++; s.dir.want[OTHER] = 1; off = 3.2; emit('match', OTHER); if (F.wrongDir === 1) say('dir_other'); return true; } return false; };
      spawn((function* () { while (F.id === 'dir' && !F.dirDone) { const dt = (yield) || 0; if (off > 0) { off -= dt; if (off <= 0) { s.dir.want[OTHER] = 0; emit('match', 0); } } } })());
      yield* tapOn('board_' + SIDE, { point: true, miss, nudge: 'board' });
      F.dirDone = true; s.dir.want[OTHER] = 0; s.dir.want[SIDE] = 1; emit('match', SIDE); s.lookAt(kid, hitPos('sign_' + SIDE)); guard.nod = 0.14; yield* talk('dir_ours', 0.5); guard.nod = 0; emit('match', 0); s.lookAt(kid, null);
      s.walk(guard, [H.down_g], PI); yield* walkTo(kid, [H.down_k], PI); s.dir.want[SIDE] = 0;
    }
    if (has('wait')) {
      yield* cut(() => { F.where = 'plat'; F.st = 0; for (const a of [staff, folk[6], folk[7]]) away(a); carFolk(); platFolk(0); standAt(kid, ...W(P.in_k), PI); standAt(guard, ...W(P.in_g), PI);
        standAt(folk[0], KD + 0.14, -0.5, 0, train); standAt(folk[1], crowd ? KD + 0.52 : KD - 0.3, crowd ? -0.52 : 0.3, 0, train); if (level !== 3 && !crowd) standAt(folk[4], ...W([PL.doors[4] - 0.6, LINE_Y - 0.7]), PI); else if (crowd) standAt(folk[4], ...W([KD + 1.25, LINE_Y - 0.72]), PI);
        s.camTo('plat', true); s.bakeEnv('plat'); });
      // 3 기다리기: 노란 선 뒤에서 기다린다(누르지 않는다). 열차가 들어오기 전에 소리와 바람을 미리 알려 준다
      setStep('wait'); F.hands = !apart; const WL = opt.waitLen || 7, poke = (names) => { if (names.includes('pdoor') || names.includes('door')) early('line'); };
      s.walk(guard, [W(P.spot_g)], PI); yield* walkTo(kid, [W(P.spot_k)], PI);
      yield* still(WL * 0.3, poke); F.hold = { poke }; F.busy = false; s.lookAt(guard, kid.head); yield* talk('pre_train', 0.4); s.lookAt(guard, null); yield* still(WL * 0.25, poke);
      // (수준 층 3) 다른 쪽으로 가는 열차가 먼저 온다. 타지 않고 보낸다
      if (level === 3) {
        standAt(folk[4], ...W([PL.doors[4] - 0.6, LINE_Y - 0.7]), PI); F.watch = train2; spawn((function* () { yield* arrive(train2, s.plat.x); F.door2 = true; s.toTrain(folk[4], train2); s.walk(folk[4], [[PL.doors[4] - 0.3, -2.6], [PL.doors[4] - 0.3, -1.0], [PL.doors[4] - 0.6, 0.2]], null); })());
        yield* stillUntil(() => s.plat.x - train2.x < 20, poke, 40); emit('plate', 'other'); F.other = true; F.notOurs = false; emit('other', true);
        const poke2 = (names) => { if ((names.includes('pdoor') || names.includes('door2')) && !F.notOurs) { F.wrongDoor++; emit('cardglow'); say('not_ours'); } };
        yield* stillUntil(() => F.notOurs || !!F.door2, poke2, 40); { let t = 0; F.hold = { poke: poke2 }; F.busy = false; while (!F.notOurs && t < (opt.otherWait || 12)) t += (yield) || 0; F.hold = null; F.busy = true; }
        if (F.notOurs) { yield* talk('not_this', 0.2); F.choseNot = true; } else { s.lookAt(guard, kid.head); yield* talk('not_ours', 0.2); s.lookAt(guard, null); }
        F.other = false; emit('other', false); emit('plate', 0); yield* until(() => !!F.door2, 30); F.door2 = false; yield* depart(train2); F.watch = null; away(folk[4]); yield* still(2.0, poke);
      }
    }
    if (has('board')) {
      // 4 내린 뒤에 타기: 문이 열린다 → 내리는 사람이 먼저 → 그다음 타기. 문이 닫히는 중에는 눌리지 않는다. 놓치면 다음 열차가 온다
      let first = true, on = false; const dwell = opt.dwell || (level === 1 ? Math.max(24, F.waitSec * 3.3 + 9) : Math.max(15, F.waitSec * 2.2));
      while (!on) {
        F.watch = train; F.clear = false; F.closing = false; F.doorOpen = false; let openT = 0;
        spawn((function* () { yield* arrive(train, s.plat.x); F.doorOpen = true; if (first) { folk[0].out = folk[1].out = false; spawn(getOff(folk[0], 0.2)); if (!crowd) spawn(getOff(folk[1], 1.3, [[KD + 0.5, 33.4], [KD + 0.4, 31.5], [1.5, PL.y[0] + 0.5]])); else folk[1].out = true; yield* until(() => folk[0].out && folk[1].out, 20); yield* secs(0.3); } F.clear = true;
          if (!crowd && folk[4].shown && !folk[4].ride) { s.toTrain(folk[4]); s.walk(folk[4], [[PL.doors[4] - 0.3, -2.6], [PL.doors[4] - 0.3, -1.0], [PL.doors[4] - 0.6, 0.2]], null); } })());
        if (first) { yield* stillUntil(() => s.plat.x - train.x < 9, (names) => { if (names.includes('pdoor') || names.includes('door')) early('line'); }, 40); setStep('board'); s.camTo('door'); F.watch = null; s.lookAt(kid, PT(KD, -1.4, 1.3)); }
        else { setStep('board'); yield* until(() => s.plat.x - train.x < 9, 40); s.camTo('door'); F.watch = null; }
  // 한 번 놓친 뒤의 열차는 도움 네 단계가 다 돌 때까지 문을 열어 둔다(끝내 어른이 같이 탄다)
        spawn((function* () { while (!on && !F.closing) { const dt = (yield) || 0; if (F.clear && F.doorOpen) { openT += dt; if (openT > (first ? dwell : Math.max(dwell, F.waitSec * 4.5 + 10)) && F.wait && !F.tapped) F.closing = true; } } })());
        const r = yield* tapOn('pdoor', { ready: () => F.clear && F.doorOpen && !F.closing, early: () => early('on'), stand: [W([KD - 0.22, LINE_Y + 0.35])[0], LINE_Y + 0.35], keep: !first, gone: () => F.closing, nudge: 'pdoor' });
        if (r === 'gone') { F.missed++; emit('missed', F.missed); s.lookAt(guard, kid.head); spawn((function* () { yield* talk('missed', 0.2); s.lookAt(guard, null); })()); yield* depart(train); train.x = -120; yield* secs(opt.nextLen || 3.5); first = false; continue; }
        on = true;
      }
      F.hands = false; s.reach(kid, 'L', null); s.reach(guard, 'R', null); s.reach(guard, 'L', null); s.lookAt(kid, null); s.lookAt(guard, null); s.toTrain(kid); s.toTrain(guard);
      // 틈은 한 걸음 크게 넘는다: 문 앞에서 한 번 멈췄다가 넘는다
      spawn((function* () { yield* secs(1.2); yield* walkTo(guard, noSeat ? [...T.in_g.slice(0, 2), T.pole_g] : T.in_g, noSeat ? 0 : null); F.guardIn = true; })());
      yield* walkTo(kid, [T.in_k[0]], PI); yield* secs(0.35); kid.speed = 1.2; yield* walkTo(kid, [T.in_k[1]], PI); kid.speed = 1; F.where = 'car'; s.camTo(noSeat ? 'hold' : 'seat'); yield* walkTo(kid, [T.in_k[2]], null);
    }
    if (has('seat')) {
      // 5 자리 잡기(자리가 없는 날: 손잡이를 두 손으로 잡는다). 앉은(잡은) 뒤에 문이 닫히고, 문이 닫힌 뒤에 움직인다
      setStep('seat'); yield* secs(0.4);
      if (noSeat) { yield* tapOn('pole', { stand: T.pole_k, face: PI / 2 }); yield* walkTo(kid, [T.pole_k], PI / 2); F.holding = true; yield* until(() => F.guardIn, 12); yield* secs(0.8);
        if (crowd) { s.walk(folk[1], [[KD - 0.3, -0.8]], 0); let ok = false; s.toTrain(folk[4]); s.walk(folk[4], [[KD + 0.3, -2.6], [KD + 0.34, -0.78]], 0, () => { ok = true; }); yield* until(() => ok, 14); } }
      else { yield* tapOn('seat', { stand: knee(SEAT.kid), face: 0 });
        spawn((function* () { yield* until(() => F.guardIn, 12); yield* until(() => kid.sitK > 0.4, 20); yield* walkTo(guard, [knee(SEAT.guard)], 0); yield* sitDown(guard, SEAT.guard); })());
        yield* walkTo(kid, [knee(SEAT.kid)], 0); yield* sitDown(kid, SEAT.kid); s.camTo('ride'); yield* until(() => guard.sitK >= 1, 20); }
      F.seated = true; fx('done'); s.lookAt(guard, kid.head); guard.nod = 0.1; yield* secs(0.8); guard.nod = 0; s.lookAt(guard, null);
      closeDoors(train); F.doorOpen = false; yield* until(() => train.door <= 0.01, 5); yield* secs(0.5);
      if (!has('ride')) { fx('train'); move(train, train.x + HOP, 14, 'hop'); yield* secs(4.5); return finish(); }
    }
    // 6 타고 가기: 앉아서 간다(누르지 않는다). 문 위 띠에서 작은 열차가 한 칸씩 간다. 역마다 안내 「이번 역은 ○○」
    const RL = opt.rideLen || 12, view = noSeat ? 'hold' : 'ride'; s.camTo(view);
    const ridePoke = () => { if (F.id === 'ride') { fxs.stripWant = 1; stripT = 2.8; pointT = 2.4; pointAt(hitPos('strip')); if (!F.toldYet) { F.toldYet = true; say('not_yet'); } } };
    const hop = function* (i, tell) {      // i 번째 역까지 간다. 가운데쯤에서 승강장을 다음 역으로 옮긴다
      const x0 = train.x, x1 = i * HOP, p0 = s.strip.pos; let moved = false, told = false; fx('train'); move(train, x1, RL, 'hop');
      while (mv.has(train)) { yield; const k = clamp((train.x - x0) / (x1 - x0), 0, 1); s.strip.pos = p0 + (i - p0) * k; if (!moved && k > 0.5) { moved = true; s.platTo(i); platFolk(i); F.st = i; } if (tell && !told && x1 - train.x < 20) { told = true; say(tell); } if (hop.mid && k > hop.mid.k) { const m = hop.mid; hop.mid = null; m.fn(); } }
      s.strip.pos = i; F.stops++;
    };
    if (has('ride')) {
      setStep('ride'); F.hold = { poke: ridePoke }; F.busy = false; s.lookAt(kid, hitPos('strip'));
      for (let i = Math.round(train.x / HOP) + 1; i < N; i++) {
        F.phase = 'go' + i; yield* hop(i, 'ann' + i); F.phase = 'stop' + i;
        // 역에 선다: 다른 사람이 내리고 탄다. 곁의 어른이 띠를 가리키며 「우리는 아직이에요」 한다
        yield* secs(0.6); openDoors(train); yield* until(() => train.door >= 0.99, 5); F.doorOpen = true; let done = true;
        if (i === 1 && folk[3].seat && !crowd) { done = false; spawn((function* () { yield* standUp(folk[3], knee(seatAt(n[5]))); yield* walkTo(folk[3], [[n[5][0] + 0.3, -0.42], [KD - 0.2, -0.42]], null); folk[3].out = false; spawn(getOff(folk[3])); yield* until(() => folk[3].out, 12); done = true; })()); }
        if (i === 1) { yield* secs(1.0); pointAt(hitPos('strip')); pointT = 2.6; fxs.stripWant = 1; stripT = 2.8; s.lookAt(kid, hitPos('strip')); F.toldYet = true; yield* talk('not_yet', 0.3); }
        yield* until(() => done, 16); yield* secs(1.0); closeDoors(train); F.doorOpen = false; yield* until(() => train.door <= 0.01, 5); yield* secs(0.5);
      }
    }
    // 7 내릴 역에서 내리기: 다음이 내 역이다. 띠가 밝아진다 → 일어나 문 앞에 서기 → 문이 열리면 내리기. 벨이 없다
    F.phase = 'last'; let arrived = false, standing = noSeat;
    if (has('ride')) hop.mid = { k: 0.3, fn: () => { F.rideEnd = true; } }; else F.rideEnd = true;
    spawn((function* () { yield* hop(N, 'ann_to'); yield* secs(0.6); openDoors(train); yield* until(() => train.door >= 0.99, 5); F.doorOpen = true; arrived = true; })());
    if (has('ride')) { yield* until(() => F.rideEnd, 40); F.hold = null; F.busy = true; }
    setStep('off'); F.phase = 'off'; fxs.stripWant = 1; stripT = 1e9; emit('next', true); s.lookAt(kid, hitPos('strip')); yield* talk('ann_next', 0.2); pointAt(hitPos('strip')); pointT = 2.4; yield* talk('next_ours', 0.2);
    if (!standing) {
      yield* tapOn('strip', { stand: T.pole_k, face: PI / 2, nudge: 'stand', W: opt.standWait || F.waitSec });      // 밝아진 띠를 누른다 → 일어나 문 앞에 선다
      s.lookAt(kid, null); spawn((function* () { yield* secs(0.5); yield* standUp(guard, knee(SEAT.guard)); yield* walkTo(guard, [T.pole_g], 0); })());
      yield* standUp(kid, knee(SEAT.kid)); F.hands = false; s.camTo('hold'); yield* walkTo(kid, [T.pole_k], PI / 2); F.holding = true; standing = true;
    }
    // 문이 열리면 내린다. 문은 아이를 기다려 준다
    s.camTo('doorin'); s.lookAt(kid, PT(KD, -1.4, 1.3));
    if (crowd) {      // 문 앞이 붐빈다: 「내릴게요」 하면 비켜 준다
      yield* until(() => arrived, 60); emit('excuse', true); const r = yield* tapOn('excuse', { btn: 'excuse', W: Math.min(F.waitSec, 6) }); emit('excuse', false); F.excused = r === 'tap'; if (r === 'tap') yield* talk('excuse', 0.1); else { s.lookAt(guard, folk[1].head); yield* secs(0.6); s.lookAt(guard, null); }
      s.walk(folk[1], [[KD - 0.92, -0.52]], PI / 2); let ok = false; s.walk(folk[4], [[KD + 0.9, -0.55]], -PI / 2, () => { ok = true; }); yield* until(() => ok && !folk[1].path, 8); yield* secs(0.3);
    }
    const r8 = yield* tapOn('door', { ready: () => arrived, early: () => early('off'), stand: T.out_k[1], nudge: 'door' }); void r8;
    fxs.stripWant = 0; stripT = 0; emit('next', false); F.holding = false; for (const a of [kid, guard]) { s.reach(a, 'L', null); s.reach(a, 'R', null); s.lookAt(a, null); }
    { let k8 = false, g8 = false; say('get_off');
      spawn((function* () { yield* secs(1.1); yield* walkTo(guard, T.out_g, null); s.toWorld(guard); yield* walkTo(guard, [W(P.off_g)], 0); g8 = true; })());
      yield* walkTo(kid, T.out_k.slice(0, 2), null); s.camTo('alight'); F.where = 'plat'; yield* walkTo(kid, [T.out_k[2]], null); s.toWorld(kid); yield* walkTo(kid, [W(P.off_k)], 0); k8 = true; yield* until(() => g8, 20); void k8; }
    F.hands = !apart; F.seated = false; spawn(depart(train)); yield* secs(1.2);
    if (!has('exit')) { yield* secs(1.5); s.lookAt(guard, kid.head); yield* talk('arrived', 0.2); return finish(); }
    // 8 나가며 카드 찍기: 계단을 올라와 나가는 개찰구에 카드를 댄다. 끝이 어디인지 보인다(밖의 빛)
    s.walk(guard, [W(P.stair_g)], 0); yield* walkTo(kid, [W(P.stair_k)], 0);
    yield* cut(() => { F.where = 'hall'; s.nameHall(N); for (const a of [pal, ...folk]) away(a); hallFolk(true); standAt(kid, H.up_k[0], H.up_k[1], 0); standAt(guard, H.up_g[0], H.up_g[1], 0); gate.want[1] = 0; gate.k[1] = 0; s.camTo('gateout', true); s.bakeEnv('hall'); });
    setStep('exit'); s.walk(guard, [H.out_g], 0); yield* walkTo(kid, [H.out_k], 0); F.hands = false; s.reach(kid, 'L', null); s.reach(guard, 'L', null); s.reach(guard, 'R', null); yield* secs(0.4);
    yield* cardStep('out');
    gate.dirn[1] = -1; gate.want[1] = 1; fx('gate'); yield* secs(0.6); let gOut = false;
    spawn((function* () { yield* until(() => kid.y < 0.2, 20); yield* walkTo(guard, [[0.02, 1.0]], 0); gate.cardWant['0o'] = 1; yield* secs(0.45); gate.cardWant['0o'] = 0; yield* walkTo(guard, [[0.02, 0.85], [0.02, -1.0], H.end_g], 0); gate.want[1] = 0; gOut = true; })());
    spawn((function* () { yield* until(() => kid.y < -0.2, 20); s.camTo('out'); })());
    yield* walkTo(kid, [[0, 0.85], [0, -1.0], H.end_k], 0); yield* until(() => gOut, 20); F.hands = !apart;
    s.walk(guard, [H.bye_g], 0); s.walk(kid, [H.bye_k], 0); s.lookAt(guard, kid.head); yield* talk('arrived', 0.4); s.lookAt(guard, null);
    return finish();
  }
  function finish() { F.done = true; F.busy = true; F.step = F.steps.length; F.id = 'end'; emit('step', F.step); fx('done'); emit('end'); }
  let stripT = 0, pointT = 0;

  let gen = null;
  function start(mode = 'run') { if (mode !== 'run') { pose(mode); gen = null; F.busy = true; return; } setup(); gen = script(); gen.next(); }
  function tick(dt) {
    F.t += dt; moveTick(dt);
    if (gen && !F.done) { const r = gen.next(dt); if (r.done) gen = null; }
    for (let i = bg.length - 1; i >= 0; i--) if (bg[i].next(dt).done) bg.splice(i, 1);
    helpTick(dt);
    // 손잡기: 홀과 승강장에서 곁의 어른과 아이가 손을 잡고 있다(가까이 있을 때만)
    if (F.hands && !point.on && palmT <= 0 && !kid.ride === !guard.ride) { const dx = s.wx(guard) - s.wx(kid), dy = s.wy(guard) - s.wy(kid); if (Math.hypot(dx, dy) < 0.85 && kid.sitK <= 0) { const sd = sideOf(), a = kid.chest, b = guard.chest, m = V(a.x * 0.56 + b.x * 0.44, a.y - 0.3, a.z * 0.56 + b.z * 0.44); s.reach(kid, sd, m, 0.9); s.reach(guard, sd === 'L' ? 'R' : 'L', m, 0.9); F.held = sd; } else if (F.held) { s.reach(kid, F.held, null); s.reach(guard, F.held === 'L' ? 'R' : 'L', null); F.held = null; } }
    else if (F.held && !F.hands) { s.reach(kid, F.held, null); if (!point.on && palmT <= 0) s.reach(guard, F.held === 'L' ? 'R' : 'L', null); F.held = null; }
    if (palmT > 0) { palmT -= dt; if (palmT <= 0) { fxs.lineWant = 0; s.reach(guard, palmArm, null); s.lookAt(guard, null); } }
    if (stripT > 0 && stripT < 1e8) { stripT -= dt; if (stripT <= 0) fxs.stripWant = 0; }
    if (pointT > 0) { pointT -= dt; if (pointT <= 0 && !point.on) { s.reach(guard, pointArm, null); s.lookAt(guard, null); } }
    // 손잡이 잡기: 아이는 두 손으로, 곁의 어른은 한 손으로
    if (F.holding) { const p = (z) => PT(POLE[0], POLE[1], z); s.reach(kid, 'L', p(0.86), 0.2); s.reach(kid, 'R', p(0.98), 0.2); if (!point.on && pointT <= 0) s.reach(guard, 'R', p(1.42), 0.3); }
    // 오는 열차를 본다
    if (F.watch && F.where === 'plat') { const t = F.watch, p = PT(TD.len * 1.5, 0, 1.8, t); if (!kid.ride) s.lookAt(kid, p); if (!point.on && palmT <= 0 && !guard.ride) s.lookAt(guard, p); }
    // 지키는 것을 틀마다 잰다: 노란 선 앞에 선 틀 · 앉기(잡기) 전에 열차가 움직인 틀 · 문이 열린 채 움직인 틀
    { const mvg = Math.abs(train.v) > 0.001; F.kidWy = kid.ride || F.where !== 'plat' ? null : kid.y;
      if (!kid.ride && F.where === 'plat' && kid.y > LINE_Y - 0.1 && !(F.doorOpen && !mvg)) F.lineBad++;
      if (kid.ride && mvg && !(kid.sitK > 0 || F.holding || kid.path)) F.movedUnseated++;
      if (mvg && train.door > 0.02 && Math.abs(train.x - s.plat.x) < 40) F.movedOpen++; }
    F.noise = F.where === 'car' ? 0.22 + 0.5 * clamp(Math.abs(train.v) / 14, 0, 1) : F.where === 'plat' ? 0.18 + 0.5 * Math.max(...[train, train2].map((t) => (t.o.visible ? clamp(1 - Math.abs(t.x - s.plat.x) / 45, 0, 1) * clamp(Math.abs(t.v) / 8, 0, 1) : 0))) : 0.14;
  }
  // 누르기. names: 누른 곳에 있는 것들의 이름(곳을 찾아 누르기), easy: 화면 어디를 눌러도 지금 일이 나아간다
  function tap(names = [], easy = false) {
    if (F.done) return null;
    if (F.wait && !F.busy) { const w = F.wait, hit = easy || names.includes(w.target);
      if (w.holdDown) { if (easy) { F.autoHold = true; return 'act'; } if (!hit) { s.setHint(w.target); return 'hint'; } return 'hold'; }
      if (hit) { if (w.ready && !w.ready()) { if (w.early) w.early(); return 'early'; } F.tapped = true; return 'act'; }
      if (w.miss && w.miss(names)) return 'look';
      s.setHint(w.target); if (w.btn) emit('glow', w.btn); return 'hint'; }
    if (F.hold) { if (F.hold.poke) F.hold.poke(names); return 'wait'; }
    return 'busy';
  }
  // 누르고 있기(카드). 곳을 찾아 누르기에서만 쓴다
  const press = (on, names = []) => { if (!F.wait || !F.wait.holdDown || F.busy) { F.pressing = false; return false; } F.pressing = !!on && names.includes(F.wait.target); return F.pressing; };
  const notOurs = () => { if (F.other && !F.notOurs) { F.notOurs = true; return true; } return false; };
  // 「시끄러워요」: 곁의 어른이 귀 덮개를 씌워 준다. 소리가 낮아진다
  function loud() { if (F.loud) return false; F.loud = true; spawn((function* () { const arm = armFor(kid.head); s.lookAt(guard, kid.head); s.reach(guard, arm, kid.head.clone().add(V(0, 0.1, 0)), 0.2); yield* secs(1.0); emit('loud', true); yield* secs(0.6); s.reach(guard, arm, null); s.lookAt(guard, null); })()); return true; }
  // 「도와주세요」: 곁의 어른이 지금 할 일을 같이 한다(같이 한 것으로 남는다)
  function helpMe() { if (!F.wait || F.busy) return false; if (F.wait.target === 'helpme') { F.tapped = true; return true; } if (F.wait.ready && !F.wait.ready()) return false; if (F.wait.holdDown) { F.auto = true; return true; } F.auto = true; F.tapped = true; return true; }
  function pointTo(name) { if (name === 'strip') { fxs.stripWant = 1; if (stripT < 1e8) stripT = 2.8; if (kid.ride) { pointAt(hitPos('strip')); pointT = 2.4; } } else if (name === 'card') emit('cardglow'); else if (name === 'board') { s.dir.want[SIDE] = 1; setTimeout(() => { if (!F.dirDone) s.dir.want[SIDE] = 0; }, 2600); s.reach(staff, 'R', staff.chest.clone().add(V(SIDE === 'L' ? -0.3 : 0.3, 0.15, -0.4)), 0.3); s.lookAt(staff, kid.head); setTimeout(() => { s.reach(staff, 'R', null); s.lookAt(staff, null); }, 2400); } }
  return { state: F, H, P, T, SEAT, SIDE, on: (fn) => { listeners.push(fn); }, start, tick, tap, press, notOurs, loud, helpMe, point: pointTo, moving, target: () => (F.wait && !F.busy ? F.wait.target : null), ready: () => !!(F.wait && !F.busy && (!F.wait.ready || F.wait.ready())) };
}
