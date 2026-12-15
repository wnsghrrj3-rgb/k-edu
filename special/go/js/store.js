// 저장(설계 11장). 서버로 가는 것은 없다.
//   남겨요        → 이 폰의 localStorage('go:keep' = '1', 'go:v1' = 차림)
//   남기지 않아요 → 이 창의 sessionStorage 에만(창을 닫으면 사라짐). 처음 값
// 「아파요」에서 짚은 곳은 남겨요일 때 그날만(localStorage 'go:pain'), 남기지 않아요일 때는 이 쪽의 메모리에만.
// 무엇을 몇 번 눌렀는지는 어느 쪽이든 어디에도 적지 않는다.
import { STAGE0, TWO0, SIX0, CONTACT_MSG0 } from './data.js';

const K = 'go:v1', KEEP = 'go:keep', PAIN = 'go:pain';
const ls = (() => { try { return window.localStorage; } catch { return null; } })();
const ss = (() => { try { return window.sessionStorage; } catch { return null; } })();
const fresh = () => ({ stage: STAGE0, two: [...TWO0], six: [...SIX0], care: true, breathText: true, contact: { nick: '', phone: '', msg: CONTACT_MSG0 }, recent: [], photos: [], seen: false });

let keep = ls?.getItem(KEEP) === '1';
let S = load();
let pains = [];
const subs = new Set();

function load() {
  const raw = (keep ? ls : ss)?.getItem(K);
  if (!raw) return fresh();
  try { return { ...fresh(), ...JSON.parse(raw) }; } catch { return fresh(); }
}
function save() {
  const box = keep ? ls : ss;
  try { box?.setItem(K, JSON.stringify(S)); } catch (e) { console.warn('차림을 담지 못함', e.name); }
}

export const store = {
  get: () => S,
  keep: () => keep,
  // quiet = 화면을 다시 그리지 않음(적는 칸에서 쓸 때)
  set(patch, quiet) { S = { ...S, ...patch }; save(); if (!quiet) subs.forEach((f) => f(S)); },
  on(f) { subs.add(f); return () => subs.delete(f); },
  // 남겨요 / 남기지 않아요. 바꾸면 담는 곳을 옮긴다(남기지 않아요로 바꾸면 폰 안의 것은 지운다)
  setKeep(on) {
    on = !!on; if (on === keep) return;
    if (on) { ls?.setItem(KEEP, '1'); keep = true; ss?.removeItem(K); save(); savePain(); }
    else { ls?.removeItem(KEEP); ls?.removeItem(K); ls?.removeItem(PAIN); keep = false; save(); }
    subs.forEach((f) => f(S));
  },
  // 모두 지우기: 이 폰 · 이 창의 길잡이 것 모두. 처음 값으로
  wipe() {
    for (const box of [ls, ss]) { if (!box) continue; for (const k of Object.keys(box)) if (k.startsWith('go:')) box.removeItem(k); }
    keep = false; S = fresh(); pains = []; subs.forEach((f) => f(S));
  },
  // 「아파요」에서 짚은 곳: [{ key, t }] 오늘 것만
  pains() { const today = new Date().toDateString(); return pains.filter((p) => new Date(p.t).toDateString() === today); },
  addPain(key) { pains = [...this.pains(), { key, t: Date.now() }]; savePain(); },
};
function savePain() { if (keep) try { ls?.setItem(PAIN, JSON.stringify(store.pains())); } catch {} }
if (keep) { try { pains = JSON.parse(ls.getItem(PAIN) || '[]'); } catch { pains = []; } pains = store.pains(); savePain(); }
