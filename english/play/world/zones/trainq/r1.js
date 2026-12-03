/* 기차 배달부 V3 · R1 「꼬마 기관사가 되어 보자!」 — Go · Stop · House · Farm.
 * 2026-12-04 줄인 판(준호 12-03 R2 판정 「너무 늘어진다 · 뭘 누르는지 모르겠다 · 유치원 아이가 혼자」 → R1 도 R2 와 같은 틀로 · 설계 handoff kedu/영어_플레이_원더랜드_기차배달부_V3_역설계_v1.md 0 · 1장).
 * 손이 하는 일은 셋뿐이다: ① 반짝이는 것 눌러 보기 ② 듣고 큰 그림 하나 누르기 ③ 그 곳이 오면 Stop.
 *   뺀 것: 소리 단추(🔊+✔) 고르기 · 글자 잇기 · 짝 잇기 · 사라진 곳 · 네 낱말 잇기 · 가린 신호등 · 고고가 먼저 해 보이는 걸음.
 * 낱말마다 「누르면 실제로 일어나는 일」(그대로):
 *   Go    → 기차가 칙칙폭폭 간다          Stop → 기차가 끼익 선다
 *   House → 문이 열리고 토끼가 나와 인사   Farm → 돼지가 나와 꿀꿀
 * 마디: A Go · Stop(기차) → B House · Farm(마을) → C 넷 섞기 → D 문장(Go to the house. · Stop at the farm.) → E 손님 둘 + 끝 잔치 → F 확인 · 수첩.
 * 틀(걸음 · 틀림 3단 · 기록 · 수첩 · 눌러 보기 · 듣고 고르기 묶음)은 engine/v3.js, 무대는 ./rail.js — R2 · R3 와 같이 쓴다.
 * 확인용: ?fast · ?part=A|B|C|D|E|F · ?mute · ?fresh · window.__v3 */
import { chirp } from '../../engine/sound.js';
import { createV3, wait, shuffle, chime } from '../../engine/v3.js?v=3';
import { createRail, makeStopAt, T } from './rail.js?v=3';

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
const PET = { house: 'rabbit', farm: 'pig' };                                             // 그 곳에서 나오는 친구

// ───────────────────────── 무대 · 틀 ─────────────────────────
const rail = await createRail(), { R, stage, gogo, glow, xOf, clearPlaces, popP, setRider, runTrain, stopTrain, tw } = rail;
const tintOf = (key, variant) => variant ? W[key].tints[variant % W[key].tints.length] : null;
const addPlace = (key, s, variant = 0) => rail.addPlace(key, s, tintOf(key, variant)), driveTo = (key, variant = 0) => rail.driveTo(key, tintOf(key, variant));
const picOf = (w, i) => W[w].pics[(i ?? Math.floor(Math.random() * W[w].pics.length)) % W[w].pics.length];
/** 그 곳의 일: House → 문이 열리고 토끼가 나와 인사 · Farm → 돼지가 나와 꿀꿀. p 가 없으면(무대에 그 곳이 없으면) 아무 일도 없다. */
async function visit(w, p) {
  if (!p) return; const kind = PET[w], door = p.g.userData.parts.door; popP(p); glow(p.g, true);
  if (door) tw(0.35, u => { door.rotation.y = -1.25 * u; });
  const r = setRider(kind, 'ground', xOf(p) + (w === 'house' ? 0.1 : 0.5)); r.z = -1.9; r.world = false; r.c.hop(0.5, 0.5); r.c.mood('joy'); chirp(kind === 'pig' ? 'pig' : 'rabbit');
  await wait(1.0); setRider(kind, 'off'); if (door) tw(0.3, u => { door.rotation.y = -1.25 * (1 - u); });
}
const placeOf = w => R.places.find(p => p.key === w);
const v3 = createV3({ id: 'R1', W, R, gogo, art: (w, i) => `<img src="${PIC(picOf(w, i))}" alt="">`,
  /** 그 낱말의 뜻이 무대에서 일어난다(틀렸을 때 다시 보여 주는 자리). */
  async demo(w) {
    if (w === 'go') { runTrain(); return async quick => { if (!quick) await wait(0.6); stopTrain(); }; }
    if (w === 'stop') { if (R.to === 0) { runTrain(); await wait(0.7); } stopTrain(); return null; }
    await visit(w, placeOf(w)); return null;
  },
  reteachLine: w => ({ go: '**Go** 는 가는 거야. 기차가 칙칙폭폭! 다시 같이 해 보자.', stop: '**Stop** 은 멈추는 거야. 기차가 끼익! 다시 같이 해 보자.', house: '**House** 는 집이야. 다시 같이 해 보자.', farm: '**Farm** 은 농장이야. 다시 같이 해 보자.' })[w] || null,
  answer(x, right) { if (x.kind === 'timing' && x.press) { const p = R.places.find(q => (right ? q.key === x.answer : q.key !== x.answer) && Math.abs(xOf(q) - T.AT) < T.WIN * 0.7); if (p && R.v > 0.5) { x.press(); return 'timing'; } return 'wait'; } } });
