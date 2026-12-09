/* 남한산성 — 마흔이레 · 판 엔진(2026-12-08, 설계 「큰판셋 v1」 ④ C판 · C-10 차례 1 = 성 지도와 하루의 틀 + 큰 날 1 · 3 · 5)
   독립군의 1920년 main.js 의 장 엔진(꼬리표 · 길잡이 · 고르기 카드 · 땅 고리 · 서서 하기 · 살피기 · 장 넘기기 · 저장)을 옮기고,
   값 일곱(날 · 쌀 · 땔감 · 군사들 네 쪽 · 포위 다섯 칸 · 두 목소리 저울 · 백성) · 성벽과 네 문 · 눈 · 큰 날 사이 「며칠이 흘렀다」 배급 고르기를 더했다.
   날마다 다른 것은 d01.js … 에. 날은 ctx 를 받아 { start, update, tasks, job, tags, cine, eye, mini, dispose } 를 돌려준다.
   기준: 이 판은 싸워서 이길 수 없다. 싸움은 멀리서, 다치는 장면 없이. 한 줄 가운데 슬래시 두 개 주석 금지(블록 주석만). */
import * as THREE from 'three';
import { $, clamp, lerp, dist, stage, sunLight, sayLine, controls, overBar, missions, loadArt, ART, art, artOwn, artInst, tone, noise, resumeAudio, remember } from '../scene/kit.js';
import { MAP_W, MAP_H, C, R, GATES, SIDES, PLACES, FIRES, CAMPS, ROAD, HOUSES, TENTS, WALL_H, Hq, losClear, slopeAt, polar, ringAt, angD, wallD, gateAt, sideOf, buildTerrain, farRing, plantForest, shadeFloor, mapImage, groundRing } from './map.js';
import { dressFort, ryOut } from './dress.js?v=9';
import { makePeople, avg, CAST } from './people.js?v=10';
import { meet as bigMeet } from '../core/bigdogam.js';
import { BOARD, DG, WHO, SELF } from './dogam.js?v=10';
import { SCHS, FCHS, FRIENDS, FAMILY, SV0, FV0, KING_HIST, WORLD, SOLDIER_KEY, FOLK_KEY } from './roles.js';
import { makeSnow, makeFire, glow, path, torchField } from './fx.js';
import { BIG, ROLES, CHS as KCHS, VALS, SIEGE, V0, PRESET, PRESET_T, SAVE_KEY, KING_KEY, GENTLE_KEY, RATION, dayName } from './days.js';
import d00 from './d00.js?v=11';
import d01 from './d01.js?v=11';
import d03 from './d03.js?v=11';
import d05 from './d05.js?v=11';
import d09 from './d09.js?v=11';
import d15 from './d15.js?v=11';
import d19 from './d19.js?v=11';
import d25 from './d25.js?v=11';
import d29 from './d29.js?v=11';
import d35 from './d35.js?v=11';
import d38 from './d38.js?v=11';
import d42 from './d42.js?v=11';
import d45 from './d45.js?v=11';
import d47 from './d47.js?v=10';
import s03 from './s03.js?v=11';
import s05 from './s05.js?v=11';
import s09 from './s09.js?v=10';
import s35 from './s35.js?v=11';
import s38 from './s38.js?v=11';
import s47 from './s47.js';
import f03 from './f03.js?v=11';
import f05 from './f05.js?v=11';
import f19 from './f19.js?v=11';
import f35 from './f35.js?v=11';
import f42 from './f42.js?v=11';
import f47 from './f47.js?v=10';

const Q = new URLSearchParams(location.search);
const MUTE = Q.get('mute') === '1', LITE = Q.get('lite') === '1' || (navigator.hardwareConcurrency || 8) <= 4;
const MODS = { d00, d01, d03, d05, d09, d15, d19, d25, d29, d35, d38, d42, d45, d47, s03, s05, s09, s35, s38, s47, f03, f05, f19, f35, f42, f47 };
/* 자리: king(임금) · soldier(막동이) · folk(분이) — 자리마다 날 목록이 다르다 */
let ROLE = 'king', CHS = KCHS;
const roleOf = (id) => (id[0] === 's' ? 'soldier' : id[0] === 'f' ? 'folk' : 'king');
const IDX = (id) => Math.max(0, CHS.findIndex((c) => c.id === id));
const clone = (v) => JSON.parse(JSON.stringify(v));

/* ───── 화면 ───── */
const { canvas, renderer, scene, cam, resize } = stage({ fog: [0xd6dee6, 120, 560], exposure: 1.05, fov: 40 });
cam.far = 1500; cam.updateProjectionMatrix();
const hemi = new THREE.HemisphereLight(0xeef4ff, 0x8a96a6, 1.35); scene.add(hemi);
const sun = sunLight(scene, { color: 0xfff0dc, intensity: 2.1, box: [56, 56], far: 280, pos: [60, 90, 230], target: [220, 0, 210] });
addEventListener('resize', resize); resize();

/* 그림: 블렌더 모델(nh_* — 없으면 네모) */
try { await loadArt('people', 'nature', 'props'); } catch (e) { console.warn('art', e); }
try { await loadArt('cheongsan'); } catch (e) { console.warn('cheongsan art', e); }
try { await loadArt('namhan'); } catch (e) { console.warn('namhan art (아직 없음 — 네모로 대신)', e.message || e); }
try { await loadArt('namhan2'); } catch (e) { console.warn('namhan2 art (아직 없음 — 네모로 대신)', e.message || e); }
try { await loadArt('namhan3'); } catch (e) { console.warn('namhan3 art (아직 없음 — 네모로 대신)', e.message || e); }
try { await loadArt('namhan4'); } catch (e) { console.warn('namhan4 art (아직 없음 — 예전 도형으로 대신)', e.message || e); }
/* 낮은 학년 설정(설계 ⑥ 6): 막동이를 잃는 대신 「크게 다쳤다」 */
const gentle = () => { try { return Q.get('gentle') === '1' || localStorage.getItem(GENTLE_KEY) === '1'; } catch (e) { return false; } };

/* ───── 땅 · 숲 · 성 ───── */
const terrain = buildTerrain(scene, { cs: LITE ? 3 : 2.5 });
const sky = farRing(scene, 11);
const OBST = [];   /* 막는 것: [x, z, 반지름] */
const P = PLACES;
OBST.push([P.palace.x, P.palace.z, 9], [P.palace.x - 6, P.palace.z, 6], [P.palace.x + 6, P.palace.z, 6], [P.granary.x, P.granary.z, 5], [P.stable.x, P.stable.z, 4.5], [P.well.x, P.well.z, 1.2], [P.jangdae.x, P.jangdae.z, 4.6]);
for (const h of HOUSES) OBST.push([h[0], h[1], 3.2]);
for (const t of TENTS) OBST.push([t[0], t[1], 1.8]);
const avoid = (x, z) => OBST.some((o) => dist(x, z, o[0], o[1]) < o[2] + 4) || Object.values(P).some((p) => dist(x, z, p.x, p.z) < (p.r || 4) + 3) || FIRES.some((f) => dist(x, z, f.x, f.z) < 9) || CAMPS.some((c) => dist(x, z, c.x, c.z) < 30);
const forest = plantForest(scene, { lite: LITE, avoid });
forest.build(); shadeFloor(terrain.mesh, forest.put);
const fort = dressFort(scene, { lite: LITE });
const snow = makeSnow(scene, { lite: LITE });

/* ───── 사람 ───── */
const ppl = makePeople(scene, { mute: MUTE, getS: () => S, onTalk: (p) => metWho(p.name, p) });
let me = ppl.mk({ shirt: 0xb8302a, pants: 0x8a2a24, hat: 'iksun', robe: 'king' });
const meRing = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.8, 28), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.75, depthWrite: false })); meRing.rotation.x = -Math.PI / 2; scene.add(meRing);

/* ───── 소리 ───── */
const T = (...a) => { if (!MUTE && !document.hidden) tone(...a); }, N = (...a) => { if (!MUTE && !document.hidden) noise(...a); };   /* 채우기 3: 창이 가려져 있으면 소리 없음 */
const SFX = {
  drum: (v = 0.35) => { T(90, 50, 0.32, 'sine', v); N(0.08, v * 0.4, 200); }, gong: () => { T(180, 140, 2.2, 'sine', 0.2); T(362, 300, 1.6, 'sine', 0.07); },
  horn: () => { T(220, 230, 1.2, 'sawtooth', 0.05); T(330, 330, 1.0, 'triangle', 0.05, 0.2); }, thunk: () => { N(0.06, 0.35, 380); T(140, 70, 0.2, 'square', 0.12); },
  door: () => { N(0.9, 0.22, 120); T(70, 50, 1.0, 'sawtooth', 0.06); }, hoof: () => { for (let i = 0; i < 6; i++) N(0.05, 0.12, 260, i * 0.13); }, wind: () => N(2.2, 0.06, 500),
  step: () => N(0.05, 0.035, 900), crunch: () => N(0.07, 0.05, 1400), knock: () => { N(0.05, 0.2, 500); N(0.05, 0.2, 500, 0.18); },
  wood: () => { N(0.08, 0.2, 700); N(0.06, 0.16, 500, 0.1); }, fire: () => { N(0.4, 0.12, 1800); T(220, 440, 0.2, 'triangle', 0.05); },
  good: () => { T(660, 660, 0.12, 'triangle', 0.12); T(880, 880, 0.12, 'triangle', 0.12, 0.11); T(1320, 1320, 0.22, 'triangle', 0.1, 0.22); },
  bad: () => { T(300, 180, 0.4, 'square', 0.08); }, page: () => T(440, 660, 0.1, 'triangle', 0.1), tick: () => T(980, 980, 0.05, 'square', 0.05),
  /* 채우기 3: 조용한 째깍 · 간신히(밝은 소리) · 놓침(낮은 소리) · 두구두구(드러나기 전) · 멀리 쿵 */
  tock: (v = 0.035) => { T(760, 700, 0.04, 'triangle', v); N(0.03, v * 0.5, 2400); }, sting: () => { T(784, 784, 0.14, 'triangle', 0.11); T(988, 988, 0.14, 'triangle', 0.1, 0.09); T(1318, 1318, 0.34, 'sine', 0.1, 0.18); },
  lose: () => { T(330, 220, 0.6, 'sine', 0.09); T(262, 175, 0.8, 'sine', 0.06, 0.2); }, roll: () => { N(0.07, 0.07, 160); T(84, 70, 0.08, 'sine', 0.08); }, thud: (v = 0.3) => { T(55, 32, 0.9, 'sine', v); N(0.5, v * 0.5, 120); } };

/* ───── 상태 ───── */
const S = { mode: 'title', view: 0, yaw: 0, yawT: 0, zoom: 1, camYaw: 0, t: 0, px: C[0], pz: C[1], pdir: 0, moving: false, running: false, said: {}, sayT: 0,
  scoping: false, scopeYaw: 0, scopePitch: 0, v: clone(V0), tags: {}, ci: 0, cht: 0, workT: 0, workKey: '', jobLabel: '', camLift: 0, chLog: [], stepT: 0, beatT: 0, tension: 0, gates: { S: false, E: false, N: false, W: false } };
const { say: say0, tick: sayTick } = sayLine(S);
const TK = { Space: '보기(꾹)' };
function touchKeys(s) { if (!ctl.isTouch || typeof s !== 'string') return s; return s.replace(/<kbd>(Space)<\/kbd>/g, (m, k) => `<kbd>${TK[k]}</kbd>`).replace(/(^|[\s(])(Space)(?=$|[\s),!.]|\s?로)/g, (m, a, k) => a + '「' + TK[k] + '」'); }
const say = (t, ...r) => say0(touchKeys(t), ...r);
const ctl = controls(S, say);
let CH = null, TL = [], curTask = null, BASE = null, timers = [];
/* ───── 도감(설계 ①-7 · 채우기 2): 처음 말을 나눈 사람 · 처음 쓰거나 본 물건 · 처음 들어선 곳 ─────
   한 번 연 화면에서 칸마다 한 번만 적는다. 정말 처음(meet 이 true)일 때만 아래쪽에 「📖 도감에 남았다 — ○○」를 잠깐 띄운다(길잡이 카드는 왼쪽 위라 가리지 않는다). */
const dgSeen = new Set(), dgQ = []; let dgT = 0;
const dgEl = document.createElement('div'); dgEl.id = 'dgam'; document.body.appendChild(dgEl);
function dg(id) { const e = DG[id]; if (!e || dgSeen.has(id)) return false; dgSeen.add(id); const fresh = bigMeet(BOARD, id, e); if (fresh) { dgQ.push(e.name); if (dgT <= 0) dgNext(); } return fresh; }
function dgNext() { const n = dgQ.shift(); if (!n) { dgEl.classList.remove('on'); dgT = 0; return; } dgEl.textContent = `📖 도감에 남았다 — ${n}`; dgEl.classList.add('on'); dgT = 2.6; SFX.page(); }
function dgTick(dt) { if (dgT > 0 && !choiceFns) { dgT -= dt; if (dgT <= 0) dgNext(); } }
/* 말풍선 · 명령 줄의 이름으로 — 곁(스무 걸음 안)에서 말한 사람만 */
function metWho(name, p) { const id = WHO[name]; if (!id || S.mode !== 'play') return; if (p && dist(p.x, p.z, S.px, S.pz) > 22) return; dg(id); }
/* 곳: 성 안에 들어섰을 때부터 · 그 자리에 발을 디뎠을 때(떠나는 밤의 갈림길은 성 밖) */
function dgPlaces() { if (!CH || CH.id === 'd00' || S.mode !== 'play') return; const x = S.px, z = S.pz, wd = wallD(x, z); if (wd > -4) return; dg('fort');
  for (const k of ['palace', 'granary', 'jangdae', 'alley']) if (dist(x, z, P[k].x, P[k].z) < (P[k].r || 6) + 2) dg(k);
  const ef = FIRES.find((f) => f.k === 'e'); if ((ef && dist(x, z, ef.x, ef.z) < 16) || (wd > -9 && sideOf(x, z).k === 'e')) dg('ewall'); }
const gy = (x, z) => { const g = CH && CH.ground ? CH.ground(x, z) : null; return g != null ? g : Hq(x, z); };

/* ───── 값 일곱(위 띠) ───── */
const KVALS = `<div class="vp" id="v_day"><span class="ic">📅</span><b></b><small>마흔이레 가운데</small></div>
  <div class="vp" id="v_rice"><span class="ic">🍚</span><b></b><small>쌀</small><i><u></u></i></div>
  <div class="vp" id="v_wood"><span class="ic">🔥</span><b></b><small>땔감</small><i><u></u></i></div>
  <div class="vp" id="v_mor" title="성벽 네 쪽 군사들의 기운 — 낮으면 깃발이 처진다"><span class="ic">🛡</span><div class="fl">${SIDES.map((s) => `<em data-k="${s.k}"><u></u><s>${s.name[0]}</s></em>`).join('')}</div><small>군사들</small></div>
  <div class="vp" id="v_siege" title="적이 얼마나 다가왔나"><span class="ic">⛺</span><div class="sg">${SIEGE.map((n, i) => `<em data-i="${i}">${n}</em>`).join('')}</div><small>포위</small></div>
  <div class="vp" id="v_voice" title="내가 고른 것이 「싸우자」 쪽인지 「화친하자」 쪽인지"><span class="ic">⚖</span><div class="bal"><span>화친</span><i><u></u></i><span>싸우자</span></div><small>두 목소리</small></div>
  <div class="vp" id="v_folk"><span class="ic">👥</span><b></b><small>백성</small><i><u></u></i></div>`;
const bar = (id, ic, name) => `<div class="vp" id="${id}"><span class="ic">${ic}</span><b></b><small>${name}</small><i><u></u></i></div>`;
const faces = (id, L, name) => `<div class="vp" id="${id}"><span class="ic">${id === 'v_bond' ? '👥' : '🏠'}</span><div class="fl">${L.map((f) => `<em data-k="${f.k}" title="${f.name}"><u></u><s>${f.name.replace('동생 ', '').replace('옆집 ', '')[0]}</s></em>`).join('')}</div><small>${name}</small></div>`;
const RVALS = {
  soldier: `<div class="vp" id="v_day"><span class="ic">📅</span><b></b><small>마흔이레 가운데</small></div>${bar('v_cold', '🥶', '추위')}${bar('v_sleep', '😴', '졸음')}${bar('v_belly', '🍚', '배')}${faces('v_bond', FRIENDS, '동무 셋')}<div class="vp kc" id="v_kcmd"><span class="ic">📜</span><b></b><small>임금의 명령</small></div>`,
  folk: `<div class="vp" id="v_day"><span class="ic">📅</span><b></b><small>마흔이레 가운데</small></div>${bar('v_cold', '🥶', '추위')}${bar('v_belly', '🍚', '배')}${faces('v_fam', FAMILY, '식구')}${bar('v_hands', '🤲', '일손')}<div class="vp kc" id="v_kcmd"><span class="ic">📜</span><b></b><small>임금의 명령</small></div>` };
