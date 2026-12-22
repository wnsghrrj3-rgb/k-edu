/* 반 전체 한 판(현황판 층) 시험 — 가짜 방에서 진짜 kple-core.js · pad-live.js · kple-live.js 를 돌린다(가짜인 것은 Supabase 자리와 시계뿐).
 *   node --test kple/pad/tests/live.test.mjs
 * 보는 것(설계 7장 관문 1): 입장 · 모둠 · 시작 · 점수 · 끝 · 늦은 입장 · 다시 붙기 · 1초에 한 번 · ?room= 없으면 아무것도 싣지 않음. */
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
import { makeRoom, ROOT } from '../live/tools/fakeroom.mjs';

const same = (a, b, m) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b, m);          // 창(jsdom)에서 온 배열은 틀이 달라서 값으로 견준다
const scoreSends = (R, name) => R.sends.filter(s => s.kind === 'answer' && s.name === name && (s.t === 's' || s.t === 'done' || s.t === 'alive'));
const clean = (R, ...wins) => { assert.equal(R.bus.stats.early, 0, '구독 전에 보낸 것이 있다'); same(R.clock.errors.map(String), [], '타이머 안에서 난 오류'); for (const w of wins) same(w.logs, [], '콘솔에 찍힌 것'); };
async function started(opt = {}, seats = [[1, 1], [1, 2], [2, 1]]){ const R = await makeRoom(), B = await R.board({ game: 'tangram', goal: 100, len: 20, n: 3, ...opt }); const T = []; for (const [grp, num] of seats) T.push(await R.tablet({ grp, num })); await R.run(400); B.live.start(); await R.run(3200); return { R, B, T }; }

test('방이 없으면(?room= 없음) 아무것도 싣지 않고 아무것도 그리지 않는다', async () => {
  const R = await makeRoom(), t = await R.tablet({ room: false }); await R.run(15000);
  same(t.reqs.map(u => new URL(u).pathname), ['/kple/pad/live/kple-live.js'], '네트워크 요청은 kple-live.js 자체뿐');
  assert.equal(t.w.document.getElementById('kl-ov'), null); assert.equal(t.w.document.getElementById('kl-band'), null); assert.equal(t.w.document.getElementById('kl-style'), null);
  assert.equal(t.w.document.head.children.length, 1, 'head 에 더해진 것 없음(title 하나)'); assert.equal(t.w.document.documentElement.getAttribute('style'), null);
  assert.equal(t.w.Kple, undefined); assert.equal(t.w.supabase, undefined); assert.equal(t.w.PadLive, undefined); assert.equal(t.w.__kpleLive, undefined);
  assert.equal(t.w.KpleLive.on, false); t.game.start(); t.game.add(10); t.game.end();       // 세 줄을 불러도 아무 일 없다
  assert.equal(t.game.score, 10); assert.equal(R.sends.length, 0); assert.equal(t.w.localStorage.length, 0, '기기에 남긴 것 없음'); clean(R, t); R.close();
});

test('방이 있으면 그때 코어를 싣는다(차례: Supabase 자리 → kedu_config → 코어 → 놀이 목록 → 현황판 층)', async () => {
  const R = await makeRoom(), B = await R.board({ game: 'tangram', goal: 100, len: 20, n: 3 }), t = await R.tablet({ grp: 2, num: 3 }); await R.run(300);
  same(t.reqs.map(u => new URL(u).pathname), ['/kple/pad/live/kple-live.js', '/npm/@supabase/supabase-js@2', '/kedu_config.js', '/kple/kple-core.js', '/kple/pad/live/targets.js', '/kple/pad/live/pad-live.js']);
  assert.equal(B.code, 'TEST'); clean(R, B, t); R.close();
});

