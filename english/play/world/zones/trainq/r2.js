/* 기차 배달부 V3 · R2 「무슨 색 집일까?」 — Red · Blue · Yellow · Green (준호 2026-12-03: R1 V3 「훨씬 더 좋다」 → R2 를 V3 로).
 * 낱말 · 문장은 v2 자료(handoff kedu/english/world/trainq_v2.js 의 R2)에서, 「어떻게 배우나」만 V3 로 다시 짰다.
 * R1 은 Go · Stop 이 기차 움직임과 붙어 있어 쉬웠다. 색은 그림 찾기가 되기 쉬우므로 낱말마다 「누르면 실제로 일어나는 일」을 따로 두었다:
 *   Red    → 신호등에 빨간불이 켜지고 기차가 선다          (R1 의 Stop 과 이어진다)
 *   Green  → 초록불이 켜지고 기차가 간다                    (R1 의 Go 와 이어진다)
 *   Yellow → 노란 해가 떠오르고 집 창문에 노란 불이 켜진다
 *   Blue   → 파란 비가 내려 연못에 파란 물이 찬다
 *   넷 다  → 물감 통을 누르면 흰 집이 그 색으로 칠해진다(색은 어디에나 입힐 수 있다 → Red house)
 * 같은 색이 물감 통 · 풍선 · 집 · 농장 · 가게 · 공원 · 물감 얼룩 · 자연물(사과 · 물방울 · 해 · 잎)로 바뀌어 나온다(그림 하나를 외워서는 못 고른다).
 * 마디: A Red · Green(신호등) → B Blue · Yellow(날씨) → C 넷을 섞어 칠하기 → D 문장(Red house, please! · Stop at the red house.) → E 기차 모험 → F 확인 · 수첩.
 * 틀(일곱 걸음 · 틀림 3단 · 기록 · 수첩)은 engine/v3.js, 무대는 ./rail.js — R1 과 같이 쓴다.
 * 확인용: ?fast · ?part=A|B|C|D|E|F · ?mute · ?fresh · window.__v3 */
import { tone, hiss, chirp } from '../../engine/sound.js';
import { rand } from '../../engine/stage.js';
import { createV3, wait, shuffle, pickOf, chime } from '../../engine/v3.js?v=1';
import { createRail, makeStopAt, T } from './rail.js?v=1';

