// 편의점의 표: 할 일 카드 · 단계마다 낱말과 문장 · 물어보기와 대답. 띄우고 읽어 주는 일은 special/js/guide.js 가 한다.
// 살 것에 따라 글이 바뀐다. 물건의 표는 items.js, 「을 / 를」 같은 토씨는 받침으로 스스로 붙인다(special/js/josa.js).
// guideOf 는 물건 하나가 아니라 **목록**을 받는다. 하나짜리 목록이면 「우유를 사러 가요」처럼 지금까지와 같은 문장이 나온다.
import { ITEMS, PICKS, itemOf, pickOf } from './items.js?v=3';
import { eul, ro, join, iga, eun } from '../../js/josa.js?v=1';
import { won, billsFor, changeOf } from './pay.js?v=1';

// 물어보기의 대답: 틀은 하나다
export const whereLine = (place) => `저기 ${place}에 있어요`;
const LINE_CLERK = '네, 거기 서면 돼요';
const BASKET_SAY = '바구니를 들어요', BASKET_PUT = '바구니를 올려놓아요', TAKE_ALL = '산 것을 받아요';      // 장보기 목록(둘 · 셋)에서만 나오는 말      // 손님이 없는 날 점원의 대답
// 돈 내기(설계 7장)의 말. 점원: 「조금 더 주세요」 「잠깐만요」 「봉투 드릴까요?」
export const PAY_SAY = { ask: '무엇으로 낼까요?', card: '카드', cash: '돈', cashGo: '돈을 내요', more: '천 원을 한 장씩 내요', one: '천 원, 한 장 더', short: '조금 더 주세요', change: '거스름돈과 영수증을 받아요', receipt: '영수증을 받아요', hey: '잠깐만요', bagAsk: '봉투 드릴까요?', bagYes: '봉투에 담기', bagNo: '그냥 들고 가기', bagTake: '봉투를 받아요' };
// 뜻밖의 일(설계 8장) 「다 팔렸어요」: 자리가 비어 있다 → 아이가 묻는다 → 점원 「○○는 다 팔렸어요」 → 다른 것 둘 가운데 고른다(없으면 「다음에 와요」)
export const SOLD_SAY = { pick: '다른 것을 골라요', next: '다음에 와요', help: '점원에게 물어봐요' };
export const soldSay = (w) => ({ w: '없어요', s: `${iga(w)} 없어요. 물어봐요`, q: `${w} 어디 있어요?`, a: `${eun(w)} 다 팔렸어요` });
// 도움이 「길을 알려 줄」 때 하는 짧은 말(flow.js 의 도움 2단계)
export function helpSay(w, place) {
  const o = eul(w);
  return { note: '쪽지를 봐요', door: '문을 눌러요', go: `${ro(place)} 가요`, pick: `${o} 집어요`, line: '줄 끝에 서요', put: `${o} 올려놓아요`, card: '카드를 내요', cash: PAY_SAY.cashGo, more: PAY_SAY.one, change: PAY_SAY.change, take: `${o} 받아요`, bye: '인사하고 문으로 가요' };
}
// 목록의 한 칸: 물건 이름(열쇠) 또는 { id, w, place }(어른이 직접 넣은 물건은 표에 없으므로 이름을 들고 온다)
// 갈래째(g:milk): 가게 안에서 고르기 전까지는 갈래 이름으로 말한다. 자리 이름은 그 갈래의 묶음(assets/groups.json)에서
const entry = (x, spots, groups) => { if (typeof x === 'string' && pickOf(x)) { const p = pickOf(x); return { id: x, w: p.w, place: (groups && groups[p.k] && groups[p.k].place) || '냉장고', group: true }; } const d = typeof x === 'string' ? itemOf(x) : x && (itemOf(x.id) || x); if (!d) return null; const id = d.id || (x && x.id); return { id, w: (x && x.w) || d.w, place: (x && x.place) || (spots && spots[id] && spots[id].place) || '냉장고' }; };

