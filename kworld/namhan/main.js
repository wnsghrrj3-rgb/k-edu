/* 남한산성 — 마흔이레 · 판 엔진(2026-12-08, 설계 「큰판셋 v1」 ④ C판 · C-10 차례 1 = 성 지도와 하루의 틀 + 큰 날 1 · 3 · 5)
   독립군의 1920년 main.js 의 장 엔진(꼬리표 · 길잡이 · 고르기 카드 · 땅 고리 · 서서 하기 · 살피기 · 장 넘기기 · 저장)을 옮기고,
   값 일곱(날 · 쌀 · 땔감 · 군사들 네 쪽 · 포위 다섯 칸 · 두 목소리 저울 · 백성) · 성벽과 네 문 · 눈 · 큰 날 사이 「며칠이 흘렀다」 배급 고르기를 더했다.
   날마다 다른 것은 d01.js … 에. 날은 ctx 를 받아 { start, update, tasks, job, tags, cine, eye, mini, dispose } 를 돌려준다.
   기준: 이 판은 싸워서 이길 수 없다. 싸움은 멀리서, 다치는 장면 없이. 한 줄 가운데 슬래시 두 개 주석 금지(블록 주석만). */
import * as THREE from 'three';
import { $, clamp, lerp, dist, stage, sunLight, sayLine, controls, overBar, missions, loadArt, ART, art, artOwn, artInst, tone, noise, resumeAudio, remember } from '../scene/kit.js';
import { MAP_W, MAP_H, C, R, GATES, SIDES, PLACES, FIRES, CAMPS, ROAD, HOUSES, TENTS, WALL_H, Hq, losClear, slopeAt, polar, ringAt, angD, wallD, gateAt, sideOf, buildTerrain, farRing, plantForest, shadeFloor, mapImage, groundRing } from './map.js';
import { dressFort, ryOut } from './dress.js?v=9';
import { makePeople, avg, CAST } from './people.js?v=9';
import { SCHS, FCHS, FRIENDS, FAMILY, SV0, FV0, KING_HIST, WORLD, SOLDIER_KEY, FOLK_KEY } from './roles.js';
import { makeSnow, makeFire, glow, path, torchField } from './fx.js';
import { BIG, ROLES, CHS as KCHS, VALS, SIEGE, V0, PRESET, PRESET_T, SAVE_KEY, KING_KEY, GENTLE_KEY, RATION, dayName } from './days.js';
import d00 from './d00.js?v=9';
import d01 from './d01.js?v=9';
import d03 from './d03.js';
import d05 from './d05.js';
import d09 from './d09.js?v=9';
import d15 from './d15.js';
import d19 from './d19.js?v=9';
import d25 from './d25.js';
import d29 from './d29.js';
import d35 from './d35.js';
import d38 from './d38.js?v=9';
import d42 from './d42.js?v=9';
import d45 from './d45.js?v=9';
import d47 from './d47.js?v=9';
import s03 from './s03.js?v=9';
import s05 from './s05.js?v=9';
import s09 from './s09.js';
import s35 from './s35.js';
import s38 from './s38.js?v=9';
import s47 from './s47.js';
import f03 from './f03.js?v=9';
import f05 from './f05.js?v=9';
import f19 from './f19.js?v=9';
import f35 from './f35.js?v=9';
import f42 from './f42.js';
import f47 from './f47.js';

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
const ppl = makePeople(scene, { mute: MUTE, getS: () => S });
let me = ppl.mk({ shirt: 0xb8302a, pants: 0x8a2a24, hat: 'iksun', robe: 'king' });
const meRing = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.8, 28), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.75, depthWrite: false })); meRing.rotation.x = -Math.PI / 2; scene.add(meRing);

