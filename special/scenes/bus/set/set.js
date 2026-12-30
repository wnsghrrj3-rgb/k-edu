// 버스 정하기(골라 사기 설계 11장): 어른이 오늘 탈 버스를 차린다. 번호(1~99) · 색(넷) · 내릴 곳 이름 · 지나는 곳 이름 둘.
// 화면은 공용 틀(js/setup.js)이 그린다. 이 파일은 버스의 「맞출 수 있는 것」 표와, 맨 위 카드의 그림(버스 · 번호 판 · 정류장 띠)만 내놓는다.
// 맞춘 것은 모두 주소에 담긴다(../setup.js). 기기에 적는 것은 「이 기기에 간직하기」를 누를 때뿐이다(kedu-sp:sets:v1:bus). 밖으로 보내는 것은 없다.
import { createSetup } from '../../../js/setup.js?v=2';
import { withStair, STAIRS_BUS } from '../../../js/stairs.js?v=1';
import { demo } from '../../../js/demo.js?v=8';
import { COLORS, BASE, NAME_MAX, NUM_MAX, readSetup, setupParams, lookOf, sayOf, cleanName } from '../setup.js?v=2';
import { plateDraw, stripDraw } from '../draw.js?v=4';

const q = withStair(new URLSearchParams(location.search), STAIRS_BUS), S = readSetup(q, demo.get().guide || {}), SCENE = new URL('../', location.href).href;
const PLATE = await fetch('../img/set/plate.json?v=1').then((r) => r.json()).catch(() => ({ x: 0.5077, y: 0.3942, w: 0.12, h: 0.1084 }));
const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); kids.forEach((k) => e.append(k)); return e; };

