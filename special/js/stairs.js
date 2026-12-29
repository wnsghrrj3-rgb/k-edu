// 계단 셋(지하철 묶음 설계 2.1): 쉬움 / 보통 / 스스로. 어른이 스위치를 하나씩 맞추지 않아도 되게, 한 번 누르면 그 계단의 값이 같이 놓인다.
//   주소 ?step=1|2|3. 낱낱의 값이 주소에 있으면 그것이 이긴다(계단은 주소에 없는 값만 채운다). ?step 이 없는 옛 주소는 예전 그대로다.
//   장면은 계단마다의 값 표(T)만 내놓는다:
//     T.base   낱낱이 고칠 수 있는 값의 처음 값(주소의 열쇠 → 값. '' 는 「주소에 적지 않음」)
//     T.steps  { 1: {열쇠: 값…}, 2: …, 3: … }   base 에 없는 열쇠(wait · next)는 계단만이 정한다
//     T.guess  (q) → ?step 이 없는 주소가 어느 계단쯤인가(올려 볼까요 · 기록에 쓴다)
//   올려 볼까요: 이 창에서 같은 장면 · 같은 계단을 두 판 이어서 모든 단계를 도움 0~1 로 마치면 어른 판에 한 줄. 스스로 올리지 않는다. 아이 화면에는 아무것도 없다.
export const STAIR_NAME = ['', '쉬움', '보통', '스스로'];
export const HELP_NAME = ['혼자', '살짝 알려 줌', '길을 알려 줌', '먼저 보여 줌'];      // 도움 0 기다림 · 1 밝힘 · 2 발자국과 짧은 말 · 3 본보기
export const stairOf = (q) => { const n = Math.round(+q.get('step')); return n >= 1 && n <= 3 ? n : 0; };
const levelGuess = (q) => Math.max(1, Math.min(3, +q.get('level') || (q.get('ease') === 'find' ? 2 : 1)));

// 맞추기 한 장이 없는 장면들(텃밭 · 병원 · 미용실 · 횡단보도)이 같이 쓰는 표. 수준 층 3은 그 장면의 「살펴보고 정하기」 하나다
export const STAIRS_COMMON = {
  base: { level: '', ease: '', card: 'on', text: 'word', voice: '1', ask: 'stuck' },
  steps: {
    1: { level: '', ease: '', card: 'on', text: 'word', voice: '1', ask: 'always', wait: '3' },
    2: { level: '2', ease: '', card: 'first', text: 'word', voice: '1', ask: 'always', wait: '8' },
    3: { level: '3', ease: '', card: 'off', text: '0', voice: '0', ask: 'stuck', wait: '15' },
  },
  guess: levelGuess,
};
// 버스: 위와 같고 「다음」 단추가 쉬움에만 있다. 스스로에서는 다른 버스가 먼저 온다(수준 층 3)
export const STAIRS_BUS = { base: STAIRS_COMMON.base, steps: { 1: { ...STAIRS_COMMON.steps[1], next: '1' }, 2: { ...STAIRS_COMMON.steps[2], next: '0' }, 3: { ...STAIRS_COMMON.steps[3], next: '0' } }, guess: levelGuess };
// 편의점(문구점 · 마트도 같은 표): 고르기와 뜻밖의 일이 더 있다. 스스로는 눈높이 화면(?level=3)
export const STAIRS_STORE = {
  base: { ease: '', level: '', card: 'on', text: 'word', voice: '1', ask: 'stuck', pick: 'adult', of: '3', odd: '' },
  steps: {
    1: { ease: 'one', level: '', card: 'on', text: 'word', voice: '1', ask: 'always', pick: 'adult', of: '3', odd: '', wait: '3', next: '1' },
    2: { ease: '', level: '', card: 'first', text: 'word', voice: '1', ask: 'always', pick: 'child', of: '2', odd: '', wait: '8', next: '0' },
    3: { ease: '', level: '3', card: 'off', text: '0', voice: '0', ask: 'stuck', pick: 'child', of: '3', odd: 'sold', wait: '15', next: '0' },
  },
  guess: (q) => (q.get('ease') === 'one' ? 1 : q.get('level') === '3' ? 3 : 2),
};

