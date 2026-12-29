// 영어 1~3단계의 검사.
//   node scripts/kids_areas/en/check.mjs 1             그 단계의 자료 + 칸 모두 · 졸업선 · 살펴보기 · 문의 여러 모습을 스스로 눌러 끝까지(빨리 감는 시계)
//   node scripts/kids_areas/en/check.mjs 1 data        자료만        1 en-1-001,grad,probe,door   골라서        --jobs=6 --part=1/3(셋으로 나눈 첫째)
// 화면의 겹침은 공통 검사 scripts/check_kids_layout.mjs 의 재는 부분(inject)을 그대로 불러와 세 크기(1366 · 1024 · 1920)로 잰다. 낱말 글자는 여기서 잰다:
//   안내 글 0(1단계) · 소리 나는 낱말마다 그 글자가 보인다 · 글자끼리와 글자와 그림이 겹치지 않는다 · 노래의 별 수 = 글자 수
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), EN = path.join(ROOT, 'kids/house/areas/en/'), J = (f) => JSON.parse(fs.readFileSync(EN + f, 'utf8'));
const arg = process.argv.slice(2), opt = (k, d) => (arg.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).split('=')[1], free = arg.filter((a) => !a.startsWith('--')), N = +(free.find((a) => /^[1-6]$/.test(a)) || 1), pick = free.find((a) => !/^[1-6]$/.test(a)), jobs = +opt('jobs', 6), [pa, pb] = opt('part', '1/1').split('/').map(Number), bad = []; const ok = (c, m) => { if (!c) bad.push(m); };