/* ───── 소리 ───── */
const T = (...a) => { if (!MUTE) tone(...a); }, N = (...a) => { if (!MUTE) noise(...a); };
const SFX = {
  drum: (v = 0.35) => { T(90, 50, 0.32, 'sine', v); N(0.08, v * 0.4, 200); }, gong: () => { T(180, 140, 2.2, 'sine', 0.2); T(362, 300, 1.6, 'sine', 0.07); },
  horn: () => { T(220, 230, 1.2, 'sawtooth', 0.05); T(330, 330, 1.0, 'triangle', 0.05, 0.2); }, thunk: () => { N(0.06, 0.35, 380); T(140, 70, 0.2, 'square', 0.12); },
  door: () => { N(0.9, 0.22, 120); T(70, 50, 1.0, 'sawtooth', 0.06); }, hoof: () => { for (let i = 0; i < 6; i++) N(0.05, 0.12, 260, i * 0.13); }, wind: () => N(2.2, 0.06, 500),
  step: () => N(0.05, 0.035, 900), crunch: () => N(0.07, 0.05, 1400), knock: () => { N(0.05, 0.2, 500); N(0.05, 0.2, 500, 0.18); },
  wood: () => { N(0.08, 0.2, 700); N(0.06, 0.16, 500, 0.1); }, fire: () => { N(0.4, 0.12, 1800); T(220, 440, 0.2, 'triangle', 0.05); },
  good: () => { T(660, 660, 0.12, 'triangle', 0.12); T(880, 880, 0.12, 'triangle', 0.12, 0.11); T(1320, 1320, 0.22, 'triangle', 0.1, 0.22); },
  bad: () => { T(300, 180, 0.4, 'square', 0.08); }, page: () => T(440, 660, 0.1, 'triangle', 0.1), tick: () => T(980, 980, 0.05, 'square', 0.05) };

/* ───── 상태 ───── */
const S = { mode: 'title', view: 0, yaw: 0, yawT: 0, zoom: 1, camYaw: 0, t: 0, px: C[0], pz: C[1], pdir: 0, moving: false, running: false, said: {}, sayT: 0,
  scoping: false, scopeYaw: 0, scopePitch: 0, v: clone(V0), tags: {}, ci: 0, cht: 0, workT: 0, workKey: '', jobLabel: '', camLift: 0, chLog: [], stepT: 0, beatT: 0, tension: 0, gates: { S: false, E: false, N: false, W: false } };
const { say: say0, tick: sayTick } = sayLine(S);
const TK = { Space: '보기(꾹)' };
function touchKeys(s) { if (!ctl.isTouch || typeof s !== 'string') return s; return s.replace(/<kbd>(Space)<\/kbd>/g, (m, k) => `<kbd>${TK[k]}</kbd>`).replace(/(^|[\s(])(Space)(?=$|[\s),!.]|\s?로)/g, (m, a, k) => a + '「' + TK[k] + '」'); }
const say = (t, ...r) => say0(touchKeys(t), ...r);
const ctl = controls(S, say);
let CH = null, TL = [], curTask = null, BASE = null, timers = [];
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
  const r = $('v_rice'); r.querySelector('b').textContent = `앞으로 ${Math.round(V.rice)}날`; r.querySelector('u').style.width = clamp(V.rice / 50, 0, 1) * 100 + '%'; r.classList.toggle('low', V.rice < 15);
  const w = $('v_wood'); w.querySelector('b').textContent = Math.round(V.wood); w.querySelector('u').style.width = clamp(V.wood, 0, 100) + '%'; w.classList.toggle('low', V.wood < 12);
  for (const e of $('v_mor').querySelectorAll('em')) { const m = V.mor[e.dataset.k]; e.querySelector('u').style.height = clamp(m, 4, 100) + '%'; e.classList.toggle('low', m < 40); }
  for (const e of $('v_siege').querySelectorAll('em')) e.classList.toggle('on', +e.dataset.i < Math.round(V.siege));
  $('v_voice').querySelector('u').style.left = (50 + V.voice / 2) + '%';
  const f = $('v_folk'); f.querySelector('b').textContent = Math.round(V.folk); f.querySelector('u').style.width = clamp(V.folk, 0, 100) + '%'; f.classList.toggle('low', V.folk < 35);
  fort.setFlags(V.mor); fort.setRice(V.rice); fort.setWood(V.wood); }

/* ───── 명령 · 날 첫 장면 ───── */
let cmdT = 0; function cmd(who, text, sec = 3.6) { const e = $('cmd'); e.innerHTML = `<small>${who}</small>${text}`; e.style.opacity = 1; cmdT = sec; SFX.drum(0.3); }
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
function choose(q, opts, sub = '', o = {}) { const e = $('choice'); e.innerHTML = `<div class="q">${q}${sub ? `<small>${sub}</small>` : ''}${o.timer ? `<span class="cd" id="cd">${o.timer}</span>` : ''}</div><div class="cc">` + opts.map((p, i) => `<button data-i="${i}" ${p.off ? 'disabled' : ''}><kbd>${i + 1}</kbd><span class="ic">${p.ic || '•'}</span><b>${p.t}</b>${p.s ? `<small>${p.s}</small>` : ''}${p.gain ? `<i class="g">＋ ${p.gain}</i>` : ''}${p.loss ? `<i class="l">－ ${p.loss}</i>` : ''}${p.off && p.why ? `<i class="w">${p.why}</i>` : ''}</button>`).join('') + '</div>';
  e.style.display = 'flex'; choiceFns = opts; document.body.classList.add('choosing'); $('cmd').style.opacity = 0; cmdT = 0;
  choiceTimer = o.timer ? { t: o.timer, fn: o.onTimeout, last: o.timer } : null;
  e.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); pick(+b.dataset.i); })); }
