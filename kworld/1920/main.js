/* 독립군의 1920년 · 판 엔진(2026-12-07, 설계 「큰판셋 v1」 ③ B판 · B-11 차례 1 = 틀 + 2막 · 12-08 차례 2 = 1막)
   청산리 main.js 의 장 엔진(띠 · 꼬리표 · 장 넘기기 · 저장 · 조작 셋 · 시점 · 작은 지도 · 길잡이)을 옮기고 막 · 자리 · 값 둘(마을 · 흔적)을 더했다.
   장마다 다른 것은 b21.js … 에. 장은 ctx 를 받아 { start, update, tasks, job, signal, tags, cine, result } 를 돌려준다.
   기준: 직접 총을 겨누는 조작은 없다(설계 ⑥ 3) — 살피고 알리고 버틴다. 적은 쓰러지면서 사라진다. 우리 편은 「다쳐서 뒤로 보냈다」로만.
   한 줄 가운데 슬래시 두 개 주석 금지(블록 주석만). */
import * as THREE from 'three';
import { $, clamp, lerp, dist, stage, sunLight, sayLine, controls, overBar, missions, loadArt, ART, art, artInst, tone, noise, resumeAudio, remember, TRAIL_KEY } from '../scene/kit.js';
import { MAP_W, MAP_H, H, Hq, floorAt, mainD, losClear, slopeAt, ZONES, VILLAGES, PEAKS, VALLEYS, WATER_Y, SCHOOL, buildTerrain, buildWater, farRing, plantForest, shadeForestFloor, mapImage, groundRing, groundFan } from './map.js';
import { seasonTint } from './season.js?v=3';
import { makeArmy, makeFx, smokeColumn, path, crowd, firstArt } from './enemy.js';
import { makePeople } from './people.js?v=3';
import { makeWeather } from './weather.js';
import { dressWorld, dressVillage, dressRiver, dressSchool, jangseung, chimney, HOUSE, SUMMER_FIELDS } from './dress.js?v=3';
import { buildWinter, snowOn } from './art1920.js?v=1';
import { ACTS, ROLES, CHS, BANDS, BAND0, BAND1, BAND3, BAND5, PRESET, PRESET_T, SAVE_KEY, SAVE_V1, V1_ORDER } from './acts.js?v=5';
import b11 from './b11.js?v=3';
import b12 from './b12.js?v=3';
import b13 from './b13.js?v=3';
import b21 from './b21.js?v=3';
import b22 from './b22.js?v=3';
import b23 from './b23.js?v=3';
import b31 from './b31.js?v=3';
import b32 from './b32.js?v=3';
import b51 from './b51.js?v=4';
import b52 from './b52.js?v=2';
import c_v1 from './v1.js?v=3';
import c_v2 from './v2.js?v=3';
import c_v3 from './v3.js?v=3';
import c_v4 from './v4.js?v=3';
import c_v5 from './v5.js?v=3';
import c_r1 from './r1.js?v=3';
import c_r2 from './r2.js?v=3';
import c_r3 from './r3.js?v=3';
import c_r4 from './r4.js?v=3';
import c_r5 from './r5.js?v=4';
import { meet, met } from '../core/bigdogam.js';
import { makeTense } from './tense1920.js?v=2';
import { BOARD, E as DG, whoIds, placeIds, TASK as DGTASK, afterIds, act4Ids, notTaken, askYou, openedNow, trailMarks } from './keep1920.js?v=1';

const Q = new URLSearchParams(location.search);
const MUTE = Q.get('mute') === '1', SEED = +(Q.get('seed') || 1920), LITE = Q.get('lite') === '1' || (navigator.hardwareConcurrency || 8) <= 4;
const MODS = { b11, b12, b13, b21, b22, b23, b31, b32, b51, b52, v1: c_v1, v2: c_v2, v3: c_v3, v4: c_v4, v5: c_v5, r1: c_r1, r2: c_r2, r3: c_r3, r4: c_r4, r5: c_r5 };
/* 자리(12-08 B 차례 5): 척후 · 마을 사람 · 연락원 — 다음 장은 같은 자리의 장 */
const ROLE = (c) => (c && c.role) || 'scout', RNAME = { scout: '척후', villager: '마을 사람', runner: '연락원' };
const NEXT = (i) => { for (let j = i + 1; j < CHS.length; j++) if (ROLE(CHS[j]) === ROLE(CHS[i])) return j; return CHS.length; };
const FIRST = (act, role) => CHS.findIndex((c) => c.act === act && ROLE(c) === role);
const BASEOF = (act) => act === 1 ? BAND1 : act === 3 ? BAND3 : act === 4 ? BAND4 : act === 5 ? BAND5 : BAND0;
const BAND4 = { troop: 86, ammo: 46, hunger: 40, village: 60, trace: 26 };   /* 자리 판 4막(어랑촌)을 처음 할 때 값 — 청산리 사흘째쯤 */
const I5 = Math.max(0, CHS.findIndex((c) => c.act === 5));   /* 5막 첫 장의 자리 */   /* 막마다 처음 값 */
const I3 = Math.max(0, CHS.findIndex((c) => c.act === 3));   /* 3막 첫 장의 자리 */
const IDX = (id) => Math.max(0, CHS.findIndex((c) => c.id === id)), I2 = IDX('b21');   /* 2막 첫 장의 자리 */

/* ───── 화면 ───── */
const { canvas, renderer, scene, cam, resize } = stage({ fog: [0xcfdde6, 140, 620], exposure: 1.08, fov: 40 });
cam.far = 1500; cam.updateProjectionMatrix();
const hemi = new THREE.HemisphereLight(0xeaf4ff, 0x6a7a4a, 1.3); scene.add(hemi);
const sun = sunLight(scene, { color: 0xfff2d8, intensity: 2.5, box: [56, 56], far: 280, pos: [60, 90, 230], target: [100, 0, 170] });
addEventListener('resize', resize); resize();

/* 그림: 블렌더 모델(없으면 청산리 것, 그것도 없으면 네모) */
try { await loadArt('people', 'nature', 'props'); } catch (e) { console.warn('art', e); }
try { await loadArt('cheongsan', 'cheongsan2'); } catch (e) { console.warn('cheongsan art', e); }
try { await loadArt('bongo'); } catch (e) { console.warn('bongo art (아직 없음 — 청산리 모델로 대신)', e.message || e); }
try { await loadArt('y1920'); } catch (e) { console.warn('y1920 art (채우기 모델 — 없으면 예전 코드 도형으로 대신)', e.message || e); }
try { await loadArt('gando'); } catch (e) { console.warn('gando art (1막 봄 모델 — 없으면 bongo · 네모로 대신)', e.message || e); }

/* ───── 큰 지형 · 물 · 숲 · 마을 ───── */
const terrain = buildTerrain(scene, { cs: LITE ? 3 : 2.5 });
const water = buildWater(scene);
const sky = farRing(scene, 7);
const allHouses = Object.values(VILLAGES).flat();
const CLEAR = [[142, 200, 11], [228, 192, 11], [196, 140, 11], [198, 566, 7], [190, 556, 7], [186, 562, 5], [203, 577, 5], [194, 585, 5], [178, 514, 7], [146, 98, 8], [172, 300, 6], [272, 242, 9]];   /* 장에서 쓰는 자리(봉우리 살피는 곳 · 깃발 · 고리)는 바위 · 나무를 비운다 */
const avoid = (x, z) => CLEAR.some((c) => dist(x, z, c[0], c[1]) < c[2]) || allHouses.some((h) => dist(x, z, h[0], h[1]) < 9) || dist(x, z, 186, 242) < 10 || dist(x, z, 176, 640) < 10 || Math.abs(mainD(x, z)[0]) < 4;
const forest = plantForest(scene, { seed: SEED, lite: LITE, avoid });
dressWorld({ scene, forest, lite: LITE, avoid });
shadeForestFloor(terrain.mesh, forest.put);
const FG = new Uint8Array(Math.ceil(MAP_W / 8) * Math.ceil(MAP_H / 8)); for (const [x, z] of forest.put) { const i = Math.floor(x / 8), j = Math.floor(z / 8); if (i >= 0 && j >= 0 && i < MAP_W / 8 && j < MAP_H / 8) FG[j * Math.ceil(MAP_W / 8) + i] = Math.min(255, FG[j * Math.ceil(MAP_W / 8) + i] + 1); }
const forestAt = (x, z) => { const i = Math.floor(x / 8), j = Math.floor(z / 8); return i >= 0 && j >= 0 && i < MAP_W / 8 && j < MAP_H / 8 ? FG[j * Math.ceil(MAP_W / 8) + i] : 0; };
const SNOWREC = []; let snowRec = true, snowAuto = false;   /* 마을을 꾸밀 때 세운 것(겨울에 눈을 얹을 자리) · 5막의 장이 세우는 것에는 바로 눈을 얹는다 */
const putArt = (n, x, z, ry = 0, s = 1, tints) => { if (!n) return null; const m = art(n, tints); if (!m || (m.isMesh && !m.geometry.attributes.position)) return null; m.position.set(x, Math.min(Hq(x, z), Hq(x + 2.2, z), Hq(x - 2.2, z), Hq(x, z + 2.2), Hq(x, z - 2.2)) - 0.1, z); m.rotation.y = ry; m.scale.setScalar(s); scene.add(m); if (snowRec) SNOWREC.push([n, x, m.position.y, z, s, ry]); else if (snowAuto) snowOn(m, n); return m; };
dressVillage(putArt, VILLAGES.gang, { seed: 2 }); dressVillage(putArt, VILLAGES.ha, { seed: 3 }); dressVillage(putArt, VILLAGES.jung, { seed: 4 }); dressVillage(putArt, VILLAGES.sang, { seed: 5, well: [184, 198], big: true });
dressRiver(putArt, scene); dressSchool(putArt); snowRec = false;
const JANG = [172, 300]; jangseung(scene, JANG[0], JANG[1], 0);
const chimneys = VILLAGES.sang.map(([x, z]) => chimney(scene, x + 1, z - 1));
for (const [x, z] of VILLAGES.jung) chimneys.push(chimney(scene, x + 1, z - 1));

/* ───── 군대 · 효과 · 사람 · 날씨 ───── */
const army = makeArmy(scene), fx = makeFx(scene, cam), ppl = makePeople(scene, { mute: MUTE, getS: () => S });
const me = ppl.mk({ shirt: 0xc8c0a8, pants: 0x5a5a52, hat: 'scarf', rifle: false, pack: true, satchel: true, belt: true, scarf: 0xb04a3a });
/* 자리마다 차림: 척후는 짐 · 띠 · 가방, 마을 사람은 맨몸, 연락원은 쪽지 가방만 */
function outfit(role) { me.traverse((o) => { const g = o.userData && o.userData.gear; if (g) o.visible = role === 'scout' || (role === 'runner' && g === 'satchel'); }); }
const meRing = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.8, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false })); meRing.rotation.x = -Math.PI / 2; scene.add(meRing);
const weather = makeWeather({ scene, cam, sun, hemi, sky, mute: MUTE, lite: LITE }); weather.ground = Hq;

/* ───── 소리 ───── */
const T = (...a) => { if (!MUTE) tone(...a); }, N = (...a) => { if (!MUTE) noise(...a); };
const SFX = {
  shot: (d = 1) => { N(0.09, 0.22 * d, 900 + Math.random() * 500); N(0.25, 0.08 * d, 220); },
  volley: (d = 1) => { for (let i = 0; i < 6; i++) N(0.12, 0.16 * d, 700 + Math.random() * 700, Math.random() * 0.35); N(0.6, 0.12 * d, 160); },
  far: () => { T(55, 30, 1.4, 'sine', 0.18); N(1.2, 0.08, 90); },
  drum: (v = 0.35) => { T(90, 50, 0.32, 'sine', v); N(0.08, v * 0.4, 200); },
  bugle: () => { [523, 659, 784, 1047].forEach((f, i) => T(f, f, 0.22, 'triangle', 0.16, i * 0.2)); },
  whistle: () => { T(1800, 2100, 0.5, 'sine', 0.12); },
  crow: () => { T(980, 620, 0.16, 'sawtooth', 0.06); T(940, 600, 0.18, 'sawtooth', 0.06, 0.24); },
  cough: () => { N(0.12, 0.25, 700); N(0.1, 0.2, 600, 0.22); },
  beat: (v) => { T(62, 44, 0.12, 'sine', v); T(58, 40, 0.12, 'sine', v * 0.7, 0.16); },
  step: () => N(0.05, 0.04, 300), rustle: () => N(0.1, 0.04, 1800), knock: () => { N(0.05, 0.2, 500); N(0.05, 0.2, 500, 0.18); },
  good: () => { T(660, 660, 0.12, 'triangle', 0.12); T(880, 880, 0.12, 'triangle', 0.12, 0.11); T(1320, 1320, 0.22, 'triangle', 0.1, 0.22); },
  bad: () => { T(300, 180, 0.4, 'square', 0.08); }, page: () => T(440, 660, 0.1, 'triangle', 0.1), flag: () => { N(0.3, 0.1, 2400); T(392, 392, 0.12, 'triangle', 0.1); } };

