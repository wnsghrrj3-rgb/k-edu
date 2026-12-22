// /kids/isle/ — 처음 온 아이는 알 고르기 → 이름 → 내 마당. 다음부터는 바로 내 마당.
// 내 마당: 위 정원 띠(누르면 꽃밭) · 가운데 섬 셋(오늘 할 섬이 통통) · 왼쪽 아래 단짝 · 오른쪽 아래 도감 책 · 오른쪽 위 어른 자물쇠(꾹)
// 이 화면에는 글자가 없다(「가」 · 「3」 · 「A」 바위는 그림).
import { installDefs, KINDS, svg } from '../art/defs.js';
import { buddySvg, setFace, hop, tilt, nod, FACE_NAMES } from '../art/buddy.js';
import { island, button, flower as flowerArt, book, hand, rotate, WEAR, WEAR_SLOT } from '../art/ui.js';
import { placeUrl, balloonSvg } from '../art/places.js';
import { cloud } from '../art/scenes.js';
import { TIMES, el, sleep, q, onTap, onHold, wiggle, fx, audioUnlock, loadData, today, go, noMenus, rotateGuard } from './kit.js';
import * as voice from './voice_pick.js';
import { LINES, line, NAMES, ADULT_BAND, NO_EN } from './lines.js';
import { todaySubject, growth, daysBetween } from './reward.js';
import { applySettings } from './settings.js';
import { load, save, kept } from './state.js';
import { span } from '../engine/voice.js';

installDefs(); noMenus(); rotateGuard(svg(rotate(), 120, 120));
const D = await loadData(); await voice.init(); voice.preload('shell');
let state = load(); const day = today();
applySettings(state);
const stageEl = el('div', { cls: 'k-stage' }); document.body.append(stageEl);
const disc = (name, label, cls = '') => el('button', { type: 'button', cls: 'k-btn k-' + name + ' ' + cls, ariaLabel: label, html: svg(button(name), 100, 100) });
const at = (node, l, t, w) => { node.style.left = l + '%'; node.style.top = t + '%'; if (w != null) node.style.width = w + '%'; stageEl.append(node); return node; };
const talk = (t) => { const ok = voice.say(t); return ok ? voice.ms(ok, span(t, TIMES.rate)) + TIMES.sayGapPad : 600; };
// 소리는 아이가 한 번 눌러야 열린다. 처음 누름 때 열고, 미뤄 둔 말을 한다
let queued = null, opened = !!(navigator.userActivation && navigator.userActivation.hasBeenActive);
const say = (t) => { if (opened) return talk(t); queued = t; return 600; };
document.addEventListener('pointerdown', () => { if (opened) return; opened = true; voice.unlock(); audioUnlock(); if (queued) { const t = queued; queued = null; setTimeout(() => talk(t), 60); } }, { capture: true });
window.__y = { get state() { return state; } };

// ── 손 그림(가리키기)
const handEl = el('div', { cls: 'k-hand', ariaHidden: 'true', html: svg(hand(state.buddy ? state.buddy.kind : 'tori'), 200, 200) });
function point(target, once = false) {
  if (!target) { handEl.classList.remove('on'); return; } const s = stageEl.getBoundingClientRect(), r = target.getBoundingClientRect();
  handEl.style.left = ((r.left + r.width * 0.55 - s.left) / s.width * 100 - 2.6) + '%'; handEl.style.top = ((r.top + r.height * 0.45 - s.top) / s.height * 100 - 2.2) + '%';
  stageEl.append(handEl); handEl.classList.add('on'); handEl.classList.toggle('tapme', once);
}

if (!state.buddy) pick(); else yardScreen();
// 어른용 띠 한 줄(짧은 설명): 첫 차시를 끝까지 마칠 때까지만. 그 뒤로는 부모 기록 안의 「이곳 소개」로
if (!Object.values(state.lessons || {}).some((L) => L && L.done)) {
  const band = el('div', { cls: 'k-band', role: 'note' }, [el('span', { textContent: ADULT_BAND }), el('a', { href: '../about/', textContent: '자세히' })]);
  document.body.append(band);
}

// 영어 음성이 없는 기기: 영어 섬은 구름에 가린 채 열지 않고, 어른에게 위쪽에 한 줄로 알린다
if (state.buddy && (D.bySubject.english || []).length && !voice.hasVoice('en')) document.body.append(el('div', { cls: 'k-band k-note', role: 'note' }, [el('span', { textContent: NO_EN })]));

