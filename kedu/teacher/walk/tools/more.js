// more.js — 차시 끝의 「심화 문제 더 풀기」가 이을 묶음 고르기.
//   학습지는 차시 번호를 이어 매긴 단원이 있어(과학은 4 → 6차시 사이를 건너뛰지 않음) 번호만 믿으면 한 차시씩 밀린다.
//   사회도 4학년 2학기는 한 차시씩 밀려 있다(단원째 차례로 이음).
//   그래서 번호가 같은 묶음을 먼저 보되, 같은 단원에 제목이 뚜렷이 더 가까운 묶음이 있으면 그것을 고른다.
//   node more.js            모든 대본의 묶음이 맞는지 훑기      node more.js --fix   어긋난 것을 고쳐 씀(대본 json 의 more 만)
const fs = require('fs'), path = require('path'), L = require('./_lib');
const DIR = 'kedu/worksheet/data/';
const clean = t => String(t || '').replace(/<[^>]+>/g, '').replace(/[—\-·]?\s*(도전 학습지.*|차시 학습지.*|도전)\s*[①②]?\s*$/, '').replace(/^톡톡! 과학\s*—?/, '').replace(/\([^)]*차시[^)]*\)/g, '').replace(/[^가-힣0-9]/g, '');
const bi = t => { const s = clean(t), m = []; for (let i = 0; i < s.length - 1; i++) m.push(s.slice(i, i + 2)); return m; };
const near = (a, b) => { const x = bi(a), y = bi(b); if (!x.length || !y.length) return 0; const r = y.slice(); let n = 0; x.forEach(k => { const i = r.indexOf(k); if (i >= 0) { n++; r.splice(i, 1); } }); return 2 * n / (x.length + y.length); };
const pre = K => 'g' + K.g + '_' + K.t + '_' + ({ korean: 'kor', science: 'sci', social: 'soc' }[K.s] || K.s) + '_u' + K.u + '_L';
const LIST = fs.readdirSync(L.ROOT + '/' + DIR).filter(f => f.endsWith('_challenge.json'));
const T = {}, titleOf = f => T[f] !== undefined ? T[f] : (T[f] = JSON.parse(fs.readFileSync(L.ROOT + '/' + DIR + f, 'utf8')).title || '');
// 제목으로 못 가리는 것은 내용을 읽고 손으로 정한다
const HAND = { 'g3_science:u4_l08': 'g3_1_sci_u4_L07_challenge.json', 'g3_science:u4_l10': 'g3_1_sci_u4_L08_challenge.json',
  // 두 차시를 한 묶음에 담은 것은 뒤 차시에만 잇는다(앞 차시에서는 아직 안 배운 것이 나온다). null = 잇지 않음
  'g6s2_math:u3_l08': null, 'g6s2_math:u3_l09': 'g6_2_math_u3_L08_challenge.json', 'g6s2_math:u4_l08': null, 'g6s2_math:u4_l09': 'g6_2_math_u4_L08_challenge.json', 'g6s2_math:u5_l08': null, 'g6s2_math:u5_l09': 'g6_2_math_u5_L08_challenge.json', 'g6s2_math:u6_l09': null, 'g6s2_math:u6_l10': 'g6_2_math_u6_L09_challenge.json', 'g6s2_social:u1_l06': null, 'g6s2_social:u1_l12': null, 'g6s2_social:u1_l13': 'g6_2_soc_u1_L10_challenge.json', 'g6s2_social:u2_l08': null, 'g6s2_social:u2_l09': 'g6_2_soc_u2_L05_challenge.json', 'g6s2_social:u2_l10': null, 'g6s2_social:u2_l13': null, 'g6s2_social:u2_l14': 'g6_2_soc_u2_L09_challenge.json', 'g6s2_social:u2_l17': 'g6_2_soc_u2_L12_challenge.json', 'g6s2_social:u3_l08': 'g6_2_soc_u3_L06_challenge.json' };
