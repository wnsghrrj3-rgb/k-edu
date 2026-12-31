// 지하철 타고 가기: 화면 위에 얹는 것(순서 띠 · 쉬기 · 어른 손잡이 · 가는 곳 카드 · 방향 견주기 · 역 띠 · 「이 열차 아니에요」 · 말 카드 셋 · 카드 띠 · 끝 화면 · 설명)과 기록.
// 장면은 scene.js, 차례는 flow.js, 말과 글의 표는 guide_data.js, 소리는 sfx.js, 맞춘 값은 setup.js
import { createScene } from './scene.js?v=3';
import { createFlow, STEP_NAME, TODAY, TODAY_NAME, sayOf } from './flow.js?v=3';
import { cardDraw, plateDraw, stripDraw } from './draw.js?v=3';
import { readSetup, setupParams, lookOf } from './setup.js?v=3';
import { sfx } from './sfx.js?v=3';
import { sense } from '../../js/sense.js';
import { sound } from '../../js/sound.js?v=3';
import { demo } from '../../js/demo.js?v=8';
import { useStair, stairParams, stairIntro, stairBox, STAIRS_BUS } from '../../js/stairs.js?v=1';
import { createGuide } from '../../js/guide.js?v=9';
import { guideOf, stepImg, LOUD, HELP, NOT_THIS, EXCUSE } from './guide_data.js?v=3';

const GATE0 = 5;      // 올린 관문. 1 그림 석 장 · 2 걷는 길과 화면 · 3 여덟 단계와 얹는 것 · 4 공들일 곳 넷 · 5 말과 글 · 잇기
const KEEP = ['with', 'from', 'sense', 'mute', 'q'];
const q = useStair(STAIRS_BUS), shot = q.has('shot'), GATE = shot && q.get('gate') ? +q.get('gate') : GATE0, canvas = document.getElementById('view'), $ = (id) => document.getElementById(id);
if (shot) { canvas.style.transition = 'none'; $('veil').style.transition = 'none'; }
// 연출 설정: 따로 정하지 않으면 「느린 이동」으로 연다. ?sense=low 면 정지 화면 넘김 · 소리 없이 불빛만
const SENSE = { low: sense.LOW, mid: { sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }, high: sense.HIGH }[q.get('sense')] || { sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 };
sense.set(SENSE);
const muted = () => q.has('mute') || shot;
const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const still = ['hall', 'plat', 'car'].includes(q.get('still')) ? q.get('still') : '';
// 맞춘 값(노선 색과 번호 · 역 이름). 주소에 없으면 초록 2번 · 해님역 → 시장역 → 공원역 → 도서관역
const SET = readSetup(q, demo.get().guide || {}), LOOK = lookOf(SET), SAYS = sayOf(SET), N = LOOK.hops;
const noSeat = SET.seat === 'none' || SET.odd === 'crowd', level = SET.level, apart = q.get('apart') === '1' || (window.__kStair && window.__kStair.set === 3);
const s = await createScene(canvas, { quality: q.get('q') || 'high', shot, width: size()[0], height: size()[1], dpr: size()[2], look: LOOK, oursSide: q.get('side') === 'R' ? 'R' : 'L' });
s.applySense(sense.get()); sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

