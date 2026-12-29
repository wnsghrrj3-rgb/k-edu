// 텃밭 가꾸기: 화면 위에 얹는 것(순서 띠 · 쉬기 · 끝 화면 · 어른 손잡이 · 설명)과 기록. 장면은 scene.js, 날과 단계는 flow.js
import { createScene } from './scene.js?v=3';
import { createFlow, STEP_NAME, DAY_NAME } from './flow.js?v=2';
import { sense } from '../../js/sense.js';
import { sound } from '../../js/sound.js?v=3';
import { demo } from '../../js/demo.js?v=8';
import { useStair, stairIntro, STAIRS_COMMON } from '../../js/stairs.js?v=1';
import { createGuide } from '../../js/guide.js?v=3';
import { guideOf, keyOf } from './guide_data.js?v=1';

const q = useStair(STAIRS_COMMON);
const shot = q.has('shot');
const canvas = document.getElementById('view'), $ = (id) => document.getElementById(id);
if (shot) canvas.style.transition = 'none';
// 연출 설정: 밤낮이 흐르는 것이 이 장면의 가운데라, 따로 정하지 않으면 「느린 이동 · 소리 끔」으로 연다. ?sense=low 면 정지 화면 넘김
const SENSE = { low: sense.LOW, mid: { sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }, high: sense.HIGH }[q.get('sense')] || { sound: 0, motion: 1, color: 1, speed: 0, express: 1, praise: 0 };
sense.set(SENSE);
const muted = () => q.has('mute') || shot;
const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const look = q.get('look') === '2' ? 2 : 1;      // 그림 한 단계 올리기는 ?look=2 로만 열린다(기본은 지금 그림)
const s = await createScene(canvas, { quality: q.get('q') || 'high', width: size()[0], height: size()[1], dpr: size()[2], look });
s.applySense(sense.get()); sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

// 선생님이 정할 수 있는 것(주소 값): ?weed=0 잡초 날 빼기 · ?bug=0 벌레 날 빼기 · ?wait= 도움이 오르기까지(초)
// 수준 층: 1 쉬운 누르기(기본) · 2 곳을 찾아 누르기 · 3 살펴보고 정하기
const level = Math.max(1, Math.min(3, +q.get('level') || (q.get('ease') === 'find' ? 2 : 1)));
const easy = q.get('ease') === 'one' || (level === 1 && q.get('ease') !== 'find'); document.body.classList.toggle('easy', easy);
// 할 일 카드 · 글씨 · 말소리 · 물어보기(js/guide.js). 수준 층 3 은 카드 없이 · 눈높이 화면으로 연다. 화면만 찍을 때는 주소에 적은 것만 얹는다
const first = shot ? { card: 'off', text: '0', ask: 'off', voice: '0' } : level === 3 ? { card: 'off' } : {};
const view = q.get('view') === 'eye' || (level === 3 && q.get('view') !== 'clear') ? 'eye' : 'clear';
let holdSec = 0, guide = null;
const flow = createFlow(s, { weed: q.get('weed') !== '0', bug: q.get('bug') !== '0', wait: +q.get('wait') || (level === 1 ? 5 : 6), level, view, hold: () => holdSec,
  fx: (n) => { if (!muted() && sense.get().sound >= 1) sound.fx(n === 'done' ? 'done' : 'tap'); }, say: (t) => { if (guide) guide.talk(t, 'guide'); } });
