'use strict';
/* 수 + 단위 뒤 조사 — 단위 말의 받침으로 고른다(250점 → 「250점이면」 · 2명 → 「2명으로」)
 * 단위는 정해 둔 목록만 본다. ㄹ 받침(일·달·줄·칼…) 뒤 「(으)로」 는 「로」. */
const bat = c => { const k = c.charCodeAt(0) - 0xAC00; return k >= 0 && k < 11172 ? k % 28 : -1; };   /* 0 없음 · 8 ㄹ */
const HUNITS = ['점', '권', '명', '개', '장', '원', '번', '송이', '마리', '살', '층', '칸', '줄', '쪽', '병', '봉지', '상자', '묶음', '자루', '대', '그루', '켤레', '컵', '통', '판', '분', '초', '시간', '일', '주', '년', '달', '시', '도', '배', '가지', '쌍', '모', '단', '척', '채', '벌', '알', '조각', '사람', '모둠', '반', '학년', '팀', '곳', '군데', '걸음', '바퀴', '회', '등', '위', '킬로미터', '미터', '센티미터', '밀리미터', '리터', '밀리리터', '킬로그램', '그램', '톤', '제곱미터'];
const LUNITS = { 'kg': 8 /*ㅁ 이지만 ㄹ 아님 → 받침 있음*/ , 'g': 8, 't': 4, 'cm': 0, 'mm': 0, 'km': 0, 'm': 0, 'L': 0, 'mL': 0, 'cm²': 0, 'm²': 0, 'km²': 0, 'cm³': 0, 'm³': 0, '°': 0, '%': 0 };
/* LUNITS 값: 0 받침 없음 · 그 밖 = 받침 있음(ㄹ 아님). kg·g 은 「그램」의 ㅁ → 16(ㅁ) 로 둔다 */
LUNITS.kg = 16; LUNITS.g = 16; LUNITS.t = 4;
const PAIRS = [['이면', '면'], ['이라서', '라서'], ['이에요', '예요'], ['으로', '로'], ['이라고', '라고'], ['이나', '나'], ['이랑', '랑']];
const PJ = PAIRS.flat().sort((a, b) => b.length - a.length).join('|');
const HU = HUNITS.slice().sort((a, b) => b.length - a.length).join('|');
const LU = Object.keys(LUNITS).sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const RE = new RegExp('(?<![\\d.,])(\\d[\\d,]*(?:\\.\\d+)?)(\\s?)(' + HU + '|' + LU + ')(' + PJ + ')(?![가-힣])', 'g');
function check(t) {
  const out = []; let m; RE.lastIndex = 0;
  while ((m = RE.exec(t))) {
    const [all, num, sp, unit, j] = m;
    const b = unit in LUNITS ? LUNITS[unit] : bat(unit.slice(-1)); if (b < 0) continue;
    const pr = PAIRS.find(p => p.includes(j)); let want = b ? pr[0] : pr[1];
    if (pr[0] === '으로' && b === 8) want = '로';
    if (!b && j !== '이에요' && j !== '으로' && j === pr[0]) continue;   /* 받침 없는 말 뒤 「이면」 「이라서」 는 줄여도 되고 안 줄여도 됨 */
    if (sp && /^(장|줄|대|등|위|반|도|시|주|배|모|단|채|벌|알)$/.test(unit)) continue;   /* 「3 장면」(장면=scene) · 「4 줄면」(줄다) 처럼 다른 말일 수 있음 */
    if (j !== want) out.push({ at: m.index, frag: all, fix: num + sp + unit + want });
  }
  return out;
}
module.exports = { check };
if (require.main === module) {
  const L = require('./lib'), add = require('./fixes_add'); const rows = [], seen = new Set(); const cnt = {};
  for (const d of L.loadSets()) for (const q of d.questions) for (const { tag, q: v } of L.views(q)) {
    const alt = tag ? +tag.slice(3) : 0, own = alt ? q.variant_rule.alt[alt - 1] : q;
    for (const [p, t] of L.texts(v)) { const top = p.split(/[.[]/)[0]; if (alt && own[top] === undefined) continue;
      for (const r of check(t)) { const k = d.set + q.seq + alt + p + r.frag; if (seen.has(k)) continue; seen.add(k);
        const kk = r.frag.replace(/^[\d,.]+/, 'N'); cnt[kk] = (cnt[kk] || 0) + 1;
        rows.push({ set: d.set, seq: q.seq, alt: alt || undefined, path: p, from: r.frag, to: r.fix, why: '단위 뒤 조사 오류(「' + r.frag + '」 → 「' + r.fix + '」)', src: '검사기(단위 뒤 조사)' }); } }
  }
  console.log(Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(x => x.join(':')).join(' '));
  if (process.argv.includes('--write')) { add(rows); console.log('단위 뒤 조사 고침', rows.length); } else console.log('걸린 것', rows.length);
}
