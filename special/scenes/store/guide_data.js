// 편의점의 표: 할 일 카드 · 단계마다 낱말과 문장 · 물어보기와 대답. 띄우고 읽어 주는 일은 special/js/guide.js 가 한다.
// 살 것(우유 · 물 · 과자)에 따라 글이 바뀐다. 「를 / 을」은 낱말마다 적어 둔다.
export const ITEMS = {
  milk: { w: '우유', o: '우유를', place: '냉장고', where: '저기 냉장고에 있어요', proto: 'milk_white', hand: 1.3, size: [0.075, 0.075, 0.17] },
  water: { w: '물', o: '물을', place: '냉장고', where: '저기 냉장고에 있어요', proto: 'pet_water', hand: 1.15, size: [0.075, 0.075, 0.21] },
  snack: { w: '과자', o: '과자를', place: '진열대', where: '가운데 진열대에 있어요', proto: 'box_cookie', hand: 1.1, size: [0.08, 0.16, 0.19] },
};
// 말소리 파일로 만들 문장 모두(special/voice/tools/collect_lines.mjs 가 읽는다). role: guide 안내 · child 아이 · adult 대답하는 어른
// 도움이 「길을 알려 줄」 때 하는 말(flow.js 의 say)은 그 파일에서 따로 읽는다
export function voiceLines() {
  const out = [];
  for (const k of Object.keys(ITEMS)) { const g = guideOf(k); out.push([g.goal.s, 'guide']); for (const e of Object.values(g.steps)) { out.push([e.s, 'guide']); if (e.ask) out.push([e.ask.q, 'child'], [e.ask.a, 'adult']); } }
  out.push(['감사합니다', 'child'], ['안녕히 계세요', 'child']);
  return out;
}
export function guideOf(item = 'milk') {
  const it = ITEMS[item] || ITEMS.milk;
  return {
    item: ITEMS[item] ? item : 'milk', name: it.w,
    goal: { w: it.w, s: `${it.o} 사러 가요` },
    steps: {
      1: { w: it.w, s: `${it.o} 사러 가요` },
      2: { w: '문', s: '문을 열고 들어가요' },
      3: { w: it.place, s: `${it.o} 찾아요`, ask: { q: `${it.w} 어디 있어요?`, who: 'clerk', a: it.where, point: 3 } },
      4: { w: it.w, s: `${it.o} 하나 집어요` },
      5: { w: '줄', s: '줄 끝에 서요', ask: { q: '여기가 줄이에요?', who: 'customer', a: '네, 여기 뒤에 서면 돼요', point: 5 } },
      6: { w: '기다려요', s: '내 차례를 기다려요' },
      7: { w: '계산대', s: `${it.o} 올려놓아요` },
      8: { w: '카드', s: '카드를 내요' },
    },
    // 말소리로 나오는 문장 모두(소리 파일로 바꿀 때 쓴다)
    lines() { const out = [this.goal.s]; for (const e of Object.values(this.steps)) { out.push(e.s); if (e.ask) out.push(e.ask.q, e.ask.a); } out.push('감사합니다', '안녕히 계세요'); return [...new Set(out)]; },
  };
}