function buildVals() { $('vals').innerHTML = ROLE === 'king' ? KVALS : RVALS[ROLE]; }
buildVals();
const VNAME = { cold: '🥶 추위', sleep: '😴 졸음', belly: '🍚 배', hands: '🤲 일손', rice: '🍚 쌀', wood: '🔥 땔감', folk: '👥 백성', voice: '⚖ 두 목소리', siege: '⛺ 포위', mor: '🛡 군사들', day: '📅 날' };
function val(k, d, why, quiet) {
  if (!d) return; const V = S.v;
  if (k === 'bond' || k === 'fam') { const L = k === 'bond' ? FRIENDS : FAMILY; V[k] = V[k] || {}; let txt = []; for (const q in d) { const v0 = V[k][q] || 0; V[k][q] = clamp(Math.round(v0 + d[q]), 0, 100); const r = V[k][q] - v0; if (r) txt.push(`${(L.find((f) => f.k === q) || { name: q }).name} ${r > 0 ? '+' : ''}${r}`); } if (!txt.length) return; const neg = Object.values(d).some((x) => x < 0); flash('v_' + k, neg); if (!quiet) popText((k === 'bond' ? '👥 ' : '🏠 ') + txt.join(' · '), neg ? '#ff9a7a' : '#a8f0a0'); S.chLog.push({ k, d, why }); hud(); return; }
  if (k === 'mor') { const dd = typeof d === 'number' ? { n: d, e: d, s: d, w: d } : d; let tot = 0; for (const s in dd) { const v0 = V.mor[s]; V.mor[s] = clamp(Math.round((v0 + dd[s]) * 10) / 10, 0, 100); tot += V.mor[s] - v0; } if (!tot) return; const real = tot / Object.keys(dd).length; flash('v_mor', real < 0); if (!quiet) popText(`🛡 군사들 ${real > 0 ? '+' : ''}${Math.round(real)}${Object.keys(dd).length === 1 ? ' (' + SIDES.find((s) => s.k === Object.keys(dd)[0]).name + ')' : ''}`, real < 0 ? '#ff9a7a' : '#a8f0a0'); S.chLog.push({ k, d: real, why }); hud(); return; }
  const lim = k === 'voice' ? [-100, 100] : k === 'siege' ? [0, 5] : k === 'rice' ? [0, 80] : [0, 100];
  const v0 = V[k]; V[k] = clamp(Math.round((v0 + d) * 10) / 10, lim[0], lim[1]); const real = V[k] - v0; if (!real) return;
  const bad = k === 'siege' || k === 'cold' || k === 'sleep' ? real > 0 : k === 'voice' ? false : real < 0; flash('v_' + k, bad);
  if (!quiet) popText(k === 'voice' ? `⚖ ${real > 0 ? '「싸우자」 쪽으로' : '「화친하자」 쪽으로'}` : k === 'siege' ? `⛺ 포위 — ${SIEGE[Math.round(V.siege) - 1] || ''}` : `${VNAME[k]} ${real > 0 ? '+' : ''}${Math.round(real)}${k === 'rice' ? '날' : ''}`, k === 'voice' ? '#ffe08a' : bad ? '#ff9a7a' : '#a8f0a0');
  if (k === 'voice' && Math.abs(real) >= 4) { const vc = S.tags.vc || (S.tags.vc = { f: 0, p: 0 }); if (real > 0) vc.f++; else vc.p++; }   /* 너라면? — 내가 「싸우자」 · 「화친하자」 쪽을 고른 횟수 */
  S.chLog.push({ k, d: real, why }); hud(); }
function flash(id, bad) { const e = $(id); if (!e) return; e.classList.remove('hit', 'gain'); void e.offsetWidth; e.classList.add(bad ? 'hit' : 'gain'); }
let popT = 0; function popText(t, col) { const p = $('pop'); p.textContent = t; p.style.color = col; p.style.transition = 'none'; p.style.top = '42%'; p.style.opacity = 1; void p.offsetWidth; p.style.transition = 'opacity .5s, top 1.2s'; p.style.top = '36%'; popT = 1.2; }
function hud() { const V = S.v;
  $('v_day').querySelector('b').textContent = dayName(V.day);
  if (ROLE !== 'king') { const fill = (id, v, low) => { const e = $(id); if (!e) return; e.querySelector('b').textContent = Math.round(v || 0); e.querySelector('u').style.width = clamp(v || 0, 0, 100) + '%'; e.classList.toggle('low', !!low); };
    fill('v_cold', V.cold, V.cold > 70); fill('v_sleep', V.sleep, V.sleep > 70); fill('v_belly', V.belly, V.belly < 25); fill('v_hands', V.hands, false);
    const dk = ROLE === 'soldier' ? 'v_bond' : 'v_fam', dv = V[ROLE === 'soldier' ? 'bond' : 'fam'] || {}, away = S.tags.away || {}; for (const e of ($(dk) ? $(dk).querySelectorAll('em') : [])) { const m = away[e.dataset.k] ? 0 : dv[e.dataset.k] || 0; e.querySelector('u').style.height = clamp(m, 4, 100) + '%'; e.classList.toggle('low', m < 35); e.classList.toggle('gone', !!away[e.dataset.k]); }
    const kc = $('v_kcmd'); if (kc) kc.querySelector('b').textContent = S.kcmd || '—';
    if (V.mor) fort.setFlags(V.mor); if (V.rice != null) fort.setRice(V.rice); if (V.wood != null) fort.setWood(V.wood); return; }
  const r = $('v_rice'); r.querySelector('b').textContent = `앞으로 ${Math.round(V.rice)}날`; r.querySelector('u').style.width = clamp(V.rice / 50, 0, 1) * 100 + '%'; r.classList.toggle('low', V.rice < 15); r.classList.toggle('tight', V.rice < 5);   /* 채우기 3: 닷새 아래면 쌀 칩이 뛴다 */
  const w = $('v_wood'); w.querySelector('b').textContent = Math.round(V.wood); w.querySelector('u').style.width = clamp(V.wood, 0, 100) + '%'; w.classList.toggle('low', V.wood < 12);
  for (const e of $('v_mor').querySelectorAll('em')) { const m = V.mor[e.dataset.k]; e.querySelector('u').style.height = clamp(m, 4, 100) + '%'; e.classList.toggle('low', m < 40); }
  for (const e of $('v_siege').querySelectorAll('em')) e.classList.toggle('on', +e.dataset.i < Math.round(V.siege));
  $('v_voice').querySelector('u').style.left = (50 + V.voice / 2) + '%';
  const f = $('v_folk'); f.querySelector('b').textContent = Math.round(V.folk); f.querySelector('u').style.width = clamp(V.folk, 0, 100) + '%'; f.classList.toggle('low', V.folk < 35);
  fort.setFlags(V.mor); fort.setRice(V.rice); fort.setWood(V.wood); }

/* ───── 명령 · 날 첫 장면 ───── */
let cmdT = 0; function cmd(who, text, sec = 3.6) { const e = $('cmd'); e.innerHTML = `<small>${who}</small>${text}`; e.style.opacity = 1; cmdT = sec; SFX.drum(0.3); metWho(who); }
let cardT = 0; function card(a, b, sec = 3.6, c = '') { const e = $('card'); e.querySelector('em').textContent = c; e.querySelector('b').textContent = a; e.querySelector('span').textContent = b; e.classList.add('on'); cardT = sec; }

/* ───── 땅 고리 ───── */
const pads = {};
function pad(key, x, z, col = 0xffcf4d, r = 1.7) { if (pads[key]) scene.remove(pads[key].m); const m = groundRing(scene, x, z, r - 0.4, r, col, 0.85); m.visible = false; pads[key] = { m, x, z, r }; return pads[key]; }
function clearPads() { for (const k in pads) { scene.remove(pads[k].m); delete pads[k]; } }

/* ───── 꼬리표 ───── */
const tagBox = $('tags'), tags = Array.from({ length: 20 }, () => { const d = document.createElement('div'); d.className = 'tag'; tagBox.appendChild(d); return d; });
let ti = 0; const v3 = new THREE.Vector3();
function put(x, y, z, html, cls = '') { const d = tags[ti]; if (!d) return false; const q = v3.set(x, y, z).project(cam); if (q.z > 1 || Math.abs(q.x) > 1.05 || Math.abs(q.y) > 1.05) return false; ti++; d.style.display = 'block'; d.style.left = ((q.x + 1) / 2) * innerWidth + 'px'; d.style.top = ((1 - q.y) / 2) * innerHeight + 'px'; const c = 'tag' + (cls ? ' ' + cls : ''); if (d.className !== c) d.className = c; if (d._h !== html) { d.innerHTML = html; d._h = html; } return true; }

/* ───── 고르기 카드(얻는 것 · 잃는 것을 고르기 전에) · 째깍 시간(첫날 수레처럼) ───── */
let choiceFns = null, choiceTimer = null;
function choose(q, opts, sub = '', o = {}) { const e = $('choice'); e.innerHTML = `<div class="q">${q}${sub ? `<small>${sub}</small>` : ''}${o.timer ? `<span class="cd" id="cd">${o.timer}</span>` : ''}${o.timer && o.miss ? `<em class="miss">놓치면 — ${o.miss}</em>` : ''}</div><div class="cc">` + opts.map((p, i) => `<button data-i="${i}" ${p.off ? 'disabled' : ''}><kbd>${i + 1}</kbd><span class="ic">${p.ic || '•'}</span><b>${p.t}</b>${p.s ? `<small>${p.s}</small>` : ''}${p.gain ? `<i class="g">＋ ${p.gain}</i>` : ''}${p.loss ? `<i class="l">－ ${p.loss}</i>` : ''}${p.off && p.why ? `<i class="w">${p.why}</i>` : ''}</button>`).join('') + '</div>';
  e.style.display = 'flex'; choiceFns = opts; document.body.classList.add('choosing'); $('cmd').style.opacity = 0; cmdT = 0;
  choiceTimer = o.timer ? { t: o.timer, total: o.timer, fn: o.onTimeout, last: o.timer, miss: o.miss, after: o.after, relief: o.relief, who: o.who, id: o.id || 'card' } : null;
  e.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); pick(+b.dataset.i); })); }
/* 째깍 카드를 마지막 15% 안에 고르면 「간신히!」, 시간이 다 가면 무엇을 잃었는지 보여 준다(채우기 3 · 도구 3) */
function pick(i) { if (!choiceFns || !choiceFns[i] || choiceFns[i].off) return; const f = choiceFns[i].fn, ct = choiceTimer; closeChoice(); SFX.page(); if (ct && ct.t / ct.total < 0.15) beat('clutch', ct); f(); }
function closeChoice() { document.body.classList.remove('choosing'); $('choice').style.display = 'none'; $('choice').innerHTML = ''; choiceFns = null; choiceTimer = null; }
function tickChoice(dt) { if (!choiceTimer) return; choiceTimer.t -= dt; const n = Math.ceil(choiceTimer.t); if (n !== choiceTimer.last) { choiceTimer.last = n; const e = $('cd'); if (e) { e.textContent = Math.max(0, n); e.classList.toggle('hot', n <= Math.max(5, choiceTimer.total / 3)); } if (n <= 5 && n > 0) SFX.tick(); } if (choiceTimer.t <= 0) { const f = choiceTimer.fn, ct = choiceTimer; closeChoice(); if (ct.miss) beat('miss', ct); if (f) f(); } }

/* ───── 채우기 3 · 긴장(설계 ①-5 「마감이 있고, 놓치면 잃는다」) ─────
   ① 조여 오는 마감 — 날 모듈이 c.clock({ id, total, left, ok, miss, who, hurry, relief, after, label, refill }) 로 시계를 건다(left() 가 null 이면 쉬는 중).
      가장 급한 시계 하나가 길잡이 카드 아래 「⏳ N초 · 놓치면 — ○○」. 마지막 셋째 토막: 띠가 뛰고 · 화면 가장자리가 어둡게 물들고(빨간 번쩍임 아님) · 째깍이 빨라지고 · 그 사람이 한 번 재촉한다.
   ③ 아슬아슬 — 남은 시간 15% 안에 해내면 「간신히!」(살짝 다가가는 카메라 · 밝은 소리 · 그 사람의 안도). 놓치면 잃은 것을 한 줄로 보여 주고 판은 더 어려운 길로 이어진다. 모두 게임 시간(dt).
   ⑤ 모른 채 고르기 → 드러남 — c.reveal(물음, 답, 뒤에 할 일) : 두구두구 1.5초(게임 시간) 뒤에 카드가 뒤집힌다.
   ② 다가오는 것 — c.approach({ label, d, x, z }) : 「○○까지 N걸음」 칩 · 작은 지도의 붉은 점. */
const RM = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
let clocks = [], CK = null, heat = 0, tockT = 0, beatGap = 0, beatT = 0, pushT = 0, REV = null, apps = [];
const clkEl = document.createElement('div'); clkEl.className = 'mclk';
const beatEl = document.createElement('div'); beatEl.id = 'beat'; document.body.appendChild(beatEl);
const revEl = document.createElement('div'); revEl.id = 'rev'; document.body.appendChild(revEl);
const dchEl = document.createElement('div'); dchEl.id = 'dchip'; document.body.appendChild(dchEl);
function clock(d) { Object.assign(d, { k: null, hurried: false, out: false }); clocks.push(d); return d; }
function approach(d) { apps.push(d); return d; }
function hurry(who, text) { const e = $('cmd'); e.innerHTML = `<small>${who || ''}</small>${text}`; e.style.opacity = choiceFns ? 0 : 1; cmdT = 2.8; }
const VV = (x) => (typeof x === 'function' ? x() : x);
function beat(kind, d = {}, o = {}) {
  if (S.mode !== 'play' && !o.force) return; const rec = { kind, id: d.id || o.id || '', miss: kind === 'miss' ? VV(d.miss) || o.miss || '' : '', t: Math.round(S.cht) }; (S.beats || (S.beats = [])).push(rec);
  if (beatGap > 0 && kind === beatEl.dataset.k) return; beatGap = 3.2; beatEl.dataset.k = kind;
  if (kind === 'clutch') { beatEl.innerHTML = `<b>간신히!</b>${d.relief ? `<span>${VV(d.relief)}</span>` : ''}`; SFX.sting(); if (!RM) pushT = 1; }
  else { beatEl.innerHTML = `<b>놓쳤다 — ${VV(d.miss) || o.miss || ''}</b><span>${VV(d.after) || o.after || '그래도 끝나지 않는다 — 더 어려운 길로 이어진다.'}</span>`; SFX.lose(); }
  beatEl.className = 'on ' + kind; beatT = kind === 'clutch' ? 2.2 : 3.4; }
function endClock(d, ok, lastK) { if (d.show) return; if (ok === true && lastK < 0.15) beat('clutch', d); else if (ok === false) beat('miss', d); }
function clockTick(dt) {
  let best = null;
  for (const d of clocks) { let L = null; try { L = d.left(); } catch (e) { L = null; } const was = d.k;
    if (L == null) { if (was != null && was > 0 && !d.out) endClock(d, d.ok ? !!d.ok() : null, was); d.k = null; d.out = false; continue; }
    const k = clamp(L / d.total, 0, 1);
    if (was != null && d.refill && was < 0.15 && k > was + 0.2 && !d.out) beat('clutch', d);
    if (d.out && k > 0.05) d.out = false;
    if (was != null && was > 0 && k <= 0 && !d.out) { d.out = true; endClock(d, d.ok ? !!d.ok() : false, was); }
    if (d.refill && k > 0.6) d.hurried = false;
    d.k = k; if (k > 0 && (!best || k < best.k)) best = d;
    if (k > 0 && k < 1 / 3 && !d.hurried) { d.hurried = true; if (d.hurry) hurry(VV(d.who), VV(d.hurry)); } }
  CK = best; const h = CK ? clamp((1 / 3 - CK.k) * 3, 0, 1) : 0; heat = lerp(heat, h, Math.min(1, dt * 4));
  document.body.classList.toggle('hurry', h > 0);
  if (CK) { const L = Math.max(0, Math.ceil(CK.k * CK.total)), html = `<b>⏳ ${L}초</b>${CK.label ? ` · ${typeof CK.label === 'function' ? CK.label() : CK.label}` : ''}${CK.miss ? `<small>놓치면 — ${VV(CK.miss)}</small>` : ''}`; if (clkEl._h !== html) { clkEl.innerHTML = html; clkEl._h = html; } clkEl.classList.toggle('hot', h > 0); if (!clkEl.parentNode) mis.card.appendChild(clkEl); clkEl.style.display = ''; }
  else clkEl.style.display = 'none';
  if (h > 0) { tockT -= dt; if (tockT <= 0) { tockT = lerp(0.95, 0.32, h); SFX.tock(0.02 + h * 0.03); } }
  /* 다가오는 것: 가장 가까운 하나 */
  let ap = null, ad = 1e9; for (const a of apps) { let d = null; try { d = a.d(); } catch (e) { d = null; } if (d != null && d < ad) { ad = d; ap = a; } }
  if (ap) { const html = `${ap.icon || '🔥'} ${typeof ap.label === 'function' ? ap.label() : ap.label}까지 <b>${Math.max(0, Math.round(ad))}</b>걸음`; if (dchEl._h !== html) { dchEl.innerHTML = html; dchEl._h = html; } dchEl.classList.add('on'); dchEl.classList.toggle('hot', ad < (ap.hot || 30)); } else dchEl.classList.remove('on');
  S.appNow = ap ? { label: typeof ap.label === 'function' ? ap.label() : ap.label, d: Math.round(ad) } : null; }
