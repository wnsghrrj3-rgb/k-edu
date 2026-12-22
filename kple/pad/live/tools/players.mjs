/* 반 전체 한 판 — 놀이 넷을 진짜 화면에서 「마우스 · 터치」로 하는 손(시험용). 놀이의 함수를 부르지 않고 화면을 누르고 끌어서 점수를 낸다.
 *   모양 칠교 · 셈 자리 넣기 = 조각 · 숫자 카드를 끌어다 놓는다(놀이가 내놓은 window.__tangram · __numslot 에서 자리만 읽는다)
 *   자석 핀볼 · 풍선 = ?mouse=1(마우스 = 손). 자석 핀볼은 화면에서 금빛 구멍을 찾아 그 자리에 손을 대고, 풍선은 끈 → 낱개 → 묶음 → 답 풍선 차례로 훑는다.
 * pace = 한 번 끌 때마다 쉬는 시간(ms). 잘하는 아이의 빠르기쯤으로 둔다(칠교 한 조각 1.4초 · 셈 한 문제 3초쯤). */
import { sleep } from '../../tools/lib.mjs';
const mapOf = pg => pg.evaluate(() => { const c = document.getElementById('stage'), r = c.getBoundingClientRect(), k = Math.min(r.width / c.width, r.height / c.height); return { k, x: r.left + (r.width - c.width * k) / 2, y: r.top + (r.height - c.height * k) / 2 }; });
const at = (m, x, y) => [m.x + x * m.k, m.y + y * m.k];
async function dragTo(pg, m, a, b){ await pg.mouse.move(...at(m, a[0], a[1])); await pg.mouse.down(); await pg.mouse.move(...at(m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2), { steps: 3 }); await pg.mouse.move(...at(m, b[0], b[1]), { steps: 4 }); await pg.mouse.up(); }
export const PLAYERS = {
  async tangram(pg, ms, pace = 1400){ const t0 = Date.now(); while (Date.now() - t0 < ms) { const m = await mapOf(pg);
      const job = await pg.evaluate(() => { const S = window.__tangram.S; if (S.state !== 'play') return null; const p = S.pieces.find(p => p.state === 'tray' && Math.hypot(p.x - p.hx, p.y - p.hy) < 3); if (!p) return null; const s = S.slots.find(s => !s.filled && s.sig === p.sig); return s ? { a: [p.x, p.y], b: [s.cx, s.cy] } : null; });
      if (!job) { await sleep(150); continue; } await dragTo(pg, m, job.a, job.b); await sleep(pace); } },
  async numslot(pg, ms, pace = 1500){ const t0 = Date.now(); while (Date.now() - t0 < ms) { const m = await mapOf(pg);
      const job = await pg.evaluate(() => { const N = window.__numslot, S = N.S; if (S.state !== 'play') return null; const q = S.q, out = []; for (const s of S.slots) { if (s.val !== null) continue; const d = s.k === 't' ? (q.ans >= 10 ? q.t : null) : q.o; if (d === null || d === undefined) continue; const c = N.CARDS[d]; out.push({ a: [c.x, c.y], b: [s.cx, s.cy] }); } return out.length ? out : null; });
      if (!job) { await sleep(150); continue; } await sleep(pace); for (const j of job) { await dragTo(pg, m, j.a, j.b); await sleep(pace / 2); } } },
  /* 자석 핀볼(?mouse=1): 금빛 구멍을 그림에서 찾아 그 자리에 손(자석)을 댄다 — 쇠구슬이 끌려와 구멍에 든다. F 키(주먹 = S극)를 눌러 두면 자석구슬도 끌려온다 */
  async magnet(pg, ms){ const t0 = Date.now(); await pg.keyboard.down('f'); let seen = 0; while (Date.now() - t0 < ms) {
      const hole = await pg.evaluate(() => { const c = document.getElementById('stage'), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let sx = 0, sy = 0, n = 0; for (let y = 0; y < c.height; y += 4) for (let x = 0; x < c.width; x += 4) { const i = (y * c.width + x) * 4; if (d[i] > 110 && d[i + 1] > 85 && d[i + 1] < d[i] && d[i + 2] < 105 && d[i] > d[i + 2] * 1.7 && d[i + 1] > d[i] * .7) { sx += x; sy += y; n++; } }
        const cam = document.getElementById('c').getBoundingClientRect(); return n > 12 ? { x: sx / n, y: sy / n, n, cam: [cam.left, cam.top, cam.width, cam.height], W: c.width, H: c.height } : null; });
      if (hole) { seen++; await pg.mouse.move(hole.cam[0] + hole.x / hole.W * hole.cam[2], hole.cam[1] + hole.y / hole.H * hole.cam[3], { steps: 3 }); }   // 마우스 모드의 손은 오른쪽 아래 작은 카메라 칸 위의 마우스다(칸 전체 = 무대 전체)
      await sleep(160); } await pg.keyboard.up('f'); return seen; },
  /* 풍선(?mouse=1): 끈에 0.6초 → 낱개 두 줄 → 풀린 묶음 두 줄 → 답 풍선 셋에 0.6초씩 */
  async balloon(pg, ms){ const t0 = Date.now(), left = () => ms - (Date.now() - t0); const sweep = async (y, x0, x1) => { const m = await mapOf(pg); await pg.mouse.move(...at(m, x0, y)); await pg.mouse.move(...at(m, x1, y), { steps: 14 }); };
    while (left() > 0) { const m = await mapOf(pg); await pg.mouse.move(...at(m, 348, 454), { steps: 2 }); await sleep(620);
      for (const y of [270, 300, 400, 420]) { if (left() <= 0) return; await sweep(y, 730, 1130); }
      for (const y of [150, 350, 170, 330]) { if (left() <= 0) return; await sweep(y, 70, 640); }
      for (const x of [390, 640, 890]) { if (left() <= 0) return; const mm = await mapOf(pg); await pg.mouse.move(...at(mm, x, 590), { steps: 2 }); await sleep(640); } await sleep(700); } } };
/** 방 없이 연 놀이의 시작 단추 */
export const START = { magnet: '#btnStart', tangram: '#bStart', balloon: '#btnStart', numslot: '#bStart' };
/** 놀이 화면에서 지금 점수를 읽는다(화면에 보이는 것 · 놀이가 내놓은 것) */
export const scoreOf = (pg, key) => pg.evaluate(k => k === 'tangram' ? window.__tangram.S.score : k === 'numslot' ? window.__numslot.S.score : +document.getElementById('hScore').textContent, key);
