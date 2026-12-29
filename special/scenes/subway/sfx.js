// 지하철 장면의 소리: 역의 낮은 소리 · 열차가 들어오고 떠나는 바람 소리 · 문이 열리는 「치익」 · 개찰구 날개의 「달칵」 · 카드가 안 찍혔을 때의 낮은 두 음 · 안내 앞의 「딩동」. 파일 없이 그 자리에서 만든다.
// 경적 · 끼익 소리 · 음악은 없다. 낼지 말지는 부르는 쪽(main.js)이 연출 설정을 보고 정한다. 「소리 끔」이면 부르지 않는다(불빛만 보인다).
let ac = null, hum = null, out = null;
const ctx = () => { if (ac) return ac; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { ac = new A(); out = ac.createGain(); out.gain.value = 1; out.connect(ac.destination); } catch (_) { ac = null; } return ac; };
const noise = (a, sec, brown) => { const n = Math.floor(a.sampleRate * sec), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; } else d[i] = w; } return buf; };
const tone = (a, f, v, t, len, type = 'sine') => { const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0006, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.05); };
export const sfx = {
  log: [],      // 낸 소리의 이름(확인 도구가 읽는다)
  unlock() { const a = ctx(); if (a && a.state === 'suspended') a.resume().catch(() => {}); },
  // 「시끄러워요」: 모든 소리가 낮아진다(귀 덮개)
  soft(on) { const a = ctx(); if (a && out) out.gain.setTargetAtTime(on ? 0.3 : 1, a.currentTime, 0.4); },
  // 문: 바람 빠지는 소리가 짧게 한 번
  door() {
    sfx.log.push('door'); const a = ctx(); if (!a || a.state !== 'running') return false;
    const src = a.createBufferSource(); src.buffer = noise(a, 0.7, false); const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 0.7; const g = a.createGain(), t = a.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.04, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0006, t + 0.62); bp.frequency.setValueAtTime(3400, t); bp.frequency.exponentialRampToValueAtTime(1500, t + 0.6);
    src.connect(bp).connect(g).connect(out); src.start(t); src.stop(t + 0.7); return true;
  },
  // 개찰구의 날개: 낮은 「달칵」
  gate() { sfx.log.push('gate'); const a = ctx(); if (!a || a.state !== 'running') return false; tone(a, 190, 0.05, a.currentTime, 0.12, 'triangle'); tone(a, 140, 0.04, a.currentTime + 0.09, 0.16, 'triangle'); return true; },
  // 카드가 안 찍혔다: 낮은 두 음(꾸짖는 소리가 아니다)
  nope() { sfx.log.push('nope'); const a = ctx(); if (!a || a.state !== 'running') return false; tone(a, 330, 0.045, a.currentTime, 0.2); tone(a, 262, 0.045, a.currentTime + 0.22, 0.3); return true; },
  // 안내 앞의 「딩동」: 한 번, 낮게
  chime() { sfx.log.push('chime'); const a = ctx(); if (!a || a.state !== 'running') return false; tone(a, 660, 0.035, a.currentTime, 0.5); tone(a, 523, 0.035, a.currentTime + 0.32, 0.7); return true; },
  // 열차가 들어오고 떠날 때의 바람 소리: 서서히 커졌다 잦아든다(갑자기 나지 않는다)
  train() {
    sfx.log.push('train'); const a = ctx(); if (!a || a.state !== 'running') return false;
    const src = a.createBufferSource(); src.buffer = noise(a, 4.2, true); const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500; const g = a.createGain(), t = a.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.075, t + 1.6); g.gain.linearRampToValueAtTime(0.0, t + 4.0); lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(900, t + 1.8); lp.frequency.linearRampToValueAtTime(300, t + 4.0);
    src.connect(lp).connect(g).connect(out); src.start(t); src.stop(t + 4.2); return true;
  },
  // 역과 열차 안의 낮은 소리. level 0~1(0 이면 잦아든다)
  hum(level) {
    const a = ctx(); if (!a || a.state !== 'running') return;
    if (!hum) { if (level <= 0) return; const src = a.createBufferSource(); src.buffer = noise(a, 2, true); src.loop = true; const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240; const g = a.createGain(); g.gain.value = 0; src.connect(lp).connect(g).connect(out); src.start(); hum = { g, lp }; }
    hum.g.gain.setTargetAtTime(Math.max(0, Math.min(1, level)) * 0.05, a.currentTime, 0.5); hum.lp.frequency.setTargetAtTime(170 + 220 * level, a.currentTime, 0.5);
  },
};
