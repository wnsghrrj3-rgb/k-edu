/* 기차 배달부 V3 · R1 「꼬마 기관사가 되어 보자!」 — 준호 2026-12-03 지시서(V3 전면 재설계).
 * 「게임에 영어 문제를 끼운다」가 아니라 「가르친다 → 되풀이한다 → 떠올린다 → 문장으로 넓힌다 → 기차 모험에서 쓴다 → 확인한다」.
 * 낱말 넷(Go · Stop · House · Farm)을 둘씩 묶어 배운다. 역의 일곱 걸음:
 *   ① 오늘의 영어 ② 낱말 만나기 ③ 함께 연습 ④ 영어 미니 놀이터 ⑤ 문장 배우기 ⑥ 기차 모험 ⑦ 나의 영어 수첩
 * 낱말마다의 기록 = engine/wordlog.js(종류 여덟 · 혼자/도움받아/틀림 · 헷갈린 낱말 · 다음 복습 날).
 * 틀리면: 1번 → 다시 들려준다 · 2번 → 그림 · 뜻 · 움직임을 다시 이어 보여 준다 · 3번 → 그 낱말의 짧은 다시 배우기 → 자리와 그림을 바꿔 다시 묻는다.
 * 고를 것의 자리는 물음마다 섞이고, 집과 농장은 색 · 크기가 다른 여러 그림으로 나온다(그림 하나를 외워서는 못 고른다).
 * 영어 목소리 · 우리말 안내는 기기 음성(임시). 말하기는 브라우저 음성 인식이 되는 곳에서만 「인식됨」으로 적고, 아니면 「말해 봄」으로만 적는다.
 * 확인용: ?fast(기다림을 줄인다) · ?part=A|B|C|D|E|F(그 마디부터) · ?mute · ?fresh(기록을 쓰지 않는다) · window.__v3 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStage, Q, clamp, rand } from '../../engine/stage.js';
import { createActor } from '../../engine/actor.js';
import { createCritter } from '../../engine/critter.js?v=81';
import { tone, hiss, unlock, isMuted, setMuted, chirp } from '../../engine/sound.js';
import { createLessonStore } from '../../engine/lesson.js';
import { createWordLog, GOAL_ALL, STATUS_KO, TYPES } from '../../engine/wordlog.js?v=1';

// ───────────────────────── 자료(R1) ─────────────────────────
const PIC = f => new URL('../../assets/trainq/' + f, import.meta.url).href;
const W = {
  go:    { text: 'Go',    ko: '가다 · 출발', pics: ['k_go.png'] },
  stop:  { text: 'Stop',  ko: '멈추다',     pics: ['k_stop.png'] },
  house: { text: 'House', ko: '집',         pics: ['k_house.png', 'k_house_blue.png', 'k_house_green.png', 'k_house_yellow.png', 'k_house_red.png'], tints: ['#f5f2ec', '#4E9BE8', '#6CC070', '#FFD24A', '#E8574E'] },
  farm:  { text: 'Farm',  ko: '농장',       pics: ['k_farm.png', 'k_farm_red.png', 'k_farm_blue.png', 'k_farm_yellow.png', 'k_farm_green.png'], tints: ['#f5f2ec', '#E8574E', '#4E9BE8', '#FFD24A', '#6CC070'] },
};
const WORDS = Object.keys(W), STEPS = ['오늘의 영어', '낱말 만나기', '함께 연습', '미니 놀이터', '문장 배우기', '기차 모험', '영어 수첩'];
const SENT = { go: { house: 'Go to the house.', farm: 'Go to the farm.' }, stop: { house: 'Stop at the house.', farm: 'Stop at the farm.' } };
const SENT_KO = { go: { house: '집으로 가자!', farm: '농장으로 가자!' }, stop: { house: '집 앞에서 멈춰!', farm: '농장 앞에서 멈춰!' } };
const T = { CAM: { AIM: [0.6, 1.5, -1.2], TILT: 13, FOV: 30, HALF_W: 7.4, MIN_DIST: 12 }, SKY: ['#8ccbee', '#bfe3f2', '#e9f6de'], TX: -1.6, SPEED: 2.8, ACCEL: 1.6, BRAKE: 3.2, LEN: 8, PZ: -3.3, AT: -3.6, WIN: 2.3, GAP: 10 };

// ───────────────────────── 때 · 말 ─────────────────────────
const FAST = Q.has('fast') ? 0.06 : 1, wait = s => new Promise(r => setTimeout(r, s * 1000 * FAST));
const $ = id => document.getElementById(id), el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickOf = a => a[Math.floor(Math.random() * a.length)];
if (Q.has('mute')) setMuted(true);
const said = [];                                                                          // 들려준 영어(확인용)
function tts(text, lang, rate = 1, pitch = 1) {
  return new Promise(res => {
    const est = (0.45 + text.length * (lang === 'ko' ? 0.15 : 0.085)) / rate;
    if (isMuted() || FAST < 1 || !('speechSynthesis' in window)) return setTimeout(res, est * 1000 * FAST * (isMuted() ? 0.7 : 1));
    let done = false; const fin = () => { if (!done) { done = true; res(); } };
    try { const u = new SpeechSynthesisUtterance(text); u.lang = lang === 'ko' ? 'ko-KR' : 'en-US'; u.rate = rate * (lang === 'ko' ? 1.05 : 0.92); u.pitch = pitch; u.onend = u.onerror = fin; speechSynthesis.speak(u); } catch (_) { fin(); }
    setTimeout(fin, (est + 2.5) * 1000);
  });
}
const capEl = $('cap'), bigEl = $('big'); let lastEn = null, bigT = 0;
/** 고고의 짧은 우리말 안내(글 + 목소리). **낱말** 은 영어 글씨로 보인다. */
async function gogoSay(ko) { capEl.querySelector('p').innerHTML = ko.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); capEl.classList.add('on'); gogo.setMood('joy', 1.2); await tts(ko.replace(/\*\*/g, ''), 'ko', 1, 1.25); }
const capOff = () => capEl.classList.remove('on');
/** 영어 한마디(큰 글씨 + 뜻 + 목소리). o = { slow, ko:뜻을 같이 보일까, pitch, hide:글씨 없이 소리만 } */
async function en(text, o = {}) {
  said.push(text + (o.slow ? '~slow' : '')); lastEn = [text, o];
  if (!o.hide) { bigEl.querySelector('b').textContent = text; bigEl.querySelector('s').textContent = o.ko || ''; bigEl.classList.add('on'); const my = ++bigT; setTimeout(() => { if (bigT === my) bigEl.classList.remove('on'); }, Math.max(900, 1900 * FAST)); }
  await tts(text.replace(/!/g, ''), 'en', o.slow ? 0.62 : 1, o.pitch || 1);
}
const enWord = (w, o = {}) => en(W[w].text + '!', { ko: o.ko === false ? '' : W[w].ko, ...o });

