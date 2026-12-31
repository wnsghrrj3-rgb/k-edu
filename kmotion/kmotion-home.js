/* 케이모션 홈 단추 — 모든 활동 화면 왼쪽 위에 늘 떠 있는 「🏠 케이모션 홈」 (2026-12-31 준호)
 * 새 활동을 만들면 <body> 끝에 <script src="/kmotion/kmotion-home.js"></script> 한 줄.
 * - 시작 전·하는 중·끝난 뒤·전체 화면 모두에서 보인다(전체 화면이면 그 요소 안으로 옮겨 붙는다).
 * - 예전의 작은 「← 케이모션」 링크는 숨기고, 다른 곳으로 가는 뒤로 링크는 단추 아래로 내린다.
 * - 왼쪽 위에 점수판이 있는 활동은 점수판을 단추 폭만큼 비켜 준다. */
(function () {
  if (document.getElementById('kmHome')) return;
  const HOME = '/kmotion/';
  const at = h => new URL(h, location.href).pathname.replace(/index\.html$/, '');
  const old = ['./', '../'].filter(h => at(h) === HOME);
  let css = `
#kmHome{position:fixed!important;left:calc(12px + env(safe-area-inset-left,0px));top:calc(10px + env(safe-area-inset-top,0px));z-index:2147483000;
  display:inline-flex;align-items:center;gap:6px;height:44px;margin:0;padding:0 16px 0 12px;box-sizing:border-box;border-radius:999px;border:2px solid #0b1220;
  background:#fff;color:#0b1220;font:800 16px/1 'Pretendard',-apple-system,'Noto Sans KR',system-ui,sans-serif;letter-spacing:0;white-space:nowrap;
  text-decoration:none;text-shadow:none;box-shadow:0 3px 12px rgba(0,0,0,.35);cursor:pointer;pointer-events:auto;touch-action:manipulation;opacity:1}
#kmHome:hover{background:#ffd35c}
#kmHome:focus-visible{outline:4px solid #4de1ff;outline-offset:2px}
:root{--km-home:176px}
@media (max-width:700px){#kmHome .w{display:none}:root{--km-home:96px}}
@media print{#kmHome{display:none}}
.hud .top,.hud-top,.topbar,.rtop,header.top,.maphead,.studio-header,.mw-map-top{padding-left:var(--km-home)!important;box-sizing:border-box}
.mw-bars{top:64px!important}
@media (max-width:1200px){.hud .trip .bar{width:18vw!important}.hud .top .stat{min-width:0;padding-left:12px;padding-right:12px}.hud .stat b{white-space:nowrap}}
.board{max-width:calc(100vw - 2*var(--km-home))}
`;
  for (const h of old) css += `a[href="${h}"]:not(.brand):not(#kmHome){visibility:hidden!important}a.back[href="${h}"],a.mw-back[href="${h}"],a.ghostbtn[href="${h}"]{display:none!important}\n`;
  if (!old.includes('../')) css += `a.back[href="../"]{top:66px!important;left:18px!important;opacity:1!important}\n`;
  if (at('./') === HOME + 'taste/') css += '#quit{left:var(--km-home)!important;top:14px!important}\n';
  if (at('./') === HOME + 'lab/') css += '.note{top:66px!important}\n';
  if (/\/lab\/fx/.test(location.pathname)) css += '#panel{top:64px!important}\n';
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const a = document.createElement('a');
  a.id = 'kmHome'; a.setAttribute('aria-label', '케이모션 홈으로');
  a.href = HOME + (new URLSearchParams(location.search).has('mouse') ? '?mouse=1' : '');
  a.innerHTML = '<span aria-hidden="true">🏠</span><span><span class="w">케이모션 </span>홈</span>';
  // 게임이 화면 전체의 누름을 받아 가는 활동이 있어, 단추 누름은 게임에 넘기지 않는다
  for (const e of ['pointerdown', 'mousedown', 'touchstart', 'click']) a.addEventListener(e, ev => ev.stopPropagation(), { passive: true });
  const place = () => (document.fullscreenElement || document.body).appendChild(a);
  document.addEventListener('fullscreenchange', place);
  place();
})();
