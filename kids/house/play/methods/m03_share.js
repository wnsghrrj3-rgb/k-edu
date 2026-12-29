// 3 똑같이 나누기 — 접시를 누르면 가운데 물건 하나가 그 접시로 간다. 다 되면 조림이를 누른다.
// 판: { n, plates: 2|3, item, free(마음대로 가르기) }
import { J, F, card, move, glow, wobble, guide, leave, sfx, UI, KNUM, lay as grid, at, dogHit, DOG } from './kit.js?v=74';
export async function run(c, r) {
  const { t } = c, n = r.n, P = r.plates || 2, item = r.item || 'prop.bread.loaf'; await J.place(...DOG.left, t);
  const plates = grid('hold', P, { w: 260, h: 200, gap: P === 2 ? 130 : 30 }).map((p) => { const e = card('prop.plate', p.x, p.y, { w: p.w, h: p.h, cls: 'plate' }); e._it = []; return e; });
  const hit = dogHit(), MID = grid('play', n, { w: 124, gap: 20, v: .5 });
  let mid = MID.map((p) => card(item, p.x, p.y, { w: p.w, cls: 'thing', tag: 'div' })); const all = [...mid];
  const lay = () => plates.forEach((p) => { const k = p._it.length, per = k > 4 ? 3 : 2; p._it.forEach((e, i) => { const row = Math.floor(i / per), inRow = Math.min(per, k - row * per); move(e, p._x + ((i % per) - (inRow - 1) / 2) * 76, p._y - (k > per ? 34 : 8) + row * 62); e.style.zIndex = 820 + i; }); }); lay();
  await c.ask(); const goal = n / P; let turn = 0;
  const okNow = () => (r.free ? plates.every((p) => p._it.length) : plates.every((p) => p._it.length === goal));
  for (;;) {
    let wants; if (mid.length) wants = r.free ? (plates.filter((p) => !p._it.length).length ? plates.filter((p) => !p._it.length) : plates) : plates.filter((p) => p._it.length < goal); else wants = okNow() ? [hit] : plates.filter((p) => p._it.length > (r.free ? 1 : goal));
    if (c.demo && mid.length) wants = [plates[turn++ % P]]; if (!wants.length) wants = plates;
    const e = await c.pick([...plates, hit], wants, { quiet: c.mode === 'together' && mid.length > 0 && mid.length < n - 1, pause: .1 });
    if (e !== hit) { if (mid.length) { const it = mid.shift(); e._it.push(it); lay(); sfx('pop'); await c.tell(KNUM[e._it.length], .45); if (!mid.length && !c.demo) c.later(UI.tapDog); } else if (e._it.length) { const it = e._it.pop(); mid.push(it); move(it, ...at('play')); lay(); guide(UI.shareMove); c.say(UI.shareMove); } continue; }
    if (mid.length) { wobble(mid[0]); await c.talk(UI.shareLeft); continue; }
    if (okNow()) break;
    const lens = plates.map((p) => p._it.length), few = plates[lens.indexOf(Math.min(...lens))]; wobble(few); J.setSprite('sit3', .16); await c.wrong({ say: r.free ? UI.shareBoth : UI.shareNo, still: true }); await J.wait(.3, t); J.setSprite('sit0', .16);
  }
  const s = r.free ? UI.split(plates.map((p) => KNUM[p._it.length])) : UI.shareOk(KNUM[goal]); guide(s); plates.forEach((p) => glow(p, true)); await c.talk(s, .8); await c.right(true); leave(plates, hit, all);
}
export const lines = (r) => { const n = r.n, L = [r.say, UI.tapDog, UI.shareMove, UI.shareLeft, UI.shareNo, ...KNUM.slice(1, n + 1)]; if (r.free) { L.push(UI.shareBoth); const P = r.plates || 2; const rec = (k, left, a) => { if (k === 1) { L.push(UI.split([...a, KNUM[left]])); return; } for (let i = 1; i <= left - k + 1; i++) rec(k - 1, left - i, [...a, KNUM[i]]); }; rec(P, n, []); } else L.push(UI.shareOk(KNUM[n / (r.plates || 2)])); return L; };
