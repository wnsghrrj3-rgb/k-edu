// 소리. 감각 설정의 「소리」 값이 허락할 때만 난다. 처음 값은 끔이다.
// 모든 소리는 아이가 누른 뒤에만 나고, 작게 시작해서 부드럽게 커진다(갑자기 나는 소리 없음).
// 바깥 서비스를 부르지 않는다: 효과음은 기기에서 만든다. 말은 미리 만들어 둔 소리 파일(special/voice/)이 있으면 그것을 틀고,
// 없으면 브라우저의 음성 합성으로 읽는다(그래서 파일이 덜 만들어져도 깨지지 않는다). 부르는 쪽은 say · talk 그대로다.
// 주소에 ?voicecheck 를 붙이면 파일 없이 기기 목소리로 읽은 문장을 화면 구석에 모아 보여 준다(빠진 문장 찾기).

import { sense } from './sense.js';

let ctx = null;
function audio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) { return null; } // 소리를 못 내는 기기에서도 화면은 그대로 간다
  return ctx;
}

// 부드러운 음 하나. at 초 뒤에 시작.
function tone(ac, freq, at, len, vol) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  const t = ac.currentTime + at;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.08);
  g.gain.linearRampToValueAtTime(0, t + len);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}

const FX = {
  tap: [[440, 0, 0.18]],
  done: [[523, 0, 0.35], [659, 0.18, 0.45]],
  beep: [[1320, 0, 0.14]],                       // 체온계의 「삑」(병원)
  page: [[330, 0, 0.08], [392, 0.07, 0.1]],      // 그림책 한 장(병원에서 기다릴 때)
};

