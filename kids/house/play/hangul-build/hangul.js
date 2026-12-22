// 글자 만들기 — ㄱ ㄴ ㄷ + ㅏ (견본 game.js 의 gameHangul 그대로).
// 만들기 셋 → 그 글자로 시작하는 그림 고르기 → 조림이에게 글자 물어 오게 하기 둘. 낱말 그림(가방 · 나비 · 다람쥐)은 임시 그림 글자.
// 견본과 다른 것: 그림 고르기 · 물어 오기에도 두 번째 틀리면 답이 빛남 · 여섯 초 가만히 있으면 다시 들려줌.
import * as F from '../frame.js?v=2';
const { J, mk, mv, guide, glow, wobble } = F;
const SYL = { '가': { c: 'ㄱ', w: '가방', e: '🎒', r: 'ga' }, '나': { c: 'ㄴ', w: '나비', e: '🦋', r: 'na' }, '다': { c: 'ㄷ', w: '다람쥐', e: '🐿️', r: 'da' } };
const RC = { 'ㄱ': 'ga', 'ㄴ': 'na', 'ㄷ': 'da' };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const SPEAKER = '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z" fill="#ef6f5a"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#ef6f5a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';

export default async function gameHangul(t) {
  F.V.preload('hangul-build', 'common');
  const rounds = [['build', '가', true], ['build', '나'], ['build', '다'], ['word', '나'], ['fetch', '가'], ['fetch', '다']]; let ri = 0; F.dots(rounds.length, 0);
  await J.want(['bag0', 'bag1', 'bag2', 'bag3', 'run0', 'run1', 'run2', 'run3', 'sniff', 'laugh', 'wink'], t);
  // 조림이가 가방을 물고 와
  const { dog } = J;
  dog.x = -300; dog.y = 626; dog.flip = 1; dog.sprite = 'bag0'; dog.prev = null; dog.fade = 1; F.say('han.intro');
  await J.go(230, 626, 'bag', t); J.setSprite('bag1', .12); await J.wait(.5, t); const [bx, by] = J.point(.88, .5); J.sparks(bx + 30, by - 30); J.fx('puff', bx, by, null, { '--dx': '3cqw' }); await J.sitDown(t);
  for (const [kind, s, demo] of rounds) {
    const info = SYL[s]; F.round('hangul-build', ri + 1);
    if (kind === 'build') {
      const blk = mk('div', 'block', 600, 285, '<span class="slot"></span><span class="vow">ㅏ</span>');
      const pic = mk('div', 'pic', 900, 285, '<em>' + info.e + '</em><span><b>' + s + '</b>' + info.w.slice(1) + '</span>');
      const order = demo ? ['ㄱ', 'ㄴ', 'ㄷ'] : shuffle(['ㄱ', 'ㄴ', 'ㄷ']); const tiles = order.map((c, i) => { const b = mk('button', 'tile', 470 + i * 170, 560, c); b.dataset.c = c; return b; });
      await F.talk('han.word_' + info.r, 1.6, t);
      let pick;
      if (demo) { guide('<span class="n">1</span>먼저 조림이가 보여 줘'); pick = tiles.find((x) => x.dataset.c === info.c); await J.wait(.3, t); await F.showTap(470 + order.indexOf(info.c) * 170, 560, t); }
      else {
        glow(blk, true); guide('<b>' + info.w + '</b>의 <b>' + s + '</b> — 빈칸에 들어갈 글자를 눌러'); let miss = 0;
        for (; ;) {
          const right = tiles.find((x) => x.dataset.c === info.c); F.expect(right);
          const e = await F.tapIdle(tiles.filter((x) => !x.classList.contains('dim')), t, 6, () => F.say('han.word_' + info.r));
          if (e.dataset.c === info.c) { pick = e; break; }
          miss = F.miss(); wobble(e); e.classList.add('dim'); F.say('han.miss_' + info.r + '_' + RC[e.dataset.c]); await J.hmm(t); if (miss >= 2) glow(right, true);
        }
        glow(blk, false);
      }
      mv(pick, 555, 285); pick.classList.add('fly'); await J.wait(.45, t); pick.remove(); blk.innerHTML = '<span class="whole">' + s + '</span>'; blk.classList.add('made');
      await F.talk('han.blend_' + info.r, 1.5, t); F.say('han.w_' + info.r); guide('<b>' + info.c + '</b> + <b>ㅏ</b> = <b>' + s + '</b>');
      await J.good(t, false); tiles.forEach((x) => x.remove()); blk.remove(); pic.remove();
    } else if (kind === 'word') {
      const blk = mk('div', 'block made', 640, 250, '<span class="whole">' + s + '</span>');
      const ks = shuffle(Object.keys(SYL)); const cards = ks.map((k, i) => { const b = mk('button', 'piccard', 440 + i * 200, 540, '<em>' + SYL[k].e + '</em>'); b.dataset.k = k; return b; });
      F.say('han.q_' + info.r); glow(blk, true); guide('<b>' + s + '</b>로 시작하는 그림을 눌러');
      const ok = cards.find((x) => x.dataset.k === s);
      for (; ;) {
        F.expect(ok);
        const e = await F.tapIdle(cards.filter((x) => !x.classList.contains('dim')), t, 6, () => F.say('han.q_' + info.r));
        F.say('han.w_' + SYL[e.dataset.k].r); if (e.dataset.k === s) break;
        const miss = F.miss(); wobble(e); e.classList.add('dim'); await J.hmm(t); if (miss >= 2) glow(ok, true);
      }
      glow(blk, false); ok.innerHTML += '<span><b>' + s + '</b>' + info.w.slice(1) + '</span>'; glow(ok, true); await J.wait(.8, t); await J.good(t, false); cards.forEach((x) => x.remove()); blk.remove();
    } else {      // 물어 오기
      const ks = shuffle(Object.keys(SYL)); const xs = [560, 790, 1020]; const cards = ks.map((k, i) => { const b = mk('button', 'sylcard', xs[i], 610, k); b.dataset.k = k; b.dataset.x = xs[i]; return b; });
      const want = mk('button', 'want', 230, 262, SPEAKER); want.setAttribute('aria-label', '다시 듣기');
      const right = cards.find((x) => x.dataset.k === s); let miss = 0;
      guide('조림이가 물어 올 글자 <b>' + s + '</b>를 눌러');
      for (; ;) {
        F.say('han.fetch_' + info.r); want.classList.remove('pop'); void want.offsetWidth; want.classList.add('pop');
        F.expect(right);
        const e = await F.tapIdle([...cards.filter((c) => !c.classList.contains('dim')), want], t, 6, () => F.say('han.fetch_' + info.r)); if (e === want) continue;
        const cx = +e.dataset.x; await J.go(cx - 150, 628, 'run', t); dog.flip = 1; F.say('han.s_' + SYL[e.dataset.k].r);
        if (e.dataset.k === s) { J.setSprite('side0', .12); mv(e, cx - 60, 560); await J.wait(.35, t); dog.flip = -1; mv(e, 330, 560); await J.go(230, 628, 'walk', t); dog.flip = 1; await J.sitDown(t); glow(e, true); break; }
        miss = F.miss(); J.setSprite('sniff', .14); dog.flip = -1; await J.wait(.2, t); dog.flip = 1; wobble(e); e.classList.add('dim'); await J.wait(.7, t); await J.go(230, 628, 'walk', t); dog.flip = 1; await J.sitDown(t); await J.hmm(t);
        if (miss >= 2) glow(right, true);
      }
      await J.good(t, true); cards.forEach((x) => x.remove()); want.remove();
    }
    ri++; F.dots(rounds.length, ri); await J.wait(.3, t);
  }
  await F.bread(t);
}
