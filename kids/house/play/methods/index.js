// 놀이 방법 스물 — 번호 → 부품. 놀이는 「방법 + 곳 + 판 자료」로 돌아간다.
import * as m1 from './m01_put.js?v=73'; import * as m2 from './m02_pair.js?v=73'; import * as m3 from './m03_share.js?v=73'; import * as m4 from './m04_fetch.js?v=73'; import * as m5 from './m05_hide.js?v=73';
import * as m6 from './m06_trace.js?v=73'; import * as m7 from './m07_command.js?v=73'; import * as m8 from './m08_sort.js?v=73'; import * as m9 from './m09_order.js?v=73'; import * as m10 from './m10_fix.js?v=73';
import * as m11 from './m11_bakery.js?v=73'; import * as m12 from './m12_stepping.js?v=73'; import * as m13 from './m13_listen.js?v=73'; import * as m14 from './m14_build.js?v=73'; import * as m15 from './m15_drum.js?v=73';
import * as m16 from './m16_compare.js?v=73'; import * as m17 from './m17_stamp.js?v=73'; import * as m18 from './m18_chant.js?v=73'; import * as m19 from './m19_picture.js?v=73'; import * as m20 from './m20_teach.js?v=73';
import { F, J, Place, makeCtx, UI, flat } from './kit.js?v=73';
export const METHODS = { 1: m1, 2: m2, 3: m3, 4: m4, 5: m5, 6: m6, 7: m7, 8: m8, 9: m9, 10: m10, 11: m11, 12: m12, 13: m13, 14: m14, 15: m15, 16: m16, 17: m17, 18: m18, 19: m19, 20: m20 };
export const NAMES = ['', '놓아 주기', '짝 맞추기', '똑같이 나누기', '물어 오기', '숨바꼭질', '따라 그리기', '시키기', '정리하기', '차례 놓기', '고쳐 주기', '빵집 놀이', '징검다리', '소리 듣고 고르기', '글자 조립', '박자 두드리기', '견주기', '도장 찍기', '따라 부르기', '그림책 장면', '조림이 가르치기'];
// 놀이 하나: { id, m, rounds: [{ …판, m?, mode? }] }. 첫 판은 보여 주기, 둘째는 같이, 그다음은 혼자. 새 방법이 처음이면(first) 보여 주기를 두 판.
export async function play(game, t, { first = false, finale = true } = {}) {
  let R = game.rounds.map((r, i) => ({ mode: i === 0 ? 'demo' : i === 1 ? 'together' : 'alone', ...r })); if (first && !R[0].k) R = [R[0], { ...R[1], mode: 'demo' }, ...R.slice(1)];
  F.clearUI(); Place.sleepToys(); F.dots(R.length, 0); let hard = 0; const seen = {}; if (game.intro === 'bag') await bagIn(game, t);
  for (let i = 0; i < R.length; i++) {
    const r = R[i], m = r.m || game.m; F.round(game.id, i + 1); const c = makeCtx(t, r, r.mode, !seen[r.mode]); seen[r.mode] = 1;
    // 다 보여 준 뒤 0.8초 쉬고 「이제 네 차례야」
    if (i && R[i - 1].mode === 'demo' && r.mode !== 'demo' && !r.k) { await J.wait(.8, t); c.mine = true; } c.i = i; c.n = R.length; c.game = game; await METHODS[m].run(c, r); if (c.misses >= 2) hard++; F.dots(R.length, i + 1); await F.V.idle(); F.guide(''); await J.wait(.5, t);
  }
  if (finale) { F.clearUI(); Place.wakeToys(); await Place.finale(t); }
  return { hard, n: R.length, again: hard > R.filter((r) => r.mode === 'alone').length / 2 };
}
// 조림이가 가방을 물고 와서 오늘 것을 꺼낸다(넷째 묶음 「글자 만들기」의 첫머리)
export async function bagIn(game, t) { const { dog } = J; await J.want(['bag0', 'bag1', 'bag2', 'bag3'], t); dog.x = -300; dog.y = 626; dog.flip = 1; dog.sprite = 'bag0'; dog.prev = null; dog.fade = 1; await J.go(230, 626, 'bag', t); J.setSprite('bag1', .12); if (game.introSay) { F.guide(game.introSay); F.say(game.introSay); } await J.wait(.5, t); const [x, y] = J.point(.88, .5); J.sparks(x + 30, y - 30); await J.sitDown(t); await F.V.idle(); F.guide(''); }
export const linesOf = (game) => flat([game.introSay, UI.demo, UI.together, UI.myTurn, ...game.rounds.map((r) => METHODS[r.m || game.m].lines(r))]);
