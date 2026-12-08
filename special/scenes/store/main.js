// 첫 화면: 가게 앞. 문을 누르면 자동문이 열리고 아이가 들어가며 카메라가 따라 들어간다.
import { createScene } from './scene.js?v=7';
import { createMotion } from './motion.js?v=7';
import { sense } from '../../js/sense.js';
import { sound } from '../../js/sound.js';

const q = new URLSearchParams(location.search);
const shot = q.has('shot');
const canvas = document.getElementById('view');

// 연출 설정: 아이 고르기(들어오기)는 뒤 관문에서 만든다. 그때까지는 가장 낮은 자극으로 열리고, 확인할 때만 ?sense=high 로 가장 높은 값을 본다.
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }); else sense.set(sense.LOW);

const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
const s = await createScene(canvas, { quality: q.get('q') || 'high', shot, move: q.get('move'), say: (t) => (q.has('mute') || shot ? false : sound.say(t)), width: size()[0], height: size()[1], dpr: size()[2] });
s.applySense(sense.get());
sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

// 순서 띠와 쉬기 버튼의 그림은 이 장면을 작게 찍은 것이다
{
  const strip = document.getElementById('strip');
  s.spots.thumbs.forEach((v, i) => { const im = new Image(); im.src = s.snapshot(v); im.alt = ''; if (i === 0) im.className = 'now'; strip.append(im); });
  const im = new Image(); im.src = s.snapshot(s.spots.rest_view, 200, 150); im.alt = ''; document.getElementById('rest').append(im);
  document.body.classList.add('on');
  // 순서 띠: 지금 단계만 밝고, 끝낸 단계는 채워진다. 끝나면 다음에 할 일 둘을 그림으로 보여 준다
  const imgs = [...strip.querySelectorAll('img')];
  s.flow.on((n) => {
    imgs.forEach((im, i) => { im.className = i + 1 === n ? 'now' : i + 1 < n ? 'done' : ''; });
    strip.setAttribute('aria-label', n > 8 ? '순서: 여덟 단계를 모두 마침' : `순서: 여덟 단계 가운데 ${n}째 단계`);
    if (n > 8) {
      const end = document.getElementById('end'), again = end.querySelector('[data-a="again"]'), back = end.querySelector('[data-a="back"]');
      again.prepend(Object.assign(new Image(), { src: s.snapshot(s.spots.thumbs[0], 240, 180), alt: '' })); back.prepend(Object.assign(new Image(), { src: s.snapshot(s.spots.rest_view, 240, 180), alt: '' }));
      again.onclick = () => { const u = new URL(location.href); if (mode) u.searchParams.set('mode', mode); location.href = u.href; }; back.onclick = () => { const up = new URL(q.get('with') === 'family' ? '../../family/' : q.get('from') === 'tour' ? '../../' : '../', location.href).href; try { window.top.location.href = up; } catch (_) { location.href = up; } };
      end.hidden = false; requestAnimationFrame(() => end.classList.add('on'));
    }
  });
}

