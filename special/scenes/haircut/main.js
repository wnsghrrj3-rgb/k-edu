// 미용실에서 머리 자르기: 화면 위에 얹는 것(순서 띠 · 자르는 띠 · 「잠깐만요」 · 쉬기 · 끝 화면 · 어른 손잡이 · 설명)과 기록. 장면은 scene.js, 여덟 단계는 flow.js
import { createScene } from './scene.js?v=7';
import { createFlow, STEP_NAME, TOOL_NAME } from './flow.js?v=7';
import { toolSound } from './tool_sound.js?v=1';
import { sense } from '../../js/sense.js';
import { sound } from '../../js/sound.js?v=3';
import { demo } from '../../js/demo.js?v=8';
import { useStair, stairIntro, STAIRS_COMMON } from '../../js/stairs.js?v=1';
import { createGuide } from '../../js/guide.js?v=3';
import { guideOf } from './guide_data.js?v=1';

const q = useStair(STAIRS_COMMON);
const shot = q.has('shot');
const canvas = document.getElementById('view'), $ = (id) => document.getElementById(id);
if (shot) { canvas.style.transition = 'none'; document.head.insertAdjacentHTML('beforeend', '<style>* { transition: none !important; }</style>'); }
// 연출 설정: 따로 정하지 않으면 「느린 이동 · 효과음」으로 연다(말소리를 켜 두면 소리는 말 안내까지). ?sense=low 면 정지 화면 넘김 · 소리 끔
const SENSE = { low: sense.LOW, mid: { sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }, high: sense.HIGH }[q.get('sense')] || { sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 };
sense.set(SENSE);
const muted = () => q.has('mute') || shot;
const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const s = await createScene(canvas, { quality: q.get('q') || 'high', shot, width: size()[0], height: size()[1], dpr: size()[2] });
s.applySense(sense.get()); sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

// 수준 층: 1 쉬운 누르기(기본, 화면 어디를 눌러도 나아간다) · 2 곳을 찾아 누르기 · 3 살펴보고 정하기(기계까지 할지를 아이가 고른다)
const level = Math.max(1, Math.min(3, +q.get('level') || (q.get('ease') === 'find' ? 2 : 1)));
const easy = q.get('ease') === 'one' || (level === 1 && q.get('ease') !== 'find'); document.body.classList.toggle('easy', easy);
// 오늘 하는 것: 가위만(처음 값) / 가위와 기계. 주소 ?do=both · 어른 손잡이의 판 · 창이 기억한 것
const memDo = () => (demo.get().guide || {}).haircut;
let doBoth = level === 3 || (q.get('do') ? q.get('do') === 'both' : memDo() === 'both');
const first = shot ? { card: 'off', text: '0', ask: 'off', voice: '0' } : {};
let holdSec = 0, guide = null, intro = false, resting = false, shelf = false, choosing = false, mode = ['explain', 'child'].includes(q.get('mode')) ? q.get('mode') : '';
const soundLv = () => (muted() ? 0 : sense.get().sound);
const flow = createFlow(s, { level, machine: doBoth, wait: +q.get('wait') || (level === 1 ? 5 : 6), band: +q.get('band') || 0, waitTurn: q.has('turn') ? +q.get('turn') : undefined, hold: () => holdSec, choose: true,
  fx: (n) => { if (soundLv() >= 1) sound.fx(n === 'done' ? 'done' : 'tap'); },
  say: (t, who) => { if (!guide || !t) return; if (who === 'guide') guide.talk(t, 'guide'); else speak(t, who); },
  tool: (n, how) => toolSound(n, how, soundLv()) });
const F = flow.state;
const DATA = guideOf();

// ── 장면 속의 말: 미용사와 아이의 말은 머리 위 말풍선으로 뜨고, 말소리가 켜져 있으면 읽어 준다
const headPos = (a) => () => s.screenOf(s.headOf(a, s.V()).add(s.V(0, a === s.kid ? 0.3 : 0.4, 0)));
function speak(t, who) { guide.bubble({ text: t, who: who === 'kid' ? 'kid' : 'adult', at: headPos(who === 'kid' ? s.kid : s.sty), mark: who === 'kid' ? '♪' : '!' }); }

