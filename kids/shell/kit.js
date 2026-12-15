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
  frontIn: 650, frontOut: 520,      // 보기: 단짝이 무대 가운데로 나오는 사이 · 비켜서는(돌아가는) 사이
  talkMin: 600,        // 단짝이 제 말을 하는 동안 진행기를 세우는 가장 짧은 시간(음성이 없을 때도 이만큼)
  sideGap: 1300,       // 통과 못 함 → 옆 판이 열리기까지(단짝이 갸웃하고 뛰는 사이)
  veilIn: 600,         // 끝: 무대가 어두워지고 바구니가 가운데로 오는 사이
  sproutHold: 900,     // 끝: 새싹 그림을 보여 주는 사이
  pieceOut: 260,       // 끝: 조각이 바구니에서 튀어나와 날기 전까지
  pieceAfter: 500,     // 끝: 조각이 판에 들어간 뒤
  bookIn: 250,         // 끝: 책이 나타나고 카드가 날기 전까지
  cardFly: 300,        // 끝: 카드 한 장이 책으로 날아가는 시간(cardGap 에 더한다)
  pairMin: 200, pairMax: 700,      // 끝: 마지막 것과 단추 둘 사이(endTotal 안에 들도록 그 사이에서 정한다)
  cheerEvery: 3,       // 깨끗한 문제의 추임새는 세 번에 한 번
  faceBack: 900,       // 기쁜 표정이 제 표정으로 돌아오기까지
  tapGo: 240,          // 섬 · 자리를 누르고 다음 화면으로 넘어가기까지(눌린 것이 커지는 것을 보여 준다)
  eggPoint: 900, eggPointHide: 2600,      // 알 고르기: 손 그림이 가운데 알을 눌러 보이는 때 · 사라지는 때
  hello: 500,          // 내 마당: 들어와서 인사하기까지
  walkDelay: 700,      // 섬 지도: 돌아와서 단짝이 걷기 시작하기까지
  dotGap: 160,         // 도감: 수 카드의 점이 하나씩 뜨는 사이
  swipe: 60,           // 도감: 이만큼(px) 밀면 쪽을 넘긴다
  isleHintTimes: 3,    // 내 마당: 「섬을 눌러 봐!」와 손 그림은 처음 세 번만(그 뒤로는 인사만)
  hintAfter: 900,      // 섬 지도 · 도감: 들어와서 한 마디 · 손 그림까지(단짝이 걸어 들어오는 때는 걸음 뒤)
};
// 한 판만 문제 수를 바꿀 때(진행기의 plan): 옆 판은 보기 · 되살리기 없이 같이 2 · 혼자 3, 새싹 자리를 다시 열면 같이 3(되살리기는 한 계단 아래 차시에서 하나). boss: 고비 판의 혼자 하기 수(모음 다리의 널빤지)
export const COUNTS = { side: { review: 0, demo: 0, together: 2, alone: 3 }, sprout: { together: 3 }, boss: { alone: 6 } };
export const PER_PAGE = 8;      // 도감 한 쪽의 카드
export const SIZE = { tapMin: 72, gapMin: 16, dragMin: 96 };      // 1024×768 에서 누를 것의 한 변 · 사이 · 끌 것
// 화면의 크기는 shell.css 에 있다(px 와 vh 중 큰 것): 둥근 단추 max(76px, 11vh) · 끝의 단추 둘 max(96px, 16vh) · 어른 단추 max(72px, 9vh)
//   단짝 max(110px, 19vh) · 작은 퍼즐 판 max(132px, 20vh) · 시작 단추 max(120px, 20vh) · 별 17vh · 무대 16:9(min(100vw, 177.78vh))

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
function sweep(f0, f1, t0, dur, type = 'sine', vol = 0.12) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.05); }
export function fx(name) {
  if (fxMuted) return; try { audioUnlock(); if (!ac) return; } catch (e) { return; }
  if (name === 'tap') tone(660, 0, 0.12, 'triangle', 0.12);
  else if (name === 'right') { tone(784, 0, 0.18); tone(1047, 0.09, 0.3); }
  else if (name === 'star') { tone(1175, 0, 0.35, 'sine', 0.14); tone(1568, 0.05, 0.4, 'sine', 0.08); }
  else if (name === 'piece') { tone(523, 0, 0.25); tone(659, 0.07, 0.25); tone(784, 0.14, 0.4); }
  else if (name === 'pop') tone(440, 0, 0.1, 'triangle', 0.1);
  else if (name === 'bloom') { tone(659, 0, 0.3, 'sine', 0.1); tone(880, 0.15, 0.5, 'sine', 0.1); }
  else if (name === 'woof') { sweep(330, 150, 0, 0.13, 'sawtooth', 0.11); sweep(300, 140, 0.2, 0.15, 'sawtooth', 0.11); }      // 멍멍
  else if (name === 'meow') { sweep(520, 880, 0, 0.16, 'triangle', 0.12); sweep(880, 430, 0.16, 0.34, 'triangle', 0.12); }      // 야옹
  else if (name === 'quack') { sweep(560, 400, 0, 0.1, 'square', 0.06); sweep(540, 380, 0.17, 0.12, 'square', 0.06); }      // 꽥꽥
  else if (name === 'sniff') { tone(1900, 0, 0.04, 'sine', 0.03); tone(2100, 0.09, 0.04, 'sine', 0.03); tone(1900, 0.18, 0.04, 'sine', 0.03); }      // 토끼: 코를 씰룩(아주 작은 소리)
  else if (name === 'bell') { tone(1319, 0, 0.9, 'sine', 0.13); tone(1976, 0, 0.6, 'sine', 0.05); tone(2637, 0.01, 0.35, 'sine', 0.03); }      // 수만큼 담기의 종: 「딩」
}

// ── 자료
const DATA = new URL('../data/', import.meta.url).href;
let cache = null;
export const DATA_V = 12;      // 자료를 고치면 하나 올린다(브라우저가 예전 자료를 쓰지 않게)
export async function loadData() {
  if (cache) return cache;
  const [math, korean, english, stages] = await Promise.all(['math', 'korean', 'english', 'stages'].map((n) => fetch(DATA + n + '.json?v=' + DATA_V).then((r) => r.json())));
  const lessons = [...math.lessons, ...korean.lessons, ...english.lessons], bySubject = { math: math.lessons, korean: korean.lessons, english: english.lessons };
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

