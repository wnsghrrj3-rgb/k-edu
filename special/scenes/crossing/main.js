// 횡단보도 건너기: 화면 위에 얹는 것(쉬기 · 어른 손잡이 · 끝 화면 · 설명 · 살펴보고 정하기)과 기록. 장면은 scene.js, 단계는 flow.js
// 틀은 handoff special/특별한수업_장면_틀_v1.md, 이 장면만의 것은 특별한수업_장면_횡단보도_마무리_설계_v1.md
import { createScene } from './scene.js?v=5';
import { sense } from '../../js/sense.js';
import { sound } from '../../js/sound.js?v=3';
import { demo } from '../../js/demo.js?v=8';
import { useStair, stairIntro, STAIRS_COMMON } from '../../js/stairs.js?v=1';
import { createGuide } from '../../js/guide.js?v=3';
import { guideOf, ASK, CHOOSE, STEP_ID, STEP_NAME } from './guide_data.js?v=1';
import { sfx } from './sfx.js?v=1';

const q = useStair(STAIRS_COMMON);
const shot = q.has('shot');
const canvas = document.getElementById('view'), $ = (id) => document.getElementById(id);
if (shot) canvas.style.transition = 'none';
// 연출 설정. 처음은 가장 낮은 자극이고, 확인할 때만 ?sense=high · mid 로 본다
sense.set({ high: sense.HIGH, mid: { sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 } }[q.get('sense')] || sense.LOW);
const muted = () => q.has('mute') || shot;
// 수준 층: 1 쉬운 누르기 · 어른이 손을 잡고(기본) / 2 곳을 찾아 누르기 · 어른은 한 걸음 뒤 / 3 살펴보고 정하기(초록 불이 깜빡이는 날이 섞인다)
const level = Math.max(1, Math.min(3, +q.get('level') || (q.get('ease') === 'find' ? 2 : 1)));
const easy = q.get('ease') === 'one' || (level === 1 && q.get('ease') !== 'find'); document.body.classList.toggle('easy', easy);
const blink = level === 3 && (q.has('blink') ? q.get('blink') !== '0' : Math.random() < 0.5);

const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
let holdSec = 0, guide = null;
const s = await createScene(canvas, { quality: q.get('q') || 'high', shot, width: size()[0], height: size()[1], dpr: size()[2],
  flow: { wait: +q.get('wait') || (level === 1 ? 5 : 6), grip: level === 1 || q.get('hold') === '1', blink, hold: () => holdSec,
    say: (t) => { if (guide) guide.talk(t, 'guide'); }, fx: (n) => { if (n === 'green' && !muted() && sense.derived().fx) sfx.green(); } } });
s.applySense(sense.get()); sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));
const flow = s.flow, F = flow.state, V3 = s.THREE.Vector3;

let warm = 0, early = 0, REC = [], saved = false, rests = 0, scared = false, intro = false, resting = false, goalDue = true, asking = [];
let mode = ['explain', 'child'].includes(q.get('mode')) ? q.get('mode') : '';
for (let n = 1; n <= 8; n++) REC[n] = { id: STEP_ID[n], help: 0, ms: 0, idle: 0 };

// ── 나가기: 온 곳으로 돌아간다(일과표 · 선생님 · 가정 · 둘러보기). 아니면 장면 목록
const goBack = () => {
  const from = q.get('from'), family = q.get('with') === 'family', b = demo.get().board, inside = family || from === 'schedule' || from === 'teacher';
  const to = family ? '../../family/' : from === 'schedule' ? '../../tools/schedule/' + ((b && b.back) || '?sense=mid&cards=arrive,study,crossing,lunch,home&at=2&back=crossing') : from === 'teacher' ? '../../teacher/#byeol' : from === 'tour' ? '../../' : '../';
  const up = new URL(to, location.href).href; if (inside) { location.href = up; return; } try { window.top.location.href = up; } catch (_) { location.href = up; } };
const again = (patch = {}) => { const u = new URL(location.href); if (mode) u.searchParams.set('mode', mode); for (const k in patch) u.searchParams.set(k, patch[k]); location.href = u.href; };

