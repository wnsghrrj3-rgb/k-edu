// 영어 1단계의 검사.
//   node scripts/kids_areas/en/check.mjs               자료 + 칸 88 · 졸업선 · 살펴보기 · 문의 여러 모습을 스스로 눌러 끝까지(빨리 감는 시계)
//   node scripts/kids_areas/en/check.mjs data          자료만        en-1-001,grad,probe,door   골라서        --jobs=5
// 화면의 겹침은 공통 검사 scripts/check_kids_layout.mjs 의 재는 부분(inject)을 그대로 불러와 세 크기(1366 · 1024 · 1920)로 잰다. 공통 것에 --base 가 생기면 그것도 돌린다.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), EN = path.join(ROOT, 'kids/house/areas/en/'), J = (f) => JSON.parse(fs.readFileSync(EN + f, 'utf8'));
const arg = process.argv.slice(2), pick = arg.find((a) => !a.startsWith('--')), jobs = +((arg.find((a) => a.startsWith('--jobs=')) || '').slice(7) || 5), bad = []; const ok = (c, m) => { if (!c) bad.push(m); };

// ── 자료
const cells = J('s1/cells.json'), words = J('s1/words.json'), { chants } = J('s1/chants.json'), { grad, probe } = J('s1/grad.json'), lines = J('voice/lines.json'), man = J('manifest.json'), LINE = Object.fromEntries(lines.map((l) => [l.id, l])), wl = (w) => ({ hello: 'p.hello', 'bye-bye': 'p.bye' })[w] || 'w.' + w;
// 답으로 두 번이 안 되는 것을 알고 넘길 낱말(지금은 없다)
const FEW = [], notes = [];
const main = cells.filter((c) => !c.side), side = cells.filter((c) => c.side), count = (s) => s.trim().split(/\s+/).length;
ok(new Set(cells.map((c) => c.id)).size === cells.length, '칸 번호가 겹친다'); ok(main.length >= 74, '놀이 칸 ' + main.length); ok(side.length === 14, '옆으로 넓힌 칸 ' + side.length); ok(man.stages['1'].cells === cells.length, '명함의 칸 수');
ok(new Set(lines.map((l) => l.id)).size === lines.length, '말 줄 번호가 겹친다');
const NAMES = fs.readdirSync(ROOT + '/kids/house/play/methods').map((f) => (/^m\d+_(\w+)\.js$/.exec(f) || [])[1]);
for (const c of cells) {
  ok(/^en-1-\d{3}$/.test(c.id) && c.stage === 1, c.id + ' 번호'); ok(c.head && c.adult, c.id + ' 머리말이나 어른 한 줄이 없다'); ok(count(c.head) <= 5, c.id + ' 머리말이 길다'); ok(LINE[c.head_line] && LINE[c.head_line].text === c.head, c.id + ' 머리말의 말 줄'); ok(c.methods.every((m) => NAMES.includes(m)), c.id + ' 방법 이름 ' + c.methods);
  ok(!c.methods.includes('chant') || c.items.song || chants.some((h) => h.id === c.items.chant), c.id + ' 어느 챈트인지 없다'); ok(c.items.song || c.items.rounds.length === 5, c.id + ' 판 수'); for (const r of c.items.rounds) { ok(r.target && r.other && r.target !== r.other, c.id + ' 보기 둘'); ok(LINE[r.say], c.id + ' 말 줄에 없다 ' + r.say); for (const w of [r.target, r.other]) ok(LINE[wl(w)], c.id + ' 낱말 줄에 없다 ' + w); if (r.method === 'teach') ok([r.target, r.other].includes(r.did), c.id + ' 조림이가 한 것'); }
}
for (const l of lines) if (l.role === 'en' && !l.id.startsWith('abc.')) ok(count(l.text) <= 5, '영어 말이 길다 ' + l.text);
ok(words.length === 60, '낱말 ' + words.length); for (const w of words) { const n = cells.flatMap((c) => c.items.rounds).filter((r) => r.target === w.en).length; if (n < 2) (FEW.includes(w.en) ? notes : bad).push(`답으로 ${n}번: ${w.en}`); }
for (const c of chants) c.lines.forEach((id, i) => ok(LINE[id] && LINE[id].text === c.text[i] && c.glow[i].length, '챈트 ' + id)); for (const q of [...grad.words.map((w) => ({ target: w })), ...probe.questions]) ok(LINE[wl(q.target)] && (!q.say || LINE[q.say]), '졸업선 · 살펴보기 ' + q.target);
// 소리: 만든 적이 있으면(목록이 있으면) 말 줄마다 파일이 있어야 한다
const vm = fs.existsSync(EN + 'voice/s1/manifest.json') ? J('voice/s1/manifest.json') : null; let voice = '없음'; if (vm) { const miss = lines.filter((l) => { const f = vm.files[l.role + '|' + l.text]; return !f || !fs.existsSync(EN + 'voice/' + f); }); ok(!miss.length, `소리 파일이 없는 말 줄 ${miss.length}: ` + miss.slice(0, 5).map((l) => l.id)); voice = `말 줄 ${lines.length} · 파일 ${new Set(Object.values(vm.files)).size}`; }
console.log(`자료: 놀이 칸 ${main.length} · 옆 ${side.length} · 낱말 ${words.length} · 소리 ${voice} · 걸림 ${bad.length}`); bad.forEach((b) => console.log('  ✗ ' + b)); notes.forEach((b) => console.log('  · 알고 있는 것: ' + b)); if (pick === 'data') process.exit(bad.length ? 1 : 0);

