// 케이에듀 어린이 그림 검사(화면 없이): node scripts/check_kids_art.mjs
// 그림 하나하나가 ① 색 번짐(그라디언트) ② 아래 그늘 ③ 흰 반짝임 ④ 바닥 그림자를 갖는가, ⑤ 검정 · 그림 기호(이모지)가 없는가
import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), A = (n) => import(pathToFileURL(path.join(root, 'kids/art', n)).href);
const CE = await A('cert.js'), PL = await A('places.js'), C = await A('things.js'); const D = await A('defs.js'), B = await A('buddy.js'), T = await A('things.js'), U = await A('ui.js'), S = await A('scenes.js'), P = await A('puzzles.js');
const items = [];
for (const k of D.KINDS) { items.push([`단짝 ${k} 알`, B.buddy(k, 'egg')], [`단짝 ${k} 아기`, B.buddy(k, 'baby')]); for (const f of B.FACE_NAMES) items.push([`단짝 ${k} ${f}`, B.buddy(k, 'grown', { face: f })]); items.push([`단짝 ${k} 꾸밈`, B.buddy(k, 'grown', { wear: { head: 1, neck: 1, back: 1 } })]); }
for (const n of Object.keys(T.THINGS)) items.push(['재료 ' + n, T.thing(n)]);
for (const ch of Object.keys(T.VOWEL)) items.push(['글자 카드 ' + ch, T.letterCard(ch)]);
for (const k of D.KINDS) items.push(['손 ' + k, U.hand(k)], ['바구니 ' + k, U.basket(k)]);
items.push(['별', U.star()], ['조각', U.piece()], ['새싹 자리', U.sprout()], ['도감 책', U.book()], ['기기 돌리기', U.rotate()]);
for (let s = 0; s < 5; s++) items.push(['꽃 ' + (s + 1), U.flower(s, 'coral')]); items.push(['나비 꽃', U.flower(0, 'sun', 'butterfly')], ['무지개 꽃', U.flower(0, 'coral', 'rainbow')]);
for (const s of ['korean', 'math', 'english']) items.push(['섬 ' + s, U.island(s)]);
for (const b of Object.keys(U.BUTTON)) items.push(['단추 ' + b, U.button(b)]);
for (const w of Object.keys(U.WEAR)) items.push(['꾸밈 ' + w, U.WEAR[w]()]);
for (const n of ['토리', '몽글', '새싹', '콩이', '별이', '구름', '보리', '달이']) items.push(['이름 풍선 ' + n, PL.balloon(n)]);
for (const k of ['done', 'today', 'locked', 'sprout', 'boss', 'bosslocked']) items.push(['차시 자리 ' + k, PL.slot(k)]);
items.push(['공사 중 팻말', PL.workSign()]);
for (const sub of ['math', 'korean', 'english']) items.push(['증서 바탕 ' + sub, CE.certFrame(sub)]);
for (let n = 0; n <= 9; n++) items.push(['숫자 카드 ' + n, T.numeralCard(n)]);
items.push(['문제용 바구니', T.bin()], ['종', T.bell()], ['소풍 돗자리', T.picnic()], ['말했어 단추', T.speakBtn()], ['다리 널빤지', U.plank(false)], ['다리 널빤지(건넘)', U.plank(true)]);
for (const it of Object.keys(U.WEAR)) items.push(['꾸밈 풍선 ' + it, U.wearBalloon(it, 0)]);
items.push(['수레', T.cart()], ['배', T.boat()], ['풍선(큰)', T.bigBalloon()], ['연', T.kite()], ['초록 단추', T.pushBtn('go')], ['빨간 단추', T.pushBtn('stop')], ['위 손잡이', T.arrowBtn('up')], ['아래 손잡이', T.arrowBtn('down')], ['귀 공', T.earBall()]);
for (const tn of ['coral', 'mint', 'grape', 'sun']) items.push(['가려듣기 단추 ' + tn, T.plainBtn(tn)]);
for (const v of Object.keys(T.MOUTH)) items.push(['입 모양 ' + v, T.mouth(v)]);
for (const v of Object.keys(T.VOWEL)) for (const tn of T.HIDE_TONES) items.push(['숨은 모양 ' + v + tn, T.hidden(v, tn)]);
for (let n = 1; n <= 5; n++) items.push(['도감 숫자 붙은 점 카드 ' + n, C.cardArt({ id: 'n' + n, kind: 'number', n, numeral: true })]);
for (const c of [{ id: 'n3', kind: 'number', n: 3 }, { id: 'w', kind: 'word', art: 'shell' }]) items.push(['도감 카드 ' + c.kind, C.cardArt(c)]);
{ const AN = await A('animals.js'); for (const n of AN.ANIMAL_NAMES) items.push(['동물 ' + n, AN.animal(n)]); }
const big = [['장면 놀이 마을 마당', S.scene('village')], ['장면 냇가', S.scene('brook')], ['장면 모음 다리', S.scene('bridge')], ['놀이터 판', S.playground(), 1000, 560], ['장면 놀이 마을 언덕길', S.scene('hill')], ['퍼즐 수 1단계', P.puzzle('math-1', 'tori')], ['퍼즐 한글 1단계', P.puzzle('korean-1', 'mong')], ['바탕 내 마당', PL.yard()], ['바탕 풀밭', PL.meadow()], ['섬 지도 냇가', PL.islandMap('brook')], ['섬 지도 모음 다리', PL.islandMap('bridge')]];
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u, BLACK = /#000\b|#000000|"black"|rgb\(0, ?0, ?0\)/i;
let bad = 0; const out = [];
for (const [name, s] of items) {
  const miss = [];
  if (!/url\(#k-(?!shade)/.test(s)) miss.push('색 번짐'); if (!/k-shade/.test(s)) miss.push('그늘'); if (!/fill="#fff"/.test(s)) miss.push('반짝임');
  if (!/fill="#3B3355" opacity="\.1/.test(s) && !/fill="#3B3355" opacity="0?\.1/.test(s) && !/<circle cx="50" cy="56" r="42" fill="#3B3355"/.test(s) && !/opacity="\.1[0-9]*" transform="translate/.test(s)) miss.push('바닥 그림자');
  if (BLACK.test(s)) miss.push('검정'); if (EMOJI.test(s)) miss.push('그림 기호');
  if (miss.length) { bad++; out.push(`✗ ${name}: ${miss.join(' · ')}`); }
}
for (const [name, s] of big) { const m = []; if (BLACK.test(s)) m.push('검정'); if (EMOJI.test(s)) m.push('그림 기호'); if (!/url\(#k-/.test(s)) m.push('색 번짐'); if (m.length) { bad++; out.push(`✗ ${name}: ${m.join(' · ')}`); } }
console.log(out.join('\n') || '모든 그림 통과');
console.log(`그림 ${items.length + big.length}개(작은 그림 ${items.length} · 장면과 퍼즐 ${big.length}) · 못 미침 ${bad}`); process.exit(bad ? 1 : 0);
