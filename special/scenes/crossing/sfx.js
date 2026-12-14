// 횡단보도의 소리 둘: 초록 불 신호음(짧고 낮게)과 먼 차 소리. 파일 없이 그 자리에서 만든다.
// 낼지 말지는 부르는 쪽(main.js)이 연출 설정을 보고 정한다. 「소리 끔」이면 부르지 않는다.
let ac = null, hum = null;
const ctx = () => { if (ac) return ac; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { ac = new A(); } catch (_) { ac = null; } return ac; };
export const sfx = {
  // 첫 누르기에서 한 번 부른다(브라우저는 누르기 전에는 소리를 내지 않는다)
  unlock() { const a = ctx(); if (a && a.state === 'suspended') a.resume().catch(() => {}); },
  // 초록 불: 낮은 두 음이 부드럽게 한 번
  green() {
    const a = ctx(); if (!a || a.state !== 'running') return false;
    [[392, 0], [523, 0.22]].forEach(([f, at]) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.42); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.45); });
    return true;
  },
  // 먼 차 소리: 낮게 깔리는 바람 같은 소리. level 0~1(0 이면 잦아든다)
  hum(level) {
    const a = ctx(); if (!a || a.state !== 'running') return;
    if (!hum) {
      if (level <= 0) return;
      const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }      // 갈색 잡음
      const src = a.createBufferSource(); src.buffer = buf; src.loop = true; const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; const g = a.createGain(); g.gain.value = 0;
      src.connect(lp).connect(g).connect(a.destination); src.start(); hum = { g, lp };
    }
    hum.g.gain.setTargetAtTime(Math.max(0, Math.min(1, level)) * 0.05, a.currentTime, 0.5); hum.lp.frequency.setTargetAtTime(180 + 240 * level, a.currentTime, 0.5);
  },
};
