// 말소리(어린이 차림의 skin.say 가 쓴다). 진행기의 voice.js 는 그대로 둔다.
// 미리 만들어 둔 소리 파일(kids/voice/ — 구글 음성)이 있으면 그것을 틀고, 없으면 기기 음성으로 읽는다(그래서 파일이 덜 만들어져도 깨지지 않는다).
//   파일 목록 kids/voice/manifest.json: files { '역할|글': 파일 } · groups { 차시 번호 · shell · book: [파일] } · len { 파일: ms }
//   역할: guide 안내 · letter 글자 소리 · en 영어. say('글') 은 guide → letter 차례로, say({ en }) 은 en 에서 찾는다
//   say 가 돌려주는 것: 파일로 틀면 그 파일의 길이(ms) · 기기 음성으로 읽으면 true · 못 하면 false (부르는 쪽은 그만큼 다음 일을 늦춘다)
//   주소에 ?voicecheck 를 붙이면 파일 없이 기기 음성으로 읽은 말을 화면 구석에 모아 보여 준다
// 기기 음성 고르기: ① getVoices() 는 늦게 채워진다 — voiceschanged 를 기다리고 1.5초가 지나도 비면 「음성 없음」
// ② 말(ko · en)마다 한 번 고른다: natural · neural · online → google → 기기 밖 → 그 말의 첫 음성   ③ 빠르기 0.85 · 높이 1.1 · 크기 0.9, 영어 0.8
import { TIMES } from './kit.js';

const W = typeof window !== 'undefined';
const S = W && 'speechSynthesis' in window ? window.speechSynthesis : null;
const picked = { ko: null, en: null }; let ready = null, muted = false, unlocked = false;
const norm = (l) => String(l || '').replace('_', '-');
export function choose(list, lang) {
  const pre = lang === 'ko' ? ['ko-KR', 'ko'] : ['en-US', 'en-GB', 'en'];
  let vs = []; for (const p of pre) { vs = list.filter((v) => norm(v.lang).toLowerCase().startsWith(p.toLowerCase())); if (vs.length) break; }
  if (!vs.length) return null;
  return vs.find((v) => /natural|neural|online/i.test(v.name)) || vs.find((v) => /google/i.test(v.name)) || vs.find((v) => v.localService === false) || vs[0];
}

// ── 소리 파일
const BASE = W ? new URL('../voice/', import.meta.url).href : '';
let MAN = null; const BUF = new Map(), LOAD = new Map(), HAS = { ko: false, en: false };
const CHECK = W && /[?&]voicecheck\b/.test(location.search), NOFILE = W && /[?&]nofile\b/.test(location.search);      // ?nofile: 파일을 쓰지 않는다(기기 음성만 — 견줄 때)
const manReady = W && !NOFILE && typeof fetch === 'function'
  ? fetch(BASE + 'manifest.json').then((r) => (r.ok ? r.json() : null)).catch(() => null).then((m) => { MAN = m && m.files ? m : null; if (MAN) for (const k in MAN.files) { if (k.startsWith('en|')) HAS.en = true; else HAS.ko = true; if (HAS.en && HAS.ko) break; } })
  : Promise.resolve();