// ── 할 일 카드 · 지금 할 일 줄 · 말소리 · 물어보기(js/guide.js). 화면만 찍을 때는 주소에 적은 것만 얹는다
const cap = $('cap');
const zlabel = $('zv'), zshow = () => { zlabel.textContent = s.zoom > 1.01 ? `${s.zoom.toFixed(1)}배` : '1배'; $('z0').disabled = s.zoom <= 1.01; if (guide) guide.paint(); };
const headOf = (a, h) => () => (a ? s.screenOf(a.holder.position.clone().add(new V3(0, h, 0))) : null);
const kidHead = headOf(s.actors.kid, 1.25), adHead = headOf(s.actors.customer, 1.78);
// 말풍선: 그 사람이 화면에 보이면 머리 위에, 안 보이면 화면 가장자리에
const bub = (text, who, at, mark) => guide.bubble(at() ? { text, who, at, mark } : { text, who, edge: who === 'kid' ? 'left' : 'right', mark });
guide = createGuide({ q, demo, data: guideOf(), muted, first: shot ? { card: 'off', text: '0', ask: 'off', voice: '0' } : level === 3 ? { card: 'off' } : {},
  under: () => (cap.classList.contains('on') && !cap.hidden && !cap.classList.contains('end') ? cap.offsetHeight + 28 : 0),
  // 어른 손잡이의 판에 이 장면의 것 셋: 크게 보기 · 수준 층 · 나가기
  extra: [
    { k: 'zoom', name: '크게 보기', v: [['out', '－'], ['in', '＋'], ['one', '원래']], get: () => (s.zoom > 1.01 ? '' : 'one'), set: (v) => { s.zoomAt(v === 'in' ? s.zoom * 1.4 : v === 'out' ? s.zoom / 1.4 : 1); zshow(); } },
    { k: 'level', name: '수준 층', v: [['1', '첫째'], ['2', '둘째'], ['3', '셋째']], get: () => String(level), set: (v) => { if (+v !== level) { const u = new URL(location.href); u.searchParams.delete('ease'); u.searchParams.delete('blink'); u.searchParams.set('level', v); if (mode) u.searchParams.set('mode', mode); location.href = u.href; } } },
    { k: 'leave', name: '나가기', v: [['go', '나가기']], get: () => '', set: () => goBack() },
  ],
  onChange: () => document.body.classList.toggle('notext', guide.state.text === '0'),
  // 물어보기: 아이가 묻고 옆의 어른이 대답한다. 「차가 와요?」는 카메라가 그쪽을 보여 준다(그 단계의 일을 한 것이 된다)
  onAsk(a) {
    if (asking.length || F.busy) return; const r = REC[F.step]; if (r) { r.asked = true; r.q = a.q; }
    const ans = a.kind === 'go' ? (F.ped === 'red' ? ASK.go.red : ASK.go.green) : a.a;
    asking = [[0, () => bub(a.q, 'kid', kidHead, '?')],
      [guide.span(a.q) + 0.5, () => { if (a.kind === 'cars') flow.lookNow(); else flow.point(F.ped === 'red' ? 'signal' : F.step === 4 ? 'left' : 'signal'); guide.bubble(a.kind === 'cars' ? { text: ans, who: 'adult', edge: 'right', mark: '!' } : adHead() ? { text: ans, who: 'adult', at: adHead, mark: '!' } : { text: ans, who: 'adult', edge: 'right', mark: '!' }); }],
      [guide.span(ans) + 0.6, () => {}]];
  } });
document.body.classList.toggle('notext', guide.state.text === '0');
{ const go = document.querySelector('#intro .go'); if (go) { const host = document.createElement('div'); go.before(host); stairIntro(host, STAIRS_COMMON); const box = guide.switches(host, true); box.querySelectorAll('button[data-k="zoom"], button[data-k="leave"]').forEach((b) => { const row = b.closest('.row'); if (row) row.remove(); }); } }      // 소개 판에도 같은 스위치를 작게

