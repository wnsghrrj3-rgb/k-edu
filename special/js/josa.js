// 받침을 보고 토씨를 붙인다: 「우유를 · 맑은 물을」 「휴지가 · 라면이」 「물은 · 우유는」 「우유와 · 라면과」 「냉장고로 · 과자 칸으로」.
// 물건마다 손으로 적지 않는다. 어른이 직접 넣은 이름에도 같은 것을 쓴다.
//   eul('초코 우유') → '초코 우유를'      josa('라면', '이/가') → '라면이'
// 끝 글자가 한글이 아니면: 숫자는 읽는 소리(영 · 일 · 삼 · 육 · 칠 · 팔은 받침 있음)로, 그 밖(영문 · 기호)은 받침이 없는 것으로 본다.
const DIGIT = { 0: 16, 1: 8, 3: 16, 6: 1, 7: 8, 8: 8 };      // 받침 번호(8 = ㄹ). 없는 숫자는 받침 없음
// 끝소리: 0 받침 없음 · 8 ㄹ 받침 · 그 밖 다른 받침
export function batchim(word) {
  const t = String(word || '').replace(/[\s"'」』)\]!?.,~]+$/u, ''), c = t.charCodeAt(t.length - 1);
  if (c >= 0xac00 && c <= 0xd7a3) return (c - 0xac00) % 28;
  const ch = t[t.length - 1]; return ch in DIGIT ? DIGIT[ch] : 0;
}
// pair: '을/를' · '이/가' · '은/는' · '과/와' · '으로/로' 처럼 「받침 있을 때/없을 때」. 순서를 바꿔 적어도(「를/을」 「와/과」) 알아듣는다
const ORDER = { 를: '을/를', 을: '을/를', 가: '이/가', 이: '이/가', 는: '은/는', 은: '은/는', 와: '과/와', 과: '과/와', 로: '으로/로', 으로: '으로/로', 야: '아/야', 아: '아/야', 예요: '이에요/예요', 이에요: '이에요/예요' };
export function tail(word, pair) {
  const [a] = String(pair).split('/'), [withB, noB] = (ORDER[a] || pair).split('/'), b = batchim(word);
  if (withB === '으로') return b === 0 || b === 8 ? noB : withB;      // ㄹ 받침 뒤에는 「로」(물로)
  return b ? withB : noB;
}
export const josa = (word, pair) => `${word}${tail(word, pair)}`;
export const eul = (w) => josa(w, '을/를');
export const iga = (w) => josa(w, '이/가');
export const eun = (w) => josa(w, '은/는');
export const wa = (w) => josa(w, '과/와');
export const ro = (w) => josa(w, '으로/로');
// 여럿을 잇는다: ['우유'] → 우유 · 둘 → 「초코 우유와 새우 과자」 · 셋 넘으면 「우유, 새우 과자, 휴지」
export const join = (names) => (names.length === 2 ? `${wa(names[0])} ${names[1]}` : names.join(', '));
