// 돈 내기의 셈 검사(골라 사기 관문 5). 살 수 있는 물건 하나 · 둘 · 셋의 모든 짝과, 백 원 단위의 모든 합(100~9,900원)에서
//   넉넉히 내기가 맞게 끝나는가(한 장씩 올려, 합과 같거나 넘는 바로 그 장에서 멈춘다 · 넘치게 내지 않는다 · 손에 쥔 장수가 모자라지 않는다) · 거스름돈이 동전으로 맞게 나오는가
//   node special/scenes/store/tools/check_pay.mjs
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), store = path.resolve(here, '..');
const P = await import(pathToFileURL(path.join(store, 'pay.js')).href), { ITEMS } = await import(pathToFileURL(path.join(store, 'items.js')).href);
const spots = JSON.parse(await readFile(path.join(store, 'assets/items.json'), 'utf8')), buy = ITEMS.filter((x) => spots[x.id]);
const bad = []; let n = 0;
function one(total, what) {
  n++; const need = P.billsFor(total), chg = P.changeOf(total), coins = P.coinsOf(chg), fail = (t) => bad.push(`${what} 합 ${total}: ${t}`);
  if (need * P.BILL < total) fail('모자라게 낸다'); if ((need - 1) * P.BILL >= total && need > 1) fail('넘치게 낸다');
  if (chg < 0 || chg >= P.BILL) fail(`거스름돈 ${chg}`); if (coins.reduce((a, b) => a + b, 0) !== chg) fail(`동전의 합이 거스름돈과 다르다(${coins})`); if (coins.length > 5) fail('동전이 다섯 닢을 넘는다'); if (coins.some((c) => c !== 500 && c !== 100)) fail('모르는 동전');
  if (P.canMore(total)) {      // 넉넉히 내기: 한 장씩 올린다
    let placed = 0; const hand = P.handBills(total); while (!P.enough(placed, total)) { placed++; if (placed > hand) { fail('손에 쥔 천 원이 모자란다'); break; } }
    if (placed !== need) fail(`넉넉히 내기가 ${placed}장에서 멈춘다(${need}장이어야)`); if (hand > P.MAX_BILLS) fail('손에 아홉 장 넘게 쥔다'); if (placed * P.BILL - total !== chg) fail('넉넉히 내기의 거스름돈이 다르다');
  } else if (total <= P.MAX_TOTAL && total > 0) fail('넉넉히 내기를 고를 수 없다고 한다');
  if (total > P.MAX_TOTAL && P.canMore(total)) fail('아홉 장을 넘는데 넉넉히 내기를 고를 수 있다고 한다');
}
for (let t = 100; t <= 9900; t += 100) one(t, '모든 합');
const sums = new Set(); let combos = 0;
for (let i = 0; i < buy.length; i++) { one(buy[i].price, buy[i].w); sums.add(buy[i].price); combos++;
  for (let j = i + 1; j < buy.length; j++) { one(buy[i].price + buy[j].price, `${buy[i].w}+${buy[j].w}`); sums.add(buy[i].price + buy[j].price); combos++;
    for (let k = j + 1; k < buy.length; k++) { const t = buy[i].price + buy[j].price + buy[k].price; one(t, `${buy[i].w}+${buy[j].w}+${buy[k].w}`); sums.add(t); combos++; } } }
for (const [t, b, c] of [[1000, 1, 0], [2700, 3, 300], [9000, 9, 0], [800, 1, 200], [7300, 8, 700]]) if (P.billsFor(t) !== b || P.changeOf(t) !== c) bad.push(`본보기 ${t}: ${P.billsFor(t)}장 · 거스름 ${P.changeOf(t)}`);
if (P.billsWord(3) !== '천 원 석 장' || P.won(2700) !== '2,700원') bad.push('말이 다르다');
const all = [...sums].sort((a, b) => a - b);
console.log(`살 수 있는 물건 ${buy.length}가지 · 하나 · 둘 · 셋의 짝 ${combos}가지(합 ${all[0]}~${all[all.length - 1]}원, 서로 다른 합 ${all.length}가지) · 본 셈 ${n}번`);
console.log(bad.length ? bad.slice(0, 20).join('\n') : '틀린 셈 0');
process.exit(bad.length ? 1 : 0);