// ── 화면
const pw = createRequire(import.meta.url)('playwright'), TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, s) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); fs.createReadStream(f).pipe(s); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${srv.address().port}/kids/house/areas/en/`;
const inject = /function inject\(\) \{[\s\S]*?\n\}\n(?=let bad)/.exec(fs.readFileSync(ROOT + '/scripts/check_kids_layout.mjs', 'utf8').replace(/\r/g, ''))[0];
// 보이는 글자: 띠의 물음표와 어른 한 줄은 뺀다
const TEXT = `window.__letters = new Set(); if (location.protocol === 'http:') fetch('/kids/house/voice/lines.json').then((r) => r.json()).then((l) => { window.__houseLines = Object.fromEntries(l.map((x) => [x.id, x.role + '|' + x.text])); }); window.__look = () => { const S = document.querySelector('#stage'); if (!S) return; const w = document.createTreeWalker(S, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) { const s = n.data.trim(), e = n.parentElement; if (!/[A-Za-z가-힣0-9]/.test(s) || e.closest('.aadult,.aq,style')) continue; if (e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width) window.__letters.add(s); } };`;
const all = main.map((c) => c.id), KEY = 'kedu.kids.house.v1', mem = (done, grad = {}) => JSON.stringify({ v: 1, consent: true, setup: true, name: '', areas: { en: { stage: 1, done: Object.fromEntries(done.map((x) => [x, '2026-1-1'])), grad } }, log: [], stickers: [], breads: 0, gifts: [], books: [], charms: [], methods: [], opened: [], done: {}, vol: .95, lines: [], notes: [], replays: [] });
const M = [...all, 'en-1-more'], DOORS = { 'door:0': [], 'door:7': all.slice(0, 7), 'door:22': all.slice(0, 22), 'door:45': all.slice(0, 45), 'door:73': all.slice(0, 73), 'door:flag': all, 'door:more': M, 'door:more9': [...M, ...side.slice(0, 9).map((c) => c.id)], 'door:again': [...M, ...side.map((c) => c.id)], 'door:won': [[...all, 'en-1-grad'], { 1: '2026-1-1' }] };
const want = { 'door:0': all[0], 'door:7': all[7], 'door:22': all[22], 'door:45': all[45], 'door:73': all[73], 'door:flag': 'flag', 'door:more': side[0].id, 'door:more9': side[9].id, 'door:again': 'flag', 'door:won': 'none' };
const list = pick ? pick.split(',').flatMap((x) => (x === 'door' ? Object.keys(DOORS) : /^(grad|probe)$/.test(x) ? 'en-1-' + x : x)) : [...Object.keys(DOORS), ...cells.map((c) => c.id), 'en-1-grad', 'en-1-probe'], Q = [...list], t0 = Date.now(); let fail = 0, snaps = 0;
async function work() {
  const b = await pw.chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-background-timer-throttling'] });
  while (Q.length) {
    const x = Q.shift(), isDoor = x.startsWith('door'), L = [], c = await b.newContext({ viewport: { width: 1024, height: 576 } }); await c.route(/fonts\.(googleapis|gstatic)\.com|googletagmanager|google-analytics/, (r) => r.abort());
    await c.addInitScript(`(${inject})(); ${TEXT} { const s = window.__snap; window.__snap = () => { s(); window.__look(); }; } setInterval(() => window.__look(), 200); window.__stay = true; addEventListener('error', () => { window.__err = 1; }); addEventListener('unhandledrejection', () => { window.__err = 1; }); ${isDoor ? 'window.__auto = false;' : ''}`); if (isDoor) { const d = DOORS[x], [done, g] = Array.isArray(d[0]) ? d : [d, {}]; await c.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, mem(done, g)]); }
    const p = await c.newPage(); p.on('pageerror', (e) => L.push('오류 ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('response', (r) => { if (r.status() === 404 && !/favicon/.test(r.url())) L.push('없는 파일 ' + r.url().slice(U.length - 20)); });
    try {
      await p.goto(U + (isDoor ? '?' : `play/?c=${x}&`) + 'stage=1&speed=8&nogl'); await p.waitForFunction(() => document.querySelector('.startcover, #ui > *') || (window.__house && window.__house.round && window.__house.round.round) || (window.__area && window.__area.done), null, { timeout: 40000, polling: 50 }); const k = await p.$('.startcover'); if (k) await k.click();
      if (isDoor) {
        await p.waitForFunction(() => window.__path, null, { timeout: 20000, polling: 50 }); await p.waitForTimeout(400); await p.evaluate(() => window.__snap()); const s = await p.evaluate(() => { const n = document.querySelectorAll('.next'), e = document.querySelector('.ecell.next,.eflag.next'); return [n.length, e ? e.dataset.c || 'flag' : 'none']; }); if (s[1] !== want[x] || s[0] > 1) L.push('다음 칸이 다르다: ' + s + ' ≠ ' + want[x]);
        const page0 = await p.evaluate(() => window.__path.page); for (const [lab, n] of [['앞으로', 9], ['뒤로', 9]]) for (let i = 0; i < n; i++) { const a = await p.$(`.earrow[aria-label=${lab}]`); if (!a) break; await a.dispatchEvent('pointerdown'); await p.waitForTimeout(120); await p.evaluate(() => window.__snap()); } void page0; if (x === 'door:0' && await p.$$eval('.ecell', (e) => e.some((q) => !q.classList.contains('far')))) L.push('못 가는 칸이 열려 있다');
      } else {
        await p.waitForFunction(() => window.__err || (window.__area && window.__area.done), null, { timeout: 60000, polling: 100 }); if (/grad|probe/.test(x) && !(await p.evaluate(() => window.__area.ok))) L.push('스스로 다 맞혔는데 못 넘었다');
      }
    } catch (e) { L.push('끝까지 못 감: ' + e.message.split('\n')[0] + ' ' + JSON.stringify(await p.evaluate(() => window.__house && window.__house.round).catch(() => null))); }
    const r = await p.evaluate(() => ({ bad: window.__bad, n: window.__snaps, cut: window.__house.voice.cut, asked: window.__house.voice.asked.map((a) => (window.__houseLines || {})[a] || a), tx: [...window.__letters], mem: sessionStorage.getItem('kedu.kids.house.v1') || localStorage.getItem('kedu.kids.house.v1') })).catch(() => null);
    if (r) { snaps += r.n; L.push(...new Set(r.bad.map((m) => m.replace(/^\d+ /, '')))); L.push(...r.cut.map((u) => '말이 끝나기 전에 바뀜 ' + u.join(' | ')), ...r.tx.map((s) => '글자가 보인다 「' + s + '」')); const set = new Set(lines.map((l) => l.role + '|' + l.text)); L.push(...[...new Set(r.asked)].filter((k) => !set.has(k)).map((k) => '영역 말 줄에 없는 말 ' + k)); if (/^en-1-\d/.test(x) && !JSON.parse(r.mem || '{}').areas?.en?.done?.[x]) L.push('마쳤다고 적히지 않았다'); if (x === 'en-1-probe' && /probe/.test(JSON.stringify(JSON.parse(r.mem || '{}').areas || ''))) L.push('살펴보기의 결과가 적혔다'); }
    if (L.length) { fail++; console.log('✗ ' + x + '\n   ' + [...new Set(L)].slice(0, 7).join('\n   ')); } await c.close();
  } await b.close();
}
await Promise.all(Array.from({ length: Math.min(jobs, list.length) }, work)); srv.close();
console.log(`화면: ${list.length}곳 · 잰 때 ${snaps} × 세 크기 · 걸림 ${fail} · ${Math.round((Date.now() - t0) / 1000)}초`); process.exit(bad.length || fail ? 1 : 0);
