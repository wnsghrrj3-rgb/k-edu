// 버스 타고 가기: 화면 위에 얹는 것(순서 띠 · 쉬기 · 어른 손잡이 · 번호 카드 · 「이 버스 아니에요」 · 「시끄러워요」 · 카드 띠 · 끝 화면 · 설명)과 기록.
// 장면은 scene.js, 차례는 flow.js, 말과 글의 표는 guide_data.js, 소리는 sfx.js
import { createScene } from './scene.js?v=4';
import { createFlow, STEP_NAME, TODAY, TODAY_NAME, sayOf } from './flow.js?v=3';
import { plateDraw } from './draw.js?v=4';
import { readSetup, setupParams, lookOf, KEEP } from './setup.js?v=2';
import { sfx } from './sfx.js?v=1';
import { sense } from '../../js/sense.js';
import { sound } from '../../js/sound.js?v=3';
import { demo } from '../../js/demo.js?v=8';
import { useStair, stairParams, stairIntro, stairBox, STAIRS_BUS } from '../../js/stairs.js?v=1';
import { createGuide } from '../../js/guide.js?v=10';
import { guideOf, LOUD, NOT_THIS } from './guide_data.js?v=3';

const GATE0 = 5;      // 올린 관문. 1 그림 두 장 · 2 화면 넷과 버스의 움직임 · 3 여덟 단계와 얹는 것 · 4 지키는 것 여섯 · 5 말과 글 · 잇기
const q = useStair(STAIRS_BUS), shot = q.has('shot'), GATE = shot && q.get('gate') ? +q.get('gate') : GATE0, canvas = document.getElementById('view'), $ = (id) => document.getElementById(id);
if (shot) canvas.style.transition = 'none';
// 연출 설정: 따로 정하지 않으면 「느린 이동」으로 연다. ?sense=low 면 정지 화면 넘김
const SENSE = { low: sense.LOW, mid: { sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }, high: sense.HIGH }[q.get('sense')] || { sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 };
sense.set(SENSE);
const muted = () => q.has('mute') || shot;
const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const still = GATE < 2 ? (q.get('still') === 'in' ? 'in' : 'stop') : ['stop', 'in'].includes(q.get('still')) ? q.get('still') : '';
const noSeat = q.get('seat') === 'none';
// 맞춘 값(버스 번호 · 색 · 내릴 곳과 지나는 곳의 이름). 주소에 없으면 초록 3번 · 빵집 · 놀이터 · 도서관(예전 그대로)
const SET = readSetup(q, demo.get().guide || {}), LOOK = lookOf(SET), SAYS = sayOf(SET);
const s = await createScene(canvas, { quality: q.get('q') || 'high', shot, width: size()[0], height: size()[1], dpr: size()[2], full: noSeat, pano: q.get('pano') !== '0', look: LOOK });
s.applySense(sense.get()); sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

