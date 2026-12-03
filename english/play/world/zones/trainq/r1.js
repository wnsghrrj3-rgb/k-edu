/* 기차 배달부 V3 · R1 「꼬마 기관사가 되어 보자!」 — 준호 2026-12-03 지시서(V3 전면 재설계).
 * 「게임에 영어 문제를 끼운다」가 아니라 「가르친다 → 되풀이한다 → 떠올린다 → 문장으로 넓힌다 → 기차 모험에서 쓴다 → 확인한다」.
 * 낱말 넷(Go · Stop · House · Farm)을 둘씩 묶어 배운다. 역의 일곱 걸음:
 *   ① 오늘의 영어 ② 낱말 만나기 ③ 함께 연습 ④ 영어 미니 놀이터 ⑤ 문장 배우기 ⑥ 기차 모험 ⑦ 나의 영어 수첩
 * 낱말마다의 기록 = engine/wordlog.js(종류 여덟 · 혼자/도움받아/틀림 · 헷갈린 낱말 · 다음 복습 날).
 * 틀리면: 1번 → 다시 들려준다 · 2번 → 그림 · 뜻 · 움직임을 다시 이어 보여 준다 · 3번 → 그 낱말의 짧은 다시 배우기 → 자리와 그림을 바꿔 다시 묻는다.
 * 고를 것의 자리는 물음마다 섞이고, 집과 농장은 색 · 크기가 다른 여러 그림으로 나온다(그림 하나를 외워서는 못 고른다).
 * 영어 목소리 · 우리말 안내는 기기 음성(임시). 말하기는 브라우저 음성 인식이 되는 곳에서만 「인식됨」으로 적고, 아니면 「말해 봄」으로만 적는다.
 * 확인용: ?fast(기다림을 줄인다) · ?part=A|B|C|D|E|F(그 마디부터) · ?mute · ?fresh(기록을 쓰지 않는다) · window.__v3 
 * 2026-12-03: 역마다 같은 것은 engine/v3.js(말 · 단추 판 · 고르기 · 잇기 · 따라 말하기 · 수첩)와 ./rail.js(무대 · 기차 · 내릴 곳 · 세우기)로 뺐다 — R2 와 같이 쓴다. */
import { tone, chirp, unlock } from '../../engine/sound.js';
import { createV3, wait, shuffle, pickOf, chime } from '../../engine/v3.js?v=2';
import { createRail, makeStopAt, T } from './rail.js?v=2';

// ───────────────────────── 자료(R1) ─────────────────────────
const PIC = f => new URL('../../assets/trainq/' + f, import.meta.url).href;
const W = {
  go:    { text: 'Go',    ko: '가다 · 출발', pics: ['k_go.png'] },
  stop:  { text: 'Stop',  ko: '멈추다',     pics: ['k_stop.png'] },
  house: { text: 'House', ko: '집',         pics: ['k_house.png', 'k_house_blue.png', 'k_house_green.png', 'k_house_yellow.png', 'k_house_red.png'], tints: ['#f5f2ec', '#4E9BE8', '#6CC070', '#FFD24A', '#E8574E'] },
  farm:  { text: 'Farm',  ko: '농장',       pics: ['k_farm.png', 'k_farm_red.png', 'k_farm_blue.png', 'k_farm_yellow.png', 'k_farm_green.png'], tints: ['#f5f2ec', '#E8574E', '#4E9BE8', '#FFD24A', '#6CC070'] },
};
const WORDS = Object.keys(W);
const SENT = { go: { house: 'Go to the house.', farm: 'Go to the farm.' }, stop: { house: 'Stop at the house.', farm: 'Stop at the farm.' } };
const SENT_KO = { go: { house: '집으로 가자!', farm: '농장으로 가자!' }, stop: { house: '집 앞에서 멈춰!', farm: '농장 앞에서 멈춰!' } };