test('입장 · 모둠: 이름은 「3모둠 2번」, 모둠마다 사람 수가 맞고, 기다리는 겹침 화면이 뜬다', async () => {
  const R = await makeRoom(), B = await R.board({ game: 'tangram', goal: 100, len: 20, n: 7 });
  const T = []; for (const [g, n] of [[1, 1], [1, 2], [3, 2], [7, 4]]) T.push(await R.tablet({ grp: g, num: n })); await R.run(2700)   /* 들어옴 알림은 0.2~2.5초에 흩어 보낸다 */;
  same(B.ctx.getRoster().sort(), ['1모둠 1번', '1모둠 2번', '3모둠 2번', '7모둠 4번']);
  same(B.live.groups().map(g => g.count), [2, 0, 1, 0, 0, 0, 1]); same(B.live.groups().map(g => g.live), [2, 0, 1, 0, 0, 0, 1]);
  const m = B.S.members['3모둠 2번']; assert.equal(m.g, 3); assert.equal(m.num, 2);
  assert.equal(R.sends.filter(s => s.t === 'hi').length, 4, '들어올 때 모둠 번호 · 내 번호를 한 번씩 보낸다');
  for (const t of T) { assert.equal(t.phase(), 'wait'); assert.match(t.ov().textContent, /선생님이 시작하면 같이 시작해요/); assert.equal(t.ov().hidden, false); assert.equal(t.game.starts, 0); }
  assert.match(T[2].band().textContent, /3모둠 2번/);
  assert.ok(!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(T[0].ov().textContent + T[0].band().textContent), '이모지 없음');
  clean(R, B, ...T); R.close();
});

test('같은 모둠 · 같은 번호를 두 기기가 고르면 둘 다 센다(코어의 같은 이름 가리기 그대로)', async () => {
  const R = await makeRoom(), B = await R.board({ game: 'tangram', goal: 100, len: 20, n: 3 });
  const a = await R.tablet({ grp: 2, num: 1 }), b = await R.tablet({ grp: 2, num: 1 }); await R.run(500);
  same(B.ctx.getRoster().sort(), ['2모둠 1번', '2모둠 1번②']); assert.equal(B.live.groups()[1].count, 2);
  assert.match(b.band().textContent + a.band().textContent, /2모둠 1번②/); clean(R, B, a, b); R.close();
});

test('시작: 셋 · 둘 · 하나가 칠판과 태블릿에 같이 뜨고, 기기 시계가 달라도 같은 때에 시작한다', async () => {
  const R = await makeRoom(), B = await R.board({ game: 'tangram', goal: 100, len: 20, n: 3 });
  const a = await R.tablet({ grp: 1, num: 1 }), b = await R.tablet({ grp: 2, num: 1, skew: 3600e3 }), c = await R.tablet({ grp: 3, num: 1, skew: -77e3 }); await R.run(400);
  const t0 = R.clock.t; assert.equal(B.live.start(), true); assert.equal(B.S.ph, 'count'); await R.run(600);
  for (const t of [a, b, c]) { assert.equal(t.phase(), 'count'); assert.equal(t.ov().textContent, '3'); assert.equal(t.game.starts, 0); }
  await R.run(1000); assert.equal(a.ov().textContent, '2'); await R.run(1000); assert.equal(b.ov().textContent, '1'); await R.run(600);
  assert.equal(B.S.ph, 'run'); const run = B.events.find(e => e[1] === 'run'); assert.ok(Math.abs(run[2] - t0 - 3000) <= 250, '칠판은 3초 뒤에 달림');
  for (const t of [a, b, c]) { assert.equal(t.game.starts, 1, '놀이의 시작 함수가 한 번 불림'); assert.equal(t.phase(), 'run'); assert.equal(t.ov().hidden, true); }
  await R.run(6000); for (const t of [a, b, c]) assert.equal(t.game.starts, 1, '2초마다 오는 알림에 다시 시작하지 않는다');
  for (const t of [a, b, c]) assert.ok(Math.abs((t.L.endAt - t.w.Date.now()) / 1000 - B.live.left()) < .3, '남은 시간이 칠판과 같다(받은 때부터 센다)');
  clean(R, B, a, b, c); R.close();
});

test('KpleLive.ready 를 안 준 놀이: 시작 신호에 겹침 화면만 걷힌다(아이가 놀이의 시작 단추를 누른다)', async () => {
  const R = await makeRoom(), B = await R.board({ game: 'tangram', goal: 100, len: 20, n: 3 }), t = await R.tablet({ grp: 1, num: 1, ready: false }); await R.run(400);
  assert.match(t.ov().textContent, /시작 단추를 눌러요/); B.live.start(); await R.run(3300);
  assert.equal(t.ov().hidden, true); assert.equal(t.game.starts, 0); t.w.document.getElementById('go').click(); t.game.add(7); await R.run(1200);
  assert.equal(B.S.members['1모둠 1번'].score, 7); clean(R, B, t); R.close();
});

