// 세 가지 놀이의 흐름: 친구 따라 하기(follow) · 내가 먼저(lead) · 주고받기(pass). 틀린 몸짓은 없다.
//   const play = createPlay(place, { layer: 1 | 2 | 3, plays: ['follow', 'lead', 'pass'] });
//   play.start() · play.tick(dt) · play.pause(bool)
//   play.on = (무슨 일, 값) => …      'play'(놀이가 바뀜) · 'made'(둘 사이에 생김) · 'help'(도움 단계) · 'bye'(끝 인사) · 'end'
//   play.stats                         기록에 쓸 값들(관문 6 에서 잇는다)
import { GESTURES } from './actors.js?v=1';

const LAYERS = {
  1: { plays: ['follow'], follow: ['up', 'open', 'up', 'open'], wait: 1.6, leadNeed: 3, passes: 3, hold0: 1.4, holdStep: 0.4 },
  2: { plays: ['follow', 'lead', 'pass'], follow: ['up', 'open', 'clap', 'wave', 'squat', 'push'], wait: 1, leadNeed: 4, passes: 4, hold0: 1.6, holdStep: 0.6 },
  3: { plays: ['follow', 'lead', 'pass'], follow: [['up', 'clap'], ['open', 'wave'], ['squat', 'up']], wait: 1, leadNeed: 4, passes: 5, hold0: 3.0, holdStep: 1.0 },
};
const CONT = { up: 1, open: 1 };          // 하고 있는 동안 이어지는 몸짓