// ───────────────────────── 무대 · 틀 ─────────────────────────
const rail = await createRail(), { R, stage, gogo, signal, cover, lamp, glow, xOf, clearPlaces, popP, setRider, runTrain, stopTrain, until, v1 } = rail;
const tintOf = (key, variant) => variant ? W[key].tints[variant % W[key].tints.length] : null;
const addPlace = (key, s, variant = 0) => rail.addPlace(key, s, tintOf(key, variant)), driveTo = (key, variant = 0) => rail.driveTo(key, tintOf(key, variant));
const picOf = (w, i) => W[w].pics[(i ?? Math.floor(Math.random() * W[w].pics.length)) % W[w].pics.length];
const v3 = createV3({ id: 'R1', W, R, gogo, art: (w, i) => `<img src="${PIC(picOf(w, i))}" alt="">`,
  /** 그 낱말의 뜻이 무대에서 일어난다: Go → 기차가 간다 · Stop → 기차가 선다 */
  demo(w) { if (w === 'go') { runTrain(); return async quick => { if (!quick) await wait(0.6); stopTrain(); }; } if (w === 'stop') stopTrain(); },
  reteachLine: w => w === 'go' || w === 'stop' ? '**Go** 는 움직이는 거고, **Stop** 은 멈추는 거야. 다시 같이 해 보자!' : null,
  answer(x, right) {
    if (x.kind === 'explore' && x.tap) { const w = x.need.house ? 'house' : 'farm'; x.tap(w); return 'explore:' + w; }
    if (x.kind === 'timing' && x.press) { const p = R.places.find(q => (right ? q.key === x.answer : q.key !== x.answer) && Math.abs(xOf(q) - T.AT) < T.WIN * 0.7); if (p && R.v > 0.5) { x.press(); return 'timing'; } return 'wait'; } } });
const { log, tray, showEl, gogoSay, en, enWord, setStep, note, clearTray, optEl, tapOne, optWord, choose, sayAfter, link, extra, confetti } = v3;
const stopAtBase = makeStopAt(rail, v3);
/** 달리는 기차를 「그 곳 앞에서」 세운다 — 집과 농장이 번갈아 지나간다. */
function stopAt(target, type, sayIt, support = 'none') { let flip = Math.random() < 0.5;
  return stopAtBase(target, type, sayIt, support, { stopOpt: optWord('stop', 0), spawn: next => { const key = flip ? target : (target === 'house' ? 'farm' : 'house'); flip = !flip; return addPlace(key, next, 1 + Math.floor(Math.random() * 4)); } }); }

