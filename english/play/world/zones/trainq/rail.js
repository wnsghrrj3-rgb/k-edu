/* 기차 배달부 V3 · 역들이 같이 쓰는 무대(2026-12-03, r1.js 에서 뺐다): 땅과 철길(기차는 제자리, 땅이 흐른다) · 기차 · 고고 · 신호등 ·
 * 내릴 곳(집 · 농장 …, 땅과 같이 흐른다) · 손님 · 달리기/멈추기 · 「그 앞에서 세우기」(stopAt).
 * 역 파일(r1.js · r2.js)은 createRail() 로 무대를 받고, 그 역만의 물건과 마디를 얹는다. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { createStage, clamp } from '../../engine/stage.js';
import { createActor } from '../../engine/actor.js';
import { createCritter } from '../../engine/critter.js?v=81';
import { tone, hiss, unlock } from '../../engine/sound.js';
import { FAST, $, chime, buzz } from '../../engine/v3.js?v=3';

export const T = { CAM: { AIM: [0.6, 1.5, -1.2], TILT: 13, FOV: 30, HALF_W: 7.4, MIN_DIST: 12 }, SKY: ['#8ccbee', '#bfe3f2', '#e9f6de'], TX: -1.6, SPEED: 2.8, ACCEL: 1.6, BRAKE: 3.2, LEN: 8, PZ: -3.3, AT: -3.6, WIN: 2.3, GAP: 10 };
const OWN = ['wall', 'win', 'red', 'green', 'paint', 'water', 'cloth'];                              // 색 · 빛을 따로 바꾸는 조각(재질을 제 것으로 둔다)

export async function createRail(o = {}) {
  const canvas = $('c'), stage = createStage({ canvas, sky: T.SKY, cam: T.CAM, hemi: ['#ffffff', '#bfe0a2', 0.95], sun: { color: '#fff2cf', power: 2.7, pos: [5, 9, 8], box: [-13, 15, 9, -8] }, exposure: 1.0 }), { scene } = stage;
  const V3 = THREE.Vector3, v1 = new V3(), errors = []; addEventListener('error', e => errors.push(String(e.message || e)));
  const L = new GLTFLoader(), load = f => L.loadAsync(new URL('../../assets/' + f, import.meta.url).href).then(g => g.scene);
  const [pack, kit] = await Promise.all([load('train.glb?v=1'), load('trainq.glb?v=1')]);
  const cloneOf = (src, name) => { const s = src.getObjectByName(name); if (!s) throw new Error('모형에 없다: ' + name); const c = s.clone(); c.position.set(0, 0, 0); c.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return c; };
  const mat = (c, m = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...m });
  function thing(name) {                                                                    // trainq.glb 의 물체 하나 — 색을 입히는 조각은 재질을 따로 둔다
    const g = cloneOf(kit, name), parts = {}; g.traverse(n => { const m = n.name && n.name.match(/^[a-z]+_([a-z0-9]+)/); if (m && !parts[m[1]]) parts[m[1]] = n; });
    for (const k of OWN) if (parts[k]) { let own = null; parts[k].traverse(m => { if (m.isMesh) { own = own || m.material.clone(); m.material = own; } }); parts[k].userData.mat = own; }
    g.userData.parts = parts; g.userData.name = name; return g;
  }
  const pm = (g, k) => g.userData.parts[k] && g.userData.parts[k].userData.mat;
  const tint = (g, c, k = 'wall') => { const m = pm(g, k); if (m) m.color.set(c); };
  const glow = (g, on) => { const m = pm(g, 'win'); if (m) { m.emissive.set('#ffd27a'); m.emissiveIntensity = on ? 1.6 : 0; } };
  function lamp(g, k, on) { const m = pm(g, k); if (!m) return; if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(on ? 1 : 0.28); m.emissive.copy(m.userData.c0); m.emissiveIntensity = on ? 1.7 : 0; }
  // 땅과 철길
  { const under = new THREE.Mesh(new THREE.PlaneGeometry(200, 70).rotateX(-Math.PI / 2), mat('#8ccf62')); under.position.set(0, -0.2, 3); under.receiveShadow = true; scene.add(under); }
  const tiles = []; for (let i = -4; i <= 5; i++) { const t = cloneOf(pack, i % 2 ? 'tileB' : 'tileA'); t.traverse(m => { if (m.isMesh) m.castShadow = false; }); scene.add(t); tiles.push({ t, i }); }
  const clouds = [[-14, 7.4, -24, 1.5], [-2, 8.8, -27, 1.9], [9, 6.8, -23, 1.3], [19, 8.2, -26, 1.7]].map(([x, y, z, k]) => { const m = cloneOf(pack, 'cloud'); m.position.set(x, y, z); m.scale.setScalar(k); scene.add(m); return m; });
  // 기차
  const train = new THREE.Group(), wheels = []; train.position.x = T.TX; scene.add(train);
  const addWheel = (g, name, r, x, z) => { const w = cloneOf(pack, name); w.position.set(x, 0.14 + r, z); g.add(w); wheels.push({ w, r }); };
  { const loco = new THREE.Group(); loco.add(cloneOf(pack, 'loco')); for (const z of [0.56, -0.56]) { for (const x of [-0.55, 0.35]) addWheel(loco, 'wheelBig', 0.4, x, z); addWheel(loco, 'wheelSmall', 0.24, 1.02, z); } loco.add(cloneOf(pack, 'rod')); train.add(loco);
    const coach = new THREE.Group(); coach.add(cloneOf(pack, 'coachA')); for (const z of [0.56, -0.56]) for (const x of [-0.5, 0.5]) addWheel(coach, 'wheelSmall', 0.24, x, z); coach.position.x = -2.42; train.add(coach); }
  const R = { v: 0, to: 0, scroll: 0, places: [], t: 0, hot: [], expect: null, part: '', step: 0, helped: false, busy: false, riders: [] };
  const puffs = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), mat('#ffffff', { emissive: '#8f98ad', emissiveIntensity: 0.4 })); m.visible = false; scene.add(m); return { m, life: 0, v: new V3() }; }); let puffI = 0;
  const puff = (k = 1) => { const p = puffs[puffI++ % puffs.length]; p.life = 1.5; p.m.position.set(T.TX + 0.95, 2.3, 0); p.v.set(-0.4 - R.v * 0.35, 1.2, 0); p.m.scale.setScalar(0.15 * k); p.m.visible = true; };
  const gogo = await createActor(scene, { model: 'gogo' }), gs = gogo.state;
  const signal = thing('signal'); signal.position.set(3.4, 0, -1.6); signal.scale.setScalar(1.25); signal.visible = false; scene.add(signal);
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.3, 0.5), mat('#8d93a5')); cover.position.set(3.4, 2.55, -1.35); cover.visible = false; scene.add(cover);      // 신호등 가리개(색을 보고는 못 맞히게)

  // 내릴 곳: 땅과 같이 흐른다. id = 그 곳을 가리키는 낱말(R1 은 집 · 농장, R2 는 색)
  function addPlace(key, s, color = null, id = key) { const g = thing(key); if (color) tint(g, color); const k = key === 'farm' ? 1.0 : 1.15; g.scale.setScalar(k); g.userData.k = k; scene.add(g); const p = { key, id, s, g, pop: 0, color }; R.places.push(p); place(p); return p; }
  const xOf = p => p.s - R.scroll, place = p => p.g.position.set(xOf(p), 0, T.PZ);
  function clearPlaces() { for (const p of R.places) scene.remove(p.g); R.places.length = 0; }
  const popP = p => { p.pop = 1; };
  // 손님
  const pool = {}; for (const k of o.critters || ['rabbit', 'pig', 'duck', 'chicken']) { const c = await createCritter(scene, k, { size: 1.55 }); c.root.visible = false; pool[k] = c; }
  function setRider(kind, mode, x = 0) { const c = pool[kind]; c.root.visible = mode !== 'off'; const r = R.riders.find(q => q.kind === kind) || (R.riders.push({ kind, c }), R.riders[R.riders.length - 1]); r.mode = mode; r.x = x; return r; }

  /** 잠깐의 움직임(초, u 0→1) — 놀이의 시계로 흐른다. 역 파일이 같이 쓴다. */
  const tweens = [], tw = (sec, f) => new Promise(res => tweens.push({ t: 0, sec: Math.max(0.01, sec * FAST), f, res }));
  const onStep = [];
  onStep.push(dt => { for (let i = tweens.length - 1; i >= 0; i--) { const q = tweens[i]; q.t += dt; const u = Math.min(1, q.t / q.sec); q.f(u); if (u >= 1) { tweens.splice(i, 1); q.res(); } } });                                                                        // 역이 얹는 매 장면의 일
  function step(dt) {
    R.t += dt; R.v += clamp(R.to - R.v, -T.BRAKE * dt, T.ACCEL * dt); if (R.to === 0 && R.v < 0.02) R.v = 0; R.scroll += R.v * dt;
    for (const { t, i } of tiles) t.position.x = i * T.LEN - (R.scroll % (T.LEN * 2));
    for (const w of wheels) w.w.rotation.z -= R.v * dt / w.r;
    if (R.v > 0.3 && Math.random() < dt * 3 * R.v / T.SPEED) puff(); else if (R.v === 0 && Math.random() < dt * 0.5) puff(0.7);
    for (const p of puffs) if (p.life > 0) { p.life -= dt; p.m.position.addScaledVector(p.v, dt); p.m.scale.multiplyScalar(1 + dt * 0.9); if (p.life <= 0) p.m.visible = false; }
    for (const c of clouds) { c.position.x -= R.v * dt * 0.12; if (c.position.x < -26) c.position.x += 52; }
    train.position.y = R.v > 0.1 ? Math.abs(Math.sin(R.t * 9)) * 0.012 : 0;
    for (const p of R.places) { place(p); if (p.pop > 0) { p.pop = Math.max(0, p.pop - dt * 2.2); p.g.scale.setScalar(p.g.userData.k * (1 + Math.sin(p.pop * Math.PI) * 0.16)); } }
    gs.pos.x = T.TX - 0.88; gs.pos.z = 0.06; gs.y = 0.7 + train.position.y; gs.target = null;
    for (const r of R.riders) { const c = r.c; if (r.mode === 'ride') { c.state.pos.set(T.TX - 2.42 + 0.1, 0, 0); c.state.y = 0.78 + train.position.y; } else if (r.mode === 'ground') { c.state.pos.set(r.x - (r.world ? R.scroll : 0), 0, r.z ?? -1.2); c.state.y = 0; } c.update(dt); }
    for (const f of onStep) f(dt);
    gogo.update(dt);
  }
  gogo.place(T.TX - 0.88, 0.06, 0.45);
  const runTrain = () => { if (R.to === 0) { R.to = T.SPEED; puff(1.5); tone(300, 520, 0.18, { type: 'triangle', g: 0.09 }); gogo.act('pullLever'); } };
  const stopTrain = () => { if (R.to > 0) { R.to = 0; hiss(0.5, { g: 0.07, f: 3000 }); stage.shake(0.03); gogo.act('pullLever'); } };
  const until = async (f, max = 30) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < max * 1000) await new Promise(r => setTimeout(r, 30)); };
  /** 기차가 달려 그 내릴 곳 앞에 선다(시범 · 이야기 장면). */
  async function driveTo(key, color = null, id = key) { const p = addPlace(key, R.scroll + 13, color, id); runTrain(); await until(() => xOf(p) <= T.AT + 0.9); stopTrain(); await until(() => R.v === 0); popP(p); glow(p.g, true); return p; }
  // 손(3D 누르기): R.hot = [{ at: () => 세계의 점, tap }] 가운데 가장 가까운 것
  canvas.addEventListener('pointerdown', ev => { unlock(); let best = null, bd = 150; for (const h of R.hot) { const p = stage.screenOf(h.at()); const d = Math.hypot(p.x - ev.clientX, p.y - ev.clientY); if (d < bd) { bd = d; best = h; } } if (best) best.tap(); });
  const play = () => stage.play(FAST < 1 ? dt => { for (let i = 0; i < 8; i++) step(dt); } : step);   // 확인용 빨리 돌리기
  const home = k => stage.view({ AIM: T.CAM.AIM, TILT: T.CAM.TILT, HALF_W: T.CAM.HALF_W }, k || 3);
  return { THREE, T, R, stage, scene, canvas, errors, pack, kit, cloneOf, mat, thing, pm, tint, glow, lamp, train, gogo, signal, cover, addPlace, xOf, clearPlaces, popP, pool, setRider, onStep, tw, step, runTrain, stopTrain, until, driveTo, play, home, v1 };
}