// 수준 층: 1 쉬운 누르기와 본보기(기본) · 2 곳을 찾아 누르기 · 3 다른 쪽으로 가는 열차가 먼저 온다
const easy = SET.press === 'one'; document.body.classList.toggle('easy', easy);
const todayKey = SET.today;
let mode = ['explain', 'child'].includes(q.get('mode')) ? q.get('mode') : '', intro = false, resting = false, shelf = false, holdSec = 0, guide = null, asking = [], rests = 0, saved = false;
const px = (v) => { const p = s.screenOf(v); if (!p) return null; const r = canvas.getBoundingClientRect(); return [r.left + p[0] * r.width, r.top + p[1] * r.height]; };
const headOf = (who) => () => (s.actors[who] && s.actors[who].holder.visible ? px(s.actors[who].head.clone().add(s.V(0, 0.24, 0))) : null);
const soundOn = () => !muted() && sense.get().sound >= 1;
const ANN = [];      // 열차 · 개찰구가 한 안내 말(확인용)
const bubble = (who, text) => {
  if (!guide) return 1.2;
  if (who === 'train' || who === 'gate') { ANN.push(text); if (who === 'train') { if (soundOn()) sfx.chime(); else sfx.log.push('chime:off'); } return guide.bubble({ text, who: 'adult', edge: 'left', mark: '♪' }); }      // 안내 소리: 한 번, 낮게
  return guide.bubble({ text, who: who === 'kid' ? 'kid' : 'adult', at: headOf(who), mark: who === 'kid' ? '…' : '!' });
};
const num = (k) => (q.has(k) && +q.get(k) > 0 ? +q.get(k) : 0), slow = sense.get().speed === 0;
const flow = createFlow(s, { says: SAYS, level, do: todayKey, noSeat, odd: SET.odd, apart, wait: num('wait') || (level === 1 ? 5 : 6), waitLen: num('waitlen') || (slow ? 9 : 6), rideLen: num('ride') || (slow ? 13 : 11), dwell: num('dwell'), otherWait: num('other'), standWait: num('standwait'), nextLen: num('nextlen'), lookLen: q.has('looklen') ? +q.get('looklen') : undefined, hold: () => holdSec,
  fx: (n) => { if (['door', 'gate', 'nope', 'train'].includes(n)) { if (soundOn()) sfx[n](); else sfx.log.push(n + ':off'); } else if (soundOn()) sound.fx(n); }, say: (t) => { if (guide) guide.talk(t, 'guide'); }, bubble });
const F = flow.state;
window.__atOf = (name) => { const h = s.HIT[name]; return h ? px(h.getWorldPosition(s.V())) : document.getElementById(name) ? (() => { const r = document.getElementById(name).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })() : null; };
window.__cl = () => ({ step: F.step, id: F.id, busy: F.busy, done: F.done, level: F.level, wait: flow.target(), ready: flow.ready(), live: document.body.classList.contains('live'), view: s.cam.name, at: flow.target() ? window.__atOf(flow.target()) : null,
  end: end.classList.contains('on'), line: `${LOOK.color.w} ${LOOK.line}번`, from: SET.from, to: SET.to, side: flow.SIDE, ann: ANN.slice(), intro, card: !!(guide && guide.cardOpen), resting, shelf, gate: GATE, other: F.other, cardOn: F.cardOn, cardK: +F.cardK.toFixed(2), where: F.where, st: F.st,
  lineBad: F.lineBad, unseated: F.movedUnseated, movedOpen: F.movedOpen, wrongDir: F.wrongDir, missed: F.missed, earlyOn: F.earlyOn, earlyOff: F.earlyOff, earlyLine: F.earlyLine, wrongDoor: F.wrongDoor, cardFail: F.cardFail, cardHelp: F.cardHelp, excused: F.excused, doorOpen: F.doorOpen, clear: F.clear, closing: F.closing,
  v: +s.train.v.toFixed(2), x: +s.train.x.toFixed(1), door: +s.train.door.toFixed(2), pos: +s.strip.pos.toFixed(2), kidWy: F.kidWy, sfx: sfx.log.slice(), loud: F.loud, phase: F.phase, veil: $('veil').classList.contains('on') });

