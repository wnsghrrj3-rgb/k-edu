// 규칙으로 만드는 문장. 바깥 서비스를 부르지 않는다. 같은 기록이면 늘 같은 글이 나온다.
// 들어오는 것: 가장 최근 한 판의 여덟 줄(run.steps)과, 있으면 그 앞 한 판. 내놓는 것: 선생님이 보는 요약 · 한마디, 가정으로 가는 한 줄 · 집에서 해 볼 것.
// 가정으로 가는 글에는 못한 것 · 오래 걸린 것 · 도움의 이름을 넣지 않는다.
import { GARDEN_STEP, STEPS, stepName, CLINIC_STEP, CROSSING_STEP, HAIRCUT_STEP, BUS_STEP } from './steps.js?v=6';
import { join as joinNames, eul as eulOf, eun as eunOf } from './josa.js?v=1';

let NAME = '우유';                                              // 지금 글을 짓는 판의 살 것(「살 것 찾으러 가기」를 「초코 우유 찾으러 가기」로 읽는다)
const q = (n) => `「${stepName(n, NAME)}」`;
const steps = (run) => (run && Array.isArray(run.steps) ? run.steps : []);
const stay = (s) => (s.idle ?? s.ms) || 0;                      // 누르기를 기다린 시간(없으면 걸린 시간)
// 살 것의 이름(편의점): 그 판의 기록에 적힌 이름(run.names)을 그대로 쓴다. 예전 기록(이름 없이 열쇠만)은 그때의 이름으로, 아무것도 없으면 우유
const ITEM = { milk: '우유', water: '물', snack: '과자' };
export const itemName = (run) => (run && Array.isArray(run.names) && run.names.length ? joinNames(run.names.map(String)) : ITEM[run && run.item]) || '우유';
// 그 판의 단계 이름(선생님 화면의 순서 띠 아래 글)
export const storeStep = (run, n) => stepName(n, itemName(run));
// 물어본 것: 그 단계에서 물어보기를 눌렀다. 도움과 따로 센다(물어봐서 한 것은 스스로 한 것이다)
export const askedStep = (run) => steps(run).find((s) => s.asked) || null;
const askQ = (run, s) => s.q || (s.n === 5 ? '여기가 줄이에요?' : `${itemName(run)} 어디 있어요?`);
// 선생님이 보는 한 줄: 무엇을 물어봐서 어떻게 했는지
export function askedLine(run) { const s = askedStep(run); return s ? `「${askQ(run, s)}」 하고 물어봐서 ${s.n === 5 ? '줄을 섰어요' : '찾았어요'}.` : ''; }
// 권하는 한 줄(규칙): 물어보지 않고 혼자 찾은 것이 이어지면 보이는 것을 하나 줄여 보자고 한다
export function suggest(run, prev) {
  const find = (r) => steps(r).find((s) => s.n === 3), alone = (r) => { const s = find(r); return !!s && s.help === 0 && !s.asked; };
  if (!alone(run)) return '';
  if (run.card && run.card !== 'on') return '살 것을 바꿔 보세요.';
  if (prev && alone(prev)) return '할 일 카드를 「처음에만」으로 줄여 보세요.';
  return '';
}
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

// 아이가 고른 것(run.chose: 시작의 고르기 판 · 가게 안 갈래에서). 이름은 그 판의 기록(run.names)에서 읽는다. 고른 것이 없으면 빈 글
const COUNT = ['', '', '둘', '셋', '넷', '다섯'];
const chosen = (run) => { const c = run && Array.isArray(run.chose) ? run.chose.find((x) => x && (x.at === 'start' || x.at === 'shelf') && x.got) : null; if (!c) return null;
  const at = Array.isArray(run.list) ? run.list.indexOf(c.got) : -1, name = (at >= 0 && Array.isArray(run.names) && run.names[at]) || (Array.isArray(run.names) && run.names.length === 1 ? run.names[0] : ''); return name ? { name: String(name), of: Array.isArray(c.from) ? c.from.length : 0 } : null; };