function reveal(q, a, fn, o = {}) { if (REV && !REV.done && REV.fn) REV.fn(); REV = { t: 0, fn, flip: o.wait || 1.5, hold: o.hold || 3, done: false, rollT: 0 };
  revEl.innerHTML = `<div class="rc"><div class="rq">${q}<i>두구두구…</i></div><div class="ra">${a}</div></div>`; revEl.className = 'on'; S.rev = 1; (S.reveals || (S.reveals = [])).push({ q: q.replace(/<[^>]+>/g, ''), a: a.replace(/<[^>]+>/g, '') }); }
function revTick(dt) { if (!REV) return; REV.t += dt;
  if (!REV.done) { REV.rollT -= dt; if (REV.rollT <= 0) { REV.rollT = 0.13; SFX.roll(); } if (REV.t >= REV.flip) { REV.done = true; revEl.className = 'on flip'; SFX.page(); const f = REV.fn; REV.fn = null; if (f) f(); } }
  else if (REV.t >= REV.flip + REV.hold) { revEl.className = ''; REV = null; S.rev = 0; } }
function tenseTick(dt) { if (beatGap > 0) beatGap -= dt; if (beatT > 0) { beatT -= dt; if (beatT <= 0) beatEl.className = ''; } if (pushT > 0) pushT = Math.max(0, pushT - dt / 1.1); revTick(dt); }
function tenseReset() { clocks = []; apps = []; CK = null; heat = 0; beatT = 0; beatGap = 0; pushT = 0; beatEl.className = ''; clkEl.style.display = 'none'; dchEl.classList.remove('on'); document.body.classList.remove('hurry'); if (REV) { revEl.className = ''; REV = null; } S.rev = 0; S.beats = []; S.reveals = []; S.appNow = null; }
/* 밤 카드: 성벽에서 본 산 아래 청 진영의 불(날이 갈수록 는다 · 멀리 작은 불빛만) */
function campStrip(day) {
  const n = Math.min(160, Math.round(5 + day * 3.1)); let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const ridge = (x) => 46 + Math.sin(x * 0.019) * 9 + Math.sin(x * 0.051 + 1) * 5, dots = [];
  for (let i = 0; i < n; i++) { const x = 8 + rnd() * 584, y = ridge(x) + 6 + rnd() * 30, r = 0.9 + rnd() * 1.3; dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#ffb45a" opacity="${(0.55 + rnd() * 0.45).toFixed(2)}"/>`); }
  let rp = 'M0 100 L0 ' + ridge(0).toFixed(1); for (let x = 20; x <= 600; x += 20) rp += ` L${x} ${ridge(x).toFixed(1)}`; rp += ' L600 100 Z';
  let wall = 'M0 112 L0 96'; for (let x = 0; x < 600; x += 24) wall += ` L${x} 96 L${x} 91 L${x + 14} 91 L${x + 14} 96`; wall += ' L600 96 L600 112 Z';
  return `<div class="camps"><svg viewBox="0 0 600 112" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1222"/><stop offset="1" stop-color="#26324c"/></linearGradient></defs><rect width="600" height="112" fill="url(#cg)"/><path d="${rp}" fill="#141c2c"/>${dots.join('')}<path d="${wall}" fill="#06080e"/></svg><small>🔥 ${dayName(day)} 밤, 성벽에서 — 산 아래 청 진영의 불 <b>${n}</b>${day > 3 ? ' · 밤마다 는다' : ''}</small></div>`; }
/* 날 끝 카드의 마지막 줄: 다음 날에 정말 오는 것 한 줄(병사 · 백성 판은 임금의 고름에 따라) */
function nextLine(id) { const K = S.tags.K || {};
  const L = { d01: '앞에서 누군가 말을 달려온다 — 「길이 막혔습니다!」', d03: '날이 밝으면 성을 걸어 돌아본다. 곳간의 쌀가마는 몇이나 남았을까.', d05: '눈 오는 밤, 동쪽 성벽에서 발이 언 군사를 만난다.', d09: '그믐 밤 — 성 밖으로 보낼 글 한 장. 누가 들고 나갈까.', d15: '맑은 새벽, 남쪽 봉우리에 연기가 오른다. 「구원군입니다!」', d19: '곳간 앞에서 군사와 백성이 맞선다.', d25: '깊은 밤, 두 신하가 마주 선다.', d29: '북문 밖에 청의 사신이 왔다.', d35: '쌀이 얼마 남지 않았다. 마구간에서 말이 운다.', d38: '달 없는 밤, 성벽에 줄사다리가 걸린다.', d42: '쾅! — 동쪽 등성이에서 처음 듣는 소리.', d45: '촛불 하나 아래, 마지막 회의.', d47: '푸른 옷 · 서문 · 문이 열린다.',
    s05: '눈 오는 밤 — 동쪽 화톳불을 새벽까지.', s09: '그믐 밤, 서쪽 암문 밖은 청 순찰의 횃불.', s35: K.d35 === 'raid' ? '북문 위에서 북이 울린다 — 기습이다.' : K.d35 === 'horse' ? '마구간의 누렁이와 마지막 새벽.' : '반 그릇 줄이 길다.', s38: '달 없는 밤, 돌쇠가 품에서 줄을 꺼낸다.', s47: '성문이 열리는 아침.',
    f05: '눈 오는 밤, 군관이 골목에 명령을 들고 온다.', f19: '곳간 앞 긴 줄 — 순돌이가 자꾸 줄 밖으로.', f35: K.d35 === 'raid' ? '북문 쪽에서 북소리 — 주먹밥을 꾹꾹 쥔다.' : K.d35 === 'horse' ? '해 질 녘, 마구간이 조용하다.' : '반 그릇 — 물을 더 붓고 끓이자.', f42: '쾅! — 골목에 커지는 그림자.', f47: '문이 열리는 아침, 길가에서 식구를 찾는다.' };
  return L[id] || ''; }

/* ───── 살피기(Space 꾹) ───── */
function setScope(v) { if (S.mode !== 'play' && v) return; if (v === S.scoping) return; S.scoping = v; $('bLook').classList.toggle('on', v); $('kS').classList.toggle('on', v); $('scope').style.display = v ? 'block' : 'none'; $('scopeT').style.display = v ? 'block' : 'none';
  /* 멀리 볼 때는 안개를 걷는다(망원경으로 산 아래 진영 · 횃불이 보이게) — 손을 떼면 되돌린다 */
  if (scene.fog) { if (v) { S.fogKeep = [scene.fog.near, scene.fog.far]; scene.fog.near = Math.max(scene.fog.near, 160); scene.fog.far = Math.max(scene.fog.far, 1100); } else if (S.fogKeep) { scene.fog.near = S.fogKeep[0]; scene.fog.far = S.fogKeep[1]; S.fogKeep = null; } }
  if (v) { S.scopeYaw = CH && CH.scopeYaw != null ? (typeof CH.scopeYaw === 'function' ? CH.scopeYaw() : CH.scopeYaw) : (S.view === 2 ? S.pdir2 || 0 : S.yaw + Math.PI); S.scopePitch = CH && CH.scopePitch != null ? CH.scopePitch : -0.06; say('멀리 보는 중 — ←→ 로 둘러보기, 손을 떼면 그만', 'scope1', 2.4); } }
addEventListener('keydown', (e) => { if (e.repeat) return; if (e.code === 'Space') setScope(true); if (/^Digit[1-4]$/.test(e.code) && choiceFns) pick(+e.code.slice(5) - 1); });
addEventListener('keyup', (e) => { if (e.code === 'Space') setScope(false); });
addEventListener('blur', () => setScope(false));
$('bLook').addEventListener('pointerdown', (e) => { e.stopPropagation(); setScope(true); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('bLook').addEventListener(ev, () => setScope(false));
let targets = [];
const eye = new THREE.Vector3();
function scopeUpdate(dt) {
  const keys = ctl.keys; const ix = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0) + ctl.sx, iy = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0) - ctl.sz;
  S.scopeYaw -= ix * 1.1 * dt; S.scopePitch = clamp(S.scopePitch + iy * 0.6 * dt, -0.5, 0.35);
  const lines = [];
  for (const g of targets) { if (g.off && g.off()) continue; const d = dist(eye.x, eye.z, g.x, g.z), brg = Math.atan2(g.x - eye.x, g.z - eye.z), dif = Math.atan2(Math.sin(brg - S.scopeYaw), Math.cos(brg - S.scopeYaw)), inView = Math.abs(dif) < (g.wide || 0.2);
    const vis = inView && d < (g.range || 520);
    if (vis) { g.t = (g.t || 0) + dt; if (!g.seen && g.t >= (g.need || 0.7)) { g.seen = true; if (g.onSeen) g.onSeen(); SFX.page(); } if (g.label) put(g.x, g.y + (g.labelY || 4), g.z, g.label(), g.seen ? (g.cls || 'seen') : ''); if (g.seen && g.line) lines.push(g.line()); }
    else g.t = Math.max(0, (g.t || 0) - dt * 2); }
  $('scopeT').innerHTML = lines.length ? lines.slice(0, 3).join('<br>') : (CH && CH.scopeHint) || '← → 로 둘러보기';
}

/* ───── 작은 지도 ───── */
const mini = $('mini'), mg = mini.getContext('2d'), MIMG = mapImage(0.5);
function drawMini() {
  const W = mini.width, Hh = mini.height, Rg = (CH && CH.miniR) || [C[0] - 130, C[1] - 130, C[0] + 130, C[1] + 130], k = Math.min(W / (Rg[2] - Rg[0]), Hh / (Rg[3] - Rg[1])), ox = Rg[0] - (W / k - (Rg[2] - Rg[0])) / 2, oz = Rg[1] - (Hh / k - (Rg[3] - Rg[1])) / 2;
  mg.fillStyle = '#d8dee4'; mg.fillRect(0, 0, W, Hh); mg.drawImage(MIMG, ox * 0.5, oz * 0.5, (W / k) * 0.5, (Hh / k) * 0.5, 0, 0, W, Hh);
  const X = (x) => (x - ox) * k, Z = (z) => (z - oz) * k;
  mg.font = 'bold 12px sans-serif'; mg.textAlign = 'center'; mg.lineWidth = 3;
  const lab = (t, x, z, col = '#2a2418') => { mg.strokeStyle = 'rgba(255,255,255,.85)'; mg.fillStyle = col; mg.strokeText(t, X(x), Z(z)); mg.fillText(t, X(x), Z(z)); };
  for (const g of Object.values(GATES)) lab(g.name, g.x, g.z, '#9a2a1a');
  for (const kk of ['palace', 'granary', 'market', 'jangdae', 'alley']) lab(P[kk].name, P[kk].x, P[kk].z);
  if (CH && CH.mini) CH.mini(mg, k, X, Z);
  for (const a of apps) { if (!a.x || a.d() == null) continue; const r = 4 + 2 * Math.abs(Math.sin(S.t * 4)); mg.fillStyle = 'rgba(224,74,42,.9)'; mg.strokeStyle = '#fff'; mg.lineWidth = 1.5; mg.beginPath(); mg.arc(X(a.x()), Z(a.z()), r, 0, 6.28); mg.fill(); mg.stroke(); }
  mg.save(); mg.translate(X(S.px), Z(S.pz)); mg.rotate(-me.rotation.y + Math.PI); mg.fillStyle = '#d83a2a'; mg.strokeStyle = '#fff'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(0, -9); mg.lineTo(6, 6); mg.lineTo(0, 3); mg.lineTo(-6, 6); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
}

/* ───── 시점 ───── */
const look = new THREE.Vector3(), camGoal = new THREE.Vector3();
function cinemaOn(v) { document.body.classList.toggle('cine', !!v); }
function view(dt = 1 / 30) {
  const py = gy(S.px, S.pz);
  if (S.mode === 'title') { const a = S.t * 0.045 + 2.2, rr = 175; cam.position.set(C[0] + Math.cos(a) * rr, 108, C[1] + Math.sin(a) * rr); cam.lookAt(C[0] - 10, 34, C[1]); setFov(44); setNear(1); return; }
  if (S.scoping) { setFov(16); setNear(0.5); const e = CH && CH.eye ? CH.eye() : null; if (e) eye.set(e[0], e[1], e[2]); else eye.set(S.px, py + 1.65, S.pz); cam.position.copy(eye); const cp = Math.cos(S.scopePitch); look.set(eye.x + Math.sin(S.scopeYaw) * cp * 50, eye.y + Math.sin(S.scopePitch) * 50, eye.z + Math.cos(S.scopeYaw) * cp * 50); cam.lookAt(look); cinemaOn(false); return; }
  const cn = S.mode === 'play' && CH && CH.cine ? CH.cine() : null; cinemaOn(!!cn);
  const pk = pushT > 0 ? Math.sin(Math.min(1, pushT) * Math.PI) : 0;   /* 「간신히!」 — 살짝 다가가는 카메라(움직임 줄이기면 없음) */
  if (cn) { setFov((cn.fov || 42) - pk * 5); setNear(0.5); camGoal.set(cn.pos[0], Math.max(cn.pos[1], Hq(cn.pos[0], cn.pos[2]) + 2), cn.pos[2]); cam.position.lerp(camGoal, cn.snap ? 1 : 0.05); cam.lookAt(cn.look[0], cn.look[1], cn.look[2]); return; }
  if (S.view === 3) { const Rg = (CH && CH.region) || [C[0] - 120, C[1] - 120, C[0] + 120, C[1] + 120], cx = (Rg[0] + Rg[2]) / 2, cz = (Rg[1] + Rg[3]) / 2, fov = 30, t = Math.tan(fov * Math.PI / 360), h = Math.max((Rg[3] - Rg[1]) / (2 * t), (Rg[2] - Rg[0]) / (2 * t * cam.aspect)) + 60; setFov(fov); camGoal.set(cx, h, cz + h * 0.12); cam.position.lerp(camGoal, 0.12); cam.lookAt(cx, 30, cz); return; }
  const d = S.yawT - S.yaw; S.yaw += d * 0.14; const a = S.yaw;
  let hh, bk, ahead, fov;
  if (S.view === 1) { hh = 8.5; bk = 11; ahead = 3; fov = 50; }
  else if (S.view === 2) { setFov(60); const fx2 = Math.sin(S.pdir2 || 0), fz = Math.cos(S.pdir2 || 0); camGoal.set(S.px - fx2 * 6.2, py + 3.4, S.pz - fz * 6.2); camGoal.y = Math.max(camGoal.y, Hq(camGoal.x, camGoal.z) + 1.5); cam.position.lerp(camGoal, 0.15); cam.lookAt(S.px + fx2 * 6, py + 1.4, S.pz + fz * 6); return; }
  else { hh = 17; bk = 21; ahead = 5; fov = 40; }
  hh *= S.zoom * (1 - pk * 0.16); bk *= S.zoom * (1 - pk * 0.16); setFov(fov);
  const tx = S.px - Math.sin(a) * ahead, tz = S.pz - Math.cos(a) * ahead, ty = py + 1;
  camGoal.set(tx + Math.sin(a) * bk, ty + hh + S.camLift, tz + Math.cos(a) * bk);
  const gh = Hq(camGoal.x, camGoal.z) + 4, wd = wallD(camGoal.x, camGoal.z); if (camGoal.y < gh) camGoal.y = gh; if (Math.abs(wd) < 5) camGoal.y = Math.max(camGoal.y, Hq(camGoal.x, camGoal.z) + WALL_H + 3);
  cam.position.lerp(camGoal, 0.1);
  if (!losClear(cam.position.x, cam.position.y, cam.position.z, S.px, py + 1.2, S.pz, 3)) S.camLift = Math.min(40, S.camLift + dt * 30); else S.camLift = Math.max(0, S.camLift - dt * 8);
  look.set(tx, ty, tz); cam.lookAt(look);
  setNear(clamp(Math.min(cam.position.distanceTo(v3.set(S.px, py + 1, S.pz)) * 0.4, (cam.position.y - Hq(cam.position.x, cam.position.z)) * 0.5), 0.5, 6));
}
function setNear(n) { if (Math.abs(cam.near - n) > 0.3) { cam.near = n; cam.updateProjectionMatrix(); } }
function setFov(f) { if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } }

