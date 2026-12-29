/* 모둠 놀이판 판의 흐름 — 자리 잡기 → 보여 주기 → 셋 둘 하나 → 한 판 → 끝 → 한 판 더(설계 12장). 수치는 ROUND 상수.
 * 놀이는 규칙과 장면만 맡고, 이 파일이 흐름과 그 화면(자리 잡는 손 · 학기 단추 · 큰 숫자 · 끝 카드 · 멈춘 화면)을 그린다.
 *   const round = createRound({ seats, sound, feel, names: ['왼쪽 편', '오른쪽 편'], demo: async hand => {…}, begin: info => {…}, other: '/kple/pad/' });
 *   stage.frame(dt => round.tick(dt));  round.start();            // 자리 잡기부터
 *   round.over({ winner: 0 | 1, slowest: ['7 + 5 = 12', null] });  // 놀이가 한 판이 끝났을 때 부른다
 *   begin(info) 의 info = { no(몇째 판), terms: [왼쪽 학기, 오른쪽 학기], solo: null | 'easy' | 'normal'(오른편을 스스로 두는 손이), auto: 0 | 1 | 2 }
 * 세 판 두 번 먼저(별 둘). 「한 판 더」는 둘 다 눌러야 시작. 한쪽만 자리 잡고 5초 → 「혼자 연습」. 손을 다 떼고 20초 → 멈춘 화면.
 * 주소: ?auto=2 양쪽 다 스스로 두는 손(시험) · ?solo=easy|normal 오른편만 · ?l=1-1&r=1-2 학기 · ?speed=8 빨리 돌리기(시험)
 *       ?idle=3 멈춘 화면이 뜨기까지의 초(시험) · ?nodemo 보여 주기 건너뛰기(시험)
 * 자리 잡는 방법을 바꿀 수 있다(카메라판): opt.seat = { mount(), unmount(), level(dt) → [0~1, 0~1], again() → [참, 참] } */
