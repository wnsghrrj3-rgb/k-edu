/* 차시의 펼친 장을 내보낸다.
   node sheet.js <차시>          답을 뺀 문제지 → ../out/<차시>.문제지.json (푸는 이). 본 물음 · 보기 · 그림 자료 · 사다리의 작은 물음과 보기 · 설명 걸음의 되묻기
   node sheet.js --full <차시>   장 종류 · 글 · 그림 · 답 받는 꼴 · 정답 · 풀이까지 화면에 찍는다(쓰는 이 · 읽는 이). --json 을 붙이면 자료 그대로 */
'use strict';
const fs = require('fs'), L = require('./_lib');
const bare = (t) => String(t == null ? '' : t).replace(/<svg[\s\S]*?<\/svg>/g, '[그림]').replace(/<\/?[a-zA-Z][^>]*>/g, ' ').replace(/\s+\n/g, '\n').trim(), txt = (x) => typeof x === 'string' ? bare(x) : x && typeof x === 'object' ? bare(x.text || x.t || x.label || JSON.stringify(x)) : String(x);
const FMT = { pick: '보기 번호 하나(1부터)', multi: '보기 번호 목록(1부터)', num: '수', nums: '칸 차례대로 수 목록', frac: '「분자/분모」 글', match: '왼쪽 차례대로 오른쪽 번호 목록(1부터)', sort: '카드 차례대로 통 번호 목록(1부터)', order: '놓을 차례대로 카드 번호 목록(1부터)', self: '짧은 글(채점하지 않음)' };
const cleanFig = (f) => JSON.parse(JSON.stringify(f, (k, v) => ['note', 'hi', 'ans', 'answer'].includes(k) ? undefined : v));
function learnOf(s, k) { return s.lv ? s.lv.levels[k.split('|')[1]] : s.learn; }
function front(s, k) { // 아이가 보는 것
  const Q = learnOf(s, k), d = s.data, lv = s.lv ? d.levels[k.split('|')[1]] : null, o = { id: k, kind: Q.kind === 'nums' && Q.parts.length === 1 ? 'num' : Q.kind, 답꼴: FMT[Q.kind === 'nums' && Q.parts.length === 1 ? 'num' : Q.kind], 화면글: [bare(d.title), txt(d.scenario && d.scenario.body || ''), txt(d.context || ''), lv ? bare(lv.q) : bare(d.question || d.challenge || '')].filter(Boolean).join('\n') };
  if (d.unit) o.단위 = d.unit; if (Q.options) o.보기 = Q.options.map((x, i) => (i + 1) + '. ' + txt(x)); if (Q.left) { o.왼쪽 = Q.left.map((x, i) => (i + 1) + '. ' + txt(x)); o.오른쪽 = Q.right.map((x, i) => (i + 1) + '. ' + txt(x)); } if (Q.bins) o.통 = Q.bins.map((x, i) => (i + 1) + '. ' + txt(x)); if (Q.items) o.카드 = Q.items.map((x, i) => (i + 1) + '. ' + txt(x)); if (Q.parts && Q.parts.length > 1) o.칸 = Q.parts.map(p => (p.pre || '') + ' [ ] ' + (p.unit || '') + (p.post || '')); const f = (lv && lv.fig) || d.fig; if (f) o.그림 = cleanFig(f); return o;
}
const keysOf = (pj) => pj.slides.flatMap(s => s.lv ? Object.keys(s.lv.levels).map(v => [s, s.id + '|' + v]) : s.learn ? [[s, s.id]] : []);
const show = (h) => h ? Object.assign({ 말: h.say }, h.count ? { 같이세기: h.count.words } : {}) : undefined;
function blind(K) {
  const pj = L.expand(K); let w = null; try { w = L.readWalk(K); } catch (e) { } const out = { 차시: K.key, 제목: pj.meta.title, 문제: [], 사다리: [], 되묻기: [] };
  keysOf(pj).forEach(([s, k]) => { const o = front(s, k), p = w && w.problems[k]; if (p) { o.본물음 = p.q; if (p.intro) o.들머리 = p.intro; p.ladder.forEach((r, i) => { if (r.type === 'ask') out.사다리.push(Object.assign({ id: k + '#' + (i + 1), 본물음: p.q, 앞단: p.ladder.slice(0, i).map(x => x.type === 'ask' ? x.q + ' → 맞혔음' : x.say), 물음: r.q, 보기: r.choices }, r.point ? { 짚는곳: r.point.at || '그림 전체' } : {}, r.pre ? { 앞말: r.pre } : {})); }); } out.문제.push(o); });
  if (w) pj.slides.forEach(s => { const x = w.slides[s.id]; if (x && x.beats) x.beats.forEach((b, i) => { if (b.ask) out.되묻기.push({ id: s.id + '@' + (i + 1), 앞말: x.beats.slice(0, i).map(y => y.say), 물음: b.say, 보기: b.ask.choices, 화면글: strings(s) }); }); }); return out;
}
const strings = (s) => { const out = []; (function f(x, k) { if (['from', 'note', 'k', 'type'].includes(k)) return; if (typeof x === 'string') out.push(bare(x)); else if (typeof x === 'number') out.push(String(x)); else if (x && typeof x === 'object') for (const j in x) f(x[j], isNaN(j) ? j : k); })(s.data, ''); return out.filter(Boolean).join(' / ').slice(0, 900); };
function full(K) {
  const pj = L.expand(K), out = ['# ' + K.key + ' · ' + pj.meta.title + ' · ' + K.band + ' · 장 ' + pj.slides.length + '개', '짚을 곳: 없음(그림 전체) · panel:N · row:N · flow:N · item:N · right · wrong · lead · q · ctx · scene · opt:N · left:N · card:N · bin:N · slot:N · box:N (모두 0부터)'];
  pj.slides.forEach(s => { const d = Object.assign({}, s.data); const fig = d.fig; delete d.fig; out.push('\n## ' + s.id + ' [' + s.block + ']' + (s.learn ? ' ← 문제 · ' + (s.learn.kind) : s.lv ? ' ← 수준별 문제' : '')); out.push(JSON.stringify(d)); if (fig) out.push('그림: ' + JSON.stringify(fig).slice(0, 2500)); const q = (k, Q) => { const kind = Q.kind === 'nums' && Q.parts.length === 1 ? 'num' : Q.kind; out.push('- 문제 「' + k + '」 kind=' + kind + ' · ' + JSON.stringify(Object.assign({}, Q, { kind: undefined, pts: undefined, open: Q.open || undefined }))); if (Q.key) out.push('  정답: ' + (Q.kind === 'match' ? Q.key.map((j, i) => txt(Q.left[i]) + ' ↔ ' + txt(Q.right[j])) : Q.kind === 'sort' ? Q.key.map((b, i) => txt(Q.items[i]) + ' → ' + txt(Q.bins[b])) : Q.key.map(i => txt(Q.items[i]))).join(' · ')); }; if (s.lv) Object.keys(s.lv.levels).forEach(v => q(s.id + '|' + v, s.lv.levels[v])); else if (s.learn) q(s.id, s.learn); }); return out.join('\n');
}
const chal = (K) => { const p = 'kedu/worksheet/data/g' + K.g + '_' + K.t + '_' + ({ korean: 'kor', science: 'sci', social: 'soc' }[K.s] || K.s) + '_u' + K.u + '_L' + K.l.split('_l')[1].toUpperCase() + '_challenge.json'; return fs.existsSync(L.ROOT + '/' + p) ? p : null; };
module.exports = { blind, full, keysOf, learnOf, txt, chal };
if (require.main === module) { const A = process.argv.slice(2), K = L.parseKey(A.find(a => !a.startsWith('--'))); if (A.includes('--full')) { console.log(A.includes('--json') ? JSON.stringify(L.expand(K), null, 1) : full(K)); console.log('\n심화 묶음(more.set): ' + (chal(K) || '없음 — more 를 쓰지 않음')); } else { const f = L.outPath(K, '.문제지.json'); fs.writeFileSync(f, JSON.stringify(blind(K), null, 1)); console.log(f); } }
