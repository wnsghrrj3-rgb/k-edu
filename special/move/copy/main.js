// 따라 해요(예전 이름 「따라 하기 놀이」). 화면 속 친구와 마주 서서 서로의 몸짓을 따라 한다.
//   ?play=follow | lead | pass   오늘 할 놀이(쉼표로 여럿). 고르지 않으면 「친구 따라 하기 → 내가 먼저 → 주고받기」 차례로 짧게 한 번씩
//   ?level=1 | 2 | 3             단계(= 예전의 수준 층 ?layer=. 어른 차림에서도 고른다)
//   ?look=byeol | haneul | sol   주인공의 모습          ?like=train | dino | star   좋아하는 것
//   ?input=cards                 몸 인식 대신 누르기로 한다(몸 인식을 쓸 수 없으면 스스로 이 길로 간다)
//   ?sense=high | mid            연출 설정(기본은 가장 낮음)   ?q=low | mid | high  그리는 수준
//   ?wait=7                      도움이 나오기까지 기다리는 시간(초)   ?trees=2  전에 남은 나무의 수
//   ?demo=all | up | …           놀이 없이 몸짓과 생기는 것만 본다   ?teacher  도움 3단계의 한 줄을 이 화면에 보인다
//   ?shot                        확인용: 시간을 손으로 돌린다(window.__s)
import { createStage } from '../landscape/stage.js?v=2';
import { sense } from '../../js/sense.js';
import { loadCast, GESTURES } from './actors.js?v=1';
import { createCopy } from './place.js?v=1';
import { createBody, puppet } from './body.js?v=1';
import { createPlay } from './play.js?v=1';
import { createSound } from './sound.js?v=1';
import { sound as voice } from '../../js/sound.js';

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
if (shot) { const st = document.createElement('style'); st.textContent = '* { transition: none !important; }'; document.head.append(st); }      // 찍을 때는 판이 바로 뜨고 진다
const $ = (id) => document.getElementById(id);
const canvas = $('view');
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 1 }); else sense.set(sense.LOW);
if (q.has('like')) sense.set({ praise: 2 });

const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const cast = await loadCast();
const stage = createStage(canvas, { quality: q.get('q') || 'high', shot, width: size()[0], height: size()[1], dpr: size()[2], sense: sense.get() });
const demo = q.has('demo') ? (q.get('demo') || null) : null;
let trees = Math.max(0, +q.get('trees') || 0);
stage.define('copy', (s) => createCopy(s, cast, { look: q.get('look'), demo, demoHero: q.has('hero') ? +q.get('hero') : undefined, trees, like: q.get('like') || 'train' }));
const place = stage.use('copy');
const applySense = (v) => { stage.applySense(v); document.body.classList.toggle('ex0', (v.express ?? 0) === 0); place.slow = (v.speed ?? 0) === 0 ? 1.25 : 1; };
sense.on(applySense); applySense(sense.get());
window.addEventListener('resize', () => stage.setSize(...size()));

// ── 몸 인식: 아이의 팔이 주인공의 팔이 된다. 쓸 수 없으면(카메라가 없거나 막혔으면) 누르기로 하는 길로 간다
const body = createBody(); place.body = body;

