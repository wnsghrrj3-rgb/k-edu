// 조림이네 집의 목소리. 기기 목소리(speechSynthesis)는 쓰지 않는다.
// 놀이마다 쓸 말은 lines.json [{ id, text, role, where }] 에 모으고, 셋째 묶음 도구로 파일을 만든다:
//   python voice/tools/make_voice.py --root kids/house/voice   →  audio/<역할>/<id>.mp3 · manifest.json
// say(말): 말은 id('common.more') 이거나 글이다. 글 앞의 꼬리로 목소리를 고른다 —
//   '빵 둘 줘!'(안내) · 'en:Apple'(천천히 한 번 + 보통 한 번) · 'en1:Apple'(보통 한 번) · 'letter:가' · 'baker:' 아저씨 · 'hana:' 하나 · 'duri:' 두리 · 'sfx:bell'(코드로 낸 소리)
//   여럿이면 ['가방', 'letter:가'] 차례로. 목록(lines.json)에 없는 말은 log.unlisted 에 적힌다(있으면 안 된다).
// say(id): 그 말의 파일을 틀고, 다 말하면 끝나는 약속(Promise)을 돌려준다. 파일이 없거나 소리를 껐으면 소리 없이 바로 지나간다.
// 말하는 동안 body 에 talking 이 붙는다(안내 줄 · 말풍선의 소리 그림이 움직인다).
// 확인용: window.__house.voice = { played, missed } — 머리 없는 창의 검사가 읽는다.

const W = typeof window !== 'undefined';
const BASE = new URL('./', import.meta.url).href;
const SPEED = W ? Math.max(1, Math.min(8, +((/[?&]speed=(\d+)/.exec(location.search) || [])[1] || 1))) : 1;
let LINES = {}, BYTEXT = {}, MAN = null, muted = false;
const LOG = { played: [], missed: [], asked: [], unlisted: [], sfx: [] };
const get = (f) => fetch(BASE + f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
export const ready = Promise.all([get('lines.json?v=1'), get('manifest.json?v=1')]).then(([l, m]) => {
  for (const x of l || []) { LINES[x.id] = x; BYTEXT[x.role + '|' + x.text] = x.id; }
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
  try { if (!ac) { ac = new AC(); gainNode = ac.createGain(); gainNode.gain.value = vol; gainNode.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; }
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
export function stop() { chain++; stop1(); }
function stop1() { seqNo++; if (now) { const n = now; now = null; try { n.src.onended = null; n.src.stop(); } catch (e) { /* 끝남 */ } n.done(); } talking(false); }
// 말 하나를 [역할, 글] 의 줄로 푼다
export function parts(spec) {
  if (spec == null || spec === '') return [];
  if (Array.isArray(spec)) return spec.flatMap(parts);
  if (LINES[spec]) return [{ id: spec, role: LINES[spec].role, text: LINES[spec].text }];
  const m = /^(en1|en|letter|baker|hana|duri|sfx):([\s\S]*)$/.exec(spec); if (!m) return [{ role: 'guide', text: spec }];
  if (m[1] === 'en') return [{ role: 'en_slow', text: m[2] }, { role: 'en', text: m[2] }];
  return [{ role: m[1] === 'en1' ? 'en' : m[1], text: m[2] }];
}
export const plain = (spec) => { const P = parts(spec).filter((p) => p.role !== 'sfx' && p.role !== 'en_slow'); return P.map((p) => p.text).join(' '); };
export const hasFile = (spec) => { const P = parts(spec).filter((p) => p.role !== 'sfx'); return P.length > 0 && P.every((p) => !!fileOf(p.id || BYTEXT[p.role + '|' + p.text])); };
let chain = 0;
export async function say(spec) {
  await ready; const my = ++chain; const P = parts(spec);
  for (let i = 0; i < P.length; i++) {
    if (my !== chain) return; const p = P[i];
    if (p.role === 'sfx') { stop1(); await sfx(p.text); continue; }
    const id = p.id || BYTEXT[p.role + '|' + p.text]; if (!id) { LOG.asked.push(p.role + '|' + p.text); if (!LOG.unlisted.includes(p.role + '|' + p.text)) LOG.unlisted.push(p.role + '|' + p.text); stop1(); continue; }
    await sayId(id);
  }
}
let sfx = () => Promise.resolve(); export const setSfx = (f) => { sfx = f; };
export const ctx = () => audio(); export const out = () => gainNode;
let vol = .95; export function setVolume(v) { vol = Math.max(0, Math.min(1, v)); if (gainNode) gainNode.gain.value = vol; }
function sayId(id) {
  LOG.asked.push(id);
  return ready.then(() => new Promise((done) => {
    stop1(); const my = seqNo;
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