const F = flow.state;
let DATA = guideOf(F.steps), goalDue = false, asking = [];
guide = createGuide({ q, demo, data: DATA, muted, first, hasPeg: true,
  stepImg: () => (imgs[F.step] ? imgs[F.step].src : ''),
  under: () => (cap.classList.contains('on') && !cap.hidden ? cap.offsetHeight + 28 : 0),
  // 물어보기: 아이가 묻고(머리 위 말풍선), 화면 밖 선생님이 대답한다(가장자리 말풍선). 가리킨 곳이 한 번 밝아진다
  onAsk(a, n) {
    if (asking.length) return; const r = REC[F.step]; if (r) { r.asked = true; r.q = a.q; } else if (a.tell) demo.patchRun({ told: a.q });
    const head = () => s.screenOf(s.kid.holder.position.clone().add(s.V(0, 1.22, 0)));
    asking = [[0, () => guide.bubble({ text: a.q, who: 'kid', at: head, mark: '?' })], [guide.span(a.q) + 0.5, () => { guide.bubble({ text: a.a, who: n > 1 ? 'slow' : 'adult', edge: 'right', mark: '!' }); point(a.point); }], [guide.span(a.a) * (n > 1 ? 1.25 : 1) + 0.6, () => point(a.point)], [1.2, () => {}]];
  } });
{ const go = document.querySelector('#intro .go'); if (go) { const host = document.createElement('div'); go.before(host); stairIntro(host, STAIRS_COMMON); guide.switches(host, true); } }      // 소개 판에도 같은 스위치를 작게
// 가리킨 곳을 밝힌다: 따는 날의 「빨간 것」은 아직 남은 빨간 열매 가운데 하나
const point = (t) => { if (!t) return; if (t === 'fruit') { const nx = flow.nextSub(); t = nx && /^fruit/.test(nx.t) ? nx.t : 'bed'; } flow.point(t); };
const showGoal = () => { goalDue = false; if (F.done || F.night) return; guide.goal({ big: true, img: flow.thumb(DATA.goal.thumb, 480, 360) }); };
const guideKey = () => (F.night ? null : F.done ? 'end' : F.steps[F.step] === 'bug' ? 'bug' : flow.nextSub() ? keyOf(flow.nextSub().say) : null);
const guideTick = (dt) => {
  if (asking.length) { F.idle = 0; asking[0][0] -= dt; while (asking.length && asking[0][0] <= 0) { const [, fn] = asking.shift(); fn(); } }
  if (goalDue && !intro && !F.night && (imgs.length || F.done)) showGoal();
  if (!intro && !goalDue) guide.step(guideKey());
  holdSec = guide.tick(dt, { stuck: F.stuck && !intro, busy: (F.busy && !F.done) || intro || !!F.night || choosing || asking.length > 0 || guide.cardOpen });
};

// 텃밭의 날(시연 기억). 창을 닫으면 사라진다
const mem = () => ({ day: 1, doneToday: false, arrived: true, crop: 'tomato', log: [], ...(demo.get().garden || {}) });
const keep = (patch) => { if (!shot || q.has('keep')) demo.setGarden({ ...mem(), ...patch }); };

// 기록 한 줄: 단계마다 그 단계에서 실제로 나온 가장 높은 도움과 걸린 시간
let REC = [], saved = false, rests = 0, intro = false, resting = false, shelf = false, mode = ['explain', 'child'].includes(q.get('mode')) ? q.get('mode') : '';
const recTick = (dt) => { const r = REC[F.step]; if (!r || intro || F.done || F.night) return; r.ms += dt * 1000; r.help = Math.max(r.help, F.level || 0); if (!F.busy && F.idle > 0.5) r.idle += dt * 1000; };
const saveRun = () => { if (saved || shot) return; saved = true;
  demo.addRun({ scene: 'garden', where: q.get('with') === 'family' ? 'home' : 'school', day: F.day, name: DAY_NAME[F.day], stage: flow.GS.stage, steps: REC.map((r, i) => ({ n: i + 1, id: r.id, help: r.help, ms: Math.round(r.ms), idle: Math.round(r.idle), ...(r.asked ? { asked: true, q: r.q } : {}) })), rest: rests, guide: guide.label(), card: guide.state.card });
  const m = mem(); keep({ day: F.day, doneToday: true, arrived: true, log: [...m.log.filter((l) => l.day !== F.day), { day: F.day, at: new Date().toISOString() }] }); };