flow.start(still || 'run');
for (let i = 0; i < 3; i++) { flow.tick(0.02); s.tick(0.02); }
// 말 카드 · 물어보기 단추에 넣을 얼굴(장면에서 찍는다: 납작하게 그린 얼굴을 쓰지 않는다)
const faces = {};
if (!still) { const k = s.kid, was = [k.x, k.y, k.yaw, k.ride, k.sitK, k.seat, k.sitWant], g = s.guard, wg = [g.x, g.y, g.yaw, g.ride, g.sitK, g.seat, g.sitWant];
  const stand = (a, x, y) => { a.ride = null; a.x = x; a.y = y; a.yaw = a.want = 0; a.sitK = a.sitWant = 0; a.seat = null; };
  stand(k, 0.06, -3.3); stand(g, -0.9, -3.3); s.staff.holder.visible = true; s.tick(0.001); s.render();
  faces.kid = s.faceShot(k, 128); faces.guard = s.faceShot(g, 96); faces.staff = s.faceShot(s.staff, 96);
  if (s.muff) { s.muff.visible = true; s.render(); faces.loud = s.faceShot(k, 128); s.muff.visible = false; }
  const back = (a, w) => { [a.x, a.y, a.yaw, a.ride, a.sitK, a.seat, a.sitWant] = w; a.want = a.yaw; }; back(k, was); back(g, wg); s.staff.holder.visible = s.staff.shown; s.tick(0.001); s.render();
  $('loud').querySelector('img').src = faces.loud || faces.kid; $('helpme').querySelector('img').src = faces.kid; $('excuse').querySelector('img').src = faces.kid; }

// ── 기록 한 줄: 단계마다 그 단계에서 실제로 나온 가장 높은 도움과 걸린 시간. 물어본 것은 스스로 한 것으로 따로 남긴다
let REC = F.steps.map((id) => ({ id, help: 0, ms: 0, idle: 0 }));
const recTick = (dt) => { const r = REC[F.step]; if (!r || intro || F.done) return; r.ms += dt * 1000; r.help = Math.max(r.help, F.level || 0); if (flow.target() && F.idle > 0.5) r.idle += dt * 1000; };
const saveRun = () => { if (saved || shot) return; saved = true;
  demo.addRun({ scene: 'subway', what: `${LOOK.color.w} ${LOOK.line}번 · ${SET.from} → ${SET.to}`, where: q.get('with') === 'family' ? 'home' : 'school', today: todayKey, level, steps: REC.map((r, i) => ({ n: i + 1, id: r.id, help: r.help, ms: Math.round(r.ms), idle: Math.round(r.idle), ...(r.with ? { with: true } : {}), ...(r.asked ? { asked: true, q: r.q } : {}) })), rest: rests,
    early: F.earlyOn + F.earlyOff + F.earlyLine, ...(F.wrongDir ? { wrongDir: F.wrongDir } : {}), ...(F.missed ? { missed: F.missed } : {}), ...(F.cardWith ? { cardWith: true } : {}), ...(F.cardHelp ? { cardHelp: true } : {}), ...(F.loud ? { loud: true } : {}), ...(noSeat ? { seat: 'none' } : {}), ...(SET.odd ? { odd: SET.odd } : {}), ...(F.choseNot ? { notThis: true } : {}), ...(F.excused ? { excused: true } : {}),
    guide: guide ? guide.label() : '', card: guide ? guide.state.card : '' }); };

// ── 순서 띠
const strip = $('strip'); let imgs = [];
const imgOf = (id) => stepImg(SET.color, id === 'seat' && noSeat ? 'hold' : id);
function buildStrip() { strip.textContent = ''; imgs = F.steps.map((id) => { const im = new Image(); im.src = imgOf(id); im.alt = ''; strip.append(im); return im; }); markStrip(); }
function markStrip() { const n = F.step; imgs.forEach((im, i) => { im.className = i === n ? 'now' : i < n ? 'done' : ''; });
  strip.setAttribute('aria-label', n >= F.steps.length ? '순서: 모두 마침' : `순서: ${F.steps.length}단계 가운데 ${n + 1}째 「${STEP_NAME[F.steps[n]]}」`); }

