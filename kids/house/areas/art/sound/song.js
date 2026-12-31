// 노래 재생기 — 그 단계의 songs.json 의 한 곡을 줄마다 「읊는 소리 → 0.3초 → 그 줄의 가락」으로 낸다. 줄과 줄 사이는 한 박 쉰다.
//   await sing('dori', t, { lines: [1, 2], stop, on: { line, tune, beat, stop, end, done } })   끝까지 나면 true, 누르거나 다른 말이 나와 끊기면 false
//     on.line(줄 번호, 줄) 읊기 시작 · on.tune(줄 번호, 줄, 가락의 초) 가락 시작 · on.beat(박 0~3, 줄 번호) · on.end(줄 번호) 줄 끝 · on.done() 곡 끝
//     stop: 'go' 둘째로 부르는 줄의 가락이 두 박 간 뒤 끊고 두 박 쉰 다음 「다시 시작!」과 함께 잇는다 · 'end' 두 박 쉬고 거기서 끝낸다(조림이 가르치기)
//     scale · scales(줄마다 하나): 빠르기의 배수. 없으면 줄의 speed(빠르게 1.3 · 느리게 0.7). 읊는 소리는 그대로이고 가락과 박만 바뀐다. 줄의 dyn 이 soft 면 그 줄을 0.35 로 작게
//     x: 노랫말 띠의 가운데 자리(가로). 줄마다 노랫말이 화면 아래에 한 줄 뜨고, 읊을 때는 줄이 통째로, 가락이 날 때는 음마다 글자가 하나씩 빛난다
//     on.stop(true|false) 멈춤이 시작됨 · 끝남        on.still(박 0~1) 멈춘 동안의 박
// 가락이 나는 동안에는 소리 없는 소리를 하나 걸어 둔다: 틀이 「말하는 중」으로 알아 여섯 초 시계가 서고, 누르면 말처럼 끊긴다
// songs.json 의 sung 에 파일이 있으면(사람이 부른 녹음) 읊는 소리와 가락 대신 그 파일의 그 줄을 튼다. 녹음은 한 줄 네 박 + 한 박 쉼으로 부른 것이어야 한다
// 목소리 파일이 없으면 읊는 소리를 건너뛰고 가락만 낸다
import { area, HERE, F, J } from '../../api.js';
import { live, note } from './tone.js';
import { speak, hasVoice } from '../methods/say.js';
import { lyric, sung, read, lyricOff } from '../methods/word.js';
const { V } = F, HOME = new URL('../', import.meta.url).href;
export const SONGS = await fetch(HOME + `s${area.stage(HERE)}/songs.json`).then((r) => r.json());
export const songOf = (id) => { const s = SONGS.find((x) => x.id === id); if (!s) throw new Error('없는 노래: ' + id); return s; };
const RATE = { fast: 1.3, slow: .7 }, SOFT = .35;      // 줄의 speed · dyn
export const LOG = [];      // 검사가 읽는다: 줄 · 박 · 멈춤 · 끝
const mark = (k, v) => LOG.push([k, v, Math.round(performance.now())]);
const SUNG = new Map(), sungBuf = (s) => { if (!SUNG.has(s.id)) SUNG.set(s.id, fetch(HOME + s.sung).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status)))).then(V.decodeAudio).catch(() => null)); return SUNG.get(s.id); };
async function till(at, t, alive) { while (performance.now() < at) { await J.frame(t); if (alive && !alive()) return false; } return true; }

