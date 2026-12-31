// 마이크(83번 9 · 10절). 녹음은 누를 때만 하고, 끝나면 마이크를 바로 놓는다. 어디에도 보내지 않는다.
import { decodeAudio } from './voice.js?v=75';
export const can = () => typeof navigator !== 'undefined' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
let no = false;
const open = () => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
// 부모 화면에서 켤 때 한 번 묻는다. 써도 되면 참
export async function ask() { if (!can()) return false; try { (await open()).getTracks().forEach((x) => x.stop()); no = false; return true; } catch (e) { no = true; return false; } }
// 지금 쓸 수 있나(묻지 않고 본다): 마이크가 없거나 거절했으면 거짓
export async function usable() {
  if (!can() || no) return false;
  try { const p = await navigator.permissions.query({ name: 'microphone' }); if (p.state === 'denied') return false; } catch (e) { /* 모르는 브라우저는 눌렀을 때 안다 */ }
  try { return (await navigator.mediaDevices.enumerateDevices()).some((d) => d.kind === 'audioinput'); } catch (e) { return false; }
}
// 녹음 시작 → { stop(), done: 약속(Blob 또는 null) }. ms 가 지나면 저절로 멈춘다. 마이크를 못 쓰면 null
export async function record(ms) {
  let st; try { st = await open(); } catch (e) { no = true; return null; }
  try {
    const r = new MediaRecorder(st), bits = []; let id = 0; r.ondataavailable = (e) => { if (e.data.size) bits.push(e.data); };
    const done = new Promise((res) => { r.onstop = r.onerror = () => { clearTimeout(id); st.getTracks().forEach((x) => x.stop()); res(bits.length ? new Blob(bits, { type: r.mimeType }) : null); }; }), stop = () => { if (r.state !== 'inactive') r.stop(); };
    r.start(); id = setTimeout(stop, ms); return { stop, done };
  } catch (e) { st.getTracks().forEach((x) => x.stop()); return null; }
}
// 녹음을 듣기 좋게: 앞뒤 빈 데를 자르고 작은 소리를 키운다. 아무 소리도 없으면 null
export async function tidy(data) {
  let b; try { b = await decodeAudio(data instanceof Blob ? await data.arrayBuffer() : data.slice(0)); } catch (e) { return null; }
  const d = b.getChannelData(0), n = Math.max(1, Math.round(b.sampleRate * .02)), lv = []; let pk = 0; for (let i = 0; i < d.length; i += n) { let m = 0; for (let k = i; k < Math.min(d.length, i + n); k++) m = Math.max(m, Math.abs(d[k])); lv.push(m); pk = Math.max(pk, m); }
  if (pk < .012) return null; const th = Math.max(.01, pk * .08), a = lv.findIndex((x) => x > th), z = lv.length - 1 - [...lv].reverse().findIndex((x) => x > th), from = Math.max(0, (a - 4) * n), to = Math.min(d.length, (z + 8) * n), g = Math.min(6, .8 / pk);
  const o = new AudioBuffer({ length: Math.max(1, to - from), numberOfChannels: 1, sampleRate: b.sampleRate }), q = o.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = d[from + i] * g; return o;
}