// ── 순서 띠: 그날의 단계를 작게 찍은 그림. 지금 단계만 밝고, 끝낸 단계는 채워진다
const strip = $('strip'); let imgs = [];
function buildStrip() { strip.textContent = ''; imgs = F.steps.map((id) => { const im = new Image(); im.src = flow.thumb(id); im.alt = ''; im.dataset.id = id; strip.append(im); return im; }); document.body.classList.remove('blank'); }
function markStrip() { const n = F.step; imgs.forEach((im, i) => { im.className = i === n ? 'now' : i < n ? 'done' : ''; });
  strip.setAttribute('aria-label', n >= F.steps.length ? `순서: ${DAY_NAME[F.day]}의 할 일을 모두 마침` : `순서: ${DAY_NAME[F.day]}, ${F.steps.length}단계 가운데 ${n + 1}째 「${STEP_NAME[F.steps[n]]}」`); }

// ── 보는 사람용 자막
const CAPS = {
  tools: ['장갑을 끼고 모종삽을 듭니다. 도구는 나무 벽의 고리에 걸려 있습니다.', '고리마다 그 도구의 그림자 모양이 그려져 있어, 어디가 제자리인지 처음부터 보입니다.'],
  dig: ['흙에 구멍 셋을 팝니다. 누를 때마다 하나씩.', '화면 어디를 눌러도 한 번 나아갑니다. 가만히 있으면 도움이 밝힘, 발자국과 짧은 말, 본보기 친구 순서로 오릅니다.'],
  seed: ['씨 봉지를 들고, 구멍마다 씨를 하나씩 넣습니다.', '「셋」을 한꺼번에 하지 않고 하나씩 합니다. 얼마나 남았는지는 빈 구멍의 수로 보입니다.'],
  cover: ['흙을 덮고 토닥입니다.', '틀림이 없습니다. 다른 곳을 누르면 눌러야 할 곳이 밝아질 뿐입니다.'],
  water: ['물뿌리개를 들고 셋에 물을 줍니다. 물이 닿은 흙부터 짙어집니다.', '셋이 다 짙어지면 끝입니다. 더 눌러도 물은 더 나오지 않습니다.'],
  home: ['도구를 고리에 겁니다. 그림자 모양이 있는 자리가 제자리입니다.', '끝이 어디인지 알려 줍니다. 제자리에 두는 것까지가 할 일입니다.'],
  wash: ['손을 씻습니다. 물, 비누, 문지르기, 헹구기, 수건.', '날마다 끝은 같습니다. 도구를 제자리에 두고 손을 씻어야 「끝」입니다.'],
  look: ['화단에 가서 먼저 살펴봅니다. 어제와 달라진 곳으로 카메라가 가까이 갑니다.', '하기 전에 보는 것부터 합니다. 어제 한 일이 오늘 어떻게 돌아왔는지 눈으로 봅니다.'],
  weed: ['잡초 둘을 뽑습니다. 싹과 잡초는 생김새가 다릅니다.', '같은 자리에 날마다 와서, 그날 필요한 것 한 가지를 합니다.'],
  nowater: ['흙을 만져 봅니다. 간밤에 비가 와서 이미 젖어 있습니다. 오늘은 물을 주지 않습니다.', '늘 같은 일을 하는 것이 아니라, 살펴보고 정하는 것을 익힙니다.'],
  bug: ['누르지 않습니다. 무당벌레가 잎 끝까지 걸어가 날아갈 때까지 봅니다.', '만지지 않고 보는 것도 하는 일입니다. 누르면 손을 뻗다가 멈춥니다.'],
  pick: ['빨간 열매 넷을 따서 바구니에 넣습니다. 초록 둘은 남깁니다.', '빨간 것만 땁니다. 초록을 눌러도 아무 일 없이 빨간 것 하나가 밝아집니다.'],
  rinse: ['딴 열매를 수돗가에서 씻습니다.', '딴 것은 급식이나 집으로 이어집니다. 끝 화면에서 어디로 가져갈지 고릅니다.'],
  night: ['해가 지고 별이 뜨고 다시 해가 뜹니다. 그 사이 조금 자랍니다.', '지금 한 일이 나중에 돌아온다는 것을 눈으로 봅니다. 물을 줘도 바로 자라지 않습니다.'],
  end: ['오늘 할 일을 마쳤습니다. 화단에 「내일」 팻말이 섭니다.', '오늘은 더 할 일이 없다는 것이 보여야 합니다. 「다음 날로」를 누르면 하루가 지나갑니다.'],
  end6: ['여섯 날이 지나 방울토마토를 땄습니다. 급식실이나 집으로 가져갑니다.', '고른 것이 선생님 화면과 가정 소식으로 이어집니다. 「새로 심기」를 누르면 첫날로 돌아갑니다.'],
};
const cap = $('cap'), line = { day: cap.querySelector('[data-k="day"]'), do: cap.querySelector('[data-k="do"]'), why: cap.querySelector('[data-k="why"]') };
let capNow = '', capTimer = 0;
function caption(id) {
  if (mode !== 'explain' || !CAPS[id]) return; const key = F.day + id; if (key === capNow) return;
  const put = () => { cap.classList.toggle('end', id === 'end' || id === 'end6'); line.day.textContent = `${F.day}일째 · ${DAY_NAME[F.day]}`; line.do.textContent = CAPS[id][0]; line.why.textContent = CAPS[id][1]; cap.classList.remove('swap'); cap.classList.add('on'); };
  clearTimeout(capTimer); if (capNow) { cap.classList.add('swap'); capTimer = setTimeout(put, 260); } else { cap.hidden = false; requestAnimationFrame(put); } capNow = key;
}

