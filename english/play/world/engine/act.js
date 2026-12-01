/* 공통 엔진 · 활동 껍데기 — 새 구역 넷(기차 · 탐정 · 음악 · 운동장)의 활동 하나가 한 페이지다. 그 페이지들이 똑같이 하는 일을 여기 모은다:
 * 무대 · 고고 · 영어 한마디 · 기록 · 첫 손길(engine/first.js) · 세상이 먼저 일을 내는 부탁(engine/ask.js 의 createCue) · 손가락 · 가장자리 단추 · 자동 확인.
 * 놀이(zones/<구역>/<구역>.js)는 `const C = await createAct('T1', { 구도 · 빛 … })` 로 이것들을 받고, 제 놀이를 `C.start(play)` 에 넘긴다.
 * 낱말 · 부탁 · 수치는 자료(data/zones.js ← 핸드오프 zones_v1.js)에서만 온다: C.A(그 활동) · C.T(수치) · C.shout('go', 자리) · C.name('duck', 자리).
 *   — 그 활동의 says 에 없는 낱말을 내면 errors 에 적힌다(자동 확인이 잡는다).
 * 첫 손길 규칙 · 부탁의 문턱(한 일 넷 · 두 번 들은 낱말)은 연구소 자료(data/lab.js 의 firstTouch · ask)를 그대로 쓴다.
 * play = { first:{ show(n), ready(), ring(), r() }(engine/first.js 가 읽는다), step(dt), after(dt)(고고가 움직인 뒤 — 모자처럼 뼈에 붙는 것),
 *          onDown(e) · onMove(e) · onUp(e), spots:{ 이름: () => Vector3 }(확인용 press:이름 이 누를 곳), auto:{ 명령 }, summary() }
 * 묶음 8-0 에서 더한 것(학습설계 v1): C.round(지금 판 1 · 2) · C.R2(자료의 2판 — 1판이면 null) · C.ladder(낱말 사다리) · 쉴 때 조르는 부탁 C.req.
 *   play 가 내놓으면 쓰는 것: askSt = { read(이름) → 지금 값, at(물건, out), mime(낱말, 켬?), self(부탁), begin(부탁), done(부탁, 'independent' | 'assisted') } ·
 *     asks2 = [{ say:자료 R2.asks 의 문장, thing, want:'이름=값', words:[낱말…] }](2판의 새 부탁 — 들어준 것으로 보는 조건은 놀이가 정한다) ·
 *     picks() → [{ say, words:[낱말], want:'picked=낱말', game:'ask-pick', thing }](골라 듣기 — 비슷한 둘을 다 내놓고 조른다. begin 에서 둘을 내놓는다)
 * 확인용 주소: ?mute · ?nofirst(첫 손길 끔) · ?noask(쉴 때의 부탁 끔) · ?round=2 · ?fake=act:T1:2(가짜 기록 — engine/ladder.js) · ?auto=명령,…
 *   공통 명령: enter · tapRing · press:이름 · tap:가로:세로(화면의 0~1) · cue:번호 · ask:번호 · pick:낱말 · acts:수 · step:초 */
import * as THREE from 'three';
import { createStage, AUTO, Q, clamp } from './stage.js';
import { chirp, unlock, setMuted, isMuted, createBed, BED } from './sound.js';
import { createVoice } from './voice.js';
import { createSparks } from './fx.js';
import { createBrain } from './brain.js';
import { createLearn } from './learn.js';
import { runAuto } from './auto.js';
import { createActor } from './actor.js';
import { createCue } from './ask.js';
import { createFirst } from './first.js';
import { ZONES } from '../data/zones.js';
import { LAB } from '../data/lab.js';
import { LEARN } from '../data/learn.js';
import { ladder, HOME } from './ladder.js';

