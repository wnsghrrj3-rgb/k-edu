// 차시의 겉(/kids/play/?id=M01). 가운데 무대는 진행기(kids/engine)가 맡고, 이 파일은 둘레를 맡는다:
//   왼쪽 위 돌아가기(「그만할까?」) · 오른쪽 위 작은 퍼즐 판 · 왼쪽 아래 단짝 · 오른쪽 아래 다시 듣기 · 끝의 차례(별 → 조각 → 카드 → 단추 둘) · 옆 판
// 아이 화면에는 글 · 숫자 · ✗ 가 없다. 단짝은 답을 말하지 않는다.
//   ?id=M01 · ?seed= · ?wait=(초, 확인용) · ?day=(확인용)
import { createLesson } from '../engine/lesson.js?v=12';
import { span } from '../engine/voice.js';
import { installDefs, KIND, svg } from '../art/defs.js';
import { buddySvg, setFace, hop, tilt, nod } from '../art/buddy.js';
import { thingUrl, letterGlyphUrl, cardUrl, digitUrl, binUrl, bellUrl, mouthUrl, speakUrl, MOUTH } from '../art/things.js';
import { sceneUrl, EDGE } from '../art/scenes.js';
import { handUrl, basketUrl, basketFrontUrl, HAND_TIP, button, star, piece, sprout, flower as flowerArt, book, rotate, WEAR_SLOT, wearOffer, wearBalloon, plank } from '../art/ui.js';
import { letterGlyph } from '../art/things.js';
import { boardSvg } from '../art/puzzles.js';
import { certSvg } from '../art/cert.js';
import { picnicUrl } from '../art/things.js';
import { TIMES, COUNTS, el, sleep, q, onTap, fx, audioUnlock, loadData, today, go, noMenus, rotateGuard } from './kit.js';
import * as voice from './voice_pick.js';
import { LINES, line, GUIDE, EN } from './lines.js';
import { settle, stars, puzzleBoard, growth, isBoss } from './reward.js';
import { applySettings } from './settings.js';
import { load, save } from './state.js';

installDefs(); noMenus(); rotateGuard(svg(rotate(), 120, 120));
const D = await loadData();
let state = load();
applySettings(state);
const id0 = (q.get('id') || 'M01').toUpperCase(), l0 = D.lesson(id0), lesson = l0 && l0.merged ? D.lesson(l0.merged) : l0, id = lesson ? lesson.id : id0, stage = lesson && D.stageOf(lesson);      // 앞 차시에 녹인 차시(M03 · M09)로 들어오면 그 앞 차시를 연다
// 설명과 함께 보기(?guide=1): 어른에게 보여 주는 구경. 단짝이 없어도 돌고(토리), 기록 · 별 · 꽃은 남기지 않는다
// 그냥 해 보기(?try=1, 놀이 지도에서): 자막 없이 아이처럼 하되, 이것도 아무것도 남기지 않는다(아이의 기록과 섞이지 않게)
const guide = q.get('guide') === '1', trial = q.get('try') === '1', visitOnly = guide || trial;
const backTo = q.get('back') === 'map' || (trial && !q.get('back')) ? '../map/' : '../about/';
const lent = visitOnly && !state.buddy;      // 구경에 빌려 온 단짝(아직 알을 고르지 않은 어른): 깨어난 모습으로
if (visitOnly) state = { ...state, buddy: state.buddy || { kind: 'tori', name: '' } };
if (lesson) voice.preload(lesson.id, lesson.review_from || [], lesson.mix || [], 'shell');      // 이 차시(와 되살릴 차시)의 소리 파일을 미리 받는다
if (!state.buddy) go('../isle/');                     // 단짝이 없으면 알 고르기부터
else if (!lesson || !stage) go('../island/');
const kind = (state.buddy && KIND[state.buddy.kind]) ? state.buddy.kind : 'tori', bname = (state.buddy && state.buddy.name) || '';
const board = puzzleBoard(stage.cells || stage.lessons.length, stage.hero), FLOWER_COL = { math: 'sun', korean: 'coral', english: 'grape' };
document.body.classList.add('kids', 'scene-' + stage.scene); if (guide) document.body.classList.add('guide');
const sceneName = (lesson && lesson.scene) || stage.scene;      // 차시가 제 장면을 가질 수 있다(영어 묶음 1 = 놀이 마을 마당)
document.documentElement.style.setProperty('--edge-top', EDGE[sceneName][0]); document.documentElement.style.setProperty('--edge-bottom', EDGE[sceneName][1]);

