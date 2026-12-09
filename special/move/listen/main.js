// 듣고 움직여요. 친구가 한 가지를 말하고(말 + 몸짓 + 카드), 아이가 그 몸짓을 하면 친구가 같은 몸짓으로 답하고 무언가 하나가 생겨 남는다.
// 케이모션의 가라사대에서 가져온 것은 「들은 몸짓을 했다」를 알아보는 것뿐이다. 속임수(말하지 않았을 때 하면 틀림) · 점수 · 시간은 없다.
// 몸짓과 그것을 알아보는 방식, 곳과 두 아이는 따라 하기 놀이의 것(../copy/)을 가져다 쓴다. 그 파일은 고치지 않는다.
import * as THREE from 'three';
import { createStage } from '../landscape/stage.js?v=2';
import { loadCast } from '../copy/actors.js?v=1';
import { createCopy } from '../copy/place.js?v=1';
import { createKit, q, $, sense, voice, puppet } from '../reach/kit.js?v=1';

const kit = createKit({
  title: '듣고 움직여요', capUp: true,
  what: '화면 속 친구가 한 가지를 말합니다. 「손 들어요」 「손 흔들어요」 「손뼉 쳐요」 「앉아요」. 듣고 그 몸짓을 하면 친구가 같은 몸짓으로 답하고, 무언가 하나가 생겨 들판에 남습니다.',
  does: ['친구의 말을 듣고 몸짓을 봅니다.', '같은 몸짓을 합니다(아래 몸짓 카드를 눌러도 됩니다).', '여섯 번이면 끝납니다.'],
  layers: ['말 · 몸짓 · 카드', '말 · 카드', '말만'],
  voice: '소리를 끄면 카드와 친구의 몸짓으로만 갑니다(첫째 층).',
});
const canvas = $('view');
const cast = await loadCast();
const stage = createStage(canvas, { quality: q.get('q') || 'high', width: kit.size()[0], height: kit.size()[1], dpr: kit.size()[2], sense: sense.get() });
stage.define('listen', (s) => createCopy(s, cast, { look: q.get('look'), bloom: 0.16 }));
const place = stage.use('listen');
const applySense = (v) => { stage.applySense(v); place.slow = (v.speed ?? 0) === 0 ? 1.25 : 1; };
sense.on(applySense); applySense(sense.get());
window.addEventListener('resize', () => stage.setSize(...kit.size()));
place.body = kit.body;
const { hero, friend, fx } = place;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// 따라 하기 놀이의 여섯 몸짓 가운데 읽기 쉬운 넷만
const LIST = ['up', 'wave', 'clap', 'squat'], SEQ = ['up', 'wave', 'clap', 'squat', 'wave', 'up'];
const WORD = { up: '손 들어요', wave: '손 흔들어요', clap: '손뼉 쳐요', squat: '앉아요' }, THING = { up: '무지개가', wave: '나비가', clap: '꽃이', squat: '나무가' };

// ── 몸짓 카드: 친구가 그 몸짓을 하는 모습을 이 장면에서 작게 찍은 그림(선 그림이 아니다)
const PIC = {};
{ const full = kit.size(); stage.setSize(300, 400, 1);
  for (const g of LIST) { place.reset(); place.portrait('friend', 19, 0.70); place.fperf.set(g, 1); if (g === 'squat') place.fperf.ph = 0.4; if (g === 'clap') place.fperf.ph = 0; place.settle(g === 'squat' ? 1.7 : 2.2); stage.render(); PIC[g] = kit.grab(canvas, 240, 320); }
  place.portrait(null); place.reset(); stage.setSize(...full); place.settle(0.3); }
const cards = document.createElement('div'); cards.id = 'cards'; cards.className = 'glass ui off'; cards.setAttribute('role', 'group'); cards.setAttribute('aria-label', '몸짓 카드'); document.body.append(cards);
const btn = {};
for (const g of LIST) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', WORD[g]); const im = new Image(); im.src = PIC[g]; im.alt = ''; im.draggable = false; b.append(im); b.addEventListener('click', () => press(g)); cards.append(b); btn[g] = b; }
function showCards(list, glow = null) { for (const g of LIST) { btn[g].classList.toggle('gone', !list.includes(g)); btn[g].style.display = list.length === 1 && !list.includes(g) ? 'none' : ''; btn[g].classList.toggle('glow', g === glow); } cards.classList.toggle('off', !list.length); }

