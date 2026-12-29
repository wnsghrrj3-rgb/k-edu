// 우리 집 목소리(83번 10절): 엄마 아빠가 녹음한 줄. 이 기기의 IndexedDB 에만 남고, 저장에 동의한 기기에서만 쓴다.
import * as V from './voice.js?v=75';
import { tidy } from './mic.js?v=75';
const DB = 'kedu.kids.house.voice', KEYS = new Set(), BUF = new Map(); let db = null;
const wait = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }), box = (m) => db.transaction('clips', m).objectStore('clips');
export const keyOf = (spec) => { const p = V.parts(spec)[0]; return p.role + '|' + p.text; }, has = (spec) => KEYS.has(keyOf(spec)), count = () => KEYS.size;
export async function open() {
  if (db) return true; try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('clips'); db = await wait(r); (await wait(box('readonly').getAllKeys())).forEach((k) => KEYS.add(k)); } catch (e) { db = null; return false; }
  V.setOwn((k) => { if (!KEYS.has(k)) return null; if (!BUF.has(k)) BUF.set(k, wait(box('readonly').get(k)).then((x) => x && tidy(x.data)).catch(() => null)); return BUF.get(k); }); return true;
}
// 소리가 하나도 없는 녹음은 남기지 않는다(거짓을 돌려준다)
export async function put(spec, blob) { const k = keyOf(spec), data = await blob.arrayBuffer(), b = await tidy(data); if (!b) return false; await wait(box('readwrite').put({ data, type: blob.type }, k)); KEYS.add(k); BUF.set(k, Promise.resolve(b)); return true; }
export async function clear() { if (!db && !(await open())) return; await wait(box('readwrite').clear()); KEYS.clear(); BUF.clear(); }