/* ───── 할 일(꼭 할 일 / 골라서 할 일) · 길잡이 카드 ───── */
const doneSeen = {};
function refreshTasks() { TL = CH && CH.tasks ? CH.tasks() : []; for (const t of TL) { t.ok = t.done(); t.lost = !t.ok && t.gone && t.gone(); const key = S.ci + '|' + t.id; if (t.ok && doneSeen[key] === false) { const p = $('mpop'); if (p) { p.innerHTML = `✅ 해냈다!<small>${t.t}</small>`; p.classList.add('on'); setTimeout(() => p.classList.remove('on'), 1700); } SFX.good(); } doneSeen[key] = t.ok; }
  const live = (t) => !t.ok && !t.lost && !t.wait && (!t.can || t.can()) && t.at && t.at();
  curTask = TL.find((t) => t.req && live(t)) || TL.find((t) => !t.req && live(t)) || TL.find((t) => t.req && !t.ok && !t.lost && t.wait) || null; }
function drawTodo() { const el = $('todo'); if (!CH) { el.innerHTML = ''; return; } const req = TL.filter((t) => t.req), opt = TL.filter((t) => !t.req);
  const line = (t) => `<div class="${t.ok ? 'on' : t === curTask ? 'now' : t.lost ? 'on' : ''}">${t.ok ? '✅' : t === curTask ? '▶' : t.lost ? '✖' : t.req ? '⬜' : '◻'} ${t.t}${t.n && !t.ok ? ` ${t.n()[0]}/${t.n()[1]}` : ''}</div>`;
  const html = `<div class="main">⭐ ${CH.goal}</div>` + req.map(line).join('') + (opt.length ? `<div class="sub">${CH.optHead || '골라서 할 일'}</div>` + opt.map(line).join('') : '');
  if (el._h !== html) { el.innerHTML = html; el._h = html; } }
const proxy = { get t() { return curTask ? curTask.t : (CH && CH.idle) || '기다린다'; }, how: () => touchKeys(curTask ? (typeof curTask.how === 'function' ? curTask.how() : curTask.how) : '') + '<i hidden>' + (curTask ? curTask.id + S.ci : '') + '</i>', n: () => (curTask && curTask.n ? curTask.n() : null), done: () => false, at: () => (curTask && !S.scoping ? curTask.at() : null), tag: () => { const g = curTask && curTask.tag; return typeof g === 'function' ? g() : g || '여기!'; } };
const mis = missions(scene, cam, [proxy], { groundY: (x, z) => Hq(x, z), sound: !MUTE });
function misHead() { const h = mis.card.firstElementChild, req = TL.filter((t) => t.req), C0 = CHS[S.ci], txt = CH ? `${dayName(S.v.day)} · ${CH.place} · ${curTask && !curTask.req ? '골라서 할 일' : `꼭 할 일 ${req.filter((t) => t.ok).length}/${req.length}`}` : ''; if (h.textContent !== txt) h.textContent = txt; }

/* ───── 날 넘기기 · 저장 ───── */
const fires = [];
function setGates(o) { Object.assign(S.gates, o); for (const k in o) if (fort.doors[k]) fort.doors[k].set(o[k] ? 1 : 0); }
function ctxFor() { return { THREE, scene, cam, S, H: Hq, say, cmd, card, val, pad, pads, put, choose, closeChoice, SFX, ppl, me, path, groundRing, art, artOwn, artInst, ART, sky, sun, hemi, snow, fort, glow, torchField, MUTE, LITE,
  makeFire: (x, z, o) => { const f = makeFire(scene, x, z, o); fires.push(f); return f; }, C, R, GATES, SIDES, PLACES, FIRES, CAMPS, ROAD, HOUSES, TENTS, WALL_H, polar, ringAt, angD, wallD, gateAt, sideOf, ryOut, avg, gy, setGates,
  gentle: gentle(), ending: () => endingOf(), role: ROLE, meet: (id) => dg(id), K: S.tags.K || {}, FRIENDS, FAMILY, kingCmd: (t) => { S.kcmd = t; hud(); }, mini: () => drawMini(), refreshTasks: () => refreshTasks(), get CH() { return CH; }, addTarget: (g) => { targets.push(g); return g; }, later: (sec, fn) => { timers.push({ t: S.cht + sec, fn }); }, endChapter, choosing: () => !!choiceFns, setLight, setScope, mapImg: MIMG, clock, approach, reveal, beat, hurry, RM }; }
/* 빛: 날마다 시각 — { sun:[색,세기], hemi:[색,세기,땅색], fog:[색,가까이,멀리], sky:[위,아래,해,해방향,세기], clouds:[색,짙기], exp, snow:[세기,바람] } */
function setLight(o) { if (o.sun) { sun.color.set(o.sun[0]); sun.intensity = o.sun[1]; } if (o.hemi) { hemi.color.set(o.hemi[0]); hemi.intensity = o.hemi[1]; if (o.hemi[2] != null) hemi.groundColor.set(o.hemi[2]); } if (o.fog) { scene.fog.color.set(o.fog[0]); scene.fog.near = o.fog[1]; scene.fog.far = o.fog[2]; } if (o.sky) sky.paint(o.sky[0], o.sky[1], o.sky[2], o.sky[3] || [-0.5, 0.35, 0.4], o.sky[4] != null ? o.sky[4] : 0.45); if (o.clouds) sky.setClouds(o.clouds[0], o.clouds[1]); if (o.exp) renderer.toneMappingExposure = o.exp; if (o.snow) snow.set(o.snow[0], o.snow[1]); }
const DAY = { sun: [0xfff0dc, 2.1], hemi: [0xeef4ff, 1.35, 0x8a96a6], fog: [0xd6dee6, 120, 560], sky: [0x8aa4bc, 0xe6ebf0, 0xfff4e0], clouds: [0xffffff, 0.9], exp: 1.05, snow: [0.15, 0.4] };
function startChapter(i, fromSave) {
  clearTimeout(S.resT); $('ov').style.display = 'none';   /* 앞 날의 결과 판이 늦게 뜨지 않게 */
  timers = []; S.ci = i; S.cht = 0; S.said = {}; S.chLog = []; S.workT = 0; S.workKey = ''; S.camLift = 0; S.view = 0; S.zoom = 1; S.tension = 0; S.frozen = false; setScope(false); closeChoice();
  ppl.clear(); clearPads(); targets = []; tenseReset(); S.mode = 'play'; if (CH && CH.dispose) CH.dispose(); for (const f of fires) f.dispose(); fires.length = 0;
  if (!BASE) BASE = new Set(scene.children); else for (const o of [...scene.children]) if (!BASE.has(o)) scene.remove(o);
  fort.unruin(); setGates({ S: false, E: false, N: false, W: false });
  $('cmd').style.opacity = 0; cmdT = 0; $('say').style.opacity = 0; S.sayT = 0; $('title').classList.remove('on'); $('title').innerHTML = ''; document.body.classList.remove('titling');
  setLight(DAY); const C0 = CHS[i]; S.v.day = C0.id === 'd47' && S.tags.early ? S.tags.early + 1 : C0.day;
  CH = MODS[C0.id](ctxFor()); CH.id = C0.id; S.idleT = 0; S.hinted = false; CH.start(fromSave);
  S.yaw = S.yawT = CH.yaw != null ? CH.yaw : 0; $('time').firstChild.textContent = CH.when + ' '; snow.place(cam);
  card(`${dayName(S.v.day)} · ${CH.title}`, CH.place + ' — ' + CH.when, 4.2, '병자호란 · 남한산성'); refreshTasks(); hud(); place(0);
  dg(SELF[ROLE]);   /* 이 자리의 「나」 */
}
const SKEY = () => (ROLE === 'king' ? SAVE_KEY : SAVE_KEY + '_' + ROLE);
function saveAt(ci, v, tg) { try { localStorage.setItem(SKEY(), JSON.stringify({ v: 1, id: CHS[ci].id, val: v, tags: tg, at: Date.now() })); } catch (e) { /* 저장 못 해도 판은 그대로 */ } }
function readSave() { try { const d = JSON.parse(localStorage.getItem(SKEY()) || 'null'); if (!d || d.v !== 1 || !d.val) return null; const ci = CHS.findIndex((c) => c.id === d.id); return ci >= 0 ? { ...d, ci } : null; } catch (e) { return null; } }
function clearSave() { try { localStorage.removeItem(SKEY()); } catch (e) { /* 그대로 */ } }
const king = () => { try { return JSON.parse(localStorage.getItem(KING_KEY) || 'null'); } catch (e) { return null; } };
const doneOf = (key) => { try { const d = JSON.parse(localStorage.getItem(key) || 'null'); return d && d.done ? d : null; } catch (e) { return null; } };
let LAST = null;
/* 값 한 줄(결과 · 끝 화면) */
const valRow = (V, V0) => { const dd = (a, b, bad) => { const d = Math.round(a - b); return d ? `<em class="${bad ? (d > 0 ? 'dn' : 'up') : d < 0 ? 'dn' : 'up'}">${d > 0 ? '+' : ''}${d}</em>` : ''; };
  return `<div class="bands"><span>🍚 쌀 앞으로 <b>${Math.round(V.rice)}</b>날${V0 ? dd(V.rice, V0.rice) : ''}</span><span>🔥 땔감 <b>${Math.round(V.wood)}</b>${V0 ? dd(V.wood, V0.wood) : ''}</span><span>🛡 군사들 <b>${Math.round(avg(V.mor))}</b>${V0 ? dd(avg(V.mor), avg(V0.mor)) : ''} <small>${SIDES.map((s) => s.name[0] + Math.round(V.mor[s.k])).join(' · ')}</small></span><span>⛺ 포위 <b>${Math.round(V.siege)}</b>/5 ${SIEGE[Math.round(V.siege) - 1] || ''}</span><span>⚖ ${V.voice > 15 ? '「싸우자」 쪽' : V.voice < -15 ? '「화친하자」 쪽' : '가운데'}</span><span>👥 백성 <b>${Math.round(V.folk)}</b>${V0 ? dd(V.folk, V0.folk) : ''}</span></div>`; };
const roleRow = (V) => { const L = ROLE === 'soldier' ? FRIENDS : FAMILY, D = V[ROLE === 'soldier' ? 'bond' : 'fam'] || {}, away = S.tags.away || {};
  return `<div class="bands"><span>🥶 추위 <b>${Math.round(V.cold || 0)}</b></span>${V.sleep != null && ROLE === 'soldier' ? `<span>😴 졸음 <b>${Math.round(V.sleep)}</b></span>` : ''}<span>🍚 배 <b>${Math.round(V.belly || 0)}</b></span>${ROLE === 'folk' ? `<span>🤲 일손 <b>${Math.round(V.hands || 0)}</b></span>` : ''}<span>${ROLE === 'soldier' ? '👥' : '🏠'} ${L.map((f) => `${f.name} <b>${away[f.k] ? '—' : Math.round(D[f.k] || 0)}</b>`).join(' · ')}</span></div>`; };
function endChapter(res) {
  if (S.mode !== 'play') return; S.mode = 'result'; setScope(false); closeChoice(); LAST = res; cinemaOn(false); clkEl.style.display = 'none'; dchEl.classList.remove('on'); document.body.classList.remove('hurry'); $('vig').style.boxShadow = 'none';
  const next = S.ci + 1, more = next < CHS.length, C0 = CHS[S.ci];
  if (more) saveAt(S.ci, res.v0 || S.v, res.t0 || S.tags);   /* 결과에서 나가면 이 날 처음부터(배급을 고르면 다음 날로 저장) */
  const marks = res.marks ? `<div class="marks">${res.marks.map((m) => `<span class="${m.ok ? 'ok' : ''}">${m.ok ? '✔' : '✘'} ${m.t}</span>`).join('')}</div>` : '';
  const quotes = res.quotes && res.quotes.length ? `<div class="quotes"><b>🌙 그날 밤 — 누가 뭐라고 했나</b>${res.quotes.map((q) => `<p><em>${q[0]}</em>「${q[1]}」</p>`).join('')}</div>` : '';
  const passed = res.pass ? `<div class="pass"><b>뒤의 날로 넘어가는 것</b>${res.pass.map((p) => `<span>${p}</span>`).join('')}</div>` : '';
  const morning = res.morning ? `<div class="morning"><small>이튿날 아침 보고</small>${res.morning}</div>` : '';
  const gap = more && C0.day > 0 ? CHS[next].day - C0.day : 0;   /* 떠나는 밤 → 첫날 밤은 이어진 밤이라 배급이 없다 */
  const ration = ROLE === 'king' && more && gap > 0 ? `<div class="ration"><b>⏩ ${gap === 2 ? '이틀' : gap + '일'}이 흐른다 — ${CHS[next].day}일째 아침까지 배급을 어떻게 할까?</b><div class="rr">${RATION.map((r, i) => `<button data-i="${i}" class="${i === 1 ? 'mid' : ''}"><span>${r.ic}</span><b>${r.t}</b><small>${r.s}</small><i class="g">${r.gain ? '＋ ' + r.gain : ''}</i><i class="l">${r.loss ? '－ ' + r.loss : ''}</i><em>쌀 ${(r.per * gap).toFixed(1).replace('.0', '')}날 치</em></button>`).join('')}</div></div>` : '';
  const flow = ROLE !== 'king' && more && gap > 0 ? `<p class="night">⏩ ${gap === 2 ? '이틀' : gap + '일'}이 흐른다 — ${dayName(CHS[next].day)} 「${CHS[next].title}」까지. 배급은 임금이 정한다(${rationWord()}).</p>` : '';
  const camps = more && C0.id !== 'd00' ? campStrip(S.v.day) : '', nl = more ? nextLine(CHS[next].id) : '', cliff = nl ? `<p class="cliff">다음 — ${nl}</p>` : '';   /* 채우기 3: 밤 카드의 청 진영 불 · 다음 날 한 줄 */
  const html = `<div class="kick">${dayName(S.v.day)} · ${CH.title}</div>${camps}<h1>${res.head}</h1>${marks}${ROLE === 'king' ? valRow(S.v, res.v0) : roleRow(S.v)}<ul class="why">${res.lines.map((l) => `<li>${l}</li>`).join('')}</ul>${quotes}${passed}${morning}${ration}${flow}${res.hist ? `<div class="hist">${res.hist}</div>` : ''}${cliff}`;
  clearTimeout(S.resT); S.resT = setTimeout(() => {
    const o = $('ov'); o.firstElementChild.innerHTML = html + `<div class="row">${more ? (ROLE === 'king' && gap > 0 ? '' : `<button id="nx">${dayName(CHS[next].day)} 「${CHS[next].title}」 →</button>`) : `<button id="go">${ROLE === 'soldier' ? '동무 셋을 돌아보며' : ROLE === 'folk' ? '우리 식구를 돌아보며' : '마흔이레를 돌아보며'} →</button>`}<button id="re1" class="sec">이 날만 다시</button>${ROLE === 'king' && EARLY.includes(C0.id) && !S.tags.early ? '<button id="early" class="sec">🚪 이대로 성문을 연다</button>' : ''}</div>`;
    o.style.display = 'flex'; o.scrollTop = 0;
    for (const b of o.querySelectorAll('.ration button')) b.onclick = () => { resumeAudio(); passDays(RATION[+b.dataset.i], gap); o.style.display = 'none'; saveAt(next, S.v, S.tags); startChapter(next); };
    const nx = $('nx'); if (nx) nx.onclick = () => { resumeAudio(); o.style.display = 'none'; if (ROLE !== 'king' && gap > 0) passRole(gap, CHS[next].day); saveAt(next, S.v, S.tags); startChapter(next); };
    const go = $('go'); if (go) go.onclick = () => { resumeAudio(); if (ROLE === 'king') showFinalEnd(); else showRoleEnd(); };
    const ea = $('early'); if (ea) ea.onclick = () => askEarly(C0.day);
    const thisCh = S.ci; $('re1').onclick = () => { resumeAudio(); o.style.display = 'none'; S.v = clone(LAST.v0 || S.v); S.tags = clone(LAST.t0 || S.tags); startChapter(thisCh); };
  }, res.delay != null ? res.delay * 1000 : 1600);
}
/* 큰 날 사이: 쌀은 배급대로, 땔감은 밤마다 탄다. 땔감이 모자라면 군사들이 언다 */
function passDays(r, n) { const V = S.v; S.tags.rations = [...(S.tags.rations || []), r.k];
  /* 땔감은 밤마다 4. 모자라면 성 안 나무를 베어 버티되 군사들이 언다(한 번에 2 + 날수의 반까지만 빠진다 — 긴 사이에 값이 무너지지 않게) · 배급 기운은 나흘 치까지만 */
  V.rice = Math.max(0, V.rice - r.per * n); const burn = 4 * n; if (V.wood >= burn) V.wood -= burn; else { const lack = burn - V.wood; V.wood = 0; S.tags.cutTrees = (S.tags.cutTrees || 0) + lack; for (const s in V.mor) V.mor[s] = clamp(V.mor[s] - Math.min(2 + n * 0.5, lack * 0.35), 0, 100); }
  const k = Math.min(n, 4) / 4; for (const s in V.mor) V.mor[s] = clamp(V.mor[s] + r.mor * k, 0, 100); V.folk = clamp(V.folk + r.folk * k, 0, 100); }