// ── 보는 사람용 자막
const CAPS = {
  card: ['개찰구의 카드 대는 곳에 카드를 대고 「삑」 할 때까지 기다립니다. 날개가 열리면 지나갑니다.', '카드 대는 곳이 크게 보이는 자리에서 봅니다. 띠가 차는 1초가 「대고 기다리기」입니다. 못 찍어도 틀림이 아니고, 가만히 있으면 곁의 어른이 손을 같이 가져갑니다.'],
  dir: ['방향 판 둘 가운데 내 가는 곳 카드와 같은 쪽을 고릅니다.', '버스에는 없는 일입니다. 판마다 노선 색 · 끝 역 · 역 띠가 있고, 내릴 역에는 내 카드와 같은 그림이 있습니다. 다른 판을 누르면 그 판의 띠가 밝아져 카드와 나란히 보일 뿐입니다. 틀림 표시는 없습니다.'],
  wait: ['누르지 않습니다. 노란 선 뒤에서 기다립니다. 열차가 들어오기 전에 곁의 어른이 소리와 바람을 미리 알려 줍니다.', '아이가 서는 자리는 늘 노란 선 뒤, 문 옆입니다. 연출 설정이 가장 낮으면 소리 없이 불빛만 보입니다.'],
  board: ['문이 열리면 내리는 사람이 먼저 내립니다. 다 내린 뒤에 문을 눌러 탑니다.', '내리는 사람이 다 내릴 때까지 타기가 눌리지 않습니다. 문이 닫히기 시작하면 눌리지 않고, 열차가 떠난 뒤 다음 열차가 옵니다. 놓쳐도 괜찮다는 것을 보여 줍니다. 뛰는 모습은 없습니다.'],
  seat: noSeat ? ['자리가 없는 날입니다. 문 앞의 손잡이를 두 손으로 잡습니다.', '아이가 잡은 뒤에 문이 닫히고, 문이 닫힌 뒤에 열차가 움직입니다. 화면은 흔들리지 않습니다.'] : ['빈자리에 앉습니다. 곁의 어른이 옆에 앉습니다.', '아이가 앉은 뒤에 문이 닫히고, 문이 닫힌 뒤에 열차가 움직입니다. 화면은 흔들리지 않습니다.'],
  ride: ['누르지 않습니다. 문 위의 역 띠에서 작은 열차가 한 칸씩 갑니다. 역마다 「이번 역은 ○○」 안내가 나옵니다.', '숫자와 시간이 없습니다. 어디쯤인지를 그림 띠로 봅니다. 역에 서면 창밖이 밝아지고, 곁의 어른이 띠를 가리키며 「우리는 아직이에요」 합니다.'],
  off: ['다음이 내릴 역입니다. 띠가 밝아지면 일어나 문 앞에 서고, 문이 열리면 내립니다.', '벨이 없습니다. 「다음이 내 역」을 띠 · 안내 · 내 카드 셋이 같이 알려 줍니다. 문은 아이를 기다려 줍니다.'],
  exit: ['나가는 개찰구의 카드 대는 곳에 카드를 대고 나갑니다.', '끝이 어디인지 보입니다. 개찰구 너머 계단에 밖의 빛이 듭니다.'],
  end: ['지하철 타고 가기를 마쳤습니다.', '한 것이 선생님 화면의 「오늘 한 것」과 가정의 한 줄 소식으로 이어집니다. 진짜 역은 화면과 다릅니다.'],
};
const cap = $('cap'), line2 = { do: cap.querySelector('[data-k="do"]'), why: cap.querySelector('[data-k="why"]') }; let capNow = '', capTimer = 0;
function caption(id) {
  if (mode !== 'explain' || !CAPS[id] || id === capNow) return;
  const put = () => { cap.classList.toggle('end', id === 'end'); line2.do.textContent = CAPS[id][0]; line2.why.textContent = CAPS[id][1]; cap.classList.remove('swap'); cap.classList.add('on'); };
  clearTimeout(capTimer); if (capNow) { cap.classList.add('swap'); capTimer = setTimeout(put, 260); } else { cap.hidden = false; requestAnimationFrame(put); } capNow = id;
}