let asking = [];
guide = createGuide({ q, demo, data: DATA, muted, first, hasPeg: true,
  under: () => (cap.classList.contains('on') && !cap.hidden && !cap.classList.contains('end') ? cap.offsetHeight + 28 : 0),
  askUp: () => !!F.band,
  extra: [{ k: 'haircut', name: '오늘 하는 것', v: [['cut', '가위만'], ['both', '가위와 기계']], get: () => (doBoth ? 'both' : 'cut'), set: (v) => { if (flow.setMachine(v === 'both')) { doBoth = v === 'both'; demo.setGuide({ haircut: v }); } } }],
  // 물어보기: 아이가 묻고(머리 위 말풍선), 미용사가 대답한다. 가리킨 곳이 한 번 밝아진다
  onAsk(a, n) {
    if (asking.length) return; const r = REC[F.step]; if (r) { r.asked = true; r.q = a.q; }
    asking = [[0, () => guide.bubble({ text: a.q, who: 'kid', at: headPos(s.kid), mark: '?' })],
      [guide.span(a.q) + 0.5, () => { guide.bubble({ text: a.a, who: n > 1 ? 'slow' : 'adult', at: headPos(s.sty), img: a.img, mark: '!' }); point(a.point); }],
      [guide.span(a.a) * (n > 1 ? 1.25 : 1) + 0.6, () => point(a.point)], [1.2, () => {}]];
  } });
{ const go = document.querySelector('#intro .go'); if (go) { const host = document.createElement('div'); go.before(host); stairIntro(host, STAIRS_COMMON); guide.switches(host, true); } }
const point = (t) => { if (!t) return; if (t === 'band') { band.classList.add('glow'); setTimeout(() => band.classList.remove('glow'), 2200); return; } flow.point(t); };
let goalDue = !shot;
const guideKey = () => (F.done ? 'end' : F.choosing ? null : F.band ? flow.cur() + '_band' : flow.cur());
const guideBusy = () => (F.busy && !F.band && !F.waiting) || intro || choosing || asking.length > 0 || guide.cardOpen || (F.band && F.paused);
const guideTick = (dt) => {
  if (asking.length) { F.idle = 0; asking[0][0] -= dt; while (asking.length && asking[0][0] <= 0) { const [, fn] = asking.shift(); fn(); } }
  if (goalDue && !intro) { goalDue = false; guide.goal({ big: true }); }
  if (!intro && !goalDue) guide.step(guideKey());
  holdSec = guide.tick(dt, { stuck: F.stuck && !intro, busy: guideBusy() });
};

// ── 기록 한 줄: 단계마다 그 단계에서 실제로 나온 가장 높은 도움과 걸린 시간. 「잠깐만요」는 도움이 아니라 스스로 한 것으로 센다
let REC = [], saved = false, rests = 0;
const newRec = () => { REC = F.steps.map((id) => ({ id, help: 0, ms: 0, idle: 0 })); saved = false; rests = 0; };
const recTick = (dt) => { const r = REC[F.step]; if (!r || intro || F.done) return; r.ms += dt * 1000; r.help = Math.max(r.help, F.level || 0); if (!F.busy && F.idle > 0.5) r.idle += dt * 1000; };
const saveRun = () => { if (saved || shot) return; saved = true;
  demo.addRun({ scene: 'haircut', where: q.get('with') === 'family' ? 'home' : 'school', name: '머리 자르기', machine: F.steps.includes('clip'), pauses: F.pauses, still_ms: Math.round(F.still * 1000),
    steps: REC.map((r, i) => ({ n: i + 1, id: r.id, help: r.help, ms: Math.round(r.ms), idle: Math.round(r.idle), ...(r.asked ? { asked: true, q: r.q } : {}), ...(r.ok != null ? { ok: r.ok } : {}), ...(r.pauses ? { pauses: r.pauses } : {}) })), rest: rests, guide: guide.label(), card: guide.state.card, level }); };

// ── 순서 띠: 단계를 작게 찍은 그림. 지금 단계만 밝고, 끝낸 단계는 채워진다
const strip = $('strip'); let imgs = [];
function buildStrip() { strip.textContent = ''; imgs = F.steps.map((id) => { const im = new Image(); im.src = `img/step_${id}.jpg`; im.alt = ''; im.dataset.id = id; strip.append(im); return im; }); }
function markStrip() { const n = F.step; imgs.forEach((im, i) => { im.className = i === n ? 'now' : i < n ? 'done' : ''; });
  strip.setAttribute('aria-label', n >= F.steps.length ? '순서: 모두 마침' : `순서: ${F.steps.length}단계 가운데 ${n + 1}째 「${STEP_NAME[F.steps[n]]}」`); }