// ════ 알 고르기
async function pick() {
  document.body.classList.add('pick');
  stageEl.append(el('img', { cls: 'k-bg', src: placeUrl('meadow'), alt: '' }));
  const eggs = KINDS.map((k, i) => { const e = el('button', { type: 'button', cls: 'k-egg', ariaLabel: '알', html: buddySvg(k, 'egg') }); e.dataset.k = k; at(e, 22 + i * 22, 38, 16); e.style.animationDelay = (i * 0.4) + 's'; return e; });
  say(LINES.pickEgg); await sleep(TIMES.eggPoint); point(eggs[1], true); setTimeout(() => point(null), TIMES.eggPointHide);
  let chosen = null; const ok = disc('ok', '이 알로'), undo = disc('back', '다시 고르기'); const pair = el('div', { cls: 'k-pair' }, [undo, ok]);
  for (const e of eggs) onTap(e, () => {
    point(null); chosen = e.dataset.k; fx('pop'); eggs.forEach((x) => { x.classList.toggle('front', x === e); x.classList.toggle('behind', x !== e); });
    hop(e.firstChild); if (!pair.isConnected) document.body.append(pair);
  });
  onTap(undo, () => { chosen = null; eggs.forEach((x) => x.classList.remove('front', 'behind')); pair.remove(); });
  onTap(ok, () => { if (!chosen) return; pair.remove(); eggs.forEach((x) => { if (x.dataset.k !== chosen) x.classList.add('gone'); else x.classList.add('hug'); }); fx('right'); setTimeout(() => naming(chosen, eggs.find((x) => x.dataset.k === chosen)), 900); });
}
// ════ 이름: 소리 이름 풍선 여덟(누르면 읽어 준다) · 어른은 연필(꾹)로 쳐 넣는다(여섯 자까지)
async function naming(kind, eggEl) {
  say(LINES.askName);
  let chosen = null; const balloons = NAMES.map((n, i) => {
    const b = el('button', { type: 'button', cls: 'k-balloon', ariaLabel: n, html: balloonSvg(n) }); b.dataset.n = n;
    at(b, 0, 0, 8.4); b.style.animationDelay = (-i * 0.7) + 's'; return b;
  });
  // 왼쪽에 넷, 오른쪽에 넷(가운데는 알)
  balloons.forEach((b, i) => { const side = i < 4 ? 0 : 1, j = i % 4; b.style.left = (side ? 66 + (j % 2) * 13 : 8 + (j % 2) * 13) + '%'; b.style.top = (8 + Math.floor(j / 2) * 36 + (j % 2) * 8) + '%'; });
  const ok = disc('ok', '이 이름으로'), pencil = disc('pencil', '어른: 이름 쳐 넣기(꾹)', 'k-adult');
  document.body.append(pencil);
  for (const b of balloons) onTap(b, () => { chosen = b.dataset.n; balloons.forEach((x) => x.classList.toggle('picked', x === b)); talk(chosen); fx('pop'); if (!ok.isConnected) document.body.append(el('div', { cls: 'k-pair one' }, [ok])); });
  onHold(pencil, TIMES.adultHold, () => {
    const inp = el('input', { type: 'text', maxLength: 6, cls: 'k-nameinput', ariaLabel: '단짝 이름(여섯 자까지)' }); const done = disc('ok', '정하기');
    const box = el('div', { cls: 'k-adultbox' }, [inp, done]); document.body.append(box); inp.focus();
    onTap(done, () => { const v = inp.value.trim().slice(0, 6); box.remove(); if (v) { chosen = v; finish(); } });
  }, () => wiggle(pencil));
  onTap(ok, () => { if (chosen) finish(); });
  async function finish() {
    document.querySelectorAll('.k-pair, .k-adult').forEach((n) => n.remove()); balloons.forEach((b) => b.classList.add(b.dataset.n === chosen ? 'up' : 'gone'));
    state.buddy = { kind, name: chosen, wear: { head: null, neck: null, back: null }, owned: [] }; state.seen = { ...state.seen, egg: true }; state.visits = { last: day }; save(state);
    eggEl.innerHTML = buddySvg(kind, 'egg', { crack: true }); eggEl.classList.add('shake'); fx('right');
    await sleep(say(line('named', chosen)) + 400); go('./');
  }
}

