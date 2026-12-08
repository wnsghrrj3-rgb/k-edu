// 미용실: 걸어 다니기와 의자에 앉기(거울 한 장). 보는 사람용 설명 판과 아래 두 줄 안내가 붙는다. 순서 띠 · 도움 · 도구 만나 보기 · 기록은 아직 얹지 않았다.
import { createScene } from './scene.js?v=2';
import { sense } from '../../js/sense.js';

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
const canvas = document.getElementById('view');

// 연출 설정: 편의점과 같다. 가장 낮은 자극으로 열리고, 확인할 때만 ?sense=high 로 가장 높은 값을 본다.
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }); else sense.set(sense.LOW);

const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const s = await createScene(canvas, { quality: q.get('q') || 'high', shot, seated: q.has('seat'), width: size()[0], height: size()[1], dpr: size()[2] });
s.applySense(sense.get());
sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

// ── 보는 사람용 설명. ?mode=explain | child 로 바로 들어갈 수 있다(찍을 때는 설명 판을 띄우지 않는다)
if (shot) document.head.insertAdjacentHTML('beforeend', '<style>#intro, #cap, #help, .look { transition: none !important; }</style>');   // 찍을 때는 바로 보이게
const intro = document.getElementById('intro'), cap = document.getElementById('cap'), help = document.getElementById('help');
let mode = q.get('mode') === 'explain' || q.get('mode') === 'child' ? q.get('mode') : null, open = false;
const PLACE = { chair: '미용 의자', tools: '도구 선반', sofa: '기다리는 의자', door: '문' };
const LINES = {
  start: ['아이가 가게 안에 서 있습니다. 바닥의 밝은 고리 넷이 가 볼 곳입니다.', '바닥을 누르면 그곳으로 걸어갑니다. 오른쪽 미용 의자를 누르면 가서 앉습니다.'],
  walking: ['아이가 누른 곳으로 걸어가고 있습니다. 화면이 어깨 뒤에서 따라갑니다.', '걷는 중에 다른 곳을 눌러도 됩니다. 그쪽으로 바꿔 갑니다.'],
  floor: ['누른 곳에 도착했습니다.', '바닥의 다른 곳이나 밝은 고리를 누릅니다. 안 보이는 곳은 아래 양쪽 단추로 돌아서 찾습니다.'],
  tools: ['도구 선반 앞입니다. 분무기, 가위, 빗, 이발기, 드라이기가 가지런히 놓여 있습니다.', '바로 왼쪽의 미용 의자를 누르면 앉습니다. 도구를 만나 보는 것은 다음에 만듭니다.'],
  sofa: ['기다리는 의자 앞입니다. 차례를 기다리는 자리입니다.', '뒤돌아보려면 아이를 누릅니다. 안쪽의 미용 의자를 누르면 그리로 갑니다.'],
  door: ['문 앞입니다. 유리 너머로 길 건너 편의점이 보입니다.', '아이를 누르면 뒤로 돌아 가게 안을 봅니다. 아직 밖으로 나가지는 않습니다.'],
  sitting: ['아이가 미용 의자에 앉고 있습니다. 화면이 의자 뒤로 천천히 옮겨 갑니다.', '기다립니다. 다 앉으면 가운이 놓이고 거울이 보입니다.'],
  seated: ['의자에 앉았습니다. 거울 속에 가운을 두른 아이와 빗을 든 미용사가 비칩니다.', '화면 아무 곳이나 누르면 일어나서 다시 걸어 다닙니다.'],
  stood: ['아이가 의자에서 일어났습니다. 가운은 벗었습니다.', '바닥이나 밝은 고리를 눌러 다시 걸어 다닙니다. 의자를 누르면 다시 앉습니다.'],
  rising: ['아이가 일어나고 있습니다.', '기다립니다. 일어나면 다시 바닥을 눌러 걸어 다닐 수 있습니다.'],
  looked: ['아이가 제자리에서 돌았습니다. 화면도 같은 쪽을 봅니다.', '보이는 바닥이나 밝은 고리를 누릅니다. 더 돌려면 아래 양쪽 단추를 한 번 더 누릅니다.'],
  turned: ['아이가 뒤로 돌았습니다. 화면도 같은 쪽을 봅니다.', '보이는 바닥을 누르면 그곳으로 갑니다. 한 번 더 아이를 누르면 다시 돕니다.'],
};
let capKey = '';
function say(key) {
  if (mode !== 'explain' || !LINES[key] || key === capKey) return; capKey = key;
  cap.hidden = false; cap.classList.add('swap');
  setTimeout(() => { cap.querySelector('[data-k="now"]').textContent = LINES[key][0]; cap.querySelector('[data-k="do"]').textContent = LINES[key][1]; cap.classList.remove('swap'); cap.classList.add('on'); }, shot ? 0 : 200);
}
const walkUI = () => document.body.classList.toggle('walk', s.state.phase === 'walk');
s.on((what, st) => { walkUI(); say(what === 'arrived' ? (st.at === 'chair' ? 'stood' : st.at && PLACE[st.at] ? st.at : 'floor') : what); });
walkUI();
document.getElementById('lookL').addEventListener('click', () => { if (!open) s.look(-Math.PI / 4); });
document.getElementById('lookR').addEventListener('click', () => { if (!open) s.look(Math.PI / 4); });
function showIntro(on) { open = on; intro.hidden = false; requestAnimationFrame(() => intro.classList.toggle('off', !on)); if (on) intro.querySelector('button[data-m="explain"]').focus(); }
function setMode(m) {
  mode = m; document.body.classList.toggle('child', m === 'child'); help.textContent = m === 'child' ? '?' : '설명';
  if (m === 'explain') { capKey = ''; say(s.state.phase === 'seated' ? 'seated' : 'start'); } else { cap.classList.remove('on'); }
  showIntro(false);
}
intro.addEventListener('click', (e) => { const b = e.target.closest('button[data-m]'); if (b) setMode(b.dataset.m); });
help.addEventListener('click', () => showIntro(true));
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open && mode) showIntro(false); });
document.body.classList.add('on');
if (mode) setMode(mode); else if (!shot) showIntro(true);

// 누르기
const at = (e) => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1]; };
canvas.addEventListener('pointerup', (e) => { if (!open) s.tap(...at(e)); });
canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = !open && s.pick(...at(e)) ? 'pointer' : ''; });

if (shot) {
  // 확인용: 시간을 손으로 돌린다
  window.__s = { scene: s, sense, run(sec, step = 1 / 30) { for (let t = 0; t < sec; t += step) s.tick(step); s.render(); } };
  window.__s.run(0.1);
} else {
  let last = performance.now(), slow = 0, frames = 0, acc = 0;
  (function loop(now) {
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    s.tick(dt); s.render();
    // 끊기면 그리는 수준을 한 단계 내린다(형태 · 재질 · 빛은 그대로)
    frames++; acc += dt; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { s.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
document.getElementById('veil').classList.add('off');
document.title = 'ready';
