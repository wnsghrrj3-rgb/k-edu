// 규칙으로 만드는 문장. 바깥 서비스를 부르지 않는다. 같은 기록이면 늘 같은 글이 나온다.
// 들어오는 것: 가장 최근 한 판의 여덟 줄(run.steps)과, 있으면 그 앞 한 판. 내놓는 것: 선생님이 보는 요약 · 한마디, 가정으로 가는 한 줄 · 집에서 해 볼 것.
// 가정으로 가는 글에는 못한 것 · 오래 걸린 것 · 도움의 이름을 넣지 않는다.
import { STEPS } from './steps.js?v=1';

const q = (n) => `「${STEPS[n - 1]}」`;
const steps = (run) => (run && Array.isArray(run.steps) ? run.steps : []);
const stay = (s) => (s.idle ?? s.ms) || 0;                      // 누르기를 기다린 시간(없으면 걸린 시간)
export const aloneCount = (run) => steps(run).filter((s) => s.help === 0).length;
// 가장 오래 머문 단계. 「차례 기다리기」는 장면이 정한 만큼 기다리는 단계라 견주지 않는다. 4초가 안 되면 없는 것으로 본다
export function slowest(run) { let best = null; for (const s of steps(run)) if (s.n !== 6 && stay(s) >= 4000 && (!best || stay(s) > stay(best))) best = s; return best; }
// 도움이 가장 높았던 단계(같으면 더 오래 머문 쪽). 모두 혼자였으면 없다
export function hardest(run) { let best = null; for (const s of steps(run)) if (s.help > 0 && (!best || s.help > best.help || (s.help === best.help && stay(s) > stay(best)))) best = s; return best; }
// 지난번보다 도움이 낮아진 단계 가운데 가장 많이 낮아진 하나(같으면 뒤 단계)
export function better(run, prev) {
  let best = null; const old = steps(prev);
  for (const s of steps(run)) { const o = old.find((x) => x.n === s.n); if (!o || s.help >= o.help) continue; const d = o.help - s.help; if (!best || d >= best.d) best = { n: s.n, from: o.help, to: s.help, d }; }
  return best;
}

// 선생님이 보는 요약
export function summary(run) {
  const n = aloneCount(run), slow = slowest(run);
  return (n === 8 ? '여덟 가지를 모두 혼자 했어요.' : n === 0 ? '여덟 가지를 도움을 받아 끝까지 했어요.' : `여덟 가운데 ${['', '한', '두', '세', '네', '다섯', '여섯', '일곱'][n]} 가지를 혼자 했어요.`) + (slow ? ` ${q(slow.n)}에서 가장 오래 머물렀어요.` : '');
}
export function compare(run, prev) {
  const b = better(run, prev); if (!b) return '';
  const was = ['', '살짝 알려 줬는데', '길을 알려 줬는데', '친구가 먼저 보여 줬는데'][b.from], now = ['혼자 했어요', '살짝만 알려 줘도 됐어요', '길만 알려 줘도 됐어요'][b.to];
  return `지난번에는 ${q(b.n)}에서 ${was}, 이번에는 ${now}.`;
}
// 오늘의 한마디
export function word(run) { const h = hardest(run); return h ? `오늘은 ${q(h.n)}에서 조금 기다려 주세요.` : '오늘은 옆에서 지켜보기만 해 주세요.'; }

