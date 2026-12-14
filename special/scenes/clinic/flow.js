// 병원에서 진찰 받기의 차례. 여덟 단계: 접수하기 · 기다리기 · 들어가기 · 앉아서 인사 · 숨소리 듣기 · 입 벌리기 · 열 재기 · 인사하고 나오기.
// 차례는 위에서 아래로 읽히는 한 줄의 이야기(script)다. 누르기를 기다리는 곳(tapOn)과 가만히 있는 곳(still · band)만 멈춘다.
//   도움 네 단계: 기다림 → 밝힘 → 발자국과 짧은 말 → 본보기 친구. 틀림 표시는 없다. 다른 곳을 누르면 누를 곳이 밝아질 뿐이다.
//   도구 만나 보기: 눈앞에서 보여 줌 → 이름 → 느낌을 먼저 → 아이가 「이제 해도 돼요」를 누름 → 몸에 온다. 누르기 전에는 도구가 몸으로 오지 않는다.
//   「잠깐만요」: 가만히 있는 동안 늘 누를 수 있다. 의사가 도구를 내리고 기다린다. 띠도 멈춘다.
import { makeRouter, spotsOf } from './route.js';

export const STEP_NAME = { checkin: '접수하기', wait: '기다리기', enter: '들어가기', sit: '앉아서 인사', steth: '숨소리 듣기', light: '입 벌리기', thermo: '열 재기', bye: '인사하고 나오기' };
export const TODAY = { steth: ['steth'], two: ['steth', 'light'], all: ['steth', 'light', 'thermo'] };
export const TODAY_NAME = { steth: '숨소리만', two: '숨소리와 입', all: '셋 다' };
export const NAME = '별이';
// 사람들이 하는 말(말풍선 · 말소리). 소리 파일로 만들 때 이 표를 읽는다
export const SAY = {
  hello_desk: ['kid', `${NAME} 왔어요`], welcome: ['desk', '어서 와요. 앉아서 기다려요'], call_pal: ['desk', '다음 친구, 들어오세요'], call_kid: ['desk', `${NAME}, 들어오세요`],
  hi_doc: ['doc', '안녕'], hi_kid: ['kid', '안녕하세요'],
  steth_name: ['doc', '청진기예요'], steth_feel: ['doc', '조금 차가워요'], steth_go: ['doc', '숨을 크게 쉬어요'], steth_done: ['doc', '다 들었어요'],
  light_name: ['doc', '불빛이에요'], light_feel: ['doc', '눈부시지 않아요'], light_go: ['doc', '아 해 볼까요'], light_done: ['doc', '다 봤어요'],
  thermo_name: ['doc', '체온계예요'], thermo_feel: ['doc', '삑 소리가 나요'], thermo_go: ['doc', '귀에 살짝 대요'], thermo_done: ['doc', '다 됐어요'],
  wait_ok: ['doc', '기다릴게요'], first_throat: ['doc', '목을 먼저 볼게요'], first_ear: ['doc', '귀를 먼저 볼게요'], first_tummy: ['doc', '숨소리를 먼저 들을게요'],
  thanks: ['kid', '감사합니다'], bye_doc: ['doc', '잘 가요'], slip: ['desk', '약 종이예요'], bye: ['kid', '안녕히 계세요'],
};
// 도움이 길을 알려 줄 때의 짧은 말
export const NUDGE = { door: '문을 눌러요', clerk: '선생님께 가요', chair: '의자에 앉아요', exam: '문으로 가요', stool: '둥근 의자에 앉아요', ok: '준비되면 눌러요', slip: '약 종이를 받아요' };

