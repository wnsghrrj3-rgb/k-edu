// 학생 풀이 화면 · 종이(교사용) 화면 검사 — 모든 화면 세트를 열어 문항마다 정답을 넣고 채점이 「맞음」으로 나오는지,
// 콘솔 오류가 없는지, 교사용 정답표에 영어 코드(M3-2-u1-C9 · X13 · D1 · mc …)가 보이지 않는지 본다.
// 소리 없음: PLAYWRIGHT=~/.pw/shim.cjs (말소리 · 효과음 0, --mute-audio)
// node audit/worksheet/screen_check.mjs http://127.0.0.1:8791 [세트 수 제한] [종이 검사 세트 간격]
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const require = createRequire(import.meta.url);
const pw = require(process.env.PLAYWRIGHT);
const BASE = process.argv[2] || 'http://127.0.0.1:8791', LIMIT = +(process.argv[3] || 0), PAPER_EVERY = +(process.argv[4] || 20);
const DATA = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..', '..', 'kedu', 'worksheet', 'data');
const VIS = /_(L\d+_(basic|challenge)|review_[a-d])\.json$/;
/* 화면 세트만 — 갈래가 차시·도전·단원 평가인 것(응용으로 숨긴 옛 세트는 뺌) */
const SHOW = new Set(['lesson_basic', 'lesson_challenge', 'unit_review']);
let sets = fs.readdirSync(DATA).filter(f => VIS.test(f)).filter(f => SHOW.has(JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')).kind)).map(f => f.replace('.json', '')).sort();
if (LIMIT) sets = sets.slice(0, LIMIT);
const b = await pw.chromium.launch({ headless: true });
const page = await b.newPage();
const errs = []; let cur = '';
page.on('pageerror', e => errs.push(cur + ' | pageerror ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/favicon|supabase|Failed to load resource/i.test(m.text())) errs.push(cur + ' | console ' + m.text().slice(0, 200)); });
const bad = [], CODE = /\b(?:[A-Z]{1,2}\d-\d-u\d+-[CX]\d+|M\d-\d-u\d+|u\d+|L\d\d|D[1-4]|M\d\d|X\d\d|mc|sa|ox|essay|blank|match)\b/;
let nq = 0, nset = 0, npaper = 0;
for (const [si, s] of sets.entries()) {
  for (const seed of [1, 2, 3]) {
    cur = `${s} seed${seed}`;
    await page.goto(`${BASE}/kedu/worksheet/play.html?set=${s}&seed=${seed}`, { waitUntil: 'load' });
    await page.evaluate(() => localStorage.clear());
    const res = await page.evaluate(async () => {
      const out = [];
      for (let i = 0; i < Q.length; i++) {
        try {
          idx = i; state.answers = {}; renderQ(); const q = Q[i]; const ans = document.getElementById('ans');
          const click = sel => { const e = ans.querySelector(sel); if (!e) throw new Error('없음 ' + sel); e.click(); };
          if (q.kind === 'sa') {
            const a = q.answer[0];
            if (/^\d+$/.test(a) && q.answer.every(x => /^\d+$/.test(x))) { for (const ch of a) click(`.pad button[data-n="${ch}"]`); click('.pad button[data-n="go"]'); }
            else { const ta = ans.querySelector('#ta'); ta.value = a; ta.oninput(); click('#go'); }
          } else if (q.kind === 'ox') { click(`.ox[data-v="${q.answer}"]`); click(`.opt[data-i="${q.reason_options.findIndex(o => o.correct)}"]`); }
          else if (q.kind === 'match') { q.pairs.forEach((p, k) => { click(`.l[data-i="${k}"]`); click(`.r[data-i="${k}"]`); }); click('#go'); }
          else if (q.kind === 'essay') { const ta = ans.querySelector('#ta'); ta.value = '답'; click('#go'); }
          else { click(`.opt[data-i="${q.options.findIndex(o => o.correct)}"]`); }
          const a = state.answers[i]; const ok = q.kind === 'essay' ? !!(a && a.pending) : !!(a && a.ok);
          const stem = document.getElementById('stem').textContent;
          out.push({ i, kind: q.kind, ok, empty: !stem.trim() || /undefined|NaN|\[object Object\]/.test(document.querySelector('.q').textContent) });
        } catch (e) { out.push({ i, kind: Q[i] && Q[i].kind, ok: false, err: e.message }); }
      }
      return out;
    });
    for (const r of res) { nq++; if (!r.ok || r.empty || r.err) bad.push(`${cur} ${r.i + 1}번(${r.kind}) ${r.err || (!r.ok ? '정답을 넣었는데 틀림' : '빈 글/undefined')}`); }
  }
  nset++;
  if (si % PAPER_EVERY === 0) {   // 종이(교사용) — 정답표에 코드가 보이면 오류
    cur = `${s} paper`;
    await page.goto(`${BASE}/kedu/worksheet/play.html?set=${s}&mode=paper&seed=1`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__MISDIC && document.querySelector('.key-sheet') && !/불러오는 중/.test(document.querySelector('.key-sheet').textContent), null, { timeout: 8000 }).catch(() => bad.push(cur + ' 정답표 개념 이름이 안 옴'));
    const t = await page.evaluate(() => [...document.querySelectorAll('table.key td')].map(td => td.textContent).join(' | '));
    const m = t.match(CODE); if (m) bad.push(`${cur} 정답표에 코드처럼 보이는 글 「${m[0]}」`);
    if (/undefined/.test(t)) bad.push(`${cur} 정답표에 undefined`);
    npaper++;
  }
  if (nset % 200 === 0) console.log('…', nset, '세트', nq, '문항', '문제', bad.length, '오류', errs.length);
}
await b.close();
console.log([...new Set(bad)].slice(0, 80).join('\n')); console.log([...new Set(errs)].slice(0, 40).join('\n'));
console.log(`세트 ${nset} · 문항 화면 ${nq}(씨앗 세 개) · 종이 ${npaper} · 문제 ${new Set(bad).size} · 콘솔 오류 ${new Set(errs).size}`);
process.exit(bad.length || errs.length ? 1 : 0);