export const sound = {
  // 효과음. 「효과음만」 이상일 때
  fx(name) {
    if (!sense.derived().fx) return false;
    const ac = audio();
    if (!ac) return false;
    (FX[name] || FX.tap).forEach(([f, at, len]) => tone(ac, f, at, len, 0.12));
    return true;
  },
  // 말 안내. 「말 안내까지」 이상일 때. 속도는 감각 설정의 「속도」를 따른다
  say(text) {
    const d = sense.derived();
    if (!d.voice || !text) return false;
    if (typeof text !== 'object') {      // 파일이 있으면 파일로(앞 말은 끊는다). 「가. 나. 다」처럼 이어 말하면 조각마다 찾아 차례로 튼다
      const parts = String(text).split(/\.\s+/).map((x) => x.trim()).filter(Boolean);
      if (parts.length && parts.every((x) => fileOf(x, 'guide'))) { const old = line.splice(0); stopNow(); if ('speechSynthesis' in window) window.speechSynthesis.cancel(); old.forEach((x) => x.res(false)); parts.forEach((x, i) => line.push({ text: x, who: 'guide', res: () => {}, gap: i ? 0.25 : 0, t0: performance.now() })); pump(); return true; }
      if (!('speechSynthesis' in window)) return false;
      stopNow(); missed(String(text));
    } else if (!('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    const en = typeof text === 'object' && text.en;      // 영어 낱말: { en: 'go' }
    const u = new SpeechSynthesisUtterance(en ? text.en : String(text));
    u.lang = en ? 'en-US' : 'ko-KR';
    u.rate = d.speechRate;
    u.volume = 0.8;
    window.speechSynthesis.speak(u);
    return true;
  },
  hush() {
    line.length = 0; stopNow();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  },
  // 줄 세워 말하기(장면의 안내 · 물어보기). 앞 말을 끊지 않고 뒤에 세운다. 둘 넘게 밀리면 가운데 것을 버린다.
  // who: 'guide' 안내 · 'kid' 아이(조금 높고 또렷) · 'adult' 대답하는 어른(조금 낮고 느리게). 말이 끝나면 풀리는 약속을 돌려준다
  talk(text, who = 'guide') {
    const d = sense.derived();
    if (!d.voice || !text || (!('speechSynthesis' in window) && !fileOf(String(text), who))) return Promise.resolve(false);
    return new Promise((res) => {
      line.push({ text: String(text), who, res, t0: performance.now() });
      while (line.length > 2) line.splice(1, 1)[0].res(false);
      pump();
    });
  },
  // 그 말을 읽는 데 걸릴 시간(초). 소리가 꺼져 있어도 글이 읽힐 만큼 머물게 하는 데 쓴다
  span(text) { return 0.7 + String(text || '').length * 0.2 / sense.derived().speechRate; },
};
const VOICE = { guide: [1, 1], kid: [1.35, 1.03], adult: [0.78, 0.9], slow: [0.78, 0.74] };
const line = []; let talking = false, cur = null;

// ── 소리 파일. manifest.json 의 files: { '역할|글': 'audio/역할/id.mp3' }, groups: { 'scenes/store': [파일…] }
// 부르는 쪽의 who → 파일의 역할: kid = child(아이) · adult · slow = adult(slow 는 조금 느리게 튼다) · 그 밖 = guide
const BASE = new URL('../voice/', import.meta.url).href, ROLE = { kid: 'child', child: 'child', adult: 'adult', slow: 'adult' };
let MAN = null; const BUF = new Map(), LOAD = new Map();
const CHECK = /[?&]voicecheck\b/.test(location.search);
const ready = fetch(BASE + 'manifest.json').then((r) => (r.ok ? r.json() : null)).then((m) => { MAN = m; preload(); }).catch(() => { MAN = null; });
function fileOf(text, who) {
  if (!MAN || !text) return '';
  const t = String(text).trim(), f = MAN.files, r = ROLE[who] || 'guide';
  return f[r + '|' + t] || f['guide|' + t] || f['child|' + t] || f['adult|' + t] || '';      // 같은 글이 다른 역할로만 있으면 그것을 쓴다(기계 목소리보다 낫다)
}
// 파일은 미리 받아 풀어 둔다(누르고 나서 늦게 나오지 않게). 푸는 데는 소리를 내지 않는 틀을 쓴다: 시작 단추 전에는 소리를 켜지 않는다
let dec = null;
function decode(ab) { try { if (!dec) dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 24000); return dec.decodeAudioData(ab); } catch (e) { return Promise.reject(e); } }
function fetchBuf(rel) {
  if (BUF.has(rel)) return Promise.resolve(BUF.get(rel));
  if (!LOAD.has(rel)) LOAD.set(rel, fetch(BASE + rel).then((r) => r.arrayBuffer()).then(decode).then((b) => { BUF.set(rel, b); return b; }).catch(() => null));
  return LOAD.get(rel);
}
function preload() {
  if (!MAN || !MAN.groups) return;
  const here = location.pathname.replace(/index\.html$/, '');
  for (const g in MAN.groups) if (here.includes('/' + g + '/') || here.endsWith('/' + g)) MAN.groups[g].forEach((rel, i) => setTimeout(() => fetchBuf(rel), i * 15));
}
// 지금 나는 파일 소리(끊을 수 있게)
let nowSrc = null;
function stopNow() { if (nowSrc) { const s = nowSrc; nowSrc = null; try { s.onended = null; s.stop(); } catch (e) { /* 이미 끝남 */ } if (s.fin) s.fin(false); } }
function playBuf(buf, who, fin, gap = 0, t0 = 0) {
  const ac = audio(); if (!ac) return false;
  const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = buf; g.gain.value = 0.85;
  if (who === 'slow') src.playbackRate.value = 0.9;
  src.connect(g).connect(ac.destination); src.fin = fin; src.onended = () => { if (nowSrc === src) nowSrc = null; fin(true); };
  nowSrc = src; src.start(ac.currentTime + gap); LOG.played.push(it0(who, buf, t0)); return true;
}
const it0 = (who, buf, t0) => ({ who, len: Math.round(buf.duration * 1000 / (who === 'slow' ? 0.9 : 1)), at: Math.round(performance.now()), wait: t0 ? Math.round(performance.now() - t0) : 0 });
// 확인용 기록(화면 없는 창의 검사가 읽는다): 파일로 튼 것 · 기기 목소리로 읽은 것
const LOG = { played: [], missed: [] }; window.__voice = Object.assign(window.__voice || {}, { log: LOG, ready: () => ready, fileOf: (t, w) => fileOf(t, w), loaded: () => BUF.size });
let box = null; const seen = new Set();
function checkBox() {
  if (box || !CHECK || !document.body) return box;
  box = document.createElement('div'); box.id = 'voicecheck'; box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;max-width:46vw;max-height:40vh;overflow:auto;padding:8px 10px;border-radius:10px;background:rgba(31,42,48,.88);color:#fff;font:600 12px/1.45 system-ui,sans-serif;pointer-events:none';
  box.innerHTML = '<b>기기 목소리로 읽은 말: <span>0</span></b>'; document.body.append(box); return box;
}
function missed(text) {
  LOG.missed.push(text); if (!CHECK || seen.has(text) || !checkBox()) return;
  seen.add(text); const d = document.createElement('div'); d.textContent = text; box.append(d); box.querySelector('span').textContent = seen.size;
}
if (CHECK) setTimeout(checkBox, 0);

function pump() {
  if (talking || !line.length) return;
  const it = line.shift(), [pitch, rate] = VOICE[it.who] || VOICE.guide; talking = true; cur = it;
  let done = false; const fin = (ok) => { if (done) return; done = true; if (cur === it) { cur = null; talking = false; } it.res(ok); pump(); };      // 끊긴 앞 말의 늦은 알림이 지금 말을 풀지 않게
  const rel = fileOf(it.text, it.who);
  if (rel) {      // 파일이 있으면 파일로. 아직 못 받았으면 받는 대로(받지 못하면 기기 목소리로)
    const go = (buf) => { if (done) return; if (buf && playBuf(buf, it.who, fin, it.gap || 0, it.t0)) { setTimeout(() => fin(true), (buf.duration / (it.who === 'slow' ? 0.9 : 1) + (it.gap || 0) + 2) * 1000); return; } speakNow(it, pitch, rate, fin); };
    if (BUF.has(rel)) go(BUF.get(rel)); else fetchBuf(rel).then(go);
    return;
  }
  speakNow(it, pitch, rate, fin);
}
function speakNow(it, pitch, rate, fin) {
  if (!('speechSynthesis' in window)) { fin(false); return; }
  missed(it.text);
  try {
    const u = new SpeechSynthesisUtterance(it.text);
    u.lang = 'ko-KR'; u.pitch = pitch; u.rate = sense.derived().speechRate * rate; u.volume = 0.8;
    u.onend = () => fin(true); u.onerror = () => fin(false);
    setTimeout(() => fin(true), (sound.span(it.text) + 3) * 1000);      // 끝났다는 알림이 안 오는 기기에서도 줄이 멈추지 않게
    window.speechSynthesis.speak(u);
  } catch (e) { fin(false); }
}
