#!/usr/bin/env node
'use strict';
/* 케이학습지 전수 점검 — 문항 검사기 (2026-12-15)
 * 실행: node audit/worksheet/scan.js [단원 접두 예: g3_2_math_u1] [--json out.json]
 * 화면에 보이는 세트만(응용 숨김 제외) · 원본과 alt(바꾼 문제) 모두.
 * 등급: A = 답이 분명한 오류(바로 고침) · B = 사람이 볼 것(판단 거리 후보)
 */
const fs = require('fs'), path = require('path');
const L = require('./lib');
const ONLY = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '';
const OUT = (process.argv.indexOf('--json') > 0) ? process.argv[process.argv.indexOf('--json') + 1] : path.join(__dirname, 'out', 'findings.json');
const CON = JSON.parse(fs.readFileSync(path.join(L.DATA, '_concepts.json'), 'utf8'));
const MAP = JSON.parse(fs.readFileSync(path.join(L.DATA, '_lesson_map.json'), 'utf8')).lessons;
const F = [];
function add(lv, cat, d, q, tag, msg, extra) { F.push(Object.assign({ lv, cat, set: d.set, unit: L.unitLabel(d.set), where: L.setLabel(d) + ` ${q.seq}번` + (tag ? `(${tag.replace('alt', '바꾼 문제 ')})` : ''), seq: q.seq, tag, msg }, extra || {})); }