// ── 글자 카드의 모양: 진행기의 카드에 글씨 대신 그린 글자를 입힌다(획 끝이 둥근 한 가지 모양)
{
  const css = []; for (const L of D.bySubject.korean) for (const ch of L.letters || []) for (const tone of ['coral', 'mint'])
    css.push(`.kids${tone === 'mint' ? '.tone-mint' : ''} .kl-card[data-ch="${ch}"]{background:url("${letterGlyphUrl(ch, tone)}") 50% 46%/78% auto no-repeat,linear-gradient(160deg,#fffdf8 0%,#f6f0e2 100%)}`);
  // 숫자(뜨는 숫자 · 고르기 카드) · 문제용 바구니 · 종: 진행기의 글씨 · 모양 대신 그린 것을 입힌다
  for (let n = 0; n <= 9; n++) css.push(`.kids .kl-numeral[data-n="${n}"],.kids .kl-card[data-num="${n}"]{background:url("${digitUrl(n)}") 50% 46%/78% auto no-repeat,linear-gradient(160deg,#fffdf8 0%,#f6f0e2 100%)}`);
  css.push(`.kids .kl-numeral span,.kids .kl-card[data-num] span{opacity:0}.kids .kl-bin{background:url("${binUrl()}") 50% 100%/100% auto no-repeat;border-radius:0}.kids .kl-bin::before{display:none}.kids .kl-bell{background:url("${bellUrl()}") 50% 50%/contain no-repeat}.kids .kl-bell::before{display:none}`);
  for (const v of Object.keys(MOUTH)) css.push(`.kids .kl-mouth[data-v="${v}"]{background:url("${mouthUrl(v)}") 50% 50%/contain no-repeat;box-shadow:none;border-radius:0}`);
  css.push(`.kids .kl-mouth::after{display:none}.kids .kl-speak{background:url("${speakUrl()}") 50% 50%/contain no-repeat;box-shadow:none}.kids .kl-speak::after{display:none}`);
  document.head.append(el('style', { textContent: css.join('\n') }));
}

// ── 둘레
const disc = (name, label) => el('button', { type: 'button', cls: 'k-btn k-' + name, ariaLabel: label, html: svg(button(name), 100, 100) });
const back = disc('back', '돌아가기'), replay = disc('replay', '다시 듣기');
const pz = el('div', { cls: 'k-pz', ariaHidden: 'true' }), pzInner = el('div', { cls: 'k-pz-in' }); pz.append(pzInner);
const bd = el('div', { cls: 'k-buddy', ariaHidden: 'true' });
const veil = el('div', { cls: 'k-veil' }), endL = el('div', { cls: 'k-end' }), quit = el('div', { cls: 'k-quit', role: 'dialog' });
const startB = el('button', { type: 'button', cls: 'k-btn k-start', ariaLabel: '시작', html: svg(button('next'), 100, 100) });
document.body.append(veil, back, pz, bd, replay, endL, quit);
// 두 줄 자막(구경일 때만): 윗줄 = 지금 하는 일 · 아랫줄 = 이렇게 만든 이유. 걸음마다 바뀐다
const cap = el('div', { cls: 'k-cap', role: 'status' }), capA = el('span'), capB = el('span');
cap.append(el('p', {}, [el('b', { textContent: '지금 하는 일' }), capA]), el('p', {}, [el('b', { textContent: '이렇게 만든 이유' }), capB]));
const caption = async (k) => { const g = GUIDE[k]; if (!guide || !g) return; cap.dataset.step = k; cap.classList.add('swap'); await sleep(250); capA.textContent = g[0]; capB.textContent = g[1]; cap.classList.remove('swap'); };
if (guide) document.body.append(cap);
const pieces = () => (state.stages[stage.id] || {}).pieces || 0;
let pzHave = 0; const drawPz = (have = pieces(), alive = false) => { pzHave = have; pzInner.innerHTML = boardSvg(stage.id, kind, { cols: board.cols, rows: board.rows, have, order: board.order, alive }); };
const boss = isBoss(lesson, { stage });
drawPz();
const drawBuddy = () => { bd.innerHTML = buddySvg(kind, lent ? 'baby' : growth(state), { all: true, wear: state.buddy && state.buddy.wear }); return bd.firstChild; };
let B = drawBuddy();
const face = (f) => setFace(B, f);

