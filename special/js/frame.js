// 공통 틀: 순서 띠, 늘 같은 자리의 세 버튼(쉬기 · 의사소통판 · 감정 온도계), 활동 흐름, 「끝」 화면.
// 활동(이야기, 손 씻기, 급식실, 기분)은 이 틀에 끼워 넣는다. 틀은 활동 안쪽을 모른다.
//
// 활동이 지키는 모양:
//   { id, icon, label, done, mount(view, ctx) }
//     done   해낸 뒤에 그대로 말해 줄 문장. 예: 「손을 씻었어요」
//     mount  view(빈 칸)에 화면을 그린다. ctx 로 틀과 이야기한다.
//       ctx.strip(now, next)  순서 띠를 활동 안의 단계로 바꾼다. { icon, label }
//       ctx.finish(info)      활동이 끝났음을 알린다
//       ctx.paused()          쉬는 중이거나 판이 열려 있으면 true (기다리는 시간을 세지 않는다)
//     mount 가 { destroy() } 를 돌려주면 화면을 떠날 때 부른다.
//
// 틀이 내보내는 신호 (frame.on(이름, fn)):
//   'screen'  { kind: 'start' | 'activity' | 'done' | 'end', activity }
//   'now'     { now, kind }                 순서 띠의 「지금」이 바뀜
//   'pause'   { why: 'rest' | 'panel' }     'resume' { why }
//   'rest'    { on, at }                    쉬기를 누른 자리(활동 id 와 그때의 「지금」)
//   'finish'  { activity, info }
// 기록(2단계)과 교사 화면(7단계)은 이 신호를 듣는다.

import { icon } from './icons.js';

const h = (tag, cls, html) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (html != null) el.innerHTML = html;
  return el;
};