// ───────────────────────── 무대(3D) ─────────────────────────
const canvas = $('c'), stage = createStage({ canvas, sky: T.SKY, cam: T.CAM, hemi: ['#ffffff', '#bfe0a2', 0.95], sun: { color: '#fff2cf', power: 2.7, pos: [5, 9, 8], box: [-13, 15, 9, -8] }, exposure: 1.0 }), { scene } = stage;
const V3 = THREE.Vector3, v1 = new V3(), errors = []; addEventListener('error', e => errors.push(String(e.message || e)));
const L = new GLTFLoader(), load = f => L.loadAsync(new URL('../../assets/' + f, import.meta.url).href).then(g => g.scene);
const [pack, kit] = await Promise.all([load('train.glb?v=1'), load('trainq.glb?v=1')]);
const cloneOf = (src, name) => { const s = src.getObjectByName(name); if (!s) throw new Error('모형에 없다: ' + name); const o = s.clone(); o.position.set(0, 0, 0); o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
function thing(name) {                                                                    // trainq.glb 의 물체 하나 — 색을 입히는 조각은 재질을 따로 둔다
  const g = cloneOf(kit, name), parts = {}; g.traverse(n => { const m = n.name && n.name.match(/^[a-z]+_([a-z0-9]+)/); if (m && !parts[m[1]]) parts[m[1]] = n; });
  for (const k of ['wall', 'win', 'red', 'green']) if (parts[k]) { let own = null; parts[k].traverse(m => { if (m.isMesh) { own = own || m.material.clone(); m.material = own; } }); parts[k].userData.mat = own; }
  g.userData.parts = parts; g.userData.name = name; return g;
}
const pm = (g, k) => g.userData.parts[k] && g.userData.parts[k].userData.mat;
const tint = (g, c) => { const m = pm(g, 'wall'); if (m) m.color.set(c); };
const glow = (g, on) => { const m = pm(g, 'win'); if (m) { m.emissive.set('#ffd27a'); m.emissiveIntensity = on ? 1.6 : 0; } };
function lamp(g, k, on) { const m = pm(g, k); if (!m) return; if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(on ? 1 : 0.28); m.emissive.copy(m.userData.c0); m.emissiveIntensity = on ? 1.7 : 0; }
// 땅과 철길(기차는 제자리, 땅이 흐른다)
{ const under = new THREE.Mesh(new THREE.PlaneGeometry(200, 70).rotateX(-Math.PI / 2), mat('#8ccf62')); under.position.set(0, -0.2, 3); under.receiveShadow = true; scene.add(under); }
const tiles = []; for (let i = -4; i <= 5; i++) { const t = cloneOf(pack, i % 2 ? 'tileB' : 'tileA'); t.traverse(m => { if (m.isMesh) m.castShadow = false; }); scene.add(t); tiles.push({ t, i }); }
const clouds = [[-14, 7.4, -24, 1.5], [-2, 8.8, -27, 1.9], [9, 6.8, -23, 1.3], [19, 8.2, -26, 1.7]].map(([x, y, z, k]) => { const m = cloneOf(pack, 'cloud'); m.position.set(x, y, z); m.scale.setScalar(k); scene.add(m); return m; });
// 기차
const train = new THREE.Group(), wheels = []; train.position.x = T.TX; scene.add(train);
const addWheel = (g, name, r, x, z) => { const w = cloneOf(pack, name); w.position.set(x, 0.14 + r, z); g.add(w); wheels.push({ w, r }); };
{ const loco = new THREE.Group(); loco.add(cloneOf(pack, 'loco')); for (const z of [0.56, -0.56]) { for (const x of [-0.55, 0.35]) addWheel(loco, 'wheelBig', 0.4, x, z); addWheel(loco, 'wheelSmall', 0.24, 1.02, z); } loco.add(cloneOf(pack, 'rod')); train.add(loco);
  const coach = new THREE.Group(); coach.add(cloneOf(pack, 'coachA')); for (const z of [0.56, -0.56]) for (const x of [-0.5, 0.5]) addWheel(coach, 'wheelSmall', 0.24, x, z); coach.position.x = -2.42; train.add(coach); }
const puffs = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), mat('#ffffff', { emissive: '#8f98ad', emissiveIntensity: 0.4 })); m.visible = false; scene.add(m); return { m, life: 0, v: new V3() }; }); let puffI = 0;
const puff = (k = 1) => { const p = puffs[puffI++ % puffs.length]; p.life = 1.5; p.m.position.set(T.TX + 0.95, 2.3, 0); p.v.set(-0.4 - R.v * 0.35, 1.2, 0); p.m.scale.setScalar(0.15 * k); p.m.visible = true; };
const gogo = await createActor(scene, { model: 'gogo' }), gs = gogo.state;
const signal = thing('signal'); signal.position.set(3.4, 0, -1.6); signal.scale.setScalar(1.25); signal.visible = false; scene.add(signal);
const cover = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.3, 0.5), mat('#8d93a5')); cover.position.set(3.4, 2.55, -1.35); cover.visible = false; scene.add(cover);      // 신호등 가리개(색을 보고는 못 맞히게)