// 선생님 한 줄: 「셋 가운데 초코 우유를 스스로 골랐어요.」
// 장보기 목록(둘 · 셋): 바구니에 담아 온 것. 도움 없이 찾은 것이 몇인지(run.items: 물건마다의 도움)
export function listLine(run) { const it = run && Array.isArray(run.items) ? run.items : []; if (it.length < 2) return ''; const n = it.length, alone = it.filter((x) => x && !x.help && !x.asked).length;
  return `목록 ${COUNT[n] || n + '가지'}을 보고 바구니에 차례로 담았어요.` + (alone === n ? ' 모두 혼자 찾았어요.' : alone ? ` ${COUNT2[alone]} 가지는 혼자 찾았어요.` : ''); }
const COUNT2 = ['', '한', '두', '세'];
export function choseLine(run) { const c = chosen(run); return c ? `${COUNT[c.of] ? COUNT[c.of] + ' 가운데 ' : ''}${eulOf(c.name)} 스스로 골랐어요.` : ''; }
// 돈으로 낸 판(run.pay · run.bills): 「천 원 석 장으로 넉넉히 냈어요.」 카드로 낸 판은 적지 않는다. 셈이 맞았는지는 적지 않는다(셈을 시키지 않았다)
const SHEETS = ['', '한', '두', '석', '넉', '다섯', '여섯', '일곱', '여덟', '아홉'];
// 뜻밖의 일(다 팔렸어요): 물어보고 다른 것을 골랐다. 대신할 것이 없어 다음으로 미룬 판도 물어본 것은 적는다. 줄이 길었던 판은 기다린 것만 적는다
export function oddLine(run) { if (!run || !run.odd) return ''; if (run.odd === 'line') return '줄이 길었는데 끝까지 기다렸어요.'; const c = Array.isArray(run.chose) ? run.chose.find((x) => x && x.at === 'sold') : null; return !c ? '' : c.got ? '다 팔린 것을 물어보고 다른 것을 골랐어요.' : '다 팔린 것을 물어봤어요. 그것은 다음에 사기로 했어요.'; }
export function payLine(run) { if (!run || !run.pay || run.pay === 'card') return ''; const n = Number(run.bills) || 0, c = Array.isArray(run.chose) && run.chose.some((x) => x && x.at === 'pay');
  return (c ? '카드와 돈 가운데 돈을 골랐어요. ' : '') + (n && SHEETS[n] ? `천 원 ${SHEETS[n]} 장${run.pay === 'cash2' ? '으로 넉넉히 냈어요.' : '을 냈어요.'}` : '돈으로 냈어요.'); }
// 선생님이 보는 요약
export function summary(run) { NAME = itemName(run);
  const n = aloneCount(run), slow = slowest(run);
  return (n === 8 ? '여덟 가지를 모두 혼자 했어요.' : n === 0 ? '여덟 가지를 도움을 받아 끝까지 했어요.' : `여덟 가운데 ${['', '한', '두', '세', '네', '다섯', '여섯', '일곱'][n]} 가지를 혼자 했어요.`) + (slow ? ` ${q(slow.n)}에서 가장 오래 머물렀어요.` : '') + (choseLine(run) ? ' ' + choseLine(run) : '') + (listLine(run) ? ' ' + listLine(run) : '') + (payLine(run) ? ' ' + payLine(run) : '') + (oddLine(run) ? ' ' + oddLine(run) : '');
}
export function compare(run, prev) { NAME = itemName(run);
  const b = better(run, prev); if (!b) return '';
  const was = ['', '살짝 알려 줬는데', '길을 알려 줬는데', '친구가 먼저 보여 줬는데'][b.from], now = ['혼자 했어요', '살짝만 알려 줘도 됐어요', '길만 알려 줘도 됐어요'][b.to];
  return `지난번에는 ${q(b.n)}에서 ${was}, 이번에는 ${now}.`;
}
// 오늘의 한마디
export function word(run) { NAME = itemName(run); const h = hardest(run); return h ? `오늘은 ${q(h.n)}에서 조금 기다려 주세요.` : '오늘은 옆에서 지켜보기만 해 주세요.'; }