function pick(i) { if (!choiceFns || !choiceFns[i] || choiceFns[i].off) return; const f = choiceFns[i].fn; closeChoice(); SFX.page(); f(); }
function closeChoice() { document.body.classList.remove('choosing'); $('choice').style.display = 'none'; $('choice').innerHTML = ''; choiceFns = null; choiceTimer = null; }
function tickChoice(dt) { if (!choiceTimer) return; choiceTimer.t -= dt; const n = Math.ceil(choiceTimer.t); if (n !== choiceTimer.last) { choiceTimer.last = n; const e = $('cd'); if (e) { e.textContent = Math.max(0, n); e.classList.toggle('hot', n <= 5); } if (n <= 5 && n > 0) SFX.tick(); } if (choiceTimer.t <= 0) { const f = choiceTimer.fn; closeChoice(); if (f) f(); } }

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
  if (cn) { setFov(cn.fov || 42); setNear(0.5); camGoal.set(cn.pos[0], Math.max(cn.pos[1], Hq(cn.pos[0], cn.pos[2]) + 2), cn.pos[2]); cam.position.lerp(camGoal, cn.snap ? 1 : 0.05); cam.lookAt(cn.look[0], cn.look[1], cn.look[2]); return; }
  if (S.view === 3) { const Rg = (CH && CH.region) || [C[0] - 120, C[1] - 120, C[0] + 120, C[1] + 120], cx = (Rg[0] + Rg[2]) / 2, cz = (Rg[1] + Rg[3]) / 2, fov = 30, t = Math.tan(fov * Math.PI / 360), h = Math.max((Rg[3] - Rg[1]) / (2 * t), (Rg[2] - Rg[0]) / (2 * t * cam.aspect)) + 60; setFov(fov); camGoal.set(cx, h, cz + h * 0.12); cam.position.lerp(camGoal, 0.12); cam.lookAt(cx, 30, cz); return; }
  const d = S.yawT - S.yaw; S.yaw += d * 0.14; const a = S.yaw;
  let hh, bk, ahead, fov;
  if (S.view === 1) { hh = 8.5; bk = 11; ahead = 3; fov = 50; }
  else if (S.view === 2) { setFov(60); const fx2 = Math.sin(S.pdir2 || 0), fz = Math.cos(S.pdir2 || 0); camGoal.set(S.px - fx2 * 6.2, py + 3.4, S.pz - fz * 6.2); camGoal.y = Math.max(camGoal.y, Hq(camGoal.x, camGoal.z) + 1.5); cam.position.lerp(camGoal, 0.15); cam.lookAt(S.px + fx2 * 6, py + 1.4, S.pz + fz * 6); return; }
  else { hh = 17; bk = 21; ahead = 5; fov = 40; }
  hh *= S.zoom; bk *= S.zoom; setFov(fov);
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
  gentle: gentle(), ending: () => endingOf(), role: ROLE, K: S.tags.K || {}, FRIENDS, FAMILY, kingCmd: (t) => { S.kcmd = t; hud(); }, mini: () => drawMini(), refreshTasks: () => refreshTasks(), get CH() { return CH; }, addTarget: (g) => { targets.push(g); return g; }, later: (sec, fn) => { timers.push({ t: S.cht + sec, fn }); }, endChapter, choosing: () => !!choiceFns, setLight, setScope, mapImg: MIMG }; }
