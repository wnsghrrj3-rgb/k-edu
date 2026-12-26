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
// 3-1) 안내 말: 처음 이름 셋은 녹음 그대로(「○○ 앞입니다」), 적어 넣은 이름은 적은 그대로(「앞」이 겹치거나 덧붙지 않는다)
{ const S0 = sayOf(rd('')); need(S0.ann_bakery[1] === '이번 정류장은 빵집 앞입니다' && S0.ann_play[1] === '이번 정류장은 놀이터 앞입니다' && S0.ann_library[1] === '이번 정류장은 도서관 앞입니다', '처음 이름 셋의 안내 말이 녹음과 다름');
  const S1 = sayOf(rd('to=' + encodeURIComponent('시장 앞') + '&via=' + encodeURIComponent('우체국,학교 앞'))); need(S1.ann_bakery[1] === '이번 정류장은 우체국입니다' && S1.ann_play[1] === '이번 정류장은 학교 앞입니다' && S1.ann_library[1] === '이번 정류장은 시장 앞입니다', '넣은 이름의 안내 말이 적은 그대로가 아님');
  for (const S of [S0, S1]) for (const k of ['ann_bakery', 'ann_play', 'ann_library']) need(!/앞\s*앞/.test(S[k][1]), '「앞」이 겹침: ' + S[k][1]);
  const S2 = sayOf(rd('to=' + encodeURIComponent('놀이터') + '&via=' + encodeURIComponent('도서관,빵집'))); need(S2.ann_library[1] === '이번 정류장은 놀이터입니다' && S2.ann_bakery[1] === '이번 정류장은 도서관입니다' && S2.ann_play[1] === '이번 정류장은 빵집입니다', '처음 이름을 다른 자리에 적었을 때 적은 그대로가 아님');
  const S3 = sayOf(rd('to=' + encodeURIComponent('시장 앞'))); need(S3.ann_play[1] === '이번 정류장은 놀이터 앞입니다', '손대지 않은 자리(놀이터)의 안내 말이 녹음과 다름'); }
// 3-2) 자리 없는 날: 주소 ↔ 값이 되돌아온다(맞추기 한 장에서 고른 「없는 날」이 장면까지 간다)
{ const s = rd('num=45&color=red&seat=none&level=3'), back = readSetup(setupParams(s)); need(s.seat === 'none' && back.seat === 'none' && setupParams(s).get('seat') === 'none', '자리 없는 날이 주소로 넘어가지 않음'); need(rd('').seat === '' && !setupParams(rd('')).has('seat'), '처음 값에 자리 값이 적힘'); }
// 4) 엉뚱한 값
for (const q of ['num=0', 'num=100', 'num=abc', 'num=-3', 'color=pink', 'to=', 'via=,', 'to=%3Cb%3E']) { const s = rd(q); need(s.num >= 1 && s.num <= 99 && COLORS.some((c) => c.k === s.color) && s.to.length > 0 && !/[<>]/.test(s.to) && s.via.every((v) => v.length > 0), '엉뚱한 값이 그대로 읽힘: ' + q); }
need(rd('to=' + encodeURIComponent('가나다라마바사아자차카')).to.length === NAME_MAX, '이름이 여덟 글자를 넘음'); need(rd('via=' + encodeURIComponent('우체국')).via.join() === '우체국,' + BASE.via[1], '지나는 곳 하나만 적으면 둘째가 처음 값이 아님');
// 5) 누르기와 다른 버스
for (const [q, press, other] of [['', 'one', 0], ['level=2', 'find', 0], ['level=3', 'find', 1], ['level=3&ease=one', 'one', 1], ['ease=find', 'find', 0]]) { const s = rd(q); need(s.press === press && s.other === other, '누르기 · 다른 버스: ' + q); const b = readSetup(setupParams(s)); need(b.press === press && b.other === other, '누르기 · 다른 버스가 되돌아오지 않음: ' + q); }
console.log(`버스 맞춘 값 검사: 본 것 ${n} · 어긋난 것 ${bad}`); process.exit(bad ? 1 : 0);