/* 병사 · 백성 판: 날 사이에는 고르지 않는다 — 임금의 배급대로 배가 줄고, 성 안 값(곁의 말 · 깃발 · 곳간)은 그날의 값으로 */
function rationWord() { const r = (S.tags.K && S.tags.K.rations) || []; const k = r.length ? r[Math.min(r.length - 1, Math.floor(r.length / 2))] : 'mid'; return ({ full: '넉넉히', mid: '보통', low: '줄여서' })[k] || '보통'; }
function passRole(n, day) { const V = S.v, r = rationWord(); V.belly = clamp((V.belly || 50) + (r === '넉넉히' ? 8 : r === '줄여서' ? -10 : -3), 5, 100); V.cold = clamp((V.cold || 30) + Math.min(10, n * 1.5), 0, 90); if (V.sleep != null) V.sleep = 10;
  const w = WORLD[day]; if (w) Object.assign(V, clone(w)); }
/* ───── 일기 ─────
   날마다 일기 한 줄: 1 · 3 · 5일째는 꼬리표로 짓고, 나머지 날은 그 날 모듈이 S.tags.diary[id] 에 넣은 한 줄을 쓴다. */
function diaryLines(Tg) {
  const carts = Tg.carts || [], fireOut = Tg.fireOut || [], D = Tg.diary || {};
  const cartName = { rice: '쌀', wood: '땔감과 솜옷', powder: '화약' };
  const fixed = {
    d01: `첫날 밤 — ${carts.length ? carts.map((c) => cartName[c]).join(' · ') + ' 수레를 끌고' : '빈손으로'} 남문에 들었다.${Tg.lostCart ? ` ${cartName[Tg.lostCart]} 수레는 산길에 두고 왔다.` : ''}${Tg.famHelped ? ' 길에서 쓰러진 한 집 식구를 데리고 들어왔다.' : ''}`,
    d03: Tg.quilt ? `사흘째 — 성을 돌아보았다(${(Tg.seenList || []).join(' · ') || '곳간'}). 솜옷은 ${({ sol: '군사들에게 먼저', folk: '백성에게 먼저', half: '반씩 나누어', none: '없어서 대신들 옷을 걷어' })[Tg.quilt] || '?'} 주었다.` : '',
    d05: Tg.d5 ? `닷새째 밤 — ${({ robe: '임금의 옷과 이불을 군사들에게 내주었다', house: '빈 집을 헐어 땔감으로 썼다', endure: '참으라고 했다' })[Tg.d5] || ''}. 화톳불 넷 가운데 ${Tg.fireLeft != null ? Tg.fireLeft : '?'}개가 새벽까지 탔다.${fireOut.length ? ` (${fireOut.map((k) => SIDES.find((s) => s.k === k).name).join(' · ')} 불이 꺼졌다)` : ''}` : '' };
  return KCHS.map((c) => fixed[c.id] != null ? fixed[c.id] : D[c.id] || '').filter(Boolean); }
function diaryMap(Tg) { const m = {}, keep = Tg.diary; for (const c of KCHS) { const l = diaryLines({ ...Tg, diary: { [c.id]: (keep || {})[c.id] } }); m[c.id] = l.filter((x) => ['d01', 'd03', 'd05'].includes(c.id) ? x.startsWith({ d01: '첫날', d03: '사흘', d05: '닷새' }[c.id]) : x === (keep || {})[c.id])[0] || ''; } return m; }
const diaryOf = (Tg, id) => (diaryMap(Tg)[id] || '');
/* ───── 차례 3 끝: 마흔이레(임금 판 끝) — 끝 넷(이야기설계 v1 「끝은 넷」) ─────
   지켜 낸 사람들 ★★★ · 마흔이레 ★★ · 너무 늦은 문 ★ · 너무 이른 문(별 없음 — 꾸민 끝).
   함께 나선 사람 = 백 명 가운데(군사 쉰 · 백성 쉰) — 놀이 숫자. 날마다 모듈이 S.tags.diary[id] 에 한 줄. */
const EARLY = ['d03', 'd05', 'd09'];
const ENDS = {
  kept: { name: '지켜 낸 사람들', line: '땔감과 쌀을 나누고, 무리한 싸움을 피하고, 때를 놓치지 않았다. 가장 많은 사람이 함께 성문을 나섰다.' },
  forty7: { name: '마흔이레', line: '역사와 비슷하게 — 많이 잃었지만 성은 무너지지 않았다.' },
  late: { name: '너무 늦은 문', line: '끝까지 버티다 쌀이 떨어졌다. 성벽이 무너지고 가장 많이 잃었다.' },
  early: { name: '너무 이른 문', line: '열흘도 안 돼 성문을 열었다. 사람은 살렸다. 그러나 군사들이 등을 돌리고, 김상헌이 떠났다. 「싸워 보지도 않았다.」' } };
function endingOf() {
  const Tg = S.tags, V = S.v, keep = Math.round((avg(V.mor) + V.folk) / 2), mak = Tg.mak || 'ok';
  const late = !Tg.early && (Tg.d45 === 'hold' || (V.rice <= 0.5 && Tg.d42 === 'hold'));   /* 끝까지 버티다(45일째 「아직」 · 또는 42일째 「버틴다」로 쌀이 바닥) */
  /* 함께 나서는 사람: 군사 = 기운의 반 − 38일째 성벽을 넘어간 무리(하나에 3) − 35일째 북문 밖에서 못 돌아온 몫 · 백성 = 마음의 반 */
  const k = late ? 0.6 : 1, gone = ((Tg.d38 && Tg.d38.let) || 0) * 3 + (Tg.d35 === 'raid' ? Math.round((1 - (Tg.raidBack || 0.6)) * 12) : 0);
  const sol = Math.round(clamp((avg(V.mor) / 2 - gone) * k * (Tg.early ? 0.45 : 1), 2, 50)), folk = Math.round(clamp(V.folk / 2 * k, 2, 50));
  const key = Tg.early ? 'early' : late ? 'late' : sol + folk >= 72 && (mak === 'ok' || mak === 'hurt') ? 'kept' : 'forty7';
  const star = { early: 0, late: 1, kept: 3, forty7: 2 }[key];
  return { key, star, keep, sol, folk, mak, late, name: ENDS[key].name, line: ENDS[key].line }; }
function whatIf(Tg) {
  /* 가 보지 않은 길(임금): 내가 고르지 않은 쪽을 꼬리표에서 짓는다 — 끝을 가른 것부터 셋까지, 그리고 다른 자리 한 줄 */
  const W = [], d38 = Tg.d38 || {}, sg = doneOf(SOLDIER_KEY), fg = doneOf(FOLK_KEY);
  if (Tg.early) W.push([`${Tg.early}일째에 성문을 열지 않고 버텼다면`, '추위와 배고픔을 함께 견디며 「한 번은 버텨 봤다」는 마음이 남았을지도 모른다. 그 대신 더 많은 사람이 지쳤을 것이다.']);
  if (Tg.d45 === 'hold') W.push(['45일째에 성문을 나설 날을 정했다면', '「너무 늦은 문」이 아니라, 쌀이 떨어지기 전에 더 많은 사람과 함께 나섰을 것이다.']);
  if (Tg.d35 === 'raid') W.push(['35일째에 말을 잡았다면', '쌀이 며칠 늘고 북문 밖에서 잃은 사람도 없었을 것이다. 다만 「한 번은 싸워 봐야 한다」던 장수들의 마음은 식었을지도.']);
  else if (Tg.d35) W.push(['35일째에 성문을 열고 기습했다면', '한 번은 이겨 보고 싶었던 마음 — 그러나 북문 밖은 함정이었다. 막동이가 돌아오지 못했을 수도 있다.']);
  if (d38.let) W.push(['38일째 밤에 넘어가려는 무리를 붙잡았다면', '성문을 나서는 날 군사 칸이 무리 하나에 셋씩 더 찼을 것이다. 그 대신 붙잡힌 군사들의 기운은 꺾였을 것이다.']);
  if (Tg.d25 === 'kim') W.push(['25일째에 최명길의 편지를 골랐다면', '시간을 벌어 백성의 마음이 덜 꺾였을지도. 그러나 「싸우자」던 군사들은 고개를 떨궜을 것이다.']);
  else if (Tg.d25 === 'letter') W.push(['25일째에 김상헌의 말을 골랐다면', '네 쪽 성벽의 기운은 올랐겠지만, 청의 답장은 더 거칠었을지도 모른다.']);
  else if (Tg.d25) W.push(['25일째에 두 신하 가운데 누구 말이든 골랐다면', '답하지 않은 밤 — 두 신하 모두 말이 줄었다.']);
  if (Tg.d42 === 'hold') W.push(['42일째에 성문을 나서기로 했다면', '대포 아래서 버틴 날들만큼 쌀과 사람을 아꼈을 것이다.']);
  else if (Tg.d42) W.push(['42일째에 그래도 버티기를 골랐다면', '대포는 날마다 성벽을 부쉈을 것이고, 쌀은 「앞으로 닷새」에서 바닥으로 갔을 것이다.']);
  if (Tg.d15 === 'out') W.push(['15일째에 성 안에서 기다렸다면', '나간 군사를 잃을 걱정은 없었을 것이다. 무엇을 골라도 구원군은 청군에 막혔다.']);
  else if (Tg.d15) W.push(['15일째에 성문을 열고 나가 구원군과 앞뒤로 쳤다면', '「싸우자」 쪽이 힘을 얻지만 나간 군사가 돌아오지 못할 수 있었다. 무엇을 골라도 구원군은 청군에 막혔다.']);
  if (Tg.d9 === 'run') W.push(['9일째에 격문을 막동이에게 맡겼다면', '그믐 밤 서쪽 암문을 나서는 사람이 막동이다 — 병사 판에서는 그 밤길을 내가 걷는다.']);
  else if (Tg.d9) W.push(['9일째에 격문을 날랜 전령에게만 맡겼다면', '막동이는 그 밤 성 밖 골짜기로 나가지 않고 암문을 지켰을 것이다.']);
  if (Tg.d5 === 'house') W.push(['5일째에 빈 집을 헐지 않았다면', '백성 판에서 그날 헐리는 집은 분이네가 살던 집이다 — 그 집은 그대로 남았을 것이다.']);
  if ((Tg.carts || Tg.choseCarts) && !(Tg.carts || []).includes('wood')) W.push(['첫날 땔감 수레를 끌고 왔다면', '닷새째 성벽의 밤에 불이 더 오래 탔을 것이다.']);
  const out = W.slice(0, 3);
  if (!sg) out.push(['병사 막동이로 같은 마흔이레를 한다면', '내가 내린 명령 — 솜옷 · 화톳불 · 격문 · 기습 — 을 동쪽 성벽에서 몸으로 겪는다.']);
  else if (!fg) out.push(['백성 분이로 같은 마흔이레를 한다면', '내가 내린 명령이 골목에 떨어진다 — 헐리는 집 · 곳간 앞 줄 · 반 그릇 · 포탄.']);
  else if (W[3]) out.push(W[3]);
  /* 고른 것이 거의 없는 판(일찍 연 문)도 두 줄은 되게 — 두 목소리 저울의 반대쪽 */
  if (out.length < 2) { const vc = Tg.vc || { f: 0, p: 0 }; out.push(Tg.early || vc.p > vc.f ? ['「싸우자」 쪽을 더 자주 골랐다면', '저울이 「싸우자」 쪽으로 크게 기울면 최명길이 「백성의 소리가 묻힙니다」 한다.'] : ['「화친하자」 쪽을 더 자주 골랐다면', '저울이 「화친하자」 쪽으로 크게 기울면 김상헌이 「제 말은 이제 들리지 않으시는가 봅니다」 한다.']); }
  return out; }
function askEarly(day) {
  const o = $('ov'), row = o.querySelector('.row'); if (!row || o.querySelector('.early')) return; row.style.display = 'none';
  const d = document.createElement('div'); d.className = 'early';
  d.innerHTML = `<b>🚪 ${dayName(day)} — 아직 열흘도 지나지 않았다.</b><span>지금 성문을 열고 청과 화친하면 사람은 살릴 수 있다. 그러나 군사들은 「싸워 보지도 않았다」고 할 것이다. 정말 열까?</span><div class="row"><button id="eyes">성문을 연다</button><button id="eno" class="sec">아니다 — 버틴다</button></div>`;
  row.after(d); d.scrollIntoView({ block: 'nearest' });
  $('eyes').onclick = () => { resumeAudio(); o.style.display = 'none'; S.tags.early = day; S.tags.diary = { ...(S.tags.diary || {}) }; startChapter(IDX('d47')); };
  $('eno').onclick = () => { d.remove(); row.style.display = ''; }; }
/* 자리 바꾸기: 날 목록 · 위 띠 · 나(사람) */
function setRole(r) { if (r === ROLE && me) return; ROLE = r; CHS = r === 'soldier' ? SCHS : r === 'folk' ? FCHS : KCHS; buildVals();
  const old = me, c = r === 'soldier' ? CAST.mak : r === 'folk' ? CAST.buni : { shirt: 0xb8302a, pants: 0x8a2a24, hat: 'iksun', robe: 'king' };
  me = ppl.mk(c); scene.remove(old); if (BASE) { BASE.delete(old); BASE.add(me); } document.body.dataset.role = r; }
/* 병사 · 백성 판 처음 값: 그날 성 안 값 + 자리 값 + 임금의 꼬리표(K) */
function roleStart(r, id, base) { const C0 = (r === 'soldier' ? SCHS : FCHS).find((c) => c.id === id) || (r === 'soldier' ? SCHS : FCHS)[0];
  S.v = { ...clone(V0), ...clone(WORLD[C0.day] || {}), ...clone(r === 'soldier' ? SV0 : FV0), day: C0.day }; S.tags = { K: clone(base || KING_HIST), base: base ? 'mine' : 'hist' }; S.kcmd = ''; }
/* ───── 끝나도 남는다(설계 ①-7 · 채우기 2): 끝 화면 다섯 칸 · 족보 한 줄 · 도감 ─────
   다섯 칸 = 내가 걸어온 길 · 가 보지 않은 길 · 진짜 역사는 · 너라면? · 다음에 열린 것. 앞의 둘과 뒤의 둘은 꼬리표(S.tags)와 저장된 판에서 짓는다. */
