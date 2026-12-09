// 천천히 쿵. 파도가 4초에 한 번 밀려온다. 파도가 발밑에 닿을 때 손뼉을 친다(화면을 두드려도 된다).
// 케이모션의 리듬 놀이에서 가져온 것은 「손뼉을 쳤다」를 알아보는 것뿐이다. 판정 · 점수 · 내려오는 악보 · 빨라짐은 없다.
// 맞춰도 어긋나도 파도는 온다. 가까이 맞으면 물결에 빛이 번지고 돌고래가 한 번 뛴다. 어긋나면 아무 일도 없다.
// 곳은 움직이는 풍경의 바다(../landscape/sea.js), 두 아이는 따라 하기 놀이의 것(../copy/actors.js)을 가져다 쓴다. 그 파일은 고치지 않는다.
import * as THREE from 'three';
import { createStage } from '../landscape/stage.js?v=2';
import { createSea } from '../landscape/sea.js?v=2';
import { loadCast, gesture } from '../copy/actors.js?v=1';
import { LOOKS } from '../copy/place.js?v=1';
import { createKit, q, $, sense, puppet } from '../reach/kit.js?v=1';

const kit = createKit({
  title: '천천히 쿵',
  what: '파도가 4초에 한 번 천천히 밀려옵니다. 파도가 발밑에 닿을 때 손뼉을 칩니다. 빠르게가 아니라 고르게, 느린 박자에 몸을 맞추는 것을 익힙니다.',
  does: ['밀려오는 파도를 봅니다.', '파도가 발밑에 닿을 때 손뼉을 칩니다(화면을 두드려도 됩니다).', '여덟 번의 파도면 끝납니다. 끝에는 해가 조금 더 올라 있습니다.'],
  layers: ['파도에 맞춰 한 번', '친구와 번갈아', '둘 치고 하나 쉬기'],
});
const canvas = $('view');
const cast = await loadCast();
const stage = createStage(canvas, { quality: q.get('q') || 'high', width: kit.size()[0], height: kit.size()[1], dpr: kit.size()[2], sense: sense.get() });
stage.define('beat', (s) => createSea(s));
const sea = stage.use('beat');
sense.on((v) => stage.applySense(v)); stage.applySense(sense.get());
window.addEventListener('resize', () => stage.setSize(...kit.size()));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const c01 = (x) => Math.min(1, Math.max(0, x)), ease = (x) => { x = c01(x); return x * x * (3 - 2 * x); }, sstep = (a, b, x) => ease((x - a) / (b - a));
// 모래의 높이(바다의 식과 같다. 아이를 모래 위에 세울 때 쓴다)
function sandH(x, z0) {
  const cusp = 0.5 * Math.sin(x * 0.21 + 1.3) + 0.3 * Math.sin(x * 0.47 - 0.6) + 0.2 * Math.sin(x * 0.83 + 2.1), z = z0 + cusp * 0.55, zm = Math.min(z + 3, 0);
  let h = 0.031 * z - 0.0035 * zm * zm; h += 0.10 * sstep(4.5, 12, z); h += 0.008 * Math.sin(x * 0.9 + z * 0.35) * Math.sin(z * 0.6 + 0.4 * Math.sin(x * 0.3)); return Math.max(h, -9);
}

// ── 바다: 물의 높이를 이 놀이가 준다. 느린 오르내림이 해를 조금씩 올린다(여덟 번의 파도에 조금)
sea.auto = false; sea.rule.cycles = 38; sea.sun = Math.min(0.9, +q.get('sun') || 0.32);
const scene = sea.scene, camera = sea.camera;