// ── 말: 단짝이 제 말을 하는 동안에는 진행기를 잠깐 세운다(진행기의 말이 단짝의 말을 끊지 않게)
let api = null; const holds = new Set();
const hold = (why, v) => { if (v) holds.add(why); else holds.delete(why); if (api) api.pause(holds.size > 0); };
let own = false;
function talk(text) { if (!text) return 0; const ok = voice.say(text); nod(B); return voice.ms(ok, span(text, TIMES.rate)); }
async function buddySays(text, react = 'joy') {
  own = true; hold('talk', true); face(react); const ms = talk(text); await sleep(Math.max(TIMES.talkMin, ms + TIMES.sayGapPad)); own = false; hold('talk', false);
}
const skin = {
  art: (name) => thingUrl(name), bg: sceneUrl(sceneName), basket: basketUrl(kind), basketFront: basketFrontUrl(kind), hand: handUrl(kind), handTip: HAND_TIP,
  say: (t) => voice.say(t), hush: () => { if (!own) voice.hush(); }, fx: (n) => fx(n),
  get wait() { return Math.max(1, +q.get('wait') || TIMES.wait); }, rate: TIMES.rate,
};

// ── 판 하나를 연다: main(본 차시) · side(옆 판). 새싹 자리를 다시 열면 한 계단 아래에서 되살리기 둘 · 같이 하기 다섯
const S = { mode: 'main', round: 0, ended: false, cleanN: 0, slipShown: false, show: [], pending: [] };
window.__k = { S, get api() { return api; }, get state() { return state; }, events: [] };
const log = (t, d) => { window.__k.events.push([t, d]); if (window.__k.events.length > 400) window.__k.events.shift(); };
let obs = null;
function lessonFor(mode) {
  const L = state.lessons[lesson.id] || {};
  if (visitOnly && mode === 'main') return { L: lesson, plan: null };      // 구경은 언제나 본 차시 그대로
  if (mode === 'side') return { L: { ...lesson, material: lesson.side_material || lesson.material, materials: null, review_from: [], voice: { ...lesson.voice, intro: (lesson.voice && lesson.voice.side) || LINES.side } }, plan: COUNTS.side };
  if (L.sprout && !(L.stars > 0)) return { L: { ...lesson, review_from: (lesson.review_from || []).slice(0, 1) }, plan: COUNTS.sprout };
  return { L: lesson, plan: null };
}
function begin(mode) {
  if (api) { api.destroy(); api = null; } if (obs) obs.disconnect();
  S.mode = mode; S.ended = false; S.cleanN = 0; document.body.classList.toggle('tone-mint', mode === 'side' && !!(lesson.side && lesson.side.tone === 'mint'));
  document.body.classList.remove('ended'); endL.replaceChildren(); veil.classList.remove('on'); B.classList.remove('back'); bd.classList.remove('k-front', 'k-watching'); demoing = false; holds.clear(); face('base');
  const { L, plan } = lessonFor(mode), seed = (q.has('seed') ? +q.get('seed') : (Date.now() % 100000) + 1) + S.round * 7 + (mode === 'side' ? 101 : 0);
  api = createLesson({ host: document.getElementById('host'), lesson: L, lessons: D.bySubject[lesson.subject], mode: 'kids', skin, seed, visit: S.round, plan, on: signal });
  if (boss && lesson.subject === 'math') { const mat = el('img', { cls: 'k-picnic', src: picnicUrl(), alt: '', draggable: false }); const st = api.root.querySelector('.kl-stage'); st.insertBefore(mat, st.querySelector('.kl-field')); }      // 고비 판(소풍 바구니): 냇가에 돗자리
  if (boss && lesson.subject === 'korean') makeBridge();      // 고비 판(모음 다리): 아래에 널빤지 여덟 — 혼자 하기 하나를 할 때마다 밝아지고 단짝이 건넌다
  S.round++;
  // 헛누름: 진행기가 물건을 흔들거나(이미 센 것) 맞는 카드를 반짝이면(다른 글자) 단짝이 갸웃한다
  obs = new MutationObserver((ms) => { for (const m of ms) { const c = m.target.classList, was = m.oldValue || ''; if ((c.contains('kl-wiggle') && !was.includes('kl-wiggle')) || (c.contains('kl-flash') && !was.includes('kl-flash'))) { tilt(B); log('slip'); return; } } });
  obs.observe(api.root, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  replay.classList.toggle('dim', !voice.has(lesson.subject === 'english' ? 'en' : 'ko'));
  if (lesson.subject === 'english' && mode === 'main' && S.round === 1) buddySays({ en: EN.hello }, 'joy');      // 영어 섬: 차시의 처음에 「Hello!」
}
// ── 모음 다리(K10): 널빤지 여덟. 혼자 하기의 문제를 하나 끝낼 때마다 널빤지가 밝아지며 그 글자가 새겨지고 작은 단짝이 그 위로 뛴다
let bridge = null;
function makeBridge() {
  const n = (COUNTS.boss && COUNTS.boss.alone) || 8, row = el('div', { cls: 'k-bridge', ariaHidden: 'true' });
  const planks = Array.from({ length: n }, () => { const p = el('div', { cls: 'k-plank', html: svg(plank(false), 120, 60) }); row.append(p); return p; });
  const walker = el('div', { cls: 'k-bwalk', html: buddySvg(kind, growth(state) === 'egg' ? 'baby' : growth(state), { wear: state.buddy && state.buddy.wear }) }); row.append(walker);
  api.root.classList.add('k-bridged'); api.root.querySelector('.kl-stage').append(row); bridge = { planks, walker, k: 0, phase: null, target: null };
}
function stepBridge() {
  if (!bridge || bridge.phase !== 'alone' || bridge.k >= bridge.planks.length) return;
  const p = bridge.planks[bridge.k++], ch = bridge.target;
  p.innerHTML = svg(plank(true) + (ch ? `<g transform="translate(37 7) scale(0.5)">${letterGlyph(ch, 'coral', 15)}</g>` : ''), 120, 60); p.classList.add('lit');
  bridge.walker.style.left = (p.offsetLeft + p.offsetWidth / 2) + 'px'; hop(bridge.walker.firstChild); fx('tap');
}
function signal(type, d) {
  log(type, type === 'done' ? { passed: d.passed, steps: d.steps } : d);
  if (bridge) { if (type === 'phase') bridge.phase = d.name; if (type === 'problem') bridge.target = d.problem && d.problem.target; if (type === 'bead') stepBridge(); }
  if (type === 'phase') {
    caption(d.name);
    if (d.name === 'demo') showDemo();      // 단짝이 무대 가운데로 나와 「잘 봐!」 → 옆으로 비켜서서 지켜본다
    else if (d.name === 'together') { if (demoing) yourTurn(); else face('base'); }      // 보기가 끝났다: 「이제 네 차례!」 하고 제자리로
    else if (d.name === 'alone') { B.classList.add('back'); buddySays(LINES.alone, 'base'); }
    else if (d.name === 'review') { B.classList.remove('back'); buddySays(LINES.review, 'joy'); }      // 끝에서 되살리기: 「아까 했던 것도 해 볼까?」
    else face('base');
  }
  if (type === 'cheer') { face('joy'); hop(B); }      // 동물 친구를 다 모았다: 단짝도 함께 뛴다(「Hello!」는 진행기가 낸다)
  if (type === 'watch') buddySays(LINES.demo, 'curious');      // 다른 조작이 처음 나오는 걸음 앞의 짧은 보기
  if (type === 'problem') { S.slipShown = false; replay.classList.toggle('off', d.phase === 'demo'); if (d.phase === 'together' && d.index === 0) { face('joy'); nod(B); } }
  if (type === 'help') face(d.level >= 2 ? 'cheer' : d.level === 1 ? 'curious' : 'base');
  if (type === 'bead') {
    const li = api.root.querySelectorAll('.kl-beads li')[d.done - 1], clean = li && !li.classList.contains('kl-pale');
    if (clean) { face('joy'); hop(B); S.cleanN++; if (S.cleanN % TIMES.cheerEvery === 0) talk(LINES.cheers[(S.cleanN / TIMES.cheerEvery - 1) % LINES.cheers.length]); setTimeout(() => face('base'), TIMES.faceBack); }
    else { face('base'); nod(B); }
  }
  if (type === 'done') finish(d);
}

// ── 보기의 앞뒤: 단짝이 가운데로 나왔다가(k-front) 옆에서 지켜보고(k-watching) 「이제 네 차례!」 하고 제자리로
let demoing = false;
async function showDemo() {
  demoing = true; hold('demo', true); bd.classList.add('k-front'); await sleep(TIMES.frontIn);
  await buddySays((lesson.voice && lesson.voice.demo) || LINES.demo, 'curious');
  bd.classList.remove('k-front'); bd.classList.add('k-watching'); await sleep(TIMES.frontOut); hold('demo', false);
}
async function yourTurn() {
  demoing = false; hold('turn', true); await buddySays(LINES.yourTurn, 'joy'); hop(B);
  bd.classList.remove('k-front', 'k-watching'); await sleep(TIMES.frontOut); hold('turn', false);
}

// ── 끝
async function finish(result) {
  S.ended = true; const side = S.mode === 'side';
  if (lesson.subject === 'english' && (side || result.passed || result.judged === false)) { face('joy'); hop(B); talk({ en: EN.bye }); await sleep(1100); }      // 영어 섬: 차시의 끝에 「Bye!」
  if (visitOnly) {      // 구경 · 해 보기: 아무것도 저장하지 않고 모으기만 보여 준다
    caption('gather'); document.body.classList.add('ended'); B.classList.remove('back');
    const n = stars(result, false), show = [];
    if (n > 0) show.push({ t: 'stars', n }); if (boss) show.push({ t: 'alive' }, { t: 'cert', stage: stage.id }); else show.push({ t: 'piece' }); if ((lesson.cards || []).length) show.push({ t: 'cards', ids: lesson.cards.map((c) => c.id) });
    S.pending = []; await gather(show); return;
  }
  const r = settle(state, lesson, result, today(), { side, stage, cells: board.cells });
  if (r.next === 'side') { face('curious'); hop(B); await sleep(TIMES.sideGap); begin('side'); return; }      // 벌 없이 바로 옆 판(단짝의 말은 옆 판의 첫 말로)
  state = save(r.state); S.show = r.show; S.pending = r.show.filter((x) => ['flower', 'hatch', 'grow'].includes(x.t));
  document.body.classList.add('ended'); B.classList.remove('back');
  await gather(r.show.filter((x) => !['flower', 'hatch', 'grow'].includes(x.t)));
}
const center = () => { const r = document.getElementById('host').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * 0.42]; };
const art = (inner, w, h, cls) => el('div', { cls, html: svg(inner, w, h) });
async function gather(show) {
  const t0 = performance.now(); veil.classList.add('on'); face('joy'); hop(B); await sleep(TIMES.veilIn);
  for (const s of show) {
    if (s.t === 'stars') {
      const row = el('div', { cls: 'k-stars' }); endL.append(row);
      for (let i = 0; i < s.n; i++) { row.append(art(star(), 120, 120, 'k-star')); fx('star'); await sleep(TIMES.starGap); }
    }
    if (s.t === 'tomorrow') { face('joy'); hop(B); talk(LINES.tomorrow); await sleep(TIMES.sproutHold); }      // 고비 판을 못 함: 벌 없이 「내일 또 하자」
    if (s.t === 'alive') {      // 퍼즐의 남은 조각이 하나씩 맞고 그림이 살아난다(5초)
      pz.classList.add('k-pzbig'); await sleep(700);
      for (let h = pzHave + 1; h <= board.cells; h++) { drawPz(h); fx('pop'); await sleep(240); }
      drawPz(board.cells, true); fx('piece'); face('cheer'); hop(B); talk(LINES.boss); await sleep(TIMES.alive || 5000);
      pz.classList.remove('k-pzbig'); await sleep(600);
    }
    if (s.t === 'cert') {      // 단계 증서: 3초 보여 주고 단짝이 가슴에 안는다. 글은 읽어 준다
      const card = el('div', { cls: 'k-cert', html: certSvg({ subject: lesson.subject, stage: stage.id, kind, wear: (state.buddy && state.buddy.wear) || {}, can_do: stage.can_do, day: today(), name: (state.buddy && state.buddy.name) || '', cols: board.cols, rows: board.rows }) });
      endL.append(card); fx('star'); face('joy'); await sleep(500); talk(stage.can_do); await sleep(TIMES.cert || 3000);
      const b = B.getBoundingClientRect(); card.style.left = (b.left + b.width / 2) + 'px'; card.style.top = (b.top + b.height / 2) + 'px'; card.classList.add('hug'); await sleep(800); card.remove(); hop(B); talk(LINES.cert); await sleep(1200);
    }
    if (s.t === 'wear') await pickWear();      // 둘째 고비부터: 꾸밈 고르기
    if (s.t === 'sprout') { endL.append(art(sprout(), 120, 120, 'k-sprout')); face('joy'); talk(LINES.sprout); await sleep(TIMES.sproutHold); }
    if (s.t === 'piece') {
      const p = art(piece(), 120, 120, 'k-flypiece'), [cx, cy] = center(); p.style.left = cx + 'px'; p.style.top = cy + 'px'; endL.append(p); fx('pop');
      await sleep(TIMES.pieceOut); const t = pz.getBoundingClientRect(); p.style.left = (t.left + t.width / 2) + 'px'; p.style.top = (t.top + t.height / 2) + 'px'; p.classList.add('go');
      await sleep(TIMES.pieceFly); p.remove(); drawPz(pieces() + (visitOnly ? 1 : 0)); pz.classList.remove('got'); void pz.offsetWidth; pz.classList.add('got'); fx('piece'); talk(LINES.piece); await sleep(TIMES.pieceAfter);
    }
    if (s.t === 'cards') {
      const bk = art(book(), 120, 120, 'k-book'); endL.append(bk); await sleep(TIMES.bookIn);
      for (const cid of s.ids) {
        const c = (lesson.cards || []).find((x) => x.id === cid); if (!c) continue;
        const im = el('img', { cls: 'k-flycard', src: cardUrl(c), alt: '', draggable: false }), [cx, cy] = center(); im.style.left = cx + 'px'; im.style.top = cy + 'px'; endL.append(im);
        await sleep(60); const b = bk.getBoundingClientRect(); im.style.left = (b.left + b.width / 2) + 'px'; im.style.top = (b.top + b.height / 2) + 'px'; im.classList.add('go');
        await sleep(TIMES.cardGap + TIMES.cardFly); im.remove(); bounceEl(bk); fx('tap');
      }
    }
  }
  const left = TIMES.endTotal - (performance.now() - t0) - 1600; await sleep(Math.max(TIMES.pairMin, Math.min(TIMES.pairMax, left)));
  const again = disc('again', '한 번 더'), home = disc('home', '그만하기'); const pair = el('div', { cls: 'k-pair' }, show.some((x) => x.t === 'tomorrow') ? [home] : [again, home]); endL.append(pair);      // 고비 판을 못 한 날은 「그만하기」만(내일 또)
  onTap(again, () => { clearInterval(idleT); begin('main'); });
  onTap(home, () => { clearInterval(idleT); leave(true); });
  let idle = 0; const idleT = setInterval(() => { idle += 1000; if (idle >= TIMES.idleHint) { bounceEl(home); idle = TIMES.idleHint - 3000; } }, 1000);
  window.__k.endMs = Math.round(performance.now() - t0);
}
// ── 꾸밈 고르기(40번 11절): 풍선 셋에 꾸밈이 하나씩. 누르면 단짝이 걸쳐 본다 · 초록 동그라미로 정한다. 고르지 않은 것은 다음에 다시 나온다
async function pickWear() {
  const owned = (state.buddy && state.buddy.owned) || [], offer = wearOffer(owned); if (!offer.length) return;
  const wear0 = (state.buddy && state.buddy.wear) || {}, box = el('div', { cls: 'k-wearpick' }); endL.append(box);
  const big = el('div', { cls: 'k-wearbuddy', html: buddySvg(kind, 'grown', { face: 'joy', wear: wear0 }) }); box.append(big);
  const ok = disc('ok', '이걸로'); let tried = null;
  const bs = offer.map((it, i) => { const b = el('button', { type: 'button', cls: 'k-balloon k-wb', ariaLabel: '꾸밈', html: svg(wearBalloon(it, i), 120, 170) }); b.dataset.it = it; b.style.left = [8, 22, 70][i] + '%'; b.style.top = [14, 44, 22][i] + '%'; box.append(b); return b; });
  face('curious'); talk(LINES.wear);
  await new Promise((res) => {
    for (const b of bs) onTap(b, () => { tried = b.dataset.it; bs.forEach((x) => x.classList.toggle('picked', x === b)); big.innerHTML = buddySvg(kind, 'grown', { face: 'joy', wear: { ...wear0, [WEAR_SLOT[tried]]: tried } }); hop(big.firstChild); fx('pop'); if (!ok.isConnected) box.append(el('div', { cls: 'k-pair one' }, [ok])); });
    onTap(ok, () => { if (tried) res(); });
  });
  state.buddy = { ...state.buddy, owned: [...owned, tried], wear: { ...wear0, [WEAR_SLOT[tried]]: tried } }; state = save(state); log('wear', tried);
  ok.parentNode && ok.parentNode.remove(); bs.forEach((b) => b.classList.add(b.dataset.it === tried ? 'up' : 'gone')); fx('star'); face('cheer'); hop(big.firstChild); B = drawBuddy(); hop(B);
  await sleep(1600); box.remove();
}
const bounceEl = (n) => { n.classList.remove('bnc'); void n.offsetWidth; n.classList.add('bnc'); };