const fv = (n, ic, title, body) => `<section class="fv fv${n}"><h3><i>${n}</i>${ic} ${title}</h3>${body}</section>`;
const LINKS = '<div class="links"><a href="/kworld/jokbo.html">📜 족보 보기</a><a href="/kworld/dogam.html">📖 도감 보기</a></div>';
const marksHtml = (M) => `<div class="marks">${M.map((m) => `<span class="${m.ok ? 'ok' : ''}">${m.ok ? '✔' : '✘'} ${m.t}</span>`).join('')}</div>`;
const notGone = (W) => W.map((w) => `<span><em>${w[0]}</em> <small>— ${w[1]}</small></span>`).join('');
/* 족보 한 줄: 끝낸 판 하나에 한 번만(끝 화면을 다시 띄워도 더 쌓이지 않는다) — 줄 머리에 자리 이름 */
const TRAILED = new WeakSet();
function trail(box, seat) { if (TRAILED.has(S.tags)) return; TRAILED.add(S.tags); const t0 = document.title; try { document.title = `남한산성 · ${seat} — 시간 탐험대`; remember(box); } finally { document.title = t0; } }
const CARTN = { rice: '쌀', wood: '땔감과 솜옷', powder: '화약' };
/* 임금 판 — 내가 걸어온 길: 날마다 고른 것 한 줄씩(꼬리표에서) */
function roadKing(Tg) {
  const L = [], G0 = { prince: '왕자와 왕실 식구', elders: '늙은 대신들', troops: '호위 군사', folk: '따라온 백성' }, carts = Tg.carts || Tg.choseCarts || [], pk = (o, k) => (k && o[k]) || '';
  if (Tg.d0) { const kh = Object.keys(G0).filter((k) => Tg.d0[k] === 'kh').map((k) => G0[k]); L.push(['떠나는 밤', kh.length === 4 ? '네 무리를 모두 강화도 길로 보냈다' : kh.length ? `${kh.join(' · ')} — 강화도 길로 보내고 나머지와 함께 갔다` : '네 무리와 모두 함께 남한산성으로 갔다']); }
  if (Tg.carts || Tg.choseCarts) L.push(['1일째', `${carts.length ? carts.map((k) => CARTN[k]).join(' · ') + ' 수레를 끌었다' : '수레를 하나도 못 끌었다'}${Tg.famHelped ? ' · 쓰러진 식구를 일으켰다' : ''}`]);
  if (Tg.quilt) L.push(['3일째', '솜옷 — ' + pk({ sol: '군사들에게 먼저', folk: '백성에게 먼저', half: '군사와 백성에게 반씩', none: '없어서 대신들의 옷을 걷었다' }, Tg.quilt)]);
  if (Tg.d5) L.push(['5일째', pk({ robe: '임금의 옷과 이불을 성벽에 내주었다', house: '빈 집을 헐어 땔감으로 썼다', endure: '참으라고 했다' }, Tg.d5) + (Tg.fireLeft != null ? ` · 새벽까지 탄 불 ${Tg.fireLeft}` : '')]);
  if (Tg.early && Tg.early <= 5) return L.concat([[`${Tg.early}일째`, '🚪 이대로 성문을 열었다']]);
  if (Tg.d9) L.push(['9일째', '격문 — ' + pk({ mak: '막동이에게 맡겼다', run: '날랜 전령에게 맡겼다', two: '막동이와 전령 둘에게 맡겼다' }, Tg.d9)]);
  if (Tg.early) return L.concat([[`${Tg.early}일째`, '🚪 이대로 성문을 열었다']]);
  if (Tg.d15) L.push(['15일째', '구원군 — ' + pk({ out: '성문을 열고 나가 앞뒤로 쳤다', wait: '성 안에서 기다렸다', send: '몰래 사람을 보내 길을 알렸다' }, Tg.d15)]);
  if (Tg.d19) L.push(['19일째', '곳간 앞 다툼 — ' + pk({ guard: '곳간 지키는 군사 편', folk: '굶는 백성 편', open: '곳간을 조금 열어 죽을 쑤었다' }, Tg.d19)]);
  if (Tg.d25) L.push(['25일째', '두 목소리 — ' + pk({ kim: '김상헌의 말(끝까지 싸운다)', letter: '최명길의 편지(화친)', none: '답하지 않았다' }, Tg.d25)]);
  if (Tg.d29) L.push(['29일째', '청의 답장 — ' + pk({ send: '싸우자고 한 신하들을 보냈다', refuse: '신하들을 보내지 않았다', delay: '답을 늦추는 편지를 썼다' }, Tg.d29)]);
  if (Tg.d35) L.push(['35일째', pk({ horse: '말을 잡아 죽을 쑤었다', half: '배급을 반으로 줄였다', raid: '성문을 열고 기습했다' }, Tg.d35)]);
  if (Tg.d38) L.push(['38일째', `넘어가려는 무리 — 붙잡음 ${Tg.d38.caught || 0} · 눈감음 ${Tg.d38.let || 0} · 이야기를 들음 ${Tg.d38.talk || 0}`]);
  if (Tg.d42) L.push(['42일째', '대포 아래서 — ' + pk({ hold: '그래도 버티기로 했다', go: '성문을 나서기로 했다', letter: '조건을 다시 묻는 편지를 보냈다' }, Tg.d42)]);
  if (Tg.d45) L.push(['45일째', pk({ go: '성문을 나설 날을 정했다', hold: '아직 나가지 않기로 했다' }, Tg.d45)]);
  if (Tg.d47) L.push(['47일째', '푸른 옷을 입고 서문을 나섰다 — 문 앞에서 뒤를 돌아보았다']);
  return L; }
function marksKing(Tg, E) {
  const M = [{ t: `함께 나선 사람 ${E.sol + E.folk}명`, ok: E.sol + E.folk >= 72 }, { t: E.mak === 'lost' ? '막동이가 곁에 없다' : E.mak === 'hurt2' ? '막동이는 들것에 실려' : '막동이가 곁에', ok: E.mak === 'ok' || E.mak === 'hurt' }, { t: Tg.famHelped ? '첫날 밤 쓰러진 식구를 일으켰다' : '첫날 밤 쓰러진 식구는 못 일으켰다', ok: !!Tg.famHelped }];
  if (Tg.early) { M.push({ t: `${Tg.early}일째에 성문을 열었다`, ok: false }); return M; }
  if (Tg.d25) M.push({ t: { kim: '25일 김상헌의 말', letter: '25일 최명길의 편지', none: '25일 답하지 않았다' }[Tg.d25] || '25일', ok: Tg.d25 !== 'none' });
  if (Tg.d35) M.push({ t: { horse: '35일 말을 잡았다', half: '35일 반 그릇', raid: '35일 기습' }[Tg.d35] || '35일', ok: true });
  if (Tg.d45) M.push({ t: Tg.d45 === 'go' ? '45일 나설 날을 정했다' : '45일 아직 나가지 않았다', ok: Tg.d45 === 'go' });
  return M; }
/* 임금 판 — 다음에 열린 것(첫 화면이 자리를 여는 규칙 그대로: 임금 끝 → 병사 · 병사 끝 → 백성 · 셋 다 → 세 줄 그림) */
function nextKing(seen) {
  const kg = king(), sg = doneOf(SOLDIER_KEY), fg = doneOf(FOLK_KEY), left = Object.keys(ENDS).filter((k) => !seen.includes(k));
  const HOW = { kept: '쌀과 땔감을 나누고 무리한 싸움을 피하면', forty7: '많이 잃어도 45일째에 나설 날을 정하면', late: '45일째에 「아직 나가지 않는다」를 고르면', early: '3 · 5 · 9일째 결과에서 「🚪 이대로 성문을 연다」를 누르면' };
  const a = !(kg && kg.done) ? '이 판의 기록을 남기지 못했다 — 병사 판은 임금 판의 끝이 기록돼야 열린다.' : !sg ? '🔓 <b>병사 판이 열렸다</b> — 막동이(열일곱 살 · 동쪽 성벽)로, 방금 내가 내린 명령을 그대로 겪는다. 첫 화면에서 「병사」를 누른다.' : !fg ? '🔓 병사 판은 이미 마쳤다 — <b>백성 판</b>(분이 · 민가 골목)이 열려 있다. 「내가 한 임금 판대로」를 고르면 이번 명령이 내려온다.' : '🔓 <b>다 열렸다</b> — 임금 · 병사 · 백성 세 자리와 「🖼 세 줄 그림」. 이번 임금 판대로 막동이와 분이를 다시 하면 그날의 일이 달라진다.';
  const b = left.length ? `끝 넷 가운데 ${seen.length}개를 보았다. 아직 못 본 끝 — ${left.map((k) => `「${ENDS[k].name}」`).join(' · ')}. ${HOW[left[0]]} 「${ENDS[left[0]].name}」 끝을 볼 수 있다.` : '끝 넷을 다 보았다 — 이번에는 가장 아쉬웠던 날 하나만 다르게 골라 보자.';
  return `<p>${a}</p><p>${b}</p>`; }
/* 병사 · 백성 판 — 가 보지 않은 길(내 고름 + 임금의 명령 + 다른 자리) */
function whatIfRole(Tg, sol, kgDone) {
  const W = [], f3 = Tg.f03 || {}, f35 = Tg.f35 || {}, f42 = Tg.f42 || {}, f47 = Tg.f47 || {}, away = Tg.away || {};
  if (sol) {
    if (Tg.s38 === 'fled') W.push(['38일째 밤에 넘지 않고 남았다면', '강 포수 · 석이 형과 함께 성문 앞 길가에 줄을 섰을 것이다.']);
    else if (Tg.s38 === 'let') W.push(['38일째 밤에 돌쇠를 붙잡았다면', '돌쇠 마음이 쉰을 넘거나 동무를 불러왔다면 돌쇠는 남았을 것이다.']);
    else if (Tg.s38) W.push(['38일째 밤에 돌쇠와 함께 줄사다리를 넘었다면', '끝이 「성 밖에서 본 성문」이 된다 — 강 포수와 석이 형을 두고, 성으로는 돌아올 수 없다.']);
    if (away.kang) W.push(['35일째 북문 밖에서 강 포수를 제때 일으켰다면', '함께 돌아와 성문 앞에서도 곁에 있었을 것이다.']);
    if (Tg.s03coatPick) W.push([Tg.s03coatPick === 'dol' ? '3일째에 남은 솜옷을 내가 입었다면' : '3일째에 남은 솜옷을 돌쇠에게 주었다면', Tg.s03coatPick === 'dol' ? '나는 덜 추웠겠지만 돌쇠 마음이 내려갔을 것이다.' : '돌쇠 마음이 크게 올랐을 것이다. 나는 그날 밤 추웠겠지만.']);
    if (Tg.s05share) W.push([Tg.s05share === 'me' ? '5일째에 임금의 이불을 동무와 덮었다면' : '5일째에 임금의 이불을 혼자 덮었다면', Tg.s05share === 'me' ? '동무 하나가 덜 얼고 마음도 올랐을 것이다.' : '내 추위는 느리게 올랐겠지만 동무들이 부러워했을 것이다.']);
  } else {
    if (f42.halmi) W.push([f42.halmi === 'hand' ? '42일째에 순돌이 손을 잡고 앞장섰다면' : '42일째에 할머니 손을 잡고 천천히 갔다면', f42.halmi === 'hand' ? '포탄 그림자는 비키기 쉬웠겠지만 할머니가 뒤처질 수 있었다.' : '느려도 할머니와 떨어지지 않았을 것이다.']);
    if (f35.pick) W.push([f35.pick === 'share' ? '35일째에 건더기를 순돌이 그릇에 더 담았다면' : '35일째에 건더기를 넷이 똑같이 나눴다면', f35.pick === 'share' ? '순돌이는 덜 배고팠겠지만 나는 국물만 먹었을 것이다.' : '아무도 배부르지 않아도 식구 모두 조금씩 기운을 냈을 것이다.']);
    if (f3.quilt) W.push([f3.quilt === 'share' ? '3일째에 솜옷을 할머니께 드렸다면' : '3일째에 솜옷을 펼쳐 다 같이 덮었다면', f3.quilt === 'share' ? '할머니 마음이 크게 올랐겠지만 순돌이가 서운해했을 것이다.' : '조금씩 모자라도 식구 모두의 마음이 올랐을 것이다.']);
    if (Tg.f47 && !f47.gave) W.push(['47일째에 떠는 군사에게 주먹밥 반쪽을 건넸다면', '내 배는 조금 더 고팠겠지만 남을 위해 한 일이 하나 늘었을 것이다.']);
  }
  const out = W.slice(0, 2);
  out.push(Tg.base === 'mine' ? ['임금의 명령을 「역사대로」로 골랐다면', '놀이에서 역사와 비슷하게 짠 임금의 길이 내려온다 — 솜옷도, 화톳불도, 35일째도 달라진다.'] : kgDone ? ['임금의 명령을 「내가 한 임금 판대로」로 골랐다면', '내가 임금으로 고른 것이 그대로 내려온다 — 그날 내가 고른 까닭을 아래에서 다시 본다.'] : ['임금 판을 먼저 하고 「내가 한 임금 판대로」를 골랐다면', '내가 임금으로 고른 것이 그대로 내려온다.']);
  out.push(sol ? ['분이로 같은 마흔이레를 한다면', '성벽 아래 골목의 날들 — 언 우물 · 헐리는 집 · 곳간 앞 줄 · 반 그릇 · 포탄.'] : ['막동이로 같은 마흔이레를 한다면', '성벽 위의 날들 — 보초 · 화톳불 · 격문의 밤 · 북문 밖 · 줄사다리.']);
  return out; }
function marksRole(Tg, sol, L, away) {
  const M = L.map((f) => ({ t: `${f.name}${away[f.k] ? ' — 곁에 없다' : ' — 곁에'}`, ok: !away[f.k] }));
  if (sol) { if (Tg.s38) M.push({ t: { held: '38일 돌쇠를 붙잡았다', heldFail: '38일 붙잡았지만 돌쇠는 넘었다', let: '38일 돌쇠를 보내 주었다', fled: '38일 함께 성벽을 넘었다' }[Tg.s38] || '38일째 밤', ok: Tg.s38 !== 'heldFail' }); if (Tg.s09) M.push({ t: Tg.s09 === 'out' ? '9일 격문을 들고 암문 밖으로' : '9일 암문을 지켰다', ok: true }); }
  else { if (Tg.f42 && Tg.f42.halmi) M.push({ t: Tg.f42.halmi === 'hand' ? '42일 할머니 손을 잡고' : '42일 순돌이와 앞장서서', ok: Tg.f42.halmi !== 'gone' }); if (Tg.f47) M.push({ t: Tg.f47.gave ? '47일 군사에게 주먹밥 반쪽' : '47일 주먹밥은 못 건넸다', ok: !!Tg.f47.gave }); }
  return M; }