export function createFlow(s, opt = {}) {
  const { SP, kid, guard, doc, desk, pal, B, V } = s, moved = opt.moved || {};
  const P = spotsOf(SP, moved), route = makeRouter(SP, moved);
  const level = opt.level || 1, todayKey = TODAY[opt.do] ? opt.do : 'all';
  const F = { steps: ['checkin', 'wait', 'enter', 'sit', ...TODAY[todayKey], 'bye'], step: 0, id: 'checkin', busy: true, idle: 0, level: 0, stuck: false, done: false, waitSec: opt.wait || 5, wait: null, hold: null,
    band: 0, bandOn: false, bandTool: '', paused: false, canPause: false, pauses: 0, flips: 0, first: '', choosing: false, t: 0, palBusy: true, peek: false, body: false, atDesk: false };
  const listeners = [], emit = (ev, a) => listeners.forEach((fn) => fn(ev, a));
  const ch = SP.chairs, st = SP.stool, mv = (n) => moved[n] || [0, 0];
  const SEAT = {
    kid: { x: ch[3][0], y: ch[3][1], h: ch[3][2], yaw: 0 }, guard: { x: ch[4][0], y: ch[4][1], h: ch[4][2], yaw: 0 }, pal: { x: ch[1][0], y: ch[1][1], h: ch[1][2], yaw: 0 },
    stool: { x: st[0], y: st[1], h: st[2], yaw: Math.PI / 2 }, doc: { x: SP.doc_chair[0] + mv('doc_chair')[0], y: SP.doc_chair[1] + mv('doc_chair')[1], h: SP.doc_chair[2], yaw: -Math.PI / 2 },
    gchair: { x: SP.guard_chair[0] + mv('guard_chair')[0], y: SP.guard_chair[1] + mv('guard_chair')[1], h: SP.guard_chair[2], yaw: mv('guard_chair')[2] || 0 },
  };
  const DOC0 = [SEAT.doc.x, SEAT.doc.y], docGo = { x: DOC0[0], y: DOC0[1] };
  // ── 카메라 자리(블렌더 좌표)
  { const d = SP.door_entry, dc = d.hinge[0] + d.w / 2, dm = (SP.desk[0] + SP.desk[1]) / 2, ex = SP.door_exam, em = (ex.y0 + ex.y1) / 2, Vw = s.VIEWS;
    Object.assign(Vw, {
      door: [dc + 1.25, 3.1, 1.5, dc - 0.05, 0.0, 1.08],
      desk: [dc + 1.7, 0.3, 1.95, dm + 0.1, SP.desk[2] - 0.5, 0.8],
      desk_talk: [dm + 1.5, 2.6, 1.45, dm - 0.1, SP.desk[2] + 0.2, 1.0],
      wait: [ch[3][0] - 0.55, 2.2, 1.55, ch[3][0] - 0.15, ch[3][1] + 0.3, 1.02],
      sitting: [ch[3][0] - 0.5, 2.9, 1.45, ch[3][0] - 0.25, ch[3][1] + 0.4, 1.12],
      call: [ex.x - 2.7, em + 1.75, 1.6, ex.x, em, 1.08],
      peek: [ex.x - 1.25, em + 0.3, 1.3, st[0] + 0.55, st[1] - 0.1, 0.92, 0.72],
      exam_in: [ex.x + 0.3, em - 1.05, 1.6, st[0] + 0.12, st[1] + 0.1, 0.7],
      exam: [1.5, 1.72, 1.5, 3.3, 2.78, 0.86, 1.1],
      sit: [1.5, 1.72, 1.5, 2.95, 2.8, 0.8, 1.1],
      meet: [2.2, 1.5, 1.3, 2.95, 2.95, 1.0, 0.9],
      door_in: [3.3, 1.55, 1.65, 1.2, 2.8, 1.05],
      side: [st[0] + 0.32, 1.42, 1.12, st[0] + 0.3, st[1], 0.94],
      out: [ex.x - 2.6, em + 1.5, 1.6, ex.x - 0.2, em, 1.0],
      slip: [dm - 0.95, SP.desk[2] - 1.35, 1.4, dm - 0.12, SP.desk[2] + 0.02, 1.02, 0.8],
      leave: [dc + 1.25, 3.1, 1.5, dc - 0.05, 0.0, 1.08],
    }, opt.views || {}); }

  // ── 줄글을 틀마다 조금씩 나아가게 하는 것들
  function* secs(n) { let t = 0; while (t < n) t += (yield) || 0; }
  function* until(fn, max = 60) { let t = 0; while (!fn() && t < max) t += (yield) || 0; }
  const go = (a, to, face = null, then = null) => s.walk(a, route([a.x, a.y], to), face, then);
  function* walkTo(a, to, face = null) { let ok = false; go(a, to, face, () => { ok = true; }); yield* until(() => ok, 40); }
  function* both(kTo, gTo, kFace = null, gFace = null) { let n = 0; go(kid, kTo, kFace, () => { n++; }); go(guard, gTo, gFace, () => { n++; }); yield* until(() => n >= 2, 40); }
  function* talk(key, extra = 0.35) { const [who, text] = SAY[key]; const span = opt.bubble ? opt.bubble(who, text) : 1.2; yield* secs(Math.max(0.9, span) + extra); }
  function* sitDown(a, seat) { s.sit(a, seat); yield* until(() => a.sitK >= 1, 6); }
  function* standUp(a, at) { s.stand(a, at[0], at[1]); yield* until(() => a.sitK <= 0, 6); a.seat = null; }
  function setStep(id) { F.step = F.steps.indexOf(id); F.id = id; F.idle = 0; F.level = 0; F.stuck = false; emit('step', F.step); }

  // 누르기를 기다린다. target: 누를 곳의 이름. stand: 본보기 친구가 걸어가 보일 자리
  function* tapOn(target, o = {}) {
    F.wait = { target, ...o }; F.tapped = false; F.busy = false; F.idle = 0; F.level = 0; F.stuck = false; emit('wait', F.wait);
    while (!F.tapped) yield;
    clearHelp(); F.wait = null; F.busy = true; F.stuck = false; emit('wait', null); if (opt.fx) opt.fx('tap');
  }
  // 누르지 않고 기다리는 곳. 눌러도 꾸짖지 않는다(poke 가 있으면 그 일이 일어난다)
  function* still(sec, poke = null) { F.hold = { poke }; F.busy = false; F.idle = 0; let t = 0; while (t < sec) t += (yield) || 0; F.hold = null; F.busy = true; }

  // ── 도움 네 단계
  const ghost = { on: false, t: 0, phase: 0 };
  function clearHelp() { s.setHint(null); s.setFeet(null); emit('okglow', false); if (ghost.on) { ghost.on = false; s.setOpacity(pal, 0); s.setShown(pal, false); s.reach(pal, 'R', null); } }
  const point = { on: false, t: 0 };      // 앞 친구가 바쁠 때(접수 · 기다리기)는 보호자가 손으로 가리켜 보인다
  const pointOff = () => { if (!point.on) return; point.on = false; s.reach(guard, 'R', null); s.lookAt(guard, null); };
  function helpTick(dt) {
    if (!F.wait || F.busy || F.choosing) { pointOff(); return; } const w = F.wait, hold = opt.hold ? opt.hold() : 0, W = F.waitSec;
    F.idle += dt; F.stuck = F.idle > W * 0.7;
    const lv = ghost.on ? 3 : F.idle > W * 3.3 + hold ? 3 : F.idle > W * 2 + hold ? 2 : F.idle > W + hold ? 1 : 0;
    if (lv > F.level) { F.level = lv; emit('help', lv);
      if (lv >= 1) { if (w.target === 'ok') emit('okglow', true); else s.setHint(w.target); }
      if (lv === 2) { if (w.stand) s.setFeet([[kid.x, kid.y], ...route([kid.x, kid.y], w.stand)]); if (opt.say && NUDGE[w.target]) opt.say(NUDGE[w.target]); }
      if (lv === 3 && (F.palBusy || w.target === 'ok')) { point.on = true; point.t = 0; const h = s.HIT[w.target], p = h ? h.position : kid.head, c = guard.chest.clone(); s.lookAt(guard, p); s.reach(guard, 'R', c.add(p.clone().sub(c).setLength(0.48)), 0.4); }
      if (lv === 3 && !F.palBusy && w.target !== 'ok') { ghost.on = true; ghost.t = 0; ghost.phase = 0; const f = s.fwdOf(kid), r = s.rightOf(kid); s.place(pal, kid.x - r.x * 0.5 - 0 * f.x, kid.y + r.z * 0.5, kid.yaw); s.setShown(pal, true); s.setOpacity(pal, 0.02);
        if (w.stand) go(pal, [w.stand[0] + 0.12, w.stand[1] - 0.1], w.face ?? null, () => { ghost.phase = 1; ghost.t = 0; }); else { ghost.phase = 1; } } }
    if (point.on) { point.t += dt; if (point.t > 2.8) { pointOff(); F.idle = W * 2.2 + hold; F.level = 2; } }
    if (ghost.on) { ghost.t += dt; if (ghost.phase === 0) s.setOpacity(pal, Math.min(0.6, pal.opacity + dt * 1.2));
      else { if (ghost.t < 1.8) { s.setOpacity(pal, Math.min(0.6, pal.opacity + dt * 1.2)); const h = pal.head.clone().add(s.fwdOf(pal).multiplyScalar(0.3)).add(V(0, -0.15, 0)); s.reach(pal, 'R', h, 0.3); }
        else { s.reach(pal, 'R', null); s.setOpacity(pal, Math.max(0, pal.opacity - dt * 1.2)); if (pal.opacity <= 0.01) { ghost.on = false; s.setShown(pal, false); F.idle = W * 2.2 + hold; F.level = 2; } } } }
  }

  // ── 도구가 따라갈 자리(틀마다 다시 잰다)
  let track = null;
  const kf = () => s.fwdOf(kid), df = () => s.fwdOf(doc);
  const AT = {
    show: (t) => [kid.head.clone().addScaledVector(kf(), 0.4).add(V(0, -0.12, 0)), t === 'steth' ? kf().multiplyScalar(-1).add(V(0, -0.5, 0)) : V(0, 0.25, -1)],
    palm: () => [s.handPos(doc, 'L').add(V(0, 0.05, 0)), V(0, -1, 0)],
    kidhand: () => [s.handPos(kid, 'L').add(V(0, 0.045, 0)), V(0, -1, 0)],
    chest: () => [kid.chest.clone().addScaledVector(kf(), 0.105).add(V(0, 0.0, 0)), kf().multiplyScalar(-1)],
    pchest: () => [pal.chest.clone().addScaledVector(s.fwdOf(pal), 0.105), s.fwdOf(pal).multiplyScalar(-1)],
    wall: () => { const p = kid.head.clone().addScaledVector(kf(), 0.42).add(V(0, -0.1, 0)); return [p, s.fxs.beamAt.clone().sub(p)]; },
    mouth: () => [kid.head.clone().addScaledVector(kf(), 0.27).add(V(0, -0.05, 0)), kf().multiplyScalar(-1)],
    gear: () => { const side = doc.head.clone().sub(guard.head).setY(0).normalize(); return [guard.head.clone().addScaledVector(side, 0.13).add(V(0, -0.01, 0)), side.clone().multiplyScalar(-1)]; },
    kear: () => [kid.head.clone().add(V(0, -0.01, 0.125)), V(0, 0, -1)],
    rest: () => [doc.chest.clone().addScaledVector(df(), 0.3).add(V(0, -0.3, 0)), V(0.2, -1, 0)],
  };
  const toolAt = (name, where) => { track = where ? () => { const [p, d] = AT[where](name); s.toolTo(name, p, d); } : null; if (!where) s.toolTo(name, null); };
  const docRoll = (x, y) => { docGo.x = x; docGo.y = y; };
  const docFace = (a) => { doc.want = s.yawTo(doc.x, doc.y, a.x, a.y); };
  const WALLP = B(SP.exam[0] + 2.25, SP.exam[3] - 0.03, 1.5);

  // 띠가 차는 동안. 숨 세 번 · 「아」 · 「삑」. 「잠깐만요」를 누르면 도구가 내려가고 띠가 멈춘다
  const TN = (id) => (id === 'light' ? 'penlight' : id);      // 단계의 이름 → 도구의 이름
  function* band(id, sec, where, each = null) {
    const tool = TN(id); F.band = 0; F.bandOn = true; F.bandTool = id; F.canPause = true; F.paused = false; F.hold = { poke: () => emit('bandpoke') }; F.busy = false; emit('band', true);
    let t = 0, wasPaused = false;
    while (t < sec) { const dt = (yield) || 0;
      if (F.paused !== wasPaused) { wasPaused = F.paused; if (F.paused) { toolAt(tool, 'rest'); guard.lean.wz = -0.16; s.lookAt(guard, kid.head); if (opt.bubble) opt.bubble(...SAY.wait_ok); } else { toolAt(tool, where); guard.lean.wz = 0; } }
      if (F.paused) { if (each) each(t / sec, true); continue; }
      if (s.tools[tool] && s.tools[tool].pos.distanceTo(s.tools[tool].tp) > 0.04) continue;      // 도구가 다시 닿은 뒤에 이어 간다
      t += dt; F.band = Math.min(1, t / sec); if (each) each(t / sec, false); }
    F.band = 1; F.canPause = false; F.hold = null; F.busy = true; yield* secs(0.5); F.bandOn = false; emit('band', false);
  }
  // 도구 하나를 만나 보고 몸에 대기까지
  function* tool(id) {
    const tn = TN(id); setStep(id); s.camTo('meet'); docFace(kid); doc.lean.wx = 0.12; s.lookAt(kid, doc.head); s.lookAt(doc, kid.head); s.lookAt(guard, kid.head);
    // 1. 눈앞에서 보여 준다 · 이름
    { const c = [SP.cart[0] + mv('cart')[0], SP.cart[1] + mv('cart')[1]]; docRoll(c[0] + 0.42, c[1] + 0.6); doc.want = s.yawTo(c[0] + 0.42, c[1] + 0.6, c[0], c[1]); s.lookAt(doc, B(c[0], c[1], 0.8)); yield* secs(1.7); s.hold(tn); yield* secs(0.8); }      // 수레로 굴러가 도구를 집는다
    toolAt(tn, 'show'); docRoll(st[0] + 0.86, st[1] + 0.02); docFace(kid); s.lookAt(doc, kid.head); yield* secs(1.6); s.lookAt(kid, s.tools[tn].pos); yield* talk(id + '_name');
    // 2. 느낌을 먼저
    if (id === 'steth') {
      s.reach(doc, 'L', doc.chest.clone().addScaledVector(df(), 0.34).add(V(0, -0.06, 0)), 0.3); yield* secs(0.7); toolAt(tn, 'palm'); s.lookAt(doc, s.handPos(doc, 'L')); yield* talk('steth_feel', 0.6);      // 의사가 먼저 제 손바닥에
      toolAt(tn, 'show'); s.reach(doc, 'L', null); s.lookAt(doc, kid.head); yield* secs(0.7);
      s.reach(kid, 'L', kid.chest.clone().addScaledVector(kf(), 0.3).add(V(0, -0.12, 0)), 0.35); yield* secs(0.9); toolAt(tn, 'kidhand'); s.lookAt(kid, s.handPos(kid, 'L')); yield* secs(1.8);        // 아이의 손등에 한 번
      toolAt(tn, 'show'); yield* secs(0.6); s.reach(kid, 'L', null); s.lookAt(kid, doc.head);
    } else if (id === 'light') {
      s.fxs.beamAt.copy(WALLP); s.fxs.beamSize = 0.36; toolAt(tn, 'wall'); s.camTo('exam'); yield* secs(1.0); s.lookAt(kid, WALLP); s.lookAt(guard, WALLP);
      s.fxs.beamWant = 1; if (opt.fx) opt.fx('tap'); yield* talk('light_feel', 0.5); s.fxs.beamWant = 0; yield* secs(0.7); s.fxs.beamWant = 1; yield* secs(1.2); s.fxs.beamWant = 0; yield* secs(0.5);      // 켰다 껐다(벽에 비춘다)
      toolAt(tn, 'show'); s.camTo('meet'); s.lookAt(kid, doc.head); s.lookAt(guard, kid.head);
    } else {
      yield* talk('thermo_feel', 0.2); s.fxs.beep = 1; if (opt.fx) opt.fx('beep'); yield* secs(1.2);                 // 「삑」을 먼저 듣는다(작게. 소리가 꺼져 있으면 작은 불빛으로)
      const g = SEAT.gchair; docRoll(g.x + 0.62, g.y - 0.3); docFace(guard); s.camTo('exam'); s.lookAt(doc, guard.head); s.lookAt(kid, guard.head); yield* secs(1.3); toolAt(tn, 'gear'); yield* secs(1.6);        // 보호자의 귀에 먼저
      s.fxs.beep = 1; if (opt.fx) opt.fx('beep'); yield* secs(1.1); toolAt(tn, 'show'); docRoll(st[0] + 0.86, st[1] + 0.02); docFace(kid); s.lookAt(doc, kid.head); s.lookAt(kid, doc.head); s.camTo('meet'); yield* secs(1.4);
    }
    // 3. 아이가 「이제 해도 돼요」를 누른다. 누르기 전에는 도구가 몸으로 오지 않는다
    emit('ok', id); yield* tapOn('ok'); emit('ok', null); F.body = true;
    // 4. 몸에 온다(옆에서 본다)
    s.camTo('side'); doc.lean.wx = 0.24;
    if (id === 'steth') {
      docRoll(st[0] + 0.7, st[1] + 0.04); const f = kf(), r = s.rightOf(kid); for (const [sd, sg] of [['L', -1], ['R', 1]]) s.reach(kid, sd, kid.chest.clone().addScaledVector(f, 0.1).addScaledVector(r, sg * 0.12).add(V(0, -0.12, 0)), 0.2);
      toolAt(tn, 'chest'); s.lookAt(doc, kid.chest); yield* talk('steth_go', 0.3); yield* until(() => s.tools.steth.pos.distanceTo(s.tools.steth.tp) < 0.03, 5);
      if (s.S.live >= 1 && !s.S.calm) { kid.lean.wx = -0.1; yield* secs(0.7); kid.lean.wx = 0; s.lookAt(doc, kid.head); doc.nod = 0.06; }       // 처음 닿을 때 어깨를 움츠렸다가 편다
      yield* band(id, opt.bandSec || 10, 'chest', (k, paused) => { kid.breath = paused ? kid.breath * 0.95 : 0.5 - 0.5 * Math.cos(k * Math.PI * 6); });
      kid.breath = 0; doc.nod = 0; for (const sd of ['L', 'R']) s.reach(kid, sd, null);
    } else if (id === 'light') {
      docRoll(st[0] + 0.78, st[1] + 0.04); yield* talk('light_go', 0.2); s.face.openWant = 1; kid.nod = -0.16; yield* secs(0.7); toolAt(tn, 'mouth'); s.lookAt(doc, kid.head);
      yield* until(() => s.tools.penlight.pos.distanceTo(s.tools.penlight.tp) < 0.03, 5);
      yield* band(id, opt.bandSec ? opt.bandSec * 0.45 : 4.5, 'mouth', (k, paused) => { s.fxs.beamSize = 0.13; s.fxs.beamAt.copy(kid.head).addScaledVector(kf(), 0.1).add(V(0, -0.055, 0)); s.fxs.beamWant = paused ? 0 : 0.8; s.face.openWant = paused ? 0 : 1; });
      s.fxs.beamWant = 0; s.face.openWant = 0; kid.nod = 0;
    } else {
      docRoll(st[0] + 0.62, st[1] - 0.2); toolAt(tn, 'kear'); s.lookAt(doc, kid.head); yield* talk('thermo_go', 0.2); yield* until(() => s.tools.thermo.pos.distanceTo(s.tools.thermo.tp) < 0.03, 5);
      yield* band(id, opt.bandSec ? opt.bandSec * 0.4 : 4, 'kear'); s.fxs.beep = 1; if (opt.fx) opt.fx('beep'); yield* secs(0.9);
    }
    // 5. 도구를 쟁반에 내려놓는다
    F.body = false; toolAt(tn, 'show'); doc.lean.wx = 0.1; docRoll(st[0] + 0.86, st[1] + 0.02); s.lookAt(kid, doc.head); s.lookAt(doc, kid.head); yield* talk(id + '_done', 0.2); if (opt.fx) opt.fx('done');
    { const c = [SP.cart[0] + mv('cart')[0], SP.cart[1] + mv('cart')[1]]; docRoll(c[0] + 0.42, c[1] + 0.6); doc.want = s.yawTo(c[0] + 0.42, c[1] + 0.6, c[0], c[1]); s.camTo('exam'); yield* secs(1.3); toolAt(tn, null); yield* secs(1.2); s.hold(null); }
    docRoll(...DOC0); doc.want = -Math.PI / 2; doc.lean.wx = 0; yield* secs(0.8);
  }

  // ── 처음 자리
  function setup() {
    s.place(kid, ...P.out_k, Math.PI); s.place(guard, ...P.out_g, Math.PI); s.place(desk, SP.clerk[0], SP.clerk[1], 0); s.place(doc, ...DOC0, -Math.PI / 2); s.sit(doc, SEAT.doc, true); doc.fromX = doc.x; doc.fromY = doc.y;
    s.place(pal, SEAT.pal.x, SEAT.pal.y, 0); s.sit(pal, SEAT.pal, true); pal.fromX = pal.x; pal.fromY = pal.y; s.setShown(pal, true); s.setOpacity(pal, 1); F.palBusy = true;
    s.lookAt(desk, B(P.in_k[0], P.in_k[1], 1.0)); s.doors.entryWant = 0; s.doors.examWant = 0; s.camTo('door', true);
  }
  // 관문 1 의 그림: 진찰실 한 장
  function poseExam() {
    s.place(kid, SEAT.stool.x, SEAT.stool.y, Math.PI / 2); s.sit(kid, SEAT.stool, true); kid.fromX = kid.x; kid.fromY = kid.y; s.place(guard, SEAT.gchair.x, SEAT.gchair.y, SEAT.gchair.yaw); s.sit(guard, SEAT.gchair, true); guard.fromX = guard.x; guard.fromY = guard.y;
    s.place(doc, ...DOC0, -Math.PI / 2); s.sit(doc, SEAT.doc, true); doc.fromX = doc.x; doc.fromY = doc.y; s.place(desk, SP.clerk[0], SP.clerk[1], 0); s.setShown(pal, false);
    s.lookAt(kid, B(DOC0[0], DOC0[1], 1.15)); s.lookAt(doc, B(st[0], st[1], 0.98)); s.lookAt(guard, B(st[0], st[1], 0.95)); doc.lean.wx = 0.1; s.camTo('exam', true);
  }

  // ── 여덟 단계
  function* script() {
    yield* secs(0.3);
    // 1 접수하기: 문을 열고 들어가서 이름을 알린다
    setStep('checkin'); s.camTo('door');
    yield* tapOn('door', { stand: [P.out_k[0], -0.35], face: Math.PI });
    s.doors.entryWant = 1; yield* secs(0.8); yield* both(P.in_k, P.in_g, Math.PI, Math.PI); s.doors.entryWant = 0; s.camTo('desk'); s.lookAt(desk, kid.head); yield* secs(0.6);
    yield* tapOn('clerk', { stand: P.desk_k, face: Math.PI });
    yield* both(P.desk_k, P.desk_g, Math.PI, Math.PI); s.camTo('desk_talk'); s.lookAt(kid, desk.head); s.lookAt(guard, kid.head); guard.lean.wz = 0.1; yield* secs(0.5);
    yield* talk('hello_desk'); guard.lean.wz = 0; desk.nod = 0.12; yield* talk('welcome'); desk.nod = 0; s.lookAt(guard, null); s.lookAt(kid, null);
    // 2 기다리기: 의자에 앉아 차례를 기다린다(누르지 않는다)
    setStep('wait'); s.camTo('wait'); s.lookAt(desk, null); yield* secs(0.8);
    yield* tapOn('chair', { stand: P.seat_k, face: 0 });
    yield* both(P.seat_k, P.seat_g, 0, 0); s.sit(kid, SEAT.kid); yield* sitDown(guard, SEAT.guard); s.camTo('sitting'); s.board.glowWant = 0.6;
    { const T = opt.waitLen || 20, poke = (names) => { if (!s.lap.visible) { s.lap.visible = true; if (s.bookNode) s.bookNode.visible = false; s.lookAt(kid, null); kid.nod = 0.3; } else if (s.flipPage()) { F.flips++; if (opt.fx) opt.fx('page'); } };
      s.lookAt(kid, s.board.mesh.position); yield* still(T * 0.22, poke);
      // 앞 손님이 불려 들어간다. 차례 판에서 내 그림이 한 칸 앞으로 온다
      if (opt.bubble) opt.bubble(...SAY.call_pal); s.doors.examWant = 1; yield* still(1.0, poke); yield* standUp(pal, P.seat_p); go(pal, P.call_k, null, () => go(pal, P.stool_p, Math.PI / 2, () => s.sit(pal, SEAT.stool)));
      s.board.want = 1; if (!s.lap.visible) s.lookAt(kid, B(P.call_k[0], P.call_k[1], 0.9)); yield* still(T * 0.2, poke);
      // 문이 열려 있어 안이 보인다: 친구가 먼저 진찰받는다
      yield* until(() => pal.sitK >= 1, 14); s.lookAt(doc, pal.head); doc.lean.wx = 0.2; docRoll(st[0] + 0.72, st[1] + 0.04); s.hold('steth'); track = () => { const [p, d] = AT.pchest(); s.toolTo('steth', p, d); };
      if (level === 1) { F.peek = true; emit('peek', true); s.camTo('peek'); } yield* still(T * 0.3, poke); if (level === 1) { F.peek = false; emit('peek', false); s.camTo('sitting'); }
      toolAt('steth', null); docRoll(...DOC0); doc.lean.wx = 0; yield* still(1.4, poke); s.hold(null); s.lookAt(doc, null);
      // 친구가 나와서 집으로 간다
      yield* standUp(pal, P.stool_p); go(pal, P.in_exam, null, () => go(pal, P.call_k, null, () => go(pal, P.exit_p, null, () => { s.setShown(pal, false); F.palBusy = false; })));
      yield* still(T * 0.28, poke); }
    s.board.glowWant = 0; if (s.lap.visible) { s.lap.visible = false; if (s.bookNode) s.bookNode.visible = true; kid.nod = 0; }
    // 3 들어가기: 이름이 불리면 진찰실로 간다
    setStep('enter'); s.lookAt(kid, desk.head); yield* talk('call_kid', 0.1); s.camTo('call'); s.lookAt(kid, null);
    yield* tapOn('exam', { stand: P.call_k });
    s.stand(guard, ...P.seat_g); yield* standUp(kid, P.seat_k); yield* both(P.call_k, P.call_g); s.camTo('exam_in'); yield* both(P.in_exam, P.in_exam_g, Math.PI / 2, Math.PI / 2); s.doors.examWant = 0;
    // 4 앉아서 인사
    setStep('sit'); s.lookAt(doc, kid.head); s.camTo('sit'); yield* secs(0.5);
    yield* tapOn('stool', { stand: P.stool_k, face: Math.PI / 2 });
    go(guard, P.chair_g, SEAT.gchair.yaw, () => s.sit(guard, SEAT.gchair)); yield* walkTo(kid, P.stool_k, Math.PI / 2); yield* sitDown(kid, SEAT.stool); s.camTo('exam'); s.lookAt(kid, doc.head); s.lookAt(guard, kid.head);
    yield* until(() => guard.sitK >= 1, 8); doc.nod = 0.1; yield* talk('hi_doc', 0.1); doc.nod = 0; kid.nod = 0.14; yield* talk('hi_kid', 0.1); kid.nod = 0;
    // (수준 층 3) 살펴보고 정하기: 오늘 어디가 불편한지 골라 의사에게 알린다. 고른 곳을 먼저 본다
    if (level === 3) { F.choosing = true; F.busy = false; emit('choose', true); yield* until(() => !F.choosing, 1e9); F.busy = true; emit('choose', false);
      const firstTool = { throat: 'light', ear: 'thermo', tummy: 'steth' }[F.first], rest = F.steps.slice(4, -1);
      if (rest.includes(firstTool)) { F.steps = [...F.steps.slice(0, 4), firstTool, ...rest.filter((x) => x !== firstTool), 'bye']; emit('steps'); }
      yield* talk('first_' + F.first, 0.2); }
    // 5 · 6 · 7 도구 만나 보기와 진찰
    for (const id of F.steps.slice(4, -1)) yield* tool(id);
    // 8 인사하고 나오기
    setStep('bye'); s.camTo('exam'); kid.nod = 0.16; yield* talk('thanks', 0.1); kid.nod = 0; yield* talk('bye_doc', 0); s.doors.examWant = 1; s.camTo('door_in');
    yield* tapOn('exam', { stand: P.in_exam });
    s.stand(guard, ...P.chair_g); yield* standUp(kid, P.stool_k); s.lookAt(kid, null); s.lookAt(guard, null); yield* both(P.in_exam, P.in_exam_g); s.camTo('out'); yield* both(P.call_k, P.call_g); s.doors.examWant = 0; s.lookAt(doc, null);
    s.camTo('slip'); F.atDesk = true; go(guard, P.desk_g, Math.PI); yield* walkTo(kid, P.desk_k, Math.PI); s.lookAt(desk, kid.head); slipOut = 1; yield* secs(0.8); if (opt.bubble) opt.bubble(...SAY.slip); yield* secs(0.6);
    yield* tapOn('slip', {});
    s.reach(kid, 'R', slipPos(), 0.3); yield* secs(1.0); slipOut = 2; yield* secs(0.5); s.reach(desk, 'R', null); s.reach(kid, 'R', kid.chest.clone().addScaledVector(kf(), 0.22).add(V(0, -0.1, 0)), 0.3); if (!(opt.asked && opt.asked('bye_desk'))) { kid.nod = 0.16; yield* talk('bye', 0.1); kid.nod = 0; }
    s.camTo('leave'); s.doors.entryWant = 1; go(guard, P.out_g); yield* walkTo(kid, P.out_k); F.done = true; F.busy = true; setStepEnd(); if (opt.fx) opt.fx('done'); emit('end');
  }
  const setStepEnd = () => { F.step = F.steps.length; F.id = 'end'; emit('step', F.step); };
  // 약 종이: 접수 선생님이 내밀고(1), 아이가 받아 든다(2)
  let slipOut = 0; const slipPos = () => B((SP.desk[0] + SP.desk[1]) / 2 + 0.0, SP.desk[2] - 0.1, 1.04);
  function slipTick() {
    if (!s.slip || !slipOut) return;
    if (slipOut === 1) { const p = slipPos(); s.reach(desk, 'R', p.clone().add(V(0, -0.02, -0.05)), 0.3); s.slip.scale.setScalar(1.45); s.slip.position.lerp(s.handPos(desk, 'R').add(V(0, 0.1, 0.04)), 0.12); s.slip.rotation.set(Math.PI / 2 - 0.25, 0, 0); s.HIT.slip.position.copy(s.slip.position); }
    else { const h = s.handPos(kid, 'R'); s.slip.position.lerp(h.add(V(0, 0.06, 0)), 0.3); s.slip.rotation.set(Math.PI / 2 - 0.2, kid.yaw, 0); }
  }

  let gen = null;
  function start(mode = 'run') { if (mode === 'exam') { poseExam(); gen = null; F.busy = true; return; } setup(); gen = script(); gen.next(); }
  function tick(dt) {
    F.t += dt;
    doc.seat && (SEAT.doc.x += (docGo.x - SEAT.doc.x) * Math.min(1, dt * 1.6 * s.S.pace), SEAT.doc.y += (docGo.y - SEAT.doc.y) * Math.min(1, dt * 1.6 * s.S.pace));
    if (gen && !F.done) { const r = gen.next(dt); if (r.done) gen = null; }
    if (track) track(); slipTick(); helpTick(dt);
  }
  // 누르기. names: 누른 곳에 있는 것들의 이름(곳을 찾아 누르기), easy: 화면 어디를 눌러도 지금 일이 나아간다
  function tap(names = [], easy = false) {
    if (F.done) return null;
    if (F.wait && !F.busy) { if (easy || names.includes(F.wait.target)) { F.tapped = true; return 'act'; } if (F.wait.target === 'ok') emit('okglow', true); else { s.setHint(F.wait.target); F.idle = Math.max(F.idle, 0); } return 'hint'; }
    if (F.hold) { if (F.hold.poke) F.hold.poke(names); return 'wait'; }
    return 'busy';
  }
  const ok = () => { if (F.wait && F.wait.target === 'ok' && !F.busy) { F.tapped = true; return true; } return false; };
  const pause = (on) => { if (!F.canPause) return false; if (on === F.paused) return true; F.paused = on; if (on) F.pauses++; emit('pause', on); return true; };
  const choose = (k) => { if (!F.choosing) return; F.first = k; F.choosing = false; };
  return { state: F, P, SEAT, on: (fn) => { listeners.push(fn); }, start, tick, tap, ok, pause, choose, target: () => (F.wait && !F.busy ? F.wait.target : null), point(name) { if (name === 'board') { s.board.glowWant = 1; setTimeout(() => { s.board.glowWant = F.id === 'wait' ? 0.6 : 0; }, 2600); } } };
}
