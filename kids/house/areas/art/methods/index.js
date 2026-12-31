// 노래와 그리기의 놀이 차례: 판 자료 → 방법 → 다음 판. 화면(play/index.html)과 문(index.html)이 부른다
import { F, J, makeArt, quiet, stopMotion } from './core.js';
import { chant, drum, teach } from './song_play.js'; import { listen, command, hide, picture, stamp, sort } from './choose.js'; import { trace, paint, free, dot } from './draw.js'; import { mix, press } from './press.js'; import { build } from './build.js';
export { talk, hangAll, WALL, motion, stopMotion, area, HERE, Place, kit, Tone, card, put, wordOf } from './core.js';
export { sing, songOf, SONGS } from '../sound/song.js'; export { warm } from './say.js'; export { pictures } from './gallery.js'; export { ownHtml } from '../art/art.js';
export const METHODS = { chant, drum, teach, listen, command, hide, picture, stamp, sort, trace, paint, free, dot, mix, press, build };
const MODE = { show: 'demo', together: 'together', solo: 'alone' };
// 돌려주는 것: 판마다 { ok, misses }. once = 보여 주기 없이 한 번씩만(졸업선 · 살펴보기)
export async function run(id, rounds, t, { once = false, from = 0 } = {}) {
  const out = []; F.clearUI(); F.dots(rounds.length, from); let was = '';
  for (const [i, r] of rounds.entries()) {
    if (i < from) continue; const mode = once ? 'alone' : MODE[r.step] || 'alone'; F.round(id, i + 1); if (was === 'demo' && mode !== 'demo') await J.wait(.8, t);
    const c = makeArt(t, r, mode, { once }); window.__round = { i: i + 1, m: r.m, mode, at: performance.now() }; await METHODS[r.m].run(c, r); stopMotion(); out.push({ ok: c.ok, misses: c.misses }); was = mode; F.dots(rounds.length, i + 1); await quiet(t); F.guide(''); await J.wait(.5, t);
  }
  return out;
}