// 가락의 한 도막(from 박부터 to 박까지). 끊기면 false
async function tune(s, n, L, t, from, to, on, rec, mineYet, k = 1) {
  const beat = 60 / s.bpm / k, loud = L.dyn === 'soft' ? SOFT : 1, sp = J.speed, a = live(), sec = (to - from) * beat, any = V.ctx(); let over = false, g = null;
  const hold = any ? V.playBuf(any.createBuffer(1, Math.ceil(any.sampleRate * (sec + .1)), any.sampleRate)) : J.wait(sec, t); hold.then(() => { if (performance.now() < t0 + sec * 1000 / sp - 60) over = true; });      // 제때 끝난 것은 끊긴 것이 아니다(기기가 버벅여 늦게 알아챘을 때)
  const lead = .05, t0 = performance.now() + lead * 1000 / sp;
  if (a) {
    g = a.createGain(); g.gain.value = loud; g.connect(V.out()); const c0 = a.currentTime + lead / sp;
    if (rec) { const b = a.createBufferSource(); b.buffer = rec; b.playbackRate.value = k; b.connect(g); b.start(c0, ((n - 1) * 5 + from) * beat * k, sec * k); }
    else { let at = 0; for (const x of L.notes) { if (at >= from - .001 && at < to - .001) note(x.n, c0 + (at - from) * beat / sp, x.b * beat / sp, g); at += x.b; } }
    if (to < 4) { g.gain.setValueAtTime(loud, c0 + sec / sp - .03); g.gain.linearRampToValueAtTime(.0001, c0 + sec / sp); }      // 멈춤: 울림까지 딱 끊는다
  }
  const cut = () => { if (g) { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0, a.currentTime, .02); } };
  try {
    // 때에 맞춰 부를 것: 음마다 노랫말의 글자 하나 · 박마다 on.beat
    const E = []; let p = 0; L.notes.forEach((x, i) => { if (p >= from - .001 && p < to - .001) E.push([p, () => sung(i)]); p += x.b; }); for (let b = from; b < to; b++) E.push([b, () => { mark('beat', n + ':' + b); if (on.beat) on.beat(b, n); }]); E.sort((x, y) => x[0] - y[0]);
    for (const [q, fn] of E) { if (!await till(t0 + (q - from) * beat * 1000 / sp, t, () => !over && mineYet())) { cut(); return false; } fn(); }
    if (!await till(t0 + sec * 1000 / sp - 40, t, () => !over && mineYet())) { cut(); return false; } await till(t0 + sec * 1000 / sp, t); return true;
  } catch (e) { cut(); throw e; }
}

let turn = 0;      // 새 노래가 앞 노래를 끊었으면 앞 노래는 거기서 그치고 노랫말 띠를 건드리지 않는다
let signOf = null; export const setSign = (f) => { signOf = f; };
// 작게 부르는 줄은 읊는 소리도 같은 비율로 줄인다. 그 사이 소리를 껐다 켰으면 건드리지 않는다
async function quietly(on, fn) { const g = on && V.out(), v = g ? g.gain.value : 0; if (!g || !v) return fn(); g.gain.value = v * SOFT; const low = g.gain.value; try { return await fn(); } finally { if (g.gain.value === low) g.gain.value = v; } }
export async function sing(id, t, o = {}) { const my = ++turn; window.__singing = (window.__singing || 0) + 1; try { return await sing1(id, t, o, () => my === turn); } finally { window.__singing--; if (my === turn) lyricOff(); } }
async function sing1(id, t, { lines, stop = '', on = {}, last = true, x, scales, scale } = {}, mineYet = () => true) {
  const s = songOf(id), N = lines || s.lines.map((_, i) => i + 1), rec = s.sung ? await sungBuf(s) : null; mark('song', id);
  const rate = (i) => (scales && scales[i]) || scale || RATE[s.lines[N[i] - 1].speed] || 1; let sign = null;
  try { for (const [i, n] of N.entries()) {
    const L = s.lines[n - 1], k = rate(i), beat = 60 / s.bpm / k; mark('line', n); lyric(L, x); if (on.line) on.line(n, L);
    if (!rec && hasVoice(L.text)) { if (!await quietly(L.dyn === 'soft', () => speak(L.key))) return false; read(false); await J.wait(.3, t); }
    if (!mineYet()) return false;
    if (sign) sign.remove(); sign = i && k !== rate(i - 1) && signOf ? signOf(k > rate(i - 1) ? 'fast' : 'slow') : null;      // 빠르기가 바뀌는 줄의 첫 박에 토끼 · 거북
    mark('tune', n); if (on.tune) on.tune(n, L, 4 * beat, k); const stops = stop && i === Math.min(1, N.length - 1);
    if (!await tune(s, n, L, t, 0, stops ? 2 : 4, on, rec, mineYet, k)) return false;
    if (stops) {
      mark('stop', n); if (on.stop) on.stop(true); const t0 = performance.now(); for (let b = 0; b < 2; b++) { await till(t0 + b * beat * 1000 / J.speed, t); if (on.still) on.still(b); } await till(t0 + 2 * beat * 1000 / J.speed, t); if (on.stop) on.stop(false); mark('go', n);
      if (stop === 'end') return true;
      await speak('다시 시작!'); if (on.again) on.again(); F.chk(t); if (!await tune(s, n, L, t, 2, 4, on, rec, mineYet, k)) return false;
    }
    mark('end', n); if (on.end) on.end(n); if (i < N.length - 1) await J.wait(beat, t);
  } } finally { if (sign) sign.remove(); }
  mark('done', id); if (last && on.done) on.done(); return true;
}
if (typeof window !== 'undefined') window.__song = LOG;
