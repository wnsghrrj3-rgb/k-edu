#!/usr/bin/env node
/* 케이검수단 · 보고서 — out/walk.json(+ 있으면 out/opinions.json · ../out/report.json)을
   폰에서 훑는 한 장(out/report/index.html)과 글 요약(out/report.md)으로 만든다.
     node audit/walk/report.mjs
   opinions.json = 캡처를 보고 적은 「더 낫게」 의견. 모양:
     { "_summary": ["전체에서 본 것 한 줄", …],
       "/kmotion/magnet/": { "good": "잘 된 것 한 줄", "better": ["고칠 것: 무엇을 어떻게", …] } } */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out'), REP = path.join(OUT, 'report');
const W = JSON.parse(fs.readFileSync(path.join(OUT, 'walk.json'), 'utf8'));
const read = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return null; } };
const OP = read(path.join(OUT, 'opinions.json')) || {};
const ST = read(path.join(HERE, '../out/report.json'));
const LIVE = 'https://keduclass.com';
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const AREA = { kmotion: '케이모션', kworld: '시간 탐험대', 'math/play': '수학 놀이터', wonder: '원더', kple: '케이플', kpark: '케이파크', kstudio: '케이스튜디오',
  museum: '케이뮤지엄', draw: '케이아트', special: '특별한 수업', kids: '케이에듀 어린이', 'english/play': '영어 놀이터', live: '케이라이브', school: '금성프로젝트' };
const areaOf = (u) => { const k = Object.keys(AREA).sort((a, b) => b.length - a.length).find((a) => u.startsWith('/' + a + '/')); return k ? AREA[k] : u.split('/')[1] || '기타'; };
const ORDER = { stop: 0, snag: 1, pass: 2 }, WORD = { stop: '막힘', snag: '걸림', pass: '통과' };

fs.rmSync(REP, { recursive: true, force: true }); fs.mkdirSync(path.join(REP, 's'), { recursive: true });
const rows = [...W.results].sort((a, b) => ORDER[a.verdict] - ORDER[b.verdict] || a.url.localeCompare(b.url));
rows.forEach((r, i) => { r.img = (r.shots || []).map((f, k) => { const to = 's/' + String(i + 1).padStart(3, '0') + '-' + (k + 1) + '.jpg';
  try { fs.copyFileSync(path.join(OUT, 'shots', f), path.join(REP, to)); return to; } catch (e) { return null; } }).filter(Boolean); });
const areas = [...new Set(rows.map((r) => areaOf(r.url)))];
const when = new Date(W.at).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'medium', timeStyle: 'short' });