const { log, gogoSay, en, enWord, setStep, note, clearTray, optWord, choose, sayAfter, extra, confetti, hearOnly, explore, rounds } = v3;
const stopAtBase = makeStopAt(rail, v3);
/** 달리는 기차를 「그 곳 앞에서」 세운다 — 집과 농장이 번갈아 지나간다. */
function stopAt(target, type, sayIt, support = 'none') { let flip = Math.random() < 0.5;
  return stopAtBase(target, type, sayIt, support, { stopOpt: optWord('stop', 0), spawn: next => { const key = flip ? target : (target === 'house' ? 'farm' : 'house'); flip = !flip; return addPlace(key, next, 1 + Math.floor(Math.random() * 4)); } }); }
const GS = () => ['go', 'stop'].map(w => optWord(w, 0)), HF = (i = 0, extraO = {}) => ['house', 'farm'].map(w => optWord(w, i, extraO));
const ALL = i => WORDS.map(w => optWord(w, w === 'house' || w === 'farm' ? i : 0, { small: true }));
/** 물음에 앞서 기차를 맞는 상태로: Stop 을 물으려면 달리고 있어야 하고, Go 를 물으려면 서 있어야 한다. */
async function ready(w) { if (w === 'stop' && R.to === 0) { runTrain(); await wait(0.8); } if (w === 'go' && R.to > 0) { stopTrain(); await wait(0.5); } }
/** 맞았을 때 그 낱말의 일이 일어난다. */
const act = w => async () => { if (w === 'go') runTrain(); else if (w === 'stop') stopTrain(); await enWord(w); if (PET[w]) await visit(w, placeOf(w)); else await wait(0.5); };
const view = (aim, hw, tilt = 11) => stage.view({ AIM: aim, TILT: tilt, HALF_W: hw }, 4), viewHome = () => stage.view({ AIM: T.CAM.AIM, TILT: T.CAM.TILT, HALF_W: T.CAM.HALF_W }, 3);
/** 집과 농장이 나란히 선 마을 무대. */
function town(aim = [2.2, 1.6, -2.2], hw = 5.6) { clearPlaces(); const h = addPlace('house', R.scroll + 0.2 - T.TX - 1.2, 0), f = addPlace('farm', R.scroll + 5.6 - T.TX - 1.2, 0); view(aim, hw, 10); return { h, f }; }
/** 기차가 달려 마을이 뒤로 흘러갔으면 다시 차린다(집 · 농장을 물을 때는 둘이 눈앞에 있어야 한다). */
async function townBack(aim, hw) { if (R.to > 0) { stopTrain(); await wait(0.5); } const h = placeOf('house'); if (!h || Math.abs(xOf(h) - (0.2 - T.TX - 1.2)) > 0.6) town(aim, hw); }