// ── 자료
const S = `s${N}/`, cells = J(S + 'cells.json'), words = J(S + 'words.json'), { chants } = J(S + 'chants.json'), { grad, probe } = J(S + 'grad.json'), lines = J(N === 1 ? 'voice/lines.json' : `voice/lines.s${N}.json`), man = J('manifest.json'), LINE = Object.fromEntries(lines.map((l) => [l.id, l])), key = (w) => w.replace(/[ -]/g, '_'), WORD = Object.fromEntries(words.map((w) => [w.en, w])), wl = (w) => ({ hello: 'p.hello', 'bye-bye': 'p.bye' })[w] || (/^[A-Z]$/.test(w) ? 'ln.' + w : WORD[w] && WORD[w].kind === 'ph' ? 'tw.' + key(w) : 'w.' + key(w));
const RULE = { 1: { play: 74, side: 14, others: 1, words: 5, new: 60, twice: 2 }, 2: { play: 90, side: 0, others: 1, words: 6, new: 120, twice: 1 }, 3: { play: 110, side: 0, others: 2, words: 7, new: 200, twice: 1 } }[N], OWN = ['repeat', 'book'];
const main = cells.filter((c) => !c.side), side = cells.filter((c) => c.side), count = (s) => s.trim().split(/\s+/).length, rounds = cells.flatMap((c) => c.items.rounds.map((r) => ({ ...r, c: c.id })));
ok(new Set(cells.map((c) => c.id)).size === cells.length, '칸 번호가 겹친다'); ok(main.length >= RULE.play, '놀이 칸 ' + main.length); ok(side.length >= RULE.side, '옆으로 넓힌 칸 ' + side.length); ok(man.stages[N].cells === cells.length, '명함의 칸 수'); ok(new Set(lines.map((l) => l.id)).size === lines.length, '말 줄 번호가 겹친다');
const NAMES = [...OWN, ...fs.readdirSync(ROOT + '/kids/house/play/methods').map((f) => (/^m\d+_(\w+)\.js$/.exec(f) || [])[1])];
for (const c of cells) {
  ok(new RegExp(`^en-${N}-\\d{3}$`).test(c.id) && c.stage === N, c.id + ' 번호'); ok(c.head && c.adult, c.id + ' 머리말이나 어른 한 줄이 없다'); ok(count(c.head) <= RULE.words, c.id + ' 머리말이 길다'); ok(LINE[c.head_line] && LINE[c.head_line].text === c.head, c.id + ' 머리말의 말 줄'); ok(c.methods.every((m) => NAMES.includes(m)), c.id + ' 방법 이름 ' + c.methods);
  ok(!c.methods.includes('chant') || c.items.song || chants.some((h) => h.id === c.items.chant), c.id + ' 어느 챈트인지 없다'); ok(c.items.song || c.items.book || c.items.rounds.length === 5, c.id + ' 판 수');
}
for (const r of rounds) { ok(r.target && r.others.length === RULE.others && !r.others.includes(r.target) && new Set(r.others).size === r.others.length, r.c + ' 보기 수 ' + r.target); for (const k of [r.say, r.then, r.first, ...(r.count_with || [])]) ok(!k || LINE[k], r.c + ' 말 줄에 없다 ' + k); for (const w of [r.target, ...r.others]) ok(LINE[wl(w)], r.c + ' 낱말 줄에 없다 ' + w); if (r.method === 'teach') ok([r.target, ...r.others].includes(r.did), r.c + ' 조림이가 한 것'); }
for (const l of lines) if (l.role === 'en' && !/^(abc|l3)\./.test(l.id)) for (const s of l.text.split(/(?<=[.!?]) /)) ok(count(s) <= RULE.words, '영어 말이 길다 ' + l.text);
const fresh = words.filter((w) => !w.old), pages = N > 2 ? J(S + 'books.json').flatMap((b) => b.words) : []; ok(fresh.length === RULE.new, '새 낱말 ' + fresh.length); for (const w of fresh) { const n = rounds.filter((r) => r.target === w.en || r.word === w.en).length + pages.filter((x) => x === w.en).length; ok(n >= RULE.twice, `답으로 ${n}번: ${w.en}`); } for (const w of words) ok(w.text && w.text === w.text.toLowerCase(), '보일 글자 ' + w.en);
if (N > 1) { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), kinds = N === 2 ? ['letter', 'letter-word'] : ['letter', 'pair-case', 'first-letter', 'trace']; for (const l of A) { ok(rounds.some((r) => kinds.includes(r.kind) && (N === 2 || r.case === 'lower') && (r.letter || r.target) === l), '답으로 안 나오는 글자 ' + l); ok(LINE['ln.' + l], '글자 이름 줄 ' + l); } }
for (const c of chants) c.lines.forEach((id, i) => ok(LINE[id] && LINE[id].text === c.text[i] && c.glow[i].length && c.glow[i].every((w) => WORD[w]), '챈트 ' + id)); for (const q of [...(grad.words && grad.words.map ? grad.words : []).map((w) => ({ target: w })), ...probe.questions]) ok(LINE[wl(q.target)] && (!q.say || LINE[q.say]), '졸업선 · 살펴보기 ' + q.target);
if (N > 2) { const B = J(S + 'books.json'); ok(B.length === 8, '그림책 ' + B.length); for (const b of B) { ok(b.pages.length === b.text.length && b.pages.every((k, i) => LINE[k] && LINE[k].text === b.text[i]), '그림책 쪽 ' + b.id); for (const m of ['listen', 'echo']) ok(cells.some((c) => c.items.book === b.id && c.items.mode === m), `그림책 칸 ${b.id} ${m}`); } }
// 소리: 만든 적이 있으면(목록이 있으면) 말 줄마다 파일이 있어야 한다
const vf = `voice/s${N}/manifest.json`, vm = fs.existsSync(EN + vf) ? J(vf) : null; let voice = '없음'; if (vm) { const miss = lines.filter((l) => { const f = vm.files[l.role + '|' + l.text]; return !f || !fs.existsSync(EN + 'voice/' + f); }); ok(!miss.length, `소리 파일이 없는 말 줄 ${miss.length}: ` + miss.slice(0, 5).map((l) => l.id)); voice = `말 줄 ${lines.length} · 파일 ${new Set(Object.values(vm.files)).size}`; }
console.log(`${N}단계 자료: 놀이 칸 ${main.length} · 옆 ${side.length} · 새 낱말 ${fresh.length} · 소리 ${voice} · 걸림 ${bad.length}`); bad.forEach((b) => console.log('  ✗ ' + b)); if (pick === 'data') process.exit(bad.length ? 1 : 0);