// ── 끝 화면: 그림 단추 둘(한 번 더 · 돌아가기)과 작은 문(버스 타고 가기 하러 가기)
const end = $('end');
const keepQ = (u) => { for (const k of ['with', 'from', 'sense', 'mute']) if (q.has(k)) u.searchParams.set(k, q.get(k)); return u; };
const again = () => { const u = new URL(location.href); if (mode) u.searchParams.set('mode', mode); location.href = u.href; };
const goBack = () => {
  const from = q.get('from'), family = q.get('with') === 'family', b = demo.get().board, inside = family || from === 'schedule' || from === 'teacher';
  const to = family ? '../../family/' : from === 'schedule' ? '../../tools/schedule/' + ((b && b.back) || '?sense=mid&cards=arrive,study,subway,lunch,home&at=2&back=subway') : from === 'teacher' ? '../../teacher/#byeol' : from === 'tour' ? '../../' : '../';
  const up = new URL(to, location.href).href; if (inside) { location.href = up; return; } try { window.top.location.href = up; } catch (_) { location.href = up; } };
function showEnd() {
  end.textContent = '';
  const btn = (label, src, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'glass ' + cls; b.setAttribute('aria-label', label); const im = new Image(); im.src = src; im.alt = ''; b.append(im, label); b.onclick = fn; end.append(b); return b; };
  btn('한 번 더', imgOf(F.steps[0]), again); btn('돌아가기', '../../cards/img/study.jpg', goBack);
  if (GATE >= 5) btn('버스 타고 가기 하러 가기', '../bus/img/goal.jpg', () => { const u = keepQ(new URL('../bus/', location.href)); if (mode) u.searchParams.set('mode', mode); location.href = u.href; }, 'door');
  if (q.get('from') === 'set') { const a = $('toset'); a.hidden = false; a.onclick = (e) => { e.preventDefault(); toSet(); }; requestAnimationFrame(() => a.classList.add('on')); }
  // 어른 손잡이 판(끝 화면에서만): 지금 계단 · 두 판 뒤의 한 줄 · 한 계단 위로 / 아래로 · 오늘 한 것 한 장. 아이 화면에는 아무것도 없다
  { const pn = document.getElementById('g-panel'); if (pn && !shot) pn.prepend(stairBox({ scene: 'subway', runs: demo.get().runs, T: STAIRS_BUS, mode, today: new URL('../../today/', location.href).href })); }
  end.hidden = false; $('real').hidden = GATE < 5; requestAnimationFrame(() => { end.classList.add('on'); $('real').classList.add('on'); }); caption('end'); if (guide) guide.hide(true); paintUi();
}

