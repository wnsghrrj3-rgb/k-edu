// 맞물림 부품 검사 — 영역의 명함이 하나도 없을 때 · 약속 6절의 아홉 가지 · 본보기 영역의 칸 셋을 1배로 끝까지 · 지금 있는 화면이 그대로 도는지.
//   node scripts/kids_areas/_frame/check_api.mjs            모두(함께 돌린다)
//   node scripts/kids_areas/_frame/check_api.mjs cell1,day  골라서: none · api · ready · notext · door · cell1 · cell2 · cell3 · day · isle · M01 · M02 · M03 · K01 · K02
//   --shots=폴더  본보기 화면을 2초마다 찍어 둔다     --jobs=6     걸림이 있으면 1 로 끝난다
// 영역 여섯의 진짜 명함이 올라온 뒤에도 같은 것을 보도록, 여섯 영역의 명함은 이 검사의 서버가 늘 404 로 돌려준다.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
let pw; for (const b of [import.meta.url, '/opt/node22/lib/node_modules/']) { try { pw = createRequire(b)('playwright'); break; } catch (e) { /* 다음 */ } } if (!pw) { console.error('playwright 가 없다'); process.exit(2); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const IDS = ['ko', 'en', 'num', 'sci', 'life', 'art'], NOCARD = new RegExp(`/kids/house/areas/(${IDS.join('|')})/`);
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/__blank') { s.writeHead(200, { 'content-type': TYPE['.html'] }); return s.end('<!doctype html><meta charset="utf-8"><body></body>'); } let f = path.join(ROOT, u); if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!f.startsWith(ROOT) || NOCARD.test(u) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const U = `http://127.0.0.1:${srv.address().port}`, SAMPLE = '/kids/house/areas/_sample/';
const arg = process.argv.slice(2), opt = (k) => (arg.find((a) => a.startsWith(`--${k}=`)) || '').slice(k.length + 3), pick = arg.find((a) => !a.startsWith('--')), jobs = +opt('jobs') || 6, shots = opt('shots'); if (shots) fs.mkdirSync(shots, { recursive: true });
const CELLS = JSON.parse(fs.readFileSync(ROOT + SAMPLE + 's3/cells.json')), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await pw.chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
async function open(init) { const c = await browser.newContext({ viewport: { width: 1366, height: 768 } }); await c.route(/fonts\.(googleapis|gstatic)\.com|googletagmanager|google-analytics|supabase/, (r) => r.abort()); if (init) await c.addInitScript(init); const p = await c.newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) p.errs.push(m.text()); }); return p; }
const ok = (c, m) => { if (!c) throw new Error(m); };
// 한 번에 하나씩 진짜로 누른다: 누를 것(data-want)이 서고 0.8초 뒤
async function press(p) { const b = await p.evaluate(() => { const e = document.querySelector('#ui [data-want]'); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, e.className]; }).catch(() => null); if (!b) return false; await sleep(800); const [x, y] = b; await p.mouse.click(x, y); return b[2]; }
const cover = async (p) => { const k = await p.$('.startcover'); if (k) await k.click().catch(() => {}); };
// 기다림을 여섯 배 빨리 넘긴다(지금 있는 섬 · 특별한 수업 화면은 빨리 감는 꼬리가 없다)
const FAST = () => { const K = 6, t0 = performance.now(), d0 = Date.now(), pn = performance.now.bind(performance), st = window.setTimeout.bind(window), si = window.setInterval.bind(window), ra = window.requestAnimationFrame.bind(window); performance.now = () => t0 + (pn() - t0) * K; Date.now = () => Math.round(d0 + (pn() - t0) * K); window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / K, ...a); window.setInterval = (f, ms, ...a) => si(f, Math.max(4, (ms || 0) / K), ...a); window.requestAnimationFrame = (f) => ra(() => f(performance.now())); };

