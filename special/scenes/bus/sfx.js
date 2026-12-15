// 버스 장면의 소리: 길의 낮은 소리 · 버스가 오는 낮은 소리 · 문이 열리는 「치익」 · 벨의 「띵」. 파일 없이 그 자리에서 만든다.
// 경적 · 급정거 소리 · 음악은 없다. 낼지 말지는 부르는 쪽(main.js)이 연출 설정을 보고 정한다. 「소리 끔」이면 부르지 않는다.
let ac = null, hum = null, out = null;
const ctx = () => { if (ac) return ac; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { ac = new A(); out = ac.createGain(); out.gain.value = 1; out.connect(ac.destination); } catch (_) { ac = null; } return ac; };
const noise = (a, sec, brown) => { const n = Math.floor(a.sampleRate * sec), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; } else d[i] = w; } return buf; };
export const sfx = {
  log: [],      // 낸 소리의 이름(확인 도구가 읽는다)
  // 첫 누르기에서 한 번 부른다(브라우저는 누르기 전에는 소리를 내지 않는다)
  unlock() { const a = ctx(); if (a && a.state === 'suspended') a.resume().catch(() => {}); },
  // 「시끄러워요」: 모든 소리가 낮아진다(귀 덮개)
  soft(on) { const a = ctx(); if (a && out) out.gain.setTargetAtTime(on ? 0.3 : 1, a.currentTime, 0.4); },
  // 문: 바람 빠지는 소리가 짧게 한 번(「치익」). 작게
  door() {
    sfx.log.push('door'); const a = ctx(); if (!a || a.state !== 'running') return false;
    const src = a.createBufferSource(); src.buffer = noise(a, 0.7, false); const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 0.7; const g = a.createGain(), t = a.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0006, t + 0.62); bp.frequency.setValueAtTime(3600, t); bp.frequency.exponentialRampToValueAtTime(1500, t + 0.6);
    src.connect(bp).connect(g).connect(out); src.start(t); src.stop(t + 0.7); return true;
  },
  // 벨: 맑은 한 음이 한 번(「띵」)
  bell() {
    sfx.log.push('bell'); const a = ctx(); if (!a || a.state !== 'running') return false;
    [[880, 0.06], [1760, 0.018]].forEach(([f, v]) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0006, t + 0.9); o.connect(g).connect(out); o.start(t); o.stop(t + 0.95); });
    return true;
  },
  // 길과 버스의 낮은 소리: 낮게 깔리는 바람 같은 소리. level 0~1(0 이면 잦아든다)
  hum(level) {
    const a = ctx(); if (!a || a.state !== 'running') return;
    if (!hum) { if (level <= 0) return; const src = a.createBufferSource(); src.buffer = noise(a, 2, true); src.loop = true; const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240; const g = a.createGain(); g.gain.value = 0; src.connect(lp).connect(g).connect(out); src.start(); hum = { g, lp }; }
    hum.g.gain.setTargetAtTime(Math.max(0, Math.min(1, level)) * 0.05, a.currentTime, 0.5); hum.lp.frequency.setTargetAtTime(170 + 220 * level, a.currentTime, 0.5);
  },
};
