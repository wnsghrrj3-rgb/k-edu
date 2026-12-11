// 음성 고르기(어린이 차림의 skin.say 가 쓴다). 진행기의 voice.js 는 그대로 둔다.
// ① getVoices() 는 늦게 채워진다 — voiceschanged 를 기다리고 1.5초가 지나도 비면 「음성 없음」
// ② 말(ko · en)마다 한 번 고른다: natural · neural · online → google → 기기 밖(localService 아님) → 그 말의 첫 음성. ko-KR · en-US 먼저(없으면 en-GB)
// ③ 빠르기 0.85 · 높이 1.1 · 크기 0.9, 영어 낱말 0.8   ⑤ 첫 누름에서 빈 말 한 번으로 소리를 연다   ⑥ 음성이 없으면 false 를 돌려준다(진행기는 손 그림으로 간다)
import { TIMES } from './kit.js';

const S = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
const picked = { ko: null, en: null }; let ready = null, muted = false, unlocked = false;
const norm = (l) => String(l || '').replace('_', '-');
export function choose(list, lang) {
  const pre = lang === 'ko' ? ['ko-KR', 'ko'] : ['en-US', 'en-GB', 'en'];
  let vs = []; for (const p of pre) { vs = list.filter((v) => norm(v.lang).toLowerCase().startsWith(p.toLowerCase())); if (vs.length) break; }
  if (!vs.length) return null;
  return vs.find((v) => /natural|neural|online/i.test(v.name)) || vs.find((v) => /google/i.test(v.name)) || vs.find((v) => v.localService === false) || vs[0];
}
export function init() {
  if (ready) return ready;
  ready = new Promise((res) => {
    if (!S) return res(false);
    const take = () => { const list = S.getVoices() || []; if (!list.length) return false; picked.ko = choose(list, 'ko'); picked.en = choose(list, 'en'); return true; };
    if (take()) return res(true);
    const t = setTimeout(() => res(take()), TIMES.voiceWait);
    S.addEventListener && S.addEventListener('voiceschanged', () => { if (take()) { clearTimeout(t); res(true); } }, { once: true });
  });
  return ready;
}
init();
export const has = (lang = 'ko') => !!picked[lang] && !muted;
export const hasVoice = (lang = 'ko') => !!picked[lang];      // 소리 끔과 상관없이 그 말의 음성이 기기에 있는가(영어 섬을 여는지 정한다)
export const name = (lang = 'ko') => (picked[lang] ? picked[lang].name : '');
export function setMuted(v) { muted = !!v; if (muted) hush(); }
export function unlock() { if (unlocked || !S) return; unlocked = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; S.speak(u); } catch (e) { /* 없음 */ } }
// 말하기: 글 또는 { en: "go" }. 말했으면 true(진행기가 말의 길이만큼 다음 일을 늦춘다)
export function say(text) {
  if (!S || muted || !text) return false;
  const en = typeof text === 'object' && text.en, lang = en ? 'en' : 'ko', v = picked[lang];
  if (!v) return false;
  try {
    S.cancel(); const u = new SpeechSynthesisUtterance(en ? text.en : String(text));
    u.voice = v; u.lang = v.lang; u.rate = en ? TIMES.rateEn : TIMES.rate; u.pitch = TIMES.pitch; u.volume = TIMES.volume; S.speak(u); return true;
  } catch (e) { return false; }
}
export function hush() { try { S && S.cancel(); } catch (e) { /* 없음 */ } }