// 내릴 곳(집 · 농장): 땅과 같이 흐른다
const R = { v: 0, to: 0, scroll: 0, places: [], t: 0, hot: [], expect: null, part: '', step: 0, helped: false, busy: false, riders: [] };
function addPlace(key, s, variant = 0) { const g = thing(key); if (variant) tint(g, W[key].tints[variant % W[key].tints.length]); const k = key === 'farm' ? 1.0 : 1.15; g.scale.setScalar(k); g.userData.k = k; scene.add(g); const p = { key, s, g, pop: 0 }; R.places.push(p); place(p); return p; }
const xOf = p => p.s - R.scroll, place = p => p.g.position.set(xOf(p), 0, T.PZ);
function clearPlaces() { for (const p of R.places) scene.remove(p.g); R.places.length = 0; }
const popP = p => { p.pop = 1; };
// 손님
const pool = {}; for (const k of ['rabbit', 'pig', 'duck', 'chicken']) { const c = await createCritter(scene, k, { size: 1.55 }); c.root.visible = false; pool[k] = c; }
function setRider(kind, mode, x = 0) { const c = pool[kind]; c.root.visible = mode !== 'off'; const r = R.riders.find(q => q.kind === kind) || (R.riders.push({ kind, c }), R.riders[R.riders.length - 1]); r.mode = mode; r.x = x; return r; }

