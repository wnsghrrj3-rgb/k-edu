/* 「고쳐도 되는 곳」 밖을 건드렸으면 실패 — 절차서 §1. k-edu 와 (있으면) handoff 둘 다 본다.
   node kedu/teacher/walk/tools/check_scope.js [견줄 자리(기본 origin/main)] */
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), L = require('./_lib');
const OK = { kedu: [/^kedu\/teacher\/stage2\/stage2-walk\.(js|css)$/, /^kedu\/teacher\/stage2\/learn\.html$/, /^kedu\/teacher\/walk\//, /^CLAUDE\.md$/, /^\.claude\/commands\/walk\.md$/, /^\.claude\/agents\/walk-[\w-]+\.md$/, /^sql\/setup_walk_trace\.sql$/, /^sql\/APPLIED\.md$/],
  handoff: [/^kedu\/selfstudy\//, /^kedu\/스스로배움_[^/]*\.md$/, /^STATUS-kedu-selfstudy\.md$/, /^현황판\.md$/] };
let bad = 0;
function look(dir, ok, name) {
  if (!fs.existsSync(path.join(dir, '.git'))) return; const git = (...a) => { try { return execFileSync('git', ['-c', 'core.quotepath=false', ...a], { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 28 }); } catch (e) { return ''; } };
  const base = process.argv[2] || 'origin/main', mb = git('merge-base', base, 'HEAD').trim() || base;
  const files = new Set((git('diff', '--name-only', mb) + git('diff', '--name-only', '--cached') + git('ls-files', '--others', '--exclude-standard')).split('\n').filter(Boolean));
  const out = [...files].filter(f => !ok.some(r => r.test(f))); console.log(name + ': 바뀐 파일 ' + files.size + '개 · 밖을 건드린 것 ' + out.length + '개'); out.forEach(f => console.log('  ✗ ' + f)); bad += out.length;
  if (name === 'k-edu' && files.has('kedu/teacher/stage2/learn.html')) { // learn.html 은 걸음 층을 싣는 두 줄만
    const d = git('diff', '-U0', mb, '--', 'kedu/teacher/stage2/learn.html').split('\n').filter(l => /^[+-](?![+-])/.test(l)); const o2 = d.filter(l => !/^\+<(link rel="stylesheet" href|script src)="stage2-walk\.(css|js)">(<\/script>)?$/.test(l)); if (o2.length) { console.log('  ✗ learn.html 에 걸음 층 두 줄 말고 바뀐 줄: ' + o2.join(' / ')); bad++; } }
}
look(L.ROOT, OK.kedu, 'k-edu'); look(L.HANDOFF, OK.handoff, 'handoff'); process.exit(bad ? 1 : 0);