// 수준 층: 1 쉬운 누르기와 본보기(기본) · 2 곳을 찾아 누르기 · 3 다른 버스(주황 7번)가 먼저 온다
const level = Math.max(1, Math.min(3, +q.get('level') || (q.get('ease') === 'find' ? 2 : 1)));
const easy = q.get('ease') === 'one' || (level === 1 && q.get('ease') !== 'find'); document.body.classList.toggle('easy', easy);
// 오늘 하는 것: 타기까지 · 내리기만 · 처음부터 끝까지(처음 값). 주소 ?do= → 창이 기억한 것
const memDo = (demo.get().guide || {}).busdo, todayKey = TODAY[q.get('do')] ? q.get('do') : TODAY[memDo] ? memDo : 'all';
let mode = ['explain', 'child'].includes(q.get('mode')) ? q.get('mode') : '', intro = false, resting = false, shelf = false, holdSec = 0, guide = null, asking = [], rests = 0, saved = false;
const px = (v) => { const p = s.screenOf(v); if (!p) return null; const r = canvas.getBoundingClientRect(); return [r.left + p[0] * r.width, r.top + p[1] * r.height]; };
const headOf = (who) => () => (s.actors[who] ? px(s.actors[who].head.clone().add(s.V(0, 0.24, 0))) : null);
const soundOn = () => !muted() && sense.get().sound >= 1;
const ANN = [];      // 버스가 한 안내 말(확인용)
const bubble = (who, text) => {
  if (!guide) return 1.2;
  guide.bubbleOff(who === 'bus' ? (b) => !!b.edge : (b) => !b.edge);      // 같은 자리에 뜨는 앞의 풍선은 거둔다(가까이 선 사람들의 풍선이 서로 포개진다)
  if (who === 'bus') { ANN.push(text); return guide.bubble({ text, who: 'adult', edge: 'left', mark: '♪' }); }      // 버스의 안내 소리: 한 번, 낮게
  return guide.bubble({ text, who: who === 'kid' ? 'kid' : 'adult', at: headOf(who), mark: who === 'kid' ? '…' : '!' });
};
const flow = createFlow(s, { says: SAYS, level, do: todayKey, noSeat, wait: +q.get('wait') || (level === 1 ? 5 : 6), waitLen: +q.get('waitlen') || (sense.get().speed === 0 ? 9 : 6), rideLen: +q.get('ride') || (sense.get().speed === 0 ? 12 : 10), bellWait: +q.get('bellwait') || 0, otherWait: +q.get('other') || 0, hold: () => holdSec,
  fx: (n) => { if (n === 'door' || n === 'bell') { if (soundOn()) sfx[n](); else sfx.log.push(n + ':off'); } else if (soundOn()) sound.fx(n); }, say: (t) => { if (guide) guide.talk(t, 'guide'); }, bubble });
const F = flow.state;
window.__cl = () => ({ step: F.step, id: F.id, busy: F.busy, done: F.done, level: F.level, wait: flow.target(), ready: flow.ready(), live: document.body.classList.contains('live'), view: s.cam.name, at: (() => { const t = flow.target(), h = t && s.HIT[t]; return h ? px(h.getWorldPosition(s.V())) : null; })(),
  end: end.classList.contains('on'), bus: LOOK.ours.name, other7: LOOK.other.name, to: SET.to, ann: ANN.slice(), thumbs: Object.keys(THUMB).length, intro, card: !!(guide && guide.cardOpen), resting, shelf, gate: GATE, other: F.other, cardOn: F.cardOn, cardK: +F.cardK.toFixed(2), lineBad: F.lineBad, road: F.roadSteps, unseated: F.movedUnseated, earlyDoor: F.earlyDoor, earlyOff: F.earlyOff, bellRings: F.bellRings, bellAt: F.bellAt, bellEarly: F.bellEarly, bellAfter: F.bellAfter,
  busV: +(s.bus3.v + s.tr.v).toFixed(2), u: +s.tr.u.toFixed(1), pos: +s.strip.pos.toFixed(2), kidWy: F.kidWy, sfx: sfx.log.slice(), loud: F.loud, phase: F.ridePhase });

window.__atOf = (name) => { const h = s.HIT[name]; return h ? px(h.getWorldPosition(s.V())) : null; }; window.__at7 = () => window.__atOf('door7');
flow.start(still || 'run');
for (let i = 0; i < 3; i++) { flow.tick(0.02); s.tick(0.02); }
s.bakeEnv();
const THUMB = {};      // 번호나 색을 맞춘 판: 우리 버스가 보이는 그림 셋을 그 자리에서 찍은 것
if (!still && !(SET.num === 3 && SET.color === 'green')) { try { s.render(); Object.assign(THUMB, flow.thumbs()); } catch (_) { /* 못 찍으면 있던 그림을 쓴다 */ } }
// 물어보기 단추에 넣을 얼굴
const faces = {};
if (!still) { s.render(); faces.guard = s.faceShot(s.guard, 96); faces.driver = s.faceShot(s.driver, 96); }
// 「시끄러워요」 단추의 그림: 귀 덮개를 쓴 아이의 얼굴을 장면에서 찍는다(납작하게 그린 얼굴 대신)
if (!still && s.muff) { const was = s.muff.visible; s.muff.visible = true; s.render(); faces.loud = s.faceShot(s.kid, 128); s.muff.visible = was; s.render();
  const sv = document.querySelector('#loud svg'); if (sv && faces.loud) sv.replaceWith(Object.assign(new Image(), { src: faces.loud, alt: '' })); }

