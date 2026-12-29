// 18 따라 부르기 — 박자 말. 그림 단추가 박자에 맞춰 차례로 빛나고, 빛날 때 누른다. 틀림이 없다. 늦어도 된다.
// 판: { beats: [[얼굴, 말]…](네 박 × 한두 마디), way: 'hear'|'tap'|'fill', blank: [빈 박 번호…] }
import { named, J, F, card, mk, glow, guide, leave, sfx, lay, put, at, Z, DOG, UI } from './kit.js?v=75';
const DANCE = [async (t) => { J.setSprite('laugh', .08); J.dog.s = .1; await J.wait(.01, t); }, async (t) => { J.dog.flip *= -1; await J.wait(.01, t); }, async (t) => { J.setSprite('sit0', .08, -.12); await J.wait(.01, t); }, async (t) => { J.setSprite('wink', .08); J.dog.s = -.1; await J.wait(.01, t); }];
export async function run(c, r) {
  const { t } = c; await J.want(['laugh', 'wink'], t); await J.place(...DOG.left, t); const kinds = []; r.beats.forEach(([f]) => { if (!kinds.includes(f)) kinds.push(f); }); const C = lay([Z.side[0], Z.side[1], 260, 690], kinds.length, { w: kinds.length > 4 ? 180 : 196, per: kinds.length > 4 ? 3 : 4, gap: 32, gy: 40 }).map((p, i) => named(put(kinds[i], p, { cls: 'chant' }), r.beats.find((b) => b[0] === kinds[i])[1], r)); const bar = mk('div', 'beats', ...at('play', .5, .17), ''), way = r.way || (c.i < 1 ? 'hear' : c.i < 3 ? 'tap' : 'fill'), B = r.beats, gap = .62;
  const line = way === 'hear' ? UI.chantHear : way === 'tap' ? UI.chantTap : UI.chantFill; c.line = line; c.html = line; await c.enter(); guide(line); await c.talk(line, .4); let k = 0;
  const draw = () => { bar.innerHTML = B.map((_, i) => `<i class="${i < k ? 'on' : ''}">${i % 4 === 0 ? '' : ''}</i>`).join(''); }; draw(); for (let i = 0; i < 4; i++) { sfx(i % 2 ? 'tak' : 'drum'); J.dog.s = -.05; await J.wait(.34, t); }
  for (; k < B.length; k++) {
    const [f, s] = B[k], e = C[kinds.indexOf(f)], blank = way === 'fill' && (r.blank || [B.length - 1]).includes(k); sfx(k % 2 ? 'tak' : 'drum'); if (!blank) glow(e, true);
    let said = null; if (way === 'hear' || c.demo) { said = c.talk(s); F.wobble(e); } else { if (!blank) said = c.talk(s); F.expect(e); const g = await tapOrGo(C, blank ? 5 : 2.6, t); C.forEach((x) => { delete x.dataset.want; delete x.dataset.tap; }); if (g) { if (blank) said = c.talk(s); J.sparks(g._x, g._y - 60); } else if (blank) { glow(e, true); said = c.talk(s); await J.wait(.3, t); } }
    await DANCE[k % 4](t); await Promise.all([J.wait(gap + (k % 4 === 3 ? .25 : 0), t), said]); glow(e, false); draw();
  }
  k = B.length; draw(); J.dog.flip = 1; if (c.i === c.n - 1) { await J.hopUp(t, 120); } await c.right(c.i === c.n - 1); leave(C, bar);
}
const tapOrGo = (C, sec, t) => new Promise((res, rej) => { const fin = (v) => { clearTimeout(to); clearInterval(id); C.forEach((e) => e.removeEventListener('pointerdown', h)); if (t !== J.seq) rej(new J.Stop()); else res(v); }; const h = (ev) => { ev.stopPropagation(); fin(ev.currentTarget); }; C.forEach((e) => { e.dataset.tap = '1'; e.addEventListener('pointerdown', h); }); const to = setTimeout(() => fin(null), sec * 1000 / Math.min(4, J.speed)); const id = setInterval(() => { if (t !== J.seq) fin(null); }, 200); F.turn('me'); if (window.__auto) { F.snap(); fin(F.autoWant(C)); } });
export const lines = (r) => [UI.chantHear, UI.chantTap, UI.chantFill, ...r.beats.map((b) => b[1])];
