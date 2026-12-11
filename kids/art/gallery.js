// 그림 한눈에(개발용) — kids/art 모듈이 그리는 것을 줄지어 놓는다
import { installDefs, svg, KIND, KINDS } from './defs.js';
import { buddySvg, hop, FACE_NAMES } from './buddy.js';
import { THINGS, NAMES_KO, thingSvg, letterCardSvg, VOWEL, VOWEL_SAY, thingUrl, letterGlyphUrl } from './things.js';
import { sceneSvg, sceneUrl } from './scenes.js';
import * as U from './ui.js';
import { boardSvg, HERO } from './puzzles.js';

installDefs();
const $ = (id) => document.getElementById(id);
const fig = (inner, cap, on) => { const f = document.createElement('figure'); f.tabIndex = 0; f.innerHTML = inner + (cap ? `<figcaption>${cap}</figcaption>` : ''); if (on) { f.addEventListener('pointerdown', () => on(f)); f.addEventListener('keydown', (e) => { if (e.key === 'Enter') on(f); }); } return f; };
const speak = (t) => { try { const s = speechSynthesis; s.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = 0.85; s.speak(u); } catch (e) { /* 없음 */ } };
const FACE_KO = { base: '보통', joy: '기쁨', curious: '궁금', surprise: '놀람', cheer: '응원' };