// ── 자르는 띠와 「잠깐만요」
const band = $('band'), pauseB = $('pause'), wig = $('wig');
const ICON = {
  scissors: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cg fill='none' stroke='%232f6f6c' stroke-width='3.2' stroke-linecap='round'%3E%3Ccircle cx='10' cy='11' r='5'/%3E%3Ccircle cx='10' cy='29' r='5'/%3E%3Cpath d='M14 14l22 14M14 26l22-14'/%3E%3C/g%3E%3C/svg%3E\")",
  clipper: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect x='7' y='13' width='22' height='14' rx='6' fill='%232f3a40'/%3E%3Crect x='29' y='14' width='6' height='12' rx='1.5' fill='%23aab4b8'/%3E%3Crect x='14' y='13' width='4' height='14' fill='%23e08a6a'/%3E%3C/svg%3E\")",
  hand: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M12 22V10a2.4 2.4 0 014.8 0v8-11a2.4 2.4 0 014.8 0v11-9a2.4 2.4 0 014.8 0v11-5a2.3 2.3 0 014.6 0v10c0 7-4 11-10 11-5 0-7-2-9-6l-4-8c-1-2 2-4 4-2z' fill='%23e0a070' stroke='%23a8683c' stroke-width='1.6' stroke-linejoin='round'/%3E%3C/svg%3E\")",
};
pauseB.querySelector('.hand').style.backgroundImage = ICON.hand;
const pauseText = () => { const t = guide.state.text === '0' ? '' : F.paused ? '다시 해 주세요' : '잠깐만요'; pauseB.querySelector('.t').textContent = t; pauseB.classList.toggle('pic', !t); pauseB.setAttribute('aria-label', F.paused ? '다시 해 주세요' : '잠깐만요'); pauseB.setAttribute('aria-pressed', String(!!F.paused)); band.classList.toggle('held', !!F.paused); };
pauseB.addEventListener('click', () => { if (intro || resting || shelf) return; const was = F.paused; if (!flow.pause()) return; const r = REC[F.step]; if (r && !was) r.pauses = (r.pauses || 0) + 1; if (!was) speak('잠깐만요', 'kid'); pauseText(); caption(was ? F.band.tool + '_band' : 'pause'); });
function bandUI() {
  const b = F.band; band.classList.toggle('on', !!b); pauseB.classList.toggle('on', !!b && !intro);
  if (b) { band.style.setProperty('--k', b.k.toFixed(4)); band.querySelector('b').style.backgroundImage = ICON[b.tool] || ICON.scissors; }
  // 소리가 꺼져 있으면 소리 대신 떨리는 선이 도구 옆에 보인다
  const m = F.meet, tool = s.inHand.R, show = soundLv() < 1 && tool && ((m && m.phase === 'sound') || (b && !F.paused && b.tool !== 'spray'));
  wig.classList.toggle('on', !!show); if (show) { const p = s.screenOf(s.tools[tool].o.position.clone().add(s.V(0, 0.12, 0))); if (p) wig.style.transform = `translate(${Math.round(p[0])}px, ${Math.round(p[1])}px)`; }
}

