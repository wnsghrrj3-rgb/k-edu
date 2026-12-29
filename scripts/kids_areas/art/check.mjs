// 노래와 그리기 1단계 검사(지시문 8절 · 약속 93번 9절).
//   node scripts/kids_areas/art/check.mjs                 모두(여섯 칸 찍기는 빼고)
//   node scripts/kids_areas/art/check.mjs data,drum       골라서: data 자료 · voice 소리 파일 · layout 겹침과 글자(모든 칸) · drum 두드리기 · grad 졸업선 · door · road 문 안 · old 지금 있는 화면
//   node scripts/kids_areas/art/check.mjs shots --shots=폴더   여섯 칸을 1배로 끝까지 하며 2초마다 찍는다(--cells=001,002)
//   --jobs=3 한꺼번에 여는 창의 수     --part=1/3 layout 을 나눠 돌릴 때     걸림이 있으면 1 로 끝난다
// 겹침은 틀의 scripts/check_kids_layout.mjs 가 재는 법(그 파일의 inject)을 그대로 읽어 쓴다: 그 도구에 --base 가 생기면 그것으로 바꾼다
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), DIR = path.join(ROOT, 'kids/house/areas/art'), read = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const arg = process.argv.slice(2), opt = (k, d = '') => (arg.find((a) => a.startsWith(`--${k}=`)) || '').slice(k.length + 3) || d, pick = arg.find((a) => !a.startsWith('--')), jobs = +opt('jobs', 3), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cells = read('s1/cells.json'), songs = read('s1/songs.json'), weeks = read('s1/weeks.json'), { grad, peek } = read('s1/grad.json'), lines = read('voice/lines.json'), reg = read('art/registry.json'), ok = (c, m) => { if (!c) throw new Error(m); };
const all = [...cells.flatMap((c) => c.items.rounds.map((r) => [c.id, r])), ...grad.questions.map((r) => ['grad', r]), ...peek.questions.map((r) => ['peek', r])];

// ── 브라우저
let br = null, U = '', srv = null; const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
async function up() {
  if (br) return; let pw; for (const b of [import.meta.url, '/opt/node22/lib/node_modules/']) { try { pw = createRequire(b)('playwright'); break; } catch (e) { /* 다음 */ } } if (!pw) { console.error('playwright 가 없다'); process.exit(2); }
  srv = http.createServer((q, s) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); U = `http://127.0.0.1:${srv.address().port}`; br = await pw.chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
}
async function page(init, w = 1280, h = 720) { const c = await br.newContext({ viewport: { width: w, height: h } }); await c.route(/fonts\.(googleapis|gstatic)\.com|googletagmanager|google-analytics|supabase/, (r) => r.abort()); if (init) await c.addInitScript(init); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|AudioContext encountered/.test(m.text())) p.errs.push(m.text()); }); return p; }
const A = '/kids/house/areas/art/', cover = async (p) => { await p.waitForSelector('.startcover, .aband'); await p.waitForFunction(() => window.__house); const k = await p.$('.startcover'); if (k) await k.click().catch(() => {}); };
// 보이는 글자(어른 한 줄 창과 물음표, 틀의 갸웃 「?」와 하트는 뺀다)
const SEEN = () => { const o = [], S = document.querySelector('#stage'); if (!S) return o; const w = document.createTreeWalker(S, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!/[가-힣ㄱ-ㅎA-Za-z0-9]/.test(n.data) || e.closest('.aq, .aadult, style, .startcover') || parseFloat(getComputedStyle(e).fontSize) === 0) continue; const r = document.createRange(); r.selectNodeContents(n); if (r.getBoundingClientRect().width > 0) o.push(n.data.trim()); } return o; };
// 살림에 이만큼 했다고 넣는다
const seed = async (p, done, more = {}) => (await p.waitForFunction(() => window.__house), p).evaluate(([done, more]) => { const s = window.__house.load(); s.areas = { ...(s.areas || {}), art: { stage: 1, done: Object.fromEntries(done.map((d) => [d, '2026-12-29'])), grad: {} } }; Object.assign(s, more); sessionStorage.setItem('kedu.kids.house.v1', JSON.stringify(s)); }, [done, more]);