// ── 나가기. 끝에서 「그만하기」면 꽃 · 깨어남을 보고 섬 지도로. 가운데서 나가면 그 차시는 한 것으로 치지 않는다
async function leave(finished) {
  if (api) api.pause(true);
  if (finished) for (const s of S.pending) await scene(s);
  if (visitOnly) { go(backTo); return; }
  go(`../island/?s=${stage.id}&from=${lesson.id}`);
}
async function scene(s) {
  endL.replaceChildren(); const box = el('div', { cls: 'k-scene' }); endL.append(box); veil.classList.add('on', 'deep');
  if (s.t === 'flower') {
    const f = art(flowerArt(s.shape, FLOWER_COL[s.subject] || 'coral', s.kind === 'plain' ? null : s.kind), 120, 120, 'k-bloom'); box.append(f); fx('bloom'); talk(LINES.flower); await sleep(TIMES.flower);
  } else {
    const k = el('div', { cls: 'k-hatch', html: buddySvg(kind, 'egg', { crack: true }) }); box.append(k); await sleep(TIMES.hatch * 0.45);
    k.innerHTML = buddySvg(kind, s.t === 'hatch' ? 'baby' : 'grown', { face: 'joy' }); hop(k.firstChild); fx('right'); talk(s.t === 'hatch' ? LINES.hatch : LINES.grow); await sleep(TIMES.hatch * 0.55 + 400);
    B = drawBuddy();
  }
}