// ── 그림: 화면에 얹는 것은 모두 이 장면을 작게 찍은 그림이다(선 그림이 아니다)
const pic = document.createElement('canvas'), pctx = pic.getContext('2d');
function snap(setup, w = 240, h = 180, sec = 3.5) {
  place.reset(); setup(); place.settle(sec); stage.render();
  pic.width = w; pic.height = h; const cw = canvas.width, ch = canvas.height, s = Math.max(w / cw, h / ch), sw = w / s, sh = h / s;
  pctx.drawImage(canvas, (cw - sw) / 2, (ch - sh) / 2, sw, sh, 0, 0, w, h); return pic.toDataURL('image/jpeg', 0.86);
}
const both = (g) => () => { place.fperf.set(g, 1); place.hperf.set(g, 1); };
const img = (src) => { const im = new Image(); im.src = src; im.alt = ''; im.draggable = false; return im; };
const NAMES = { up: '두 팔 들기', open: '두 팔 벌리기', clap: '손뼉 치기', wave: '손 흔들기', squat: '앉았다 일어서기', push: '두 손 밀기' };
function makePictures() {
  const full = size(); stage.setSize(480, 360, 1);
  const P = {};
  P.follow = snap(both('up')); P.lead = snap(() => { both('open')(); place.fx.turn.at(place.spots.heroLight); });
  P.pass = snap(() => { place.fx.orb.show(place.spots.orbA); place.fx.orb.roll(place.spots.orbA, place.spots.orbB, 5.2); place.fx.turn.at(place.spots.heroLight); place.hperf.set('push', 1); });
  P.rest = snap(() => { place.fperf.set('sit', 1); }, 240, 180, 2);
  stage.setSize(300, 400, 1);
  P.g = {}; for (const g of GESTURES) P.g[g] = snap(() => { place.portrait('friend', 19, 0.70); place.fperf.set(g, 1); if (g === 'squat') place.fperf.ph = 0.4; if (g === 'clap') place.fperf.ph = 0; }, 180, 240, g === 'squat' ? 1.7 : 2.2);
  P.t = []; for (const g of [null, 't2', 't3', 't4', 't5']) P.t.push(snap(() => { place.portrait('hero', 19, g === 't5' ? 0.55 : 0.74); place.hperf.set(g, g ? 1 : 0); place.heroGaze = g === 't4' || g === 't5' ? place.spots.G(0.2, -0.9) : null; place.manualGaze = false; }, 150, 200, 1.5));
  stage.setSize(400, 300, 1);
  P.w = {}; for (const [k, g] of [['more', 'more'], ['stop', 'stop'], ['no', 'no'], ['help', 'help'], ['good', 'up'], ['again', 'wave']]) P.w[k] = snap(() => { place.portrait('hero', 22, 0.80); place.hperf.set(g, 1); }, 240, 180, 1.5);
  P.again = P.follow; P.back = snap(() => { place.fperf.set('wave', 1); place.portrait('friend', 26, 0.75); }, 240, 180, 2);
  place.portrait(null); place.reset(); stage.setSize(...full); place.settle(0.3);
  return P;
}
const PIC = makePictures();
if (demo && demo !== 'all') { place.fperf.set(demo, 1); place.hperf.set(demo, q.has('hero') ? +q.get('hero') : 1); if (demo === 'push') place.fx.orb.show(place.spots.orbA); }

// ── 순서 띠(오늘의 놀이 셋)
const framed = !shot && !demo;      // 시작 · 몸 맞추기 · 끝 · 어른 차림은 함께 쓰는 틀(../km/frame.js)이 맡는다
let layer = Math.min(3, Math.max(1, +q.get('level') || +q.get('layer') || 2));
let play = createPlay(place, { layer, plays: (q.get('play') || '').split(',').filter(Boolean), waitSec: +q.get('wait') || 7, full: q.has('full'), auto: framed });
const strip = $('strip'); let stripImgs = play.plays.map((n) => { const im = img(PIC[n]); strip.append(im); return im; });
const PLAY_NAMES = { follow: '친구 따라 하기', lead: '내가 먼저', pass: '주고받기' };
function showStrip(i) { stripImgs.forEach((im, k) => { im.className = k < i ? 'done' : k === i ? 'now' : ''; }); strip.setAttribute('aria-label', i >= stripImgs.length ? '오늘의 놀이를 모두 마침' : `오늘의 놀이 ${stripImgs.length}가지 가운데 ${i + 1}째: ${PLAY_NAMES[play.plays[i]]}`); }

// ── 쉬기: 친구가 풀밭에 앉고 풍경이 고요해진다. 다른 곳으로 가지 않는다. 화면 어디든 누르면 하던 놀이로 돌아온다
$('rest').append(img(PIC.rest));
let resting = false, restT = 0;
function setRest(v) { if (resting === v || play.state === 'end') return; resting = v; restT = 0; document.body.classList.toggle('rest', v); play.pause(v); place.calm = v; closeBoard(); closeThermo(); stats.rests += v ? 1 : 0; }
$('rest').addEventListener('click', () => setRest(true));
$('resting').addEventListener('click', () => setRest(false));

