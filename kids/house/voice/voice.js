// 조림이네 집의 목소리. 기기 목소리(speechSynthesis)는 쓰지 않는다.
// 놀이마다 쓸 말은 lines.json [{ id, text, role, where }] 에 모으고, 셋째 묶음 도구로 파일을 만든다:
//   python voice/tools/make_voice.py --root kids/house/voice   →  audio/<역할>/<id>.mp3 · manifest.json
// say(말): 말은 id('common.more') 이거나 글이다. 글 앞의 꼬리로 목소리를 고른다 —
//   '빵 둘 줘!'(안내) · 'en:Apple'(천천히 한 번 + 보통 한 번) · 'en1:Apple'(보통 한 번) · 'ens:Apple'(천천히 한 번) · 'letter:가' · 'baker:' 아저씨 · 'hana:' 하나 · 'duri:' 두리 · 'sfx:bell'(코드로 낸 소리)
//   여럿이면 ['가방', 'letter:가'] 차례로. 목록(lines.json)에 없는 말은 log.unlisted 에 적힌다(있으면 안 된다).
// say(id): 그 말의 파일을 틀고, 다 말하면 끝나는 약속(Promise)을 돌려준다. 파일이 없으면 읽을 만큼(dwell), 소리를 껐으면 소리 길이만큼 머문다.
// 말하는 동안 body 에 talking 이 붙는다(안내 줄 · 말풍선의 소리 그림이 움직인다).
// 확인용: window.__house.voice = { played, missed } — 머리 없는 창의 검사가 읽는다.