export function fileOf(text) {
  if (!MAN || !text) return '';
  if (typeof text === 'object') return text.en ? MAN.files['en|' + String(text.en).trim()] || '' : '';
  const t = String(text).trim(); return MAN.files['guide|' + t] || MAN.files['letter|' + t] || '';
}
let ac = null, dec = null;
function audio() { const AC = W && (window.AudioContext || window.webkitAudioContext); if (!AC) return null; try { if (!ac) ac = new AC(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; } return ac; }
// 파일은 미리 받아 풀어 둔다(누르고 나서 늦게 나오지 않게). 푸는 데는 소리를 내지 않는 틀을 쓴다
function decode(ab) { try { if (!dec) dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 24000); return dec.decodeAudioData(ab); } catch (e) { return Promise.reject(e); } }
function fetchBuf(rel) {
  if (BUF.has(rel)) return Promise.resolve(BUF.get(rel));
  if (!LOAD.has(rel)) LOAD.set(rel, fetch(BASE + rel).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(decode).then((b) => { BUF.set(rel, b); return b; }).catch(() => { LOAD.delete(rel); return null; }));
  return LOAD.get(rel);
}
// 묶음(차시 번호 · 'shell' · 'book')의 파일을 미리 받는다
export function preload(...names) {
  manReady.then(() => { if (!MAN || !MAN.groups) return; const seen = new Set(); let i = 0;
    for (const n of names.flat()) for (const rel of MAN.groups[n] || []) { if (seen.has(rel) || BUF.has(rel)) continue; seen.add(rel); setTimeout(() => fetchBuf(rel), i++ * 12); } });
}
let nowSrc = null, seq = 0;
function stopFile() { seq++; if (nowSrc) { const s = nowSrc; nowSrc = null; try { s.onended = null; s.stop(); } catch (e) { /* 이미 끝남 */ } } }
function playFile(rel, text, t0) {
  const a = audio(); if (!a) return false;
  stopFile(); try { S && S.cancel(); } catch (e) { /* 없음 */ }
  const my = seq, go = (buf) => {
    if (my !== seq || muted) return;
    if (!buf) { speak(text); return; }      // 받지 못했다: 기기 음성으로 잇는다
    const src = a.createBufferSource(), g = a.createGain(); src.buffer = buf; g.gain.value = TIMES.volume; src.connect(g).connect(a.destination);
    src.onended = () => { if (nowSrc === src) nowSrc = null; }; nowSrc = src; src.start();
    LOG.played.push({ text: typeof text === 'object' ? text.en : String(text), file: rel, len: Math.round(buf.duration * 1000), at: Math.round(performance.now()), wait: Math.round(performance.now() - t0) });
  };
  if (BUF.has(rel)) go(BUF.get(rel)); else fetchBuf(rel).then(go);
  return Math.max(200, (MAN.len && MAN.len[rel]) || 800);
}
// 확인용 기록(화면 없는 창의 검사가 읽는다): 파일로 튼 것 · 기기 음성으로 읽은 것
const LOG = { played: [], missed: [] };
if (W) window.__voice = { log: LOG, ready: () => init(), fileOf, loaded: () => BUF.size, get man() { return MAN; } };
let box = null; const seenMiss = new Set();
function missed(text) {
  const t = typeof text === 'object' ? 'en: ' + text.en : String(text); LOG.missed.push(t); if (!CHECK || seenMiss.has(t) || !document.body) return;
  if (!box) { box = document.createElement('div'); box.id = 'voicecheck'; box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;max-width:46vw;max-height:40vh;overflow:auto;padding:8px 10px;border-radius:10px;background:rgba(31,42,48,.88);color:#fff;font:600 12px/1.45 system-ui,sans-serif;pointer-events:none';
    box.innerHTML = '<b>기기 음성으로 읽은 말: <span>0</span></b>'; document.body.append(box); }
  seenMiss.add(t); const d = document.createElement('div'); d.textContent = t; box.append(d); box.querySelector('span').textContent = seenMiss.size;
}

export function init() {
  if (ready) return ready;
  const voices = new Promise((res) => {
    if (!S) return res(false);
    const take = () => { const list = S.getVoices() || []; if (!list.length) return false; picked.ko = choose(list, 'ko'); picked.en = choose(list, 'en'); return true; };
    if (take()) return res(true);
    const t = setTimeout(() => res(take()), TIMES.voiceWait);
    S.addEventListener && S.addEventListener('voiceschanged', () => { if (take()) { clearTimeout(t); res(true); } }, { once: true });
  });
  ready = Promise.all([voices, Promise.race([manReady, new Promise((r) => setTimeout(r, 3000))])]).then(([v]) => v || HAS.ko);
  return ready;
}
init();
export const has = (lang = 'ko') => (!!picked[lang] || HAS[lang]) && !muted;
export const hasVoice = (lang = 'ko') => !!picked[lang] || HAS[lang];      // 소리 끔과 상관없이 그 말을 들려줄 수 있는가: 소리 파일이 있거나 기기 음성이 있다(영어 섬을 여는지 정한다)
export const hasFiles = (lang = 'ko') => HAS[lang];
export const name = (lang = 'ko') => (picked[lang] ? picked[lang].name : '');
export function setMuted(v) { muted = !!v; if (muted) hush(); }
export function unlock() { audio(); if (unlocked || !S) return; unlocked = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; S.speak(u); } catch (e) { /* 없음 */ } }
function speak(text) {
  const en = typeof text === 'object' && text.en, lang = en ? 'en' : 'ko', v = picked[lang];
  if (!S || !v) return false;
  try {
    S.cancel(); const u = new SpeechSynthesisUtterance(en ? text.en : String(text));
    u.voice = v; u.lang = v.lang; u.rate = en ? TIMES.rateEn : TIMES.rate; u.pitch = TIMES.pitch; u.volume = TIMES.volume; S.speak(u); missed(text); return true;
  } catch (e) { return false; }
}
// 말하기: 글 또는 { en: "dog" }. 파일이면 그 길이(ms), 기기 음성이면 true, 못 하면 false
export function say(text) {
  if (muted || !text) return false;
  const rel = fileOf(text);
  if (rel) { const ms = playFile(rel, text, performance.now()); if (ms) return ms; }
  stopFile(); return speak(text);
}
// 말의 길이(ms): say 가 돌려준 값이 수면 그것(파일의 길이), 아니면 글자 수로 어림한 값
export const ms = (r, guess) => (typeof r === 'number' ? r : r ? guess : 0);
export function hush() { stopFile(); try { S && S.cancel(); } catch (e) { /* 없음 */ } }