// 가정으로 가는 한 줄(두 문장까지)
export function line(run, prev) {
  const first = '오늘 편의점에서 우유 사기를 연습했어요.', ss = steps(run), n = aloneCount(run);
  let second;
  const won = (() => { let best = null; const old = steps(prev); for (const s of ss) { const o = old.find((x) => x.n === s.n); if (o && o.help > 0 && s.help === 0 && (!best || o.help >= best.from)) best = { n: s.n, from: o.help }; } return best; })();
  if (won) second = `${q(won.n)}를 처음으로 혼자 해냈어요.`;
  else if (n === 8) second = '처음부터 끝까지 혼자 해냈어요.';
  else if (n >= 5) second = `여덟 가운데 ${['', '', '', '', '', '다섯', '여섯', '일곱'][n]} 가지를 혼자 했어요.`;
  else if (ss.some((s) => s.help === 0 && s.n !== 6)) second = `${q([...ss].reverse().find((s) => s.help === 0 && s.n !== 6).n)}를 혼자 했어요.`;   // 뒤 단계를 먼저 고른다. 「차례 기다리기」는 누르지 않는 단계라 이 문장에서는 고르지 않는다
  else second = '친구가 하는 것을 보고 끝까지 따라 했어요.';
  return `${first} ${second}`;
}
// 집에서 해 볼 것: 도움이 가장 높았던 단계에 맞춘 한 문장
const TRY = [
  '가게 문 앞에서 잠깐 멈춰 「우유 사러 왔지」라고 말해 주세요.', '가게 문 앞에서 잠깐 멈춰 「우유 사러 왔지」라고 말해 주세요.',
  '가게에 가기 전에 살 것 하나를 그림으로 같이 봐 주세요.', '가게에 가기 전에 살 것 하나를 그림으로 같이 봐 주세요.',
  '줄을 설 때 「앞사람이 끝나면 우리 차례야」라고 미리 말해 주세요.', '줄을 설 때 「앞사람이 끝나면 우리 차례야」라고 미리 말해 주세요.',
  '계산할 때 물건을 아이가 직접 올려놓게 기다려 주세요.', '계산할 때 물건을 아이가 직접 올려놓게 기다려 주세요.',
];
export function tryit(run) { const h = hardest(run); return h ? TRY[h.n - 1] : '이번 주에 진짜 가게에 같이 가 보세요. 살 것은 하나만요.'; }

// ── 학습(수와 한글): 한 판의 기록은 혼자 하기의 문제마다 어느 도움으로 했는지(run.steps)뿐이다. 통과 · 탈락은 없다
export const LEARN_HELP = ['혼자', '누를 것을 밝혀 줌', '손 그림이 가리킴', '손 그림이 같이 함'];
const TIMES = ['', '한', '두', '세', '네', '다섯'];
const times = (run) => { const all = steps(run).length, n = aloneCount(run); return n === all ? `${TIMES[all]} 번 모두 혼자 했어요.` : n === 0 ? null : `${TIMES[all]} 번 가운데 ${TIMES[n]} 번을 혼자 했어요.`; };
// 선생님이 보는 한 줄
export function learnSummary(run) { return `${run.name}: ${times(run) || `${TIMES[steps(run).length]} 번 모두 도움을 받아 끝까지 했어요.`}`; }
// 권하기: 이 걸음의 최근 두 번을 모두 혼자 했으면 다음 걸음, 그 밖에는 같은 걸음을 한 번 더. 여는 것은 선생님이다
export function learnNext(run, prev) {
  const clean = (r) => r && steps(r).length > 0 && aloneCount(r) === steps(r).length;
  if (clean(run) && clean(prev) && run.next) return `다음 걸음 『${run.next}』를 권해요.`;
  return run.count ? '같은 걸음을 다른 물건으로 한 번 더 권해요.' : '같은 걸음을 한 번 더 권해요.';
}
export function learnWord(run) { return aloneCount(run) === steps(run).length ? '오늘은 옆에서 지켜보기만 해 주세요.' : '누르기 전에 조금 기다려 주세요. 가만히 있으면 화면이 먼저 도와줘요.'; }
// 가정으로 가는 한 줄(두 문장까지). 못한 것 · 도움의 이름은 넣지 않는다
export function learnLine(run) { return `오늘 ${run.did}. ${times(run) || '끝까지 했어요.'}`; }
export function learnTry(run) { return run.home_try || ''; }
