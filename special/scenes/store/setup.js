// 맞춘 값과 주소. 「주소가 곧 맞춘 값이다」(골라 사기 설계 4.4): 맞추기 한 장(set/)과 장면(main.js)이 이 파일 하나로 주소를 읽고 쓴다.
//   살 것 ?list=milk_choco(옛 ?item= 도 읽는다) · 가게 이름 ?shop=… · 손님 ?guests=0|1|2 · 누르기 ?ease=one · ?level=3 · 보이는 것 ?card= ?text= ?voice= ?ask=
// 뒤 관문에서 여는 것(여럿 사기 · 아이가 고르기 · 내는 것 · 값 · 봉투 · 뜻밖의 일)은 CAN 에 이름이 들어올 때까지 화면에 나오지 않는다(눌렀는데 아무 일 없는 것을 두지 않는다).
import { ITEMS, GROUPS, itemId, itemOf } from './items.js?v=1';

export const SHOP = '햇살 편의점', SHOP_MAX = 10;
export const CAN = new Set([]);                       // 관문이 올 때마다 더한다: 'many'(셋까지) · 'group'(갈래째) · 'pick' · 'pay' · 'price' · 'bag' · 'odd' · 'own' · 'print'
export const MAX_LIST = CAN.has('many') ? 3 : 1;
export const GUIDE_BASE = { card: 'on', text: 'word', voice: '1', ask: 'stuck' };
const GUIDE_OK = { card: ['on', 'first', 'off'], text: ['0', 'word', 'sentence'], voice: ['0', '1'], ask: ['always', 'stuck', 'off'] };

const cleanShop = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, SHOP_MAX);
const guestsOf = (v) => (v === '0' || v === 0 ? 0 : v === '2' || v === 2 ? 2 : v === '1' || v === 1 ? 1 : null);

// 주소(와 창이 기억한 것)에서 맞춘 값을 읽는다. can(id): 그 물건을 살 수 있는가(assets/items.json 에 자리가 있는가)
export function readSetup(q, mem = {}, can = (id) => !!itemId(id)) {
  const ids = (q.get('list') || q.get('item') || '').split(',').map((k) => itemId(k.trim())).filter((id) => id && can(id));
  const memItem = mem && itemId(mem.item) && can(itemId(mem.item)) ? itemId(mem.item) : '';
  const list = (ids.length ? ids : [memItem || 'milk_white']).slice(0, MAX_LIST);
  const shop = cleanShop(q.has('shop') ? q.get('shop') : mem && mem.shop) || SHOP;
  const guests = guestsOf(q.get('guests')) ?? guestsOf(mem && mem.guests) ?? 1;
  const ease = q.get('ease') === 'one' ? 'one' : '', level = q.get('level') === '3' ? '3' : '';
  const guide = {}; for (const k of Object.keys(GUIDE_OK)) { const v = q.get(k) ?? (mem && mem[k] != null ? String(mem[k]) : null); guide[k] = GUIDE_OK[k].includes(v) ? v : GUIDE_BASE[k]; }
  return { list, shop, guests, ease, level: ease ? '' : level, guide };
}
// 맞춘 값을 주소의 값들로. 처음 값과 같은 것은 적지 않는다(주소가 짧게)
export function setupParams(s) {
  const p = new URLSearchParams();
  p.set('list', (s.list && s.list.length ? s.list : ['milk_white']).slice(0, MAX_LIST).join(','));
  const shop = cleanShop(s.shop); if (shop && shop !== SHOP) p.set('shop', shop);
  if (guestsOf(s.guests) != null && guestsOf(s.guests) !== 1) p.set('guests', String(guestsOf(s.guests)));
  if (s.ease === 'one') p.set('ease', 'one'); else if (s.level === '3') p.set('level', '3');
  for (const k of Object.keys(GUIDE_OK)) if (s.guide && GUIDE_OK[k].includes(s.guide[k]) && s.guide[k] !== GUIDE_BASE[k]) p.set(k, s.guide[k]);
  return p;
}
// 온 곳(일과표 · 선생님 · 가정)과 확인할 때 붙이는 값은 맞춰도 그대로 들고 간다
const KEEP = ['from', 'with', 'sense', 'q', 'mute'];
export function carry(q, p = new URLSearchParams()) { for (const k of KEEP) if (q.has(k)) p.set(k, q.get(k)); return p; }
// 장면을 여는 주소(아이처럼 해 보기로 바로). base = 장면 폴더의 주소
export function startUrl(s, base, q = null) { const p = setupParams(s); p.set('mode', 'child'); if (q) carry(q, p); const u = new URL(base); u.search = p.toString(); return u.href; }

