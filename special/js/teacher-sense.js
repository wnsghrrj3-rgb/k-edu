// 선생님이 아이별 감각 설정을 바꾸는 화면. 바꾸면 바로 그 아이 프로필에 저장된다(기기 안에만).
// 별명 · 그림 · 목표 · 표현 방식 · 조절 방법을 고치는 프로필 편집은 교사 화면(7단계)에서 한다.

import { barOn, setBar } from './sensebar.js';

const h = (tag, cls, html) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (html != null) el.innerHTML = html;
  return el;
};

export function openTeacherSense({ sense, root, onClose }) {
  const layer = h('section', 'teacher');
  layer.setAttribute('aria-label', '선생님: 감각 설정');
  root.inert = true;
  document.body.append(layer);
  let id = (sense.profiles()[0] || {}).id;

  const close = () => {
    layer.remove();
    root.inert = false;
    if (onClose) onClose();
  };

  // 고르는 줄 하나: 이름 + 값 버튼들
  const row = (name, values, cur, pick, hint) => {
    const r = h('div', 't-row');
    r.append(h('div', 't-name', name + (hint ? `<small>${hint}</small>` : '')));
    const seg = h('div', 't-seg');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', name);
    values.forEach((v, i) => {
      const b = h('button', '', v);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(i === cur));
      b.addEventListener('click', () => { pick(i); draw(); });
      seg.append(b);
    });
    r.append(seg);
    return r;
  };

  function draw() {
    const list = sense.profiles();
    const p = list.find((x) => x.id === id) || list[0];
    const head = h('header', 't-head', '<h1>선생님: 감각 설정</h1>');
    const x = h('button', 't-close', '닫기');
    x.type = 'button';
    x.addEventListener('click', close);
    head.append(x);

    const tabs = h('div', 't-tabs');
    list.forEach((c) => {
      const b = h('button', '', c.nick);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(c.id === p.id));
      b.addEventListener('click', () => { id = c.id; draw(); });
      tabs.append(b);
    });

    const body = h('div', 't-body');
    body.append(h('p', 't-note', '아이 그림을 눌러 들어오면 이 값이 모든 화면에 적용됩니다. 처음 값은 전부 가장 낮은 자극입니다.'));
    sense.ITEMS.forEach((it) => {
      body.append(row(it.name, it.values, p.sense[it.key], (i) => sense.update(p.id, { sense: { ...p.sense, [it.key]: i } })));
    });
    body.append(row('좋아하는 주제', sense.TOPICS.map((t) => t.name), sense.TOPICS.findIndex((t) => t.key === p.topic),
      (i) => sense.update(p.id, { topic: sense.TOPICS[i].key }), '칭찬이 「좋아하는 주제 그림」일 때 나옵니다'));
    body.append(row('기다리는 시간', sense.WAITS.map((s) => s + '초'), sense.WAITS.indexOf(p.waitSec),
      (i) => sense.update(p.id, { waitSec: sense.WAITS[i] }), '도움이 나오기까지. 속도가 「느림」이면 절반만큼 더 기다립니다'));

    const more = h('div', 't-more');
    more.append(row('시연 막대 보이기', ['끔', '켬'], barOn() ? 1 : 0, (i) => setBar(i === 1), '같은 화면을 한 번에 바꿔 보여 줄 때 씁니다'));
    const low = h('button', 't-plain', `「${p.nick}」을(를) 가장 낮은 자극으로`);
    low.type = 'button';
    low.addEventListener('click', () => { sense.update(p.id, { sense: { ...sense.LOW } }); draw(); });
    more.append(low);
    more.append(h('p', 't-note', '설정은 이 기기 안에만 저장되고 밖으로 보내지 않습니다.'));

    layer.replaceChildren(head, tabs, body, more);
  }
  draw();
  return { close };
}