// ════ 내 마당
function yardScreen() {
  document.body.classList.add('yard');
  stageEl.append(el('img', { cls: 'k-bg', src: placeUrl('yard'), alt: '' }));
  const k = state.buddy.kind, name = state.buddy.name, stage = growth(state), subj = todaySubject(state, day);
  // 정원 띠: 최근 열두 송이(왼쪽부터 핀다). 누르면 꽃밭
  const strip = el('button', { type: 'button', cls: 'k-strip', ariaLabel: '정원' }); const last12 = state.garden.slice(-12), COL = { math: 'sun', korean: 'coral', english: 'grape' };
  // 핀 꽃만 놓는다(빈 자리로 「이만큼 남았다」를 말하지 않는다 — 다섯 숨 문장에 없는 것)
  for (const g of last12) strip.append(el('i', { cls: 'f', html: svg(flowerArt(g.shape || 0, COL[g.subject] || 'coral', g.kind === 'plain' ? null : g.kind), 120, 120) }));
  at(strip, 3, 2.5, 52); onTap(strip, () => gardenView());
  // 섬 셋: 한글 · 수 · 영어. 아래 단계 구슬(넘은 단계는 찬다)
  const soon = (s) => !(D.bySubject[s] || []).length || (s === 'english' && !voice.hasVoice('en'));      // 차시가 없거나(영어는 영어 음성이 없으면) 아직 열지 않는 섬
  const isles = {}; [['korean', 8], ['math', 33], ['english', 58]].forEach(([s, x]) => {
    const n = D.subjects[s].stages, cleared = D.stages.filter((g) => g.subject === s && state.stages[g.id] && state.stages[g.id].cleared).length;
    const b = el('button', { type: 'button', cls: 'k-isle' + (s === subj ? ' today' : '') + (soon(s) ? ' soon' : ''), ariaLabel: D.subjects[s].name, html: svg(island(s), 360, 300) });
    if (soon(s)) b.append(el('span', { cls: 'k-veilcloud', html: svg(cloud(10, 40, 1.25, 'k-c') + cloud(120, 14, 1.5, 'k-c') + cloud(236, 44, 1.2, 'k-c'), 380, 170) }));      // 구름에 반쯤 가림
    const beads = el('span', { cls: 'k-sbeads' }); for (let i = 0; i < n; i++) beads.append(el('i', { cls: i < cleared ? 'on' : '' })); b.append(beads);
    at(b, x, 22, 33 - 1); isles[s] = b;
    onTap(b, () => {
      if (soon(s)) { wiggle(b); face(B, 'curious'); say(LINES.soon); return; }
      fx('tap'); b.classList.add('go'); setTimeout(() => go('../island/?subject=' + s), TIMES.tapGo);
    });
  });
  // 단짝: 누르면 뛰고 제 이름을 말한다. 세 번째부터는 표정이 돌아간다
  const bd = el('button', { type: 'button', cls: 'k-ybuddy', ariaLabel: name, html: buddySvg(k, stage, { all: true, wear: state.buddy.wear }) }); at(bd, 4, 58, 15);
  const B = bd.firstChild; let taps = 0;
  if (stage === 'egg') B.classList.add('crackle');
  onTap(bd, () => { taps++; hop(bd.firstChild); if (taps >= 3) setFace(bd.firstChild, FACE_NAMES[1 + (taps % 4)]); say(line('helloBuddy', name)); });
  // 옷장(40번 11절): 받은 꾸밈이 있으면 단짝을 꾹 눌러 갈아입힌다. 자리마다 하나 — 누르면 걸치고 · 걸친 것을 누르면 벗는다
  if (stage === 'grown' && (state.buddy.owned || []).length) onHold(bd, TIMES.adultHold, () => {
    if (document.querySelector('.k-wardrobe')) return; let w = { head: null, neck: null, back: null, ...(state.buddy.wear || {}) };
    const big = el('div', { cls: 'k-wbuddy', html: buddySvg(k, 'grown', { face: 'joy', wear: w }) }), items = el('div', { cls: 'k-witems' }), ok = el('button', { type: 'button', cls: 'k-btn k-ok', ariaLabel: '다 했어', html: svg(button('ok'), 100, 100) });
    const box = el('div', { cls: 'k-wardrobe' }, [big, items, el('div', { cls: 'k-pair one' }, [ok])]); document.body.append(box); fx('pop');
    const draw = () => { big.innerHTML = buddySvg(k, 'grown', { face: 'joy', wear: w }); items.querySelectorAll('.k-witem').forEach((b) => b.classList.toggle('on', w[WEAR_SLOT[b.dataset.it]] === b.dataset.it)); };
    for (const it of state.buddy.owned) { const b = el('button', { type: 'button', cls: 'k-witem', ariaLabel: '꾸밈', html: svg(WEAR[it](), 120, 120) }); b.dataset.it = it; items.append(b);
      onTap(b, () => { const sl = WEAR_SLOT[it]; w = { ...w, [sl]: w[sl] === it ? null : it }; draw(); hop(big.firstChild); fx('tap'); }); }
    draw();
    onTap(ok, () => { state.buddy = { ...state.buddy, wear: w }; save(state); box.remove(); bd.innerHTML = buddySvg(k, stage, { all: true, wear: w }); hop(bd.firstChild); fx('right'); });
  });
  // 도감 책: 새 카드가 있으면 반짝
  const bk = el('button', { type: 'button', cls: 'k-ybook' + ((state.cards.length > ((state.seen && state.seen.cards) || 0)) ? ' new' : ''), ariaLabel: '도감', html: svg(book(), 120, 120) }); at(bk, 84, 66, 11);
  onTap(bk, () => { fx('tap'); go('../book/'); });
  // 어른 자물쇠(꾹 0.8초). 처음 차시를 마치고 돌아왔는데 기기에 남기기가 꺼져 있으면 한 번 반짝
  const lock = disc('lock', '어른(꾹 누르기)', 'k-adult'); document.body.append(lock);
  onHold(lock, TIMES.adultHold, () => go('../parent/'), () => wiggle(lock));
  if (!kept() && Object.keys(state.lessons).length && !(state.seen && state.seen.lockHint)) { lock.classList.add('flash'); state.seen = { ...state.seen, lockHint: true }; }
  const target = isles[subj || 'math'];
  // 인사: 그날 첫 들어옴 · 이틀 넘게 쉬었으면 「보고 싶었어!」
  const lastVisit = state.visits && state.visits.last, gap = lastVisit ? daysBetween(lastVisit, day) : 0;
  (async () => {
    const hints = (state.seen && state.seen.isleHint) || 0;
    if (hints < TIMES.isleHintTimes && subj) {      // 짧은 설명: 처음 세 번은 할 일을 한 마디로 + 손 그림이 오늘 할 섬을 가리킨다
      state.seen = { ...state.seen, isleHint: hints + 1, helloDay: day }; save(state);
      await sleep(TIMES.hello); say(LINES.tapIsle); point(target);
    } else if (lastVisit !== day || !(state.seen && state.seen.helloDay === day)) {      // 그 뒤로는 인사만
      await sleep(TIMES.hello); if (gap > 2) { say(LINES.missed); } else { const w = say(line('hello', name)); await sleep(w); hop(B); say(line('helloBuddy', name)); }
      state.seen = { ...state.seen, helloDay: day };
    }
    state.visits = { last: day }; save(state);
  })();
  // 12초 동안 아무것도 안 하면: 손 그림이 오늘 할 섬을 가리킨다(처음 세 번은 들어오자마자 — 위)
  let idle = 0; document.addEventListener('pointerdown', (e) => { idle = 0; if (!e.target.closest('.k-isle')) return; point(null); });
  setInterval(() => { idle += 1000; if (idle === TIMES.idleHint && subj) point(target); }, 1000);
}
const face = (B, f) => setFace(B, f);