// ───────────────────────── 마디 A: Go · Stop ─────────────────────────
const GS = (support, extra = {}) => ['go', 'stop'].map(w => optWord(w, 0, extra));
async function partA() {
  setStep(1); clearPlaces(); stage.view({ AIM: [0.2, 1.5, -1], TILT: 12, HALF_W: 6.2 }, 4);
  await gogoSay('꼬마 기관사가 되려면 기차를 움직이는 영어부터 배워야 해!');
  // A-1 · A-2 눌러서 뜻 알기: Go → 기차가 간다 · Stop → 기차가 선다(두 번씩)
  await gogoSay('**Go** 를 눌러 봐!');
  for (const w of ['go', 'stop', 'go', 'stop']) {
    clearTray(); const els = GS().map(o => { const e = optEl(o, 'full'); tray.appendChild(e); if (o.id === w) e.classList.add('ring'); return { e, id: o.id }; });
    R.expect = { kind: 'tap', answer: w }; let p; do { p = await tapOne(els); if (p.id !== w) { p.e.classList.add('no'); setTimeout(() => p.e.classList.remove('no'), 400); } } while (p.id !== w);
    if (w === 'go') runTrain(); else stopTrain(); await enWord(w); note(w, 'manip'); note(w, 'hear'); await wait(w === 'go' ? 1.1 : 0.4);
    if (w === 'go') await gogoSay('기차가 가네! 이번엔 **Stop**!'); else if (R.v === 0 && els) await gogoSay('멈췄다! 한 번 더 — **Go**!');
  }
  clearTray(); await sayAfter('go'); await sayAfter('stop');                             // A-6
  // A-3 함께 연습: 고고가 먼저, 그다음 같이
  setStep(2); await gogoSay('내가 먼저 해 볼게. 잘 봐!');
  for (const w of ['go', 'stop']) { await enWord(w); if (w === 'go') runTrain(); else stopTrain(); note(w, 'hear'); await wait(1.2); }
  await gogoSay('이번엔 같이 해 보자!');
  for (const w of ['go', 'stop']) await choose({ word: w, type: 'listen', support: 'full', options: GS(), ask: slow => enWord(w, { slow }), onRight: async () => { if (w === 'go') runTrain(); else stopTrain(); await enWord(w); await wait(0.6); } });
  // A-4 듣고 누르기: 도움이 줄어든다(글자와 뜻 → 그림만)
  setStep(3); await gogoSay('이제 잘 듣고 눌러 봐!');
  const seq = ['go', 'stop', 'stop', 'go'], sup = ['label', 'label', 'none', 'none'];
  for (let i = 0; i < seq.length; i++) { const w = seq[i]; if (w === 'stop' && R.to === 0) { runTrain(); await wait(0.8); } if (w === 'go' && R.to > 0) { stopTrain(); await wait(0.5); }
    await choose({ word: w, type: 'listen', support: sup[i], options: GS(), ask: slow => en(W[w].text + '!', { slow, hide: sup[i] === 'none' && !slow }), onRight: async () => { if (w === 'go') runTrain(); else stopTrain(); await enWord(w); await wait(0.5); } }); }
  // A-5 움직이는 기차 · 멈춘 기차: 보고 맞는 소리를 고른다(그림 → 영어 떠올리기)
  await gogoSay('기차를 잘 봐. 어느 말일까? 눌러서 들어 보고 골라!');
  for (const w of shuffle(['go', 'stop']).concat(shuffle(['go', 'stop']))) { if (w === 'go') runTrain(); else stopTrain(); await wait(0.9);
    await choose({ word: w, type: 'recall', support: 'none', confirm: true, options: ['go', 'stop'].map(x => ({ id: x, kind: 'sound', label: W[x].text })), ask: async () => {}, onRight: async () => { await enWord(w); } }); }
  stopTrain();
  // 글자와 뜻 잇기
  await gogoSay('글자와 그림을 이어 봐!');
  await link(['go', 'stop'].map(w => ({ id: w, kind: 'word', label: W[w].text })), ['go', 'stop'].map(w => optWord(w, 0)), 'text', 'none');
  // A-7 신호등 놀이: 처음엔 색이 도와주고, 그다음엔 가려서 귀로만(A-8)
  await gogoSay('신호등 놀이! 처음엔 불빛이 도와줄게.');
  signal.visible = true; lamp(signal, 'red', false); lamp(signal, 'green', false);
  const sig = async (w, hint) => { cover.visible = !hint; lamp(signal, 'green', hint && w === 'go'); lamp(signal, 'red', hint && w === 'stop'); if (w === 'stop' && R.to === 0) { runTrain(); await wait(0.8); } if (w === 'go' && R.to > 0) { stopTrain(); await wait(0.4); }
    await choose({ word: w, type: 'listen', support: hint ? 'label' : 'none', options: GS(), ask: slow => en(W[w].text + '!', { slow, hide: !hint && !slow }), onRight: async () => { if (w === 'go') runTrain(); else stopTrain(); await enWord(w); await wait(0.5); } }); };
  await sig('go', true); await sig('stop', true);
  await gogoSay('이번엔 불빛을 가릴게. 귀로만 들어 봐!');
  for (const w of shuffle(['go', 'stop', pickOf(['go', 'stop'])])) await sig(w, false);
  stopTrain(); signal.visible = false; cover.visible = false;
  await extra(['go', 'stop'], w => choose({ word: w, type: 'listen', support: 'label', options: GS(), ask: slow => enWord(w, { slow }), onRight: async () => { if (w === 'go') runTrain(); else stopTrain(); await enWord(w); await wait(0.4); } }));
  stopTrain(); await gogoSay('이제 **Go** 와 **Stop** 을 듣고 기차를 움직일 수 있네!');
}