import { TERMS, termsOf, labelOf } from './content.js';
import { handSvg } from './woodtag.js';
export const ROUND = { HOLD: .9, DRAIN: 1.6, SOLO_AFTER: 5, COUNT: .7, PAUSE_AFTER: 20, AGAIN_AFTER: 1.5, WINS: 2 };
const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
export function createRound(opt){
  const Q = new URLSearchParams(location.search), names = opt.names || ['왼쪽 편', '오른쪽 편'], flagCol = ['var(--left)', 'var(--right)'];
  const S = { phase: 'load', no: 0, stars: [0, 0], terms: termsOf(), solo: ['easy', 'normal'].includes(Q.get('solo')) ? Q.get('solo') : null, auto: Math.max(0, Math.min(2, +Q.get('auto') || 0)), hold: [0, 0], full: [false, false], again: [false, false], t: 0, wait: 0, lone: 0, paused: false, matchOver: false, matches: 0, rounds: 0, log: [], marks: {}, demoDone: Q.has('nodemo'), lastTouch: performance.now() };
  if (S.solo && S.auto < 1) S.auto = 1; if (S.auto === 1 && !S.solo) S.solo = 'normal';
  const ov = el('div', 'pad-ov'); document.body.appendChild(ov); let ui = {}, padHeld = [new Set(), new Set()];
  const hand = el('div', 'pad-demo', handSvg('point')); document.body.appendChild(hand);
  const handApi = { el: hand, show(x, y){ hand.style.transition = 'opacity .25s'; hand.style.left = x + 'px'; hand.style.top = y + 'px'; hand.classList.add('on'); }, async to(x, y, ms = 600){ hand.style.transition = `opacity .25s,left ${ms}ms ease-in-out,top ${ms}ms ease-in-out`; hand.style.left = x + 'px'; hand.style.top = y + 'px'; await opt.sleep(ms); }, hide(){ hand.classList.remove('on'); } };
  const clear = () => { ov.innerHTML = ''; ui = {}; };
  const stars = () => { for (let s = 0; s < 2; s++) document.querySelectorAll(`.pad-half[data-side="${s}"] .pad-star`).forEach((e, i) => e.classList.toggle('on', i < S.stars[s])); };
  const say = n => { if (opt.sound) opt.sound.play(n); };
  const human = s => !(S.auto === 2 || (S.auto === 1 && s === 1));

  // ── 자리 잡기
  function seatUI(){ clear(); S.phase = 'seat'; S.hold = [0, 0]; S.full = [false, false]; S.lone = 0; padHeld = [new Set(), new Set()]; if (opt.onPhase) opt.onPhase('seat');
    for (let s = 0; s < 2; s++) { const terms = el('div', 'pad-terms'); terms.dataset.side = s; for (const t of TERMS) { const b = el('button', 'pad-btn' + (t.id === S.terms[s] ? ' on' : ''), t.label); b.dataset.term = t.id; b.onclick = () => { S.terms[s] = t.id; terms.querySelectorAll('.pad-btn').forEach(x => x.classList.toggle('on', x === b)); say('tick'); }; terms.appendChild(b); } ov.appendChild(terms);
      if (!opt.seat) { const seat = el('div', 'pad-seat', `<div class="pad-palm" data-tap><i class="ring"></i>${handSvg('open')}</div><div class="who">${names[s]}<br>손을 대요</div>`); seat.dataset.side = s; ov.appendChild(seat); ui['seat' + s] = seat;
        const palm = seat.querySelector('.pad-palm'); palm.addEventListener('pointerdown', e => { padHeld[s].add(e.pointerId); if (opt.feel) opt.feel.touch(palm, { stamp: e.timeStamp }); }); const off = e => { padHeld[s].delete(e.pointerId); if (!padHeld[s].size && opt.feel) opt.feel.untouch(palm); }; addEventListener('pointerup', off); addEventListener('pointercancel', off); } }
    if (opt.seat) opt.seat.mount(ov, names); if (S.solo) soloPick(S.solo); }
  function soloUI(){ if (ui.solo) return; const box = el('div', 'pad-solo', `<b>혼자 왔나요?</b><div><button class="pad-btn" data-l="easy">혼자 연습 · 쉬움</button><button class="pad-btn" data-l="normal">혼자 연습 · 보통</button></div>`); box.querySelectorAll('button').forEach(b => b.onclick = () => soloPick(b.dataset.l)); ov.appendChild(box); ui.solo = box; }
  function soloPick(level){ S.solo = level; if (S.auto < 1) S.auto = 1; if (ui.solo) { ui.solo.remove(); ui.solo = null; } }
  function seatTick(dt){ const lv = opt.seat ? opt.seat.level(dt) : null;
    for (let s = 0; s < 2; s++) { if (!human(s)) { S.hold[s] = 1; S.full[s] = true; } else if (lv) { S.hold[s] = lv[s]; S.full[s] = lv[s] >= 1; } else if (!S.full[s]) { S.hold[s] = Math.max(0, Math.min(1, S.hold[s] + (padHeld[s].size ? dt / ROUND.HOLD : -dt * ROUND.DRAIN))); if (S.hold[s] >= 1) { S.full[s] = true; say('count'); } }
      const seat = ui['seat' + s]; if (seat) { seat.querySelector('.ring').style.setProperty('--k', S.hold[s]); seat.classList.toggle('full', S.full[s]); if (!human(s)) seat.style.visibility = 'hidden'; } }
    if (S.full[0] && S.full[1]) { if (S.auto === 1) S.terms[1] = S.terms[0]; if (opt.seat) opt.seat.unmount(); return afterSeat(); }
    if (S.auto === 0 && (S.full[0] !== S.full[1])) { S.lone += dt; if (S.lone >= ROUND.SOLO_AFTER) soloUI(); } else if (S.auto === 0 && ui.solo && !S.full[0] && !S.full[1]) { ui.solo.remove(); ui.solo = null; S.lone = 0; } }
  async function afterSeat(){ clear(); if (!S.demoDone && opt.demo && S.auto < 2) { S.phase = 'demo'; if (opt.onPhase) opt.onPhase('demo'); S.demoDone = true; try { await opt.demo(handApi); } catch (_) {} handApi.hide(); } count(); }

  // ── 셋 둘 하나 → 한 판
  function count(){ clear(); S.phase = 'count'; S.wait = 0; S.n = 3; if (opt.onPhase) opt.onPhase('count'); showN(); }
  function showN(){ clear(); ov.appendChild(el('div', 'pad-count', String(S.n))); say('count'); }
  function countTick(dt){ S.wait += dt; if (S.wait < ROUND.COUNT) return; S.wait = 0; S.n--; if (S.n > 0) return showN(); clear(); say('go'); S.no++; S.rounds++; S.phase = 'play'; S.marks = { began: performance.now() }; S.lastTouch = performance.now(); if (opt.onPhase) opt.onPhase('play'); opt.begin({ no: S.no, terms: S.terms.slice(), solo: S.auto === 1 ? S.solo : null, auto: S.auto }); }

  // ── 끝
  function over({ winner, slowest = [null, null], how = '', len = null }){ if (S.phase !== 'play') return; S.phase = 'end'; S.wait = 0; S.winner = winner; S.slowest = slowest; S.stars[winner]++; S.matchOver = S.stars[winner] >= ROUND.WINS; S.again = [false, false]; S.marks.decided = performance.now(); S.log.push({ no: S.no, winner, how, len: len != null ? len : (S.marks.decided - S.marks.began) / 1000 }); stars(); if (opt.onPhase) opt.onPhase('end'); }
  function endUI(){ clear(); const w = S.winner, card = el('div', 'card', `<div class="win"><i class="pad-flag" style="--flag:${flagCol[w]}"></i><span>${names[w]}${S.matchOver ? '이 이겼어요!' : ' 한 판 승!'}</span></div><a class="pad-btn other" href="${opt.other || '/kple/pad/'}">다른 놀이</a>`); const end = el('div', 'pad-end'); end.dataset.win = w; end.appendChild(card); ov.appendChild(end);
    for (let s = 0; s < 2; s++) { const box = el('div', 'pad-again', S.slowest[s] ? `<div class="slow"><small>다시 볼 식</small><b>${S.slowest[s]}</b></div>` : ''); box.dataset.side = s; ov.appendChild(box); if (!human(s)) { S.again[s] = true; continue; } const b = el('button', 'pad-btn big go', '한 판 더'); b.onclick = () => { if (S.again[s]) return; S.again[s] = true; b.classList.add('on'); b.textContent = '좋아요!'; say('tick'); ov.classList.add('half');   /* 한쪽만 눌렀으면 아직 안 누른 단추가 들썩인다 */ }; b.addEventListener('pointerdown', b.onclick);   /* 둘이 동시에 눌러도 눌리게(click 은 손가락 둘이면 안 난다) */ box.appendChild(b); }
    S.marks.again = performance.now(); if (opt.seat && opt.seat.againMount) opt.seat.againMount(ov); S.shown = true; }
  function endTick(dt){ S.wait += dt; if (!S.shown && S.wait >= ROUND.AGAIN_AFTER) endUI(); if (!S.shown) return; if (opt.seat && opt.seat.again) { const a = opt.seat.again(dt); for (let s = 0; s < 2; s++) if (a[s]) S.again[s] = true; } if (S.auto === 2 && S.wait < ROUND.AGAIN_AFTER + .4) return;
    if (S.again[0] && S.again[1]) { S.shown = false; if (opt.seat && opt.seat.againUnmount) opt.seat.againUnmount(); if (S.matchOver) { S.stars = [0, 0]; S.no = 0; S.matches++; S.matchOver = false; stars(); if (opt.onMatch) opt.onMatch(S.matches); } count(); } }

  // ── 멈춘 화면
  addEventListener('pointerdown', () => { S.lastTouch = performance.now(); if (S.paused) resume(); }, true); addEventListener('pointermove', () => { S.lastTouch = performance.now(); }, true);
  function pause(){ if (S.paused) return; S.paused = true; if (opt.feel) opt.feel.setSpeed(0); ui.pause = el('div', 'pad-pause', `<div class="card">잠깐 멈췄어요<br>화면을 누르면 이어 가요</div>`); ov.appendChild(ui.pause); if (opt.pause) opt.pause(true); }
  function resume(){ if (!S.paused) return; S.paused = false; if (ui.pause) ui.pause.remove(); if (opt.feel) opt.feel.setSpeed(1); if (opt.pause) opt.pause(false); S.lastTouch = performance.now(); }
  function tick(dt){ S.t += dt; if (S.phase === 'seat') seatTick(dt); else if (S.phase === 'count') countTick(dt); else if (S.phase === 'end') endTick(dt);
    else if (S.phase === 'play' && S.auto < 2 && !S.paused && !(opt.seats && opt.seats.fingers.size) && !(opt.busy && opt.busy()) && performance.now() - S.lastTouch > (+Q.get('idle') || ROUND.PAUSE_AFTER) * 1000) pause(); }
  if (!opt.sleep) opt.sleep = ms => new Promise(r => setTimeout(r, ms));
  const api = { S, ROUND, tick, over, start: () => { stars(); seatUI(); }, hand: handApi, human, pause, resume, names };
  window.__pad = api; return api; }