const W = typeof window !== 'undefined';
const BASE = new URL('./', import.meta.url).href;
const SPEED = W ? Math.max(1, Math.min(8, +((/[?&]speed=(\d+)/.exec(location.search) || [])[1] || 1))) : 1;
let LINES = {}, BYTEXT = {}, MAN = null, muted = false;
// 끈 소리는 이 창이 열려 있는 동안 화면을 옮겨 가도(집 지도 → 영역의 놀이) 꺼져 있다
const MUTE = 'kedu.kids.mute'; try { muted = sessionStorage.getItem(MUTE) === '1'; } catch (e) { /* 저장이 막힌 기기 */ }
const LOG = { played: [], missed: [], asked: [], unlisted: [], sfx: [], cut: [] };
const get = (f) => fetch(BASE + f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
export const ready = Promise.all([get('lines.json?v=75'), get('manifest.json?v=75')]).then(([l, m]) => {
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
  try { if (!ac) { ac = new AC(); gainNode = ac.createGain(); gainNode.gain.value = muted ? 0 : vol; gainNode.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; }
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
// 말 하나가 시작될 때 그 글을 받고, 끝날 때 부를 함수를 돌려주는 것(낱말 글자가 빛난다: play/word.js). 영역 화면만 건다
let hear = null; export const setHear = (f) => { hear = f; }, heard = (text) => (hear && hear(text)) || (() => {});
function talking(on) { if (W && document.body) document.body.classList.toggle('talking', on); }
export function stop() { chain++; stop1(); }
function stop1() { seqNo++; if (now) { const n = now; now = null; try { if (n.src) { n.src.onended = null; n.src.stop(); } } catch (e) { /* 끝남 */ } n.done(); } talking(false); }
// 말 하나를 [역할, 글] 의 줄로 푼다
export function parts(spec) {
  if (spec == null || spec === '') return [];
  if (Array.isArray(spec)) return spec.flatMap(parts);
  if (LINES[spec]) return [{ id: spec, role: LINES[spec].role, text: LINES[spec].text }];
  const m = /^(en1|ens|en|tale|letter|baker|hana|duri|sfx):([\s\S]*)$/.exec(spec); if (!m) return [{ role: 'guide', text: spec }];
  if (m[1] === 'en') return [{ role: 'en_slow', text: m[2] }, { role: 'en', text: m[2] }];
  return [{ role: m[1] === 'en1' ? 'en' : m[1] === 'ens' ? 'en_slow' : m[1], text: m[2] }];
}
export const plain = (spec) => { const Q = parts(spec), P = Q.filter((p) => p.role !== 'sfx' && (p.role !== 'en_slow' || Q.length < 2)); return P.map((p) => p.text).join(' '); };
export const hasFile = (spec) => { const P = parts(spec).filter((p) => p.role !== 'sfx'); return P.length > 0 && P.every((p) => !!fileOf(p.id || BYTEXT[p.role + '|' + p.text])); };
let chain = 0;
// 앞말이 끝나기 전에 아이가 누르지도 않았는데 다음 말로 바뀌면 log.cut 에 적힌다(있으면 안 된다)
let lastTap = -1e9, began = 0, saying = ''; if (W) addEventListener('pointerdown', () => { lastTap = performance.now(); }, { capture: true });
export const byTap = () => lastTap >= began, tapped = () => { lastTap = performance.now(); };
export async function say(spec) {
  const P = parts(spec); if (!P.length) return; if (going && !byTap()) LOG.cut.push([saying, plain(spec)]);
  const my = ++chain; going++; began = performance.now(); saying = plain(spec);
  try {
    await ready;
    for (let i = 0; i < P.length; i++) {
      if (my !== chain) return; const p = P[i];
      if (p.role === 'sfx') { stop1(); await sfx(p.text); continue; }
      const id = p.id || BYTEXT[p.role + '|' + p.text]; if (!id) { LOG.asked.push(p.role + '|' + p.text); if (!LOG.unlisted.includes(p.role + '|' + p.text)) LOG.unlisted.push(p.role + '|' + p.text); }
      await sayId(id, p.text, p.role + '|' + p.text);
    }
  } finally { doneOne(); }
}
let sfx = () => Promise.resolve(); export const setSfx = (f) => { sfx = f; };
export const ctx = () => audio(); export const out = () => gainNode;
let vol = .95; export function setVolume(v) { vol = Math.max(0, Math.min(1, v)); if (gainNode && !muted) gainNode.gain.value = vol; }
// 소리가 없는 말이 머무는 시간(밀리초) = 0.9초 + 글자 하나에 0.14초, 1.4초에서 5초 사이. ?speed 로 나눈다
export const dwell = (w) => Math.max(1.4, Math.min(5, .9 + w.replace(/[\s,.!?·「」]/g, '').length * .14)) * 1000 / SPEED;
// 우리 집 목소리(voice/family.js): '역할|글' 을 받아 녹음한 소리의 약속을 준다. 없으면 null
let own = null; export const setOwn = (f) => { own = f; };
// 방금 녹음한 소리를 한 번 튼다(따라 말하기). 누르거나 다음 말이 나오면 거기서 멈춘다
export async function playBuf(buf) {
  chain++; going++; try { await new Promise((done) => { stop1(); const a = audio(), me = { src: null, done: null }; let fin = false; const end = () => { if (fin) return; fin = true; if (now === me) { now = null; talking(false); } done(); }; me.done = end; now = me; talking(true);
    if (a) { const s = me.src = a.createBufferSource(); s.buffer = buf; s.connect(gainNode); s.start(); } setTimeout(end, buf.duration * 1000 / SPEED + 60); LOG.played.push({ id: 'mine', len: Math.round(buf.duration * 1000) }); }); } finally { doneOne(); }
}
export const decodeAudio = decode;
function sayId(id, text, key) {
  if (id) LOG.asked.push(id);
  return ready.then(() => new Promise((done) => {
    stop1(); const my = seqNo, rel = id ? fileOf(id) : '', t0 = performance.now(), a = audio(); let fin = false, src = null, late = 0;
    const me = { src: null, done: null }, off = heard(text), end = () => { if (fin) return; fin = true; clearTimeout(late); off(); if (now === me) { now = null; talking(false); } done(); };
    me.done = end; now = me; talking(true);
    // 소리를 껐을 때도 소리 길이만큼, 파일이 없으면 읽을 만큼 머문다. 그래서 켜든 끄든 박자가 같다
    const quiet = (why) => { if (why && id) LOG.missed.push(id + why); setTimeout(end, rel && MAN.len[rel] ? MAN.len[rel] / SPEED + 30 : dwell(text)); };
    const mine = own && own(key); if (!rel && !mine) return quiet(' '); if (!a) return quiet(' (소리 틀 없음)');
    late = setTimeout(() => { if (my === seqNo && !me.src) quiet(' (늦음)'); }, 2500);      // 2.5초 안에 못 받으면 소리 없이 간다
    (mine ? mine.then((b) => b || (rel ? fetchBuf(rel) : null)) : fetchBuf(rel)).then((buf) => {
      if (fin || my !== seqNo) return end(); if (performance.now() - t0 > 2500) return; clearTimeout(late); if (!buf) return quiet(' (못 받음)');
      src = me.src = a.createBufferSource(); src.buffer = buf; src.connect(gainNode); const len = Math.round(buf.duration * 1000);
      if (SPEED === 1 && a.state === 'running') src.onended = end; src.start(); setTimeout(end, len / SPEED + (SPEED === 1 && a.state === 'running' ? 400 : 30));
      LOG.played.push({ id, file: mine ? 'own' : rel, len, wait: Math.round(performance.now() - t0) });
    });
  }));
}
// 지금 말하는 중인가 · 말이 끝날 때까지 기다리기 · 지금 말의 번호(그 사이 끊기거나 바뀌었는지 볼 때)
let going = 0, IDLE = [];
export const busy = () => going > 0, mark = () => chain;
export const idle = () => (going ? new Promise((r) => IDLE.push(r)) : Promise.resolve());
function doneOne() { if (--going === 0) IDLE.splice(0).forEach((r) => r()); }
// 소리 끄기: 말은 그대로 흐르고(박자가 바뀌지 않게) 들리지만 않는다
export function setMuted(on) { muted = !!on; try { sessionStorage.setItem(MUTE, muted ? '1' : ''); } catch (e) { /* 막힘 */ } if (gainNode) gainNode.gain.value = muted ? 0 : vol; }
export const isMuted = () => muted;
export const log = LOG;
export const lines = () => LINES;