// ───────────────────────── 마디 B: House · Farm ─────────────────────────
const HF = (i, extraO = {}) => ['house', 'farm'].map(w => optWord(w, i, extraO));
async function partB() {
  setStep(1); stopTrain(); clearPlaces(); await gogoSay('이제 손님들이 가고 싶은 곳을 배워 보자!');
  const h = addPlace('house', R.scroll + 0.2 - T.TX - 1.2, 0), f = addPlace('farm', R.scroll + 5.6 - T.TX - 1.2, 0); stage.view({ AIM: [2.2, 1.6, -2.2], TILT: 10, HALF_W: 5.6 }, 4); await wait(1);
  // B-1 · B-2 눌러서 알아보기(3D): 집 → 문이 열리고 토끼가 인사 · 농장 → 돼지가 꿀꿀
  const hot = [{ p: h, w: 'house' }, { p: f, w: 'farm' }]; const need = { house: 2, farm: 2 };
  await gogoSay('집과 농장을 눌러 봐!');
  R.expect = { kind: 'explore', need };
  await new Promise(res => { const tap = async w => { const x = hot.find(q => q.w === w); if (!x || R.busy) return; R.busy = true; unlock(); popP(x.p); glow(x.p.g, true);
      const kind = w === 'house' ? 'rabbit' : 'pig', r = setRider(kind, 'ground', xOf(x.p) + 0.2); r.z = -1.9; r.world = false; r.c.hop(0.5, 0.5); chirp(kind === 'pig' ? 'pig' : 'rabbit');
      await enWord(w); note(w, 'manip'); note(w, 'hear'); await wait(0.5); setRider(kind, 'off'); R.busy = false; if (need[w] > 0) need[w]--; if (!need.house && !need.farm) res(); };
    R.hot = hot.map(x => ({ at: () => v1.set(xOf(x.p), 1.1, T.PZ).clone(), tap: () => tap(x.w), w: x.w })); R.expect.tap = tap; });
  R.hot = [];
  await sayAfter('house'); await sayAfter('farm');                                        // B-3
  // 함께 연습
  setStep(2); await gogoSay('내가 먼저 찾아볼게!');
  for (const [w, p] of [['house', h], ['farm', f]]) { gogo.lookAt(v1.set(xOf(p), 1, T.PZ)); await enWord(w); popP(p); note(w, 'hear'); await wait(0.9); } gogo.lookAt(null);
  await gogoSay('이번엔 같이 찾아보자!');
  for (const w of ['farm', 'house']) await choose({ word: w, type: 'listen', support: 'full', options: HF(0), ask: slow => enWord(w, { slow }) });
  // B-4 듣고 장소 찾기(도움이 줄어든다)
  setStep(3); await gogoSay('잘 듣고 찾아봐!');
  const seq = ['house', 'farm', 'farm', 'house'], sup = ['label', 'label', 'none', 'none'];
  for (let i = 0; i < 4; i++) { const w = seq[i]; await choose({ word: w, type: 'listen', support: sup[i], options: HF(0), ask: slow => en(W[w].text + '!', { slow, hide: sup[i] === 'none' && !slow, ko: '' }) }); }
  // B-5 서로 다른 모습의 집과 농장: 색 · 크기가 달라도 같은 낱말
  await gogoSay('모양이 달라도 집은 집, 농장은 농장이야!');
  for (const [i, w] of ['house', 'farm', 'house', 'farm'].entries()) await choose({ word: w, type: 'listen', support: 'none', options: () => shuffle([optWord('house', 1 + i, { small: true }), optWord('house', 3 + i, { small: true }), optWord('farm', 1 + i, { small: true }), optWord('farm', 3 + i, { small: true })]).filter((o, k, a) => o.id === w ? a.findIndex(q => q.id === w) === k : true), ask: slow => en(W[w].text + '!', { slow, hide: !slow, ko: '' }) });
  // B-6 같은 것끼리 짝 맞추기
  await gogoSay('같은 것끼리 이어 봐!');
  await link([optWord('house', 1, { small: true, say: true }), optWord('farm', 2, { small: true, say: true })], [optWord('house', 3, { small: true }), optWord('farm', 4, { small: true })], 'hear', 'none');
  // B-7 그림과 글자 잇기
  await gogoSay('글자와 그림을 이어 봐!');
  await link(['house', 'farm'].map(w => ({ id: w, kind: 'word', label: W[w].text })), [optWord('house', 2, { small: true }), optWord('farm', 1, { small: true })], 'text', 'none');
  // B-8 사라진 곳은?
  await gogoSay('잘 봐. 하나가 사라질 거야!');
  for (const w of shuffle(['house', 'farm'])) { showEl.innerHTML = ['house', 'farm'].map(x => `<img data-w="${x}" src="${PIC(picOf(x, 0))}" alt="">`).join(''); showEl.classList.add('on'); await enWord('house', { ko: '' }); await enWord('farm', { ko: '' }); await wait(0.5);
    showEl.querySelector(`[data-w="${w}"]`).classList.add('hid'); tone(500, 200, 0.25, { g: 0.07 }); await gogoSay('무엇이 사라졌을까?');
    await choose({ word: w, type: 'recall', support: 'label', confirm: true, options: ['house', 'farm'].map(x => ({ id: x, kind: 'sound', label: W[x].text })), ask: async () => {}, onRight: async () => { showEl.querySelector(`[data-w="${w}"]`).classList.remove('hid'); await enWord(w); } }); showEl.classList.remove('on'); }
  // B-9 그림 보고 영어 떠올리기(글자 없이 소리만)
  await gogoSay('그림을 보고 맞는 소리를 골라!');
  for (const w of shuffle(['house', 'farm'])) { showEl.innerHTML = `<img src="${PIC(picOf(w, 2))}" alt="">`; showEl.classList.add('on');
    await choose({ word: w, type: 'recall', support: 'none', confirm: true, options: ['house', 'farm'].map(x => ({ id: x, kind: 'sound', label: W[x].text })), ask: async () => {}, onRight: async () => { await enWord(w); } }); showEl.classList.remove('on'); }
  // B-10 도움 없이
  await gogoSay('이제 도움 없이 해 보자!');
  for (const [i, w] of shuffle(['house', 'farm']).entries()) await choose({ word: w, type: 'listen', support: 'none', options: [optWord('house', 4 + i), optWord('farm', 2 + i)], ask: slow => en(W[w].text + '!', { slow, hide: !slow, ko: '' }) });
  await extra(['house', 'farm'], w => choose({ word: w, type: 'listen', support: 'label', options: HF(), ask: slow => enWord(w, { slow }) }));
  await gogoSay('**House** 와 **Farm** 을 찾을 수 있네!'); stage.view({ AIM: T.CAM.AIM, TILT: T.CAM.TILT, HALF_W: T.CAM.HALF_W }, 3);
}