// 「무서워요」: 어느 때나. 옆의 어른이 손을 잡아 준다(쉬기는 따로 있다)
const scaredBtn = $('scared');
scaredBtn.addEventListener('click', () => {
  if (asking.length || intro || resting || F.done) return; scared = true;
  asking = [[0, () => bub(ASK.scared.q, 'kid', kidHead, '!')], [guide.span(ASK.scared.q) + 0.4, () => { flow.hold(true); guide.bubble(adHead() ? { text: ASK.scared.a, who: 'adult', at: adHead, mark: '♥' } : { text: ASK.scared.a, who: 'adult', edge: 'right', mark: '♥' }); }], [guide.span(ASK.scared.a) + 0.5, () => {}]];
});

// ── 살펴보고 정하기(수준 층 3): 초록 불이 깜빡이기 시작했다. 그림 둘(건너기 · 기다리기)에서 고른다.
// 「기다리기」를 고르면 다음 초록 불을 기다린다. 「건너기」를 고르면 아이는 움직이지 않고 깜빡이는 불과 막대가 밝아진다(꾸짖지 않는다)
const choose = $('choose'); let chooseIdle = 0;
function showChoose(on) {
  choose.classList.toggle('on', on); chooseIdle = 0; if (!on) return; choose.textContent = '';
  for (const [k, label, src] of [['cross', CHOOSE.cross, 'img/step_7.jpg'], ['wait', CHOOSE.wait, 'img/step_3.jpg']]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'glass'; b.dataset.k = k; b.setAttribute('aria-label', label); const im = new Image(); im.src = src; im.alt = ''; b.append(im, label);
    b.onclick = () => { if (resting || guide.blocking()) return; chooseIdle = 0; if (!flow.choose(k)) { const w = choose.querySelector('[data-k="wait"]'); w.classList.add('glow'); setTimeout(() => w.classList.remove('glow'), 2400); } };
    choose.append(b); }
}

// ── 보는 사람용 자막: 지금 하는 일 / 이렇게 만든 이유(화면의 움직임까지 한 줄에)
const CAPS = [null,
  ['화면을 누르면 아이와 어른이 인도 끝의 노란 줄 앞으로 걸어가 섭니다.', '길 앞에서 멈추는 것이 모든 것의 시작입니다. 처음 얼마 동안은 차가 멀리서 느리게 지나가고, 화면은 아이의 어깨 뒤로 옮겨 갑니다.'],
  ['누르면 건너편 신호등이 크게 보였다가 돌아옵니다.', '어디를 봐야 하는지부터 익힙니다. 빨강은 서 있는 사람, 초록은 걷는 사람 모양이라 색이 아니어도 구분됩니다.'],
  ['누르지 않고 기다립니다. 신호등 옆 막대가 다 꺼지고 차가 서면 초록 불이 됩니다.', '남은 시간을 숫자 없이 막대로 봅니다. 이때는 어떻게 눌러도 아이가 길로 나서지 않고, 발밑이 밝아지며 「기다려요」 할 뿐입니다.'],
  ['초록 불이 켜졌습니다. 누르면 초록 사람이 더 밝아집니다.', '바뀐 신호를 알아보는 단계입니다. 아직 건너지 않습니다.'],
  ['누르면 화면이 아이의 눈 자리에서 왼쪽으로 돌아, 멈춤선 앞에 선 차를 보여 줍니다.', '초록 불이어도 차가 섰는지 봅니다. 차와 멈춤선이 가리지 않고 보이는 자리에서 봅니다.'],
  ['누르면 화면이 오른쪽으로 돌았다가 돌아옵니다.', '왼쪽과 오른쪽을 모두 본 뒤에만 건널 수 있습니다.'],
  ['누르면 아이가 손을 들고 어른과 함께 건너편까지 걷습니다.', '뛰지 않고, 가운데서 멈추지 않습니다. 건너는 동안에는 누를 것이 없고 화면이 뒤에서 따라갑니다.'],
  ['누르면 건너편 인도로 올라섭니다.', '인도 위에 올라서야 끝입니다.'],
  ['끝. 길을 건넜습니다. 「한 번 더」와 「돌아가기」가 그림으로 나옵니다.', '화면에서 해냈어도 진짜 길은 다릅니다. 반드시 어른이 손을 잡고 같이 건넙니다.'],
];
const CAP_CHOOSE = ['초록 불이 깜빡입니다. 그림 둘에서 「기다리기」를 고르면 다음 초록 불을 기다립니다.', '스스로 살펴보고 정하는 단계입니다. 「건너기」를 골라도 꾸짖지 않고, 아이는 움직이지 않은 채 깜빡이는 불과 막대가 밝아집니다.'];
const line = { n: cap.querySelector('[data-k="n"]'), do: cap.querySelector('[data-k="do"]'), why: cap.querySelector('[data-k="why"]') };
let capNow = '', capTimer = 0;
function caption() {
  if (mode !== 'explain') return; const n = Math.min(9, F.step), key = F.choose === 'ask' ? 'c' : String(n); if (key === capNow) return;
  const t = key === 'c' ? CAP_CHOOSE : CAPS[n];
  const put = () => { cap.classList.toggle('end', n === 9); line.n.textContent = key === 'c' ? '살펴보고 정하기' : n <= 8 ? `${n} ${STEP_NAME[n]}` : '끝'; line.do.textContent = t[0]; line.why.textContent = t[1]; cap.classList.remove('swap'); cap.classList.add('on'); };
  clearTimeout(capTimer); if (capNow) { cap.classList.add('swap'); capTimer = setTimeout(put, 260); } else { cap.hidden = false; requestAnimationFrame(put); } capNow = key;
}
{ const b = $('capt'); let min = window.innerHeight < 480; const put = () => { cap.classList.toggle('min', min); b.textContent = min ? '설명 모두' : '설명 줄이기'; b.setAttribute('aria-pressed', String(min)); }; b.onclick = () => { min = !min; put(); }; put(); }

