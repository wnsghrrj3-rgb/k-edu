// 학습(수와 한글) · 「특별한 수업」 차림. 차시의 계단 · 문제 내는 규칙 · 조작은 케이에듀 어린이의 엔진(kids/engine)과 자료(kids/data)를 그대로 쓴다.
// 이 파일은 차림만 맡는다: 재료 그림(생활 물건) · 쉬기 · 어른용 나가기 · 다시 듣기 · 소개 판 · 두 줄 자막 · 끝의 그림 둘 · 기록을 시연 기억에 남기기.
// 통과 · 탈락이 없다. 문제마다 어느 도움으로 했는지만 남긴다. 다음 걸음은 선생님이 연다.
//
//   ?id=M01 | M02 | M03 | K01 | K02      차시
//   ?mode=explain | child                소개 판을 건너뛴다
//   ?sense=high | mid                    연출 설정(기본은 가장 낮음)   ?voice=0  말소리를 끈다(기본은 켬)
//   ?wait=6                              도움이 나오기까지 기다리는 시간(초). 없으면 연출 설정의 빠르기를 따른다
//   ?from=schedule | teacher             나갈 때 · 끝났을 때 돌아갈 곳(없으면 학습 영역 화면)
//   ?seed= · ?visit=                     확인용: 문제의 차례 · 몇 번째로 여는가(재료가 바뀐다)
import { createLesson } from '../../../kids/engine/lesson.js?v=10';
import { PLAN } from '../../../kids/engine/rules.js?v=3';
import { sense } from '../../js/sense.js';
import { sound } from '../../js/sound.js';
import { demo } from '../../js/demo.js?v=1';

const q = new URLSearchParams(location.search), $ = (id) => document.getElementById(id);
const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); for (const k of kids) e.append(k); return e; };
const img = (src, alt = '') => { const im = new Image(); im.src = src; im.alt = alt; im.draggable = false; return im; };
const ART = new URL('../art/', import.meta.url).href, CARDS = new URL('../../cards/img/', import.meta.url).href, DATA = new URL('../../../kids/data/', import.meta.url).href;
const art = (name) => ART + name + '.png';

// ── 연출 설정
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 1 }); else sense.set(sense.LOW);
const setVoice = (v) => sense.set({ sound: v ? Math.max(2, sense.get().sound) : Math.min(1, sense.get().sound) });
setVoice(q.get('voice') !== '0');
const id = (q.get('id') || 'M01').toUpperCase(), from = q.get('from');
const back = from === 'schedule' ? '../../tools/schedule/' + ((demo.get().board && demo.get().board.back) || '?sense=mid&cards=arrive,study,store,lunch,home&at=1&back=study') : from === 'teacher' ? '../../teacher/#byeol' : '../';

const sets = await Promise.all(['math', 'korean'].map((n) => fetch(DATA + n + '.json').then((r) => r.json())));
const set = sets.find((s) => s.lessons.some((l) => l.id === id)) || sets[0], lesson = set.lessons.find((l) => l.id === id) || set.lessons[0];
const isCount = lesson.action === 'tap_count', name = lesson.special_name || lesson.name;
document.title = `${name} · 학습 · 특별한 수업`;
// 몇 번째로 여는가: 이 창에서 이 차시를 한 횟수(다시 열면 재료만 바뀐 같은 차시가 나온다)
const visit0 = q.has('visit') ? +q.get('visit') || 0 : demo.get().runs.filter((r) => r.scene === 'learn' && r.lesson === lesson.id).length;

const S = { mode: ['explain', 'child'].includes(q.get('mode')) ? q.get('mode') : null, started: false, resting: false, ended: false, rounds: 0, lesson: null, last: null };
window.__l = S;

// ── 겉: 왼쪽 아래 쉬기 · 오른쪽 위 어른용 나가기 · 오른쪽 아래 다시 듣기. 글자는 없다
const rest = el('button', { id: 'rest', className: 'glass ui corner', type: 'button', ariaLabel: '쉬기' }, [img(CARDS + 'rest.jpg')]);
const resting = el('div', { id: 'resting', role: 'button', ariaLabel: '쉬는 중. 화면 아무 곳이나 누르면 돌아갑니다' }, [img(CARDS + 'rest.jpg')]);
const exit = el('button', { id: 'exit', className: 'glass ui corner', type: 'button', ariaLabel: '나가기. 선생님용, 꾹 누릅니다' }, [img(ART + 'door.jpg'), el('i')]);
const exittip = el('div', { id: 'exittip', className: 'glass', textContent: '선생님용 · 꾹 눌러요' });
const again = el('button', { id: 'again', className: 'glass ui corner', type: 'button', ariaLabel: '다시 듣기' }, [img(ART + 'again.png')]);
const cap = el('div', { id: 'cap', className: 'glass', ariaLive: 'polite' }, [el('p', {}, [el('b', { textContent: '지금 하는 일' }), el('span')]), el('p', {}, [el('b', { textContent: '이렇게 만든 이유' }), el('span')])]);
const endAgain = el('button', { className: 'glass', type: 'button', ariaLabel: '한 번 더' }, [img(ART + 'card_' + lesson.id + '.jpg')]), endBack = el('button', { className: 'glass', type: 'button', ariaLabel: '돌아가기' }, [img(from === 'schedule' ? new URL('../../img/piece_schedule.jpg', import.meta.url).href : ART + 'door.jpg')]);
const end = el('div', { id: 'end' }, [endAgain, endBack]);
document.body.append(resting, rest, exit, exittip, again, cap, end);

