// 낱말 글자 — 그림 아래에 그 낱말의 글자를 얹고, 그 낱말의 소리가 나는 동안 빛나게 한다(지도 7절 5 · 6: 글자는 모든 단계에서 늘 보인다).
//   attach(e, { text, lang, lead })   카드 e 에 얹는다. lead 가 참이면 첫 낱자(ㅅ · a)만 산호색. text 가 없으면 뗀다. 돌려주는 것 = 글자(span[data-word])
//   asWord(말)   그 말이 낱말 하나이면 { text, lang }, 문장이면 null      lit(글) → 끄는 함수. 그 글과 같은 낱말의 글자가 모두 빛난다
import * as V from '../voice/voice.js?v=75';
export const bare = (s) => String(s || '').replace(/[\s.,!?~…]+$/g, '').replace(/^\s+/, '').trim(), key = (s) => bare(s).toLowerCase();
export function asWord(spec) {
  const P = [...new Set(V.parts(spec).filter((p) => p.role !== 'sfx').map((p) => bare(p.text)))]; if (P.length !== 1) return null; const w = P[0];
  return /^[가-힣ㄱ-ㅎㅏ-ㅣ]{1,6}$/.test(w) ? { text: w, lang: 'ko' } : /^[A-Za-z][A-Za-z'-]*( [A-Za-z'-]+)?$/.test(w) && w.length <= 12 ? { text: w, lang: 'en' } : null;
}

// ── 빛나기
let now = null;
const show = () => { for (const s of document.querySelectorAll('.aword')) { const on = !!now && key(s.dataset.word) === now.k; s.classList.toggle('lit', on); if (s.parentElement) s.parentElement.classList.toggle('wlit', on); } };
export function lit(text) { const me = now = { k: key(text) }; show(); return () => { if (now === me) { now = null; show(); } }; }

// ── 얹기. 카드 높이의 위 3/5 은 그림, 아래 1/3 은 글자. 글자가 그림을 가리지 않는다
const SIZE = (n, en, W, H) => Math.min(H * .35, (W * .97) / Math.max(1, n * (en ? .6 : .94) + .3));
export function attach(e, { text = '', lang, lead = false } = {}) {
  let p = e.querySelector(':scope > .wpic'), s = e.querySelector(':scope > .aword'); if (s) s.remove(); const w = bare(text);
  if (!w) { if (p) { p.replaceWith(...p.childNodes); } e.classList.remove('haswd', 'wlit'); return null; }
  const st = e.closest('.stage'), u = st && st.clientWidth ? 1280 / st.clientWidth : 1, W = e.offsetWidth * u || 192, H = e.offsetHeight * u || W, en = lang ? lang === 'en' : /^[A-Za-z]/.test(w), pc = (x) => (x / 12.8).toFixed(3) + 'cqw';
  if (!p) { p = document.createElement('span'); p.className = 'wpic'; p.append(...e.childNodes); e.append(p); } p.style.setProperty('--w', pc(Math.min(W, H * .74)));
  s = document.createElement('span'); s.className = 'aword' + (en ? ' en' : ''); s.dataset.word = w; s.lang = en ? 'en' : 'ko'; s.style.fontSize = pc(SIZE(w.length, en, W, H)); s.textContent = w;
  if (lead) { if (en) { const b = document.createElement('b'); b.textContent = w[0]; s.replaceChildren(b, w.slice(1)); } else draw(s, w); }
  e.classList.add('haswd'); if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; e.append(s); if (now) show(); return s;
}

