// 병원에서 진찰 받기: 화면 위에 얹는 것(순서 띠 · 쉬기 · 어른 손잡이 · 「이제 해도 돼요」 · 「잠깐만요」 · 띠 · 끝 화면 · 설명)과 기록.
// 장면은 scene.js, 차례는 flow.js, 말과 글의 표는 guide_data.js
import { createScene } from './scene.js?v=5';
import { createFlow, STEP_NAME, TODAY, TODAY_NAME } from './flow.js?v=6';
import { MOVED } from './route.js?v=5';
import { sense } from '../../js/sense.js';
import { sound } from '../../js/sound.js?v=3';
import { demo } from '../../js/demo.js?v=8';
import { useStair, stairIntro, STAIRS_COMMON } from '../../js/stairs.js?v=1';
import { createGuide } from '../../js/guide.js?v=3';
import { guideOf, CHOOSE } from './guide_data.js?v=1';

const GATE0 = 5;      // 올린 관문. 1 진찰실 한 장 · 2 화면 넷과 걷기 · 3 여덟 단계와 얹는 것 · 4 도구 만나 보기 · 5 말과 글 · 잇기
const q = useStair(STAIRS_COMMON), shot = q.has('shot'), GATE = shot && q.get('gate') ? +q.get('gate') : GATE0, canvas = document.getElementById('view'), $ = (id) => document.getElementById(id);
if (shot) canvas.style.transition = 'none';
// 연출 설정: 따로 정하지 않으면 「느린 이동」으로 연다. ?sense=low 면 정지 화면 넘김
const SENSE = { low: sense.LOW, mid: { sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }, high: sense.HIGH }[q.get('sense')] || { sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 };
sense.set(SENSE);
const muted = () => q.has('mute') || shot;
const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const still = GATE < 2 || q.get('still') === 'exam';
const s = await createScene(canvas, { quality: q.get('q') || 'high', shot, width: size()[0], height: size()[1], dpr: size()[2], moved: MOVED });
s.applySense(sense.get()); sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

// 수준 층: 1 쉬운 누르기와 본보기(기본) · 2 곳을 찾아 누르기 · 3 살펴보고 정하기
const level = Math.max(1, Math.min(3, +q.get('level') || (q.get('ease') === 'find' ? 2 : 1)));
const easy = q.get('ease') === 'one' || (level === 1 && q.get('ease') !== 'find'); document.body.classList.toggle('easy', easy);
// 오늘 하는 것: 숨소리만 · 숨소리와 입 · 셋 다(처음 값). 주소 ?do= → 창이 기억한 것
const memDo = (demo.get().guide || {}).do, todayKey = TODAY[q.get('do')] ? q.get('do') : TODAY[memDo] ? memDo : 'all';
let mode = ['explain', 'child'].includes(q.get('mode')) ? q.get('mode') : '', intro = false, resting = false, shelf = false, choosing = false, holdSec = 0, guide = null, asking = [], rests = 0, saved = false;
const px = (v) => { const p = s.screenOf(v); if (!p) return null; const r = canvas.getBoundingClientRect(); return [r.left + p[0] * r.width, r.top + p[1] * r.height]; };
const headOf = (who) => () => px(s.actors[who].head.clone().add(s.V(0, 0.24, 0)));
const flow = createFlow(s, { level, do: todayKey, moved: MOVED, wait: +q.get('wait') || (level === 1 ? 5 : 6), waitLen: +q.get('waitlen') || (sense.get().speed === 0 ? 26 : 16), bandSec: +q.get('band') || 0, hold: () => holdSec,
  fx: (n) => { if (!muted() && sense.get().sound >= 1) sound.fx(n); }, say: (t) => { if (guide) guide.talk(t, 'guide'); },
  bubble: (who, text) => (guide ? guide.bubble({ text, who: who === 'kid' ? 'kid' : 'adult', at: headOf(who), mark: who === 'kid' ? '…' : '!' }) : 1.2), asked: (k) => !!guide && guide.asked(k) });
const F = flow.state;
window.__cl = () => ({ step: F.step, id: F.id, busy: F.busy, done: F.done, level: F.level, wait: flow.target(), band: +F.band.toFixed(2), bandOn: F.bandOn, paused: F.paused, live: document.body.classList.contains('live'), view: s.cam.name, at: (() => { const t = flow.target(), h = t && s.HIT[t]; return h ? px(h.position) : null; })(), okOn: okbtn.classList.contains('on'), stopOn: stop.classList.contains('on'), end: end.classList.contains('on'), intro, card: !!(guide && guide.cardOpen), choosing, resting, shelf, gate: GATE });

