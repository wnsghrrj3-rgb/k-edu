// 흐름을 엮는 곳. 틀(frame) · 감각 설정(sense) · 소리(sound) · 기록(record)을 잇고, 활동 네 개를 차례로 끼운다.
// 활동 안쪽은 아직 임시 자리다(그림과 말 한 장씩). 3 · 4 · 5단계에서 진짜 활동으로 바꾼다.

import { createFrame } from './frame.js';
import { sense } from './sense.js';
import { sound } from './sound.js';
import { createRecorder } from './record.js';
import { openTeacherSense } from './teacher-sense.js';
import { mountSenseBar } from './sensebar.js';

let rec;

// 임시 자리: 단계마다 그림 하나, 말 하나, 버튼 하나. 기록도 한 줄씩 남긴다(도움 없이, 누르기로).
function placeholder(id, icon, label, done, steps) {
  return {
    id, icon, label, done,
    mount(view, ctx) {
      const { h, button, icon: pic, text } = ctx.frame.ui;
      let i = 0;
      const draw = () => {
        const next = steps[i + 1];
        ctx.strip({ icon, label: steps[i] }, next ? { icon, label: next } : undefined);
        rec.begin(id, `${id}.${i + 1}`);
        view.replaceChildren(
          h('div', 'big-pic', pic(icon)),
          h('p', 'say', text(steps[i])),
          button('check', '했어요', () => {
            rec.done({ help: 0, mode: 'tap' });
            sound.fx('tap');
            ++i < steps.length ? draw() : ctx.finish();
          }),
        );
      };
      draw();
    },
  };
}

const FLOW = [
  placeholder('story', 'story', { w: '이야기', s: '이야기를 봐요' }, { w: '봤어요', s: '이야기를 봤어요' },
    [{ w: '이야기', s: '이야기를 봐요' }]),
  placeholder('wash', 'wash', { w: '손 씻기', s: '손을 씻어요' }, { w: '손 씻었어요', s: '손을 씻었어요' },
    [{ w: '물 틀기', s: '물을 틀어요' }, { w: '손 닦기', s: '손을 닦아요' }]),
  placeholder('meal', 'meal', { w: '급식실', s: '급식실에서 밥을 받아요' }, { w: '밥 받았어요', s: '밥을 받았어요' },
    [{ w: '줄 서기', s: '줄 끝에 서요' }, { w: '식판 들기', s: '식판을 들어요' }]),
  placeholder('feel', 'feel', { w: '기분', s: '기분을 골라요' }, { w: '골랐어요', s: '기분을 골랐어요' },
    [{ w: '기분', s: '기분을 골라요' }]),
];

const root = document.getElementById('app');

const frame = createFrame(root, {
  note: '수업 보조 도구 샘플 · 현장 검증 예정',
  text: (x) => sense.text(x),
  after: () => (sense.child() || {}).after,
  // 칭찬이 「좋아하는 주제 그림」이면 그 아이의 주제 그림을 보여 준다
  praisePic: () => (sense.derived().praise === 'topic' ? sense.derived().topic : 'check'),
  // 시작 화면: 내 그림을 눌러 들어온다. 그 아이의 감각 설정이 바로 적용된다.
  startView(view, begin) {
    const { h, icon } = frame.ui;
    const row = h('div', 'avatars');
    sense.profiles().slice(0, 3).forEach((p) => {
      const b = h('button', 'avatar', `<span class="pic">${icon(p.avatar)}</span><span class="txt">${p.nick}</span>`);
      b.type = 'button';
      b.setAttribute('aria-label', p.nick);
      b.addEventListener('click', () => { sense.login(p.id); sound.fx('tap'); begin(); });
      row.append(b);
    });
    const t = h('button', 'btn ghost keep', `<span class="pic">${icon('gear')}</span><span class="txt">선생님</span>`);
    t.type = 'button';
    t.addEventListener('click', () => openTeacherSense({ sense, root, onClose: () => frame.start() }));
    view.append(row, t);
  },
  restart() { sense.logout(); sound.hush(); frame.start(); },
});

rec = createRecorder(frame, sense);

// 말 안내: 순서 띠의 「지금」이 바뀔 때 그 문장을 읽어 준다(소리 설정이 「말 안내까지」 이상일 때만).
let lastSaid = '';
frame.on('now', ({ now, kind }) => {
  const line = kind !== 'start' && now ? sense.sentence(now.label) : '';
  if (line && line !== lastSaid) sound.say(line); // 같은 말을 잇달아 두 번 하지 않는다
  lastSaid = line;
});
// 칭찬이 「소리」이면 해낸 직후에 부드러운 소리를 낸다(소리 설정이 끔이면 나지 않는다).
frame.on('screen', ({ kind }) => { if (kind === 'done' && sense.derived().praise === 'sound') sound.fx('done'); });
frame.on('pause', () => sound.hush());

mountSenseBar(root, sense);
sense.apply();
frame.start(FLOW);

// 확인용: 주소에 ?debug 를 붙이면 콘솔에서 만질 수 있다.
if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { __frame: frame, __sense: sense, __rec: rec, __sound: sound });
