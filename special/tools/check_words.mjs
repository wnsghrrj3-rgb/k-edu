// 낱말 검사: 화면에 나가는 글 전부에서 쓰지 않기로 한 낱말을 찾는다. 0이어야 한다.
//   node special/tools/check_words.mjs [폴더=special] [-v]
// 보는 것: special/ 아래의 html · js · json · css · svg · webmanifest (주석은 뺀다. 화면에 나가지 않는다)
// 안 보는 것: old/ · 만드는 도구(tools/ 안의 .mjs · .py · .sh · .cjs) · 내려받은 묶음(vendor · three 등) · 말소리 견본
// 찾는 낱말: 「특수」「자폐」「담임」「치료」「개선」「효과」(「효과음」은 소리 이름이라 뺀다)와 진단 이름
// 밖에 보이는 화면(tour/ · booth/ · about/one/)에서는 「케이에듀」(K-edu)도 찾는다
// 세지 않는 것: 소개 화면(about/index.html) 맨 아래 출처의 원래 제목(밖의 글로 가는 고리 줄 · data-source · <cite>, 12-09 에 그렇게 정했다)
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('-')) || path.join(here, '..'));
const verbose = process.argv.includes('-v');
const WORDS = /특수|자폐|담임|치료|개선|효과(?!음)|ADHD|주의력\s?결핍|지적\s?장애|발달\s?장애|학습\s?장애|정서\s?장애|언어\s?장애|다운\s?증후군|아스퍼거|뇌성\s?마비|뇌병변|스펙트럼\s?장애|장애\s?(아동|학생|아|인)/g;
const BRAND = /케이\s?에듀|K-?edu(?![\w./-])/gi;
const OUTSIDE = /^(tour|booth|about\/one)\//;
const SKIP_DIR = /(^|\/)(old|node_modules|vendor|samples|audio|audio_edge|raw|assets|shots_[^/]*)(\/|$)/;
const TAKE = /\.(html|js|json|css|svg|webmanifest)$/;
const TOOL = /(^|\/)tools\/[^/]*\.(mjs|cjs|py|sh)$|(^|\/)tools\/(lib|serve)\.[a-z]+$/;
const BIG = /(three|\.min)\.[a-z.]*js$|(^|\/)(manifest|made|have|samples_plan)\.json$/;
async function walk(dir, rel = '') {
  const outp = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) { if (!SKIP_DIR.test(r)) outp.push(...await walk(path.join(dir, e.name), r)); }
    else if (TAKE.test(e.name) && !TOOL.test(r) && !BIG.test(r)) outp.push(r);
  }
  return outp;
}
// 주석을 같은 길이의 빈칸으로 바꾼다(줄 번호가 그대로 남게)
const blank = (s) => s.replace(/[^\n]/g, ' ');
function strip(text, kind) {
  if (kind === 'html' || kind === 'svg') text = text.replace(/<!--[\s\S]*?-->/g, blank);
  if (kind !== 'json') text = text.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (kind === 'js' || kind === 'html') text = text.replace(/(^|[^:"'`\\/])\/\/[^\n]*/g, (m, a) => a + blank(m.slice(a.length)));
  return text;
}
const files = await walk(root);
const found = [];
for (const rel of files) {
  const raw = await readFile(path.join(root, rel), 'utf8');
  const text = strip(raw, rel.split('.').pop() === 'webmanifest' ? 'json' : rel.split('.').pop());
  const rawLines = raw.split('\n');
  text.split('\n').forEach((line, i) => {
    const src = rel === 'about/index.html' && /data-source|<cite|<li><a href="https?:/.test(rawLines[i]);
    if (src) return;
    for (const m of line.matchAll(WORDS)) found.push({ rel, n: i + 1, w: m[0], line: rawLines[i].trim().slice(0, 140) });
    if (OUTSIDE.test(rel)) for (const m of line.matchAll(BRAND)) found.push({ rel, n: i + 1, w: m[0], line: rawLines[i].trim().slice(0, 140) });
  });
}
for (const f of found) console.log(`${f.rel}:${f.n} 「${f.w}」 ${f.line}`);
if (verbose) console.log(files.join('\n'));
console.log(`낱말 검사: 파일 ${files.length}개 · 찾은 것 ${found.length}`);
process.exit(found.length ? 1 : 0);