flow.start(still ? 'exam' : 'run');
for (let i = 0; i < 3; i++) { flow.tick(0.02); s.tick(0.02); }
s.bakeEnv();
// 차례 판과 물어보기 단추에 넣을 얼굴
const faces = {};
if (!still) { s.render(); s.setBoardFaces({ kid: s.faceShot(s.kid), pal: s.faceShot(s.pal) }); faces.desk = s.faceShot(s.desk, 96); faces.doc = s.faceShot(s.doc, 96); }

// ── 기록 한 줄: 단계마다 그 단계에서 실제로 나온 가장 높은 도움과 걸린 시간. 「잠깐만요」와 물어본 것은 스스로 한 것으로 따로 남긴다
let REC = F.steps.map((id) => ({ id, help: 0, ms: 0, idle: 0 }));
const recTick = (dt) => { const r = REC[F.step]; if (!r || intro || F.done) return; r.ms += dt * 1000; r.help = Math.max(r.help, F.level || 0); if (flow.target() && F.idle > 0.5) r.idle += dt * 1000; };
const saveRun = () => { if (saved || shot) return; saved = true;
  demo.addRun({ scene: 'clinic', where: q.get('with') === 'family' ? 'home' : 'school', today: todayKey, level, steps: REC.map((r, i) => ({ n: i + 1, id: r.id, help: r.help, ms: Math.round(r.ms), idle: Math.round(r.idle), ...(r.asked ? { asked: true, q: r.q } : {}) })), rest: rests, pauses: F.pauses, flips: F.flips, first: F.first || '', guide: guide ? guide.label() : '', card: guide ? guide.state.card : '' }); };

// ── 순서 띠
const strip = $('strip'); let imgs = [];
function buildStrip() { strip.textContent = ''; imgs = F.steps.map((id) => { const im = new Image(); im.src = `img/step_${id}.jpg`; im.alt = ''; strip.append(im); return im; }); markStrip(); }
function markStrip() { const n = F.step; imgs.forEach((im, i) => { im.className = i === n ? 'now' : i < n ? 'done' : ''; });
  strip.setAttribute('aria-label', n >= F.steps.length ? '순서: 모두 마침' : `순서: ${F.steps.length}단계 가운데 ${n + 1}째 「${STEP_NAME[F.steps[n]]}」`); }

// ── 보는 사람용 자막
const CAPS = {
  checkin: ['문을 열고 들어가 접수 선생님께 이름을 알립니다. 보호자가 처음부터 끝까지 옆에 있습니다.', '화면 어디를 눌러도 한 번 나아갑니다. 가만히 있으면 도움이 밝힘, 발자국과 짧은 말, 본보기 친구 순서로 오릅니다.'],
  wait: ['누르지 않습니다. 의자에 앉아 차례를 기다립니다. 벽의 차례 판에서 내 그림이 한 칸 앞으로 옵니다.', '언제 끝나는지 모르는 기다림이 가장 어렵습니다. 숫자와 시간 대신 앞 사람의 그림으로 보여 줍니다. 눌러도 꾸짖지 않고, 그림책이 한 장 넘어갑니다.'],
  enter: ['이름이 불리면 진찰실 문으로 갑니다.', '앞에서 친구가 먼저 진찰받는 것을 열린 문으로 보았습니다. 무엇이 일어나는지 알고 들어갑니다.'],
  sit: ['둥근 의자에 앉아 인사합니다. 의사는 아이와 눈높이를 맞춰 앉아 있습니다.', '의사의 옷은 새하얀 가운이 아니라 옅은 하늘색입니다. 흰 가운을 겁내는 아이가 많습니다.'],
  steth: ['청진기를 눈앞에서 봅니다. 의사가 먼저 제 손바닥에, 다음에 아이의 손등에 대 봅니다. 「이제 해도 돼요」를 누르면 가슴에 댑니다.', '누르기 전에는 도구가 몸으로 오지 않습니다. 띠가 차면 끝이고, 「잠깐만요」를 누르면 의사가 도구를 내리고 기다립니다.'],
  light: ['불빛을 벽에 켰다 끄는 것을 먼저 봅니다. 「이제 해도 돼요」를 누르면 「아」 하고 입을 벌립니다.', '혀를 누르는 막대는 쓰지 않습니다. 짧게 끝납니다.'],
  thermo: ['「삑」 소리를 먼저 듣고, 보호자의 귀에 먼저 대는 것을 봅니다. 「이제 해도 돼요」를 누르면 귀에 대고 「삑」을 기다립니다.', '소리가 꺼져 있으면 작은 불빛으로 알려 줍니다. 「잠깐만요」는 몇 번을 눌러도 되고, 스스로 한 것으로 남습니다.'],
  bye: ['「감사합니다」 하고 나와, 접수대에서 약 종이를 받고 문으로 나갑니다.', '끝이 어디인지 보여야 합니다. 문밖으로 나오면 끝입니다.'],
  end: ['진찰을 마쳤습니다.', '한 것이 선생님 화면의 「오늘 한 것」과 가정의 한 줄 소식으로 이어집니다. 진짜 병원은 화면과 다릅니다.'],
};
const cap = $('cap'), line = { do: cap.querySelector('[data-k="do"]'), why: cap.querySelector('[data-k="why"]') }; let capNow = '', capTimer = 0;
function caption(id) {
  if (mode !== 'explain' || !CAPS[id] || id === capNow) return;
  const put = () => { cap.classList.toggle('end', id === 'end'); line.do.textContent = CAPS[id][0]; line.why.textContent = CAPS[id][1]; cap.classList.remove('swap'); cap.classList.add('on'); };
  clearTimeout(capTimer); if (capNow) { cap.classList.add('swap'); capTimer = setTimeout(put, 260); } else { cap.hidden = false; requestAnimationFrame(put); } capNow = id;
}

