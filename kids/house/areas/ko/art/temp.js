// 우리말 1단계의 임시 그림 — 코드로 그린 것과, 낱말 그림 · 조림이 그림을 놓아 꾸민 장면. 진짜 그림이 오면 art/registry.json 의 file 에 적는다(그림요청문 3절의 이름).
// 낱말 하나의 그림은 낱말 방의 것을 그대로 쓴다. 여기에는 그 방에 없는 것만 있다
const P = (d, f, s = 'none', w = 3) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, C = (x, y, r, f, s = 'none', w = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`, R = (x, y, w, h, r, f, s = 'none', q = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${q}"/>`;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''), eye = (x, y, r = 4) => C(x, y, r, '#3b2f25') + C(x + 1.4, y - 1.4, r * .35, '#fff');
const COL = { red: ['#ef4a3e', '#c93529'], blue: ['#3f86e0', '#2c66b4'], green: ['#4fb556', '#358a3c'], pink: ['#ff94bd', '#e0668f'], orange: ['#ff9130', '#dc6f10'], yellow: ['#ffd42e', '#e0aa10'], white: ['#ffffff', '#b9ad9c'], black: ['#3a3a40', '#1c1c20'] };
const sock = (h, c = 'orange') => { const [f, d] = COL[c], y = 112 - h; return P(`M40 ${y} h36 v${h - 34} q20 10 24 20 q2 14 -16 14 h-28 q-16 0 -16 -18z`, f, d) + R(37, y - 2, 42, 13, 5, d) + rep(Math.max(0, Math.floor((h - 44) / 16)), (i) => P(`M41 ${y + 24 + i * 16} h34`, 'none', c === 'white' ? '#ddd2c2' : '#fff', 4)); };
const train = (n) => { const w = 24, x0 = 60 - (n * (w + 3)) / 2; return rep(n, (i) => { const x = x0 + i * (w + 3), e = i === n - 1; return R(x, e ? 46 : 52, w, e ? 30 : 24, 4, e ? '#ef6f5a' : ['#4fa3e0', '#ffd42e', '#6cc45f'][i % 3], 'rgba(60,40,20,.35)', 2) + R(x + 5, e ? 51 : 57, 14, 9, 2, '#e8f7ff') + C(x + 6, 79, 4.6, '#4a3a2a') + C(x + 18, 79, 4.6, '#4a3a2a') + (i ? P(`M${x - 3} 70 h3`, 'none', '#4a3a2a', 3) : '') + (e ? R(x + 15, 36, 6, 11, 1, '#c9523f') : ''); }) + P('M2 86 h116', 'none', '#b9a68a', 4); };
const pencil = (n) => { const x = 60 - n / 2 - 9; return R(x, 48, 12, 24, 5, '#ff9ab8') + R(x + 11, 48, n - 12, 24, 0, '#ffc52e', '#dc9a10', 2) + P(`M${x + n - 1} 48 l19 12 l-19 12z`, '#f7dcb2', '#dc9a10', 2) + P(`M${x + n + 11} 55.6 l7 4.4 l-7 4.4z`, '#4a3a2a'); };
import { K2 } from './temp2.js'; import { SENTS } from './sents.js';
const K = {
  'long.sock': () => sock(106), 'short.sock': () => sock(52), 'long.train': () => train(4), 'short.train': () => train(2), 'long.pencil': () => pencil(94), 'short.pencil': () => pencil(34),
  pot: () => P('M28 52 h64 l-9 54 h-46z', '#ef7a5a', '#c9523f') + R(22, 42, 76, 16, 6, '#f58e6d', '#c9523f') + '<ellipse cx="60" cy="44" rx="31" ry="6" fill="#7a5030"/>',
  sprout: () => K.pot() + P('M60 44 V20', 'none', '#4fa347', 6) + P('M60 24 q-26 4 -28 -18 q24 -4 28 18z', '#7ccf63', '#4fa347') + P('M60 22 q24 2 28 -18 q-24 -4 -28 18z', '#92dc76', '#4fa347'),
  boil: () => P('M34 40 q-6 -12 0 -22 M60 34 q-6 -12 0 -22 M86 40 q-6 -12 0 -22', 'none', '#b9c6d2', 6) + `<g transform="rotate(-7 60 52)">${R(20, 46, 80, 9, 4, '#8f9cab', '#66727f')}${C(60, 43, 6, '#66727f')}</g>` + R(20, 60, 80, 44, 10, '#6fa8dc', '#3f78ac') + P('M20 72 h-12 v10 h12 M100 72 h12 v10 h-12', 'none', '#3f78ac', 6) + C(40, 58, 6, '#dff3ff', '#8cc4e6', 2) + C(58, 56, 7, '#dff3ff', '#8cc4e6', 2) + C(78, 58, 5, '#dff3ff', '#8cc4e6', 2),
  faucet: () => R(4, 30, 20, 40, 5, '#aeb9c5', '#7f8b98') + P('M22 40 h40 q24 0 24 26 h-20 q0 -8 -10 -8 h-34z', '#cfd8e1', '#7f8b98') + R(38, 18, 8, 24, 2, '#aeb9c5', '#7f8b98', 2) + R(26, 10, 32, 11, 5, '#ef6f5a', '#c9523f', 2) + P('M76 82 q11 15 11 22 a11 11 0 0 1 -22 0 q0 -7 11 -22z', '#5fb4ec', '#3c8fc8', 2),
  yogurt: () => P('M32 34 h56 l-7 74 h-42z', '#ffffff', '#c9bba6') + P('M35 60 h50 l-3 26 h-44z', '#ff94bd') + C(60, 73, 9, '#ef4a3e') + P('M60 64 q4 -6 9 -5', 'none', '#4fb556', 4) + R(28, 26, 64, 11, 5, '#ff94bd', '#e0668f'),
  jar: () => R(34, 44, 52, 62, 10, '#a6e0f5', '#5fb4d8') + R(36, 66, 48, 38, 8, '#7ccdee') + R(38, 32, 44, 15, 5, '#ff94bd', '#e0668f') + P('M74 36 L96 8', 'none', '#e0668f', 6) + C(100, 6, 10, 'none', '#e0668f', 5),
  clap: () => ['rotate(16 40 66)', 'translate(120 0) scale(-1 1) rotate(16 40 66)'].map((t) => `<g transform="${t}">${P('M26 104 V58 q0 -8 7 -8 V26 q0 -7 6 -7 q6 0 6 7 V20 q0 -7 6 -7 q6 0 6 8 V64 q4 20 -8 40z', '#ffd9b8', '#dd9f72')}</g>`).join('') + P('M60 14 v-12 M42 14 l-7 -9 M78 14 l7 -9', 'none', '#ffb02e', 5),
  ginger: () => P('M60 48 q-12 0 -34 -6 a10 10 0 0 0 -5 19 q13 4 21 8 q-1 16 -11 28 a10 10 0 0 0 17 11 q8 -12 12 -20 q4 8 12 20 a10 10 0 0 0 17 -11 q-10 -12 -11 -28 q8 -4 21 -8 a10 10 0 0 0 -5 -19 q-22 6 -34 6z', '#c98548', '#96592a') + C(60, 30, 23, '#c98548', '#96592a') + eye(51, 27) + eye(69, 27) + P('M48 37 q12 10 24 0', 'none', '#fff', 4) + C(60, 58, 4, '#fff') + C(60, 71, 4, '#fff') + C(60, 84, 4, '#fff') + P('M20 50 l8 2 M100 50 l-8 2 M38 101 l8 4 M82 101 l-8 4', 'none', '#fff', 4),
  hopper: () => P('M34 74 L18 40 L6 100', 'none', '#4e9a3a', 7) + P('M24 78 q0 -22 40 -22 h20 v34 h-34 q-26 2 -26 -12z', '#7fcb52', '#4e9a3a') + P('M34 62 q24 -14 44 2 l-8 14 q-22 4 -36 -16z', '#a8e07a', '#4e9a3a') + C(90, 50, 22, '#8fd860', '#4e9a3a') + P('M84 30 q-6 -18 -18 -22 M98 30 q4 -18 16 -20', 'none', '#4e9a3a', 4) + eye(84, 47, 4.4) + eye(100, 47, 4.4) + P('M84 59 q8 7 16 0', 'none', '#3b2f25', 3) + P('M52 90 v16 M74 90 v16', 'none', '#4e9a3a', 6) + `<g transform="rotate(-24 62 74)">${P('M44 74 q0 -10 10 -10 q6 4 12 0 q10 0 10 10 q0 10 -10 10 q-6 -4 -12 0 q-10 0 -10 -10z', '#c9743a', '#8a4a1e')}${P('M72 74 h26', 'none', '#6a3a18', 5)}</g>` + P('M46 100 L92 62', 'none', '#e8c890', 3),
  arrow: () => P('M44 22 L84 60 L44 98', 'none', '#ef6f5a', 17), back: () => P('M76 22 L36 60 L76 98', 'none', '#ef6f5a', 17),
  fireman: () => R(38, 74, 44, 46, 10, '#ef4a3e', '#c93529') + R(38, 92, 44, 8, 0, '#ffd42e') + `<g transform="rotate(-38 84 80)">${R(80, 48, 13, 38, 6, '#ef4a3e', '#c93529')}${C(86, 45, 8, '#ffd9b8')}</g>` + R(26, 80, 13, 34, 6, '#ef4a3e', '#c93529') + C(60, 50, 23, '#ffd9b8', '#dd9f72', 2) + eye(52, 52, 3.4) + eye(68, 52, 3.4) + P('M53 61 q7 6 14 0', 'none', '#b9604a', 3) + P('M34 42 q2 -30 26 -30 q24 0 26 30z', '#ef4a3e', '#c93529') + R(29, 38, 62, 8, 4, '#c93529') + C(60, 26, 7, '#ffd42e', '#dba51c', 2),
  tracks: () => rep(4, (i) => { const x = 14 + i * 30, y = i % 2 ? 44 : 70; return `<g transform="translate(${x} ${y}) rotate(90)">${P('M0 4 q-10 0 -8 9 q8 6 16 0 q2 -9 -8 -9z', '#8fb4cf') + C(-8, 0, 3.6, '#8fb4cf') + C(-3, -5, 3.6, '#8fb4cf') + C(3, -5, 3.6, '#8fb4cf') + C(8, 0, 3.6, '#8fb4cf')}</g>`; }),
  nest: () => P('M8 112 q4 -84 52 -84 q48 0 52 84z', '#c98a4a', '#94592c', 4) + P('M36 112 q0 -52 24 -52 q24 0 24 52z', '#ffe6a8', '#94592c', 4) + P('M96 112 V66 q14 6 14 18 V112z', '#b9742e', '#94592c', 3),
  seeds: () => rep(5, (i) => `<ellipse cx="${20 + i * 20}" cy="${60 + (i % 2) * 14}" rx="7" ry="10" fill="#d9a35a" stroke="#a8713a" stroke-width="2"/>`),
  leaf: () => P('M4 70 q56 -50 112 -10 q-50 44 -112 10z', '#6cc45f', '#3f8c3b') + P('M10 70 q50 -16 100 -9', 'none', '#3f8c3b', 3),
  me: () => R(53, 84, 14, 34, 7, '#ff9a3d', '#d9782a') + C(60, 48, 45, '#dff2fb', '#ff9a3d', 7) + P('M30 77 q4 -16 30 -16 q26 0 30 16 q-13 13 -30 13 q-17 0 -30 -13z', '#ffd042') + C(60, 44, 20, '#ffd9b8') + P('M39 44 q-2 -25 21 -25 q23 0 21 25 q-5 -12 -21 -12 q-16 0 -21 12z', '#4a3222') + eye(53, 46, 2.8) + eye(67, 46, 2.8) + P('M53 53 q7 7 14 0', 'none', '#c9523f', 3) + P('M26 38 q4 -15 15 -21', 'none', 'rgba(255,255,255,.9)', 5),
  chalk: () => R(8, 18, 104, 78, 8, '#3c7a5c', '#b9824a', 6) + P('M26 66 q16 -36 32 -8 q14 26 30 -14', 'none', '#fff6d8', 7) + `<g transform="rotate(-32 92 84)">${R(76, 78, 36, 13, 6, '#ffd2e2', '#e0a0b8', 2)}</g>`,
  tagl: () => R(8, 30, 104, 62, 14, '#fff', '#4f9be0', 6) + P('M30 48 h22 v28', 'none', '#4f9be0', 8) + C(80, 62, 13, '#ffd34d', '#dba51c'),
  tag: () => R(8, 34, 104, 56, 14, '#fff', '#ff9a3d', 6) + C(60, 40, 5, '#ff9a3d') + C(44, 66, 9, '#ffd34d') + C(76, 66, 9, '#7cc6ee'),
  road: () => P('M10 100 q24 -56 50 -44 q30 12 50 -40', 'none', '#efd9a8', 26) + C(18, 92, 15, '#ff9a3d', '#d9782a') + C(58, 60, 15, '#ff9a3d', '#d9782a') + C(102, 26, 15, '#fff', '#d9c39a'),
  done: () => C(60, 60, 56, '#ff9a3d', '#d9782a', 4) + P('M34 62 L54 82 L88 40', 'none', '#fff', 14),
  album: () => R(18, 26, 84, 74, 8, '#8fb8e8', '#5b86bd') + R(28, 34, 66, 58, 4, '#fffdf6', '#c9bba6', 2) + C(61, 58, 15, '#ffd34d') + P('M61 50 v9 l7 5', 'none', '#8a6a3a', 4) + P('M18 40 h-7 M18 62 h-7 M18 84 h-7', 'none', '#5b86bd', 5),
  shelf: () => R(10, 96, 100, 12, 4, '#c98a4a', '#94592c') + R(20, 34, 18, 62, 3, '#ef6f5a', '#c9523f') + R(41, 26, 20, 70, 3, '#5aa7e6', '#3f78ac') + R(64, 38, 15, 58, 3, '#ffd34d', '#dba51c') + `<g transform="rotate(14 92 70)">${R(84, 32, 17, 64, 3, '#6cc45f', '#3f8c3b')}</g>`,
};
Object.assign(K, K2);
K.net = () => K['net.0'](); for (const n of [0, 1, 2, 3]) K['net.' + n] = () => ['M6 26 Q60 44 114 26 M2 56 Q60 74 118 56 M6 88 Q60 104 114 88', 'M30 10 Q20 60 30 112 M52 14 V116', 'M72 14 V116 M94 10 Q104 60 94 112'].slice(n).map((d) => P(d, 'none', '#a9814a', 5)).join('');
for (const c in COL) { const [f, d] = COL[c]; K['sock.' + c] = () => sock(92, c); K['ball.' + c] = () => C(60, 60, 50, f, d) + P('M14 44 q46 28 92 0', 'none', '#fff', 9) + C(42, 34, 7, 'rgba(255,255,255,.6)'); K['balloon.' + c] = () => P('M60 90 q-12 14 0 28', 'none', '#8a7560', 3) + P('M60 4 q38 0 38 40 q0 30 -38 46 q-38 -16 -38 -46 q0 -40 38 -40z', f, d) + P('M54 90 h12 l-6 -8z', d) + P('M38 28 q4 -12 14 -14', 'none', 'rgba(255,255,255,.75)', 6); }
// 칸 하나의 대표 그림(문의 디딤돌 · 선반)
export function cover(c, W, first) {
  const I = c.items, a = (k) => W[k].f; if (I.kind === 'name4') return a(I.words[0]); if (I.kind === 'review') return `with:${a(I.words[0])}~${a(I.words[1])}`; if (I.kind === 'mimetic') return `ko.mm.${I.set}.1`; if (I.kind === 'sentence') return thing(I.pairs[0].text) || 'say:' + I.pairs[0].text; if (I.kind === 'opposite') return PAIR[I.pairs[0].picture][0];
  if (I.kind === 'letter') return 'ltr:' + I.ch; if (I.letters) return 'ltr:' + (I.kind === 'drawletter' ? I.letters : [I.letters[0], I.letters.at(-1)]).join(''); if (I.kind === 'lettermatch') return 'ltr:' + I.pairs[0].ch + I.pairs[1].ch; if (I.kind === 'leadfind') return I.words[0].f || 'ko:tagl'; if (c.stage > 1) { const w = (x) => (W[x] || Object.values(W).find((k) => k.ko === x || k.text === x) || {}).f; if (I.kind === 'name5') return a(I.words[0]); if (I.kind === 'syllable') return 'ltr:' + I.sylls[0].text + I.sylls[1].text; if (I.kind === 'batchim') return 'ltr:' + I.b + I.makes[0].text; if (I.kind === 'beat') return 'prop.drum'; if (I.kind === 'write') return I.targets && /^[ㄱ-ㅣ가-힣]{1,2}$/.test(I.targets[0]) ? 'ltr:' + I.targets[0] : 'ko:연필'; if (I.kind === 'readsent' || I.kind === 'makesent') return 'sce:' + I.sents[0].text; if (I.kind === 'readword' || I.kind === 'sight') return thing(I.words[0].text) || w(I.words[0].text) || 'ko:그림책'; } if (I.kind === 'draw') return 'ko:chalk'; if (I.kind === 'myname') return 'ko:tag'; return `with:${I.kind === 'book' ? (I.ask.faces || [])[0] || ({ 2: ASK2, 3: ASK3 }[c.stage] || ASK)[I.ask.right] : first(c)}~card.book`;
}
export const has = (k) => !!K[k];
export const svg = (k) => `<span class="art"><svg viewBox="0 0 120 120" overflow="visible" aria-hidden="true">${K[k]()}</svg></span>`;

