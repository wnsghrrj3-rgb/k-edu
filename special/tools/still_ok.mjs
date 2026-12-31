// 되던 것 검사: 지금 되는 것이 그대로 되는지 한 번에 본다. 큰 것을 바꾸기 앞과 뒤에 한 번씩 돌린다.
//   node special/tools/still_ok.mjs [base=https://www.keduclass.com] [only=<이름 일부>] [out=<결과 json>]
//        [par=3] [view=640x360] [q=low] [gl=swiftshader|gpu] [max=1500] [copylevel=1] [shots=<찍을 폴더>]
//   작업 폴더의 것을 볼 때:  node special/go/tools/serve.mjs 8790   (다른 창에서)   →   base=http://localhost:8790
// 한 줄에 하나씩 「통과 <이름>」 / 「실패 <이름> — <까닭>」, 맨 끝에 「되던 것 검사: <통과>/<전체>」. 하나라도 실패면 끝 값 1.
// 보는 것
//   홈          /special/ 이 열리고, 홈의 문(고리)마다 그 화면이 열린다
//   장면 여섯   편의점 · 텃밭 · 병원 · 미용실 · 횡단보도 · 버스를 쉬운 누르기(?ease=one)로 처음부터 끝 화면까지. 진짜 마우스로 누른다(?shot 같은 확인용 길은 안 쓴다)
//   편의점 길   옛 주소 셋(?item=milk|water|snack) · 수준 층 3(?level=3) · 일과표의 조각 카드 · 선생님 「오늘 할 것」에서 맞춰 띄우기 · 가정 「집에서 같이 하기」로 들어와 끝까지, 끝에서 온 곳으로 돌아가기 · 맞추기 한 장(살 것 정하기)에서 맞춰 시작하기 · 소개 판의 묶음 그림으로 시작하기(only=편의점)
//   길잡이      말 판이 뜨고 스무 장이 다 소리가 난다 + 길잡이의 관문 도구 g1 … g6 을 그대로 돌린다
//   몸과 조절   멈춰요 · 따라 해요 · 가리켜요 · 천천히를 누르기 방식(?mouse=1)으로 끝까지
//   학습        한 판(하나부터 셋까지 세기)을 끝까지
//   콘솔 오류   위의 모든 화면에서 0 (파비콘을 못 받은 것만 뺀다)
// 알아 둘 것
//   · 3D 화면은 그래픽 카드가 없는 곳에서도 돌게 소프트웨어로 그린다(gl=swiftshader). 느리므로 창을 작게(view), 그리는 수준을 낮게(q=low) 연다.
//     그래픽 카드가 있는 컴퓨터에서는 gl=gpu view=1366x768 q=high 로 돌려도 된다.
//   · 3D 화면 검사는 par 개씩 같이 돈다. 길잡이 · 홈 · 학습은 하나씩 돈다(늦게 뜨는 것을 재는 검사가 있어서).
//   · 기존 도구(scenes/*/tools/live.mjs · haircut/tools/play.mjs)는 윈도우의 그래픽 카드(d3d11)로 그리게 되어 있어, 누르는 차례만 여기로 옮겨 왔다. 그 파일은 고치지 않았다.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '../..');
const A = Object.fromEntries(process.argv.slice(2).filter((a) => a.includes('=')).map((a) => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const base = (A.base || 'https://www.keduclass.com').replace(/\/$/, ''), SP = base + '/special/';
const OUT = path.resolve(A.out || '/tmp/claude-0/s/793552349824/scratchpad/still_ok.json');
const [W, H] = (A.view || '640x360').split('x').map(Number), QL = A.q || 'low', PAR = Math.max(1, +A.par || 3), MAX = +A.max || 1500;
const COPY_LEVEL = A.copylevel === '0' ? '' : A.copylevel || '1';      // 따라 해요는 단계 1(어른 차림의 「1 쉽게」)로 연다. 단계 2 는 소프트웨어로 그리면 20분이 넘는다. copylevel=0 이면 주소에 단계를 안 붙인다
const GL = A.gl === 'gpu' ? ['--ignore-gpu-blocklist', '--enable-gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const pw = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const opened = new Set(); for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, async () => { await Promise.all([...opened].map((b) => b.close().catch(() => {}))); process.exit(130); });      // 도중에 그만두면 띄운 크롬을 닫고 나간다
const host = new URL(base).host;

// ── 창 하나: 오류를 모은다. 파비콘을 못 받은 것만 뺀다. 다른 주소(바깥)를 못 받은 것은 따로 적는다(이 컴퓨터의 망이 막은 것일 수 있다)
async function openPage(o = {}) {
  const browser = await pw.chromium.launch({ headless: true, args: [...GL, '--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  opened.add(browser); browser.on('disconnected', () => opened.delete(browser));
  const ctx = await browser.newContext({ viewport: { width: o.w || W, height: o.h || H }, screen: { width: 1366, height: 768 }, locale: 'ko-KR', ...(o.ctx || {}) });
  const page = await ctx.newPage(); page.errs = []; page.outside = []; page.setDefaultTimeout(60000);
  const rel = (u) => u.replace(base, '').slice(0, 140);
  page.on('pageerror', (e) => page.errs.push('오류 ' + String(e.message).slice(0, 200)));
  page.on('console', (m) => { if (m.type() !== 'error') return; const t = m.text(), u = (m.location() || {}).url || ''; if (/favicon/.test(t + u)) return; if (/^Failed to load resource/.test(t)) return; page.errs.push('콘솔 ' + t.slice(0, 200)); });
  page.on('response', (r) => { const u = r.url(); if (r.status() < 400 || /favicon/.test(u)) return; if (new URL(u).host !== host) page.outside.push(r.status() + ' ' + u.slice(0, 100)); else page.errs.push(r.status() + ' ' + rel(u)); });
  page.on('requestfailed', (r) => { const u = r.url(), why = (r.failure() || {}).errorText || ''; if (/favicon/.test(u) || /ERR_ABORTED/.test(why) || !/^https?:/.test(u)) return; if (new URL(u).host !== host) page.outside.push('못 받음 ' + u.slice(0, 100)); else page.errs.push('못 받음 ' + rel(u) + ' ' + why); });
  page.bye = () => browser.close().catch(() => {});
  return page;
}
const need = (ok, why) => { if (!ok) throw new Error(why); };
const shot = async (page, name) => { if (!A.shots) return; await mkdir(A.shots, { recursive: true }); await page.screenshot({ path: path.join(A.shots, name.replace(/[^\w가-힣]+/g, '_') + '.jpg'), type: 'jpeg', quality: 70 }).catch(() => {}); };
// 단추 누르기: 그 단추가 보이고 맨 위에 있으면 그 가운데를 진짜 마우스로 누른다. (느린 화면에서는 「가만히 있을 때까지 기다렸다 누르기」가 시간을 넘기므로 자리를 재서 누른다)
const tapIf = async (page, sel) => {
  const at = await page.evaluate((sel) => { for (const e of document.querySelectorAll(sel)) { if (e.hidden) continue; const c = getComputedStyle(e), r = e.getBoundingClientRect(); if (!(r.width > 4 && r.height > 4) || c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.5 || c.pointerEvents === 'none') continue;
    let x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) { e.scrollIntoView({ block: 'center', inline: 'center' }); const q = e.getBoundingClientRect(); x = q.left + q.width / 2; y = q.top + q.height / 2; }      // 작은 창에서는 판 안을 내려야 보이는 단추가 있다
    let top = document.elementFromPoint(x, y); if (top && (top === e || e.contains(top))) return [x, y];
    e.scrollIntoView({ block: 'center', inline: 'center' }); const q = e.getBoundingClientRect(); x = q.left + q.width / 2; y = q.top + q.height / 2; top = document.elementFromPoint(x, y); if (top && (top === e || e.contains(top))) return [x, y]; } return null; }, sel).catch(() => null);      // 화면 안에 있어도 아래 붙박이 줄에 가려 있으면 가운데로 올려서 누른다(사람이 화면을 올리듯)
  if (!at) return false; await page.mouse.click(at[0], at[1]); return true; };
const tapWait = async (page, sel, why, sec = 60) => { for (let t = 0; t < sec * 2; t++) { if (await tapIf(page, sel)) return; await sleep(500); } need(false, why); };
const mid = () => [Math.round(W * 0.5), Math.round(H * 0.46)];
// 끝까지 가는 고리: step() 이 'end' 를 돌려주면 끝. 같은 자리에서 너무 오래(초) 안 바뀌면 그 자리를 적고 그만둔다
async function drive(page, { step, key, stuck = 300, max = MAX }) {
  const t0 = Date.now(); let last = '', lastAt = Date.now();
  for (;;) {
    const r = await step(); if (r === 'end') return Math.round((Date.now() - t0) / 1000);
    const k = await key(); if (k !== last) { last = k; lastAt = Date.now(); }
    need(Date.now() - lastAt < stuck * 1000, `${stuck}초 동안 그대로: ${k}`);
    need(Date.now() - t0 < max * 1000, `${max}초 안에 끝 화면이 안 나옴: ${k}`);
  }
}
const sceneUrl = (name, more = '') => `${SP}scenes/${name}/?ease=one&q=${QL}${more}`;
const liveWait = (page, fn) => page.waitForFunction(fn, null, { timeout: 240000 });

// ── 장면: 편의점. 확인용 값이 창에 없어서 화면(순서 띠 · 끝 화면 · 할 일 카드의 이름)을 읽는다
// storeDrive: 장면이 떠 있는 창에서 끝 화면까지 누른다. want 가 있으면 그 판의 살 것 이름(물어보기의 물음 「○○ 어디 있어요?」)이 그것인지 본다
const storeLabel = (page) => page.evaluate(() => document.getElementById('strip').getAttribute('aria-label') + (document.getElementById('end').classList.contains('on') ? ' · 끝 화면' : ''));
async function storeDrive(page, { intro = true, want = '', pick = false, many = 0 } = {}) {
  await liveWait(page, () => document.body.classList.contains('on') && document.getElementById('veil').classList.contains('off'));
  if (intro) { await tapWait(page, '#intro [data-m="child"]', '소개 판의 「아이처럼 해 보기」가 안 눌림'); await sleep(1200); }
  let taps = 0, name = '', picked = null, listSeen = 0, dots = 0, basket = false, rows = 0;      // 장보기 목록(골라 사기 관문 4): 목록 카드의 칸 수 · 순서 띠 아래 점(담은 수) · 「바구니」 걸음
  const sec = await drive(page, { key: () => storeLabel(page), step: async () => {
    if (await page.evaluate(() => { const e = document.getElementById('end'); return !e.hidden && e.classList.contains('on'); })) return 'end';
    if (many) { const L = await page.evaluate(() => { const m = document.getElementById('g-mini'), s = document.getElementById('strip'), n = document.querySelector('#g-now, .g-now'); return { n: m && m.classList.contains('list') ? m.querySelectorAll('.it').length : 0, got: m ? m.querySelectorAll('.it.got').length : 0, at: +(s.dataset.at || 0), now: n ? n.textContent : '' }; });
      listSeen = Math.max(listSeen, L.n); dots = Math.max(dots, L.at); rows = Math.max(rows, L.got); if (/바구니/.test(L.now)) basket = true; }
    if (!name) name = await page.evaluate(() => { const a = document.getElementById('g-ask'), m = a && /^(.+) 어디 있어요\?$/.exec(a.getAttribute('aria-label') || ''); return m ? m[1] : ''; }).catch(() => '');      // 물어보기 단추에 적힌 물음에서 읽는다(글씨를 꺼도 이름표는 있다)
    // 아이가 고르기(골라 사기 관문 3): 고르기 판이 떠 있거나 가게 안에서 고르는 중이면 가운데를 누르지 않는다. 그림이 밝아졌을 때 화면 가장자리를 눌러, 밝던 그것이 골라지는지 본다
    const pk = await page.evaluate(() => { const g = document.getElementById('g-pick'), cv = document.getElementById('view'), lab = cv.getAttribute('aria-label') || '';
      if (g && g.classList.contains('on') && !g.classList.contains('got')) { const l = g.querySelector('button.lit'); return { lit: l ? l.getAttribute('aria-label') : '' }; }
      return /고르기/.test(lab) ? { lit: /밝은 것/.test(lab) ? cv.dataset.lit || '' : '' } : null; });
    if (pk) { if (!pk.lit) { await sleep(300); return; } await page.mouse.click(W - 4, Math.round(H * 0.5)); taps++; await sleep(700);
      const got = await page.evaluate(() => { const g = document.getElementById('g-pick'), b = g && g.classList.contains('on') ? g.querySelector('button.got') : null, m = /^(.+) 골랐어요$/.exec(document.getElementById('view').getAttribute('aria-label') || ''); return b ? b.getAttribute('aria-label') : m ? m[1] : ''; });
      if (got) { picked = { lit: pk.lit, got }; name = ''; } return; }
    if (await tapIf(page, '#g-card.on button')) { await sleep(800); return; }
    await page.mouse.click(...mid()); taps++; await sleep(900);
  } });
  need(/모두 마침/.test(await storeLabel(page)), '끝 화면은 떴는데 순서 띠가 여덟 단계를 마치지 않음');
  need(await page.locator('#end button').count() === 2, '끝 화면의 단추가 둘이 아님');
  if (want) need(name === want, `살 것의 이름이 「${want}」가 아니라 「${name}」`);
  if (many) { need(listSeen === many, `목록 카드의 칸이 ${many}이 아니라 ${listSeen}`); need(dots === many, `순서 띠 아래 점이 ${many}까지 차지 않음(${dots})`); need(rows === many, `목록 카드에서 담긴 것이 ${many}이 아니라 ${rows}`);
    const e = await page.evaluate(() => { const g = document.querySelector('#end .got'); return { got: !!g && !g.hidden && g.naturalWidth > 0, fin: (document.querySelector('#end .fin') || {}).textContent || '' }; });
    need(e.got, '끝 화면에 산 것 그림이 없음'); need((e.fin.match(/,|와 |과 /g) || []).length >= many - 1, `끝 화면의 글(「${e.fin}」)에 산 것 ${many}가지가 없음`); }
  if (pick) { need(picked, '고르는 자리가 나오지 않음(밝아진 그림을 못 봄)'); need(picked.lit === picked.got, `밝던 것(「${picked.lit}」)과 골라진 것(「${picked.got}」)이 다름`);
    const fin = await page.evaluate(() => (document.querySelector('#end .fin') || {}).textContent || ''); need(fin.includes(picked.got), `끝 화면의 글(「${fin}」)에 고른 것(「${picked.got}」)이 없음`); }
  return `${many ? `목록 ${many} · 담음 ${dots}${basket ? ' · 바구니' : ''} · ` : ''}${picked ? '고름 ' + picked.got + ' · ' : name ? name + ' · ' : ''}누름 ${taps} · ${sec}초`;
}
async function store(page, more = '', o = {}) {
  await page.goto(sceneUrl('store', more), { waitUntil: 'domcontentloaded' });
  return storeDrive(page, o);
}
// 끝 화면의 「돌아가기」를 눌러 온 곳으로 돌아가는지
async function storeBack(page, re, why) {
  await tapWait(page, '#end [data-a="back"]', '끝 화면의 「돌아가기」가 안 눌림', 30);
  await page.waitForURL(re, { timeout: 60000 }).catch(() => need(false, why + ' (지금 주소 ' + page.url().replace(base, '') + ')'));
}
// 편의점으로 들어오는 다른 길 셋(골라 사기 설계 15장의 「되던 것」): 일과표의 조각 카드 · 선생님 「오늘 할 것」에서 맞춰 띄우기 · 가정의 「집에서 같이 하기」
async function storeFromSchedule(page) {
  await page.goto(`${SP}tools/schedule/?sense=mid&cards=arrive,study,store,lunch,home&at=2&q=${QL}`, { waitUntil: 'domcontentloaded' });
  await liveWait(page, () => document.body.classList.contains('on') || !!document.querySelector('canvas'));
  // 「지금」 카드(편의점)를 누르면 그 조각으로 간다. 카드가 놓인 자리를 화면에서 읽을 수 없어, 판 위를 차례로 눌러 본다(다른 카드는 눌러도 넘어가지 않는다)
  const t0 = Date.now(); let went = false;
  while (!went && Date.now() - t0 < 240000) for (const fy of [0.45, 0.55, 0.35, 0.65]) { for (const fx of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]) { if (/\/scenes\/store\//.test(page.url())) { went = true; break; } await page.mouse.click(Math.round(W * fx), Math.round(H * fy)); await sleep(700); } if (went) break; }
  need(went || /\/scenes\/store\//.test(page.url()), '일과표에서 편의점 카드를 눌러도 편의점으로 가지 않음');
  need(/from=schedule/.test(page.url()), '일과표에서 온 표시(from=schedule)가 없음');
  const r = await storeDrive(page, { intro: false });
  await storeBack(page, /\/tools\/schedule\//, '끝 화면에서 일과표로 돌아가지 않음');
  return '일과표 → ' + r + ' → 일과표';
}
async function storeFromTeacher(page) {
  await page.goto(`${SP}teacher/plan/`, { waitUntil: 'domcontentloaded' });
  await tapWait(page, '#strip .card[data-piece="store"]', '「오늘 할 것」의 편의점 카드가 안 눌림', 30); await sleep(400);
  await tapWait(page, '.chip[data-k="buy"][data-v="water"]', '살 것 「물」이 안 눌림', 30); await sleep(300);
  await tapWait(page, '#go', '「띄우기」가 안 눌림', 30);
  await page.waitForURL(/\/scenes\/store\/.*from=teacher/, { timeout: 60000 }).catch(() => need(false, '「띄우기」를 눌러도 편의점으로 가지 않음'));
  need(/item=water/.test(page.url()), '맞춘 살 것이 주소에 없음');
  const r = await storeDrive(page, { intro: false, want: '맑은 물' });
  await storeBack(page, /\/teacher\//, '끝 화면에서 선생님 화면으로 돌아가지 않음');
  return '오늘 할 것(물로 맞춤) → ' + r + ' → 선생님';
}
async function storeFromFamily(page) {
  await page.goto(`${SP}family/`, { waitUntil: 'domcontentloaded' });
  await tapWait(page, 'a[href*="scenes/store/"][href*="with=family"]', '「집에서 같이 하기」가 안 눌림', 30);
  await page.waitForURL(/\/scenes\/store\/.*with=family/, { timeout: 60000 }).catch(() => need(false, '「집에서 같이 하기」를 눌러도 편의점으로 가지 않음'));
  const r = await storeDrive(page, { intro: false });
  need(await page.evaluate(() => { const e = document.getElementById('fam'); return !!e && !e.hidden; }), '보호자를 위한 한 줄이 없음');
  await storeBack(page, /\/family\//, '끝 화면에서 가정 화면으로 돌아가지 않음');
  return '같이 하기 → ' + r + ' → 가정';
}
// ── 장면: 텃밭(첫날 하루)
async function garden(page) {
  await page.goto(sceneUrl('garden'), { waitUntil: 'domcontentloaded' });
  await liveWait(page, () => window.__gd && window.__gd().live);
  await tapWait(page, '#intro [data-m="child"]', '소개 판의 「아이처럼 해 보기」가 안 눌림'); await sleep(1200);
  const st = () => page.evaluate(() => ({ ...window.__gd(), end: document.getElementById('end').classList.contains('on') }));
  let taps = 0;
  const sec = await drive(page, { key: async () => { const s = await st(); return `${s.day}일째 ${s.id} ${s.sub}`; }, step: async () => {
    const s = await st(); if (s.done && s.end) return 'end';
    if (await tapIf(page, '#g-card.on button')) { await sleep(800); return; }
    if (await tapIf(page, '#choose.on button')) { await sleep(800); return; }
    if (s.busy || s.night || s.done) { await sleep(400); return; }
    await page.mouse.click(...mid()); taps++; await sleep(800);
  } });
  const s = await st(); return `${s.day}일째 · 단계 ${s.steps} · 누름 ${taps} · ${sec}초`;
}
// ── 장면: 병원 · 버스(같은 틀: window.__cl). 쉬운 누르기라 화면 가운데를 누른다. 단추(소개 판 · 할 일 카드 · 「이제 해도 돼요」 · 고르기)는 그 단추를 누른다
async function clinicBus(page, name) {
  await page.goto(sceneUrl(name), { waitUntil: 'domcontentloaded' });
  return clinicBusDrive(page);
}
async function clinicBusDrive(page) {
  await liveWait(page, () => window.__cl && window.__cl().live);
  const cl = () => page.evaluate(() => window.__cl());
  let taps = 0, other = false;
  const sec = await drive(page, { key: async () => { const s = await cl(); return `${s.id}:${s.wait || ''}${s.busy ? ' 움직이는 중' : ''}`; }, step: async () => {
    const s = await cl(); if (s.end) return 'end';
    if (s.intro) { await tapIf(page, '#intro [data-m="child"]'); await sleep(1200); return; }
    if (s.card) { await sleep(900); await tapIf(page, '#g-card button'); await sleep(700); return; }
    if (s.choosing) { await tapIf(page, '#choose button'); await sleep(700); return; }
    if (s.other && !other) { other = true; await sleep(6500); return; }      // 다른 버스(주황)가 왔다 간다: 가만히 본다
    if (s.wait === 'ok') { if (s.okOn && await tapIf(page, '#okbtn')) taps++; await sleep(900); return; }
    if (s.wait && !s.busy && s.ready !== false) {
      const at = s.at && s.at[0] > 4 && s.at[0] < W - 4 && s.at[1] > 4 && s.at[1] < H - 4 ? s.at : mid();
      if (s.wait === 'card') { await page.mouse.move(at[0], at[1]); await page.mouse.down(); await sleep(1900); await page.mouse.up(); await sleep(2200); }      // 버스 카드는 대고 있는다
      else await page.mouse.click(...mid());
      taps++; await sleep(900); return; }
    await sleep(350);
  } });
  const s = await cl(); need(s.done, '끝 화면은 떴는데 다 한 것으로 남지 않음');
  return `누름 ${taps} · ${sec}초`;
}
// 「다음」 단추만 눌러 끝까지(찾아서 누르기): 화면의 다른 곳은 누르지 않는다. 뜬 판(할 일 카드 · 고르기)의 단추만 따로 누른다. 눌러야 할 곳을 못 찾는 아이도 이 단추 하나로 끝까지 갈 수 있어야 한다
async function nextOnly(page, name, more = '') {
  await page.goto(`${SP}scenes/${name}/?mode=child&q=${QL}${more}`, { waitUntil: 'domcontentloaded' });
  await liveWait(page, name === 'bus' ? () => window.__cl && window.__cl().live : () => document.body.classList.contains('on') && document.getElementById('veil').classList.contains('off'));
  need(!await page.evaluate(() => document.body.classList.contains('easy')), '찾아서 누르기로 열리지 않음(쉬운 누르기로 열림)');
  let n = 0;
  const ended = name === 'bus' ? () => page.evaluate(() => !!window.__cl().end) : () => page.evaluate(() => { const e = document.getElementById('end'); return !e.hidden && e.classList.contains('on'); });
  const key = name === 'bus' ? () => page.evaluate(() => { const s = window.__cl(); return `${s.id}:${s.wait || ''}${s.busy ? ' 움직이는 중' : ''}`; }) : () => storeLabel(page);
  const sec = await drive(page, { key, step: async () => {
    if (await ended()) return 'end';
    if (await tapIf(page, '#g-card.on button') || await tapIf(page, '#choose button')) { await sleep(800); return; }
    if (await tapIf(page, '#next.on:not(.wait)')) { n++; await sleep(900); return; }
    await sleep(350);
  } });
  need(n > 0, '「다음」 단추를 한 번도 못 누름');
  if (name === 'bus') need((await page.evaluate(() => window.__cl())).done, '끝 화면은 떴는데 다 한 것으로 남지 않음'); else need(/모두 마침/.test(await storeLabel(page)), '끝 화면은 떴는데 순서 띠가 여덟 단계를 마치지 않음');
  return `다음 누름 ${n} · ${sec}초`;
}
// 버스 맞추기(골라 사기 관문 8): 「버스 정하기」 한 장에서 파랑 12번 · 내릴 곳 「시장 앞」으로 맞춰 「이대로 시작」 → 끝까지. 번호 카드 · 안내 말이 그 값으로 바뀌어야 한다. 간직하기를 누르지 않으면 기기에 적히는 것이 없다
async function busFromSet(page) {
  await page.goto(`${SP}scenes/bus/set/?q=${QL}`, { waitUntil: 'domcontentloaded' });
  await tapWait(page, '#color button[data-v="blue"]', '버스 정하기의 색 그림이 안 눌림', 30);
  await page.fill('#num', '12'); await page.fill('#to', '시장 앞'); await page.keyboard.press('Enter'); await sleep(300);
  need(/파랑 12번/.test(await page.textContent('.su-hero .name')) && /시장 앞에서 내려요/.test(await page.textContent('.su-hero .say')), '맞춰도 「오늘 탈 버스」가 안 바뀜');
  need(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('kedu-sp:sets')).length === 0), '간직하기를 누르지 않았는데 기기에 적힌 것이 있음');
  await tapWait(page, '#go', '「이대로 시작」이 안 눌림', 10);
  await page.waitForURL(/\/scenes\/bus\/\?.*num=12/, { timeout: 60000 }).catch(() => need(false, '「이대로 시작」을 눌러도 버스로 가지 않음'));
  const u = new URL(page.url()); need(u.searchParams.get('color') === 'blue' && u.searchParams.get('to') === '시장 앞' && u.searchParams.get('mode') === 'child', '맞춘 값이 주소에 없음: ' + page.url().replace(base, ''));
  const out = await clinicBusDrive(page), s = await page.evaluate(() => ({ ...window.__cl(), card: document.getElementById('numcard').getAttribute('aria-label'), back: !document.getElementById('toset').hidden }));
  need(s.bus === '파랑 12번' && /파랑 12번/.test(s.card), '번호 카드가 맞춘 버스가 아님: ' + s.card);
  need(s.ann.includes('이번 정류장은 시장 앞입니다'), '내릴 곳의 안내 말이 맞춘 이름이 아님: ' + s.ann.join(' / '));
  need(s.back, '끝 화면에 「버스 정하기로」가 없음');
  return '맞추기(파랑 12번 · 시장 앞) → ' + out;
}
// ── 장면: 미용실(window.__hc)
async function haircut(page) {
  await page.goto(sceneUrl('haircut'), { waitUntil: 'domcontentloaded' });
  await liveWait(page, () => document.body.classList.contains('live') && window.__hc);
  const st = () => page.evaluate(() => ({ ...window.__hc(), endOn: (() => { const e = document.getElementById('end'); return !!e && e.classList.contains('on'); })() }));
  await tapWait(page, '#intro [data-m="child"]', '소개 판의 「아이처럼 해 보기」가 안 눌림'); await sleep(1200);
  let taps = 0;
  const sec = await drive(page, { key: async () => { const s = await st(); return `${s.id}.${s.sub}${s.busy ? ' 움직이는 중' : ''}${s.band != null ? ' 띠 ' + s.band.toFixed(1) : ''}`; }, step: async () => {
    const s = await st(); if (s.done && s.end) return 'end';
    if (await tapIf(page, '#g-card.on button')) { await sleep(800); return; }
    if (s.choosing) { await tapIf(page, '#choose button:nth-child(1)'); await sleep(600); return; }
    if (s.band != null || s.busy || s.waiting || s.done) { await sleep(400); return; }
    await page.mouse.click(Math.round(W * 0.5), Math.round(H * 0.56)); taps++; await sleep(700);
  } });
  const s = await st(); return `단계 ${s.steps} · 누름 ${taps} · ${sec}초`;
}
// ── 장면: 횡단보도(window.__cx). 3단계(기다리기)에서는 누르지 않는다
async function crossing(page) {
  await page.goto(sceneUrl('crossing', '&mute=1'), { waitUntil: 'domcontentloaded' });
  await liveWait(page, () => window.__cx && window.__cx().live);
  await tapWait(page, '#intro button[data-m="child"]', '소개 판의 「아이처럼 해 보기」가 안 눌림'); await sleep(600);
  const cx = () => page.evaluate(() => window.__cx());
  let taps = 0, road = 0;
  const sec = await drive(page, { key: async () => { const c = await cx(); return `단계 ${c.step} · 불 ${c.ped}${c.busy ? ' 움직이는 중' : ''}`; }, step: async () => {
    const c = await cx(); if (c.done) return 'end';
    if (c.ped !== 'green' && c.step <= 3 && c.kid[1] > -11.55) road++;      // 빨간 불에 찻길로 나서면 안 된다
    if (await tapIf(page, '#g-card.on button')) { await sleep(800); return; }
    if (c.choose === 'ask') { await sleep(600); await tapIf(page, '#choose button[data-k="wait"]'); await sleep(600); return; }
    if (!c.busy && c.step !== 3) { await page.mouse.click(Math.round(W * 0.5), Math.round(H * 0.45)); taps++; }
    await sleep(650);
  } });
  await page.waitForFunction(() => { const e = document.getElementById('end'); return e && !e.hidden && e.querySelectorAll('button').length === 2 && +getComputedStyle(e).opacity > 0.5; }, null, { timeout: 30000 }).catch(() => need(false, '다 건넜는데 끝 화면(단추 둘)이 안 뜸'));
  need(road === 0, `빨간 불 동안 찻길에 들어감 ${road}번`);
  return `누름 ${taps} · ${sec}초`;
}

// ── 몸과 조절 넷: 함께 쓰는 틀(km/frame.js). ?mouse=1 = 누르기 방식. 「시작」을 누르고 끝 화면(「다 했어요.」)까지
async function move(page, name, act, proof, more = () => '') {
  await page.goto(`${SP}move/${name}/?mouse=1&q=${QL}${name === 'copy' && COPY_LEVEL ? '&level=' + COPY_LEVEL : ''}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.SPFrame && document.getElementById('kf-go'), null, { timeout: 120000 });
  await tapWait(page, '#kf-go', '「시작」이 안 눌림');
  const fr = () => page.evaluate(() => ({ state: window.SPFrame.state, touch: window.SPFrame.touch, end: !document.getElementById('kf-end').hidden, cap: (document.getElementById('kf-cap') || {}).textContent || '', log: window.SPFrame.log.length, err: window.SPFrame.log.filter((l) => l.kind === 'error').map((l) => l.text).join(' / ') }));
  const sec = await drive(page, { stuck: 300, key: async () => { const f = await fr(); return `${f.state} · ${f.cap} · 기록 ${f.log}${await page.evaluate(more).catch(() => '')}`; }, step: async () => {
    const f = await fr(); if (f.state === 'end' && f.end) return 'end';
    if (f.state === 'play') { need(f.touch, '누르기 방식으로 열리지 않음'); await act(page); } else await sleep(500);
  } });
  await page.mouse.up().catch(() => {});
  const f = await fr(); need(!f.err, '놀이가 돌다 멈춤: ' + f.err);
  const p = await proof(page); need(p.ok, p.why);
  return `${p.say} · ${sec}초`;
}
const MOVE = {
  // 멈춰요: 「가요」 동안 화면을 문지르고, 「멈춰」에서 손을 뗀다
  stop: [async (page) => { const s = await page.evaluate(() => window.__stop.state()); if (s.phase === 'go') { await page.mouse.move(W * 0.4, H * 0.6); await page.mouse.down(); for (let i = 0; i < 4; i++) { await page.mouse.move(W * (0.4 + 0.05 * (i % 2)), H * 0.6); await sleep(120); } } else { await page.mouse.up(); await sleep(350); } },
    async (page) => { const s = await page.evaluate(() => window.__stop.state()); return { ok: s.held.length === 5 && s.held.every(Boolean), why: `다섯 번 가운데 고리가 찬 것 ${s.held.filter(Boolean).length}/${s.held.length}`, say: `다섯 번 멈춤 ${s.held.filter(Boolean).length}/5` }; }],
  // 따라 해요: 몸짓 카드가 뜨면, 친구가 하고 있는 몸짓의 카드를 누른다(친구가 가만히 있으면 카드를 차례로 누른다). 주인공이 이미 그 몸짓을 하고 있으면 기다린다
  copy: [async (page) => {
    const r = await page.evaluate(async () => { const c = document.getElementById('cards'); if (!c || c.hidden) return null; const { GESTURES } = await import(new URL('actors.js?v=1', location.href).href);
      const pl = window.__copy.place, vis = [...c.querySelectorAll('button')].map((b, i) => (b.style.display !== 'none' ? i : -1)).filter((i) => i >= 0), want = GESTURES.indexOf(pl.fperf.name);
      return { vis, want: vis.includes(want) ? want : -1, hero: GESTURES.indexOf(pl.hperf.name), busy: !!pl.hperf.name }; }).catch(() => null);
    if (r && r.vis.length && !(r.want >= 0 ? r.hero === r.want : r.busy)) { const i = r.want >= 0 ? r.want : r.vis[(page.cardTaps || 0) % r.vis.length];
      if (await tapIf(page, `#cards button:nth-child(${i + 1})`)) page.cardTaps = (page.cardTaps || 0) + 1; }
    await sleep(1200); },
    async (page) => { const st = await page.evaluate(() => window.__copy.play.stats); const own = st.follow.filter((f) => f.prompt < 4).length;
      return { ok: (page.cardTaps || 0) > 0 && own > 0, why: `몸짓 카드 누름 ${page.cardTaps || 0} · 카드로 따라 한 몸짓 ${own}/${st.follow.length}`, say: `몸짓 카드 누름 ${page.cardTaps || 0} · 따라 한 몸짓 ${own}/${st.follow.length}` }; },
    () => { const p = window.__copy && window.__copy.play; return p ? ` · ${p.name || ''} ${p.state} ${Math.floor(p.t / 5) * 5}초째` : ''; }],
  // 가리켜요: 알려 준 풍선(없으면 아무 풍선)을 누른다
  point: [async (page) => { const s = await page.evaluate(() => window.SPPoint.state()); const b = s.balloons.find((x) => x.target) || (s.target ? null : s.balloons[0]);
    if (b && b.at[0] > 2 && b.at[0] < W - 2 && b.at[1] > 2 && b.at[1] < H - 2) { await page.mouse.move(b.at[0], b.at[1]); await page.mouse.down(); await sleep(260); await page.mouse.up(); } await sleep(500); },
    async (page) => { const s = await page.evaluate(() => window.SPPoint.state()); return { ok: s.popped > 0, why: '풍선을 눌러도 하나도 안 터짐', say: `터뜨린 풍선 ${s.popped} · 다른 풍선 ${s.wrong}` }; }],
  // 천천히: 카드가 닿을 때 화면을 누른다(여기서는 놀이 동안 1초에 한 번쯤 누른다)
  slow: [async (page) => { const s = await page.evaluate(() => window.__slow.state()); if (s.phase === 'play') { await page.mouse.click(W * 0.5, H * 0.5); page.slowTaps = (page.slowTaps || 0) + 1; } await sleep(900); },
    async (page) => { const s = await page.evaluate(() => window.__slow.state()); return { ok: (page.slowTaps || 0) > 0, why: '놀이 동안 한 번도 못 누름', say: `누름 ${page.slowTaps || 0} · 맞은 카드 ${s.hits}` }; }],
};

// ── 학습: 첫 차시(하나부터 셋까지 세기)를 「아이처럼 해 보기」로 한 판. 책상 위의 것을 하나씩 누른다
async function learn(page) {
  await page.goto(SP + 'learn/', { waitUntil: 'load' });
  const link = page.locator('a[href*="play/?id="][href*="mode=child"]').first(); await link.waitFor({ timeout: 30000 });
  const href = await link.getAttribute('href'); await link.click(); await page.waitForFunction(() => window.__l && window.__l.started, null, { timeout: 60000 });
  let taps = 0;
  const sec = await drive(page, { stuck: 180, max: 600, key: () => page.evaluate(() => `남은 문제 ${document.querySelectorAll('.kl-beads li:not(.kl-full)').length} · 책상 위 ${document.querySelectorAll('.kl-item:not(.kl-in):not(.kl-counted)').length}`), step: async () => {
    if (await page.evaluate(() => window.__l.ended && document.getElementById('end').classList.contains('on'))) return 'end';
    if (await tapIf(page, '.kl-item:not(.kl-in):not(.kl-counted)')) taps++;
    await sleep(700);
  } });
  const r = await page.evaluate(() => ({ steps: (window.__l.last && window.__l.last.steps || []).map((s) => s.help), rounds: window.__l.rounds }));
  need(r.rounds === 1 && r.steps.length > 0, '끝 화면은 떴는데 한 판의 기록이 없음');
  return `${href.replace(/^.*id=/, '').replace(/&.*/, '')} · 누름 ${taps} · 혼자 하기의 도움 [${r.steps.join(' ')}] · ${sec}초`;
}

// ── 길잡이: 말 판이 뜬다 / 스무 장이 다 소리가 난다(차림을 꾹 눌러 단계 3 으로)
const goOpen = async () => { const page = await openPage({ w: 390, h: 844, ctx: { deviceScaleFactor: 2, hasTouch: true } }); await page.goto(SP + 'go/', { waitUntil: 'load' }); await page.waitForFunction(() => window.__go && window.__go.ready, null, { timeout: 30000 }); return page; };
async function goBoard(page) {
  const s = await page.evaluate(() => window.__go.state()), n = await page.locator('.board .card').count();
  need(s.screen === 'talk', `열면 말 판이 아니라 「${s.screen}」`); need(n >= 2, `말 판의 카드 ${n}장`);
  return `말 판 · 단계 ${s.stage} · 카드 ${n}장`;
}
async function goTwenty(page) {
  await page.click('#bar [data-go="more"]'); const row = page.locator('.row[data-go="set"]'); await row.scrollIntoViewIfNeeded(); const b = await row.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await sleep(1150); await page.mouse.up(); await sleep(250);
  await page.click('[data-stage="3"]'); await page.click('#bar [data-go="talk"]'); await sleep(600);
  const keys = await page.evaluate(() => [...document.querySelectorAll('.board .card')].map((c) => c.dataset.key)); need(keys.length === 20, `단계 3 의 카드 ${keys.length}장`);
  const got = {}; page.on('response', (r) => { if (/\/audio\//.test(r.url())) got[new URL(r.url()).pathname] = r.status(); });
  const V = () => page.evaluate(() => ({ played: window.__go.voice.played.slice(), tts: window.__go.voice.tts.length }));
  const bad = [];
  for (const k of keys) {
    const v0 = await V(); await page.click(`.board .card[data-key="${k}"]`); await sleep(160); const v1 = await V(), f = v1.played.slice(v0.played.length);
    if (!(f.length >= 1 && /audio\//.test(f[0]) && v1.tts === v0.tts)) bad.push(`${k}: ${JSON.stringify(f)}${v1.tts > v0.tts ? ' (기기 목소리)' : ''}`);
    if (k === 'hurt') await page.waitForFunction(() => window.__go.state().screen === 'body', null, { timeout: 8000 }).catch(() => bad.push('hurt: 말소리 뒤 몸 그림으로 안 넘어감'));      // 「아파요」는 말소리 뒤 몸 그림으로 넘어간다
    if ((await page.evaluate(() => window.__go.state().screen)) !== 'talk') { await page.click('#bar [data-go="talk"]'); await sleep(300); } else { await page.mouse.click(5, 5); await sleep(80); }
  }
  need(!bad.length, `소리가 안 난 카드 ${bad.length}: ${bad.slice(0, 4).join(' · ')}`);
  const miss = Object.entries(got).filter(([, s]) => s >= 400).map(([u, s]) => s + ' ' + u); need(!miss.length, '소리 파일을 못 받음: ' + miss.slice(0, 3).join(' · '));
  return '스무 장 모두 파일 소리';
}
// 길잡이의 관문 도구를 그대로 돌린다(그 안의 「실패」 줄이 까닭이 된다)
// 그 도구는 PLAYWRIGHT 로 받은 감쌈으로 크롬을 띄운다. 감쌈을 주지 않았으면 여기서 하나 지어 준다: 화면 없는 새 크롬(channel chromium)으로 띄운다.
// (작은 화면 없는 크롬은 「화면 꺼짐 막기」를 못 걸고, 한글 이름으로 내려받기는 글자 차림이 UTF-8 이어야 이름이 남는다. 둘 다 길잡이가 아니라 돌리는 곳의 일이다)
async function goEnv() {
  const env = { ...process.env }; if (process.platform !== 'win32' && !/utf-?8/i.test(env.LC_ALL || env.LC_CTYPE || env.LANG || '')) env.LC_ALL = 'C.UTF-8';
  if (!env.PLAYWRIGHT) { const f = path.join(path.dirname(OUT), 'still_ok_pw.cjs'); await mkdir(path.dirname(f), { recursive: true });
    await writeFile(f, `const pw = require(${JSON.stringify(createRequire(import.meta.url).resolve('playwright'))}); const launch = pw.chromium.launch.bind(pw.chromium);\npw.chromium.launch = (o = {}) => launch({ channel: 'chromium', ...o }).catch(() => launch(o));\nmodule.exports = pw;\n`); env.PLAYWRIGHT = f; }
  return env;
}
const goTool = (n) => async () => { const env = await goEnv(); return new Promise((ok) => {
  const p = spawn(process.execPath, [path.join(here, '../go/tools', `g${n}.mjs`), 'base=' + base, 'out=' + path.join(path.dirname(OUT), 'still_ok_go')], { cwd: repo, env }); let txt = '';
  const kill = setTimeout(() => { txt += '\n실패 300초 안에 안 끝남'; p.kill('SIGKILL'); }, 300000);
  p.stdout.on('data', (d) => { txt += d; }); p.stderr.on('data', (d) => { txt += d; });
  p.on('close', (code) => { clearTimeout(kill); const pass = (txt.match(/^통과 /gm) || []).length, fail = (txt.match(/^실패 (?!\d+:).*$/gm) || []).map((l) => l.slice(3));
    const boom = code && !fail.length ? ' ' + txt.trim().split('\n').slice(-3).join(' / ').slice(0, 300) : '';
    ok(code === 0 ? { info: `안의 검사 ${pass}개 통과` } : { fail: `안의 검사 ${fail.length}개 실패(통과 ${pass}): ${fail.slice(0, 5).join(' · ')}${boom}` }); });
}); };

// ── 홈의 문: 홈에 있는 고리(특별한 수업 안쪽)를 읽어, 하나씩 열어 본다
async function homeDoors() {
  const page = await openPage({ w: 1366, h: 768 });
  try {
    const r = await page.goto(SP, { waitUntil: 'load' }); need(r && r.status() === 200, `홈이 ${r && r.status()}`);
    const doors = await page.evaluate(() => [...document.querySelectorAll('main a[href], header nav a[href]')].map((a) => ({ href: a.href, name: ((a.querySelector('h2, b') || a).textContent || '').trim().split(' — ')[0] })));
    need(doors.length >= 8, `홈의 문이 ${doors.length}개뿐`);
    await sleep(800); return { doors, errs: page.errs.slice(), outside: page.outside.slice(), info: `문 ${doors.length}개` };
  } finally { await page.bye(); }
}
const door = (d) => async (page) => {
  const r = await page.goto(d.href, { waitUntil: 'load' }); need(r && r.status() === 200, `${d.href.replace(base, '')} 가 ${r ? r.status() : '안 열림'}`);
  await sleep(2500); const body = await page.evaluate(() => document.body && document.body.children.length); need(body > 0, '빈 화면');
  need(!page.errs.length, `오류 ${new Set(page.errs).size}개: ` + [...new Set(page.errs)].sort().slice(0, 3).join(' | '));      // 문은 「열린다 + 오류 없음」이 한 가지다
  return (await page.title()).slice(0, 40);
};

// ── 차례를 짠다
const results = [];
const line = (r) => console.log(r.ok ? `통과 ${r.name}${r.info ? '  (' + r.info + ')' : ''}` : `실패 ${r.name} — ${r.why}`);
async function runCheck(c) {
  const t0 = Date.now(), r = { name: c.name, ok: false, why: '', info: '', sec: 0, errs: [], outside: [] };
  let page = null;
  try {
    if (c.raw) { const x = await c.raw(); if (x.fail) throw new Error(x.fail); r.info = x.info || ''; r.errs = x.errs || []; r.outside = x.outside || []; }
    else { page = await (c.open ? c.open() : openPage(c.size || {})); r.info = (await Promise.race([c.run(page), sleep((c.max || MAX + 60) * 1000).then(() => { throw new Error(`${c.max || MAX + 60}초 안에 안 끝남`); })])) || ''; }
    r.ok = true;
  } catch (e) { { const m = String(e && e.message || e).split('\n'), w = m.find((l) => /waiting for/.test(l)); r.why = (m[0] + (w ? ' · ' + w.trim() : '')).replace(/\x1b\[\d+m/g, '').slice(0, 400); } if (page) await shot(page, '실패_' + c.name); }
  if (page) { r.errs = [...new Set(page.errs)].sort(); r.outside = [...new Set(page.outside)].sort(); await page.bye(); }
  r.sec = Math.round((Date.now() - t0) / 1000); results.push(r); line(r); return r;
}
const only = (name) => !A.only || name.includes(A.only);
const T0 = Date.now();
console.log(`되던 것 검사 · ${base} · 3D 창 ${W}×${H} · 그리는 수준 ${QL} · 같이 도는 수 ${PAR}`);
// 1) 가벼운 것: 하나씩
let doors = [];
if (only('홈')) { const r = await runCheck({ name: '홈', raw: async () => { const x = await homeDoors(); doors = x.doors; return x; } }); if (!r.ok) doors = []; }
const light = [
  ...doors.map((d) => ({ name: `홈 문 「${d.name}」`, run: door(d), size: { w: 1366, h: 768 }, max: 180 })),
  { name: '길잡이 말 판', open: goOpen, run: goBoard, max: 120 }, { name: '길잡이 스무 장 소리', open: goOpen, run: goTwenty, max: 180 },
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ name: `길잡이 g${n}`, raw: goTool(n) })),
  { name: '학습 한 판', run: learn, size: { w: 1024, h: 640 }, max: 660 },
].filter((c) => only(c.name));
for (const c of light) await runCheck(c);
// 편의점의 맞추기 한 장(골라 사기 관문 2): 「살 것 정하기」에서 물건 · 손님 · 누르기를 바꿔 「이대로 시작」으로 끝까지. 「이 기기에 간직하기」를 누르지 않았으니 기기에 적힌 것이 없어야 한다
async function storeFromSet(page) {
  await page.goto(`${SP}scenes/store/set/?q=${QL}`, { waitUntil: 'domcontentloaded' });
  await tapWait(page, '#it-cup_mild', '맞추기 한 장의 물건 그림이 안 눌림', 30); await sleep(300);
  need((await page.textContent('#nowsay')) === '순한 라면을 사러 가요', '물건을 눌러도 「오늘 살 것」이 안 바뀜');
  await tapWait(page, '#guests button[data-v="0"]', '손님 「없음」이 안 눌림', 10);
  await tapWait(page, '#fold', '「더 맞추기」가 안 눌림', 10); await sleep(300); await tapWait(page, '#extra button[data-sw="press"][data-v="one"]', '「쉬운 누르기」가 안 눌림', 10);
  need(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('kedu-sp:sets')).length === 0), '간직하기를 누르지 않았는데 기기에 적힌 것이 있음');
  await page.mouse.click(4, 4); await sleep(300); await tapWait(page, '#go', '「이대로 시작」이 안 눌림', 10);
  await page.waitForURL(/\/scenes\/store\/\?.*list=cup_mild/, { timeout: 60000 }).catch(() => need(false, '「이대로 시작」을 눌러도 편의점으로 가지 않음'));
  need(/guests=0/.test(page.url()) && /ease=one/.test(page.url()) && /mode=child/.test(page.url()), '맞춘 값이 주소에 없음: ' + page.url().replace(base, ''));
  return '맞추기 → ' + await storeDrive(page, { intro: false, want: '순한 라면' });
}
// 물건 직접 넣기(골라 사기 관문 7): 맞추기 한 장에서 사진으로 물건을 넣고(이 자리에서 그린 그림 파일 — 사람 사진이 아니다) 「이대로 시작」으로 끝까지 산다. 끝 화면의 작은 문으로 「진짜 가게로」 한 장 → 그림 목록까지 가 보고, 돌아와 지운다.
// 그동안 오간 요청을 모두 적어, 같은 곳에서 가져오기(GET)만 있었는지 본다(사진은 기기 밖으로 나가지 않는다)
async function storeOwn(page) {
  const net = []; page.on('request', (r) => { const u = r.url(); if (!(r.method() === 'GET' && (u.startsWith(new URL(base).origin + '/') || u.startsWith('blob:') || u.startsWith('data:')))) net.push(r.method() + ' ' + u.slice(0, 100)); });
  await page.goto(`${SP}scenes/store/set/?q=${QL}`, { waitUntil: 'domcontentloaded' });
  await tapWait(page, '#ownadd', '맞추기 한 장의 「사진으로 넣기」가 안 눌림', 30); await sleep(300);
  const png = await page.evaluate(() => { const c = Object.assign(document.createElement('canvas'), { width: 600, height: 800 }), g = c.getContext('2d'); g.fillStyle = '#f2e6cf'; g.fillRect(0, 0, 600, 800); g.fillStyle = '#e8891c'; g.fillRect(170, 150, 260, 500); g.fillStyle = '#fff'; g.beginPath(); g.arc(300, 330, 80, 0, 7); g.fill(); return c.toDataURL('image/png').split(',')[1]; });
  await page.setInputFiles('#ownfile', { name: 'thing.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }); await page.fill('#ownname', '귤 젤리'); await tapWait(page, '#ownshape button[data-v="bag"]', '모양 「봉지」가 안 눌림', 10); await tapWait(page, '#ownok', '「넣기」가 안 눌림', 10);
  await page.waitForSelector('.mine .it', { timeout: 30000 }).catch(() => need(false, '넣었는데 「내가 넣은 것」에 안 나옴'));
  need((await page.textContent('#nowsay')) === '귤 젤리를 사러 가요', '넣은 것이 「오늘 살 것」이 되지 않음');
  need(await page.evaluate(() => Object.keys(localStorage).every((k) => !/item|own/.test(k))), '사진 말고 다른 곳(localStorage)에 넣은 것이 적힘');
  await page.reload({ waitUntil: 'domcontentloaded' }); await page.waitForSelector('.mine .it', { timeout: 30000 }).catch(() => need(false, '다시 열었더니 넣은 것이 없음'));
  const id = await page.evaluate(() => document.querySelector('.mine .it').dataset.id); await tapWait(page, `.mine .it[data-id="${id}"]`, '넣은 것이 안 눌림', 10);
  await tapWait(page, '#fold', '「누르기 · 글씨 맞추기」가 안 눌림', 10); await sleep(300); await tapWait(page, '#extra button[data-sw="press"][data-v="one"]', '「쉬운 누르기」가 안 눌림', 10); await page.mouse.click(4, 4); await sleep(300);
  await tapWait(page, '#go', '「이대로 시작」이 안 눌림', 10);
  await page.waitForURL(new RegExp('/scenes/store/\\?.*list=' + id), { timeout: 60000 }).catch(() => need(false, '「이대로 시작」을 눌러도 넣은 것으로 편의점이 열리지 않음'));
  const run = await storeDrive(page, { intro: false, want: '귤 젤리' });
  need(/귤 젤리/.test(await page.textContent('#end .fin')), '끝 화면의 글에 넣은 것의 이름이 없음'); need(/진짜 가게는 화면과 다릅니다/.test(await page.textContent('#end')), '끝 화면에 「진짜 가게는 화면과 다릅니다」가 없음');
  await tapWait(page, '#end [data-a="real"]', '끝 화면의 「진짜 가게로」가 안 눌림', 30); await page.waitForURL(/\/scenes\/store\/real\//, { timeout: 60000 }).catch(() => need(false, '「진짜 가게로」를 눌러도 그 장으로 가지 않음'));
  await page.waitForSelector('body[data-ready]'); need(/귤 젤리/.test(await page.textContent('#b-list')), '「진짜 가게로」 한 장에 넣은 것이 없음');
  await tapWait(page, '#b-print', '「그림 목록 뽑기」가 안 눌림', 10); await page.waitForURL(/\/scenes\/store\/list\//, { timeout: 60000 }).catch(() => need(false, '그림 목록으로 가지 않음')); await page.waitForSelector('body[data-ready]');
  need(/귤 젤리 어디 있어요\?/.test(await page.textContent('#rows')), '그림 목록에 넣은 것과 물어보기 한 마디가 없음');
  need(await page.evaluate(() => { const im = document.querySelector('#rows img'); return !!im && im.src.startsWith('blob:') && im.naturalWidth > 0; }), '그림 목록의 그림이 기기 안의 사진이 아님');
  await page.goto(`${SP}scenes/store/set/?q=${QL}&list=${id}`, { waitUntil: 'domcontentloaded' }); await tapWait(page, `.mine .del[data-del="${id}"]`, '「지우기」가 안 눌림', 30); await sleep(300); await tapWait(page, `.mine .del[data-del="${id}"]`, '「정말 지우기」가 안 눌림', 10); await sleep(800);
  need(await page.locator('.mine').count() === 0, '지웠는데 「내가 넣은 것」에 남아 있음'); need((await page.textContent('#nowname')) === '우유', '지운 것이 「오늘 살 것」에 남아 있음');
  need(await page.evaluate(() => new Promise((res) => { const r = indexedDB.open('kedu-sp-items'); r.onsuccess = () => { const db = r.result; if (!db.objectStoreNames.contains('items')) return res(true); const c = db.transaction('items').objectStore('items').count(); c.onsuccess = () => res(c.result === 0); c.onerror = () => res(false); }; r.onerror = () => res(false); })), '지웠는데 기기에 사진이 남아 있음');
  need(!net.length, '같은 곳에서 가져오기 말고 다른 요청이 있었음: ' + net.slice(0, 3).join(' | '));
  return '넣기 → ' + run + ' → 진짜 가게로 → 그림 목록 → 지움 · 밖으로 나간 요청 0';
}
// 맞추기 한 장에서 묶음 「심부름 셋」(골라 사기 관문 4): 누르기 한 번으로 목록 셋이 차려지고, 하나를 빼고 다시 넣어도 셋이 된다. 쉬운 누르기로 바꿔 끝까지
async function storeListFromSet(page) {
  await page.goto(`${SP}scenes/store/set/?q=${QL}`, { waitUntil: 'domcontentloaded' });
  await tapWait(page, '#bundles button[data-k="three"]', '묶음 「심부름 셋」이 안 눌림', 30); await sleep(300);
  need((await page.textContent('#nowname')) === '우유 · 새우 과자 · 부드러운 휴지', '「심부름 셋」을 눌러도 「오늘 살 것」이 셋이 되지 않음: ' + await page.textContent('#nowname'));
  await tapWait(page, '[data-out="1"]', '목록 칸의 「빼기」가 안 눌림', 10); await sleep(200); need((await page.textContent('#nowname')) === '우유 · 부드러운 휴지', '「빼기」를 눌러도 목록에서 빠지지 않음');
  await tapWait(page, '#add', '「더 넣기」가 안 눌림', 10); await tapWait(page, '#it-cup_udon', '물건 그림이 안 눌림', 10); await sleep(200);
  need((await page.textContent('#nowname')) === '우유 · 부드러운 휴지 · 튀김 우동', '「더 넣기」 뒤에 누른 물건이 목록에 들어가지 않음: ' + await page.textContent('#nowname'));
  need(await page.locator('#add').count() === 0, '셋이 찼는데 「더 넣기」가 남아 있음');
  await tapWait(page, '#fold', '「더 맞추기」가 안 눌림', 10); await sleep(300); await tapWait(page, '#extra button[data-sw="press"][data-v="one"]', '「쉬운 누르기」가 안 눌림', 10);
  await page.mouse.click(4, 4); await sleep(300); await tapWait(page, '#go', '「이대로 시작」이 안 눌림', 10);
  await page.waitForURL(/\/scenes\/store\/\?.*list=milk_white(%2C|,)tissue(%2C|,)cup_udon/, { timeout: 60000 }).catch(() => need(false, '「이대로 시작」을 눌러도 목록 셋으로 열리지 않음: ' + page.url().replace(base, '')));
  return '맞추기(셋) → ' + await storeDrive(page, { intro: false, many: 3 });
}
// 소개 판의 묶음 그림: 누르기 한 번으로 그 묶음이 시작된다
async function storeFromBundle(page) {
  await page.goto(`${SP}scenes/store/?q=${QL}`, { waitUntil: 'domcontentloaded' });
  await liveWait(page, () => document.body.classList.contains('on') && document.getElementById('veil').classList.contains('off'));
  need(await page.locator('#intro .set').count() === 4, '소개 판의 묶음 그림이 넷이 아님');
  await tapWait(page, '#intro .set[data-k="milk1"]', '소개 판의 묶음 그림이 안 눌림', 30);
  await page.waitForURL(/\/scenes\/store\/\?.*list=milk_white/, { timeout: 60000 }).catch(() => need(false, '묶음 그림을 눌러도 그 묶음으로 열리지 않음'));
  need(/ease=one/.test(page.url()) && /mode=child/.test(page.url()), '묶음의 값이 주소에 없음: ' + page.url().replace(base, ''));
  return '묶음 「우유 하나」 → ' + await storeDrive(page, { intro: false, want: '우유' });
}
// 2) 3D 화면: PAR 개씩 같이
const heavy = [      // 오래 걸리는 것부터(같이 도는 자리가 고르게 차도록)
  { name: '몸과 조절 따라 해요', run: (p) => move(p, 'copy', ...MOVE.copy) }, { name: '몸과 조절 멈춰요', run: (p) => move(p, 'stop', ...MOVE.stop) },
  { name: '장면 병원', run: (p) => clinicBus(p, 'clinic') }, { name: '장면 버스', run: (p) => clinicBus(p, 'bus') }, { name: '버스 맞추기에서', run: busFromSet }, { name: '장면 미용실', run: haircut },
  { name: '장면 횡단보도', run: crossing }, { name: '장면 텃밭', run: garden }, { name: '장면 편의점', run: (p) => store(p) },
  // 편의점의 「되던 것」 다섯(골라 사기 설계 15장): 옛 주소 셋 · 수준 층 3 · 일과표 · 선생님 「오늘 할 것」 · 가정 「같이 하기」
  { name: '편의점 옛 주소 우유', run: (p) => store(p, '&item=milk', { want: '우유' }) }, { name: '편의점 옛 주소 물', run: (p) => store(p, '&item=water', { want: '맑은 물' }) }, { name: '편의점 옛 주소 과자', run: (p) => store(p, '&item=snack', { want: '초코 쿠키' }) },
  { name: '편의점 수준 층 3', run: (p) => store(p, '&level=3') }, { name: '편의점 일과표에서', run: storeFromSchedule }, { name: '편의점 선생님에게서', run: storeFromTeacher }, { name: '편의점 가정에서', run: storeFromFamily },
  { name: '편의점 맞추기에서', run: storeFromSet }, { name: '편의점 묶음에서', run: storeFromBundle },
  // 아이가 고르기(골라 사기 관문 3): 시작의 고르기 판 · 가게 안 갈래째. 쉬운 누르기에서 밝던 그림이 골라지고, 그것으로 끝까지 간다
  // 장보기 목록(골라 사기 관문 4): 셋을 바구니에 담아 계산대까지 · 둘을 아이가 골라서(시작의 판 + 가게 안 갈래) · 맞추기 한 장의 「심부름 셋」에서
  { name: '편의점 목록 셋', run: (p) => store(p, '&list=milk_white,bag_shrimp,tissue', { many: 3 }) }, { name: '편의점 목록 골라서 둘', run: (p) => store(p, '&list=milk_white,g:drink&pick=child', { pick: true, many: 2 }) }, { name: '편의점 맞추기에서 셋', run: storeListFromSet },
  // 돈 내기(골라 사기 관문 5): 넉넉히 내기(천 원을 한 장씩) · 카드와 돈 가운데 아이가 고르고 봉투도 고르기 · 그냥 내기와 값 보이기. 쉬운 누르기로 끝까지
  { name: '편의점 돈 넉넉히 내기', run: (p) => store(p, '&list=bag_shrimp&pay=cash2') }, { name: '편의점 내는 것 고르기 봉투', run: (p) => store(p, '&list=milk_white,bag_shrimp&pay=ask2&bag=1', { many: 2 }) }, { name: '편의점 돈 그냥 내기', run: (p) => store(p, '&list=cup_mild&pay=cash&price=1') },
  // 뜻밖의 일(골라 사기 관문 6): 다 팔린 것을 묻고 다른 것을 골라 끝까지(고른 것이 끝 화면의 글에 있어야 한다) · 줄이 긴 날 끝까지
  { name: '편의점 다음 단추로 끝까지', run: (p) => nextOnly(p, 'store', '&list=bag_shrimp') }, { name: '버스 다음 단추로 끝까지', run: (p) => nextOnly(p, 'bus', '&ease=find') },
  { name: '편의점 내가 넣은 것', run: storeOwn },
  { name: '편의점 다 팔렸어요', run: (p) => store(p, '&list=bag_shrimp&odd=sold', { pick: true }) }, { name: '편의점 줄이 길어요', run: (p) => store(p, '&list=milk_white&odd=line') },
  { name: '편의점 아이가 고르기', run: (p) => store(p, '&list=milk_white&pick=child', { pick: true }) }, { name: '편의점 갈래째 고르기', run: (p) => store(p, '&list=g:drink', { pick: true }) },
  { name: '몸과 조절 천천히', run: (p) => move(p, 'slow', ...MOVE.slow) }, { name: '몸과 조절 가리켜요', run: (p) => move(p, 'point', ...MOVE.point) },
].filter((c) => only(c.name));
{ let i = 0; await Promise.all(Array.from({ length: Math.min(PAR, heavy.length) }, async () => { while (i < heavy.length) await runCheck(heavy[i++]); })); }
// 3) 콘솔 오류 0: 위에서 연 모든 화면에서 모은 것
if (results.length) {
  const bad = results.filter((r) => r.errs.length);
  const r = { name: '콘솔 오류 0', ok: !bad.length, why: bad.map((b) => `[${b.name}] ${b.errs.length}개: ${b.errs.slice(0, 3).join(' | ')}`).join(' ‖ ').slice(0, 900), info: `화면 ${results.length}곳`, sec: 0, errs: [], outside: [] };
  results.push(r); line(r);
}
const outside = [...new Set(results.flatMap((r) => r.outside.map((o) => `[${r.name}] ${o}`)))];
if (outside.length) console.log(`  바깥 주소를 못 받은 것 ${outside.length}(이 컴퓨터의 망이 막았을 수 있다. 실패로 세지 않는다):\n   ` + outside.slice(0, 12).join('\n   '));
const pass = results.filter((r) => r.ok).length, total = results.length, took = Math.round((Date.now() - T0) / 1000);
await mkdir(path.dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify({ base, at: new Date().toISOString(), took_sec: took, view: `${W}x${H}`, q: QL, par: PAR, pass, total, failed: results.filter((r) => !r.ok).map((r) => r.name), outside, checks: results }, null, 1));
console.log(`  (${took}초 · 결과 ${OUT})`);
console.log(`되던 것 검사: ${pass}/${total}`);
process.exit(pass === total && total > 0 ? 0 : 1);
