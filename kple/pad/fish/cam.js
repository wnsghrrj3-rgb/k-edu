/* 통통 물고기 카메라판(?input=cam) — 전자칠판 앞에 둘이 서서 손목으로 물고기를 친다(설계 「카메라판」).
 * 통은 화면 위쪽 두 줄(손을 들어야 닿는다). 손목이 물고기가 솟은 통 자리에 들어가거나, 그 자리에서 휙 움직이면 잡힌다 — 가만히 대고만 있으면 안 잡힌다(틀린 물고기가 손 밑에서 솟아도 탈이 없게).
 * 왼쪽에 선 사람의 손목은 왼편 통만 친다(남의 통은 아예 견주지 않는다). 머무는 시간은 30% 길다(T.CAM_STAY). 주먹 인식에 기대지 않는다. 영상은 기기 밖으로 나가지 않는다.
 * 케이모션 엔진(/kmotion/kmotion.js)은 고치지 않고 불러다 쓴다. ?mouse=1 = 가짜 몸 둘(Z · X 로 손을 뻗는다 — 도구 cam.mjs). */
import { createCamSeat, CAM } from '../core/camseat.js';
const DUO = .22, REACH = 147;   // 엔진의 가짜 몸 둘이 벌어지는 몫 · 뻗는 손목이 통 두 줄을 지날 때 몸 가운데에서 떨어진 거리(도구가 짚을 자리를 셈할 때만 쓴다)
const SWAT = .05;               // 손 밑에서 솟은 물고기는 손목이 화면 높이의 이만큼 움직여야 잡힌다
export async function createFishCam({ V, G, feel, sound, tap, upFish }){
  if (!window.KMotion) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = '/kmotion/kmotion.js'; s.onload = res; s.onerror = () => rej(new Error('kmotion.js 를 못 불러옴')); document.head.appendChild(s); });
  const cam = await createCamSeat({});
  const fx = document.createElement('canvas'); fx.id = 'pad-wrists'; fx.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:18;pointer-events:none'; document.body.appendChild(fx); const g = fx.getContext('2d');
  const fit = () => { fx.width = innerWidth; fx.height = innerHeight; }; fit(); addEventListener('resize', fit);
  const col = i => getComputedStyle(document.documentElement).getPropertyValue(i ? '--right' : '--left').trim() || '#fff';
  const W2 = [0, 1].map(() => [0, 1].map(() => ({ slot: -1, key: null, ax: 0, ay: 0, done: null, flash: 0 }))), recent = []; let taps = 0, turn = 0;
  /** 손목 아래의 통 자리(자기 편 것만) */
  const slotAt = (side, x, y) => { for (const v of V[side]) { const r = v.rect; if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return v.slot; } return -1; };
  function hit(i, st, slot, key){ st.done = key; const r = tap(i, slot); if (r && r.ok != null) { taps++; st.flash = .25; recent.push({ t: performance.now(), person: i, side: i, wrong: false }); } }
  function tick(dt){ const W = innerWidth, Hh = innerHeight, s = G.s;
    for (let i = 0; i < 2; i++) { const p = cam.people[i]; for (let wi = 0; wi < 2; wi++) { const st = W2[i][wi], w = p && p.wrists[wi]; st.flash = Math.max(0, st.flash - dt);
        if (!G.playing || !s || G.auto[i] || !w || !w.ok) { st.slot = -1; st.key = null; continue; }
        const x = w.x * W, y = w.y * Hh, slot = slotAt(i, x, y), f = slot < 0 ? null : upFish(s, i).find(q => q.slot === slot), key = f ? s.wave : null;
        if (slot !== st.slot) { st.slot = slot; st.key = key; st.ax = x; st.ay = y; if (f && st.done !== key) hit(i, st, slot, key); else if (slot >= 0 && !f) tap(i, slot); continue; }   // 들어감: 물고기가 있으면 친다(물보라 통이면 통이 「아직」 하고 답한다)
        if (key !== st.key) { st.key = key; st.ax = x; st.ay = y; continue; }                 // 손 밑에서 새로 솟음: 지금 자리를 기준으로
        if (f && st.done !== key && Math.hypot(x - st.ax, y - st.ay) > SWAT * Hh) hit(i, st, slot, key); } }
    // 손목 표시(효과) — 편 빛깔 동그라미. 막 쳤으면 고리가 하나 더
    g.clearRect(0, 0, fx.width, fx.height); if (!G.playing) return; const u = Math.min(W, Hh) / 100;
    for (let i = 0; i < 2; i++) { const p = cam.people[i]; if (!p || G.auto[i]) continue; for (let wi = 0; wi < 2; wi++) { const w = p.wrists[wi]; if (!w.ok) continue; const x = w.x * W, y = w.y * Hh, on = W2[i][wi].flash > 0; g.globalAlpha = .9; g.fillStyle = col(i); g.strokeStyle = '#fff'; g.lineWidth = u * .7; g.beginPath(); g.arc(x, y, u * (on ? 3.4 : 2.6), 0, 6.3); g.fill(); g.stroke(); if (on) { g.globalAlpha = .7; g.lineWidth = u * .5; g.beginPath(); g.arc(x, y, u * 5, 0, 6.3); g.stroke(); } } } g.globalAlpha = 1; }
  // ── 도구(cam.mjs)가 읽는 것: 가짜 몸(마우스)을 어디에 두고 어느 손을 뻗으면 맞는 물고기를 지나는가
  const rect = () => cam.wrap.querySelector('canvas').getBoundingClientRect();
  const mouseFor = (i, tx, off) => { const cx = tx * CAM.W - off - (i ? 1 : -1) * CAM.W * DUO; return CAM.W / 2 + (cx - CAM.W / 2) / .35; };
  function plan(){ const s = G.s; if (!G.playing || !s || !s.wave || s.wave.until - s.t < .7) return null; const r = rect();
    for (let n = 0; n < 2; n++) { const i = (turn + n) % 2; if (G.auto[i]) continue; const ups = upFish(s, i);
      for (const f of ups) { if (!f.match) continue; const mate = (f.slot + 3) % 6; if (ups.some(q => q.slot === mate && !q.match)) continue;   // 뻗는 손목은 같은 줄의 위아래 통을 다 지난다 — 그 통에 틀린 물고기가 있으면 고르지 않는다
        const b = V[i][f.slot].rect, tx = b.cx / innerWidth; for (const [key, off] of [['z', -REACH], ['x', REACH]]) { const mx = mouseFor(i, tx, off); if (mx >= 4 && mx <= CAM.W - 4) { turn = i + 1; return { x: r.left + mx / CAM.W * r.width, y: r.top + r.height / 2, key, side: i }; } } } } return null; }
  /** 왼쪽 사람의 오른손을 오른편 통 쪽으로 가장 멀리 뻗게 하는 자리 — 남의 통을 치는지 본다 */
  function cross(){ const b = V[1][1].rect; if (!b) return null; const r = rect(), mx = Math.max(4, Math.min(CAM.W - 4, mouseFor(0, b.cx / innerWidth, REACH))); return { x: r.left + mx / CAM.W * r.width, y: r.top + r.height / 2, key: 'x' }; }
  const heldNow = () => { const now = performance.now(); return recent.filter(h => now - h.t < 1500); };
  return { cam, seat: cam.seat, tick, plan, cross, held: heldNow, taps: () => taps };
}