// ── 한글의 첫 낱자만 다른 빛깔. 글자를 한 번 그려서 가운뎃소리의 긴 줄기(ㅣ)와 가로줄(ㅡ)을 찾고, 거기서 첫 자음을 잘라 낸다(획이 붙은 글자도 갈린다). 못 찾으면 한 빛깔로 둔다
const PX = 128, LH = 1.15, PAD = 12, FONT = `900 ${PX}px "Noto Sans KR",sans-serif`, INK = [59, 47, 37], LEAD = [239, 111, 90], MADE = new Map(), HAS = (v, ...L) => L.includes(v);
export function paint(w) {
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); g.font = FONT; const m = g.measureText(w), A = m.fontBoundingBoxAscent, D = m.fontBoundingBoxDescent; c.width = Math.ceil(m.width) + PAD * 2; c.height = Math.round(PX * LH);
  g.font = FONT; g.textBaseline = 'alphabetic'; g.fillStyle = '#000'; g.fillText(w, PAD, (c.height - A - D) / 2 + A); const I = g.getImageData(0, 0, c.width, c.height), d = I.data, X = c.width, Y = c.height, end = Math.min(X, Math.round(PAD + g.measureText(w[0]).width)), code = w.charCodeAt(0) - 0xAC00;
  const f = code >= 0 && code < 11172 ? first((x, y) => x >= 0 && x < end && y >= 0 && y < Y && d[(y * X + x) * 4 + 3] > 110, end, Y, Math.floor(code / 28) % 21, code % 28 > 0) : (x) => x < end;
  if (f) for (let k = 0; k < X * Y; k++) { const C = d[k * 4 + 3] && k % X < end && f(k % X, Math.floor(k / X)) ? LEAD : INK; d[k * 4] = C[0]; d[k * 4 + 1] = C[1]; d[k * 4 + 2] = C[2]; } return { I, X, Y, ok: !!f };
}
// at(x, y) 획이 있나 → (x, y) 가 첫 자음인가 하는 함수, 못 찾으면 null
function first(at, X, Y, v, jong) {
  let x0 = X, x1 = 0, y0 = Y, y1 = 0; for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) if (at(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const W = x1 - x0 + 1, H = y1 - y0 + 1; if (W < 20 || H < 20) return null;
  const down = (x, y) => { let n = 0; while (at(x, y + n)) n++; return n; }, wideAt = (x, y) => { let a = x, b = x; while (at(a - 1, y)) a--; while (at(b + 1, y)) b++; return [a, b]; }, tallAt = (x, y) => { let a = y, b = y; while (at(x, a - 1)) a--; while (at(x, b + 1)) b++; return b - a + 1; };
  const flat = HAS(v, 8, 12, 13, 17, 18), both = HAS(v, 9, 10, 11, 14, 15, 16, 19), TH = PX * .19; let xs = x1 + 1, foot = y1 + 1;
  if (!flat) {      // 줄기: 오른쪽에서부터 찾는다. ㅐ ㅔ ㅙ ㅞ 처럼 둘이면 그 왼쪽 것까지
    const run = (x) => { for (let y = y0; y < y0 + H * .2; y++) if (at(x, y) && !at(x, y - 1)) { const n = down(x, y); if (n >= H * (jong ? .44 : .74)) return y + n; } return 0; }; let two = HAS(v, 1, 3, 5, 7, 10, 15) ? 2 : 1, on = false;
    for (let x = x1; x > x0 + W * .4 && (two || on); x--) { const n = run(x); if (n && (on || two)) { if (!on) two--; on = true; xs = x; foot = Math.max(n, foot > y1 ? 0 : foot); } else on = false; } if (xs > x1 || two) return null;
  }
  const skip = new Set(), put = (x, y) => skip.add(y * X + x), R = xs - x0; let top = y1 + 1; if (jong && !flat && !both) { let low = 1e9; for (let y = Math.round(y0 + H * .46); y < y0 + H * .76; y++) { let n = 0; for (let x = x0; x < xs - 2; x++) if (at(x, y)) n++; if (n < low) { low = n; top = y + 1; } } }      // top 아래는 모음의 가로줄이나 받침
  if (flat || both) {      // 가로줄: 아래에서 위로 보아 처음 만나는 넓은 줄(받침이 있으면 받침 위에서부터)
    const L = both ? R : W, lim = jong ? y0 + H * (both ? .66 : .68) : y1; let bar = -1; for (let y = Math.round(lim); y > y0 + H * .22; y--) { let n = 0, best = 0; for (let x = x0; x < xs; x++) { n = at(x, y) ? n + 1 : 0; best = Math.max(best, n); } if (best >= L * (both ? .78 : .9)) bar = y; else if (bar >= 0) break; } if (bar < 0) return null; top = bar;
    if (HAS(v, 8, 9, 10, 11, 12)) for (let x = Math.round(x0 + L * .2); x < x0 + L * .8; x++) for (let y = bar - 1; at(x, y); y--) { const [a, b] = wideAt(x, y); if (b - a > TH) break; put(x, y); }      // ㅗ ㅛ 의 짧은 세로획
  } else if (HAS(v, 4, 5, 6, 7)) for (let y = y0; y < Math.min(foot, top); y++) for (let x = xs - 1; at(x, y) && x > x0; x--) { if (tallAt(x, y) > TH) break; put(x, y); }      // ㅓ ㅕ 의 짧은 가로획
  if (HAS(v, 14, 15)) for (let y = Math.round(top); y < foot; y++) for (let x = xs - 1; at(x, y); x--) put(x, y);
  // 가장자리의 옅은 점은 옆자리를 따른다
  const mine = (x, y) => x < xs - 1 && y < top - 1 && !skip.has(y * X + x) && !(!at(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => skip.has((y + b) * X + x + a))); let n = 0, all = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (at(x, y)) { all++; if (mine(x, y)) n++; } return n > all * .1 && n < all * .8 ? mine : null;
}
export async function draw(s, w) {
  try { await document.fonts.load(FONT, w); } catch (e) { /* 글꼴이 없으면 기기의 글꼴로 */ }
  if (!MADE.has(w)) { try { MADE.set(w, paint(w)); } catch (e) { return false; } } const { I, X, Y, ok } = MADE.get(w); if (!ok || s.textContent !== w) return false;
  const c = document.createElement('canvas'); c.width = X; c.height = Y; c.getContext('2d').putImageData(I, 0, 0); c.style.width = X / PX + 'em'; c.style.height = Y / PX + 'em'; c.setAttribute('aria-hidden', 'true'); s.append(c); s.classList.add('drawn'); return true;
}