// ── 끝 화면: 한 번 더 살펴보기 · 돌아가기. 따는 날에는 급식실로 · 집에 · 새로 심기. 설명과 함께 볼 때는 「다음 날로」가 눈에 띄게
const end = $('end');
const goBack = () => {
  const from = q.get('from'), family = q.get('with') === 'family', b = demo.get().board, inside = family || from === 'schedule' || from === 'teacher';
  const to = family ? '../../family/' : from === 'schedule' ? '../../tools/schedule/' + ((b && b.back) || '?sense=mid&cards=arrive,study,garden,lunch,home&at=2&back=garden') : from === 'teacher' ? '../../teacher/#byeol' : from === 'tour' ? '../../' : '../';
  const up = new URL(to, location.href).href; if (inside) { location.href = up; return; } try { window.top.location.href = up; } catch (_) { location.href = up; } };
function showEnd() {
  end.textContent = '';
  const btn = (label, src, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'glass ' + cls; b.setAttribute('aria-label', label); const im = new Image(); im.src = src; im.alt = ''; b.append(im, label); b.onclick = fn; end.append(b); return b; };
  if (F.day === 6) {
    btn('급식실로 가져가기', '../../cards/img/lunch.jpg', () => { demo.patchRun({ take: 'lunch' }); goBack(); }); btn('집에 가져가기', '../../cards/img/home.jpg', () => { demo.patchRun({ take: 'home' }); goBack(); });
    btn('새로 심기', posterOf(-1), () => firstDay());
  } else {
    btn('한 번 더 살펴보기', flow.bedShot(), () => flow.lookAgain()); btn('돌아가기', '../../cards/img/study.jpg', goBack);
    if (mode === 'explain') btn('다음 날로', posterOf(Math.min(5, F.day)), () => nextDay(), 'next');
  }
  end.hidden = false; requestAnimationFrame(() => end.classList.add('on')); caption(F.day === 6 ? 'end6' : 'end');
}
const hideEnd = () => { end.classList.remove('on'); setTimeout(() => { if (!end.classList.contains('on')) end.hidden = true; }, 600); };

