/* 반 전체 한 판 — 진짜 방 왕복 확인. 브라우저 넷(칠판 하나 + 태블릿 셋)을 띄워 처음부터 끝까지 눌러 본다:
 *   입장(QR 주소 → 모둠 → 번호 → 놀이 화면) → 모둠 점 → 시작 → 점수 → 늦은 입장 → 끊겼다 다시 붙기 → 끝 → 한 판 더 → 다른 놀이
 *
 *   node kple/pad/tools/live_real.mjs --base=https://www.keduclass.com      올라간 주소 · 진짜 Supabase 방(관문 5 가 보는 것)
 *   node kple/pad/tools/live_real.mjs --fake                                로컬 연습: 창 사이를 가짜 방(live/fakebus.js · BroadcastChannel)으로 잇는다. 진짜 방을 본 것이 아니다
 *   --game=tangram(기본) | numslot | magnet | balloon | all(넷 다 한 판씩 + 첫 놀이로 전체 흐름)      --len=24 한 판 길이(초)
 *
 * 칠판은 교사 문지기 뒤에 있다. 이 도구는 로그인하지 않고, 문지기가 승인된 교사에게 스스로 남기는 5분짜리 통과 표시를 시험 창에 넣어 지나간다(live/tools/local.mjs). 문지기는 고치지 않는다.
 * 방이 안 열리면(망이 막혔거나 아직 안 올라갔으면) 어디서 막혔는지 적고 끝 코드 2 로 끝난다 — 통과한 척하지 않는다. */
import { open, opt, flag, sleep, until } from './lib.mjs'; import { roomCtx, watch } from '../live/tools/local.mjs'; import { PLAYERS, scoreOf } from '../live/tools/players.mjs';
const FAKE = flag('fake'), LEN = +opt('len', 24), GAME = opt('game', 'tangram'), ALL = ['tangram', 'numslot', 'magnet', 'balloon'], CAM = { magnet: true, balloon: true };
const B = await open(), out = [], pages = []; let bad = 0;
const say = (name, pass, note = '') => { out.push({ name, pass, note }); if (!pass) bad++; console.log(`${pass ? '됨  ' : '안 됨'} · ${name}${note ? ' — ' + note : ''}`); };
const kl = pg => pg.evaluate(() => window.__kpleLive ? { phase: window.__kpleLive.phase(), score: window.__kpleLive.tab.L.score, r: window.__kpleLive.tab.L.r, ov: document.getElementById('kl-ov').textContent, band: document.getElementById('kl-band').textContent } : null).catch(() => null);
const board = pg => pg.evaluate(() => { const b = window.__padBoard, L = b.live; return L ? { screen: b.screen, ph: L.S.ph, r: L.S.r, code: b.ctx.roomCode, ready: b.ready, join: b.joinUrl, people: L.people().map(m => ({ name: m.name, g: m.g, score: m.score, done: m.done, gone: m.gone })), groups: L.groups().map(g => g.count), total: L.total(), left: L.left() } : { screen: b.screen, msg: document.getElementById('pickMsg').textContent }; });
let shared = null;
async function newPage(teacher) { const ctx = FAKE ? (shared = shared || await roomCtx(B.browser, { width: 1280, height: 800, teacher: true, fakeRoom: true })) : await roomCtx(B.browser, { width: 1280, height: 800, teacher, fakeRoom: false }); const w = await watch(ctx); pages.push(w); return w; }

/** 칠판을 열고 방을 연다 → { pg, log, code, join } 또는 null(막힘) */
async function openBoard(key) { const w = await newPage(true), pg = w.pg; pg.setViewportSize({ width: 1600, height: 900 }).catch(() => {});
  await pg.goto(`${B.base}/kple/pad/live/board.html?len=${LEN}`, { waitUntil: 'load', timeout: 45000 }).catch(e => { w.gotoErr = e.message; });
  const loaded = await until(pg, () => window.__padBoard && window.__padBoard.loaded, 30000);
  if (!loaded) { say('칠판이 열림', false, (w.gotoErr || '') + ' 콘솔: ' + w.log.errors.slice(0, 3).join(' | ') + ' · 못 받은 것: ' + w.log.failed.slice(0, 4).join(' | ')); return null; }
  const gate = await pg.evaluate(() => !!(document.getElementById('ktg-ov') || document.getElementById('kedu-lock'))); if (gate) { say('칠판이 열림', false, '문지기가 막음'); return null; }
  say('칠판이 열림', true, `그림 문 ${await pg.locator('.b-door').count()}개`);
  await pg.click(`.b-door[data-game="${key}"]`); await pg.click('#open');
  const ready = await until(pg, () => window.__padBoard.ready && window.__padBoard.ctx && window.__padBoard.ctx.roomCode, 20000);
  if (!ready) { const b = await board(pg); say('방이 열림(구독됨)', false, `화면 글 「${b.msg || ''}」 · 못 받은 것: ${[...new Set(w.log.failed)].slice(0, 5).join(' | ') || '없음'} · 콘솔: ${w.log.errors.slice(0, 3).join(' | ') || '없음'}`); return null; }
  const b = await board(pg); say('방이 열림(구독됨)', true, `방코드 ${b.code} · QR 주소 ${b.join.replace(B.base, '')}`); return { ...w, code: b.code, join: b.join }; }
