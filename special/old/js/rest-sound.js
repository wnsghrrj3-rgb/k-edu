// 감각 휴식의 잔잔한 소리: 파일 없이 Web Audio 로 만든 낮은 바람·물소리. 기본은 끔.
// 켜고 끌 때와 장면을 바꿀 때 모두 2초에 걸쳐 천천히 바뀐다.
(function () {
  var ac = null, src = null, filt = null, gain = null, lfo = null, lfoGain = null, on = false;
  var FREQ = { water: 420, fish: 300, rain: 1100, sand: 260 };
  var LEVEL = 0.07;

  function noiseBuffer() {
    // 갈색 잡음 4초(반복 재생)
    var len = ac.sampleRate * 4;
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.2;
    }
    // 이음매가 튀지 않게 앞뒤를 부드럽게 맞춘다
    var fade = Math.round(ac.sampleRate * 0.05);
    for (var k = 0; k < fade; k++) { var m = k / fade; d[k] *= m; d[len - 1 - k] *= m; }
    return buf;
  }

  function start(scene) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!ac) ac = new AC();
    if (ac.state === 'suspended') ac.resume();
    if (on) return true;
    var now = ac.currentTime;
    src = ac.createBufferSource();
    src.buffer = noiseBuffer();
    src.loop = true;
    filt = ac.createBiquadFilter();
    filt.type = 'lowpass';
    filt.Q.value = 0.4;
    filt.frequency.value = FREQ[scene] || 400;
    gain = ac.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(LEVEL, now + 2);
    // 8초 정도에 한 번 아주 조금 커졌다 작아지는 숨결
    lfo = ac.createOscillator();
    lfo.frequency.value = 0.12;
    lfoGain = ac.createGain();
    lfoGain.gain.value = LEVEL * 0.3;
    lfo.connect(lfoGain).connect(gain.gain);
    src.connect(filt).connect(gain).connect(ac.destination);
    src.start();
    lfo.start();
    on = true;
    return true;
  }
  function stop() {
    if (!on || !ac) return;
    var now = ac.currentTime;
    var s = src, l = lfo, g = gain;
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(g.gain.value, now);
    g.gain.linearRampToValueAtTime(0, now + 1.5);
    lfoGain.gain.linearRampToValueAtTime(0, now + 1.5);
    setTimeout(function () { try { s.stop(); l.stop(); } catch (_) {} }, 1700);
    on = false;
  }
  function scene(name) {
    if (!on) return;
    var now = ac.currentTime;
    filt.frequency.cancelScheduledValues(now);
    filt.frequency.setValueAtTime(filt.frequency.value, now);
    filt.frequency.linearRampToValueAtTime(FREQ[name] || 400, now + 2);
  }

  window.RestSound = { start: start, stop: stop, scene: scene, isOn: function () { return on; } };
})();