// ── 날을 넘기기. 움직임이 가장 낮으면 밤낮이 흐르지 않고 어제 그림과 오늘 그림이 천천히 겹쳐 바뀐다
const p1 = $('poster'), p2 = $('poster2');
const posterOf = (stage) => `img/poster${look === 2 ? '2' : ''}_${stage < 0 ? 'e' : 's' + stage}.jpg`;
function openDay(day, from) {
  choosing = false; choose.classList.remove('on'); REC = []; saved = false; imgs = []; hideEnd(); capNow = ''; document.body.classList.add('blank');
  if (from === 'night' && sense.get().motion === 0) {     // 겹쳐 바뀌기
    p1.src = posterOf(day - 2); p2.src = posterOf(day - 1); p2.classList.remove('on'); document.body.classList.remove('live'); document.body.classList.add('night'); F.night = 1; caption('night');
    setTimeout(() => p2.classList.add('on'), 700);
    setTimeout(() => { F.night = 0; flow.startDay(day, 'fresh'); document.body.classList.add('live'); document.body.classList.remove('night'); setTimeout(() => { p1.src = p2.src; p2.classList.remove('on'); }, 1200); }, 4200);
    return;
  }
  flow.startDay(day, from);
}
function nextDay() { if (F.night) return; const d = F.day >= 6 ? 1 : F.day + 1; keep({ day: d, doneToday: false, arrived: true }); openDay(d, d === 1 ? 'fresh' : 'night'); }
function firstDay() { if (F.night) return; keep({ day: 1, doneToday: false, arrived: true, log: [] }); openDay(1, 'fresh'); }

// ── 수준 층 3 · 살펴보고 정하기: 물을 줄 차례에 그림 둘(물 주기 · 물 주지 않기)이 뜬다. 흙을 보고 고른다.
// 맞는 쪽을 고르면 나아가고, 다른 쪽을 고르면 맞는 쪽이 밝아질 뿐이다(틀림 표시는 없다)
let choosing = false; const choose = $('choose');
function askChoose(id) {
  choose.classList.remove('on'); choosing = false; if (level !== 3 || F.day < 2 || (id !== 'water' && id !== 'nowater')) return;
  choosing = true; choose.textContent = '';
  for (const [k, label] of [['water', '물을 줘요'], ['nowater', '오늘은 물을 주지 않아요']]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'glass'; b.setAttribute('aria-label', label); const im = new Image(); im.src = look === 2 ? flow.thumb(k, 320, 240) : `img/step_${k}.jpg`; im.alt = ''; b.append(im);
    b.onclick = () => { if (k === id) { choosing = false; choose.classList.remove('on'); F.idle = 0; return; } const ok = [...choose.children].find((x) => x !== b); ok.classList.add('glow'); setTimeout(() => ok.classList.remove('glow'), 1800); };
    choose.append(b); }
  choose.classList.add('on');
}
flow.on((ev, a) => {
  if (ev === 'day') { DATA = guideOf(F.steps); guide.setData(DATA); guide.step(null); goalDue = true; REC = F.steps.map((id) => ({ id, help: 0, ms: 0, idle: 0 })); $('shelf-day').textContent = `${F.day}일째 · ${DAY_NAME[F.day]}`; }
  if (ev === 'step') { if (a === 0 || !imgs.length) buildStrip(); markStrip(); caption(F.steps[a]); askChoose(F.steps[a]); }
  if (ev === 'night') { document.body.classList.toggle('night', a); guide.hide(!!a); if (a) caption('night'); }
  if (ev === 'look') document.body.classList.toggle('looking', a);
  if (ev === 'end') { if (!imgs.length) buildStrip(); markStrip(); if (!a.again) saveRun(); showEnd(); }
});

// ── 쉬기: 왼쪽 아래. 쉬는 화면은 아무 곳이나 눌러도 돌아온다. 쉬는 동안은 시간이 흐르지 않는다
{ const btn = $('rest'), veil = $('restveil');
  const setRest = (on) => { if (on === resting) return; resting = on; if (on) rests++; document.body.classList.toggle('resting', on); btn.setAttribute('aria-pressed', String(on)); veil.tabIndex = on ? 0 : -1; };
  btn.addEventListener('click', () => setRest(!resting)); veil.addEventListener('click', () => setRest(false)); }