export const ACT = { TAP_PX: 12,      // 이 안에서 뗐으면 「누르기」(끌기가 아니다)
  /** 활동 → [폴더, 그림]. 같은 구역의 두 활동은 오른쪽 아래 그림 단추로 오간다(글 없음 — 연구소의 장치 단추와 같은 꼴). */
  PAGE: { T1: ['train', '🚂'], T2: ['fork', '🔀'], D1: ['detective', '🔍'], D2: ['tracks', '🐾'], M1: ['music', '🥁'], M2: ['giant', '💤'], B1: ['field', '🏃'], B2: ['barn', '💃'] } };
const cap = w => w.charAt(0).toUpperCase() + w.slice(1), toks = s => String(s).toLowerCase().replace(/[!?,.]/g, '').split(/\s+/).filter(Boolean);

/** id = 활동 이름(T1 · D1 · M1 · B1 …). o = { cam, sky:[위, 가운데, 아래], hemi, sun, exposure(createStage 에 그대로), sparks(알갱이 수), bounds(고고가 다니는 범위 — createBrain),
 *  home:[x, z, 보는 쪽](고고가 처음 서는 자리), game(기록에 적을 놀이 이름), cueGap(cue 사이 — 초. 자료 T.CUE_GAP 이 있으면 그것), bed:{ layers, now, bell:false }(배경 소리), onEnd()(고고의 일이 끝날 때) } */