test('점수: 모둠 평균 · 우리 반 합계 · 배의 자리 · 오늘의 다섯(낮은 쪽은 내주지 않는다)', async () => {
  const { R, B, T } = await started({ goal: 100, n: 3 }, [[1, 1], [1, 2], [2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [3, 3]]);
  [40, 60, 90, 30, 0, 10, 20, 5].forEach((s, i) => { if (s) T[i].game.add(s); }); await R.run(1500);
  const G = B.live.groups();
  same(G.map(g => g.avg), [50, 40, 35 / 3]); same(G.map(g => g.place), [1, 2, 3]); assert.equal(G[0].frac, .5, '배의 자리 = 모둠 평균 ÷ 결승 점수');
  assert.equal(B.live.total(), 255);
  const top = B.live.top(5); same(top.map(x => x.score), [90, 60, 40, 30, 20]); same(top.map(x => x.name), ['2모둠 1번', '1모둠 2번', '1모둠 1번', '2모둠 2번', '3모둠 2번']);
  assert.ok(!B.live.top(99).some(x => x.score === 0), '0점은 어디에도 안 나온다'); assert.equal(B.live.top(5).length, 5);
  await R.run(2100); assert.match(T[0].band().textContent, /지금 1등/); assert.match(T[5].band().textContent, /지금 3등/);
  clean(R, B, ...T); R.close();
});

test('결승: 모둠 평균이 결승 점수를 넘으면 넘은 차례가 남고, 넷째부터는 띠에 등수 대신 「앞 배까지」가 뜬다', async () => {
  const { R, B, T } = await started({ goal: 50, n: 5 }, [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1]]);
  T[2].game.add(60); await R.run(1200); T[0].game.add(70); await R.run(1200); T[1].game.add(20); T[3].game.add(12); T[4].game.add(2); await R.run(2500);
  same(B.S.cross, [3, 1], '넘은 차례'); same(B.live.order().map(g => g.g), [3, 1, 2, 4, 5], '들어온 차례(1번 모둠이 평균은 더 높아도 먼저 넘은 3번이 앞)');
  assert.match(T[3].band().textContent, /앞 배까지 8점/); assert.match(T[4].band().textContent, /앞 배까지 10점/); assert.ok(!/[45]등/.test(T[3].band().textContent + T[4].band().textContent), '낮은 등수는 적지 않는다');
  clean(R, B, ...T); R.close();
});

test('1초에 한 번: 1초 안에 점수가 쉰 번 바뀌어도 한 번만 보내고, 마지막 값이 간다', async () => {
  const { R, B, T } = await started(); const a = T[0], n0 = scoreSends(R, a.name).length;
  for (let i = 0; i < 50; i++) { a.game.add(1); await R.run(20, 20); }                    // 1초 동안 50번
  await R.run(3000);
  const s = scoreSends(R, a.name).slice(n0); assert.ok(s.length >= 2 && s.length <= 3, `보낸 횟수 ${s.length}`); assert.equal(s[s.length - 1].p.score, 50, '마지막 값'); assert.equal(B.S.members[a.name].score, 50);
  for (let i = 0; i < 400; i++) { T[1].game.add(1); await R.run(25, 25); }               // 10초 동안 쉬지 않고
  await R.run(1500);
  for (const t of T) { const all = scoreSends(R, t.name); for (let i = 1; i < all.length; i++) assert.ok(all[i].at - all[i - 1].at >= 1000, `${t.name}: ${all[i].at - all[i - 1].at}ms 만에 또 보냄`); }
  assert.ok(scoreSends(R, T[1].name).length <= 13, '10초 동안 열 번 남짓'); assert.equal(B.S.members[T[1].name].score, 400);
  const before = scoreSends(R, T[2].name).filter(x => x.t === 's').length; T[2].game.add(5); await R.run(1200); T[2].w.KpleLive.report({ score: 5 }); T[2].w.KpleLive.report({ score: 5 }); await R.run(3000);
  assert.equal(scoreSends(R, T[2].name).filter(x => x.t === 's').length - before, 1, '값이 안 바뀌면 안 보낸다');
  clean(R, B, ...T); R.close();
});

