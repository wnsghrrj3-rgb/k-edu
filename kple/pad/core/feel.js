/* 모둠 놀이판 손맛 — 손맛 규격(설계 8장)을 한 곳에서. 수치는 FEEL 상수.
 *   닿음: 만진 것이 6% 커지고 밝아짐 · 「톡」 · 떨림 8ms            feel.touch(el, 손가락)   feel.untouch(el)
 *   해냄: 멈칫 60ms → (부른 쪽의 큰 움직임) · 물방울 12~20 · 화면 흔들림 5px 120ms · 떨림 20ms   await feel.hit(x, y, { n, semis })
 *   헛손질: 낮고 짧은 소리 · 떨림 40ms 두 번                         feel.miss()
 *   승부: 느린 화면 0.4배 300ms · 떨림 80ms                          await feel.slow()
 * 재는 값은 window.__padFeel 에 남는다(도구 feel.mjs 가 읽는다): { k: 'touch', lag(닿음 → 첫 변화 ms) } · { k: 'hitstop', ms }.
 * 물방울은 화면 위 2D 효과(물체가 아님)라 코드로 그린다. */
export const FEEL = { TOUCH_SCALE: 1.06, TOUCH_BRIGHT: 1.14, TOUCH_MS: 8, HITSTOP_MS: 60, SHAKE_PX: 5, SHAKE_MS: 120, DROPS: [12, 20], HIT_MS: 20, MISS_MS: [40, 60, 40], SLOW: .4, SLOW_MS: 300, WIN_MS: 80, LOCK_MS: 1000 };
const CSS = `.pad-touch{scale:var(--pad-touch,1.06);filter:brightness(1.14) drop-shadow(0 0 10px rgba(255,236,170,.9))!important;transition:scale .04s,filter .04s}   /* scale 은 transform 과 따로라, 놀이가 끄는 동안 넣는 translate 를 덮지 않는다 */
#pad-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30}
.pad-shake{animation:padshake var(--pad-shake-ms,120ms) linear}@keyframes padshake{0%{transform:translate(0,0)}20%{transform:translate(var(--pad-shake,5px),calc(var(--pad-shake,5px) * -.6))}40%{transform:translate(calc(var(--pad-shake,5px) * -1),calc(var(--pad-shake,5px) * .5))}60%{transform:translate(calc(var(--pad-shake,5px) * .7),calc(var(--pad-shake,5px) * .7))}80%{transform:translate(calc(var(--pad-shake,5px) * -.5),calc(var(--pad-shake,5px) * -.4))}100%{transform:translate(0,0)}}`;
export function createFeel({ stage = null, sound = null, shakeEl = null } = {}){
  const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); document.documentElement.style.setProperty('--pad-touch', FEEL.TOUCH_SCALE);
  const fx = document.createElement('canvas'); fx.id = 'pad-fx'; document.body.appendChild(fx); const g = fx.getContext('2d'); let drops = [], raf = 0, lastT = 0;
  const log = window.__padFeel = window.__padFeel || []; const push = o => { log.push(o); if (log.length > 400) log.shift(); };
  const buzz = p => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p); } catch (_) {} };   // 첫 터치 전에는 떨지 않는다(브라우저가 막고 콘솔에 적는다)
  const st = { speed: 1, base: 1, stops: 0 };   // base = 평소 빠르기(시험에서 빨리 돌릴 때 올린다)
  const setSpeed = k => { st.speed = k; if (stage) stage.st.speed = k * st.base; };
  function size(){ const d = Math.min(2, devicePixelRatio || 1); fx.width = innerWidth * d; fx.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); } size(); addEventListener('resize', size);
  function tick(now){ const dt = Math.min(.05, (now - lastT) / 1000) * (st.speed || .0001); lastT = now; g.clearRect(0, 0, innerWidth, innerHeight);
    for (const d of drops) { d.vy += 1500 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt; const a = Math.max(0, Math.min(1, d.life * 2.2)); g.globalAlpha = a; g.fillStyle = d.c; g.beginPath(); g.ellipse(d.x, d.y, d.r, d.r * 1.25, 0, 0, 6.3); g.fill(); g.globalAlpha = a * .8; g.fillStyle = '#fff'; g.beginPath(); g.arc(d.x - d.r * .3, d.y - d.r * .35, d.r * .3, 0, 6.3); g.fill(); }
    g.globalAlpha = 1; drops = drops.filter(d => d.life > 0 && !(d.vy > 0 && d.y > d.y0))   /* 튄 자리 아래로는 떨어지지 않는다(띠의 글자를 가리지 않게) */; if (!drops.length) g.clearRect(0, 0, innerWidth, innerHeight);   /* 마지막 물방울이 공중에 남지 않게 */ raf = drops.length ? requestAnimationFrame(tick) : 0; }
  /** 물방울 n 개가 (x, y)에서 튄다. up = 위로 솟는 세기(1 = 보통 · 2.4 = 물기둥) */
  function splash(x, y, n = 16, up = 1, color = null){ const u = Math.min(innerWidth, innerHeight) / 100; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.9, v = (26 + Math.random() * 38) * u * Math.sqrt(up); drops.push({ x: x + (Math.random() - .5) * u * 3, y, y0: y + u * 4, vx: Math.cos(a) * v * .55, vy: Math.sin(a) * v, r: (.5 + Math.random() * .9) * u * (up > 1.5 ? 1.3 : 1), life: .7 + Math.random() * .5, c: color || (Math.random() < .5 ? '#bfe9fb' : '#7ccdf0') }); }
    if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(tick); } }
  function shake(px = FEEL.SHAKE_PX, ms = FEEL.SHAKE_MS){ const el = shakeEl || document.body; el.style.setProperty('--pad-shake', px + 'px'); el.style.setProperty('--pad-shake-ms', ms + 'ms'); el.classList.remove('pad-shake'); void el.offsetWidth; el.classList.add('pad-shake'); setTimeout(() => el.classList.remove('pad-shake'), ms + 30); }
  /** 멈칫: 장면의 시간을 ms 동안 세운다 → 실제로 선 길이(ms). 빨리 돌리는 시험(base > 1)에서는 서지 않는다. */
  function hitstop(ms = FEEL.HITSTOP_MS){ if (st.base > 1) { push({ k: 'hitstop', ms, skipped: true }); return Promise.resolve(ms); } return new Promise(res => { const t0 = performance.now(), keep = st.speed; st.stops++; setSpeed(0); setTimeout(() => { st.stops--; if (!st.stops) setSpeed(keep || 1); const real = performance.now() - t0; push({ k: 'hitstop', ms: real }); res(real); }, ms); }); }
  const api = { FEEL, st, splash, shake, hitstop, buzz, setSpeed,
    /** 닿음 — el 이 커지고 밝아진다. f 는 seats 의 손가락(닿은 때를 안다). */
    touch(el, f){ if (!el) return; el.classList.add('pad-touch'); if (sound) sound.play('tick'); buzz(FEEL.TOUCH_MS); const t0 = f && f.stamp ? f.stamp : performance.now(), applied = performance.now(); requestAnimationFrame(() => push({ k: 'touch', lag: performance.now() - t0, applied: applied - t0 })); },
    untouch(el){ if (el) el.classList.remove('pad-touch'); },
    /** 해냄 — 멈칫 → 물방울 · 흔들림 · 소리 · 떨림. 큰 움직임은 이 뒤에 부른 쪽이 한다. */
    async hit(x, y, { n = 16, semis = 0, sound: name = 'pull', stop = FEEL.HITSTOP_MS } = {}){ if (sound) sound.play(name, { semis }); buzz(FEEL.HIT_MS); await hitstop(stop); splash(x, y, Math.max(FEEL.DROPS[0], Math.min(FEEL.DROPS[1], n))); shake(); },
    miss(){ if (sound) sound.play('miss'); buzz(FEEL.MISS_MS); },
    /** 승부가 남 — 느린 화면 */
    async slow(k = FEEL.SLOW, ms = FEEL.SLOW_MS){ buzz(FEEL.WIN_MS); if (st.base > 1) return; setSpeed(k); await new Promise(r => setTimeout(r, ms)); setSpeed(1); },
    /** 시험에서 빨리 돌리기(주소 ?speed=) */ setBase(k){ st.base = Math.max(.1, k); setSpeed(st.speed); } };
  return api; }