/* 병사 · 백성 판 끝: 동무 셋 · 식구가 곁에 몇이나 */
function showRoleEnd() {
  const Tg = S.tags, V = S.v, sol = ROLE === 'soldier', L = sol ? FRIENDS : FAMILY, away = Tg.away || {}, D = Tg.diary || {}, KL = Tg.kline || {};
  const here = L.filter((f) => !away[f.k]), n = here.length, star = n >= 3 ? 3 : n === 2 ? 2 : 1;
  const head = sol ? (Tg.meFled ? '성 밖에서 본 성문' : n === 3 ? '동무 셋이 다 곁에 있다' : n === 2 ? '동무 둘이 곁에 있다' : n === 1 ? '동무 하나가 곁에 있다' : '혼자 성문 앞에 섰다') : (n === 3 ? '우리 식구가 다 있다' : n === 2 ? '식구 하나가 곁에 없다' : '식구가 흩어졌다');
  const cards = L.map((f) => `<span class="${away[f.k] ? 'off' : 'on'}"><b>${away[f.k] ? '○' : '●'} ${f.name}</b> ${away[f.k] || (Tg.frLine || {})[f.k] || '곁에 있다'}</span>`).join('');
  const rows = CHS.map((c) => (KL[c.id] || D[c.id]) ? `<tr><td>${dayName(c.day)}</td><td>${KL[c.id] ? KL[c.id][0] : '—'}</td><td>${KL[c.id] ? KL[c.id][1] : D[c.id]}</td></tr>` : '').join('');
  const hist = sol ? '추위는 수그러들지 않고 군량은 하루하루 줄었으며, 포위를 뚫을 가능성도 점점 사라졌다. 성안의 장졸들은 지쳐 갔고, 1637년 1월 하순에는 행궁으로 몰려와 「싸우자고 한 신하들을 묶어 보내고 전쟁을 끝내자」고 하기도 했다(사회 5-2 지도서 참고 글).' : '청군에 포위된 성안에서는 식량과 무기가 모자라고 추운 날씨를 견디기 어려웠다. 결국 인조는 청에 항복했고, 왕자를 비롯한 많은 백성이 청에 인질과 포로로 끌려갔다(사회 5-2 지도서 198쪽).';
  /* 끝 값을 먼저 남기고(자리가 열리는 규칙이 이 값을 읽는다) 「다음에 열린 것」을 그 값으로 짓는다 */
  const was = doneOf(sol ? SOLDIER_KEY : FOLK_KEY);
  try { localStorage.setItem(sol ? SOLDIER_KEY : FOLK_KEY, JSON.stringify({ v: 1, done: true, n, star, away, tags: Tg, at: Date.now() })); } catch (e) { /* 그대로 */ }
  const kg = king(), kd = !!(kg && kg.done), sg = doneOf(SOLDIER_KEY), fg = doneOf(FOLK_KEY), W = whatIfRole(Tg, sol, kd), M = marksRole(Tg, sol, L, away), f42 = Tg.f42 || {};
  const road = rows ? `<table class="kl"><tr><th>날</th><th>임금이 고른 것</th><th>${sol ? '막동이' : '분이'}가 겪은 것 · 한 것</th></tr>${rows}</table>` : '<p>이 판에서 남긴 기록이 없다.</p>';
  const youS = { held: '서른여드레째 밤, 너는 「같이 집에 가자」는 돌쇠를 붙잡았고 돌쇠는 남았다. 집에 가는 것과 남는 것 — 돌쇠에게는 어느 쪽이 더 좋았을까? 까닭도 한 줄.', heldFail: '서른여드레째 밤, 너는 돌쇠를 붙잡았지만 돌쇠는 성벽을 넘었다. 한 번 더 말할 수 있다면 뭐라고 하겠는가?', let: '서른여드레째 밤, 너는 「같이 집에 가자」는 돌쇠를 눈감아 보내 주었다. 동무를 보내 준 것은 잘한 일일까? 까닭도 한 줄.', fled: '서른여드레째 밤, 너는 돌쇠와 함께 성벽을 넘었다. 성 밖에서 성문이 열리는 것을 보며 막동이는 무슨 생각을 했을까?' }[Tg.s38] || '서른여드레째 밤, 돌쇠가 「같이 넘자」고 했다. 너라면 넘었을까, 남았을까? 까닭도 한 줄.';
  const youF = (f42.halmi === 'hand' ? '포탄이 떨어지던 날, 너는 걸음이 느린 할머니 손을 잡고 천천히 갔다. 빨리 가는 것과 함께 가는 것 — 다시 그 골목이라면 어떻게 하겠는가? ' : f42.halmi ? '포탄이 떨어지던 날, 너는 순돌이 손을 잡고 앞장섰고 할머니는 뒤따라왔다. 빨리 가는 것과 함께 가는 것 — 다시 그 골목이라면 어떻게 하겠는가? ' : '') + '그리고 — 임금이 성을 돌아보던 날, 분이는 멀리서 임금을 보았다. 분이가 임금에게 한마디 할 수 있었다면 무엇이라고 했을까?';
  const again = Tg.base === 'hist' ? (kd ? '이번에는 「역사대로」였다 — 「내가 한 임금 판대로」를 고르면 내가 내린 명령이 내려온다.' : '이번에는 「역사대로」였다 — 임금 판을 하고 나면 내가 내린 명령으로 다시 겪을 수 있다.') : '임금 판에서 하루만 다르게 고르고 다시 오면 그날의 일이 달라진다.';
  const nextS = !sg ? '이 판의 기록을 남기지 못했다 — 백성 판은 병사 판의 끝이 기록돼야 열린다.' : fg && kd ? '🔓 <b>다 열렸다</b> — 임금 · 병사 · 백성 세 자리와 「🖼 세 줄 그림」(첫 화면).' : fg ? '🔓 백성 판은 이미 마쳤다 — 「🖼 세 줄 그림」은 임금 판까지 마치면 열린다.' : `🔓 <b>백성 판이 열${was ? '려 있' : '렸'}다</b> — 분이(열두 살 · 민가 골목)로 같은 마흔이레를 산다. 첫 화면에서 「백성」을 누른다.`;
  const left = [!kd && '임금 판', !sg && '병사 판'].filter(Boolean);
  const nextF = !fg ? '이 판의 기록을 남기지 못했다 — 세 줄 그림은 세 자리의 끝이 기록돼야 열린다.' : !left.length ? (was ? '🔓 <b>다 열렸다</b> — 「🖼 세 줄 그림」의 분이 줄이 이번 판으로 바뀌었다(첫 화면).' : '🔓 <b>「🖼 세 줄 그림」이 열렸다</b> — 세 자리를 다 했다. 첫 화면에서 임금 · 막동이 · 분이의 마흔이레를 한 장으로 본다.') : `「🖼 세 줄 그림」은 세 자리를 다 마치면 열린다 — 아직 ${left.join(' · ')}이 남았다.`;
  const html = `<div class="kick">${sol ? '병사 판 · 막동이' : '백성 판 · 분이'} 끝 · ${'★'.repeat(star)}${'☆'.repeat(3 - star)}</div><h1>${head}</h1>${marksHtml(M)}
    <div class="pass fr"><b>${sol ? '👥 동무 셋 — 성문 앞에 누가 곁에 있나' : '🏠 식구 — 성문이 열리는 아침, 우리 식구가 다 있나'}</b>${cards}</div>
    ${sol ? '' : '<p class="lead2">이 뒤로 많은 사람이 청나라로 끌려갔다.</p>'}
    ${fv(1, '👣', '내가 걸어온 길', `<p class="fs">📜 임금이 고른 것 → ${sol ? '막동이' : '분이'}가 겪은 것 — 날마다 한 줄</p>${road}`)}
    ${fv(2, '🛤', '가 보지 않은 길', `<div class="pass">${notGone(W)}</div>`)}
    ${fv(3, '📖', '진짜 역사는', `<div class="hist">${hist}<br><small>${sol ? '막동이와 동무 셋(강 포수 · 돌쇠 · 석이 형)' : '분이와 식구(어머니 · 순돌이 · 옆집 할머니)'}, 하루하루의 일과 숫자는 놀이로 꾸민 것이다. ${Tg.base === 'hist' ? '임금의 명령은 「역사대로」 길(놀이에서 짠 길)을 따랐다.' : '임금의 명령은 내가 한 임금 판을 따랐다.'}</small></div>`)}
    ${fv(4, '🤔', '너라면?', `<div class="you">${sol ? youS : youF}</div>`)}
    ${fv(5, '🔓', '다음에 열린 것', `<p>${sol ? nextS : nextF}</p><p>${again}</p>`)}
    ${LINKS}
    <div class="row"><button id="go">처음 화면으로</button><button id="re" class="sec">이 자리 처음부터</button></div>`;
  const o = $('ov'); o.firstElementChild.innerHTML = html; o.style.display = 'flex'; o.scrollTop = 0; o.firstElementChild.scrollTop = 0; trail(o.firstElementChild, sol ? '병사 판' : '백성 판'); S.mode = 'end';
  clearSave();
  $('go').onclick = () => { o.style.display = 'none'; showTitle(); };
  $('re').onclick = () => { resumeAudio(); o.style.display = 'none'; roleStart(ROLE, CHS[0].id, Tg.base === 'mine' ? Tg.K : null); startChapter(0); };
}
function showFinalEnd() {
  const Tg = S.tags, V = S.v, E = endingOf(), W = whatIf(Tg), vc = Tg.vc || { f: 0, p: 0 };
  const makIn = E.mak !== 'lost', mk = { ok: '🧒 막동이가 곁에 서 있다', hurt: '🧒 막동이가 다리를 절며 곁에 서 있다', hurt2: '🧒 막동이는 크게 다쳐 동무들이 들것에 실어 데리고 나왔다', lost: '🧒 막동이는 북문 밖에서 돌아오지 못했다' }[E.mak] || '';
  const dots = (n, cls, mark) => Array.from({ length: 50 }, (_, i) => `<i class="${i < n ? cls : ''}${mark && i === 0 && i < n ? ' m' : ''}"></i>`).join('');
  const stars = E.star ? '★'.repeat(E.star) + '☆'.repeat(3 - E.star) : '별 없음 · 꾸민 끝';
  const lines = diaryLines(Tg), road = roadKing(Tg), M = marksKing(Tg, E);
  /* 끝 값을 먼저 남기고(병사 판이 이 값으로 열린다) 「다음에 열린 것」을 그 값으로 짓는다 · 본 끝은 ends 에 쌓는다 */
  const prev = king(), seen = [...new Set([...((prev && prev.ends) || (prev && prev.done && prev.end ? [prev.end] : [])), E.key])];
  try { localStorage.setItem(KING_KEY, JSON.stringify({ v: 2, upto: 47, done: true, end: E.key, ends: seen, star: E.star, keep: E.keep, sol: E.sol, folk: E.folk, mak: E.mak, val: V, tags: Tg, at: Date.now() })); } catch (e) { /* 그대로 */ }
  const big = Tg.early ? `너는 ${Tg.early}일째에 성문을 열었다. 싸워 보지도 않고 문을 여는 것과 끝까지 버티는 것 사이 — 문은 언제 여는 것이 옳았을까?` : E.late ? '너는 끝까지 버텼고, 쌀이 떨어진 뒤에야 문이 열렸다. 다시 마흔닷새째 밤이라면 나설 날을 정하겠는가? 까닭도 한 줄.' : vc.f > vc.p ? '너는 「싸우자」 쪽을 더 많이 골랐다. 군사와 백성이 얼고 굶는 것을 보면서도 그렇게 고른 까닭은 무엇인가?' : vc.p > vc.f ? '너는 「화친하자」 쪽을 더 많이 골랐다. 「싸워 보지도 않았다」고 하는 군사에게 뭐라고 답하겠는가?' : '너는 두 쪽을 똑같이 골랐다. 마지막에 한쪽만 골라야 했다면 어느 쪽인가? 까닭도 한 줄.';
  const html = `<div class="kick">임금 판 끝 · ${Tg.early ? dayName(Tg.early + 1) : '마흔이레째'} · ${stars}</div><h1>${E.name}</h1><p class="lead2">${E.line}</p>${marksHtml(M)}
    <div class="score"><b>👥 함께 성문을 나선 사람 — 백 명 가운데 ${E.sol + E.folk}명</b><div class="ppl"><em>🛡 군사</em><div>${dots(E.sol, 's', makIn)}</div><em>👥 백성</em><div>${dots(E.folk, 'f')}</div></div><small>🛡 군사 ${E.sol}/50 · 👥 백성 ${E.folk}/50 · ${mk} <span class="note">(놀이 숫자 — 군사들과 백성의 마음으로 센다)</span></small></div>
    ${fv(1, '👣', '내가 걸어온 길', `<ol class="rd">${road.map((r) => `<li><em>${r[0]}</em>${r[1]}</li>`).join('')}</ol><details class="why"><summary>✍ 내 ${Tg.early ? '열흘' : '마흔이레'} 일기 — ${lines.length}줄 펼쳐 보기</summary><ol class="tl">${lines.map((d) => `<li>${d}</li>`).join('')}</ol></details>`)}
    ${fv(2, '🛤', '가 보지 않은 길', `<div class="pass">${notGone(W)}</div>`)}
    ${fv(3, '📖', '진짜 역사는', `<div class="hist">청은 조선에 임금과 신하의 관계를 요구했고, 조선이 거부하자 쳐들어왔다(병자호란). 인조는 남한산성으로 피했으나 곧 청군에 포위됐다. 성안의 신하들은 <b>끝까지 싸우자는 쪽</b>(김상헌 등)과 <b>항복하고 전쟁을 끝내자는 쪽</b>(최명길 등)으로 나뉘었다. 추위와 배고픔으로 전쟁 상황이 더욱 어려워지자 결국 인조는 청에 항복했다. 청과 조선은 임금과 신하의 관계를 맺었고, <b>왕자를 비롯한 많은 백성이 청에 인질과 포로로 끌려갔다.</b> 싸우자던 김상헌도, 화친하자던 최명길도 나라를 걱정한 사람이었다.<br><small>사회 5-2 지도서 198쪽. 「마흔이레」라는 날수 · 성문을 나선 날의 모습 · 왕자의 옷 보따리 · 막동이 · 모든 숫자는 놀이로 꾸민 것이다(지도서에서 찾지 못했다).${Tg.early ? ' 「너무 이른 문」은 실제로 없었던 일이다 — 빨리 항복하는 것이 정답이 아니라는 것을 보여 주려고 넣었다.' : ''}</small></div>`)}
    ${fv(4, '🤔', '너라면?', `<div class="you"><p class="big">${big}</p><div class="vs"><span>⚔ 「싸우자」 쪽을 고른 날 <b>${vc.f}</b></span><span>🕊 「화친하자」 쪽을 고른 날 <b>${vc.p}</b></span></div>
      <p>반 친구들은? 손을 들어 세어 보자 — 싸우자 <input type="number" min="0" max="60" id="cf"> 명 · 화친하자 <input type="number" min="0" max="60" id="cp"> 명</p>
      <p>김상헌 「죽더라도 떳떳하게 싸워야 합니다」 · 최명길 「백성이 살아야 나라도 있습니다」 — 너는 어느 신하의 말을 따르겠는가? 까닭도 한 줄.</p></div>`)}
    ${fv(5, '🔓', '다음에 열린 것', nextKing(seen))}
    ${LINKS}
    <div class="row"><button id="go">처음 화면으로</button><button id="re" class="sec">처음부터 다시</button></div>`;
  const o = $('ov'); o.firstElementChild.innerHTML = html; o.style.display = 'flex'; o.scrollTop = 0; o.firstElementChild.scrollTop = 0; trail(o.firstElementChild, '임금 판'); S.mode = 'end';
  clearSave();
  $('go').onclick = () => { o.style.display = 'none'; showTitle(); };
  $('re').onclick = () => { resumeAudio(); o.style.display = 'none'; S.v = clone(V0); S.tags = {}; startChapter(0); };
}

/* 세 줄 그림(설계 C-8): 같은 마흔이레를 임금 · 병사 · 백성 세 줄로. 임금이 고른 날 아래에 병사와 백성에게 무슨 일이 있었는지가 선으로 이어진다 */
function showThree(kg, sg, fg) {
  if (!kg || !sg || !fg) return;
  const KD = (kg.tags && kg.tags.diary) || {}, SK = (sg.tags && sg.tags.kline) || {}, FK = (fg.tags && fg.tags.kline) || {};
  const cut = (t, n = 46) => { if (!t) return ''; const i = t.indexOf('— '); let u = i >= 0 ? t.slice(i + 2) : t; return u.length > n ? u.slice(0, n - 1) + '…' : u; };
  const cols = KCHS.map((c) => { const sid = SCHS.find((x) => x.day === c.day), fid = FCHS.find((x) => x.day === c.day), sk = sid && SK[sid.id], fk = fid && FK[fid.id];
    return { day: c.day, title: c.title, king: (sk && sk[0]) || (fk && fk[0]) || cut(diaryOf(kg.tags || {}, c.id)), sol: sk ? sk[1] : '', folk: fk ? fk[1] : '', st: sid ? sid.title : '', ft: fid ? fid.title : '' }; });
  const NW = (n) => ['아무도 없이', '하나가', '둘이', '셋이 다'][Math.max(0, Math.min(3, n | 0))], strip = (t) => (t || '').replace(/^(임금|나)\s*:\s*/, '');
  cols.forEach((c) => { c.king = strip(c.king); c.sol = strip(c.sol); c.folk = strip(c.folk); });
  const cell = (t, cls, sub) => t ? `<div class="c ${cls}">${sub ? `<em>${sub}</em>` : ''}${t}</div>` : `<div class="c none"></div>`;
  const html = `<div class="kick">세 자리를 다 했다 · 같은 마흔이레</div><h1>세 줄 그림</h1>
    <p class="lead2">맨 위가 임금이 고른 것, 그 아래가 같은 날 막동이와 분이가 겪은 것이다. 선으로 이어진 칸을 하나 골라 이야기해 보자.</p>
    <div class="three"><div class="rowh"><i></i><b>👑 임금</b><b>🛡 막동이</b><b>👥 분이</b></div><div class="grid">${cols.map((c) => `<div class="col${c.sol || c.folk ? ' link' : ''}"><div class="d">${dayName(c.day)}<small>${c.title}</small></div>${cell(c.king, 'k')}${cell(c.sol, 's', c.st)}${cell(c.folk, 'f', c.ft)}</div>`).join('')}</div></div>
    <div class="pass"><b>세 자리의 끝</b><span>👑 임금 — 「${(ENDS[kg.end] || ENDS.forty7).name}」 · 함께 나선 사람 ${(kg.sol || 0) + (kg.folk || 0)}명</span><span>🛡 막동이 — ${(sg.tags || {}).meFled ? '성 밖에서 성문을 보았다' : '동무 셋 가운데 ' + NW(sg.n) + ' 곁에'}</span><span>👥 분이 — 식구 셋 가운데 ${NW(fg.n)} 곁에</span></div>
    <div class="you"><b>너라면?</b> 임금이 고른 날 하나를 골라, 그날 막동이와 분이에게 무슨 일이 있었는지 말해 보자. 임금은 그 일을 알았을까? 알았다면 다르게 골랐을까?</div>
    <div class="hist"><small>세 줄의 일은 놀이에서 내가 한 판들(임금 · 병사 · 백성)로 짜였다. 막동이 · 분이 · 동무 · 식구와 날마다의 일은 꾸민 것이다. 역사 — 청과 조선은 임금과 신하의 관계를 맺었고, 왕자를 비롯한 많은 백성이 청에 인질과 포로로 끌려갔다(사회 5-2 지도서 198쪽).</small></div>
    <div class="row"><button id="go">처음 화면으로</button><button id="pr" class="sec">🖨 인쇄</button></div>`;
  $('title').classList.remove('on'); const o = $('ov'); o.firstElementChild.innerHTML = html; o.firstElementChild.classList.add('wide'); o.style.display = 'flex'; o.scrollTop = 0; S.mode = 'end';
  $('go').onclick = () => { o.style.display = 'none'; o.firstElementChild.classList.remove('wide'); showTitle(); };
  $('pr').onclick = () => window.print();
}

/* ───── 한 걸음 ───── */
function blocked(nx, nz) {
  if (CH && CH.block && CH.block(nx, nz)) return '여기는 지나갈 수 없다';
  const wd = wallD(nx, nz); if (Math.abs(wd) < 2.1) { const g = gateAt(nx, nz); if (!g) return '성벽이다 — 문으로'; const [th] = polar(nx, nz), lat = Math.abs(angD(th, g.ang)) * R(g.ang); if (lat > 1.6) return '성문 기둥이다'; if (!S.gates[g.k]) return `${g.name}이 닫혀 있다`; }
  for (const o of OBST) if (dist(nx, nz, o[0], o[1]) < o[2]) return 'obst';
  return null; }