// ── 기록 한 줄: 단계마다 그 단계에서 실제로 나온 가장 높은 도움과 걸린 시간. 물어본 것은 스스로 한 것으로 따로 남긴다
let REC = F.steps.map((id) => ({ id, help: 0, ms: 0, idle: 0 }));
const recTick = (dt) => { const r = REC[F.step]; if (!r || intro || F.done) return; r.ms += dt * 1000; r.help = Math.max(r.help, F.level || 0); if (flow.target() && F.idle > 0.5) r.idle += dt * 1000; };
const saveRun = () => { if (saved || shot) return; saved = true;
  demo.addRun({ scene: 'bus', what: `${LOOK.ours.name} · ${SET.to}에서 내리기`, where: q.get('with') === 'family' ? 'home' : 'school', today: todayKey, level, steps: REC.map((r, i) => ({ n: i + 1, id: r.id, help: r.help, ms: Math.round(r.ms), idle: Math.round(r.idle), ...(r.with ? { with: true } : {}), ...(r.asked ? { asked: true, q: r.q } : {}) })), rest: rests,
    early: F.earlyDoor + F.earlyOff, bell: F.bellAt, bellEarly: F.bellEarly, ...(F.cardWith ? { cardWith: true } : {}), ...(F.loud ? { loud: true } : {}), ...(noSeat ? { seat: 'none' } : {}), ...(F.choseNot ? { notThis: true } : {}), guide: guide ? guide.label() : '', card: guide ? guide.state.card : '' }); };

// ── 순서 띠
const strip = $('strip'); let imgs = [];
const stepImg = (id) => THUMB[id] || `img/step_${id === 'seat' && noSeat ? 'hold' : id}.jpg`;
function buildStrip() { strip.textContent = ''; imgs = F.steps.map((id) => { const im = new Image(); im.src = stepImg(id); im.alt = ''; strip.append(im); return im; }); markStrip(); }
function markStrip() { const n = F.step; imgs.forEach((im, i) => { im.className = i === n ? 'now' : i < n ? 'done' : ''; });
  strip.setAttribute('aria-label', n >= F.steps.length ? '순서: 모두 마침' : `순서: ${F.steps.length}단계 가운데 ${n + 1}째 「${STEP_NAME[F.steps[n]]}」`); }