function step(dt) {
  R.t += dt; R.v += clamp(R.to - R.v, -T.BRAKE * dt, T.ACCEL * dt); if (R.to === 0 && R.v < 0.02) R.v = 0; R.scroll += R.v * dt;
  for (const { t, i } of tiles) t.position.x = i * T.LEN - (R.scroll % (T.LEN * 2));
  for (const w of wheels) w.w.rotation.z -= R.v * dt / w.r;
  if (R.v > 0.3 && Math.random() < dt * 3 * R.v / T.SPEED) puff(); else if (R.v === 0 && Math.random() < dt * 0.5) puff(0.7);
  for (const p of puffs) if (p.life > 0) { p.life -= dt; p.m.position.addScaledVector(p.v, dt); p.m.scale.multiplyScalar(1 + dt * 0.9); if (p.life <= 0) p.m.visible = false; }
  for (const c of clouds) { c.position.x -= R.v * dt * 0.12; if (c.position.x < -26) c.position.x += 52; }
  train.position.y = R.v > 0.1 ? Math.abs(Math.sin(R.t * 9)) * 0.012 : 0;
  for (const p of R.places) { place(p); if (p.pop > 0) { p.pop = Math.max(0, p.pop - dt * 2.2); p.g.scale.setScalar(p.g.userData.k * (1 + Math.sin(p.pop * Math.PI) * 0.16)); } }
  gs.pos.x = T.TX - 0.88; gs.pos.z = 0.06; gs.y = 0.7 + train.position.y; gs.target = null;
  for (const r of R.riders) { const c = r.c; if (r.mode === 'ride') { c.state.pos.set(T.TX - 2.42 + 0.1, 0, 0); c.state.y = 0.78 + train.position.y; } else if (r.mode === 'ground') { c.state.pos.set(r.x - (r.world ? R.scroll : 0), 0, r.z ?? -1.2); c.state.y = 0; } c.update(dt); }
  gogo.update(dt);
}
gogo.place(T.TX - 0.88, 0.06, 0.45);
const runTrain = () => { if (R.to === 0) { R.to = T.SPEED; puff(1.5); tone(300, 520, 0.18, { type: 'triangle', g: 0.09 }); gogo.act('pullLever'); } };
const stopTrain = () => { if (R.to > 0) { R.to = 0; hiss(0.5, { g: 0.07, f: 3000 }); stage.shake(0.03); gogo.act('pullLever'); } };
const until = async (f, max = 30) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < max * 1000) await new Promise(r => setTimeout(r, 30)); };
/** 기차가 달려 그 내릴 곳 앞에 선다(시범 · 이야기 장면). */
async function driveTo(key, variant = 0) { const p = addPlace(key, R.scroll + 13, variant); runTrain(); await until(() => xOf(p) <= T.AT + 0.9); stopTrain(); await until(() => R.v === 0); popP(p); glow(p.g, true); return p; }
const chime = () => { tone(660, 660, 0.1, { type: 'triangle', g: 0.09 }); tone(880, 880, 0.16, { type: 'triangle', g: 0.09, at: 0.1 }); };
const buzz = () => tone(300, 220, 0.2, { type: 'triangle', g: 0.07 });

// ───────────────────────── 기록 · 위쪽 표시 ─────────────────────────
const log = createWordLog({ volatile: Q.has('fresh') || Q.has('fast') });
const stepsEl = $('steps'), chipsEl = $('chips'); STEPS.forEach(s => stepsEl.appendChild(el('i', '', s)));
const chips = {}; for (const w of WORDS) { const c = el('div', 'chip', `<b class="en">${W[w].text}</b><u></u>`); c.style.backgroundImage = `url(${PIC(W[w].pics[0])})`; chipsEl.appendChild(c); chips[w] = c; }
function setStep(n) { R.step = n; [...stepsEl.children].forEach((e, i) => { e.className = i < n ? 'done' : i === n ? 'now' : ''; }); }
function note(w, type, outcome = 'seen', o = {}) { log.log(w, type, outcome, o); const c = chips[w]; c.classList.add('met'); c.querySelector('u').style.width = Math.min(100, log.total(w) / GOAL_ALL * 100) + '%'; if (outcome !== 'wrong') { c.classList.remove('hot'); void c.offsetWidth; c.classList.add('hot'); } }
for (const w of WORDS) if (log.total(w)) { chips[w].classList.add('met'); chips[w].querySelector('u').style.width = Math.min(100, log.total(w) / GOAL_ALL * 100) + '%'; }

// ───────────────────────── 아래 단추 판 ─────────────────────────
const tray = $('tray'), showEl = $('show');
const clearTray = () => { tray.innerHTML = ''; R.expect = null; };
function optEl(o, support) {
  const b = el('button', 'opt ' + (o.kind || 'pic') + (o.small ? ' small' : ''));
  if (o.kind === 'sound') { b.innerHTML = `<b class="en">${o.label || ''}</b>`; if (support === 'none') b.classList.add('nolabel'); }
  else if (o.kind === 'word') b.innerHTML = `<b class="en">${o.label}</b>`;
  else { b.innerHTML = `<img src="${PIC(o.pic)}" alt=""><b class="en">${o.label || ''}</b><s>${o.ko || ''}</s>`; if (support === 'none') b.classList.add('nolabel'); else if (support === 'label') b.classList.add('noko'); }
  b.dataset.id = o.id; return b;
}
/** 누를 때까지 기다린다. els = [{ e, id }] → 누른 id */
const tapOne = els => new Promise(res => { for (const x of els) x.e.onpointerdown = ev => { ev.preventDefault(); unlock(); res(x); }; R.expect = Object.assign(R.expect || {}, { els, pick: id => { const x = els.find(q => q.id === id) || els[0]; res(x); } }); });
const picOf = (w, i) => W[w].pics[(i ?? Math.floor(Math.random() * W[w].pics.length)) % W[w].pics.length];
const optWord = (w, i, extra = {}) => ({ id: w, pic: picOf(w, i), label: W[w].text, ko: W[w].ko, ...extra });