/* ───── 상태 ───── */
const S = { mode: 'title', view: 0, yaw: 0, yawT: 0, zoom: 1, camYaw: 0, t: 0, px: 180, pz: 600, pdir: 0, moving: false, running: false, said: {}, sayT: 0,
  crouch: false, scoping: false, scopeYaw: 0, scopePitch: 0, band: { ...BAND0 }, tags: {}, ci: 0, cht: 0, det: 0, detOn: false, workT: 0, workKey: '', jobLabel: '', camLift: 0, log: [], chLog: [], stepT: 0, beatT: 0, tension: 0, role: 'scout' };
const { say: say0, tick: sayTick } = sayLine(S);
/* 터치 기기에서는 글쇠 이름 대신 단추 이름으로 */
const TK = { C: '숙이기', F: '깃발', Space: '보기(꾹)' };
function touchKeys(s) { if (!ctl.isTouch || typeof s !== 'string') return s; return s.replace(/<kbd>(C|F|Space)<\/kbd>/g, (m, k) => `<kbd>${TK[k]}</kbd>`).replace(/(^|[\s(])(C|F|Space)(?=$|[\s),!.]|\s?로)/g, (m, a, k) => a + '「' + TK[k] + '」'); }
const say = (t, ...r) => say0(touchKeys(t), ...r);
const ctl = controls(S, say);
let WIN = null;   /* 겨울 눈 겹(5막에 처음 들어갈 때 한 번 만든다 — 지붕 · 낟가리 · 장독 · 바위 · 덤불 위) */
function winterSnow(on) { if (on && !WIN) { try { WIN = buildWinter({ scene, forest, placed: SNOWREC, lite: LITE }); if (BASE) for (const o of WIN.all) BASE.add(o); } catch (e) { console.warn('winter snow', e); WIN = { all: [], set() {}, lod() {} }; } } if (WIN) WIN.set(on); }
let CH = null, TL = [], curTask = null, BASE = null, timers = [];   /* 장 안 시간으로 미루기(장이 바뀌면 지운다) */
/* 발 디딘 높이: 장이 정한 바닥(얼음장 위처럼)이 있으면 그것, 없으면 땅 */
const gy = (x, z) => { const g = CH && CH.ground ? CH.ground(x, z) : null; return g != null ? g : Hq(x, z); };

/* ───── 띠 다섯 ───── */
const BAND_OF = Object.fromEntries(BANDS.map((b) => [b.k, b]));
$('bands').innerHTML = BANDS.map((b) => `<div class="bp" id="b_${b.k}" title="${b.tip || ''}"><div class="l"><span>${b.icon} ${b.name}</span><b>0</b></div><i><u style="background:${b.col}"></u></i></div>`).join('');
function band(k, d, why, quiet) { if (!d || !BAND_OF[k]) return; const v0 = S.band[k]; S.band[k] = clamp(Math.round((v0 + d) * 10) / 10, 0, 100); const real = S.band[k] - v0; if (!real) return;
  const bad = BAND_OF[k].bad === 'down' ? real < 0 : real > 0; const e = $('b_' + k); if (!quiet) { e.classList.remove('hit', 'gain'); void e.offsetWidth; e.classList.add(bad ? 'hit' : 'gain'); }
  if (!quiet) popText(`${BAND_OF[k].icon} ${BAND_OF[k].name} ${real > 0 ? '+' : ''}${Math.round(real)}`, bad ? '#ff9a7a' : '#a8f0a0'); S.chLog.push({ k, d: real, why }); hud(); }
let popT = 0; function popText(t, col) { const p = $('pop'); p.textContent = t; p.style.color = col; p.style.transition = 'none'; p.style.top = '42%'; p.style.opacity = 1; void p.offsetWidth; p.style.transition = 'opacity .5s, top 1.2s'; p.style.top = '36%'; popT = 1.2; }
function hud() { for (const b of BANDS) { const e = $('b_' + b.k), v = Math.round(S.band[b.k]); e.querySelector('b').textContent = v; e.querySelector('u').style.width = v + '%'; } }

/* ───── 명령 · 장 첫 장면 ───── */
/* ───── 도감(설계 ①-7 「끝나도 남는다」): 처음 만난 사람 · 물건 · 곳을 남기고 작은 알림 한 줄 — 길잡이 카드는 가리지 않는다 ───── */
let dgT = 0; const dgQ = [], dgOnce = new Set();
function seen(ids) { if (!ids) return; for (const id of ids) { const e = DG[id]; if (!e) continue; const first = meet(BOARD, id, e); if (first && !dgOnce.has(id)) dgQ.push(e.name); dgOnce.add(id); } }
function dgTick(dt) { const e = $('dg'); if (!e) return; if (dgT > 0) { dgT -= dt; if (dgT <= 0) e.classList.remove('on'); return; } if (dgQ.length && S.mode === 'play' && cardT <= 0) { e.textContent = '📖 도감에 남았다 — ' + dgQ.splice(0, 2).join(' · '); e.classList.add('on'); dgT = 3.4; } }
let cmdT = 0; function cmd(who, text, sec = 3.6) { seen(whoIds(who)); const e = $('cmd'); e.innerHTML = `<small>${who}</small>${text}`; e.style.opacity = 1; cmdT = sec; SFX.drum(0.4); }
let cardT = 0; function card(a, b, sec = 3.6, c = '') { const e = $('card'); e.querySelector('em').textContent = c; e.querySelector('b').textContent = a; e.querySelector('span').textContent = b; e.classList.add('on'); cardT = sec; }

/* ───── 땅 고리 ───── */
const pads = {};
function pad(key, x, z, col = 0xffcf4d, r = 1.7) { if (pads[key]) { scene.remove(pads[key].m); } const m = groundRing(scene, x, z, r - 0.4, r, col, 0.85); m.visible = false; pads[key] = { m, x, z, r }; return pads[key]; }
function clearPads() { for (const k in pads) { scene.remove(pads[k].m); delete pads[k]; } }

/* ───── 꼬리표 ───── */
const tagBox = $('tags'), tags = Array.from({ length: 18 }, () => { const d = document.createElement('div'); d.className = 'tag'; tagBox.appendChild(d); return d; });
let ti = 0; const v3 = new THREE.Vector3();
function put(x, y, z, html, cls = '') { const d = tags[ti]; if (!d) return false; const q = v3.set(x, y, z).project(cam); if (q.z > 1 || Math.abs(q.x) > 1.05 || Math.abs(q.y) > 1.05) return false; ti++; d.style.display = 'block'; d.style.left = ((q.x + 1) / 2) * innerWidth + 'px'; d.style.top = ((1 - q.y) / 2) * innerHeight + 'px'; const c = 'tag' + (cls ? ' ' + cls : ''); if (d.className !== c) d.className = c; if (d._h !== html) { d.innerHTML = html; d._h = html; } return true; }

/* ───── 고르기 판: 카드(얻는 것 · 잃는 것을 고르기 전에 보여 준다 — 설계 ① 한 장의 틀) ───── */
let choiceFns = null;
function choose(q, opts, sub = '') { const e = $('choice'); e.innerHTML = `<div class="q">${q}${sub ? `<small>${sub}</small>` : ''}</div><div class="cc">` + opts.map((o, i) => `<button data-i="${i}" ${o.off ? 'disabled' : ''}><kbd>${i + 1}</kbd><span class="ic">${o.ic || '•'}</span><b>${o.t}</b>${o.s ? `<small>${o.s}</small>` : ''}${o.gain ? `<i class="g">＋ ${o.gain}</i>` : ''}${o.loss ? `<i class="l">－ ${o.loss}</i>` : ''}${o.off && o.why ? `<i class="w">${o.why}</i>` : ''}</button>`).join('') + '</div>'; e.style.display = 'flex'; choiceFns = opts; document.body.classList.add('choosing'); $('cmd').style.opacity = 0; cmdT = 0;
  e.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); pick(+b.dataset.i); })); }
function pick(i) { if (!choiceFns || !choiceFns[i] || choiceFns[i].off) return; const f = choiceFns[i].fn; closeChoice(); SFX.page(); f(); }
function closeChoice() { document.body.classList.remove('choosing'); $('choice').style.display = 'none'; $('choice').innerHTML = ''; choiceFns = null; }

/* ───── 조작 셋 ───── */
function setCrouch(v) { S.crouch = v; $('bCrouch').classList.toggle('on', v); $('kC').classList.toggle('on', v); SFX.rustle(); if (v) say('엎드렸다 — 들킴이 거의 안 오른다. 느리게 기어간다', 'crouch1', 2.6); }
function setScope(v) { if (S.mode !== 'play' && v) return; if (v === S.scoping) return; S.scoping = v; $('bLook').classList.toggle('on', v); $('kS').classList.toggle('on', v); $('scope').style.display = v ? 'block' : 'none'; $('scopeT').style.display = v ? 'block' : 'none';
  if (v) { S.scopeYaw = S.view === 2 ? S.pdir2 || 0 : S.yaw + Math.PI; S.scopePitch = -0.04; S.scopeT0 = S.t; say('살피는 중 — ←→ 로 둘러보기, 손을 떼면 그만', 'scope1', 2.4); } }
function doSignal() { if (S.mode !== 'play' || !CH) return; if (CH.signal && CH.signal()) { SFX.flag(); return; } say('지금은 신호를 올릴 때가 아니다 — 붉은 고리(깃발 자리)에서', null, 2.2); }
addEventListener('keydown', (e) => { if (e.repeat) return; if (e.code === 'KeyC') setCrouch(!S.crouch); if (e.code === 'Space') setScope(true); if (e.code === 'KeyF') doSignal(); if (/^Digit[1-4]$/.test(e.code) && choiceFns) pick(+e.code.slice(5) - 1); });
addEventListener('keyup', (e) => { if (e.code === 'Space') setScope(false); });
addEventListener('blur', () => setScope(false));
$('bCrouch').addEventListener('pointerdown', (e) => { e.stopPropagation(); setCrouch(!S.crouch); });
$('bLook').addEventListener('pointerdown', (e) => { e.stopPropagation(); setScope(true); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('bLook').addEventListener(ev, () => setScope(false));
$('bFlag').addEventListener('pointerdown', (e) => { e.stopPropagation(); doSignal(); });

/* ───── 살피기 ───── */
let targets = [];
const eye = new THREE.Vector3();
function scopeUpdate(dt) {
  const keys = ctl.keys; const ix = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0) + ctl.sx, iy = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0) - ctl.sz;
  S.scopeYaw -= ix * 1.1 * dt; S.scopePitch = clamp(S.scopePitch + iy * 0.6 * dt, -0.5, 0.35);
  const lines = [];
  for (const g of targets) { if (g.off && g.off()) continue; const d = dist(eye.x, eye.z, g.x, g.z), brg = Math.atan2(g.x - eye.x, g.z - eye.z), dif = Math.atan2(Math.sin(brg - S.scopeYaw), Math.cos(brg - S.scopeYaw)), inView = Math.abs(dif) < 0.17;
    const vis = inView && d < (g.range || 460) && (!g.ok || g.ok(eye));
    if (vis) { g.t = (g.t || 0) + dt; if (!g.seen && g.t >= (g.need || 0.6)) { g.seen = true; if (g.onSeen) g.onSeen(); SFX.page(); } if (g.label) put(g.x, g.y + (g.labelY || 3), g.z, g.label(), g.seen ? (g.cls || 'seen') : ''); if (g.seen && g.line) lines.push(g.line()); }
    else g.t = Math.max(0, (g.t || 0) - dt * 2); }
  $('scopeT').innerHTML = lines.length ? lines.slice(0, 3).join('<br>') : '← → 로 둘러보기 · 높은 곳에 오르면 더 멀리 보인다';
}
/* ───── 들킴 ───── */
function exposure() { let e = S.crouch ? (S.moving ? 0.1 : 0.04) : S.running ? 2.2 : S.moving ? 1.0 : 0.45; const up = Hq(S.px, S.pz) - floorAt(S.px, S.pz); if (!S.crouch && up > 14) e *= 1.4; if (forestAt(S.px, S.pz) >= 3) e *= 0.6; if (weather.rain > 0.5) e *= 0.5; if (weather.flashing && !S.crouch) e *= 3; return e; }