// 맨 위 카드의 그림: 정류장에 선 우리 버스(장면에서 찍은 그림, 색마다 한 장) 위에 지금 번호의 판을 그 자리에 겹쳐 그리고, 옆에 손에 드는 번호 카드, 아래에 버스 안의 정류장 띠
const bus = el('img', { alt: '' }), plate = el('canvas', { width: 384, height: 256, className: 'plate' }), card = el('canvas', { width: 240, height: 320, className: 'card' }), strip = el('canvas', { width: 1024, height: 128, className: 'strip' });
const shot = el('div', { className: 'shot' }, [bus, plate]), wrap = el('div', { className: 'busview' }, [el('div', { className: 'row' }, [shot, el('figure', {}, [card, el('figcaption', { textContent: '손에 드는 번호 카드' })])]), el('figure', { className: 'st' }, [strip, el('figcaption', { textContent: '버스 안 창 위의 정류장 띠' })])]);
Object.assign(plate.style, { left: (PLATE.x - PLATE.w * 0.03) * 100 + '%', top: (PLATE.y - PLATE.h * 0.04) * 100 + '%', width: PLATE.w * 1.06 * 100 + '%', height: PLATE.h * 1.26 * 100 + '%' });      // 찍힌 판을 넉넉히 덮는다(판의 틀까지)
function draw(box, s) {
  if (!wrap.parentNode) box.append(wrap);
  const L = lookOf(s), src = `../img/set/bus_${s.color}.jpg`; if (!bus.src.endsWith(src.slice(2))) bus.src = src;
  plateDraw(plate, L.ours, 'tall'); plateDraw(card, L.ours, 'card'); stripDraw(strip, 0, 0, { ...L, named: true });      // 이 화면에서는 이름을 늘 적어 보인다(무엇을 맞추는지 보이게)
  shot.setAttribute('aria-label', `${L.ours.name} 버스`);
}
const name = (k, i, label, hint) => ({ k, name: label, kind: 'text', max: NAME_MAX, hint, get: (s) => (i == null ? s.to : s.via[i]), set: (s, v) => { const t = cleanName(v); if (i == null) s.to = t || BASE.to; else s.via[i] = t || BASE.via[i]; } });
const WHAT = {
  press: { one: '화면 어디를 눌러도 다음으로 넘어가요.', find: '번호 판 · 문 · 카드 대는 곳 · 벨처럼 눌러야 할 곳을 찾아서 눌러요. 못 찾으면 「다음」 단추를 눌러도 돼요.' },
  card: { on: '「버스를 타고 가요」 그림이 화면 왼쪽 위에 늘 보여요.', first: '할 일 카드를 시작할 때만 보여 줘요.', off: '할 일 카드를 보여 주지 않아요.' },
  text: { 0: '화면 아래에 글을 적지 않아요. 그림과 소리로만 알려요.', word: '화면 아래에 낱말 하나를 적어요. 「번호」 「벨」', sentence: '화면 아래에 문장으로 적어요. 「벨을 한 번 눌러요」' },
  voice: { 0: '할 일을 소리로 읽어 주지 않아요.', 1: '할 일을 소리로 읽어 줘요. 직접 넣은 이름은 기기 목소리로 읽어요.' },
  ask: { always: '어른에게 물어보기 단추가 늘 보여요.', stuck: '오래 가만히 있을 때만 물어보기 단추가 나와요.', off: '물어보기 단추가 나오지 않아요.' },
};
const g = (k, label, opts) => ({ k, name: label, kind: 'seg', opts, get: (s) => s.guide[k], set: (s, v) => { s.guide[k] = v; }, what: (s) => WHAT[k][s.guide[k]] });
createSetup({
  title: '버스 정하기', where: '버스 타고 가기', scene: SCENE, q, S, params: setupParams, read: (p) => readSetup(p, {}), stairs: STAIRS_BUS,
  hero: { title: '오늘 탈 버스', draw, name: (s) => `${lookOf(s).ours.name} · 내릴 곳 ${s.to}`, say: sayOf },
  side: [
    { k: 'num', name: '버스 번호', kind: 'num', min: 1, max: NUM_MAX, unit: '번' },
    { k: 'color', name: '버스 색', kind: 'pick', opts: COLORS.map((c) => ({ v: c.k, name: c.w, img: `../img/set/bus_${c.k}.jpg` })) },
    name('to', null, '내릴 곳', BASE.to),
    name('via1', 0, '지나는 곳 첫째', BASE.via[0]), name('via2', 1, '지나는 곳 둘째', BASE.via[1]),
  ],
  rows: [
    { k: 'today', name: '오늘 하는 것', kind: 'seg', opts: [['on', '타기까지'], ['off', '내리기만'], ['all', '처음부터 끝까지']] },
    { k: 'seat', name: '자리', kind: 'seg', opts: [['', '있는 날'], ['none', '없는 날']] },
    { k: 'other', name: '다른 버스', kind: 'seg', opts: [['0', '안 옴'], ['1', '먼저 옴']], get: (s) => String(s.other ? 1 : 0), set: (s, v) => { s.other = v === '1' ? 1 : 0; } },
  ],
  folds: [{ id: 'fold', title: '더 맞추기', lead: '아이에게 맞게 누르는 방법과 화면에 보이는 것을 바꿉니다. 어느 방법에서든 화면 오른쪽에 「다음」 단추가 있어서, 누르면 지금 할 일이 한 번 나아갑니다.',
    label: (s) => '더 맞추기: ' + [{ one: '어디든 눌러도 됨', find: '찾아서 누르기' }[s.press], { 0: '글씨 없음', word: '낱말', sentence: '문장' }[s.guide.text], s.guide.voice === '1' ? '말소리 켬' : '말소리 끔'].join(' · '),
    rows: [{ k: 'press', name: '누르는 방법', kind: 'seg', opts: [['one', '어디든 눌러도 됨'], ['find', '찾아서 누르기']], what: (s) => WHAT.press[s.press] },
      g('card', '할 일 카드', [['on', '보이기'], ['first', '처음에만'], ['off', '안 보이기']]), g('text', '글씨', [['0', '없음'], ['word', '낱말'], ['sentence', '문장']]), g('voice', '말소리', [['0', '끔'], ['1', '켬']]), g('ask', '물어보기', [['always', '늘 보이기'], ['stuck', '막힐 때만'], ['off', '없음']])] }],
  sum: (s) => { const L = lookOf(s); return [`탈 버스: ${L.ours.name}`, `지나는 곳: ${s.via[0]} · ${s.via[1]}`, `내릴 곳: ${s.to}`, `오늘 하는 것: ${{ on: '타기까지', off: '내리기만', all: '처음부터 끝까지' }[s.today]}`, ...(s.seat === 'none' ? ['자리가 없는 날(기둥을 잡고 가요)'] : []), ...(s.other ? [`다른 버스(${L.other.name})가 먼저 와요`] : [])]; },
  keep: { key: 'kedu-sp:sets:v1:bus', fallback: '버스', name: (s) => `${lookOf(s).ours.name} ${s.to}`.slice(0, 16) },
  css: `
.busview { width: 100%; height: 100%; min-height: 0; display: flex; flex-direction: column; gap: clamp(6px, 1.2vh, 12px); justify-content: center; }
.busview .row { flex: 1 1 auto; min-height: 0; display: flex; gap: clamp(10px, 1.4vw, 20px); align-items: center; justify-content: center; }
.busview .shot { position: relative; flex: 0 1 auto; height: 100%; max-height: min(40vh, 470px); aspect-ratio: 4 / 3; border-radius: 14px; overflow: hidden; background: #dfe5e8; }
.busview .shot img { width: 100%; height: 100%; object-fit: cover; display: block; }
.busview .plate { position: absolute; display: block; box-shadow: 0 0 0 2px rgba(20, 24, 27, 0.9); }
.busview figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 4px; min-height: 0; }
.busview figcaption { font-size: clamp(13.5px, 1.6vh, 15.5px); font-weight: 600; color: rgba(31, 42, 48, 0.68); white-space: nowrap; }
.busview .card { height: clamp(96px, 22vh, 250px); width: auto; aspect-ratio: 3 / 4; border-radius: 10px; box-shadow: 0 4px 14px rgba(31, 42, 48, 0.28); }
.busview .st { flex: 0 0 auto; } .busview .strip { width: min(100%, 780px); height: auto; aspect-ratio: 8 / 1; border-radius: 10px; border: 1px solid rgba(31, 42, 48, 0.16); }
@media (max-width: 760px) { .busview .shot { max-height: none; height: auto; width: 62%; } }
`,
});
document.title = '버스 정하기 · 버스 타고 가기';
