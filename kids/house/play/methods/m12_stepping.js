// 12 징검다리 — 자리마다 돌 둘에서 셋. 맞는 돌을 누르면 조림이가 폴짝 건넌다.
// 판: { path: [{ opts: [얼굴…], ans, say(이 돌에서 들리는 말), ok(맞았을 때 말) }…], names: { 얼굴: 말 }, why, done }
import { J, F, named, card, move, guide, leave, lay, sfx, DOG, Z, UI, Place } from './kit.js?v=75';
const LOOK = { door: 'stair', yard: 'flat', walk: 'zebra', park: 'pond', room: 'flat', living: 'flat', market: 'flat', kitchen: 'flat', bath: 'pond', bakery: 'flat' };
async function hop(x, y, t) { const x0 = J.dog.x, y0 = J.dog.y; await J.want(['jump'], t); J.dog.flip = 1; J.setSprite('jump', .06, .12); await J.tween(.5, (p) => { J.dog.x = x0 + (x - x0) * p; J.dog.y = y0 + (y - y0) * p; J.dog.hop = 4 * 70 * p * (1 - p); }, t); J.dog.hop = 0; J.setSprite('sit0', .08, -.14); await J.wait(.16, t); }
// 조림이는 늘 왼쪽에 있고, 한 칸 건널 때마다 돌들이 왼쪽으로 흘러온다. 그래서 다음에 고를 돌은 언제나 같은 자리에 있고 조림이가 가리지 않는다
export async function run(c, r) {
  const { t } = c, L = r.path.length, look = LOOK[Place.cur] || 'flat', W = 150, H = 122, GAP = 226, FIRST = Z.side[0] + 14 + W / 2, STEP = Z.side[3] - 46 - H / 2, HOME = [DOG.left[0], STEP + 4]; await J.place(...HOME, t);
  const at0 = (i) => FIRST + i * GAP, seen = (i) => at0(i) + W / 2 <= Z.side[1] + 6;
  const cols = r.path.map((p, i) => lay([at0(i) - W / 2, at0(i) + W / 2, 190, Z.side[3] - 46], p.opts.length, { w: W, h: H, per: 1, gy: p.opts.length > 2 ? 40 : 70, v: 1 }).map((q, k) => { const e = card(p.opts[k], q.x, q.y, { w: W, h: H, cls: 'stone s-' + look }); if (i) e.classList.add('later'); if (!seen(i)) e.classList.add('off'); return named(e, r.names && r.names[p.opts[k]], r); }));
  await c.ask();
  for (let i = 0; i < L; i++) {
    const p = r.path[i], C = cols[i]; C.forEach((e) => e.classList.remove('later', 'off')); const right = C[p.ans]; if (p.say) { if (i || p.say !== r.say) { if (!i) await c.heard(); c.line = p.say; c.html = p.g || F.V.plain(p.say); guide(c.html); await c.tell(p.say); } else { c.line = p.say; c.html = p.g || c.html; } }
    for (;;) {
      const e = await c.pick(C, right, { pause: .1 }); if (e === right) break; e.classList.add('sink'); sfx('splash'); for (let k = 0; k < 4; k++) J.fx('drop', e._x + (k - 1.5) * 24, e._y - 20); const nm = r.names && r.names[p.opts[C.indexOf(e)]]; await c.wrong({ say: nm || r.why || UI.stepNo, html: nm ? UI.thatIs(F.V.plain(nm)) : null }); e.classList.remove('sink'); e.classList.add('dim'); c.again();
    }
    right.style.zIndex = 420; right.classList.add('on'); C.forEach((e) => { if (e !== right) e.classList.add('off'); }); const ok = p.ok || (r.names && r.names[p.opts[p.ans]]); if (ok) guide(F.V.plain(ok)); const said = ok ? c.talk(ok) : null;
    move(right, right._x, STEP); await hop(right._x, STEP + 4, t); sfx('tak'); await said; await J.wait(.15, t);
    // 돌과 조림이가 함께 왼쪽으로 한 칸
    if (i) leave(cols[i - 1]); const dx = right._x - HOME[0], x0 = J.dog.x; move(right, HOME[0], STEP); for (let k = i + 1; k < L; k++) cols[k].forEach((e) => { move(e, at0(k - i - 1), e._y); if (seen(k - i - 1)) e.classList.remove('off'); }); await J.tween(.45, (q) => { J.dog.x = x0 - dx * q; }, t);
  }
  await hop(at0(0), STEP + 4, t); J.dog.rate = 1.6; for (let k = 0; k < 4; k++) { J.dog.flip *= -1; await J.wait(.16, t); } J.dog.flip = 1; const s = r.done || UI.stepEnd; guide(F.V.plain(s)); await c.talk(s, .5); await c.right(); leave(cols.flat());
}
export const lines = (r) => [r.say, r.why || UI.stepNo, r.done || UI.stepEnd, ...r.path.flatMap((p) => [p.say, p.ok]), ...Object.values(r.names || {})];