// ── 묶음 넷: 맞추지 않고 바로 시작하는 길. 설계의 넷은 그 관문이 와야 되는 것이 있어(needs), 그때까지는 이 관문에서 되는 것(살 것 하나)으로 자리를 채운다.
//    그림은 그 묶음으로 찍은 장면 한 장(img/sets/<k>.jpg, tools/shot_items.mjs)
export const BUNDLES = [
  { k: 'milk1', name: '우유 하나', set: { list: ['milk_white'], ease: 'one' }, needs: [] },
  { k: 'pick1', name: '골라서 하나', set: { list: ['g:milk'], pick: 'child' }, needs: ['group'] },
  { k: 'three', name: '심부름 셋', set: { list: ['milk_white', 'bag_shrimp', 'tissue'], bag: 1 }, needs: ['many', 'bag'] },
  { k: 'cash', name: '돈 내고 사기', set: { list: ['milk_white'], pick: 'child', of: 3, pay: 'cash2', price: 1 }, needs: ['pick', 'pay', 'price'] },
  { k: 'snack1', name: '과자 하나', set: { list: ['bag_shrimp'] }, needs: [], fill: true },
  { k: 'ramen1', name: '라면 하나', set: { list: ['cup_mild'] }, needs: [], fill: true },
  { k: 'tissue1', name: '휴지 하나', set: { list: ['tissue'] }, needs: [], fill: true },
];
export function bundlesNow(can = () => true) {
  const ok = BUNDLES.filter((b) => b.needs.every((n) => CAN.has(n)) && b.set.list.every((id) => id.startsWith('g:') || can(id)));
  return [...ok.filter((b) => !b.fill), ...ok.filter((b) => b.fill)].slice(0, 4);
}
// 묶음의 값(나머지는 처음 값)
export const bundleSetup = (b, keep = {}) => ({ list: b.set.list.slice(), shop: keep.shop || SHOP, guests: keep.guests ?? 1, ease: b.set.ease || '', level: '', guide: { ...GUIDE_BASE, ...(keep.guide || {}) } });
export const sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

// ── 이 기기에 간직하기: 어른이 누를 때만, 이름을 붙여 기기에 적는다(여덟 벌까지). 아이의 이름 · 기록은 담지 않는다. 밖으로 보내지 않는다
const SETS_KEY = 'kedu-sp:sets:v1', SETS_MAX = 8;
export function loadSets() { try { const a = JSON.parse(localStorage.getItem(SETS_KEY)); return Array.isArray(a) ? a.filter((x) => x && typeof x.name === 'string' && typeof x.q === 'string').slice(0, SETS_MAX) : []; } catch (_) { return []; } }
export function keepSet(name, s) {
  const n = String(name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16) || '심부름', rest = loadSets().filter((x) => x.name !== n);
  const out = [{ name: n, q: setupParams(s).toString() }, ...rest].slice(0, SETS_MAX);
  try { localStorage.setItem(SETS_KEY, JSON.stringify(out)); return out; } catch (_) { return null; }
}
export function dropSet(name) { const out = loadSets().filter((x) => x.name !== name); try { if (out.length) localStorage.setItem(SETS_KEY, JSON.stringify(out)); else localStorage.removeItem(SETS_KEY); } catch (_) { /* 못 적는 기기 */ } return out; }

export { ITEMS, GROUPS, itemOf, itemId };