// 아이처럼 진짜 마우스로 한다. how: 칠 때마다의 규칙(두드리기)
async function hand(p, { until, lim = 150, tick, drum = 'good' } = {}) {
  const t0 = Date.now(), end = until || (() => !!window.__area); let struck = -1;
  while (!(await p.evaluate(end))) {
    ok(Date.now() - t0 < lim * 1000, '끝나지 않음 ' + await p.evaluate(() => JSON.stringify(window.__round || null))); if (tick) await tick();
    const a = await p.evaluate(() => { const X = window.__art; if (!X) return null; return { kind: X.kind, drag: !!X.drag, pts: X.pts(), cr: X.crayon && X.crayon(), done: X.done && X.done(), tuning: X.tuning, still: X.still, mode: X.mode }; });
    if (a) {
      if (a.cr) { await p.mouse.click(...a.cr); await sleep(250); continue; }
      if (a.kind === 'drum') { const hit = typeof drum === 'function' ? drum(a) : drum === 'good' ? a.tuning && !a.still : false; if (hit) { await p.evaluate(([tun, st]) => { const X = window.__art; if (!X || X.kind !== 'drum' || X.tuning !== tun || X.still !== st) return; const [x, y] = X.pts()[0], e = document.elementFromPoint(x, y); if (e) e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: x, clientY: y })); }, [a.tuning, a.still]); await sleep(300); } /* 본 때와 치는 때가 어긋나지 않게 한 번에: 느린 기계에서도 멈춤에 걸리지 않는다 */ else await sleep(60); continue; }
      if (a.kind === 'chant') { const k = JSON.stringify(a.pts); if (a.pts[0] && k !== struck) { struck = k; await sleep(350); await p.mouse.click(...a.pts[0]); } await sleep(60); continue; }
      if (a.drag && a.pts.length > 1) { await sleep(600); await p.mouse.move(...a.pts[0]); await p.mouse.down(); for (const q of a.pts.slice(1)) { await p.mouse.move(...q, { steps: 2 }); await sleep(12); if (tick) await tick(); } await p.mouse.up(); await sleep(400); if (a.done) await p.mouse.click(...a.done); await sleep(250); continue; }
      if (a.pts[0]) { await sleep(450); await p.mouse.click(...a.pts[0]); await sleep(150); continue; }
    } else { const w = await p.evaluate(() => { const e = [...document.querySelectorAll('#ui [data-want]')].find((x) => x.dataset.tap); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); if (w) { await sleep(500); await p.mouse.click(...w); await sleep(200); } }
    await sleep(60);
  }
}