// ── 보는 사람용 자막
const CAPS = {
  wait: ['누르지 않습니다. 노란 선 뒤에서 보호자와 손을 잡고 기다립니다. 버스가 오기 전에 보호자가 문 소리를 미리 알려 줍니다.', '아이가 서는 자리는 처음부터 끝까지 노란 선 뒤입니다. 갑자기 나는 소리는 먼저 말로 알려 줍니다.'],
  num: ['버스의 번호 판을 봅니다. 손에 든 번호 카드와 버스의 번호 판이 나란히 보입니다.', '번호는 색 · 숫자 · 그림이 같이 있습니다. 숫자를 못 읽어도 색과 그림으로 짝을 맞춥니다.'],
  board: ['버스가 다 멈추고 문이 다 열리면 문을 눌러 탑니다.', '움직이는 동안에는 문이 눌리지 않습니다. 그때 누르면 노란 선이 밝아지고 보호자가 「기다려요」 합니다. 꾸짖지 않습니다.'],
  card: ['카드 대는 곳에 카드를 대고 「삑」 할 때까지 기다립니다.', '띠가 차는 1초가 「대고 기다리기」입니다. 못 찍어도 틀림이 아니고, 가만히 있으면 보호자가 손을 같이 가져갑니다.'],
  seat: noSeat ? ['자리가 없는 날입니다. 세로 기둥을 두 손으로 잡습니다. 보호자가 뒤에 섭니다.', '버스는 아이가 잡은 뒤에야 떠납니다. 화면은 흔들리지 않습니다.'] : ['빈자리에 앉습니다. 보호자가 옆에 앉습니다.', '버스는 아이가 앉은 뒤에야 떠납니다. 화면은 흔들리지 않습니다.'],
  ride: ['누르지 않습니다. 앉아서 갑니다. 창 위의 정류장 띠에서 작은 버스가 한 칸씩 갑니다.', '언제 내리는지 모르는 것이 가장 어렵습니다. 숫자와 시간 대신 그림 띠로 보여 줍니다. 중간 정류장에서는 다른 손님이 내리고, 보호자가 「우리는 아직이에요」 합니다.'],
  bell: ['다음이 내릴 곳입니다. 벨이 은은히 밝아집니다. 벨을 한 번 누릅니다.', '누르면 「띵」 하고 불이 켜집니다. 켜진 뒤에는 또 눌러도 아무 일도, 소리도 없습니다. 보호자가 불을 가리킵니다.'],
  off: ['버스가 다 멈추고 문이 열리면 문을 눌러 내립니다. 내려서 인도 안쪽으로 두 걸음 갑니다.', '멈추기 전에는 일어나지 않습니다. 버스가 떠나면 끝입니다.'],
  end: ['버스 타고 가기를 마쳤습니다.', '한 것이 선생님 화면의 「오늘 한 것」과 가정의 한 줄 소식으로 이어집니다. 진짜 버스는 화면과 다릅니다.'],
};
const cap = $('cap'), line = { do: cap.querySelector('[data-k="do"]'), why: cap.querySelector('[data-k="why"]') }; let capNow = '', capTimer = 0;
function caption(id) {
  if (mode !== 'explain' || !CAPS[id] || id === capNow) return;
  const put = () => { cap.classList.toggle('end', id === 'end'); line.do.textContent = CAPS[id][0]; line.why.textContent = CAPS[id][1]; cap.classList.remove('swap'); cap.classList.add('on'); };
  clearTimeout(capTimer); if (capNow) { cap.classList.add('swap'); capTimer = setTimeout(put, 260); } else { cap.hidden = false; requestAnimationFrame(put); } capNow = id;
}

// ── 끝 화면: 그림 단추 둘(한 번 더 · 돌아가기)과 작은 문(길 건너기 하러 가기)
const end = $('end');
const keepQ = (u) => { for (const k of ['with', 'from', 'sense', 'mute']) if (q.has(k)) u.searchParams.set(k, q.get(k)); return u; };
const again = () => { const u = new URL(location.href); if (mode) u.searchParams.set('mode', mode); location.href = u.href; };
const goBack = () => {
  const from = q.get('from'), family = q.get('with') === 'family', b = demo.get().board, inside = family || from === 'schedule' || from === 'teacher';
  const to = family ? '../../family/' : from === 'schedule' ? '../../tools/schedule/' + ((b && b.back) || '?sense=mid&cards=arrive,study,bus,lunch,home&at=2&back=bus') : from === 'teacher' ? '../../teacher/#byeol' : from === 'tour' ? '../../' : '../';
  const up = new URL(to, location.href).href; if (inside) { location.href = up; return; } try { window.top.location.href = up; } catch (_) { location.href = up; } };
function showEnd() {
  end.textContent = '';
  const btn = (label, src, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'glass ' + cls; b.setAttribute('aria-label', label); const im = new Image(); im.src = src; im.alt = ''; b.append(im, label); b.onclick = fn; end.append(b); return b; };
  btn('한 번 더', stepImg(F.steps[0]), again); btn('돌아가기', '../../cards/img/study.jpg', goBack);
  if (GATE >= 5) btn('길 건너기 하러 가기', '../crossing/img/goal.jpg', () => { const u = keepQ(new URL('../crossing/', location.href)); if (mode) u.searchParams.set('mode', mode); location.href = u.href; }, 'door');
  if (q.get('from') === 'set') { const a = $('toset'); a.hidden = false; a.onclick = (e) => { e.preventDefault(); toSet(); }; requestAnimationFrame(() => a.classList.add('on')); }
  // 어른 손잡이 판(끝 화면에서만): 지금 계단 · 두 판 뒤의 한 줄 · 한 계단 위로 / 아래로 · 오늘 한 것 한 장. 아이 화면에는 아무것도 없다
  { const pn = document.getElementById('g-panel'); if (pn && !shot) pn.prepend(stairBox({ scene: 'bus', runs: demo.get().runs, T: STAIRS_BUS, mode, today: new URL('../../today/', location.href).href })); }
  end.hidden = false; $('real').hidden = GATE < 5; requestAnimationFrame(() => { end.classList.add('on'); $('real').classList.add('on'); }); caption('end'); if (guide) guide.hide(true); paintUi();
}

