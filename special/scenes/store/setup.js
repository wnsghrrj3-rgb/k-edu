// 맞춘 값과 주소. 「주소가 곧 맞춘 값이다」(골라 사기 설계 4.4): 맞추기 한 장(set/)과 장면(main.js)이 이 파일 하나로 주소를 읽고 쓴다.
//   살 것 ?list=milk_choco(옛 ?item= 도 읽는다. 갈래째는 g:milk) · 누가 고르나 ?pick=adult|child · 후보 수 ?of=2|3|4 · 후보 ?cand=…(비우면 같은 갈래에서 스스로) · 가게 이름 ?shop=… · 손님 ?guests=0|1|2 · 누르기 ?ease=one · ?level=3 · 보이는 것 ?card= ?text= ?voice= ?ask=
// 뒤 관문에서 여는 것(여럿 사기 · 내는 것 · 값 · 봉투 · 뜻밖의 일)은 CAN 에 이름이 들어올 때까지 화면에 나오지 않는다(눌렀는데 아무 일 없는 것을 두지 않는다).
import { ITEMS, GROUPS, PICKS, pickOf, itemId, itemOf } from './items.js?v=2';

export const SHOP = '햇살 편의점', SHOP_MAX = 10;
export const CAN = new Set(['pick', 'group', 'many']);                       // 관문이 올 때마다 더한다: 'many'(셋까지) · 'group'(갈래째) · 'pick' · 'pay' · 'price' · 'bag' · 'odd' · 'own' · 'print'
export const MAX_LIST = CAN.has('many') ? 3 : 1;
export const GUIDE_BASE = { card: 'on', text: 'word', voice: '1', ask: 'stuck' };
const GUIDE_OK = { card: ['on', 'first', 'off'], text: ['0', 'word', 'sentence'], voice: ['0', '1'], ask: ['always', 'stuck', 'off'] };

const cleanShop = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, SHOP_MAX);
const guestsOf = (v) => (v === '0' || v === 0 ? 0 : v === '2' || v === 2 ? 2 : v === '1' || v === 1 ? 1 : null);