// ── 보는 사람용 자막
const CAPS = {
  greet: ['문을 열고 들어가 「안녕하세요」 합니다. 보호자가 같이 들어와 기다리는 의자에 앉습니다.', '아이는 혼자가 아닙니다. 낯선 곳에 들어서는 첫 걸음부터 같이 겪습니다.'],
  wait: ['기다리는 의자에 앉아 앞 손님이 끝나기를 기다립니다. 누르지 않습니다.', '기다리는 것도 차례의 하나입니다. 누르지 않아도 넘어가고, 눌러도 꾸짖지 않습니다.'],
  sit: ['큰 의자에 앉습니다. 의자가 돌아서 거울을 보고, 천천히 올라갑니다.', '의자가 올라가기 전에 의자 아래가 밝아지고 미용사가 먼저 말해 줍니다. 무엇이 올지 미리 알립니다.'],
  cape: ['미용사가 가운을 펼쳐 보여 줍니다. 누르면 어깨에 둘러 줍니다.', '목에 무엇이 닿기 전에 먼저 봅니다. 아이가 누를 때까지 미용사는 가운을 든 채 기다립니다.'],
  spray: ['분무기를 눈앞에서 먼저 보고, 이름을 듣고, 소리를 멀리서 작게 한 번 듣습니다.', '아이가 「이제 해도 돼요」를 누르기 전에는 도구가 머리로 가지 않습니다.'],
  cut: ['가위를 먼저 만나 봅니다. 「싹둑」 소리를 작게 한 번 듣습니다.', '무엇이 올지 미리 알면 덜 무섭습니다. 소리 크기는 연출 설정을 따르고, 소리를 끄면 떨리는 선 그림으로 보입니다.'],
  clip: ['이발기를 먼저 만나 봅니다. 「윙」 소리를 작게 한 번 듣습니다.', '가장 힘든 도구입니다. 귀 옆으로 가기 전에 미용사가 「귀 옆으로 가요」 하고 먼저 알립니다.'],
  scissors_band: ['가만히 있는 동안 띠가 찹니다. 머리카락이 가운 위와 바닥에 내려앉습니다.', '누르는 일이 아니라 가만히 있는 것이 할 일입니다. 얼마나 남았는지는 숫자 없이 띠로 보입니다.'],
  clipper_band: ['기계로 다듬는 동안 띠가 찹니다.', '오른쪽 아래 「잠깐만요」는 몇 번을 눌러도 됩니다. 멈춰 달라고 말할 수 있다는 것이 가장 큰 배움입니다.'],
  pause: ['「잠깐만요」를 눌렀습니다. 미용사가 손을 멈추고 도구를 내렸습니다. 띠도 멈췄습니다.', '다시 누르면 이어서 합니다. 기록에는 도움이 아니라 「스스로 한 것」으로 남습니다.'],
  bye: ['머리카락을 털고, 가운을 벗고, 거울을 보고, 「감사합니다」 하고 나갑니다.', '달라진 내 모습을 거울로 봅니다. 손을 흔들면 거울 속의 나도 같이 흔듭니다.'],
  choose: ['기계까지 할지를 아이가 고릅니다. 그림 둘 가운데 하나를 누릅니다.', '수준 층 3 은 살펴보고 스스로 정하는 것 하나를 넣습니다. 어느 쪽을 골라도 됩니다.'],
  end: ['가게 밖으로 나왔습니다. 끝입니다.', '끝이 어디인지 보여야 합니다. 진짜 미용실은 화면과 다릅니다. 가기 전에 「진짜 미용실로」 한 장을 꺼내 보세요.'],
};
const cap = $('cap'), line = { do: cap.querySelector('[data-k="do"]'), why: cap.querySelector('[data-k="why"]') };
let capNow = '', capTimer = 0;
function caption(id) {
  if (mode !== 'explain' || !CAPS[id] || id === capNow) return;
  const put = () => { cap.classList.toggle('end', id === 'end'); line.do.textContent = CAPS[id][0]; line.why.textContent = CAPS[id][1]; cap.classList.remove('swap'); cap.classList.add('on'); };
  clearTimeout(capTimer); if (capNow) { cap.classList.add('swap'); capTimer = setTimeout(put, shot ? 0 : 260); } else { cap.hidden = false; if (shot) put(); else requestAnimationFrame(put); } capNow = id;
}

// ── 끝 화면: 그림 단추 둘(한 번 더 · 돌아가기)과 「진짜 그곳은 화면과 다릅니다」 한 줄
const end = $('end');
const goBack = () => {
  const from = q.get('from'), family = q.get('with') === 'family', b = demo.get().board, inside = family || from === 'schedule' || from === 'teacher';
  const to = family ? '../../family/' : from === 'schedule' ? '../../tools/schedule/' + ((b && b.back) || '?sense=mid&cards=arrive,study,haircut,lunch,home&at=2&back=haircut') : from === 'teacher' ? '../../teacher/#byeol' : from === 'tour' ? '../../' : '../';
  const up = new URL(to, location.href).href; if (inside) { location.href = up; return; } try { window.top.location.href = up; } catch (_) { location.href = up; } };
