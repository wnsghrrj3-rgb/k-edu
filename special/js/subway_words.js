// 지하철 타고 가기: 단계의 이름과 어른에게 가는 한 줄들(선생님 「오늘 한 것」 · 가정 한 줄 · 오늘 한 것 한 장). 점수 · 등수 없이, 기다린 것과 스스로 한 것만 적는다.
// 그림은 scenes/subway/img/steps/<색>_<id>.jpg (자리가 없는 날의 「자리 잡기」는 <색>_hold.jpg)
export const SUBWAY_STEP = { card: '카드 찍기', dir: '방향 보기', wait: '기다리기', board: '내린 뒤에 타기', seat: '자리 잡기', ride: '타고 가기', off: '내릴 역에서 내리기', exit: '나가며 카드 찍기' };
export const SUBWAY_HELP = ['혼자', '누를 곳을 밝혀 줌', '발자국과 짧은 말', '어른이 손으로 알려 줌'];
const steps = (run) => (run && Array.isArray(run.steps) ? run.steps : []), has = (run, id) => steps(run).find((x) => x.id === id), sq = (id) => SUBWAY_STEP[id] || id;
// 선생님 화면의 한 줄: 「지하철: 가는 곳 카드와 방향 판을 견줘 골랐어요. 내리는 사람이 다 내린 뒤에 탔어요. 내릴 역에서 내렸어요.」
export function busSummary(run) {
  const out = [], dir = has(run, 'dir'), board = has(run, 'board'), off = has(run, 'off'), card = has(run, 'card');
  if (card) out.push(run.cardHelp ? '카드가 안 찍혀서 「도와주세요」 하고 역무원을 불렀어요.' : card.help === 0 && !card.with && !run.cardWith ? '카드를 스스로 댔어요.' : '카드를 어른과 같이 댔어요.');
  if (dir) out.push(dir.asked ? '방향을 역무원에게 물어보고 골랐어요.' : run.wrongDir ? '다른 방향 판을 눌러 본 뒤, 카드와 견줘 우리 방향을 골랐어요.' : '가는 곳 카드와 방향 판을 견줘 골랐어요.');
  if (board) out.push(run.missed ? '열차를 한 번 보내고 다음 열차를 기다렸다가 탔어요.' : run.early ? '문을 먼저 눌러 봤고, 내리는 사람이 다 내린 뒤에 탔어요.' : '내리는 사람이 다 내린 뒤에 탔어요.');
  if (off) out.push(off.help === 0 && !off.with ? '문 위의 띠를 보고 내릴 역에서 내렸어요.' : '내릴 역에서 어른과 같이 내렸어요.');
  if (run.loud) out.push('「시끄러워요」 하고 귀 덮개를 썼어요.');
  return `지하철: ${out.join(' ')}`;
}
export function busCompare(run, prev) {
  if (!prev) return null; const was = Object.fromEntries(steps(prev).map((x) => [x.id, x.help]));
  const up = steps(run).filter((x) => x.id in was && x.help < was[x.id]).map((x) => sq(x.id));
  return up.length ? `지난번보다 「${up.slice(0, 2).join('」 「')}」에서 더 스스로 했어요.` : null;
}
export function busWord(run) { let h = null; for (const x of steps(run)) if (x.help > 0 && (!h || x.help > h.help)) h = x; return h ? `다음에는 「${sq(h.id)}」에서 조금 기다려 주세요. 가만히 있으면 화면이 먼저 도와줘요.` : '다음에는 옆에서 지켜보기만 해 주세요.'; }
// 가정으로 가는 한 줄과 집에서 해 볼 것
export function busLine(run) { return `오늘 지하철 타고 가기를 연습했어요. ${has(run, 'off') ? '문 위의 띠를 보고 내릴 역에서 내렸어요.' : has(run, 'board') ? '내리는 사람이 다 내린 뒤에 탔어요.' : '노란 선 뒤에서 기다렸어요.'}`; }
export function busTry() { return '지하철을 타기 전에 내릴 역 이름을 종이에 크게 적어 손에 쥐여 주세요. 역의 방향 판과 같이 견줘 보세요.'; }