/** 가르치기(틀림 2번): 그림 · 글자 · 뜻 · 움직임을 다시 잇는다. */
async function teach(w) {
  showEl.innerHTML = `<img src="${PIC(W[w].pics[0])}" alt="">`; showEl.classList.add('on');
  if (w === 'go') runTrain(); if (w === 'stop') stopTrain();
  await enWord(w, { slow: true }); await enWord(w); note(w, 'hear');
  showEl.classList.remove('on'); if (w === 'go') { await wait(0.6); stopTrain(); }
}
/** 다시 배우기(틀림 3번): 그 낱말만 짧게 — 듣고, 눌러 보고, 뜻을 본다. */
async function reteach(w, other) {
  clearTray(); await gogoSay(w === 'go' || w === 'stop' ? '**Go** 는 움직이는 거고, **Stop** 은 멈추는 거야. 다시 같이 해 보자!' : `**${W[w].text}** 는 ${W[w].ko}이야. 다시 같이 해 보자!`);
  await teach(w);
  const b = optEl(optWord(w, 0), 'full'); b.classList.add('ring'); tray.appendChild(b); R.expect = { kind: 'tap', answer: w }; await tapOne([{ e: b, id: w }]);
  if (w === 'go') runTrain(); if (w === 'stop') stopTrain(); await enWord(w); note(w, 'manip'); if (w === 'go') stopTrain(); clearTray();
}
/** 듣고 고르기 — 모든 「묻는」 놀이의 뼈대.
 *  o = { word, type, ask: 물음을 들려주는 함수(slow), options: 낱말들 또는 선택지, support: 'full'|'label'|'none', confirm: 고른 뒤 ✔ 로 정한다(소리 단추), onRight } */
async function choose(o) {
  const { word, type } = o; let wrongs = 0, support = o.support || 'none', helped = support === 'full', round = 0; R.helped = false;
  for (;;) {
    clearTray(); const opts = shuffle((typeof o.options === 'function' ? o.options(round) : o.options).map(x => typeof x === 'string' ? optWord(x, o.sameLook ? 0 : undefined, o.optExtra || {}) : x));
    const els = opts.map(x => { const e = optEl(x, support); tray.appendChild(e); if (support === 'full' && x.id === word) e.classList.add('ring'); return { e, id: x.id, o: x }; });
    R.expect = { kind: 'choose', answer: word, type };
    await o.ask(wrongs === 1);
    let pick;
    if (o.confirm) {                                                                     // 소리 단추: 눌러서 들어 보고 ✔ 로 정한다
      const ok = el('button', 'opt act', '✔'); ok.style.visibility = 'hidden'; tray.appendChild(ok); let sel = null;
      pick = await new Promise(res => { for (const x of els) x.e.onpointerdown = async ev => { ev.preventDefault(); unlock(); sel = x; els.forEach(q => q.e.classList.toggle('sel', q === x)); ok.style.visibility = 'visible'; en(W[x.id].text + '!', { hide: support === 'none' }); };
        ok.onpointerdown = () => sel && res(sel); R.expect.pick = id => res(els.find(q => q.id === id)); });
    } else pick = await tapOne(els);
    R.expect = null; if (R.helped) helped = true;
    if (pick.id === word) {
      pick.e.classList.add('yes'); chime(); els.forEach(x => { if (x !== pick) x.e.classList.add('gone'); x.e.classList.remove('nolabel', 'noko'); });
      note(word, type, helped || wrongs ? 'assisted' : 'independent'); if (o.onRight) await o.onRight(pick); else await enWord(word); await wait(0.35); clearTray(); return wrongs;
    }
    wrongs++; pick.e.classList.add('no'); buzz(); note(word, type, 'wrong', { confused: pick.id }); gogo.act('shrug'); helped = true;
    if (W[pick.id]) { pick.e.classList.remove('nolabel', 'noko'); await gogoSay(`그건 **${W[pick.id].text}**${W[pick.id].ko ? ' — ' + W[pick.id].ko : ''}.`); await enWord(pick.id); note(pick.id, 'hear'); }   // 틀린 것도 그 낱말을 한 번 더 듣는 자리
    if (wrongs === 1) { await gogoSay('다시 한번 들어 볼까?'); support = support === 'none' ? 'none' : support; }
    else if (wrongs === 2) { await gogoSay(`이번에는 **${W[word].text}** 야. 잘 봐!`); await teach(word); support = 'label'; }
    else { await reteach(word); support = 'full'; round++; }
  }
}
// 다시 듣기 · 천천히 · 도움
$('again').onclick = () => { if (lastEn) en(lastEn[0], { ...lastEn[1], slow: false }); };
$('slow').onclick = () => { if (lastEn) en(lastEn[0], { ...lastEn[1], slow: true }); };
$('help').onclick = () => { R.helped = true; tray.querySelectorAll('.opt').forEach(e => e.classList.remove('nolabel', 'noko')); const a = R.expect && R.expect.answer; const e = a && tray.querySelector(`.opt[data-id="${a}"]`); if (e) e.classList.add('ring'); };
{ const b = $('snd'); const draw = () => { b.style.opacity = isMuted() ? 0.4 : 1; }; draw(); b.onclick = () => { setMuted(!isMuted()); if (isMuted() && 'speechSynthesis' in window) speechSynthesis.cancel(); draw(); }; }

