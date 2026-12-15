// 멈춰요: 신호를 보고 멈추기. 설계 v3 4장.
// 무대는 따라 하기 놀이의 들판과 두 아이(../copy/place.js · actors.js · body.js)를 그대로 쓰고, 놀이 흐름만 새로 얹는다. 순서와 생김새는 함께 쓰는 틀(../km/frame.js)이 맡는다.
//   한 번: 가요(초록 동그라미 · 친구가 제자리에서 걷는다) → 멈춰(빨간 팔각형 · 친구가 딱 멈춘다) → 그대로(가만히 있으면 고리가 찬다) → 잘 멈췄어요. 다섯 번.
//   틀림이 없다. 10초가 지나도 못 멈추면 친구가 멈춘 몸짓을 다시 보여 주고, 5초 뒤 조용히 다음으로.
//   단계 2 · 3: 다섯 번 가운데 두 번은 표지가 뜨기 1초 앞서 화면 밖에서 어른 목소리가 부른다. 단계 3: 멈춘 채로 「손 잡아요」.
//   누르기 방식: 「가요」 동안 화면을 문지르면 주인공이 걷는다. 「멈춰」에서 손을 떼고 있으면 고리가 찬다.
//   ?fake   확인용: 카메라를 열지 않고 지어낸 관절을 넣는다(window.__stop.child(fn))   ?q=low|mid|high 그리는 수준   ?look=byeol|haneul|sol
import { createStage } from '../landscape/stage.js?v=2';
import { sense } from '../../js/sense.js';
import { loadCast } from '../copy/actors.js?v=1';
import { createCopy, SPOT } from '../copy/place.js?v=1';
import { createBody, puppet } from '../copy/body.js?v=1';
import * as THREE from 'three';

const F = window.SPFrame, opt = F.opt, q = new URLSearchParams(location.search);
const canvas = document.getElementById('view'), sign = document.getElementById('sign'), ring = sign.querySelector('.ring');
sense.set(opt.sense === 'high' ? sense.HIGH : opt.sense === 'mid' ? { sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 1 } : sense.LOW);
const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const cast = await loadCast();
const stage = createStage(canvas, { quality: q.get('q') || 'high', width: size()[0], height: size()[1], dpr: size()[2], sense: sense.get() });
stage.define('copy', (s) => createCopy(s, cast, { look: q.get('look'), like: 'train' }));
const place = stage.use('copy');
stage.applySense(sense.get());
window.addEventListener('resize', () => stage.setSize(...size()));
const body = createBody(); place.body = body;
const { fperf, hperf, hero, friend } = place;
const c01 = (x) => Math.min(1, Math.max(0, x));

// ── 소리: 느린 발걸음(낮고 부드러운 툭). 번쩍임 · 터지는 소리는 없다
let ac = null;
const wake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (_) { ac = null; } };
function thud(v = 1) { if (!ac || opt.vol <= 0) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.09); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22 * opt.vol * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.2); }
function chime() { if (!ac || opt.vol <= 0 || opt.senseN < 1) return; const t = ac.currentTime; [523, 659].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + i * 0.14); g.gain.linearRampToValueAtTime(0.1 * opt.vol, t + i * 0.14 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.14 + 0.5); o.connect(g).connect(ac.destination); o.start(t + i * 0.14); o.stop(t + i * 0.14 + 0.55); }); }

// ── 표지
const S = { phase: 'idle', round: 0, rounds: 5, ring: 0, need: 3, still: false, calls: [], called: false, touch: false, held: [], handAsked: false };
function show(kind) { sign.className = kind ? kind + ' on' : ''; if (kind) F.note('sign', kind); }
const setRing = (k) => { S.ring = c01(k); ring.setAttribute('stroke-dasharray', `${(S.ring * 100).toFixed(1)} 100`); };

// ── 아이: 카메라(몸) 또는 누르기(문지르기)
const ptr = { down: false, moved: -9, n: 0 };
window.addEventListener('pointerdown', (e) => { if (e.target.closest && e.target.closest('.kf')) return; ptr.down = true; ptr.moved = F.time; ptr.tapped = true; wake(); });
window.addEventListener('pointermove', (e) => { if (ptr.down) ptr.moved = F.time; });
for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { ptr.down = false; });
let act = null, march = 0, stepPh = 0, walking = false;
const childMoving = () => (S.touch ? ptr.down : !body.seen || body.moving > 0.45);      // 몸이 안 보이면 멈춘 것으로 치지 않는다(자리를 떠난 것일 수 있다)
function eachFrame(dt, t) {
  if (S.touch) {      // 문지르는 동안 주인공이 걷는다
    const rub = ptr.down && t - ptr.moved < 0.45 && S.phase !== 'demo';
    if (rub && hperf.name !== 'walk') hperf.do('walk', { still: 0, dur: 0.35 }); else if (!rub && hperf.name === 'walk' && hperf.to !== 0) hperf.release(0.3);
    hero.marchK = 0;
  } else {            // 아이가 움직이는 만큼 주인공의 다리도 움직인다
    const want = body.seen ? c01((body.moving - 0.35) / 1.3) : 0; march += (want - march) * Math.min(1, dt * 5); hero.marchK = march;
  }
  // 발걸음 소리: 친구가 걷는 동안만
  if (walking) { const before = stepPh; stepPh += dt / 0.75; if (Math.floor(stepPh) > Math.floor(before)) thud(); }
}