// ── 끝 화면: 그림 단추 둘(한 번 더 · 돌아가기)
const end = $('end');
const again = () => { const u = new URL(location.href); if (mode) u.searchParams.set('mode', mode); location.href = u.href; };
const goBack = () => {
  const from = q.get('from'), family = q.get('with') === 'family', b = demo.get().board, inside = family || from === 'schedule' || from === 'teacher';
  const to = family ? '../../family/' : from === 'schedule' ? '../../tools/schedule/' + ((b && b.back) || '?sense=mid&cards=arrive,study,clinic,lunch,home&at=2&back=clinic') : from === 'teacher' ? '../../teacher/#byeol' : from === 'tour' ? '../../' : '../';
  const up = new URL(to, location.href).href; if (inside) { location.href = up; return; } try { window.top.location.href = up; } catch (_) { location.href = up; } };
function showEnd() {
  end.textContent = '';
  const btn = (label, src, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'glass'; b.setAttribute('aria-label', label); const im = new Image(); im.src = src; im.alt = ''; b.append(im, label); b.onclick = fn; end.append(b); };
  btn('한 번 더', 'img/step_checkin.jpg', again); btn('돌아가기', '../../cards/img/study.jpg', goBack);
  end.hidden = false; $('real').hidden = GATE < 5; requestAnimationFrame(() => { end.classList.add('on'); $('real').classList.add('on'); }); caption('end'); if (guide) guide.hide(true);
}

// ── 할 일 카드 · 글씨 · 말소리 · 물어보기(js/guide.js)
const DATA = guideOf(); let goalDue = GATE >= 5;
const setDo = (v) => { if (!TODAY[v] || v === todayKey) return; demo.setGuide({ do: v }); const u = new URL(location.href); u.searchParams.set('do', v); if (mode) u.searchParams.set('mode', mode); location.replace(u.href); };
if (GATE >= 5 && !still) {
  const first = shot ? { card: 'off', text: '0', ask: 'off', voice: '0' } : level === 3 ? { card: 'off' } : {};
  guide = createGuide({ q, demo, data: DATA, muted, first, hasPeg: true,
    extra: [{ k: 'do', name: '오늘 하는 것', v: Object.keys(TODAY).map((k) => [k, TODAY_NAME[k]]), get: () => todayKey, set: setDo }],
    face: (who) => faces[who] || '', under: () => (cap.classList.contains('on') && !cap.hidden && !cap.classList.contains('end') ? cap.offsetHeight + 28 : 0), askUp: () => $('stop').classList.contains('on'),
    // 물어보기: 아이가 묻고(머리 위 말풍선), 그 사람이 대답한다. 가리킨 곳이 한 번 밝아진다. 물어봐서 한 것은 스스로 한 것이다
    onAsk(a, n) { if (asking.length) return; const r = REC[F.step]; if (r) { r.asked = true; r.q = a.q; }
      asking = [[0, () => guide.bubble({ text: a.q, who: 'kid', at: headOf('kid'), mark: a.tell ? '…' : '?' })], [guide.span(a.q) + 0.5, () => { guide.bubble({ text: a.a, who: n > 1 ? 'slow' : 'adult', at: headOf(a.who), mark: '!' }); if (a.point) flow.point(a.point); }], [guide.span(a.a) * (n > 1 ? 1.25 : 1) + 0.8, () => {}]]; },
    onChange: () => paintWords() });
  { const go = document.querySelector('#intro .go'); if (go) { const host = document.createElement('div'); go.before(host); stairIntro(host, STAIRS_COMMON); guide.switches(host, true); } }
}
const guideKey = () => (F.done ? null : F.id === 'wait' ? (s.board.want ? 'wait2' : 'wait') : TODAY.all.includes(F.id) ? (F.body ? F.id + '_on' : F.id) : F.id === 'bye' ? (F.atDesk ? 'bye_desk' : 'bye') : F.id);
const guideTick = (dt) => {
  if (!guide) return;
  if (asking.length) { F.idle = 0; asking[0][0] -= dt; while (asking.length && asking[0][0] <= 0) { const [, fn] = asking.shift(); fn(); if (asking.length) break; } }
  if (goalDue && !intro) { goalDue = false; guide.goal({ big: true, img: DATA.goal.img }); }
  if (!intro && !goalDue) guide.step(guideKey());
  holdSec = guide.tick(dt, { stuck: F.stuck && !intro, busy: F.busy || intro || choosing || asking.length > 0 || guide.cardOpen || F.done });
};
const textOn = () => !guide || guide.state.text !== '0';

