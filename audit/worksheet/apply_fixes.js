#!/usr/bin/env node
'use strict';
/* 고침 목록(JSON) 을 세트 파일에 적용 — 지금 글에 from 이 있어야만 바꾼다(없으면 멈추고 알림)
 * node audit/worksheet/apply_fixes.js audit/worksheet/fixes/<묶음>.json [--dry]
 * 한 줄 = { set, seq, alt?(1부터, 없으면 원본), path("stem" · "explanation[1]" · "options[2].t" · "answer[0]" · "correct"), from, to, why }
 *   path "correct" = 정답 보기 옮기기: to = 새 정답 보기 번호(1부터), from = 지금 정답 번호
 * 세트 파일은 2칸 들여쓰기 JSON 으로 다시 쓴다(원래 꼴과 같음). */
const fs = require('fs'), path = require('path');
const L = require('./lib');
const file = process.argv[2], DRY = process.argv.includes('--dry');
const list = JSON.parse(fs.readFileSync(file, 'utf8'));
const cache = {};
const load = s => cache[s] || (cache[s] = { raw: fs.readFileSync(path.join(L.DATA, s + '.json'), 'utf8'), d: JSON.parse(fs.readFileSync(path.join(L.DATA, s + '.json'), 'utf8')) });
let ok = 0, fail = 0;
/* 파일 꼴을 그대로 두고 글 값만 바꾸기 — 원래 글에서 각 글 값의 자리(경로 → 시작·끝)를 찾아 그 자리만 갈아 끼움 */
function strPos(raw) {
  const pos = {}; const st = []; let i = 0;
  const ws = () => { while (/\s/.test(raw[i])) i++; };
  function str() { const a = i; i++; while (raw[i] !== '"') { if (raw[i] === '\\') i++; i++; } i++; return [a, i]; }
  function val(pth) {
    ws(); const c = raw[i];
    if (c === '{') { i++; ws(); if (raw[i] === '}') { i++; return; } for (;;) { ws(); const [a, b] = str(); const k = JSON.parse(raw.slice(a, b)); ws(); i++; val(pth.concat(k)); ws(); if (raw[i] === ',') { i++; continue; } i++; return; } }
    if (c === '[') { i++; ws(); if (raw[i] === ']') { i++; return; } for (let n = 0; ; n++) { val(pth.concat(n)); ws(); if (raw[i] === ',') { i++; continue; } i++; return; } }
    if (c === '"') { const r = str(); pos[pth.join('\u0001')] = r; return; }
    while (i < raw.length && !/[,\]}\s]/.test(raw[i])) i++;
  }
  val([]); return pos;
}
function walk(o, pth, out) { if (typeof o === 'string') out[pth.join('\u0001')] = o; else if (o && typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], pth.concat(Array.isArray(o) ? +k : k), out); return out; }
function splice(raw, d) {
  const a = walk(JSON.parse(raw), [], {}), b = walk(d, [], {});
  if (Object.keys(a).sort().join('\n') !== Object.keys(b).sort().join('\n')) return null;   /* 칸이 늘거나 줄면 이 방법으로 못 함 */
  const pos = strPos(raw); const ch = Object.keys(b).filter(k => a[k] !== b[k]).map(k => [pos[k], JSON.stringify(b[k])]).sort((x, y) => y[0][0] - x[0][0]);
  for (const [[s, e], t] of ch) raw = raw.slice(0, s) + t + raw.slice(e);
  return JSON.stringify(JSON.parse(raw)) === JSON.stringify(d) ? raw : null;
}