export function createFrame(root, opts = {}) {
  // 글자는 표현 방식(그림만 · 그림과 낱말 · 문장)에 따라 달라진다. label 과 done 은 문자열이거나 { w: 낱말, s: 문장 }.
  const text = opts.text || ((x) => (x == null ? '' : typeof x === 'string' ? x : x.w || x.s));
  const afterOf = () => (typeof opts.after === 'function' ? opts.after() : opts.after) || { icon: 'teacher', label: '선생님께 가요' };
  const listeners = {};
  const on = (name, fn) => ((listeners[name] ||= []).push(fn), frame);
  const emit = (name, data) => (listeners[name] || []).forEach((fn) => fn(data));

  // ── 뼈대 ──
  root.classList.add('frame');
  root.innerHTML = '';
  const strip = h('header', 'strip');
  strip.setAttribute('aria-label', '순서');
  const cell = (cls, tag) => {
    const c = h('div', 'cell ' + cls, `<span class="tag">${tag}</span><span class="pic"></span><span class="word"></span>`);
    strip.append(c);
    return c;
  };
  const cNow = cell('now', '지금');
  const cNext = cell('next', '다음');
  const cEnd = cell('end', '');
  cEnd.querySelector('.pic').innerHTML = icon('end');
  cEnd.querySelector('.word').textContent = '끝';

  const tool = (cls, ic, word) => {
    const b = h('button', 'tool ' + cls, `<span class="pic">${icon(ic)}</span><span class="word">${word}</span>`);
    b.type = 'button';
    b.setAttribute('aria-label', word);
    return b;
  };
  const bThermo = tool('thermo', 'thermo', '기분');
  const bRest = tool('rest', 'rest', '쉬기');
  const bBoard = tool('board', 'board', '말하기');
  const stage = h('main', 'stage');
  const restView = h('section', 'rest-view');
  restView.hidden = true;
  const panel = h('section', 'panel');
  panel.hidden = true;
  root.append(strip, bThermo, stage, restView, panel, bRest, bBoard);

  // ── 순서 띠 ──
  let stripNow = null;
  function setStrip(now, next, atEnd = false) {
    stripNow = now;
    const fill = (c, item) => {
      c.querySelector('.pic').innerHTML = icon(item ? item.icon : 'none');
      c.querySelector('.word').textContent = item ? text(item.label) : '';
    };
    fill(cNow, now);
    fill(cNext, next);
    cNow.classList.toggle('here', !atEnd);
    cEnd.classList.toggle('here', atEnd);
    emit('now', { now, kind: where.kind });
  }

  // ── 가운데 화면 바꾸기 ──
  let current = null; // 지금 화면을 치우는 함수
  function show(build) {
    if (current) current();
    current = null;
    const view = h('div', 'view');
    stage.replaceChildren(view);
    const handle = build(view);
    current = handle && handle.destroy ? () => handle.destroy() : null;
    const taps = view.querySelectorAll('button:not([disabled]), [role="button"]').length;
    if (taps > 4) console.warn(`[틀] 누를 수 있는 것이 ${taps}개다. 한 화면에 최대 4개.`);
    return view;
  }
  const button = (ic, word, fn) => {
    const b = h('button', 'btn', `${ic ? `<span class="pic">${icon(ic)}</span>` : ''}<span class="txt">${text(word)}</span>`);
    b.type = 'button';
    b.setAttribute('aria-label', text(word));
    b.addEventListener('click', fn);
    return b;
  };

  // ── 멈춤: 쉬는 중이거나 판이 열려 있을 때 ──
  let resting = false;
  let openTool = null;
  const paused = () => resting || !!openTool;

  // ── 쉬기: 언제든 누를 수 있다. 돌아오면 하던 그대로다. 시간 제한이 없다. ──
  // 쉬는 화면의 안쪽(천천히 커졌다 작아지는 원)은 5단계에서 setRestView 로 끼운다.
  let restBuild = (view) => {
    view.append(h('div', 'big-pic', icon('rest')), h('p', 'say', '쉬어요'));
  };
  function setRest(onNow) {
    if (onNow === resting) return;
    if (onNow && openTool) closePanel();
    resting = onNow;
    root.classList.toggle('resting', resting);
    restView.hidden = !resting;
    restView.replaceChildren();
    if (resting) restBuild(restView);
    bRest.querySelector('.pic').innerHTML = icon(resting ? 'back' : 'rest');
    bRest.querySelector('.word').textContent = resting ? '돌아가기' : '쉬기';
    bRest.setAttribute('aria-pressed', String(resting));
    bRest.setAttribute('aria-label', resting ? '돌아가기' : '쉬기');
    emit('rest', { on: resting, at: { activity: where.activity ? where.activity.id : where.kind, now: stripNow && text(stripNow.label) } });
    emit(resting ? 'pause' : 'resume', { why: 'rest' });
  }
  bRest.addEventListener('click', () => setRest(!resting));

  // ── 감정 온도계 · 의사소통판 자리 ──
  // 안쪽은 뒤 단계에서 setTool 로 끼운다. 끼우기 전에는 자리만 보이고 눌리지 않는다.
  const tools = { thermo: { btn: bThermo, title: '기분' }, board: { btn: bBoard, title: '말하기' } };
  for (const [name, t] of Object.entries(tools)) {
    t.btn.setAttribute('aria-disabled', 'true');
    t.btn.addEventListener('click', () => {
      if (!t.build) return;
      openTool === name ? closePanel() : openPanel(name);
    });
  }
  function setTool(name, build) {
    tools[name].build = build;
    tools[name].btn.setAttribute('aria-disabled', String(!build));
  }
  function openPanel(name) {
    if (openTool) closePanel();
    openTool = name;
    const t = tools[name];
    t.btn.setAttribute('aria-pressed', 'true');
    root.classList.add('paneled');
    const body = h('div', 'panel-body');
    panel.replaceChildren(body);
    panel.hidden = false;
    t.build(body, { close: closePanel, frame });
    emit('pause', { why: 'panel', tool: name });
  }
  function closePanel() {
    if (!openTool) return;
    const name = openTool;
    tools[name].btn.setAttribute('aria-pressed', 'false');
    openTool = null;
    panel.hidden = true;
    panel.replaceChildren();
    root.classList.remove('paneled');
    emit('resume', { why: 'panel', tool: name });
  }

  // ── 흐름: 시작 → 활동 → 해낸 것 말해 주기 → … → 끝 ──
  let flow = [];
  let finished = [];
  let where = { kind: 'start', activity: null };
  const go = (kind, activity) => {
    where = { kind, activity };
    emit('screen', where);
  };

  function start(newFlow) {
    if (newFlow) flow = newFlow;
    finished = [];
    go('start', null);
    setStrip({ icon: 'start', label: '시작' }, flow[0] || null);
    const begin = () => runActivity(0);
    show((view) => {
      // 시작 화면의 안쪽은 바꿔 끼울 수 있다(아이 그림을 눌러 들어오기).
      if (opts.startView) opts.startView(view, begin);
      else view.append(h('div', 'big-pic', icon('start')), button('next', '시작', begin));
      if (opts.note) view.append(h('p', 'note', opts.note));
    });
  }

  function runActivity(i) {
    const a = flow[i];
    if (!a) return end();
    const next = flow[i + 1] || null;
    go('activity', a);
    setStrip(a, next);
    const ctx = {
      frame,
      paused,
      strip: (now, nx) => setStrip(now, nx === undefined ? next : nx),
      finish: (info) => {
        finished.push(a);
        emit('finish', { activity: a, info: info || null });
        praise(i);
      },
    };
    show((view) => a.mount(view, ctx));
  }

  // 해낸 것을 그대로 말해 준다. 칭찬 방식에 따라 그림이 달라지고(opts.praisePic), 소리는 'screen' 신호를 듣는 쪽에서 낸다.
  function praise(i) {
    const a = flow[i];
    go('done', a);
    setStrip({ icon: 'check', label: a.done }, flow[i + 1] || null);
    show((view) => {
      const pic = (opts.praisePic && opts.praisePic(a)) || 'check';
      view.append(h('div', 'big-pic', icon(pic)), h('p', 'say', text(a.done)), button('next', '다음', () => runActivity(i + 1)));
    });
  }

  function end() {
    go('end', null);
    setStrip({ icon: 'end', label: '끝' }, null, true);
    show((view) => {
      const tokens = h('div', 'tokens');
      tokens.setAttribute('aria-label', '해낸 것');
      finished.forEach((a) => {
        const t = h('div', 'token', icon(a.icon));
        t.title = text(a.done);
        tokens.append(t);
      });
      const after = afterOf();
      const aft = h('div', 'after', `<span class="tag">다음</span><span class="pic">${icon(after.icon)}</span><span class="word">${text(after.label)}</span>`);
      view.append(h('div', 'big-pic small', icon('end')), h('p', 'say', '끝'), tokens, aft, button('home', '처음으로', () => (opts.restart ? opts.restart() : start())));
    });
  }

  const frame = {
    root, on, start, end, paused, setTool, closePanel,
    rest: setRest,
    setRestView: (build) => { restBuild = build; },
    where: () => where,
    finished: () => finished.slice(),
    ui: { h, button, icon, text },
  };
  return frame;
}