/** 따라 말하기. 음성 인식이 되면 그 낱말이 들렸을 때만 「인식됨」, 아니면 「말해 봄」으로만 적는다(아무 소리나 성공으로 치지 않는다). */
async function sayAfter(w) {
  clearTray(); showEl.innerHTML = `<img src="${PIC(W[w].pics[0])}" alt="">`; showEl.classList.add('on');
  await gogoSay('따라 말해 봐!'); await enWord(w, { slow: true }); await enWord(w);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let heard = false;
  if (SR && FAST === 1 && !isMuted()) {
    heard = await new Promise(res => { let done = false; const fin = v => { if (!done) { done = true; res(v); } }; try { const r = new SR(); r.lang = 'en-US'; r.maxAlternatives = 5; r.onresult = ev => { const all = [...ev.results[0]].map(a => a.transcript.toLowerCase()).join(' '); fin(all.includes(W[w].text.toLowerCase())); }; r.onerror = r.onend = () => fin(false); r.start(); setTimeout(() => { try { r.stop(); } catch (_) {} fin(false); }, 4000); } catch (_) { fin(false); } });
    note(w, 'say', heard ? 'said' : 'tried'); if (heard) { chime(); await gogoSay('잘 들렸어!'); }
  } else {                                                                              // 인식이 안 되는 곳: 말해 볼 틈을 주고 「말해 봄」으로만 적는다
    const b = el('button', 'opt act', '🎤 말했어요'); tray.appendChild(b); R.expect = { kind: 'tap', answer: 'said' }; await Promise.race([tapOne([{ e: b, id: 'said' }]), wait(6)]); note(w, 'say', 'tried');
  }
  showEl.classList.remove('on'); clearTray();
}
/** 짝 맞추기 · 글자 잇기 — 둘을 차례로 눌러 잇는다. left/right = 선택지들, same(a,b) = 짝인가 */
async function link(leftOpts, rightOpts, type, support = 'none') {
  clearTray(); const rowA = el('div', 'row'), rowB = el('div', 'row'); tray.append(rowA, rowB);
  const A = shuffle(leftOpts).map(o => { const e = optEl(o, o.kind === 'word' ? 'full' : support); rowA.appendChild(e); return { e, o }; }), B = shuffle(rightOpts).map(o => { const e = optEl(o, support); rowB.appendChild(e); return { e, o }; });
  let left = A.length, sel = null;
  R.expect = { kind: 'link', pairs: A.map(a => [a, B.find(b => b.o.id === a.o.id && !b.used)]) };
  await new Promise(res => {
    const tap = async x => { unlock(); if (x.used) return;
      if (!sel) { sel = x; x.e.classList.add('sel'); if (x.o.kind === 'word' || x.o.say) en(W[x.o.id].text + '!', { ko: '' }); return; }
      if (sel === x) return; const a = sel; sel = null; a.e.classList.remove('sel');
      if (a.o.id === x.o.id && A.includes(a) !== A.includes(x)) { a.used = x.used = true; a.e.classList.add('yes'); x.e.classList.add('yes'); chime(); note(a.o.id, type, R.helped ? 'assisted' : 'independent'); await enWord(a.o.id); a.e.classList.add('gone'); x.e.classList.add('gone'); if (--left === 0) res(); }
      else { a.e.classList.add('no'); x.e.classList.add('no'); buzz(); note(a.o.id, type, 'wrong', { confused: x.o.id }); R.helped = true; setTimeout(() => { a.e.classList.remove('no'); x.e.classList.remove('no'); }, 400); }
    };
    for (const x of [...A, ...B]) x.e.onpointerdown = ev => { ev.preventDefault(); tap(x); }; R.expect.tap = tap;
  });
  await wait(0.3); clearTray();
}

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
/** 맞춤: 이 마디에서 틀렸던 낱말은 두 번 더 한다(잘하는 낱말은 그냥 지나간다). */
async function extra(words, item) { const weak = words.filter(w => { const e = log.get(w); return e && (e.wrong - (R.wrongAt[w] || 0)) > 0; }); for (const w of words) R.wrongAt[w] = (log.get(w) || {}).wrong || 0; if (!weak.length) return; await gogoSay('조금만 더 같이 해 보자!'); for (const w of weak) { await item(w); await item(w); } }
R.wrongAt = {};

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
/** 달리는 기차를 「그 곳 앞에서」 세운다 — 내릴 곳이 번갈아 지나간다. 지나치면 다시 온다. → 틀린 횟수 */
async function stopAt(target, type, sayIt, support = 'none') {
  let wrongs = 0, passes = 0, next = R.scroll + 12, flip = Math.random() < 0.5; clearPlaces(); clearTray();
  const b = optEl(optWord('stop', 0), support === 'none' ? 'none' : 'label'); tray.appendChild(b); R.expect = { kind: 'timing', answer: target };
  const spawn = () => { const key = flip ? target : (target === 'house' ? 'farm' : 'house'); flip = !flip; const p = addPlace(key, next, 1 + Math.floor(Math.random() * 4)); next += T.GAP; return p; };
  spawn(); spawn(); runTrain(); await sayIt(false);
  const near = () => R.places.find(p => Math.abs(xOf(p) - T.AT) < T.WIN);
  for (;;) {
    const pressed = await new Promise(res => { let live = true; b.onpointerdown = ev => { ev.preventDefault(); unlock(); if (live) { live = false; res(true); } };
      R.expect.press = () => { if (live) { live = false; res(true); } };
      (async () => { while (live) { await new Promise(r => setTimeout(r, 40)); for (const p of R.places) if (p.key === target && !p.passed && xOf(p) < T.AT - T.WIN) { p.passed = true; live = false; res(false); } if (R.places[R.places.length - 1].s - R.scroll < 16) spawn(); while (R.places.length && xOf(R.places[0]) < -16) scene.remove(R.places.shift().g); } })(); });
    if (!pressed) { passes++; buzz(); await gogoSay(passes > 1 ? `**${W[target].text}** 가 오면 내가 알려 줄게!` : '앗, 지나쳤어! 다시 올 거야.'); await sayIt(true); if (passes > 1) { R.helped = true; b.classList.remove('nolabel'); } continue; }
    stopTrain(); await until(() => R.v === 0, 4); const p = near();
    if (p && p.key === target) { chime(); popP(p); glow(p.g, true); b.classList.add('yes'); return wrongs + passes; }
    wrongs++; buzz(); if (p) { note(target, type, 'wrong', { confused: p.key }); popP(p); await gogoSay(`여긴 **${W[p.key].text}** 야.`); await enWord(p.key); note(p.key, 'hear'); } else await gogoSay('아직이야. 조금 더 가 보자!');
    if (wrongs === 2) { await gogoSay(`**${W[target].text}** 는 이렇게 생겼어.`); await teach(target); } if (wrongs >= 3) { R.helped = true; b.classList.remove('nolabel'); }
    await sayIt(true); runTrain();
  }
}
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
    note('stop', 'game', wr2 || R.helped ? 'assisted' : 'independent'); clearTray();
    const p = R.places.find(q => q.key === dest && Math.abs(xOf(q) - T.AT) < T.WIN + 0.5); setRider(who, 'ground', p ? xOf(p) + 0.3 : -3); r.world = false; r.z = -1.9; r.c.hop(0.6, 0.5); r.c.mood('joy');
    await en('Thank you!', { ko: '고마워!', pitch: 1.4 }); await wait(0.7); setRider(who, 'off');
  }
  clearPlaces(); for (let k = 0; k < 4; k++) { const p = addPlace(k % 2 ? 'farm' : 'house', R.scroll + 1.5 + k * 3.4, k + 1); glow(p.g, true); popP(p); }
  stage.view({ AIM: [3.4, 1.8, -2], TILT: 11, HALF_W: 8.2 }, 3); confetti(); chime(); await gogoSay('모두 집에 돌아왔어! 마을에 불이 켜졌네!'); await wait(1.2); stage.view({ AIM: T.CAM.AIM, TILT: T.CAM.TILT, HALF_W: T.CAM.HALF_W }, 3);
}
function confetti() { const c = $('conf'); for (let i = 0; i < 40; i++) { const e = el('i'); e.style.left = Math.random() * 100 + 'vw'; e.style.background = pickOf(['#E8574E', '#FFD24A', '#6CC070', '#4E9BE8', '#9B6AD4']); e.style.animationDelay = Math.random() * 0.8 + 's'; c.appendChild(e); setTimeout(() => e.remove(), 3600); } }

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
  await notebook();
}
async function notebook() {
  const sh = $('sheet'); clearTray(); capOff();
  const draw = () => { sh.innerHTML = '<h2>나의 영어 수첩 — 오늘 배운 영어</h2><div class="cards"></div>'; const box = sh.querySelector('.cards');
    for (const w of WORDS) { const st = log.status(w), k = log.skills(w), c = el('div', 'wc', `<img src="${PIC(W[w].pics[0])}" alt=""><b>${W[w].text}</b><s>${W[w].ko}</s><em class="${st}">${STATUS_KO[st]}</em><div class="dots"><i class="l${k.listen}">듣기</i><i class="l${k.text}">글자</i><i class="l${k.recall}">기억</i><i class="l${k.sentence}">문장</i></div>`);
      c.onpointerdown = ev => { if (ev.target.classList.contains('more')) return; unlock(); enWord(w); };
      if (st === 'again' || st === 'practice') { const m = el('button', 'more', '다시 만나기'); m.onpointerdown = async ev => { ev.stopPropagation(); sh.classList.remove('on'); await reteach(w); await checkWord(w); draw(); sh.classList.add('on'); }; c.appendChild(m); }
      box.appendChild(c); }
    const done = el('button', 'opt act', '노선도로'); done.onpointerdown = () => { location.href = './index.html'; }; sh.appendChild(done); };
  draw(); sh.classList.add('on'); R.expect = { kind: 'notebook' }; log.setFlag('R1', 'done');
  if (!log.volatile && !Q.has('fresh') && !Q.has('fast')) { const old = createLessonStore(); old.setStamp('R1', WORDS.every(w => ['alone', 'recall'].includes(log.status(w))) ? 'gold' : 'silver'); for (const w of WORDS) old.note(w, ['alone', 'recall'].includes(log.status(w)) ? 'independent' : 'assisted'); }   // 노선도(옛 저장)에도 도장을 남겨 다음 역이 열리게
  for (const w of WORDS) { await enWord(w); await wait(0.2); }
}