// 가정으로 가는 한 줄(두 문장까지)
export function line(run, prev) { NAME = itemName(run);
  const c = chosen(run), first = `오늘 편의점에서 ${itemName(run)} 사기를 연습했어요.` + (c ? ` ${eunOf(c.name)} 스스로 골랐어요.` : ''), ss = steps(run), n = aloneCount(run), ask = askedStep(run);
  let second;
  if (ask) return `${first} 모를 때 「${askQ(run, ask)}」 하고 물어봤어요.`;      // 물어본 날에는 그것을 전한다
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
export function tryit(run) {
  if (askedStep(run)) return '가게에서 찾는 것이 안 보이면 같이 물어보는 연습을 해 보세요.';
  const h = hardest(run); return h ? TRY[h.n - 1].replace('우유', itemName(run)) : chosen(run) ? '가게에 갈 때 둘 가운데 하나를 고르게 해 주세요.' : '이번 주에 진짜 가게에 같이 가 보세요. 살 것은 하나만요.'; }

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

// ── 텃밭 가꾸기: 날마다 한 줄. 숫자 · 점수 없이, 무엇을 혼자 했는지만 적는다
const NTH = ['', '첫날', '이틀째', '사흘째', '나흘째', '닷새째', '엿새째'];
const gq = (id) => GARDEN_STEP[id] || id;
const fin = (t) => (t.charCodeAt(t.length - 1) - 0xac00) % 28 > 0;     // 받침이 있나
const join = (a) => (a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(' · ')}${fin(a[a.length - 2]) ? '과' : '와'} ${a[a.length - 1]}`);
const eul = (t) => t + (fin(t) ? '을' : '를');
const gAlone = (run) => steps(run).filter((x) => x.help === 0).map((x) => gq(x.id));
export const gardenHardest = (run) => { let best = null; for (const x of steps(run)) if (x.help > 0 && (!best || x.help > best.help)) best = x; return best; };
// 선생님 화면의 한 줄: 「텃밭 사흘째: 잡초 뽑기와 물 주기를 혼자 했어요.」
export function gardenSummary(run) {
  const a = gAlone(run), all = steps(run).length;
  if (a.length === all) return `텃밭 ${NTH[run.day]}: 처음부터 끝까지 혼자 했어요.`;
  if (!a.length) return `텃밭 ${NTH[run.day]}: 도움을 받아 끝까지 했어요.`;
  return `텃밭 ${NTH[run.day]}: ${eul(join(a.slice(0, 3)))} 혼자 했어요.`;
}
// 지난번과 견주기: 같은 단계에서 도움이 줄었으면 그것만 말한다
export function gardenCompare(run, prev) {
  if (!prev) return null; const was = Object.fromEntries(steps(prev).map((x) => [x.id, x.help]));
  const up = steps(run).filter((x) => x.id in was && x.help < was[x.id]).map((x) => gq(x.id));
  return up.length ? `지난번보다 ${eul(join(up.slice(0, 2)))} 더 스스로 했어요.` : null;
}
export function gardenWord(run) { const h = gardenHardest(run); return h ? `내일은 「${gq(h.id)}」에서 조금 기다려 주세요. 가만히 있으면 화면이 먼저 도와줘요.` : '내일은 옆에서 지켜보기만 해 주세요.'; }
// 가정으로 가는 한 줄
const G_LINE = [null,
  '오늘 텃밭에 방울토마토 씨를 심었어요.', '오늘 텃밭에 가 보니 싹이 났어요. 물을 줬어요.', '오늘 텃밭에서 잡초를 뽑고 물을 줬어요.',
  '오늘은 흙이 젖어 있어서 물을 주지 않았어요. 살펴보고 정했어요.', '오늘 텃밭에서 무당벌레를 봤어요. 만지지 않고 보기만 했어요.', '오늘 텃밭에서 빨갛게 익은 방울토마토를 땄어요.'];
export function gardenLine(run) {
  const a = gAlone(run), tail = run.day === 6 && run.take ? (run.take === 'home' ? ' 집에 가져가요.' : ' 급식실로 가져갔어요.') : a.length === steps(run).length ? ' 처음부터 끝까지 혼자 했어요.' : a.includes('손 씻기') ? ' 끝나고 손 씻기도 혼자 했어요.' : '';
  return G_LINE[run.day] + tail;
}
const G_TRY = [null,
  '집에 화분이 있으면 물 주기를 아이에게 맡겨 보세요. 날마다 같은 때에 하면 좋아요.', '어제와 달라진 것을 같이 찾아보세요. 「어제는 없었는데 오늘은 있네」 하고 말해 주세요.',
  '화분이나 마당에서 뽑아도 되는 풀을 하나 정해 같이 뽑아 보세요.', '물을 주기 전에 흙을 손가락으로 만져 보게 해 주세요. 젖어 있으면 오늘은 쉬어요.',
  '밖에서 작은 벌레를 보면 만지지 않고 같이 지켜봐 주세요. 날아갈 때까지요.', '방울토마토를 같이 씻어서 먹어 보세요. 씻는 것은 아이에게 맡겨 주세요.'];
export function gardenTry(run) { return G_TRY[run.day] || ''; }

// ── 병원에서 진찰 받기: 점수 · 등수 없이, 만나 본 도구와 스스로 한 것만 적는다
const C_TOOLS = { steth: ['청진기'], two: ['청진기', '불빛'], all: ['청진기', '불빛', '체온계'] };
const cq = (id) => CLINIC_STEP[id] || id, cTools = (run) => C_TOOLS[run.today] || C_TOOLS.all, cToolSteps = (run) => steps(run).filter((x) => ['steth', 'light', 'thermo'].includes(x.id));
// 선생님 화면의 한 줄: 「병원: 청진기를 만나 보고 「이제 해도 돼요」를 스스로 눌렀어요. 기다리기를 끝까지 했어요.」
export function clinicSummary(run) {
  const self = cToolSteps(run).every((x) => x.help === 0);
  return `병원: ${eul(join(cTools(run)))} 만나 보고 「이제 해도 돼요」를 ${self ? '스스로 눌렀어요' : '도움을 받아 눌렀어요'}. 기다리기를 끝까지 했어요.${run.pauses ? ' 「잠깐만요」를 스스로 말했어요.' : ''}`;
}
export function clinicCompare(run, prev) {
  if (!prev) return null; const was = Object.fromEntries(steps(prev).map((x) => [x.id, x.help]));
  const up = steps(run).filter((x) => x.id in was && x.help < was[x.id]).map((x) => cq(x.id));
  return up.length ? `지난번보다 ${eul(join(up.slice(0, 2)))} 더 스스로 했어요.` : null;
}
export function clinicWord(run) { let h = null; for (const x of steps(run)) if (x.help > 0 && (!h || x.help > h.help)) h = x; return h ? `다음에는 「${cq(h.id)}」에서 조금 기다려 주세요. 가만히 있으면 화면이 먼저 도와줘요.` : '다음에는 옆에서 지켜보기만 해 주세요.'; }
// 가정으로 가는 한 줄과 집에서 해 볼 것
export function clinicLine(run) { const t = cTools(run); return `오늘 병원에서 진찰 받기를 연습했어요. ${t.length === 1 ? '청진기를 먼저 만져 봤어요.' : `${eul(join(t))} 먼저 만나 봤어요.`}`; }
const C_TRY = { steth: '병원에 가기 전날 「내일은 숨소리 듣고 끝이야」 하고 차례를 말해 주세요.', two: '병원에 가기 전날 「내일은 숨소리 듣고, 『아』 하고 끝이야」 하고 차례를 말해 주세요.', all: '병원에 가기 전날 「내일은 숨소리 듣고, 『아』 하고, 귀에 삑 하고 끝이야」 하고 차례를 말해 주세요.' };
export function clinicTry(run) { return C_TRY[run.today] || C_TRY.all; }

// ── 횡단보도 건너기(scene 'crossing'): 숫자 · 점수 없이, 무엇을 혼자 했는지만 적는다. 가정으로 가는 글에는 도움의 이름도, 잘 안 된 것도 쓰지 않는다
const xq = (id) => CROSSING_STEP[id] || id;
const xAlone = (run) => steps(run).filter((x) => x.help === 0 && x.id !== 'wait').map((x) => x.id);
// 선생님 화면의 한 줄: 「길 건너기: 왼쪽과 오른쪽 보기를 혼자 했어요.」
export function crossingSummary(run) {
  const a = xAlone(run), all = steps(run).filter((x) => x.id !== 'wait').length;
  if (a.length === all) return '길 건너기: 처음부터 끝까지 혼자 했어요.';
  if (!a.length) return '길 건너기: 도움을 받아 끝까지 했어요.';
  if (a.includes('left') && a.includes('right')) return '길 건너기: 왼쪽과 오른쪽 보기를 혼자 했어요.';
  return `길 건너기: ${eul(join(a.slice(0, 3).map(xq)))} 혼자 했어요.`;
}
export function crossingCompare(run, prev) {
  if (!prev) return null; const was = Object.fromEntries(steps(prev).map((x) => [x.id, x.help]));
  const up = steps(run).filter((x) => x.id in was && x.help < was[x.id]).map((x) => xq(x.id));
  return up.length ? `지난번보다 ${eul(join(up.slice(0, 2)))} 더 스스로 했어요.` : null;
}
export function crossingWord(run) { const h = gardenHardest(run); return h ? `내일은 「${xq(h.id)}」에서 조금 기다려 주세요. 가만히 있으면 화면이 먼저 도와줘요.` : '내일은 옆에서 지켜보기만 해 주세요.'; }
export function crossingLine() { return '오늘 횡단보도 건너기를 연습했어요. 초록 불을 기다렸다가 건넜어요.'; }
export function crossingTry() { return '길을 건널 때 『초록 불이야. 차가 섰나 볼까?』 하고 같이 말해 주세요.'; }

// ── 미용실에서 머리 자르기: 점수 · 등수 없이, 만나 본 도구와 스스로 한 것만 적는다
const hq = (id) => HAIRCUT_STEP[id] || id, hTools = (run) => (run.machine ? ['가위', '이발기'] : ['가위']), hToolSteps = (run) => steps(run).filter((x) => ['spray', 'cut', 'clip'].includes(x.id));
const H_TIMES = ['', '한 번', '두 번', '세 번', '네 번', '다섯 번'], hTimes = (n) => H_TIMES[n] || '여러 번';
// 선생님 화면의 한 줄: 「머리 자르기: 가위 소리를 듣고 「이제 해도 돼요」를 스스로 눌렀어요. 「잠깐만요」를 두 번 했어요.」
export function haircutSummary(run) {
  const self = hToolSteps(run).every((x) => x.help === 0);
  return `머리 자르기: ${join(hTools(run))} 소리를 듣고 「이제 해도 돼요」를 ${self ? '스스로 눌렀어요' : '도움을 받아 눌렀어요'}. ${run.pauses ? `「잠깐만요」를 ${hTimes(run.pauses)} 했어요.` : '끝까지 가만히 앉아 있었어요.'}`;
}
export function haircutCompare(run, prev) {
  if (!prev) return null; const was = Object.fromEntries(steps(prev).map((x) => [x.id, x.help]));
  const up = steps(run).filter((x) => x.id in was && x.help < was[x.id]).map((x) => hq(x.id));
  return up.length ? `지난번보다 ${eul(join(up.slice(0, 2)))} 더 스스로 했어요.` : null;
}
export function haircutWord(run) { let h = null; for (const x of steps(run)) if (x.help > 0 && (!h || x.help > h.help)) h = x; return h ? `다음에는 「${hq(h.id)}」에서 조금 기다려 주세요. 가만히 있으면 화면이 먼저 도와줘요.` : '다음에는 옆에서 지켜보기만 해 주세요.'; }
// 가정으로 가는 한 줄과 집에서 해 볼 것
export function haircutLine(run) { return `오늘 미용실에서 머리 자르기를 연습했어요. ${eul(join(hTools(run)))} 먼저 만나 봤어요.`; }
export function haircutTry() { return '미용실에 가기 전에 가위와 빗을 보여 주고 「싹둑싹둑」 소리를 같이 내 보세요.'; }


// ── 버스 타고 가기: 점수 · 등수 없이, 기다린 것과 스스로 한 것만 적는다
const bq = (id) => BUS_STEP[id] || id, bHas = (run, id) => steps(run).find((x) => x.id === id);
// 선생님 화면의 한 줄: 「버스: 버스가 멈출 때까지 기다렸다가 탔어요. 카드를 스스로 댔어요. 벨을 제때 한 번 눌렀어요.」
export function busSummary(run) {
  const out = [], card = bHas(run, 'card'), bell = bHas(run, 'bell');
  if (bHas(run, 'board')) out.push(run.early ? '버스가 멈추기 전에 문을 눌러 봤고, 노란 선 뒤에서 다시 기다렸다가 탔어요.' : '버스가 멈출 때까지 기다렸다가 탔어요.');
  if (card) out.push(card.help === 0 && !card.with && !run.cardWith ? '카드를 스스로 댔어요.' : '카드를 어른과 같이 댔어요.');
  if (bell) out.push(bell.with || run.bell === 'with' ? '벨을 어른과 같이 한 번 눌렀어요.' : run.bellEarly ? '벨을 먼저 눌러 본 뒤, 제때 한 번 눌렀어요.' : '벨을 제때 한 번 눌렀어요.');
  if (run.loud) out.push('「시끄러워요」 하고 귀 덮개를 썼어요.');
  return `버스: ${out.join(' ')}`;
}
export function busCompare(run, prev) {
  if (!prev) return null; const was = Object.fromEntries(steps(prev).map((x) => [x.id, x.help]));
  const up = steps(run).filter((x) => x.id in was && x.help < was[x.id]).map((x) => bq(x.id));
  return up.length ? `지난번보다 ${eul(join(up.slice(0, 2)))} 더 스스로 했어요.` : null;
}
export function busWord(run) { let h = null; for (const x of steps(run)) if (x.help > 0 && (!h || x.help > h.help)) h = x; return h ? `다음에는 「${bq(h.id)}」에서 조금 기다려 주세요. 가만히 있으면 화면이 먼저 도와줘요.` : '다음에는 옆에서 지켜보기만 해 주세요.'; }
// 가정으로 가는 한 줄과 집에서 해 볼 것
export function busLine(run) { return `오늘 버스 타고 가기를 연습했어요. ${bHas(run, 'bell') ? '벨을 한 번 누르고 기다렸어요.' : '버스가 멈출 때까지 노란 선 뒤에서 기다렸어요.'}`; }
export function busTry() { return '버스를 타기 전에 번호를 종이에 크게 적어 손에 쥐여 주세요. 정류장에서 같이 견줘 보세요.'; }