// ── 할 일 카드 · 글씨 · 말소리 · 물어보기(js/guide.js)
const DATA = guideOf(SET); let goalDue = GATE >= 5;
// 「가는 길 정하기」: 맞추기 한 장(set/)으로 간다. 지금 값과 온 곳을 들고 간다
const toSet = () => { const p = stairParams(setupParams(SET), window.__kStair.set, STAIRS_BUS); for (const k of KEEP) if (q.has(k)) p.set(k, q.get(k)); location.href = new URL('set/', location.href).href.split('?')[0] + (p.toString() ? '?' + p.toString() : ''); };
const setDo = (v) => { if (!TODAY[v] || v === todayKey) return; const u = new URL(location.href); if (v === 'all') u.searchParams.delete('do'); else u.searchParams.set('do', v); if (mode) u.searchParams.set('mode', mode); location.replace(u.href); };
const setSeat = (v) => { const u = new URL(location.href); if (v === 'none') u.searchParams.set('seat', 'none'); else u.searchParams.delete('seat'); if (mode) u.searchParams.set('mode', mode); location.replace(u.href); };
const ask3 = (qa, who, after, mark = '!') => { asking = [[0, () => guide.bubble({ text: qa.q, who: 'kid', at: headOf('kid'), mark })], [guide.span(qa.q) + 0.4, () => { after(); guide.bubble({ text: qa.a, who: 'adult', at: headOf(who), mark: '♥' }); }], [guide.span(qa.a) + 0.5, () => {}]]; };
if (GATE >= 5 && !still) {
  const first = shot ? { card: 'off', text: '0', ask: 'off', voice: '0' } : {};
  guide = createGuide({ q, demo, data: DATA, muted, first, hasPeg: true, top: [{ name: '가는 길 정하기', go: () => toSet() }],
    extra: [{ k: 'do', name: '오늘 하는 것', v: Object.keys(TODAY).map((k) => [k, TODAY_NAME[k]]), get: () => todayKey, set: setDo }, { k: 'seat', name: '자리', v: [['', '자리 있는 날'], ['none', '자리 없는 날']], get: () => (SET.seat === 'none' ? 'none' : ''), set: setSeat }],
    face: (who) => faces[who] || '', under: () => (cap.classList.contains('on') && !cap.hidden && !cap.classList.contains('end') ? cap.offsetHeight + 28 : 0),
    // 물어보기: 아이가 묻고(머리 위 말풍선), 그 사람이 대답한다. 가리킨 곳이 한 번 밝아진다. 물어봐서 한 것은 스스로 한 것이다
    onAsk(a, n) { if (asking.length) return; const r = REC[F.step]; if (r) { r.asked = true; r.q = a.q; }
      asking = [[0, () => guide.bubble({ text: a.q, who: 'kid', at: headOf('kid'), mark: a.tell ? '…' : '?' })], [guide.span(a.q) + 0.5, () => { guide.bubble({ text: a.a, who: n > 1 ? 'slow' : 'adult', at: headOf(a.who), mark: '!' }); if (a.point) flow.point(a.point); }], [guide.span(a.a) * (n > 1 ? 1.25 : 1) + 0.8, () => {}]]; },
    onChange: () => paintUi() });
  { const go = document.querySelector('#intro .go'); if (go) { const host = document.createElement('div'); go.before(host); stairIntro(host, STAIRS_BUS); guide.switches(host, true); } }
  // 소개 판: 오늘 갈 길 한 줄과 「가는 길 정하기」
  { const row = $('intro-bus'); if (row) { cardDraw(row.querySelector('canvas'), LOOK, s.PICS); row.querySelector('b').textContent = `${LOOK.color.w} ${LOOK.line}번 · ${SET.from} → ${SET.to}`; row.querySelector('span').textContent = (SET.via.length ? SET.via.join(' · ') + ' 지나 ' : '') + `${SET.to}에서 내려요`; row.querySelector('button').onclick = toSet; row.hidden = false; } }
}
const left = () => Math.max(1, Math.min(4, N - Math.floor(s.strip.pos + 0.02)));
const guideKey = () => { if (F.done) return null; const t = flow.target();
  return F.id === 'card' && t === 'helpme' ? 'card_help' : F.id === 'wait' && F.other ? 'wait_other' : F.id === 'seat' && noSeat ? 'hold' : F.id === 'ride' ? 'ride_' + left() : F.id === 'off' ? (t === 'excuse' ? 'off_excuse' : F.holding ? 'off_door' : 'off') : F.id; };
const guideTick = (dt) => {
  if (!guide) return;
  if (asking.length) { F.idle = 0; asking[0][0] -= dt; while (asking.length && asking[0][0] <= 0) { const [, fn] = asking.shift(); fn(); if (asking.length) break; } }
  if (goalDue && !intro) { goalDue = false; guide.goal({ big: true, img: DATA.goal.img }); }
  if (!intro && !goalDue) guide.step(guideKey());
  holdSec = guide.tick(dt, { stuck: F.stuck && !intro, busy: F.busy || intro || asking.length > 0 || guide.cardOpen || F.done });
};
const textOn = () => !guide || guide.state.text !== '0';
const blocked = () => intro || resting || shelf || (guide && guide.blocking());