/* ── 1. 계산 검산 — 글 속 「식 = 값」 ─────────────────────────────── */
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
function R(n, d) { d = d || 1; if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; }
const add_ = (x, y) => R(x.n * y.d + y.n * x.d, x.d * y.d), sub_ = (x, y) => R(x.n * y.d - y.n * x.d, x.d * y.d), mul_ = (x, y) => R(x.n * y.n, x.d * y.d), div_ = (x, y) => y.n === 0 ? null : R(x.n * y.d, x.d * y.n);
function numTok(s) {   /* 1,234 · 0.25 · ⟨a/b⟩ · ⟨w a/b⟩ */
  let m;
  if ((m = s.match(/^⟨\s*(\d+)\s+(\d+)\s*\/\s*(\d+)\s*⟩/))) return [R(+m[1] * +m[3] + +m[2], +m[3]), m[0].length];
  if ((m = s.match(/^⟨\s*(\d+)\s*\/\s*(\d+)\s*⟩/))) return [R(+m[1], +m[2]), m[0].length];
  if ((m = s.match(/^\d{1,3}(?:,\d{3})+(?:\.\d+)?|^\d+(?:\.\d+)?/))) { const t = m[0].replace(/,/g, ''); const [a, b] = t.split('.'); return [b ? R(+(a + b), Math.pow(10, b.length)) : R(+a), m[0].length]; }
  return null;
}
/* 식 파서: 수와 + − × ÷ ( ) 만 */
function parseExpr(s) {
  let i = 0; const ws = () => { while (s[i] === ' ') i++; };
  function prim() { ws(); if (s[i] === '(') { i++; const v = sum(); ws(); if (s[i] !== ')') throw 0; i++; return v; } const t = numTok(s.slice(i)); if (!t) throw 0; i += t[1]; return t[0]; }
  function prod() { let v = prim(); for (;;) { ws(); const c = s[i]; if (c === '×') { i++; v = mul_(v, prim()); } else if (c === '÷') { i++; const w = prim(); v = div_(v, w); if (!v) throw 0; } else return v; } }
  function sum() { let v = prod(); for (;;) { ws(); const c = s[i]; if (c === '+') { i++; v = add_(v, prod()); } else if (c === '−' || c === '-') { i++; v = sub_(v, prod()); } else return v; } }
  const v = sum(); ws(); return [v, i];
}
const OPS = /[+−×÷]/;
function tryParse(p) { try { const [v, used] = parseExpr(p); return used === p.length ? v : null; } catch (e) { return null; } }
function eqCheck(text) {
  /* 식 줄기 = 수·연산·괄호·=·분수 꺾쇠·나머지 「…」 만으로 된 가장 긴 조각. 「=」 마다 양쪽을 읽어 값이 같은지 본다 */
  const bad = [];
  const T = text.replace(/[–]/g, '−');
  const re = /[\d(⟨][\d,.\s()+−×÷=⟨⟩\/…]*[\d)⟩]/g;
  let m;
  while ((m = re.exec(T))) {
    const run = m[0];
    if (run.indexOf('=') < 0 || !/[+−×÷]/.test(run)) continue;
    const left = T.slice(0, m.index).replace(/\s+$/, ''), right = T.slice(m.index + run.length).replace(/^\s+/, '');
    const pre = left.slice(-1), post = T[m.index + run.length] || '';
    if (/[A-Za-z□?+−×÷=(\/]/.test(pre) || /^[□?+−×÷=\/]|^⟨\s*□/.test(right) || /^[만억조천백십의배]/.test(post)) continue;
    let parts0 = run;
    /* 앞에 짝 없는 「(」, 뒤에 짝 없는 「)」 는 떼어 낸다 */
    const bal = x => (x.match(/\(/g) || []).length - (x.match(/\)/g) || []).length;
    while (parts0[0] === '(' && bal(parts0) > 0) parts0 = parts0.slice(1).trim();
    while (parts0.slice(-1) === ')' && bal(parts0) < 0) parts0 = parts0.slice(0, -1).trim();
    const approx = /^…/.test(T.slice(m.index + run.length)) || /…$/.test(parts0);
    parts0 = parts0.replace(/…$/, '').trim();
    const parts = parts0.split('=').map(x => x.trim());
    if (parts.some(x => !x)) continue;
    /* 맨 앞 조각은 「, 」 로 끊긴 목록이면 마지막 것만 */
    const firstCands = [parts[0]]; { const toks = parts[0].split(/,\s+/); if (toks.length > 1) firstCands.push(toks[toks.length - 1]); }
    let first = null; for (const c of firstCands) { if (c && tryParse(c)) { first = c; break; } }
    if (!first || !/[+−×÷]/.test(first) && !parts.slice(1).some(x => /[+−×÷]/.test(x))) continue;
    let rem = null; const lastIdx = parts.length - 1;
    const mids = parts.slice(1, lastIdx);
    let last = parts[lastIdx];
    const rm = last.match(/^(\d+)\s*…\s*(\d+)/);
    if (rm && lastIdx === 1) rem = { q: +rm[1], r: +rm[2] };
    if (rem) {
      const lm = first.match(/^(\d+)\s*÷\s*(\d+)$/); if (!lm) continue;
      const A = +lm[1], B = +lm[2];
      if (Math.floor(A / B) !== rem.q || A % B !== rem.r) bad.push({ eq: first + ' = ' + rm[0], fix: `${Math.floor(A / B)} … ${A % B}` });
      continue;
    }
    let lv = null;
    for (let k = last.length; k > 0; k--) { const c = last.slice(0, k).trim(); if (!c || /[+−×÷(,.\s]$/.test(c)) continue; const v = tryParse(c); if (v) { lv = v; last = c; break; } }
    if (!lv) continue;
    const vs = [tryParse(first), ...mids.map(tryParse), lv];
    if (vs.some(x => !x)) continue;
    const show = r => r.d === 1 ? String(r.n) : r.n + '/' + r.d;
    if (approx) { const x = vs[0].n / vs[0].d, y = vs[vs.length - 1].n / vs[vs.length - 1].d; const dec = (last.split('.')[1] || '').length; if (Math.abs(Math.floor(x * Math.pow(10, dec) + 1e-9) / Math.pow(10, dec) - y) < 1e-9 || Math.abs(Math.round(x * Math.pow(10, dec)) / Math.pow(10, dec) - y) < 1e-9) continue; bad.push({ eq: [first, ...mids, last].join(' = ') + '…', fix: '왼쪽 값 ' + x }); continue; }
    for (let k = 1; k < vs.length; k++) if (vs[k].n * vs[0].d !== vs[0].n * vs[k].d) { bad.push({ eq: [first, ...mids, last].join(' = '), fix: '왼쪽 값 ' + show(vs[0]) }); break; }
  }
  return bad;
}
/* 이 문장은 「틀린 계산」을 일부러 보여 주는가 */
const NEG = /틀|잘못|아니|않|안 돼|안돼|실수|착각|헷갈|라고 하면|라고 계산|라고 했|면 안|처럼 하면|오답|고쳐|바르게|대신|말고|이라고 생각|로 생각|여기면|보면 안|빠뜨|까먹|잊/;
function sentOf(t, eq) { const i = t.indexOf(eq.split(' ')[0]); const ss = t.split(/(?<=[.?!])\s+/); let acc = 0; for (const s of ss) { if (i >= acc && i < acc + s.length + 1) return s; acc += s.length + 1; } return t; }

/* ── 2. 글자 위생 ─────────────────────────────────────────────── */
const HANGUL_JAMO_ALONE = /[\u3131-\u318E]/;   /* 낱자 — 자모 문항이 아니면 의심 */
function hasBatchim(ch) { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 && c % 28 !== 0; }
function hygiene(t, p) {
  const out = [];
  const isLine = /^asset\.(?:lines|text|body)/.test(p || '');
  if (/\uFFFD/.test(t)) out.push(['A', 'CHAR', '깨진 글자(�)']);
  if (/[ÃÂ]|ì[^\s]|ë[^\s]|ê[^\s]/.test(t) && /[가-힣]/.test(t)) out.push(['A', 'CHAR', '깨진 인코딩 글자']);
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u200B\u200C\uFEFF]/.test(t) || /(?<![\u{1F000}-\u{1FFFF}\u2600-\u27BF\uFE0F])\u200D|\u200D(?![\u{1F000}-\u{1FFFF}\u2600-\u27BF])/u.test(t)) out.push(['A', 'CHAR', '보이지 않는 제어 글자']);
  if (/\bundefined\b|\bNaN\b|\[object |\$\{|\bnull\b/.test(t)) out.push(['A', 'TOKEN', '프로그램 찌꺼기(undefined/NaN/null/${)']);
  if (/<\/?(?:b|i|u|br|span|div|p|em|strong|sup|sub)\b[^>]*>/i.test(t)) out.push(['A', 'TOKEN', 'HTML 꼬리표가 글에 그대로 보임']);
  /* 띄어쓰기 — 빈칸 괄호 (   )·들여쓰기는 일부러 */
  const t2 = t.replace(/\([\s㉠-㉯ⓐ-ⓩ가-힣?]{0,3}\s{2,}[\s㉠-㉯ⓐ-ⓩ?]*\)/g, '()').replace(/[　]+/g, ' ').replace(/_{2,}|□\s+□/g, '');
  if (/[가-힣a-z0-9)」』] +[.,!](?=\s|$)/.test(t2) && !/[.,!?] [가-힣]+표/.test(t2) && !/[,.!] (?:쉼표|마침표|느낌표|물음표)/.test(t2)) out.push(['A', 'SPACE', '문장부호 앞 띄어씀']);
  if (!isLine && /^[ \t]|[ \t]$/.test(t)) out.push(['A', 'SPACE', '앞뒤 빈칸']);
  if (/[가-힣]\s+(?:을|를|은|는|이에요|예요|에서|에게|으로|와|과)(?=[\s.,?!]|$)/.test(t) && !/[)」』'"”’]\s|「|^\s*(?:을|를|은|는)/.test(t.match(/.{0,2}[가-힣]\s+(?:을|를|은|는|이에요|예요|에서|에게|으로|와|과)(?=[\s.,?!]|$)/)[0])) {}
  if (!isLine) {
    const pairs = [['「', '」'], ['『', '』'], ['(', ')'], ['[', ']'], ['“', '”'], ['‘', '’'], ['⟨', '⟩'], ['《', '》'], ['〈', '〉']];
    const t3 = t.replace(/(?:^|\n)\s*(?:예|[①-⑳㉠-㉯]|[가나다라마바사아자차카타파하]|\d{1,2})\)/g, ' ');
    for (const [a, b] of pairs) { const na = t3.split(a).length - 1, nb = t3.split(b).length - 1; if (na !== nb) out.push(['A', 'BRACKET', `괄호 짝 안 맞음 ${a}${na} ${b}${nb}`]); }
  }
  if (/([가-힣]{2,})\s+\1(?=[\s.,?!]|$)/.test(t)) { const m = t.match(/([가-힣]{2,})\s+\1(?=[\s.,?!]|$)/); if (!/^(?:하나|빨리|천천히|조금|자꾸|가끔|어서|정말|아주|살금|졸졸|반짝|소곤|데굴|깡충|엉금|뒤뚱|훨훨|딩동|철썩|주룩|보글|두근|따르릉|하하|호호|헤헤|야옹|꿀꿀|음매|꼬끼오|개굴|째깍|칙칙|빙글|살랑|사각|퐁당|첨벙|와글|시끌|구불|꼬불|반들|송이|조각|여기저기|이리|저리|하나씩|가지|군데|차례|번|하루|한|두)$/.test(m[1])) out.push(['B', 'REPEAT', `같은 낱말 거듭 「${m[0]}」`]); }
  { const m = t.match(/([가-힣])(을를|를을|은는|는은|에서에서|에게에게|으로로|으로으로)(?![가-힣])/); if (m && (m[2] !== '이가' || hasBatchim(m[1])) && !/^(?:을를|은는|와과|과와)$/.test(m[2] + '') ) out.push(['B', 'PARTICLE', `조사 겹침 의심 「${m[0]}」`]);
    if (m && /^(?:을를|은는|와과|과와)$/.test(m[2]) && hasBatchim(m[1]) && !/[(/]/.test(t)) out.push(['B', 'PARTICLE', `조사 겹침 의심 「${m[0]}」`]); }
  if (/(?<!\.)\.\.(?!\.)|,,/.test(t)) out.push(['A', 'PUNCT', '문장부호 겹침']);
  if (/,\.|\.,(?!\d)/.test(t)) out.push(['A', 'PUNCT', '쉼표·마침표 붙음']);
  if (/[가-힣],(?=[가-힣])/.test(t)) out.push(['A', 'SPACE', '쉼표 뒤 띄어쓰기 없음']);
  return out;
}
/* 화면에 코드가 새어 나옴 — u1 · L01 · D1 · M02 · 개념/오개념 코드 */
const CODE_RE = /(?<![A-Za-z0-9])(?:u\d{1,2}|L\d{2}|D[1-4]|[MK]\d{2}|X\d{2}|C\d{1,2}|(?:SO|SC|[MK])\d-\d-u\d+-[CX]\d+|g\d_\d_[a-z]+)(?![A-Za-z0-9])/;

/* ── 3. 보기 정리 ─────────────────────────────────────────────── */
const optT = o => typeof o.t === 'object' ? JSON.stringify(o.t) : String(o.t);
const norm = s => String(s).replace(/[\s.,·!?~「」『』"'“”‘’()]/g, '').replace(/이에요$|예요$|입니다$|이다$|다$/, '');
const normO = s => String(s).trim().replace(/\s+/g, ' ').replace(/\.$/, '');

/* ── 4. 수 답 · 계산 발문 ─────────────────────────────────────── */
function numVal(s) { const t = numTok(String(s).trim()); return t && t[1] === String(s).trim().replace(/\s*(개|명|cm|m|mm|km|g|kg|L|mL|원|권|자루|마리|장|번|살|쪽|cm²|m²|°|도|분|초|시간|일|주|배|층|칸|송이|그루|대|병|컵|봉지|상자|묶음|줄|켤레|벌|척|통|판|점|가지|군데|곳|살|년|월|시)$/, '').length ? t[0] : null; }
function stemCalc(stem) {
  /* 「76 × 5를 계산하면」 · 「□ 안에 알맞은 수」 처럼 식 하나만 있고 계산을 묻는 발문 */
  if (!/계산|얼마|구하|값|몇|알맞은 수/.test(stem)) return null;
  const T = stem.replace(/[–]/g, '−');
  const re = /(?:⟨[^⟩]*⟩|\(?\d[\d,.]*)(?:\s*[+−×÷]\s*(?:⟨[^⟩]*⟩|\(?\d[\d,.]*\)?))+/g;
  const all = T.match(re); if (!all || all.length !== 1) return null;
  if (/=|□|\?|어림|몫과 나머지|나머지|반올림|올림|버림|약|큰 수|작은 수|비교|>|</.test(T.replace(all[0], ''))) return null;
  try { const [v, used] = parseExpr(all[0]); if (used !== all[0].length) return null; return { expr: all[0], v }; } catch (e) { return null; }
}
const eqR = (a, b) => a && b && a.n * b.d === b.n * a.d;

/* ── 돌리기 ───────────────────────────────────────────────────── */
const sets = L.loadSets({ only: ONLY });
let nq = 0, nv = 0;
for (const d of sets) {
  const U = L.unitOf(d.set);
  const unitPrefix = U ? `${U.g}-${U.s}-u${U.u}-` : null;
  /* 세트 안 같은 문항 반복 */
  const seenStem = new Map();
  for (const q of d.questions) {
    nq++;
    /* 단원 연결: 개념 코드의 학년-학기-단원이 세트와 같은가 */
    if (q.concept && unitPrefix && /-u\d+-C/.test(q.concept) && q.concept.indexOf(unitPrefix) < 0) {
      const c = CON.concepts[q.concept];
      add('B', 'LINK', d, q, '', `개념 ${c ? '「' + c.name + '」' : q.concept} 이 다른 단원(${q.concept.replace(/^[A-Z]+(\d)-(\d)-u(\d+).*/, '$1-$2 $3단원')})의 것`);
    }
    const ns = normO(q.stem) + '|' + (q.options || []).map(optT).map(normO).sort().join('/') + '|' + JSON.stringify(q.pairs || '') + JSON.stringify(q.asset || '') + JSON.stringify(q.answer || '');
    if (seenStem.has(ns)) add('A', 'DUPQ', d, q, '', `같은 세트 ${seenStem.get(ns)}번과 문제가 똑같음`);
    else seenStem.set(ns, q.seq);
    for (const { tag, q: v } of L.views(q)) {
      nv++;
      /* 글 위생 · 코드 노출 · 계산 */
      const bin = new Set();
      for (const [p, t] of L.texts(v)) {
        if (p === 'seq' || p === 'difficulty' || /^asset\.(?:items|cells|rows|pts|seg|src)/.test(p) && !/[가-힣]{2}/.test(t)) {}
        for (const [lv, cat, msg] of hygiene(t, p)) { const k = cat + msg + p; if (bin.has(k)) continue; bin.add(k); add(lv, cat, d, q, tag, `${msg} — ${p}: ${t.length > 90 ? t.slice(0, 90) + '…' : t}`); }
        if (!/^asset\./.test(p) || /^asset\.(?:text|lines|title|caption|body|q|a)/.test(p)) {
          const cm = t.match(CODE_RE);
          if (cm && !/[A-Za-z]{3}/.test(t.replace(cm[0], '')) && !/^\d/.test(cm[0]) && !(d.subject === 'math' && /^[CDLX]\d/.test(cm[0]) && /[A-Z] *[,와과] *[A-Z]|점 [A-Z]|[A-Z]{2}/.test(t))) add('B', 'CODE', d, q, tag, `코드처럼 보이는 글 「${cm[0]}」 — ${p}: ${t.slice(0, 80)}`);
        }
        if (!(v.kind === 'error' && !/^explanation/.test(p)) && !(/^options\[(\d+)\]/.test(p) && !(v.options[+p.match(/\d+/)[0]] || {}).correct) && !(/^reason_options\[(\d+)\]/.test(p) && !(v.reason_options[+p.match(/\d+/)[0]] || {}).correct) && !(/^options/.test(p) && /틀린|잘못|옳지 않은|아닌|바르지 않은|다른 하나|다른 것/.test(v.stem))) {
          for (const b of eqCheck(t)) { const sen = sentOf(t, b.eq); const neg = NEG.test(sen) || /「[^」]*$/.test(t.slice(0, t.indexOf(b.eq.split(' ')[0]))) || (v.kind === 'ox' && p === 'stem') || (p === 'stem' && /했어요|했습니다|라고|계산했|풀었|썼어요|나타냈/.test(v.stem)); add(neg ? 'B' : 'A', 'ARITH', d, q, tag, `계산이 틀림: ${b.eq}  (${b.fix}) — ${p}: ${sen.slice(0, 100)}`); }
        }
      }
      if (v.asset && Array.isArray(v.asset.lines)) { const all = v.asset.lines.join('\n'); for (const [a, b] of [['「', '」'], ['『', '』'], ['(', ')'], ['“', '”'], ['‘', '’']]) { const na = all.split(a).length - 1, nb = all.split(b).length - 1; if (na !== nb) add('B', 'BRACKET', d, q, tag, `글 상자 전체에서 괄호 짝 안 맞음 ${a}${na} ${b}${nb}: ${all.slice(0, 80)}`); } }
      /* 보기 */
      for (const key of ['options', 'reason_options']) {
        const arr = v[key]; if (!Array.isArray(arr)) continue;
        const ts = arr.map(optT), nts = ts.map(normO);
        const dupe = nts.findIndex((x, i) => x && nts.indexOf(x) !== i);
        if (dupe >= 0 && ts[dupe] !== ts[nts.indexOf(nts[dupe])]) add('A', 'DUPOPT', d, q, tag, `${key === 'options' ? '보기' : '까닭 보기'}가 사실상 같음: 「${ts[nts.indexOf(nts[dupe])]}」 · 「${ts[dupe]}」`);
        else if (dupe >= 0) add('A', 'DUPOPT', d, q, tag, `보기 중복: 「${ts[dupe]}」`);
        const nc = arr.filter(o => o.correct).length;
        if (nc !== 1) add('A', 'KEY', d, q, tag, `${key} 정답 ${nc}개`);
        /* 수 보기: 값이 같은데 꼴만 다름(⟨2/4⟩ · ⟨1/2⟩ 는 수업 의도일 수 있어 B) */
        const vals = ts.map(numVal);
        if (vals.every(x => x)) { for (let i = 0; i < vals.length; i++) for (let j = i + 1; j < vals.length; j++) if (eqR(vals[i], vals[j]) && (arr[i].correct || arr[j].correct)) add('B', 'MULTI', d, q, tag, `정답과 값이 같은 보기 「${ts[i]}」 · 「${ts[j]}」`); }
      }
      if (v.answer !== undefined && Array.isArray(v.options) && typeof v.answer === 'number' && (v.answer < 0 || v.answer >= v.options.length)) add('A', 'KEY', d, q, tag, `정답 번호 ${v.answer} 가 보기 범위 밖`);
      /* 계산 발문 → 정답 검산 */
      const sc = stemCalc(v.stem);
      if (sc && d.subject === 'math') {
        let got = null, gs = '';
        if (v.kind === 'sa' && Array.isArray(v.answer)) { gs = v.answer.join(' / '); const xs = v.answer.map(numVal).filter(Boolean); if (xs.length) got = xs.some(x => eqR(x, sc.v)) ? 'ok' : 'bad'; }
        if ((v.kind === 'mc' || v.kind === 'blank') && Array.isArray(v.options)) { const c = v.options.find(o => o.correct); if (c) { gs = optT(c); const x = numVal(gs); if (x) got = eqR(x, sc.v) ? 'ok' : 'bad'; const others = v.options.filter(o => !o.correct && eqR(numVal(optT(o)), sc.v)); if (others.length) add('A', 'KEY', d, q, tag, `계산값 ${sc.expr} 이 오답 보기 「${optT(others[0])}」 와 같음`); } }
        if (got === 'bad') add('B', 'CALC', d, q, tag, `발문 식 ${sc.expr} = ${sc.v.d === 1 ? sc.v.n : sc.v.n + '/' + sc.v.d} 인데 정답 「${gs}」`);
      }
      /* 해설과 정답 맞추기 — 짧은 정답이 해설에 안 나오면 사람이 봄(국어·사회·과학) */
      const ex = (v.explanation || []).join(' ');
      if ((v.kind === 'mc' || v.kind === 'blank' || v.kind === 'error') && Array.isArray(v.options)) {
        const c = v.options.find(o => o.correct);
        if (c && typeof c.t === 'string' && c.t.length <= 12 && !/\d/.test(c.t)) {
          const cn = norm(c.t), en = norm(ex);
          const wrongIn = v.options.filter(o => !o.correct && typeof o.t === 'string' && o.t.length >= 2 && o.t.length <= 12 && en.indexOf(norm(o.t)) >= 0 && cn.indexOf(norm(o.t)) < 0);
          if (cn.length >= 2 && en.indexOf(cn) < 0 && wrongIn.length && !/아니|틀|않|못|없|다른|대신|헷갈|잘못|말고|아닌/.test(ex)) add('B', 'EXPL', d, q, tag, `해설에 정답 「${c.t}」 은 없고 오답 「${wrongIn[0].t}」 만 나옴`);
        }
      }
      if (v.kind === 'sa' && Array.isArray(v.answer) && d.subject === 'math') {
        const xs = v.answer.map(String);
        if (xs.every(a => /^\d[\d,.]*$/.test(a)) && !xs.some(a => ex.replace(/,/g, '').indexOf(a.replace(/,/g, '')) >= 0)) add('B', 'EXPL', d, q, tag, `해설에 단답 정답 「${xs.join(' / ')}」 가 안 나옴`);
      }
      if (v.kind === 'ox') {
        const said = /(?:맞는 말|옳은 말|맞아요|바른 말|옳아요)(?:이에요|예요|입니다)?[.!]?$/.test((v.explanation || [])[0] || '') ? 'O' : /(?:틀린 말|틀려요|잘못된 말|옳지 않아요|아니에요)(?:이에요|예요|입니다)?[.!]?$/.test((v.explanation || [])[0] || '') ? 'X' : null;
        if (said && said !== v.answer) add('B', 'OX', d, q, tag, `OX 정답 ${v.answer} 인데 해설 첫 줄은 ${said} 쪽: ${(v.explanation || [])[0]}`);
      }
      /* OX — 발문이 식 하나뿐이면 참·거짓을 계산으로 */
      if (v.kind === 'ox') {
        const om = String(v.stem).trim().match(/^([\d\s+−×÷=,.()⟨⟩\/]+?)\s*(?:입니다|이에요|예요)\.?$/);
        if (om && (om[1].match(/=/g) || []).length === 1) { const [l, r] = om[1].split('='); const a = tryParse(l.trim()), b = tryParse(r.trim()); if (a && b) { const truth = a.n * b.d === b.n * a.d ? 'O' : 'X'; if (truth !== v.answer) add('A', 'KEY', d, q, tag, `OX 정답 ${v.answer} 인데 식 「${om[1].trim()}」 은 ${truth === 'O' ? '맞는 식' : '틀린 식'}`); } }
        const cm = String(v.stem).trim().match(/^([\d\s+−×÷=,.()⟨⟩\/]+?)\s*이면\s*([\d\s+−×÷=,.()⟨⟩\/]+?)\s*(?:입니다|이에요|예요)\.?$/);
        if (cm) { const [l, r] = cm[2].split('='); const a = tryParse((l || '').trim()), b = tryParse((r || '').trim()); if (a && b) { const truth = a.n * b.d === b.n * a.d ? 'O' : 'X'; if (truth !== v.answer) add('A', 'KEY', d, q, tag, `OX 정답 ${v.answer} 인데 뒤 식 「${cm[2].trim()}」 은 ${truth === 'O' ? '맞는 식' : '틀린 식'}`); } }
      }
      /* 끊긴 발문 */
      const st = String(v.stem || '').trim();
      if (st && /[,(—·:–「]$|(?:은|는|이|가|을|를|과|와|의|에|로|으로|고|며|면|서|니|다가)$/.test(st) && !/\?$/.test(st)) add('B', 'CUT', d, q, tag, `발문 끝이 끊긴 듯: …${st.slice(-30)}`);
      (v.explanation || []).forEach((l, i) => { const s = String(l).trim(); if (/[,(—·:–「]$|(?:은|는|을|를|과|와|의|에|로|으로|고|며|면)$/.test(s)) add('B', 'CUT', d, q, tag, `해설 ${i + 1}줄 끝이 끊긴 듯: …${s.slice(-30)}`); });
      /* 필수 칸 */
      if (v.kind === 'essay' && !v.answer_guide && !v.grading) add('A', 'FIELD', d, q, tag, '서술 채점 기준 없음');
      if (v.kind === 'match' && Array.isArray(v.pairs) && v.pairs.some(p => p.l === '' || p.r === '' || p.l == null || p.r == null)) add('A', 'FIELD', d, q, tag, '선긋기 짝 빈칸');
    }
  }
}
/* 세트 이름 · 차시 연결 */
const SETNAMES = new Set(sets.map(d => d.set));
for (const [k, v] of Object.entries(MAP)) {
  if (ONLY && k.indexOf(ONLY) !== 0) continue;
  for (const s of [v.basic, v.challenge, ...(v.review || [])]) if (s && !SETNAMES.has(s) && !ONLY) F.push({ lv: 'A', cat: 'LINK', set: s, unit: L.unitLabel(k), where: L.unitLabel(k) + ' ' + (v.lesson_no || '') + '차시', msg: `연결표가 가리키는 세트가 화면 세트에 없음(${s})` });
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
/* 일부러 그렇게 쓴 것(틀린 식 찾기 · 빈칸 식 등) — 사람이 확인해 allow_A.json 에 적은 것은 A 에서 뺀다 */
{ const AL = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, 'allow_A.json'), 'utf8')).map(a => a.key));
  for (const f of F) if (f.lv === 'A' && AL.has(f.set + '#' + f.seq + (f.tag || '') + ':' + f.cat)) f.lv = 'OK'; }
fs.writeFileSync(OUT, JSON.stringify(F, null, 1));
const by = {}; F.forEach(f => { const k = f.lv + ' ' + f.cat; by[k] = (by[k] || 0) + 1; });
console.log(`세트 ${sets.length} · 문항 ${nq} · 판(원본+바꾼 문제) ${nv} · 걸린 것 ${F.length}`);
Object.keys(by).sort().forEach(k => console.log('  ' + k + ' ' + by[k]));