// ───────────────────────── 마디 C: 네 낱말 섞기 ─────────────────────────
async function partC() {
  setStep(3); clearPlaces(); stopTrain(); await gogoSay('네 낱말을 한 번씩 더 말해 보자!');
  for (const w of WORDS) await sayAfter(w);
  await gogoSay('이제 네 낱말을 섞어 볼게. 움직이는 말일까, 장소일까?');
  const all = i => WORDS.map(w => optWord(w, w === 'house' || w === 'farm' ? i : 0, { small: true }));
  const order = shuffle(WORDS).concat(shuffle(WORDS));
  for (const [i, w] of order.entries()) { if (w === 'stop' && R.to === 0) { runTrain(); await wait(0.7); }
    await choose({ word: w, type: 'listen', support: i < 2 ? 'label' : 'none', options: all(1 + i), ask: slow => en(W[w].text + '!', { slow, hide: i >= 2 && !slow, ko: '' }), onRight: async () => { if (w === 'go') runTrain(); if (w === 'stop') stopTrain(); await enWord(w); await wait(0.4); } }); }
  stopTrain(); await gogoSay('글자 넷과 그림 넷을 이어 봐!');
  await link(WORDS.map(w => ({ id: w, kind: 'word', label: W[w].text })), WORDS.map(w => optWord(w, 3, { small: true })), 'text', 'none');
  await extra(WORDS, w => choose({ word: w, type: 'listen', support: 'label', options: all(2), ask: slow => enWord(w, { slow }) }));
}