// 주소의 값들에 계단의 값을 채운다(주소에 없는 열쇠만). 장면은 맨 처음에 이것을 거친 q 를 읽는다
export function withStair(q, T) { const n = stairOf(q); if (!n || !T) return q; for (const [k, v] of Object.entries(T.steps[n])) if (!q.has(k) && v !== '') q.set(k, v); return q; }
// 장면의 맨 처음에 한 번: 주소를 읽어 계단을 채우고, 지금 계단을 창에 적어 둔다(기록이 읽는다)
export function useStair(T, q = new URLSearchParams(location.search)) { const set = stairOf(q); withStair(q, T); window.__kStair = { n: set || (T.guess ? T.guess(q) : 0), set, T }; return q; }
export const stairNow = () => (window.__kStair && window.__kStair.n) || 0;
// 맞춘 값의 주소(처음 값과 다른 것만 적힌 p)를 계단 n 에 맞춰 고친다: 계단의 값과 같은 것은 빼고, 다른 것은 또렷이 적는다(처음 값이라도)
export function stairParams(p, n, T) { if (!n || !T) return p; for (const k of Object.keys(T.base)) { const ev = p.has(k) ? p.get(k) : T.base[k], sv = T.steps[n][k] ?? ''; if (ev === sv) p.delete(k); else p.set(k, ev); } p.set('step', String(n)); return p; }
// 계단을 바꿔 다시 여는 주소: 계단이 정하는 값들을 지우고 ?step 만 바꾼다
export function stairSwap(p, n, T) { for (const k of Object.keys(T.steps[1])) p.delete(k); p.set('step', String(n)); return p; }
// 지금 값(처음 값과 다른 것만 적힌 p)이 어느 계단과 꼭 같은가. 없으면 0
export function stairMatch(p, T) { for (const n of [1, 2, 3]) if (Object.keys(T.base).every((k) => (p.has(k) ? p.get(k) : T.base[k]) === (T.steps[n][k] ?? ''))) return n; return 0; }

// 올려 볼까요 / 내려 볼까요: 맨 끝의 두 판이 같은 장면 · 같은 계단일 때만
const topHelp = (r) => Math.max(0, ...((r && r.steps) || []).map((s) => s.help || 0));
const sameRun = (r, scene, stair, kind) => r && r.scene === scene && (r.stair || 0) === stair && (r.kind || '') === (kind || '');
export function stairAdvice(runs, scene, stair, kind = '') {
  const a = runs[runs.length - 1], b = runs[runs.length - 2]; if (!stair || !sameRun(a, scene, stair, kind) || !sameRun(b, scene, stair, kind)) return '';
  if (stair < 3 && topHelp(a) <= 1 && topHelp(b) <= 1) return 'up';
  if (stair > 1 && topHelp(a) >= 3 && topHelp(b) >= 3) return 'down';
  return '';
}
export const ADVICE = { up: '다음에는 한 계단 위로 해 볼까요', down: '한 계단 아래로 해 볼까요' };
// 「다음에 해 볼 것」 한 줄(오늘 한 것 한 장이 쓴다)
export const nextLine = (runs, scene, stair, kind = '') => { const a = stairAdvice(runs, scene, stair, kind); return a === 'up' ? `다음에는 「${STAIR_NAME[stair + 1]}」 계단으로 해 볼까요` : a === 'down' ? `다음에는 「${STAIR_NAME[stair - 1]}」 계단으로 해 볼까요` : stair ? `「${STAIR_NAME[stair]}」 계단으로 한 번 더 해 봐요` : '같은 방법으로 한 번 더 해 봐요'; };