// ───────────────────────── 자료(R2) ─────────────────────────
const PIC = f => new URL('../../assets/trainq/' + f, import.meta.url).href, img = f => `<img src="${PIC(f)}" alt="">`;
const C4 = ['red', 'blue', 'yellow', 'green'];
const COL = { red: '#E8574E', blue: '#4E9BE8', yellow: '#FFD24A', green: '#6CC070' }, WHITE = '#f5f2ec';
const ADJ = { red: '빨간', blue: '파란', yellow: '노란', green: '초록' };
const W = {
  red: { text: 'Red', ko: '빨간색' }, blue: { text: 'Blue', ko: '파란색' }, yellow: { text: 'Yellow', ko: '노란색' }, green: { text: 'Green', ko: '초록색' },
  go: { text: 'Go', ko: '가다 · 출발' }, stop: { text: 'Stop', ko: '멈추다' }, house: { text: 'House', ko: '집' }, farm: { text: 'Farm', ko: '농장' },   // R1 낱말(복습 — 위쪽 표시 · 수첩에는 안 나온다)
};
const REVIEW = { go: 'k_go.png', stop: 'k_stop.png', house: 'k_house.png', farm: 'k_farm.png' };
// 같은 색의 여러 모습
const LOOKS = ['bucket', 'balloon', 'house', 'farm', 'blob', 'shop', 'park', 'nature'];
const PNG = { bucket: c => `w_${c}.png`, house: c => `k_house_${c}.png`, farm: c => `k_farm_${c}.png`, shop: c => `k_shop_${c}.png`, park: c => `k_park_${c}.png` };
const svg = s => `<span class="art"><svg viewBox="0 0 100 100">${s}</svg></span>`;
const DRAW = {
  balloon: c => `<path d="M50 76q-7 9 2 20" stroke="#8a7fa8" stroke-width="2.5" fill="none"/><path d="M44 77h12l-6-8z" fill="${c}"/><ellipse cx="50" cy="42" rx="28" ry="33" fill="${c}"/><ellipse cx="39" cy="29" rx="7" ry="11" fill="#fff" opacity=".45"/>`,
  blob: c => `<path d="M50 12c14 0 16 12 26 16s14 16 8 28-4 26-20 30-22-6-32-8-22-14-18-28 2-20 12-26 10-12 24-12z" fill="${c}"/><ellipse cx="38" cy="34" rx="9" ry="6" fill="#fff" opacity=".4" transform="rotate(-30 38 34)"/>`,
  lamp: c => `<rect x="46" y="62" width="8" height="34" rx="3" fill="#4a4f60"/><rect x="24" y="8" width="52" height="60" rx="16" fill="#3a3f4f"/><circle cx="50" cy="38" r="24" fill="${c}" opacity=".35"/><circle cx="50" cy="38" r="17" fill="${c}"/><circle cx="44" cy="32" r="5" fill="#fff" opacity=".55"/>`,
  nature: (c, w) => w === 'red' ? `<path d="M50 30c-10-10-32-4-32 20s16 38 32 38 32-14 32-38-22-30-32-20z" fill="${c}"/><path d="M50 30c0-8 4-14 10-18" stroke="#7a5230" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="46" rx="6" ry="10" fill="#fff" opacity=".4"/>`
    : w === 'blue' ? `<path d="M50 8c14 22 28 36 28 54a28 28 0 0 1-56 0c0-18 14-32 28-54z" fill="${c}"/><ellipse cx="39" cy="58" rx="6" ry="11" fill="#fff" opacity=".45"/>`
    : w === 'yellow' ? `<g stroke="${c}" stroke-width="7" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line x1="50" y1="8" x2="50" y2="18" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="25" fill="${c}"/><circle cx="42" cy="42" r="6" fill="#fff" opacity=".5"/>`
    : `<path d="M16 84c0-40 26-66 70-70 2 42-22 72-62 72z" fill="${c}"/><path d="M20 82c18-22 34-38 56-56" stroke="#3f8f48" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
};
const artC = (c, look) => PNG[look] ? img(PNG[look](c)) : svg(DRAW[look](COL[c], c));
const art = (w, i) => REVIEW[w] ? img(REVIEW[w]) : artC(w, typeof i === 'string' ? i : LOOKS[(i ?? Math.floor(Math.random() * LOOKS.length)) % LOOKS.length]);
const req = (c, pl) => `${W[c].text} ${pl}, please!`, reqKo = (c, pl) => `${ADJ[c]} ${W[pl].ko}, 부탁해요!`;
const stopS = (c, pl) => `Stop at the ${c} ${pl}.`, stopKo = (c, pl) => `${ADJ[c]} ${W[pl].ko} 앞에서 멈춰!`;
const named = (c, pl) => `${W[c].text} ${pl}!`, namedKo = (c, pl) => `${ADJ[c]} ${W[pl].ko}`;

// ───────────────────────── 무대 · 틀 ─────────────────────────
const rail = await createRail(), { THREE, R, stage, scene, gogo, signal, cover, lamp, glow, tint, pm, thing, mat, xOf, clearPlaces, popP, setRider, runTrain, stopTrain, until, addPlace, train } = rail;
const V3 = THREE.Vector3;
// 잠깐의 움직임(초, u 0→1)
const tweens = [], tw = (sec, f) => new Promise(res => tweens.push({ t: 0, sec: Math.max(0.01, sec), f, res }));
// 신호등: Red → 빨간불 + 기차가 선다 · Green → 초록불 + 기차가 간다
const lightsOff = () => { for (const k of ['red', 'green']) { lamp(signal, k, false); pm(signal, k).color.multiplyScalar(0.4); } };   // 꺼진 불은 색이 거의 안 보이게(색이 곧 배울 것이라서)
function light(w) { signal.visible = true; cover.visible = false; lamp(signal, 'red', w === 'red'); lamp(signal, 'green', w === 'green'); tone(w === 'red' ? 520 : 660, w === 'red' ? 400 : 880, 0.16, { type: 'triangle', g: 0.07 }); if (w === 'red') stopTrain(); else runTrain(); }
lightsOff();
// 날씨: Yellow → 노란 해가 뜬다 · Blue → 파란 비가 내린다
const SKY = { sunny: ['#6fbdf0', '#cdeaf5', '#fff0b8'], rainy: ['#7d9cc0', '#a9c3da', '#d3e2e6'] };
const sun = new THREE.Mesh(new THREE.SphereGeometry(2.0, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFC400', toneMapped: false })); sun.position.set(-4.2, -6, -24); scene.add(sun);
sun.add(new THREE.Mesh(new THREE.SphereGeometry(2.9, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFE066', transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false })));
for (let i = 0; i < 8; i++) { const ray = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.1, 0.1), sun.material); const a = i * Math.PI / 4; ray.position.set(Math.cos(a) * 3.5, Math.sin(a) * 3.5, 0); ray.rotation.z = a - Math.PI / 2; sun.add(ray); }
const Wx = { sunTo: -6, rain: 0 };
const drops = Array.from({ length: 70 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 6, 5), mat(COL.blue, { emissive: COL.blue, emissiveIntensity: 0.6 })); m.scale.set(0.045, 0.22, 0.045); m.visible = false; scene.add(m); return m; });
const pondOf = () => R.places.find(p => p.key === 'pond'), waterOf = p => p.g.userData.parts.water;
/** 연못의 물: 비가 오면 파란 물이 차오르고(1), 해가 나면 마른다(0). */
function fill(p, to, sec = 1.4) { const w = waterOf(p), from = w.visible ? w.scale.x : 0.02; if (to > 0) { w.visible = true; tint(p.g, COL.blue, 'water'); } return tw(sec, u => { const k = Math.max(0.02, from + (to - from) * u); w.scale.set(k, 1, k); if (u >= 1 && to === 0) w.visible = false; }); }
function weather(w) {
  const p = pondOf();
  if (w === 'yellow') { Wx.rain = 0; Wx.sunTo = 7.4; stage.setSky(SKY.sunny); tone(520, 1040, 0.5, { type: 'sine', g: 0.07 }); for (const q of R.places) glow(q.g, true); if (p) fill(p, 0, 1.8); }
  else { Wx.sunTo = -6; Wx.rain = 2.4; stage.setSky(SKY.rainy); hiss(1.6, { g: 0.05, f: 2400, q: 0.6 }); for (const q of R.places) glow(q.g, false); if (p) { fill(p, 1); setTimeout(() => popP(p), 500); } }
}
function calm() { Wx.sunTo = -6; Wx.rain = 0; stage.setSky(T.SKY); }
// 물감 통 넷과 칠하기
const buckets = {}; C4.forEach((c, i) => { const b = thing('bucket'); tint(b, COL[c], 'paint'); b.position.set(0.3 + i * 1.3, 0, -1.5); b.scale.setScalar(1.5); b.visible = false; scene.add(b); buckets[c] = b; });
const showBuckets = on => { for (const c of C4) buckets[c].visible = on; };
/** 물감이 통에서 날아가 그 곳을 칠한다. */
async function paint(p, c) {
  const b = buckets[c], from = b.position.clone().setY(1.2), to = new V3(xOf(p), 1.4, T.PZ + 1.0), blob = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 9), mat(COL[c])); if (!b.visible) from.set(T.TX - 0.9, 1.6, 0); scene.add(blob); tone(380, 620, 0.2, { type: 'triangle', g: 0.07 });
  await tw(0.42, u => { blob.position.lerpVectors(from, to, u); blob.position.y += Math.sin(u * Math.PI) * 1.6; blob.scale.setScalar(1 + u * 0.8); b.scale.setScalar(1.5 * (1 + Math.sin(u * Math.PI) * 0.25)); });
  scene.remove(blob); tint(p.g, COL[c]); p.color = COL[c]; p.id = c; popP(p); hiss(0.14, { g: 0.12, f: 600, q: 0.8 });
}
// 객차의 깃발(손님이 말한 색을 달아 둔다) · 잔치 풍선
const flag = new THREE.Group(), flagCloth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.6, 0.05), mat('#ffffff', { roughness: 0.6 })); flagCloth.position.set(0.5, 1.75, 0); flagCloth.castShadow = true;
{ const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1), mat('#8a6a4a')); pole.position.y = 1.05; flag.add(pole, flagCloth); flag.position.set(-3.3, 0.8, -0.35); flag.visible = false; train.add(flag); }
const setFlag = c => { flag.visible = !!c; if (c) { flagCloth.material.color.set(COL[c]); tw(0.35, u => flag.scale.setScalar(0.6 + 0.4 * Math.sin(u * Math.PI / 2) + 0.2 * Math.sin(u * Math.PI))); } };
const balloons = C4.map(c => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), mat(COL[c], { roughness: 0.35 })); m.scale.y = 1.2; const s = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9), mat('#8a7fa8')); s.position.y = -0.85; g.add(m, s); g.visible = false; scene.add(g); return { c, g, up: 0, x: 0 }; });
rail.onStep.push(dt => {
  for (let i = tweens.length - 1; i >= 0; i--) { const q = tweens[i]; q.t += dt; const u = Math.min(1, q.t / q.sec); q.f(u); if (u >= 1) { tweens.splice(i, 1); q.res(); } }
  sun.position.y += (Wx.sunTo - sun.position.y) * (1 - Math.exp(-2.6 * dt)); sun.rotation.z += dt * 0.3;
  if (Wx.rain > 0) { Wx.rain -= dt; for (const d of drops) if (!d.visible && Math.random() < dt * 7) { d.visible = true; d.position.set(rand(-7, 10), rand(6, 9), rand(-5, 1.5)); } }
  for (const d of drops) if (d.visible) { d.position.y -= 11 * dt; if (d.position.y < 0) d.visible = false; }
  for (const b of balloons) if (b.g.visible) { b.up = Math.min(1, b.up + dt * 0.7); b.g.position.set(b.x + Math.sin(R.t * 1.3 + b.x) * 0.12, 1.3 + b.up * 2.6 + Math.sin(R.t * 2 + b.x) * 0.06, T.PZ + 0.9); }
});

const v3 = createV3({ id: 'R2', W, words: C4, R, gogo, art,
  /** 그 낱말의 뜻이 무대에서 일어난다(틀렸을 때 다시 보여 주는 자리). */
  async demo(w) {
    if (w === 'go') { runTrain(); return async quick => { if (!quick) await wait(0.6); stopTrain(); }; }
    if (w === 'stop') { stopTrain(); return null; }
    if (w === 'red' || w === 'green') { const was = signal.visible, cv = cover.visible; if (w === 'red' && R.to === 0) { runTrain(); await wait(0.7); } light(w);
      return async quick => { if (w === 'green') { if (!quick) await wait(0.6); stopTrain(); } if (!was) signal.visible = false; cover.visible = cv; if (cv || !was) lightsOff(); }; }
    if (w === 'blue' || w === 'yellow') { weather(w); return async quick => { if (!quick) await wait(0.8); if (R.part !== 'B') calm(); }; }
    return null;
  },
  reteachLine: w => ({ red: '**Red** 는 빨간색. 빨간불이 켜지면 기차가 멈춰! 다시 같이 해 보자.', green: '**Green** 은 초록색. 초록불이 켜지면 기차가 가! 다시 같이 해 보자.', yellow: '**Yellow** 는 노란색. 해처럼 노란색이야! 다시 같이 해 보자.', blue: '**Blue** 는 파란색. 물처럼 파란색이야! 다시 같이 해 보자.' })[w] || null,
  answer(x, right) { if (x.kind === 'timing' && x.press) { const p = R.places.find(q => (right ? q.id === x.answer : q.id !== x.answer) && Math.abs(xOf(q) - T.AT) < 1.6); if (p && R.v > 0.5) { x.press(); return 'timing'; } return 'wait'; } } });
const { log, tray, gogoSay, en, enWord, setStep, note, clearTray, optEl, tapOne, optWord, show, showOff, choose, sayAfter, link, extra, confetti } = v3;
const stopAtBase = makeStopAt(rail, v3);
const optC = (w, look, extraO = {}) => optWord(w, look, extraO);
const sounds = ws => ws.map(x => ({ id: x, kind: 'sound', label: W[x].text }));
const words = ws => ws.map(w => ({ id: w, kind: 'word', label: W[w].text }));
const hearOnly = (w, sup) => slow => en(W[w].text + '!', { slow, hide: sup === 'none' && !slow, ko: '' });
/** 눌러서 알아보기: 고를 것마다 need 번씩 눌러 본다(틀릴 일이 없다). order 가 있으면 그 차례로 반짝인다. */
async function explore(opts, need, onTap, order) {
  clearTray(); const els = opts.map(o => { const e = optEl(o, 'full'); tray.appendChild(e); return { e, id: o.id }; }), left = Object.fromEntries(opts.map(o => [o.id, need])); let k = 0;
  for (;;) { const rest = Object.keys(left).filter(i => left[i] > 0); if (!rest.length) break; const want = order ? order[k] : rest[0];
    els.forEach(x => x.e.classList.toggle('ring', order ? x.id === want : left[x.id] > 0)); R.expect = { kind: 'tap', answer: want };
    const p = await tapOne(els); if (order && p.id !== want) { p.e.classList.add('no'); setTimeout(() => p.e.classList.remove('no'), 400); continue; }
    els.forEach(x => x.e.classList.remove('ring')); R.expect = null; await onTap(p.id, need - left[p.id]); if (left[p.id] > 0) left[p.id]--; k++; }
  clearTray();
}

// ───────────────────────── 마디 A: Red · Green(신호등) ─────────────────────────
const RG = (look, extraO = {}) => ['red', 'green'].map(w => optC(w, look, extraO));
/** 물음에 앞서 기차를 맞는 상태로: Red 를 물으려면 달리고 있어야 하고, Green 을 물으려면 서 있어야 한다. */
async function ready(w) { if (w === 'red' && R.to === 0) { lightsOff(); runTrain(); await wait(0.8); } if (w === 'green' && R.to > 0) { stopTrain(); lightsOff(); await wait(0.5); } }
const lit = w => async () => { light(w); await enWord(w); await wait(0.6); };
async function partA() {
  setStep(1); clearPlaces(); calm(); showBuckets(false); stage.view({ AIM: [0.9, 1.6, -1], TILT: 12, HALF_W: 6.2 }, 4); signal.visible = true; cover.visible = false; lightsOff();
  await gogoSay('기차는 신호등의 색을 보고 달려. 신호등의 색 이름부터 배워 보자!');
  // A-1 눌러서 뜻 알기: Green → 초록불 + 기차가 간다 · Red → 빨간불 + 기차가 선다(두 번씩)
  await gogoSay('**Green** 을 눌러 봐!');
  await explore(RG('lamp'), 2, async (w, n) => { light(w); await enWord(w); note(w, 'manip'); note(w, 'hear'); await wait(w === 'green' ? 1.1 : 0.4);
    await gogoSay(w === 'green' ? '초록불이야! 기차가 가네. 이번엔 **Red**!' : n === 0 ? '빨간불이야! 기차가 멈췄어. 한 번 더 — **Green**!' : '빨간불에는 멈추고, 초록불에는 가는 거야!'); }, ['green', 'red', 'green', 'red']);
  await sayAfter('red'); await sayAfter('green');
  // A-2 함께 연습: 고고가 먼저(색 이름 + R1 의 Go · Stop), 그다음 같이
  setStep(2); await gogoSay('내가 먼저 해 볼게. 잘 봐!');
  for (const [w, r1] of [['green', 'go'], ['red', 'stop']]) { await enWord(w); light(w); note(w, 'hear'); await wait(0.5); await en(W[r1].text + '!', { ko: W[r1].ko }); note(r1, 'hear'); await wait(0.8); }
  await gogoSay('이번엔 같이 해 보자!');
  for (const w of ['green', 'red']) { await ready(w); await choose({ word: w, type: 'listen', support: 'full', options: RG('lamp'), ask: slow => enWord(w, { slow }), onRight: lit(w) }); }
  // A-3 듣고 불 켜기: 도움이 줄어들고(글자 → 그림만) 그림이 바뀐다(신호등 → 풍선 → 집)
  setStep(3); await gogoSay('이제 잘 듣고 불을 켜 줘!');
  const seq = ['red', 'green', 'green', 'red'], sup = ['label', 'label', 'none', 'none'], look = ['lamp', 'lamp', 'balloon', 'house'];
  for (let i = 0; i < 4; i++) { const w = seq[i]; await ready(w); await choose({ word: w, type: 'listen', support: sup[i], options: RG(look[i]), ask: hearOnly(w, sup[i]), onRight: lit(w) }); }
  // A-4 신호등을 보고 맞는 소리 고르기(그림 → 영어 떠올리기)
  await gogoSay('신호등을 잘 봐. 어느 말일까? 눌러서 들어 보고 골라!');
  for (const w of shuffle(['red', 'green']).concat(shuffle(['red', 'green']))) { await ready(w); light(w); await wait(0.9);
    await choose({ word: w, type: 'recall', support: 'none', confirm: true, options: sounds(['red', 'green']), ask: async () => {}, onRight: async () => { await enWord(w); } }); }
  stopTrain(); lightsOff();
  // A-5 글자와 색 잇기
  await gogoSay('글자와 색을 이어 봐!');
  await link(words(['red', 'green']), RG('blob'), 'text', 'none');
  // A-6 꼬마 기관사: 신호등을 가리고 색 이름만 들린다 → Go 일까 Stop 일까(색의 뜻으로 기차를 몬다 · R1 복습)
  await gogoSay('이번엔 신호등을 가릴게. 색 이름을 듣고 기차를 몰아 봐!');
  for (const [i, w] of ['red', 'green', pickOf(['red', 'green'])].entries()) { await ready(w); cover.visible = true; lightsOff(); const r1 = w === 'red' ? 'stop' : 'go';
    const wr = await choose({ word: r1, type: 'listen', support: 'label', options: ['go', 'stop'].map(x => optWord(x, 0)), ask: slow => en(W[w].text + '!', { slow, ko: slow || i === 0 ? W[w].ko : '' }),
      onRight: async () => { light(w); await enWord(w); await en(W[r1].text + '!', { ko: W[r1].ko }); await wait(0.5); } });
    note(w, 'listen', wr || R.helped ? 'assisted' : 'independent'); }
  stopTrain(); lightsOff(); cover.visible = false;
  await extra(['red', 'green'], async w => { await ready(w); await choose({ word: w, type: 'listen', support: 'label', options: RG('lamp'), ask: slow => enWord(w, { slow }), onRight: lit(w) }); });
  stopTrain(); lightsOff(); await gogoSay('**Red** 는 빨간색, **Green** 은 초록색이야!'); signal.visible = false;
}

// ───────────────────────── 마디 B: Blue · Yellow(날씨) ─────────────────────────
const BY = (look, extraO = {}) => ['blue', 'yellow'].map(w => optC(w, look, extraO));
async function friend(kind, x) { const r = setRider(kind, 'ground', x); r.z = -1.9; r.world = false; r.c.hop(0.5, 0.5); chirp('joy', kind === 'duck' ? 1.2 : 1.5); await wait(0.9); setRider(kind, 'off'); }
/** 날씨가 바뀌고(해 · 비) 동물이 반긴다. */
async function sky(w, quiet) { weather(w); await wait(0.9); if (!quiet) await friend(w === 'yellow' ? 'chicken' : 'duck', w === 'yellow' ? 1.3 : 4.6); }
const skyRight = w => async () => { weather(w); await enWord(w); await wait(0.7); };
async function partB() {
  setStep(1); stopTrain(); clearPlaces(); signal.visible = false; cover.visible = false; showBuckets(false); calm();
  addPlace('house', R.scroll + 0.9); const pond = addPlace('pond', R.scroll + 5.9); waterOf(pond).visible = false;   // 처음엔 물이 없다
  stage.view({ AIM: [2.4, 2.3, -2.2], TILT: 8, HALF_W: 5.8 }, 4); await gogoSay('이번엔 하늘에서 색을 찾아보자!'); await wait(0.6);
  // B-1 눌러서 알아보기: Yellow → 노란 해가 뜬다 · Blue → 파란 비가 내려 연못에 파란 물이 찬다(두 번씩)
  await gogoSay('**Yellow** 를 눌러 봐!');
  await explore(BY('blob'), 2, async (w, n) => { await sky(w, false); await enWord(w); note(w, 'manip'); note(w, 'hear');
    await gogoSay(w === 'yellow' ? (n === 0 ? '노란 해가 떴어! 창문에도 노란 불이 켜졌네. 이번엔 **Blue**!' : '해가 뜨니 물이 말랐네. 해는 노란색 — **Yellow**!') : (n === 0 ? '파란 비가 와서 연못에 파란 물이 찼어! 해가 뜨면 어떻게 될까? — **Yellow**!' : '물은 파란색 — **Blue**!')); }, ['yellow', 'blue', 'yellow', 'blue']);
  await sayAfter('blue'); await sayAfter('yellow');
  // 함께 연습
  setStep(2); await gogoSay('내가 먼저 해 볼게!');
  for (const w of ['yellow', 'blue']) { await enWord(w); weather(w); note(w, 'hear'); await wait(1.3); }
  await gogoSay('이번엔 같이 해 보자!');
  for (const w of ['blue', 'yellow']) await choose({ word: w, type: 'listen', support: 'full', options: BY('blob'), ask: slow => enWord(w, { slow }), onRight: skyRight(w) });
  // B-2 듣고 날씨 바꾸기(도움이 줄어들고 그림이 바뀐다)
  setStep(3); await gogoSay('잘 듣고 하늘을 바꿔 줘!');
  const seq = ['yellow', 'blue', 'blue', 'yellow'], sup = ['label', 'label', 'none', 'none'], look = ['blob', 'bucket', 'balloon', 'house'];
  for (let i = 0; i < 4; i++) { const w = seq[i]; await choose({ word: w, type: 'listen', support: sup[i], options: BY(look[i]), ask: hearOnly(w, sup[i]), onRight: skyRight(w) }); }
  calm();
  // B-3 물건이 달라도 색은 같다: 서로 다른 물건 셋(앞에서 배운 Red · Green 이 하나 끼어든다)
  await gogoSay('물건이 달라도 색 이름은 같아. 잘 듣고 골라!');
  for (const [i, w] of ['blue', 'yellow', 'yellow', 'blue'].entries()) { const other = w === 'blue' ? 'yellow' : 'blue', L3 = shuffle(['balloon', 'house', 'farm', 'shop', 'park', 'bucket']);
    await choose({ word: w, type: 'listen', support: 'none', options: [optC(w, L3[0], { small: true }), optC(other, L3[1], { small: true }), optC(i % 2 ? 'red' : 'green', L3[2], { small: true })], ask: hearOnly(w, 'none') }); }
  // B-4 같은 색끼리 짝 맞추기
  await gogoSay('같은 색끼리 이어 봐!');
  await link([optC('blue', 'balloon', { small: true, say: true }), optC('yellow', 'balloon', { small: true, say: true })], [optC('blue', 'house', { small: true }), optC('yellow', 'farm', { small: true })], 'hear', 'none');
  // B-5 글자와 색 잇기
  await gogoSay('글자와 색을 이어 봐!');
  await link(words(['blue', 'yellow']), BY('blob', { small: true }), 'text', 'none');
  // B-6 색이 빠진 것은?
  await gogoSay('잘 봐. 색 하나가 빠질 거야!');
  for (const w of shuffle(['blue', 'yellow'])) { show(['blue', 'yellow'].map(x => artC(x, 'balloon').replace('class="art"', `class="art" data-w="${x}"`)).join('')); await enWord('blue', { ko: '' }); await enWord('yellow', { ko: '' }); await wait(0.5);
    v3.showEl.querySelector(`[data-w="${w}"]`).classList.add('gray'); tone(500, 200, 0.25, { g: 0.07 }); await gogoSay('무슨 색이 빠졌을까?');
    await choose({ word: w, type: 'recall', support: 'label', confirm: true, options: sounds(['blue', 'yellow']), ask: async () => {}, onRight: async () => { v3.showEl.querySelector(`[data-w="${w}"]`).classList.remove('gray'); await enWord(w); } }); showOff(); }
  // B-7 하늘을 보고 영어 떠올리기(글자 없이 소리만)
  await gogoSay('하늘을 봐. 어느 색일까? 맞는 소리를 골라!');
  for (const w of shuffle(['blue', 'yellow'])) { await sky(w, true);
    await choose({ word: w, type: 'recall', support: 'none', confirm: true, options: sounds(['blue', 'yellow']), ask: async () => {}, onRight: async () => { await enWord(w); } }); }
  calm();
  // B-8 도움 없이
  await gogoSay('이제 도움 없이 해 보자!');
  for (const [i, w] of shuffle(['blue', 'yellow']).entries()) await choose({ word: w, type: 'listen', support: 'none', options: BY(i ? 'shop' : 'park'), ask: hearOnly(w, 'none') });
  await extra(['blue', 'yellow'], w => choose({ word: w, type: 'listen', support: 'label', options: BY('blob'), ask: slow => enWord(w, { slow }), onRight: skyRight(w) }));
  calm(); await gogoSay('**Blue** 는 파란색, **Yellow** 는 노란색이야!'); rail.home();
}

// ───────────────────────── 마디 C: 네 색을 섞어 칠하기 ─────────────────────────
const ALL = (look, extraO = { small: true }) => C4.map(w => optC(w, look, extraO));
const setTarget = key => { clearPlaces(); return addPlace(key, R.scroll + 6.4); };
async function partC() {
  setStep(3); stopTrain(); calm(); signal.visible = false; await gogoSay('네 가지 색을 한 번씩 더 말해 보자!');
  for (const w of C4) await sayAfter(w);
  let p = setTarget('house'); showBuckets(true); stage.view({ AIM: [2.6, 1.6, -2.2], TILT: 10, HALF_W: 5.8 }, 4);
  // C-1 눌러서 알아보기: 물감 통 → 흰 집이 그 색으로(색은 어디에나 입힐 수 있다)
  await gogoSay('물감 통을 하나씩 눌러 봐. 흰 집이 그 색이 될 거야!');
  await explore(ALL('bucket'), 1, async w => { await paint(p, w); await enWord(w); await en(named(w, 'house'), { ko: namedKo(w, 'house') }); note(w, 'manip'); note(w, 'hear'); note('house', 'hear'); });
  // C-2 잘 듣고 칠하기: 넷이 섞여 두 바퀴(처음 둘만 글자가 보인다 · 뒤 바퀴는 농장)
  await gogoSay('이번엔 잘 듣고 칠해 줘!');
  const order = shuffle(C4).concat(shuffle(C4));
  for (const [i, w] of order.entries()) { if (i === 4) { p = setTarget('farm'); await gogoSay('이번엔 농장을 칠해 보자!'); } const pl = i < 4 ? 'house' : 'farm', sup = i < 2 ? 'label' : 'none';
    await choose({ word: w, type: 'listen', support: sup, options: ALL(i < 4 ? 'bucket' : 'blob'), ask: hearOnly(w, sup), onRight: async () => { await paint(p, w); await en(named(w, pl), { ko: namedKo(w, pl) }); note(pl, 'hear'); await wait(0.3); } }); }
  // C-3 칠해진 색을 보고 영어 떠올리기
  await gogoSay('고고가 칠할게. 무슨 색인지 소리를 골라 봐!');
  for (const w of shuffle(C4)) { await paint(p, w); await wait(0.4);
    await choose({ word: w, type: 'recall', support: 'none', confirm: true, options: sounds(C4), ask: async () => {}, onRight: async () => { await enWord(w); } }); }
  // C-4 글자 넷과 색 넷 잇기
  showBuckets(false); await gogoSay('글자 넷과 색 넷을 이어 봐!');
  await link(words(C4), ALL('blob'), 'text', 'none');
  showBuckets(true); await extra(C4, w => choose({ word: w, type: 'listen', support: 'label', options: ALL('bucket'), ask: slow => enWord(w, { slow }), onRight: async () => { await paint(p, w); await enWord(w); } }));
  await gogoSay('네 가지 색을 다 칠할 수 있네!'); showBuckets(false); rail.home();
}

// ───────────────────────── 마디 D: 짧은 문장 ─────────────────────────
const STOP = () => optWord('stop', 0);
/** 달리는 기차를 「그 색의 곳 앞에서」 세운다 — 색이 다른 집(농장)이 줄지어 지나간다. */
function stopAt(c, pl, type, sayIt, support = 'none', gap = T.GAP) { const rest = shuffle(C4.filter(x => x !== c)), order = rest.slice(); order.splice(1 + Math.floor(Math.random() * 2), 0, c);
  return stopAtBase(c, type, sayIt, support, { gap, stopOpt: STOP(), spawn: (next, turn) => addPlace(pl, next, COL[order[turn % 4]], order[turn % 4]) }); }
async function partD() {
  setStep(4); clearPlaces(); stopTrain(); calm(); showBuckets(false); signal.visible = false; rail.home(); await gogoSay('손님은 색과 장소를 이어서 말해. 잘 들어 봐!');
  // D-1 「Red house, please!」 시범 → 아이가(색과 장소를 둘 다 들어야 고른다)
  for (const [who, c, pl] of [['rabbit', 'red', 'house'], ['pig', 'green', 'farm']]) { clearPlaces(); setRider(who, 'ride'); await en(req(c, pl), { ko: reqKo(c, pl), pitch: 1.4 }); await rail.driveTo(pl, COL[c], c); await en(req(c, pl), { ko: reqKo(c, pl) }); note(c, 'hear'); note(pl, 'hear'); await wait(0.6); setRider(who, 'off'); }
  await gogoSay('이번엔 네가 골라. 어디로 갈까?');
  const places = shuffle(['house', 'farm', 'house', 'farm']);
  for (const [i, c] of shuffle(C4).entries()) { clearPlaces(); const pl = places[i], pl2 = pl === 'house' ? 'farm' : 'house', c2 = pickOf(C4.filter(x => x !== c)), sup = i === 0 ? 'label' : 'none';
    const combo = (cc, pp) => ({ id: cc + '|' + pp, art: artC(cc, pp), label: `${W[cc].text} ${pp}`, ko: namedKo(cc, pp), small: true });
    const wr = await choose({ word: c, answer: c + '|' + pl, type: 'sentence', support: sup, options: [combo(c, pl), combo(c, pl2), combo(c2, pl), combo(c2, pl2)],
      ask: slow => en(req(c, pl), { slow, ko: i === 0 || slow ? reqKo(c, pl) : '' }),
      onWrong: async pick => { const [cc, pp] = pick.id.split('|'); await gogoSay(`그건 **${W[cc].text} ${pp}**.`); await en(named(cc, pp), { ko: namedKo(cc, pp) }); note(cc, 'hear'); },
      onRight: async () => { clearTray(); await rail.driveTo(pl, COL[c], c); await en(req(c, pl), { ko: reqKo(c, pl) }); } });
    note(pl, 'sentence', wr || sup !== 'none' ? 'assisted' : 'independent'); }
  // D-2 「Stop at the red house.」 시범 → 아이가(R1 의 Stop + 색 + 장소)
  await gogoSay('이번엔 딱 그 색 집 앞에서 멈추는 거야. 잘 봐!');
  { clearPlaces(); addPlace('house', R.scroll + 12, COL.blue, 'blue'); const b2 = addPlace('house', R.scroll + 22, COL.red, 'red'); await en(stopS('red', 'house'), { ko: stopKo('red', 'house') }); runTrain(); await until(() => xOf(b2) <= T.AT + 0.9); stopTrain(); await until(() => R.v === 0); popP(b2); glow(b2.g, true); await en(stopS('red', 'house'), { ko: stopKo('red', 'house') }); note('stop', 'hear'); note('red', 'hear'); await wait(0.6); }
  await gogoSay('이번엔 네가 멈춰 봐!');
  for (const [i, c] of shuffle(C4).entries()) { R.helped = false; const pl = i % 2 ? 'farm' : 'house';
    const wr = await stopAt(c, pl, 'sentence', slow => en(stopS(c, pl), { slow, ko: i === 0 || slow ? stopKo(c, pl) : '' }), i === 0 ? 'label' : 'none', i < 2 ? T.GAP : 7);   // 뒤의 둘은 집들이 바짝 붙어 지나간다
    const out = wr || R.helped || i === 0 ? 'assisted' : 'independent'; note(c, 'sentence', out); note('stop', 'sentence', out); note(pl, 'sentence', out); await en(stopS(c, pl), { ko: stopKo(c, pl) }); await wait(0.5); }
  clearTray(); await gogoSay('색이 들어간 문장도 알아듣네!');
}

// ───────────────────────── 마디 E: 기차 배달 모험 ─────────────────────────
/** 모험 속의 신호: 색 이름만 듣고 신호등의 불을 켠다(Red → 선다 · Green → 간다). 틀리면 choose 의 사다리로 짧게 다시 배우고 돌아온다. */
const gameLight = w => choose({ word: w, type: 'game', support: 'none', options: RG('lamp'), ask: hearOnly(w, 'none'), onRight: async () => { light(w); await enWord(w, { ko: false }); } });
async function partE() {
  setStep(5); clearPlaces(); stopTrain(); calm(); showBuckets(false); setFlag(null); rail.home(); signal.visible = true; cover.visible = false; lightsOff();
  await gogoSay('손님들을 색깔 집에 데려다주자. 신호등은 네가 켜는 거야!');
  const who = ['rabbit', 'pig', 'duck', 'chicken'], cols = shuffle(C4), pls = ['house', 'farm', 'house', 'farm'];
  for (let i = 0; i < 4; i++) { const c = cols[i], pl = pls[i];
    clearPlaces(); lightsOff(); signal.visible = true; runTrain(); await wait(1.2);
    const r = setRider(who[i], 'ground', R.scroll + 9); r.world = true; r.z = -1.3; r.c.hop(0.4, 0.4); await until(() => r.x - R.scroll < 4.5, 8);
    await gogoSay(i === 0 ? '어, 저기 손님이 있어! 무슨 불을 켤까?' : '저기 손님이 또 있어!'); await gameLight('red');                // Red 를 듣고 빨간불 → 기차가 선다
    await until(() => R.v === 0, 4); r.world = false; r.x = T.TX - 2.3; r.c.hop(0.7, 0.5); await wait(0.6); setRider(who[i], 'ride'); chime();
    // 손님이 가고 싶은 곳을 말한다 → 그 색 깃발을 객차에 단다(가는 동안 색을 기억하는 표)
    if (i === 0) await gogoSay('손님이 말한 색 깃발을 달아 주자!');
    await choose({ word: c, type: 'game', support: 'none', options: ALL(pickOf(['blob', 'balloon', 'bucket'])), ask: slow => en(req(c, pl), { slow, ko: slow ? reqKo(c, pl) : '', pitch: 1.4 }), onRight: async () => { setFlag(c); await en(named(c, pl), { ko: false }); } });
    await gameLight('green');                                                              // Green 을 듣고 초록불 → 출발
    signal.visible = false; R.helped = false; const wr = await stopAt(c, pl, 'game', slow => en(stopS(c, pl), { slow, ko: slow ? stopKo(c, pl) : '' }), 'none', i < 2 ? T.GAP : 7.5);
    const out = wr || R.helped ? 'assisted' : 'independent'; note(c, 'game', out); note('stop', 'game', out); note(pl, 'game', out); clearTray();
    const p = R.places.find(q => q.id === c && Math.abs(xOf(q) - T.AT) < T.WIN + 0.5); setRider(who[i], 'ground', p ? xOf(p) + 0.3 : -3); r.world = false; r.z = -1.9; r.c.hop(0.6, 0.5); r.c.mood('joy'); setFlag(null);
    await en('Thank you!', { ko: '고마워!', pitch: 1.4 }); await wait(0.7); setRider(who[i], 'off');
  }
  // 끝 장면: 네 색 집에 불이 켜지고, 잔치 풍선을 색 이름을 듣고 하나씩 띄운다
  clearPlaces(); signal.visible = false; const order = shuffle(C4); order.forEach((c, k) => { const p = addPlace('house', R.scroll + 1.0 + k * 3.1, COL[c], c); glow(p.g, true); popP(p); });
  stage.view({ AIM: [3.9, 2.2, -2], TILT: 10, HALF_W: 8.8 }, 3); await gogoSay('모두 집에 돌아왔어! 잔치 풍선을 띄우자. 잘 듣고 골라!');
  for (const c of shuffle(C4)) await choose({ word: c, type: 'game', support: 'none', options: ALL('balloon'), ask: hearOnly(c, 'none'),
    onRight: async () => { const b = balloons.find(q => q.c === c), p = R.places.find(q => q.id === c); b.x = p ? xOf(p) : 0; b.up = 0; b.g.visible = true; popP(p); tone(600, 1200, 0.25, { g: 0.06 }); await enWord(c, { ko: false }); } });
  confetti(); chime(); await gogoSay('마을이 알록달록해졌어!'); await wait(1.2); for (const b of balloons) b.g.visible = false; rail.home();
}

// ───────────────────────── 마디 F: 오늘의 영어 확인 → 나의 영어 수첩 ─────────────────────────
async function checkWord(w) {                                                             // 낱말 하나를 도움 없이 두 번(자리와 그림을 바꿔)
  let pass = true;
  for (let k = 0; k < 2; k++) { const wr = await choose({ word: w, type: 'listen', support: 'none', options: ALL(k ? pickOf(['house', 'farm', 'shop']) : pickOf(['balloon', 'blob'])), ask: hearOnly(w, 'none') }); if (wr || R.helped) pass = false; }
  log.setCheck(w, pass); return pass;
}
async function partF() {
  setStep(6); clearPlaces(); stopTrain(); calm(); showBuckets(false); signal.visible = false; await gogoSay('오늘 배운 색을 하나씩 확인해 보자. 도움 없이!');
  for (const w of shuffle(C4)) await checkWord(w);
  await v3.notebook(checkWord);
}

// ───────────────────────── 돌리기 ─────────────────────────
const PARTS = [['A', partA], ['B', partB], ['C', partC], ['D', partD], ['E', partE], ['F', partF]];
rail.play();
window.__v3 = { R, log, said: v3.said, errors: rail.errors, answer: v3.answer, counts: v3.counts };
document.title = 'READY ' + document.title;
v3.run(PARTS, '오늘은 색깔 영어를 배워요!').catch(e => { rail.errors.push(String(e && e.stack || e)); console.error(e); });