// 무슨 말을 얼마나 했나: [안내 줄의 글, 시작, 끝](말하는 동안 body 에 talking 이 붙는다)
const TALK = () => { window.__talk = []; let on = false; setInterval(() => { const n = !!document.body && document.body.classList.contains('talking'), g = document.querySelector('#guide'); if (n && !on) window.__talk.push([g ? g.textContent : '', performance.now(), 0]); if (!n && on) window.__talk.at(-1)[2] = performance.now(); on = n; }, 20); };
const T = {
  // 명함이 하나도 없을 때
  async none(p) {
    await p.goto(U + '/__blank'); const r = await p.evaluate(async (ids) => { const A = await import('/kids/house/areas/api.js'), L = await A.registry(); return { L: L.map((x) => [x.id, x.name, x.state, x.manifest]), next: await Promise.all(ids.map((i) => A.area.next(i))), cells: await Promise.all(ids.map((i) => A.area.cells(i, 1))), st: ids.map((i) => A.area.stage(i)), col: ids.map((i) => A.AREA_COLORS[i]) }; }, IDS);
    ok(r.L.map((x) => x[0]).join() === IDS.join() && r.L.every((x) => x[1] && x[2] === '아직 없음' && x[3] === null), '명함 없음: ' + JSON.stringify(r.L)); ok(r.next.every((x) => x === null) && r.cells.every((x) => x.length === 0), '없는 영역의 칸'); ok(r.st.every((x) => x === 3), '나이를 모르면 3단계: ' + r.st); ok(new Set(r.col).size === 6 && r.col.every((c) => /^#[0-9a-f]{6}$/.test(c)), '영역 색 여섯');
    return '여섯 모두 「아직 없음」';
  },
  // 단계 · 값 · 기억. 앞에 있던 기억을 넣어 두고 한 글자도 바뀌지 않는지
  async api(p) {
    await p.goto(U + '/__blank'); const r = await p.evaluate(async () => {
      const KEY = 'kedu.kids.house.v1', S0 = await import('/kids/house/store.js?v=75'), old = { ...JSON.parse(JSON.stringify(S0.get())), consent: true, setup: true, name: '지우', n: 9, breads: 8, stickers: ['N1-1'], log: [{ game: 'N1-1', miss: 1 }] }; localStorage.setItem(KEY, JSON.stringify(old)); return { old };
    }); const SIDE = { ...CELLS[0], id: '_sample-3-900', side: true }; await p.route(/_sample\/s3\/cells\.json/, (r) => r.fulfill({ json: [CELLS[0], SIDE, ...CELLS.slice(1)] })); await p.reload(); const q = await p.evaluate(async (old) => {
      const { area } = await import('/kids/house/areas/api.js'), S = await import('/kids/house/store.js?v=75'), I = '_sample', o = {}, raw = () => JSON.parse(localStorage.getItem('kedu.kids.house.v1'));
      o.keys = Object.keys(area).sort().join(); o.rules = [1, 2, 3, 4, 5, 6].map((n) => { const x = area.rules(n); return [x.pick, x.rate, x.gap, x.min, x.plays.join('~')].join('/'); }); o.ages = [[3, 0], [3, 5], [3, 6], [4, 0], [4, 6], [5, 0], [5, 6], [6, 11], [2, 0]].map(([y, m]) => S.stageOfAge(y, m)).join('');
      o.n0 = await area.next(I); area.done(o.n0, { tries: 2 }); o.n1 = await area.next(I); area.done(o.n1, { skipped: true }); o.n2 = await area.next(I); area.done(o.n2, {}); o.n3 = await area.next(I); o.mem = raw().areas; o.log = raw().areaLog.map((x) => x.tries + ':' + x.skipped).join();
      o.up = area.graduate(I); o.stage = area.stage(I); o.n4 = await area.next(I); o.grad = raw().areas[I].grad; S.setAge(4, 7); o.other = area.stage('num'); o.kept = area.stage(I);
      const now = raw(); o.same = Object.keys(old).every((k) => JSON.stringify(old[k]) === JSON.stringify(now[k])); o.more = Object.keys(now).filter((k) => !(k in old)).sort().join(); area.done('ko-1-peek', {}); o.peek = !!raw().areas.ko.done['ko-1-peek']; try { area.done('num-01'); o.badId = '받아 줌'; } catch (e) { o.badId = ''; } return o;
    }, r.old);
    ok(q.keys === 'back,cells,done,graduate,header,next,rules,say,stage', '아홉 가지: ' + q.keys); ok(q.rules.join(' ') === '2/0.8/0.8/8/2~3 2/0.85/0.8/10/3~3 3/0.9/0.6/12/3~3 3/0.9/0.6/15/3~4 4/0.95/0.4/18/4~4 4/1/0.4/20/4~4', '단계 값: ' + q.rules.join(' ')); ok(q.ages === '112345661', '나이 → 단계: ' + q.ages);
    ok([q.n0, q.n1, q.n2].join() === CELLS.map((c) => c.id).join() && q.n3 === null, '다음 칸: ' + [q.n0, q.n1, q.n2, q.n3]); const m = q.mem._sample; ok(Object.keys(m).sort().join() === 'done,grad,stage' && Object.keys(m.done).length === 3 && Object.values(m.done).every((d) => /^\d{4}-\d+-\d+$/.test(d)), '기억의 모양: ' + JSON.stringify(m)); ok(q.log === '2:false,0:true,0:false', '틀림 · 건너뜀: ' + q.log);
    ok(q.up === 4 && q.stage === 4 && q.n4 === null && q.grad[3], '졸업'); ok(q.other === 4 && q.kept === 4, '나이로 정한 단계: ' + q.other); ok(q.same, '앞에 있던 기억이 바뀌었다'); ok(q.more === 'age,areaLog,areas', '새로 생긴 자리: ' + q.more); ok(q.peek, '살펴보기(ko-1-peek)를 적지 못함'); ok(q.badId === '', '이상한 칸 번호를 받아 주었다'); return '아홉 가지 · 단계 값 · 졸업 · 앞의 기억 그대로';
  },
  // 만드는 중(ready 거짓)인 단계: 아이에게는 없고, ?stage=N 으로 볼 때만 있다
  async ready(p) {
    await p.route(/_sample\/manifest\.json/, (r) => r.fulfill({ json: { ...JSON.parse(fs.readFileSync(ROOT + SAMPLE + 'manifest.json')), stages: { 1: { ready: false, cells: 3, path: 's3/cells.json' }, 3: { ready: false, cells: 3, path: 's3/cells.json' } } } }));
    const see = async (q) => { await p.goto(U + SAMPLE + 'art/door.svg'); await p.goto(U + SAMPLE + q); await p.waitForSelector('.startcover, #ui .fc'); await cover(p); return p.evaluate(async () => { const { area } = await import('/kids/house/areas/api.js'); return [area.stage('_sample'), await area.next('_sample')]; }); };
    const a = await see(''), b = await see('?stage=1'); ok(a[0] === 3 && a[1] === null, '안 열린 단계의 칸이 나옴 ' + a); ok(b[0] === 1 && b[1] === CELLS[0].id, '?stage=1 ' + b); return '아이에게 null · ?stage=1 이면 ' + b[1];
  },
  // 1단계: 문과 칸을 끝까지(8배) 가는 동안 보이는 글자가 하나도 없고, 물음표 안에만 있다
  async notext(p) {
    await p.route(/_sample\/manifest\.json/, (r) => r.fulfill({ json: { ...JSON.parse(fs.readFileSync(ROOT + SAMPLE + 'manifest.json')), stages: { 1: { ready: false, cells: 3, path: 's3/cells.json' }, 3: { ready: true, cells: 3, path: 's3/cells.json' } } } }));
    const seen = () => p.evaluate(() => { const o = [], w = document.createTreeWalker(document.querySelector('#stage'), NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, e = n.parentElement; if (!n.data.trim() || e.matches('.aq, .aadult, style') || parseFloat(getComputedStyle(e).fontSize) === 0) continue; const r = document.createRange(); r.selectNodeContents(n); if (r.getBoundingClientRect().width > 0) o.push(n.data.trim()); } return o; });
    await p.goto(U + SAMPLE + '?stage=1&speed=8'); await p.waitForSelector('.startcover, #ui .fc'); await cover(p); await p.waitForSelector('#ui .fc'); await sleep(500); const bad = await seen(); ok(!bad.length, '문에 글자: ' + bad); if (shots) await p.screenshot({ path: `${shots}/notext_door.png` });
    await p.goto(U + SAMPLE + 'play/?c=_sample-3-001&step=2&of=3&stage=1&speed=8'); await p.waitForSelector('.startcover, .aband'); await cover(p); await p.waitForSelector('.aband'); const st = await p.evaluate(() => [...document.querySelectorAll('.aband .st i')].map((e) => e.className === 'on').join()); ok(st === 'false,true,false', '차례 동그라미: ' + st);
    await p.click('.aq'); ok(await p.evaluate(() => { const e = document.querySelector('.aadult'); return e && e.getBoundingClientRect().width > 50 ? e.textContent : ''; }) === CELLS[0].adult, '어른 한 줄'); await p.click('.aq'); let n = 0; const lim = Date.now() + 70000, all = new Set();
    while (!(await p.$('.endbtn'))) { ok(Date.now() < lim, '칸이 끝나지 않음'); (await seen()).forEach((x) => all.add(x)); n++; if (await press(p) && shots) await p.screenshot({ path: `${shots}/notext_${String(n).padStart(4, '0')}.png` }); await sleep(60); }
    await sleep(400); (await seen()).forEach((x) => all.add(x)); if (shots) await p.screenshot({ path: `${shots}/notext_end.png` }); ok(!all.size, '칸에 글자: ' + [...all].join(' | ')); ok(await p.evaluate((h) => window.__talk.some((x) => x[0] === h), CELLS[0].head), '머리말을 말하지 않음'); return `보이는 글자 0(${n}번 봄) · 머리말은 말함`;
  },
  // 본보기의 문: 빛나는 칸을 누르면 그 칸으로
  async door(p) {
    await p.goto(U + SAMPLE); await p.waitForSelector('.startcover, #ui [data-want]'); await cover(p); await p.waitForSelector('#ui [data-want]'); if (shots) await p.screenshot({ path: `${shots}/door.png` }); await press(p); await p.waitForURL(/play\/\?c=_sample-3-001/, { timeout: 8000 }); return '첫 칸으로 들어감';
  },
  cell1: (p) => cell(p, 0), cell2: (p) => cell(p, 1), cell3: (p) => cell(p, 2),
  // 지금 있는 화면: 케이키즈 첫날(8배)
  async day(p) {
    await p.goto(U + '/kids/?speed=8'); await p.waitForSelector('.startcover, .ask', { timeout: 20000 }); await cover(p); for (const k of ['N', 'H', 'E']) await p.click(`[data-q=${k}] button`); await p.click('.okb'); await p.evaluate(() => { window.__auto = true; }); await p.click('[data-c="0"]');
    const lim = Date.now() + 170000; for (;;) { const s = await p.evaluate(() => { const b = document.querySelector('.todayb'); if (b && !b.classList.contains('done')) b.click(); const d = window.__house.load().today; return { done: d && d.done, ok: d && d.ok.join(), g: document.querySelector('#guide').textContent }; }); if (s.done) return '첫날 끝까지 · ' + s.ok; ok(Date.now() < lim, '첫날이 멈춤 ' + JSON.stringify(s)); await cover(p); await sleep(400); await p.evaluate(() => { const b = document.querySelector('.pline button:not([disabled])'); if (b) b.click(); }); }
  },
  async isle(p) { await p.goto(U + '/kids/isle/'); await sleep(2500); ok(await p.evaluate(() => document.body.innerText.trim().length > 0 && document.querySelectorAll('button, a').length > 1), '섬 첫 화면이 비었다'); await p.evaluate(async () => { const S = await import('/kids/shell/state.js'), s = S.load(); s.buddy = { kind: 'tori', name: '토리', wear: { head: null, neck: null, back: null }, owned: [] }; S.save(s); }); await p.goto(U + '/kids/play/?id=M01'); await lesson(p); return 'M01 끝까지'; },
  ...Object.fromEntries(['M01', 'M02', 'M03', 'K01', 'K02'].map((id) => [id, async (p) => { await p.goto(U + `/special/learn/play/?id=${id}&mode=child`); await lesson(p); return '끝까지'; }])),
};
async function lesson(p) {
  const lim = Date.now() + 110000; let n = 0; for (;;) { if (/\/kids\/island\//.test(p.url())) return; const s = await p.evaluate((n) => { if (document.querySelector('.kl.kl-end')) return 'end'; const L = [...document.querySelectorAll('.kl-item:not(.kl-counted), .kl-card')].filter((e) => e.getBoundingClientRect().width > 2); const e = L.length && L[0].matches('.kl-item') ? L[0] : L[n % Math.max(1, L.length)]; if (!e) { const b = [...document.querySelectorAll('button')].find((x) => /시작|start/i.test(x.textContent + x.className + x.id + (x.getAttribute('aria-label') || '')) && x.getBoundingClientRect().width > 0); if (b) b.click(); return ''; } const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, n++).catch((e) => { if (/destroyed|navigation/.test(e.message)) return ''; throw e; });
    if (s === 'end') return; ok(Date.now() < lim, '차시가 끝나지 않음'); if (Array.isArray(s)) await p.mouse.click(...s); await sleep(250); }
}
// 본보기 칸 하나를 1배로: 첫 칸은 오늘의 놀이에서 온 것처럼, 둘째는 문에서, 셋째는 그 단계의 소리 파일이 있는 것처럼(집의 소리 하나를 빌린다)
async function cell(p, i) {
  const c = CELLS[i], t0 = Date.now(); let dayAsked = false, voiced = '';
  if (i === 0) await p.route(/\/kids\/house\/day\//, (r) => { dayAsked = true; r.fulfill({ status: 200, contentType: 'text/html', body: '<p>day' }); });
  if (i === 2) { const L = JSON.parse(fs.readFileSync(ROOT + '/kids/house/voice/lines.json')), x = L.find((l) => l.role === 'guide' && fs.existsSync(`${ROOT}/kids/house/voice/audio/guide/${l.id}.mp3`)); ok(x, '빌릴 소리가 없다'); await p.route(/_sample\/voice\/s3\/manifest\.json/, (r) => r.fulfill({ json: { files: { ['guide|' + c.head]: 's3/guide/head.mp3' } } })); await p.route(/_sample\/voice\/s3\/guide\/head\.mp3/, (r) => { voiced = 'head.mp3'; r.fulfill({ path: `${ROOT}/kids/house/voice/audio/guide/${x.id}.mp3`, contentType: 'audio/mpeg' }); }); }
  await p.goto(U + '/__blank'); await p.evaluate(async (L) => { const { area } = await import('/kids/house/areas/api.js'); for (const x of L) area.done(x, {}); }, CELLS.slice(0, i).map((x) => x.id));
  await p.goto(U + SAMPLE + 'play/?c=' + c.id + (i === 0 ? '&from=day&step=1&of=3' : '')); await p.waitForSelector('.startcover, .aband', { timeout: 20000 }); await cover(p); await p.waitForSelector('.aband');
  await p.waitForFunction((h) => window.__talk.some((x) => x[0] === h && x[2]), c.head, { timeout: 12000 }).catch(() => {}); const said = await p.evaluate((h) => { const x = window.__talk.find((y) => y[0] === h && y[2]); return x ? x[2] - x[1] : 0; }, c.head); ok(said > 900, `머리말이 들리지 않음(${Math.round(said)}밀리초)`); if (i === 2) ok(voiced, '그 단계의 소리 파일을 틀지 않음');
  const b = await p.evaluate(() => ({ t: document.querySelector('.aband').innerText.replace(/\s+/g, ' '), home: document.querySelector('#home').getBoundingClientRect().width > 30 })); ok(b.t.includes(c.head) && b.home && b.t.includes('셋 가운데 첫째') === (i === 0), '띠: ' + JSON.stringify(b));
  await p.click('.aq'); ok(await p.evaluate(() => (document.querySelector('.aadult') || {}).textContent) === c.adult, '어른 한 줄'); if (shots) await p.screenshot({ path: `${shots}/cell${i + 1}_adult.png` }); await p.click('.aq'); ok(!(await p.$('.aadult')), '어른 한 줄이 들어가지 않음');
  let snapAt = Date.now(), k = 0, end = null, taps = 0; const lim = Date.now() + 280000;
  while (!end) { if (Date.now() > lim) throw new Error('칸이 끝나지 않음: ' + await p.evaluate(() => document.querySelector('#guide').textContent)); if (shots && Date.now() - snapAt > 2000) { snapAt = Date.now(); await p.screenshot({ path: `${shots}/cell${i + 1}_${String(++k).padStart(2, '0')}.png` }); } if (dayAsked) break; end = await p.evaluate(() => window.__area).catch(() => null); if (!end && await press(p)) taps++; await sleep(120); }
  const want = CELLS[i + 1] ? CELLS[i + 1].id : null; if (i === 0) { await p.waitForURL(/\/kids\/house\/day\//, { timeout: 8000 }); await p.goto(U + '/__blank'); }
  const m = await p.evaluate(async (id) => { const { area } = await import('/kids/house/areas/api.js'); return { d: JSON.parse(sessionStorage.getItem('kedu.kids.house.v1')).areas._sample.done[id], next: await area.next('_sample') }; }, c.id); ok(m.d, 'done 이 적히지 않음'); ok(m.next === want, `다음 칸 ${m.next} ≠ ${want}`);
  if (i === 1) { await p.waitForSelector('.endbtn.next', { timeout: 15000 }); await sleep(600); if (shots) await p.screenshot({ path: `${shots}/cell2_end.png` }); await p.click('.endbtn.next'); await p.waitForURL(new RegExp('play/\\?c=' + want), { timeout: 8000 }); } if (i === 2) { await p.waitForSelector('.endbtn.stop', { timeout: 15000 }); await sleep(600); await p.click('.endbtn.stop'); await p.waitForURL(/_sample\/(\?|$)/, { timeout: 8000 }); }
  return `1배로 ${Math.round((Date.now() - t0) / 1000)}초 · 누름 ${taps} · 머리말 ${(said / 1000).toFixed(1)}초 · 다음 ${m.next}`;
}
let bad = 0; const Q = pick ? pick.split(',') : Object.keys(T), t0 = Date.now();
await Promise.all(Array.from({ length: jobs }, async () => { while (Q.length) { const k = Q.shift(), t = Date.now(); if (!T[k]) { bad++; console.log('✗ 그런 검사가 없다: ' + k); continue; } const p = await open(/^cell|^notext/.test(k) ? TALK : ['isle', 'M01', 'M02', 'M03', 'K01', 'K02'].includes(k) ? FAST : null); let r = ''; try { r = await T[k](p); ok(!p.errs.length, '오류 ' + p.errs.join(' | ')); console.log(`✓ ${k} · ${r} (${Math.round((Date.now() - t) / 1000)}초)`); } catch (e) { bad++; console.log(`✗ ${k} · ${e.message.split('\n')[0]}${p.errs.length ? ' · 오류 ' + p.errs.join(' | ') : ''}`); if (shots) await p.screenshot({ path: `${shots}/bad_${k}.png` }).catch(() => {}); } await p.context().close(); } }));
await browser.close(); srv.close(); console.log(`맞물림 검사: 걸림 ${bad} · ${Math.round((Date.now() - t0) / 1000)}초`); process.exit(bad ? 1 : 0);