// ── 가는 곳 카드(화면 아래 구석) · 방향 견주기(카드와 누른 판이 나란히) · 역 띠 · 「이 열차 아니에요」 · 말 카드(시끄러워요 · 도와주세요 · 내릴게요) · 카드 띠
const numcard = $('numcard'), match = $('match'), notours = $('notours'), loudBtn = $('loud'), helpBtn = $('helpme'), excuseBtn = $('excuse'), band = $('band'), lineBox = $('line'), lineC = lineBox.querySelector('canvas');
cardDraw(numcard.querySelector('canvas'), LOOK, s.PICS); cardDraw(match.querySelector('.mine'), LOOK, s.PICS); band.querySelector('img').src = imgOf('card');
numcard.setAttribute('aria-label', `내 가는 곳 카드: ${LOOK.color.w} ${LOOK.line}번, ${SET.to}`); notours.querySelector('b').textContent = String(LOOK.line); notours.querySelector('b').style.background = LOOK.color.bg; notours.querySelector('b').style.color = LOOK.color.ink;
canvas.setAttribute('aria-label', `지하철역과 ${LOOK.color.w} ${LOOK.line}번 열차. 카드를 찍고, 방향을 보고, 열차를 타고 가다가, ${SET.to}에서 내립니다.`);
let lineDrawn = -9, lineGlow = -1, nextOn = false;
function paintUi() {
  const t = textOn(), lab = (b, text) => { b.querySelector('span').textContent = t ? text : ''; b.classList.toggle('pic', !t); };
  lab(notours, NOT_THIS); lab(loudBtn, LOUD.q); lab(helpBtn, HELP.q); lab(excuseBtn, EXCUSE);
  const showCard = GATE >= 3 && !still && !F.done && (['card', 'dir', 'wait', 'board'].includes(F.id) || (F.id === 'off' && nextOn)); numcard.classList.toggle('on', showCard); numcard.classList.toggle('glow', F.id === 'off' && nextOn);
  const cards = GATE >= 5 && !!guide && guide.state.ask !== 'off' && !F.done && !intro && !guide.cardOpen && !shot;
  loudBtn.classList.toggle('on', cards && !F.loud && (F.where !== 'hall')); helpBtn.classList.toggle('on', (cards || helpBtn.classList.contains('big')) && !F.done && !intro);
  lineBox.classList.toggle('on', GATE >= 3 && !still && !F.done && F.where === 'car' && ['seat', 'ride', 'off'].includes(F.id) && F.seated);
}
notours.addEventListener('click', () => { if (!blocked() && flow.notOurs()) { notours.classList.remove('on'); const r = REC[F.step]; if (r) r.chose = true; } });
loudBtn.addEventListener('click', () => { if (blocked() || asking.length || F.done || F.loud) return; const r = REC[F.step]; if (r) { r.asked = true; r.q = LOUD.q; } ask3(LOUD, 'guard', () => flow.loud()); paintUi(); });
helpBtn.addEventListener('click', () => { if (blocked() || asking.length || F.done) return; sfx.unlock(); const r = REC[F.step]; if (r) { r.asked = true; r.q = HELP.q; }
  if (flow.target() === 'helpme') { flow.helpMe(); return; } if (!flow.ready()) return; ask3(HELP, 'guard', () => flow.helpMe()); });
excuseBtn.addEventListener('click', () => { if (blocked() || F.done) return; sfx.unlock(); if (flow.target() === 'excuse') flow.tap(['excuse']); });
const glowOf = (el) => { el.classList.add('glow'); setTimeout(() => el.classList.remove('glow'), 2600); };

