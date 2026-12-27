// 내가 넣은 것(골라 사기 설계 10.1): 어른이 직접 넣은 물건. 이름 · 사진 · 값 · 모양, 세 가지까지.
// 사진은 긴 쪽 512픽셀로 줄여 **이 기기 안에만** 둔다(IndexedDB `kedu-sp-items`). 서버로 보내지 않고, 주소에도 담기지 않는다(주소에는 `my…` 열쇠만).
// 이 파일은 네트워크를 쓰지 않는다. fetch · XMLHttpRequest · 보내는 주소가 하나도 없다.
export const OWN_MAX = 3, OWN_PX = 512, OWN_NAME = 8, OWN_PRICE = [100, 9000];
const DB = 'kedu-sp-items', STORE = 'items';

const open = () => new Promise((ok, no) => {
  let rq; try { rq = indexedDB.open(DB, 1); } catch (e) { no(e); return; }
  rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains(STORE)) rq.result.createObjectStore(STORE, { keyPath: 'id' }); };
  rq.onsuccess = () => ok(rq.result); rq.onerror = () => no(rq.error); rq.onblocked = () => no(new Error('blocked'));
});
const tx = async (mode, fn) => { const db = await open(); try { return await new Promise((ok, no) => { const t = db.transaction(STORE, mode), st = t.objectStore(STORE); let out; const r = fn(st); if (r) r.onsuccess = () => { out = r.result; }; t.oncomplete = () => ok(out); t.onerror = () => no(t.error); t.onabort = () => no(t.error || new Error('abort')); }); } finally { db.close(); } };

const cleanName = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>,]/g, '').replace(/\s+/g, ' ').trim().slice(0, OWN_NAME);
const cleanPrice = (v) => { const n = Math.round(Number(v) / 100) * 100; return Number.isFinite(n) ? Math.max(OWN_PRICE[0], Math.min(OWN_PRICE[1], n)) : 1000; };
const SHAPES = ['pack', 'bottle', 'can', 'bag', 'box', 'cup', 'tri', 'etc'];
const good = (x) => x && typeof x.id === 'string' && /^my[a-z0-9]{3,8}$/.test(x.id) && typeof x.w === 'string' && x.w && x.blob instanceof Blob;

// 기기에 있는 것 모두(넣은 차례대로). 못 읽는 기기에서는 빈 목록
export async function ownAll() { try { const a = await tx('readonly', (st) => st.getAll()); return (a || []).filter(good).sort((p, q) => (p.at || 0) - (q.at || 0)).slice(0, OWN_MAX).map((x) => ({ id: x.id, w: cleanName(x.w) || '물건', price: cleanPrice(x.price), shape: SHAPES.includes(x.shape) ? x.shape : 'etc', blob: x.blob, at: x.at || 0 })); } catch (_) { return []; } }

// 사진을 긴 쪽 512픽셀로 줄인다. 사진이 아니거나 열 수 없으면 'bad' 로 던진다. 아주 큰 사진도 줄여서 받는다(기기가 못 여는 크기면 'bad')
export async function shrink(file, px = OWN_PX) {
  if (!file || (file.type && !/^image\//.test(file.type)) || !file.size) throw new Error('bad');
  let src = null, w = 0, h = 0, url = '';
  try { src = await createImageBitmap(file); w = src.width; h = src.height; } catch (_) { src = null; }
  if (!src) { url = URL.createObjectURL(file); try { src = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('bad')); im.src = url; }); w = src.naturalWidth; h = src.naturalHeight; } catch (_) { URL.revokeObjectURL(url); throw new Error('bad'); } }
  if (!w || !h) { if (url) URL.revokeObjectURL(url); throw new Error('bad'); }
  const k = Math.min(1, px / Math.max(w, h)), cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
  const cv = Object.assign(document.createElement('canvas'), { width: cw, height: ch }), g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); g.imageSmoothingQuality = 'high';
  try { g.drawImage(src, 0, 0, cw, ch); } catch (_) { throw new Error('bad'); } finally { if (src.close) src.close(); if (url) URL.revokeObjectURL(url); }
  const blob = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.86));
  if (!blob) throw new Error('bad');
  return blob;
}

// 넣는다. 돌려주는 것: { ok: true, item } 또는 { ok: false, why }  why: 'name' 이름 없음 · 'bad' 사진을 열 수 없음 · 'count' 셋이 찼음 · 'full' 기기에 자리가 없음 · 'store' 이 기기에는 적을 수 없음
export async function ownAdd({ w, price, shape, file }) {
  const name = cleanName(w); if (!name) return { ok: false, why: 'name' };
  let blob; try { blob = await shrink(file); } catch (_) { return { ok: false, why: 'bad' }; }
  let have; try { have = await tx('readonly', (st) => st.getAll()); } catch (_) { return { ok: false, why: 'store' }; }
  if ((have || []).filter(good).length >= OWN_MAX) return { ok: false, why: 'count' };
  const item = { id: 'my' + Math.random().toString(36).slice(2, 7).padEnd(5, '0'), w: name, price: cleanPrice(price), shape: SHAPES.includes(shape) ? shape : 'etc', blob, at: Date.now() };
  try { await tx('readwrite', (st) => st.put(item)); } catch (e) { return { ok: false, why: e && /quota/i.test(String(e.name) + String(e.message)) ? 'full' : 'store' }; }
  return { ok: true, item };
}
export async function ownDrop(id) { try { await tx('readwrite', (st) => st.delete(id)); return true; } catch (_) { return false; } }
export const OWN_WHY = { name: '이름을 적어 주세요', bad: '사진을 열 수 없어요. 다른 사진으로 해 주세요', count: '세 가지까지 넣을 수 있어요. 하나를 지우고 넣어 주세요', full: '이 기기에 자리가 모자라요. 사진을 저장할 수 없어요', store: '이 기기에는 사진을 둘 수 없어요(저장이 막혀 있어요)' };