// ════ 꽃밭: 핀 차례대로 줄지어 있고, 단짝이 그 사이를 걷는다. 하는 일은 없다
function gardenView() {
  const COL = { math: 'sun', korean: 'coral', english: 'grape' };
  const box = el('div', { cls: 'k-garden' }), inner = el('div', { cls: 'k-stage k-gstage' }); box.append(inner);
  inner.append(el('img', { cls: 'k-bg', src: placeUrl('meadow'), alt: '' }));
  const per = 10, all = state.garden;
  all.forEach((g, i) => { const f = el('i', { cls: 'k-gf', html: svg(flowerArt(g.shape || 0, COL[g.subject] || 'coral', g.kind === 'plain' ? null : g.kind), 120, 120) }); const r = Math.floor(i / per), c = i % per; f.style.left = (6 + c * 9 + (r % 2) * 4) + '%'; f.style.top = (48 + r * 12) % 92 + '%'; f.style.animationDelay = (i * 0.04) + 's'; inner.append(f); });
  const walker = el('div', { cls: 'k-walker', html: buddySvg(state.buddy.kind, growth(state), { wear: state.buddy.wear }) }); inner.append(walker);
  const back = disc('home', '내 마당'); box.append(back); onTap(back, () => box.remove());
  document.body.append(box); if (all.length) say(LINES.flower);
}