// ── 기록 한 줄: 단계마다 그 단계에서 실제로 나온 가장 높은 도움 · 물어봤는지 · 걸린 시간, 그리고 쉬기
const SAVE = true;       // 선생님 · 가정 화면이 이 장면의 기록(scene 'crossing')을 읽는다
const recTick = (dt) => { const r = REC[F.step]; if (!r || intro || F.done) return; r.ms += dt * 1000; r.help = Math.max(r.help, F.level || 0); if (!F.busy && F.idle > 0.5) r.idle += dt * 1000; };
const saveRun = () => { if (saved || shot || !SAVE) return; saved = true;
  demo.addRun({ scene: 'crossing', where: q.get('with') === 'family' ? 'home' : 'school', level, steps: REC.slice(1).map((r, i) => ({ n: i + 1, id: r.id, help: r.help, ms: Math.round(r.ms), idle: Math.round(r.idle), ...(r.asked ? { asked: true, q: r.q } : {}) })), rest: rests, red: F.pressedOnRed, ...(F.chose ? { chose: F.chose } : {}), ...(scared ? { scared: true } : {}), guide: guide.label(), card: guide.state.card }); };

// ── 끝 화면: 그림 단추 둘(한 번 더 · 돌아가기)과 「진짜 길은 다릅니다」
const end = $('end');
function showEnd() {
  end.textContent = '';
  const btn = (label, src, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'glass'; b.setAttribute('aria-label', label); const im = new Image(); im.src = src; im.alt = ''; b.append(im, label); b.onclick = fn; end.append(b); };
  btn('한 번 더', 'img/step_1.jpg', () => again()); btn('돌아가기', '../../cards/img/study.jpg', goBack);
  end.hidden = false; requestAnimationFrame(() => { end.classList.add('on'); $('realline').classList.add('on'); });
}
flow.on((ev) => {
  if (ev === 'step') { caption(); if (shot) console.log('#step', F.step); }
  if (ev === 'choose') { showChoose(F.choose === 'ask'); caption(); }
  if (ev === 'end') { guide.hide(true); saveRun(); showEnd(); }
});

