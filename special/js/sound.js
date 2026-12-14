// 소리. 감각 설정의 「소리」 값이 허락할 때만 난다. 처음 값은 끔이다.
// 모든 소리는 아이가 누른 뒤에만 나고, 작게 시작해서 부드럽게 커진다(갑자기 나는 소리 없음).
// 외부 파일이나 서비스를 쓰지 않는다: 효과음은 기기에서 만들고, 말 안내는 브라우저의 음성 합성을 쓴다.

import { sense } from './sense.js';

let ctx = null;
function audio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) { return null; } // 소리를 못 내는 기기에서도 화면은 그대로 간다
  return ctx;
}

// 부드러운 음 하나. at 초 뒤에 시작.
function tone(ac, freq, at, len, vol) {
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  const t = ac.currentTime + at;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.08);
  g.gain.linearRampToValueAtTime(0, t + len);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}

const FX = {
  tap: [[440, 0, 0.18]],
  done: [[523, 0, 0.35], [659, 0.18, 0.45]],
};

export const sound = {
  // 효과음. 「효과음만」 이상일 때
  fx(name) {
    if (!sense.derived().fx) return false;
    const ac = audio();
    if (!ac) return false;
    (FX[name] || FX.tap).forEach(([f, at, len]) => tone(ac, f, at, len, 0.12));
    return true;
  },
  // 말 안내. 「말 안내까지」 이상일 때. 속도는 감각 설정의 「속도」를 따른다
  say(text) {
    const d = sense.derived();
    if (!d.voice || !text || !('speechSynthesis' in window)) return false;
    window.speechSynthesis.cancel();
    const en = typeof text === 'object' && text.en;      // 영어 낱말: { en: 'go' }
    const u = new SpeechSynthesisUtterance(en ? text.en : String(text));
    u.lang = en ? 'en-US' : 'ko-KR';
    u.rate = d.speechRate;
    u.volume = 0.8;
    window.speechSynthesis.speak(u);
    return true;
  },
  hush() {
    line.length = 0;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  },
  // 줄 세워 말하기(장면의 안내 · 물어보기). 앞 말을 끊지 않고 뒤에 세운다. 둘 넘게 밀리면 가운데 것을 버린다.
  // who: 'guide' 안내 · 'kid' 아이(조금 높고 또렷) · 'adult' 대답하는 어른(조금 낮고 느리게). 말이 끝나면 풀리는 약속을 돌려준다
  talk(text, who = 'guide') {
    const d = sense.derived();
    if (!d.voice || !text || !('speechSynthesis' in window)) return Promise.resolve(false);
    return new Promise((res) => {
      line.push({ text: String(text), who, res });
      while (line.length > 2) line.splice(1, 1)[0].res(false);
      pump();
    });
  },
  // 그 말을 읽는 데 걸릴 시간(초). 소리가 꺼져 있어도 글이 읽힐 만큼 머물게 하는 데 쓴다
  span(text) { return 0.7 + String(text || '').length * 0.2 / sense.derived().speechRate; },
};
const VOICE = { guide: [1, 1], kid: [1.35, 1.03], adult: [0.78, 0.9], slow: [0.78, 0.74] };
const line = []; let talking = false;
function pump() {
  if (talking || !line.length) return;
  const it = line.shift(), [pitch, rate] = VOICE[it.who] || VOICE.guide; talking = true;
  let done = false; const fin = (ok) => { if (done) return; done = true; talking = false; it.res(ok); pump(); };
  try {
    const u = new SpeechSynthesisUtterance(it.text);
    u.lang = 'ko-KR'; u.pitch = pitch; u.rate = sense.derived().speechRate * rate; u.volume = 0.8;
    u.onend = () => fin(true); u.onerror = () => fin(false);
    setTimeout(() => fin(true), (sound.span(it.text) + 3) * 1000);      // 끝났다는 알림이 안 오는 기기에서도 줄이 멈추지 않게
    window.speechSynthesis.speak(u);
  } catch (e) { fin(false); }
}