// ───────────────────────── 마디 A: Go · Stop(기차) ─────────────────────────
async function partA() {
  setStep(1); clearPlaces(); view([0.2, 1.5, -1], 6.2, 12);
  await gogoSay('반짝이는 것을 눌러 봐!');
  await explore(GS(), 1, async w => { if (w === 'go') runTrain(); else stopTrain(); await enWord(w); note(w, 'manip'); note(w, 'hear'); await wait(w === 'go' ? 1.2 : 0.5); await gogoSay(w === 'go' ? '기차가 가네!' : '기차가 멈췄어!'); }, ['go', 'stop']);
  setStep(2); await sayAfter('go'); await sayAfter('stop');
  setStep(3); await gogoSay('잘 듣고 눌러 봐!');
  await rounds(['go', 'stop', 'stop', 'go'], () => GS(), act, ready);
  await extra(['go', 'stop'], async w => { await ready(w); await choose({ word: w, type: 'listen', support: 'full', options: GS(), ask: slow => enWord(w, { slow }), onRight: act(w) }); });
  stopTrain();
}

// ───────────────────────── 마디 B: House · Farm(마을) ─────────────────────────
async function partB() {
  setStep(1); stopTrain(); town(); await wait(0.8);
  await gogoSay('이번엔 마을이야. 반짝이는 것을 눌러 봐!');
  await explore(HF(0), 1, async w => { await enWord(w); note(w, 'manip'); note(w, 'hear'); await visit(w, placeOf(w)); await gogoSay(w === 'house' ? '집이야. 토끼가 살아!' : '농장이야. 돼지가 살아!'); }, ['house', 'farm']);
  setStep(2); await sayAfter('house'); await sayAfter('farm');
  setStep(3); await gogoSay('잘 듣고 찾아봐!');
  await rounds(['farm', 'house', 'house', 'farm'], i => HF(i < 2 ? 0 : 1 + i), act);      // 뒤의 둘은 색이 다른 집 · 농장(그림 하나를 외워서는 못 고른다)
  await extra(['house', 'farm'], w => choose({ word: w, type: 'listen', support: 'full', options: HF(0), ask: slow => enWord(w, { slow }), onRight: act(w) }));
  viewHome();
}

// ───────────────────────── 마디 C: 넷 섞기 ─────────────────────────
async function partC() {
  const AIM = [1.6, 1.6, -2.0], HW = 6.6; setStep(3); stopTrain(); town(AIM, HW);
  await gogoSay('넷을 다 눌러 봐!');
  await explore(ALL(0), 1, async w => { if (w === 'go') runTrain(); else if (w === 'stop') stopTrain(); await enWord(w); note(w, 'hear'); if (PET[w]) await visit(w, placeOf(w)); else await wait(w === 'go' ? 0.9 : 0.4); await townBack(AIM, HW); });
  await gogoSay('잘 듣고 골라 봐!');
  for (const w of shuffle(WORDS)) { if (PET[w]) await townBack(AIM, HW); else await ready(w);
    await choose({ word: w, type: 'listen', support: 'none', options: ALL(2), ask: hearOnly(w, 'none'), onRight: act(w) }); if (w === 'go') await wait(0.5); }
  await extra(WORDS, async w => { if (PET[w]) await townBack(AIM, HW); else await ready(w); await choose({ word: w, type: 'listen', support: 'full', options: ALL(0), ask: slow => enWord(w, { slow }), onRight: act(w) }); });
  stopTrain(); viewHome();
}

// ───────────────────────── 마디 D: 짧은 문장 ─────────────────────────
async function partD() {
  setStep(4); clearPlaces(); stopTrain(); rail.home();
  // D-1 「Go to the house.」 — 집 · 농장 둘 가운데 고르면 기차가 그리로 간다
  await gogoSay('어디로 갈까? 잘 듣고 골라 줘!');
  for (const [i, w] of shuffle(['house', 'farm']).entries()) { clearPlaces();
    await choose({ word: w, type: 'sentence', support: i === 0 ? 'full' : 'none', options: HF(1 + i), ask: slow => en(SENT.go[w], { slow, ko: i === 0 || slow ? SENT_KO.go[w] : '' }),
      onRight: async () => { clearTray(); const p = await driveTo(w, 1 + i); await en(SENT.go[w], { ko: SENT_KO.go[w] }); await visit(w, p); } });
    note('go', 'sentence', i === 0 ? 'assisted' : 'independent'); }
  // D-2 「Stop at the farm.」 — 그 곳이 오면 Stop 을 누른다
  await gogoSay('이번엔 그 곳이 오면 멈춤을 눌러!');
  for (const w of shuffle(['house', 'farm'])) { R.helped = false;
    const wr = await stopAt(w, 'sentence', slow => en(SENT.stop[w], { slow, ko: SENT_KO.stop[w] }), 'label');
    const out = wr || R.helped ? 'assisted' : 'independent'; note(w, 'sentence', out); note('stop', 'sentence', out); await enWord(w); await wait(0.5); }
  clearTray();
}