export async function createAct(id, o = {}) {
  const A = ZONES.acts[id], W = ZONES.words; if (!A) throw new Error('없는 활동: ' + id);
  const canvas = document.getElementById('c'), sndEl = document.getElementById('snd'), againEl = document.getElementById('again'); if (AUTO) document.body.classList.add('auto');
  const errors = []; addEventListener('error', e => errors.push('error: ' + (e.message || e))); addEventListener('unhandledrejection', e => errors.push('rejection: ' + (e.reason && e.reason.message || e.reason)));
  const stage = createStage({ canvas, sky: o.sky, cam: o.cam, hemi: o.hemi, sun: o.sun, exposure: o.exposure }), { scene, camera } = stage;
  const gogo = await createActor(scene, { model: 'gogo' }), s = gogo.state; gogo.root.traverse(m => { if (m.isMesh) m.receiveShadow = !m.name.startsWith('GogoEyes'); });
  if (o.home) gogo.place(o.home[0], o.home[1], o.home[2] ?? 0); gogo.lookAt(camera.position);
  const fx = createSparks(scene, o.sparks ?? 320), seen = new Set(), P = { down: false, x: 0, y: 0, x0: 0, y0: 0, moved: 0, t: -99 }, vHead = new THREE.Vector3();
  const learn = createLearn({ zone: 'world-' + A.zone, cell: A.cell.split(' · ')[0] }), game = o.game || id, mine = new Set(A.says.map(x => x.w));
  // 판(학습설계 3장): 1판 낱말이 모두 새싹이면 2판 — 그 자리에 새 것이 와 있다(확인용 ?round=2). R2 = 자료의 2판(도착하는 것 · 새 낱말 · 새 부탁), 1판이면 null
  const LA = LEARN.acts[id], round = ladder.round(id), R2 = round >= 2 && LA ? LA.r2 : null; ladder.visit(id);
  if (R2) { for (const x of R2.words) mine.add(x.w); for (const w of LA.recycle) mine.add(w); for (const q of R2.asks) for (const w of toks(q)) mine.add(w); }
  const voice = createVoice({ el: document.getElementById('word'), screenOf: stage.screenOf, onSaid: (w, who, isName) => learn.note(w, { skill: isName ? 'listen' : 'move', input: 'touch', game, mine: P.down || C.clock - P.t < LEARN.T.HEARD_WITHIN }) });      // mine = 내가 한 일로 나온 낱말인가(사다리 1칸은 그것만 센다)
  const brain = createBrain(gogo, { bounds: o.bounds, poses: o.poses, onEnd: o.onEnd || (() => gogo.lookAt(camera.position)), onLand: o.onLand });
  const voiceK = () => s.size ** -0.9, say = kind => chirp(kind, voiceK()), head = (out = vHead) => out.set(s.pos.x, s.y + 1.15 * s.size, s.pos.z), pitch = () => clamp(1.25 - (s.size - 1) * 0.9, 0.3, 2);
  /** 자료의 낱말 글. 이 활동의 says 에 없는 낱말이면 errors 에 적는다(놀이 코드에 낱말을 따로 적지 않게). */
  const text = k => { if (!W[k] && !(R2 && mine.has(k))) { errors.push('표에 없는 낱말: ' + k); return String(k); } if (!mine.has(k)) errors.push(id + ' 의 says 에 없는 낱말: ' + k); return W[k] ? W[k].text : LAB.words[k] ? LAB.words[k].text : cap(k); };      // 2판의 새 낱말은 배움 자료(data/learn.js)의 것 — 글은 첫 글자만 크게
  /** 외침("Go!") — 자료의 낱말 이름(go)으로 부른다. where = 글씨가 뜰 자리(Vector3 또는 그것을 주는 함수 · 없으면 고고 머리 위). opt = { by:누구 것인가, cls, gap(같은 말 되풀이 막는 초 — 다른 물건이 같은 낱말을 내면 0.6), quiet } */
  const shout = (k, where, opt = {}) => voice.word(text(k) + '!', where || head, { by: opt.by || 'gogo', cls: opt.cls || 'shout', pitch: opt.pitch ?? pitch(), gap: opt.gap, quiet: opt.quiet, show: opt.show });
  /** 이름("Duck") — 만진 것 위에 뜬다. */
  const name = (k, where, opt = {}) => voice.word(text(k), where || head, { name: true, by: opt.by || k, gap: opt.gap });
  const first = createFirst({ scene, stage, cfg: LAB.firstTouch, brain, holding: () => P.down, moving: () => false, off: Q.has('nofirst') });
  const cue = createCue({ stage, actor: gogo, brain, voice, learn, hints: ZONES.cueHints, words: W, cfg: { minActs: LAB.ask.minActs, heardAtLeast: LAB.ask.heardAtLeast, gap: A.T.CUE_GAP ?? o.cueGap ?? 0 }, muted: isMuted, voiceK, head: o.head });
  // 쉴 때 조르는 부탁(연구소 설계 6장 — 때와 도움은 자료 LAB.ask): 물건이 있는 부탁(자료의 asks 가운데 thing) · 2판의 새 부탁(play.asks2) · 골라 듣기(play.picks). 세상이 먼저 내는 cue 와 따로 돈다.
  const hintAt = g => (LAB.ask.hints.find(h => h.give === g) || {}).at, askHints = [{ at: 0, give: 'say' }, { at: hintAt('gaze'), give: 'point' }, { at: hintAt('show'), give: 'show' }, { at: hintAt('drop'), give: 'self' }];
  const req = createCue({ stage, actor: gogo, brain, voice, learn, hints: askHints, words: W, cfg: { minActs: LAB.ask.minActs, heardAtLeast: LAB.ask.heardAtLeast, gap: LAB.ask.every, idleMax: 1e9 }, muted: isMuted, voiceK, head: o.head });
  const RQ = { t: 0, last: null, off: Q.has('noask') };
  let bed = null; if (o.bed) { if (o.bed.bell === false) BED.BELL_EVERY = 1e9; bed = createBed(o.bed.layers || {}); if (o.bed.now) bed.set(o.bed.now); }
  const C = { id, A, T: A.T, ZONES, LAB, LEARN, ladder, round, R2, req, stage, scene, camera, canvas, gogo, s, brain, voice, learn, fx, seen, P, first, cue, bed, errors, say, voiceK, head, pitch, shout, name, text, nofirst: Q.has('nofirst'), clock: 0,
    /** 아이가 일 하나를 했다(첫 손길의 빛 고리를 거두고, cue 의 문턱을 센다). */
    act() { first.act(); cue.act(); req.act(); },
    /** 방금 손을 뗀 것이 「누르기」였나(끌지 않았나). */
    isTap: () => P.moved <= ACT.TAP_PX,
    /** 그 활동의 n 번째 부탁(자료의 asks). */
    ask: i => A.asks[i],
    start,
  };
  function start(play) {
    C.play = play;
    // 부탁 목록: 자료의 물건 부탁 + (2판이면) 놀이가 내놓은 새 부탁 + 골라 듣기. 2판 부탁의 문장은 자료(R2.asks)의 것이어야 한다.
    const need = a => { if (!a.need) return true; const m = /^([\w.]+)\s*(>=|<=|=)?\s*(.*)$/.exec(a.need), v = play.askSt.read(m[1]); return !m[2] ? !!v : m[2] === '>=' ? v >= +m[3] : m[2] === '<=' ? v <= +m[3] : String(v) === m[3]; };
    const askList = () => { const L = A.asks.filter(a => a.thing && !a.cue); if (R2 && play.asks2) for (const a of play.asks2) { if (!R2.asks.includes(a.say)) errors.push('2판 부탁이 자료에 없다: ' + a.say); L.push(a); } if (play.picks) L.push(...play.picks()); return L; };
    const askSt = a => { const st = play.askSt; return { read: st.read, at: st.at ? out => st.at(a.thing, out) : null, mime: st.mime, self: st.self, begin: st.begin, done: st.done }; };
    const gameOf = a => a.game || (a.game = HOME[a.words[0]] && HOME[a.words[0]] !== id ? 'ask-cross' : 'ask');      // 다른 활동에서 배운 낱말의 부탁 = 사다리 4칸의 증거
    function askLoop(dt) {
      RQ.t += dt; if (RQ.off || !play.askSt || req.active || cue.active || brain.busy || P.down) return;
      if (RQ.t < LAB.ask.firstAfter || (first.F.acts < LAB.firstTouch.untilActs && !C.nofirst) || req.K.idle < LAB.ask.idle) return;
      let best = null, br = 9; for (const a of askList()) { if (a === RQ.last || !need(a)) continue; const r = ladder.rung(a.words[0]); if (r < br) { br = r; best = a; } }
      if (!best) return; gameOf(best); if (req.fire(best, askSt(best))) RQ.last = best; else RQ.t = LAB.ask.firstAfter - 4;                // 지금은 못 조른다(낱말을 덜 들었다 · 이미 그 상태다) — 조금 있다 다시 본다
    }
    function step(dt) { C.clock += dt; brain.tick(dt); play.step(dt); first.tick(dt, play); cue.tick(dt); askLoop(dt); req.tick(dt); if (bed) bed.tick(dt, voice.talking); gogo.update(dt); if (play.after) play.after(dt); voice.tick(dt); fx.tick(dt); }
    const down = (x, y, e) => { P.down = true; P.x = P.x0 = x; P.y = P.y0 = y; P.moved = 0; P.t = C.clock; unlock(); first.touch(); cue.touch(); req.touch(); if (play.onDown) play.onDown(e || { clientX: x, clientY: y }); };
    const move = (x, y, e) => { P.x = x; P.y = y; if (!P.down) return; P.moved = Math.max(P.moved, Math.hypot(x - P.x0, y - P.y0)); if (play.onMove) play.onMove(e || { clientX: x, clientY: y }); };
    const up = e => { if (!P.down) return; P.down = false; if (play.onUp) play.onUp(e || { clientX: P.x, clientY: P.y }); };
    canvas.addEventListener('pointerdown', e => { try { canvas.setPointerCapture(e.pointerId); } catch (_) {} down(e.clientX, e.clientY, e); });
    canvas.addEventListener('pointermove', e => move(e.clientX, e.clientY, e)); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    if (sndEl) { sndEl.classList.toggle('off', isMuted()); sndEl.addEventListener('click', () => { setMuted(!isMuted()); sndEl.classList.toggle('off', isMuted()); }); }
    if (againEl) againEl.addEventListener('click', () => voice.again());
    first.enter();
    { const z = ZONES.zones[A.zone], sib = z ? z.acts.filter(k => ACT.PAGE[k]) : [];                       // 같은 구역의 두 활동을 오가는 그림 단추(오른쪽 아래)
      if (sib.length > 1 && !document.querySelector('.devs')) { const d = document.createElement('div'); d.className = 'devs'; for (const k of sib) { const a = document.createElement('a'); a.textContent = ACT.PAGE[k][1]; a.href = '../' + ACT.PAGE[k][0] + '/index.html'; if (k === id) a.className = 'on'; d.appendChild(a); } document.body.appendChild(d); } }
    const summary = () => ({ act: id, gogo: { x: +s.pos.x.toFixed(2), z: +s.pos.z.toFixed(2), y: +s.y.toFixed(2), size: +s.size.toFixed(2), mood: s.mood, act: s.act ? s.act.name : '' }, said: voice.said, seen: [...seen],
      first: first.summary(), cue: cue.summary(), recs: learn.log.filter(k => /independent|assisted/.test(k)), learned: learn.log.length, ...(play.summary ? play.summary() : {}), ...(round > 1 || req.K.n || Q.has('fake') ? { round, req: req.summary(), rungs: ladder.summary().rungs } : {}), errors: [...errors, ...brain.errors] });
    const pressAt = async (x, y, tick, hold = 3) => { down(x, y); for (let i = 0; i < hold; i++) await tick(); up(); };
    const shared = {
      /** 막 들어온 것처럼(첫 손길을 처음부터). */
      enter: () => first.enter(),
      /** 빛 고리를 한 번 누른다(진짜 손가락과 같은 길). */
      tapRing: async (a, b, tick) => { const p = first.ringScreen(); if (!p) { errors.push('tapRing: 빛 고리가 없다'); return; } await pressAt(p.x, p.y, tick); },
      /** 놀이가 이름 붙여 둔 곳(play.spots)을 한 번 누른다. */
      press: async (a, b, tick) => { const f = play.spots && play.spots[a]; if (!f) { errors.push('press: 모르는 곳 ' + a); return; } const p = stage.screenOf(f()); await pressAt(p.x, p.y, tick); },
      /** 화면의 한 곳(가로 · 세로 0~1)을 한 번 누른다. */
      tap: async (a, b, tick) => { if (Number.isNaN(+a) && play.spots && play.spots[a]) return shared.press(a, b, tick); await pressAt(+a * innerWidth, +b * innerHeight, tick); },      // tap:이름 = press:이름(자료의 auto 가 그렇게 적는다)
      /** 조건을 보지 않고 그 활동의 n 번째 부탁을 cue 로 외친다(놀이가 cueSt 를 내놓아야 한다). */
      cue: a => { const q = A.asks[+a || 0]; if (!q) { errors.push('cue: 없는 부탁 ' + a); return; } if (play.cueSt) cue.force(q, play.cueSt(q)); else errors.push('cue: 놀이에 cueSt 가 없다'); },
      /** 조건을 보지 않고 쉴 때의 부탁 가운데 n 번째를 조른다(목록 = 자료의 물건 부탁 → 2판 부탁 → 골라 듣기). */
      ask: a => { if (!play.askSt) { errors.push('ask: 놀이에 askSt 가 없다'); return; } const q = askList()[+a || 0]; if (!q) { errors.push('ask: 없는 부탁 ' + a); return; } gameOf(q); req.force(q, askSt(q)); },
      /** 그 낱말로 골라 듣기 부탁을 조른다(play.picks 가운데). */
      pick: a => { const q = (play.picks ? play.picks() : []).find(x => x.words[0] === a); if (!q) { errors.push('pick: 없는 골라 듣기 ' + a); return; } req.force(q, askSt(q)); },
      /** 아이가 일을 n 번 한 것으로 친다(cue 의 문턱을 넘기는 확인용). */
      acts: a => { for (let i = 0; i < (+a || 4); i++) C.act(); },
    };
    window.__act = { C, play, step, summary };
    if (AUTO) runAuto(stage, { step, summary, settle: o.settle, commands: new Proxy({}, { get: (_, k) => (play.auto && play.auto[k]) || shared[k] }) }); else { stage.play(step); document.title = 'READY ' + document.title; }
  }
  return C;
}