// ── 돌아가기: 단짝이 「그만할까?」 — 집 그림(나가기) · 초록 동그라미(계속)
onTap(back, () => {
  if (S.ended || quit.classList.contains('on')) return; hold('quit', true); face('curious');
  const home = disc('home', '나가기'), ok = disc('ok', '계속하기'); quit.replaceChildren(el('div', { cls: 'k-pair' }, [home, ok])); quit.classList.add('on');
  own = true; talk(LINES.quit); setTimeout(() => { own = false; }, 300);
  onTap(home, () => leave(false));
  onTap(ok, () => { quit.classList.remove('on'); quit.replaceChildren(); face('base'); hold('quit', false); });
});
onTap(replay, () => { if (api) api.replay(); bounceEl(replay); });
onTap(bd, () => { hop(B); });      // 단짝을 누르면 폴짝(말은 없다)

// ── 시작: 소리는 아이가 한 번 눌러야 열린다(브라우저의 규칙). 이미 열려 있으면 바로
await voice.init();
const ready = () => { voice.unlock(); audioUnlock(); };
if (navigator.userActivation && navigator.userActivation.hasBeenActive) { ready(); begin('main'); }
else {
  const still = el('div', { cls: 'kl' }, [el('div', { cls: 'kl-stage' }, [el('img', { cls: 'kl-bg', src: skin.bg, alt: '' }), el('img', { cls: 'kl-basket', src: skin.basket, alt: '' }), el('img', { cls: 'kl-basket', src: skin.basketFront, alt: '' })])]);
  if (lesson.subject === 'korean') still.dataset.shelf = '1'; if (lesson.subject === 'english') still.dataset.bare = '1';      // 국어는 바구니 없이 선반만 · 영어는 둘 다 없이
  document.getElementById('host').append(still); document.body.append(startB); document.body.classList.add('waiting'); face('joy');
  onTap(startB, () => { ready(); startB.remove(); still.remove(); document.body.classList.remove('waiting'); begin('main'); });
}
