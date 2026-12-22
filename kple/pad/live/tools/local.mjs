/* 반 전체 한 판 — 로컬에서 진짜 화면을 열어 볼 때 같이 쓰는 것(live/tools 의 도구 셋이 쓴다).
 * 이 환경에서는 Supabase 라이브러리 주소(cdn.jsdelivr.net)와 Supabase 가 막혀 있다. 그래서 그 주소로 가는 요청만 가로채 「창 사이를 잇는 가짜 방」(live/fakebus.js)을 내준다 —
 * 화면 · 코어 · 현황판 층은 진짜 그대로 돌고, 창과 창 사이만 BroadcastChannel 로 이어진다. 진짜 방을 본 것이 아니다(그것은 tools/live_real.mjs).
 * 문지기: 칠판은 교사 문지기(kedu_teacher_gate.js) 뒤에 있다. 문지기를 고치지 않고, 문지기가 「승인된 교사」에게 스스로 남기는 5분짜리 통과 표시(sessionStorage kedu_tgate_v1)를
 * 시험 창에 미리 넣어 지나간다(teacher: true 일 때만).
 * 등급 문지기(kedu_gate.js — /kple/ 는 학급 등급)도 같다: 그 문지기가 교사를 판별한 뒤 남기는 5분짜리 기록(sessionStorage kedu_gate_t_v1)을 넣는다. 표시가 없으면 문지기가 막는 것도 그대로 볼 수 있다. */
import fs from 'node:fs'; import path from 'node:path'; import { ROOT } from '../../tools/lib.mjs';
const BUS = fs.readFileSync(path.join(ROOT, 'kple/pad/live/fakebus.js'), 'utf8');
export const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
/** 창 묶음 하나(같은 묶음의 창끼리 한 방에 붙는다). opt = { width, height, teacher, touch, fakeRoom } */
export async function roomCtx(browser, { width = 1280, height = 800, teacher = false, touch = false, fakeRoom = true, dsf = 1 } = {}){
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dsf, locale: 'ko-KR', hasTouch: touch, permissions: ['camera'] });
  if (fakeRoom) await ctx.route(u => String(u).startsWith('https://cdn.jsdelivr.net/npm/@supabase/'), r => r.fulfill({ contentType: 'text/javascript', body: BUS + '\n;PadFakeBus.installAcrossWindows();' }));
  if (teacher) await ctx.addInitScript(() => { try { sessionStorage.setItem('kedu_tgate_v1', JSON.stringify({ ok: true, at: Date.now() })); sessionStorage.setItem('kedu_gate_t_v1', JSON.stringify({ t: { tier: 'account', teacher: { id: 'test', approval: 'approved', approved: true } }, at: Date.now() })); } catch (e) {} });
  return ctx; }
/** 쪽 하나 + 콘솔 오류 · 요청 기록 */
export async function watch(ctx){ const pg = await ctx.newPage(), log = { errors: [], requests: [], failed: [] };
  pg.on('console', m => { if (m.type() === 'error') log.errors.push((m.text() + ' @' + ((m.location() || {}).url || '')).slice(0, 300)); }); pg.on('pageerror', e => log.errors.push('쪽 오류: ' + String(e.message).slice(0, 240)));
  pg.on('request', q => log.requests.push(q.url())); pg.on('requestfailed', q => log.failed.push(q.url().slice(0, 160))); pg.on('response', r => { if (r.status() >= 400) log.failed.push(r.status() + ' ' + r.url().slice(0, 160)); });
  return { pg, log }; }
