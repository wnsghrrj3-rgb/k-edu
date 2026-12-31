// 오늘 할 것 셋을 고른다(설계 96번 2절 · 지도 6절). 우리말 · 영어 · 수가 자연 · 생활 · 노래보다 두 배 자주 나오는 아홉 자리의 차례를 돌리고, 어디까지 왔는지를 st.turn 에 적는다.
//   three(st)     약속 → [{ area, cell, n 단계, head, adult }] 셋. 뽑을 칸이 하나도 없으면 [] (옛 길로 돈다)
//   fix(d, st)    아직 안 한 자리 가운데 단계가 바뀐 것은 새 단계의 칸으로 바꾼다
// 명함이 없는 영역은 건너뛴다. 같은 영역이 잇달아 나오지 않게 하되, 영역이 하나뿐이면 그 영역의 다음 칸으로 셋을 채운다
import * as S from '../store.js?v=75';
import { area } from '../areas/api.js?v=75';
import { manifest, openStage } from '../areas/registry.js?v=75';
export const ROUND = ['ko', 'sci', 'num', 'en', 'life', 'ko', 'num', 'art', 'en'];
const WRITE = ['ko', 'en', 'num'], writes = (c) => (c.methods || []).includes('trace');      // 노래와 그리기의 따라 긋기는 쓰기가 아니다
async function one(id, taken) {
  const m = await manifest(id), n = openStage(m, S.areaStage(id)); if (!n) return null;
  if (!m.stages[n]) return null; const D = S.areaDone(id), free = (L) => { const F = L.filter((c) => !D[c.id] && !taken.includes(c.id)); return [...F.filter((c) => !c.side), ...F.filter((c) => c.side)]; };
  const F = free(await area.cells(id, n)); let c = F[0], k = n; if (!c) return null;
  // 「쓰기만 한 단계 쉽게」: 쓰는 칸 차례이면 한 단계 아래의 쓰는 칸으로, 아래에 쓰는 칸이 없으면(영어 · 수) 쓰지 않는 다음 칸을 먼저
  if (S.get().writeLow && WRITE.includes(id) && writes(c)) { const e = m.stages[n - 1] && m.stages[n - 1].ready ? free(await area.cells(id, n - 1)).find(writes) : null; if (e) { c = e; k = n - 1; } else c = F.find((x) => !writes(x)) || c; }
  return { area: id, cell: c.id, n: k, of: n, head: c.head || '', adult: c.adult || '' };
}
export async function three(st = S.get()) {
  const out = [], taken = [], at = st.turn || 0; let i = 0;
  for (const again of [false, true]) for (let k = 0; k < ROUND.length * 2 && out.length < 3; k++) { const id = ROUND[(at + (i++)) % ROUND.length]; if (!again && (out.at(-1) || {}).area === id) continue; const x = await one(id, taken); if (x) { out.push(x); taken.push(x.cell); } }
  if (out.length) st.turn = (at + i) % ROUND.length; return out;
}
export async function fix(d) { const taken = d.areas.map((x) => x.cell); for (const [i, x] of d.areas.entries()) { if (S.slotDone(x)) continue; const now = openStage(await manifest(x.area), S.areaStage(x.area)); if (now && now !== x.of) { const y = await one(x.area, taken); if (y) d.areas[i] = y; } } S.save(); }
