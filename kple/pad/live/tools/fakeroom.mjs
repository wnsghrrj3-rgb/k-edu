/* 가짜 방 — 화면 없는 시험(tests/live.test.mjs)과 초당 메시지 세기(tools/flow.mjs)가 같이 쓴다.
 * 진짜 파일을 그대로 돌린다: kple-core.js · kedu_config.js · pad-live.js · kple-live.js · targets.js. 가짜인 것은 둘뿐이다 —
 *   ① Supabase 라이브러리 자리(가짜 채널 버스 fakebus.js)  ② 시계(가짜 시계: 60초짜리 한 판을 눈 깜짝할 새에 돌린다. 기기마다 시계가 다르게도 할 수 있다)
 * 창 하나 = jsdom 하나(칠판 하나 + 태블릿 여럿). 창이 스크립트를 달라고 하면 이 저장소의 파일을 내준다(바깥으로 나가지 않는다). */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const { JSDOM, requestInterceptor, VirtualConsole } = require(path.join(ROOT, 'node_modules/jsdom'));
const ORIGIN = 'https://pad.test', CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
new Function(fs.readFileSync(path.join(ROOT, 'kple/pad/live/fakebus.js'), 'utf8'))();          // globalThis.PadFakeBus
const tickReal = () => new Promise(r => setImmediate(r));

/** 가짜 시계 */
export function makeClock(){ let t = 1.7e12, seq = 0; const q = new Map();
  const c = { get t(){ return t; }, later(f, ms){ const id = ++seq; q.set(id, { at: t + Math.max(0, +ms || 0), f, id }); return id; }, every(f, ms){ const id = ++seq; q.set(id, { at: t + ms, f, id, ms: Math.max(1, ms) }); return id; }, stop(id){ q.delete(id); },
    /** ms 만큼 흐른다(때가 된 것을 차례대로 부른다) */
    step(ms){ const end = t + ms; for (;;) { let n = null; for (const j of q.values()) if (j.at <= end && (!n || j.at < n.at || (j.at === n.at && j.id < n.id))) n = j; if (!n) break; t = Math.max(t, n.at); if (n.ms) n.at += n.ms; else q.delete(n.id); try { n.f(); } catch (e) { c.errors.push(e); } } t = end; }, errors: [] };
  return c; }

