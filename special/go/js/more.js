// 더: 기다려요 · 안전 · 찾아요 · 숨 쉬어요, 그리고 돌보는 사람의 것(차림은 꾹 눌러 1초).
import { h, esc, holdable } from './ui.js';
import { go } from './app.js';

const IC = {
  wait: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  safe: '<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/></svg>',
  find: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M16 16l5 5"/></svg>',
  breathe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/></svg>',
  set: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  first: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  tips: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
  apps: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
};
// 열린 것만 보인다(관문마다 더해 간다)
const KID = [['wait', '기다려요', '줄어드는 그림과 다음에 올 것'], ['safe', '안전', '멈춰 · 기다려 · 손 잡아요 · 연락 카드'], ['find', '찾아요', '가는 곳에서 찾기 놀이'], ['breathe', '숨 쉬어요', '커졌다 작아지는 빛을 따라']];
const ADULT = [['first', '처음 안내', '30초면 돼요'], ['tips', '이럴 땐 이렇게', '처음엔 안 눌러요 · 한 장만 눌러요 …'], ['apps', '더 많은 말이 필요하면', '문장을 만드는 큰 말판 앱']];
export const READY = new Set(['wait', 'safe', 'find', 'breathe', 'first', 'tips', 'apps']);

export function screen() {
  return {
    mount(el) {
      el.classList.add('scroll');
      const w = h('<div class="wrap"><div class="head"><h1>더</h1></div><div class="list kid"></div><div class="sec"><h2>돌보는 사람</h2><div class="list adult"></div><p class="note">여기 적은 것은 이 폰 안에만 있어요.</p></div></div>');
      el.append(w);
      const row = ([k, t, s], adult) => { const b = h(`<button class="row${adult ? ' adult' : ''}" data-go="${k}"><span class="ic">${IC[k]}</span><span><b>${esc(t)}</b><span class="s">${esc(s)}</span></span></button>`); b.onclick = () => go(k); return b; };
      for (const it of KID) if (READY.has(it[0])) w.querySelector('.kid').append(row(it));
      const set = h(`<button class="row adult" data-go="set"><span class="ic">${IC.set}</span><span><b>차림</b><span class="s">꾹 눌러 열어요(1초) · 판 · 단계 · 한 줄${READY.has('safe') ? ' · 연락 카드 · 남기기' : ''}</span></span></button>`);
      holdable(set, () => go('set'));
      w.querySelector('.adult').append(set);
      for (const it of ADULT) if (READY.has(it[0])) w.querySelector('.adult').append(row(it, true));
    },
  };
}