// ── 쉬기: 왼쪽 아래. 쉬는 화면은 아무 곳이나 눌러도 돌아온다. 쉬는 동안은 시간이 흐르지 않는다(차도 불빛도 멈춘다)
{ const btn = $('rest'), veil = $('restveil');
  const setRest = (on) => { if (on === resting) return; resting = on; if (on) { rests++; sound.hush(); } document.body.classList.toggle('resting', on); btn.setAttribute('aria-pressed', String(on)); veil.tabIndex = on ? 0 : -1; };
  btn.addEventListener('click', () => { if (!intro) setRest(!resting); }); veil.addEventListener('click', () => setRest(false)); }

// ── 소개 판. 「한 번 더」처럼 방식이 주소에 있으면 다시 띄우지 않는다. 떠 있는 동안 장면은 흐르지 않는다
{ const panel = $('intro');
  const pick = (m) => { sfx.unlock(); mode = m; intro = false; document.body.classList.toggle('child', m === 'child'); document.body.classList.toggle('explain', m === 'explain'); panel.classList.add('off'); setTimeout(() => { panel.hidden = true; }, 900); if (F.done) showEnd(); caption(); };
  const open = () => { intro = true; panel.hidden = false; requestAnimationFrame(() => panel.classList.remove('off')); panel.querySelector('.panel').scrollTop = 0; panel.querySelector('[data-m="explain"]').focus({ preventScroll: true }); };
  panel.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => pick(b.dataset.m); });
  $('help').onclick = open;
  if (mode) { document.body.classList.toggle('child', mode === 'child'); document.body.classList.toggle('explain', mode === 'explain'); caption(); }
  else if (!shot || q.has('intro')) open(); }

// ── 누르기와 확대. 짧게 누르면 누르기이고(쉬운 누르기면 화면 어디든 지금 일이 나아간다), 확대한 채 끌면 보는 곳이 옮겨진다
const tapAt = (x, y) => { if (intro || resting || (!shot && goalDue) || F.choose === 'ask' || asking.length || guide.blocking()) return false; sfx.unlock(); const r = canvas.getBoundingClientRect(); return s.tap(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1, easy); };
{
  const pts = new Map(); let moved = 0, pinch = 0;
  const rel = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, rel(e)); if (pts.size === 1) moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); moved = 99; } });
  canvas.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return; const was = pts.get(e.pointerId), now = rel(e); pts.set(e.pointerId, now);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch > 0) s.zoomAt(s.zoom * d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; zshow(); }
    else if (s.zoom > 1.01) { moved += Math.hypot(now[0] - was[0], now[1] - was[1]); if (moved > 0.012) s.panBy(now[0] - was[0], now[1] - was[1]); }
    else moved += Math.hypot(now[0] - was[0], now[1] - was[1]);
  });
  canvas.addEventListener('pointerup', (e) => { if (!pts.has(e.pointerId)) return; const one = pts.size === 1; pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (one && moved < 0.02) tapAt(e.clientX, e.clientY); });
  canvas.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); pinch = 0; });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); const p = rel(e); s.zoomAt(s.zoom * Math.exp(-e.deltaY * 0.0016), p[0], p[1]); zshow(); }, { passive: false });
  $('zi').onclick = () => { s.zoomAt(s.zoom * 1.4); zshow(); }; $('zo').onclick = () => { s.zoomAt(s.zoom / 1.4); zshow(); }; $('z0').onclick = () => { s.zoomAt(1); zshow(); };
  window.addEventListener('keydown', (e) => { if (e.key === '+' || e.key === '=') { s.zoomAt(s.zoom * 1.4); zshow(); } else if (e.key === '-') { s.zoomAt(s.zoom / 1.4); zshow(); } else if (e.key === '0') { s.zoomAt(1); zshow(); }
    else if (s.zoom > 1.01 && e.key.startsWith('Arrow')) { s.panBy(e.key === 'ArrowLeft' ? 0.15 : e.key === 'ArrowRight' ? -0.15 : 0, e.key === 'ArrowUp' ? 0.15 : e.key === 'ArrowDown' ? -0.15 : 0); } });
  zshow();
}