const card = (r) => {
  const op = OP[r.url] || null;
  const li = (arr, cls) => arr.map((t) => `<li class="${cls}">${esc(t)}</li>`).join('');
  const steps = (r.steps || []).map((s) => `<span class="step ${s.ok ? '' : 'no'}">${esc(s.did)}${s.moved ? ' → ' + esc(s.moved) : ''}${s.ok ? '' : ' · 반응 없음'}</span>`).join('');
  return `<article class="card ${r.verdict}" data-v="${r.verdict}" data-a="${esc(areaOf(r.url))}">
<header><span class="pill ${r.verdict}">${WORD[r.verdict]}</span><h3>${esc(r.name || r.url)}</h3>
<a href="${LIVE}${encodeURI(r.url)}">${esc(r.url)}</a><span class="area">${esc(areaOf(r.url))}${r.kind === 'hub' ? ' · 목록 화면' : ''}${r.script ? ' · 대본으로 봄' : ''}</span></header>
${r.stop.length || r.snag.length ? `<ul class="find">${li(r.stop, 'stop')}${li(r.snag, 'snag')}</ul>` : ''}
${op ? `<div class="op">${op.good ? `<p class="good">${esc(op.good)}</p>` : ''}${(op.better || []).length ? `<ul>${op.better.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>` : ''}
${steps ? `<p class="steps">눌러 본 것 ${steps}</p>` : ''}
${r.cant.length ? `<p class="cant">못 본 것: ${esc(r.cant.join(' · '))}</p>` : ''}
${r.img.length ? `<div class="shots">${r.img.map((f, k) => `<figure><img loading="lazy" src="${f}" alt="${esc(r.name || r.url)} ${k ? '눌러 본 뒤' : '첫 화면'}" width="683" height="384"><figcaption>${k ? '눌러 본 뒤' : '첫 화면'}</figcaption></figure>`).join('')}</div>` : ''}
<p class="meta">${r.kb ? (r.kb / 1024).toFixed(1) + 'MB' : ''}${r.reqs ? ' · 파일 ' + r.reqs + '개' : ''}${r.info ? ' · ' + esc(r.info) : ''}</p>
</article>`;
};

let stat = '';
if (ST && ST.findings) {
  const by = {}; for (const f of ST.findings) { const k = f.rule + '|' + f.severity; (by[k] ||= { rule: f.rule, sev: f.severity, n: 0, ex: f.msg, file: f.file }).n++; }
  const NAME = { r01: '깨진 링크·자원', r02: '차시 필수 스크립트', r03: '지도·허브 어긋남', r04: 'JS 구문 오류', r05: 'HTML 뼈대', r06: '차단 어휘', r07: '돌아가기 배선', r09: '회귀 테스트', r10: '크기·빈 파일', r12: '고아 HTML', r13: '영역 입구' };
  const list = Object.values(by).sort((a, b) => ({ high: 0, mid: 1, low: 2 })[a.sev] - ({ high: 0, mid: 1, low: 2 })[b.sev] || b.n - a.n);
  stat = `<section class="static"><h2>파일을 읽어서 본 것</h2><p class="lede">케이점검 규칙으로 저장소 전체를 훑은 수. 브라우저로 열어 본 것과는 다른 층.</p>
<table><thead><tr><th>무엇</th><th>급</th><th class="n">곳</th><th>예</th></tr></thead><tbody>${list.map((x) => `<tr><td>${esc(NAME[x.rule] || x.rule)}</td><td><span class="sev ${x.sev}">${({ high: '높음', mid: '중간', low: '낮음' })[x.sev]}</span></td><td class="n">${x.n}</td><td class="ex">${esc(String(x.ex).replace(/`/g, '').slice(0, 70))}<br><code>${esc(x.file)}</code></td></tr>`).join('')}</tbody></table></section>`;
}

