// 3 똑같이 나누기 — 접시를 누르면 가운데 물건 하나가 그 접시로 간다. 다 되면 조림이를 누른다.
// 판: { n, plates: 2|3, item, free(마음대로 가르기) }
import { J, F, card, move, mk, glow, wobble, guide, gone, sfx, UI, KNUM, rowX } from './kit.js?v=1';
export async function run(c, r) {
  const { t } = c, n = r.n, P = r.plates || 2, item = r.item || 'prop.bread.loaf', px = P === 2 ? [520, 950] : [430, 735, 1040]; await J.place(170, 640, t);
  const plates = px.map((x) => { const e = card('prop.plate', x, 420, { w: 260, h: 190, cls: 'plate' }); e._it = []; return e; });
  const hit = mk('div', 'doghit', 170, 530); hit._x = 170; hit._y = 530;
  let mid = rowX(n, 118, 735).map((x) => card(item, x, 206, { w: 104, cls: 'thing', tag: 'div' })); const all = [...mid];
  const lay = () => plates.forEach((p) => { const k = p._it.length, per = k > 4 ? 3 : 2; p._it.forEach((e, i) => { const row = Math.floor(i / per), inRow = Math.min(per, k - row * per); move(e, p._x + ((i % per) - (inRow - 1) / 2) * 76, p._y - (k > per ? 34 : 8) + row * 62); e.style.zIndex = 820 + i; }); }); lay();
  await c.ask(); const goal = n / P; let turn = 0;
  const okNow = () => (r.free ? plates.every((p) => p._it.length) : plates.every((p) => p._it.length === goal));
  for (;;) {
    let wants; if (mid.length) wants = r.free ? (plates.filter((p) => !p._it.length).length ? plates.filter((p) => !p._it.length) : plates) : plates.filter((p) => p._it.length < goal); else wants = okNow() ? [hit] : plates.filter((p) => p._it.length > (r.free ? 1 : goal));
    if (c.demo && mid.length) wants = [plates[turn++ % P]]; if (!wants.length) wants = plates;
    const e = await c.pick([...plates, hit], wants, { quiet: c.mode === 'together' && mid.length > 0 && mid.length < n - 1, pause: .1 });
    if (e !== hit) { if (mid.length) { const it = mid.shift(); e._it.push(it); lay(); sfx('pop'); c.say(KNUM[e._it.length]); if (c.demo) await J.wait(.45, t); if (!mid.length && !c.demo) { guide(UI.tapDog); c.say(UI.tapDog); } } else if (e._it.length) { const it = e._it.pop(); mid.push(it); move(it, 735, 206); lay(); guide(UI.shareMove); c.say(UI.shareMove); } continue; }
    if (mid.length) { wobble(mid[0]); await c.talk(UI.shareLeft); continue; }
    if (okNow()) break;
    const lens = plates.map((p) => p._it.length), few = plates[lens.indexOf(Math.min(...lens))]; wobble(few); J.setSprite('sit3', .16); await c.wrong({ say: r.free ? UI.shareBoth : UI.shareNo, still: true }); await J.wait(.3, t); J.setSprite('sit0', .16);
  }
  const s = r.free ? UI.split(plates.map((p) => KNUM[p._it.length])) : UI.shareOk(KNUM[goal]); guide(s); plates.forEach((p) => glow(p, true)); await c.talk(s, .8); await c.right(true); gone(plates, hit, all);
}
export const lines = (r) => { const n = r.n, L = [r.say, UI.tapDog, UI.shareMove, UI.shareLeft, UI.shareNo, ...KNUM.slice(1, n + 1)]; if (r.free) { L.push(UI.shareBoth); const P = r.plates || 2; const rec = (k, left, a) => { if (k === 1) { L.push(UI.split([...a, KNUM[left]])); return; } for (let i = 1; i <= left - k + 1; i++) rec(k - 1, left - i, [...a, KNUM[i]]); }; rec(P, n, []); } else L.push(UI.shareOk(KNUM[n / (r.plates || 2)])); return L; };
