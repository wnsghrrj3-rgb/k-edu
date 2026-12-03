/* 공통 엔진 · V3 역의 틀(2026-12-03, R1 의 r1.js 에서 뺐다 — R1 · R2 가 같이 쓴다).
 * 「가르친다 → 되풀이한다 → 떠올린다 → 문장으로 넓힌다 → 놀이에서 쓴다 → 확인한다」의 걸음에서 역마다 똑같은 것만 여기에 둔다:
 *   말(고고의 우리말 안내 · 영어 한마디) · 아래 단추 판 · 듣고 고르기(틀림 3단) · 잇기 · 따라 말하기 · 틀린 낱말 더 하기 · 오늘의 영어 · 영어 수첩 · 마디 돌리기 · 확인용 answer
 * 역마다 다른 것(낱말 · 그림 · 「누르면 실제로 일어나는 일」 · 마디)은 역 파일이 넘긴다:
 *   createV3({ id, W, R, gogo, art(w, i) → 그림 HTML, demo(w) → 그 낱말의 뜻이 무대에서 일어난다(되돌릴 함수를 돌려줘도 된다), reteachLine(w), answer(x, right), home })
 * 틀리면: 1번 → 다시 들려준다 · 2번 → 그림 · 뜻 · 움직임을 다시 이어 보여 준다 · 3번 → 그 낱말의 짧은 다시 배우기 → 자리와 그림을 바꿔 다시 묻는다.
 * 화면 뼈대(#top #steps #chips #big #show #cap #tray #ctl #conf #sheet)와 모양은 engine/v3.css. */
import { Q } from './stage.js';
import { tone, unlock, isMuted, setMuted } from './sound.js';
import { createLessonStore } from './lesson.js';
import { createWordLog, GOAL_ALL, STATUS_KO, TYPES } from './wordlog.js?v=1';

export const FAST = Q.has('fast') ? 0.06 : 1, wait = s => new Promise(r => setTimeout(r, s * 1000 * FAST));
export const $ = id => document.getElementById(id), el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pickOf = a => a[Math.floor(Math.random() * a.length)];
export const STEPS = ['오늘의 영어', '낱말 만나기', '함께 연습', '미니 놀이터', '문장 배우기', '기차 모험', '영어 수첩'];
export const chime = () => { tone(660, 660, 0.1, { type: 'triangle', g: 0.09 }); tone(880, 880, 0.16, { type: 'triangle', g: 0.09, at: 0.1 }); };
export const buzz = () => tone(300, 220, 0.2, { type: 'triangle', g: 0.07 });