function setRest(v) { if (S.resting === v || S.ended || !S.started) return; S.resting = v; document.body.classList.toggle('rest', v); if (S.lesson) S.lesson.pause(v); if (v) sound.hush(); }
rest.addEventListener('click', () => setRest(!S.resting)); resting.addEventListener('click', () => setRest(false));
let holdT = 0, tipT = 0;
const leave = () => { sound.hush(); location.href = back; };
exit.addEventListener('pointerdown', (e) => { e.preventDefault(); exit.classList.add('hold'); holdT = setTimeout(leave, 620); });
const letGo = () => { if (!exit.classList.contains('hold')) return; clearTimeout(holdT); exit.classList.remove('hold'); exittip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => exittip.classList.remove('on'), 2200); };
for (const n of ['pointerup', 'pointerleave', 'pointercancel']) exit.addEventListener(n, letGo);
exit.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') leave(); });
again.addEventListener('click', () => { if (S.lesson) S.lesson.replay(); again.classList.remove('kl-wiggle'); void again.offsetWidth; again.classList.add('kl-wiggle'); });

// ── 설명과 함께 보기의 두 줄 자막
let capKey = '', capT = 0;
function say2(now, why, up = false) {
  if (S.mode !== 'explain') return; const key = now + '|' + why; if (key === capKey) return; capKey = key; cap.classList.add('swap'); clearTimeout(capT);
  capT = setTimeout(() => { cap.children[0].lastChild.textContent = now; cap.children[1].lastChild.textContent = why; cap.classList.toggle('up', up); cap.classList.remove('swap'); cap.classList.add('on'); }, 320);
}
const N = PLAN.special;
const CAP = {
  review: ['앞에서 익힌 것을 한 번 되살립니다.', '새 걸음에 들어가기 전에 아는 것부터 합니다.'],
  demo: isCount ? ['손 그림이 하나씩 짚고 목소리가 셉니다. 아이는 봅니다.', '먼저 해 보이고, 그다음에 같이 합니다. 소리가 꺼져 있어도 손 그림으로 할 일이 읽힙니다.']
    : ['소리를 들려주고, 손 그림이 그 글자를 짚습니다. 아이는 봅니다.', '먼저 해 보이고, 그다음에 같이 합니다.'],
  together: isCount ? ['물건을 하나씩 누르면 세어 줍니다. 센 것에는 물방울이 남습니다.', '가만히 있으면 도움이 차례로 나옵니다. 누를 것이 밝아지고, 손 그림이 가리키고, 같이 해 줍니다.']
    : ['소리를 듣고 두 글자 가운데 하나를 누릅니다. 오른쪽 아래 그림은 「다시 듣기」입니다.', '다른 글자를 눌러도 아무 표시가 없습니다. 맞는 글자가 한 번 밝아지고 소리를 다시 들려줍니다.'],
  alone: ['같은 일을 혼자 합니다. 도움은 더 늦게 나옵니다.', '틀림이 없습니다. 어느 만큼의 도움으로 했는지만 남습니다.'],
  help: [null, ['가만히 있어서, 누를 것이 밝아졌습니다.', '꾸짖지 않고 도움을 한 단계씩 올립니다.'], ['손 그림이 누를 것을 가리킵니다.', '꾸짖지 않고 도움을 한 단계씩 올립니다.'], ['손 그림이 같이 해 줍니다.', '끝까지 가게 돕고, 어느 도움으로 했는지를 남깁니다.']],
  done: [isCount ? '센 것이 바구니에 남았습니다. 아래 그림 둘은 「한 번 더」와 「돌아가기」입니다.' : '누른 글자가 선반에 남았습니다. 아래 그림 둘은 「한 번 더」와 「돌아가기」입니다.', '다음 걸음으로 끌고 가지 않습니다. 다음 걸음은 선생님이 엽니다.'],
};
let phaseNow = 'demo';