// ───────────────────────── 걸음 ①: 오늘의 영어 ─────────────────────────
async function intro() {
  setStep(0); const sh = $('sheet'); sh.innerHTML = '<h2>오늘은 기차를 출발시키고 멈추는 영어를 배워요!</h2><div class="cards"></div>'; const box = sh.querySelector('.cards'), cards = {};
  for (const w of WORDS) { const c = el('div', 'wc', `<img src="${PIC(W[w].pics[0])}" alt=""><b>${W[w].text}</b><s>${W[w].ko}</s>`); c.onpointerdown = () => { unlock(); enWord(w); }; box.appendChild(c); cards[w] = c; }
  const go = el('button', 'opt act', '시작!'); sh.appendChild(go); sh.classList.add('on');
  R.expect = { kind: 'tap', answer: 'start' }; const started = tapOne([{ e: go, id: 'start' }]); let on = true; started.then(() => { on = false; });
  (async () => { await wait(0.5); for (const w of WORDS) { if (!on) return; Object.values(cards).forEach(c => c.classList.remove('lit')); cards[w].classList.add('lit'); await enWord(w); note(w, 'hear'); await wait(0.25); } Object.values(cards).forEach(c => c.classList.remove('lit')); go.classList.add('ring'); })();
  await started; unlock(); if ('speechSynthesis' in window) speechSynthesis.cancel(); sh.classList.remove('on');
}