export function createV3(cfg) {
  const { id: SID, W, R, gogo } = cfg, WORDS = cfg.words || Object.keys(W), art = cfg.art;
  if (Q.has('mute')) setMuted(true);
  const said = [];                                                                          // 들려준 영어(확인용)
  function tts(text, lang, rate = 1, pitch = 1) {
    return new Promise(res => {
      const est = (0.45 + text.length * (lang === 'ko' ? 0.15 : 0.085)) / rate;
      if (isMuted() || FAST < 1 || !('speechSynthesis' in window)) return setTimeout(res, est * 1000 * FAST * (isMuted() ? 0.7 : 1));
      let done = false; const fin = () => { if (!done) { done = true; res(); } };
      try { const u = new SpeechSynthesisUtterance(text); u.lang = lang === 'ko' ? 'ko-KR' : 'en-US'; u.rate = rate * (lang === 'ko' ? 1.05 : 0.92); u.pitch = pitch; u.onend = u.onerror = fin; speechSynthesis.speak(u); } catch (_) { fin(); }
      setTimeout(fin, (est + 2.5) * 1000);
    });
  }
  const capEl = $('cap'), bigEl = $('big'); let lastEn = null, bigT = 0;
  /** 고고의 짧은 우리말 안내(글 + 목소리). **낱말** 은 영어 글씨로 보인다. */
  async function gogoSay(ko) { capEl.querySelector('p').innerHTML = ko.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); capEl.classList.add('on'); gogo.setMood('joy', 1.2); await tts(ko.replace(/\*\*/g, ''), 'ko', 1, 1.25); }
  const capOff = () => capEl.classList.remove('on');
  /** 영어 한마디(큰 글씨 + 뜻 + 목소리). o = { slow, ko:뜻을 같이 보일까, pitch, hide:글씨 없이 소리만 } */
  async function en(text, o = {}) {
    said.push(text + (o.slow ? '~slow' : '')); lastEn = [text, o];
    if (!o.hide) { bigEl.querySelector('b').textContent = text; bigEl.querySelector('s').textContent = o.ko || ''; bigEl.classList.add('on'); const my = ++bigT; setTimeout(() => { if (bigT === my) bigEl.classList.remove('on'); }, Math.max(900, 1900 * FAST)); }
    await tts(text.replace(/!/g, ''), 'en', o.slow ? 0.62 : 1, o.pitch || 1);
  }
  const enWord = (w, o = {}) => en(W[w].text + '!', { ko: o.ko === false ? '' : W[w].ko, ...o });

  // ───────── 기록 · 위쪽 표시 ─────────
  const log = createWordLog({ volatile: Q.has('fresh') || Q.has('fast') });
  const stepsEl = $('steps'), chipsEl = $('chips'); STEPS.forEach(s => stepsEl.appendChild(el('i', '', s)));
  const chips = {}; for (const w of WORDS) { const c = el('div', 'chip', `${art(w, 0)}<b class="en">${W[w].text}</b><u></u>`); chipsEl.appendChild(c); chips[w] = c; }
  function setStep(n) { R.step = n; [...stepsEl.children].forEach((e, i) => { e.className = i < n ? 'done' : i === n ? 'now' : ''; }); }
  /** 배움 한 번을 적는다. 이 역의 낱말이 아니면(앞 역 낱말의 복습) 기록만 하고 위쪽 표시는 건드리지 않는다. */
  function note(w, type, outcome = 'seen', o = {}) { log.log(w, type, outcome, o); const c = chips[w]; if (!c) return; c.classList.add('met'); c.querySelector('u').style.width = Math.min(100, log.total(w) / GOAL_ALL * 100) + '%'; if (outcome !== 'wrong') { c.classList.remove('hot'); void c.offsetWidth; c.classList.add('hot'); } }
  for (const w of WORDS) if (log.total(w)) { chips[w].classList.add('met'); chips[w].querySelector('u').style.width = Math.min(100, log.total(w) / GOAL_ALL * 100) + '%'; }

  // ───────── 아래 단추 판 ─────────
  const tray = $('tray'), showEl = $('show');
  const clearTray = () => { tray.innerHTML = ''; tray.classList.remove('ask'); R.expect = null; };
  function optEl(o, support) {
    const b = el('button', 'opt ' + (o.kind || 'pic') + (o.small ? ' small' : ''));
    if (o.kind === 'sound') { b.innerHTML = `<b class="en">${o.label || ''}</b>`; if (support === 'none') b.classList.add('nolabel'); }
    else if (o.kind === 'word') b.innerHTML = `<b class="en">${o.label}</b>`;
    else { b.innerHTML = `${o.art}<b class="en">${o.label || ''}</b><s>${o.ko || ''}</s>`; if (support === 'none') b.classList.add('nolabel'); else if (support === 'label') b.classList.add('noko'); }
    b.dataset.id = o.id; return b;
  }
  /** 누를 때까지 기다린다. els = [{ e, id }] → 누른 것 */
  const tapOne = els => new Promise(res => { for (const x of els) x.e.onpointerdown = ev => { ev.preventDefault(); unlock(); res(x); }; R.expect = Object.assign(R.expect || {}, { els, pick: id => { const x = els.find(q => q.id === id) || els[0]; res(x); } }); });
  /** 낱말 하나의 고를 것. i = 몇째 그림(없으면 아무거나) */
  const optWord = (w, i, extra = {}) => ({ id: w, art: art(w, i), label: W[w].text, ko: W[w].ko, ...extra });
  const show = html => { showEl.innerHTML = html; showEl.classList.add('on'); }, showOff = () => showEl.classList.remove('on');
  const demo = async w => (cfg.demo && await cfg.demo(w)) || null;

  /** 가르치기(틀림 2번): 그림 · 글자 · 뜻 · 움직임을 다시 잇는다. */
  async function teach(w) {
    show(art(w, 0)); const undo = await demo(w);
    await enWord(w, { slow: true }); await enWord(w); note(w, 'hear');
    showOff(); if (undo) await undo();
  }
  /** 다시 배우기(틀림 3번): 그 낱말만 짧게 — 듣고, 눌러 보고, 뜻을 본다. */
  async function reteach(w) {
    clearTray(); await gogoSay((cfg.reteachLine && cfg.reteachLine(w)) || `**${W[w].text}** 는 ${W[w].ko}이야. 다시 같이 해 보자!`);
    await teach(w);
    const b = optEl(optWord(w, 0), 'full'); b.classList.add('ring'); tray.appendChild(b); R.expect = { kind: 'tap', answer: w }; await tapOne([{ e: b, id: w }]);
    const undo = await demo(w); await enWord(w); note(w, 'manip'); if (undo) await undo(true); clearTray();
  }
  /** 듣고 고르기 — 모든 「묻는」 놀이의 뼈대.
   *  o = { word(기록할 낱말), answer(맞는 선택지의 id — 없으면 word), onWrong(pick), type, ask: 물음을 들려주는 함수(slow), options: 낱말들 또는 선택지(또는 round → 선택지), support: 'full'|'label'|'none', confirm: 고른 뒤 ✔ 로 정한다(소리 단추), onRight } → 틀린 횟수 */
  async function choose(o) {
    const { word, type } = o, ans = o.answer ?? word; let wrongs = 0, support = o.support || 'none', helped = support === 'full', round = 0; R.helped = false;
    for (;;) {
      clearTray(); const opts = shuffle((typeof o.options === 'function' ? o.options(round) : o.options).map(x => typeof x === 'string' ? optWord(x, o.sameLook ? 0 : undefined, o.optExtra || {}) : x));
      const els = opts.map(x => { const e = optEl(x, support); tray.appendChild(e); if (support === 'full' && x.id === ans) e.classList.add('ring'); return { e, id: x.id, o: x }; });
      R.expect = { kind: 'choose', answer: ans, type };
      await o.ask(wrongs === 1);
      tray.classList.add('ask'); const idle = setInterval(() => { if (R.expect) o.ask(false); }, 8000);   // 이제 누를 차례: 고를 것들이 까딱이고, 가만히 있으면 다시 들려준다
      let pick;
      if (o.confirm) {                                                                     // 소리 단추: 눌러서 들어 보고 ✔ 로 정한다
        const ok = el('button', 'opt act', '✔'); ok.style.visibility = 'hidden'; tray.appendChild(ok); let sel = null;
        pick = await new Promise(res => { for (const x of els) x.e.onpointerdown = async ev => { ev.preventDefault(); unlock(); sel = x; els.forEach(q => q.e.classList.toggle('sel', q === x)); ok.style.visibility = 'visible'; en(W[x.id].text + '!', { hide: support === 'none' }); };
          ok.onpointerdown = () => sel && res(sel); R.expect.pick = id => res(els.find(q => q.id === id)); });
      } else pick = await tapOne(els);
      clearInterval(idle); tray.classList.remove('ask'); R.expect = null; if (R.helped) helped = true;
      if (pick.id === ans) {
        pick.e.classList.add('yes'); chime(); els.forEach(x => { if (x !== pick) x.e.classList.add('gone'); x.e.classList.remove('nolabel', 'noko'); });
        note(word, type, helped || wrongs ? 'assisted' : 'independent'); if (o.onRight) await o.onRight(pick); else await enWord(word); await wait(0.35); clearTray(); return wrongs;
      }
      wrongs++; pick.e.classList.add('no'); buzz(); note(word, type, 'wrong', { confused: pick.id }); gogo.act('shrug'); helped = true;
      if (o.onWrong) { pick.e.classList.remove('nolabel', 'noko'); await o.onWrong(pick); } else if (W[pick.id]) { pick.e.classList.remove('nolabel', 'noko'); await gogoSay(`그건 **${W[pick.id].text}**${W[pick.id].ko ? ' — ' + W[pick.id].ko : ''}.`); await enWord(pick.id); note(pick.id, 'hear'); }   // 틀린 것도 그 낱말을 한 번 더 듣는 자리
      if (wrongs === 1) await gogoSay('다시 한번 들어 볼까?');
      else if (wrongs === 2) { await gogoSay(`이번에는 **${W[word].text}** 야. 잘 봐!`); await teach(word); support = 'label'; }
      else { await reteach(word); support = 'full'; round++; }
    }
  }
  // 다시 듣기 · 천천히 · 도움
  $('again').onclick = () => { if (lastEn) en(lastEn[0], { ...lastEn[1], slow: false }); };
  $('slow').onclick = () => { if (lastEn) en(lastEn[0], { ...lastEn[1], slow: true }); };
  $('help').onclick = () => { R.helped = true; tray.querySelectorAll('.opt').forEach(e => e.classList.remove('nolabel', 'noko')); const a = R.expect && R.expect.answer; const e = a && tray.querySelector(`.opt[data-id="${a}"]`); if (e) e.classList.add('ring'); };
  { const b = $('snd'); const draw = () => { b.style.opacity = isMuted() ? 0.4 : 1; }; draw(); b.onclick = () => { setMuted(!isMuted()); if (isMuted() && 'speechSynthesis' in window) speechSynthesis.cancel(); draw(); }; }

  /** 따라 말하기. 음성 인식이 되면 그 낱말이 들렸을 때만 「인식됨」, 아니면 「말해 봄」으로만 적는다(아무 소리나 성공으로 치지 않는다). */
  async function sayAfter(w) {
    clearTray(); show(art(w, 0));
    await gogoSay('따라 말해 봐!'); await enWord(w, { slow: true }); await enWord(w);
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let heard = false;
    if (SR && FAST === 1 && !isMuted()) {
      heard = await new Promise(res => { let done = false; const fin = v => { if (!done) { done = true; res(v); } }; try { const r = new SR(); r.lang = 'en-US'; r.maxAlternatives = 5; r.onresult = ev => { const all = [...ev.results[0]].map(a => a.transcript.toLowerCase()).join(' '); fin(all.includes(W[w].text.toLowerCase())); }; r.onerror = r.onend = () => fin(false); r.start(); setTimeout(() => { try { r.stop(); } catch (_) {} fin(false); }, 4000); } catch (_) { fin(false); } });
      note(w, 'say', heard ? 'said' : 'tried'); if (heard) { chime(); await gogoSay('잘 들렸어!'); }
    } else {                                                                              // 인식이 안 되는 곳: 말해 볼 틈을 주고 「말해 봄」으로만 적는다
      const b = el('button', 'opt act', '🎤 말했어요'); tray.appendChild(b); R.expect = { kind: 'tap', answer: 'said' }; await Promise.race([tapOne([{ e: b, id: 'said' }]), wait(6)]); note(w, 'say', 'tried');
    }
    showOff(); clearTray();
  }
  /** 짝 맞추기 · 글자 잇기 — 둘을 차례로 눌러 잇는다(윗줄 하나 + 아랫줄 하나, id 가 같으면 짝). */
  async function link(leftOpts, rightOpts, type, support = 'none') {
    clearTray(); const rowA = el('div', 'row'), rowB = el('div', 'row'); tray.append(rowA, rowB);
    const A = shuffle(leftOpts).map(o => { const e = optEl(o, o.kind === 'word' ? 'full' : support); rowA.appendChild(e); return { e, o }; }), B = shuffle(rightOpts).map(o => { const e = optEl(o, support); rowB.appendChild(e); return { e, o }; });
    let left = A.length, sel = null;
    R.expect = { kind: 'link', pairs: A.map(a => [a, B.find(b => b.o.id === a.o.id && !b.used)]) };
    await new Promise(res => {
      const tap = async x => { unlock(); if (x.used) return;
        if (!sel) { sel = x; x.e.classList.add('sel'); if (x.o.kind === 'word' || x.o.say) en(W[x.o.id].text + '!', { ko: '' }); return; }
        if (sel === x) return; const a = sel; sel = null; a.e.classList.remove('sel');
        if (a.o.id === x.o.id && A.includes(a) !== A.includes(x)) { a.used = x.used = true; a.e.classList.add('yes'); x.e.classList.add('yes'); chime(); note(a.o.id, type, R.helped ? 'assisted' : 'independent'); await enWord(a.o.id); a.e.classList.add('gone'); x.e.classList.add('gone'); if (--left === 0) res(); }
        else { a.e.classList.add('no'); x.e.classList.add('no'); buzz(); note(a.o.id, type, 'wrong', { confused: x.o.id }); R.helped = true; setTimeout(() => { a.e.classList.remove('no'); x.e.classList.remove('no'); }, 400); }
      };
      for (const x of [...A, ...B]) x.e.onpointerdown = ev => { ev.preventDefault(); tap(x); }; R.expect.tap = tap;
    });
    await wait(0.3); clearTray();
  }
  /** 맞춤: 이 마디에서 틀렸던 낱말은 두 번 더 한다(잘하는 낱말은 그냥 지나간다). */
  R.wrongAt = R.wrongAt || {};
  async function extra(words, item) { const weak = words.filter(w => { const e = log.get(w); return e && (e.wrong - (R.wrongAt[w] || 0)) > 0; }); for (const w of words) R.wrongAt[w] = (log.get(w) || {}).wrong || 0; if (!weak.length) return; await gogoSay('조금만 더 같이 해 보자!'); for (const w of weak) { await item(w); await item(w); } }
  function confetti() { const c = $('conf'); for (let i = 0; i < 40; i++) { const e = el('i'); e.style.left = Math.random() * 100 + 'vw'; e.style.background = pickOf(['#E8574E', '#FFD24A', '#6CC070', '#4E9BE8', '#9B6AD4']); e.style.animationDelay = Math.random() * 0.8 + 's'; c.appendChild(e); setTimeout(() => e.remove(), 3600); } }

  // ───────── 걸음 ①: 오늘의 영어 · 걸음 ⑦: 나의 영어 수첩 ─────────
  async function intro(title) {
    setStep(0); const sh = $('sheet'); sh.innerHTML = `<h2>${title}</h2><div class="cards"></div>`; const box = sh.querySelector('.cards'), cards = {};
    for (const w of WORDS) { const c = el('div', 'wc', `${art(w, 0)}<b>${W[w].text}</b><s>${W[w].ko}</s>`); c.onpointerdown = () => { unlock(); enWord(w); }; box.appendChild(c); cards[w] = c; }
    const go = el('button', 'opt act', '시작!'); sh.appendChild(go); sh.classList.add('on');
    R.expect = { kind: 'tap', answer: 'start' }; const started = tapOne([{ e: go, id: 'start' }]); let on = true; started.then(() => { on = false; });
    (async () => { await wait(0.5); for (const w of WORDS) { if (!on) return; Object.values(cards).forEach(c => c.classList.remove('lit')); cards[w].classList.add('lit'); await enWord(w); note(w, 'hear'); await wait(0.25); } Object.values(cards).forEach(c => c.classList.remove('lit')); go.classList.add('ring'); })();
    await started; unlock(); if ('speechSynthesis' in window) speechSynthesis.cancel(); sh.classList.remove('on');
  }
  /** 수첩. checkWord(w) = 그 낱말을 도움 없이 다시 확인하는 역의 함수(「다시 만나기」 단추가 쓴다). */
  async function notebook(checkWord) {
    const sh = $('sheet'); clearTray(); capOff();
    const draw = () => { sh.innerHTML = '<h2>나의 영어 수첩 — 오늘 배운 영어</h2><div class="cards"></div>'; const box = sh.querySelector('.cards');
      for (const w of WORDS) { const st = log.status(w), k = log.skills(w), c = el('div', 'wc', `${art(w, 0)}<b>${W[w].text}</b><s>${W[w].ko}</s><em class="${st}">${STATUS_KO[st]}</em><div class="dots"><i class="l${k.listen}">듣기</i><i class="l${k.text}">글자</i><i class="l${k.recall}">기억</i><i class="l${k.sentence}">문장</i></div>`);
        c.onpointerdown = ev => { if (ev.target.classList.contains('more')) return; unlock(); enWord(w); };
        if (st === 'again' || st === 'practice') { const m = el('button', 'more', '다시 만나기'); m.onpointerdown = async ev => { ev.stopPropagation(); sh.classList.remove('on'); await reteach(w); await checkWord(w); draw(); sh.classList.add('on'); }; c.appendChild(m); }
        box.appendChild(c); }
      const done = el('button', 'opt act', '노선도로'); done.onpointerdown = () => { location.href = cfg.home || './index.html'; }; sh.appendChild(done); };
    draw(); sh.classList.add('on'); R.expect = { kind: 'notebook' }; log.setFlag(SID, 'done');
    if (!log.volatile && !Q.has('fresh') && !Q.has('fast')) { const old = createLessonStore(); old.setStamp(SID, WORDS.every(w => ['alone', 'recall'].includes(log.status(w))) ? 'gold' : 'silver'); for (const w of WORDS) old.note(w, ['alone', 'recall'].includes(log.status(w)) ? 'independent' : 'assisted'); }   // 노선도(옛 저장)에도 도장을 남겨 다음 역이 열리게
    for (const w of WORDS) { await enWord(w); await wait(0.2); }
  }

  /** 마디를 차례로 돈다. parts = [['A', fn], …] · 하다 만 마디부터 잇는다(?part=A 로 그 마디부터). */
  async function run(parts, introTitle) {
    let from = Q.get('part') || log.flag(SID + '.part') || ''; if (log.flag(SID) === 'done' && !Q.get('part')) from = '';
    if (!from) await intro(introTitle); else { setStep(1); for (const w of WORDS) chips[w].classList.add('met'); }
    let go = !from;
    for (const [id, fn] of parts) { if (!go && id !== from) continue; go = true; R.part = id; log.setFlag(SID + '.part', id); await fn(); capOff(); }
  }
  /** 확인용: 지금 물음에 답한다. right = 맞게 / 틀리게. 역만의 물음(explore · timing …)은 cfg.answer 가 맡는다. */
  async function answer(right = true) { const x = R.expect; if (!x) return 'none';
    if (x.kind === 'choose' && x.pick) { const ids = [...tray.querySelectorAll('.opt[data-id]')].map(e => e.dataset.id); const id = right ? x.answer : ids.find(i => i !== x.answer) || x.answer; x.pick(id); return 'choose:' + id; }
    if (x.kind === 'tap' && x.pick) { x.pick(x.answer); return 'tap'; }
    if (x.kind === 'link' && x.tap) { const p = x.pairs.find(q => !q[0].used); if (p) { await x.tap(p[0]); await x.tap(p[1]); } return 'link'; }
    return (cfg.answer && cfg.answer(x, right)) || x.kind; }
  // ── 줄인 틀(준호 12-03 「유치원 아이가 혼자 · 누를 것이 바로 보이게」)에서 역마다 같이 쓰는 것 — R2 의 r2.js 에서 옮겼다(2026-12-04)
  /** 귀로만 듣는 물음: 글씨 없이 소리만(천천히 다시 들을 때는 글씨가 보인다). */
  const hearOnly = (w, sup) => slow => en(W[w].text + '!', { slow, hide: sup === 'none' && !slow, ko: '' });
  /** 눌러서 알아보기: 고를 것마다 need 번씩 눌러 본다(틀릴 일이 없다). order 가 있으면 그 차례로 반짝인다. onTap(낱말, 몇 번째) = 그 낱말의 일이 무대에서 일어난다. */
  async function explore(opts, need, onTap, order) {
    clearTray(); const els = opts.map(o => { const e = optEl(o, 'full'); tray.appendChild(e); return { e, id: o.id }; }), left = Object.fromEntries(opts.map(o => [o.id, need])); let k = 0;
    for (;;) { const rest = Object.keys(left).filter(i => left[i] > 0); if (!rest.length) break; const want = order ? order[k] : rest[0];
      els.forEach(x => x.e.classList.toggle('ring', order ? x.id === want : left[x.id] > 0)); R.expect = { kind: 'tap', answer: want };
      const p = await tapOne(els); if (order && p.id !== want) { p.e.classList.add('no'); setTimeout(() => p.e.classList.remove('no'), 400); continue; }
      els.forEach(x => x.e.classList.remove('ring')); R.expect = null; await onTap(p.id, need - left[p.id]); if (left[p.id] > 0) left[p.id]--; k++; }
    clearTray();
  }
  /** 듣고 고르기 한 묶음: 처음 둘은 맞는 것이 반짝이고(같이), 뒤는 혼자. opts(i) = 그 물음의 고를 것 · onRight(w) = 맞았을 때 무대에서 일어날 일 · before(w) = 물음에 앞서 무대를 맞춘다. */
  async function rounds(seq, opts, onRight, before) { for (const [i, w] of seq.entries()) { if (before) await before(w); const sup = i < 2 ? 'full' : 'none';
    await choose({ word: w, type: 'listen', support: sup, options: opts(i), ask: slow => en(W[w].text + '!', { slow, ko: sup === 'full' || slow ? W[w].ko : '' }), onRight: onRight && onRight(w) }); } }
  const counts = () => Object.fromEntries(WORDS.map(w => [w, { total: log.total(w), ...Object.fromEntries(TYPES.map(t => [t, (log.get(w) || { n: {} }).n[t] || 0])), wrong: (log.get(w) || {}).wrong || 0, status: log.status(w) }]));
  return { W, WORDS, log, said, tray, showEl, gogoSay, capOff, en, enWord, setStep, note, clearTray, optEl, tapOne, optWord, show, showOff, teach, reteach, choose, sayAfter, link, extra, confetti, intro, notebook, run, answer, counts, hearOnly, explore, rounds };
}