/* ───── 작은 지도(세로로 긴 골짜기) ───── */
const mini = $('mini'), mg = mini.getContext('2d'), MIMG = mapImage(0.5);
function drawMini() {
  const W = mini.width, Hh = mini.height, R = (CH && CH.miniR) || [0, 0, MAP_W, MAP_H], k = Math.min(W / (R[2] - R[0]), Hh / (R[3] - R[1])), ox = R[0], oz = R[1];
  mg.fillStyle = '#26301e'; mg.fillRect(0, 0, W, Hh); mg.drawImage(MIMG, ox * 0.5, oz * 0.5, (R[2] - R[0]) * 0.5, (R[3] - R[1]) * 0.5, 0, 0, (R[2] - R[0]) * k, (R[3] - R[1]) * k);
  const X = (x) => (x - ox) * k, Z = (z) => (z - oz) * k;
  mg.font = 'bold 13px sans-serif'; mg.textAlign = 'center'; mg.lineWidth = 3;
  for (const z of ZONES) { if (!CH || !CH.zones || CH.zones.includes(z.id)) { mg.strokeStyle = 'rgba(0,0,0,.7)'; mg.fillStyle = '#fff6d8'; mg.strokeText(z.name, X(z.x), Z(z.z)); mg.fillText(z.name, X(z.x), Z(z.z)); } }
  for (const c of army.columns) { if (c.gone || !c.seen) continue; const p = army.center(c); if (!p) continue; mg.fillStyle = '#e0301e'; mg.strokeStyle = '#fff'; mg.lineWidth = 2; mg.beginPath(); mg.arc(X(p[0]), Z(p[1]), 5, 0, 6.28); mg.fill(); mg.stroke(); }
  if (CH && CH.mini) CH.mini(mg, k, X, Z);
  TZ.threatMini(mg, X, Z, S.t);
  mg.save(); mg.translate(X(S.px), Z(S.pz)); mg.rotate(-me.rotation.y + Math.PI); mg.fillStyle = '#ffcf4d'; mg.strokeStyle = '#2a2410'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(0, -9); mg.lineTo(6, 6); mg.lineTo(0, 3); mg.lineTo(-6, 6); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
}

/* ───── 시점 ───── */
const look = new THREE.Vector3(), camGoal = new THREE.Vector3();
const TITLE_PATH = path([[176, 720], [178, 620], [180, 540], [172, 480], [186, 400], [182, 320], [180, 250], [184, 190], [170, 140], [150, 100]]);
function cinemaOn(v) { document.body.classList.toggle('cine', !!v); }
function view(dt = 1 / 30) {
  const py = gy(S.px, S.pz);
  if (S.mode === 'title') { const u = (S.t * 7) % (TITLE_PATH.L + 120), s = Math.min(u, TITLE_PATH.L), [x, z] = TITLE_PATH.at(s), [lx, lz] = TITLE_PATH.at(Math.min(TITLE_PATH.L, s + 90)); const side = Math.sin(S.t * 0.05) * 24; cam.position.set(x + side, Math.max(Hq(x + side, z), Hq(x, z)) + 34, z + 30); cam.lookAt(lx, Hq(lx, lz) + 6, lz); setFov(46); setNear(1); return; }
  if (S.view !== 0 && S.view !== 1) setNear(0.5);
  if (S.scoping) { setFov(14); setNear(0.5); eye.set(S.px, py + (S.crouch ? 1.25 : 1.65), S.pz); cam.position.copy(eye); const cp = Math.cos(S.scopePitch); look.set(eye.x + Math.sin(S.scopeYaw) * cp * 50, eye.y + Math.sin(S.scopePitch) * 50, eye.z + Math.cos(S.scopeYaw) * cp * 50); cam.lookAt(look); cinemaOn(false); return; }
  const cn = S.mode === 'play' && CH && CH.cine ? CH.cine() : null; cinemaOn(!!cn);
  if (cn) { setFov(cn.fov || 42); setNear(0.5); camGoal.set(cn.pos[0], Math.max(cn.pos[1], Hq(cn.pos[0], cn.pos[2]) + 3), cn.pos[2]); cam.position.lerp(camGoal, cn.snap ? 1 : 0.05); cam.lookAt(cn.look[0], cn.look[1], cn.look[2]); return; }
  const ca = S.mode === 'play' && S.view === 0 && CH && CH.camAt ? CH.camAt() : null;   /* 장이 정한 내려다보기(봉우리 위처럼 뒤가 숲일 때) */
  if (ca) { setFov(ca.fov || 44); camGoal.set(ca.pos[0], Math.max(ca.pos[1], Hq(ca.pos[0], ca.pos[2]) + 16), ca.pos[2]); cam.position.lerp(camGoal, 0.08); cam.lookAt(ca.look[0], ca.look[1], ca.look[2]); setNear(2); return; }
  if (S.view === 3) { const R = (CH && CH.region) || [60, 100, 300, 660], cx = (R[0] + R[2]) / 2, cz = (R[1] + R[3]) / 2, fov = 30, t = Math.tan(fov * Math.PI / 360), h = Math.max((R[3] - R[1]) / (2 * t), (R[2] - R[0]) / (2 * t * cam.aspect)) + 40; setFov(fov); camGoal.set(cx, h, cz + h * 0.12); cam.position.lerp(camGoal, 0.12); cam.lookAt(cx, 0, cz); return; }
  const d = S.yawT - S.yaw; S.yaw += d * 0.14; const a = S.yaw;
  const up = py - floorAt(S.px, S.pz), pull = clamp((up - 6) / 20, 0, 1) * (CH && CH.noPull ? 0 : 1), deep = forestAt(S.px, S.pz) >= 4 ? 1 : 0;
  let hh, bk, ahead, fov;
  if (S.view === 1) { hh = 8.5; bk = 11; ahead = 3; fov = 50; }
  else if (S.view === 2) { setFov(60); const fx2 = Math.sin(S.pdir2 || 0), fz = Math.cos(S.pdir2 || 0); camGoal.set(S.px - fx2 * 6.2, py + 3.4, S.pz - fz * 6.2); camGoal.y = Math.max(camGoal.y, Hq(camGoal.x, camGoal.z) + 1.5); cam.position.lerp(camGoal, 0.15); cam.lookAt(S.px + fx2 * 6, py + 1.4, S.pz + fz * 6); return; }
  else { hh = lerp(lerp(21, 16, deep), 42, pull); bk = lerp(lerp(25, 20, deep), 42, pull); ahead = lerp(5, 14, pull); fov = 40; }
  const pk = 1 - 0.24 * TZ.push(); hh *= S.zoom * pk; bk *= S.zoom * pk; setFov(fov);   /* 「간신히!」 — 잠깐 가까이 당긴다(움직임 줄이기면 없음) */
  const tx = S.px - Math.sin(a) * ahead, tz = S.pz - Math.cos(a) * ahead, ty = py + 1;
  camGoal.set(tx + Math.sin(a) * bk, ty + hh + S.camLift, tz + Math.cos(a) * bk);
  const gh = Hq(camGoal.x, camGoal.z) + (forestAt(camGoal.x, camGoal.z) >= 2 ? 15 : 4); if (camGoal.y < gh) camGoal.y = gh;
  cam.position.lerp(camGoal, 0.1);
  if (!losClear(cam.position.x, cam.position.y, cam.position.z, S.px, py + 1.2, S.pz, 3)) S.camLift = Math.min(40, S.camLift + dt * 30); else S.camLift = Math.max(0, S.camLift - dt * 8);
  const sh = fx.shake; look.set(tx + (Math.random() - 0.5) * sh, ty + (Math.random() - 0.5) * sh, tz); cam.lookAt(look);
  setNear(clamp(Math.min(cam.position.distanceTo(v3.set(S.px, py + 1, S.pz)) * 0.4, (cam.position.y - Hq(cam.position.x, cam.position.z)) * 0.5), 0.5, 6));
}
function setNear(n) { if (Math.abs(cam.near - n) > 0.3) { cam.near = n; cam.updateProjectionMatrix(); } }
function setFov(f) { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } }

/* ───── 할 일(꼭 할 일 / 골라서 할 일) · 길잡이 카드 ───── */
const doneSeen = {};
const atSeen = {};   /* 도감: 그 일을 하던 자리(끝났을 때 내가 그 가까이에 있었는지 본다 — 남이 대신 한 일은 도감에 안 남는다) */
function refreshTasks() { TL = CH && CH.tasks ? CH.tasks() : []; for (const t of TL) { t.ok = t.done(); t.lost = !t.ok && t.gone && t.gone(); const key = S.ci + '|' + t.id, dk = DGTASK[CHS[S.ci].id + '|' + t.id];
    if (dk && !t.ok && !t.wait && t.at && (!t.can || t.can())) { try { const a = t.at(); if (a) atSeen[key] = [a[0], a[1]]; } catch (e) { /* 그대로 */ } }
    if (dk && t.ok && doneSeen[key] === false) { const a = atSeen[key]; if (a && dist(S.px, S.pz, a[0], a[1]) < 22) seen(dk); }
    if (t.ok && doneSeen[key] === false) { const p = $('mpop'); if (p) { p.innerHTML = `✅ 해냈다!<small>${t.t}</small>`; p.classList.add('on'); setTimeout(() => p.classList.remove('on'), 1700); } SFX.good(); } doneSeen[key] = t.ok; }
  const live = (t) => !t.ok && !t.lost && !t.wait && (!t.can || t.can()) && t.at && t.at();
  curTask = TL.find((t) => t.req && live(t)) || TL.find((t) => !t.req && live(t)) || TL.find((t) => t.req && !t.ok && !t.lost && t.wait) || null; }
function drawTodo() { const el = $('todo'); if (!CH) { el.innerHTML = ''; return; } const req = TL.filter((t) => t.req), opt = TL.filter((t) => !t.req);
  const line = (t) => `<div class="${t.ok ? 'on' : t === curTask ? 'now' : t.lost ? 'on' : ''}">${t.ok ? '✅' : t === curTask ? '▶' : t.lost ? '✖' : t.req ? '⬜' : '◻'} ${t.t}${t.n && !t.ok ? ` ${t.n()[0]}/${t.n()[1]}` : ''}</div>`;
  const html = `<div class="main">⭐ ${CH.goal}</div>` + req.map(line).join('') + (opt.length ? `<div class="sub">골라서 할 일</div>` + opt.map(line).join('') : '');
  if (el._h !== html) { el.innerHTML = html; el._h = html; } }
const proxy = { get t() { return curTask ? curTask.t : (CH && CH.idle) || '기다린다'; }, how: () => touchKeys(curTask ? (typeof curTask.how === 'function' ? curTask.how() : curTask.how) : '') + '<i hidden>' + (curTask ? curTask.id + S.ci : '') + '</i>', n: () => (curTask && curTask.n ? curTask.n() : null), done: () => false, at: () => (curTask && !S.scoping ? curTask.at() : null), tag: () => { const g = curTask && curTask.tag; return typeof g === 'function' ? g() : g || '여기!'; } };
const mis = missions(scene, cam, [proxy], { groundY: (x, z) => Hq(x, z), sound: !MUTE });
/* 채우기 3 긴장 손질: 마감 · 다가오는 것 · 아슬아슬 · 숨죽이기 · 드러남(tense1920.js) */
const TZ = makeTense({ S, $, T, N, say, scene, groundFan, Hq, THREE, MUTE, mis });
function misHead() { const h = mis.card.firstElementChild, req = TL.filter((t) => t.req), C0 = CHS[S.ci], txt = CH ? `${C0.act}막 ${C0.n}장 · ${CH.place} · ${curTask && !curTask.req ? '골라서 할 일' : `꼭 할 일 ${req.filter((t) => t.ok).length}/${req.length}`}` : ''; if (h.textContent !== txt) h.textContent = txt; }

/* ───── 장 넘기기 · 저장 ───── */
function ctxFor() { return { THREE, scene, cam, S, H: Hq, Hfull: H, floorAt, mainD, losClear, slopeAt, forestAt, say, cmd, card, band, pad, pads, put, choose, closeChoice, SFX, army, fx, ppl, me, path, smokeColumn, groundRing, groundFan, art, artInst, putArt, ART, exposure, setCrouch, sky, sun, hemi, weather, water, chimneys, JANG, PEAKS, VILLAGES, VALLEYS, WATER_Y, MUTE, LITE, SEED,
  crowd, firstArt, HOUSE, SCHOOL, MAP_W, MAP_H, gy, terrain, forest, season: (k) => seasonTint(terrain.mesh, terrain.grid, k), mini: () => drawMini(), refreshTasks: () => refreshTasks(), get CH() { return CH; },
  addTarget: (g) => { targets.push(g); return g; }, later: (sec, fn) => { timers.push({ t: S.cht + sec, fn }); }, endChapter, clockEnd: (...a) => TZ.clockEnd(...a), reveal: (...a) => TZ.reveal(...a), hush: (o) => TZ.hush(o), lamp: (...a) => TZ.lamp(...a), tense: TZ, choosing: () => !!choiceFns, get targets() { return targets; }, setLight, mapImg: MIMG }; }
