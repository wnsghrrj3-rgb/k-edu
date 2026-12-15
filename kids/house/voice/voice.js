// 조림이네 집의 목소리. 기기 목소리(speechSynthesis)는 쓰지 않는다.
// 놀이마다 쓸 말은 lines.json [{ id, text, role, where }] 에 모으고, 셋째 묶음 도구로 파일을 만든다:
//   python voice/tools/make_voice.py --root kids/house/voice   →  audio/<역할>/<id>.mp3 · manifest.json
// say(id): 그 말의 파일을 틀고, 다 말하면 끝나는 약속(Promise)을 돌려준다. 파일이 없거나 소리를 껐으면 소리 없이 바로 지나간다.
// 말하는 동안 body 에 talking 이 붙는다(안내 줄 · 말풍선의 소리 그림이 움직인다).
// 확인용: window.__house.voice = { played, missed } — 머리 없는 창의 검사가 읽는다.

const W = typeof window !== 'undefined';
const BASE = new URL('./', import.meta.url).href;
const SPEED = W ? Math.max(1, Math.min(8, +((/[?&]speed=(\d+)/.exec(location.search) || [])[1] || 1))) : 1;
let LINES = {}, MAN = null, muted = false;
const LOG = { played: [], missed: [], asked: [] };
const get = (f) => fetch(BASE + f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
export const ready = Promise.all([get('lines.json?v=1'), get('manifest.json?v=1')]).then(([l, m]) => {
  for (const x of l || []) LINES[x.id] = x;
  MAN = m && m.len ? m : null;
});
export const text = (id) => (LINES[id] ? LINES[id].text : '');
export function fileOf(id) {
  const x = LINES[id]; if (!x || !MAN) return '';
  const rel = `audio/${x.role}/${x.id}.mp3`; return MAN.len[rel] ? rel : '';
}

// ── 소리 틀
let ac = null, dec = null, gainNode = null;
function audio() {
  const AC = W && (window.AudioContext || window.webkitAudioContext); if (!AC) return null;
  try { if (!ac) { ac = new AC(); gainNode = ac.createGain(); gainNode.gain.value = 0.95; gainNode.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; }
  return ac;
}
// 아이가 처음 누를 때 소리를 연다(브라우저는 누르기 전에는 소리를 막는다)
export function unlock() { const a = audio(); if (a && a.state === 'suspended') a.resume().catch(() => {}); }
export const unlocked = () => !!(ac && ac.state === 'running') || !!(W && navigator.userActivation && navigator.userActivation.hasBeenActive);
if (W) addEventListener('pointerdown', unlock, { capture: true });
function decode(ab) { try { if (!dec) dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 24000); return dec.decodeAudioData(ab); } catch (e) { return Promise.reject(e); } }
const BUF = new Map(), LOAD = new Map();
function fetchBuf(rel) {
  if (BUF.has(rel)) return Promise.resolve(BUF.get(rel));
  if (!LOAD.has(rel)) LOAD.set(rel, fetch(BASE + rel).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(decode).then((b) => { BUF.set(rel, b); return b; }).catch(() => { LOAD.delete(rel); return null; }));
  return LOAD.get(rel);
}
// 그 놀이(where)의 말을 미리 받아 둔다(누르고 나서 늦게 나오지 않게)
export function preload(...where) {
  ready.then(() => { if (!MAN || !MAN.groups) return; let i = 0; const seen = new Set();
    for (const w of where.flat()) for (const rel of MAN.groups[w] || []) { if (seen.has(rel) || BUF.has(rel)) continue; seen.add(rel); setTimeout(() => fetchBuf(rel), i++ * 15); } });
}

let now = null, seqNo = 0;
function talking(on) { if (W && document.body) document.body.classList.toggle('talking', on); }
export function stop() { seqNo++; if (now) { const n = now; now = null; try { n.src.onended = null; n.src.stop(); } catch (e) { /* 끝남 */ } n.done(); } talking(false); }
export function say(id) {
  LOG.asked.push(id);
  return ready.then(() => new Promise((done) => {
    stop(); const my = seqNo;
    const rel = fileOf(id);
    if (!rel) { LOG.missed.push(id); return done(); }
    if (muted) return done();
    const a = audio(); if (!a) { LOG.missed.push(id); return done(); }
    const t0 = performance.now();
    // 받는 데 오래 걸리면(2.5초) 기다리지 않고 지나간다
    const late = setTimeout(() => { if (my === seqNo && !now) { LOG.missed.push(id + ' (늦음)'); done(); } }, 2500);
    fetchBuf(rel).then((buf) => {
      clearTimeout(late);
      if (my !== seqNo || muted) return done();
      if (!buf) { LOG.missed.push(id + ' (못 받음)'); return done(); }
      const src = a.createBufferSource(); src.buffer = buf; src.connect(gainNode);
      const len = Math.round(buf.duration * 1000);
      let fin = false; const end = () => { if (fin) return; fin = true; if (now && now.src === src) { now = null; talking(false); } done(); };
      now = { src, done: end }; talking(true); src.onended = end; src.start();
      setTimeout(end, len / SPEED + 30);      // ?speed 로 빠르게 돌릴 때는 소리 끝을 기다리지 않는다(확인용)
      LOG.played.push({ id, file: rel, len, wait: Math.round(performance.now() - t0) });
    });
  }));
}
export function setMuted(on) { muted = !!on; if (muted) stop(); }
export const isMuted = () => muted;
export const log = LOG;
export const lines = () => LINES;