/** 방 하나. opt = { latency(ms) } */
export async function makeRoom(opt = {}){
  const clock = makeClock(), sends = [];
  const bus = globalThis.PadFakeBus.create({ latency: opt.latency ?? 20, timer: (f, ms) => clock.later(f, ms), onSend: (p, n, ch) => sends.push({ at: clock.t, kind: p.kind, t: p.t || p.ph || '', name: p.name || '', to: n, p }) });
  const wins = [];
  /** 창을 연다. html 안의 스크립트 주소는 저장소 파일로 내준다. skew = 이 기기의 시계가 얼마나 다른가(ms) */
  async function open(url, html, { skew = 0, uid = null } = {}){
    const reqs = [], logs = [], vc = new VirtualConsole(); for (const k of ['log', 'info', 'warn', 'error', 'jsdomError']) vc.on(k, (...a) => logs.push(k + ': ' + a.map(x => (x && x.stack) || String(x)).join(' ').slice(0, 400)));
    const dom = new JSDOM(html, { url: ORIGIN + url, runScripts: 'dangerously', pretendToBeVisual: false, virtualConsole: vc,
      resources: { interceptors: [requestInterceptor(request => { const u = request.url; reqs.push(u);
        if (u.startsWith(CDN)) return new Response('window.supabase = { createClient: function () { return window.__padBusClient; } };', { headers: { 'content-type': 'text/javascript' } });
        if (u.startsWith(ORIGIN + '/')) { const f = path.join(ROOT, decodeURIComponent(new URL(u).pathname)); if (f.startsWith(ROOT) && fs.existsSync(f) && fs.statSync(f).isFile()) return new Response(fs.readFileSync(f), { headers: { 'content-type': 'text/javascript' } }); }
        return new Response('', { status: 404 }); })] },
      beforeParse(w){ w.__padBusClient = bus.client(); w.setTimeout = (f, ms) => clock.later(f, ms); w.setInterval = (f, ms) => clock.every(f, ms); w.clearTimeout = w.clearInterval = id => clock.stop(id); w.Date.now = () => clock.t + skew;
        w.requestAnimationFrame = f => clock.later(() => f(clock.t), 16); if (uid) w.localStorage.setItem('kple_uid', uid); } });
    const win = { w: dom.window, dom, reqs, logs, channel: () => dom.window.__padBusClient.last, close(){ try { dom.window.close(); } catch (e) {} } }; wins.push(win);
    await settle(); return win; }
  /** 창들이 스크립트를 다 실을 때까지(진짜 시간으로 잠깐) 기다린다 — 가짜 시계는 흐르지 않는다 */
  async function settle(n = 12){ for (let i = 0; i < n; i++) await tickReal(); }
  /** 가짜 시간을 ms 만큼 흘린다 */
  async function run(ms, stepMs = 20){ let left = ms; while (left > 0) { const d = Math.min(stepMs, left); clock.step(d); left -= d; await tickReal(); } await settle(3); }
  /** 칠판: 진짜 코어 + 현황판 층을 싣고 방을 연다 */
  async function board(config, code = 'TEST'){ const events = [];
    const win = await open('/kple/pad/live/board.html', `<!doctype html><html><head><script src="${CDN}"></script><script src="/kedu_config.js"></script><script src="/kple/kple-core.js"></script><script src="/kple/pad/live/targets.js"></script><script src="/kple/pad/live/pad-live.js"></script></head><body></body></html>`);
    await settle(30); const w = win.w; if (!w.PadLive) throw new Error('칠판 창이 현황판 층을 못 실음: ' + win.logs.join(' | '));
    const view = { ready: () => events.push(['ready', clock.t]), phase: S => events.push(['phase', S.ph, clock.t]), change: () => {} };
    const ctx = w.PadLive.host({ ...config, view }, code); await run(100);
    return { ...win, ctx, live: ctx.live, S: ctx.live.S, code: ctx.roomCode, events }; }
  /** 태블릿: 놀이 화면 흉내(진짜 kple-live.js 한 줄 + 놀이의 세 줄). room=false 면 방 없이 연다 */
  async function tablet({ code = 'TEST', grp = 1, num = 1, room = true, skew = 0, uid = null, ready = true, path: p = '/kmotion/tangram/' } = {}){
    const url = p + (room ? `?room=${code}&grp=${grp}&num=${num}` : '');
    const html = `<!doctype html><html><head><title>놀이</title></head><body><div id="app"><button id="go">시작</button><b id="sc">0</b></div>
<script src="/kple/pad/live/kple-live.js"></script>
<script>window.game = { starts: 0, score: 0, over: false, start: function () { game.starts++; game.score = 0; game.over = false; document.getElementById('sc').textContent = '0'; },
  add: function (n) { game.score += n; document.getElementById('sc').textContent = game.score; window.KpleLive && KpleLive.report({ score: game.score }); },
  end: function () { game.over = true; window.KpleLive && KpleLive.done({ score: game.score }); } };
document.getElementById('go').onclick = game.start; ${ready ? 'window.KpleLive && KpleLive.ready(game.start);' : ''}</script></body></html>`;
    const win = await open(url, html, { skew, uid }); if (room) await settle(40);
    const w = win.w; return { ...win, game: w.game, get kl(){ return w.__kpleLive; }, get L(){ return w.__kpleLive && w.__kpleLive.tab.L; }, phase: () => w.__kpleLive ? w.__kpleLive.phase() : null, ov: () => w.document.getElementById('kl-ov'), band: () => w.document.getElementById('kl-band'), name: `${grp}모둠 ${num}번`, grp, num }; }
  return { clock, bus, sends, wins, open, settle, run, board, tablet, close(){ wins.forEach(x => x.close()); } }; }
