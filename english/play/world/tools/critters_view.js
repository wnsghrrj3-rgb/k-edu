/* 확인용 — 오리 · 토끼(engine/critter.js)를 고고 옆에 세워 본다. 놀이가 아니다.
 *   (아무것도 없이)            세 줄: 앞 비스듬히 · 옆 · 뒤 비스듬히 — 오리 어미와 새끼 둘 · 고고 · 토끼와 작은 토끼
 *   ?family=duck,rabbit,cat,dog,owl,cow,chicken,pig   고고를 가운데 두고 전부 나란히(윗줄 앞 · 아랫줄 옆) — 종류는 CRITTER 표의 이름 아무거나
 *   ?close=duck|rabbit|cat|…         한 마리를 크게 네 쪽에서(&mood=joy|wow|sleep · &size=)
 *   ?strip=idle|walk|run|hop|flap|squash|mood|look&kind=duck|rabbit&n=8   시간 차례 한 장(윗줄 앞 비스듬히 · 아랫줄 옆). &span=초 · &size= · &v=빠르기
 *   ?auto=명령,명령…(&kinds=cat,dog,owl — 기본 duck,rabbit)          ten(열 마리) · gait:walk · hop · hop:높이:초 · squash · flap · mood:joy · look · unlook · v:빠르기 · place · peep · step:초 → 제목 READY {…}
 * 때는 전부 update(dt) 로만 흐른다(화면 찍기 · 자동 확인이 같은 결과). */
import * as THREE from 'three';
import { createStage, Q } from '../engine/stage.js?v=1';
import { createActor } from '../engine/actor.js?v=1';
import { createCritter, CRITTER } from '../engine/critter.js?v=1';

const errors = []; addEventListener('error', e => errors.push(String(e.message))); addEventListener('unhandledrejection', e => errors.push(String(e.reason)));
const cerr = console.error; console.error = (...a) => { errors.push(a.join(' ').slice(0, 200)); cerr(...a); };
const stage = createStage({ canvas: document.getElementById('c'), sky: ['#bfe6ff', '#dff3ff', '#f4f9e6'], hemi: ['#ffffff', '#cfe0a8', 0.9], cam: { AIM: [0, 0.5, 0], TILT: 9, FOV: 26, HALF_W: 2.9, MIN_DIST: 6 } });
const floor = new THREE.Mesh(new THREE.CircleGeometry(12, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#bfdc8e', roughness: 1 })); floor.receiveShadow = true; stage.scene.add(floor);
const R = stage.renderer, cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60), D = Math.PI / 180;
/** 한 장에 여러 칸을 그려 붙이는 종이. */
function sheetOf(cols, rows) {
  const Wd = innerWidth, Hd = innerHeight, s = document.createElement('canvas'); s.width = Wd; s.height = Hd; s.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:8'; document.body.append(s);
  const x = s.getContext('2d'), w = Math.floor(Wd / cols), h = Math.floor(Hd / rows); R.setPixelRatio(1); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); document.getElementById('c').style.visibility = 'hidden';
  return { w, h, shot(col, row, pos, at, label) { cam.position.set(...pos); cam.lookAt(...at); cam.updateMatrixWorld(); R.render(stage.scene, cam); x.drawImage(R.domElement, col * w, row * h, w, h); if (label) { x.fillStyle = '#3d5a22'; x.font = '800 ' + Math.max(13, Math.round(h / 16)) + 'px sans-serif'; x.fillText(label, col * w + 8, row * h + Math.max(18, h / 12)); } } };
}
const run = (list, sec, dt = 1 / 120) => { for (let t = 0; t < sec - 1e-6; t += dt) for (const c of list) c.update(dt); };