// ───────────────────────── 마디 D: 짧은 문장 ─────────────────────────
async function partD() {
  setStep(4); clearPlaces(); stopTrain(); await gogoSay('이제 낱말을 이어서 말해 볼게. 잘 봐!');
  // Go to the ~. 시범 → 아이가
  for (const w of ['house', 'farm']) { clearPlaces(); await en(SENT.go[w], { ko: SENT_KO.go[w] }); await driveTo(w, 0); await en(SENT.go[w], { ko: SENT_KO.go[w] }); note(w, 'hear'); note('go', 'hear'); await wait(0.6); }
  await gogoSay('이번엔 네가 골라. 어디로 갈까?');
  for (const [i, w] of shuffle(['house', 'farm']).concat(pickOf(['house', 'farm'])).entries()) { clearPlaces(); const sup = i === 0 ? 'label' : 'none';
    const wr = await choose({ word: w, type: 'sentence', support: sup, options: HF(1 + i), ask: slow => en(SENT.go[w], { slow, ko: i === 0 || slow ? SENT_KO.go[w] : '' }), onRight: async () => { clearTray(); await driveTo(w, 1 + i); await en(SENT.go[w], { ko: SENT_KO.go[w] }); } });
    note('go', 'sentence', wr ? 'assisted' : sup === 'none' ? 'independent' : 'assisted'); }
  // Stop at the ~. 시범 → 아이가
  await gogoSay('이번엔 딱 그 앞에서 멈추는 거야. 잘 봐!');
  { clearPlaces(); const a = addPlace('farm', R.scroll + 12, 1), b2 = addPlace('house', R.scroll + 22, 2); await en(SENT.stop.house, { ko: SENT_KO.stop.house }); runTrain(); await until(() => xOf(b2) <= T.AT + 0.9); stopTrain(); await until(() => R.v === 0); popP(b2); glow(b2.g, true); await en(SENT.stop.house, { ko: SENT_KO.stop.house }); note('stop', 'hear'); note('house', 'hear'); await wait(0.6); }
  await gogoSay('이번엔 네가 멈춰 봐!');
  for (const [i, w] of shuffle(['house', 'farm']).concat(pickOf(['house', 'farm'])).entries()) { R.helped = false;
    const wr = await stopAt(w, 'sentence', slow => en(SENT.stop[w], { slow, ko: i === 0 || slow ? SENT_KO.stop[w] : '' }), i === 0 ? 'label' : 'none');
    const out = wr || R.helped || i === 0 ? 'assisted' : 'independent'; note(w, 'sentence', out); note('stop', 'sentence', out); await en(SENT.stop[w], { ko: SENT_KO.stop[w] }); await wait(0.5); }
  clearTray(); await gogoSay('문장도 알아듣네!');
}

