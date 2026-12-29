// 자연과 과학 1단계 검사(지시문 6절).
//   node scripts/kids_areas/sci/check.mjs                 모두
//   node scripts/kids_areas/sci/check.mjs data,walk,…     골라서: data · walk · door · grad · shots · old      walk:sci-1-005,sci-1-014 처럼 칸도 고른다
//   --shots=폴더  칸 여섯을 1배로 하며 2초마다 찍은 것을 둘 곳(없으면 찍지 않고 끝까지만)     --jobs=4     --novoice  소리 파일이 없어도 지나간다     걸림이 있으면 1 로 끝난다
// 겹침은 공통 검사 scripts/check_kids_layout.mjs 의 재는 법(inject)을 그 파일에서 읽어 그대로 쓴다. 그 검사는 아직 영역의 주소를 받지 못한다.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
let pw; for (const b of [import.meta.url, '/opt/node22/lib/node_modules/']) { try { pw = createRequire(b)('playwright'); break; } catch (e) { /* 다음 */ } } if (!pw) { console.error('playwright 가 없다'); process.exit(2); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), SCI = ROOT + '/kids/house/areas/sci/', TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, s) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); fs.createReadStream(f).pipe(s); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${srv.address().port}/kids/house/areas/sci/`;
const arg = process.argv.slice(2), opt = (k) => (arg.find((a) => a.startsWith(`--${k}=`)) || '').slice(k.length + 3), pick = arg.find((a) => !a.startsWith('--')) || '', jobs = +opt('jobs') || 4, SHOTS = opt('shots'), json = (f) => JSON.parse(fs.readFileSync(SCI + f, 'utf8')), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const only = /^walk:(.*)$/.exec(pick), PARTS = only ? ['walk'] : pick ? pick.split(',') : ['data', 'walk', 'door', 'grad', 'shots', 'old'];
const CELLS = json('s1/cells.json'), QUIZ = json('s1/grad.json'), LINES = json('voice/lines.json'), REG = json('art/registry.json').items, SIX = ['001', '005', '004', '014', '023', '029'].map((x) => 'sci-1-' + x);
let bad = 0; const no = (what, L) => { L = [L].flat(); if (!L.length) return; bad++; console.log(`✗ ${what}\n   ` + L.slice(0, 8).join('\n   ') + (L.length > 8 ? `\n   … 모두 ${L.length}` : '')); }, yes = (s) => console.log('✓ ' + s), ok = (c, m) => { if (!c) throw new Error(m); };

function data() {
  const e = [], ids = CELLS.map((c) => c.id), texts = new Map(LINES.map((l) => [l.text, l.id])), lid = new Set(LINES.map((l) => l.id)), art = new Set(), say = new Set(), B = (k) => 'sci.' + k;
  if (new Set(ids).size !== ids.length) e.push('칸 번호가 겹친다'); const road = CELLS.filter((c) => !c.side); if (road.length < 40) e.push('길의 칸이 마흔보다 적다: ' + road.length); if (CELLS.length !== json('manifest.json').stages[1].cells) e.push('명함의 칸 수가 다르다');
  const line = (id, s) => { if (!s) return; say.add(s); if (s.split(/\s+/).length > 5) e.push(`${id} 다섯 낱말을 넘는 말: ${s}`); if (!texts.has(s)) e.push(`${id} 말 줄에 없다: ${s}`); }, two = (id, o, ans) => { if (o.length > 2) e.push(`${id} 보기가 셋 이상: ${o}`); if (!o.includes(ans)) e.push(`${id} 답이 보기 안에 없다: ${ans}`); };
  const round = (id, r) => {
    line(id, r.say); line(id, r.after); for (const k of [r.play, ...(r.beats || []), ...(r.kind === 'sound' && r.m === 'teach' ? [r.jorim, ...(r.opts || [])] : [])]) if (k && k.startsWith('snd.') && !lid.has(k)) e.push(`${id} 소리가 말 줄에 없다: ${k}`);
    if (r.ans && (r.opts || r.cmds)) two(id, r.opts || r.cmds, r.ans); (r.asks || []).forEach((a) => { two(id, a.opts, a.ans); line(id, a.say); line(id, a.after); if (!a.opts.every((o) => r.spots.includes(o))) e.push(`${id} 물음의 보기가 그림에 없다`); }); (r.steps || []).forEach((s) => two(id, s.opts, s.ans)); if (r.m === 'sort' && !r.things.every((x) => r.boxes.includes(r.into[x]))) e.push(`${id} 갈 상자가 없다`); if (r.m === 'teach' && !r.right && r.kind === 'sound') two(id, r.opts, 'snd.' + r.animal);
    for (const k of [...(r.m === 'teach' ? [] : r.opts || []), ...(r.spots || []), ...(r.cmds || []), ...(r.paper || []), ...(r.things || []), ...(r.boxes || []), ...(r.steps || []).flatMap((s) => s.opts), r.hold, r.show, r.sample, r.animal, r.sky, r.figure].filter(Boolean)) if (!k.startsWith('snd.')) art.add(k);
  };
  for (const c of CELLS) { if (!c.head || !c.adult) e.push(c.id + ' 머리말이나 어른 한 줄이 없다'); line(c.id, c.head); if (c.items.rounds.length !== 5) e.push(c.id + ' 다섯 판이 아니다'); c.items.rounds.forEach((r) => round(c.id, r)); } for (const q of ['grad', 'peek']) QUIZ[q].questions.forEach((r) => round(q, r));
  if (QUIZ.grad.questions.length !== 8 || QUIZ.grad.pass_at !== 6 || QUIZ.peek.questions.length !== 4) e.push('졸업선 · 살펴보기의 물음 수');
  for (const k of art) if (!REG[B(k)]) e.push('그림 자리표가 없다: ' + B(k)); for (const [k, r] of Object.entries(REG)) if (r.file && !fs.existsSync(SCI + 'art/' + r.file)) e.push('그림 파일이 없다: ' + k);
  const vo = fs.existsSync(SCI + 'voice/s1/manifest.json') ? json('voice/s1/manifest.json').files : {}, miss = LINES.filter((l) => !vo[`${l.role}|${l.text}`] || !fs.existsSync(SCI + 'voice/' + vo[`${l.role}|${l.text}`]) || fs.statSync(SCI + 'voice/' + vo[`${l.role}|${l.text}`]).size < 500).map((l) => '소리 파일이 없다: ' + l.id + ' ' + l.text); if (!arg.includes('--novoice')) e.push(...miss);
  const src = ['index.html', 'play/index.html', 'sci.js', 'methods/index.js', 'art/draw.js'].map((f) => fs.readFileSync(SCI + f, 'utf8')).join('\n'); if (/localStorage|speechSynthesis|F\.(say|talk)\(|V\.say\(/.test(src)) e.push('기억이나 말을 area 를 거치지 않고 쓴다');
  if (e.length) no('자료', e); else yes(`자료: 칸 ${CELLS.length}(길 ${road.length}) · 쓰인 말 ${say.size} · 그림 ${art.size} · 소리 파일 ${LINES.length - miss.length}/${LINES.length}`);
}

const browser = await pw.chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
const LAY = /\nfunction inject\(\) \{[\s\S]*?\n\}\n/.exec(fs.readFileSync(ROOT + '/scripts/check_kids_layout.mjs', 'utf8').replace(/\r/g, ''))[0];
// 보이는 글자(어른 한 줄 창과 물음표는 뺀다) · 한 번에 누를 수 있는 것의 수. 자리를 잴 때마다 같이 본다
const TEXT = `window.__seen = () => { const o = [], w = document.createTreeWalker(document.querySelector('#stage'), NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!/[\\p{L}\\p{N}]/u.test(n.data) || e.closest('.aq, .aadult, style') || parseFloat(getComputedStyle(e).fontSize) === 0) continue; const r = document.createRange(); r.selectNodeContents(n); if (r.getBoundingClientRect().width > 0) o.push(n.data.trim()); } return o; };
window.__txt = new Set(); window.__many = 0; { const s = window.__snap; window.__snap = () => { if (s) s(); window.__seen().forEach((x) => window.__txt.add(x)); window.__many = Math.max(window.__many, document.querySelectorAll('#ui [data-tap]').length); }; }`;
// 다 끝나기 전에도 열린 뒤의 모습으로 본다(명함의 ready 를 참으로 바꾸어 준다)
const OPENED = JSON.stringify({ ...json('manifest.json'), stages: { 1: { ...json('manifest.json').stages[1], ready: true } } });
async function open(init, w = 1366, h = 768) { const c = await browser.newContext({ viewport: { width: w, height: h } }); await c.route(/fonts\.(googleapis|gstatic)\.com|googletagmanager|google-analytics|supabase/, (r) => r.abort()); if (init) await c.addInitScript(init); await c.route(/areas\/sci\/manifest\.json/, (r) => r.fulfill({ contentType: 'application/json', body: OPENED })); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message + ' ' + ((e.stack || '').split('\n')[1] || '').trim())); p.on('response', (r) => { if (r.status() === 404 && /areas\/sci/.test(r.url())) p.errs.push('404 ' + r.url().replace(U, '')); }); return p; }
const cover = async (p) => { await p.waitForSelector('.startcover, #ui > *, .aband', { state: 'attached' }); const k = await p.$('.startcover'); if (k) await k.click().catch(() => {}); }, STAY = 'window.__stay = true;';
const pool = async (L, n, f) => { const Q = [...L]; await Promise.all(Array.from({ length: Math.min(n, L.length) }, async () => { while (Q.length) await f(Q.shift()); })); };

// 모든 칸을 스스로 누르며 끝까지: 겹침 · 크기 · 무대 밖 · 글자 · 여섯 이하 · 오류
async function walk() {
  const t0 = Date.now(), L = only ? only[1].split(',') : [...CELLS.map((c) => c.id), 'grad', 'peek']; let snaps = 0, n = 0; const F0 = bad;
  await pool(L, jobs, async (x) => {
    const p = await open(`(${LAY.trim().replace(/^function inject/, 'function')})();${TEXT}${STAY}`, 1024, 576); let end = true; try { await p.goto(U + 'play/?' + (x.startsWith('sci') ? 'c=' + x : x + '=1') + '&stage=1&speed=8&nogl'); await cover(p); await p.waitForFunction(() => window.__area, null, { timeout: 150000, polling: 200 }); } catch (e) { end = false; }
    const r = await p.evaluate(() => ({ bad: window.__bad, n: window.__snaps, txt: [...window.__txt], many: window.__many, r: window.__house && window.__house.round, g: (document.querySelector('#guide') || {}).textContent, area: window.__area })).catch((e) => ({ bad: ['읽지 못함 ' + e.message], n: 0, txt: [], many: 0 })); snaps += r.n; n++;
    no(x, [...(end ? [] : [`끝까지 못 감 ${JSON.stringify(r.r)} ${r.g}`]), ...p.errs, ...new Set(r.bad.map((m) => m.replace(/^\d+ /, '').replace(/\b(stw|off2|glow)\b ?/g, '').replace(/ \d[\d,]+/g, ''))), ...(r.txt.length ? ['보이는 글자: ' + r.txt.join(' | ')] : []), ...(r.many > 6 + 1 ? [`누를 것이 여섯을 넘는다: ${r.many}`] : []), ...(end && r.area.tries ? ['스스로 눌렀는데 틀림: ' + r.area.tries] : [])]); await p.context().close();
  });
  if (bad === F0) yes(`걷기: ${n}놀이 · 잰 때 ${snaps} × 세 크기 · 겹침 0 · 글자 0 · ${Math.round((Date.now() - t0) / 1000)}초`);
}

const KEY = 'kedu.kids.house.v1', seed = (p, done, more = {}) => p.evaluate(async ([k, d, m]) => { const S = await import('/kids/house/store.js?v=75'), s = { ...JSON.parse(JSON.stringify(S.get())), consent: true, setup: true, areas: { sci: { stage: 1, done: Object.fromEntries(d.map((x) => [x, '2026-12-29'])), grad: {}, ...m } } }; localStorage.setItem(k, JSON.stringify(s)); }, [KEY, done, more]), mem = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)).areas.sci, KEY);
// 문 안: 다음 칸이 통통 · 샛길은 졸업선 물음을 본 뒤에만 · 겹침과 글자
async function door() {
  const road = CELLS.filter((c) => !c.side).map((c) => c.id), side = CELLS.filter((c) => c.side).map((c) => c.id), W = [['처음', [], 'c=sci-1-001'], ['스무 칸', road.slice(0, 20), 'c=' + road[20]], ['길 끝', road, 'grad=1'], ['졸업선을 본 뒤', [...road, 'sci-1-grad'], 'c=' + side[0]], ['샛길까지', [...road, ...side, 'sci-1-grad'], 'grad=1']];
  await pool(W, jobs, async ([name, done, want]) => {
    const p = await open(`(${LAY.trim().replace(/^function inject/, 'function')})();window.__auto=false;${TEXT}`, 1024, 576), e = [];
    try {
      await p.goto(U + 'art/door.svg'); await p.goto(U + '../_sample/'); await seed(p, done); await p.goto(U + '?speed=8&nogl'); await cover(p); await p.waitForSelector('#ui [data-want]'); await sleep(700); await p.evaluate(() => window.__snap()); let r = await p.evaluate(() => ({ bad: window.__bad, txt: [...window.__txt], many: window.__many, nx: document.querySelectorAll('.cd.nx, .gate.nx').length, on: document.querySelectorAll('.cd.on').length })); if (SHOTS) await p.screenshot({ path: `${SHOTS}/door_${W.findIndex((x) => x[0] === name) + 1}.png` });
      if (r.nx !== 1) e.push('통통 뛰는 것이 하나가 아니다: ' + r.nx);
      if (!done.length) { for (let i = 0; i < 3; i++) { await p.evaluate(() => { const b = [...document.querySelectorAll('.arw')].at(-1); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); await sleep(500); await p.evaluate(() => window.__snap()); if (SHOTS) await p.screenshot({ path: `${SHOTS}/door_1p${i + 2}.png` }); } if (await p.$('.gate[data-tap], .unit[data-u="13"][data-tap]')) e.push('졸업선이나 샛길이 벌써 열려 있다'); r = await p.evaluate(() => ({ bad: window.__bad, txt: [...window.__txt], many: window.__many })); for (let i = 0; i < 3; i++) { await p.evaluate(() => document.querySelector('.arw').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await sleep(500); } }
      if (name === '길 끝' && await p.$('.unit[data-u="13"][data-tap]')) e.push('샛길이 벌써 열려 있다'); e.push(...new Set(r.bad), ...r.txt.map((x) => '글자 ' + x)); if (r.many > 6) e.push('누를 것이 여섯을 넘는다: ' + r.many);
      await p.evaluate(() => document.querySelector('#ui [data-want]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForURL(/sci\/play\//, { timeout: 25000, waitUntil: "commit" }); if (!p.url().includes(want)) e.push(`다른 곳으로 감: ${p.url()} (${want})`);
    } catch (x) { e.push(x.message.split('\n')[0]); } e.push(...p.errs); if (e.length) no('문 · ' + name, e); else yes(`문 · ${name}: ${want}`); await p.context().close();
  });
}

const at = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel).catch(() => null);
// 진짜 누름으로 졸업선을 끝까지. miss = 첫 누름을 틀릴 판의 수. 첫 판은 두 번 틀려 답이 통통 뛰는지도 본다. 끝난 뒤 돌아온 문까지
async function quiz(miss) {
  const p = await open(TEXT, 1366, 768), e = [], name = `졸업선 · ${8 - miss} 맞힘`; let last = -1, k = 0;
  try {
    await p.goto(U + '../_sample/'); await seed(p, CELLS.filter((c) => !c.side).map((c) => c.id)); await p.goto(U + 'play/?grad=1&speed=4&nogl'); await cover(p); const lim = Date.now() + 110000, WR = '#ui .sc[data-tap]:not([data-want]):not(.ear)';
    while (/play\//.test(p.url())) {
      ok(Date.now() < lim, '끝나지 않음'); const s = await p.evaluate(() => ({ r: window.__house ? window.__house.round.round : 0, me: !!document.querySelector('#ui [data-want]'), sb: document.querySelectorAll('.sb').length, t: window.__seen ? window.__seen() : [] })).catch(() => null); if (!s) { await sleep(100); continue; } if (s.t.length) e.push('글자 ' + s.t); if (!s.me) { await sleep(60); continue; }
      if (s.r !== last) { last = s.r; k = 0; } const wrong = s.r <= miss && k < (s.r === 1 ? 2 : 1); if (k === 2 && s.r === 1 && miss && !s.sb) e.push('두 번 틀렸는데 답이 뛰지 않는다'); if (k === 1 && s.sb) e.push('한 번 틀렸는데 벌써 뛴다'); const xy = await at(p, wrong ? WR : '#ui [data-want]'); if (!xy) { await sleep(60); continue; } k++; await p.mouse.click(...xy); await sleep(220);
    }
    await p.waitForSelector('#ui [data-want]'); await sleep(400); const m = await mem(p), side = !!(await p.$('.unit[data-u="13"][data-tap]')), pass = miss <= 2; if ((m.stage === 2) !== pass) e.push('단계: ' + m.stage); if (!m.done['sci-1-grad']) e.push('졸업선을 보았다고 적지 않음'); if (!side) e.push('샛길이 열리지 않음'); if (last !== 8) e.push('여덟을 다 묻지 않음: ' + last);
  } catch (x) { e.push(x.message.split('\n')[0] + ' ' + last); } e.push(...p.errs); if (e.length) no(name, [...new Set(e)]); else yes(`${name}: ${miss <= 2 ? '2단계가 열림' : '단계 그대로 · 샛길이 열림'}`); await p.context().close();
}
// 살펴보기 끝까지 → 적기만 하고 단계는 그대로
async function peek() { const p = await open('window.__auto = true;' + STAY), e = []; try { await p.goto(U + 'play/?peek=1&stage=1&speed=8&nogl'); await cover(p); await p.waitForFunction(() => window.__area, null, { timeout: 60000 }); const a = await p.evaluate(async () => [window.__area.done, (await import('/kids/house/store.js?v=75')).get().areas.sci]); if (a[0] !== 'sci-1-peek' || !a[1].done['sci-1-peek'] || a[1].grad[1]) e.push(JSON.stringify(a)); } catch (x) { e.push(x.message.split('\n')[0]); } e.push(...p.errs); if (e.length) no('살펴보기', e); else yes('살펴보기: 넷 끝까지, sci-1-peek 를 적음'); await p.context().close(); }

// 가만히 있으면 여섯 초 뒤 물음과 소리를 다시 들려주고 누를 곳이 통통 뛴다. 귀를 눌러도 다시 들린다
async function idle() {
  const p = await open(), e = []; try {
    await p.goto(U + 'play/?c=sci-1-002&stage=1&speed=2&nogl'); await cover(p); const lim = Date.now() + 60000; for (;;) { ok(Date.now() < lim, '셋째 판에 못 감'); const s = await p.evaluate(() => window.__house ? window.__house.round.round : 0).catch(() => 0), xy = await at(p, '#ui [data-want]'); if (s === 3 && xy) break; if (xy) await p.mouse.click(...xy); await sleep(200); }
    const n = () => p.evaluate(() => window.__house.voice.played.length); await p.evaluate(() => { window.__hop = 0; new MutationObserver(() => { if (document.querySelector('#ui .hopel[data-want]')) window.__hop++; }).observe(document.querySelector('#ui'), { subtree: true, attributes: true, attributeFilter: ['class'] }); }); await sleep(2600); const a = await n(); await p.waitForFunction((k) => window.__hop && window.__house.voice.played.length > k + 1, a, { timeout: 15000 }); await sleep(1500); const b = await n(); await p.mouse.click(...(await at(p, '#ui .ear'))); await p.waitForFunction((k) => window.__house.voice.played.length > k, b, { timeout: 8000 });
  } catch (x) { e.push(x.message.split('\n')[0]); } e.push(...p.errs); if (e.length) no('다시 들려주기', e); else yes('다시 들려주기: 가만히 있을 때와 귀를 누를 때'); await p.context().close();
}

// 칸 여섯을 1배로 진짜 누르며 끝까지. 2초마다 찍는다
async function shots() {
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  await pool(SIX, 6, async (id) => {
    const p = await open(TEXT, 1280, 720), e = [], t0 = Date.now(); let n = 0, on = true; try {
      await p.goto(U + `play/?c=${id}&stage=1`); await cover(p); const cam = (async () => { while (on) { const t = Date.now(); if (SHOTS) await p.screenshot({ type: 'jpeg', quality: 72, path: `${SHOTS}/${id}_${String(++n).padStart(3, '0')}.jpg` }).catch(() => {}); await sleep(Math.max(50, 2000 - (Date.now() - t))); } })(), lim = t0 + 330000;
      try { while (/play\//.test(p.url())) { ok(Date.now() < lim, '끝나지 않음'); const xy = await at(p, '#ui [data-want]'); if (!xy) { await sleep(150); continue; } await sleep(1500); await p.mouse.click(...(await at(p, '#ui [data-want]') || xy)); (await p.evaluate(() => window.__seen()).catch(() => [])).forEach((x) => e.push('글자 ' + x)); await sleep(250); } } finally { on = false; await cam; }
    } catch (x) { e.push(x.message.split('\n')[0]); } e.push(...p.errs); if (e.length) no(id + ' 1배', [...new Set(e)]); else yes(`${id} 1배로 끝까지 ${Math.round((Date.now() - t0) / 1000)}초 · 사진 ${n}`); await p.context().close();
  });
}
// 지금 있는 화면이 그대로 도는지: 틀의 검사에서 첫날 · 섬 · 문, 겹침 검사에서 놀이가 아닌 화면
const run = (a) => new Promise((r) => { const c = spawn(process.execPath, a, { cwd: ROOT, env: process.env }); let o = ''; c.stdout.on('data', (d) => { o += d; }); c.stderr.on('data', (d) => { o += d; }); c.on('close', (k) => { if (k) no(a.join(' '), o.trim().split('\n').slice(-8)); else yes(a.join(' ') + ' → ' + o.trim().split('\n').at(-1)); r(); }); });
const old = () => Promise.all([run(['scripts/kids_areas/_frame/check_api.mjs', 'none,api,door,notext,day,isle', '--jobs=3']), run(['scripts/check_kids_layout.mjs', 'scr', '--jobs=2'])]);

const has = (k) => PARTS.includes(k); if (has('data')) data(); if (has('walk')) await walk(); if (has('door')) await door(); await Promise.all([...(has('grad') ? [quiz(0), quiz(4), peek(), idle()] : []), ...(has('shots') ? [shots()] : [])]); await browser.close(); srv.close(); if (has('old')) await old();
console.log(bad ? `걸림 ${bad}` : '모두 지나감'); process.exit(bad ? 1 : 0);