// ── 화면
const pw = createRequire(import.meta.url)('playwright'), TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, s) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); fs.createReadStream(f).pipe(s); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${srv.address().port}/kids/house/areas/en/`;
const inject = /function inject\(\) \{[\s\S]*?\n\}\n(?=let bad)/.exec(fs.readFileSync(ROOT + '/scripts/check_kids_layout.mjs', 'utf8').replace(/\r/g, ''))[0];
// 글자를 재는 부분. 띠의 물음표와 어른 한 줄은 뺀다
function letters(N, guides) {
  window.__letters = new Set(); window.__minFont = 999; window.__heardN = 0; const add = (m) => window.__letters.add(m), SHOW = { opacityProperty: true, visibilityProperty: true }, seen = (e) => e.checkVisibility(SHOW) && e.getBoundingClientRect().width > 0;
  if (location.protocol === 'http:') fetch('/kids/house/voice/lines.json').then((r) => r.json()).then((l) => { window.__houseLines = Object.fromEntries(l.map((x) => [x.id, x.role + '|' + x.text])); }).catch(() => {});
  const norm = (s) => String(s).trim().toLowerCase(), G = new Set(guides);
  // 소리 나는 낱말의 글자가 화면에 있나(곧바로, 늦어도 0.6초 안에). 문장과 두 낱말 말은 글 띠의 글자로도 된다
  window.__heard = (L, id) => { window.__heardN++; const is = () => L.every((w) => [...document.querySelectorAll('[data-word]')].some((e) => norm(e.dataset.word) === norm(w) && seen(e))) || (/^(f|tw|cmd|lf|w)\./.test(id) && [...document.querySelectorAll('.esent')].some((e) => e.dataset.k === id && seen(e))); if (is()) return; setTimeout(() => { if (!is()) add('소리 나는 낱말의 글자가 없다: ' + L + ' (' + id + ')'); }, 600); };
  window.__look = () => {
    const S = document.querySelector('#stage'); if (!S) return; const w = document.createTreeWalker(S, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const s = n.data.trim(), e = n.parentElement; if (!/[A-Za-z가-힣]/.test(s) || e.closest('.aadult,.aq,style,.aword,.esent,.eword') || !seen(e)) continue; if (N > 1 && e.closest('#guide') && G.has(s)) continue; if (e.closest(N > 1 ? '.aband' : '.aband svg')) continue; add('글자가 보인다 「' + s + '」'); }
    const stars = document.querySelectorAll('.estar'); if (stars.length && [...stars].some((s) => !s.querySelector('.elt path'))) add('글자 없는 별');
  };
  window.__measure = () => {
    const S = document.querySelector('#stage'); if (!S) return; const w0 = S.style.width; S.classList.add('still');
    for (const W of [1366, 1024, 1920]) {
      S.style.width = W + 'px'; const b = S.getBoundingClientRect(), k = 1280 / b.width, box = (e) => { const r = e.getBoundingClientRect(); return [(r.left - b.left) * k, (r.top - b.top) * k, (r.right - b.left) * k, (r.bottom - b.top) * k]; }, T = 3, over = (p, q) => [Math.min(p[2], q[2]) - Math.max(p[0], q[0]), Math.min(p[3], q[3]) - Math.max(p[1], q[1])];
      const A = [...S.querySelectorAll('.aword')].filter((e) => seen(e) && !e.closest('.bye,.bite,.lift')).map((e) => [e, box(e), e.closest('#ui > *') || e]), P = [...S.querySelectorAll('#ui .art,#ui img.fj')].filter((e) => seen(e) && !e.closest('.bye,.bite,.lift,.epaw,.ring,.footp,.eact')).map((e) => [e, box(e.firstElementChild || e), e.closest('#ui > *')]);
      A.forEach(([e, r, o], i) => {
        const t = e.dataset.word, f = parseFloat(getComputedStyle(e).fontSize) * k; window.__minFont = Math.min(window.__minFont, f); if (f < 24) add(`글자가 작다 ${t} ${Math.round(f)}`); if (r[0] < -T || r[2] > 1280 + T || r[3] > 720 + T || r[1] < -T) add(`글자가 무대 밖 ${t} ${r.map(Math.round)}`);
        for (const [g, q, o2] of A.slice(i + 1)) if (o2 !== o || g.parentElement !== e.parentElement) { const [x, y] = over(r, q); if (x > T && y > T) add(`글자끼리 겹침 ${t} ↔ ${g.dataset.word}`); }
        for (const [g, q, o2] of P) { const [x, y] = over(r, q); if (x <= T || y <= T) continue; if (o2 === o) { if (y > (r[3] - r[1]) * .45) add(`글자가 제 그림을 가림 ${t} ${Math.round(y)} / ${Math.round(r[3] - r[1])} <${o.dataset.f}>`); } else if (!(o2 && o2._l === o) && !(o._bin && (o2 === o._bin || o2._l === o._bin)) && !o2.classList.contains('peek') && +(getComputedStyle(o2).zIndex) !== 840) add(`글자와 다른 그림 겹침 ${t} ↔ ${o2.dataset.f || o2.className}`); }
      });
    }
    S.style.width = w0; S.classList.remove('still');
  };
  const s = window.__snap; window.__snap = () => { s(); window.__look(); window.__measure(); }; setInterval(() => window.__look(), 200);
}
const all = main.map((c) => c.id), KEY = 'kedu.kids.house.v1', mem = (done, g = {}) => JSON.stringify({ v: 1, consent: true, setup: true, name: '', areas: { en: { stage: N, done: Object.fromEntries(done.map((x) => [x, '2026-1-1'])), grad: g } }, log: [], stickers: [], breads: 0, gifts: [], books: [], charms: [], methods: [], opened: [], done: {}, vol: .95, lines: [], notes: [], replays: [] });
const q = (f) => Math.floor(all.length * f), M = [...all, `en-${N}-more`], won = { [N]: '2026-1-1' }, SD = side.map((c) => c.id), DOORS = { 'door:0': [], 'door:7': all.slice(0, 7), 'door:q': all.slice(0, q(.3)), 'door:h': all.slice(0, q(.6)), 'door:z': all.slice(0, -1), 'door:flag': all, 'door:more': M, 'door:more9': [...M, ...SD.slice(0, 9)], 'door:again': [...M, ...SD], 'door:won': [[...all, `en-${N}-grad`], won] };
const want = { 'door:0': all[0], 'door:7': all[7], 'door:q': all[q(.3)], 'door:h': all[q(.6)], 'door:z': all.at(-1), 'door:flag': 'flag', 'door:more': SD[0], 'door:more9': SD[9], 'door:again': 'flag', 'door:won': 'none' };
const list = (pick ? pick.split(',').flatMap((x) => (x === 'door' ? Object.keys(DOORS) : /^(grad|probe)$/.test(x) ? `en-${N}-` + x : x)) : [...Object.keys(DOORS), ...cells.map((c) => c.id), `en-${N}-grad`, `en-${N}-probe`]).filter((_, i) => i % pb === pa - 1), Q = [...list], t0 = Date.now(); let fail = 0, snaps = 0, heard = 0, minFont = 999;
const again = new Set(), set = new Set(lines.map((l) => l.role + '|' + l.text)), guides = lines.filter((l) => l.role === 'guide').map((l) => l.text);
async function work() {
  const b = await pw.chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-background-timer-throttling'] });
  while (Q.length) {
    const x = Q.shift(), isDoor = x.startsWith('door'), L = [], c = await b.newContext({ viewport: { width: 1024, height: 576 } }); await c.route(/fonts\.(googleapis|gstatic)\.com|googletagmanager|google-analytics/, (r) => r.abort());
    await c.addInitScript(`(${inject})(); (${letters})(${N}, ${JSON.stringify(guides)}); window.__stay = true; addEventListener('error', () => { window.__err = 1; }); addEventListener('unhandledrejection', () => { window.__err = 1; }); ${isDoor ? 'window.__auto = false;' : ''}`); if (isDoor) { const d = DOORS[x], [done, g] = Array.isArray(d[0]) ? d : [d, {}]; await c.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, mem(done, g)]); }
    const p = await c.newPage(); p.on('pageerror', (e) => L.push('오류 ' + e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('response', (r) => { if (r.status() === 404 && !/favicon/.test(r.url())) L.push('없는 파일 ' + r.url().slice(U.length - 20)); });
    try {
      await p.goto(U + (isDoor ? '?' : `play/?c=${x}&`) + `stage=${N}&speed=8&nogl`, { waitUntil: 'commit', timeout: 90000 }); await p.waitForFunction(() => document.querySelector('.startcover, #ui > *') || window.__err || (window.__house && window.__house.round && window.__house.round.round) || (window.__area && window.__area.done), null, { timeout: 90000, polling: 50 }); const k = await p.$('.startcover'); if (k) await k.click();
      if (isDoor) {
        await p.waitForFunction(() => window.__path, null, { timeout: 60000, polling: 50 }); await p.waitForTimeout(400); await p.evaluate(() => window.__snap()); const s = await p.evaluate(() => { const n = document.querySelectorAll('.next'), e = document.querySelector('.ecell.next,.eflag.next'); return [n.length, e ? e.dataset.c || 'flag' : 'none']; }); if (s[1] !== want[x] || s[0] > 1) L.push('다음 칸이 다르다: ' + s + ' ≠ ' + want[x]);
        for (const lab of ['앞으로', '뒤로']) for (let i = 0; i < 14; i++) { const a = await p.$(`.earrow[aria-label=${lab}]`); if (!a) break; await a.dispatchEvent('pointerdown'); await p.waitForTimeout(120); await p.evaluate(() => window.__snap()); } if (x === 'door:0' && await p.$$eval('.ecell', (e) => e.some((z) => !z.classList.contains('far')))) L.push('못 가는 칸이 열려 있다');
      } else { await p.waitForFunction(() => window.__err || (window.__area && window.__area.done), null, { timeout: 180000, polling: 100 }); if (/grad|probe/.test(x) && !(await p.evaluate(() => window.__area.ok))) L.push('스스로 다 맞혔는데 못 넘었다'); }
    } catch (e) { L.push('끝까지 못 감: ' + e.message.split('\n')[0] + ' ' + JSON.stringify(await p.evaluate(() => window.__house && window.__house.round).catch(() => null))); }
    const r = await p.evaluate(() => ({ bad: window.__bad, n: window.__snaps, heard: window.__heardN, font: window.__minFont, cut: window.__house.voice.cut, asked: window.__house.voice.asked.map((a) => (window.__houseLines || {})[a] || a), tx: [...window.__letters], mem: sessionStorage.getItem('kedu.kids.house.v1') || localStorage.getItem('kedu.kids.house.v1') })).catch(() => null);
    if (r) { snaps += r.n; heard += r.heard; minFont = Math.min(minFont, r.font); L.push(...new Set(r.bad.map((m) => m.replace(/^\d+ /, '')))); L.push(...r.cut.map((u) => '말이 끝나기 전에 바뀜 ' + u.join(' | ')), ...r.tx); L.push(...[...new Set(r.asked)].filter((k) => !set.has(k)).map((k) => '영역 말 줄에 없는 말 ' + k)); if (/^en-\d-\d/.test(x) && !JSON.parse(r.mem || '{}').areas?.en?.done?.[x]) L.push('마쳤다고 적히지 않았다'); if (/probe$/.test(x) && /probe/.test(JSON.stringify(JSON.parse(r.mem || '{}').areas || ''))) L.push('살펴보기의 결과가 적혔다'); }
    if (L.some((m) => /^끝까지 못 감|Failed to fetch|못 넘었다/.test(m)) && !again.has(x)) { again.add(x); Q.push(x); await c.close(); continue; }      // 컴퓨터가 바빠 시간이 모자랐을 때: 한 번만 더
    if (L.length) { fail++; console.log('✗ ' + x + '\n   ' + [...new Set(L)].slice(0, 7).join('\n   ')); } await c.close();
  } await b.close();
}
await Promise.all(Array.from({ length: Math.min(jobs, list.length) }, work)); srv.close();
console.log(`${N}단계 화면: ${list.length}곳 · 잰 때 ${snaps} × 세 크기 · 낱말이 들린 때 ${heard} · 가장 작은 글자 ${Math.round(minFont)} · 걸림 ${fail} · ${Math.round((Date.now() - t0) / 1000)}초`); process.exit(bad.length || fail ? 1 : 0);
