/* 모둠 놀이판 실수 막기 — 여럿이 한 화면을 만질 때 일어나는 사고를 막는다(설계 10장).
 * 확대(두 손가락 벌리기 · 두 번 두드리기 · Ctrl+휠) · 당겨서 새로고침 · 길게 눌러 뜨는 메뉴 · 글자 골라짐 · 끌어 놓기 · 화면 꺼짐(wakeLock) · 전체 화면.
 * 가장자리 쓸어 뒤로 가기는 브라우저가 막게 두지 않는 기기가 있다 — overscroll-behavior 로 막을 수 있는 데까지만 막는다(못 막는 기기는 전체 화면이 답). */
const CSS = `html,body{overscroll-behavior:none;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;overflow:hidden;position:fixed;inset:0;width:100%;height:100%}img,a,canvas{-webkit-user-drag:none;user-drag:none}`;
export function guard({ wake = true } = {}){
  const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
  let vp = document.querySelector('meta[name=viewport]'); if (!vp) { vp = document.createElement('meta'); vp.name = 'viewport'; document.head.appendChild(vp); } vp.content = 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
  const stop = e => e.preventDefault(), opt = { passive: false };
  for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'contextmenu', 'dragstart', 'selectstart']) addEventListener(k, stop, opt);
  addEventListener('touchmove', stop, opt);                                              // 당겨서 새로고침 · 두 손가락 확대(끌기는 pointer 로 받는다)
  addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, opt);
  let lastEnd = 0; addEventListener('touchend', e => { const now = Date.now(); if (now - lastEnd < 320 && e.cancelable && !(e.target.closest && e.target.closest('button,a,[data-tap]'))) e.preventDefault(); lastEnd = now; }, opt);   // 두 번 두드려 확대
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['+', '-', '=', '0'].includes(e.key)) e.preventDefault(); });
  let lock = null; const askWake = async () => { if (!wake || lock || !navigator.wakeLock) return; try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } catch (_) {} };
  addEventListener('pointerdown', askWake, { once: true }); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') askWake(); });
  const st = { zoomTried: 0 }; if (window.visualViewport) visualViewport.addEventListener('resize', () => { if (visualViewport.scale > 1.01) st.zoomTried++; });
  const api = { st, canFull: !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen),
    full: async () => { const d = document.documentElement; try { if (document.fullscreenElement) await document.exitFullscreen(); else await (d.requestFullscreen ? d.requestFullscreen({ navigationUI: 'hide' }) : d.webkitRequestFullscreen()); } catch (_) {} } };
  window.__padGuard = api; return api; }
