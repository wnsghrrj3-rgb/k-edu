// 시연용 「한 번에 바꾸기」 막대. 막대를 움직이면 같은 화면이 가장 조용한 상태에서 가장 선명한 상태까지 바뀐다.
// 보여 주는 사람(교사 · 시연자)이 쓰는 것이라 아이 화면에는 기본으로 보이지 않는다.
// 켜는 법: 선생님 설정의 「시연 막대 보이기」, 또는 주소에 ?bar. 막대로 바꾼 값은 프로필에 저장하지 않는다.

const KEY = 'kedu-sp:bar';

export const barOn = () => new URLSearchParams(location.search).has('bar') || localStorage.getItem(KEY) === '1';
export const setBar = (on) => {
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* 없음 */ }
  document.dispatchEvent(new CustomEvent('sp-bar'));
};

export function mountSenseBar(root, sense) {
  const el = document.createElement('label');
  el.className = 'sensebar';
  el.innerHTML = '<span>조용하게</span><input type="range" min="0" max="4" step="1" value="0" aria-label="한 번에 바꾸기"><span>선명하게</span>';
  const input = el.querySelector('input');
  root.append(el);

  // 지금 값과 가장 가까운 자리
  const nearest = (s) => {
    let best = 0, gap = Infinity;
    sense.BAR.forEach((b, i) => {
      const g = Math.abs(b.sound - s.sound) + Math.abs(b.motion - s.motion) + Math.abs(b.color - s.color);
      if (g < gap) { gap = g; best = i; }
    });
    return best;
  };
  let moving = false;
  input.addEventListener('input', () => {
    moving = true;
    sense.set(sense.BAR[Number(input.value)]);
    moving = false;
  });
  sense.on((s) => { if (!moving) input.value = nearest(s); });
  const show = () => { el.hidden = !barOn(); };
  document.addEventListener('sp-bar', show);
  show();
  return el;
}