test('끝: 시간이 다 되면 마지막 점수가 가고, 태블릿에 내 점수와 「칠판을 봐요」가 뜬다', async () => {
  const { R, B, T } = await started({ len: 8 }); T[0].game.add(30); T[2].game.add(80); await R.run(4000); T[0].game.add(11); await R.run(300);   // 끝나기 직전에 바뀐 점수
  await R.run(4200); assert.equal(B.S.ph, 'end'); await R.run(1500);
  assert.equal(B.S.members['1모둠 1번'].score, 41, '끝나기 직전 값까지 들어온다'); assert.equal(B.S.members['1모둠 1번'].done, true);
  same(B.live.order().map(g => g.g), [2, 1]); assert.equal(B.live.total(), 121);
  for (const t of T) { assert.equal(t.phase(), 'end'); assert.match(t.ov().textContent, /칠판을 봐요/); assert.equal(t.ov().hidden, false); }
  assert.match(T[0].ov().textContent, /내 점수41/);
  T[0].game.add(100); await R.run(4000); assert.equal(B.S.members['1모둠 1번'].score, 41, '끝난 뒤의 점수는 받지 않는다');
  assert.equal(B.events.filter(e => e[1] === 'end').length, 1); clean(R, B, ...T); R.close();
});

test('「그만」을 누르면 바로 끝나고, 놀이가 먼저 끝난 아이는 그때 「칠판을 봐요」를 본다. 모두 끝나면 판도 끝난다', async () => {
  const { R, B, T } = await started({ len: 60 }); T[0].game.add(15); T[0].game.end(); await R.run(1200);
  assert.equal(T[0].phase(), 'end'); assert.match(T[0].ov().textContent, /내 점수15칠판을 봐요/); assert.equal(B.S.members['1모둠 1번'].done, true); assert.equal(B.S.ph, 'run');
  T[0].game.add(50); await R.run(1500); assert.equal(B.S.members['1모둠 1번'].score, 15, '끝낸 뒤에는 더 안 받는다');
  T[1].game.end(); T[2].game.add(3); T[2].game.end(); await R.run(1500); assert.equal(B.S.ph, 'end', '모두 끝나서 판이 끝남');
  const X = await started({ len: 60 }); X.T[0].game.add(9); await X.R.run(1500); X.B.live.stop(); await X.R.run(1500);
  assert.equal(X.B.S.ph, 'end'); assert.equal(X.B.S.members['1모둠 1번'].score, 9); for (const t of X.T) assert.equal(t.phase(), 'end');
  clean(R, B, ...T); clean(X.R, X.B, ...X.T); R.close(); X.R.close();
});

test('늦은 입장: 달리는 중에 들어오면 곧바로 그 판에 붙고, 남은 시간이 맞는다. 끝난 뒤에 들어오면 「칠판을 봐요」만 본다', async () => {
  const { R, B, T } = await started({ len: 30 }); await R.run(10000);
  const late = await R.tablet({ grp: 3, num: 1 }); await R.run(600);
  assert.equal(late.phase(), 'run'); assert.equal(late.game.starts, 1); assert.ok(Math.abs((late.L.endAt - late.w.Date.now()) / 1000 - B.live.left()) < .3, '남은 시간');
  assert.ok(B.live.left() < 20 && B.live.left() > 18); late.game.add(25); await R.run(1500); assert.equal(B.S.members['3모둠 1번'].score, 25); assert.equal(B.live.groups()[2].count, 1);
  await R.run(19000); assert.equal(B.S.ph, 'end'); assert.equal(late.phase(), 'end');
  const after = await R.tablet({ grp: 3, num: 2 }); await R.run(600);
  assert.equal(after.phase(), 'end'); assert.equal(after.game.starts, 0); assert.match(after.ov().textContent, /칠판을 봐요/); assert.ok(!/내 점수/.test(after.ov().textContent));
  const mid = await makeRoom(), MB = await mid.board({ game: 'tangram', goal: 100, len: 20, n: 3 }); MB.live.start(); await mid.run(1000);
  const c = await mid.tablet({ grp: 1, num: 1 }); await mid.run(500); assert.equal(c.phase(), 'count', '셋 둘 하나 도중에 들어옴'); await mid.run(1800); assert.equal(c.game.starts, 1);
  clean(R, B, ...T, late, after); clean(mid, MB, c); R.close(); mid.close();
});