// 보는 사람용 설명. 처음에 소개 판이 뜨고, 「설명과 함께 보기」면 단계마다 아래에 두 줄 자막이 나온다. 「아이처럼 해 보기」면 글이 하나도 없다.
// 「한 번 더」로 다시 열릴 때는 고른 방식(?mode=)을 그대로 이어 판을 다시 띄우지 않는다.
const CAPS = [null,
  ['쪽지를 누르면 오늘 살 것, 우유 그림이 크게 보입니다.', '할 일을 글이 아니라 그림 한 장으로 먼저 보여 줍니다.'],
  ['유리문을 누르면 자동문이 열리고 걸어 들어갑니다.', '누를 곳은 문 하나뿐입니다. 가만히 있으면 문 가장자리가 깜빡이지 않고 은은하게 밝아집니다.'],
  ['냉장고를 누르면 그 앞으로 걸어갑니다.', '막히면 도움이 한 칸씩 늘어납니다. 밝힘, 바닥의 발자국과 짧은 말, 본보기 친구 순서입니다.'],
  ['쪽지와 같은 우유를 누르면 문이 열리고 우유를 꺼냅니다.', '그림과 진짜 물건을 짝짓습니다. 다른 것을 눌러도 틀림이 아니고, 우유가 밝아질 뿐입니다.'],
  ['줄 끝의 바닥 표시를 누르면 그 위에 섭니다.', '어디에 서야 하는지를 말이 아니라 바닥의 표시로 알려 줍니다.'],
  ['누르지 않습니다. 앞사람의 물건이 하나씩 계산되면 한 칸 나아갑니다.', '기다리기가 가장 어렵습니다. 남은 시간을 시계가 아니라 앞사람의 물건 개수로 보여 줍니다.'],
  ['계산대 위를 누르면 우유를 올려놓습니다.', '「이거 주세요」는 말, 그림 카드, 동작 어느 것으로 전해도 되게 설계했습니다. 이 샘플은 누르기만 됩니다.'],
  ['카드를 건네고, 우유와 카드를 받고, 인사하고 문으로 나갑니다.', '주고받기와 인사까지가 한 묶음입니다. 점수도 시간 제한도 없습니다.'],
  ['가게 앞으로 돌아와 우유를 들고 섭니다.', '혼자 해낸 단계는 다음번에 도움이 한 칸 낮게 시작합니다.'],
];
let mode = ['explain', 'child'].includes(q.get('mode')) ? q.get('mode') : '', intro = false;
{
  const panel = document.getElementById('intro'), cap = document.getElementById('cap'), line = { do: cap.querySelector('[data-k="do"]'), why: cap.querySelector('[data-k="why"]') };
  let shown = 0, timer = 0;
  const caption = (n) => {
    if (mode !== 'explain') return; n = Math.min(9, Math.max(1, n)); if (n === shown) return;
    const put = () => { cap.classList.toggle('end', n === 9); line.do.textContent = CAPS[n][0]; line.why.textContent = CAPS[n][1]; cap.classList.remove('swap'); cap.classList.add('on'); };
    clearTimeout(timer); if (shown) { cap.classList.add('swap'); timer = setTimeout(put, 260); } else { cap.hidden = false; requestAnimationFrame(put); } shown = n;
  };
  const pick = (m) => { mode = m; intro = false; document.body.classList.toggle('child', m === 'child'); document.body.classList.toggle('explain', m === 'explain'); panel.classList.add('off'); setTimeout(() => { panel.hidden = true; }, 900); caption(s.flow.state.step); };
  s.flow.on((n) => caption(n));
  if (mode) pick(mode);
  else if (!shot || q.has('intro')) { intro = true; panel.hidden = false; panel.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => pick(b.dataset.m); }); panel.querySelector('[data-m="explain"]').focus({ preventScroll: true }); }
}
// 집에서 같이 하기(?with=family): 아래 가운데에 보호자를 위한 작은 한 줄. 아이의 화면을 가리지 않고, 누를 수 없다.
// 학교와 집에서 어른이 같은 방식으로 돕게 하려는 줄이다. 재촉하지 않기, 대신해 주지 않기, 한 것을 그대로 말해 주기.
const family = q.get('with') === 'family';
const famTick = (() => {
  if (!family) return () => {};
  const el = document.getElementById('fam'); el.hidden = false; let cur = '', acc = 1;
  const pick = () => {
    const F = s.flow.state, lv = s.flow.help.level || 0;
    if (window.innerHeight > window.innerWidth * 1.1) return '전화기를 가로로 돌려 주세요.';
    if (F.step > 8) return '한 것을 그대로 말해 주세요. 「우유를 골랐네.」';
    if (lv >= 3) return '친구가 먼저 해 보여요. 같이 봐 주세요.';
    if (F.step === 7 && !F.busy) return '말, 카드, 손짓 어느 것으로 해도 돼요.';
    if (!F.busy && F.idle > 1.5) return '조금 있으면 눌러야 할 곳이 밝아져요. 기다려 주세요.';
    if (F.step === 1) return '아이가 누를 때까지 기다려 주세요. 대신 눌러 주지 않아도 돼요.';
    return '';
  };
  return (dt) => { acc += dt; if (acc < 0.4) return; acc = 0; const t = pick(); if (t === cur) return; cur = t; el.classList.toggle('end', s.flow.state.step > 8); el.classList.remove('on'); setTimeout(() => { if (cur !== t) return; el.textContent = t; el.classList.toggle('on', !!t); }, 280); };
})();

// 소개 판이 떠 있는 동안에는 장면이 기다린다(도움이 먼저 나오지 않게)
const hold = () => { if (intro) s.flow.state.idle = 0; };

// 누르기: 손가락이든, 케이모션의 손이든 같은 길로 들어온다
const tapAt = (x, y) => { if (intro) return false; const r = canvas.getBoundingClientRect(); return s.tap(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); };
canvas.addEventListener('pointerup', (e) => tapAt(e.clientX, e.clientY));
const motion = createMotion({ button: document.getElementById('hand'), box: document.getElementById('handbox'), cursor: document.getElementById('cursor'), tapAt, calm: () => sense.get().motion === 0 });
if (q.has('hand')) motion.start();

if (shot) {
  // 확인용: 시간을 손으로 돌린다
  window.__s = { scene: s, motion, run(sec, step = 1 / 30) { for (let t = 0; t < sec; t += step) { hold(); s.tick(step); famTick(step); } s.render(); }, sense };
  window.__s.run(0.1);
} else {
  let last = performance.now(), slow = 0, frames = 0, acc = 0;
  (function loop(now) {
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    hold(); s.tick(dt); famTick(dt); s.render();
    // 끊기면 그리는 수준을 한 단계 내린다(형태 · 재질 · 빛은 그대로)
    frames++; acc += dt; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { s.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
document.getElementById('veil').classList.add('off');
document.title = 'ready';