// ── 할 일 카드 · 글씨 · 말소리 · 물어보기(js/guide.js)
const DATA = guideOf(SET); if (THUMB.goal) { DATA.goal.img = THUMB.goal; for (const k of ['num', 'wait7']) DATA.steps[k].img = THUMB.num; DATA.steps.board.img = THUMB.board; } let goalDue = GATE >= 5;
// 「버스 정하기」: 맞추기 한 장(set/)으로 간다. 지금 값과 온 곳을 들고 간다
const toSet = () => { const p = stairParams(setupParams(SET), window.__kStair.set, STAIRS_BUS); for (const k of KEEP) if (q.has(k)) p.set(k, q.get(k)); location.href = new URL('set/', location.href).href.split('?')[0] + (p.toString() ? '?' + p.toString() : ''); };
const setDo = (v) => { if (!TODAY[v] || v === todayKey) return; demo.setGuide({ busdo: v }); const u = new URL(location.href); u.searchParams.set('do', v); if (mode) u.searchParams.set('mode', mode); location.replace(u.href); };
const setSeat = (v) => { const u = new URL(location.href); if (v === 'none') u.searchParams.set('seat', 'none'); else u.searchParams.delete('seat'); if (mode) u.searchParams.set('mode', mode); location.replace(u.href); };
if (GATE >= 5 && !still) {
  const first = shot ? { card: 'off', text: '0', ask: 'off', voice: '0' } : {};
  guide = createGuide({ q, demo, data: DATA, muted, first, hasPeg: true, top: [{ name: '버스 정하기', go: () => toSet() }],
    extra: [{ k: 'do', name: '오늘 하는 것', v: Object.keys(TODAY).map((k) => [k, TODAY_NAME[k]]), get: () => todayKey, set: setDo }, { k: 'seat', name: '자리', v: [['', '자리 있는 날'], ['none', '자리 없는 날']], get: () => (noSeat ? 'none' : ''), set: setSeat }],
    face: (who) => faces[who] || '', under: () => (cap.classList.contains('on') && !cap.hidden && !cap.classList.contains('end') ? cap.offsetHeight + 28 : 0),
    // 물어보기: 아이가 묻고(머리 위 말풍선), 그 사람이 대답한다. 가리킨 곳이 한 번 밝아진다. 물어봐서 한 것은 스스로 한 것이다
    onAsk(a, n) { if (asking.length) return; const r = REC[F.step]; if (r) { r.asked = true; r.q = a.q; }
      asking = [[0, () => guide.bubble({ text: a.q, who: 'kid', at: headOf('kid'), mark: a.tell ? '…' : '?' })], [guide.span(a.q) + 0.5, () => { guide.bubble({ text: a.a, who: n > 1 ? 'slow' : 'adult', at: headOf(a.who), mark: '!' }); if (a.point) flow.point(a.point); }], [guide.span(a.a) * (n > 1 ? 1.25 : 1) + 0.8, () => {}]]; },
    onChange: () => paintUi() });
  { const go = document.querySelector('#intro .go'); if (go) { const host = document.createElement('div'); go.before(host); stairIntro(host, STAIRS_BUS); guide.switches(host, true); } }
  // 소개 판: 오늘 탈 버스 한 줄과 「버스 정하기」
  { const row = $('intro-bus'); if (row) { plateDraw(row.querySelector('canvas'), LOOK.ours, 'card'); row.querySelector('b').textContent = LOOK.ours.name; row.querySelector('span').textContent = `${SET.via[0]} · ${SET.via[1]} 지나 ${SET.to}에서 내려요`; row.querySelector('button').onclick = toSet; row.hidden = false; } }
}
const guideKey = () => (F.done ? null : F.id === 'wait' && F.other ? 'wait7' : F.id === 'seat' && noSeat ? 'hold' : F.id === 'ride' && noSeat ? 'ride_hold' : F.id === 'bell' && F.bellAt ? 'bell_on' : F.id);
const guideTick = (dt) => {
  if (!guide) return;
  if (asking.length) { F.idle = 0; asking[0][0] -= dt; while (asking.length && asking[0][0] <= 0) { const [, fn] = asking.shift(); fn(); if (asking.length) break; } }
  if (goalDue && !intro) { goalDue = false; guide.goal({ big: true, img: DATA.goal.img }); }
  if (!intro && !goalDue) guide.step(guideKey());
  holdSec = guide.tick(dt, { stuck: F.stuck && !intro, busy: F.busy || intro || asking.length > 0 || guide.cardOpen || F.done });
};
const textOn = () => !guide || guide.state.text !== '0';
const blocked = () => intro || resting || shelf || (guide && guide.blocking());