// ───────────────────────── 마디 E: 기차 배달 모험 ─────────────────────────
/** 모험 속의 듣고 누르기: 틀리면 그 낱말을 짧게 다시 배우고 돌아온다(choose 의 사다리). */
const gameGS = w => choose({ word: w, type: 'game', support: 'none', options: GS(), ask: slow => en(W[w].text + '!', { slow, hide: !slow, ko: '' }), onRight: async () => { if (w === 'go') runTrain(); else stopTrain(); await enWord(w, { ko: false }); } });
async function partE() {
  setStep(5); clearPlaces(); stopTrain(); await gogoSay('길을 잃은 친구들을 집에 데려다주자!');
  const trips = [['rabbit', 'house'], ['pig', 'farm'], ['duck', 'house'], ['chicken', 'farm']];
  for (const [i, [who, dest]] of trips.entries()) {
    clearPlaces(); runTrain(); await wait(1.2);
    const r = setRider(who, 'ground', R.scroll + 9); r.world = true; r.z = -1.3; r.c.hop(0.4, 0.4); await until(() => r.x - R.scroll < 4.5, 8);
    await gogoSay(i === 0 ? '어, 저기 아기 토끼가 있어!' : '저기 친구가 또 있어!'); await gameGS('stop');                 // Stop 을 듣고 멈춘다
    await until(() => R.v === 0, 4); r.world = false; r.x = T.TX - 2.3; r.c.hop(0.7, 0.5); await wait(0.6); setRider(who, 'ride'); chime();
    // 손님이 가고 싶은 곳을 말한다 → 고른다
    const wr = await choose({ word: dest, type: 'game', support: 'none', options: HF(1 + i), ask: slow => en(SENT.go[dest], { slow, ko: slow ? SENT_KO.go[dest] : '', pitch: 1.4 }), onRight: async () => { await enWord(dest, { ko: false }); } });
    await gameGS('go');                                                                   // Go 를 듣고 출발
    R.helped = false; const wr2 = await stopAt(dest, 'game', slow => en(SENT.stop[dest], { slow, ko: slow ? SENT_KO.stop[dest] : '' }), 'none');
    { const out = wr2 || R.helped ? 'assisted' : 'independent'; note('stop', 'game', out); note(dest, 'game', out); } clearTray();   // 그 곳 앞에 세운 것도 그 낱말을 쓴 것(모험 속 House · Farm 이 네 번이 된다)
    const p = R.places.find(q => q.key === dest && Math.abs(xOf(q) - T.AT) < T.WIN + 0.5); setRider(who, 'ground', p ? xOf(p) + 0.3 : -3); r.world = false; r.z = -1.9; r.c.hop(0.6, 0.5); r.c.mood('joy');
    await en('Thank you!', { ko: '고마워!', pitch: 1.4 }); await wait(0.7); setRider(who, 'off');
  }
  clearPlaces(); for (let k = 0; k < 4; k++) { const p = addPlace(k % 2 ? 'farm' : 'house', R.scroll + 1.5 + k * 3.4, k + 1); glow(p.g, true); popP(p); }
  stage.view({ AIM: [3.4, 1.8, -2], TILT: 11, HALF_W: 8.2 }, 3); confetti(); chime(); await gogoSay('모두 집에 돌아왔어! 마을에 불이 켜졌네!'); await wait(1.2); stage.view({ AIM: T.CAM.AIM, TILT: T.CAM.TILT, HALF_W: T.CAM.HALF_W }, 3);
}

// ───────────────────────── 마디 F: 오늘의 영어 확인 → 나의 영어 수첩 ─────────────────────────
async function checkWord(w) {                                                             // 낱말 하나를 도움 없이 두 번(자리와 그림을 바꿔)
  let pass = true;
  for (let k = 0; k < 2; k++) { if (w === 'stop' && R.to === 0) { runTrain(); await wait(0.6); } if (w === 'go' && R.to > 0) { stopTrain(); await wait(0.4); }
    const opts = w === 'go' || w === 'stop' ? GS() : [optWord('house', 2 + k * 2), optWord('farm', 1 + k * 2)];
    const wr = await choose({ word: w, type: 'listen', support: 'none', options: opts, ask: slow => en(W[w].text + '!', { slow, hide: !slow, ko: '' }), onRight: async () => { if (w === 'go') runTrain(); if (w === 'stop') stopTrain(); await enWord(w); } }); if (wr || R.helped) pass = false; }
  stopTrain(); log.setCheck(w, pass); return pass;
}
async function partF() {
  setStep(6); clearPlaces(); stopTrain(); await gogoSay('오늘 배운 영어를 하나씩 확인해 보자. 도움 없이!');
  for (const w of shuffle(WORDS)) await checkWord(w);
  await v3.notebook(checkWord);
}

// ───────────────────────── 돌리기 ─────────────────────────
const PARTS = [['A', partA], ['B', partB], ['C', partC], ['D', partD], ['E', partE], ['F', partF]];
rail.play();
window.__v3 = { R, log, said: v3.said, errors: rail.errors, answer: v3.answer, counts: v3.counts };
document.title = 'READY ' + document.title;
v3.run(PARTS, '오늘은 기차를 출발시키고 멈추는 영어를 배워요!').catch(e => { rail.errors.push(String(e && e.stack || e)); console.error(e); });