function getRef(obj, p) {   /* "options[2].t" → [부모, 키] */
  const toks = p.replace(/\[(\d+)\]/g, '.$1').split('.');
  let o = obj; for (let i = 0; i < toks.length - 1; i++) { o = o[toks[i]]; if (o == null) return null; }
  return [o, toks[toks.length - 1]];
}
for (const f of list) {
  const S = load(f.set); const q = S.d.questions.find(x => x.seq === f.seq);
  if (!q) { console.log('✗ 문항 없음', f.set, f.seq); fail++; continue; }
  let tgt = q;
  if (f.alt) { tgt = (q.variant_rule && q.variant_rule.alt || [])[f.alt - 1]; if (!tgt) { console.log('✗ alt 없음', f.set, f.seq, f.alt); fail++; continue; } }
  if (f.path === 'correct') {
    const arr = tgt.options || q.options; const cur = arr.findIndex(o => o.correct) + 1;
    if (cur !== f.from) { console.log('✗ 지금 정답 번호가 다름', f.set, f.seq, f.alt || '', cur, '≠', f.from); fail++; continue; }
    const old = arr[f.from - 1], nw = arr[f.to - 1];
    const mis = nw.mis || nw.mis_target || old.mis_target; delete old.correct; if (mis) old.mis = mis; delete old.mis_target;
    nw.correct = true; delete nw.mis; delete nw.mis_target;
    S.mustRewrite = true; ok++; continue;
  }
  /* alt 조각에 칸이 없으면 원본 칸을 덮어 쓴 것 — alt 를 고치려면 그 칸을 복사해 넣어야 한다 */
  const top = f.path.split(/[.[]/)[0];
  if (f.alt && tgt[top] === undefined) { tgt[top] = JSON.parse(JSON.stringify(q[top])); S.mustRewrite = true; }
  const ref = getRef(tgt, f.path);
  if (!ref || typeof ref[0][ref[1]] !== 'string') { console.log('✗ 칸이 글이 아님', f.set, f.seq, f.alt || '', f.path); fail++; continue; }
  const cur = ref[0][ref[1]];
  if (cur.indexOf(f.from) < 0) { console.log('✗ 지금 글에 from 이 없음', f.set, f.seq, f.alt || '', f.path, JSON.stringify(f.from)); fail++; continue; }
  const nv = f.from === cur ? f.to : cur.split(f.from).join(f.to);
  ref[0][ref[1]] = nv;
  /* 원래 파일 꼴을 지키려고 글자 그대로 바꾸기를 먼저 해 본다(같은 글이 파일에 한 번만 있을 때) */
  const eo = JSON.stringify(cur).slice(1, -1), en = JSON.stringify(nv).slice(1, -1);
  if (!S.rawDirty && S.raw.split(eo).length === 2) S.raw = S.raw.replace(eo, () => en); else S.mustRewrite = true;
  ok++;
}
const outs = {};
for (const [s, S] of Object.entries(cache)) {
  const orig = fs.readFileSync(path.join(L.DATA, s + '.json'), 'utf8');
  const eol = orig.indexOf('\r\n') >= 0 ? '\r\n' : '\n';
  const ind = (orig.match(/\n( +)"/) || [, ' '])[1].length;
  const ser = d => { let o = JSON.stringify(d, null, ind); if (eol === '\r\n') o = o.replace(/\n/g, '\r\n'); if (/\n$/.test(orig)) o += eol; return o; };
  if (S.mustRewrite) {
    if (ser(JSON.parse(orig)) !== orig) {
      const sp = splice(orig, S.d);
      if (sp == null) { console.log('✗ 이 파일은 다시 쓰면 꼴이 바뀜 — 손으로 고칠 것:', s); fail++; continue; }
      outs[s] = sp; continue;
    }
    outs[s] = ser(S.d);
  } else {
    if (JSON.stringify(JSON.parse(S.raw)) !== JSON.stringify(S.d)) { console.log('✗ 글자 바꾸기 결과가 어긋남:', s); fail++; continue; }
    outs[s] = S.raw;
  }
}
if (!DRY && !fail) for (const [s, o] of Object.entries(outs)) fs.writeFileSync(path.join(L.DATA, s + '.json'), o);
console.log(`고침 ${ok} · 실패 ${fail}${DRY ? ' (시험)' : fail ? ' — 하나라도 실패하면 아무것도 안 씀' : ''} · 파일 ${Object.keys(cache).length}`);
process.exit(fail ? 1 : 0);