// ── 감정 온도계
const TH = ['#8FC9B5', '#C9D99A', '#F0D48A', '#EBB07A', '#D98A3D'], TH_NAME = ['편안해요', '조금 불편해요', '불편해요', '많이 힘들어요', '너무 힘들어요'];
const stats = { rests: 0, thermo: [], said: [] };
const tbox = $('thermobox');
TH.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = c + 'cc'; b.setAttribute('aria-label', `${i + 1} ${TH_NAME[i]}`); const n = document.createElement('b'); n.textContent = String(i + 1); b.append(img(PIC.t[i]), n); const w = document.createElement('span'); w.className = 'word'; w.textContent = TH_NAME[i]; b.append(w);
  b.addEventListener('click', () => { stats.thermo.push(i + 1); closeThermo(); $('thermo').classList.toggle('warn', i === 4);
    if (i === 1) sense.set({ sound: Math.max(0, sense.get().sound - 1) });      // 조금 불편하다: 소리가 한 단계 줄어든다
    if (i >= 2) setRest(true);                                                   // 불편하다부터는 쉰다(여기서는 풍경이 고요해지는 것이 조절 방법이다)
    if (i === 4) tell('아이가 「너무 힘들어요」를 골랐어요', true); });
  tbox.append(b); });
function closeThermo() { tbox.hidden = true; $('thermo').setAttribute('aria-expanded', 'false'); }
$('thermo').addEventListener('click', () => { const open = tbox.hidden; closeBoard(); tbox.hidden = !open; $('thermo').setAttribute('aria-expanded', String(open)); });

// ── 의사소통판: 카드 그림은 주인공이 그 몸짓을 하는 모습과, 함께 쓰는 그림 카드다. 거절 표현(그만 · 싫어요)이 반드시 있다
const CARD = new URL('../../cards/img/', import.meta.url).href;
const WORDS = [
  { k: 'more', w: '더', s: '더 하고 싶어요', src: PIC.w.more }, { k: 'stop', w: '그만', s: '그만할래요', src: PIC.w.stop }, { k: 'no', w: '싫어요', s: '싫어요', src: PIC.w.no }, { k: 'help', w: '도와주세요', s: '도와주세요', src: PIC.w.help },
  { k: 'rest', w: '쉬고 싶어요', s: '쉬고 싶어요', src: CARD + 'rest.jpg' }, { k: 'toilet', w: '화장실', s: '화장실 가고 싶어요', src: CARD + 'toilet.jpg' }, { k: 'water', w: '물', s: '물 마시고 싶어요', src: CARD + 'water.jpg' }, { k: 'good', w: '좋아요', s: '좋아요', src: PIC.w.good },
];
$('aac').append(img(PIC.w.help));
const said = $('said'), board = $('board'); let sentence = [];
$('boardx').append(img(PIC.follow));
// 말 판의 말: 공용 소리(js/sound.js)가 소리 파일이 있으면 그것을, 없으면 기기 목소리로 읽는다
function speak(text) { if (sense.get().sound < 2) return; try { voice.say(text); } catch (_) { /* 읽어 주지 못해도 판은 그대로 쓴다 */ } }
function drawSaid() { said.replaceChildren(...sentence.map((c) => img(c.src))); const sp = document.createElement('span'); sp.className = 'word'; sp.textContent = sentence.map((c) => c.w).join(' '); said.append(sp); }
for (const c of WORDS) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', c.w); const w = document.createElement('span'); w.className = 'word'; w.textContent = c.w; b.append(img(c.src), w);
  b.addEventListener('click', () => { sentence = [...sentence.slice(-2), c]; drawSaid(); stats.said.push(c.k); speak(c.s); react(c.k); }); $('grid').append(b); }
