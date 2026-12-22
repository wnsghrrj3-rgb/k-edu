// 수 세기 — 보여 준 숫자만큼 빵을 접시에 놓고 조림이를 누른다(견본 game.js 의 gameCount 그대로).
// 틀리면 같이 하나씩 센다. 처음 세 판은 빵 아래 1, 2, 3 표시. 첫 판은 조림이가 먼저 보여 준다.
// 견본과 다른 것: 선반의 빵 여섯 → 다섯(한 화면에 누를 것 여섯 이하 — 71 문서 4번) · 선반을 조금 내림(안내 줄에 가리지 않게) · 두 번째 틀리면 답이 빛남 · 여섯 초 가만히 있으면 다시 들려줌.
import * as F from '../frame.js?v=2';
const { J, mk, mv, guide, glow, wobble } = F;
const KNUM = ['', '하나', '둘', '셋', '넷', '다섯'];

export default async function gameCount(t) {
  F.V.preload('count', 'common');
  const targets = [2, 3, 1, 4, 5]; let ri = 0; F.dots(targets.length, 0);
  await J.want(['wave', 'laugh'], t);
  await J.place(250, 628, t);
  mk('div', 'shelf', 760, 216); mk('div', 'mat', 760, 640);
  const SX = (i) => 504 + i * 128, MX = (i) => 500 + i * 130;
  const breads = []; for (let i = 0; i < 5; i++) { const b = mk('img', 'bread', SX(i), 172); b.src = J.img('bun'); b.alt = '빵'; b.dataset.at = 'shelf'; b.dataset.i = i; breads.push(b); }
  const num = mk('div', 'numcard', 250, 186, '');
  const hit = mk('div', 'doghit', 250, 520); hit.setAttribute('aria-label', '조림이');
  const onMat = () => breads.filter((b) => b.dataset.at === 'mat');
  const onShelf = () => breads.filter((b) => b.dataset.at === 'shelf' && b.style.display !== 'none');
  function layout(showBadge) {
    const m = onMat(); m.forEach((b, k) => { mv(b, MX(k), 604); b.style.zIndex = 700; b.dataset.k = k + 1; });
    F.ui.querySelectorAll('.badge').forEach((x) => x.remove()); if (showBadge) m.forEach((b, k) => { const g = mk('div', 'badge', MX(k), 668, String(k + 1)); g.style.zIndex = 710; });
  }
  function toMat(b, badge) { b.dataset.at = 'mat'; b.dataset.order = Date.now() + Math.random(); breads.sort((a, c) => (a.dataset.order || 0) - (c.dataset.order || 0)); layout(badge); const n = onMat().length; F.say('n' + n); }
  function toShelf(b, badge) { b.dataset.at = 'shelf'; delete b.dataset.order; mv(b, SX(+b.dataset.i), 172); b.style.zIndex = ''; glow(b, false); layout(badge); }
  function reset() { breads.forEach((b) => { b.style.display = ''; b.style.transform = ''; toShelf(b, false); }); }
  for (const n of targets) {
    const demo = ri === 0, badge = ri < 3; F.round('count', ri + 1);
    num.innerHTML = '<b>' + n + '</b><span>' + '<i></i>'.repeat(n) + '</span>'; num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop');
    J.setSprite('wave', .14); await F.talk('count.give' + n, 1.3, t); J.setSprite('sit0', .16);
    if (demo) {
      guide('<span class="n">1</span>먼저 조림이가 보여 줘');
      for (let k = 0; k < n; k++) { const b = breads.find((x) => x.dataset.at === 'shelf'); await F.showTap(SX(+b.dataset.i), 172, t); toMat(b, true); await J.wait(.7, t); }
      guide('<span class="n">2</span>다 놓았으면 <b>조림이</b>를 눌러'); await F.showTap(250, 520, t); await J.wait(.5, t);
    } else {
      glow(num, true); guide('빵을 <b>' + n + '</b>개 놓고, <b>조림이</b>를 눌러');
      for (; ;) {
        const c0 = onMat().length; hit.classList.toggle('ready', c0 > 0);
        // 확인 도구용 표시: 모자라면 선반 빵 · 맞으면 조림이 · 넘치면 접시 빵
        F.expect(c0 < n ? onShelf() : c0 === n ? [hit] : onMat());
        const e = await F.tapIdle([...breads.filter((b) => b.style.display !== 'none'), hit], t, 6, () => F.say('count.give' + n));
        if (e !== hit) { if (e.dataset.at === 'shelf') { if (onMat().length < 5) toMat(e, badge); } else toShelf(e, badge); continue; }
        const c = onMat().length; if (c === 0) { wobble(num); F.say('count.tapbread'); continue; }
        if (c === n) break;
        // 틀림: 같이 세어 보기(두 번째부터는 맞게 고칠 빵이 빛난다)
        const missN = F.miss();
        await J.hmm(t); await F.talk('count.together', .9, t);
        const m = onMat(); for (let k = 0; k < m.length; k++) { glow(m[k], true); const g = mk('div', 'badge big', MX(k), 668, String(k + 1)); g.style.zIndex = 720; F.say('n' + (k + 1)); await J.wait(.75, t); glow(m[k], false); }
        wobble(num); await F.talk((c > n ? 'count.over' : 'count.under') + n, 1.2, t); layout(true);
        if (missN >= 2) { const fix = c > n ? onMat().slice(n) : onShelf().slice(0, n - c); fix.forEach((b) => glow(b, true)); }
      }
      glow(num, false); hit.classList.remove('ready'); breads.forEach((b) => glow(b, false));
    }
    // 맞음: 하나씩 먹기
    const m = onMat(); for (let k = 0; k < m.length; k++) { const [mx, my] = J.point(.55, .45); mv(m[k], mx, my); m[k].style.transform = 'translate(-50%,-50%) scale(.1)'; F.say('n' + (k + 1)); J.setSprite(k % 2 ? 'sit0' : 'laugh', .1); J.dog.s = .06; await J.wait(.5, t); m[k].style.display = 'none'; }
    F.ui.querySelectorAll('.badge').forEach((x) => x.remove());
    await J.good(t, true); ri++; F.dots(targets.length, ri); reset(); await J.wait(.4, t);
  }
  await F.bread(t);
}
