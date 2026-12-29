// 노래 재생기 — songs.json 의 한 곡을 줄마다 「읊는 소리 → 0.3초 → 그 줄의 가락」으로 낸다. 줄과 줄 사이는 한 박 쉰다.
//   await sing('dori', t, { lines: [1, 2], stop, on: { line, tune, beat, stop, end, done } })   끝까지 나면 true, 누르거나 다른 말이 나와 끊기면 false
//     on.line(줄 번호, 줄) 읊기 시작 · on.tune(줄 번호, 줄, 가락의 초) 가락 시작 · on.beat(박 0~3, 줄 번호) · on.end(줄 번호) 줄 끝 · on.done() 곡 끝
//     stop: 'go' 둘째로 부르는 줄의 가락이 두 박 간 뒤 끊고 두 박 쉰 다음 「다시 시작!」과 함께 잇는다 · 'end' 두 박 쉬고 거기서 끝낸다(조림이 가르치기)
//     on.stop(true|false) 멈춤이 시작됨 · 끝남        on.still(박 0~1) 멈춘 동안의 박
// 가락이 나는 동안에는 소리 없는 소리를 하나 걸어 둔다: 틀이 「말하는 중」으로 알아 여섯 초 시계가 서고, 누르면 말처럼 끊긴다
// songs.json 의 sung 에 파일이 있으면(사람이 부른 녹음) 읊는 소리와 가락 대신 그 파일의 그 줄을 튼다. 녹음은 한 줄 네 박 + 한 박 쉼으로 부른 것이어야 한다
// 목소리 파일이 없으면 읊는 소리를 건너뛰고 가락만 낸다
import { F, J } from '../../api.js';
import { live, note } from './tone.js';
import { speak, hasVoice } from '../methods/say.js';
const { V } = F, HOME = new URL('../', import.meta.url).href;
export const SONGS = await fetch(HOME + 's1/songs.json').then((r) => r.json());
export const songOf = (id) => { const s = SONGS.find((x) => x.id === id); if (!s) throw new Error('없는 노래: ' + id); return s; };
export const LOG = [];      // 검사가 읽는다: 줄 · 박 · 멈춤 · 끝
const mark = (k, v) => LOG.push([k, v, Math.round(performance.now())]);
const SUNG = new Map(), sungBuf = (s) => { if (!SUNG.has(s.id)) SUNG.set(s.id, fetch(HOME + s.sung).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status)))).then(V.decodeAudio).catch(() => null)); return SUNG.get(s.id); };
async function till(at, t, alive) { while (performance.now() < at) { await J.frame(t); if (alive && !alive()) return false; } return true; }

// 가락의 한 도막(from 박부터 to 박까지). 끊기면 false
async function tune(s, n, L, t, from, to, on, rec) {
  const beat = 60 / s.bpm, sp = J.speed, a = live(), sec = (to - from) * beat, any = V.ctx(); let over = false, g = null;
  const hold = any ? V.playBuf(any.createBuffer(1, Math.ceil(any.sampleRate * (sec + .1)), any.sampleRate)) : J.wait(sec, t); hold.then(() => { over = true; });
  const lead = .05, t0 = performance.now() + lead * 1000 / sp;
  if (a) {
    g = a.createGain(); g.connect(V.out()); const c0 = a.currentTime + lead / sp;
    if (rec) { const b = a.createBufferSource(); b.buffer = rec; b.connect(g); b.start(c0, ((n - 1) * 5 + from) * beat, sec); }
    else { let at = 0; for (const x of L.notes) { if (at >= from - .001 && at < to - .001) note(x.n, c0 + (at - from) * beat / sp, x.b * beat / sp, g); at += x.b; } }
    if (to < 4) { g.gain.setValueAtTime(1, c0 + sec / sp - .03); g.gain.linearRampToValueAtTime(.0001, c0 + sec / sp); }      // 멈춤: 울림까지 딱 끊는다
  }
  const cut = () => { if (g) { g.gain.cancelScheduledValues(a.currentTime); g.gain.setTargetAtTime(0, a.currentTime, .02); } };
  try {
    for (let b = from; b < to; b++) { if (!await till(t0 + (b - from) * beat * 1000 / sp, t, () => !over)) { cut(); return false; } mark('beat', n + ':' + b); if (on.beat) on.beat(b, n); }
    if (!await till(t0 + sec * 1000 / sp - 40, t, () => !over)) { cut(); return false; } await till(t0 + sec * 1000 / sp, t); return true;
  } catch (e) { cut(); throw e; }
}

export async function sing(id, t, { lines, stop = '', on = {}, last = true } = {}) {
  const s = songOf(id), beat = 60 / s.bpm, N = lines || s.lines.map((_, i) => i + 1), rec = s.sung ? await sungBuf(s) : null; mark('song', id);
  for (const [i, n] of N.entries()) {
    const L = s.lines[n - 1]; mark('line', n); if (on.line) on.line(n, L);
    if (!rec && hasVoice(L.text)) { if (!await speak(L.key)) return false; await J.wait(.3, t); }
    mark('tune', n); if (on.tune) on.tune(n, L, 4 * beat); const stops = stop && i === Math.min(1, N.length - 1);
    if (!await tune(s, n, L, t, 0, stops ? 2 : 4, on, rec)) return false;
    if (stops) {
      mark('stop', n); if (on.stop) on.stop(true); const t0 = performance.now(); for (let b = 0; b < 2; b++) { await till(t0 + b * beat * 1000 / J.speed, t); if (on.still) on.still(b); } await till(t0 + 2 * beat * 1000 / J.speed, t); if (on.stop) on.stop(false); mark('go', n);
      if (stop === 'end') return true;
      await speak('다시 시작!'); F.chk(t); if (!await tune(s, n, L, t, 2, 4, on, rec)) return false;
    }
    mark('end', n); if (on.end) on.end(n); if (i < N.length - 1) await J.wait(beat, t);
  }
  mark('done', id); if (last && on.done) on.done(); return true;
}
if (typeof window !== 'undefined') window.__song = LOG;