// ── 놓을 그림의 이름. 'ko:이름' 은 위의 것, 나머지는 놀이 방법의 얼굴 글(kit.js). 흉내 말과 책의 자리는 registry.json 에
// 반대말 짝: 자료의 picture 글 → [앞말의 그림, 뒷말의 그림]
export const PAIR = {
  '큰 곰과 작은 곰': ['x1.15:card.bear', 'x0.5:card.bear'], '빵이 많은 접시와 적은 접시': ['plate:6', 'plate:1'], '김 나는 수프와 얼음물': ['act:steam:word.soup', 'with:card.water~word.cold'], '웃는 얼굴과 우는 얼굴': ['word.happy', 'word.sad'], '긴 양말과 짧은 양말': ['ko:long.sock', 'ko:short.sock'], '토끼와 거북이': ['act:fast:card.rabbit', 'act:slow:word.turtle'],
  '큰 공과 작은 공': ['x1.15:card.ball', 'x0.45:card.ball'], '별이 많은 하늘과 적은 하늘': ['night:9', 'night:2'], '긴 기차와 짧은 기차': ['ko:long.train', 'ko:short.train'], '해와 눈사람': ['card.sun', 'gift.snowman'], '웃는 조림이와 시무룩한 조림이': ['jo:laugh', 'jo:sit3'], '비행기와 자전거': ['act:fast:card.airplane', 'act:slow:card.bike'], '코끼리와 생쥐': ['x1.15:card.elephant', 'x0.45:word.mouse'], '긴 연필과 짧은 연필': ['ko:long.pencil', 'ko:short.pencil'],
};
// 옛이야기 끝 물음의 그림(단계마다)
export const ASK = { 거북이: 'word.turtle', 토끼: 'card.rabbit', 순무: 'word.turnip', 빵: 'card.bread', 침대: 'card.bed', 의자: 'card.chair', '후 불었어요': 'fig.wolfblow', '쿨쿨 잤어요': 'fig.wolfsleep', 생쥐: 'word.mouse', 사자: 'card.lion', 암탉: 'word.hen', 오리: 'card.duck', '생강빵 아이': 'ko:ginger', 할머니: 'word.grandma', 베짱이: 'ko:hopper', 개미: 'word.ant' };

