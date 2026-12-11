// 어린이 차림이 함께 쓰는 것: 내가 정한 수치(TIMES · SIZE) · 화면 조각 · 짧은 소리 · 자료 읽기 · 날짜
// 내가 정한 시간 · 크기는 모두 여기 한 곳에 둔다(ms · px).
export const TIMES = {
  voiceWait: 1500,     // 음성 목록을 기다리는 시간. 지나도 비면 「음성 없음」
  rate: 0.85, rateEn: 0.8, pitch: 1.1, volume: 0.9,
  wait: 6,             // 가만히 있을 때 도움이 한 단계 오르는 시간(초) — 진행기 skin.wait
  adultHold: 800,      // 어른 단추를 꾹 누르는 시간
  idleHint: 12000,     // 내 마당 · 끝 화면에서 아무것도 안 하면 손 그림 · 집 단추가 튀기까지
  starGap: 520,        // 별이 하나씩 뜨는 사이
  pieceFly: 900,       // 조각이 날아가는 시간
  cardGap: 380,        // 카드가 한 장씩 책으로 들어가는 사이
  endTotal: 8000,      // 모으기의 차례 전체(이 안에 끝난다)
  flower: 2000,        // 꽃이 피는 장면
  hatch: 2600,         // 알이 깨어나는 장면
  walk: 1200,          // 섬 지도에서 단짝이 다음 자리로 걷는 시간
  quirkEvery: 5000,    // 단짝의 버릇(art.css 의 5초와 같다)
  sayGapPad: 200,      // 말과 말 사이 여유
};
export const SIZE = { tapMin: 72, gapMin: 16, dragMin: 96 };      // 1024×768 에서 누를 것의 한 변 · 사이 · 끌 것

export const $ = (s, r = document) => r.querySelector(s);
export const el = (tag, props = {}, kids = []) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (k === 'html') e.innerHTML = v; else if (k === 'cls') e.className = v; else if (k.startsWith('aria') || k === 'role' || k.startsWith('data-')) e.setAttribute(k.replace(/^aria([A-Z])/, (m, c) => 'aria-' + c.toLowerCase()), v); else e[k] = v; } for (const c of [].concat(kids)) if (c != null) e.append(c); return e; };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
// 누르면 바로(손을 뗄 때를 기다리지 않는다). 두 손가락이면 첫 손가락만
export function onTap(node, fn) {
  node.addEventListener('pointerdown', (e) => { if (e.isPrimary === false) return; if (e.button > 0) return; e.preventDefault(); fn(e); });
  node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); } });
  return node;
}
// 꾹 누르기(어른 단추). 짧게 누르면 까딱
export function onHold(node, ms, fn, onShort) {
  let t = 0, held = false;
  node.addEventListener('pointerdown', (e) => { if (e.isPrimary === false) return; e.preventDefault(); held = false; node.classList.add('holding'); t = setTimeout(() => { held = true; node.classList.remove('holding'); fn(); }, ms); });
  const up = () => { if (!node.classList.contains('holding')) return; clearTimeout(t); node.classList.remove('holding'); if (!held && onShort) onShort(); };
  for (const n of ['pointerup', 'pointerleave', 'pointercancel']) node.addEventListener(n, up);
  node.addEventListener('keydown', (e) => { if (e.key === 'Enter') fn(); });
  return node;
}
export function wiggle(node) { node.classList.remove('wig'); void node.offsetWidth; node.classList.add('wig'); }
export function bounce(node) { node.classList.remove('bnc'); void node.offsetWidth; node.classList.add('bnc'); }
// 길게 눌러도 차림표가 뜨지 않게
export function noMenus() { document.addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('dragstart', (e) => e.preventDefault()); }
// 세로로 든 기기: 「옆으로 돌려 줘」 그림 한 장
export function rotateGuard(svgText) {
  const r = el('div', { cls: 'k-rotate', ariaHidden: 'true', html: svgText }); document.body.append(r);
  const f = () => document.body.classList.toggle('portrait', innerHeight > innerWidth * 1.05); addEventListener('resize', f); f();
}

// ── 짧은 소리(소리 파일 없이 웹 오디오로 만든 음)
let ac = null, fxMuted = false;
export function setFxMuted(v) { fxMuted = !!v; }
export function audioUnlock() { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { /* 없음 */ } }
function tone(f, t0, dur, type = 'sine', vol = 0.16) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, ac.currentTime + t0); g.gain.setValueAtTime(0, ac.currentTime + t0); g.gain.linearRampToValueAtTime(vol, ac.currentTime + t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, ac.currentTime + t0 + dur); o.connect(g).connect(ac.destination); o.start(ac.currentTime + t0); o.stop(ac.currentTime + t0 + dur + 0.02); }
export function fx(name) {
  if (fxMuted) return; try { audioUnlock(); if (!ac) return; } catch (e) { return; }
  if (name === 'tap') tone(660, 0, 0.12, 'triangle', 0.12);
  else if (name === 'right') { tone(784, 0, 0.18); tone(1047, 0.09, 0.3); }
  else if (name === 'star') { tone(1175, 0, 0.35, 'sine', 0.14); tone(1568, 0.05, 0.4, 'sine', 0.08); }
  else if (name === 'piece') { tone(523, 0, 0.25); tone(659, 0.07, 0.25); tone(784, 0.14, 0.4); }
  else if (name === 'pop') tone(440, 0, 0.1, 'triangle', 0.1);
  else if (name === 'bloom') { tone(659, 0, 0.3, 'sine', 0.1); tone(880, 0.15, 0.5, 'sine', 0.1); }
}

// ── 자료
const DATA = new URL('../data/', import.meta.url).href;
let cache = null;
export async function loadData() {
  if (cache) return cache;
  const [math, korean, stages] = await Promise.all(['math', 'korean', 'stages'].map((n) => fetch(DATA + n + '.json?v=2').then((r) => r.json())));
  const lessons = [...math.lessons, ...korean.lessons], bySubject = { math: math.lessons, korean: korean.lessons, english: [] };
  cache = { lessons, bySubject, stages: stages.stages, subjects: stages.subjects, lesson: (id) => lessons.find((l) => l.id === id), stage: (id) => stages.stages.find((s) => s.id === id), stageOf: (l) => stages.stages.find((s) => s.subject === l.subject && s.n === l.stage) };
  return cache;
}

// ── 날짜: 새벽 4시에 바뀐다. 개발용 ?day=2026-12-12 (그 창이 열려 있는 동안 이어진다. 아이 화면에는 표시가 없다)
import { dayKey } from './reward.js';
export function today() {
  try { const d = q.get('day'); if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) sessionStorage.setItem('kedu.kids.day', d); const s = sessionStorage.getItem('kedu.kids.day'); if (s) return s; } catch (e) { /* 없음 */ }
  return dayKey(new Date());
}
export const go = (path) => { location.href = new URL(path, location.href).href; };