// ── 번호 카드(화면 아래 구석에 늘) · 번호 견주기(버스가 오면 카드와 번호 판이 나란히) · 「이 버스 아니에요」 · 「시끄러워요」 · 카드 띠
const numcard = $('numcard'), match = $('match'), notours = $('notours'), loudBtn = $('loud'), band = $('band');
plateDraw(numcard.querySelector('canvas'), LOOK.ours, 'card'); plateDraw(match.querySelector('.mine'), LOOK.ours, 'card');
numcard.setAttribute('aria-label', `내 번호 카드: ${LOOK.ours.name}, 나무 그림`); notours.querySelector('b').textContent = String(LOOK.other.num); notours.querySelector('b').style.background = LOOK.other.bg;
canvas.setAttribute('aria-label', `동네의 버스 정류장과 ${LOOK.ours.w} 시내버스. 버스를 기다리고, 타고, 가다가, 내립니다.`);
function paintUi() {
  const t = textOn(); notours.querySelector('span').textContent = t ? NOT_THIS : ''; notours.classList.toggle('pic', !t); loudBtn.querySelector('span').textContent = t ? LOUD.q : ''; loudBtn.classList.toggle('pic', !t);
  const showCard = GATE >= 3 && !still && !F.done && ['wait', 'num', 'board'].includes(F.id); numcard.classList.toggle('on', showCard);
  loudBtn.classList.toggle('on', GATE >= 5 && !!guide && guide.state.ask !== 'off' && !F.done && !F.loud && !intro && !guide.cardOpen && s.kid.ride && F.seated && F.id !== 'off' && !shot);      /* 내리는 걸음부터는 거둔다(내린 뒤에도 남아 있었다) */
}
notours.addEventListener('click', () => { if (!blocked() && flow.notOurs()) { notours.classList.remove('on'); const r = REC[F.step]; if (r) r.chose = true; } });
loudBtn.addEventListener('click', () => {
  if (blocked() || asking.length || F.done || F.loud) return; const r = REC[F.step]; if (r) { r.asked = true; r.q = LOUD.q; }
  asking = [[0, () => guide.bubble({ text: LOUD.q, who: 'kid', at: headOf('kid'), mark: '!' })], [guide.span(LOUD.q) + 0.4, () => { flow.loud(); guide.bubble({ text: LOUD.a, who: 'adult', at: headOf('guard'), mark: '♥' }); }], [guide.span(LOUD.a) + 0.5, () => {}]]; paintUi();
});

flow.on((ev, a) => {
  if (ev === 'with') { const r = REC[F.step]; if (r) r.with = true; }
  if (ev === 'step') { markStrip(); caption(F.done ? 'end' : F.id); paintUi(); }
  if (ev === 'match') { if (a) plateDraw(match.querySelector('.theirs'), LOOK[a], 'card'); match.classList.toggle('same', a === 'ours'); match.classList.toggle('on', !!a && GATE >= 4); match.setAttribute('aria-label', a ? `내 번호 카드는 ${LOOK.ours.name}, 온 버스는 ${LOOK[a].name}` : ''); }
  if (ev === 'other') { notours.classList.toggle('on', !!a && GATE >= 5); paintUi(); }
  if (ev === 'cardglow') { numcard.classList.add('glow'); match.classList.add('glow'); setTimeout(() => { numcard.classList.remove('glow'); match.classList.remove('glow'); }, 2600); }
  if (ev === 'cardband') { band.hidden = false; band.classList.toggle('on', !!a && GATE >= 3); }
  if (ev === 'loud') { sfx.soft(true); paintUi(); }
  if (ev === 'end') { markStrip(); saveRun(); showEnd(); }
});

