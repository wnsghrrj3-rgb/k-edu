// 케이모션 놀이 셋(손을 뻗어요 · 듣고 움직여요 · 천천히 쿵)이 함께 쓰는 틀.
// 몸 인식은 따라 하기 놀이의 것(../copy/body.js → 케이모션 엔진, 모델은 저장소의 /kmotion/vendor/models/)을 그대로 쓴다.
// 영상과 소리는 이 기기 안에서만 읽는다. 저장하지도 보내지도 않는다. 아이의 영상은 화면에 띄우지 않는다.
//
//   ?mode=explain | child   소개 판을 건너뛴다(설명과 함께 보기 / 아이처럼 해 보기)
//   ?layer=1 | 2 | 3        수준 층(기본 1)
//   ?input=tap              몸 인식을 켜지 않는다(누르기로만). 몸 인식을 쓸 수 없으면 말없이 이 길이 된다. 누르기는 늘 된다
//   ?sense=high | mid       연출 설정(기본은 가장 낮음)   ?voice  말소리를 켠다   ?q=low | mid | high  그리는 수준
//   ?wait=8                 도움이 나오기까지 기다리는 시간(초)
//   ?from=schedule | teacher  나갈 때 돌아갈 곳(없으면 몸과 조절 영역 화면)
//   ?mouse=1                카메라 없이 흉내 몸으로(케이모션 엔진의 것. 글쇠 O 벌리기 · Q E W 들기 · C 손뼉 · S 앉기)
import { sense } from '../../js/sense.js';
import { sound as voice } from '../../js/sound.js';
import { createBody, puppet } from '../copy/body.js?v=1';
import { createSound } from '../copy/sound.js?v=1';

export { sense, voice, puppet };
export const q = new URLSearchParams(location.search);
export const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); for (const k of kids) e.append(k); return e; };
const img = (src, alt = '') => { const im = new Image(); im.src = src; im.alt = alt; im.draggable = false; return im; };
const CARDS = new URL('../../cards/img/', import.meta.url).href, AREA = new URL('../../img/door_move.jpg', import.meta.url).href;