// ── 틀마다
const guideTick = (dt) => {
  if (asking.length) { F.idle = 0; asking[0][0] -= dt; while (asking.length && asking[0][0] <= 0) { const [, fn] = asking.shift(); fn(); if (asking.length && asking[0][0] <= 0) break; } }
  if (goalDue && !intro) { goalDue = false;
    guide.goal({ big: true }); }
  if (!intro) guide.step(F.done ? null : F.choose === 'ask' ? 'choose' : F.step);
  holdSec = guide.tick(dt, { stuck: (F.stuck || (F.step === 3 && REC[3].ms > 2500)) && !intro,      // 기다리는 단계에서는 조금 있으면 물어보기가 뜬다
    busy: F.busy || intro || F.done || F.choose === 'ask' || asking.length > 0 || guide.cardOpen });
  scaredBtn.classList.toggle('on', !intro && !F.done && !shot && guide.state.ask !== 'off' && !guide.cardOpen);
  // 살펴보고 정하기에서 오래 머물면 「기다리기」가 밝아진다
  if (F.choose === 'ask') { chooseIdle += dt; const w = choose.querySelector('[data-k="wait"]'); if (w && chooseIdle > F.waitSec * 2) w.classList.add('glow'); }
  // 차 소리: 소리가 켜져 있고 움직임이 「느린 이동」 이상일 때만, 멀리서 낮게
  sfx.hum(!muted() && !resting && s.S.sound >= 1 && s.S.motion >= 1 ? flow.carNoise() : 0);
};
const hold = () => { if (guide.cardOpen || asking.length) F.idle = 0; };
// 그리기가 고르게 돌기 시작한 뒤에(틀 셋이 잇달아 제때 나온 뒤, 늦어도 열두 틀 뒤) 시작한다: 준비가 긴 기기에서 할 일 카드가 그 사이에 지나가 버리거나, 카드가 뜨기 전에 누른 것이 먹지 않게
const step = (dt) => { if (intro || (!shot && warm < 3)) return; hold(); s.tick(dt); recTick(dt); guideTick(dt); };
// 확인용: 지금 어디인가
window.__cx = () => ({ step: F.step, busy: F.busy, ped: F.ped, left: +F.left.toFixed(2), phase: F.phase, level: F.level, done: F.done, choose: F.choose, chose: F.chose, red: F.pressedOnRed, grip: +F.grip.toFixed(2), t: +F.t.toFixed(1),
  kid: [+flow.kid.x.toFixed(2), +flow.kid.y.toFixed(2)], ad: [+flow.ad.x.toFixed(2), +flow.ad.y.toFixed(2)], car: +flow.nearestCar().toFixed(1), nearLane: +flow.nearLaneCar().toFixed(1), live: document.body.classList.contains('live'), view: F.view, asking: asking.length,
  aim: (() => { const a = flow.tapNow(); if (!a) return null; const p = s.screenOf(s.B(a[0], a[1], a[2])); return p ? [Math.round(p[0]), Math.round(p[1])] : null; })() });

document.body.classList.add('on');
if (shot) {
  window.__s = { scene: s, flow, rec: () => REC, guide, sense, tapAt, run(sec, dt = 1 / 30) { for (let t = 0; t < sec; t += dt) step(dt); s.render(); } };
  s.tick(0); s.render(); document.body.classList.add('live'); document.title = 'ready';
} else {
  let last = performance.now(), slow = 0, frames = 0, acc = 0, first = true;
  (function loop(now) {
    const raw = (now - last) / 1000, dt = Math.max(0, Math.min(0.1, raw)); last = now;      // 오래 멈췄다 온 첫 틀은 시각이 거꾸로일 수 있다: 시간을 뒤로 돌리지 않는다
    if (!resting) step(dt); s.render(); if (warm < 3) { warm = raw >= 0 && raw < 0.12 ? warm + 1 : 0; if (++early >= 12) warm = 3; }
    if (first) { first = false; document.body.classList.add('live'); }
    // 끊기면 그리는 수준을 한 단계 내린다(형태 · 재질 · 빛은 그대로)
    frames++; acc += dt; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { s.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