if (!still && GATE >= 3) {
  strip.hidden = false; $('rest').hidden = false; $('peg').hidden = false; buildStrip(); paintUi();
  // ── 쉬기: 왼쪽 아래. 쉬는 화면은 아무 곳이나 눌러도 돌아온다. 쉬는 동안은 시간이 흐르지 않는다(버스도 멈춰 있다)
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
  const pick = (m) => { sfx.unlock(); mode = m; intro = false; document.body.classList.toggle('child', m === 'child'); document.body.classList.toggle('explain', m === 'explain'); panel.classList.add('off'); setTimeout(() => { panel.hidden = true; }, 900); caption(F.done ? 'end' : F.id); };
  if (mode) { document.body.classList.toggle('child', mode === 'child'); document.body.classList.toggle('explain', mode === 'explain'); caption(F.id); }
  else if (!shot || q.has('intro')) { intro = true; panel.hidden = false; panel.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => pick(b.dataset.m); }); panel.querySelector('[data-m="explain"]').focus({ preventScroll: true }); } }

// ── 누르기. 쉬운 누르기면 화면 어디를 눌러도 지금 일이 한 번 나아간다. 카드는 (곳을 찾아 누르기에서) 누르고 있는 동안 띠가 찬다
const namesAt = (x, y) => { const r = canvas.getBoundingClientRect(); return s.pick(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); };
const tapAt = (x, y) => { if (still || blocked()) return false; sfx.unlock(); return flow.tap(easy ? [] : namesAt(x, y), easy); };
canvas.addEventListener('pointerdown', (e) => { if (still || blocked() || easy) return; flow.press(true, namesAt(e.clientX, e.clientY)); });
const lift = () => flow.press(false); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('pointerleave', lift);
canvas.addEventListener('pointerup', (e) => { lift(); tapAt(e.clientX, e.clientY); });
// 「다음」 단추: 누를 곳을 찾지 못해도 이것만 누르면 지금 일이 한 번 나아간다(쉬운 누르기와 같은 길)
const nextB = $('next');
nextB.addEventListener('click', () => { if (still || blocked()) return; sfx.unlock(); flow.tap([], true); });
const nextOff = q.get('next') === '0';      // 「다음」 단추는 계단 「쉬움」에만(?next=0 이면 없다)
const nextTick = () => { const off = nextOff || shot || still || intro || blocked() || F.done; nextB.classList.toggle('on', !off); nextB.classList.toggle('wait', !off && (!!F.busy || !!F.hold)); };      /* 기다려야 하는 동안(누르면 「기다려요」만 듣는다)에도 기다림 모습 */

document.body.classList.add('on');
const hold = () => { if (intro || (guide && guide.cardOpen)) F.idle = 0; };
let uiT = 0;
const uiTick = (dt) => { if (F.cardOn) band.style.setProperty('--k', F.cardK.toFixed(3)); uiT += dt; if (uiT > 0.4) { uiT = 0; paintUi(); }
  if (!shot) sfx.hum(soundOn() && !resting && s.S.motion >= 1 && !F.done && !intro ? F.noise : 0); };
const frame = (dt) => { nextTick(); hold(); flow.tick(dt); s.tick(dt); recTick(dt); guideTick(dt); uiTick(dt); };
if (shot) {
  window.__s = { scene: s, flow, rec: () => REC, run(sec, step = 1 / 30, draw = true) { for (let t = 0; t < sec; t += step) frame(step); if (draw) s.render(); }, lost: () => s.renderer.getContext().isContextLost(), rest: () => new Promise((r) => setTimeout(r, 30)), sense, tapAt, guide, faces, sfx, cl: window.__cl };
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
