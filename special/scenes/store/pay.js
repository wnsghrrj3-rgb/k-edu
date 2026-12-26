// 돈 내기의 셈(골라 사기 설계 7장). 화면도 장면도 모르는 순수한 셈이다: 맞추기 한 장 · 장면 · 검사(tools/check_pay.mjs)가 같이 쓴다.
// 돈은 지어낸 연습용 돈이고 천 원만 쓴다(합 9,000원까지). 아이에게 셈을 시키지 않는다: 「모자라지 않게 한 장 더」만 익힌다.
export const BILL = 1000, MAX_BILLS = 9, MAX_TOTAL = BILL * MAX_BILLS;
// 합을 치르는 데 드는 천 원의 장수(모자라지 않게, 가장 적게)
export const billsFor = (total) => Math.max(1, Math.ceil(total / BILL));
// 넉넉히 내기를 고를 수 있는 합인가(천 원이 아홉 장을 넘지 않는가)
export const canMore = (total) => total > 0 && total <= MAX_TOTAL;
// 넉넉히 내기에서 손에 쥐고 있는 천 원: 드는 것보다 두 장 넉넉히(아홉 장까지). 어디서 멈추는지는 점원이 받아 주는 것으로 안다
export const handBills = (total) => Math.min(MAX_BILLS, billsFor(total) + 2);
// 접시에 올린 돈이 합과 같거나 넘는가
export const enough = (placed, total) => placed * BILL >= total;
// 거스름돈과 그 동전들(오백 원 · 백 원). 값은 백 원 단위다
export const changeOf = (total, bills = billsFor(total)) => bills * BILL - total;
export const coinsOf = (change) => { const out = []; let c = Math.max(0, Math.round(change / 100) * 100); while (c >= 500) { out.push(500); c -= 500; } while (c >= 100) { out.push(100); c -= 100; } return out; };
// 「천 원 석 장」: 장수를 세는 말
const COUNT = ['', '한', '두', '석', '넉', '다섯', '여섯', '일곱', '여덟', '아홉'];
export const billsWord = (n) => `천 원 ${COUNT[n] || n} 장`;
export const won = (n) => `${Number(n).toLocaleString('ko-KR')}원`;
