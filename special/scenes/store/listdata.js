// 그림 목록(list/)과 진짜 가게로 한 장(real/)이 같이 쓰는 것: 주소의 맞춘 값을 읽어 「살 것의 칸들」로 내놓는다. 맞추기 한 장 · 장면과 같은 그림이다.
// 내가 넣은 것은 이 기기에 있는 사진을 그대로 쓴다(밖으로 보내지 않는다). 다른 기기에서 열면 그 칸은 빠진다.
import { readSetup, setupParams, carry, boardsOf, isG, pickOf, itemOf } from './setup.js?v=7';
import { addOwn } from './items.js?v=3';
import { ownAll } from '../../js/ownitems.js?v=1';

// base: 장면 폴더(scenes/store/)까지의 길. 돌려주는 것: { S 맞춘 값, shop, rows: [{ k, name, img, ask, pick: [{ name, img }] }], query 같은 값의 주소 꼬리 }
export async function loadList(q, base = '../') {
  const [SPOTS, GJ, CELL] = await Promise.all([fetch(base + 'assets/items.json?v=3').then((r) => r.json()).catch(() => ({})), fetch(base + 'assets/groups.json?v=1').then((r) => r.json()).catch(() => ({})), fetch(base + 'assets/own.json?v=1').then((r) => (r.ok ? r.json() : null)).catch(() => null)]);
  const OWNPIC = {}; if (CELL) for (const o of await ownAll()) { addOwn(o); OWNPIC[o.id] = URL.createObjectURL(o.blob); SPOTS[o.id] = { ...CELL }; }
  const can = (id) => !!SPOTS[id], S = readSetup(q, {}, can, (k) => !!GJ[k]), B = boardsOf(S, can);
  const pic = (id) => OWNPIC[id] || `${base}img/items/${id}.jpg`, one = (id) => ({ name: itemOf(id).w, img: pic(id) }), COUNT = ['', '', '둘', '셋', '넷'];
  const rows = S.list.map((k, i) => {
    if (isG(k)) { const p = pickOf(k); return { k, name: `${p.w} 가운데 하나`, img: `${base}img/groups/${k.slice(2)}.jpg`, wide: true, ask: `${p.w} 어디 있어요?`, pick: [] }; }
    if (B.slots.includes(i)) { const c = B.next(i, []); if (c.length > 1) return { k, name: `${COUNT[c.length]} 가운데 하나`, img: '', ask: '○○ 어디 있어요?', pick: c.map(one) }; }      // 아이가 시작에서 고르는 칸: 고를 것들을 나란히
    return { k, ...one(k), ask: `${itemOf(k).w} 어디 있어요?`, pick: [] }; });
  const p = carry(q, setupParams(S));
  const gone = [...new Set(String(q.get('list') || q.get('item') || '').split(','))].filter((k) => /^my[a-z0-9]{5}$/.test(k) && !can(k)).length;      // 다른 기기에서 넣은 물건: 이 기기에는 사진이 없어 그 칸이 빠진다(어른에게 한 줄로 알린다)
  return { S, shop: S.shop, rows, gone, query: p.toString(), names: rows.map((r) => r.name) };
}