export const ASK2 = { 해: 'ko:해얼굴', 바람: 'ko:바람', 호랑이: 'word.tiger', 할머니: 'word.grandma', 씨앗: 'ko:씨앗', 빵: 'card.bread', 도깨비: 'ko:도깨비', 할아버지: 'ko:할아버지혹', 당나귀: 'ko:당나귀', 닭: 'word.hen', 고양이: 'card.cat', 쥐: 'word.mouse', 병: 'ko:병', 접시: 'prop.plate', 백조: 'ko:백조', 오리: 'card.duck' };
export const ASK3 = { '그물을 끊었어요': 'sce:그물을 끊었어요', '노래를 불렀어요': 'with:word.mouse~word.song', '물을 줬어요': 'with:word.mouse~card.water', '셋이 나눠 먹었어요': 'with:card.bread~word.friend', '혼자 다 먹었어요': 'with:word.hen~card.bread', '밭에 심었어요': 'sce:밭에 심었어요', 미안해요: 'act:cry:word.child', 심심해요: 'word.child', 배고파요: 'ko:배고파요', 지쳐서: 'act:sleep:ko:거위', 배불러서: 'sce:배불러서', 추워서: 'sce:추워서', '해와 달': 'with:card.sun~card.moon', '나무와 꽃': 'with:card.tree~card.flower', '떡과 바구니': 'with:prop.basket~word.rice_cake', 두꺼비: 'ko:두꺼비', 참새: 'ko:참새', 소: 'word.cow' };