function update(dt) {
  S.t += dt; sayTick(dt); tickChoice(dt); dgTick(dt); tenseTick(dt); snow.update(dt, cam, S.t); for (const f of fires) f.update(dt, S.t);
  if (cmdT > 0) { cmdT -= dt; if (cmdT <= 0) $('cmd').style.opacity = 0; }
  if (cardT > 0) { cardT -= dt; if (cardT <= 0) $('card').classList.remove('on'); }
  if (popT > 0) { popT -= dt; if (popT <= 0) $('pop').style.opacity = 0; }
  if (S.mode !== 'play') { place(dt); return; }
  S.cht += dt;
  if (!S.scoping && !S.frozen && !choiceFns) {
    let { ix, iz } = ctl.read(dt); const il = Math.hypot(ix, iz); S.moving = il > 0.15; S.running = S.moving && ctl.running();
    if (S.moving) { ix /= Math.max(1, il); iz /= Math.max(1, il);
      const sp = (S.running ? 7.6 : 4.6) * (CH && CH.speedK ? CH.speedK() : 1);
      const nx = clamp(S.px + ix * sp * dt, -120, MAP_W + 120), nz = clamp(S.pz + iz * sp * dt, -120, MAP_H + 120), h0 = gy(S.px, S.pz), h1 = gy(nx, nz), stepL = Math.hypot(nx - S.px, nz - S.pz) || 1e-3, grade = (h1 - h0) / stepL;
      const why = blocked(nx, nz) || (grade > 1.7 ? '너무 가파르다 — 돌아서 오르자' : null);
      if (!why) { const slow = grade > 0 ? 1 / (1 + grade * 1.2) : 1; S.px = lerp(S.px, nx, slow); S.pz = lerp(S.pz, nz, slow); }
      else { /* 벽을 따라 미끄러지기 */ if (!blocked(nx, S.pz)) S.px = nx; else if (!blocked(S.px, nz)) S.pz = nz; else if (why !== 'obst') say(why, 'blk', 1.8); }
      S.pdir2 = Math.atan2(ix, iz); S.stepT -= dt * (S.running ? 2 : 1); if (S.stepT <= 0) { S.stepT = 0.42; SFX.crunch(); } }
  } else S.moving = S.running = false;
  if (timers.length) { const due = timers.filter((q) => S.cht >= q.t); if (due.length) { timers = timers.filter((q) => S.cht < q.t); for (const q of due) q.fn(); } }
  if (CH) CH.update(dt);
  if (S.mode !== 'play') { place(dt); return; }
  const j = !S.scoping && !choiceFns && CH && CH.job ? CH.job() : null;
  if (j && j.key === S.workKey && !S.moving) S.workT += dt; else { S.workT = j && !S.moving ? dt : 0; S.workKey = j ? j.key : ''; }
  S.jobLabel = j ? (S.moving ? j.label + ' — 가만히 서기' : j.label) : '';
  overBar($('work'), cam, S.px, gy(S.px, S.pz) + 2.8, S.pz, j && S.workT > 0.05 ? S.workT / j.need : null);
  if (j && S.workT >= j.need) { S.workT = 0; S.workKey = ''; j.fn(); refreshTasks(); }
  clockTick(dt);
  S.beatT -= dt; const ten = clamp(S.tension, 0, 1); if (ten > 0.15 && S.beatT <= 0 && heat < 0.05) { S.beatT = lerp(1.1, 0.42, ten); SFX.drum(0.05 + ten * 0.2); }
  /* 가장자리 물들기: 빨간 번쩍임 대신 어두운 호박빛(채우기 3) — 장면의 긴장 · 마감 셋째 토막 가운데 큰 쪽 */
  const vg = Math.max(ten * 0.85, heat); $('vig').style.boxShadow = vg > 0.01 ? `inset 0 0 ${110 + vg * 130}px ${24 + vg * 52}px rgba(46,22,8,${(vg * 0.5).toFixed(3)})` : 'none';
  /* 가만히 오래 있으면 곁의 사람이 돕는다(첫째: 한마디, 둘째: 대신 한다 — 값은 덜 좋게) */
  if (!S.moving && !choiceFns && !S.frozen && !S.scoping && !(j && S.workT > 0) && !document.body.classList.contains('cine')) S.idleT = (S.idleT || 0) + dt; else S.idleT = 0;
  if (CH && CH.assist && S.idleT > 30 && !S.hinted) { S.hinted = true; CH.assist(1); }
  if (CH && CH.assist && S.idleT > 55) { S.idleT = 0; S.hinted = false; CH.assist(2); refreshTasks(); }
  if (Math.floor(S.cht * 4) !== Math.floor((S.cht - dt) * 4)) { refreshTasks(); dgPlaces(); }
  place(dt);
}
function place(dt) {
  const py = gy(S.px, S.pz);
  me.position.set(S.px, py, S.pz); me.rotation.y = S.scoping ? S.scopeYaw : S.pdir2 || 0; ppl.walkAnim(me, S.t * (S.running ? 15 : 9), S.moving);
  me.visible = !S.scoping && S.mode !== 'title' && !(CH && CH.hideMe);
  meRing.position.set(S.px, py + 0.15, S.pz); meRing.visible = S.mode === 'play' && S.view !== 3 && me.visible;
  ppl.update(dt, S.t, S.px, S.pz);
  ti = 0; const play = S.mode === 'play';
  if (play && CH && CH.tags && !S.scoping) CH.tags(put);
  if (play && S.view === 3) put(S.px, py + 4, S.pz, '📍 나');
  if (play && S.scoping) scopeUpdate(dt || 0);
  for (let i = ti; i < tags.length; i++) tags[i].style.display = 'none';
  ppl.drawTalk(cam, dt || 0.016, play && !S.scoping, S.px, S.pz);
  for (const k in pads) if (pads[k].m.visible) pads[k].m.material.opacity = 0.6 + 0.3 * Math.sin(S.t * 4);
  $('jobl').textContent = play ? S.jobLabel : ''; $('jobl').style.display = play && S.jobLabel ? 'block' : 'none';
  const fp = S.mode === 'title' ? [C[0], C[1]] : [S.px, S.pz], fxp = Math.round(fp[0] / 6) * 6, fzp = Math.round(fp[1] / 6) * 6, fy = Hq(fxp, fzp); sun.position.set(fxp - 50, fy + 80, fzp + 40); sun.target.position.set(fxp, fy, fzp);
  sky.update(cam, dt || 0); if (Math.floor(S.t * 4) !== Math.floor((S.t - (dt || 0.016)) * 4) || !dt) forest.lod(fp[0], fp[1], S.scoping ? 2.6 : S.mode === 'title' ? 2.2 : 1);
  if (play && CH) { const len = CH.len || 1, k = clamp(1 - S.cht / len, 0, 1); $('time').querySelector('i').style.width = (CH.timeK ? CH.timeK() : k) * 100 + '%'; }
}

/* ───── 첫 화면: 큰 날 열넷 · 자리 셋 · 이어서 하기 ───── */
function showTitle() {
  S.mode = 'title'; S.kcmd = ''; tenseReset(); if (CH && CH.dispose) CH.dispose(); CH = null; ppl.clear(); clearPads(); for (const f of fires) f.dispose(); fires.length = 0; fort.unruin();
  setLight({ ...DAY, sun: [0xffd9b0, 2.0], sky: [0x7e9cc0, 0xf0e2d0, 0xffd8a0, [-0.7, 0.18, 0.2], 0.7], fog: [0xe4dcd2, 160, 700], snow: [0.35, 0.5] }); snow.place(cam);
  if (BASE) for (const o of [...scene.children]) if (!BASE.has(o)) scene.remove(o);
  setGates({ S: false, E: false, N: false, W: false });
  document.body.classList.add('titling'); $('ov').style.display = 'none';
  const kg = king(), sg = doneOf(SOLDIER_KEY), fg = doneOf(FOLK_KEY), TEST = Q.get('role');
  const openOf = (k) => k === 'king' || TEST === k || (k === 'soldier' && kg && kg.done) || (k === 'folk' && sg) || TEST === 'all';
  if (!openOf(ROLE)) setRole('king'); if (TEST && openOf(TEST) && S.pickedRole == null) setRole(TEST);
  const d = readSave();
  const where = d ? `📍 지금 — ${dayName(CHS[d.ci].day)} 「${CHS[d.ci].title}」 앞 · 쌀 앞으로 ${Math.round(d.val.rice)}날` : kg && kg.done ? `📍 임금 판을 마쳤다 — 「${(ENDS[kg.end] || ENDS.forty7).name}」 ${kg.star ? '★'.repeat(kg.star) : '(꾸민 끝)'} · 함께 나선 사람 ${(kg.sol || 0) + (kg.folk || 0)}명 · ${sg ? (fg ? '세 자리를 다 했다' : '백성 판(분이)이 열렸다') : '병사 판(막동이)이 열렸다 — 아래 「병사」를 누른다'}` : kg ? `📍 ${kg.upto >= 29 ? '스무아흐레째까지' : '첫 사흘을'} 마쳤다 — 처음부터 다시 하면 마흔이레째 「성문을 나서다」까지 이어진다` : '📍 처음 — 「한양을 떠나는 밤」부터';
  const el = $('title');
  el.innerHTML = `<div class="tbox"><div class="kick">시간 탐험대 · 조선 · 병자호란</div><h1>남한산성<span>마흔이레</span></h1>
    <p class="lead">청나라 군대가 쳐들어와 임금과 군사와 백성이 남한산성에 갇혔다. 밖은 눈보라와 적이다.<br><b>이 판은 싸워서 이길 수 없다.</b> 이기는 것은 — 성문을 나서는 날, <b>얼마나 많은 사람이 함께 나서느냐</b>다.</p>
    <p class="where">${where}</p>
    <div class="sh">${ROLE === 'king' ? `큰 날 열넷 — 지금 열린 날은 ${BIG.filter((b) => b.open).length}` : ROLE === 'soldier' ? '막동이의 날 여섯 — 임금이 고른 날 아래에서' : '분이의 날 여섯 — 임금이 고른 날 아래에서'}</div><div class="days">${(ROLE === 'king' ? BIG : CHS.map((c) => ({ d: c.day, name: c.title, open: true }))).map((b) => `<div class="dy ${b.open ? 'open' : 'off'}${d && CHS[d.ci].day === b.d ? ' now' : ''}"><em>${b.d ? b.d + '일' : '앞'}</em><b>${b.name}</b></div>`).join('')}</div>
    <div class="sh">누구로 할까 — 자리 셋 · 내가 내린 명령을 내가 겪는다</div><div class="roles">${ROLES.map((r) => `<div class="role ${openOf(r.k) ? 'open' : 'off'}${ROLE === r.k ? ' sel' : ''}" data-k="${r.k}"><b>${r.name}${r.first ? ' · 첫 판' : ''}${(r.k === 'king' ? kg && kg.done : r.k === 'soldier' ? sg : fg) ? ' ✔' : ''}</b><small>${r.who}</small><span>할 수 있는 일 — ${r.can}</span><span>못 하는 일 — ${r.cant}</span>${openOf(r.k) ? '' : `<i>🔒 ${r.why}</i>`}</div>`).join('')}</div>
    ${ROLE !== 'king' ? `<div class="base"><b>임금의 명령은</b><label><input type="radio" name="base" value="mine" ${kg && kg.done ? 'checked' : 'disabled'}> 내가 한 임금 판대로${kg && kg.done ? ` (「${(ENDS[kg.end] || ENDS.forty7).name}」)` : ''}</label><label><input type="radio" name="base" value="hist" ${kg && kg.done ? '' : 'checked'}> 역사대로</label></div>` : ''}
    ${kg && kg.done && sg && fg ? '<button id="three" class="three">🖼 세 줄 그림 — 같은 마흔이레, 세 자리</button>' : ''}
    <p class="keys">${ctl.isTouch ? '왼쪽 동그라미로 걷기 · 뛰기 · 보기(꾹)' : '방향키 걷기 · Shift 뛰기 · <b>Space 꾹</b> 멀리 보기 · V 시점 · Q/E 돌려 보기 · 숫자 1~3 카드 고르기'}<br>노란 고리 안에 <b>가만히 서면</b> 그 일을 한다 · 날이 끝날 때마다 저장(로그인한 자리)</p>
    <div class="tbtn">${d ? `<button id="cont">이어서 하기 — ${dayName(CHS[d.ci].day)} ${CHS[d.ci].title}</button>` : ''}<button id="go" class="${d ? 'sec' : ''}">${d ? '처음부터' : `「${CHS[0].title}」 시작${ROLE === 'king' ? '' : ROLE === 'soldier' ? ' — 막동이' : ' — 분이'}`}</button></div>
    <label class="gentle"><input type="checkbox" id="gentle"${gentle() ? ' checked' : ''}> 낮은 학년 — 막동이를 잃는 길 대신 「크게 다쳤다」로</label>
    <p class="foot">설계: 시간 탐험대 큰 판 셋 v1 ④ · 교과서에 나오는 역사(5학년 2학기 사회)를 바탕으로, 사람과 숫자는 놀이로 꾸몄다.</p></div>`;
  el.classList.add('on');
  const begin = (i) => { resumeAudio(); el.classList.remove('on'); const id = CHS[i].id; if (ROLE === 'king') { S.v = { ...clone(V0), ...clone(PRESET[id] || {}) }; S.tags = clone(PRESET_T[id] || {}); } else { const b = document.querySelector('input[name=base]:checked'); roleStart(ROLE, id, b && b.value === 'mine' && kg ? kg.tags : null); } startChapter(i); };
  for (const rc of el.querySelectorAll('.role.open')) rc.onclick = () => { if (rc.dataset.k === ROLE) return; S.pickedRole = rc.dataset.k; setRole(rc.dataset.k); showTitle(); };
  const th = $('three'); if (th) th.onclick = () => showThree(kg, sg, fg);
  $('go').onclick = () => begin(Q.get('ch') ? IDX(Q.get('ch')) : 0);
  $('gentle').onchange = (e) => { try { localStorage.setItem(GENTLE_KEY, e.target.checked ? '1' : '0'); } catch (er) { /* 그대로 */ } };
  const cb = $('cont'); if (cb) cb.onclick = () => { resumeAudio(); el.classList.remove('on'); S.v = clone(d.val); S.tags = clone(d.tags || {}); startChapter(d.ci, true); };
}
canvas.addEventListener('pointerdown', () => { if (cardT > 0) cardT = 0.01; });
hud(); showTitle();

/* ───── 돌림 ───── */
let last = performance.now();
function frame(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; step(dt); requestAnimationFrame(frame); }
function step(dt) { update(dt); view(dt); mis.update(dt, S.mode === 'play' && !S.scoping && !choiceFns); misHead(); drawTodo(); if (Math.floor(S.t * 10) !== Math.floor((S.t - dt) * 10) && S.mode === 'play') drawMini(); renderer.render(scene, cam); }
requestAnimationFrame(frame);

/* ───── 자동 판 고리: window.__scene ───── */
window.__scene = { S, ctl, cam, scene, ppl, pads, forest, fort, snow, get CHS() { return CHS; }, get ROLE() { return ROLE; }, role: (r) => setRole(r), roleStart, info: () => { renderer.render(scene, cam); const r = renderer.info.render; return { calls: r.calls, tris: r.triangles }; }, get CH() { return CH; }, get cur() { return curTask; }, get TL() { return TL; }, get targets() { return targets; }, get LAST() { return LAST; }, get choosing() { return !!choiceFns; }, get clocks() { return clocks.map((d) => ({ id: d.id, k: d.k, miss: VV(d.miss) })); }, get CK() { return CK && { id: CK.id, k: CK.k, miss: VV(CK.miss) }; }, get REV() { return REV; }, campStrip, nextLine,
  go(ci = 0, v, tg) { if (typeof ci === 'string') { setRole(roleOf(ci)); ci = IDX(ci); } $('title').classList.remove('on'); $('ov').style.display = 'none'; const id = CHS[ci].id; if (ROLE === 'king') { S.v = { ...clone(V0), ...clone(PRESET[id] || {}), ...(v ? clone(v) : {}) }; S.tags = { ...clone(PRESET_T[id] || {}), ...(tg ? clone(tg) : {}) }; } else { roleStart(ROLE, id, null); if (v) Object.assign(S.v, clone(v)); if (tg) Object.assign(S.tags, clone(tg)); } startChapter(ci); cardT = 0.01; },
  step(sec, dt = 1 / 30) { for (let i = 0; i < sec / dt; i++) { update(dt); view(dt); mis.update(dt, S.mode === 'play'); } },
  frame(n = 1) { for (let i = 0; i < n; i++) step(1 / 30); }, settle() { for (let i = 0; i < 60; i++) view(1 / 30); },
  early(day = 9) { S.tags.early = day; startChapter(IDX('d47')); cardT = 0.01; }, ending: () => endingOf(), final: () => showFinalEnd(),
  three: () => showThree(king(), doneOf(SOLDIER_KEY), doneOf(FOLK_KEY)), roleEnd: () => showRoleEnd(), meet: (id) => dg(id),
  next() { const b = document.querySelector('#ov #go'); if (b && $('ov').style.display !== 'none') b.click(); },
  ration(i = 1) { if ($('ov').style.display === 'none') return false; const b = document.querySelectorAll('#ov .ration button')[i] || document.querySelector('#ov #nx'); if (b) { b.click(); return true; } return false; },
  key(code, down) { ctl.keys[code] = down; }, scope: setScope, pick, refreshTasks, readSave, clearSave, H: Hq, gy, showTitle, blocked, val, hud,
  view(n) { S.view = n; } };