function showEnd() {
  end.textContent = '';
  const btn = (label, src, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'glass'; b.setAttribute('aria-label', label); const im = new Image(); im.src = src; im.alt = ''; b.append(im, label); b.onclick = fn; end.append(b); return b; };
  btn('한 번 더', 'img/step_greet.jpg', again); btn('돌아가기', '../../cards/img/study.jpg', goBack);
  const p = document.createElement('p'); p.innerHTML = '진짜 미용실은 화면과 다릅니다. <a href="real/">진짜 미용실로 ›</a>'; end.append(p);
  end.hidden = false; requestAnimationFrame(() => end.classList.add('on')); caption('end'); guide.hide(false);
}
const hideEnd = () => { end.classList.remove('on'); setTimeout(() => { if (!end.classList.contains('on')) end.hidden = true; }, 600); };
function again() { hideEnd(); capNow = ''; choosing = false; choose.classList.remove('on'); flow.start(); goalDue = !shot; }

// ── 수준 층 3 · 살펴보고 정하기: 기계까지 할지(그림 둘). 어느 쪽을 골라도 된다
const choose = $('choose');
function askChoose(on) {
  choosing = on; choose.classList.toggle('on', on); if (!on) return; choose.textContent = ''; caption('choose');
  for (const [yes, label, src] of [[true, '기계로 다듬기', 'img/step_clip.jpg'], [false, '여기까지 하기', 'img/step_bye.jpg']]) { const b = document.createElement('button'); b.type = 'button'; b.className = 'glass'; b.setAttribute('aria-label', label); const im = new Image(); im.src = src; im.alt = ''; b.append(im); b.onclick = () => { const r = REC[F.step]; if (r) r.chose = yes ? 'clip' : 'stop'; flow.choose(yes); }; choose.append(b); }
}

flow.on((ev, a) => {
  if (ev === 'step') { if (a === 0 || imgs.length !== F.steps.length) buildStrip(); if (a === 0) newRec(); markStrip(); caption(F.steps[a]); }
  if (ev === 'steps') { buildStrip(); markStrip(); const keep = REC; REC = F.steps.map((id) => keep.find((r) => r.id === id) || { id, help: 0, ms: 0, idle: 0 }); }
  if (ev === 'sub') { const r = REC[F.step]; if (r && /^(spray|scissors|clipper)$/.test(a.say)) r.ok = a.level; }      // 「이제 해도 돼요」를 어느 도움에서 눌렀는지
  if (ev === 'band') { pauseText(); if (a) caption(a.tool + '_band'); }
  if (ev === 'choose') askChoose(a);
  if (ev === 'end') { markStrip(); saveRun(); showEnd(); }
});

// ── 쉬기: 왼쪽 아래. 쉬는 화면은 아무 곳이나 눌러도 돌아온다. 쉬는 동안은 시간이 흐르지 않는다
{ const btn = $('rest'), veil = $('restveil');
  const setRest = (on) => { if (on === resting) return; resting = on; if (on) { rests++; toolSound('', 'stop'); } document.body.classList.toggle('resting', on); btn.setAttribute('aria-pressed', String(on)); veil.tabIndex = on ? 0 : -1; };
  btn.addEventListener('click', () => setRest(!resting)); veil.addEventListener('click', () => setRest(false)); }

// ── 어른 손잡이: 꾹 0.6초 → 선반(보이는 것 판 · 처음부터 · 나가기). 짧게 누르면 쪽지만 뜬다
{ const peg = $('peg'), tip = $('tip'), sh = $('shelf'); let t0 = 0, raf = 0, tipT = 0;
  const open = (on) => { shelf = on; guide.openPanel(on); guide.paint(); sh.classList.toggle('on', on); peg.style.setProperty('--p', 0); };
  const step = () => { const p = Math.min(1, (performance.now() - t0) / 620); peg.style.setProperty('--p', p); if (p >= 1) { t0 = 0; open(true); return; } raf = requestAnimationFrame(step); };
  peg.addEventListener('pointerdown', (e) => { e.preventDefault(); if (shelf) { open(false); return; } t0 = performance.now(); raf = requestAnimationFrame(step); });
  const up = () => { if (!t0) return; cancelAnimationFrame(raf); t0 = 0; peg.style.setProperty('--p', 0); tip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => tip.classList.remove('on'), 2000); };
  peg.addEventListener('pointerup', up); peg.addEventListener('pointerleave', up); peg.addEventListener('pointercancel', up);
  peg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(!shelf); } });
  sh.addEventListener('click', (e) => { const a = e.target.dataset && e.target.dataset.a; if (!a) return; open(false); if (a === 'again') again(); else if (a === 'exit') goBack(); }); }