// ── 세 낱말 문장 → 놓을 것 [그림, 가운데 x(0~1), 가운데 y(0~1), 너비(카드 너비의 몫), 꾸밈]. 문장을 「누가 · 무엇을 · 어찌해요」로 나누어 꾸민다
const WHO = { 조림이: 'jo:sit0', 토끼: 'card.rabbit', 곰: 'card.bear', 아기: 'word.baby', 고양이: 'card.cat', 강아지: 'card.dog', 엄마: 'word.mom', 아빠: 'word.dad', 할머니: 'word.grandma', 할아버지: 'word.grandpa', 로켓: 'card.rocket', 비행기: 'card.airplane', 새: 'card.bird', 물고기: 'card.fish', 오리: 'card.duck', 공: 'card.ball', 인형: 'card.doll', 해: 'card.sun', 비: 'card.rain', 거북이: 'word.turtle', 돼지: 'card.pig' };
const WHAT = { 빵: 'card.bread', 물: 'card.water', 우유: 'card.milk', 사과: 'card.apple', 바나나: 'card.banana', 침대: 'card.bed', 의자: 'card.chair', 그네: 'card.swing', 버스: 'card.bus', 기차: 'card.train', 자동차: 'card.car', 배: 'card.boat', 자전거: 'card.bike', 별: 'card.star', 달: 'card.moon', 꽃: 'card.flower', 책: 'card.book', 인형: 'card.doll', 공: 'card.ball', 나무: 'card.tree', 집: 'card.house', 손: 'card.hand', 발: 'card.foot', 상자: 'prop.box', 컵: 'card.cup', 모자: 'card.hat' };
const HUE = { 분홍: 'pink', 주황: 'orange', 하얀: 'white', 검정: 'black', 초록: 'green', 파란: 'blue', 노란: 'yellow', 빨간: 'red' };
const cut = (s, L) => L.find((e) => s.endsWith(e) && s.length > e.length), stem = (s, L) => { const e = cut(s, L); return e ? s.slice(0, -e.length) : s; };
// 「큰 빵」「분홍 풍선」 → 얼굴 하나
export const noun = (text) => stem(text.replace(/\s*물어 와$/, '').split(' ').at(-1), ['을', '를']);
export function thing(text) {
  const [a, b0 = ''] = text.replace(/\s*물어 와$/, '').split(' '), b = stem(b0, ['을', '를']), c = HUE[a];
  if (a === '큰' || a === '작은') return WHAT[b] ? `x${a === '큰' ? 1.15 : .5}:${WHAT[b]}` : null;
  return c && { 풍선: 'ko:balloon.' + c, 양말: 'ko:sock.' + c, 공: 'ko:ball.' + c, 별: 'shape.star.' + c }[b] || null;
}
export function scene(text) {
  const W = text.split(' '), who = stem(W[0], ['이', '가']) in WHO ? stem(W[0], ['이', '가']) : W[0].replace(/가$/, ''), F = WHO[who], v = W[2], obj = stem(W[1], ['에서', '으로', '을', '를', '에', '로']), O = WHAT[obj], jo = who === '조림이'; if (!F) return null;
  if (v === '먹어요') return [[jo ? 'jo:br2' : F, .4, .5, jo ? .72 : .6], [O, .8, .72, .32]];
  if (v === '마셔요') return [[F, .38, .5, .6], [O, .79, .62, .36]];
  if (v === '자요') return [[O, .5, .58, .8], ['jo:sleep', .54, .36, .46]];
  if (v === '타요') return obj === '그네' ? [[O, .5, .5, .86], [F, .5, .6, .36]] : obj === '버스' || obj === '기차' || obj === '자동차' ? [[O, .5, .55, .92], [F, obj === '기차' ? .4 : .5, .34, .34, 'win']] : obj === '배' ? [[F, .5, .3, .4], [O, .5, .62, .8]] : [[O, .5, .66, .76], [F, .48, .3, .4]];
  if (v === '봐요') return obj === '별' || obj === '달' ? [[F, .33, .62, .54], [O, .78, .27, .34]] : [[F, .33, .5, .56], [O, .77, .62, .38]];
  if (v === '열어요') return [['word.open_door', .68, .5, .6], ['jo:side0', .27, .64, .5]];
  if (v === '닫아요') return [['card.door', .68, .5, .6], ['jo:side0', .27, .64, .5]];
  if (v === '씻어요') return [[F, .29, .42, .46], ['act:wash:' + O, .7, .58, .44]];
  if (v === '날아요') return [['card.cloud', .24, .76, .36], ['card.cloud', .8, .3, .3], ['act:fast:' + F, .52, .46, .56]];
  if (v === '안아요') return [[F, .5, .4, .66], [O, .5, .74, .36]];
  if (v === '앉아요' && !jo) return [[O, .5, .6, .74], [F, .5, .2, .34]];
  if (v === '앉아요') return [[O, .5, .56, .78], ['jo:sit0', .5, .4, .5]];
  if (v === '있어요') return obj === '물' ? [['word.pond', .5, .6, .96], [F, .5, .5, .4]] : obj === '상자' ? [[F, .5, .3, .4], [O, .5, .66, .62]] : [[O, .5, .6, .78], [F, .5, obj === '침대' ? .4 : .38, .4]];
  if (v === '울어요') return W[1] === '엉엉' ? [['act:cry:' + F, .5, .5, .66]] : [['act:hear:' + F, .48, .5, .66]];
  if (v === '웃어요') return [['act:laugh:' + F, .5, .52, .66]]; if (v === '뛰어요') return [['act:jump:' + F, .5, .46, .62]]; if (v === '걸어요') return [['act:slow:' + F, .5, .48, .64]]; if (v === '빛나요' || v === '와요') return [[F, .5, .5, .8]];
  return null;
}
export const sent = (text) => SENTS[text] || scene(text) || [[thing(text) || 'ko:tag', .5, .5, .9]];
// 문장 장면 속 그림 아래에 얹을 낱말 글자 [{ w 글, x, y }]. 「누가」와 「무엇을」 둘까지
export function nouns(text) {
  const L = scene(text) || [], W = text.split(' '), who = stem(W[0], ['이', '가']) in WHO ? stem(W[0], ['이', '가']) : W[0].replace(/가$/, ''), obj = W.length > 2 ? stem(W[1], ['에서', '으로', '을', '를', '에', '로']) : '', O = WHAT[obj] || { 연못: 'word.pond', 문: obj === '문' && 'card.door' }[obj];
  const find = (f) => f && L.find((p) => p[0].includes(f)), a = who === '조림이' ? L.find((p) => p[0].startsWith('jo:')) : find(WHO[who]), b = obj === '문' ? L[0] : find(O), out = [[who, a], [obj, b]].filter((x) => x[1]).map(([w, p]) => ({ w, x: Math.max(.16, Math.min(.84, p[1])), y: Math.max(.02, Math.min(.86, p[2] + p[3] * .38)) }));
  if (out.length === 2 && Math.abs(out[0].x - out[1].x) < .42 && Math.abs(out[0].y - out[1].y) < .3) { const [u, d] = a[2] <= b[2] ? [out[0], out[1]] : [out[1], out[0]]; u.y = Math.max(0, Math.min(a[2], b[2]) - (a[2] <= b[2] ? a[3] : b[3]) * .5 - .04); d.y = .86; } return out;
}
// 조림이 이야기와 옛이야기의 소품에서도 쓰는 것: 접시 · 밤하늘
export const EXTRA = { plate: (n) => [['prop.plate', .5, .7, .96], ...(n > 1 ? [[.3, .56], [.5, .58], [.7, .56], [.4, .38], [.6, .38], [.5, .2]] : [[.5, .5]]).slice(0, n).map(([x, y]) => ['card.bread', x, y, .32])], night: (n) => [[.2, .2], [.75, .3], [.5, .5], [.25, .62], [.8, .68], [.5, .16], [.52, .82], [.14, .42], [.88, .5]].slice(0, n).map(([x, y]) => ['card.star', x, y, n > 4 ? .22 : .26]) };
export const names = () => Object.keys(K);