export function createKit(cfg) {
  // ── 연출 설정
  if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 1 }); else sense.set(sense.LOW);
  if (q.has('voice')) sense.set({ sound: Math.max(2, sense.get().sound) });
  const modeQ = ['explain', 'child'].includes(q.get('mode')) ? q.get('mode') : null;
  const kit = {
    q, mode: modeQ, layer: Math.min(3, Math.max(1, +q.get('layer') || 1)), wait: Math.max(2, +q.get('wait') || 8),
    started: false, resting: false, ended: false, stats: { rests: 0, help: 0, rounds: [] }, body: createBody(), snd: createSound(), act: null,
    get live() { return kit.started && !kit.resting && !kit.ended; }, get voiceOn() { return !!sense.derived().voice; },
  };
  const back = q.get('from') === 'schedule' ? '../../tools/schedule/' : q.get('from') === 'teacher' ? '../../teacher/' : '../';

  // ── 화면에 얹는 것(늘 같은 자리): 왼쪽 아래 쉬기, 오른쪽 위 어른용 나가기. 글자는 없다
  const rest = el('button', { id: 'rest', className: 'glass ui corner', type: 'button', ariaLabel: '쉬기' }, [img(CARDS + 'rest.jpg')]);
  const resting = el('div', { id: 'resting', role: 'button', ariaLabel: '쉬는 중. 화면 아무 곳이나 누르면 돌아갑니다' }, [img(CARDS + 'rest.jpg')]);
  const exit = el('button', { id: 'exit', className: 'glass ui corner', type: 'button', ariaLabel: '나가기. 선생님용, 꾹 누릅니다' }, [img(AREA), el('i')]);
  const exittip = el('div', { id: 'exittip', className: 'glass', textContent: '선생님용 · 꾹 눌러요' });
  const note = el('div', { id: 'note', className: 'glass', ariaLive: 'polite' });
  const cap = el('div', { id: 'cap', className: 'glass', ariaLive: 'polite' }, [el('p', {}, [el('b', { textContent: '지금 하는 일' }), el('span')]), el('p', {}, [el('b', { textContent: '이렇게 만든 이유' }), el('span')])]);
  const endAgain = el('button', { className: 'glass', type: 'button', ariaLabel: '한 번 더' }), endBack = el('button', { className: 'glass', type: 'button', ariaLabel: '돌아가기' }, [img(AREA)]);
  const end = el('div', { id: 'end' }, [endAgain, endBack]);
  document.body.append(resting, rest, exit, exittip, note, cap, end);

  function setRest(v) { if (kit.resting === v || kit.ended || !kit.started) return; kit.resting = v; document.body.classList.toggle('rest', v); if (v) { kit.stats.rests++; voice.hush(); } if (kit.onRest) kit.onRest(v); }
  rest.addEventListener('click', () => setRest(!kit.resting));
  resting.addEventListener('click', () => setRest(false));
  kit.setRest = setRest;

  // 나가기: 꾹 0.6초(아이가 스치듯 눌러서는 나가지 않는다). 글쇠로는 바로
  let holdT = 0, tipT = 0;
  const leave = () => { voice.hush(); kit.body.stop(); location.href = back; };
  exit.addEventListener('pointerdown', (e) => { e.preventDefault(); exit.classList.add('hold'); holdT = setTimeout(leave, 620); });
  const let_go = () => { if (!exit.classList.contains('hold')) return; clearTimeout(holdT); exit.classList.remove('hold'); exittip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => exittip.classList.remove('on'), 2200); };
  for (const n of ['pointerup', 'pointerleave', 'pointercancel']) exit.addEventListener(n, let_go);
  exit.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') leave(); });

  // 어른에게만 보이는 작은 한 줄
  let noteT = 0;
  kit.note = (text) => { if (!text) { note.classList.remove('on'); noteT = 0; return; } note.textContent = text; note.classList.add('on'); noteT = 10; };

  // 설명과 함께 보기의 두 줄 자막
  let capKey = '', capT = 0;
  kit.cap = (now, why, up = false) => {
    if (kit.mode !== 'explain') return; const key = now + '|' + why; if (key === capKey) return; capKey = key;
    cap.classList.add('swap'); clearTimeout(capT);
    capT = setTimeout(() => { cap.children[0].lastChild.textContent = now; cap.children[1].lastChild.textContent = why; cap.classList.toggle('up', !!up || cfg.capUp === true); cap.classList.remove('swap'); cap.classList.add('on'); }, 320);
  };

  // ── 도움 네 단계: 가만히 있으면 기다림(0) → 할 곳이 밝아짐(1) → 친구가 먼저 해 보임(2) → 옆에서 같이 해 주세요(3)
  kit.ladder = (onLevel) => {
    const L = { t: 0, level: 0,
      reset() { L.t = 0; if (L.level) { L.level = 0; onLevel(0); } kit.note(''); },
      tick(dt) { L.t += dt; const lv = Math.min(3, Math.floor(L.t / kit.wait)); if (lv > L.level) { L.level = lv; kit.stats.help = Math.max(kit.stats.help, lv); onLevel(lv); if (lv === 3) kit.note('옆에서 같이 해 주세요'); } } };
    return L;
  };

  // ── 끝: 그림 둘(한 번 더 · 돌아가기)
  let snapWanted = false, againFn = null;
  kit.finish = (again) => { if (kit.ended) return; kit.ended = true; againFn = again; snapWanted = true; kit.note(''); document.body.classList.add('ended'); setTimeout(() => end.classList.add('on'), 400); };
  endAgain.addEventListener('click', () => { end.classList.remove('on'); document.body.classList.remove('ended'); kit.ended = false; kit.stats.rounds = []; if (againFn) againFn(); });
  endBack.addEventListener('click', leave);

  // ── 소개 판(처음 들어갈 때 어른에게)
  const startFns = [];
  kit.onStart = (fn) => { if (kit.started) fn(); else startFns.push(fn); };
  function begin(m) {
    kit.mode = m; document.body.classList.toggle('child', m === 'child'); kit.started = true; kit.snd.wake();
    if (q.get('input') !== 'tap') kit.body.start().then((ok) => { kit.cam = ok; if (kit.onBody) kit.onBody(ok); });      // 몸 인식을 쓸 수 없어도 누르기는 늘 된다
    for (const f of startFns) f();
  }
  if (modeQ) setTimeout(() => begin(modeQ), 0);
  else {
    const press = (b, on) => b.setAttribute('aria-pressed', String(on));
    const panel = el('div', { className: 'panel glass' }, [
      el('p', { className: 'eye', textContent: '몸과 조절 · 보는 분께' }), el('h1', { id: 'intro-t', textContent: cfg.title }), el('p', { textContent: cfg.what }),
      el('h2', { textContent: '아이가 하는 일' }), el('ol', { className: 'do' }, cfg.does.map((t) => el('li', { textContent: t }))),
    ]);
    if (cfg.layers) {
      const row = el('div', { className: 'pick', role: 'group', ariaLabel: '수준 층' }, cfg.layers.map((t, i) => { const b = el('button', { type: 'button', textContent: t }); press(b, i + 1 === kit.layer); b.addEventListener('click', () => { kit.layer = i + 1; [...row.children].forEach((c, k) => press(c, k === i)); if (kit.onLayer) kit.onLayer(kit.layer); }); return b; }));
      panel.append(el('h2', { textContent: '수준 층' }), row);
    }
    if (cfg.voice) {
      const off = el('button', { type: 'button', textContent: '소리 끔' }), on = el('button', { type: 'button', textContent: '말소리 켬' }), hint = el('span', { textContent: cfg.voice });
      const set = (v) => { sense.set({ sound: v ? Math.max(2, sense.get().sound) : 0 }); press(off, !v); press(on, v); if (kit.onLayer) kit.onLayer(kit.layer); };
      off.addEventListener('click', () => set(false)); on.addEventListener('click', () => set(true)); press(off, !kit.voiceOn); press(on, kit.voiceOn);
      panel.append(el('h2', { textContent: '소리' }), el('div', { className: 'pick', role: 'group', ariaLabel: '소리' }, [off, on, hint]));
    }
    const go = el('div', { className: 'go' }, [el('button', { type: 'button', textContent: '아이처럼 해 보기' }), el('button', { type: 'button', textContent: '설명과 함께 보기' })]);
    go.children[0].dataset.m = 'child'; go.children[1].dataset.m = 'explain';
    panel.append(go, el('small', { textContent: '카메라가 아이의 몸짓을 알아봅니다. 카메라 없이 화면을 눌러서도 끝까지 할 수 있습니다. 영상과 소리는 저장하거나 보내지 않습니다.' }));
    const intro = el('div', { id: 'intro', role: 'dialog', ariaModal: 'true' }, [panel]); intro.setAttribute('aria-labelledby', 'intro-t'); document.body.append(intro);
    go.addEventListener('click', (e) => { const b = e.target.closest('button[data-m]'); if (!b) return; intro.classList.add('off'); setTimeout(() => intro.remove(), 900); begin(b.dataset.m); });
  }

  // ── 돌리기. step(dt) 은 놀이가 준다. 느리면 그리는 수준을 스스로 한 단계씩 내린다
  kit.run = (stage, step) => {
    const canvas = stage.renderer.domElement, pic = document.createElement('canvas'), pctx = pic.getContext('2d');
    let last = performance.now(), slow = 0, frames = 0, acc = 0;
    (function loop(now) {
      const real = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, real); last = now;
      if (kit.act) { const j = kit.act(now / 1000); if (j) kit.body.feed(j, now); }      // 확인용: 지어낸 관절
      kit.body.tick(now);
      if (dt > 0) step(dt);
      stage.render();
      if (snapWanted) { snapWanted = false; pic.width = 480; pic.height = 360; const cw = canvas.width, ch = canvas.height, s = Math.max(480 / cw, 360 / ch), sw = 480 / s, sh = 360 / s; pctx.drawImage(canvas, (cw - sw) / 2, (ch - sh) / 2, sw, sh, 0, 0, 480, 360); endAgain.replaceChildren(img(pic.toDataURL('image/jpeg', 0.86))); }
      if (noteT > 0) { noteT -= dt; if (noteT <= 0) note.classList.remove('on'); }
      frames++; acc += real; if (acc > 2.5) { const fps = frames / acc; kit.fps = fps; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { stage.lower(); slow = 0; } }
      requestAnimationFrame(loop);
    })(last);
    document.body.classList.add('on'); $('veil').classList.add('off');
  };
  // 장면을 작게 찍은 그림(카드에 쓴다). 그린 바로 뒤에 불러야 한다
  kit.grab = (canvas, w = 300, h = 400) => { const pic = document.createElement('canvas'); pic.width = w; pic.height = h; const cw = canvas.width, ch = canvas.height, s = Math.max(w / cw, h / ch), sw = w / s, sh = h / s; pic.getContext('2d').drawImage(canvas, (cw - sw) / 2, (ch - sh) / 2, sw, sh, 0, 0, w, h); return pic.toDataURL('image/jpeg', 0.86); };
  kit.size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
  for (const n of ['pointerdown', 'keydown']) window.addEventListener(n, () => kit.snd.wake(), { passive: true });
  window.__m = kit;
  return kit;
}

// 확인용: 팔 하나를 어느 쪽으로 뻗은 관절을 지어낸다(인식 → 주인공의 팔까지를 카메라 없이 돌려 본다). out · up 은 어깨너비를 1 로 한 손목의 자리
export function armJoints(arms = {}, drop = 0) {
  const sc = 90, cx = 320, shY = 200 + drop * sc, p = []; for (let i = 0; i < 33; i++) p.push({ x: cx, y: shY, z: 0, v: 0 });
  const put = (i, x, y) => { p[i] = { x, y, z: 0, v: 1 }; };
  for (const [sd, s, si, ei, wi] of [['L', -1, 11, 13, 15], ['R', 1, 12, 14, 16]]) { const sx = cx + s * sc / 2, a = arms[sd] || [0.12, -1.15]; put(si, sx, shY); put(ei, sx + s * a[0] * sc * 0.5, shY - a[1] * sc * 0.5); put(wi, sx + s * a[0] * sc, shY - a[1] * sc); }
  put(23, cx - sc * 0.3, shY + sc * 1.3); put(24, cx + sc * 0.3, shY + sc * 1.3); return p;
}