/* 빛: 장마다 시각을 정한다 — { sun:[색,세기], hemi:[색,세기], fog:[색,가까이,멀리], sky:[위,아래,해] , exp } */
function setLight(o) { if (o.sun) { sun.color.set(o.sun[0]); sun.intensity = o.sun[1]; } if (o.hemi) { hemi.color.set(o.hemi[0]); hemi.intensity = o.hemi[1]; if (o.hemi[2] != null) hemi.groundColor.set(o.hemi[2]); } if (o.fog) { scene.fog.color.set(o.fog[0]); scene.fog.near = o.fog[1]; scene.fog.far = o.fog[2]; } if (o.sky) sky.paint(o.sky[0], o.sky[1], o.sky[2], o.sky[3] || [-0.5, 0.35, 0.4], o.sky[4] != null ? o.sky[4] : 0.45); if (o.clouds) sky.setClouds(o.clouds[0], o.clouds[1]); if (o.exp) renderer.toneMappingExposure = o.exp; weather.snapBase(); }
const DAY = { sun: [0xfff2d8, 2.5], hemi: [0xeaf4ff, 1.3, 0x6a7a4a], fog: [0xcfdde6, 140, 620], sky: [0x5f9fe0, 0xdfeaf2, 0xfff0c8], clouds: [0xffffff, 0.9], exp: 1.08 };
function startChapter(i, fromSave) {
  timers = []; TZ.reset(); S.ci = i; S.cht = 0; S.det = 0; S.detOn = false; S.detLabel = ''; S.said = {}; S.chLog = []; S.workT = 0; S.workKey = ''; S.camLift = 0; S.view = 0; S.zoom = 1; S.tension = 0; setCrouch(false); setScope(false); closeChoice();
  army.reset(); ppl.clear(); clearPads(); targets = []; $('spot').style.display = 'none'; S.mode = 'play'; if (CH && CH.dispose) CH.dispose();
  if (!BASE) BASE = new Set(scene.children); else for (const o of [...scene.children]) if (!BASE.has(o)) scene.remove(o);
  $('cmd').style.opacity = 0; cmdT = 0; $('say').style.opacity = 0; S.sayT = 0; $('title').classList.remove('on'); $('title').innerHTML = ''; document.body.classList.remove('titling');
  S.frozen = false; weather.clear(); setLight(DAY); for (const c of chimneys) c.on = true; seasonTint(terrain.mesh, terrain.grid, CHS[i].act === 1 ? 1 : CHS[i].act === 3 || CHS[i].act === 4 ? 2 : CHS[i].act === 5 ? 3 : 0); water.mesh.visible = true; for (const m of SUMMER_FIELDS) if (m) m.visible = CHS[i].act === 2; if (forest.season) forest.season(CHS[i].act === 3 || CHS[i].act === 4 ? 2 : CHS[i].act === 5 ? 3 : 0); winterSnow(CHS[i].act === 5); snowAuto = CHS[i].act === 5;
  const C0 = CHS[i]; S.role = ROLE(C0); outfit(S.role); CH = MODS[C0.id](ctxFor()); CH.start(fromSave); if (WIN) WIN.lod(true);
  for (const k in atSeen) delete atSeen[k]; seen(placeIds(C0.id, CH.place)); if (C0.id === 'b51' && a4()) seen(act4Ids(a4()));   /* 도감: 들어선 곳 · 4막(청산리 판)을 마치고 돌아왔으면 그때 만난 것 */
  S.yaw = S.yawT = CH.yaw != null ? CH.yaw : 0; $('time').firstChild.textContent = CH.when + ' ';
  card(`${C0.act}막 ${C0.n}장 · ${CH.title}`, CH.place + ' — ' + CH.when, 4, `${ACTS[C0.act - 1].season} · ${ACTS[C0.act - 1].name}`); refreshTasks(); hud(); place(0);
}
/* 저장은 장 이름(id)으로 — 장이 앞에 더해져도(1막) 자리가 어긋나지 않는다. 예전 저장(v1, 2막 셋만 있던 때의 차례 번호)도 읽는다 */
function saveAt(ci, band, tags) { try { localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 2, id: CHS[ci].id, band, tags, role: S.role, at: Date.now() })); } catch (e) { /* 저장 못 해도 판은 그대로 */ } }
function saveGame(next) { saveAt(next, S.band, S.tags); }
function readSave() { try { let d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (!d) { const o = JSON.parse(localStorage.getItem(SAVE_V1) || 'null'); if (o && o.v === 1 && V1_ORDER[o.ci]) d = { ...o, v: 2, id: V1_ORDER[o.ci] }; }
  if (!d || d.v !== 2 || !d.band) return null; const ci = CHS.findIndex((c) => c.id === d.id); return ci >= 0 ? { ...d, ci } : null; } catch (e) { return null; } }
function clearSave() { try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(SAVE_V1); } catch (e) { /* 그대로 */ } }
let LAST = null;
const bandRow = (b, b0) => `<div class="bands">${BANDS.map((x) => { const v = Math.round(b[x.k]), d = b0 ? Math.round(b[x.k] - b0[x.k]) : 0, bad = x.bad === 'down' ? d < 0 : d > 0; return `<span>${x.icon} ${x.name} <b>${v}</b>${d ? `<em class="${bad ? 'dn' : 'up'}">${d > 0 ? '+' : ''}${d}</em>` : ''}</span>`; }).join('')}</div>`;
function endChapter(res) {
  if (S.mode !== 'play') return; S.mode = 'result'; $('spot').style.display = 'none'; setScope(false); setCrouch(false); closeChoice(); $('det').style.display = 'none'; LAST = res; cinemaOn(false); TZ.pause(); seen(afterIds(CHS[S.ci].id, S.tags));
  const C0 = CHS[S.ci], next = NEXT(S.ci), scout = ROLE(C0) === 'scout', term = scout && C0.act === 3 && (next >= CHS.length || CHS[next].act !== 3), more = next < CHS.length && !res.lose && !term, actEnd = more && CHS[next].act !== C0.act;   /* 3막 끝은 청산리 판(4막)으로 나간다 */   /* 막의 마지막 장(다음 막이 있다) */
  const b0 = { ...S.band }, night1 = more && res.night !== false && !CH.sameDay && (scout || !actEnd);   /* 자리 판은 막마다 철이 바뀐다 — 막 사이 밤 배고픔 없음(막 끝 카드에서 고름) */ if (night1) { S.band.hunger = clamp(S.band.hunger + 14, 0, 100); }
  if (more || res.lose) saveGame(more ? next : Math.max(0, CHS.findIndex((q) => q.act === C0.act && ROLE(q) === ROLE(C0))));
  else saveAt(S.ci, res.b0 || S.band, res.t0 || S.tags);   /* 판 마지막 장: 끝 화면 전에 나가면 이 장 처음부터 */
  const marks = res.marks ? `<div class="marks">${res.marks.map((m) => `<span class="${m.ok ? 'ok' : ''}">${m.ok ? '✔' : '✘'} ${m.t}</span>`).join('')}</div>` : '';
  const passed = res.pass ? `<div class="pass"><b>다음 장으로 넘어가는 것</b>${res.pass.map((p) => `<span>${p}</span>`).join('')}</div>` : '';
  const night = more ? `<p class="night">${night1 ? `🌙 밤이 지난다 — 배고픔 +${Math.round(S.band.hunger - b0.hunger)}` : CH.sameLine || (!scout && actEnd ? `🍂 철이 바뀐다 — ${CHS[next].act}막 · ${ACTS[CHS[next].act - 1].season} 「${ACTS[CHS[next].act - 1].name}」` : '⏩ 같은 날로 곧바로 이어진다')}${res.nightLine ? ' · ' + res.nightLine : ''}</p>` : '';
  const html = `<div class="kick">${C0.act}막 ${C0.n}장 · ${CH.title}</div><h1>${res.head}</h1>${marks}${bandRow(S.band, res.b0)}<ul class="why">${res.lines.filter(Boolean).map((l) => `<li>${l}</li>`).join('')}</ul>${passed}${night}${more || term ? TZ.cliff(C0.id) : ''}${res.hist ? `<div class="hist">${res.hist}</div>` : ''}`;
  setTimeout(() => {
    const o = $('ov'); o.firstElementChild.innerHTML = html + `<div class="row">${actEnd || !more ? `<button id="go">${C0.act}막을 마치며 →</button>` : `<button id="go">다음 장 — ${CHS[next].n}장 ${CHS[next].title}</button>`}<button id="re1" class="sec">이 장만 다시</button></div>`;
    o.style.display = 'flex'; o.scrollTop = 0;
    $('go').onclick = () => { resumeAudio(); if (actEnd && !scout) showRoleAct(res, next); else if (actEnd) { if (C0.act === 1) showAct1End(next); else showActEnd(res, next); } else if (more) { o.style.display = 'none'; startChapter(next); } else if (C0.act === 3) showAct3End(res); else if (C0.act === 5) showYearEnd(res); else showActEnd(res); };
    const thisCh = S.ci; $('re1').onclick = () => { resumeAudio(); o.style.display = 'none'; S.band = { ...BASEOF(C0.act), ...(LAST.b0 || {}) }; S.tags = { ...(LAST.t0 || S.tags) }; startChapter(thisCh); };
  }, res.delay != null ? res.delay * 1000 : 1800);
}
/* ───── 자리 판(마을 사람 · 연락원)의 막 끝: 짧은 카드 하나 — 같은 때 척후는 무엇을 했나 · 4막은 엿새의 값을 여기서 치른다 ───── */
const SAMEDAY = { villager: ['그때 척후들은 학교 마당에서 줄 맞춰 걷기를 배우고, 밤에는 짐을 지고 고개를 넘었다.', '그때 척후들은 세 봉우리에 숨어 적의 꼬리가 다 들어오기를 기다렸다.', '그때 척후들은 흔적을 지우고 숲으로 긴 행군을 떠났다.', '그 엿새 동안 척후들은 백운평 · 완루구 · 천수평 · 어랑촌 · 고동하에서 버텼다.'],
  runner: ['그때 마을 사람들은 집집이 쌀 한 됫박씩 모았다.', '그때 마을 사람들은 밤새 노인과 아이를 산으로 올렸다.', '그때 마을에 남은 사람들은 무엇을 숨기고 무엇을 태울지 골랐다.', '그 엿새 동안 마을 사람들은 주먹밥을 뭉쳐 산을 올랐다.'] };
function showRoleAct(res, next) {
  const C0 = CHS[S.ci], A = ACTS[C0.act - 1], T = S.tags, me = T[C0.id] || {}, b0 = { ...S.band };
  let four = '';
  if (next < CHS.length && C0.act !== 4) { const nb = BASEOF(CHS[next].act); S.band.hunger = clamp(Math.min(S.band.hunger, nb.hunger + 8), 0, 100); }   /* 철이 바뀌는 사이 배는 다시 채운다(척후 판 막 끝과 같은 셈) */
  if (C0.act === 4) { const ok = me.ok !== false; S.band.troop = clamp(S.band.troop - (ok ? 16 : 24), 25, 100); S.band.ammo = clamp(S.band.ammo - 14, 5, 100); S.band.hunger = clamp(S.band.hunger + 10, 0, 100); S.band.trace = clamp(S.band.trace + 8, 0, 100); T.a4 = { star: ok ? 2 : 1, lose: 0, tags: {} };
    four = `<p class="night">⏩ 엿새가 지나갔다 — 독립군 연합 부대는 청산리 일대에서 크게 이겼다(사회 5-2 지도서 287쪽). 부대는 지치고 줄었다.</p>`; }
  const html = `<div class="kick">${C0.act}막 · ${A.season} 「${A.name}」 끝 · ${RNAME[ROLE(C0)]}</div><h1>${me.head || res.head}</h1>${bandRow(S.band, C0.act === 4 ? b0 : null)}<p class="night">${(SAMEDAY[ROLE(C0)] || [])[C0.act - 1] || ''}</p>${four}${TZ.cliff(C0.id)}
    <div class="row"><button id="go">${next < CHS.length ? `${CHS[next].act}막 「${ACTS[CHS[next].act - 1].name}」 — ${CHS[next].title} →` : '한 해를 마치며 →'}</button></div>`;
  const o = $('ov'); o.firstElementChild.innerHTML = html; o.style.display = 'flex'; o.scrollTop = 0; saveGame(next);
  $('go').onclick = () => { resumeAudio(); o.style.display = 'none'; startChapter(next); };
}
function roleLines(T) { const none = '— (이 장은 하지 않았다)', r = S.role;
  const L = CHS.filter((c) => ROLE(c) === r).map((c) => [`${c.act}막`, c.title, (T[c.id] && T[c.id].head) || none]);
  if (T.a4) L.splice(4, 0, ['4막', '청산리 엿새', T.a4.lose ? '부대가 흩어졌다가 다시 모였다.' : '연합 부대가 청산리 일대에서 이겼다 — 나는 다른 자리에서 그 엿새를 겪었다.']);
  if (T.saved != null) L.push(['5막', '지켜 낸 마을', `${T.saved}곳에 제때 알렸다.${T.farewellName ? ` ${WA(T.farewellName)} 인사했다.` : ''}`]);
  return L; }
