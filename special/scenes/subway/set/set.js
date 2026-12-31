// 지하철 정하기(지하철 묶음 설계 3.5): 어른이 오늘 탈 지하철을 차린다. 노선 색(여섯) · 번호(1~9) · 타는 역 · 내릴 역 · 지나는 역(없음~셋) · 끝 역 둘.
// 화면은 공용 틀(js/setup.js)이 그린다. 이 파일은 지하철의 「맞출 수 있는 것」 표와 맨 위 카드의 그림(방향 판 둘 · 가는 곳 카드 · 문 위의 띠)만 내놓는다.
// 맞춘 것은 모두 주소에 담긴다(../setup.js). 기기에 적는 것은 「이 기기에 간직하기」를 누를 때뿐이다(kedu-sp:sets:v1:subway). 밖으로 보내는 것은 없다.
import { createSetup } from '../../../js/setup.js?v=2';
import { withStair, STAIRS_BUS } from '../../../js/stairs.js?v=1';
import { demo } from '../../../js/demo.js?v=8';
import { COLORS, BASE, NAME_MAX, VIA_MAX, readSetup, setupParams, lookOf, cleanName, guessPic, josa } from '../setup.js?v=3';
import { loadPics, boardDraw, stripDraw, cardDraw } from '../draw.js?v=3';

const q = withStair(new URLSearchParams(location.search), STAIRS_BUS), S = readSetup(q, demo.get().guide || {}), SCENE = new URL('../', location.href).href;
const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); kids.forEach((k) => e.append(k)); return e; };
let P = null; loadPics('../').then((p) => { P = p; draw(null, S); });