function pick(K, title) {
  const h = HAND[K.slug + ':' + K.l]; if (h !== undefined) return h && DIR + h;
  const p = pre(K), own = p + K.l.split('_l')[1].toUpperCase() + '_challenge.json', has = LIST.includes(own);
  if (K.s === 'social' && K.g >= 5) {   // 5·6학년 사회는 단원 도입을 빼고 이어 매겨 한 칸 넘게 밀린다 → 제목이 뚜렷이 가까운 것만 잇는다
    if (/도입|마무리/.test(title)) return null; const c = LIST.filter(f => f.startsWith(p)).map(f => ({ f, n: near(title, titleOf(f)) })).sort((x, y) => y.n - x.n)[0]; return c && c.n >= .55 ? DIR + c.f : null;
  }
  if (K.s === 'social') {   // 사회는 학습지 번호를 건너뛰지 않고 이어 매긴 단원이 있다(4학년 2학기). 단원 전체를 견주어 차례 쪽이 가까우면 모두 차례대로 잇는다
    const U = L.unitLessons(K.unit), ls = Object.keys(U).sort(), seqOf = l => p + String(ls.indexOf(l) + 1).padStart(2, '0') + '_challenge.json', ownOf = l => p + l.split('_l')[1].toUpperCase() + '_challenge.json';
    const sum = f => ls.reduce((s, l) => s + (LIST.includes(f(l)) ? near(lessonTitle(L.parseKey(K.slug + ':' + l)), titleOf(f(l))) : 0), 0) / ls.length;
    if (sum(seqOf) - sum(ownOf) >= .2) return LIST.includes(seqOf(K.l)) ? DIR + seqOf(K.l) : null;
  }
  if (K.s !== 'science' || /마무리|도입/.test(title)) return has ? DIR + own : null;   // 다른 과목은 학습지 번호가 차시 번호와 같다
  const c = LIST.filter(f => f.startsWith(p)).map(f => ({ f, n: near(title, titleOf(f)) })).sort((x, y) => y.n - x.n), best = c[0], mine = has ? near(title, titleOf(own)) : 0;
  if (best && best.f !== own && best.n >= .5 && best.n - mine >= .3) return DIR + best.f;
  if (has && mine < .3 && mates(K).some(t => t !== title && near(t, titleOf(own)) >= .6)) return null;   // 번호는 같지만 다른 차시의 묶음 — 엉뚱한 것을 잇느니 비운다
  return has ? DIR + own : null;
}
const lessonTitle = K => { try { const p = L.expand(K); return p.title || (p.meta || {}).title || ''; } catch (e) { return ''; } };
const mates = K => { const d = path.join(L.WALK, 'src', path.basename(path.dirname(L.srcPath(K)))); return fs.readdirSync(d).filter(f => f.startsWith('u' + K.u + '_l')).map(f => lessonTitle(L.parseKey(JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')).lesson))); };
module.exports = { pick, near, lessonTitle, titleOf };
if (require.main === module) {
  const src = path.join(L.WALK, 'src'), fix = process.argv.includes('--fix'); let n = 0, bad = 0;
  for (const d of fs.readdirSync(src)) for (const f of fs.readdirSync(path.join(src, d)).filter(f => f.endsWith('.json'))) {
    const p = path.join(src, d, f), w = JSON.parse(fs.readFileSync(p, 'utf8')); if (w.skip) continue; const K = L.parseKey(w.lesson), t = lessonTitle(K), want = pick(K, t), now = w.more ? w.more.set : null; n++;
    if (want === now) continue; bad++; const nm = x => x ? x.replace(DIR, '').replace('_challenge.json', '') + ' 「' + titleOf(x.replace(DIR, '')) + '」' : '없음';
    console.log((w.ready ? '켬 ' : '—  ') + w.lesson + ' 「' + t + '」 ' + nm(now) + ' → ' + nm(want));
    if (fix) { if (want) w.more = { label: '심화 문제 더 풀기', set: want }; else delete w.more; fs.writeFileSync(p, JSON.stringify(w, null, 1) + '\n'); }
  }
  console.log('대본 ' + n + ' 가운데 어긋난 묶음 ' + bad + (fix ? ' (고침)' : ''));
}