export function createPlay(place, opt = {}) {
  const { fx, fperf, hperf, spots, state: ps } = place;
  const layer = LAYERS[opt.layer] ? opt.layer : 2, L = LAYERS[layer];
  const plays = (opt.plays && opt.plays.length ? opt.plays : L.plays).filter((p) => ['follow', 'lead', 'pass'].includes(p));
  const short = plays.length > 1 && !opt.full;        // 셋을 이어서 할 때는 짧게 한 번씩
  const P = {
    layer, plays, index: -1, name: null, state: 'idle', paused: false, on: null, t: 0, help: 0, helpMax: 0,
    stats: { follow: [], led: 0, ledNames: [], passes: 0, waited: [], other: 0 }, waitSec: opt.waitSec ?? 7, tick, start, pause, next, card,
  };
  const emit = (n, v) => { if (P.on) P.on(n, v); };
  const made0 = () => ({ ...ps.made }), madeSince = (m0, n) => (ps.made[n] || 0) - (m0[n] || 0);
  const heroName = () => (place.body && place.body.seen && !hperf.name ? place.body.name : (hperf.name && hperf.a > 0.5 && GESTURES.includes(hperf.name) ? hperf.name : null));
  const heroMoving = () => (place.body && place.body.seen ? place.body.moving : 0);
  const heroLow = () => { const l = place.heroLevel; return Math.max(l.up, l.open, l.push, l.squat) < 0.3 && !ps.waving; };
  let S = {};          // 지금 놀이의 상태

  function start() { P.index = -1; next(); }
  function next() {
    fperf.release(); place.mirror = false; fx.turn.at(null); if (!fx.orb.rolling) fx.orb.hide(); place.friendGaze = null; place.heroGaze = null;
    P.index++; if (P.index >= plays.length) { P.name = null; P.state = 'bye'; S = { t: 0, waved: false }; emit('play', { name: 'bye', index: P.index }); return; }
    P.name = plays[P.index]; P.t = 0; P.help = 0; emit('play', { name: P.name, index: P.index });
    if (P.name === 'follow') { const list = short && layer !== 3 ? L.follow.slice(0, layer === 1 ? 2 : 3) : short ? L.follow.slice(0, 2) : L.follow; S = { list, i: -1, st: 'gap', t: 1.4 }; }
    if (P.name === 'lead') { S = { st: 'gap', t: 1.6, cur: null, lost: 0, bouts: 0, idle: 0, odd: 0, moteCool: 0, need: short ? Math.min(3, L.leadNeed) : L.leadNeed, hinted: 0, m0: made0(), since: 0 }; }
    if (P.name === 'pass') { S = { st: 'gap', t: 1.6, n: 0, need: short ? Math.min(3, L.passes) : L.passes, waited: true, idle: 0 }; }
    P.state = P.name;
  }
  function pause(v) { P.paused = !!v; if (v) { fperf.do('sit', { still: 0.2, dur: 2.2 }); place.mirror = false; fx.turn.at(null); } else { fperf.release(1.6); if (S) { S.resume = 2.2; } } }
  // 누르기로 하는 길: 카드를 누르면 주인공이 그 몸짓을 한다
  let cardT = 0;
  function card(name) { if (P.paused) return; hperf.do(name, { still: 0, dur: name === 'push' ? 1.3 : 1.5 }); cardT = name === 'clap' || name === 'squat' ? 6.5 : name === 'push' ? 3.2 : 5.5; }

  // ── 도움(초대이지 재촉이 아니다): 0 기다림 → 1 다시 보여 주기 → 2 길잡이 빛 → 3 같이 하기(교사 화면에 알림)
  function helpTick(dt, g) {
    S.wait += dt; const w = P.waitSec * L.wait * (place.slow > 1 ? 1.25 : 1);
    const want = S.wait > w * 3 ? 3 : S.wait > w * 2 ? 2 : S.wait > w ? 1 : 0;
    if (want > P.help) { P.help = want; P.helpMax = Math.max(P.helpMax, want); emit('help', { level: want, gesture: g });
      if (want === 1) { S.redo = 1; fperf.release(1.4); }                    // 몸짓을 풀었다가 더 천천히 다시 한다
      if (want >= 2) place.guide = g; }
    if (S.redo === 1 && !fperf.name) { S.redo = 2; fperf.do(g, { still: 0.9, dur: 2.9 }); }
  }
  const clearHelp = () => { P.help = 0; place.guide = null; if (S) { S.wait = 0; S.redo = 0; } emit('help', { level: 0 }); };

  function tickFollow(dt) {
    S.t -= dt;
    if (S.st === 'gap') { if (S.t > 0) return; S.i++; if (S.i >= S.list.length) return next(); const it = S.list[S.i]; S.seq = Array.isArray(it) ? it : [it]; S.k = 0; S.st = 'show'; begin(); return; }
    const g = S.seq[S.k];
    if (S.st === 'show') {                       // 친구가 몸짓을 한 채로 기다린다. 본보기가 눈앞에 그대로 있다
      if (g === 'push' && !fx.orb.state.on) fx.orb.show(spots.orbA);
      if (madeSince(S.m0, g) > 0) { S.st = 'enjoy'; S.t = CONT[g] ? 5.5 : g === 'push' ? 4.5 : 8; S.got = P.help; P.stats.follow.push({ gesture: g, prompt: P.helpMax, ms: Math.round(S.wait * 1000) }); clearHelp(); emit('made', { gesture: g }); return; }
      if (g === 'push' && ps.heroPushed && fperf.level.push > 0.6 && !fx.orb.rolling) { ps.heroPushed = false; fx.orb.roll(spots.orbA, spots.orbB, 3.4, () => { ps.made.push = (ps.made.push || 0) + 1; }); }
      // 다른 몸짓을 해도 틀림이 아니다. 친구가 한 번 더 천천히 보여 줄 뿐이다
      const hn = heroName(); if (hn && hn !== g && P.help === 0 && fperf.a >= 0.98) { S.other = (S.other || 0) + dt; if (S.other > 1.6) { S.other = 0; S.wait = Math.max(S.wait, P.waitSec * L.wait * (place.slow > 1 ? 1.25 : 1)); } }
      if (fperf.a >= 0.98 || S.redo) helpTick(dt, g);
      // 함께 쓰는 틀의 약속(가만히 있어도 끝까지 간다): 도움을 다 보여 주고도 한참 그대로면 조용히 다음 몸짓으로
      if (opt.auto && S.wait > P.waitSec * L.wait * (place.slow > 1 ? 1.25 : 1) * 3.4) { P.stats.follow.push({ gesture: g, prompt: 4, ms: Math.round(S.wait * 1000) }); clearHelp(); S.st = 'down'; S.t = 2.5; fperf.release(1.7); if (g === 'push') fx.orb.hide(); }
    } else if (S.st === 'enjoy') {
      const cnt = madeSince(S.m0, g);
      if (S.t <= 0 || (!CONT[g] && g !== 'push' && cnt >= 3 && S.t < 5)) {
        if (S.k < S.seq.length - 1) { S.k++; S.st = 'show'; begin(true); return; }        // 셋째 층: 몸짓 둘을 이어서 한다
        S.st = 'down'; S.t = 4; fperf.release(1.7); if (g === 'push') fx.orb.hide(); }
    } else if (S.st === 'down') {                 // 둘이 같이 팔을 내리면 다음 몸짓으로
      if ((heroLow() && fperf.a < 0.15) || S.t <= 0) { S.st = 'gap'; S.t = 1.3; }
    }
  }
  function begin(chain) { const g = S.seq[S.k]; S.m0 = made0(); S.wait = 0; S.redo = 0; P.helpMax = 0; ps.heroPushed = false; fperf.do(g, { still: chain ? 0.25 : 0.8, dur: 1.9 }); emit('gesture', { gesture: g }); }

  function tickLead(dt) {
    S.t -= dt; if (S.st === 'gap') { if (S.t > 0) return; S.st = 'go'; fx.turn.at(spots.heroLight); return; }
    S.since += dt; S.moteCool -= dt;
    const n = heroName();
    if (n) { S.lost = 0; S.idle = 0; S.odd = 0; place.mirror = false;
      if (n !== S.cur) { S.cur = n; S.bouts++; P.stats.led++; P.stats.ledNames.push(n); fperf.do(n, { still: 0.12, dur: 1.15 }); emit('led', { gesture: n });           // 친구가 그 몸짓을 따라 한다
        if (n === 'push' && !fx.orb.state.on) fx.orb.show(spots.orbA); }
      if (n === 'push' && fperf.level.push > 0.85 && fx.orb.state.on && !fx.orb.rolling && fx.orb.state.p.distanceTo(spots.orbA) < 0.05) fx.orb.roll(spots.orbA, spots.orbB, 3.4, () => { ps.made.push = (ps.made.push || 0) + 1; S.orbGone = 2.5; });
    } else {
      S.lost += dt; if (S.cur && S.lost > 0.7) { S.cur = null; fperf.release(1.3); }
      // 여섯 가지에 없는 몸짓: 친구는 비슷하게 팔을 움직여 답하고, 둘 사이에 작은 것이 떠오른다. 아무 일도 일어나지 않는 일은 없다
      if (!S.cur && heroMoving() > 0.8) { S.odd += dt; S.idle = 0; if (S.odd > 0.5) { place.mirror = true; if (S.moteCool <= 0) { S.moteCool = 3.5; fx.motes.puff(spots.petalAt); P.stats.other++; emit('made', { gesture: 'other' }); } } }
      else { if (S.odd > 0) S.odd = Math.max(0, S.odd - dt * 0.5); if (S.odd <= 0) place.mirror = false; if (!S.cur) S.idle += dt; }
      // 오래 가만히 있으면: 「이렇게 해 볼까?」 하듯 팔 들기를 작게 한 번 보여 주고 다시 기다린다. 재촉하지 않는다
      if (!S.cur && !place.mirror && S.idle > P.waitSec * 2.2 && !fperf.name) { S.idle = 0; S.hinted++; S.hint = 2.6; fperf.do('up', { still: 0.3, dur: 1.4, amount: 0.45 }); emit('help', { level: 1, gesture: 'up' }); }
    }
    if (S.hint > 0) { S.hint -= dt; if (S.hint <= 0 && !S.cur) fperf.release(1.4); }
    if (S.orbGone > 0) { S.orbGone -= dt; if (S.orbGone <= 0) fx.orb.hide(); }
    const done = Object.keys(ps.made).reduce((a, k2) => a + madeSince(S.m0, k2), 0);
    if ((S.bouts >= S.need && done >= Math.min(S.need, S.bouts) && !S.cur && S.lost > 2.5) || (S.since > 150 && !S.cur) || (opt.auto && S.bouts === 0 && S.since > 45)) next();
  }

  function tickPass(dt) {
    S.t -= dt; const A = spots.orbA, B = spots.orbB;
    if (S.st === 'gap') { if (S.t > 0) return; S.st = 'hero'; fx.orb.clearTrail(); fx.orb.show(A); fx.turn.at(spots.heroLight); ps.heroPushed = false; S.idle = 0; return; }
    place.friendGaze = place.heroGaze = fx.orb.pos;
    const pushed = ps.heroPushed; ps.heroPushed = false;
    if (S.st === 'hero') {                         // 내 차례: 두 손을 앞으로 밀면 구슬이 친구에게 간다
      S.idle += dt;
      if (pushed) { S.st = 'toFriend'; clearHelp(); fx.orb.roll(A, B, 3.3, () => { S.st = 'friend'; S.t = L.hold0 + L.holdStep * S.n; S.waited = true; fperf.do('hold', { still: 0, dur: 0.9 }); fx.orb.hold(spots.holdAt, 0.50, 1.0); }); fx.turn.at(spots.friendLight); }
      else { S.wait = S.idle; const w = P.waitSec * 1.4; const want = S.idle > w * 3 ? 3 : S.idle > w * 2 ? 2 : S.idle > w ? 1 : 0;
        if (want > P.help) { P.help = want; emit('help', { level: want, gesture: 'push' }); if (want === 1) { S.demo = 3.2; fperf.do('push', { still: 0.4, dur: 1.5 }); } if (want >= 2) place.guide = 'push'; }
        if (S.demo > 0) { S.demo -= dt; if (S.demo <= 0) fperf.release(1.3); } }
      if (opt.auto && !pushed && S.idle > P.waitSec * 1.4 * 3.4 && S.st === 'hero') { S.n = S.need; S.st = 'done'; S.t = 1.5; clearHelp(); fx.turn.at(null); }      // 가만히 있어도 끝까지 간다
    } else if (S.st === 'friend') {                // 친구 차례: 친구가 구슬을 받아 잠깐 든다. 아이는 기다린다
      if (pushed) { S.waited = false; fx.turn.level = 1.9; }      // 틀림이 아니다. 친구 발밑의 빛이 은은하게 밝아질 뿐이다
      if (S.t <= 0) { S.st = 'friendPush'; fx.orb.hold(B, 0, 0.9); fperf.do('push', { still: 0.5, dur: 1.4 }); }
    } else if (S.st === 'friendPush') {
      if (pushed) { S.waited = false; fx.turn.level = 1.9; }
      if (fperf.name === 'push' && fperf.a >= 0.98 && !fx.orb.rolling) { S.st = 'toHero'; P.stats.waited.push(S.waited); fx.orb.roll(B, A, 3.3, () => { S.n++; P.stats.passes = S.n; emit('made', { gesture: 'pass', n: S.n }); fperf.release(1.4); if (S.n >= S.need) { S.st = 'done'; S.t = 3.5; fx.turn.at(null); } else { S.st = 'hero'; S.idle = 0; ps.heroPushed = false; fx.turn.at(spots.heroLight); } }); }
    } else if (S.st === 'done') { if (S.t <= 0) next(); }
  }

  // 끝 인사: 친구가 손을 흔든다. 아이가 손을 흔들면 주인공도 흔든다. 그러고 「끝」이다
  function tickBye(dt) {
    S.t += dt; if (S.t > 1.2 && !S.on) { S.on = true; fperf.do('wave', { still: 0.4, dur: 1.4 }); }
    if (S.on && !S.waved && (ps.waving || S.t > 16)) { S.waved = true; S.end = 3.6; }
    if (S.waved) { S.end -= dt; if (S.end <= 0) { fperf.release(1.6); P.state = 'end'; emit('end', P.stats); } }
  }

  function tick(dt) {
    if (cardT > 0) { cardT -= dt; if (cardT <= 0) hperf.release(1.5); }
    if (P.paused || P.state === 'idle' || P.state === 'end') return;
    if (S.resume > 0) { S.resume -= dt; if (S.resume <= 0) { if (P.state === 'follow' && S.seq && (S.st === 'show' || S.st === 'enjoy')) fperf.do(S.seq[S.k], { still: 0.6, dur: 1.9 }); if (P.state === 'pass' && S.st === 'friend') fperf.do('hold', { still: 0, dur: 0.9 }); if (P.state === 'pass' && S.st === 'friendPush') fperf.do('push', { still: 0.5, dur: 1.4 }); if (P.state === 'pass' && S.st !== 'gap') fx.turn.at(S.st === 'hero' ? spots.heroLight : spots.friendLight); if (P.state === 'lead' && S.st === 'go') fx.turn.at(spots.heroLight); if (P.state === 'bye' && S.on) fperf.do('wave', { still: 0.4, dur: 1.4 }); } return; }
    P.t += dt;
    if (P.state === 'follow') tickFollow(dt); else if (P.state === 'lead') tickLead(dt); else if (P.state === 'pass') tickPass(dt); else if (P.state === 'bye') tickBye(dt);
  }
  return P;
}