// list: 살 것의 목록(열쇠 하나만 줘도 된다) · spots: assets/items.json(자리 이름을 여기서 읽는다) · at: 지금 찾는 것이 목록의 몇째인가
// o.guests: 가게 안의 손님 수. 0 이면 「여기가 줄이에요?」를 물을 앞사람이 없어 점원이 대답한다
export function guideOf(list = ['milk_white'], spots = null, at = 0, more = {}) {
  let items = (Array.isArray(list) ? list : [list]).map((x) => entry(x, spots, more.groups)).filter(Boolean);
  if (!items.length) items = [entry('milk_white', spots)];
  const names = items.map((x) => x.w), all = eul(join(names)), it = items[Math.min(at, items.length - 1)], o = eul(it.w), one = items.length === 1;
  // 값(설계 7.1): 값 보이기를 켰을 때만 글에 값이 들어간다. 합은 고르지 않은 갈래 칸을 빼고 센다(계산대에 갈 때는 모두 골라져 있다)
  const price = !!more.price, cost = (x) => (x.group ? 0 : (itemOf(x.id) || {}).price || 0), total = items.reduce((a, x) => a + cost(x), 0), sum = price && total ? won(total) : '';
  const payS = (w, t) => (sum ? { w: sum, s: `${sum}이에요. ${t}` } : { w, s: t }), noChange = changeOf(total, billsFor(total)) === 0;
  for (const x of items) x.price = price && cost(x) ? won(cost(x)) : '';
  return {
    list: items.map((x) => x.id), items, item: items[0].id, name: join(names), at: items.indexOf(it), cur: it,
    total, goal: { w: one ? it.w : names.join(' · '), s: `${all} 사러 가요`, price: one ? items[0].price : '' },
    steps: {
      1: { w: one ? it.w : names.join(' · '), s: `${all} 사러 가요` },
      2: { w: '문', s: '문을 열고 들어가요' },
      '2basket': { w: '바구니', s: BASKET_SAY },      // 목록이 둘 · 셋일 때만 있는 걸음
      3: { w: it.place, s: `${o} 찾아요`, ask: { q: `${it.w} 어디 있어요?`, who: 'clerk', a: whereLine(it.place), point: 3 } },
      '4sold': (() => { const t = soldSay(it.w); return { w: t.w, s: t.s, ask: { q: t.q, who: 'clerk', a: t.a, must: true } }; })(),      // 자리가 비어 있다(다 팔렸어요): 물어보기 단추가 스스로 나온다
      4: it.group ? { w: it.w, s: `${it.w} 가운데 하나를 골라요` } : { w: it.w, s: `${o} 하나 집어요` },
      5: { w: '줄', s: '줄 끝에 서요', ask: more.guests === 0 ? { q: '여기가 줄이에요?', who: 'clerk', a: LINE_CLERK, point: 5 } : { q: '여기가 줄이에요?', who: 'customer', a: '네, 여기 뒤에 서면 돼요', point: 5 } },
      6: { w: '기다려요', s: '내 차례를 기다려요' },
      7: { w: '계산대', s: one ? `${o} 올려놓아요` : BASKET_PUT },
      8: payS('카드', '카드를 내요'),
      '8payask': { w: '카드 · 돈', s: PAY_SAY.ask },      // 내는 것을 아이가 고른다(카드 그림 · 돈 그림)
      '8cash': payS('돈', PAY_SAY.cashGo),
      '8cash2': payS('천 원', PAY_SAY.more),
      '8receipt': { w: '영수증', s: PAY_SAY.receipt },      // 카드로 낸 날 · 거스름돈이 없는 날: 받을 것은 영수증뿐이다
      '8change': noChange ? { w: '영수증', s: PAY_SAY.receipt } : { w: '거스름돈', s: PAY_SAY.change },
      '8bag': { w: '봉투', s: PAY_SAY.bagAsk },
      '8takebag': { w: '봉투', s: PAY_SAY.bagTake },
      '8take': one ? { w: it.w, s: `${o} 받아요` } : { w: '산 것', s: TAKE_ALL },      // 8단계 안의 걸음: 받기 · 인사하고 나가기(지금 할 일 줄이 누를 곳과 같은 말을 하게)
      '8bye': { w: '문', s: '인사하고 문으로 가요' },
    },
    // 목록의 다른 칸을 찾을 때의 표(3 · 4단계의 글만 바뀐다)
    of(i) { return guideOf(list, spots, i, more); },
    // 말소리로 나오는 문장 모두(소리 파일로 바꿀 때 쓴다)
    lines() { const out = [this.goal.s]; for (const e of Object.values(this.steps)) { out.push(e.s); if (e.ask) out.push(e.ask.q, e.ask.a); } out.push('감사합니다', '안녕히 계세요'); return [...new Set(out)]; },
  };
}
// 말소리 파일로 만들 문장 모두(special/voice/tools/collect_lines.mjs 가 읽는다). role: guide 안내 · child 아이 · adult 대답하는 어른
// spots(assets/items.json)에 자리가 있는 물건, 곧 살 수 있는 물건의 것만 모은다
export const ASK_PICK = '뭘 살까요?', ASK_MORE = '또 뭘 살까요?';
export const BOUGHT = (names) => `${eul(join(names))} 샀어요`;      // 끝 화면의 한 줄      // 고르기 판이 뜰 때 묻는 말
export function voiceLines(spots = null, groups = null) {
  const out = [];
  for (const d of ITEMS) {
    if (spots && !spots[d.id]) continue;
    const g = guideOf([d.id], spots); out.push([g.goal.s, 'guide']);
    for (const e of Object.values(g.steps)) { out.push([e.s, 'guide']); if (e.ask) out.push([e.ask.q, 'child'], [e.ask.a, 'adult']); }
    for (const t of Object.values(helpSay(d.w, g.cur.place))) out.push([t, 'guide']);
  }
  // 아이가 고르기(설계 5장): 묻는 말 · 물건의 이름(차례로 밝혀 줄 때 읽어 준다) · 갈래째 넣었을 때의 문장
  out.push([ASK_PICK, 'guide'], [ASK_MORE, 'guide'], ['하나를 골라요', 'guide']);
  for (const d of ITEMS) if (!spots || spots[d.id]) out.push([d.w, 'guide']);
  for (const p of PICKS) { if (groups && !groups[p.k]) continue; const g = guideOf(['g:' + p.k], spots, 0, { groups }); out.push([g.goal.s, 'guide'], [p.w, 'guide']);
    for (const k of [3, 4, 7, '8take']) { const e = g.steps[k]; out.push([e.s, 'guide']); if (e.ask) out.push([e.ask.q, 'child'], [e.ask.a, 'adult']); } }
  out.push(['감사합니다', 'child'], ['안녕히 계세요', 'child'], [LINE_CLERK, 'adult']);
  // 장보기 목록(설계 6장): 바구니 · 계산대 · 받기의 말, 묶음 「심부름 셋」의 첫 문장(그 밖의 목록은 맞추는 대로 달라져 기기 목소리로 읽는다)
  // 돈 내기(설계 7장): 값이 들어가는 문장(「2,700원이에요. …」)은 합마다 달라 기기 목소리로 읽는다
  for (const [k, t] of Object.entries(PAY_SAY)) out.push([t, k === 'short' || k === 'hey' || k === 'bagAsk' ? 'adult' : 'guide']);
  for (const d of ITEMS) if (!spots || spots[d.id]) { const t = soldSay(d.w); out.push([t.s, 'guide'], [t.a, 'adult']); }      // 뜻밖의 일: 다 팔렸어요
  out.push([SOLD_SAY.pick, 'guide'], [SOLD_SAY.next, 'adult'], [SOLD_SAY.help, 'guide']);
  out.push([BASKET_SAY, 'guide'], [BASKET_PUT, 'guide'], [TAKE_ALL, 'guide'], [guideOf(['milk_white', 'bag_shrimp', 'tissue'], spots).goal.s, 'guide']);
  return out;
}
