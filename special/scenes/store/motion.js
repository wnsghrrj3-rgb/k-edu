// 케이모션(손 인식)으로 고르기: 카메라 앞에서 손을 들면 화면에 동그란 손 표시가 따라오고,
// 한곳에 잠깐 머물면 그곳을 누른 것이 된다. 손가락으로 누르는 것과 똑같은 길(tapAt)로 들어간다.
// 영상은 이 기기 안에서만 읽는다. 저장하지도 보내지도 않는다. 화면에는 손 윤곽만 그린다(얼굴 영상은 띄우지 않는다).

const ENGINE = new URL('../../../kmotion/kmotion.js', import.meta.url).href;
const MODELS = new URL('../../../kmotion/vendor/models/', import.meta.url).href;
const HOLD_MS = 1300, HOLD_R = 0.075, REACH = 1.55;   // 머무는 시간 · 머문 것으로 치는 반경(화면 짧은 변의 비율) · 손을 조금만 움직여도 화면 끝까지 닿게 하는 배율

function loadEngine() {
  if (window.KMotion) return Promise.resolve();
  return new Promise((ok, no) => { const el = document.createElement('script'); el.src = ENGINE; el.onload = () => ok(); el.onerror = () => no(new Error('engine')); document.head.append(el); });
}

export function createMotion({ button, box, cursor, tapAt, calm = () => false }) {
  let km = null, busy = false;
  const canvas = box.querySelector('canvas'), note = box.querySelector('.note');
  const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.setAttribute('playsinline', '');
  Object.assign(video.style, { position: 'fixed', width: '2px', height: '2px', opacity: '0', pointerEvents: 'none', left: '0', top: '0' }); document.body.append(video);
  const say = (t) => { note.textContent = t || ''; note.hidden = !t; };
  const hold = { x: 0, y: 0, t0: 0, fired: false, seen: 0 };
  const pos = { x: 0, y: 0, on: false };

  function frame(f) {
    const g = f.ctx, W = f.W, H = f.H;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#22323a'; g.fillRect(0, 0, W, H);
    const h = f.hands && f.hands[0];
    if (!h) { if (performance.now() - hold.seen > 500) { pos.on = false; cursor.classList.remove('on'); hold.t0 = 0; } return; }
    hold.seen = performance.now();
    // 손 윤곽
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = Math.max(3, W / 90); g.lineCap = 'round'; g.beginPath();
    for (const [a, b] of window.KMotion.HAND_BONES) { g.moveTo(h[a].x, h[a].y); g.lineTo(h[b].x, h[b].y); } g.stroke();
    // 손바닥 가운데를 화면의 한 점으로
    let px = 0, py = 0; for (const i of [0, 5, 9, 13, 17]) { px += h[i].x / 5; py += h[i].y / 5; }
    const u = Math.min(1, Math.max(0, (px / W - 0.5) * REACH + 0.5)), v = Math.min(1, Math.max(0, (py / H - 0.5) * REACH + 0.5));
    const tx = u * innerWidth, ty = v * innerHeight, k = pos.on ? 0.35 : 1;
    pos.x += (tx - pos.x) * k; pos.y += (ty - pos.y) * k; pos.on = true;
    cursor.style.transform = `translate(${pos.x}px, ${pos.y}px)`; cursor.classList.add('on');
    // 머물면 누른다
    const now = performance.now(), R = Math.min(innerWidth, innerHeight) * HOLD_R, far = Math.hypot(pos.x - hold.x, pos.y - hold.y) > R;
    if (far || !hold.t0) { hold.x = pos.x; hold.y = pos.y; hold.t0 = now; hold.fired = false; }
    const p = hold.fired ? 0 : Math.min(1, (now - hold.t0) / HOLD_MS);
    cursor.style.setProperty('--p', p.toFixed(3));
    if (p >= 1 && !hold.fired) { hold.fired = true; const hit = tapAt(hold.x, hold.y); cursor.classList.toggle('hit', !!hit); if (hit && !calm()) setTimeout(() => cursor.classList.remove('hit'), 500); else cursor.classList.remove('hit'); }
  }

  async function start() {
    if (km || busy) return; busy = true; box.hidden = false; say('카메라를 켜요');
    try {
      await loadEngine();
      km = window.KMotion.create({ video, canvas, modes: ['hands'], numHands: 1, activity: 'store', modelBase: MODELS });
      km.onFrame = frame;
      await km.start();
      if (km._rangeBtn) { km._rangeBtn.remove(); km._rangeBtn = null; }
      say(''); button.classList.add('on'); button.setAttribute('aria-pressed', 'true');
    } catch (e) {
      say(e && e.message && /[가-힣]/.test(e.message) ? e.message : '카메라를 열 수 없어요'); try { km && km.stop(); } catch (_) {} km = null;
      setTimeout(() => { if (!km) box.hidden = true; }, 5000);
    }
    busy = false;
  }
  function stop() { if (!km) return; try { km.stop(); } catch (_) {} km = null; box.hidden = true; pos.on = false; cursor.classList.remove('on'); button.classList.remove('on'); button.setAttribute('aria-pressed', 'false'); }
  button.addEventListener('click', () => (km ? stop() : start()));
  return { start, stop, get on() { return !!km; }, get source() { return km && km.modelSource; } };
}