// ───────────────────────── 마디 E: 기차 배달 모험(손님 둘 + 끝 잔치) ─────────────────────────
async function partE() {
  setStep(5); clearPlaces(); stopTrain(); rail.home();
  await gogoSay('친구들을 집에 데려다주자!');
  for (const [i, [who, dest]] of shuffle([['rabbit', 'house'], ['pig', 'farm']]).entries()) {
    clearPlaces(); setRider(who, 'ride'); chime(); await wait(0.5);
    // 손님이 가고 싶은 곳을 말한다 → 큰 그림 둘 가운데 고른다 → 그 곳이 오면 세운다
    await choose({ word: dest, type: 'game', support: 'none', options: HF(1 + i), ask: slow => en(SENT.go[dest], { slow, ko: slow ? SENT_KO.go[dest] : '', pitch: 1.4 }), onRight: async () => { await enWord(dest); } });
    note('go', 'game');
    R.helped = false; const wr = await stopAt(dest, 'game', slow => en(SENT.stop[dest], { slow, ko: slow ? SENT_KO.stop[dest] : '' }), 'label');
    const out = wr || R.helped ? 'assisted' : 'independent'; note('stop', 'game', out); note(dest, 'game', out); clearTray();
    const p = R.places.find(q => q.key === dest && Math.abs(xOf(q) - T.AT) < T.WIN + 0.5), r = setRider(who, 'ground', p ? xOf(p) + 0.3 : -3); r.world = false; r.z = -1.9; r.c.hop(0.6, 0.5); r.c.mood('joy'); if (p) glow(p.g, true);
    await en('Thank you!', { ko: '고마워!', pitch: 1.4 }); await wait(0.7); setRider(who, 'off');
  }
  // 끝 잔치: 마을에 불 켜기 — 넷을 한 번씩 듣고 누르면 그 낱말의 일이 다시 일어난다
  stopTrain(); town([1.6, 1.8, -2.0], 6.8); await gogoSay('마을 잔치야! 잘 듣고 눌러 봐!');
  for (const w of shuffle(['house', 'farm']).concat(['go', 'stop'])) { await ready(w);
    await choose({ word: w, type: 'game', support: 'none', options: ALL(0), ask: hearOnly(w, 'none'), onRight: act(w) }); }
  stopTrain(); confetti(); chime(); await gogoSay('마을에 불이 켜졌어!'); await wait(1.2); viewHome();
}

// ───────────────────────── 마디 F: 확인(낱말마다 한 번) → 나의 영어 수첩 ─────────────────────────
async function checkWord(w) {
  await ready(w); const opts = w === 'go' || w === 'stop' ? GS() : HF(2 + Math.floor(Math.random() * 3));
  const wr = await choose({ word: w, type: 'listen', support: 'none', options: opts, ask: hearOnly(w, 'none'), onRight: async () => { if (w === 'go') runTrain(); if (w === 'stop') stopTrain(); await enWord(w); } }), pass = !wr && !R.helped;
  stopTrain(); log.setCheck(w, pass); return pass;
}
async function partF() {
  setStep(6); clearPlaces(); stopTrain(); rail.home(); await gogoSay('마지막! 혼자 해 보자.');
  for (const w of shuffle(WORDS)) await checkWord(w);
  await v3.notebook(checkWord);
}

// ───────────────────────── 돌리기 ─────────────────────────
const PARTS = [['A', partA], ['B', partB], ['C', partC], ['D', partD], ['E', partE], ['F', partF]];
rail.play();
window.__v3 = { R, log, said: v3.said, errors: rail.errors, answer: v3.answer, counts: v3.counts };
document.title = 'READY ' + document.title;
v3.run(PARTS, '오늘은 기차를 출발시키고 멈추는 영어를 배워요!').catch(e => { rail.errors.push(String(e && e.stack || e)); console.error(e); });
