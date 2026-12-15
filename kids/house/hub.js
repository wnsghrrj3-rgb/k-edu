// 조림이네 집 — 임시 처음 화면(관문 3). 놀이 셋을 고른다. 큰 단추는 안 한 놀이부터 차례로.
// 관문 4 에서 「현관에서 기다리는 조림이 + 오늘의 놀이 단추 하나」로 바뀐다.
import * as F from './play/frame.js?v=1';
const { J } = F;
const FACE = { count: () => '<img src="' + J.img('bun') + '" alt=""><b>3</b>', 'hangul-build': () => '<span class="han">가</span>', 'eng-act': () => '<span class="en">Sit!</span>' };
export async function hub(t, { games, go }) {
  F.clearUI(); F.guide('놀이를 골라 봐');
  const done = F.load().done;
  const cards = games.map((g, i) => { const c = F.mk('button', 'hubcard', 330 + i * 310, 262, '<div class="face">' + FACE[g.id]() + '</div><div class="ttl">' + g.title + '</div><div class="sub">' + g.sub + '</div>' + (done[g.id] ? '<div class="stamp"></div>' : '')); c.dataset.id = g.id; return c; });
  const playb = F.mk('button', 'play', 1090, 560, F.ICON.play); playb.setAttribute('aria-label', '시작');
  F.expect(playb);
  const tapP = F.tapOf([...cards, playb], t);
  (async () => { F.say('hub.pick'); await J.place(640, 625, t); await J.show('wave', .16, 0, t); await J.wait(1.2, t); J.setSprite('sit0', .18); J.calm(); })().catch(() => {});
  const e = await tapP; const g = games.find((x) => x.id === e.dataset.id) || games.find((x) => !done[x.id]) || games[0];
  e.classList.add('pressed'); await J.wait(.15, t); go(g);
}