said.addEventListener('click', () => speak(sentence.map((c) => c.s).join('. ')));
function closeBoard() { board.hidden = true; $('aac').setAttribute('aria-expanded', 'false'); }
$('aac').addEventListener('click', () => { const open = board.hidden; closeThermo(); board.hidden = !open; $('aac').setAttribute('aria-expanded', String(open)); });
$('boardx').addEventListener('click', closeBoard);
// 카드로 말하면 친구가 그 말에 반응한다
function react(k) {
  if (k === 'stop' || k === 'no' || k === 'rest') { setTimeout(() => setRest(true), 900); }        // 거절은 바로 받아들인다. 친구가 몸짓을 내리고 앉아 쉰다
  else if (k === 'help') { place.guide = play.state === 'pass' ? 'push' : (place.fperf.name && GESTURES.includes(place.fperf.name) ? place.fperf.name : place.guide); tell('아이가 「도와주세요」를 골랐어요. 옆에서 같이 해 주세요', true); setTimeout(closeBoard, 1200); }
  else if (k === 'toilet' || k === 'water') { tell(`아이가 「${k === 'toilet' ? '화장실' : '물'}」을 골랐어요`, true); setTimeout(() => setRest(true), 900); }
  else if (k === 'good' || k === 'more') { place.fx.motes.puff(place.spots.petalAt, 8); setTimeout(closeBoard, 1200); }
}

// ── 누르기로 하는 길
const cards = $('cards'); const cardBtns = {};
for (const g of GESTURES) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', NAMES[g]); b.append(img(PIC.g[g])); b.addEventListener('click', () => play.card(g)); cards.append(b); cardBtns[g] = b; }
let useCards = q.get('input') === 'cards';
function showCards() { const allow = layer === 1 ? ['up', 'open'] : GESTURES; for (const g of GESTURES) cardBtns[g].style.display = allow.includes(g) ? '' : 'none'; cards.hidden = !(useCards && !resting && board.hidden && play.state !== 'end' && play.state !== 'idle'); }

// ── 교사에게 알리는 한 줄(도움 3단계 등). 아이 화면에는 띄우지 않는다. 같은 기기의 교사 화면이 받을 수 있게 내보낸다(교사 화면은 다음 관문)
let chan = null; try { chan = new BroadcastChannel('kedu-sp-copy'); } catch (_) { /* 없어도 된다 */ }
let noteT = 0;
function tell(text, warn = false) { if (chan) chan.postMessage({ type: 'note', text, warn, at: Date.now() }); if (q.has('teacher') || q.get('mode') === 'explain') { $('note').textContent = text; $('note').classList.add('on'); noteT = 9; } }

// ── 소리(연출 설정이 허락할 때만. 처음 값은 끔이다)
const sound = createSound();
for (const n of ['pointerdown', 'keydown']) window.addEventListener(n, () => sound.wake(), { passive: true });
const heard = { petals: 0, fly: 0, sprout: 0, motes: 0, rolling: false, train: 0 };
function soundTick() {
  const fx = place.fx; sound.tick({ rainbow: fx.rainbow.now, kite: fx.kite.now * fx.kite.on, rolling: fx.orb.rolling && fx.orb.state.trail, roll: fx.orb.state.k, calm: resting, gust: 0 });
  if (fx.petals.count !== heard.petals) { heard.petals = fx.petals.count; sound.note(2 + (heard.petals % 4), 0.07, 1.6); sound.note(4 + (heard.petals % 2), 0.045, 1.9, 0.16); }
  if (fx.butterfly.count !== heard.fly) { heard.fly = fx.butterfly.count; sound.note(4, 0.06, 2.2); sound.note(5, 0.05, 2.4, 0.5); }
  if (fx.sprout.count !== heard.sprout) { heard.sprout = fx.sprout.count; sound.note(heard.sprout % 5, 0.08, 2.0); }
  if (fx.motes.count !== heard.motes) { heard.motes = fx.motes.count; sound.note(3, 0.04, 1.8); }
  if (fx.train.count !== heard.train) { heard.train = fx.train.count; sound.note(0, 0.05, 1.2); sound.note(2, 0.05, 1.4, 0.4); }
  if (heard.rolling && !fx.orb.rolling) sound.note(1, 0.07, 2.0); heard.rolling = fx.orb.rolling && fx.orb.state.trail;
}