/** 태블릿 하나가 QR 주소로 들어와 모둠 · 번호를 누르고 놀이 화면까지 간다 */
async function enter(Bd, key, grp, num, viaCode = false) { const w = await newPage(false), pg = w.pg; let taps = 0;
  if (viaCode) { await pg.goto(`${B.base}/kple/pad/live/${CAM[key] ? '?mouse=1' : ''}`, { waitUntil: 'load' }); await pg.fill('#code', Bd.code); await pg.click('.go'); taps++; }
  else await pg.goto(Bd.join.replace(/^https?:\/\/[^/]+/, B.base) + (CAM[key] ? '&mouse=1' : ''), { waitUntil: 'load' });
  await pg.click(`.pick[data-grp="${grp}"]`); taps++; await pg.click(`.pick[data-num="${num}"]`); taps++;
  const at = await until(pg, () => window.__kpleLive && window.__kpleLive.phase() !== 'load' && location.pathname, 25000);
  return { ...w, taps, at, grp, num, name: `${grp}모둠 ${num}번`, key }; }
const until2 = async (fn, ms = 8000) => { const t0 = Date.now(); for (;;) { const v = await fn().catch(() => null); if (v) return v; if (Date.now() - t0 > ms) return null; await sleep(120); } };

/** 한 놀이로 한 판. full = 늦은 입장 · 다시 붙기 · 한 판 더 · 다른 놀이까지 */
async function round(key, full) {
  console.log(`\n── ${key} ${full ? '(전체 흐름)' : '(한 판)'}`);
  const Bd = await openBoard(key); if (!Bd) return false;
  const A = await enter(Bd, key, 3, 2), Bt = full ? await enter(Bd, key, 1, 1, true) : null, tabs = [A, Bt].filter(Boolean);
  say('입장: QR 주소에서 놀이 화면까지', !!A.at && A.at.startsWith(`/kmotion/${key}/`) && A.taps <= 3, `누르기 ${A.taps}번 · 닿은 곳 ${A.at}`);
  if (Bt) say('입장: 방코드 네 글자만 넣고(놀이를 모르는 채)', !!Bt.at && Bt.at.startsWith(`/kmotion/${key}/`), `누르기 ${Bt.taps}번 · 닿은 곳 ${Bt.at}`);
  let k = await kl(A.pg); say('기다리는 겹침 화면', !!k && k.phase === 'wait' && /선생님이 시작하면 같이 시작해요/.test(k.ov), k ? `「${k.ov.slice(0, 40)}」` : '층이 안 붙음');
  let b = await until2(async () => { const x = await board(Bd.pg); return x.people.length === tabs.length && x; }); b = b || await board(Bd.pg);
  say('모둠: 칠판에 모둠마다 사람 점', b.people.length === tabs.length && b.people.some(m => m.name === '3모둠 2번' && m.g === 3), `칠판이 아는 사람 ${b.people.map(m => m.name).join(', ')} · 모둠별 ${b.groups.join('/')}`);
  await Bd.pg.click('#start'); const t0 = Date.now();
  const cnt = await until2(async () => { const x = await kl(A.pg); return x && x.phase === 'count' && x.ov; }, 4000);
  const run = await until2(async () => { const xs = await Promise.all(tabs.map(t => kl(t.pg))); return xs.every(x => x && x.phase === 'run'); }, 9000);
  say('시작: 셋 둘 하나 → 같이 시작', !!run, `태블릿에 뜬 수 「${cnt || '못 봄'}」 · 시작까지 ${((Date.now() - t0) / 1000).toFixed(1)}초`);
  await PLAYERS[key](A.pg, Math.min(9000, LEN * 400)); const mine = await scoreOf(A.pg, key);
  b = await until2(async () => { const x = await board(Bd.pg), m = x.people.find(p => p.name === A.name); return m && m.score === mine && mine > 0 && x; }, 5000) || await board(Bd.pg);
  const got = (b.people.find(p => p.name === A.name) || {}).score;
  say('점수: 태블릿의 점수가 칠판에', mine > 0 && got === mine, `놀이 화면 ${mine}점 · 칠판 ${got}점 · 우리 반 합계 ${b.total}`);
  if (full) {
    const C = await enter(Bd, key, 2, 4); tabs.push(C); k = await until2(async () => { const x = await kl(C.pg); return x && x.phase === 'run' && x; }, 6000);
    b = await board(Bd.pg); say('늦은 입장: 달리는 중에 들어와 곧바로 붙음', !!k && b.people.length === 3, `태블릿 단계 ${k ? k.phase : '?'} · 칠판 남은 시간 ${b.left.toFixed(1)}초 · 사람 ${b.people.length}`);
    await A.pg.reload({ waitUntil: 'load' }); k = await until2(async () => { const x = await kl(A.pg); return x && x.phase === 'run' && x; }, 15000); b = await board(Bd.pg); const m = b.people.find(p => p.name === A.name);
    say('끊겼다 다시 붙기: 화면을 새로 열어도 같은 사람 · 점수 남음', !!k && b.people.length === 3 && !!m && m.score >= mine && !b.people.some(p => /②/.test(p.name)), `사람 ${b.people.map(p => p.name).join(', ')} · ${A.name} ${m ? m.score : '?'}점(끊기기 전 ${mine}점)`);
  }
  const ended = await until(Bd.pg, () => window.__padBoard.screen === 'end', (LEN + 20) * 1000); const ks = await Promise.all(tabs.map(t => until2(async () => { const x = await kl(t.pg); return x && x.phase === 'end' && x; }, 6000)));
  const endTxt = await Bd.pg.evaluate(() => ({ order: [...document.querySelectorAll('#order .b-place')].map(e => e.textContent).join(' / '), sum: document.querySelector('#sum').textContent, five: [...document.querySelectorAll('#fiveList li')].map(e => e.textContent).join(' / ') }));
  say('끝: 칠판 끝 화면 + 태블릿 「칠판을 봐요」', !!ended && ks.every(x => x && /칠판을 봐요/.test(x.ov)), `들어온 차례 ${endTxt.order} · 합계 ${endTxt.sum} · 오늘의 다섯 ${endTxt.five || '없음'} · 태블릿 「${ks[0] ? ks[0].ov : '?'}」`);
  if (full) {
    await Bd.pg.click('#again'); let ws = await until2(async () => { const xs = await Promise.all(tabs.map(t => kl(t.pg))); return xs.every(x => x && x.phase === 'wait') && xs; }, 6000); b = await board(Bd.pg);
    await Bd.pg.click('#start'); const again = await until2(async () => { const xs = await Promise.all(tabs.map(t => kl(t.pg))); return xs.every(x => x && x.phase === 'run'); }, 9000); await sleep(600); await Bd.pg.click('#stop');
    const stopped = await until2(async () => { const xs = await Promise.all(tabs.map(t => kl(t.pg))); return xs.every(x => x && x.phase === 'end'); }, 6000);
    say('한 판 더: 방은 그대로 · 0점부터 · 다시 시작 · 「그만」', !!ws && b.code === Bd.code && b.r === 2 && b.total === 0 && !!again && !!stopped, `방코드 ${b.code} · 판 ${b.r} · 합계 ${b.total}`);
    const other = key === 'numslot' ? 'tangram' : 'numslot'; await until(Bd.pg, () => window.__padBoard.screen === 'end', 8000); await Bd.pg.click('#other2'); await Bd.pg.click(`.b-door[data-game="${other}"]`); await Bd.pg.click('#open');
    const moved = await until2(async () => { const xs = await Promise.all(tabs.map(t => t.pg.evaluate(() => location.pathname + '|' + (window.__kpleLive ? window.__kpleLive.phase() : '')).catch(() => ''))); return xs.every(x => x === `/kmotion/${other}/|wait`) && xs; }, 20000); b = await board(Bd.pg);
    say('다른 놀이: 태블릿이 그 놀이 화면으로 넘어가 기다림', !!moved && b.people.length === 3, `태블릿 ${moved ? moved.length : 0}대가 /kmotion/${other}/ · 칠판 사람 ${b.people.length}`);
  }
  return true;
}
const games = GAME === 'all' ? ALL : [GAME]; let opened = true;
for (let i = 0; i < games.length && opened; i++) opened = await round(games[i], i === 0);
const errs = pages.flatMap(p => p.log.errors).filter(e => !/favicon\.ico/.test(e)), failed = [...new Set(pages.flatMap(p => p.log.failed))];
console.log(`\n${FAKE ? '로컬 연습(창 사이 가짜 방 — 진짜 방이 아님)' : '진짜 방'} · 주소 ${B.base} · 놀이 ${games.join(', ')} · 한 판 ${LEN}초`);
console.log(`확인 ${out.length}개 가운데 됨 ${out.length - bad} · 안 됨 ${bad} · 콘솔 오류(favicon 404 빼고) ${errs.length}${errs.length ? ' — ' + [...new Set(errs)].slice(0, 5).join(' | ') : ''} · 못 받은 요청 ${failed.length}${failed.length ? ' — ' + failed.slice(0, 6).join(' | ') : ''}`);
if (!opened) console.log('못 함 — 방을 열지 못해 그 뒤를 보지 못했다(위의 「안 됨」 줄이 막힌 자리).');
await B.close(); process.exit(!opened ? 2 : bad ? 1 : 0);