// ── 생긴 것은 남는다. 무지개는 옅게 남고, 꽃은 지지 않고, 나무는 그대로 서 있고, 나비는 다시 날아든다
const keep = { rainbow: 0, bloomTo: place.field.bloom, flies: 0, flyT: 0, trees: 0 };
{ const t = fx.tick; fx.tick = (dt, tt, cam) => { if (keep.rainbow > 0 && !place.calm) fx.rainbow.amount = Math.max(fx.rainbow.amount, keep.rainbow); t(dt, tt, cam); }; }
const treeSpot = (i) => { const s = place.spots.TREE_SPOTS[(i + 1) % place.spots.TREE_SPOTS.length]; return place.spots.G(place.mid.x + s[0], place.mid.z + s[1]); };
function make(g) {
  if (g === 'up') keep.rainbow = Math.min(0.9, keep.rainbow + 0.55);
  if (g === 'clap') { fx.petals.puff(); keep.bloomTo = Math.min(1, keep.bloomTo + 0.2); }
  if (g === 'wave') { fly(); keep.flies++; keep.flyT = 14; }
  if (g === 'squat') fx.sprout.keep(treeSpot(keep.trees++), 0.9, false);
  kit.snd.note(LIST.indexOf(g) + 1, 0.07, 2.0); kit.snd.note(LIST.indexOf(g) + 3, 0.045, 2.4, 0.5);
}
function fly() { place.state.waveCool = 9; fx.butterfly.fly(hero.hand('R', V()).add(V(0, 0.08, 0)), friend.hand('L', V()).add(V(-0.1, 0.12, 0.12))); }