// ── 차시를 연다
const skin = {
  art, bg: ART + 'bg.jpg', basket: ART + 'basket.png', basketFront: ART + 'basket_front.png', hand: ART + 'hand.png', handTip: [0.23, 0.16],
  say: (t) => sound.say(t), hush: () => sound.hush(), fx: (n) => sound.fx(n),
  get rate() { return sense.derived().speechRate; }, get wait() { return Math.max(2, +q.get('wait') || sense.derived().waitMs / 1000); },
};
function open() {
  if (S.lesson) S.lesson.destroy();
  const visit = visit0 + S.rounds, seed = q.has('seed') ? +q.get('seed') + S.rounds : (Date.now() % 100000) + 1;
  S.ended = false; document.body.classList.remove('ended'); end.classList.remove('on'); capKey = '';
  S.lesson = createLesson({ host: $('host'), lesson, lessons: set.lessons, mode: 'special', skin, seed, visit, on(type, d) {
    if (type === 'phase') { phaseNow = d.name; say2(...CAP[d.name]); }
    if (type === 'help') { if (d.level) say2(...CAP.help[d.level]); else say2(...CAP[phaseNow]); }
    if (type === 'problem') again.classList.toggle('off', d.phase === 'demo');
    if (type === 'done') finish(d);
  } });
}
function finish(result) {
  S.ended = true; S.last = result; S.rounds++; document.body.classList.add('ended');
  // 기록: 혼자 하기의 문제마다 어느 도움으로 했는지. 이 창 안의 시연 기억에만 남는다(서버로 가지 않는다)
  demo.addRun({ scene: 'learn', lesson: lesson.id, name, count: isCount, next: ((set.lessons[set.lessons.indexOf(lesson) + 1] || {}).special_name) || '', did: lesson.special.did, home_try: lesson.special.home_try, material: result.material, steps: result.steps.map((s) => ({ n: s.n, help: s.help, ms: s.ms })) });
  say2(...CAP.done, true); setTimeout(() => end.classList.add('on'), 1500);
}
endAgain.addEventListener('click', open); endBack.addEventListener('click', leave);

function begin(m) { S.mode = m; S.started = true; document.body.classList.add('on'); document.body.classList.toggle('child', m === 'child'); $('veil').classList.add('off'); open(); }
if (S.mode) begin(S.mode);
else {
  // 소개 판(처음 들어갈 때 어른에게)
  const press = (b, on) => b.setAttribute('aria-pressed', String(on));
  const off = el('button', { type: 'button', textContent: '소리 끔' }), onB = el('button', { type: 'button', textContent: '말소리 켬' }), hint = el('span', { textContent: isCount ? '소리를 꺼도 손 그림으로 할 일이 읽힙니다.' : '글자의 소리를 들어야 하는 걸음입니다. 켜 두세요.' });
  const sv = (v) => { setVoice(v); press(off, !v); press(onB, v); }; off.addEventListener('click', () => sv(false)); onB.addEventListener('click', () => sv(true)); sv(!!sense.derived().voice);
  const go = el('div', { className: 'go' }, [el('button', { type: 'button', textContent: '아이처럼 해 보기' }), el('button', { type: 'button', textContent: '설명과 함께 보기' })]); go.children[0].dataset.m = 'child'; go.children[1].dataset.m = 'explain';
  const panel = el('div', { className: 'panel glass' }, [
    el('p', { className: 'eye', textContent: `학습 · ${set.subject === 'math' ? '수' : '한글'} · 보는 분께` }), el('h1', { id: 'intro-t', textContent: name }),
    el('p', { textContent: `${lesson.special.line}. 틀림이 없고, 어느 만큼의 도움으로 했는지만 남습니다.` }),
    el('h2', { textContent: '아이가 하는 일' }), el('ol', { className: 'do' }, (isCount
      ? ['손 그림이 먼저 하나씩 짚으며 세는 것을 봅니다.', `책상 위의 물건을 하나씩 누릅니다. 누를 때마다 세어 줍니다(같이 ${N.together}번, 혼자 ${N.alone}번).`, '센 것은 선반 위 바구니에 들어가 남습니다.']
      : ['소리를 듣고, 손 그림이 그 글자를 짚는 것을 봅니다.', `소리를 듣고 두 글자 가운데 하나를 누릅니다(같이 ${N.together}번, 혼자 ${N.alone}번).`, '누른 글자는 선반 위에 남습니다.']).map((t) => el('li', { textContent: t }))),
    el('h2', { textContent: '소리' }), el('div', { className: 'pick', role: 'group', ariaLabel: '소리' }, [off, onB, hint]), go,
    el('small', { textContent: '왼쪽 아래 그림은 쉬기, 오른쪽 아래는 다시 듣기, 오른쪽 위 그림을 꾹 누르면 나가기입니다. 기록은 이 창 안에만 남고 어디로도 보내지 않습니다.' }),
  ]);
  const intro = el('div', { id: 'intro', role: 'dialog', ariaModal: 'true' }, [panel]); intro.setAttribute('aria-labelledby', 'intro-t'); document.body.append(intro);
  $('veil').classList.add('off');
  // 소개 판 뒤에 빈 무대가 보이게 한 번 그려 둔다
  const still = el('div', { className: 'kl' }, [el('div', { className: 'kl-stage' }, [img(skin.bg), img(skin.basket), img(skin.basketFront)])]); still.firstChild.children[0].className = 'kl-bg'; still.firstChild.children[1].className = still.firstChild.children[2].className = 'kl-basket'; $('host').append(still);
  go.addEventListener('click', (e) => { const b = e.target.closest('button[data-m]'); if (!b) return; intro.classList.add('off'); setTimeout(() => intro.remove(), 900); still.remove(); begin(b.dataset.m); });
}