/* ───── 2막 끝 화면 ───── */
function showActEnd(res, next) {
  const T = S.tags, B = S.band, win = T.win || 0, upAll = T.upAll || 12, upN = T.upN || 0;
  const star = win >= 0.8 && upN >= upAll && B.troop >= 70 ? 3 : win >= 0.5 && (upN >= upAll - 2 || B.troop >= 70) ? 2 : 1;
  const head = star === 3 ? '골짜기가 이겼다' : star === 2 ? '이겼다 — 그러나 값이 있었다' : '빠져나왔다';
  const diary = [T.lure != null ? `강가 — ${['적이 끝내 따라오지 않아 다시 꾀어야 했다.', '적이 머뭇거리며 따라왔다.', '적이 화가 나서 골짜기 어귀까지 쫓아왔다.', '적이 미끼를 꽉 물었다 — 하촌까지 곧장 따라왔다.'][T.lure]}` : null,
    T.upN != null ? `그날 밤 — 상촌 사람 ${upAll}명 가운데 ${upN}명이 피난 골로 올라갔다.${T.fires ? ` 아궁이 불 ${T.fires}곳을 껐다.` : ''}` : null,
    T.grade ? `새벽 — 홍범도가 물었다. 큰 조는 ${PEAKS[T.bigAt]?.name || '?'}, 막는 조는 ${PEAKS[T.stopAt]?.name || '?'}. (자리 ${T.grade}등급)` : null,
    T.win != null ? `한낮 — ${T.sigLate ? '깃발이 늦었다.' : T.sigEarly ? '깃발이 일렀다 — 꼬리가 빠져나갔다.' : '꼬리가 장승을 지난 뒤 깃발.'} 세 봉우리에서 한꺼번에 쳤다. 그리고 비가 쏟아졌다.` : null].filter(Boolean);
  const html = `<div class="kick">2막 · 여름 「봉오동」 끝 · ${'★'.repeat(star)}${'☆'.repeat(3 - star)}</div><h1>${head}</h1>
    <div class="marks">${[`이긴 크기 ${Math.round(win * 100)}%`, `마을 사람 ${upN}/${upAll} 피난`, `빈 마을 흔적 ${Math.round(B.trace)}`, `부대 ${Math.round(B.troop)}`].map((m, i) => `<span class="${[win >= 0.8, upN >= upAll, B.trace < 30, B.troop >= 70][i] ? 'ok' : ''}">${m}</span>`).join('')}</div>
    ${bandRow(B)}
    <div class="why"><b>✍ 내가 걸어온 길</b><ul>${diary.map((d) => `<li>${d}</li>`).join('')}</ul></div>
    <div class="pass"><b>3막 「숲으로」에 넘겨줄 것</b><span>부대 사기 ${win >= 0.8 ? '높음' : win >= 0.5 ? '보통' : '낮음'}</span><span>👣 흔적 ${Math.round(B.trace)} — ${B.trace >= 40 ? '빈 마을에 우리가 다녀간 표시가 많다' : '표시를 잘 지웠다'}</span><span>🏘 마을 ${Math.round(B.village)}</span></div>
    <div class="hist"><b>진짜 역사는</b><br>3·1 운동 이후 국외에서는 만주와 연해주를 중심으로 무장 독립 투쟁이 활발하게 벌어졌다. <b>홍범도를 중심으로 한 여러 독립군 부대는 봉오동에서 일본군을 물리쳤다.</b> 이 싸움 뒤에 김좌진과 홍범도 등이 이끈 독립군 연합 부대가 청산리 일대에서 다시 크게 이겼다(4막).<br><small>꾀는 조 · 세 봉우리 · 장승 · 마을 사람 이름 · 「흔적」과 「마을」 값 · 소나기를 틈탄 퇴각은 놀이로 꾸민 것이다. 홍범도의 말과 물음도 꾸민 것이다. 싸움의 날짜와 비 이야기는 교과서(지도서)에 나오지 않아 놀이에서는 「여름」으로만 적었다. 다섯 막의 계절 · 막 이름 · 4막 땅 이름은 이 판의 설계와 청산리 판을 따른 것이다.</small></div>
    <div class="hist" style="color:#cfe6c8"><b>너라면?</b> 마을 사람들을 다 산으로 올리느라 늦어질 때, 기다렸겠는가?</div>
    <p class="night">🍂 여름이 가고 가을이 온다 — 3막 「숲으로」는 이 값으로 시작한다. 장이 끝날 때마다 저장(로그인한 자리).</p>
    ${next != null ? TZ.cliff('b23') : ''}
    <div class="row">${next != null ? '<button id="go">3막 「숲으로」로 →</button>' : '<button id="go">처음 화면으로</button>'}<button id="re" class="sec">2막 처음부터 다시</button></div>`;
  const o = $('ov'); o.firstElementChild.innerHTML = html; o.style.display = 'flex'; o.scrollTop = 0; S.mode = next != null ? 'act' : 'end'; if (next == null) clearSave();
  try { localStorage.setItem('kworld_1920_act2_v1', JSON.stringify({ v: 1, band: B, tags: T, star, at: Date.now() })); } catch (e) { /* 그대로 */ }
  if (next != null) { S.band.hunger = Math.min(S.band.hunger, BAND3.hunger); saveGame(next); }   /* 여름과 가을 사이 — 배를 다시 채운다 */
  $('go').onclick = () => { resumeAudio(); o.style.display = 'none'; if (next != null) startChapter(next); else showTitle(); };
  $('re').onclick = () => { resumeAudio(); o.style.display = 'none'; S.band = { ...BAND0, ...(a1Band() || {}) }; S.tags = { ...(a1Tags() || {}) }; startChapter(I2); };
}
/* 2막을 마치고 넘긴 값(3막을 다시 할 때 그 값에서) */
const a2 = () => { try { return JSON.parse(localStorage.getItem('kworld_1920_act2_v1') || 'null'); } catch (e) { return null; } };
const a2Band = () => { const d = a2(); return d && d.band ? { ...d.band, hunger: Math.min(d.band.hunger, BAND3.hunger) } : null; }, a2Tags = () => { const d = a2(); return d && d.tags ? d.tags : null; };
const a3 = () => { try { return JSON.parse(localStorage.getItem('kworld_1920_act3_v1') || 'null'); } catch (e) { return null; } };
const a4 = () => { try { return JSON.parse(localStorage.getItem('kworld_1920_act4_v1') || 'null'); } catch (e) { return null; } };
/* 5막을 시작할 때: 4막(청산리) 끝 값 + 3막까지의 꼬리표. 엿새를 못 넘겼으면(흩어졌다가 다시 모임) 부대는 25 에서 */
const a5Start = () => { const d = a4(), t3 = (a3() && a3().pass && a3().pass.tags) || {}; if (!d || !d.pass) return null; const b = d.pass.band || {};
  return { band: { troop: Math.max(25, Math.round(b.troop || 0)), ammo: Math.round(b.ammo || 20), hunger: Math.min(80, Math.round(b.hunger || 60)), village: Math.round(b.village == null ? 55 : b.village), trace: Math.round(b.trace || 30) }, tags: { ...t3, a4: { star: d.star || 0, lose: d.lose || 0, tags: d.pass.tags || {} } } }; };