// ── 놀이
const G = { round: 0, state: 'idle', t: 0, g: null, layer: 1, hold: 0, done: 0, said: [], pressT: 0 };
const say = (g) => { G.said.push(g); voice.say(WORD[g]); };
const layerNow = () => (kit.voiceOn ? kit.layer : 1);      // 소리가 꺼져 있으면 카드와 친구의 몸짓으로만(층 1)
const help = kit.ladder((lv) => {
  if (G.state !== 'ask') return; const g = G.g;
  if (lv === 0) { place.guide = null; return; }
  if (lv === 1) { showCards([g], g); place.guide = g; say(g); kit.cap('몸짓 카드가 밝아지고, 주인공의 손이 갈 길에 빛이 놓입니다. 한 번 더 말합니다.', '다른 몸짓을 해도 틀렸다는 표시가 없습니다. 맞는 몸짓이 나올 때까지 그대로 기다립니다.'); }
  if (lv === 2) { place.friendDo(g, { still: 0.4 }); say(g); kit.cap('친구가 그 몸짓을 먼저 해 보입니다.', '말만으로 어려우면 눈으로 볼 것을 하나씩 더합니다.'); }
  if (lv === 3) kit.cap('어른에게 「옆에서 같이 해 주세요」라고 알립니다.', '여기까지 와도 놀이는 멈추지 않고 그대로 기다립니다.');
});
function start() { place.reset(); keep.rainbow = 0; G.round = 0; G.done = 0; G.state = 'gap'; G.t = 1.8; G.said = []; showCards([]); help.reset(); kit.cap('친구가 마주 서 있습니다.', '한 번에 한 가지만 말합니다. 말하지 않았을 때 하면 틀리는 속임수 규칙은 없습니다.'); }
function ask() {
  const g = SEQ[G.round], L = layerNow(); G.g = g; G.layer = L; G.state = 'ask'; G.t = 0; G.hold = 0; help.reset(); say(g);
  if (L === 1) place.friendDo(g, { still: 0.6 });
  showCards(L < 3 ? [g] : (kit.body.on ? [] : LIST));
  const off = !kit.voiceOn ? ' 소리가 꺼져 있어 첫째 층으로 갑니다.' : '';
  if (L === 1) kit.cap(`친구가 「${WORD[g]}」를 말하고 몸짓도 같이 보입니다. 아래에 몸짓 카드가 있습니다.${off}`, '말 · 몸짓 · 카드, 셋이 같은 것을 가리킵니다. 시간 제한이 없습니다.');
  else if (L === 2) kit.cap(`「${WORD[g]}」를 말하고 카드만 보입니다. 친구는 가만히 기다립니다.`, '볼 것을 하나 줄였습니다. 가만히 있으면 친구가 다시 해 보입니다.');
  else kit.cap(`「${WORD[g]}」를 말로만 합니다.${kit.body.on ? '' : ' 몸 인식이 없어 카드 넷 가운데에서 고릅니다.'}`, '다른 몸짓을 해도 조용히 지나갑니다. 틀렸다는 표시가 없습니다.');
}
function success(by) {
  const g = G.g; G.state = 'done'; G.t = 0; G.done++; kit.stats.rounds.push({ g, layer: G.layer, help: help.level, by }); help.reset(); place.guide = null;
  place.friendDo(g, { still: 0.15, dur: 1.3 }); if (by === 'card') place.heroDo(g, { still: 0, dur: 1.2 });
  showCards(G.layer < 3 || !kit.body.on ? [g] : []); make(g);
  kit.cap(`친구가 같은 몸짓으로 답하고, ${THING[g]} 생겨 들판에 남습니다.`, '점수나 별 대신, 해낸 것이 장면에 남습니다. 번쩍임도 큰 소리도 없습니다.');
}
// 카드를 누르면 주인공이 그 몸짓을 한다. 들은 몸짓이면 해낸 것이고, 다른 몸짓이면 조용히 지나간다
function press(g) {
  if (!kit.live) return;
  if (G.state === 'ask' && g === G.g) return success('card');
  if (G.state === 'ask') { place.heroDo(g, { still: 0, dur: 1.2 }); G.pressT = 2.6; }
}
function game(dt) {
  G.t += dt;
  if (G.pressT > 0) { G.pressT -= dt; if (G.pressT <= 0 && G.state === 'ask') place.heroRelease(); }
  if (G.state === 'gap') { G.t -= 2 * dt; if (G.t <= 0) { if (G.round >= SEQ.length) { G.state = 'end'; G.t = 0; place.friendDo('wave', { still: 0.2 }); } else ask(); } }
  else if (G.state === 'ask') {
    help.tick(dt);
    const B = kit.body, g = G.g; let ok = false;
    if (B.seen) { if (g === 'up' || g === 'squat') { G.hold = B.level[g] > 0.5 ? G.hold + dt : 0; ok = G.hold > 0.3; } else if (g === 'wave') ok = B.waving; else if (g === 'clap') ok = B.events.includes('clap'); }
    if (ok) success('body');
  } else if (G.state === 'done') { if (G.t > 5.2) { place.friendRelease(); place.heroRelease(); showCards([]); G.round++; G.state = 'gap'; G.t = 2.0; } }
  else if (G.state === 'end') { if (G.t > 3.2 && !kit.ended) { place.friendRelease(); kit.cap('여섯 번을 마쳤습니다. 생긴 것들이 들판에 남아 있습니다. 아래 그림 둘은 「한 번 더」와 「돌아가기」입니다.', '여섯 번이면 끝납니다. 길게 끌지 않습니다.'); kit.finish(start); } }
  // 남는 것들
  const f = place.field; if (f.bloom < keep.bloomTo) f.bloom = Math.min(keep.bloomTo, f.bloom + dt * 0.05);
  if (keep.flies > 0) { keep.flyT -= dt; if (keep.flyT <= 0) { keep.flyT = 15; fly(); } }
}
kit.onRest = (v) => { place.calm = v; if (v) kit.cap('쉬는 자리입니다. 화면 아무 곳이나 누르면 하던 곳으로 돌아옵니다.', '쉬는 동안에는 시간이 흐르지 않습니다.'); else if (G.state === 'ask') { say(G.g); kit.cap('하던 곳으로 돌아왔습니다. 한 번 더 말합니다.', '쉬고 와도 처음부터 다시 하지 않습니다.'); } };
kit.onLayer = () => { if (kit.started) start(); };
kit.onStart(start);
kit.game = G; kit.place = place; kit.help = help; kit.keep = keep; kit.puppet = puppet;
kit.run(stage, (dt) => { if (kit.live) game(dt); stage.tick(dt); kit.snd.tick({ rainbow: fx.rainbow.now, kite: 0, rolling: false, roll: 0, calm: kit.resting, gust: 0 }); });
