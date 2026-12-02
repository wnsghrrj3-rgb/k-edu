/* 공통 엔진 · 낱말별 배움 기록(V3) — 역 전체의 정답률이 아니라 「낱말 하나가 어떤 방식으로 몇 번 배워졌나」를 적는다.
 * 종류(type): hear 그림과 함께 듣기 · manip 직접 조작하며 뜻 알기 · say 따라 말하기 · listen 듣고 구별하기 · recall 그림 보고 영어 떠올리기 ·
 *            text 글자와 뜻 잇기 · sentence 문장 속에서 알기 · game 실제 놀이에서 쓰기
 * 결과(outcome): seen 겪음(가르치는 중) · independent 도움 없이 맞음 · assisted 도움받아 맞음 · wrong 틀림 · tried 말해 봄(확인 못 함) · said 말한 것이 인식됨
 * 저장은 기기 안에만(/kedu_scope.js 가 계정별로 가르고 동의 전에는 기기에 쓰지 않는다). volatile = 읽지도 쓰지도 않는다(자동 확인). */
export const TYPES = ['hear', 'manip', 'say', 'listen', 'recall', 'text', 'sentence', 'game'];
export const GOAL = { hear: 3, manip: 2, say: 2, listen: 3, recall: 2, text: 2, sentence: 2, game: 3 };   // 낱말 하나의 처음 목표(고정 양이 아니다)
export const GOAL_ALL = Object.values(GOAL).reduce((a, b) => a + b, 0);
export const REVIEW_DAYS = [1, 3, 7, 14, 30];
const day = (d = new Date()) => d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
const plus = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return day(d); };

export function createWordLog(o = {}) {
  const KEY = o.key || 'kedu-en-world-words-v3', volatile = !!o.volatile, G = globalThis; let S = { v: 3, words: {}, flags: {} };
  if (!volatile) try { const j = JSON.parse(G.localStorage.getItem(KEY)); if (j && j.v === 3) S = j; } catch (_) {}
  const save = () => { if (!volatile) try { G.localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  const blank = () => ({ first: day(), last: day(), n: {}, ok: {}, help: {}, wrong: 0, confuse: {}, say: { tried: 0, said: 0 }, check: null, level: -1, next: null });
  const W = w => S.words[w] || (S.words[w] = blank());
  /** 한 번의 배움. o = { confused: 헷갈린 낱말 } */
  function log(word, type, outcome = 'seen', o2 = {}) {
    const e = W(word); e.last = day();
    if (outcome === 'wrong') { e.wrong++; if (o2.confused) e.confuse[o2.confused] = (e.confuse[o2.confused] || 0) + 1; save(); return; }
    e.n[type] = (e.n[type] || 0) + 1;
    if (outcome === 'independent') e.ok[type] = (e.ok[type] || 0) + 1; else if (outcome === 'assisted') e.help[type] = (e.help[type] || 0) + 1;
    if (type === 'say') { if (outcome === 'said') e.say.said++; else e.say.tried++; }
    save();
  }
  /** 마지막 확인의 결과: pass = 도움 없이 다 맞음. 맞으면 다음 복습 날이 한 칸 뒤로(1 · 3 · 7 · 14 · 30일), 아니면 내일 다시. */
  function setCheck(word, pass) { const e = W(word); e.check = pass ? 'pass' : 'again'; if (pass) e.level = Math.min(REVIEW_DAYS.length - 1, e.level + 1); e.next = plus(day(), pass ? REVIEW_DAYS[Math.max(0, e.level)] : 1); save(); }
  const total = w => { const e = S.words[w]; return e ? TYPES.reduce((a, t) => a + (e.n[t] || 0), 0) : 0; };
  /** 네 갈래의 상태: 듣기 · 글자 · 뜻 기억 · 문장 — 0 아직 · 1 연습 중 · 2 혼자 */
  function skills(w) { const e = S.words[w] || blank(), lv = (ok, n) => ok >= 2 ? 2 : n > 0 ? 1 : 0;
    return { listen: lv((e.ok.listen || 0) + (e.ok.game || 0) >= 3 ? 2 : (e.ok.listen || 0), (e.n.listen || 0)), text: lv(e.ok.text || 0, e.n.text || 0), recall: lv(e.ok.recall || 0, e.n.recall || 0), sentence: lv(e.ok.sentence || 0, e.n.sentence || 0) }; }
  /** 아이에게 보이는 다섯 상태 */
  function status(w) { const e = S.words[w]; if (!e || total(w) < 4) return 'new'; if (e.check === 'again') return 'again'; const k = skills(w);
    if (e.check === 'pass' && k.listen === 2 && k.recall === 2) return 'recall'; if (e.check === 'pass' && k.listen === 2) return 'alone'; return 'practice'; }
  /** 오늘 다시 만날 낱말 */
  const due = (today = day()) => Object.keys(S.words).filter(w => S.words[w].next && S.words[w].next <= today);
  return { volatile, log, setCheck, total, skills, status, due, get: w => S.words[w] || null, all: () => S.words,
    flag: k => S.flags[k], setFlag(k, v) { S.flags[k] = v; save(); }, reset() { S = { v: 3, words: {}, flags: {} }; save(); },
    stored() { try { return G.localStorage.getItem(KEY) ? 1 : 0; } catch (_) { return 0; } } };
}
export const STATUS_KO = { new: '처음 만났어요', practice: '연습하고 있어요', alone: '혼자 알아들어요', recall: '기억하고 말해 봐요', again: '다시 만나야 해요' };