// ── 두 아이: 물가에 바다를 보고 선다(뒷모습). 친구는 조금 비스듬히
const hero = cast.make(LOOKS[q.get('look')] || LOOKS.byeol), friend = cast.make(LOOKS.friend);
const HP = [1.0, 3.35], FP = [2.25, 3.6];      // 돌고래(왼쪽 멀리)와 해의 길(가운데)을 가리지 않게 오른쪽에 선다
hero.place(HP[0], sandH(HP[0], HP[1]), HP[1], Math.PI + 0.06); friend.place(FP[0], sandH(FP[0], FP[1]), FP[1], Math.PI + 0.42); friend.phase = 2.1; friend.mixer.setTime(1.7);
const far = V(-1.6, 0.6, -14), nearSea = V(0.8, 0.1, -1.5);
for (const a of [hero, friend]) { a.holder.traverse((o) => { if (o.isMesh) { o.renderOrder = 2; } }); scene.add(a.holder); a.lookAt(far); }
// 발밑의 옅은 그늘과, 물결에 번지는 빛 · 차례의 빛(모래 위에 눕힌 둥근 빛)
const disc = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.4)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const flat = (color, blend) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: disc, color, transparent: true, opacity: 0, depthWrite: false, blending: blend })); m.renderOrder = 1; m.frustumCulled = false; scene.add(m); return m; };
const shades = [[hero, HP], [friend, FP]].map(([a, p]) => { const m = flat(0x05080c, THREE.NormalBlending); m.position.set(p[0], sandH(p[0], p[1]) + 0.012, p[1] + 0.05); m.scale.set(0.62, 1, 0.42); m.material.opacity = 0.42; return m; });
const turn = { hero: flat(new THREE.Color(0.55, 0.42, 0.24), THREE.AdditiveBlending), friend: flat(new THREE.Color(0.55, 0.42, 0.24), THREE.AdditiveBlending) };
turn.hero.position.set(HP[0], sandH(HP[0], HP[1]) + 0.016, HP[1] - 0.05); turn.friend.position.set(FP[0], sandH(FP[0], FP[1]) + 0.016, FP[1] - 0.05); turn.hero.scale.set(1.5, 1, 1.0); turn.friend.scale.set(1.5, 1, 1.0);
const rings = [0, 1, 2].map(() => { const m = flat(new THREE.Color(0.9, 0.62, 0.34), THREE.AdditiveBlending); m.userData.t = -1; return m; });
function spread(x, z) { const m = rings.find((r) => r.userData.t < 0) || rings[0]; m.userData.t = 0; m.position.set(x, 0.115, z - 0.9); }

// ── 손뼉: 주인공의 팔은 아이의 팔을 따라간다. 몸 인식이 없으면(두드리면) 손뼉 한 번을 해 보인다
const REST = gesture('up', 0);
const clapPose = (t) => { if (t < 0 || t > 1.3) return null; const a = ease(t / 0.28) * (1 - ease((t - 0.75) / 0.5)), beat = Math.sin(Math.PI * c01((t - 0.12) / 0.5)); return gesture('clap', a, 0, { beat }); };
const C = { hero: -9, friend: -9 };

