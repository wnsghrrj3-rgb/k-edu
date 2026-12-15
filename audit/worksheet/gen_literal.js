#!/usr/bin/env node
'use strict';
/* 낱말 고침(뜻이 분명한 조사·글자 오류) 목록 만들기 — node audit/worksheet/gen_literal.js
 * RULES 의 re 는 낱말 경계를 스스로 갖는다. 걸린 곳마다 fixes/<단원>.json 에 한 줄씩 보탠다. */
const L = require('./lib'), add = require('./fixes_add');
const B = '(?<![가-힣])', E = '(?![가-힣])';
const RULES = [
  /* 받침 있는 이름 뒤 「는」 — 「예린이는」 꼴로(같은 문항들이 이미 「도윤이는」 으로 씀) */
  ...['예린', '도윤', '하람', '하린', '나윤', '민준', '서준'].map(n => ({ re: B + n + '는' + E, to: n + '이는', why: '받침 있는 이름 뒤 조사(「' + n + '는」 → 「' + n + '이는」)' })),
  { re: B + '합는' + E, to: '합은', why: '조사 오류(「합는」 → 「합은」)' },
  { re: B + '관는' + E, to: '관은', why: '조사 오류(「관는」 → 「관은」)' },
  { re: B + '물는' + E, to: '물은', why: '조사 오류(「물는」 → 「물은」)' },
  { re: B + '밤는' + E, to: '밤은', why: '조사 오류(「밤는」 → 「밤은」)' },
  { re: B + '공책는' + E, to: '공책은', why: '조사 오류(「공책는」 → 「공책은」)' },
  { re: B + '간식는' + E, to: '간식은', why: '조사 오류(「간식는」 → 「간식은」)' },
  { re: '묶음의 수을', to: '묶음의 수를', why: '조사 오류(「수을」 → 「수를」)' },
  { re: B + '열매은' + E, to: '열매는', why: '조사 오류(「열매은」 → 「열매는」)' },
  { re: '(\\d)\\. = ', to: '$1 = ', why: '식 안에 마침표가 끼어 있음(「3. = 34」)' },
  { re: '몇 일(로|인가요|이)', to: '며칠$1', why: '맞춤법(「몇 일」 → 「며칠」)' },
  { re: '3칸 가요 다음 ', to: '3칸 가요. 다음 ', why: '문장 사이 마침표 빠짐' },
  { re: '⟩(장|판)예요', to: '⟩$1이에요', why: '받침 있는 단위 뒤 조사(「장예요」 → 「장이에요」)' },
  { re: '선분예요', to: '선분이에요', why: '받침 있는 낱말 뒤 조사(「선분예요」 → 「선분이에요」)' },
  { re: '만나는 점예요', to: '만나는 점이에요', why: '받침 있는 낱말 뒤 조사(「점예요」 → 「점이에요」)' },
  { re: '승연예요', to: '승연이에요', why: '받침 있는 이름 뒤 조사(「승연예요」 → 「승연이에요」)' },
  { re: '÷ 밑변이에\\.$', to: '÷ 밑변이에요.', why: '해설 끝이 「이에.」로 끊김' },
  { re: '그래프 로 ', to: '그래프로 ', why: '조사 띄어 씀(「그래프 로」 → 「그래프로」)' },
  { re: '새 활용 해 ', to: '새활용해 ', why: '한 낱말 띄어 씀(「새 활용 해」 → 「새활용해」)' },
  { re: ' cm예\\. ', to: ' cm예요. ', why: '발문 끝이 「cm예.」로 끊김' },
  { re: '겹침없이', to: '겹침 없이', why: '띄어쓰기(「겹침없이」 → 「겹침 없이」)' },
];
const rows = [], seen = new Set();
for (const d of L.loadSets()) for (const q of d.questions) for (const { tag, q: v } of L.views(q)) {
  const alt = tag ? +tag.slice(3) : 0, own = alt ? q.variant_rule.alt[alt - 1] : q;
  for (const [p, t] of L.texts(v)) {
    const top = p.split(/[.[]/)[0]; if (alt && own[top] === undefined) continue;
    for (const r of RULES) {
      const m = t.match(new RegExp(r.re)); if (!m) continue;
      const k = d.set + q.seq + alt + p + m[0]; if (seen.has(k)) continue; seen.add(k);
      rows.push({ set: d.set, seq: q.seq, alt: alt || undefined, path: p, from: m[0], to: m[0].replace(new RegExp(r.re), r.to), why: r.why, src: '검사기(낱말 조사)' });
    }
  }
}
if (process.argv.includes('-v')) for (const r of rows) console.log(r.set + '#' + r.seq + (r.alt ? '~' + r.alt : ''), r.path, JSON.stringify(r.from), '→', JSON.stringify(r.to));
if (!process.argv.includes('--dry')) add(rows); console.log('낱말 조사 고침', rows.length, process.argv.includes('--dry') ? '(시험 — 목록에 안 보탬)' : '');
