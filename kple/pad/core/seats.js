/* 모둠 놀이판 자리 — 자리 넷(나란히 · 마주 보기 · 둘러앉기 · 각자 한 대) · 구역 나누기 · 손가락마다 구역 매기기.
 * 손가락은 처음 닿은 구역의 것이고, 뗄 때까지 다른 구역의 것을 움직이지 못한다(설계 5장). 놀이는 on({ down, move, up }) 으로 손가락을 받는다.
 *   const seats = createSeats('side');  seats.on({ down(f){ f.zone … }, move(f){}, up(f){} });
 *   f = { id, zone(처음 닿은 구역 · 안 바뀜), x, y, x0, y0, t0, vy(아래로 px/초), el(처음 닿은 요소) }
 * 구역은 화면 몫(0~1)으로 적는다. rot = 그 구역의 띠를 돌릴 각(마주 보기의 먼 쪽 180). */
export const KINDS = {
  side:  { name: '나란히',    zones: [{ x: 0, y: 0, w: .5, h: 1, rot: 0 }, { x: .5, y: 0, w: .5, h: 1, rot: 0 }] },
  face:  { name: '마주 보기', zones: [{ x: 0, y: .5, w: 1, h: .5, rot: 0 }, { x: 0, y: 0, w: 1, h: .5, rot: 180 }] },
  round: { name: '둘러앉기',  zones: [{ x: 0, y: .5, w: .5, h: .5, rot: 0 }, { x: .5, y: .5, w: .5, h: .5, rot: 0 }, { x: .5, y: 0, w: .5, h: .5, rot: 180 }, { x: 0, y: 0, w: .5, h: .5, rot: 180 }] },
  own:   { name: '각자 한 대', zones: [{ x: 0, y: 0, w: 1, h: 1, rot: 0 }] } };
export function createSeats(kind = 'side', { target = window } = {}){
  const K = KINDS[kind] || KINDS.side, fingers = new Map(), subs = [];
  const zoneAt = (x, y) => { const fx = x / innerWidth, fy = y / innerHeight; for (let i = 0; i < K.zones.length; i++) { const z = K.zones[i]; if (fx >= z.x && fx < z.x + z.w && fy >= z.y && fy < z.y + z.h) return i; } return fx < 0 || fy < 0 ? -1 : K.zones.length - 1; };
  const rectOf = i => { const z = K.zones[i]; return { left: z.x * innerWidth, top: z.y * innerHeight, width: z.w * innerWidth, height: z.h * innerHeight, rot: z.rot }; };
  const fire = (k, f, e) => { for (const s of subs) if (s[k]) s[k](f, e); };
  function down(e){ if (fingers.has(e.pointerId)) return; const f = { id: e.pointerId, zone: zoneAt(e.clientX, e.clientY), x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), t: performance.now(), vy: 0, el: e.target, stamp: e.timeStamp }; fingers.set(e.pointerId, f); fire('down', f, e); }
  function move(e){ const f = fingers.get(e.pointerId); if (!f) return; const now = performance.now(), dt = Math.max(1, now - f.t); f.vy = f.vy * .5 + ((e.clientY - f.y) / dt * 1000) * .5; f.x = e.clientX; f.y = e.clientY; f.t = now; fire('move', f, e); }
  function up(e){ const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); f.x = e.clientX; f.y = e.clientY; fire('up', f, e); }
  target.addEventListener('pointerdown', down, true); target.addEventListener('pointermove', move, true); target.addEventListener('pointerup', up, true); target.addEventListener('pointercancel', up, true);
  const api = { kind, name: K.name, count: K.zones.length, zones: K.zones, zoneAt, rectOf, fingers, on: s => { subs.push(s); return api; },
    /** 요소 el 이 구역 zone 의 것인가(가운데 점으로 본다) */ owns: (zone, el) => { const r = el.getBoundingClientRect(); return zoneAt(r.left + r.width / 2, r.top + r.height / 2) === zone; },
    /** 그 구역에 지금 닿아 있는 손가락 수 */ held: zone => { let n = 0; for (const f of fingers.values()) if (f.zone === zone) n++; return n; } };
  window.__padSeats = api; return api; }
