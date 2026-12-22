// /kids/parent/ — 부모 기록. 어른 단추를 꾹 눌러 들어온다. 이 화면만 글이 있다.
// 40번 문서 14절의 일곱: 오늘 · 어디까지 · 조금 더 익히는 중 · 집에서 해 볼 것 · 증서 · 설정 · 맨 아래 한 줄
// 점수 · 틀린 횟수 · 걸린 시간은 보여 주지 않는다(남기지도 않는다).
import { el, loadData, today, go } from './kit.js';
import * as voice from './voice_pick.js';
import { load, save, kept, keep, reset } from './state.js';
import { applySettings } from './settings.js';
import { josa, LISTEN } from './lines.js';
import { certs, puzzleBoard } from './reward.js';
import { certSvg } from '../art/cert.js';

const D = await loadData(); await voice.init();
let state = load(); applySettings(state); const day = today();
if (!state.buddy) go('../isle/');
const root = document.getElementById('app');
const h = (tag, props, kids) => el(tag, props, kids);
const sec = (title, kids) => h('section', {}, [h('h2', { textContent: title }), ...[].concat(kids)]);
const lessonName = (id) => (D.lesson(id) || {}).name || id;

function draw() {
  root.replaceChildren();
  root.append(h('header', {}, [h('a', { href: '../isle/', cls: 'back', textContent: '← 아이 화면으로' }), h('h1', { textContent: `${state.buddy.name}${josa(state.buddy.name, '과', '와')} 함께한 기록` })]));
  // 1. 오늘
  const todays = Object.entries(state.lessons).filter(([, L]) => L.last === day).map(([id]) => id);
  root.append(sec('오늘', todays.length ? h('ul', {}, todays.map((id) => h('li', {}, [h('b', { textContent: lessonName(id) }), h('span', { textContent: (state.lessons[id].stars > 0) ? ((D.lesson(id) || {}).can_do || '') : '끝까지 해 봤어요 · 조금 더 익히는 중' })])))
    : h('p', { cls: 'muted', textContent: '오늘은 아직 한 놀이가 없어요.' })));
  // 2. 어디까지
  root.append(sec('어디까지', ['math', 'korean', 'english'].filter((s) => { const g = D.stages.find((x) => x.subject === s && x.n === 1); return g && g.lessons.length; }).map((s) => {      // 차시가 있는 섬만(영어는 관문 6부터)
    const st = D.stages.find((g) => g.subject === s && g.n === 1), done = st.lessons.filter((id) => (state.lessons[id] || {}).stars > 0 || (state.lessons[id] || {}).forced).length;
    const at = Math.min(st.lessons.length, done + 1);
    return h('div', { cls: 'where' }, [h('p', {}, [h('b', { textContent: D.subjects[s].name }), h('span', { textContent: ` ${st.n}단계 「${st.name}」 · ${st.cells && st.cells > st.lessons.length ? `${st.cells}개 놀이 가운데 지금 만든 ${st.lessons.length}개 · ${done >= st.lessons.length ? '다 했어요' : `${at}번째 놀이`}` : `${st.lessons.length}개 놀이 가운데 ${at}번째 놀이`}` })]), h('div', { cls: 'bar' }, [h('i', { style: `width:${Math.round((done / st.lessons.length) * 100)}%` })])]);
  })));
  // 3. 조금 더 익히는 중
  const sprout = Object.entries(state.lessons).filter(([, L]) => L.sprout && !(L.stars > 0)).map(([id]) => id);
  root.append(sec('조금 더 익히는 중', sprout.length ? [h('ul', {}, sprout.map((id) => h('li', {}, [h('b', { textContent: lessonName(id) })]))), h('p', { cls: 'muted', textContent: '되풀이에 더 자주 나와요. 따로 시키지 않으셔도 됩니다.' })]
    : h('p', { cls: 'muted', textContent: '지금은 없어요.' })));
  // 4. 집에서 해 볼 것
  const recent = state.recent || Object.keys(state.lessons).pop(), ht = recent && (D.lesson(recent) || {}).home_try;
  root.append(sec('집에서 해 볼 것', h('p', { textContent: ht || '놀이를 하고 나면 여기에 한 줄이 생겨요.' })));
  // 5. 증서: 넘은 고비 판마다 한 장. 크게 보고, 인쇄하거나 그림으로 저장한다
  const cs = certs(state, D.stages);
  root.append(sec('증서', cs.length ? cs.map((c) => {
    const stg = D.stage(c.stage), pb = puzzleBoard(stg.cells || stg.lessons.length, stg.hero);
    const text = certSvg({ subject: c.subject, stage: c.stage, kind: state.buddy.kind, wear: state.buddy.wear || {}, can_do: c.can_do, day: c.day, name: state.buddy.name, cols: pb.cols, rows: pb.rows });
    const box = h('div', { cls: 'cert' }, [h('div', { cls: 'cert-pic', html: text })]);
    const pr = h('button', { type: 'button', cls: 'btn', textContent: '인쇄하기' }), sv = h('button', { type: 'button', cls: 'btn', textContent: '그림으로 저장' });
    pr.addEventListener('click', () => { document.body.classList.add('print-one'); box.classList.add('printing'); window.print(); setTimeout(() => { document.body.classList.remove('print-one'); box.classList.remove('printing'); }, 500); });
    sv.addEventListener('click', () => {      // 증서 그림을 1600×2000 그림 파일로
      const im = new Image(); im.onload = () => { const cv = document.createElement('canvas'); cv.width = 1600; cv.height = 2000; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, 1600, 2000);
        cv.toBlob((bl) => { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = `증서-${stg.name || c.stage}.png`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png'); };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(text);
    });
    box.append(h('p', { cls: 'cert-cap', textContent: `${stg.name || ''} · ${c.can_do}` }), h('div', { cls: 'inline' }, [pr, sv]));
    return box;
  }) : h('p', { cls: 'muted', textContent: '단계의 끝에 있는 큰 놀이를 넘으면 여기에 증서가 생겨요.' })));
  // 6. 설정
  const S = state.settings || {};
  const row = (label, ctrl, note) => h('div', { cls: 'row' }, [h('label', {}, [h('span', { textContent: label }), ctrl]), note ? h('p', { cls: 'muted', textContent: note }) : null]);
  const sw = (on, fn) => { const b = h('button', { type: 'button', cls: 'sw' + (on ? ' on' : ''), role: 'switch', ariaChecked: String(!!on), textContent: on ? '켬' : '끔' }); b.addEventListener('click', fn); return b; };
  const nameIn = h('input', { type: 'text', maxLength: 6, value: state.buddy.name, ariaLabel: '단짝 이름' }), nameOk = h('button', { type: 'button', cls: 'btn', textContent: '고치기' });
  nameOk.addEventListener('click', () => { const v = nameIn.value.trim().slice(0, 6); if (v) { state.buddy.name = v; save(state); draw(); } });
  const vname = voice.hasFiles('ko') ? '미리 만든 소리 파일' : voice.name('ko') || '이 기기에는 한국어 음성이 없어요', vnameEn = voice.hasFiles('en') ? '미리 만든 소리 파일' : voice.name('en') || '이 기기에는 영어 음성이 없어요';
  const listenKo = h('button', { type: 'button', cls: 'btn', textContent: LISTEN.ko.join(' · ') }), listenEn = h('button', { type: 'button', cls: 'btn', textContent: LISTEN.en.join(' · ') });
  const seq = async (list) => { for (const t of list) { const ms = voice.say(t); await new Promise((r) => setTimeout(r, typeof ms === 'number' ? ms + 350 : 900)); } };
  listenKo.addEventListener('click', () => { voice.unlock(); seq(LISTEN.ko); }); listenEn.addEventListener('click', () => { voice.unlock(); seq(LISTEN.en.map((w) => ({ en: w }))); });
  const resetB = h('button', { type: 'button', cls: 'btn warn', textContent: '처음부터 다시' }), resetBox = h('div', { cls: 'confirm' });
  resetB.addEventListener('click', () => {
    resetBox.replaceChildren(h('p', { textContent: '기록과 단짝이 모두 지워지고 알 고르기부터 다시 시작해요. 지울까요?' }), h('button', { type: 'button', cls: 'btn warn', textContent: '네, 지울게요', onclick: () => {
      resetBox.replaceChildren(h('p', { textContent: '한 번 더 여쭐게요. 정말 처음부터 다시 할까요? 되돌릴 수 없어요.' }), h('button', { type: 'button', cls: 'btn warn', textContent: '정말 지우기', onclick: () => { reset(); go('../isle/'); } }), h('button', { type: 'button', cls: 'btn', textContent: '그만두기', onclick: () => resetBox.replaceChildren() }));
    } }), h('button', { type: 'button', cls: 'btn', textContent: '그만두기', onclick: () => resetBox.replaceChildren() }));
  });
  root.append(sec('설정', [
    row('이 기기에 기록 남기기', sw(kept(), () => { keep(!kept()); state = load(); draw(); }), kept() ? '이 기기(브라우저)에만 남아요. 서버로는 가지 않아요.' : '꺼져 있으면 창을 닫을 때 기록이 사라져요. 켜면 이 기기(브라우저)에만 남고, 서버로는 가지 않아요.'),
    row('단짝 이름 고치기', h('span', { cls: 'inline' }, [nameIn, nameOk])),
    row('목소리 들어 보기', h('span', { cls: 'inline' }, [listenKo, listenEn]), `한국어: ${vname} · 영어: ${vnameEn}`),
    row('소리 끄기', sw(S.sound === false, () => { state.settings = { ...S, sound: S.sound === false }; save(state); applySettings(state); draw(); })),
    row('움직임 줄이기', sw(!!S.calm, () => { state.settings = { ...S, calm: !S.calm }; save(state); applySettings(state); draw(); })),
    h('div', { cls: 'row' }, [resetB, resetBox]),
  ]));
  root.append(h('p', { className: 'muted', style: 'text-align:center' }, [h('a', { href: '../about/', textContent: '이곳 소개 · 놀이 하나 구경하기' }), ' · ', h('a', { href: '../map/', textContent: '놀이 지도' })]));
  root.append(h('footer', { textContent: '혼자 익히고, 부모님은 기록만 보셔도 됩니다. 하루에 한두 놀이면 충분해요.' }));
}
draw();
window.__p = { get state() { return state; }, kept };