const CSS = `
.st-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-family: system-ui, 'Malgun Gothic', sans-serif; color: #1f2a30; }
.st-row .lab { font-weight: 800; font-size: 15px; }
.st-seg { display: flex; border-radius: 12px; overflow: hidden; border: 1px solid rgba(31, 42, 48, 0.3); background: #fff; }
.st-seg button { min-height: 44px; min-width: 4.6em; padding: 4px 14px; border: 0; border-left: 1px solid rgba(31, 42, 48, 0.16); background: #fff; color: #1f2a30; font: 700 15.5px system-ui, 'Malgun Gothic', sans-serif; cursor: pointer; }
.st-seg button:first-child { border-left: 0; }
.st-seg button[aria-pressed="true"] { background: #2f7f86; color: #fff; }
.st-seg button:focus-visible, .st-box button:focus-visible, .st-box a:focus-visible { outline: 3px solid #f2c14e; outline-offset: -3px; }
.st-row .say { flex: 1 1 12em; font-size: 14px; font-weight: 600; color: rgba(31, 42, 48, 0.74); word-break: keep-all; }
.st-box { margin: 0 0 12px; padding: 10px 12px 12px; border-radius: 14px; background: #f3f6f5; border: 1px solid rgba(31, 42, 48, 0.14); font-family: system-ui, 'Malgun Gothic', sans-serif; color: #1f2a30; text-align: left; clear: both; }
.st-box h3 { margin: 0 0 6px; font-size: 15px; }
.st-box .advice { margin: 0 0 8px; padding: 7px 10px; border-radius: 10px; background: #fff1c2; border: 1px solid #e5c766; font-size: 15px; font-weight: 800; word-break: keep-all; }
.st-box .btns { display: flex; gap: 8px; }
.st-box .btns button { flex: 1 1 0; min-height: 44px; padding: 4px 8px; border-radius: 12px; border: 1px solid rgba(31, 42, 48, 0.3); background: #fff; color: #1f2a30; font: 700 14.5px system-ui, 'Malgun Gothic', sans-serif; cursor: pointer; }
.st-box .btns button.main { background: #2f7f86; border-color: #2f7f86; color: #fff; }
.st-box .btns button:disabled { opacity: 0.4; cursor: default; }
.st-box .today { display: block; margin-top: 8px; min-height: 44px; padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(31, 42, 48, 0.3); background: #fff; color: #1f2a30; font: 700 14.5px system-ui, 'Malgun Gothic', sans-serif; text-align: center; text-decoration: none; box-sizing: border-box; }
`;
const css = () => { if (document.getElementById('st-css')) return; const s = document.createElement('style'); s.id = 'st-css'; s.textContent = CSS; document.head.append(s); };
const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); kids.forEach((k) => e.append(k)); return e; };
const SAY = ['', '어디든 눌러도 돼요. 도움이 바로 나와요.', '곳을 찾아 눌러요. 도움은 조금 기다렸다 나와요.', '카드와 글 없이 해요. 도움은 오래 기다렸다 나와요.'];

// 한 줄 「계단  쉬움 / 보통 / 스스로」. now() 지금 계단(0 이면 눌린 것이 없다) · pick(n) 눌렀을 때
export function stairRow(o) {
  css(); const seg = el('div', { className: 'st-seg', role: 'group', ariaLabel: '계단' }), say = el('span', { className: 'say' });
  for (const n of [1, 2, 3]) { const b = el('button', { type: 'button', textContent: STAIR_NAME[n], onclick: () => { o.pick(n); paint(); } }); b.dataset.step = String(n); seg.append(b); }
  const paint = () => { const n = o.now(); [...seg.children].forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.step === n))); say.textContent = o.say === false ? '' : SAY[n] || ''; };
  const row = el('div', { className: 'st-row' + (o.cls ? ' ' + o.cls : ''), id: o.id || 'stairs' }, [el('span', { className: 'lab', textContent: '계단' }), seg, ...(o.say === false ? [] : [say])]); paint(); row.paint = paint; return row;
}
// 소개 판의 한 줄(맞추기 한 장이 없는 장면): 누르면 그 계단으로 이 장면을 다시 연다
export function stairIntro(host, T, mode = '') {
  if (!host) return null; const k = window.__kStair || { n: 0, set: 0 };
  const row = stairRow({ id: 'stairs', now: () => k.set || k.n, pick: (n) => { const u = new URL(location.href); stairSwap(u.searchParams, n, T); if (mode) u.searchParams.set('mode', mode); location.replace(u.href); } }); host.append(row); return row;
}
// 끝 화면의 어른 손잡이 판에 넣는 상자: 지금 계단 · (두 판 뒤) 한 줄 · 한 계단 위로 / 아래로 · 오늘 한 것 한 장
//   o: { scene, kind, runs, T, mode, today(주소) }
export function stairBox(o) {
  css(); const stair = stairNow(), adv = stairAdvice(o.runs || [], o.scene, stair, o.kind || '');
  const go = (n) => { const u = new URL(location.href); stairSwap(u.searchParams, n, o.T); if (o.mode) u.searchParams.set('mode', o.mode); location.href = u.href; };
  const up = el('button', { type: 'button', textContent: '한 계단 위로', disabled: stair >= 3, className: adv === 'up' ? 'main' : '', onclick: () => go(stair + 1) }), down = el('button', { type: 'button', textContent: '한 계단 아래로', disabled: stair <= 1, className: adv === 'down' ? 'main' : '', onclick: () => go(stair - 1) }); up.dataset.st = 'up'; down.dataset.st = 'down';
  const box = el('div', { className: 'st-box', id: 'st-box' }, [el('h3', { textContent: `지금 계단: ${STAIR_NAME[stair] || '없음'}` }), ...(adv ? [el('p', { className: 'advice', id: 'st-advice', textContent: ADVICE[adv] })] : []), el('div', { className: 'btns' }, [down, up]), ...(o.today ? [el('a', { className: 'today', id: 'st-today', href: o.today, textContent: '오늘 한 것 한 장' })] : [])]);
  box.dataset.advice = adv; return box;
}
