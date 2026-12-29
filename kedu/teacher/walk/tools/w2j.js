/* 대본을 짧은 글로 쓰면 json 으로 바꾼다(json 이 원본, 짧은 글은 쓰고 고칠 때만).
   node w2j.js <글 파일>          → walk/src/<과목 묶음>/<차시>.json
   node w2j.js --back <차시> [파일]  json → 짧은 글(고칠 때 꺼내 쓴다. 파일을 안 주면 화면에)
   ── 글 쓰는 법 ──
   # g1s2_math:u4_l03                       첫 줄: 차시
   [s01] 그대로                               장을 그대로 둠
   [s06] 지나감                               혼자서는 쓸모없는 장을 건너뜀(선생님이 읽어 주는 장 · 발표할 친구 뽑기)
   [s04]                                      설명 장 — 한 줄이 한 걸음
   6이 10이 되려면 몇이 더 있어야 할까요? | 3 | *4 | 5      되묻기(* 가 답)
     ! 6에서 10까지 이어 세어 봐요. #일곱 여덟 아홉 열        틀렸을 때 도움말
     + 맞아요, 6과 4를 모으면 10이에요.                       맞혔을 때
   그래서 9를 4와 5로 갈라요. @panel:1                        짚기(@ 만 쓰면 그림 전체)
   집을 모두 몇 개 만들었을까요? ~                            궁금해하기(답을 받지 않음)
   줄 끝에 붙이는 것: @짚을 곳 · #같이 세기(빈칸으로 나눔) · %밝힐 말 / 밝힐 말 · >>차례 / 차례
   [s09] num = 6+9                            문제(칸이 여럿이면 = 3 ; 4*2). 수준별은 [s12|기본]
   들머리: …          물음: …          어긋남: …(원문과 어긋날 때만)
   ? 10의 짝 찾기 @opt:1                      묻는 단: 교사 기록에 쓸 이름, 짚을 곳. 다음 줄부터 물음 · ! · + (앞말: 도 됨)
     6이 10이 되려면 몇이 더 있어야 할까요? | 3 | *4 | 5
     ! … 
     + 맞아요, 4가 더 있으면 10이에요. => 10과 5를 모으면 얼마일까요?     (=> 는 좁혀 다시 묻는 본 물음. 없어도 됨)
   = 가르기 보여 주기 @panel:1                 보여 주는 단. 다음 줄에 말
     9를 4와 5로 갈라요. 6과 4를 더하면 10이에요.
   풀이: …          끝: 맞아요! …
   x near 1: …      x in 3 5: …      x in 5 after 2: …(사다리 두 단 뒤) · x any after 2: …(두 단을 다 본 뒤의 다른 답, 맨 끝 x any 앞에) · x in 32 from 2: …(앞 단은 이미 맞게 한 답 — 사다리를 둘째 단부터)      x opt 2: …(보기 2번, 1부터)      x missing: · x extra: · x both: (모두 고르기)
   x pair 1: …(왼쪽 1번) · x pair 1 to 3: · x item 2:(카드) · x at 1:(처음 어긋난 자리) · x part 1 near 1: · x part 2:(칸) · x top: x bottom: x swap: x form:(분수) · x any: …
   비움: 까닭                                  표준이 정하지 않아 비워 둘 때
   번호는 글에서 1부터, @ 뒤 번호는 0부터. 교사 기록 줄과 오답의 예(eg)는 도구가 채운다. */