// ── 놀이
const BASE = 4.0;
const G = { phase: 0, P: BASE, waves: 0, state: 'idle', claps: [], near: 0, lastNearWave: -1, endT: 0, fastT: 0, friendDid: -1, mine: 0, quiet: 0 };
const PEAK = 0.42, shape = (f) => (f < PEAK ? 0.5 - 0.5 * Math.cos(Math.PI * f / PEAK) : 0.5 + 0.5 * Math.cos(Math.PI * (f - PEAK) / (1 - PEAK)));
const help = kit.ladder((lv) => {
  if (lv === 1) kit.cap('파도가 올 때 발밑의 모래가 밝아집니다.', '치지 않아도 파도는 옵니다. 재촉하지 않고, 칠 때가 눈에 보이게만 합니다.');
  if (lv === 2) kit.cap('친구가 파도에 맞춰 먼저 손뼉을 칩니다.', '말로 알려 주지 않고, 화면 속 친구가 천천히 보여 줍니다.');
  if (lv === 3) kit.cap('어른에게 「옆에서 같이 해 주세요」라고 알립니다.', '여기까지 와도 놀이는 멈추지 않습니다. 여덟 번의 파도가 지나면 끝납니다.');
});
// 이 파도는 누가 치는가(층 2: 친구와 번갈아 · 층 3: 둘 치고 하나 쉬기)
const whose = (w) => (kit.layer === 2 ? (w % 2 === 0 ? 'friend' : 'hero') : kit.layer === 3 ? (w % 3 === 2 ? 'none' : 'hero') : 'hero');
function start() {
  G.phase = 0.52; G.P = BASE; G.waves = 0; G.state = 'play'; G.claps = []; G.lastNearWave = -1; G.endT = 0; G.friendDid = -1; G.mine = 0; G.near = 0; help.reset();
  kit.cap(kit.layer === 2 ? '친구와 번갈아 칩니다. 발밑이 밝아진 쪽의 차례입니다.' : kit.layer === 3 ? '두 번 치고 한 번 쉽니다. 쉬는 파도에는 발밑이 밝아지지 않습니다.' : '파도가 4초에 한 번 밀려옵니다. 발밑에 닿을 때 손뼉을 칩니다(화면을 두드려도 됩니다).', '빠르게가 아니라 고르게. 맞았는지 틀렸는지를 따지지 않습니다. 맞춰도 어긋나도 파도는 옵니다.');
}
function clap(by) {
  if (!kit.live || G.state !== 'play') return; const now = T;
  if (by !== 'body') C.hero = 0;
  const prev = G.claps[G.claps.length - 1]; G.claps.push(now); if (G.claps.length > 6) G.claps.shift(); help.reset(); G.mine++;
  // 박자는 아이를 따라간다: 계속 빠르게 치면 파도가 조금 빨라졌다가, 다시 천천히 4초로 돌아온다
  if (prev != null) { const iv = now - prev, iv2 = G.claps.length > 2 ? prev - G.claps[G.claps.length - 3] : 9; if (iv < 3.3 && iv2 < 3.3) { const want = Math.min(BASE, Math.max(2.8, iv * 1.6)); G.P += (want - G.P) * 0.35; G.fastT = 4; kit.cap('아이가 빨라져 파도도 조금 빨라졌습니다. 다시 천천히 4초로 돌아갑니다.', '박자가 아이를 잠깐 따라갔다가 느린 쪽으로 끌어 줍니다. 빨리 친다고 더 얻는 것은 없습니다.'); } }
  // 가까이 맞았는가(파도가 발밑에 닿는 때의 앞뒤). 맞으면 물결에 빛이 번지고 돌고래가 한 번 뛴다. 어긋나면 아무 일도 없다
  const f = G.phase - Math.floor(G.phase), d = Math.min(Math.abs(f - PEAK), 1 - Math.abs(f - PEAK)) * G.P, wave = Math.round(G.phase - PEAK);
  const calm = prev == null || now - prev > 1.4;      // 마구 두드리다 우연히 맞은 것은 세지 않는다(빨리 친다고 더 얻는 것이 없게)
  if (d < 0.62 && calm && wave !== G.lastNearWave) { G.lastNearWave = wave; G.near++; spread(HP[0], HP[1]); sea.jump(); kit.snd.note(G.near % 5, 0.07, 2.2); kit.snd.note((G.near + 2) % 5, 0.04, 2.6, 0.5);
    if (G.fastT <= 0) kit.cap('파도에 가까이 맞았습니다. 물결에 빛이 번지고 돌고래가 한 번 뜁니다.', '어긋났을 때는 아무 일도 일어나지 않습니다. 틀렸다는 표시도, 점수도 없습니다.'); }
  kit.stats.rounds.push({ off: +d.toFixed(2), P: +G.P.toFixed(2) });
}
canvas.addEventListener('pointerdown', () => clap('tap'));
window.addEventListener('keydown', (e) => { if (e.key === ' ' && !e.repeat && !e.target.closest('button')) clap('key'); });

