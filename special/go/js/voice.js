// 말소리. 파일(voice/manifest.json, 공용 voice/tools/make_voice.py 가 만든다)이 있으면 그것을, 없으면 폰의 읽어 주기로.
// 누르고 0.2초 안에 나야 한다: 파일은 열릴 때 받아 두고 곧바로 풀어(decode) 둔다. 소리를 켜는 것은 첫 누름에서(폰의 약속).
// role: child 아이 목소리(카드 낱말 · 몸) · guide 안내(지금-다음 · 미리 봐요 · 찾아요 · 안전)
const BASE = new URL('../voice/', import.meta.url);
let man = null, ac = null, cur = null;
const bufs = new Map();         // 파일 → AudioBuffer
const raw = new Map();          // 파일 → Promise<ArrayBuffer>
const T = (window.__go = window.__go || {});
T.voice = { lat: [], played: [], tts: [] };
let t0 = 0;                     // 마지막 누름의 시각(지연을 잰다)

function ctx() {
  if (ac) return ac;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return null;
  ac = new C({ latencyHint: 'interactive' });
  return ac;
}
async function decode(f) {
  if (bufs.has(f)) return bufs.get(f);
  const c = ctx(); if (!c) return null;
  try { const ab = await fetchRaw(f); const b = await c.decodeAudioData(ab.slice(0)); bufs.set(f, b); return b; } catch { return null; }
}
function fetchRaw(f) {
  if (!raw.has(f)) raw.set(f, fetch(new URL(f, BASE)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }));
  return raw.get(f);
}
const fileOf = (text, role) => man?.files?.[role + '|' + text] || man?.files?.['child|' + text] || man?.files?.['guide|' + text] || null;

export const voice = {
  // 열릴 때 한 번: 목록을 받고, 그 화면의 파일을 미리 받아 풀어 둔다
  async init() {
    try { man = await (await fetch(new URL('manifest.json', BASE))).json(); } catch { man = { files: {}, groups: {} }; }
    this.preload('talk');
    // 첫 누름에서 소리를 켠다(폰은 누르기 전에는 소리를 막는다). 빈 소리 한 번으로 길을 연다
    const wake = () => { const c = ctx(); if (!c) return; if (c.state !== 'running') c.resume(); const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); };
    addEventListener('pointerdown', wake, { capture: true, passive: true });
    addEventListener('keydown', wake, { capture: true });
    return man;
  },
  preload(group) { for (const f of man?.groups?.[group] || []) decode(f); },
  // 누른 순간을 적는다(지연을 잴 때). 손을 뗀 순간(click 의 시각)부터 소리가 스피커로 나가기까지를 잰다
  mark(ts) { t0 = ts ?? performance.now(); },
  has(text, role = 'child') { return !!fileOf(text, role); },
  stop() { try { cur?.stop(); } catch {} cur = null; if ('speechSynthesis' in window) speechSynthesis.cancel(); },
  // 말하기. 앞 말은 끊는다
  async say(text, role = 'child') {
    if (!text) return;
    this.stop();
    const f = fileOf(text, role), c = ctx();
    if (f && c) {
      if (c.state !== 'running') c.resume();
      const b = bufs.get(f) || await decode(f);
      if (b) {
        const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); cur = s;
        if (t0) { T.voice.lat.push(Math.round(performance.now() - t0 + 1000 * ((c.baseLatency || 0) + (c.outputLatency || 0)))); t0 = 0; }
        T.voice.played.push(f);
        return;
      }
    }
    // 파일이 없으면 폰의 읽어 주기
    T.voice.tts.push(text); if (t0) { T.voice.lat.push(Math.round(performance.now() - t0)); t0 = 0; }
    if (!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; u.rate = 0.95;
    speechSynthesis.speak(u);
  },
  // 부드러운 소리 한 번(기다려요가 끝날 때 · 찾았을 때). 파일 없이 만든다
  chime(kind = 'soft') {
    const c = ctx(); if (!c) return; if (c.state !== 'running') c.resume();
    const notes = kind === 'found' ? [[784, 0], [1047, 0.09]] : [[660, 0], [880, 0.18], [1320, 0.36]];
    for (const [f, at] of notes) {
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 1);
    }
    T.voice.played.push('chime:' + kind);
  },
};