// ── 소개 판. 「한 번 더」처럼 방식이 주소에 있으면 다시 띄우지 않는다
{ const panel = $('intro');
  const pick = (m) => { mode = m; intro = false; document.body.classList.toggle('child', m === 'child'); document.body.classList.toggle('explain', m === 'explain'); panel.classList.add('off'); setTimeout(() => { panel.hidden = true; }, 900); sound.fx('tap');
    if (F.done) showEnd(); else caption(flow.cur()); };
  if (mode) { document.body.classList.toggle('child', mode === 'child'); document.body.classList.toggle('explain', mode === 'explain'); }
  else if (!shot || q.has('intro')) { intro = true; panel.hidden = false; panel.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => pick(b.dataset.m); }); panel.querySelector('[data-m="explain"]').focus({ preventScroll: true }); } }

// ── 누르기. 쉬운 누르기면 화면 어디를 눌러도 지금 일이 한 번 나아간다. 곳을 찾아 누르기면 그곳(이나 걸어갈 바닥)을 누른다
const tapAt = (x, y) => {
  if (intro || resting || shelf || choosing || guide.blocking()) return false; const r = canvas.getBoundingClientRect(), nx = ((x - r.left) / r.width) * 2 - 1, ny = -((y - r.top) / r.height) * 2 + 1;
  const res = easy ? flow.tap([], true) : flow.tap(s.names(nx, ny), false, s.floorAt(nx, ny)); document.body.classList.toggle('roam', s.roam.on); return res; };
canvas.addEventListener('pointerup', (e) => tapAt(e.clientX, e.clientY));
$('lookL').addEventListener('click', () => s.roamLook(-Math.PI / 4)); $('lookR').addEventListener('click', () => s.roamLook(Math.PI / 4));

// ── 연다
document.body.classList.add('on');
flow.start();
if (mode) caption(flow.cur());
const hold = () => { if (intro || choosing || guide.cardOpen) F.idle = 0; };
window.__hc = () => ({ step: F.step, id: flow.cur() || 'end', sub: F.sub, busy: F.busy, done: F.done, level: F.level, steps: F.steps.length, band: F.band ? +F.band.k.toFixed(3) : null, paused: F.paused, pauses: F.pauses, waiting: F.waiting, meet: F.meet ? F.meet.phase : null, choosing: F.choosing, live: document.body.classList.contains('live'),
  tool: s.inHand.R, toolAt: s.inHand.R ? (() => { const p = s.tools[s.inHand.R].o.position, h = s.headOf(s.kid, s.V()); return +p.distanceTo(h).toFixed(3); })() : null, roam: s.roam.on, kid: [+s.kid.x.toFixed(2), +s.kid.y.toFixed(2)], aim: flow.aim(), aimAt: (() => { const t = flow.aim(), m = t && s.HIT[t]; const p = m && s.screenOf(m.position); return p ? p.map(Math.round) : null; })(), sty: [+s.sty.x.toFixed(2), +s.sty.y.toFixed(2)], end: !$('end').hidden, intro, resting });
const frame = (dt) => { hold(); flow.tick(dt); s.tick(dt); recTick(dt); guideTick(dt); bandUI(); if (document.body.classList.contains('roam') !== s.roam.on) document.body.classList.toggle('roam', s.roam.on); };

if (shot) {
  window.__s = { scene: s, flow, rec: () => REC, run(sec, step = 1 / 30) { for (let t = 0; t < sec; t += step) frame(step); s.render(); }, sense, tapAt, guide, demo,
    // 확인용: 그 단계의 누르기를 기다리는 데까지 돌린다(누를 것은 저절로 누른다)
    to(id, subN = 0, max = 400) { let g = 0; const there = () => flow.cur() === id && F.sub === subN && !F.busy; while (g++ < max * 10 && !there() && !F.done) { this.run(0.1); if (!there() && !F.busy && !F.band && !F.waiting) flow.tap([], true); } return there(); } };
  document.body.classList.add('live'); window.__s.run(0.1);
} else {
  let last = performance.now(), slow = 0, frames = 0, acc = 0, shown = false;
  (function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!resting) frame(dt); s.render();
    if (!shown) { shown = true; requestAnimationFrame(() => document.body.classList.add('live')); }      // 첫 그림이 그려진 뒤에 먼저 깐 그림과 겹쳐 바뀐다
    frames++; acc += dt; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { s.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
if (shot) document.title = 'ready';