/* ───── 3막 끝 화면 → 4막(청산리 판)으로 ───── */
const CARRY = { rice: '쌀', coat: '겨울옷', ammo: '탄약' };
function showAct3End(res) {
  const T = S.tags, B = S.band, carry = T.carry || [], erased = T.erased || 0, eraseAll = T.eraseAll || 4;
  const star = B.troop >= 75 && B.trace <= 25 && carry.length >= 2 && erased >= eraseAll ? 3 : B.troop >= 60 && (B.trace <= 40 || erased >= eraseAll - 1) ? 2 : 1;
  const head = star === 3 ? '숲에 닿았다 — 마을에는 표시가 거의 없다' : star === 2 ? '숲에 닿았다' : '지친 채 숲에 닿았다';
  const council = T.council === 'fight' ? '싸우기로 했다' : T.council === 'avoid' ? '피하기로 했다' : '';
  const diary = [T.carry ? `떠나는 아침 — ${carry.map((k) => CARRY[k] || k).join(' · ')}을(를) 지고 나섰다. 흔적 ${eraseAll}곳 가운데 ${erased}곳을 지웠다.${T.hid ? ` 마을 사람들과 ${T.hidName || '남은 것'}을 숨겼다.` : ''}` : null,
    T.route ? `긴 행군 — ${T.routeName || '숲길'}로 북쪽 숲까지 갔다.${T.met ? ` 가는 길에 다른 부대 ${T.met}곳을 만났다.` : ''}` : null,
    council ? `숲속 회의 — 김좌진 부대와 홍범도 부대가 한 숲에 모였다. 우리는 ${council}. 그러나 적이 먼저 따라잡았다.` : null].filter(Boolean);
  const pass = { band: { ...B }, tags: { ...T } };
  const html = `<div class="kick">3막 · 가을 「숲으로」 끝 · ${'★'.repeat(star)}${'☆'.repeat(3 - star)}</div><h1>${head}</h1>
    <div class="marks">${[`진 것 ${carry.map((k) => CARRY[k] || k).join(' · ') || '없음'}`, `흔적 지움 ${erased}/${eraseAll}`, `👣 흔적 ${Math.round(B.trace)}`, `부대 ${Math.round(B.troop)}`].map((m, i) => `<span class="${[carry.length >= 2, erased >= eraseAll, B.trace <= 25, B.troop >= 75][i] ? 'ok' : ''}">${m}</span>`).join('')}</div>
    ${bandRow(B)}
    <div class="why"><b>✍ 내가 걸어온 길</b><ul>${diary.map((d) => `<li>${d}</li>`).join('')}</ul></div>
    <div class="pass"><b>4막 「청산리 엿새」에 넘겨줄 것</b><span>👥 부대 ${Math.round(B.troop)} · 🎯 탄약 ${Math.round(B.ammo)} · 🍚 배고픔 ${Math.round(B.hunger)} — 엿새를 이 값으로 시작한다</span><span>🧥 겨울옷 ${carry.includes('coat') ? '있음 — 밤 추위를 견딘다' : '없음 — 청산리의 밤마다 부대 −2'}</span><span>${council ? `🗺 회의에서 ${council} — ${T.council === 'fight' ? '포위망이 덜 조여진 채 시작한다' : '쉬고 시작하지만 적이 더 가까이 와 있다'}` : '🗺 회의를 마치지 못했다'}</span><span>👣 흔적 ${Math.round(B.trace)} · 🏘 마을 ${Math.round(B.village)} — 청산리에서 마을에 들를 때마다 흔적이 더 쌓인다(5막에서 값을 치른다)</span></div>
    <div class="hist"><b>진짜 역사는</b><br>봉오동에서 진 일본군은 큰 군대를 간도로 보냈다. 독립군 부대들은 마을을 떠나 백두산 쪽 깊은 숲으로 옮겼고, <b>김좌진과 홍범도 등이 이끈 독립군 연합 부대</b>가 청산리 일대에서 다시 맞섰다(사회 5-2 지도서 287쪽).<br><small>무엇을 지고 갈지 · 흔적 지우기 · 숨긴 것 · 지도 위의 길 · 만난 부대 · 숲속 회의의 선택은 놀이로 꾸민 것이다. 부대가 언제 · 어느 길로 옮겼는지는 교과서에 나오지 않는다.</small></div>
    <div class="hist" style="color:#cfe6c8"><b>너라면?</b> 남는 마을 사람들을 위해 무엇을 지우고, 무엇을 남겨 두겠는가?</div>
    <p class="night">🍂 숲에 가을이 깊다 — 4막은 청산리 판에서 이 값으로 이어진다. 엿새를 마치면 5막 「그 뒤」로 돌아온다.</p>
    ${TZ.cliff('b32')}
    <div class="row"><button id="go">4막 「청산리 엿새」로 →</button><button id="re" class="sec">3막 처음부터 다시</button></div>`;
  const o = $('ov'); o.firstElementChild.innerHTML = html; o.style.display = 'flex'; o.scrollTop = 0; S.mode = 'end'; clearSave();
  try { localStorage.setItem('kworld_1920_act3_v1', JSON.stringify({ v: 1, star, pass, at: Date.now() })); } catch (e) { /* 그대로 */ }
  $('go').onclick = () => { resumeAudio(); location.href = '../cheongsan/?from=1920' + (MUTE ? '&mute=1' : ''); };
  $('re').onclick = () => { resumeAudio(); o.style.display = 'none'; S.band = { ...BAND3, ...(a2Band() || {}) }; S.tags = { ...(a2Tags() || {}) }; startChapter(I3); };
}
/* ───── 한 해 끝 화면(설계 B-9) — 5막을 마치면 ───── */
const WA = (w) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xac00; return w + (c >= 0 && c < 11172 && c % 28 ? '과' : '와'); };   /* 받침 있으면 「과」 */
const VNAME = { sang: '상촌', jung: '중촌', ha: '하촌', gang: '강가 마을' };
function yearLines(T) {
  const g = (o, k) => (o && o[k] != null ? o[k] : null), A1 = (a1() && a1().pass && a1().pass.tags) || {}, A2 = (a2() && a2().tags) || {}, A3 = (a3() && a3().pass && a3().pass.tags) || {}, A4 = (T.a4 && T.a4.tags) || ((a4() && a4().pass && a4().pass.tags) || {});
  const X = { ...A1, ...A2, ...A3, ...T }, none = '— (이 장은 하지 않았다)', CN = { rice: '쌀', coat: '겨울옷', ammo: '탄약' };
  return [
    ['1막 1장', '강을 건너는 밤', X.cross ? `${{ A: '넓은 얼음길', B: '갈대 여울', C: '금 간 지름길' }[X.cross] || '얼음'}로 두만강을 건넜다.${X.seok ? ' 석이와 함께.' : ''}` : none],
    ['1막 2장', '간도 마을', X.rice != null && typeof X.rice === 'number' ? `집집이 쌀 ${X.rice}됫박을 모았다.${X.peddler === 'talk' ? ' 낯선 장사꾼에게 말이 새어 나갔다.' : ''}` : none],
    ['1막 3장', '훈련과 짐', X.train != null ? `훈련 ${X.train}/3 · 밤에 짐 ${X.loads || 0}짐을 날랐다. 「이제 너는 척후다.」` : none],
    ['2막 1장', '꾀어내기', X.lure != null ? ['적이 따라오지 않았다.', '적이 머뭇거리며 따라왔다.', '적이 골짜기 어귀까지 쫓아왔다.', '적이 미끼를 꽉 물었다.'][X.lure] || none : none],
    ['2막 2장', '골짜기 준비', X.upN != null ? `상촌 사람 ${X.upAll || 12}명 가운데 ${X.upN}명이 피난 골로 올라갔다.` : none],
    ['2막 3장', '봉오동 전투', X.win != null ? `세 봉우리에서 한꺼번에 쳤다 — 이긴 크기 ${Math.round(X.win * 100)}%. 그리고 비가 쏟아졌다.` : none],
    ['3막 1장', '떠나는 마을', X.carry ? `${X.carry.map((k) => CN[k] || k).join(' · ')}을(를) 지고 떠났다. 흔적 ${X.eraseAll || 4}곳 가운데 ${X.erased || 0}곳을 지웠다.` : none],
    ['3막 2장', '긴 행군', X.council ? `${X.routeName || '숲길'}로 숲까지. 회의에서 ${X.council === 'avoid' ? '피하기로' : '싸우기로'} 했다 — 적이 먼저 따라잡았다.` : none],
    ['4막', '앞날 · 백운평', g(A4, 'grade') ? `연기 ${A4.smokes || 0}개, 비탈 자리 ${A4.grade}등급.${A4.caught != null ? ` 백운평에서 ${A4.caught >= 0.95 ? '골짜기를 닫았다' : '꼬리가 빠져나갔다'}.` : ''}` : none],
    ['4막', '완루구', g(A4, 'msgOk') != null ? (A4.msgOk ? '틈을 찾아 전갈을 전했다.' : '전갈이 늦었다.') : none],
    ['4막', '천수평', g(A4, 'missed') != null ? `기병 ${A4.missed}갈래를 놓쳤다.${A4.trace_gapsan ? ' 갑산촌에 흔적이 남았다.' : ' 갑산촌의 흔적을 지웠다.'}` : none],
    ['4막', '어랑촌', g(A4, 'eorangKept') != null ? `능선 ${A4.eorangKept}/3을 지켰다.${A4.hongCame ? ' 홍범도 부대가 왔다.' : ''}${A4.warn_eorang === 0 ? ' 마을에 알리지 못했다.' : ''}` : none],
    ['4막', '쫓기는 길', g(A4, 'escaped5') != null ? `포위망을 ${A4.escaped5 ? '따돌렸다' : '겨우 빠져나왔다'}.${A4.trace_shigu ? ' 쉬구에 흔적이 남았다.' : ''}` : none],
    ['4막', '고동하', g(A4, 'counter') != null ? (A4.counter ? '밤 기습을 되쳤다.' : '밤을 넘겼다.') : (T.a4 && T.a4.lose ? '엿새를 다 넘기지 못하고 흩어졌다.' : none)],
    ['4막', '엿새를 마치며', T.a4 ? (T.a4.lose ? '흩어졌다가, 겨울이 오기 전에 다시 모였다.' : `엿새를 넘겼다(${'★'.repeat(T.a4.star || 1)}).`) : none],
    ['5막 1장', '마을로 달려가다', T.saved != null ? `${(T.order || []).map((k) => VNAME[k] || k).join(' → ') || '마을'} — ${T.saved}곳에 제때 알렸다.${T.helped ? ` ${T.helped}명을 업고 이끌었다.` : ''}` : none],
    ['5막 2장', '북쪽으로', T.farewell ? `${WA(T.farewellName || '남는 사람')} 인사하고, ${T.north ? `${T.north}명과 ` : ''}눈 덮인 숲을 지나 북쪽으로 떠났다.` : none]];
}
/* 끝나도 남는다(설계 ①-7): 자리마다 한 해를 마친 기록 · 족보 한 줄(한 해 끝에서만, 같은 끝 화면을 다시 열어도 한 번만) */
const ROLES_KEY = 'kworld_1920_roles_v1';
const rolesDone = () => { try { return JSON.parse(localStorage.getItem(ROLES_KEY) || '{}') || {}; } catch (e) { return {}; } };
function markRole(role, star) { const d = rolesDone(); d[role] = { star: Math.max(star, (d[role] && d[role].star) || 0), at: Date.now() }; try { localStorage.setItem(ROLES_KEY, JSON.stringify(d)); } catch (e) { /* 그대로 */ } return d; }
function leaveTrail(head, M) { const sig = (r) => r.head + '|' + (r.marks || []).map((m) => m.t).join('|');
  try { const last = JSON.parse(localStorage.getItem(TRAIL_KEY) || '[]').filter((r) => r.id === BOARD).pop(); if (last && sig(last) === sig({ head, marks: M }) && Date.now() - Date.parse(last.at) < 6 * 3600e3) return false; } catch (e) { /* 그대로 */ }
  const d = document.createElement('div'), h = document.createElement('h1'), m = document.createElement('div'); h.textContent = head; m.className = 'marks'; for (const x of M) { const s = document.createElement('span'); s.textContent = x.t; if (x.ok) s.className = 'ok'; m.appendChild(s); } d.append(h, m); remember(d); return true; }