// ── 놀이의 일들
let endOk = null;
const onPlay = (n, v) => {
  if (n === 'play') showStrip(v.index);
  if (n === 'help' && v.level === 3) tell('옆에서 같이 해 주세요');
  if (n === 'end') {
    showStrip(stripImgs.length); place.fx.sprout.stage = 1;
    cards.hidden = true; if (framed) { if (endOk) { const ok = endOk; endOk = null; setTimeout(ok, 1800); } } else { $('end').hidden = false; if ((sense.get().express ?? 0) > 0) $('endmark').classList.add('on'); }
  }
  if (chan) chan.postMessage({ type: n, value: v, at: Date.now() });
};
play.on = onPlay;
// 남는 나무: 끝 인사 뒤에 새싹이 마저 자라 작은 나무로 남는다. 올 때마다 둘 사이에 한 그루씩 는다(기록은 보호자 동의가 있는 아이만 남기므로, 여기서는 창이 열려 있는 동안만 기억한다. 교사 화면이 ?trees= 로 넘겨줄 수 있다)
$('end').querySelector('[data-a="again"]').append(img(PIC.again)); $('end').querySelector('[data-a="back"]').append(img(PIC.back));
$('end').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.a === 'again') { $('end').hidden = true; $('endmark').classList.remove('on'); trees = place.trees + 1; place.reset(); place.setTrees(trees); play.start(); }
  else location.href = q.get('from') === 'schedule' ? '../../tools/schedule/' : '../../'; });

// ── 돌리기
let simT = 0, act = null;
const step = (dt) => {
  if (!(dt > 0)) return;
  if (shot) { simT += dt * 1000; if (act) body.feed(act(simT / 1000), simT); body.tick(simT); } else body.tick();
  play.tick(dt); stage.tick(dt); soundTick();
  if (resting) { restT += dt; const p = stage.S.period, f = (restT / p) % 1, b = f < 0.42 ? 0.5 - 0.5 * Math.cos(Math.PI * f / 0.42) : 0.5 + 0.5 * Math.cos(Math.PI * (f - 0.42) / 0.58); $('breath').style.setProperty('--b', (0.25 + 0.45 * b).toFixed(3)); }
  if (noteT > 0) { noteT -= dt; if (noteT <= 0) $('note').classList.remove('on'); }
  showCards();
};
async function begin() {
  if (demo) { if (demo === 'all') place.demo(); return; }
  sound.wake();
  if (!useCards && !shot) { const ok = await body.start(); if (!ok) useCards = true; }      // 몸 인식을 쓸 수 없으면 누르기로
  play.start();
}
if (shot) {
  window.__s = { stage, sense, place, body, puppet, play, stats, setRest, sound, child(fn) { act = fn; }, run(sec, d = 1 / 30) { for (let t = 0; t < sec - 1e-9; t += d) step(Math.min(d, sec - t)); stage.render(); } };
  if (!demo) { useCards = q.get('input') !== 'body'; play.start(); } else if (demo === 'all') place.demo();
  window.__s.run(0.1);
} else {
  window.__copy = { place, get play() { return play; }, body, stats, puppet, child(fn) { act = fn; }, get cards() { return useCards; } };
  if (!framed) begin();
  let last = performance.now(), slow = 0, frames = 0, acc = 0;
  (function loop(now) {
    const real = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, real); last = now;
    if (q.has('fake') && act) body.feed(act(now / 1000), now);
    step(dt); stage.render();
    frames++; acc += real; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { stage.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
// ── 함께 쓰는 틀과 잇기: 시작을 누르면 카메라 → 몸 맞추기 → 놀이 → 끝 화면(한 번 더 / 그만). 단계는 어른 차림에서 고른 것(= 예전의 층)
if (framed) {
  let first = true;
  window.__copyKit = {
    camera: async () => (q.has('fake') ? true : body.start()), seen: () => body.seen, stopCamera: () => body.stop(),
    run: ({ touch, again }) => new Promise((ok) => {
      const F = window.SPFrame, lv = F.opt.level; useCards = touch || q.get('input') === 'cards'; sound.wake();
      if (lv !== layer) { layer = lv; play = createPlay(place, { layer, plays: (q.get('play') || '').split(',').filter(Boolean), waitSec: +q.get('wait') || 7, full: q.has('full'), auto: framed }); play.on = onPlay; stripImgs = play.plays.map((n) => img(PIC[n])); strip.replaceChildren(...stripImgs); }
      if (!first) { trees = place.trees + 1; place.reset(); place.setTrees(trees); } first = false;
      endOk = ok; play.start();
    }),
  };
  window.__copyBooted = true; if (window.__copyGo) window.__copyGo();
}
document.body.classList.add('on');
$('veil').classList.add('off');
if (!framed) document.title = 'ready';