// ── 어른 손잡이: 꾹 0.6초 → 선반(다음 날로 · 처음 날로 · 나가기). 짧게 누르면 쪽지만 뜬다
{ const peg = $('peg'), tip = $('tip'), sh = $('shelf'); let t0 = 0, raf = 0, tipT = 0;
  const open = (on) => { shelf = on; guide.openPanel(on); sh.classList.toggle('on', on); peg.style.setProperty('--p', 0); if (on) { sh.querySelector('[data-a="next"]').disabled = !!F.night; sh.querySelector('[data-a="first"]').disabled = !!F.night; sh.querySelector('[data-a="next"]').textContent = F.day >= 6 ? '새로 심기(첫날로)' : '다음 날로'; } };
  const step = () => { const p = Math.min(1, (performance.now() - t0) / 620); peg.style.setProperty('--p', p); if (p >= 1) { t0 = 0; open(true); return; } raf = requestAnimationFrame(step); };
  peg.addEventListener('pointerdown', (e) => { e.preventDefault(); if (shelf) { open(false); return; } t0 = performance.now(); raf = requestAnimationFrame(step); });
  const up = () => { if (!t0) return; cancelAnimationFrame(raf); t0 = 0; peg.style.setProperty('--p', 0); tip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => tip.classList.remove('on'), 2000); };
  peg.addEventListener('pointerup', up); peg.addEventListener('pointerleave', up); peg.addEventListener('pointercancel', up);
  peg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(!shelf); } });
  sh.addEventListener('click', (e) => { const a = e.target.dataset && e.target.dataset.a; if (!a) return; open(false);
    if (a === 'next') nextDay(); else if (a === 'first') firstDay(); else if (a === 'exit') goBack(); }); }

// ── 소개 판. 「한 번 더」처럼 방식이 주소에 있으면 다시 띄우지 않는다
{ const panel = $('intro');
  const pick = (m) => { mode = m; intro = false; document.body.classList.toggle('child', m === 'child'); document.body.classList.toggle('explain', m === 'explain'); panel.classList.add('off'); setTimeout(() => { panel.hidden = true; }, 900);
    if (F.done) showEnd(); else caption(F.night ? 'night' : F.steps[F.step]); };
  if (mode) { document.body.classList.toggle('child', mode === 'child'); document.body.classList.toggle('explain', mode === 'explain'); }
  else if (!shot || q.has('intro')) { intro = true; panel.hidden = false; panel.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => pick(b.dataset.m); }); panel.querySelector('[data-m="explain"]').focus({ preventScroll: true }); } }

// ── 누르기. 쉬운 누르기면 화면 어디를 눌러도 지금 일이 한 번 나아간다
const tapAt = (x, y) => { if (intro || resting || shelf || choosing || guide.blocking()) return false; const r = canvas.getBoundingClientRect(); return flow.tap(easy ? [] : s.pick(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), easy); };
canvas.addEventListener('pointerup', (e) => tapAt(e.clientX, e.clientY));

// ── 그날을 연다
const P = window.__poster || { day: 1, done: false, night: false };
if (q.has('day')) keep({ day: P.day, doneToday: false, arrived: true }); else if (!demo.get().garden) keep({ day: P.day }); else if (P.night) keep({ arrived: true });
document.body.classList.add('on', 'blank');
{ const from = P.done ? 'done' : P.night ? 'night' : 'fresh';
  if (from === 'night' && sense.get().motion === 0) openDay(P.day, 'night'); else { flow.startDay(P.day, from); document.body.classList.add('live'); } }
if (mode) caption(F.done ? (F.day === 6 ? 'end6' : 'end') : F.night ? 'night' : F.steps[F.step]);
const hold = () => { if (intro || choosing || guide.cardOpen) F.idle = 0; };
window.__gd = () => ({ day: F.day, step: F.step, id: F.steps[F.step] || 'end', sub: F.sub, busy: F.busy, done: F.done, night: !!F.night, level: F.level, steps: F.steps.length, live: document.body.classList.contains('live') });

if (shot) {
  window.__s = { scene: s, flow, rec: () => REC, run(sec, step = 1 / 30) { for (let t = 0; t < sec; t += step) { hold(); flow.tick(step); s.tick(step); recTick(step); guideTick(step); } s.render(); }, sense, tapAt, guide };
  window.__s.run(0.1);
} else {
  let last = performance.now(), slow = 0, frames = 0, acc = 0;
  (function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!resting) { hold(); flow.tick(dt); s.tick(dt); recTick(dt); guideTick(dt); } s.render();
    frames++; acc += dt; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { s.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
if (shot) document.title = 'ready';
