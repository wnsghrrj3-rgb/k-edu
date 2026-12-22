/* 반 전체 한 판 — 메시지 흐름 세기. 가짜 태블릿 28대(모둠 7 × 4)와 칠판 하나를 가짜 방에 붙여 한 판을 돌리고, 1초마다 오간 메시지를 센다.
 * 진짜 파일이 그대로 돈다(kple-core.js · pad-live.js · kple-live.js). 가짜인 것은 Supabase 채널 자리와 시계뿐(live/tools/fakeroom.mjs).
 * 가장 바쁜 경우로 돌린다: 28대가 같은 1초에 들어오고, 한 판 내내 모두가 1초에 몇 번씩 점수를 낸다(층이 1초에 한 번으로 줄여 보낸다).
 *
 *   node kple/pad/tools/flow.mjs [--tablets=28] [--groups=7] [--len=60] [--limit=<1초에 보내도 되는 메시지 수>]
 *
 * 한도(--limit)는 이 도구가 지어내지 않는다. Supabase 공식 문서에서 본 값을 넣었을 때만 「넘음 · 안 넘음」을 판정하고, 안 넣으면 숫자만 적는다.
 *   보낸 것 = 기기들이 채널에 올린 메시지(Supabase 가 세는 쪽). 받은 것 = 그 메시지가 다른 기기들에 퍼진 수(보낸 것 × 듣는 기기). */
import { makeRoom } from '../live/tools/fakeroom.mjs';
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const N = +arg('tablets', 28), G = +arg('groups', 7), LEN = +arg('len', 60), LIMIT = arg('limit', null);
let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const room = await makeRoom({ latency: 40 }), board = await room.board({ game: 'tangram', goal: 800, len: LEN, n: G }, 'FLOW');
const mark = {}; const now = () => room.clock.t;
mark.join = now(); const tabs = []; for (let i = 0; i < N; i++) tabs.push(await room.tablet({ code: 'FLOW', grp: i % G + 1, num: (i / G | 0) + 1 }));
await room.run(4000); const joined = board.live.people().length;
mark.start = now(); board.live.start(); await room.run(3500);
mark.run = now(); const started = tabs.filter(t => t.game.starts === 1).length;
/* 한 판: 0.25초마다 모두가 3분의 2 확률로 점수를 낸다(1초에 두세 번) */
for (let t = 0; t < (LEN + 4) * 1000; t += 250) { if (board.S.ph === 'run') for (const tb of tabs) if (rnd() < .66) tb.game.add(10 + (rnd() * 3 | 0) * 10); await room.run(250, 50); }
mark.end = now(); const ended = tabs.filter(t => t.phase() === 'end').length;
/* 1초 칸마다 센다 */
const t0 = mark.join, sec = new Map(); for (const s of room.sends) { const k = Math.floor((s.at - t0) / 1000); const o = sec.get(k) || { sent: 0, got: 0, kinds: {} }; o.sent++; o.got += s.to; const kd = s.kind === 'answer' ? 'answer:' + s.t : s.kind; o.kinds[kd] = (o.kinds[kd] || 0) + 1; sec.set(k, o); }
const span = (a, b) => { let peak = { sent: 0, got: 0, k: 0, kinds: {} }, sum = 0, n = 0; for (let k = Math.floor((a - t0) / 1000); k < Math.ceil((b - t0) / 1000); k++) { const o = sec.get(k) || { sent: 0, got: 0, kinds: {} }; sum += o.sent; n++; if (o.sent > peak.sent) peak = { ...o, k }; } return { peak, avg: n ? sum / n : 0 }; };
const J = span(mark.join, mark.start), R = span(mark.run, mark.end), kinds = o => Object.entries(o).map(([k, v]) => `${k} ${v}`).join(' · ');
const hostTotal = board.live.total(), tabTotal = tabs.reduce((a, t) => a + t.game.score, 0), sAll = room.sends.filter(s => s.kind === 'answer' && s.t === 's');
const per = new Map(); let over = 0; for (const s of sAll) { const k = s.name + '|' + Math.floor((s.at - mark.run) / 1000); per.set(k, (per.get(k) || 0) + 1); } for (const v of per.values()) if (v > 1) over++;
const errs = [board, ...tabs].flatMap(w => w.logs.filter(l => /^(error|jsdomError)/.test(l)));
console.log(`가짜 태블릿 ${N}대 · 모둠 ${G} · 한 판 ${LEN}초 · 가짜 방(늦음 40ms) — 들어온 사람 ${joined}/${N} · 같이 시작한 기기 ${started}/${N} · 끝 화면 ${ended}/${N}`);
console.log(`들어올 때(28대가 같은 1초에): 가장 바쁜 1초에 보낸 것 ${J.peak.sent} · 받은 것 ${J.peak.got} — ${kinds(J.peak.kinds)}`);
console.log(`달리는 동안: 가장 바쁜 1초에 보낸 것 ${R.peak.sent} · 받은 것 ${R.peak.got} — ${kinds(R.peak.kinds)} · 1초 평균 보낸 것 ${R.avg.toFixed(1)}`);
console.log(`한 사람이 같은 1초 칸에 점수를 두 번 넘게 보낸 적 ${over}번(점수 메시지 모두 ${sAll.length}개 · 태블릿이 낸 점수 변화는 그보다 훨씬 많다) · 칠판 합계 ${hostTotal} = 태블릿 합계 ${tabTotal} ${hostTotal === tabTotal ? '같음' : '다름'}`);
console.log(`한 판 통틀어 보낸 것 ${room.sends.length} · 구독 전에 보낸 것 ${room.bus.stats.early} · 콘솔 오류 ${errs.length}${errs.length ? ' — ' + errs.slice(0, 3).join(' | ') : ''}`);
const peak = Math.max(J.peak.sent, R.peak.sent); let code = (joined === N && started === N && ended === N && hostTotal === tabTotal && !errs.length) ? 0 : 1;
if (LIMIT === null) console.log(`가장 바쁜 1초 = ${peak}개. 한도(--limit=)를 주지 않아 넘는지는 판정하지 않았다 — Supabase 공식 문서의 「1초에 보낼 수 있는 메시지 수」를 넣어 다시 돌린다.`);
else { const ok = peak <= +LIMIT; console.log(`가장 바쁜 1초 ${peak}개 ${ok ? '≤' : '>'} 한도 ${LIMIT} → ${ok ? '안 넘음' : '넘음'}`); if (!ok) code = 1; }
room.close(); process.exit(code);