const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>케이검수단 보고</title>
<meta name="claude:search" content="케이에듀 화면을 실제 브라우저로 열어 한 판 눌러 본 검수 보고서. 화면마다 막힘·걸림·통과 판정과 걸린 까닭, 첫 화면과 눌러 본 뒤 캡처, 더 낫게 할 의견이 카드로 나온다. 영역과 판정으로 걸러 볼 수 있는 QA 리포트.">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
:root{/* 한 줄 틀: 위에 요약, 아래로 판정 띠가 달린 카드가 나쁜 것부터 */
--paper:#f3f5f9;--card:#fff;--ink:#141d2f;--mute:#5d6880;--line:#dbe0ea;--navy:#1d3a70;
--stop:#c22a2a;--snag:#b06a00;--pass:#1f7a4a;--stopbg:#fbe9e9;--snagbg:#fdf2dc;--passbg:#e4f4ea;
--body:"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){color-scheme:dark;--paper:#0e131d;--card:#171e2c;--ink:#e8ecf4;--mute:#97a2b8;--line:#2a3345;--navy:#8fb0ee;--stop:#ff8080;--snag:#f0b34d;--pass:#6fd39b;--stopbg:#3a1c1e;--snagbg:#38290f;--passbg:#14301f}}
:root[data-theme="dark"]{color-scheme:dark;--paper:#0e131d;--card:#171e2c;--ink:#e8ecf4;--mute:#97a2b8;--line:#2a3345;--navy:#8fb0ee;--stop:#ff8080;--snag:#f0b34d;--pass:#6fd39b;--stopbg:#3a1c1e;--snagbg:#38290f;--passbg:#14301f}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.6 var(--body);word-break:keep-all;overflow-wrap:anywhere}
main{max-width:880px;margin:0 auto;padding:24px 16px 64px;display:flex;flex-direction:column;gap:20px}
h1{font-size:28px;line-height:1.25;margin:0;letter-spacing:-.02em;font-weight:800;text-wrap:balance}
h2{font-size:19px;margin:0 0 6px;font-weight:750}h3{font-size:17px;margin:0;font-weight:700;line-height:1.35}
a{color:var(--navy)}a:focus-visible,button:focus-visible{outline:3px solid var(--navy);outline-offset:2px}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
</style></head><body><main>
<style>.top .when{color:var(--mute);font-size:14px;margin:6px 0 0}.sum{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
.sum div{border-radius:12px;padding:12px 14px;font-weight:700}.sum b{display:block;font-size:30px;line-height:1.1;font-variant-numeric:tabular-nums}
.sum .stop{background:var(--stopbg);color:var(--stop)}.sum .snag{background:var(--snagbg);color:var(--snag)}.sum .pass{background:var(--passbg);color:var(--pass)}
.how{color:var(--mute);font-size:14px;margin:12px 0 0}</style>
<section class="top"><h1>케이검수단 보고</h1>
<p class="when">${esc(when)} · 커밋 ${esc(W.commit || '-')} · 크롬북 크기(${W.viewport.width}×${W.viewport.height})로 ${rows.length}화면</p>
<div class="sum"><div class="stop"><b>${W.sum.stop}</b>막힘</div><div class="snag"><b>${W.sum.snag}</b>걸림</div><div class="pass"><b>${W.sum.pass}</b>통과</div></div>
<p class="how">막힘은 오류가 나거나 없는 파일을 부르거나 화면이 빈 것. 걸림은 열리긴 하는데 글씨·나가는 길·반응에서 걸린 것. 몸 인식처럼 기계가 못 본 것은 카드마다 따로 적었다.</p></section>
${(OP._summary || []).length ? `<style>.big{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px}.big ul{margin:6px 0 0;padding-left:20px}.big li{margin:4px 0}</style>
<section class="big"><h2>전체에서 본 것</h2><ul>${OP._summary.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
<style>.filters{display:flex;flex-wrap:wrap;gap:8px;position:sticky;top:0;background:var(--paper);padding:10px 0;z-index:2;border-bottom:1px solid var(--line)}
.filters button{font:inherit;font-size:14px;font-weight:650;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 13px;cursor:pointer}
.filters button[aria-pressed="true"]{background:var(--navy);border-color:var(--navy);color:var(--card)}
.filters .gap{flex-basis:100%;height:0}</style>
<nav class="filters" aria-label="걸러 보기">
<button data-f="v" data-k="" aria-pressed="true">전부</button><button data-f="v" data-k="stop">막힘</button><button data-f="v" data-k="snag">걸림</button><button data-f="v" data-k="pass">통과</button>
<span class="gap"></span><button data-f="a" data-k="" aria-pressed="true">모든 영역</button>${areas.map((a) => `<button data-f="a" data-k="${esc(a)}">${esc(a)}</button>`).join('')}</nav>
<style>.cards{display:flex;flex-direction:column;gap:14px}.card{background:var(--card);border:1px solid var(--line);border-left:6px solid var(--pass);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:10px}
.card.stop{border-left-color:var(--stop)}.card.snag{border-left-color:var(--snag)}.card[hidden]{display:none}
.card header{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;align-items:center}.card header a,.card header .area{grid-column:1/-1;font-size:13px}.card .area{color:var(--mute)}
.pill{font-size:12.5px;font-weight:800;border-radius:6px;padding:2px 8px}.pill.stop{background:var(--stopbg);color:var(--stop)}.pill.snag{background:var(--snagbg);color:var(--snag)}.pill.pass{background:var(--passbg);color:var(--pass)}
.find{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:5px}.find li{padding-left:14px;border-left:3px solid var(--snag);font-size:15px}.find li.stop{border-left-color:var(--stop);font-weight:650}
.op{background:var(--paper);border-radius:10px;padding:10px 12px;font-size:15px}.op p{margin:0}.op .good{color:var(--pass);font-weight:650}.op ul{margin:6px 0 0;padding-left:19px}.op li{margin:3px 0}
.steps,.cant,.meta{margin:0;font-size:13.5px;color:var(--mute)}.step{display:inline-block;border:1px solid var(--line);border-radius:6px;padding:1px 7px;margin:2px 3px 2px 0;color:var(--ink)}.step.no{border-color:var(--snag);color:var(--snag)}
.shots{display:grid;grid-template-columns:1fr 1fr;gap:8px}.shots figure{margin:0}.shots img{display:block;width:100%;height:auto;border-radius:8px;border:1px solid var(--line);background:var(--paper)}
.shots figcaption{font-size:12px;color:var(--mute);margin-top:3px}@media (max-width:480px){.shots{grid-template-columns:1fr}}</style>
<section class="cards">${rows.map(card).join('\n')}</section>
${stat ? `<style>.static{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px;overflow-x:auto}.lede{color:var(--mute);font-size:14px;margin:0 0 10px}
table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:left;padding:7px 8px;border-top:1px solid var(--line);vertical-align:top}th{color:var(--mute);font-weight:650;border-top:0}
.n{text-align:right;font-variant-numeric:tabular-nums}.ex{color:var(--mute)}code{font-size:12px}.sev{font-weight:750}.sev.high{color:var(--stop)}.sev.mid{color:var(--snag)}.sev.low{color:var(--mute)}</style>${stat}` : ''}
</main>
<script>
const pick={v:'',a:''};
document.querySelector('.filters').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pick[b.dataset.f]=b.dataset.k;
document.querySelectorAll('.filters button[data-f="'+b.dataset.f+'"]').forEach(x=>x.setAttribute('aria-pressed',x===b));
document.querySelectorAll('.card').forEach(c=>{c.hidden=!((!pick.v||c.dataset.v===pick.v)&&(!pick.a||c.dataset.a===pick.a))})});
</script>
</body></html>`;
fs.writeFileSync(path.join(REP, 'index.html'), html);

const md = [`# 케이검수단 보고 — ${when} (커밋 ${W.commit || '-'})`, '', `${rows.length}화면 · 막힘 ${W.sum.stop} · 걸림 ${W.sum.snag} · 통과 ${W.sum.pass}`, ''];
for (const t of OP._summary || []) md.push('- ' + t); if ((OP._summary || []).length) md.push('');
for (const v of ['stop', 'snag']) { const g = rows.filter((r) => r.verdict === v); if (!g.length) continue; md.push(`## ${WORD[v]} ${g.length}`, '');
  for (const r of g) { md.push(`- **${r.name || r.url}** \`${r.url}\``); for (const t of [...r.stop, ...r.snag]) md.push('  - ' + t); for (const t of ((OP[r.url] || {}).better || [])) md.push('  - 더 낫게: ' + t); } md.push(''); }
md.push(`## 통과 ${W.sum.pass}`, '', rows.filter((r) => r.verdict === 'pass').map((r) => '`' + r.url + '`').join(' · '));
fs.writeFileSync(path.join(OUT, 'report.md'), md.join('\n'));
console.log('보고서: ' + path.relative(process.cwd(), path.join(REP, 'index.html')) + ' · ' + path.relative(process.cwd(), path.join(OUT, 'report.md')));
