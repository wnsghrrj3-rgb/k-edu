#!/usr/bin/env node
'use strict';
/* 점검 결과표 만들기 — fixes/*.json(고친 것) · out/decisions.jsonl(판정) → 결과 폴더의 md 셋
 * node audit/worksheet/report.js <결과 폴더>
 * 어디는 「N학년 N학기 과목 N단원 …」 사람 이름으로만 쓴다(세트 코드 · u3 같은 약어 없이). */
const fs = require('fs'), path = require('path'), L = require('./lib');
const OUT = process.argv[2]; if (!OUT) { console.log('결과 폴더를 주세요'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });
const sets = {}; const getSet = s => sets[s] || (sets[s] = Object.assign(JSON.parse(fs.readFileSync(path.join(L.DATA, s + '.json'), 'utf8')), { set: s }));
const SO = { kor: 0, math: 1, soc: 2, sci: 3 };
const order = (a, b) => { const x = L.unitOf(a), y = L.unitOf(b); return x.g - y.g || x.s - y.s || (SO[x.subj] ?? 9) - (SO[y.subj] ?? 9) || x.u - y.u || a.localeCompare(b); };
const where = (set, seq, alt) => { let lab; try { lab = L.setLabel(getSet(set)); } catch (e) { lab = L.unitLabel(set); } lab = lab.replace(L.unitLabel(set) + ' ', ''); return `${lab} ${seq}번${alt ? `(바꾼 문제 ${alt})` : ''}`; };
const parseId = id => { const m = String(id).replace(/^#/, '').match(/^([^#]+)#(\d+)(?:~alt(\d+))?/); if (!m) return null; let s = m[1]; if (!fs.existsSync(path.join(L.DATA, s + '.json')) && fs.existsSync(path.join(L.DATA, 'tb_' + s + '.json'))) s = 'tb_' + s; return { set: s, seq: +m[2], alt: m[3] ? +m[3] : 0 }; };
/* 글 안에 남은 코드 꼴을 사람 말로 */
const KIND = { basic: '차시 학습지', challenge: '도전 학습지' };
const clean = t => String(t || '')
  .replace(/(?:tb_)?g\d(?:_\d)?_[a-z]+_u(\d+)_L0?(\d+)_(basic|challenge)/g, (_, u, l, k) => `${u}단원 ${l}차시 ${KIND[k]}`)
  .replace(/(?:tb_)?g\d(?:_\d)?_[a-z]+_u(\d+)_review_([a-d])/g, (_, u, f) => `${u}단원 단원 평가 ${f.toUpperCase()}형`)
  .replace(/\bL0?(\d+)_(basic|challenge)/g, (_, l, k) => `${l}차시 ${KIND[k]}`).replace(/\breview_([a-d])\b/g, (_, f) => `단원 평가 ${f.toUpperCase()}형`)
  .replace(/#(\d+)~alt(\d+)/g, ' $1번(바꾼 문제 $2)').replace(/#(\d+)~(\d)\b/g, ' $1번(바꾼 문제 $2)').replace(/~alt(\d+)/g, '(바꾼 문제 $1)').replace(/#(\d+)/g, ' $1번')
  .replace(/\bu(\d+)\b/g, '$1단원').replace(/\|/g, '/').replace(/\n/g, ' ');
const cut = (t, n) => { t = clean(t); return t.length > n ? t.slice(0, n - 1) + '…' : t; };

/* ── 고친 것 ── */
const fixes = [];
for (const f of fs.readdirSync(path.join(__dirname, 'fixes'))) for (const r of JSON.parse(fs.readFileSync(path.join(__dirname, 'fixes', f), 'utf8'))) fixes.push(r);
const HAND = [   /* hand_edits.js — 그림 수치 */
  ...['L07_basic#1~1', 'L07_basic#3', 'L07_basic#3~1', 'L07_basic#3~2', 'L07_basic#4', 'L07_basic#4~1', 'L07_basic#5', 'L07_basic#6', 'L07_basic#7', 'L07_challenge#3', 'L07_challenge#7', 'L07_challenge#9', 'review_a#13', 'review_b#4', 'review_b#13', 'review_c#4', 'review_c#13', 'review_d#4', 'review_d#13']
    .map(k => { const m = k.match(/^(.+)#(\d+)(?:~(\d))?$/); return { set: 'tb_g2_2_math_u4_' + m[1], seq: +m[2], alt: m[3] ? +m[3] : 0, path: '그림', from: '독서 8~10시 · 잠 11~12시', to: '독서 7~10시 · 잠 10~12시', why: '생활 계획표 그림이 문제·답·해설(독서 오후 7시부터 3시간, 잠 10시간)과 다름 — 그림 사이에 빈칸 두 곳', src: '그림 수치' }; }),
  { set: 'g1_math_u1_review_a', seq: 7, alt: 0, path: '그림', from: '버스 6대', to: '버스 7대', why: '그림 6개를 6개로 바르게 셌는데 정답이 「하나를 빠뜨리고 세었어요」 — 그림을 7개로(발문·해설 숫자도 함께 고침)', src: '그림 수치' },
];
fixes.push(...HAND);
const SRC = r => /수 뒤/.test(r.src) ? '수 뒤 조사' : /단위 뒤/.test(r.src) ? '단위 뒤 조사' : /낱말/.test(r.src) ? '낱말 · 조사 오탈자' : /해설 정답 말/.test(r.src) ? '해설 끝 정답 말 깨짐' : r.src === '그림 수치' ? '그림 수치' : r.src === '검사기' ? '규칙 검사(띄어쓰기 · 형식)' : '읽고 찾은 오류';
const byUnit = {}; for (const r of fixes) (byUnit[L.unitOf(r.set).key] = byUnit[L.unitOf(r.set).key] || []).push(r);
const ukeys = Object.keys(byUnit).sort((a, b) => order(byUnit[a][0].set, byUnit[b][0].set));
let md = `# 고친 것 — 케이학습지 전수 점검 2026-12-15\n\n모두 ${fixes.length}곳 · ${ukeys.length}개 단원. 한 줄 = 한 칸(발문 · 보기 · 해설 …)의 고침. 단원마다 k-edu 커밋 하나(커밋 제목에 학년 · 학기 · 과목 · 단원).\n\n`;
const cat = {}; fixes.forEach(r => cat[SRC(r)] = (cat[SRC(r)] || 0) + 1);
md += '| 갈래 | 곳 |\n|---|---|\n' + Object.entries(cat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`).join('\n') + '\n\n';
for (const k of ukeys) {
  const rs = byUnit[k].sort((a, b) => order(a.set, b.set) || a.seq - b.seq || (a.alt || 0) - (b.alt || 0));
  md += `## ${L.unitLabel(rs[0].set)} — ${rs.length}곳\n\n| 어디 | 무엇 | 고침 |\n|---|---|---|\n`;
  for (const r of rs) md += `| ${where(r.set, r.seq, r.alt)} | ${cut(r.why || SRC(r), 90)} | ${r.path === 'correct' ? `정답 ${r.from}번 → ${r.to}번` : `「${cut(r.from, 60)}」 → 「${cut(r.to, 60)}」`} |\n`;
  md += '\n';
}
fs.writeFileSync(path.join(OUT, '고친것.md'), md);

/* ── 판단 대기 · 오류 아님 ── */
const D = fs.readFileSync(path.join(__dirname, 'out', 'decisions.jsonl'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => JSON.parse(l));
const J = D.filter(d => d.verdict === 'judge').map(d => Object.assign(d, { k: parseId(d.id) })).filter(d => d.k);
const jb = {}; for (const d of J) (jb[L.unitOf(d.k.set).key] = jb[L.unitOf(d.k.set).key] || []).push(d);
const jkeys = Object.keys(jb).sort((a, b) => order(jb[a][0].k.set, jb[b][0].k.set));
let jm = `# 판단 대기 — 케이학습지 전수 점검 2026-12-15\n\n고치지 않고 올려 둔 것(문항 수준 · 표현 바꾸기 · 문항 교체 · 교과서 원문 확인이 필요한 것). 모두 ${J.length}건 · ${jkeys.length}개 단원.\n「판단」 칸이 사람이 정할 거리, 「찾은 내용」 칸이 읽은 사람이 적은 것.\n\n`;
const jn = {}; J.forEach(d => { const n = d.note || d.msg; jn[n] = (jn[n] || 0) + 1; });
jm += '## 많이 나온 판단 거리\n\n| 건 | 판단 |\n|---|---|\n' + Object.entries(jn).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `| ${v} | ${cut(k, 140)} |`).join('\n') + '\n\n';
for (const k of jkeys) {
  const rs = jb[k].sort((a, b) => order(a.k.set, b.k.set) || a.k.seq - b.k.seq || a.k.alt - b.k.alt);
  jm += `## ${L.unitLabel(rs[0].k.set)} — ${rs.length}건\n\n| 어디 | 판단 | 찾은 내용 |\n|---|---|---|\n`;
  for (const d of rs) jm += `| ${where(d.k.set, d.k.seq, d.k.alt)} | ${cut(d.note || '', 110)} | ${cut(d.msg, 150)} |\n`;
  jm += '\n';
}
fs.writeFileSync(path.join(OUT, '판단대기.md'), jm);
const R = D.filter(d => d.verdict === 'reject').map(d => Object.assign(d, { k: parseId(d.id) })).filter(d => d.k);
let rm = `# 오류 아님으로 본 것 — ${R.length}건\n\n읽은 사람이 적었지만 확인해 보니 오류가 아니라 고치지 않은 것.\n\n| 어디 | 적은 내용 | 오류 아닌 까닭 |\n|---|---|---|\n`;
for (const d of R.sort((a, b) => order(a.k.set, b.k.set) || a.k.seq - b.k.seq)) rm += `| ${L.unitLabel(d.k.set)} ${where(d.k.set, d.k.seq, d.k.alt)} | ${cut(d.msg, 120)} | ${cut(d.note || '', 80)} |\n`;
fs.writeFileSync(path.join(OUT, '오류아님.md'), rm);
console.log('고친 것', fixes.length, '곳 ·', ukeys.length, '단원 / 판단 대기', J.length, '건 ·', jkeys.length, '단원 / 오류 아님', R.length);
console.log(JSON.stringify(cat));
