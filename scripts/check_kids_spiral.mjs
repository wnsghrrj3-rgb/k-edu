// 큰 나선 검사(86번 11절): node --no-warnings scripts/check_kids_spiral.mjs. 여러 아이로 예순 주와 돌아보는 열두 주를 끝까지 산다
import { live, badRound, D, Q, S } from './kids_course/child.mjs';
const bad = [], no = (k, s) => bad.push(`[${k}] ${s}`), rnd = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 100; };
const KIDS = { '보통 아이': { han: (n) => Math.min(11, 1 + Math.floor(n / 12)) }, '한글 3단계를 안 연 아이': { han: () => 1 }, '한글 7단계를 안 연 아이': { han: () => 5 }, '영어를 안 연 아이': { han: () => 9, eng: () => false }, '자주 틀리는 아이': { han: (n) => Math.min(11, 1 + Math.floor(n / 20)), wrong: (id, n) => rnd(id + n) < 30 }, '가끔 건너뛰는 아이': { han: () => 9, skip: (id, n) => rnd(n + id) < 20 }, '더 쉽게': { han: () => 5, tune: (n) => (n === 3 ? -1 : 0), days: 520 }, '더 어렵게': { han: () => 9, tune: (n) => (n === 8 ? 1 : 0), wrong: (id, n) => rnd(id + n) < 10 } };
for (const [name, k] of Object.entries(KIDS)) {
  let top = 0, last = '', lastWk = 0, late = 0, rep = 0, days60 = 0; const kinds = {}, ways = {};
  const w = live(k.days || 366, { ...k, onDay({ P, plays, n, before, c }) {
    if (P.wk <= 60) days60 = n; const ids = new Set(plays.map((x) => x.id)); P.fresh.forEach((x) => ids.add(x)); if (P.gather) P.gather.ids.forEach((x) => ids.add(x)); top = Math.max(top, ids.size); if (ids.size > 7) no(name, `${n}일째 낱말 ${ids.size}`); if (Q.countOf(P) > 7) no(name, `${n}일째 셈 ${Q.countOf(P)}`); kinds[P.kind] = (kinds[P.kind] || 0) + 1;
    for (const p of plays) { ways[p.way] = (ways[p.way] || 0) + 1; p.R.forEach((r) => badRound(r).forEach((e) => no(name, `${n}일째 ${D.W[p.id].ko} 겹${p.L} ${p.way}: ${e}`)));
      if (p.kind === 'deep' && P.kind !== 'board') { const b = before[p.id]; if (!b) no(name, `${n}일째 ${D.W[p.id].ko}: 첫 겹을 안 했는데 깊어진다`); else if (p.L > b.l + 1) no(name, `${n}일째 ${D.W[p.id].ko}: 겹 ${b.l} → ${p.L}`); if (b && p.L === b.l) rep++; }
      if (/[34]$/.test(p.way) && !/^R/.test(p.way)) { const W = D.W[p.id], s = JSON.stringify(p.R), Ps = [...W.p3, ...W.p4].filter((x) => s.includes(x.s) && (x.need || []).some((y) => !Q.met(c.w, y))); Ps.forEach((x) => { if (p.R.some((r) => r.say === x.s || r.done === x.s)) no(name, `${n}일째 아직 안 만난 말 「${x.s}」`); }); } }
    if (P.gather) { if (P.gather.game === last && P.wk === lastWk + 1) no(name, `${P.wk}주 모으기 놀이가 잇달아 ${last}`); last = P.gather.game; lastWk = P.wk; } late = Math.max(late, c.w.late.length); } });
  const L = [1, 2, 3, 4, 5].map((q) => Object.values(w.m).filter((x) => x.l === q).length), t = Q.tally(w); if (w.wk < 61) no(name, `예순 주를 못 마쳤다(${w.wk}주)`); if (Object.keys(w.m).length < (k.skip || k.tune ? 280 : 288)) no(name, `만난 낱말 ${Object.keys(w.m).length}`);
  console.log(`${name}: ${w.wk}주까지 · 예순 주에 ${days60}일 · 하루 가장 많은 낱말 ${top} · 만난 낱말 ${Object.keys(w.m).length} · 마친 겹(1~5) ${L.join('/')} · 익힌 ${t.done} · 앞 겹 되풀이 ${rep} · 밀린 낱말 가장 많을 때 ${late}\n   날 ${JSON.stringify(kinds)}\n   방식 ${JSON.stringify(ways)}`);
}
// 오래 쉬다 온 날: 새 낱말 없이 다시 만나기만 넷, 그 주의 날은 넘어가지 않는다
{ let ok = 0; live(24, { rest: (n) => n === 20, onDay({ P, w, n }) { if (n === 20) { if (P.kind !== 'rest' || P.fresh.length || P.again.length !== 4) no('쉬다 온 날', JSON.stringify(P)); ok = w.d + '|' + w.wk; } if (n === 21 && ok !== w.d + '|' + w.wk) no('쉬다 온 날', '주가 넘어갔다'); } }); }
// 닮은 글자는 둘 다 첫 겹을 지난 뒤에 둘째 겹에서 나란히(5절)
{ const wk = {}; S.weeks.forEach((x) => x.letters.forEach((l) => { (wk[l.ch] = wk[l.ch] || {})[l.layer] = x.week; })); globalThis.__letters = wk; for (const [ch, l] of Object.entries(wk)) if (!(l[1] < l[2] && l[2] < l[3] && l[3] < l[4])) no('글자', `${ch} 겹의 차례 ${JSON.stringify(l)}`); }
if (bad.length) { console.log('막힘', bad.length); console.log([...new Set(bad)].slice(0, 50).join('\n')); process.exit(1); } console.log('통과');