/* 빛: 날마다 시각 — { sun:[색,세기], hemi:[색,세기,땅색], fog:[색,가까이,멀리], sky:[위,아래,해,해방향,세기], clouds:[색,짙기], exp, snow:[세기,바람] } */
function setLight(o) { if (o.sun) { sun.color.set(o.sun[0]); sun.intensity = o.sun[1]; } if (o.hemi) { hemi.color.set(o.hemi[0]); hemi.intensity = o.hemi[1]; if (o.hemi[2] != null) hemi.groundColor.set(o.hemi[2]); } if (o.fog) { scene.fog.color.set(o.fog[0]); scene.fog.near = o.fog[1]; scene.fog.far = o.fog[2]; } if (o.sky) sky.paint(o.sky[0], o.sky[1], o.sky[2], o.sky[3] || [-0.5, 0.35, 0.4], o.sky[4] != null ? o.sky[4] : 0.45); if (o.clouds) sky.setClouds(o.clouds[0], o.clouds[1]); if (o.exp) renderer.toneMappingExposure = o.exp; if (o.snow) snow.set(o.snow[0], o.snow[1]); }
const DAY = { sun: [0xfff0dc, 2.1], hemi: [0xeef4ff, 1.35, 0x8a96a6], fog: [0xd6dee6, 120, 560], sky: [0x8aa4bc, 0xe6ebf0, 0xfff4e0], clouds: [0xffffff, 0.9], exp: 1.05, snow: [0.15, 0.4] };
function startChapter(i, fromSave) {
  clearTimeout(S.resT); $('ov').style.display = 'none';   /* 앞 날의 결과 판이 늦게 뜨지 않게 */
  timers = []; S.ci = i; S.cht = 0; S.said = {}; S.chLog = []; S.workT = 0; S.workKey = ''; S.camLift = 0; S.view = 0; S.zoom = 1; S.tension = 0; S.frozen = false; setScope(false); closeChoice();
  ppl.clear(); clearPads(); targets = []; S.mode = 'play'; if (CH && CH.dispose) CH.dispose(); for (const f of fires) f.dispose(); fires.length = 0;
  if (!BASE) BASE = new Set(scene.children); else for (const o of [...scene.children]) if (!BASE.has(o)) scene.remove(o);
  fort.unruin(); setGates({ S: false, E: false, N: false, W: false });
  $('cmd').style.opacity = 0; cmdT = 0; $('say').style.opacity = 0; S.sayT = 0; $('title').classList.remove('on'); $('title').innerHTML = ''; document.body.classList.remove('titling');
  setLight(DAY); const C0 = CHS[i]; S.v.day = C0.id === 'd47' && S.tags.early ? S.tags.early + 1 : C0.day;
  CH = MODS[C0.id](ctxFor()); CH.id = C0.id; S.idleT = 0; S.hinted = false; CH.start(fromSave);
  S.yaw = S.yawT = CH.yaw != null ? CH.yaw : 0; $('time').firstChild.textContent = CH.when + ' '; snow.place(cam);
  card(`${dayName(S.v.day)} · ${CH.title}`, CH.place + ' — ' + CH.when, 4.2, '병자호란 · 남한산성'); refreshTasks(); hud(); place(0);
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
  if (S.mode !== 'play') return; S.mode = 'result'; setScope(false); closeChoice(); LAST = res; cinemaOn(false);
  const next = S.ci + 1, more = next < CHS.length, C0 = CHS[S.ci];
  if (more) saveAt(S.ci, res.v0 || S.v, res.t0 || S.tags);   /* 결과에서 나가면 이 날 처음부터(배급을 고르면 다음 날로 저장) */
  const marks = res.marks ? `<div class="marks">${res.marks.map((m) => `<span class="${m.ok ? 'ok' : ''}">${m.ok ? '✔' : '✘'} ${m.t}</span>`).join('')}</div>` : '';
  const quotes = res.quotes && res.quotes.length ? `<div class="quotes"><b>🌙 그날 밤 — 누가 뭐라고 했나</b>${res.quotes.map((q) => `<p><em>${q[0]}</em>「${q[1]}」</p>`).join('')}</div>` : '';
  const passed = res.pass ? `<div class="pass"><b>뒤의 날로 넘어가는 것</b>${res.pass.map((p) => `<span>${p}</span>`).join('')}</div>` : '';
  const morning = res.morning ? `<div class="morning"><small>이튿날 아침 보고</small>${res.morning}</div>` : '';
  const gap = more && C0.day > 0 ? CHS[next].day - C0.day : 0;   /* 떠나는 밤 → 첫날 밤은 이어진 밤이라 배급이 없다 */
  const ration = ROLE === 'king' && more && gap > 0 ? `<div class="ration"><b>⏩ ${gap === 2 ? '이틀' : gap + '일'}이 흐른다 — ${CHS[next].day}일째 아침까지 배급을 어떻게 할까?</b><div class="rr">${RATION.map((r, i) => `<button data-i="${i}" class="${i === 1 ? 'mid' : ''}"><span>${r.ic}</span><b>${r.t}</b><small>${r.s}</small><i class="g">${r.gain ? '＋ ' + r.gain : ''}</i><i class="l">${r.loss ? '－ ' + r.loss : ''}</i><em>쌀 ${(r.per * gap).toFixed(1).replace('.0', '')}날 치</em></button>`).join('')}</div></div>` : '';
  const flow = ROLE !== 'king' && more && gap > 0 ? `<p class="night">⏩ ${gap === 2 ? '이틀' : gap + '일'}이 흐른다 — ${dayName(CHS[next].day)} 「${CHS[next].title}」까지. 배급은 임금이 정한다(${rationWord()}).</p>` : '';
  const html = `<div class="kick">${dayName(S.v.day)} · ${CH.title}</div><h1>${res.head}</h1>${marks}${ROLE === 'king' ? valRow(S.v, res.v0) : roleRow(S.v)}<ul class="why">${res.lines.map((l) => `<li>${l}</li>`).join('')}</ul>${quotes}${passed}${morning}${ration}${flow}${res.hist ? `<div class="hist">${res.hist}</div>` : ''}`;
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
  const W = [];
  if (Tg.early) W.push(['열흘 안에 성문을 열지 않았다면?', '추위와 배고픔을 함께 견디며 「한 번은 버텨 봤다」는 마음이 남았을지도 모른다. 그 대신 더 많은 사람이 지쳤을 것이다.']);
  if (Tg.d25 === 'kim') W.push(['스무닷새째에 최명길의 편지를 따랐다면?', '시간을 벌어 백성의 마음이 덜 꺾였을지도. 그러나 「싸우자」던 군사들은 고개를 떨궜을 것이다.']);
  else if (Tg.d25 === 'letter') W.push(['스무닷새째에 김상헌의 말을 따랐다면?', '네 쪽 성벽의 기운은 올랐겠지만, 청의 답장은 더 거칠었을지도 모른다.']);
  else if (Tg.d25) W.push(['스무닷새째에 누구 말이든 따랐다면?', '답하지 않은 밤 — 두 신하 모두 말이 줄었다.']);
  if (Tg.d35 === 'raid') W.push(['서른닷새째에 말을 잡았다면?', '쌀이 며칠 늘고 북문 밖에서 잃은 사람도 없었을 것이다. 다만 「한 번은 싸워 봐야 한다」던 장수들의 마음은 식었을지도.']);
  else if (Tg.d35) W.push(['서른닷새째에 성문을 열고 기습했다면?', '한 번은 이겨 보고 싶었던 마음 — 그러나 북문 밖은 함정이었다. 막동이가 돌아오지 못했을 수도 있다.']);
  if (Tg.d42 === 'hold') W.push(['마흔이틀째에 성문을 나서기로 했다면?', '대포 아래서 버틴 날들만큼 쌀과 사람을 아꼈을 것이다.']);
  else if (Tg.d42) W.push(['마흔이틀째에 그래도 버텼다면?', '대포는 날마다 성벽을 부쉈을 것이고, 쌀은 「앞으로 닷새」에서 바닥으로 갔을 것이다.']);
  if (!(Tg.carts || []).includes('wood')) W.push(['첫날 땔감 수레를 끌고 왔다면?', '닷새째 성벽의 밤에 불이 더 오래 탔을 것이다.']);
  return W.slice(0, 3); }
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
/* 병사 · 백성 판 끝: 동무 셋 · 식구가 곁에 몇이나 */
function showRoleEnd() {
  const Tg = S.tags, V = S.v, sol = ROLE === 'soldier', L = sol ? FRIENDS : FAMILY, away = Tg.away || {}, D = Tg.diary || {}, KL = Tg.kline || {};
  const here = L.filter((f) => !away[f.k]), n = here.length, star = n >= 3 ? 3 : n === 2 ? 2 : 1;
  const head = sol ? (Tg.meFled ? '성 밖에서 본 성문' : n === 3 ? '동무 셋이 다 곁에 있다' : n === 2 ? '동무 둘이 곁에 있다' : n === 1 ? '동무 하나가 곁에 있다' : '혼자 성문 앞에 섰다') : (n === 3 ? '우리 식구가 다 있다' : n === 2 ? '식구 하나가 곁에 없다' : '식구가 흩어졌다');
  const cards = L.map((f) => `<span class="${away[f.k] ? 'off' : 'on'}"><b>${away[f.k] ? '○' : '●'} ${f.name}</b> ${away[f.k] || (Tg.frLine || {})[f.k] || '곁에 있다'}</span>`).join('');
  const rows = CHS.map((c) => (KL[c.id] || D[c.id]) ? `<tr><td>${dayName(c.day)}</td><td>${KL[c.id] ? KL[c.id][0] : '—'}</td><td>${KL[c.id] ? KL[c.id][1] : D[c.id]}</td></tr>` : '').join('');
  const hist = sol ? '추위는 수그러들지 않고 군량은 하루하루 줄었으며, 포위를 뚫을 가능성도 점점 사라졌다. 성안의 장졸들은 지쳐 갔고, 1637년 1월 하순에는 행궁으로 몰려와 「싸우자고 한 신하들을 묶어 보내고 전쟁을 끝내자」고 하기도 했다(사회 5-2 지도서 참고 글).' : '청군에 포위된 성안에서는 식량과 무기가 모자라고 추운 날씨를 견디기 어려웠다. 결국 인조는 청에 항복했고, 왕자를 비롯한 많은 백성이 청에 인질과 포로로 끌려갔다(사회 5-2 지도서 198쪽).';
  const html = `<div class="kick">${sol ? '병사 판 · 막동이' : '백성 판 · 분이'} 끝 · ${'★'.repeat(star)}${'☆'.repeat(3 - star)}</div><h1>${head}</h1>
    <div class="pass fr"><b>${sol ? '👥 동무 셋 — 성문 앞에 누가 곁에 있나' : '🏠 식구 — 성문이 열리는 아침, 우리 식구가 다 있나'}</b>${cards}</div>
    ${rows ? `<div class="why"><b>📜 임금이 고른 것 → ${sol ? '막동이' : '분이'}가 겪은 것</b><table class="kl"><tr><th>날</th><th>임금</th><th>${sol ? '막동이' : '분이'}</th></tr>${rows}</table></div>` : ''}
    ${sol ? '' : '<p class="lead2">이 뒤로 많은 사람이 청나라로 끌려갔다.</p>'}
    <div class="hist"><b>진짜 역사는</b><br>${hist}<br><small>${sol ? '막동이와 동무 셋(강 포수 · 돌쇠 · 석이 형)' : '분이와 식구(어머니 · 순돌이 · 옆집 할머니)'}, 하루하루의 일과 숫자는 놀이로 꾸민 것이다. ${Tg.base === 'hist' ? '임금의 명령은 「역사대로」 길(놀이에서 짠 길)을 따랐다.' : '임금의 명령은 내가 한 임금 판을 따랐다.'}</small></div>
    <div class="you"><b>너라면?</b> ${sol ? '서른여드레째 밤, 돌쇠가 「같이 넘자」고 했다. 너라면 넘었을까, 남았을까? 까닭도 한 줄.' : '임금이 성을 돌아보던 날, 분이는 멀리서 임금을 보았다. 분이가 임금에게 한마디 할 수 있었다면 무엇이라고 했을까?'}</div>
    <p class="night">${sol ? '🔒 다음 — 백성 판(분이 · 민가 골목)이 열린다.' : '🖼 세 자리를 다 했다 — 첫 화면에서 「세 줄 그림」을 볼 수 있다.'}</p>
    <div class="row"><button id="go">처음 화면으로</button><button id="re" class="sec">이 자리 처음부터</button></div>`;
  const o = $('ov'); o.firstElementChild.innerHTML = html; o.style.display = 'flex'; o.scrollTop = 0; remember(o.firstElementChild); S.mode = 'end';
  try { localStorage.setItem(sol ? SOLDIER_KEY : FOLK_KEY, JSON.stringify({ v: 1, done: true, n, star, away, tags: Tg, at: Date.now() })); } catch (e) { /* 그대로 */ }
  clearSave();
  $('go').onclick = () => { o.style.display = 'none'; showTitle(); };
  $('re').onclick = () => { resumeAudio(); o.style.display = 'none'; roleStart(ROLE, CHS[0].id, Tg.base === 'mine' ? Tg.K : null); startChapter(0); };
}
function showFinalEnd() {
  const Tg = S.tags, V = S.v, E = endingOf(), W = whatIf(Tg), vc = Tg.vc || { f: 0, p: 0 };
  const makIn = E.mak !== 'lost', mk = { ok: '🧒 막동이가 곁에 서 있다', hurt: '🧒 막동이가 다리를 절며 곁에 서 있다', hurt2: '🧒 막동이는 크게 다쳐 동무들이 들것에 실어 데리고 나왔다', lost: '🧒 막동이는 북문 밖에서 돌아오지 못했다' }[E.mak] || '';
  const dots = (n, cls, mark) => Array.from({ length: 50 }, (_, i) => `<i class="${i < n ? cls : ''}${mark && i === 0 && i < n ? ' m' : ''}"></i>`).join('');
  const stars = E.star ? '★'.repeat(E.star) + '☆'.repeat(3 - E.star) : '별 없음 · 꾸민 끝';
  const lines = diaryLines(Tg);
  const html = `<div class="kick">임금 판 끝 · ${Tg.early ? dayName(Tg.early + 1) : '마흔이레째'} · ${stars}</div><h1>${E.name}</h1><p class="lead2">${E.line}</p>
    <div class="score"><b>👥 함께 성문을 나선 사람 — 백 명 가운데 ${E.sol + E.folk}명</b><div class="ppl"><em>🛡 군사</em><div>${dots(E.sol, 's', makIn)}</div><em>👥 백성</em><div>${dots(E.folk, 'f')}</div></div><small>🛡 군사 ${E.sol}/50 · 👥 백성 ${E.folk}/50 · ${mk}${E.mak === 'hurt2' ? '' : ''} <span class="note">(놀이 숫자 — 군사들과 백성의 마음으로 센다)</span></small></div>
    <div class="why"><b>✍ 내 ${Tg.early ? "열흘" : "마흔이레"} — ${lines.length}줄</b><ol class="tl">${lines.map((d) => `<li>${d}</li>`).join('')}</ol></div>
    ${W.length ? `<div class="pass"><b>🛤 가 보지 않은 길</b>${W.map((w) => `<span>${w[0]} <small>— ${w[1]}</small></span>`).join('')}</div>` : ''}
    <div class="hist"><b>진짜 역사는</b><br>청은 조선에 임금과 신하의 관계를 요구했고, 조선이 거부하자 쳐들어왔다(병자호란). 인조는 남한산성으로 피했으나 곧 청군에 포위됐다. 성안의 신하들은 <b>끝까지 싸우자는 쪽</b>(김상헌 등)과 <b>항복하고 전쟁을 끝내자는 쪽</b>(최명길 등)으로 나뉘었다. 추위와 배고픔으로 전쟁 상황이 더욱 어려워지자 결국 인조는 청에 항복했다. 청과 조선은 임금과 신하의 관계를 맺었고, <b>왕자를 비롯한 많은 백성이 청에 인질과 포로로 끌려갔다.</b> 싸우자던 김상헌도, 화친하자던 최명길도 나라를 걱정한 사람이었다.<br><small>사회 5-2 지도서 198쪽. 「마흔이레」라는 날수 · 성문을 나선 날의 모습 · 왕자의 옷 보따리 · 막동이 · 모든 숫자는 놀이로 꾸민 것이다(지도서에서 찾지 못했다).${Tg.early ? ' 「너무 이른 문」은 실제로 없었던 일이다 — 빨리 항복하는 것이 정답이 아니라는 것을 보여 주려고 넣었다.' : ''}</small></div>
    <div class="you"><b>너라면?</b><div class="vs"><span>⚔ 「싸우자」 쪽을 고른 날 <b>${vc.f}</b></span><span>🕊 「화친하자」 쪽을 고른 날 <b>${vc.p}</b></span></div>
      <p>반 친구들은? 손을 들어 세어 보자 — 싸우자 <input type="number" min="0" max="60" id="cf"> 명 · 화친하자 <input type="number" min="0" max="60" id="cp"> 명</p>
      <p>김상헌 「죽더라도 떳떳하게 싸워야 합니다」 · 최명길 「백성이 살아야 나라도 있습니다」 — 너는 어느 신하의 말을 따르겠는가? 까닭도 한 줄.</p></div>
    <p class="night">🔒 다음 — 병사 판(막동이 · 동쪽 성벽)이 열린다: 임금이 고른 대로 겪는다.</p>
    <div class="row"><button id="go">처음 화면으로</button><button id="re" class="sec">처음부터 다시</button></div>`;
  const o = $('ov'); o.firstElementChild.innerHTML = html; o.style.display = 'flex'; o.scrollTop = 0; remember(o.firstElementChild); S.mode = 'end';
  try { localStorage.setItem(KING_KEY, JSON.stringify({ v: 2, upto: 47, done: true, end: E.key, star: E.star, keep: E.keep, sol: E.sol, folk: E.folk, mak: E.mak, val: V, tags: Tg, at: Date.now() })); } catch (e) { /* 그대로 */ }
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
  S.t += dt; sayTick(dt); tickChoice(dt); snow.update(dt, cam, S.t); for (const f of fires) f.update(dt, S.t);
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
  S.beatT -= dt; const ten = clamp(S.tension, 0, 1); if (ten > 0.15 && S.beatT <= 0) { S.beatT = lerp(1.1, 0.42, ten); SFX.drum(0.05 + ten * 0.2); }
  $('vig').style.boxShadow = `inset 0 0 ${120 + ten * 120}px ${30 + ten * 60}px rgba(170,30,20,${ten * 0.34})`;
  /* 가만히 오래 있으면 곁의 사람이 돕는다(첫째: 한마디, 둘째: 대신 한다 — 값은 덜 좋게) */
  if (!S.moving && !choiceFns && !S.frozen && !S.scoping && !(j && S.workT > 0) && !document.body.classList.contains('cine')) S.idleT = (S.idleT || 0) + dt; else S.idleT = 0;
  if (CH && CH.assist && S.idleT > 30 && !S.hinted) { S.hinted = true; CH.assist(1); }
  if (CH && CH.assist && S.idleT > 55) { S.idleT = 0; S.hinted = false; CH.assist(2); refreshTasks(); }
  if (Math.floor(S.cht * 4) !== Math.floor((S.cht - dt) * 4)) refreshTasks();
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
  S.mode = 'title'; S.kcmd = ''; if (CH && CH.dispose) CH.dispose(); CH = null; ppl.clear(); clearPads(); for (const f of fires) f.dispose(); fires.length = 0; fort.unruin();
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
window.__scene = { S, ctl, cam, scene, ppl, pads, forest, fort, snow, get CHS() { return CHS; }, get ROLE() { return ROLE; }, role: (r) => setRole(r), roleStart, info: () => { renderer.render(scene, cam); const r = renderer.info.render; return { calls: r.calls, tris: r.triangles }; }, get CH() { return CH; }, get cur() { return curTask; }, get TL() { return TL; }, get targets() { return targets; }, get LAST() { return LAST; }, get choosing() { return !!choiceFns; },
  go(ci = 0, v, tg) { if (typeof ci === 'string') { setRole(roleOf(ci)); ci = IDX(ci); } $('title').classList.remove('on'); $('ov').style.display = 'none'; const id = CHS[ci].id; if (ROLE === 'king') { S.v = { ...clone(V0), ...clone(PRESET[id] || {}), ...(v ? clone(v) : {}) }; S.tags = { ...clone(PRESET_T[id] || {}), ...(tg ? clone(tg) : {}) }; } else { roleStart(ROLE, id, null); if (v) Object.assign(S.v, clone(v)); if (tg) Object.assign(S.tags, clone(tg)); } startChapter(ci); cardT = 0.01; },
  step(sec, dt = 1 / 30) { for (let i = 0; i < sec / dt; i++) { update(dt); view(dt); mis.update(dt, S.mode === 'play'); } },
  frame(n = 1) { for (let i = 0; i < n; i++) step(1 / 30); }, settle() { for (let i = 0; i < 60; i++) view(1 / 30); },
  early(day = 9) { S.tags.early = day; startChapter(IDX('d47')); cardT = 0.01; }, ending: () => endingOf(), final: () => showFinalEnd(),
  three: () => showThree(king(), doneOf(SOLDIER_KEY), doneOf(FOLK_KEY)), roleEnd: () => showRoleEnd(),
  next() { const b = document.querySelector('#ov #go'); if (b && $('ov').style.display !== 'none') b.click(); },
  ration(i = 1) { if ($('ov').style.display === 'none') return false; const b = document.querySelectorAll('#ov .ration button')[i] || document.querySelector('#ov #nx'); if (b) { b.click(); return true; } return false; },
  key(code, down) { ctl.keys[code] = down; }, scope: setScope, pick, refreshTasks, readSave, clearSave, H: Hq, gy, showTitle, blocked, val, hud,
  view(n) { S.view = n; } };