// ── 한 판
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const awayAt = new THREE.Vector3();      // 부르는 소리가 난 쪽(화면 밖 오른쪽 앞)
function friendWalk(on) { walking = on; if (on) { stepPh = 0.6; fperf.do('walk', { still: 0.3, dur: 0.6 }); } else fperf.release(0.22); }
async function demo() {      // 보여 주기: 친구가 한 번 먼저 한다(10초 안). 건너뛸 수 없다
  S.phase = 'demo'; F.say('친구가 먼저 해요.'); await F.wait(1.6);
  show('go'); F.say('가요.'); friendWalk(true); await F.wait(2.6);
  show('stop'); setRing(0); F.say('멈춰!'); friendWalk(false);
  await F.until((dt) => { setRing(S.ring + dt / 1.8); return S.ring >= 1; });
  show('done'); F.say('이렇게 멈춰요.'); await F.wait(1.8); show(''); setRing(0); F.cap('');
}
async function round(i) {
  S.round = i + 1; S.called = false; place.friendGaze = null;
  // 1 가요
  S.phase = 'go'; show('go'); setRing(0); F.say('가요.'); friendWalk(true);
  const call = S.calls.includes(i);
  await F.wait(S.goes[i] - (call ? 1 : 0));
  // 2 멈춰: 부르는 소리가 표지보다 1초 먼저 날 때가 있다
  if (call) {
    S.called = true; const name = opt.name ? `${opt.name}, 멈춰!` : '얘들아, 멈춰!';
    F.note('call', name); F.speak(name, 'adult', { tts: !!opt.name, gain: 1.15 }); friendWalk(false);
    const c = SPOT.cam; awayAt.set(c[0] + 3.2, place.camera.position.y + 0.1, c[2] + 0.6); place.friendGaze = awayAt;
    await F.wait(1);
    show('stop'); F.cap('멈춰!');
  } else { show('stop'); F.say('멈춰!'); friendWalk(false); }
  // 3 그대로: 가만히 있으면 고리가 찬다. 움직이면 멈출 뿐 줄지 않는다
  S.phase = 'stop'; let waited = 0, shown = false;
  const full = await F.until((dt) => {
    waited += dt; S.still = !childMoving(); if (S.still) setRing(S.ring + dt / S.need);
    if (waited > 10 && !shown) { shown = true; F.note('again'); fperf.do('stop', { still: 0, dur: 0.8 }); }      // 친구가 멈춘 몸짓을 다시 보여 준다. 말은 없다
    return S.ring >= 1;
  }, 15);
  if (shown) fperf.release(0.8);
  place.friendGaze = null;
  if (!full) { S.held.push(false); S.phase = 'gap'; show(''); F.cap(''); await F.wait(1.4); return; }      // 조용히 다음으로
  // 단계 3: 멈춘 채로 손 잡아요(한 손을 옆으로 내밀기)
  if (opt.level === 3) {
    S.phase = 'hand'; F.say('손 잡아요.'); fperf.do('handout', { still: 0.2, dur: 0.9 }); ptr.tapped = false;
    await F.until(() => (S.touch ? ptr.tapped : body.seen && body.level.open > 0.4), 6);
    fperf.release(0.9); await F.wait(0.5);
  }
  // 4 잘 멈췄어요
  S.held.push(true); S.phase = 'good'; show('done'); chime(); F.say('잘 멈췄어요.'); fperf.do('wave', { still: 0.1, dur: 0.8 });
  await F.wait(2.4); fperf.release(0.9); show(''); setRing(0); F.cap(''); await F.wait(1.0);
}
async function run({ touch, again }) {
  wake(); S.touch = touch; S.need = opt.level === 1 ? 2 : opt.level === 3 ? 5 : 3; S.held = [];
  S.goes = shuffle([4.5, 5.5, 6.5, 7.5, 8]).map((x) => (opt.level === 1 ? Math.min(x, 6.5) : x));      // 언제 멈출지 모르게, 번마다 다르게(4~8초)
  S.calls = opt.level >= 2 ? shuffle([1, 2, 3, 4]).slice(0, 2) : [];
  const off = F.each(eachFrame);
  try { if (!again) await demo(); await F.wait(0.8); for (let i = 0; i < S.rounds; i++) await round(i); } finally { off(); walking = false; fperf.release(0.8); hperf.release(0.5); hero.marchK = 0; show(''); S.phase = 'end'; }
}

// ── 돌리기
let last = performance.now(), slow = 0, frames = 0, acc = 0, rest = false;
(function loop(now) {
  const real = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, real); last = now;
  if (!rest) { if (opt.fake && act) body.feed(act(F.time), now); body.tick(now); stage.tick(dt); stage.render(); }
  frames++; acc += real; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { stage.lower(); slow = 0; } }
  requestAnimationFrame(loop);
})(last);

window.__stop = {
  run, S, body, place, puppet, stage,
  camera: async () => (opt.fake ? true : body.start()), seen: () => body.seen, stopCamera: () => body.stop(),
  rest: (v) => { rest = v; },
  child(fn) { act = fn; },      // 확인용: t → 관절 33개
  state: () => ({ phase: S.phase, round: S.round, ring: +S.ring.toFixed(3), still: S.still, sign: sign.className, called: S.called, held: S.held.slice(), touch: S.touch, front: F.state, friend: fperf.name, hero: hperf.name, moving: +body.moving.toFixed(2), seen: body.seen }),
};
window.__stopGo();