let T = 0;
function game(dt) {
  if (G.state === 'play') {
    help.tick(dt); G.fastT -= dt;
    G.P += (BASE - G.P) * Math.min(1, dt * 0.12);
    const before = G.phase; G.phase += dt / G.P;
    if (kit.body.seen && kit.body.events.includes('clap')) clap('body');
    // 친구: 자기 차례의 파도에, 또는 도움 2단계부터, 파도가 닿을 때에 맞춰 손뼉을 친다. 층 3 에서는 처음 세 파도에 본을 보인다
    const w = Math.floor(G.phase - PEAK + 1), f = G.phase - Math.floor(G.phase), who = whose(G.waves);
    const friendClaps = who === 'friend' || (who === 'hero' && (help.level >= 2 || (kit.layer === 3 && G.waves < 3)));
    if (friendClaps && G.friendDid !== G.waves && f < PEAK && (PEAK - f) * G.P < 0.42) { G.friendDid = G.waves; C.friend = 0; if (who === 'friend') spread(FP[0], FP[1]); }
    if (Math.floor(before - PEAK) !== Math.floor(G.phase - PEAK)) { G.waves++; if (G.waves >= 8) { G.state = 'end'; G.endT = 0; } }
  } else if (G.state === 'end') {
    G.endT += dt; G.phase += dt / G.P * (1 - ease(G.endT / 3.5) * 0.75);
    if (G.endT > 3.4 && !kit.ended) { kit.cap('여덟 번의 파도가 지나갔습니다. 해가 조금 더 올라 있습니다. 아래 그림 둘은 「한 번 더」와 「돌아가기」입니다.', '몇 번 맞췄는지는 세지 않습니다. 여덟 번이면 끝납니다.', true); kit.finish(start); }
  }
}
function frame(dt) {
  T += dt; const live = kit.live; if (live) game(dt);
  const f = G.phase - Math.floor(G.phase), lv = 0.10 + 0.90 * shape(f);
  sea.setLevel(G.state === 'idle' ? 0.35 + 0.2 * Math.sin(T * 0.5) : lv);
  // 차례의 빛: 파도가 다가오는 동안 그 아이의 발밑이 밝아진다(층 1 에서는 도움 1단계부터)
  const coming = f < PEAK ? ease(f / PEAK) : 1 - ease((f - PEAK) / 0.22), who = whose(G.waves), on = G.state === 'play' && !kit.resting;
  const want = { hero: on && who === 'hero' && (kit.layer > 1 || help.level >= 1) ? coming : 0, friend: on && who === 'friend' ? coming : 0 };
  for (const k of ['hero', 'friend']) { const m = turn[k].material; m.opacity += (0.55 * want[k] - m.opacity) * (1 - Math.exp(-dt / 0.5)); }
  for (const r of rings) { if (r.userData.t < 0) { r.material.opacity = 0; continue; } r.userData.t += dt; const k = r.userData.t / 3.2; if (k >= 1) { r.userData.t = -1; r.material.opacity = 0; continue; } const s = 1.2 + 6.5 * ease(k); r.scale.set(s, 1, s * 0.7); r.material.opacity = 0.5 * ease(k / 0.25) * (1 - ease((k - 0.3) / 0.7)); }
  // 두 아이
  for (const [who2, a] of [['hero', hero], ['friend', friend]]) {
    let pose = null; if (C[who2] > -1) { C[who2] += dt; pose = clapPose(C[who2]); if (!pose) C[who2] = -9; }
    if (who2 === 'hero' && !pose && kit.body.seen) { a.target = kit.body.pose; a.follow = 0.035; } else { a.target = pose || gesture('up', 0, T, { ph: who2 === 'hero' ? 0 : 2 }); a.follow = 0.07; }
    a.pace = 0.6; a.tick(dt, T);
  }
  hero.lookAt(f < PEAK ? nearSea : far); friend.lookAt(f < PEAK ? nearSea : far);
  stage.tick(dt); kit.snd.tick({ rainbow: 0, kite: 0, rolling: false, roll: 0, calm: kit.resting, gust: 0 });
}
kit.onRest = (v) => { if (v) kit.cap('쉬는 자리입니다. 화면 아무 곳이나 누르면 하던 곳으로 돌아옵니다.', '쉬는 동안에는 파도도 멈춰 기다립니다.'); else kit.cap('하던 곳으로 돌아왔습니다.', '쉬고 와도 처음부터 다시 하지 않습니다.'); };
kit.onLayer = () => { if (kit.started) start(); };
kit.onStart(start);
kit.game = G; kit.sea = sea; kit.help = help; kit.puppet = puppet; kit.clap = clap;
kit.run(stage, frame);