/** 「그 앞에서 세우기」를 만든다 — 달리는 기차를 target 인 곳 앞에서 Stop 으로 세운다. 내릴 곳이 줄지어 지나가고, 지나치면 다시 온다.
 *  stopAt(target, type, sayIt(slow), support, o = { spawn(next, turn) → 내릴 곳, gap, stopOpt: Stop 단추의 선택지 }) → 틀린 횟수(지나친 것 포함) */
export function makeStopAt(rail, v3) {
  const { R, scene, xOf, addPlace, clearPlaces, runTrain, stopTrain, until, popP, glow } = rail, { W, gogoSay, enWord, note, teach, optEl, clearTray, tray } = v3;
  return async function stopAt(target, type, sayIt, support = 'none', o = {}) {
    let wrongs = 0, passes = 0, next = R.scroll + 12, turn = 0; const gap = o.gap || T.GAP; clearPlaces(); clearTray();
    const b = optEl(o.stopOpt, support === 'none' ? 'none' : 'label'); tray.appendChild(b); R.expect = { kind: 'timing', answer: target };
    const spawn = () => { const p = o.spawn(next, turn++); next += gap; return p; };
    spawn(); spawn(); runTrain(); await sayIt(false);
    const near = () => R.places.find(p => Math.abs(xOf(p) - T.AT) < Math.min(T.WIN, gap * 0.45));
    for (;;) {
      const pressed = await new Promise(res => { let live = true; b.onpointerdown = ev => { ev.preventDefault(); unlock(); if (live) { live = false; res(true); } };
        R.expect.press = () => { if (live) { live = false; res(true); } };
        (async () => { while (live) { await new Promise(r => setTimeout(r, 40)); if (o.hint || passes + wrongs > 0) b.classList.toggle('ring', R.places.some(p => p.id === target && Math.abs(xOf(p) - T.AT) < 1.8)); for (const p of R.places) if (p.id === target && !p.passed && xOf(p) < T.AT - T.WIN) { p.passed = true; live = false; res(false); } if (R.places[R.places.length - 1].s - R.scroll < 16) spawn(); while (R.places.length && xOf(R.places[0]) < -16) scene.remove(R.places.shift().g); } })(); });
      if (!pressed) { passes++; buzz(); await gogoSay(passes > 1 ? `**${W[target].text}** 가 오면 내가 알려 줄게!` : '앗, 지나쳤어! 다시 올 거야.'); await sayIt(true); if (passes > 1) { R.helped = true; b.classList.remove('nolabel'); } continue; }
      stopTrain(); await until(() => R.v === 0, 4); const p = near();
      if (p && p.id === target) { chime(); popP(p); glow(p.g, true); b.classList.add('yes'); return wrongs + passes; }
      wrongs++; buzz(); if (p) { note(target, type, 'wrong', { confused: p.id }); popP(p); await gogoSay(`여긴 **${W[p.id].text}** 야.`); await enWord(p.id); note(p.id, 'hear'); } else await gogoSay('아직이야. 조금 더 가 보자!');
      if (wrongs === 2) { await gogoSay(`**${W[target].text}** 는 이렇게 생겼어.`); await teach(target); } if (wrongs >= 3) { R.helped = true; b.classList.remove('nolabel'); }
      await sayIt(true); runTrain();
    }
  };
}