if (Q.has('auto')) {
  // 자동 확인: 약속의 함수를 전부 불러 보고 상태를 제목에 적는다
  const list = [], log = [], tgt = new THREE.Vector3(2, 0.4, 2), out = new THREE.Vector3(); const kinds = (Q.get('kinds') || 'duck,rabbit').split(',');
  for (const k of kinds) { const c = await createCritter(stage.scene, k, {}); c.place((list.length - (kinds.length - 1) / 2) * 1.0, 0, 0); list.push(c); }
  const each = f => list.forEach(f), snap = name => { const c = list[0], r = list[1] || c; log.push([name, c.state.gait, +c.root.position.y.toFixed(3), c.state.air ? 1 : 0, +r.root.position.y.toFixed(3), r.state.air ? 1 : 0, +c.head(out).y.toFixed(2)].join('|')); };
  const cmd = {
    async ten() { for (let i = 0; i < 8; i++) { const c = await createCritter(stage.scene, i % 2 ? 'rabbit' : 'duck', { size: 0.5 + (i % 3) * 0.25 }); c.place(-2 + i * 0.55, -0.8, i * 0.4); list.push(c); } },
    gait(g) { each(c => c.setGait(g)); }, hop(h, d) { each(c => h ? c.hop(+h, +d || 0.4) : c.hop()); }, squash(a) { each(c => a ? c.squash(+a) : c.squash()); }, flap(s) { each(c => s ? c.flap(+s) : c.flap()); },
    mood(m) { each(c => c.mood(m)); }, look() { each(c => c.lookAt(tgt)); }, unlook() { each(c => c.lookAt(null)); }, v(x) { each(c => { c.state.v = +x; }); }, place() { each((c, i) => c.place(-2 + i * 0.5, 0.6, 1)); }, peep() { each(c => c.peep && c.peep()); },
    size(x) { each(c => { c.state.size = +x; }); }, step(sec) { run(list, +sec, 1 / 60); },
  };
  for (const word of Q.get('auto').split(',').filter(Boolean)) { const [n, ...a] = word.split(':'); if (!cmd[n]) { errors.push('명령 없음 ' + n); continue; } await cmd[n](...a); snap(word); }
  let bad = 0; each(c => c.root.traverse(o => { for (const k of ['position', 'scale', 'quaternion']) for (const x of o[k].toArray()) if (!Number.isFinite(x)) bad++; }));
  const glb = {}; for (const e of performance.getEntriesByType('resource')) { const m = /assets\/(\w+)\.glb/.exec(e.name); if (m) glb[m[1]] = (glb[m[1]] || 0) + 1; }
  R.setPixelRatio(1); stage.st.ready = true; stage.resize(); stage.render(); window.__list = list;
  document.title = 'READY ' + JSON.stringify({ n: list.length, real: list.filter(c => c.ready).length, glb, nan: bad, ver: CRITTER.VER, errors, log });
} else if (Q.has('strip')) {
  // 띠 그림: 종류마다 두 줄(앞 비스듬히 · 옆). kind=duck,rabbit 이면 네 줄
  const name = Q.get('strip'), kinds = (Q.get('kind') || 'duck').split(','), n = +(Q.get('n') || 8), sh = sheetOf(n, 2 * kinds.length), tgt = new THREE.Vector3();
  const span = +(Q.get('span') || ({ idle: 4, walk: 1.0, run: 0.7, hop: 0.9, flap: 0.9, squash: 0.8, mood: 3.2, look: 2.4 })[name] || 1);
  for (const [ki, kind] of kinds.entries()) {
    const c = await createCritter(stage.scene, kind, { size: +(Q.get('size') || 1) }), S = c.state; let t = 0, did = 0;
    c.place(0, 0, 0); run([c], 1.5); if (Q.get('v')) S.v = +Q.get('v');
    if (name === 'walk' || name === 'run') { c.setGait(name); run([c], 2); }
    const at = time => { if (time >= 0.1 && !did) { did = 1; if (name === 'hop') c.hop(+(Q.get('h') || 0.35), +(Q.get('d') || 0.45)); if (name === 'flap') c.flap(0.6); if (name === 'squash') c.squash(0.3); }
      if (name === 'mood') c.mood(time < 0.5 ? 'idle' : time < 1.3 ? 'joy' : time < 2.1 ? 'wow' : time < 2.9 ? 'sleep' : 'idle');
      if (name === 'look') c.lookAt(time < 0.2 ? null : time < 1.0 ? tgt.set(1.5, 0.3, 1.5) : time < 1.8 ? tgt.set(-1.5, 1.2, 1) : null); };
    const hop = name === 'hop' ? 1 : 0, hh = CRITTER[kind].h * S.size, mid = hh * (0.62 + 0.25 * hop), far = (2.6 * Math.max(hh, 0.4) + 0.5) * (1 + 0.3 * hop);
    for (let i = 0; i < n; i++) {
      const tTo = span * i / (n - 1); while (t < tTo - 1e-6) { at(t); c.update(1 / 120); t += 1 / 120; }
      sh.shot(i, ki * 2, [far * 0.5, mid + far * 0.3, far * 0.9], [0, mid, 0], kind + ' ' + name + ' ' + tTo.toFixed(2)); sh.shot(i, ki * 2 + 1, [far * 1.05, mid + 0.1, 0.0], [0, mid, 0]);
    }
    c.root.visible = false;
  }
  document.title = 'READY strip ' + kinds + ' ' + name + ' ' + JSON.stringify(errors);
} else if (Q.has('family')) {
  // 한 식구: 고고를 가운데 두고 전부 나란히 — 윗줄 앞 비스듬히 · 아랫줄 옆
  const kinds = (Q.get('family') || 'duck,rabbit,cat,dog,owl,cow,chicken,pig').split(','), g = await createActor(stage.scene, { model: 'gogo' }), cs = [], gap = 0.78, half = Math.ceil(kinds.length / 2), xs = [];
  for (const [i, k] of kinds.entries()) { const c = await createCritter(stage.scene, k, {}); xs.push(i < half ? -(half - i) * gap - 0.25 : (i - half + 1) * gap + 0.25); cs.push(c); }
  const sh = sheetOf(1, 2), wide = Math.max(...xs.map(Math.abs)) + 0.6;
  for (const [row, a] of [[0, 22], [1, 90]]) {
    g.place(0, 0, a * D); g.state.target = null; cs.forEach((c, i) => c.place(xs[i], 0.1, a * D)); for (let i = 0; i < 90; i++) { g.update(1 / 60); cs.forEach(c => c.update(1 / 60)); }
    const far = wide / (Math.tan(12 * D) * cam.aspect); sh.shot(0, row, [0, 0.5 + far * 0.13, far], [0, 0.5, 0], '');
  }
  document.title = 'READY family ' + kinds + ' real ' + cs.filter(c => c.ready).length + ' ' + JSON.stringify(errors);
} else if (Q.has('close')) {
  const kind = Q.get('close'), c = await createCritter(stage.scene, kind, { size: +(Q.get('size') || 1) }), sh = sheetOf(4, 1); c.place(0, 0, 0); if (Q.get('mood')) c.mood(Q.get('mood')); run([c], 1.2);
  const hh = CRITTER[kind].h, mid = hh * 0.5, far = 2.3;
  for (const [i, a] of [0, 35, 90, 150].entries()) sh.shot(i, 0, [Math.sin(a * D) * far, mid + 0.35, Math.cos(a * D) * far], [0, mid, 0], kind + ' ' + a + '°');
  window.__c = c; document.title = 'READY close ' + kind + ' ' + JSON.stringify(errors);
} else {
  // 나란히: 오리 어미 · 새끼 둘 · 고고 · 토끼 · 작은 토끼 — 세 쪽에서
  const g = await createActor(stage.scene, { model: 'gogo' }), cs = [], spots = [['duck', -1.05, 0.1, 1], ['duck', -1.62, 0.25, 0.5], ['duck', -1.98, 0.05, 0.5], ['rabbit', 1.05, 0.1, 1], ['rabbit', 1.7, 0.2, 0.6]];
  for (const [k, x, z, size] of spots) { const c = await createCritter(stage.scene, k, { size }); c.place(x, z, 0); cs.push(c); }
  const sh = sheetOf(1, 3);
  for (const [row, a, label] of [[0, 25, '앞'], [1, 90, '옆'], [2, 152, '뒤']]) {
    g.place(0, 0, a * D); g.state.target = null; cs.forEach((c, i) => c.place(spots[i][1], spots[i][2], a * D)); for (let i = 0; i < 90; i++) { g.update(1 / 60); cs.forEach(c => c.update(1 / 60)); }
    const far = 2.5 / (Math.tan(12 * D) * cam.aspect); sh.shot(0, row, [0, 0.55 + far * 0.13, far], [0, 0.55, 0], '');
  }
  document.title = 'READY look ' + JSON.stringify(errors);
}
