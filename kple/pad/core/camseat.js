/* 모둠 놀이판 카메라판의 「둘이 자리 잡기」 — 케이모션 엔진(kmotion.js · 고치지 않는다)의 둘 동시 추적(duo)을 그대로 쓴다(설계 14장).
 * 사람 그림자 둘이 서 있는 자리 그림 → 두 사람의 어깨가 각자 자리에 들어오면 초록 → 둘 다 초록이면 시작. 상반신만 보여도 된다. 주먹 인식에 기대지 않는다.
 * 왼쪽에 선 사람 = 왼편(엔진의 1P = 화면 왼쪽). 영상은 기기 밖으로 나가지 않는다(엔진 그대로).
 *   쪽에 <script src="/kmotion/kmotion.js"> 가 먼저 있어야 한다.  ?mouse=1 = 가짜 몸 둘(시험) — Q · E 로 왼손 · 오른손을 든다.
 *   const cam = await createCamSeat({ box });   cam.people[0 | 1] = { ok, sh: {x,y}(어깨 가운데 0~1), w(어깨 너비 0~1), wrists: [{x,y,ok}, {x,y,ok}] } 또는 null
 *   createRound({ …, seat: cam.seat })          cam.seat = 판의 흐름이 쓰는 자리 잡기(손 대신 몸)
 * 수치는 CAM 상수. */
import { handSvg } from './woodtag.js';
export const CAM = { W: 480, H: 360, HOLD: 1.0, DRAIN: 2, SPOT: [.27, .73], SPOT_W: .2, SH_MIN: .07, AGAIN_HOLD: .5, VIS: .4 };
const CSS = `#pad-cam{position:fixed;left:50%;bottom:1.2vmin;transform:translateX(-50%);z-index:12;width:26vmin;aspect-ratio:4/3;border-radius:2.4vmin;overflow:hidden;border:.7vmin solid #8a5a2b;background:#12314a;box-shadow:0 .8vmin 0 rgba(60,30,5,.3);transition:width .3s,bottom .3s}
#pad-cam.big{width:min(86vmin,62vw);bottom:calc((100vh - var(--band)) / 2 - min(86vmin,62vw) * .375)}#pad-cam canvas{width:100%;height:100%;display:block}#pad-cam video{display:none}
.pad-camsay{position:absolute;left:50%;top:calc(var(--band) + 2vmin);transform:translateX(-50%);font-weight:900;font-size:5vmin;color:#12314a;background:rgba(255,244,214,.95);border:.6vmin solid #8a5a2b;border-radius:3vmin;padding:1.2vmin 3.4vmin;white-space:nowrap;pointer-events:none}`;
export async function createCamSeat({ box = document.body } = {}){
  if (!window.KMotion) throw new Error('kmotion.js 가 없음');
  const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
  const wrap = document.createElement('div'); wrap.id = 'pad-cam'; wrap.innerHTML = `<video autoplay playsinline muted></video><canvas width="${CAM.W}" height="${CAM.H}"></canvas>`; box.appendChild(wrap); const cv = wrap.querySelector('canvas'), video = wrap.querySelector('video');
  const km = window.KMotion.create({ video, canvas: cv, modes: ['pose'], duo: true, rangeButton: false, modelBase: '/kmotion/vendor/models/', activity: 'pad' });
  const people = [null, null], st = { hold: [0, 0], again: [0, 0], seating: false, frames: 0, error: '' }; let say = null;
  const N = p => p && (p.v == null || p.v >= CAM.VIS) ? { x: p.x / CAM.W, y: p.y / CAM.H, ok: true } : { x: 0, y: 0, ok: false };
  function read(f){ for (let i = 0; i < 2; i++) { const d = f.duo && f.duo[i]; if (!d || !d[11] || !d[12]) { people[i] = null; continue; } const a = N(d[11]), b = N(d[12]); if (!a.ok || !b.ok) { people[i] = null; continue; } people[i] = { ok: true, sh: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, w: Math.abs(a.x - b.x), wrists: [N(d[15]), N(d[16])] }; } }
  const inSpot = i => { const p = people[i]; return !!(p && p.w >= CAM.SH_MIN && Math.abs(p.sh.x - CAM.SPOT[i]) <= CAM.SPOT_W); };
  function draw(f){ const g = f.ctx; km.drawCamera();
    if (st.seating) for (let i = 0; i < 2; i++) { const cx = CAM.SPOT[i] * CAM.W, ok = inSpot(i), k = st.hold[i]; g.save(); g.lineWidth = 6; g.setLineDash(ok ? [] : [12, 9]); g.strokeStyle = ok ? '#57e04d' : 'rgba(255,255,255,.9)'; g.fillStyle = ok ? `rgba(87,224,77,${.18 + k * .3})` : 'rgba(255,255,255,.12)';
        g.beginPath(); g.arc(cx, CAM.H * .3, CAM.H * .12, 0, 6.3); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cx - CAM.W * .13, CAM.H); g.lineTo(cx - CAM.W * .13, CAM.H * .62); g.quadraticCurveTo(cx - CAM.W * .13, CAM.H * .48, cx, CAM.H * .48); g.quadraticCurveTo(cx + CAM.W * .13, CAM.H * .48, cx + CAM.W * .13, CAM.H * .62); g.lineTo(cx + CAM.W * .13, CAM.H); g.fill(); g.stroke(); g.restore(); }
    for (let i = 0; i < 2; i++) { const p = people[i]; if (!p) continue; const col = getComputedStyle(document.documentElement).getPropertyValue(i ? '--right' : '--left').trim() || (i ? '#3f8fe0' : '#e8644f'); g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 3; for (const w of p.wrists) if (w.ok) { g.beginPath(); g.arc(w.x * CAM.W, w.y * CAM.H, 11, 0, 6.3); g.fill(); g.stroke(); } g.beginPath(); g.arc(p.sh.x * CAM.W, p.sh.y * CAM.H, 5, 0, 6.3); g.fill(); } }
  km.onFrame = f => { st.frames++; read(f); draw(f); };
  km.on('error', e => { st.error = String((e && e.message) || e || '카메라 오류'); });
  try { await km.start(); } catch (e) { st.error = String(e && e.message || e); }
  const seat = {
    mount(ov, names){ st.seating = true; st.hold = [0, 0]; wrap.classList.add('big'); say = document.createElement('div'); say.className = 'pad-camsay'; say.textContent = st.error ? '카메라를 켤 수 없어요' : '둘이 그림자 자리에 서요'; ov.appendChild(say); },
    unmount(){ st.seating = false; wrap.classList.remove('big'); if (say) say.remove(); },
    level(dt){ for (let i = 0; i < 2; i++) st.hold[i] = Math.max(0, Math.min(1, st.hold[i] + (inSpot(i) ? dt / CAM.HOLD : -dt * CAM.DRAIN))); return st.hold.slice(); },
    /** 끝난 뒤: 손을 어깨 위로 들고 있으면 「한 판 더」 */
    again(dt){ return [0, 1].map(i => { const p = people[i], up = !!(p && p.wrists.some(w => w.ok && w.y < p.sh.y - .05)); st.again[i] = up ? st.again[i] + dt : 0; return st.again[i] >= CAM.AGAIN_HOLD; }); },
    againMount(ov){ st.again = [0, 0]; say = document.createElement('div'); say.className = 'pad-camsay'; say.innerHTML = '손을 들면 한 판 더'; ov.appendChild(say); }, againUnmount(){ if (say) say.remove(); } };
  const api = { km, people, st, seat, wrap, inSpot, mouse: !!km.mouse };
  window.__padCam = api; return api; }
