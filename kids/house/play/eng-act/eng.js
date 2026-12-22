// 조림이, 해 봐! — sit, run, jump (견본 game.js 의 gameEng 그대로).
// 새 말은 「듣고 보기 → 직접 시켜 보기」, 그다음 듣고 고르기. 틀린 단추의 동작도 조림이가 해 보인다.
// 견본과 다른 것: 영어 낱말은 천천히 한 번 + 보통 빠르기 한 번(목소리 파일 둘) · 틀린 횟수는 기록에만.
import * as F from '../frame.js?v=2';
const { J, mk, guide, glow, wobble } = F;
const ACT = { sit: { img: 'sit0', say: 'Sit!', ko: '앉아' }, run: { img: 'run2', say: 'Run!', ko: '달려' }, jump: { img: 'jump', say: 'Jump!', ko: '뛰어' } };
async function doAct(a, t) {
  if (a === 'sit') { await J.sitDown(t); await J.wait(.5, t); }
  else if (a === 'run') { const to = J.dog.x < 640 ? 930 : 350; await J.go(to, 655, 'run', t); J.setSprite('side0', .14); await J.wait(.2, t); }
  else { await J.sitDown(t); await J.hopUp(t, 130); await J.wait(.15, t); }
}
async function ready(t) { const n = J.dog.sprite; if (n !== 'side0') { if (J.FRONT(n) || /^side/.test(n)) await J.standUp(t); else await J.step('side0', .16, t); } }

export default async function gameEng(t) {
  F.V.preload('eng-act', 'common');
  const rounds = [['learn', 'sit'], ['learn', 'run'], ['quiz', 'run'], ['quiz', 'sit'], ['learn', 'jump'], ['quiz', 'jump'], ['quiz', 'sit'], ['quiz', 'run']]; let ri = 0; F.dots(rounds.length, 0);
  await J.want(['run0', 'run1', 'run2', 'run3', 'jump', 'laugh', 'wink'], t);
  await J.place(640, 655, t); const known = []; const word = mk('button', 'word2', 292, 232, ''); word.setAttribute('aria-label', '다시 듣기'); let btns = [];
  const BX = (i) => 612 + i * 215, BY = 232;
  function drawBtns() { btns.forEach((b) => b.remove()); btns = known.map((k, i) => { const b = mk('button', 'actbtn', BX(i), BY, '<img src="' + J.img(ACT[k].img) + '" alt=""><span>' + ACT[k].say.replace('!', '') + '</span>'); b.dataset.a = k; return b; }); }
  // 낱말 듣기: 천천히 한 번, 보통 빠르기 한 번
  let wordSeq = 0;
  async function sayWord(a, withKo) {
    const my = ++wordSeq;
    word.innerHTML = '<i></i>' + ACT[a].say + (withKo ? '<small>= ' + ACT[a].ko + '</small>' : ''); word.classList.add('talk');
    await Promise.all([(async () => { const k = F.V.log.asked.length; await F.say('en_slow.' + a); if (my === wordSeq && F.V.log.asked.length === k + 1) await F.say('en.' + a); })(), J.wait(.9, t)]);      // 그사이 다른 말을 했으면 보통 빠르기는 건너뛴다
    if (my === wordSeq) word.classList.remove('talk');
  }
  for (const [kind, a] of rounds) {
    F.round('eng-act', ri + 1);
    if (kind === 'learn') {
      known.push(a); drawBtns(); const n = known.length, bi = known.indexOf(a), b = btns[bi]; b.classList.add('new');
      await ready(t);
      // 1. 듣고 보기
      guide('<span class="n">1</span>새 말이야. 듣고 조림이를 봐'); await F.talk('eng.ko_' + a, 1.3, t); await sayWord(a, true); glow(b, true);
      await doAct(a, t); await sayWord(a, true); glow(b, false);
      // 2. 직접 시켜 보기
      await ready(t); guide('<span class="n">2</span>이번엔 네가 시켜 봐. <b>' + ACT[a].say.replace('!', '') + '</b> 그림을 눌러'); F.say('eng.try'); F.nudge(BX(bi), BY); glow(b, true);
      F.expect(b); await F.tapIdle([b], t, 6, () => F.say('eng.try')); F.stopNudge(); glow(b, false); await sayWord(a, true); await doAct(a, t); await J.good(t, false);
    } else {
      await ready(t); guide('잘 듣고, 들은 말의 그림을 눌러'); sayWord(a, false).catch(() => {}); let miss = 0;
      for (; ;) {
        F.expect(btns.find((x) => x.dataset.a === a));
        const e = await F.tapIdle([...btns, word], t, 6, () => F.say('en.' + a));
        if (e === word) { sayWord(a, false).catch(() => {}); continue; }
        if (e.dataset.a === a) { glow(e, true); guide('맞아! <b>' + ACT[a].say + '</b> = ' + ACT[a].ko); await doAct(a, t); glow(e, false); break; }
        miss = F.miss(); wobble(e); guide('그건 <b>' + ACT[e.dataset.a].say + '</b> (' + ACT[e.dataset.a].ko + ') 이야'); F.say('en.' + e.dataset.a); await doAct(e.dataset.a, t); await J.front(t); await J.hmm(t); await ready(t);
        guide('다시 들어 봐. 들은 말의 그림을 눌러'); if (miss >= 2) glow(btns.find((x) => x.dataset.a === a), true); sayWord(a, false).catch(() => {});
      }
      btns.forEach((x) => glow(x, false)); await J.front(t); await J.good(t, ri === rounds.length - 1);
    }
    ri++; F.dots(rounds.length, ri); await J.wait(.3, t);
  }
  await F.bread(t);
}