test('다시 붙기: 연결이 끊겼다 붙어도 같은 사람이고 점수가 남는다. 끊긴 동안 바뀐 점수는 붙자마자 간다', async () => {
  const { R, B, T } = await started({ len: 40 }); const a = T[0]; a.game.add(20); await R.run(1500);
  a.channel().drop(); a.game.add(15); await R.run(5000);
  assert.equal(B.S.members[a.name].score, 20, '끊긴 동안은 못 받는다'); assert.match(a.band().textContent, /다시 붙는 중/);
  a.channel().back(); await R.run(1500);
  assert.equal(B.S.members[a.name].score, 35); same(B.ctx.getRoster().filter(n => n.startsWith('1모둠 1번')), ['1모둠 1번'], '같은 사람으로 이어진다'); assert.equal(B.live.groups()[0].count, 2);
  assert.equal(a.game.starts, 1, '다시 붙어도 놀이를 처음부터 다시 시작하지 않는다'); clean(R, B, ...T); R.close();
});

test('다시 붙기: 화면을 새로 열어도(들어오기 화면 → 놀이 화면처럼) 같은 기기 · 같은 이름이면 같은 사람이고, 받은 점수는 내려가지 않는다', async () => {
  const R = await makeRoom(), B = await R.board({ game: 'tangram', goal: 100, len: 40, n: 3 });
  const a = await R.tablet({ grp: 2, num: 2, uid: 'DEVICE' }); await R.run(400); B.live.start(); await R.run(3300); a.game.add(33); await R.run(1500);
  a.close(); await R.run(2000);
  const a2 = await R.tablet({ grp: 2, num: 2, uid: 'DEVICE' }); await R.run(800);
  same(B.ctx.getRoster(), ['2모둠 2번'], '②가 붙지 않는다'); assert.equal(Object.keys(B.S.members).length, 1);
  assert.equal(a2.phase(), 'run'); assert.equal(a2.game.starts, 1); assert.equal(B.S.members['2모둠 2번'].score, 33);
  a2.game.add(10); await R.run(1500); assert.equal(B.S.members['2모둠 2번'].score, 33, '새로 연 화면의 낮은 점수로 내려가지 않는다');
  a2.game.add(40); await R.run(1500); assert.equal(B.S.members['2모둠 2번'].score, 50); clean(R, B, a2); R.close();
});

test('살아 있음: 10초마다 소식을 보내고, 25초 동안 소식이 없으면 흐려지지만 점수는 남는다', async () => {
  const { R, B, T } = await started({ len: 90 }); T[0].game.add(12); await R.run(1500); const n0 = R.sends.filter(s => s.t === 'alive' && s.name === T[1].name).length;
  await R.run(30000); const n = R.sends.filter(s => s.t === 'alive' && s.name === T[1].name).length - n0; assert.ok(n >= 2 && n <= 4, `30초에 살아 있음 ${n}번`);
  assert.equal(B.live.groups()[0].live, 2);
  T[0].channel().drop(); await R.run(26000);
  assert.equal(B.live.groups()[0].live, 1, '흐려짐'); assert.equal(B.live.groups()[0].count, 2); assert.equal(B.S.members[T[0].name].score, 12, '점수는 남는다'); assert.equal(B.live.total(), 12);
  clean(R, B, ...T); R.close();
});