// ── 「이제 해도 돼요」 · 「잠깐만요」 · 띠
const okbtn = $('okbtn'), stop = $('stop'), band = $('band');
function paintWords() { okbtn.querySelector('span').textContent = textOn() ? '이제 해도 돼요' : ''; okbtn.classList.toggle('pic', !textOn()); stop.querySelector('span').textContent = textOn() ? (F.paused ? '이제 해도 돼요' : '잠깐만요') : ''; stop.classList.toggle('pic', !textOn()); stop.setAttribute('aria-label', F.paused ? '이제 해도 돼요' : '잠깐만요'); stop.setAttribute('aria-pressed', String(!!F.paused)); stop.querySelector('.hand').textContent = F.paused ? '✓' : '✋'; }
okbtn.addEventListener('click', () => { if (!blocked()) flow.ok(); });
stop.addEventListener('click', () => { if (blocked()) return; flow.pause(!F.paused); paintWords(); if (guide && textOn()) guide.talk(F.paused ? '잠깐만요' : '이제 해도 돼요', 'kid'); });
const blocked = () => intro || resting || shelf || choosing || (guide && guide.blocking());

// ── 수준 층 3 · 살펴보고 정하기: 오늘 어디가 불편한지 그림 셋 가운데 골라 의사에게 알린다. 고른 곳을 의사가 먼저 본다
const choose = $('choose');
function askChoose() {
  choosing = true; choose.textContent = '';
  for (const k of Object.keys(CHOOSE)) { const b = document.createElement('button'); b.type = 'button'; b.className = 'glass'; b.setAttribute('aria-label', CHOOSE[k].s); const im = new Image(); im.src = `img/choose_${k}.jpg`; im.alt = ''; const t = document.createElement('span'); t.textContent = textOn() ? CHOOSE[k].w : ''; b.append(im, t);
    b.onclick = () => { if (!choosing) return; choosing = false; choose.classList.remove('on'); if (guide) guide.bubble({ text: CHOOSE[k].s, who: 'kid', at: headOf('kid'), mark: '!' }); flow.choose(k); }; choose.append(b); }
  choose.classList.add('on');
}

flow.on((ev, a) => {
  if (ev === 'step') { markStrip(); caption(F.done ? 'end' : F.id); }
  if (ev === 'steps') { REC = F.steps.map((id) => REC.find((r) => r.id === id) || { id, help: 0, ms: 0, idle: 0 }); buildStrip(); }
  if (ev === 'ok') { if (a) { okbtn.querySelector('img').src = `img/tool_${a}.jpg`; paintWords(); } okbtn.classList.toggle('on', !!a && GATE >= 4); okbtn.classList.remove('glow'); if (a && GATE < 4) setTimeout(() => flow.ok(), 900); }
  if (ev === 'okglow') okbtn.classList.toggle('glow', !!a);
  if (ev === 'band') { if (a) band.querySelector('img').src = `img/tool_${F.bandTool}.jpg`; band.hidden = false; band.classList.toggle('on', !!a && GATE >= 4); stop.classList.toggle('on', !!a && GATE >= 4); paintWords(); }
  if (ev === 'bandpoke') { band.classList.add('poke'); setTimeout(() => band.classList.remove('poke'), 900); }
  if (ev === 'pause') { band.classList.toggle('paused', !!a); paintWords(); }
  if (ev === 'choose' && a) askChoose();
  if (ev === 'end') { markStrip(); saveRun(); showEnd(); }
});

