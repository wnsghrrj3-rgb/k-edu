// 버스 맞춘 값의 검사: 주소 ↔ 값이 서로 되돌아오는지, 처음 값이면 주소가 비고 말이 예전 그대로인지, 엉뚱한 값은 처음 값으로 읽히는지.
//   node special/scenes/bus/tools/check_setup.mjs
import { readSetup, setupParams, lookOf, annOf, isBase, COLORS, BASE, NAME_MAX } from '../setup.js';
import { sayOf, SAY } from '../flow.js';
import { guideOf } from '../guide_data.js';
let bad = 0, n = 0; const need = (ok, why) => { n++; if (!ok) { bad++; console.log('어긋남:', why); } };
const rd = (s) => readSetup(new URLSearchParams(s));
// 1) 처음 값
{ const s = rd(''); need(isBase(s) && s.num === 3 && s.color === 'green' && s.to === '도서관', '빈 주소가 초록 3번 · 도서관이 아님'); need(setupParams(s).toString() === '', '처음 값인데 주소에 적힘: ' + setupParams(s)); need(JSON.stringify(sayOf(s)) === JSON.stringify(SAY), '처음 값의 말이 예전과 다름');
  need(SAY.not_ours[1] === '우리는 초록 3번이에요' && SAY.ann_library[1] === '이번 정류장은 도서관 앞입니다' && SAY.bell_early[1] === '아직이에요. 놀이터 다음이에요', '옛 문장이 바뀜'); const L = lookOf(s); need(L.ours.name === '초록 3번' && L.other.name === '주황 7번' && !L.named && L.stops.map((x) => x.k).join() === 'start,bakery,play,library', '처음 값의 그림이 다름'); }
// 2) 모든 번호 · 색에서 주소 ↔ 값
for (let num = 1; num <= 99; num++) for (const c of COLORS) { const s = { ...rd(''), num, color: c.k, to: '시장 앞', via: ['우체국', '놀이터'] }, back = readSetup(setupParams(s)); need(back.num === num && back.color === c.k && back.to === '시장 앞' && back.via.join() === '우체국,놀이터', `되돌아오지 않음 ${c.k} ${num}`);
  const L = lookOf(s); need(L.other.num !== num && L.other.k !== c.k && L.ours.name === `${c.w} ${num}번`, `다른 버스가 우리 버스와 갈리지 않음 ${c.k} ${num}`); }
// 3) 파랑 12번 · 시장 앞
{ const s = rd('num=12&color=blue&to=' + encodeURIComponent('시장 앞')), S = sayOf(s), G = guideOf(s); need(S.ann_library[1] === '이번 정류장은 시장 앞입니다' && S.not_ours[1] === '우리는 파랑 12번이에요', '파랑 12번 · 시장 앞의 말이 다름'); need(G.steps.num.w === '12번' && G.steps.num.ask.a === '맞아요. 파랑 12번이에요' && G.steps.ride.ask.a === '놀이터 다음에 내려요', '길잡이 글이 다름'); need(annOf('빵집') === '이번 정류장은 빵집 앞입니다', '처음 이름의 안내 말이 바뀜'); need(lookOf(s).named, '이름을 바꿨는데 띠에 이름이 안 적힘'); }
// 4) 엉뚱한 값
for (const q of ['num=0', 'num=100', 'num=abc', 'num=-3', 'color=pink', 'to=', 'via=,', 'to=%3Cb%3E']) { const s = rd(q); need(s.num >= 1 && s.num <= 99 && COLORS.some((c) => c.k === s.color) && s.to.length > 0 && !/[<>]/.test(s.to) && s.via.every((v) => v.length > 0), '엉뚱한 값이 그대로 읽힘: ' + q); }
need(rd('to=' + encodeURIComponent('가나다라마바사아자차카')).to.length === NAME_MAX, '이름이 여덟 글자를 넘음'); need(rd('via=' + encodeURIComponent('우체국')).via.join() === '우체국,' + BASE.via[1], '지나는 곳 하나만 적으면 둘째가 처음 값이 아님');
// 5) 누르기와 다른 버스
for (const [q, press, other] of [['', 'one', 0], ['level=2', 'find', 0], ['level=3', 'find', 1], ['level=3&ease=one', 'one', 1], ['ease=find', 'find', 0]]) { const s = rd(q); need(s.press === press && s.other === other, '누르기 · 다른 버스: ' + q); const b = readSetup(setupParams(s)); need(b.press === press && b.other === other, '누르기 · 다른 버스가 되돌아오지 않음: ' + q); }
console.log(`버스 맞춘 값 검사: 본 것 ${n} · 어긋난 것 ${bad}`); process.exit(bad ? 1 : 0);