test('한 판 더: 방은 그대로, 점수는 0부터. 지난 판의 점수는 받지 않는다', async () => {
  const { R, B, T } = await started({ len: 6 }, [[1, 1], [1, 2], [3, 1]]); T[0].game.add(44); await R.run(8000); assert.equal(B.S.ph, 'end'); assert.equal(B.live.total(), 44);
  B.live.again(); await R.run(500);
  assert.equal(B.S.r, 2); assert.equal(B.S.ph, 'wait'); assert.equal(B.live.total(), 0); assert.equal(B.code, 'TEST'); assert.equal(B.live.groups()[0].count, 2, '들어와 있던 사람은 그대로');
  for (const t of T) { assert.equal(t.phase(), 'wait'); assert.match(t.ov().textContent, /선생님이 시작하면/); }
  T[0].game.add(5); await R.run(1500); assert.equal(B.live.total(), 0, '기다리는 동안의 점수는 안 받는다');
  B.live.start(); await R.run(3300); for (const t of T) assert.equal(t.game.starts, 2); T[1].game.add(7); await R.run(1500); assert.equal(B.S.members[T[1].name].score, 7);
  await R.run(6000); assert.equal(B.S.ph, 'end'); assert.match(T[1].ov().textContent, /내 점수7/);
  B.live.again({ len: 10, n: 2 }); await R.run(500); assert.equal(B.S.len, 10); assert.equal(B.S.n, 2); assert.equal(Object.keys(B.S.members).length, 2, '없어진 모둠의 사람은 빠진다');
  clean(R, B, T[0], T[1]); R.close();   // 없어진 모둠의 태블릿(T[2])은 들어오는 곳으로 돌아간다 — 시험 창은 주소 옮기기를 못 해 콘솔에 한 줄 남긴다
});

test('모둠 평균의 나누는 수: 나간 자리(0점)와 늦게 온 아이는 모둠을 뒤로 끌지 않는다. 판이 바뀌면 나간 자리는 비운다', async () => {
  const { R, B, T } = await started({ len: 30 }, [[1, 1], [1, 2], [2, 1], [2, 2]]);
  B.S.members['1모둠 2번'].gone = true;                                   // 모둠을 잘못 눌렀다가 나간 자리
  T[0].game.add(100); T[2].game.add(100); T[3].game.add(100); await R.run(1500);
  let G = B.live.groups(); assert.equal(G[0].avg, 100, '나간 0점 자리는 나누는 수에 안 든다'); assert.equal(G[1].avg, 100);
  await R.run(8000); const late = await R.tablet({ grp: 2, num: 3 }); await R.run(3000);
  G = B.live.groups(); assert.equal(G[1].avg, 100, '늦게 온 아이가 들어와도 평균이 안 내려간다'); assert.equal(G[1].count, 3);
  late.game.add(30); await R.run(1500); assert.equal(B.live.groups()[1].avg, 115, '늦게 온 아이의 점수는 합에 보탠다');
  await R.run(20000); assert.equal(B.S.ph, 'end'); B.S.members['1모둠 2번'].gone = true; B.live.again();
  assert.ok(!B.S.members['1모둠 2번'], '나간 자리는 판이 바뀔 때 비운다'); assert.equal(B.S.members['2모둠 3번'].late, false);
  R.close();
});

test('놀이 목록(targets.js): 넷 · 모양이 맞고 · 그 놀이에 세 줄이 들어 있다', () => {
  const box = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'kple/pad/live/targets.js'), 'utf8'), box); const L = box.window.PAD_LIVE_TARGETS;
  same(L.map(t => t.key), ['magnet', 'tangram', 'balloon', 'numslot']);
  for (const t of L) { assert.ok(t.name && !/[a-z]/i.test(t.name), '이름에 영어 코드 없음'); assert.ok(t.goal > 0); assert.equal(typeof t.cam, 'boolean'); assert.ok(fs.existsSync(path.join(ROOT, t.door)), '문 그림 ' + t.door);
    const dir = path.join(ROOT, t.url), html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), js = fs.readFileSync(path.join(dir, t.key + '.js'), 'utf8');
    const at = html.indexOf('/kple/pad/live/kple-live.js'), game = html.indexOf(t.key + '.js'); assert.ok(at > 0 && at < game, t.name + ': kple-live.js 가 놀이 스크립트보다 앞');
    assert.match(js, /KpleLive\.ready\(/, t.name + ' ready'); assert.match(js, /KpleLive\.report\(\{ score/, t.name + ' report'); assert.match(js, /KpleLive\.done\(\{ score/, t.name + ' done');
    assert.ok(!/KpleLive/.test(js.replace(/window\.KpleLive && KpleLive\.(ready|report|done)\([^;]*\);?/g, '')), t.name + ': 세 줄은 모두 window.KpleLive && 로 지킨다'); }
});
