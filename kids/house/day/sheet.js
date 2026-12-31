// 집 지도 위에 뜨는 판 하나. open(t, 모양, 안의 것) → { el, wait } : data-a 가 붙은 것을 누르면 그 값, 판 밖을 누르면 ''. 판이 떠 있는 동안 뒤의 것은 눌리지 않는다
import * as F from '../play/frame.js?v=75';
export function open(t, cls, html, { shut = true } = {}) {
  const w = F.mk('div', 'sheetw full', 0, 0, `<div class="sheet ${cls}">${html}</div>`), el = w.firstChild; w.style.cssText = 'left:0;top:0;width:100%;height:100%;transform:none;z-index:975';
  const close = () => { w.classList.add('out'); setTimeout(() => w.remove(), 200 / F.J.speed); };
  // 한 번 기다린다. keep 이면 고른 뒤에도 판이 남는다
  const wait = ({ keep = false } = {}) => new Promise((res) => { const h = (e) => { const b = e.target.closest('[data-a]'); if (e.target === w ? !shut : !b || b.disabled) return; e.stopPropagation(); w.removeEventListener('click', h); F.V.stop(); if (!keep) close(); res(b && e.target !== w ? b.dataset.a : ''); }; w.addEventListener('click', h); }).then((v) => { F.chk(t); return v; });
  w.addEventListener('pointerdown', (e) => e.stopPropagation()); requestAnimationFrame(() => w.classList.add('in')); return { el, wait, close };
}
