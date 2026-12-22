/* 모둠 놀이판 소리 — 소리 파일 싣기 · 겹쳐 울리기 · 반음 오르기 · 끄기(설계 9장).
 * 소리 파일은 /kple/pad/assets/snd/<이름>.ogg(또는 .mp3 · .wav). 어떤 파일이 있는지는 그 폴더의 list.json(['pull.ogg', …]) 이 말한다.
 * 파일이 없는 이름은 합성음으로 운다(지금은 CC0 파일을 받지 못해 전부 합성음 — 장부 「준호 손 대기」). 소리가 없어도 놀이는 끝까지 간다 — 어떤 오류도 밖으로 던지지 않는다.
 * 이름: tick(닿음) · pull(해냄) · miss(헛손질) · bolt(번개 나팔) · splash(풍덩) · cheer(환호) · count(셋 둘 하나) · go(시작) · drum(북) · slip(미끄덩)
 *   const snd = createSound();  snd.play('pull', { semis: 2 });  snd.tension(구역, 0~1 | null);  snd.mute(true) */
const SEMI = n => Math.pow(2, n / 12);
export function createSound({ base = '/kple/pad/assets/snd/' } = {}){
  const st = { on: true, ready: false, files: {}, played: [] }; let ac = null, master = null; const bufs = new Map(), tens = new Map();
  const ctx = () => { if (ac) return ac; try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); master = ac.createGain(); master.gain.value = st.on ? .9 : 0; master.connect(ac.destination); } catch (_) { ac = null; } return ac; };
  async function loadFiles(){ try { const r = await fetch(base + 'list.json', { cache: 'no-store' }); if (!r.ok) return; const list = await r.json(); for (const f of list) { const name = f.replace(/\.\w+$/, ''); st.files[name] = f; } } catch (_) {} }
  async function buf(name){ if (!st.files[name] || !ctx()) return null; if (!bufs.has(name)) bufs.set(name, fetch(base + st.files[name]).then(r => r.arrayBuffer()).then(a => ac.decodeAudioData(a)).catch(() => null)); return bufs.get(name); }
  /** 첫 터치 뒤에 켠다 */
  function unlock(){ const a = ctx(); if (!a) return; if (a.state === 'suspended') a.resume().catch(() => {}); if (!st.ready) { st.ready = true; loadFiles(); } }
  addEventListener('pointerdown', unlock, { capture: true, passive: true }); addEventListener('keydown', unlock, { capture: true, passive: true });
  // ── 합성음(파일이 없을 때): 삑 소리만이 아니라 나무 · 물 · 북 느낌이 나게 잡음과 떨림을 섞는다
  const env = (g, t, a, d, peak) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  function tone(t, f, type, a, d, peak, f2){ const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(g, t, a, d, peak); o.connect(g).connect(master); o.start(t); o.stop(t + a + d + .05); }
  let noiseBuf = null; function noise(t, d, peak, lo, hi, sweepTo){ if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.setValueAtTime((lo + hi) / 2, t); if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + d); f.Q.value = Math.max(.4, (lo + hi) / 2 / Math.max(50, hi - lo)); env(g, t, .008, d, peak); s.connect(f).connect(g).connect(master); s.start(t, Math.random() * .5, d + .1); }
  const SYNTH = {
    tick:   (t, r) => { tone(t, 620 * r, 'triangle', .004, .06, .25, 420 * r); noise(t, .03, .12, 1500, 4000); },
    pull:   (t, r) => { noise(t, .09, .5, 120, 700); tone(t, 150, 'sine', .005, .16, .55, 70); tone(t + .02, 523.25 * r, 'triangle', .01, .32, .3); tone(t + .02, 1046.5 * r, 'sine', .01, .22, .12); },
    miss:   (t) => { tone(t, 190, 'triangle', .008, .2, .35, 95); noise(t, .12, .2, 200, 600); },
    slip:   (t) => { tone(t, 520, 'sine', .01, .25, .22, 180); },
    bolt:   (t) => { [392, 523.25, 659.25].forEach((f, i) => { tone(t + i * .09, f, 'sawtooth', .01, .2, .16); tone(t + i * .09, f * 2, 'triangle', .01, .16, .1); }); },
    splash: (t) => { noise(t, .5, .7, 300, 3000, 500); noise(t + .08, .9, .35, 800, 5000, 1200); tone(t, 180, 'sine', .01, .3, .4, 50); },
    cheer:  (t) => { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { tone(t + i * .11, f, 'triangle', .01, .3, .22); }); noise(t + .1, .8, .12, 1500, 6000); },
    count:  (t) => { tone(t, 440, 'triangle', .005, .18, .3); noise(t, .04, .15, 300, 900); },
    go:     (t) => { tone(t, 880, 'triangle', .005, .4, .32); tone(t, 1320, 'sine', .005, .3, .16); },
    drum:   (t) => { tone(t, 110, 'sine', .004, .2, .5, 55); noise(t, .06, .22, 80, 400); } };
  function play(name, { semis = 0, vol = 1 } = {}){ st.played.push(name); if (st.played.length > 200) st.played.shift(); if (!st.on) return; try { const a = ctx(); if (!a || a.state !== 'running') return; const rate = SEMI(semis), t = a.currentTime + .001;
      if (st.files[name]) { buf(name).then(b => { if (!b) { if (SYNTH[name]) SYNTH[name](a.currentTime + .001, rate); return; } const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(master); s.start(); }); return; }
      if (SYNTH[name]) SYNTH[name](t, rate); } catch (_) {} }
  /** 팽팽해지는 소리: 끄는 동안 v(0~1)가 클수록 높게. null 이면 그친다. */
  function tension(key, v){ try { const a = ctx(); if (!a || a.state !== 'running' || !st.on) { v = null; if (!tens.has(key)) return; } let n = tens.get(key);
      if (v == null) { if (n) { n.g.gain.cancelScheduledValues(a.currentTime); n.g.gain.setTargetAtTime(0.0001, a.currentTime, .03); n.o.stop(a.currentTime + .2); tens.delete(key); } return; }
      if (!n) { const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o2.type = 'triangle'; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0.0001; o.connect(f); o2.connect(f); f.connect(g).connect(master); o.start(); o2.start(); n = { o, o2, g, f }; tens.set(key, n); const stop = o.stop.bind(o); o.stop = w => { stop(w); o2.stop(w); }; }
      const hz = 90 + v * 150; n.o.frequency.setTargetAtTime(hz, a.currentTime, .03); n.o2.frequency.setTargetAtTime(hz * 1.5, a.currentTime, .03); n.f.frequency.setTargetAtTime(500 + v * 1800, a.currentTime, .05); n.g.gain.setTargetAtTime(.03 + v * .09, a.currentTime, .04); } catch (_) {} }
  function mute(on = true){ st.on = !on; if (master && ac) master.gain.setTargetAtTime(st.on ? .9 : 0, ac.currentTime, .02); if (on) for (const k of [...tens.keys()]) tension(k, null); return api; }
  const api = { st, play, tension, mute, unlock, get muted(){ return !st.on; }, toggle: () => mute(st.on) };
  window.__padSound = api; return api; }
