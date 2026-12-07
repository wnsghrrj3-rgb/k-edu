// 흐름을 엮는 곳. 활동 네 개를 차례로 틀에 끼운다.
// 지금(1단계)은 활동 안쪽이 아직 없어서, 그림과 말 한 장씩만 보이는 임시 자리를 끼워 둔다.
// 3 · 4 · 5단계에서 이 임시 자리를 진짜 활동으로 바꾼다.

import { createFrame } from './frame.js';

// 임시 자리: 단계마다 그림 하나, 말 하나, 버튼 하나.
function placeholder(id, icon, label, done, steps) {
  return {
    id, icon, label, done,
    mount(view, ctx) {
      const { h, button, icon: pic } = ctx.frame.ui;
      let i = 0;
      const draw = () => {
        const next = steps[i + 1];
        ctx.strip({ icon, label: steps[i] }, next ? { icon, label: next } : undefined);
        view.replaceChildren(
          h('div', 'big-pic', pic(icon)),
          h('p', 'say', steps[i]),
          button(null, '했어요', () => (++i < steps.length ? draw() : ctx.finish())),
        );
      };
      draw();
    },
  };
}

const FLOW = [
  placeholder('story', 'story', '이야기', '이야기를 봤어요', ['이야기를 봐요']),
  placeholder('wash', 'wash', '손 씻기', '손을 씻었어요', ['물을 틀어요', '손을 닦아요']),
  placeholder('meal', 'meal', '급식실', '밥을 받았어요', ['줄 끝에 서요', '식판을 들어요']),
  placeholder('feel', 'feel', '기분', '기분을 골랐어요', ['기분을 골라요']),
];

const frame = createFrame(document.getElementById('app'), {
  note: '수업 보조 도구 샘플 · 현장 검증 예정',
});
frame.start(FLOW);

// 확인용: 주소에 ?debug 를 붙이면 콘솔에서 틀을 만질 수 있다.
if (new URLSearchParams(location.search).has('debug')) window.__frame = frame;
