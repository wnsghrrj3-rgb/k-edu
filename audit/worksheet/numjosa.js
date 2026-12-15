'use strict';
/* 수 뒤 조사 — 읽는 소리의 받침으로 고른다(3 = 삼 → 받침 있음 → 「이」 「은」 「을」 「과」 「이에요」 「이라고」 「으로」)
 * 1 일 · 3 삼 · 6 육 · 7 칠 · 8 팔 · 0 영 · 10 십 · 100 백 · 1000 천 → 받침, 2 이 · 4 사 · 5 오 · 9 구 → 없음, 10000 만 → 받침 */
function readBatchim(numStr) {
  const s = numStr.replace(/,/g, '');
  if (/\./.test(s)) return readBatchim(s.split('.')[1].slice(-1));   /* 소수는 끝 숫자를 하나씩 읽음 */
  if (!/^\d+$/.test(s)) return null;
  const n = s.replace(/^0+(?=\d)/, '');
  const last = n[n.length - 1];
  if (last !== '0') return '13678'.indexOf(last) >= 0;
  if (/^0+$/.test(n)) return true;      /* 영 */
  const z = n.length - n.replace(/0+$/, '').length, within = z % 4, group = Math.floor(z / 4);
  if (group) return ({ 1: true, 2: true, 3: false, 4: true })[group] !== false;   /* …만 · …억 · …조(받침 없음) · …경 — 육백조도 끝은 「조」 */
  return true;                          /* 십 · 백 · 천 */   /* 만 · 억 · 조(받침 없음) · 경 */
}
const PAIRS = [['이라서', '라서'], ['이니까', '니까'], ['이라도', '라도'], ['이라면', '라면'], ['이에요', '예요'], ['이라고', '라고'], ['이랑', '랑'], ['이나', '나'], ['이야', '야'], ['이', '가'], ['은', '는'], ['을', '를'], ['과', '와'], ['으로', '로']];
/* 수(+ 단위 없는) 바로 뒤, 또는 「…수」」 꺾쇠 뒤에 오는 조사 */
const RE = /(?<![\d.,⟨\/])(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)(\s?」?\s?)(이라서|라서|이니까|니까|이라도|라도|이라면|라면|이에요|예요|이라고|라고|이랑|랑|이나|나|이야|야|이|가|은|는|을|를|과|와|으로|로)(\((?:은|는|이|가|을|를|과|와|으)\)(?:로)?)?(?![가-힣])/g;
function check(t) {
  const out = [];
  let m;
  while ((m = RE.exec(t))) {
    const num = m[1], gap = m[2], j = m[3];
    if (/^\s$/.test(gap) && /^(?:이|가|나|야|로|와|과)$/.test(j)) {
      /* 「3 가」 처럼 띄어 쓴 한 글자 조사만 — 뒤 글자가 이어지면 다른 말(가게·나무) */
    }
    const b = readBatchim(num); if (b === null) continue;
    const pr = PAIRS.find(p => p.indexOf(j) >= 0); if (!pr) continue;
    let want = b ? pr[0] : pr[1];
    if (pr[0] === '으로') want = b ? (/[1]$/.test(num.replace(/,/g, '')) && !/0$/.test(num) ? '로' : (/[78]$/.test(num) ? '로' : (/[36]$|0$/.test(num.replace(/,/g, '')) ? '으로' : '로'))) : '로';
    if (pr[0] === '으로') { const last = num.replace(/,/g, '').slice(-1); want = b && !'178'.includes(last) ? '으로' : '로'; }   /* ㄹ 받침(1 일 · 7 칠 · 8 팔)과 받침 없음은 「로」 */
    const spacedLong = /^\s$/.test(gap) && /^(?:이에요|예요|이라서|라서|이니까|니까)$/.test(j);   /* 「13 이에요」 — 조사는 붙여 씀 */
    if (j !== want || m[4] || spacedLong) out.push({ at: m.index, frag: m[0], fix: num + gap.replace(/^\s$/, '') + want, num, j, want, spaced: /\s/.test(gap) && !/」/.test(gap) });
  }
  return out;
}
module.exports = { check, readBatchim };