// 주소(와 창이 기억한 것)에서 맞춘 값을 읽는다. can(id): 그 물건을 살 수 있는가(assets/items.json 에 자리가 있는가) · canG(k): 그 갈래를 가게 안에서 고를 수 있는가(assets/groups.json)
// 누가 고르나 · 후보는 주소에서만 읽는다(창이 기억하지 않는다: 옛 주소로 들어오면 늘 지금까지와 같게)
const OF = [2, 3, 4];
export function readSetup(q, mem = {}, can = (id) => !!itemId(id), canG = () => false) {
  const raw = (q.get('list') || q.get('item') || '').split(',').map((k) => k.trim()).filter(Boolean);
  // 목록(셋까지): 낱개와 갈래째(g:…)를 섞어 적을 수 있다. 같은 것은 한 번만. 갈래째와 그 갈래의 낱개가 같이 있으면 낱개를 뺀다(가게 안에서 고를 때 같은 것이 두 번 나오지 않게)
  const ids = []; for (const k of raw) { const p = CAN.has('group') ? pickOf(k) : null; if (p) { if (canG(p.k) && !ids.includes(k)) ids.push(k); continue; } const id = itemId(k); if (id && can(id) && !ids.includes(id)) ids.push(id); }
  const inG = new Set(ids.filter((k) => k.startsWith('g:')).flatMap((k) => pickOf(k).ids));
  const memItem = mem && itemId(mem.item) && can(itemId(mem.item)) ? itemId(mem.item) : '';
  const list = (ids.length ? ids.filter((k) => k.startsWith('g:') || !inG.has(k)) : [memItem || 'milk_white']).slice(0, MAX_LIST), grp = list.length === 1 && list[0].startsWith('g:') ? list[0] : '';
  const shop = cleanShop(q.has('shop') ? q.get('shop') : mem && mem.shop) || SHOP;
  const guests = guestsOf(q.get('guests')) ?? guestsOf(mem && mem.guests) ?? 1;
  const ease = q.get('ease') === 'one' ? 'one' : '', level = q.get('level') === '3' ? '3' : '';
  const guide = {}; for (const k of Object.keys(GUIDE_OK)) { const v = q.get(k) ?? (mem && mem[k] != null ? String(mem[k]) : null); guide[k] = GUIDE_OK[k].includes(v) ? v : GUIDE_BASE[k]; }
  const pick = grp || (CAN.has('pick') && q.get('pick') === 'child') ? 'child' : 'adult', of = OF.includes(+q.get('of')) ? +q.get('of') : 3;
  const cand = [...new Set((q.get('cand') || '').split(',').map((k) => itemId(k.trim())).filter((id) => id && can(id)))].slice(0, 4);
  return { list, shop, guests, ease, level: ease ? '' : level, guide, pick, of, cand: grp || pick !== 'child' ? [] : cand.filter((id) => !inG.has(id)) };
}
export const isGroup = (s) => !!(s.list && s.list.length === 1 && s.list[0].startsWith('g:'));      // 갈래 하나만 넣었다(가게 안에서 고르는 것이 그 판의 전부)
export const isG = (k) => typeof k === 'string' && k.startsWith('g:');
// 시작에서 아이가 고를 후보들(설계 5.1): 어른이 넣은 것(둘 넘게)이 있으면 그것, 없으면 살 것과 같은 갈래에서 스스로 채운다(모자라면 표의 다음 것들로)
export function candsOf(s, can = (id) => !!itemId(id)) {
  if (s.cand && s.cand.length >= 2) return s.cand.slice(0, 4);
  const base = itemOf((s.cand && s.cand[0]) || s.list[0]) || ITEMS[0], n = OF.includes(s.of) ? s.of : 3, ok = ITEMS.filter((x) => can(x.id) && !x.solo), at = ok.findIndex((x) => x.id === base.id);
  const same = ok.filter((x) => x.g === base.g && x.id !== base.id), rest = [...ok.slice(at + 1), ...ok.slice(0, Math.max(0, at))].filter((x) => x.g !== base.g);
  return [base.id, ...same.map((x) => x.id), ...rest.map((x) => x.id)].slice(0, n);
}
// 시작의 고르기 판들(설계 5.1: 목록이 둘 · 셋이면 한 칸씩 차례로 고른다. 앞에서 고른 것은 다음 판에서 빠진다).
//   slots: 목록에서 아이가 시작에서 고를 칸(갈래째 칸은 가게 안에서 고르므로 뺀다) · next(i, took): 그 칸의 후보들
//   어른이 후보를 넣었으면(cand) 그것이 모든 판의 후보다(고른 것은 빠진다). 비웠으면 칸마다 그 물건과 같은 갈래에서 스스로 채운다
export function boardsOf(s, can = (id) => !!itemId(id)) {
  const slots = s.pick === 'child' ? s.list.map((k, i) => (isG(k) ? -1 : i)).filter((i) => i >= 0) : [], n = OF.includes(s.of) ? s.of : 3;
  const pool = s.cand && s.cand.length >= 2 ? s.cand.slice(0, 4) : null, fixed = new Set(s.list.filter(isG).flatMap((k) => pickOf(k).ids));
  function next(i, took = []) {
    const out = (id) => took.includes(id) || fixed.has(id);
    if (pool) return pool.filter((id) => !out(id));
    const later = s.list.filter((k, j) => j !== i && !isG(k) && slots.includes(j) && j > i);      // 뒤 칸의 물건은 그 칸에서 나온다(같은 갈래가 아닐 때)
    const base = itemOf(s.list[i]), all = candsOf({ list: [s.list[i]], of: 4, cand: [] }, (id) => can(id) && !out(id) && (!later.includes(id) || itemOf(id).g === base.g));
    const c = all.filter((id) => !out(id)).slice(0, n); return c;
  }
  return { slots, next };
}
// 맞춘 값을 주소의 값들로. 처음 값과 같은 것은 적지 않는다(주소가 짧게)
export function setupParams(s) {
  const p = new URLSearchParams(), grp = isGroup(s);
  p.set('list', (s.list && s.list.length ? s.list : ['milk_white']).slice(0, MAX_LIST).join(','));
  if (CAN.has('pick') && s.pick === 'child') { p.set('pick', 'child'); if (!grp) { if (s.cand && s.cand.length >= 2) p.set('cand', s.cand.slice(0, 4).join(',')); else if (OF.includes(s.of) && s.of !== 3) p.set('of', String(s.of)); } }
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
  { k: 'pick1', name: '골라서 하나', set: { list: ['g:drink'], pick: 'child' }, needs: ['group'] },      // 설계는 「우유 가운데 하나」. 우유는 한 화면에 둘만 나란히 보여(도구의 검사), 넷이 나란한 마실 것으로 했다
  { k: 'three', name: '심부름 셋', set: { list: ['milk_white', 'bag_shrimp', 'tissue'], bag: 1 }, needs: ['many'] },      // 봉투 묻기는 그 관문(bag)이 오면 같이 켜진다
  { k: 'cash', name: '돈 내고 사기', set: { list: ['milk_white'], pick: 'child', of: 3, pay: 'cash2', price: 1 }, needs: ['pick', 'pay', 'price'] },
  { k: 'snack1', name: '과자 하나', set: { list: ['bag_shrimp'] }, needs: [], fill: true },
  { k: 'ramen1', name: '라면 하나', set: { list: ['cup_mild'] }, needs: [], fill: true },
  { k: 'tissue1', name: '휴지 하나', set: { list: ['tissue'] }, needs: [], fill: true },
];
export function bundlesNow(can = () => true, canG = () => true) {
  const ok = BUNDLES.filter((b) => b.needs.every((n) => CAN.has(n)) && b.set.list.every((id) => (id.startsWith('g:') ? canG(id.slice(2)) : can(id))));
  return [...ok.filter((b) => !b.fill), ...ok.filter((b) => b.fill)].slice(0, 4);
}
// 묶음의 값(나머지는 처음 값)
export const bundleSetup = (b, keep = {}) => ({ list: b.set.list.slice(), shop: keep.shop || SHOP, guests: keep.guests ?? 1, ease: b.set.ease || '', level: '', guide: { ...GUIDE_BASE, ...(keep.guide || {}) }, pick: b.set.pick || 'adult', of: b.set.of || 3, cand: [] });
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

export { ITEMS, GROUPS, PICKS, pickOf, itemOf, itemId };
