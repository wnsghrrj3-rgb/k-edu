// 횡단보도 건너기. 장면 속 물체를 눌러 여덟 단계를 차례로 한다.
// 처음에 안내 판이 뜨고, 「설명과 함께 보기」면 단계마다 아래에 지금 누를 곳과 그 까닭이 나온다. 「아이처럼 해 보기」면 글이 없다.
import { createScene } from './scene.js?v=3';
import { sense } from '../../js/sense.js';

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
const canvas = document.getElementById('view');

// 연출 설정(편의점과 같은 값을 읽는다). 처음은 가장 낮은 자극이고, 확인할 때만 ?sense=high · mid 로 본다.
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }); else sense.set(sense.LOW);

const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const s = await createScene(canvas, { quality: q.get('q') || 'high', shot, width: size()[0], height: size()[1], dpr: size()[2] });
s.applySense(sense.get());
sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

const NAMES = ['', '멈추기', '신호 찾기', '기다리기', '초록불 알아보기', '왼쪽 보기', '오른쪽 보기', '건너기', '올라서기', '끝'];
const CAPS = [null,
  ['인도 끝에서 노랗게 밝아지는 발자국 자리를 누르세요. 아이가 걸어가 멈춤선 앞에 섭니다.', '길 앞에서 서는 것이 모든 것의 시작입니다.'],
  ['건너편의 신호등을 누르세요. 신호등이 크게 보였다가 돌아옵니다.', '어디를 봐야 하는지부터 익힙니다. 빨강은 서 있는 사람, 초록은 걷는 사람 모양입니다.'],
  ['누르지 않고 기다립니다. 신호등 옆의 막대가 다 줄어들고 차가 서면 초록불로 바뀝니다.', '남은 시간을 숫자 없이 줄어드는 막대로 봅니다. 지금 횡단보도를 눌러도 아이는 길로 나서지 않고, 발밑과 빨간 사람이 밝아질 뿐입니다.'],
  ['초록불로 바뀌었습니다. 신호등을 한 번 더 누르세요.', '바뀐 신호를 알아보는 단계입니다. 아직 건너지 않습니다.'],
  ['왼쪽 찻길을 누르세요. 화면이 왼쪽으로 돌아 차가 멈췄는지 보여 줍니다.', '초록불이어도 차가 섰는지 봅니다. 화면이 아이의 고개를 대신해 돕니다.'],
  ['오른쪽 찻길을 누르세요. 화면이 오른쪽으로 돕니다.', '왼쪽과 오른쪽을 모두 본 뒤에만 횡단보도가 열립니다.'],
  ['횡단보도를 누르세요. 아이가 손을 들고 건너편까지 걸어갑니다.', '뛰지 않고, 가운데서 멈추지 않습니다. 건너는 동안에는 누를 수 있는 것이 없습니다.'],
  ['건너편 인도를 누르세요. 아이가 인도로 올라섭니다.', '인도 위에 올라서야 끝입니다.'],
  ['끝. 길을 건넜습니다.', '화면에서 혼자 해냈어도 진짜 길은 다릅니다. 반드시 어른이 손을 잡고 같이 건너 주세요.'],
];
// 단계마다 화면에서 일어나는 움직임(아이 · 카메라 · 차 · 신호등)
const MOVES = [null,
  '아이가 인도를 따라 걸어와 노란 점자 블록 앞, 발자국 위에서 길 쪽으로 돌아섭니다. 화면은 아이의 어깨 뒤로 옮겨 갑니다. 그동안 차는 계속 지나갑니다.',
  '화면이 건너편 신호등으로 다가가 빨간 사람(서 있는 모양)과 옆의 막대를 크게 보여 준 뒤 제자리로 돌아옵니다. 아이는 서 있습니다.',
  '아이는 서서 기다립니다. 막대가 위에서부터 한 칸씩 꺼집니다. 막대가 절반쯤 남으면 차가 속도를 줄여 멈춤선 앞에 서고, 다 꺼지고 차가 모두 서면 초록 사람(걷는 모양)이 켜집니다.',
  '화면이 다시 신호등으로 다가가고 초록 사람이 더 밝아졌다가 돌아옵니다. 차는 멈춤선 앞에 서 있습니다.',
  '화면이 아이의 눈 자리에서 왼쪽으로 돕니다. 멈춤선 앞에 선 차와 멈춤선 위의 은은한 빛이 보이고, 잠시 뒤 앞을 보는 화면으로 돌아옵니다.',
  '화면이 오른쪽으로 돌아 반대편 차선의 멈춘 차를 보여 주고 돌아옵니다. 이제 횡단보도가 열립니다.',
  '아이가 오른손을 들고 고른 빠르기로 걷습니다. 화면은 뒤에서 따라갑니다. 건너편 턱 앞에 닿을 때까지 멈추지 않습니다.',
  '아이가 인도로 올라서서 지나온 길 쪽으로 돌아섭니다. 화면은 건너편에서 지나온 횡단보도를 돌아봅니다.',
  '아이는 건너편 인도에 서 있습니다. 「한 번 더」를 누르면 처음부터, 「돌아가기」를 누르면 장면 목록으로 갑니다.',
];
let mode = ['explain', 'child'].includes(q.get('mode')) ? q.get('mode') : '', intro = false;
{
  const panel = document.getElementById('intro'), cap = document.getElementById('cap'), el = { n: cap.querySelector('[data-k="n"]'), do: cap.querySelector('[data-k="do"]'), mv: cap.querySelector('[data-k="mv"]'), why: cap.querySelector('[data-k="why"]') };
  let shown = 0, timer = 0;
  const caption = (n) => {
    if (mode !== 'explain') return; n = Math.min(9, Math.max(1, n)); if (n === shown) return;
    const put = () => { cap.classList.toggle('end', n === 9); el.n.textContent = n <= 8 ? `${n}단계 · ${NAMES[n]}` : NAMES[9]; el.do.textContent = CAPS[n][0]; el.mv.textContent = MOVES[n]; el.why.textContent = CAPS[n][1]; cap.classList.remove('swap'); cap.classList.add('on'); };
    clearTimeout(timer); if (shown) { cap.classList.add('swap'); timer = setTimeout(put, 260); } else { cap.hidden = false; requestAnimationFrame(put); } shown = n;
  };
  const pick = (m) => { mode = m; intro = false; document.body.classList.toggle('child', m === 'child'); document.body.classList.toggle('explain', m === 'explain'); s.flow.state.wait = m === 'explain' ? 1.2 : 3.5; panel.classList.add('off'); setTimeout(() => { panel.hidden = true; }, 900); caption(s.flow.state.step); };
  s.flow.on((n) => {
    caption(n);
    if (n > 8) {   // 끝: 다음에 할 일 둘
      const end = document.getElementById('end');
      end.querySelector('[data-a="again"]').onclick = () => { const u = new URL(location.href); if (mode) u.searchParams.set('mode', mode); location.href = u.href; };
      end.querySelector('[data-a="back"]').onclick = () => { location.href = new URL('../', location.href).href; };
      end.hidden = false; requestAnimationFrame(() => end.classList.add('on'));
    }
  });
  // 설명 줄이기: 아래 설명이 장면을 가릴 때 「지금 할 일」 한 줄만 남긴다. 낮은 화면에서는 처음부터 줄여 둔다
  { const b = document.getElementById('capt'); let min = window.innerHeight < 480; const put = () => { cap.classList.toggle('min', min); b.textContent = min ? '설명 모두' : '설명 줄이기'; b.setAttribute('aria-pressed', String(min)); }; b.onclick = () => { min = !min; put(); }; put(); }
  // 도움말: 안내 판을 언제든 다시 연다(그동안 장면은 기다린다)
  panel.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => pick(b.dataset.m); });
  document.getElementById('help').onclick = () => { intro = true; panel.hidden = false; requestAnimationFrame(() => panel.classList.remove('off')); panel.querySelector('.panel').scrollTop = 0; };
  if (mode) pick(mode);
  else if (!shot || q.has('intro')) { intro = true; panel.hidden = false; panel.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => pick(b.dataset.m); }); panel.querySelector('[data-m="explain"]').focus({ preventScroll: true }); }
}
// 안내 판이 떠 있는 동안에는 장면이 기다린다
const hold = () => { if (intro) s.flow.state.idle = 0; };
// 누르기와 확대. 짧게 누르면 장면의 물체를 누른 것이고, 확대한 채 끌면 보는 곳이 옮겨진다
{
  const pts = new Map(); let moved = 0, pinch = 0, down = null;
  const rel = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  const label = document.getElementById('zv'), show = () => { label.textContent = s.zoom > 1.01 ? `${s.zoom.toFixed(1)}배` : '1배'; document.getElementById('z0').disabled = s.zoom <= 1.01; };
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, rel(e)); if (pts.size === 1) { moved = 0; down = rel(e); } if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); moved = 99; } });
  canvas.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return; const was = pts.get(e.pointerId), now = rel(e); pts.set(e.pointerId, now);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch > 0) s.zoomAt(s.zoom * d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; show(); }
    else if (s.zoom > 1.01) { moved += Math.hypot(now[0] - was[0], now[1] - was[1]); if (moved > 0.012) s.panBy(now[0] - was[0], now[1] - was[1]); }
    else moved += Math.hypot(now[0] - was[0], now[1] - was[1]);
  });
  const up = (e) => { if (!pts.has(e.pointerId)) return; const p = rel(e), one = pts.size === 1; pts.delete(e.pointerId); if (pts.size < 2) pinch = 0;
    if (one && moved < 0.02 && !intro) s.tap(p[0] * 2 - 1, -(p[1] * 2 - 1)); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); pinch = 0; });
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); const p = rel(e); s.zoomAt(s.zoom * Math.exp(-e.deltaY * 0.0016), p[0], p[1]); show(); }, { passive: false });
  document.getElementById('zi').onclick = () => { s.zoomAt(s.zoom * 1.4); show(); };
  document.getElementById('zo').onclick = () => { s.zoomAt(s.zoom / 1.4); show(); };
  document.getElementById('z0').onclick = () => { s.zoomAt(1); show(); };
  window.addEventListener('keydown', (e) => { if (e.key === '+' || e.key === '=') { s.zoomAt(s.zoom * 1.4); show(); } else if (e.key === '-') { s.zoomAt(s.zoom / 1.4); show(); } else if (e.key === '0') { s.zoomAt(1); show(); }
    else if (s.zoom > 1.01 && e.key.startsWith('Arrow')) { s.panBy(e.key === 'ArrowLeft' ? 0.15 : e.key === 'ArrowRight' ? -0.15 : 0, e.key === 'ArrowUp' ? 0.15 : e.key === 'ArrowDown' ? -0.15 : 0); } });
  show(); document.body.classList.add('on');
}

if (shot) {
  // 확인용: 시간을 손으로 돌린다
  window.__s = { scene: s, run(sec, step = 1 / 30) { for (let t = 0; t < sec; t += step) { hold(); s.tick(step); } s.render(); }, sense };
  window.__s.run(0.1);
} else {
  let last = performance.now(), slow = 0, frames = 0, acc = 0;
  (function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    hold(); s.tick(dt); s.render();
    // 끊기면 그리는 수준을 한 단계 내린다(형태 · 재질 · 빛은 그대로)
    frames++; acc += dt; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { s.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
document.getElementById('veil').classList.add('off');
document.title = 'ready';