// ───────────────────────── 손(3D 누르기) · 돌리기 ─────────────────────────
canvas.addEventListener('pointerdown', ev => { unlock(); let best = null, bd = 150; for (const h of R.hot) { const p = stage.screenOf(h.at()); const d = Math.hypot(p.x - ev.clientX, p.y - ev.clientY); if (d < bd) { bd = d; best = h; } } if (best) best.tap(); });
const PARTS = [['A', partA], ['B', partB], ['C', partC], ['D', partD], ['E', partE], ['F', partF]];
stage.play(FAST < 1 ? dt => { for (let i = 0; i < 8; i++) step(dt); } : step);   // 확인용 빨리 돌리기
async function run() {
  let from = Q.get('part') || log.flag('R1.part') || ''; if (log.flag('R1') === 'done' && !Q.get('part')) from = '';
  if (!from) await intro(); else { setStep(1); for (const w of WORDS) chips[w].classList.add('met'); }
  let go = !from;
  for (const [id, fn] of PARTS) { if (!go && id !== from) continue; go = true; R.part = id; log.setFlag('R1.part', id); await fn(); capOff(); }
}
window.__v3 = { R, log, said, errors,
  /** 확인용: 지금 물음에 답한다. right = 맞게 / 틀리게 */
  async answer(right = true) { const x = R.expect; if (!x) return 'none';
    if (x.kind === 'choose' && x.pick) { const els = x.els || []; const ids = [...tray.querySelectorAll('.opt[data-id]')].map(e => e.dataset.id); const id = right ? x.answer : ids.find(i => i !== x.answer) || x.answer; x.pick(id); return 'choose:' + id; }
    if (x.kind === 'tap' && x.pick) { x.pick(x.answer); return 'tap'; }
    if (x.kind === 'explore' && x.tap) { const w = x.need.house ? 'house' : 'farm'; x.tap(w); return 'explore:' + w; }
    if (x.kind === 'link' && x.tap) { const p = x.pairs.find(q => !q[0].used); if (p) { await x.tap(p[0]); await x.tap(p[1]); } return 'link'; }
    if (x.kind === 'timing' && x.press) { const p = R.places.find(q => (right ? q.key === x.answer : q.key !== x.answer) && Math.abs(xOf(q) - T.AT) < T.WIN * 0.7); if (p && R.v > 0.5) { x.press(); return 'timing'; } return 'wait'; }
    return x.kind; },
  counts: () => Object.fromEntries(WORDS.map(w => [w, { total: log.total(w), ...Object.fromEntries(TYPES.map(t => [t, (log.get(w) || { n: {} }).n[t] || 0])), wrong: (log.get(w) || {}).wrong || 0, status: log.status(w) }])) };
document.title = 'READY ' + document.title;
run().catch(e => { errors.push(String(e && e.stack || e)); console.error(e); });
