// 7 시키기 — 그림 단추를 누르면 조림이가 그 동작을 한다. (넷째 묶음 「조림이, 해 봐!」의 흐름과 말)
// 판: { k: 'learn'|'quiz', a: 동작, known: [단추에 보일 동작…] } 말 · 뜻은 ACTS 에 있다. ko: true 면 한글 쪽지(「앉아」)
import { J, F, mk, card, move, face, glow, wobble, guide, gone, leave, sfx, Place, lay, DOG, Z, UI } from './kit.js?v=74';
import { j } from '../../course/words.js?v=74';
const box = (f, x, y, w, z) => { const e = card(f, x, y, { w, tag: 'div', cls: 'thing', z }); return e; };
const spot = async (kind, t) => { await J.go(640, 600, 'walk', t); await J.sitDown(t); if (kind === 'in') { const b = box('prop.box', 640, 618, 330, 740); sfx('thud'); J.dog.s = -.1; await J.wait(1.1, t); b.remove(); } else if (kind === 'on') { J.setSprite('jump', .06, .12); await J.tween(.4, (p) => { J.dog.hop = 150 * Math.sin(p * 1.57); }, t); const b = box('prop.box', 640, 590, 260, 500); J.setSprite('sit0', .1); await J.tween(1.1, () => { J.dog.hop = 118; }, t); b.remove(); } else { await J.lieDown(t); const b = mk('div', 'table2', 640, 520, '<i></i><b></b><b></b>'); b.style.zIndex = 740; await J.wait(1.2, t); b.remove(); await J.sitDown(t); } };
const wash = async (u, v, t) => { await J.front(t); for (let i = 0; i < 6; i++) { const [x, y] = J.point(u, v); J.fx('drop', x + (Math.random() - .5) * 60, y - 10); const b = mk('div', 'foam', x + (Math.random() - .5) * 80, y + (Math.random() - .5) * 50); setTimeout(() => b.remove(), 900 / J.speed); if (i % 2 === 0) sfx('bubble'); await J.wait(.2, t); } J.setSprite('laugh', .12); await J.wait(.5, t); J.setSprite('sit0', .16); };
const sky = async (w, t) => { Place.setWeather(w); Place.sleepToys(); await J.front(t); if (w === 'rain') { sfx('water'); J.setSprite('sit2', .06, .15); } else if (w === 'snow') { J.setSprite('laugh', .12); } else { sfx('tweet'); J.setSprite('wink', .12); } await J.wait(1.2, t); J.setSprite('sit0', .16); };
const mood = (s, w) => async (t) => { await J.front(t); await J.show(s, .16, 0, t); await J.wait(w || 1.2, t); };
const A = (en, ko, img, go, o) => ({ say: 'en:' + en, one: 'en1:' + en, w: en, ko, img, go, ...o });
export const ACTS = {
  sit: A('Sit!', '앉아', 'jo:sit0', async (t) => { await J.sitDown(t); await J.wait(.5, t); }),
  run: A('Run!', '달려', 'jo:run2', async (t) => { await J.go(J.dog.x < 640 ? 930 : 350, 655, 'run', t); J.setSprite('side0', .14); await J.wait(.2, t); }),
  jump: A('Jump!', '뛰어', 'jo:jump', async (t) => { await J.sitDown(t); await J.hopUp(t, 130); await J.wait(.15, t); }),
  sleep: A('Sleep.', '자', 'jo:sleep', async (t) => { await J.sitDown(t); await J.show('sleep', .2, 0, t); const [x, y] = J.point(.7, 0); J.fx('word', x, y - 20, '쿨쿨'); await J.wait(1.4, t); await J.sitDown(t); }),
  eat: A('Eat.', '먹어', 'jo:br2', async (t) => { await J.want(['br0', 'br2', 'br3'], t); await J.sitDown(t); const [x, y] = J.point(1.05, .75), b = box('card.bread', x, y, 90, 730); await J.wait(.3, t); J.setSprite('br2', .14); await J.wait(.6, t); b.remove(); J.setSprite('br3', .14); for (let i = 0; i < 3; i++) { J.fx('crumb', ...J.point(.72, .5), null, { '--dx': '3cqw', '--dy': '4cqw' }); await J.wait(.25, t); } }),
  hi: A('Hi!', '안녕(만날 때)', 'jo:wave', async (t) => { sfx('doorbell'); await J.place(640, 640, t); await J.show('wave', .14, 0, t); await J.wait(1.2, t); }),
  bye: A('Bye!', '안녕(헤어질 때)', 'jo:bow', async (t) => { await J.front(t); await J.show('bow', .14, 0, t); await J.wait(.9, t); await J.go(1080, 640, 'walk', t); sfx('thud'); await J.wait(.3, t); await J.go(760, 640, 'walk', t); }),
  in: A('In!', '안에', 'word.jo_in', (t) => spot('in', t)), on: A('On!', '위에', 'word.jo_on', (t) => spot('on', t)), under: A('Under!', '아래에', 'word.jo_under', (t) => spot('under', t)),
  happy: A('Happy!', '기뻐', 'jo:laugh', mood('laugh')), sad: A('Sad.', '슬퍼', 'jo:sit3', mood('sit3')), sleepy: A('Sleepy.', '졸려', 'jo:sleep', mood('sleep')), hungry: A('Hungry.', '배고파', 'jo:br3', mood('br3')),
  ear: A('Wash the ear!', '귀를 씻어', 'card.ear', (t) => wash(.22, .34, t)), nose: A('Wash the nose!', '코를 씻어', 'card.nose', (t) => wash(.58, .36, t)), hand: A('Wash the hand!', '손을 씻어', 'card.hand', (t) => wash(.6, .88, t)), tail: A('Wash the tail!', '꼬리를 씻어', 'card.tail', (t) => wash(.12, .82, t)),
  sun: A('Sun!', '해', 'card.sun', (t) => sky('sunny', t)), rain: A('Rain!', '비', 'card.rain', (t) => sky('rain', t)), snow: A('Snow!', '눈', 'card.snow', (t) => sky('snow', t)),
  go: A("Let's go!", '가자', 'jo:walk1', async (t) => { await J.go(J.dog.x < 640 ? 940 : 340, 650, 'walk', t); J.setSprite('side0', .14); await J.wait(.2, t); }), stop: A('Stop!', '멈춰', 'word.stop', async (t) => { const to = J.dog.x < 640 ? 760 : 520; await J.go(to, 650, 'run', t); await J.sitDown(t); J.fx('word', ...J.point(.6, 0), '딱!'); await J.wait(.5, t); }),
};
const KO = { sit: '앉아', jump: '뛰어', sleep: '자', run: '가', eat: '먹어' };
async function ready(t) { const n = J.dog.sprite; if (n !== 'side0') { if (J.FRONT(n) || /^side/.test(n)) await J.standUp(t); else await J.step('side0', .16, t); } }
const sayOf = (r, a) => (r.ko ? KO[a] + '!' : ACTS[a].say), oneOf = (r, a) => (r.ko ? KO[a] + '!' : ACTS[a].one), wordOf = (r, a) => (r.ko ? KO[a] : ACTS[a].w);
const learnSay = (a) => j(a.ko.replace(/\(.*/, ''), '는') + ' 영어로';
const quizSay = (r) => (r.ko ? '쪽지를 읽고 맞는 그림을 눌러.' : null);
export async function run(c, r) {
  const { t } = c, n = r.known.length; // 낱말과 그림이 들어오는 동안 조림이는 가운데로 온다(빈 무대로 기다리지 않게)
  const come = J.dog.x < -100 || J.dog.x > 1380 ? J.place(...DOG.mid, t) : Math.abs(J.dog.x - DOG.mid[0]) > 40 ? J.go(...DOG.mid, 'run', t) : null; const act = ACTS[r.a];
  // 위 한 줄: 낱말 단추(다시 듣기) + 그림 단추 하나에서 셋을 통째로 가운데에
  const WW = 330, BW = n > 3 ? 172 : 200, G = 26, tot = WW + n * (BW + G), WX = 640 - tot / 2 + WW / 2, WY = (Z.top[2] + Z.top[3]) / 2, BP = lay([WX + WW / 2 + G, 640 + tot / 2, Z.top[2], Z.top[3]], n, { w: BW, h: 184, gap: G });
  const word = mk('button', 'word2' + (r.ko ? ' kw' : '') + (!r.ko && act.w.length > 7 ? ' long' : ''), WX, WY, ''); word.setAttribute('aria-label', '다시 듣기'); word.style.visibility = 'hidden'; word._x = WX; word._y = WY;
  const B = r.known.map((k, i) => { const e = card(r.ko && r.k === 'learn' ? 'txt:' + KO[k] : r.ko ? ACTS[k].img : `tag:${ACTS[k].img}|${ACTS[k].w.replace(/[!.]/g, '')}`, BP[i].x, BP[i].y, { w: BP[i].w, h: BP[i].h, cls: 'act' }); e._k = k; return e; }), right = B.find((e) => e._k === r.a);
  const show = (withKo) => { word.style.visibility = ''; word.innerHTML = '<i></i>' + wordOf(r, r.a) + (withKo && !r.ko ? '<small>' + act.ko + '</small>' : ''); };
  const hear = async (withKo) => { show(withKo); word.classList.add('talk'); await F.talk(sayOf(r, r.a), .9, t); word.classList.remove('talk'); };
  if (r.k === 'learn') {
    await Promise.all([come, c.enter()]); if (c.i === 0) { guide(UI.demo); await c.talk(UI.demo, .4); }
    right.classList.add('new'); await ready(t); const s1 = r.say || learnSay(act); c.html = r.g || '듣고 조림이를 봐'; guide('<span class="n">1</span>' + c.html);
    if (!r.ko) await c.talk(s1, .6); await hear(true); glow(right, true); await act.go(t); await hear(true); glow(right, false);
    await ready(t); await J.wait(.8, t); c.line = '그림을 눌러서 시켜 봐.'; c.html = '이번엔 네가 시켜 봐. 그림을 눌러'; guide('<span class="n">2</span>' + c.html); c.say(c.line); F.nudge(right._x, right._y); glow(right, true); F.expect(right); await F.tapIdle([right], t, 6, (one) => { c.again(); if (one) F.nudge(right._x, right._y); }); F.stopNudge(); glow(right, false); await hear(true); await act.go(t); await c.right();
  } else {
    await Promise.all([come, c.enter()]); await ready(t); c.line = r.ko ? quizSay(r) : act.say; c.html = r.ko ? '쪽지를 읽고 맞는 그림을 눌러' : '잘 듣고, 들은 말의 그림을 눌러'; guide(c.html); show(); if (r.ko) c.say(c.line); else hear(false).catch(() => {});
    for (;;) {
      const e = await c.pick([...B, word], right); if (e === word) { hear(false).catch(() => {}); continue; }
      if (e === right) { glow(e, true); guide('맞아! <b>' + wordOf(r, r.a) + '</b>'); c.say(oneOf(r, r.a)); await act.go(t); await F.V.idle(); glow(e, false); break; }
      wobble(e); guide(UI.thatIs(wordOf(r, e._k))); await c.talk(oneOf(r, e._k), .3); await ACTS[e._k].go(t); await J.front(t); await c.wrong({}); await ready(t); c.again();
    }
    await J.front(t); await c.right(c.i === c.n - 1);
  }
  leave(word, B);
}
export const lines = (r) => [r.k === 'learn' && !r.ko ? r.say || learnSay(ACTS[r.a]) : null, '그림을 눌러서 시켜 봐.', UI.demo, quizSay(r), sayOf(r, r.a), ...r.known.map((k) => oneOf(r, k))];
void face; void move;
