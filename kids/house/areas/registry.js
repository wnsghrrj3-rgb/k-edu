// 영역의 명함 모음(약속 93번 4절). 여섯 영역의 areas/<id>/manifest.json 을 읽는다.
//   manifest(id)   그 영역의 명함. 없거나(404) 아직 덜 쓴 것이면 null. 오류를 내지 않는다
//   registry()     여섯 영역을 지도의 차례로: [{ id, name, state: '있음' | '아직 없음', manifest }]
//   MAP            지도에서 옮긴 값(map.json): stages · areas
const BASE = new URL('./', import.meta.url).href, KEEP = new Map();
export const MAP = await fetch(BASE + 'map.json', { cache: 'no-cache' }).then((r) => r.json());
export const dirOf = (id) => BASE + id + '/';
export const readJson = (url) => fetch(url, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
export function manifest(id) {
  if (!KEEP.has(id)) KEEP.set(id, readJson(dirOf(id) + 'manifest.json').then((m) => (m && m.id === id && m.stages ? m : null)));
  return KEEP.get(id);
}
// 그 단계가 아직 안 만들어졌으면 실제로 노는 단계: 열린 것 가운데 가장 가까운 아래(없으면 가장 낮은 것). 영역의 문들이 하는 것과 같다. 아이의 단계 기억은 그대로 둔다. 열린 단계가 없으면 0
export const openStage = (m, n) => { const L = m ? Object.keys(m.stages).map(Number).filter((k) => m.stages[k].ready).sort((a, b) => a - b) : []; return L.filter((k) => k <= n).at(-1) || L[0] || 0; };
export const registry = () => Promise.all(MAP.areas.map(async ({ id, name }) => { const m = await manifest(id); return { id, name, state: m ? '있음' : '아직 없음', manifest: m }; }));
