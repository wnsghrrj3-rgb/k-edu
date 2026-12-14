// 말소리. 대사는 차시 자료(voice · special_voice)에 글로 있고, 세는 말은 여기 한 곳에 있다.
// 소리를 내는 일은 차림이 준다(say). 주지 않으면 브라우저의 말하기 기능을 쓴다. 소리 파일로 바꿀 때는 say 만 바꾸면 된다.
export const COUNT = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘', '열셋', '열넷', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스물'];
export const fill = (line, vars = {}) => String(line || '').replace(/\{(\w+)\}/g, (_, k) => (k === 'n' ? COUNT[vars.n] || String(vars.n) : vars[k] ?? ''));
export const lines = (lesson, mode) => ({ ...(lesson.voice || {}), ...(mode === 'special' ? lesson.special_voice || {} : {}) });
// 말하는 데 걸리는 시간의 어림(ms). 말이 겹치지 않게 다음 일을 이만큼 늦춘다
// 영어({ en }) 는 낱말 하나가 짧으니 글자 수 대신 낱말 수로 어림한다
export const span = (text, rate = 1) => (text && typeof text === 'object' ? Math.round((700 + 450 * String(text.en || '').split(/\s+/).length) / rate) : Math.round((380 + 210 * String(text || '').replace(/\s/g, '').length) / rate));
export function browserSay(text, { rate = 0.9 } = {}) {
  if (!text || !('speechSynthesis' in window)) return false;
  try { window.speechSynthesis.cancel(); const en = typeof text === 'object' && text.en, u = new SpeechSynthesisUtterance(en ? text.en : String(text)); u.lang = en ? 'en-US' : 'ko-KR'; u.rate = rate; u.volume = 0.85; window.speechSynthesis.speak(u); return true; } catch (_) { return false; }
}
export const hush = () => { try { window.speechSynthesis.cancel(); } catch (_) { /* 없음 */ } };
