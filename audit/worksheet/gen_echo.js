#!/usr/bin/env node
'use strict';
/* 해설 한 줄이 「정답 말 + 이에요/예요」 인데 정답이 꾸미는 말·움직임 말이라 글이 깨져 보이는 것
 * (「넓은이에요.」 「빠르게예요.」 「끌어당겨요예요.」) → 정답 말을 「 」 로 묶는다(「넓은」이에요.)
 * 「…가로요예요」 는 「요」 가 덧붙은 것 → 「…가로예요」.  node audit/worksheet/gen_echo.js [--write] */
const L = require('./lib'), add = require('./fixes_add');
const B = new Set('가까운 고소한 관계없는 궁금한 귀여운 끌어당기는 넓은 다른 단단한 뒤숭숭한 많은 멀쩡한 비슷한 뿌듯한 시원한 안전한 오래된 탐스러운 튼튼한 평등한'.split(' '));
const C = new Set('~하자 감염병이라서 같아서 계속·깨끗하게 굳어져 궁금해 누구에게 다니자 다르게 달리자 떨어져 마치고 말자 맛있게 맞히고 모아 바라고 바라보며 바래고 붙이고 빠르게 살갑게 섭섭해 솔직하게 식혀서 신속하게 썩지 안전하게 어디인지 어떻게 어울리는지 엉겨 연해져 열자 올바르게 우아하게 적게 정확하게 줄어들고 줄여서 지키자 진하게 쳐다보며 치우자 키우자 투명해서 핥아서 헤아려서 얘들아 왜·지금·앞으로·어떻게 구체적이라서'.split(' '));
const NOUN_YO = /(담요|개요|마도요|아니요)예요\.?$/;
const rows = [], seen = new Set();
for (const d of L.loadSets()) for (const q of d.questions) for (const { tag, q: v } of L.views(q)) {
  const alt = tag ? +tag.slice(3) : 0, own = alt ? q.variant_rule.alt[alt - 1] : q;
  for (const [p, t] of L.texts(v)) {
    if (!/^explanation/.test(p)) continue;
    const top = p.split(/[.[]/)[0]; if (alt && own[top] === undefined) continue;
    let to = null, why = '';
    let m;
    if ((m = t.match(/^(.*÷ 가로)요예요(\.?)$/))) { to = m[1] + '예요' + m[2]; why = '해설 끝 「가로요예요」 — 「요」 가 덧붙음'; }
    else if (/요예요\.?$/.test(t) && !NOUN_YO.test(t) && (m = t.match(/^((?:\d+쪽 )?)(.+?요)예요(\.?)$/))) { to = m[1] + '「' + m[2] + '」예요' + m[3]; why = '해설이 정답 말에 바로 「예요」 를 붙여 「…요예요」 로 깨져 보임 — 정답 말을 「 」 로 묶음'; }
    else if ((m = t.match(/^((?:\d+쪽 )?)(\S+?)(이에요|예요)(\.?)$/)) && ((m[3] === '이에요' && B.has(m[2])) || (m[3] === '예요' && C.has(m[2])))) { to = m[1] + '「' + m[2] + '」' + m[3] + m[4]; why = '해설이 정답 말(「' + m[2] + '」)에 바로 「' + m[3] + '」 를 붙여 깨져 보임 — 정답 말을 「 」 로 묶음'; }
    if (!to || to === t) continue;
    const k = d.set + q.seq + alt + p; if (seen.has(k)) continue; seen.add(k);
    rows.push({ set: d.set, seq: q.seq, alt: alt || undefined, path: p, from: t, to, why, src: '검사기(해설 정답 말)' });
  }
}
if (process.argv.includes('--write')) { add(rows); console.log('해설 정답 말 고침', rows.length); }
else { for (const r of rows.slice(0, 400)) console.log(r.from, '→', r.to); console.log('걸린 것', rows.length); }
