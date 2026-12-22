// 12 징검다리 — 자리마다 돌 둘에서 셋. 맞는 돌을 누르면 조림이가 폴짝 건넌다.
// 판: { path: [{ opts: [얼굴…], ans, say(이 돌에서 들리는 말), ok(맞았을 때 말) }…], names: { 얼굴: 말 }, why, done }
import { J, F, card, mk, glow, wobble, guide, gone, sfx, UI, Place } from './kit.js?v=1';
const LOOK = { door: 'stair', yard: 'flat', walk: 'zebra', park: 'pond', room: 'flat', living: 'flat', market: 'flat', kitchen: 'flat', bath: 'pond', bakery: 'flat' };
async function hop(x, y, t) { const x0 = J.dog.x, y0 = J.dog.y; await J.want(['jump'], t); J.dog.flip = 1; J.setSprite('jump', .06, .12); await J.tween(.5, (p) => { J.dog.x = x0 + (x - x0) * p; J.dog.y = y0 + (y - y0) * p; J.dog.hop = 4 * 70 * p * (1 - p); }, t); J.dog.hop = 0; J.setSprite('sit0', .08, -.14); await J.wait(.16, t); }
export async function run(c, r) {
  const { t } = c, L = r.path.length, gap = Math.min(214, 900 / L), x0 = 330, look = LOOK[Place.cur] || 'flat'; if (J.dog.x > 160) { J.dog.x = -260; J.dog.y = 610; } await J.place(120, 610, t);
  const cols = r.path.map((p, i) => { const n = p.opts.length, ys = n === 2 ? [444, 600] : n === 3 ? [360, 490, 620] : [540]; return p.opts.map((f, k) => { const e = card(f, x0 + i * gap, ys[k], { w: 134, h: 112, cls: 'stone s-' + look }); if (i) e.classList.add('later'); return e; }); });
  await c.ask();
  for (let i = 0; i < L; i++) {
    const p = r.path[i], C = cols[i]; C.forEach((e) => e.classList.remove('later')); const right = C[p.ans]; if (p.say) { c.line = p.say; c.html = p.g || F.V.plain(p.say); if (i || p.say !== r.say) { guide(c.html); if (c.demo) await c.talk(p.say); else c.say(p.say); } }
    for (;;) {
      const e = await c.pick(C, right, { pause: .1 }); if (e === right) break; e.classList.add('sink'); sfx('splash'); for (let k = 0; k < 4; k++) J.fx('drop', e._x + (k - 1.5) * 24, e._y - 20); const nm = r.names && r.names[p.opts[C.indexOf(e)]]; await c.wrong({ say: nm || r.why || UI.stepNo, html: nm ? UI.thatIs(F.V.plain(nm)) : null }); e.classList.remove('sink'); e.classList.add('dim'); c.again();
    }
    right.style.zIndex = 420; right.classList.add('on'); C.forEach((e) => { if (e !== right) e.classList.add('off'); }); const ok = p.ok || (r.names && r.names[p.opts[p.ans]]); if (ok) c.say(ok); await hop(right._x, Math.max(480, right._y + 8), t); sfx('tak'); await J.wait(ok && c.demo ? .4 : .15, t); void glow;
  }
  await hop(Math.min(1190, x0 + L * gap - 20), 610, t); J.dog.rate = 1.6; for (let k = 0; k < 4; k++) { J.dog.flip *= -1; await J.wait(.16, t); } J.dog.flip = 1; const s = r.done || UI.stepEnd; guide(F.V.plain(s)); await c.talk(s, .5); await c.right(); gone(cols.flat()); void mk; void wobble;
}
export const lines = (r) => [r.say, r.why || UI.stepNo, r.done || UI.stepEnd, ...r.path.flatMap((p) => [p.say, p.ok]), ...Object.values(r.names || {})];
