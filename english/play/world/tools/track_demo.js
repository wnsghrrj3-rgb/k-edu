/* 확인용 · 흘러가는 길과 세상이 먼저 일을 내는 부탁(묶음 7-0) — 모형 없이 상자만으로 engine/track.js · engine/ask.js 의 cue · engine/act.js 를 돌려 본다.
 * 놀이가 아니다(마을에서 들어가는 문이 없다). 새 구역의 놀이 파일이 따라 쓸 가장 작은 본보기이기도 하다.
 * 고고가 수레를 타고 있고, 화면을 누르면 가고 다시 누르면 선다. 길에 통나무(log)가 다가오면 고고가 "Stop!" 을 외친다(cue).
 * 확인: ?auto=go,step:3,stop,step:2 · ?auto=acts:4,go,step:1,stop,step:1,go,until:log,stop,step:2(혼자) · …,until:log,step:8(끝까지 안 서면 고고가 제 손으로) */
import * as THREE from 'three';
import { createAct } from '../engine/act.js?v=1';
import { createTrack } from '../engine/track.js?v=1';

const C = await createAct('T1', { cam: { AIM: [0, 1.2, 0], TILT: 12, FOV: 30, HALF_W: 5, MIN_DIST: 10 }, sky: ['#9fd4f0', '#bfe3f2', '#e9f6e4'], home: [0, 0, Math.PI / 2], game: 'track-demo' });
const { scene, gogo, s, T, seen, cue } = C, mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });
const tile = c => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(4, 0.2, 6), mat(c)); m.position.set(2, -0.1, 0); m.receiveShadow = true; g.add(m); return g; };
const cart = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 1), mat('#d9603f')); cart.position.set(0, 0.15, 0); cart.castShadow = true; scene.add(cart);
const R = { v: 0, to: 0, self: false };
const track = createTrack({ scene, origin: [0, 0, 0], axis: [1, 0, 0], LEN: 4, tiles: [tile('#9bd37c'), tile('#86c56c')], AHEAD: 12, BEHIND: 8, every: T.CUE_GAP, first: 12,
  plan: (at, n, tr) => { const log = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 2.4).rotateX(Math.PI / 2), mat('#8a5a36')); log.castShadow = true; tr.add('log', at, log, { off: new THREE.Vector3(0, 0.25, 0) }); } });
const stopAsk = C.A.asks.find(a => a.words[0] === 'stop'), cueSt = () => ({ read: k => k === 'speed' ? R.to : undefined, at: out => { const it = track.ahead('log'); return it ? track.where(it, out) : out.set(3, 0.3, 0); }, mime: (w, on) => gogo.pose('reach', on ? 1 : 0), self: () => { R.self = true; setGo(false); seen.add('self'); } });
function setGo(on) { if ((R.to > 0) === on) return; R.to = on ? T.SPEED : 0; C.shout(on ? 'go' : 'stop', null, { gap: 0.6 }); }
const play = {
  first: { show(n) { C.brain.run(async tok => { setGo(true); await C.brain.wait(tok, 1.2); setGo(false); play.first.done = true; }); play.first.done = false; }, ready: () => play.first.done, ring: () => new THREE.Vector3(0, 0.6, 0), r: () => 0.7, done: false },
  step(dt) {
    R.v += THREE.MathUtils.clamp(R.to - R.v, -T.BRAKE * dt, T.ACCEL * dt); track.advance(R.v * dt); track.tick(); s.pos.set(0, 0, 0); s.y = 0.3; s.target = null;
    const it = track.ahead('log'); if (it && !it.cued && track.dist(it) < T.SEE_AHEAD && R.to > 0) { it.cued = true; seen.add('see'); cue.fire(stopAsk, cueSt()); }
    if (it && track.dist(it) < T.SELF_STOP) { it.done = true; if (R.v < 0.05) seen.add('stopped'); else { seen.add('late'); cue.end('late'); } track.remove(it); }
  },
  onUp() { if (C.isTap()) { setGo(R.to === 0); C.act(); } },
  spots: { cart: () => new THREE.Vector3(0, 0.6, 0) }, cueSt,
  auto: { go: () => { setGo(true); C.act(); }, stop: () => { setGo(false); C.act(); }, until: async (a, b, tick) => { for (let i = 0; i < 3000; i++) { const it = track.ahead(a); if (it && track.dist(it) < T.SEE_AHEAD - 0.5) return; await tick(); } C.errors.push('until: ' + a + ' 가 오지 않는다'); } },
  summary: () => ({ speed: +R.v.toFixed(2), track: track.summary() }),
};
C.start(play);