// 1. 단짝
for (const k of KINDS) {
  const items = [['egg', {}, '알'], ['egg', { crack: true }, '알(금)'], ['baby', {}, '아기'], ...FACE_NAMES.map((f) => ['grown', { face: f }, FACE_KO[f]]), ['grown', { wear: { head: 'hat', neck: 'scarf', back: 'bag' } }, '꾸밈 셋']];
  items.forEach(([st, o, cap]) => $('buddies').append(fig(buddySvg(k, st, o), `${KIND[k].name} · ${cap}`, (f) => hop(f.querySelector('svg')))));
}
// 2. 그림자
for (const k of KINDS) $('sil').append(fig(buddySvg(k, 'grown'), KIND[k].name));
// 3. 재료 · 낱말
for (const n of Object.keys(THINGS)) $('things').append(fig(thingSvg(n), NAMES_KO[n], () => speak(NAMES_KO[n])));
// 4. 글자 카드
for (const ch of Object.keys(VOWEL)) $('cards').append(fig(letterCardSvg(ch), VOWEL_SAY[ch], () => speak(VOWEL_SAY[ch])));
for (const ch of ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ']) $('cards').append(fig(letterCardSvg(ch, 'mint'), VOWEL_SAY[ch] + ' · 옆 판', () => speak(VOWEL_SAY[ch])));
// 5. 장면 + 진행기 자리에 얹어 보기
const fit = (name, extra) => `<div class="fit"><img src="${sceneUrl(name)}" alt="" style="inset:0;width:100%;height:100%">${extra}</div>`;
const pct = (l, t, w, h) => `left:${l}%;top:${t}%;width:${w}%;${h != null ? `height:${h}%;` : ''}`;
const brookFit = `<img src="${U.basketUrl('tori')}" style="${pct(48.45, -9.7, 31.1)}">` + [0, 1, 2].map((i) => `<img src="${thingUrl('fish')}" style="${pct(64 + [-4.6, 0.6, 5.2][i] - 7.76, -2 + [0, 0.6, 0.2][i], 15.53, 27.6)}">`).join('') + `<img src="${U.basketFrontUrl('tori')}" style="${pct(48.45, -9.7, 31.1)}">`
  + [0, 1, 2, 3, 4].map((i) => `<img src="${thingUrl(['fish', 'duck', 'shell', 'acorn', 'fish'][i])}" style="${pct(16 + i * 13.6, 52, 13.6 * 1.6 / 1.6 * 1.3, 40 * 0.9)};height:36%;width:auto">`).join('');
const bridgeFit = [0, 1, 2, 3].map((i) => `<img src="${letterGlyphUrl(['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ'][i])}" style="${pct(19 + i * 5.9, 15.4, 5.06, 12)};background:url('data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg('<rect x="4" y="4" width="82" height="108" rx="14" fill="#FFFBF1"/>', 90, 120))}') center/100% 100%">`).join('')
  + [0, 1].map((i) => `<img src="${letterGlyphUrl(['ㅏ', 'ㅓ'][i])}" style="${pct(36.5 + i * 18, 44.5, 16.9, 40)};background:#FFFBF1;border-radius:14px;box-shadow:0 10px 20px rgba(59,51,85,.18)">`).join('');
$('scenes').innerHTML = sceneSvg('brook') + fit('brook', brookFit) + sceneSvg('bridge') + fit('bridge', bridgeFit);
$('scenes').querySelectorAll(':scope > svg').forEach((s) => { s.style.width = '100%'; s.style.borderRadius = '18px'; });
// 6. 겉
const ui = [[svg(U.hand('tori'), 200, 200), '손(토리)'], [svg(U.hand('mong'), 200, 200), '손(몽글)'], [svg(U.hand('ssak'), 200, 200), '손(새싹)'],
  [svg(U.basket('tori'), 640, 640), '바구니 뒤'], [svg(U.basketFront('tori'), 640, 640), '바구니 앞'], [svg(U.basket('mong'), 640, 640), '바구니(몽글)'], [svg(U.basket('ssak'), 640, 640), '바구니(새싹)'],
  [svg(U.star(), 120, 120), '별'], [svg(U.piece(), 120, 120), '퍼즐 조각'], [svg(U.sprout(), 120, 120), '새싹 자리'], [svg(U.book(), 120, 120), '도감 책'], [svg(U.rotate(), 120, 120), '옆으로 돌려 줘'],
  ...[0, 1, 2, 3, 4].map((s) => [svg(U.flower(s, ['coral', 'sun', 'grape', 'sun', 'coral'][s]), 120, 120), '꽃 ' + (s + 1)]), [svg(U.flower(0, 'sun', 'butterfly'), 120, 120), '나비 꽃'], [svg(U.flower(0, 'coral', 'rainbow'), 120, 120), '무지개 꽃'],
  ...Object.keys(U.BUTTON).map((b) => [svg(U.button(b), 100, 100), { back: '돌아가기', replay: '다시 듣기', home: '집', again: '한 번 더', ok: '초록 동그라미', pencil: '연필', lock: '어른 단추', next: '넘기기', speak: '소리' }[b]]),
  ...Object.keys(U.WEAR).map((w) => [svg(U.WEAR[w](), 120, 120), { hat: '모자', scarf: '목도리', bag: '가방' }[w]])];
for (const [s, c] of ui) $('ui').append(fig(s, c));
// 7. 섬
for (const s of ['korean', 'math', 'english']) $('isles').append(fig(svg(U.island(s), 360, 300), { korean: '한글 섬', math: '수 섬', english: '영어 섬' }[s]));
// 8. 퍼즐
let have = 6, kind = 'tori';
const order = (cols, rows, hero) => { const all = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) all.push({ i: r * cols + c, c, r }); const h = hero[1] * cols + hero[0]; return all.sort((a, b) => (a.i === h) - (b.i === h) || (Math.hypot(b.c - hero[0], b.r - hero[1]) - Math.hypot(a.c - hero[0], a.r - hero[1]))).map((x) => x.i); };
function drawPz() { $('pz').innerHTML = ['math-1', 'korean-1'].map((id) => boardSvg(id, kind, { cols: 5, rows: 2, have, order: order(5, 2, HERO[id]) })).join(''); }
const bar = $('pzbar');
const mk = (t, f) => { const b = document.createElement('button'); b.textContent = t; b.addEventListener('click', f); bar.append(b); return b; };
mk('조각 하나 더', () => { have = Math.min(10, have + 1); drawPz(); }); mk('처음부터', () => { have = 0; drawPz(); }); mk('다 모으기(살아남)', () => { have = 10; drawPz(); });
for (const k of KINDS) mk(KIND[k].name, () => { kind = k; drawPz(); });
drawPz();
window.__art = { ready: true };