const yearX = (T) => ({ ...((a1() && a1().pass && a1().pass.tags) || {}), ...((a2() && a2().tags) || {}), ...((a3() && a3().pass && a3().pass.tags) || {}), ...T });   /* 척후: 막마다 넘긴 꼬리표를 한데(열일곱 줄과 같은 셈) */
function showYearEnd(res) {
  const T = S.tags, B = S.band, lose4 = T.a4 ? !!T.a4.lose : false, saved = T.saved || 0, unitOk = B.troop >= 45 && !lose4, vilOk = saved >= 3;
  const star = lose4 ? 0 : unitOk && vilOk ? 3 : unitOk || vilOk ? 2 : 1;
  const head = star === 3 ? '부대도 마을도 지켰다' : star === 2 ? (unitOk ? '부대는 지켰지만, 마을을 다 지키지는 못했다' : '마을은 지켰지만, 부대가 많이 줄었다') : star === 1 ? '청산리는 넘겼다' : '엿새를 못 넘겼다 — 그래도 겨울을 넘겼다';
  const vil = ['sang', 'jung', 'ha'].map((k) => { const ok = (T.savedNames || []).includes(VNAME[k]); return `<span class="${ok ? 'ok' : ''}">${ok ? '🏘' : '🌫'} ${VNAME[k]} — ${ok ? '제때 알려 사람들이 산으로 올라갔다' : '늦었다. 빈 마을에서 연기가 올랐다(사람은 먼저 피해 있었다)'}</span>`; }).join('');
  const role = S.role || 'scout', L = role === 'scout' ? yearLines(T) : roleLines(T), X = role === 'scout' ? yearX(T) : T;
  const done = markRole(role, star), NT = notTaken(role, X, done), nDog = Object.keys(met(BOARD)).length;
  leaveTrail(head, trailMarks(role, X, B, saved, unitOk));
  const html = `<div class="kick">독립군의 1920년 · 한 해를 마치며${role === 'scout' ? '' : ' · ' + RNAME[role]} · ${star ? '★'.repeat(star) + '☆'.repeat(3 - star) : '별 없음'}</div><h1>${head}</h1>
    <div class="marks"><span class="${unitOk ? 'ok' : ''}">👥 부대에 남은 사람 ${Math.round(B.troop)}</span><span class="${vilOk ? 'ok' : ''}">🏘 지켜 낸 마을 ${saved}/3</span><span>👣 흔적 ${Math.round(B.trace)}</span><span>🏘 마을의 믿음 ${Math.round(B.village)}</span></div>
    <div class="pass"><b>🏘 지켜 낸 마을</b>${vil}</div>
    <div class="fb" data-box="road"><h3><i>1</i>내가 걸어온 길</h3><p class="fs">✍ 내 한 해 ${role === 'scout' ? '열일곱 줄' : `— ${RNAME[role]}의 자리에서`}</p><ol class="yl">${L.map((l) => `<li><em>${l[0]} · ${l[1]}</em> ${l[2]}</li>`).join('')}</ol></div>
    <div class="fb" data-box="other"><h3><i>2</i>가 보지 않은 길</h3><ul class="nt">${NT.map((l) => `<li><b>${l[0]}</b> — ${l[1]}</li>`).join('')}</ul></div>
    <div class="fb" data-box="hist"><h3><i>3</i>진짜 역사는</h3><p>3·1 운동 이후 국외에서는 만주와 연해주를 중심으로 무장 독립 투쟁이 활발하게 벌어졌다. <b>홍범도를 중심으로 한 여러 독립군 부대는 봉오동에서 일본군을 물리쳤고, 김좌진과 홍범도 등이 이끄는 독립군 연합 부대가 청산리 일대에서 크게 이겼다.</b> 그때의 『독립신문』(1921)은 군량이 끊겨 감자 몇 덩이로 버티고, 싸움 뒤에 눈 덮인 숲을 지나며 동상에 걸린 사람이 많았어도 원망하지 않았다고 썼다(사회 5-2 지도서 287쪽). 독립군은 그 뒤에도 싸움을 이어 갔다.</p><small><b>꾸민 것</b> — 나 · 석이 · 봉이 · 구장 · 순이 등 사람과 마을 이름, 흔적과 마을 값, 마을로 달려간 일과 고른 길은 놀이로 꾸민 것이다.<br><b>교과서 밖 이야기</b> — 싸움 뒤 간도의 마을들이 겪은 일은 교과서에 나오지 않아, 놀이에서는 멀리서 · 사람이 다치지 않게만 보여 주었다.</small></div>
    <div class="fb you" data-box="you"><h3><i>4</i>너라면?</h3><p>${askYou(role, X, saved)}</p></div>
    <div class="fb" data-box="open"><h3><i>5</i>다음에 열린 것</h3>${openedNow(role, done, NT.length ? `${NT[0][0]} — ${NT[0][1]}` : '', nDog)}</div>
    <div class="keep"><a href="/kworld/jokbo.html">📜 족보 보기</a><a href="/kworld/dogam.html">📖 도감 보기</a></div>
    <div class="row"><button id="go">처음 화면으로</button><button id="re" class="sec">5막 처음부터 다시</button></div>`;
  const o = $('ov'); o.firstElementChild.innerHTML = html; o.style.display = 'flex'; o.scrollTop = 0; o.firstElementChild.scrollTop = 0; S.mode = 'end'; clearSave();
  try { localStorage.setItem('kworld_1920_year_v1', JSON.stringify({ v: 1, star, saved, troop: Math.round(B.troop), trace: Math.round(B.trace), lines: L.map((l) => l[2]), at: Date.now() })); } catch (e) { /* 그대로 */ }
  $('go').onclick = () => { o.style.display = 'none'; showTitle(); };
  $('re').onclick = () => { resumeAudio(); o.style.display = 'none'; if (role !== 'scout') { const j = FIRST(5, role); S.band = { ...BAND5, ...(PRESET[CHS[j].id] || {}) }; S.tags = { ...T, ...(PRESET_T[CHS[j].id] || {}) }; startChapter(j); return; } const s5 = a5Start(); S.band = { ...BAND5, ...((s5 && s5.band) || {}) }; S.tags = { ...((s5 && s5.tags) || PRESET_T.b51) }; startChapter(I5); };
}
/* 1막을 마치고 넘긴 값(2막을 다시 할 때 그 값에서) */
const a1 = () => { try { return JSON.parse(localStorage.getItem('kworld_1920_act1_v1') || 'null'); } catch (e) { return null; } };
const a1Band = () => { const d = a1(); return d && d.pass ? d.pass.band : null; }, a1Tags = () => { const d = a1(); return d && d.pass ? d.pass.tags : null; };
/* ───── 1막 끝 화면 → 2막으로 ───── */
function showAct1End(next) {
  S.band.hunger = Math.min(S.band.hunger, BAND0.hunger);   /* 봄이 가고 여름이 오는 사이 — 배를 다시 채운다(2막 시작 값보다 배고프지 않게) */
  const T = S.tags, B = S.band, loads = T.loads || 0, loadAll = T.loadAll || 6;
  const star = T.seok && T.rice >= 7 && loads >= loadAll && (T.train || 0) >= 2 ? 3 : (T.rice || 0) >= 5 && loads >= loadAll - 2 ? 2 : 1;
  const head = star === 3 ? '골짜기에 부대가 섰다' : star === 2 ? '자리를 잡았다' : '겨우 버텼다';
  const route = { A: '넓은 얼음길', B: '갈대 여울', C: '금 간 지름길' }[T.cross] || '얼음';
  const diary = [`강 — ${route}로 두만강을 건넜다.${T.seok ? ' 석이와 함께였다.' : ' 석이는 다음 날 밤 따로 건너왔다.'}${T.wet ? ' 얼음물에 젖었다.' : ''}${T.spotB ? ` 순찰 불빛에 ${T.spotB}번 들켰다.` : ''}`,
    `마을 — 집집이 쌀 ${T.rice || 0}됫박을 모았다.${T.peddler === 'talk' ? ' 낯선 장사꾼에게 부대 이야기를 했다.' : T.peddler === 'gu' ? ' 낯선 장사꾼을 구장에게 데려갔다.' : ' 낯선 장사꾼에게는 모른다고 했다.'}${T.tail === 'seen' ? ' 그가 고개 아래에서 누군가에게 쪽지를 건네는 것을 보았다.' : T.tail === 'lost' ? ' 그를 따라가다 놓쳤다.' : ''}`,
    `훈련 — 줄 맞춰 걷기 · 지도 읽기 · 신호, 셋 가운데 ${T.train || 0}가지를 잘 해냈다. 「이제 너는 척후다.」`,
    `고개 — 밤에 짐 ${loads}/${loadAll}짐을 상촌까지 날랐다.${T.watch ? ' 고갯길에 낯선 불빛이 있었다.' : ''}`];
  const pass = { band: { ...B }, tags: { ...T } };
  const html = `<div class="kick">1막 · 봄 「강을 건넌 사람들」 끝 · ${'★'.repeat(star)}${'☆'.repeat(3 - star)}</div><h1>${head}</h1>
    <div class="marks">${[`석이와 함께 ${T.seok ? '건넘' : '못 건넘'}`, `쌀 ${T.rice || 0}/8됫박`, `훈련 ${T.train || 0}/3`, `짐 ${loads}/${loadAll}`, `👣 흔적 ${Math.round(B.trace)}`].map((m, i) => `<span class="${[T.seok, (T.rice || 0) >= 7, (T.train || 0) >= 2, loads >= loadAll, B.trace < 15][i] ? 'ok' : ''}">${m}</span>`).join('')}</div>
    ${bandRow(B)}
    <div class="why"><b>✍ 내가 걸어온 길</b><ul>${diary.map((d) => `<li>${d}</li>`).join('')}</ul></div>
    <div class="pass"><b>2막 「봉오동」에 넘겨줄 것</b><span>👥 부대 ${Math.round(B.troop)} · 🎯 탄약 ${Math.round(B.ammo)} — 짐을 나른 만큼</span><span>🏘 마을 ${Math.round(B.village)} — 상촌 사람들이 우리를 얼마나 믿는가</span><span>👣 흔적 ${Math.round(B.trace)} — ${B.trace >= 20 ? '말이 새어 나갔다. 여름에 적이 더 의심한다' : '말을 아꼈다'}</span></div>
    <div class="hist"><b>진짜 역사는</b><br>일제의 강압적인 통치가 계속되자 <b>독립운동가들은 국외로 이주하여 학교를 세우고 독립운동 단체를 만드는 등 독립운동을 이어 나갔다.</b> 이회영은 만주에 신흥 강습소(신흥 무관 학교)를 세워 독립군을 길렀다. 일제의 탄압을 받은 의병들도 만주나 연해주로 건너가 일제에 맞섰다.<br><small>나 · 석이 · 문 서방 · 순이 · 윤 교관 · 낯선 장사꾼 · 상촌 사람 이름, 얼음을 건너는 길 셋, 쌀 한 됫박, 훈련 셋, 밤 고갯길의 짐은 놀이로 꾸민 것이다. 짐을 어디서 구했는지는 교과서에 나오지 않아 놀이에서도 말하지 않는다.</small></div>
    <div class="hist" style="color:#cfe6c8"><b>너라면?</b> 낯선 사람이 친절하게 마을 일을 물어 오면, 어디까지 말하겠는가?</div>
    <p class="night">🌿 봄이 가고 여름이 온다 — 2막에서는 이 값으로 시작한다. 장이 끝날 때마다 저장(로그인한 자리).</p>
    ${TZ.cliff('b13')}
    <div class="row"><button id="go">2막 「봉오동」으로 →</button><button id="re" class="sec">1막 처음부터 다시</button></div>`;
  const o = $('ov'); o.firstElementChild.innerHTML = html; o.style.display = 'flex'; o.scrollTop = 0; S.mode = 'act'; seen(['sinheung']);   /* 도감: 「진짜 역사는」에서 처음 읽은 학교 */
  try { localStorage.setItem('kworld_1920_act1_v1', JSON.stringify({ v: 1, star, pass, at: Date.now() })); } catch (e) { /* 그대로 */ }
  saveGame(next);
  $('go').onclick = () => { resumeAudio(); o.style.display = 'none'; startChapter(next); };
  $('re').onclick = () => { resumeAudio(); o.style.display = 'none'; S.band = { ...BAND1 }; S.tags = {}; startChapter(0); };
}

/* ───── 한 걸음 ───── */
function update(dt) {
  S.t += dt; sayTick(dt); fx.update(dt); weather.update(dt, S.t); water.update(dt, weather.dark); for (const c of chimneys) c.update(dt);
  if (cmdT > 0) { cmdT -= dt; if (cmdT <= 0) $('cmd').style.opacity = 0; }
  if (cardT > 0) { cardT -= dt; if (cardT <= 0) $('card').classList.remove('on'); }
  if (popT > 0) { popT -= dt; if (popT <= 0) $('pop').style.opacity = 0; }
  dgTick(dt);
  TZ.update(dt, CH, S.mode === 'play', (x, z) => { S.px = x; S.pz = z; });
  if (S.mode !== 'play') { place(dt); return; }
  S.cht += dt;
  if (!S.scoping && !S.frozen) {
    let { ix, iz } = ctl.read(dt); const il = Math.hypot(ix, iz); S.moving = il > 0.15; S.running = S.moving && !S.crouch && ctl.running();
    if (S.moving) { ix /= Math.max(1, il); iz /= Math.max(1, il);
      const hung = S.band.hunger > 60 ? 0.85 : 1, wet = weather.rain > 0.5 ? 0.88 : 1, sp = (S.crouch ? 1.9 : S.running ? 8.4 : 5.0) * hung * wet;
      const nx = clamp(S.px + ix * sp * dt, 4, MAP_W - 4), nz = clamp(S.pz + iz * sp * dt, -60, MAP_H - 4), ice = CH && CH.walkOn ? CH.walkOn(nx, nz) : null, h0 = gy(S.px, S.pz), h1 = ice != null ? ice : Hq(nx, nz), stepL = Math.hypot(nx - S.px, nz - S.pz) || 1e-3, grade = (h1 - h0) / stepL;
      const block = (CH && CH.block && CH.block(nx, nz)) || (ice == null && (grade > 1.7 || h1 < WATER_Y - 0.6));
      if (!block) { const slow = grade > 0 ? 1 / (1 + grade * 1.3) : 1; S.px = lerp(S.px, nx, slow); S.pz = lerp(S.pz, nz, slow); } else say(h1 < WATER_Y - 0.6 ? (CH && CH.waterSay) || '강물이 깊다 — 나루 쪽으로' : '너무 가파르다 — 돌아서 오르자', 'steep', 2);
      S.pdir2 = Math.atan2(ix, iz); S.stepT -= dt * (S.running ? 2 : 1); if (S.stepT <= 0) { S.stepT = S.crouch ? 0.7 : 0.4; S.crouch ? SFX.rustle() : SFX.step(); } }
  } else S.moving = S.running = false;
  if (timers.length) { const due = timers.filter((q) => S.cht >= q.t); if (due.length) { timers = timers.filter((q) => S.cht < q.t); for (const q of due) q.fn(); } }
  if (CH) CH.update(dt);
  if (S.mode !== 'play') { place(dt); return; }
  const j = !S.scoping && CH && CH.job ? CH.job() : null;
  if (j && j.key === S.workKey && !S.moving) S.workT += dt; else { S.workT = j && !S.moving ? dt : 0; S.workKey = j ? j.key : ''; }
  S.jobLabel = j ? (S.moving ? j.label + ' — 가만히 서기' : j.label) : '';
  overBar($('work'), cam, S.px, Hq(S.px, S.pz) + 2.6, S.pz, j && S.workT > 0.05 ? S.workT / j.need : null);
  if (j && S.workT >= j.need) { S.workT = 0; S.workKey = ''; j.fn(); refreshTasks(); }
  if (S.band.hunger > 80) { S.leakT = (S.leakT || 0) + dt; if (S.leakT > 60) { S.leakT = 0; band('troop', -1, '배고픔', true); } }
  const de = $('det'); de.style.display = S.detOn ? 'block' : 'none'; document.body.classList.toggle('detOn', !!S.detOn); if (S.detOn) { de.querySelector('i').style.width = clamp(S.det, 0, 100) + '%'; de.className = S.det > 75 ? 'hot' : S.det > 50 ? 'warn' : ''; de.querySelector('.l').textContent = S.detLabel || (S.det >= 100 ? '! 들켰다' : S.det > 50 ? '? 적이 이쪽을 본다 — 엎드려!' : S.crouch ? '들킴 — 엎드려 있다' : '들킴'); }
  S.beatT -= dt; const ten = clamp(Math.max(S.tension, S.detOn ? S.det / 100 : 0), 0, 1); if (ten > 0.15 && S.beatT <= 0) { S.beatT = lerp(1.1, 0.42, ten); SFX.beat(0.05 + ten * 0.2); }
  $('vig').style.boxShadow = `inset 0 0 ${120 + ten * 120}px ${30 + ten * 60}px rgba(170,30,20,${ten * 0.38})`;
  if (Math.floor(S.cht * 4) !== Math.floor((S.cht - dt) * 4)) refreshTasks();
  place(dt);
}
function place(dt) {
  const py = gy(S.px, S.pz);
  me.position.set(S.px, py + (S.crouch ? 0.26 : 0), S.pz); me.rotation.y = S.scoping ? S.scopeYaw : S.pdir2 || 0; me.rotation.x = S.crouch ? 1.42 : 0; ppl.walkAnim(me, S.t * (S.running ? 16 : S.crouch ? 6 : 10), S.moving);
  if (me.userData.scope) me.userData.scope.visible = S.scoping; me.visible = !S.scoping && S.mode !== 'title'; if (me.userData.cloak) me.userData.cloak.visible = weather.rain > 0.3;
  meRing.position.set(S.px, py + 0.15, S.pz); meRing.visible = S.mode === 'play' && S.view !== 3;
  ppl.update(dt, S.t, S.px, S.pz);
  ti = 0; const play = S.mode === 'play';
  if (play && CH && CH.tags && !S.scoping) CH.tags(put);
  if (play && S.view === 3) put(S.px, py + 4, S.pz, '📍 나');
  if (play && S.scoping) scopeUpdate(dt || 0);
  for (let i = ti; i < tags.length; i++) tags[i].style.display = 'none';
  ppl.drawTalk(cam, dt || 0.016, play && !S.scoping, S.px, S.pz);
  for (const k in pads) if (pads[k].m.visible) pads[k].m.material.opacity = 0.6 + 0.3 * Math.sin(S.t * 4);
  $('jobl').textContent = play ? S.jobLabel : ''; $('jobl').style.display = play && S.jobLabel ? 'block' : 'none';
  const fp = S.mode === 'title' ? [cam.position.x, cam.position.z - 60] : [S.px, S.pz], fxp = Math.round(fp[0] / 6) * 6, fzp = Math.round(fp[1] / 6) * 6, fy = Hq(fxp, fzp); sun.position.set(fxp + (CH && CH.sunOff ? CH.sunOff[0] : -50), fy + (CH && CH.sunOff ? CH.sunOff[1] : 80), fzp + (CH && CH.sunOff ? CH.sunOff[2] : 40)); sun.target.position.set(fxp, fy, fzp);
  sky.update(cam, dt || 0); if (Math.floor(S.t * 4) !== Math.floor((S.t - (dt || 0.016)) * 4) || !dt) { forest.lod(fp[0], fp[1], S.scoping ? 2.4 : S.mode === 'title' ? 1.6 : 1); if (WIN) WIN.lod(); }
  if (play && CH) { const len = CH.len || 1, k = clamp(1 - S.cht / len, 0, 1); $('time').querySelector('i').style.width = (CH.timeK ? CH.timeK() : k) * 100 + '%'; }
}