'use strict';
const fs = require('fs'), L = require('./_lib'), G = require('./gate_walk'), H = require('./sheet');
const SHOW = /\s+(?:@([a-z]+:?\d*)?|#([가-힣 ]+)|%(.+?)|>>(.+?))$/;
function tail(t) { const o = {}; let m; t = t.trim(); for (let i = 0; i < 3; i++) { if ((m = /\s+@([a-z]+(?::\d+)?)?$/.exec(t))) o.point = m[1] ? { at: m[1] } : {}; else if ((m = /\s+#([가-힣 ]+)$/.exec(t))) o.count = { words: m[1].trim().split(/\s+/) }; else if ((m = /\s+%([^%]+)$/.exec(t))) o.hi = { words: m[1].split(/\s+\/\s+/).map(s => s.trim()) }; else if ((m = /\s+>>(.+)$/.exec(t))) o.seq = { steps: m[1].split(/\s+\/\s+/).map(s => s.trim()) }; else break; t = t.slice(0, m.index).trim(); } o.t = t; return o; }
function choices(t) { const i = t.search(/\s\|\s/); if (i < 0) return null; const c = t.slice(i).split(/\s\|\s/).map(s => s.trim()).filter(Boolean), num = c.every(x => /^\*?\d+$/.test(x)), v = (x) => num ? Number(x.replace(/^\*/, '')) : x.replace(/^\*/, ''), a = c.filter(x => x[0] === '*'); if (a.length !== 1) throw new Error('보기에서 답(*)은 하나여야 함: ' + t); return { q: t.slice(0, i).trim(), choices: c.map(v), answer: v(a[0]) }; }
function cand(Q, add) { // 오답의 예를 찾을 후보
  const n = (Q.key || Q.options || []).length, ok = Q.options ? Q.options.map((o, i) => o.correct ? i : -1).filter(i => i >= 0) : []; let c = [];
  if (Q.kind === 'pick') c = Q.options.map((_, i) => i).filter(i => !ok.includes(i)); else if (Q.kind === 'multi') { for (let b = 1; b < 1 << n; b++) { const s = []; for (let i = 0; i < n; i++) if (b >> i & 1) s.push(i); c.push(s); } c.sort((x, y) => Math.abs(x.length - ok.length) - Math.abs(y.length - ok.length)); }
  else if (Q.kind === 'match' || Q.kind === 'order') { const k = Q.key; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const s = k.slice(); [s[i], s[j]] = [s[j], s[i]]; c.push(s); } for (let r = 1; r < n; r++) c.push(k.map((_, i) => k[(i + r) % n])); if (n > 3) c.push(k.slice().reverse()); }
  else if (Q.kind === 'sort') { const B = Q.bins.length; for (let i = 0; i < n; i++) for (let d = 1; d < B; d++) c.push(Q.key.map((v, j) => j === i ? (v + d) % B : v)); c.push(Q.key.map(v => (v + 1) % B)); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c.push(Q.key.map((v, k) => k === i || k === j ? (v + 1) % B : v)); }
  else if (Q.kind === 'frac') { const [a, b] = Q.answer.split('/').map(Number); c = [[b + '/' + a], [(a + 1) + '/' + b], [Math.max(1, a - 1) + '/' + b], [a + '/' + (b + 1)], [a + '/' + 2 * b], [(a + 1) + '/' + (b + 2)], [String(a)]]; add.forEach(x => c.unshift([x])); }
  else { const v = Q.kind === 'num' ? [Number(Q.answer)] : Q.parts.map(p => Number(p.v)), D = [1, -1, 2, -2, 7, 13, 5, -5, 10, -10, 100, 23, 0.5, -0.5, 0.1]; const one = (x) => v.length === 1 && Q.kind === 'num' ? x : [x]; if (v.length === 1) c = add.map(Number).concat(D.map(d => v[0] + d)).filter(x => x >= 0).map(one); else { v.forEach((_, i) => add.map(Number).concat(D.map(d => v[i] + d)).filter(x => x >= 0).forEach(x => c.push(v.map((y, j) => j === i ? x : y)))); c.push(v.map(x => x + 3)); c.push(v.slice().reverse()); } }
  const w = JSON.stringify(Q.kind === 'pick' ? ok[0] : Q.kind === 'multi' ? ok : Q.kind === 'frac' ? [Q.answer] : Q.key || (Q.kind === 'num' ? Number(Q.answer) : Q.parts.map(p => Number(p.v)))); return c.filter(x => JSON.stringify(x) !== w);
}
function when(t) { const o = {}, w = t.trim().split(/\s+/); for (let i = 0; i < w.length;) { const k = w[i++]; if (['any', 'missing', 'extra', 'both', 'top', 'bottom', 'swap', 'form'].includes(k)) o[k] = true; else if (k === 'near') o.near = Number(w[i++]); else if (['opt', 'pair', 'to', 'item', 'at', 'part', 'from'].includes(k)) o[k] = Number(w[i++]) - 1; else if (k === 'after') o.afterStep = Number(w[i++]); else if (k === 'in') { o.in = []; while (i < w.length && /^[\d./]+$/.test(w[i])) { o.in.push(/\//.test(w[i]) ? w[i] : Number(w[i])); i++; } } else throw new Error('모르는 when 「' + k + '」: ' + t); } return o; }
function parse(text) {
  const ls = text.split(/\r?\n/).filter(l => l.trim() && !/^\/\//.test(l.trim())), h = /^#\s*(\S+)/.exec(ls[0]); if (!h) throw new Error('첫 줄은 「# 차시」'); const K = L.parseKey(h[1]), pj = L.expand(K), S = Object.fromEntries(pj.slides.map(s => [s.id, s])), w = { schema: 'walk/1', lesson: K.key, data: 'kedu/teacher/data/' + K.unit + '.js', title: pj.meta.title, band: K.band, tone: '해요', slides: {}, problems: {} }; let cur = null, P = null, ask = null, rung = null;
  const setAsk = (o, c) => { o.choices = c.choices; o.answer = c.answer; ask = o; };
  ls.slice(1).forEach((l0, no) => { const l = l0.trim(), err = (m) => { throw new Error((no + 2) + '째 줄: ' + m + ' — ' + l); }; try {
    let m = /^\[([^\]]+)\]\s*(.*)$/.exec(l); if (m) { const id = m[1], r = m[2].trim(), s = S[id.split('|')[0]]; if (!s) err('화면에 없는 장'); cur = P = ask = rung = null; if (r === '그대로' || r === '지나감') { w.slides[id] = r === '그대로' ? { keep: true } : { pass: true }; return; } if (s.learn || s.lv) { const Q = H.learnOf(s, id); if (!Q) err('그런 수준이 없음'); const k = Q.kind === 'nums' && Q.parts.length === 1 ? 'num' : Q.kind, z = /^([a-z]+)?\s*(?:=\s*(.+))?$/.exec(r); if (z && z[1] && z[1] !== k) err('이 문제의 꼴은 ' + k); P = w.problems[id] = { kind: k, ladder: [], wrong: [] }; P._Q = Q; if (z && z[2]) P.check = k === 'num' ? z[2].trim() : z[2].split(';').map(x => x.trim()); if (k === 'self') delete P.wrong; } else cur = w.slides[id] = { beats: [] }; return; }
    if ((m = /^비움:\s*(.+)$/.exec(l))) { w.skip = w.skip || {}; const id = P ? Object.keys(w.problems).pop() : Object.keys(w.slides).pop(); w.skip[id] = m[1]; if (P) delete w.problems[id]; else w.slides[id] = { keep: true }; P = cur = null; return; }
    if (l[0] === '!') { if (!ask) err('물음 없이 도움말이 나옴'); const o = tail(l.slice(1)); ask.help = { say: o.t }; ['count', 'hi', 'seq'].forEach(k => { if (o[k]) ask.help[k] = o[k]; }); if (o.point) err('도움말에는 짚을 곳을 못 씀'); return; }
    if (l[0] === '+' ) { if (!ask) err('물음 없이 맞힘 말이 나옴'); const [a, b] = l.slice(1).split('=>').map(x => x.trim()); if (P) { ask.right = { say: a }; if (b) ask.right.newQ = b; else ask.right.lead = '그럼'; } else { if (b) err('=> 는 문제에서만'); ask.right = a; } return; }
    if (cur) { const c = choices(l), o = tail(c ? c.q : l.replace(/\s~$/, '')), b = { say: o.t }; ['point', 'count', 'hi', 'seq'].forEach(k => { if (o[k]) b[k] = o[k]; }); if (/\s~$/.test(l)) b.wonder = true; if (c) { b.ask = {}; setAsk(b.ask, c); } cur.beats.push(b); return; }
    if (!P) err('어느 장인지 모름'); if ((m = /^(들머리|물음|어긋남|풀이|끝|앞말):\s*(.+)$/.exec(l))) { if (m[1] === '앞말') { rung.pre = m[2]; return; } P[{ 들머리: 'intro', 물음: 'q', 어긋남: 'srcIssue', 풀이: 'solution', 끝: 'done' }[m[1]]] = m[2]; return; }
    if ((m = /^([?=])\s+(.+)$/.exec(l))) { const o = tail(' ' + m[2]); rung = m[1] === '?' ? { type: 'ask', label: o.t, name: o.t } : { type: 'show', label: o.t }; if (o.point) rung.point = o.point; P.ladder.push(rung); ask = null; return; }
    if ((m = /^x\s+([^:]+):\s*(.+)$/.exec(l))) { P.wrong.push({ when: when(m[1]), say: m[2] }); return; }
    if (rung && rung.type === 'ask' && !rung.q) { const c = choices(l); if (!c) err('묻는 단에는 보기가 있어야 함'); const o = tail(c.q); if (o.point) rung.point = o.point; rung.q = o.t; setAsk(rung, c); return; } if (rung && rung.type === 'show' && !rung.say) { const o = tail(l); rung.say = o.t; ['count', 'hi', 'seq', 'point'].forEach(k => { if (o[k]) rung[k] = o[k]; }); rung.lead = '이제'; return; } err('무슨 줄인지 모름');
  } catch (e) { throw new Error(/째 줄/.test(e.message) ? e.message : (no + 2) + '째 줄: ' + e.message); } });
  Object.keys(w.problems).forEach(id => { const p = w.problems[id], Q = p._Q; delete p._Q; const add = (p.wrong || []).flatMap(r => r.when.in || []); if (p.wrong) { const cs = cand(Q, add); p.wrong.forEach((r, i) => { const rung = r.when.afterStep !== undefined ? r.when.afterStep : -1, e = cs.find(c => p.wrong.findIndex(x => G.ENG.ruleHit(x.when, Q, c, rung)) === i); if (e === undefined) throw new Error(id + ' 오답 반응 ' + (i + 1) + ': 이 반응이 나오는 답이 없음(앞 규칙에 가려졌거나 없는 경우): ' + JSON.stringify(r.when)); r.eg = p.kind === 'num' && Array.isArray(e) ? e[0] : e; }); } p.advice = [p.kind === 'self' ? '생각하는 물음을 거쳐 스스로 답함' : '도움 없이 혼자 풂'].concat(p.ladder.map(r => '한 번 더: ' + r.label), [p.kind === 'self' ? '정답을 보고 생각을 견줌' : '풀이를 같이 보고 비슷한 문제를 다시']); });
  const c = H.chal(K); if (c) w.more = { label: '심화 문제 더 풀기', set: c }; return { K, w };
}
function back(w) {
  const o = ['# ' + w.lesson], K = L.parseKey(w.lesson), tl = (b) => (b.point ? ' @' + (b.point.at || '') : '') + (b.count ? ' #' + b.count.words.join(' ') : '') + (b.hi ? ' %' + b.hi.words.join(' / ') : '') + (b.seq ? ' >>' + b.seq.steps.join(' / ') : ''), ch = (a) => ' | ' + a.choices.map(c => (c === a.answer ? '*' : '') + c).join(' | ');
  L.expand(K).slides.forEach(s => { const x = w.slides[s.id]; if (x) { if (x.keep || x.pass) o.push('[' + s.id + '] ' + (x.keep ? '그대로' : '지나감')); else { o.push('[' + s.id + ']'); x.beats.forEach(b => { o.push(b.say + tl(b) + (b.wonder ? ' ~' : '') + (b.ask ? ch(b.ask) : '')); if (b.ask) o.push('  ! ' + b.ask.help.say + tl(b.ask.help), '  + ' + b.ask.right); }); } } if (w.skip && w.skip[s.id]) o.push('비움: ' + w.skip[s.id]);
    Object.keys(w.problems).filter(k => k.split('|')[0] === s.id).forEach(k => { const p = w.problems[k]; o.push('[' + k + '] ' + p.kind + (p.check ? ' = ' + [].concat(p.check).join(' ; ') : '')); if (p.intro) o.push('들머리: ' + p.intro); o.push('물음: ' + p.q); if (p.srcIssue) o.push('어긋남: ' + p.srcIssue); p.ladder.forEach(r => { o.push((r.type === 'ask' ? '? ' : '= ') + r.label + (r.point ? ' @' + (r.point.at || '') : '')); if (r.pre) o.push('  앞말: ' + r.pre); if (r.type === 'ask') o.push('  ' + r.q + ch(r), '  ! ' + r.help.say + tl(r.help), '  + ' + r.right.say + (r.right.newQ ? ' => ' + r.right.newQ : '')); else o.push('  ' + r.say + tl(Object.assign({}, r, { point: null }))); }); o.push('풀이: ' + p.solution, '끝: ' + p.done);
      (p.wrong || []).forEach(r => { const z = r.when, q = Object.keys(z).filter(k => k !== 'afterStep').map(k => z[k] === true ? k : k === 'in' ? 'in ' + z.in.join(' ') : k + ' ' + (k === 'near' ? z[k] : z[k] + 1)); if (z.afterStep !== undefined) q.push('after ' + z.afterStep); o.push('x ' + q.join(' ') + ': ' + r.say); }); }); }); return o.join('\n') + '\n';
}
module.exports = { parse, back };
if (require.main === module) { const A = process.argv.slice(2); if (A[0] === '--back') { const t = back(L.readWalk(L.parseKey(A[1]))); if (A[2]) fs.writeFileSync(A[2], t); else console.log(t); } else { let r; try { r = parse(fs.readFileSync(A[0], 'utf8')); } catch (e) { console.log('✗ ' + e.message); process.exit(1); } const f = L.srcPath(r.K); fs.mkdirSync(require('path').dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(r.w, null, 1)); console.log(f); const g = G.gate(r.w); g.fails.forEach(x => console.log('  실패 ' + x)); g.warns.forEach(x => console.log('  알림 ' + x)); console.log(r.K.key + ' 게이트 실패 ' + g.fails.length + ' · 알림 ' + g.warns.length + (g.stats ? ' | 걸음 ' + g.stats.beats + ' 되묻기 ' + g.stats.asks + ' 사다리 ' + g.stats.rungs : '')); process.exit(g.fails.length ? 1 : 0); } }