flow.on((ev, a) => {
  if (ev === 'with') { const r = REC[F.step]; if (r) r.with = true; }
  if (ev === 'step') { markStrip(); caption(F.done ? 'end' : F.id); paintUi(); }
  if (ev === 'veil') $('veil').classList.toggle('on', !!a);
  if (ev === 'match') { const th = match.querySelector('.theirs'); if (a) { th.classList.remove('plate'); th.width = 1280; th.height = 360; const src = s.boardCanvas(a); if (src) th.getContext('2d').drawImage(src, 0, 0, 1280, 360); }
    match.classList.toggle('same', a === flow.SIDE); match.classList.toggle('on', !!a && GATE >= 4); match.setAttribute('aria-label', a ? `내 가는 곳 카드와 ${a === flow.SIDE ? LOOK.ours.name : LOOK.other.name} 가는 쪽 판` : ''); }
  if (ev === 'plate') { const th = match.querySelector('.theirs'); if (a) { th.classList.add('plate'); th.width = 720; th.height = 160; plateDraw(th, LOOK, a, s.PICS); } match.classList.toggle('same', a === 'ours'); match.classList.toggle('on', !!a && GATE >= 4); }
  if (ev === 'other') { notours.classList.toggle('on', !!a && GATE >= 5); paintUi(); }
  if (ev === 'cardglow') { glowOf(numcard); match.classList.add('glow'); setTimeout(() => match.classList.remove('glow'), 2600); }
  if (ev === 'cardband') { band.hidden = false; band.classList.toggle('on', !!a && GATE >= 3); }
  if (ev === 'helpme') { helpBtn.classList.toggle('big', !!a); helpBtn.classList.toggle('on', !!a || helpBtn.classList.contains('on')); if (a) glowOf(helpBtn); paintUi(); }
  if (ev === 'excuse') { excuseBtn.classList.toggle('on', !!a); if (a) glowOf(excuseBtn); }
  if (ev === 'glow') { const el = $(a); if (el) glowOf(el); }
  if (ev === 'next') { nextOn = !!a; lineBox.classList.toggle('next', nextOn); paintUi(); }
  if (ev === 'missed') { const r = REC[F.step]; if (r) r.missed = a; }
  if (ev === 'loud') { if (s.muff) s.muff.visible = true; sfx.soft(true); paintUi(); }
  if (ev === 'end') { markStrip(); saveRun(); showEnd(); }
});

if (!still && GATE >= 3) {
  strip.hidden = false; $('rest').hidden = false; $('peg').hidden = false; buildStrip(); paintUi();
  // ── 쉬기: 왼쪽 아래. 쉬는 화면은 아무 곳이나 눌러도 돌아온다. 쉬는 동안은 시간이 흐르지 않는다(열차도 멈춰 있다)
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
const nextTick = () => { const off = nextOff || shot || still || intro || blocked() || F.done; nextB.classList.toggle('on', !off); nextB.classList.toggle('wait', !off && !!F.busy); };

document.body.classList.add('on');
const hold = () => { if (intro || (guide && guide.cardOpen)) F.idle = 0; };
let uiT = 0;
const uiTick = (dt) => { if (F.cardOn) band.style.setProperty('--k', F.cardK.toFixed(3)); uiT += dt; if (uiT > 0.4) { uiT = 0; paintUi(); }
  if (lineBox.classList.contains('on') && (Math.abs(s.strip.pos - lineDrawn) > 0.006 || Math.abs(s.fxs.stripGlow - lineGlow) > 0.03)) { lineDrawn = s.strip.pos; lineGlow = s.fxs.stripGlow; stripDraw(lineC, LOOK, s.strip.pos, s.fxs.stripGlow, s.PICS); }
  if (!shot) sfx.hum(soundOn() && !resting && s.S.motion >= 1 && !F.done && !intro ? F.noise : 0); };
const frame = (dt) => { nextTick(); hold(); flow.tick(dt); s.tick(dt); recTick(dt); guideTick(dt); uiTick(dt); };
if (shot) {
  window.__s = { scene: s, flow, rec: () => REC, run(sec, step = 1 / 30, draw = true) { for (let t = 0; t < sec; t += step) frame(step); if (draw) s.render(); }, lost: () => s.renderer.getContext().isContextLost(), rest: () => new Promise((r) => setTimeout(r, 30)), sense, tapAt, guide, faces, sfx, cl: window.__cl, imgOf };
  window.__s.run(0.1); document.body.classList.add('live'); document.title = 'ready';
} else {
  let last = performance.now(), slowN = 0, frames = 0, acc = 0, shown = 0;
  (function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (!resting) frame(dt); s.render();
    if (++shown === 2) document.body.classList.add('live');
    frames++; acc += dt; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slowN = fps < 26 ? slowN + 1 : 0; if (slowN >= 2) { s.lower(); slowN = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