/* ───── 첫 화면: 다섯 막 · 자리 셋 · 이어서 하기 ───── */
function showTitle() {
  S.mode = 'title'; if (CH && CH.dispose) CH.dispose(); CH = null; seasonTint(terrain.mesh, terrain.grid, 0); for (const m of SUMMER_FIELDS) if (m) m.visible = true; if (forest.season) forest.season(0); winterSnow(false); snowAuto = false; army.reset(); ppl.clear(); clearPads(); weather.clear(); setLight({ ...DAY, sun: [0xffd9a0, 2.2], sky: [0x5a96d8, 0xf2dcc0, 0xffd090, [-0.7, 0.18, 0.2], 0.7], fog: [0xe6d8c4, 160, 700] }); S.px = 180; S.pz = 600;
  if (BASE) for (const o of [...scene.children]) if (!BASE.has(o)) scene.remove(o);
  document.body.classList.add('titling'); $('ov').style.display = 'none';
  const d = readSave(), A2 = a2(), A3 = a3(), A4 = a4(), AY = (() => { try { return JSON.parse(localStorage.getItem('kworld_1920_year_v1') || 'null'); } catch (e) { return null; } })(), d1 = a1();
  const where = d ? `📍 지금 — ${CHS[d.ci].act}막 ${CHS[d.ci].n}장 「${CHS[d.ci].title}」 앞 · 부대 ${Math.round(d.band.troop)} · 👣 흔적 ${Math.round(d.band.trace)}` : AY ? `📍 한 해를 마쳤다(${AY.star ? '★'.repeat(AY.star) : '별 없음'}) — 다른 길로 다시 걸어 보자` : A4 ? `📍 4막 「청산리 엿새」를 마쳤다 — 5막 「그 뒤」가 기다린다` : A3 ? `📍 3막을 마쳤다(${'★'.repeat(A3.star || 1)}) — 4막 「청산리 엿새」는 청산리 판에서 이 값으로 이어진다` : A2 ? `📍 2막을 마쳤다(${'★'.repeat(A2.star || 1)}) — 3막 「숲으로」가 기다린다` : d1 ? `📍 1막을 마쳤다(${'★'.repeat(d1.star || 1)}) — 2막 「봉오동」이 기다린다` : '📍 처음 — 1막 「강을 건넌 사람들」부터';
  const RD = rolesDone(), role = RNAME[S.role] ? S.role : 'scout', RB = role === 'scout' ? '' : `<button id="rgo">${RNAME[role]} — 1막 「${CHS[FIRST(1, role)].title}」 시작</button>` + [2, 3, 4, 5].map((a) => `<button class="sec" data-ri="${FIRST(a, role)}">${a}막 「${CHS[FIRST(a, role)].title}」부터</button>`).join('');
  const el = $('title');
  el.innerHTML = `<div class="tbox"><div class="kick">시간 탐험대 · 일제 강점기</div><h1>독립군의 1920년</h1>
    <p class="lead">3·1 운동 이듬해, 두만강 건너 간도. <b>봄에 강을 건너 모이고</b>, <b>여름에 봉오동에서 이기고</b>, 가을에 청산리에서 엿새를 싸운다.<br>그리고 겨울 — <b>이긴 뒤에 무엇이 남았는지</b>까지가 이 판이다.</p>
    <p class="where">${where}</p>
    <div class="sh">다섯 막</div><div class="acts">${ACTS.map((a) => `<div class="act ${a.open ? 'open' : 'off'}${a.n === (d ? CHS[d.ci].act : A4 ? 5 : A3 ? 4 : A2 ? 3 : d1 ? 2 : 1) ? ' now' : ''}"><em>${a.n}막 · ${a.season}</em><b>${a.name}</b><small>${a.what}</small>${a.open ? '' : `<i>${a.link ? `<a href="${a.link}">${a.why}</a>` : a.why}</i>`}</div>`).join('')}</div>
    <div class="sh">누구로 할까 — 자리 셋 <small>(눌러서 고르기)</small></div><div class="roles">${ROLES.map((r) => `<div class="role ${r.open ? 'open' : 'off'}${r.k === role ? ' sel' : ''}" data-k="${r.k}" role="button" tabindex="0"><b>${r.name}${r.first ? ' · 첫 판' : ''}${RD[r.k] ? ' · ✔ 한 해를 마침' : ''}</b><small>${r.who}</small><span>할 수 있는 일 — ${r.can}</span><span>못 하는 일 — ${r.cant}</span>${r.open ? '' : `<i>${r.why}</i>`}</div>`).join('')}</div>
    <p class="keys">${ctl.isTouch ? '왼쪽 동그라미로 걷기 · 뛰기 · 숙이기 · 보기(꾹) · 깃발' : '방향키 걷기 · Shift 뛰기 · <b>C</b> 엎드리기 · <b>Space 꾹</b> 살피기 · <b>F</b> 신호 · V 시점 · Q/E 돌려 보기'}<br>노란 고리 안에 <b>가만히 서면</b> 그 일을 한다 · 장이 끝날 때마다 저장(로그인한 자리)</p>
    <div class="tbtn">${d ? `<button id="cont">이어서 하기 — ${CHS[d.ci].act}막 ${CHS[d.ci].n}장 ${CHS[d.ci].title}</button>` : ''}${role !== 'scout' ? RB : `<button id="go" class="${d ? 'sec' : ''}">${d ? '1막 처음부터' : '1막 「강을 건넌 사람들」 시작'}</button><button id="go2" class="sec">2막 「봉오동」부터</button><button id="go3" class="sec">3막 「숲으로」부터</button>${A3 ? '<button id="go4" class="sec">4막 「청산리 엿새」로 →</button>' : ''}<button id="go5" class="sec">5막 「그 뒤」부터</button>`}</div>
    <p class="foot">${role !== 'scout' ? `${RNAME[role]}의 한 해 — 막마다 그 자리의 장 하나(4막 「청산리 엿새」도 이 판 안에서 같은 날 다른 자리로). 2막부터 하면 그 막을 보통으로 시작한 값이다.` : `5막은 ${A4 ? '이 기기에서 청산리 엿새를 마친 값' : '청산리를 보통으로 넘긴 값'}으로 시작한다. 2막부터 하면 1막을 보통으로 한 값(${d1 ? '이 기기에서는 1막을 마친 값' : '부대 92 · 탄약 56'}), 3막부터 하면 ${A2 ? '이 기기에서 2막을 마친 값' : '2막을 보통으로 한 값'}으로 시작한다.`}</p></div>`;
  el.classList.add('on');
  const begin = (i) => { resumeAudio(); el.classList.remove('on'); const id = CHS[i].id, base = BASEOF(CHS[i].act), c2 = i === I2 && !Q.get('ch'), c3 = i === I3 && !Q.get('ch'), s5 = i === I5 && !Q.get('ch') ? a5Start() : null; S.band = { ...base, ...(PRESET[id] || {}), ...(c2 ? a1Band() || {} : {}), ...(c3 ? a2Band() || {} : {}), ...((s5 && s5.band) || {}) }; S.tags = { ...(PRESET_T[id] || {}), ...(c2 ? a1Tags() || {} : {}), ...(c3 ? a2Tags() || {} : {}), ...((s5 && s5.tags) || {}) }; startChapter(i); };
  el.querySelectorAll('.role.open').forEach((r) => { r.onclick = () => { S.role = r.dataset.k; showTitle(); }; });
  if (role !== 'scout') { const rb = (j) => { resumeAudio(); el.classList.remove('on'); const id = CHS[j].id; S.band = { ...BASEOF(CHS[j].act), ...(PRESET[id] || {}) }; S.tags = { ...(PRESET_T[id] || {}) }; startChapter(j); }; $('rgo').onclick = () => rb(FIRST(1, role)); el.querySelectorAll('[data-ri]').forEach((b) => { b.onclick = () => rb(+b.dataset.ri); }); }
  else { $('go').onclick = () => begin(Q.get('ch') ? IDX(Q.get('ch')) : 0);
  $('go2').onclick = () => begin(I2); $('go3').onclick = () => begin(I3); $('go5').onclick = () => begin(I5); } if ($('go4')) $('go4').onclick = () => { location.href = '../cheongsan/?from=1920' + (MUTE ? '&mute=1' : ''); };
  const cb = $('cont'); if (cb) cb.onclick = () => { resumeAudio(); el.classList.remove('on'); S.role = ROLE(CHS[d.ci]); S.band = { ...BASEOF(CHS[d.ci].act), ...d.band }; S.tags = { ...d.tags }; startChapter(d.ci, true); };
}
canvas.addEventListener('pointerdown', () => { if (cardT > 0) cardT = 0.01; });
hud(); showTitle();

/* ───── 돌림 ───── */
let last = performance.now();
function frame(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; step(dt); requestAnimationFrame(frame); }
function step(dt) { update(dt); army.update(dt, S.t); view(dt); mis.update(dt, S.mode === 'play' && !S.scoping); misHead(); drawTodo(); if (Math.floor(S.t * 10) !== Math.floor((S.t - dt) * 10) && S.mode === 'play') drawMini(); renderer.render(scene, cam); }
requestAnimationFrame(frame);

/* ───── 자동 판 고리: window.__scene ───── */
window.__scene = { S, ctl, cam, scene, army, fx, ppl, pads, forest, weather, chimneys, CHS, info: () => { renderer.render(scene, cam); const r = renderer.info.render; return { calls: r.calls, tris: r.triangles }; }, get CH() { return CH; }, get cur() { return curTask; }, get TL() { return TL; }, get targets() { return targets; }, get LAST() { return LAST; }, get tense() { return TZ.state(); }, TZ,
  go(ci = 0, band, tags) { if (typeof ci === 'string') ci = Math.max(0, CHS.findIndex((c) => c.id === ci)); $('title').classList.remove('on'); $('ov').style.display = 'none'; S.band = { ...BASEOF(CHS[ci].act), ...(PRESET[CHS[ci].id] || {}), ...(band || {}) }; S.tags = { ...(PRESET_T[CHS[ci].id] || {}), ...(tags || {}) }; startChapter(ci); cardT = 0.01; },
  step(sec, dt = 1 / 30) { for (let i = 0; i < sec / dt; i++) { update(dt); army.update(dt, S.t); view(dt); mis.update(dt, S.mode === 'play'); } },
  frame(n = 1) { for (let i = 0; i < n; i++) step(1 / 30); },
  settle() { for (let i = 0; i < 60; i++) view(1 / 30); },
  next() { const b = document.querySelector('#ov #go'); if (b && $('ov').style.display !== 'none') b.click(); }, gy, CHS_IDX: IDX, get I2() { return I2; }, get I3() { return I3; }, get I5() { return I5; }, a5Start, yearEnd: (r) => showYearEnd(r || LAST || {}), act3End: (r) => showAct3End(r || LAST || {}), seasonTint: (k) => seasonTint(terrain.mesh, terrain.grid, k),
  key(code, down) { ctl.keys[code] = down; }, crouch: setCrouch, scope: setScope, signal: doSignal, pick, refreshTasks, saveGame, readSave, clearSave, H: Hq, losClear, exposure, showTitle,
  view(n) { S.view = n; } };