// 맨 위 카드의 그림: 개찰구 안의 방향 판 둘(우리 쪽 · 반대쪽) + 손에 드는 가는 곳 카드 + 열차 문 위의 띠
const bL = el('canvas', { width: 1024, height: 288, className: 'board' }), bR = el('canvas', { width: 1024, height: 288, className: 'board' }), card = el('canvas', { width: 240, height: 320, className: 'card' }), strip = el('canvas', { width: 1280, height: 268, className: 'strip' });
const wrap = el('div', { className: 'subview' }, [el('div', { className: 'row' }, [el('figure', { className: 'bd' }, [el('div', { className: 'boards' }, [bL, bR]), el('figcaption', { textContent: '개찰구 안의 방향 판 둘' })]), el('figure', {}, [card, el('figcaption', { textContent: '손에 드는 가는 곳 카드' })])])]);
// 이름이 바뀌면 그림도 그 이름에 맞는 것으로 다시 짐작한다(그림을 따로 고르는 줄은 두지 않는다)
const fit = (s) => { const names = [s.from, ...s.via, s.to, s.ends[0], s.ends[1]]; s.pics = names.map((n, i) => guessPic(n, i)); };
function draw(box, s) {
  if (box && !wrap.parentNode) box.append(wrap);
  fit(s); const L = lookOf(s);
  boardDraw(bL, L, 'ours', 'L', P, 0); boardDraw(bR, L, 'other', 'R', P, 0); cardDraw(card, L, P); stripDraw(strip, L, 0, 0, P);
  wrap.setAttribute('aria-label', `${L.color.w} ${L.line}번 · ${s.from}에서 ${s.to}까지`);
}
const sayOf = (s) => `${josa(s.to, '으로', '로').replace(/역으로$/, '역으로')} 가요. ${s.via.length + 1} 정거장이에요.`;
const name = (k, label, hint, get, set) => ({ k, name: label, kind: 'text', max: NAME_MAX, hint, get, set });
const via = (i) => name('via' + (i + 1), ['지나는 역 1', '지나는 역 2', '지나는 역 3'][i], '없음', (s) => s.via[i] || '', (s, v) => { const t = cleanName(v), a = s.via.slice(); if (t) { a[Math.min(i, a.length)] = t; } else a.splice(i, 1); s.via = a.filter(Boolean).slice(0, VIA_MAX); });
// 묶음 넷(설계 3.6): 누르면 그 묶음의 값이 아래 줄들에 놓인다. 그 뒤에 하나씩 고쳐도 된다
const PACK = {
  one: { name: '한 정거장', put: (s) => { s.via = []; s.seat = ''; s.odd = ''; s.other = 0; if (s.level === 3) s.level = 2; } },
  three: { name: '세 정거장', put: (s) => { if (s.via.length !== 2) s.via = BASE.via.slice(); s.seat = ''; s.odd = ''; s.other = 0; if (s.level === 3) s.level = 2; } },
  dir: { name: '방향 고르기', put: (s) => { s.level = 3; s.other = 1; s.press = 'find'; s.seat = ''; s.odd = ''; } },
  stand: { name: '서서 가기', put: (s) => { s.seat = 'none'; s.odd = ''; s.other = 0; if (s.level === 3) s.level = 2; } },
};
const packOf = (s) => (s.level === 3 ? 'dir' : s.seat === 'none' ? 'stand' : s.odd ? '' : s.via.length === 0 ? 'one' : s.via.length === 2 ? 'three' : '');
const WHAT = {
  press: { one: '화면 어디를 눌러도 다음으로 넘어가요.', find: '카드 대는 곳 · 방향 판 · 문 · 자리처럼 눌러야 할 곳을 찾아서 눌러요.' },
  card: { on: '「지하철을 타고 가요」 그림이 화면 왼쪽 위에 늘 보여요.', first: '할 일 카드를 시작할 때만 보여 줘요.', off: '할 일 카드를 보여 주지 않아요.' },
  text: { 0: '화면 아래에 글을 적지 않아요. 그림과 소리로만 알려요.', word: '화면 아래에 낱말 하나를 적어요. 「카드」 「방향」', sentence: '화면 아래에 문장으로 적어요. 「카드를 대요」' },
  voice: { 0: '할 일을 소리로 읽어 주지 않아요.', 1: '할 일을 소리로 읽어 줘요. 직접 넣은 이름은 기기 목소리로 읽어요.' },
  ask: { always: '물어보기 단추가 늘 보여요.', stuck: '오래 가만히 있을 때만 물어보기 단추가 나와요.', off: '물어보기 단추가 나오지 않아요.' },
};
const g = (k, label, opts) => ({ k, name: label, kind: 'seg', opts, get: (s) => s.guide[k], set: (s, v) => { s.guide[k] = v; }, what: (s) => WHAT[k][s.guide[k]] });
const DO = { all: '처음부터 끝까지', in: '타기까지', ride: '타고 가서 내리기', out: '내려서 나가기' }, ODD = { '': '없음', crowd: '붐비는 날', card: '카드가 안 찍히는 날' };
createSetup({
  title: '지하철 정하기', where: '지하철 타고 가기', scene: SCENE, q, S, params: setupParams, read: (p) => readSetup(p, {}), stairs: STAIRS_BUS,
  hero: { title: '오늘 탈 지하철', draw, name: (s) => `${lookOf(s).color.w} ${s.line}번 · ${s.from} → ${s.to}`, say: sayOf },
  side: [
    { k: 'color', name: '노선 색', kind: 'pick', opts: COLORS.map((c) => ({ v: c.k, name: c.w, img: `../img/steps/${c.k}_board.jpg` })) },
    { k: 'line', name: '노선 번호', kind: 'num', min: 1, max: 9, unit: '번' },
    name('from', '타는 역', BASE.from, (s) => s.from, (s, v) => { s.from = cleanName(v) || BASE.from; }),
    name('to', '내릴 역', BASE.to, (s) => s.to, (s, v) => { const t = cleanName(v) || BASE.to; if (s.ends[0] === s.to) s.ends[0] = t; s.to = t; }),
  ],
  rows: [
    { k: 'pack', name: '묶음', kind: 'seg', opts: Object.entries(PACK).map(([k, p]) => [k, p.name]), get: packOf, set: (s, v) => PACK[v].put(s) },
    { k: 'today', name: '오늘 하는 것', kind: 'seg', opts: Object.entries(DO) },
    { k: 'seat', name: '자리', kind: 'seg', opts: [['', '있는 날'], ['none', '없는 날']] },
    { k: 'odd', name: '뜻밖의 일', kind: 'seg', opts: Object.entries(ODD) },
    { k: 'other', name: '반대쪽 열차', kind: 'seg', opts: [['0', '안 옴'], ['1', '먼저 옴']], get: (s) => String(s.level === 3 ? 1 : 0), set: (s, v) => { if (v === '1') { s.level = 3; s.other = 1; s.press = 'find'; } else { s.other = 0; if (s.level === 3) s.level = 2; } } },
  ],
  folds: [
    { id: 'ends', title: '지나는 역 · 방향 판의 끝 역', lead: '지나는 역은 없음에서 셋까지 넣습니다(칸을 비우면 없는 것). 방향 판의 끝 역은 진짜 역의 판에 적힌 이름을 넣으면 화면과 같아집니다.',
      label: (s) => `지나는 역: ${s.via.length ? s.via.join(' · ') : '없음'} · 방향 판: ${s.ends[0]} 가는 쪽`,
      rows: [{ ...via(0), what: (s) => `${s.via.length + 1} 정거장을 가요.` }, via(1), via(2),
        { ...name('end1', '우리가 가는 쪽', BASE.ends[0], (s) => s.ends[0], (s, v) => { s.ends[0] = cleanName(v) || s.to; }), what: (s) => `「${s.ends[0]} 가는 쪽」 판이 우리 방향이에요.` },
        { ...name('end2', '반대쪽', BASE.ends[1], (s) => s.ends[1], (s, v) => { s.ends[1] = cleanName(v) || BASE.ends[1]; }), what: (s) => `「${s.ends[1]} 가는 쪽」 판은 다른 방향이에요.` }] },
    { id: 'fold', title: '더 맞추기', lead: '아이에게 맞게 누르는 방법과 화면에 보이는 것을 바꿉니다.',
      label: (s) => '더 맞추기: ' + [{ one: '어디든 눌러도 됨', find: '찾아서 누르기' }[s.press], { 0: '글씨 없음', word: '낱말', sentence: '문장' }[s.guide.text], s.guide.voice === '1' ? '말소리 켬' : '말소리 끔'].join(' · '),
      rows: [{ k: 'press', name: '누르는 방법', kind: 'seg', opts: [['one', '어디든 눌러도 됨'], ['find', '찾아서 누르기']], get: (s) => s.press, set: (s, v) => { s.press = v; if (v === 'one') { s.level = 1; s.other = 0; } else if (s.level === 1) s.level = 2; }, what: (s) => WHAT.press[s.press] },
        g('card', '할 일 카드', [['on', '보이기'], ['first', '처음에만'], ['off', '안 보이기']]), g('text', '글씨', [['0', '없음'], ['word', '낱말'], ['sentence', '문장']]), g('voice', '말소리', [['0', '끔'], ['1', '켬']]), g('ask', '물어보기', [['always', '늘 보이기'], ['stuck', '막힐 때만'], ['off', '없음']])] }],
  more: [{ id: 'tocard', name: '가는 길 카드', go: (addr) => { const u = new URL('../card/', location.href); u.search = new URL(addr).search; location.href = u.href; } }],
  sum: (s) => { const L = lookOf(s); return [`노선: ${L.color.w} ${s.line}번`, `타는 역: ${s.from}`, ...(s.via.length ? [`지나는 역: ${s.via.join(' · ')}`] : []), `내릴 역: ${s.to}`, `방향 판: ${s.ends[0]} 가는 쪽`, `오늘 하는 것: ${DO[s.today]}`, ...(s.seat === 'none' ? ['자리가 없는 날(손잡이를 잡고 가요)'] : []), ...(s.odd ? [ODD[s.odd]] : []), ...(s.level === 3 ? [`반대쪽(${s.ends[1]} 가는) 열차가 먼저 와요`] : [])]; },
  keep: { key: 'kedu-sp:sets:v1:subway', fallback: '지하철', name: (s) => `${lookOf(s).color.w}${s.line} ${s.to}`.slice(0, 16) },
  css: `
.subview { width: 100%; height: 100%; min-height: 0; display: flex; flex-direction: column; gap: clamp(6px, 1.2vh, 12px); justify-content: center; }
.subview .row { flex: 1 1 auto; min-height: 0; display: flex; gap: clamp(10px, 1.4vw, 20px); align-items: center; justify-content: center; }
.subview figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 0; min-width: 0; }
.subview .bd { flex: 1 1 auto; } .subview .boards { display: flex; flex-direction: column; gap: 6px; width: 100%; }
.subview .board { width: 100%; max-height: 16vh; object-fit: contain; height: auto; aspect-ratio: 32 / 9; border-radius: 8px; border: 1px solid rgba(31, 42, 48, 0.2); }
.subview figcaption { font-size: clamp(13.5px, 1.6vh, 15.5px); font-weight: 600; color: rgba(31, 42, 48, 0.68); white-space: nowrap; }
.subview .card { height: clamp(96px, 22vh, 230px); width: auto; aspect-ratio: 3 / 4; border-radius: 10px; box-shadow: 0 4px 14px rgba(31, 42, 48, 0.28); }
.subview .st { flex: 0 0 auto; } .subview .strip { width: min(100%, 720px); height: auto; aspect-ratio: 1280 / 268; border-radius: 10px; border: 1px solid rgba(31, 42, 48, 0.16); }
`,
});
document.title = '지하철 정하기 · 지하철 타고 가기';