const T = {
  data() {
    const ids = cells.map((c) => c.id), road = cells.filter((c) => !c.side); ok(new Set(ids).size === ids.length, '칸 번호가 겹친다'); ok(cells.length === 68 && road.length >= 50, '칸 ' + cells.length + ' · 길 ' + road.length); ok(cells.every((c) => c.head && c.adult && c.items.rounds.length === 5), '머리말 · 어른 한 줄 · 다섯 판'); ok(songs.length === 12, '노래 ' + songs.length);
    const W = new Set(weeks.flatMap((w) => w.cells)); ok(weeks.length === 26 && road.every((c) => W.has(c.id)), '주에 빠진 칸'); ok(read('manifest.json').stages[1].cells === cells.length, '명함의 칸 수');
    const words = (s) => s.split(/\s+/).length, T1 = new Set(lines.map((l) => l.text)), K = new Set(lines.map((l) => l.id));
    for (const [id, r] of all) { for (const L of [r.opts, r.palette, ...(r.asks || []).map((q) => q.opts)]) ok(!L || L.length <= 2, id + ' 보기 · 물감이 둘을 넘는다'); for (const s of [r.say, r.ask_say]) if (s) { ok(words(s) <= 5, id + ' 말이 길다: ' + s); ok(T1.has(s), id + ' 말 줄에 없다: ' + s); } if (r.ans && r.opts) ok(r.opts.includes(r.ans), id + ' 답이 보기에 없다'); if (r.song) ok(songs.some((s) => s.id === r.song), id + ' 없는 노래'); for (const c of r.palette || []) ok(reg.colors[c], id + ' 색 넷 밖: ' + c); }
    for (const c of cells) ok(words(c.head) <= 5 && T1.has(c.head), c.id + ' 머리말: ' + c.head);
    for (const s of songs) for (const L of s.lines) { ok(Math.abs(L.notes.reduce((a, n) => a + n.b, 0) - 4) < .001, L.key + ' 네 박이 아니다'); ok(L.notes.every((n) => 'CDEGA'.includes(n.n)), L.key + ' 다섯 음 밖'); ok(K.has(L.key), L.key + ' 말 줄에 없다'); }
    const src = fs.readdirSync(DIR, { recursive: true }).filter((f) => /\.(js|html)$/.test(f)).map((f) => [f, fs.readFileSync(path.join(DIR, f), 'utf8')]); for (const [f, s] of src) { ok(!/speechSynthesis|GOOGLE_TTS|AIza[\w-]{20}|localStorage/.test(s), f + ' 쓰면 안 되는 것'); ok(!/특수|자폐/.test(s), f + ' 쓰지 않는 낱말'); ok(!/from '[^']*(play\/|voice\/|store\.js|jorim\/|place\/)[^']*'/.test(s), f + ' 틀의 파일을 바로 불렀다'); }
    return `칸 ${cells.length}(길 ${road.length}) · 노래 ${songs.length} · 판 ${all.length} · 말 줄 ${lines.length}`;
  },
  voice() {
    const m = read('voice/s1/manifest.json'); let kb = 0; for (const l of lines) { const f = m.files[l.role + '|' + l.text]; ok(f, '소리 파일이 없다: ' + l.text); const n = fs.statSync(path.join(DIR, 'voice', f)).size; ok(n > 900, '빈 소리: ' + l.text); ok(m.len[f] > 250, '너무 짧은 소리: ' + l.text); kb += n / 1024; } return `말 ${lines.length}줄 모두 있음`;
  },
  // 모든 칸 · 졸업선 · 살펴보기를 스스로 누르며 끝까지: 겹침 · 너비 9% · 무대 밖 · 여섯 이하 · 악기 30% · 글자 0
  async layout() {
    await up(); const inj = /function inject\(\) \{[\s\S]*?\n\}/.exec(fs.readFileSync(path.join(ROOT, 'scripts/check_kids_layout.mjs'), 'utf8'))[0];
    const init = `(${inj})(); { const f = window.__snap; window.__txt = []; window.__many = []; const S = ${SEEN}; window.__look = () => S().forEach((x) => { if (!window.__txt.includes(x)) window.__txt.push(x); }); window.__snap = () => { f(); window.__look(); const n = document.querySelectorAll('#ui [data-tap]').length; if (n > 6) window.__many.push(n + '개'); const I = document.querySelector('#ui .ainst[data-tap]'); if (I && I.getBoundingClientRect().width / document.querySelector('#stage').getBoundingClientRect().width <= .3) window.__many.push('악기가 작다'); }; setInterval(() => { if (document.querySelector('#stage')) window.__look(); }, 700); }`;
    let list = [...cells.map((c) => 'c=' + c.id), 'grad=1', 'c=art-1-peek']; const [a, b] = opt('part', '1/1').split('/').map(Number); list = list.filter((_, i) => i % b === a - 1); const one = opt('cells'); if (one) list = one.split(',').map((x) => (x === 'grad' ? 'grad=1' : 'c=art-1-' + x)); const n = list.length, bad = []; let snaps = 0;
    await Promise.all(Array.from({ length: jobs }, async () => { const p = await page(init, 1024, 576); while (list.length) { const x = list.shift(); p.errs.length = 0; await p.goto(U + A + 'play/?' + x + '&stay&speed=8&nogl'); await cover(p); let end = true; try { await p.waitForFunction(() => window.__area, null, { timeout: 60000, polling: 100 }); } catch (e) { end = false; }
      const r = await p.evaluate(() => ({ bad: window.__bad, txt: window.__txt, many: window.__many, n: window.__snaps, r: window.__round, un: window.__house.voice.unlisted })); snaps += r.n; const L = [...new Set(r.bad.map((m) => m.replace(/^\d+ /, '')).filter((m) => !/apaw|afinger|ashow|amark|anote/.test(m)))], more = [...(end ? [] : ['끝까지 못 감 ' + JSON.stringify(r.r)]), ...r.txt.map((s) => '글자: ' + s), ...new Set(r.many), ...r.un.map((s) => '목록에 없는 말 ' + s), ...p.errs.map((e) => '오류 ' + e)]; if (L.length || more.length) bad.push(x + '\n     ' + [...L.slice(0, 5), ...more.slice(0, 6)].join('\n     ')); } await p.context().close(); }));
    ok(!bad.length, bad.length + '칸\n   ' + bad.join('\n   ')); return `${n}칸 · 잰 때 ${snaps} × 세 크기`;
  },
  // 두드리기: 여섯 번 치면 넘어가고, 안 치면 같이 하는 판이 한 번 더, 멈춤에서 치면 한 번 더
  async drum() {
    await up(); const go = async (q, drum) => { const p = await page(); await p.goto(U + A + 'play/?' + q + '&stay'); await cover(p); const see = []; let was = ''; await hand(p, { drum, until: () => window.__round && window.__round.i > +new URLSearchParams(location.search).get('r'), tick: async () => { const m = await p.evaluate(() => (window.__art && window.__art.kind === 'drum' ? window.__art.mode : '')); if (m && m !== was) see.push(m); was = m; } }); const said = await p.evaluate(() => [window.__house.load().log.slice(-3).map((x) => x.help).join(), ...['song', 'stop'].map((k) => window.__song.filter((x) => x[0] === k && x[2] < window.__round.at).length)]); ok(!p.errs.length, '오류 ' + p.errs); await p.context().close(); return [see.join('>'), ...said]; };
    let n = 0; const six = (a) => a.tuning && n++ < 6; const [A1, B1, C1, D1] = await Promise.all([go('c=art-1-029&r=3', six), go('c=art-1-029&r=3', () => false), go('c=art-1-041&r=3', (a) => a.still), go('c=art-1-041&r=3', (a) => a.tuning && !a.still)]);
    ok(A1[1] === '' && A1[2] === 1, '여섯 번 침: 한 번에 넘어가야 한다 ' + A1); ok(B1[1] === 'drum' && B1[2] === 2 && B1[0] === 'free>glow', '안 침: 같이 하는 판(glow)이 한 번만 더 ' + B1); ok(C1[2] === 2 && C1[3] === 2, '멈춤에서 침: 한 번 더 ' + C1); ok(D1[2] === 1, '멈춤을 지킴: 한 번에 ' + D1); return `여섯 침 1번 · 안 침 ${B1[2]}번(${B1[0]}) · 멈춤에서 침 ${C1[2]}번 · 멈춤 지킴 1번`;
  },
  // 졸업선: 여덟 다 됨 · 넷만 됨. 샛길이 열리는지까지
  async grad() {
    await up(); const go = async (good) => { const p = await page(); await p.goto(U + A + 'play/?grad=1&stay'); await cover(p); let txt = []; const i = () => p.evaluate(() => (window.__round || {}).i || 0); let k = 0; await hand(p, { lim: 200, tick: async () => { k = await i(); txt.push(...await p.evaluate(SEEN)); }, drum: (a) => (k <= good ? a.tuning && !a.still : k >= 7 ? a.still : false) }); const r = await p.evaluate(() => ({ ...window.__area, st: window.__house.load().areas.art })); ok(!txt.length, '글자: ' + txt); ok(!p.errs.length, '오류 ' + p.errs); await p.goto(U + A); await cover(p); await p.waitForSelector('.st'); const D = await p.evaluate(() => document.querySelectorAll('.st').length); await p.context().close(); return { r, D }; };
    const [a, b] = await Promise.all([go(8), go(4)]); ok(a.r.right === 8 && a.r.pass && a.r.st.stage >= 2 && a.r.st.grad[1], '여덟: ' + JSON.stringify(a.r)); ok(b.r.right === 4 && !b.r.pass && !b.r.st.grad[1] && b.r.st.done['art-1-grad'], '넷: ' + JSON.stringify(b.r)); return '여덟 → 다음 단계가 열림 · 넷 → 그대로, 샛길';
  },
  // 문 안: 길 · 샛길 · 노래 상자의 한 곡 · 방금 그린 그림이 벽에
  async door() {
    await up(); const shots = opt('shots'), snap = async (p, n) => { if (shots) await p.screenshot({ path: `${shots}/${n}.png` }); }; const p = await page(); const txt = [], look = async () => txt.push(...await p.evaluate(SEEN)), at = async (q) => { await p.waitForSelector(q); await sleep(1400); await look(); }, size = () => p.evaluate(() => { const L = [...document.querySelectorAll('#ui [data-tap]')].map((e) => e.getBoundingClientRect()); return { n: L.length, w: Math.min(...L.map((r) => r.width)) / 1280, hit: L.some((a, i) => L.some((b, j) => j > i && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4)) }; }), fit = async (m) => { const s = await size(); ok(s.n <= 6 && s.w >= .09 && !s.hit, m + ' 누를 것 ' + JSON.stringify(s)); };
    await p.goto(U + A); await cover(p); await at('.st'); await fit('길'); await snap(p, 'door_new'); ok(await p.evaluate(() => document.querySelector('.nx').dataset.id) === 'art-1-001', '첫 칸이 뛰지 않는다'); await p.click('.nx'); await p.waitForURL(/art-1-001/);
    // 그림 하나를 그린다(마음대로 그리기의 셋째 판)
    const f = cells.find((c) => c.items.rounds.some((r) => r.m === 'free')), ri = f.items.rounds.findIndex((r) => r.m === 'free' && r.step === 'solo') + 1; await p.goto(U + A + `play/?c=${f.id}&r=${ri}&stay`); await cover(p); await hand(p, { until: `!!window.__area || (window.__round && window.__round.i > ${ri})` }); const got = await p.evaluate(() => (window.__house.load().artPics || []).length); ok(got === 1, '그린 그림이 남지 않았다 ' + got);
    await seed(p, cells.slice(0, 10).map((c) => c.id)); await p.goto(U + A); await cover(p); await at('.st'); await snap(p, 'door_mid'); ok(await p.evaluate(() => document.querySelector('.nx').dataset.id) === cells[10].id, '다음 칸: ' + await p.evaluate(() => document.querySelector('.nx').dataset.id));
    await p.click('[aria-label="내 그림 벽"]'); await at('.fr'); ok(await p.$$eval('.fr', (L) => L.length) === 1, '벽의 그림'); await snap(p, 'door_wall'); await p.click('.fr'); await at('.fr.one'); await snap(p, 'door_wall_one'); await p.click('#home'); await at('.fr:not(.one)'); await p.click('#home'); await at('.st');
    await p.click('[aria-label="노래 상자"]'); await at('.unk'); const tap = await p.$$eval('#ui .fc[data-tap]:not(.nav)', (L) => L.length); ok(tap === 5, '들어 본 노래 ' + tap); await snap(p, 'door_songs'); await p.click('[aria-label="도리도리 짝짜꿍"]'); await sleep(6000); await look(); await snap(p, 'door_song_play'); await p.waitForFunction(() => window.__whole === 'dori', null, { timeout: 60000 }); const L = await p.evaluate(() => window.__song.filter((x) => ['line', 'end', 'done'].includes(x[0])).map((x) => x[0] + x[1]).join()); ok(L === 'line1,end1,line2,end2,line3,end3,line4,end4,donedori', '한 곡: ' + L); await p.click('#home'); await at('.st');
    ok(!txt.length, '글자: ' + txt); ok(!p.errs.length, '오류 ' + p.errs); await p.context().close(); return '길 · 벽 · 노래 상자 한 곡';
  },
  // 문 안의 나머지: 별이 열림 → 졸업선 · 본 뒤의 샛길 · 길의 모든 쪽에 예순여덟 칸이 다 있다
  async road() {
    await up(); const shots = opt('shots'), snap = async (p, n) => { if (shots) await p.screenshot({ path: `${shots}/${n}.png` }); }; const p = await page(); const txt = [], look = async () => txt.push(...await p.evaluate(SEEN)), at = async (q) => { await p.waitForSelector(q); await sleep(1400); await look(); }, size = () => p.evaluate(() => { const L = [...document.querySelectorAll('#ui [data-tap]')].map((e) => e.getBoundingClientRect()); return { n: L.length, w: Math.min(...L.map((r) => r.width)) / 1280, hit: L.some((a, i) => L.some((b, j) => j > i && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4)) }; }), fit = async (m) => { const s = await size(); ok(s.n <= 6 && s.w >= .09 && !s.hit, m + ' 누를 것 ' + JSON.stringify(s)); };
    await p.goto(U + A); await cover(p); await at('.st');
    // 다 한 뒤: 별 → 졸업선. 졸업선을 본 뒤: 샛길
    const road = cells.filter((c) => !c.side).map((c) => c.id); await seed(p, road); await p.goto(U + A); await cover(p); await at('.st'); await fit('별'); await snap(p, 'door_star'); await p.click('.st[aria-label="별"]'); await p.waitForURL(/grad=1/);
    await seed(p, [...road, 'art-1-grad']); await p.goto(U + A); await cover(p); await at('.st'); await fit('샛길'); await snap(p, 'door_side'); ok(await p.evaluate(() => document.querySelector('.nx').dataset.id) === 'art-1-053', '샛길의 다음 칸'); const ids = new Set(); for (let n = 0; n < 12; n++) { for (const x of await p.$$eval('.nd', (L) => L.map((e) => e.dataset.id))) ids.add(x); await fit('쪽 ' + n); await p.click('.nav'); await sleep(900); await look(); } ok(ids.size === 68, '길에 보이는 칸 ' + ids.size);
    ok(!txt.length, '글자: ' + txt); ok(!p.errs.length, '오류 ' + p.errs); await p.context().close(); return '별 · 샛길 · 모든 쪽에 칸 ' + ids.size;
  },
  async old() { await up(); for (const u of ['/kids/', '/kids/house/']) { const p = await page(); const r = await p.goto(U + u); await sleep(3500); ok(r.ok() && !p.errs.length, u + ' ' + p.errs); ok(await p.evaluate(() => document.body.children.length > 0 && document.body.getBoundingClientRect().height > 200), u + ' 빈 화면'); await p.context().close(); } return '두 화면 열림'; },
  // 여섯 칸을 1배로 끝까지, 2초마다
  async shots() {
    await up(); const dir = opt('shots'); ok(dir, '--shots=폴더'); fs.mkdirSync(dir, { recursive: true }); const list = opt('cells', '001,002,008,012,029,041').split(','), out = [];
    await Promise.all(Array.from({ length: jobs }, async () => { while (list.length) { const k = list.shift(), p = await page(); let n = 0, last = 0; await p.goto(U + A + `play/?c=art-1-${k}&stay`); await cover(p); const tick = async () => { if (Date.now() - last < 2000) return; last = Date.now(); await p.screenshot({ path: `${dir}/${k}_${String(++n).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 72 }); }; const t0 = Date.now(); try { await hand(p, { lim: 240, tick }); last = 0; await tick(); ok(!p.errs.length, '오류 ' + p.errs); } catch (e) { out.push('✗ ' + k + ' ' + e.message); continue; } out.push(`${k} ${n}장 ${Math.round((Date.now() - t0) / 1000)}초`); await p.context().close(); } })); ok(!out.some((x) => x[0] === '✗'), out.join(' · ')); return out.join(' · ');
  },
};
const Q = pick ? pick.split(',') : ['data', 'voice', 'layout', 'drum', 'grad', 'door', 'road', 'old']; let bad = 0; const t0 = Date.now();
for (const k of Q) { const t = Date.now(); try { ok(T[k], '그런 검사가 없다'); const r = await T[k](); console.log(`✓ ${k} · ${r} (${Math.round((Date.now() - t) / 1000)}초)`); } catch (e) { bad++; console.log(`✗ ${k} · ${e.message}`); } }
if (br) { await br.close(); srv.close(); } console.log(`노래와 그리기 검사: 걸림 ${bad} · ${Math.round((Date.now() - t0) / 1000)}초`); process.exit(bad ? 1 : 0);