if (!still && GATE >= 3) {
  strip.hidden = false; $('rest').hidden = false; $('peg').hidden = false; buildStrip();
  // ── 쉬기: 왼쪽 아래. 쉬는 화면은 아무 곳이나 눌러도 돌아온다. 쉬는 동안은 시간이 흐르지 않는다
  { const btn = $('rest'), veil = $('restveil');
    const setRest = (on) => { if (on === resting) return; resting = on; if (on) rests++; document.body.classList.toggle('resting', on); btn.setAttribute('aria-pressed', String(on)); veil.tabIndex = on ? 0 : -1; };
    btn.addEventListener('click', () => setRest(!resting)); veil.addEventListener('click', () => setRest(false)); }
  // ── 어른 손잡이: 꾹 0.6초 → 선반(보이는 것 판 · 처음부터 · 나가기). 짧게 누르면 쪽지만 뜬다
  { const peg = $('peg'), tip = $('tip'), sh = $('shelf'); let t0 = 0, raf = 0, tipT = 0;
    const open = (on) => { shelf = on; if (guide) guide.openPanel(on); sh.classList.toggle('on', on); peg.style.setProperty('--p', 0); };
    const step = () => { const p = Math.min(1, (performance.now() - t0) / 620); peg.style.setProperty('--p', p); if (p >= 1) { t0 = 0; open(true); return; } raf = requestAnimationFrame(step); };
    peg.addEventListener('pointerdown', (e) => { e.preventDefault(); if (shelf) { open(false); return; } t0 = performance.now(); raf = requestAnimationFrame(step); });
    const up = () => { if (!t0) return; cancelAnimationFrame(raf); t0 = 0; peg.style.setProperty('--p', 0); tip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => tip.classList.remove('on'), 2000); };
    peg.addEventListener('pointerup', up); peg.addEventListener('pointerleave', up); peg.addEventListener('pointercancel', up);
    peg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(!shelf); } });
    sh.addEventListener('click', (e) => { const a = e.target.dataset && e.target.dataset.a; if (!a) return; open(false); if (a === 'again') again(); else if (a === 'exit') goBack(); }); }
}
// ── 소개 판. 「한 번 더」처럼 방식이 주소에 있으면 다시 띄우지 않는다
if (!still && GATE >= 5) { const panel = $('intro');
  const pick = (m) => { mode = m; intro = false; document.body.classList.toggle('child', m === 'child'); document.body.classList.toggle('explain', m === 'explain'); panel.classList.add('off'); setTimeout(() => { panel.hidden = true; }, 900); caption(F.done ? 'end' : F.id); };
  if (mode) { document.body.classList.toggle('child', mode === 'child'); document.body.classList.toggle('explain', mode === 'explain'); caption(F.id); }
  else if (!shot || q.has('intro')) { intro = true; panel.hidden = false; panel.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => pick(b.dataset.m); }); panel.querySelector('[data-m="explain"]').focus({ preventScroll: true }); } }

// ── 누르기. 쉬운 누르기면 화면 어디를 눌러도 지금 일이 한 번 나아간다
const tapAt = (x, y) => { if (still || blocked()) return false; const r = canvas.getBoundingClientRect(); return flow.tap(easy ? [] : s.pick(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), easy); };
canvas.addEventListener('pointerup', (e) => tapAt(e.clientX, e.clientY));

document.body.classList.add('on');
const hold = () => { if (intro || choosing || (guide && guide.cardOpen)) F.idle = 0; };
const uiTick = () => { if (F.bandOn) band.style.setProperty('--k', F.band.toFixed(3)); };
const frame = (dt) => { hold(); flow.tick(dt); s.tick(dt); recTick(dt); guideTick(dt); uiTick(); };
if (shot) {
  window.__s = { scene: s, flow, rec: () => REC, run(sec, step = 1 / 30, draw = true) { for (let t = 0; t < sec; t += step) frame(step); if (draw) s.render(); }, lost: () => s.renderer.getContext().isContextLost(), rest: () => new Promise((r) => setTimeout(r, 30)), sense, tapAt, guide, faces };
  window.__s.run(0.1); document.body.classList.add('live'); document.title = 'ready';
} else {
  let last = performance.now(), slow = 0, frames = 0, acc = 0, shown = 0;
  (function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!resting) frame(dt); s.render();
    if (++shown === 2) document.body.classList.add('live');
    frames++; acc += dt; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { s.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
