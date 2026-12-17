// 미션 화면(위젯) — 미션 종류마다 실제로 작동하는 화면을 붙인다.
import { GEN, ACTIONS, ANIMALS, rnd, pick, shuffle, sample } from './data.js';

const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const SPEED = () => (window.__CP_FAST ? 0.02 : 1);   // 자동 점검용 빨리 감기

export function mountWidget(host, m, api) {
  let dead = false; const timers = new Set();
  const later = (ms) => new Promise(r => { const id = setTimeout(() => { timers.delete(id); if (!dead) r(); }, ms * SPEED()); timers.add(id); });
  const W = { destroy() { dead = true; timers.forEach(clearTimeout); try { speechSynthesis.cancel(); } catch (_) {} } };
  const btn = (label, cls = '') => el(`<button class="wbtn ${cls}">${label}</button>`);
  const answerBox = (a) => { const box = el(`<div class="answer hidden"><small>정답</small><b>${a}</b></div>`); const b = btn('👁 정답 보기', 'ghost reveal'); b.onclick = () => { box.classList.remove('hidden'); b.remove(); api.sfx('pop'); }; return { box, b }; };
  const itemHTML = (kind, it) => kind === 'colors' ? `<span class="mitem"><i class="cdot xl" style="background:${it.c}"></i><em>${it.l}</em></span>`
    : kind === 'actions' ? `<span class="mitem"><span class="memo">${it.e}</span><em>${it.l}</em></span>` : `<span class="mitem"><span class="tile">${it}</span></span>`;

  // 카운트다운(공통): 시작 버튼 → 준비 → N초
  async function countdown(stage, secs, { armed = false, label = '' } = {}) {
    const ring = el(`<div class="ring"><b>${secs}</b><small>${label}</small></div>`); stage.append(ring);
    if (armed) api.arm(true);
    for (let t = secs; t > 0; t--) { ring.firstElementChild.textContent = t; ring.style.setProperty('--p', (t / secs)); if (t <= 3) api.sfx('tick'); await later(1000); }
    if (armed) api.arm(false);
    ring.firstElementChild.textContent = '끝!'; ring.style.setProperty('--p', 0); api.sfx('end');
  }

  const K = {
    act() { const st = el(`<div class="stage"><div class="bigicon bounce">${m.icon || '⭐'}</div>${m.big ? `<div class="bignum">${m.big}</div>` : ''}</div>`); host.append(st);
      if (m.secs) { const b = btn('▶ 시작'); st.append(b); b.onclick = async () => { b.remove(); await countdown(st, m.secs, { armed: !!m.cam }); }; } },
    timer() { K.act(); },
    tele() { const st = el(`<div class="stage"><div class="choices">${m.choices.map(c => `<div class="choice"><span>${c.e}</span>${c.l ? `<em>${c.l}</em>` : ''}</div>`).join('')}</div><p class="note">${m.diff ? '🤫 말하지 말고, 저마다 <b>다른</b> 것을 마음속으로 골라요' : '🤫 말하지 말고, 마음속으로 하나만 골라요'}</p></div>`); host.append(st);
      const b = btn('하나, 둘, 셋! ▶'); st.append(b);
      b.onclick = async () => { b.disabled = true; const sig = el('<div class="signal">3</div>'); st.append(sig); for (const t of ['3', '2', '1']) { sig.textContent = t; api.sfx('tick'); await later(800); } sig.textContent = '지금!'; sig.classList.add('go'); api.sfx('go'); api.arm(true); await later(4000); api.arm(false); sig.remove(); b.disabled = false; b.textContent = '다시 ▶'; }; },
    mem() { const items = GEN[m.gen](m.n); const st = el(`<div class="stage"><div class="memrow hidden">${items.map(it => itemHTML(m.gen, it)).join('')}</div><div class="memhide hidden">🙈 숨겼어요!<br><small>${m.gen === 'actions' ? '차례대로 따라 해 보세요' : '차례대로 말해 보세요'}</small></div><div class="bar hidden"><i></i></div></div>`); host.append(st);
      const row = st.children[0], hide = st.children[1], bar = st.children[2]; const b = btn(`▶ ${m.show}초 동안 보기`); st.append(b);
      b.onclick = async () => { b.remove(); row.classList.remove('hidden'); bar.classList.remove('hidden'); bar.firstElementChild.style.animationDuration = (m.show * SPEED()) + 's'; bar.firstElementChild.classList.add('run'); api.sfx('go'); await later(m.show * 1000);
        row.classList.add('hidden'); bar.classList.add('hidden'); hide.classList.remove('hidden'); api.sfx('end');
        const r = btn('👁 정답 보기', 'ghost reveal'); st.append(r); r.onclick = () => { hide.classList.add('hidden'); row.classList.remove('hidden'); r.remove(); api.sfx('pop'); }; }; },
    riddle() { const q = m.fixed || GEN[m.gen](m.arg); const st = el(`<div class="stage"><h3 class="qtitle">${q.q}</h3>${q.body || ''}<div class="hints"></div></div>`); host.append(st);
      const hints = st.querySelector('.hints'); let hi = 0; const hs = q.hints || [];
      const addHint = () => { if (hi < hs.length) { hints.append(el(`<div class="hint pop"><i>${q.stepHints ? ['첫째', '둘째', '셋째'][hi] + ' 고개' : '힌트'}</i>${hs[hi]}</div>`)); hi++; api.sfx('pop'); } if (hi >= hs.length && hb) hb.remove(); };
      let hb = null; if (hs.length) { hb = btn(q.stepHints ? '💡 다음 고개' : '💡 힌트', 'ghost'); hb.onclick = addHint; }
      if (q.stepHints) addHint();
      const { box, b } = answerBox(q.a); const row = el('<div class="wrow"></div>'); if (hb && hi < hs.length) row.append(hb); row.append(b); st.append(box, row); },
    rhythm() { const pat = pick([[0, 1, 2, 2.5, 3], [0, .5, 1, 2, 3], [0, 1, 1.5, 2, 3], [0, .5, 1, 1.5, 2, 3], [0, 1, 2, 3, 3.5], [0, 1, 1.5, 2, 2.5, 3], [0, .5, 1.5, 2, 3], [0, 1, 2, 2.5, 3, 3.5], [0, .5, 1, 2, 2.5, 3], [0, 1.5, 2, 2.5, 3], [0, .5, 1, 1.5, 3], [0, 1, 1.5, 3, 3.5]]);
      const st = el(`<div class="stage"><div class="rhy">${pat.map(t => `<span class="clap" style="left:${8 + t * 22}%">👏</span>`).join('')}<i class="rline"></i></div><p class="note">먼저 잘 듣고, 「우리 차례!」가 나오면 똑같이 쳐요</p></div>`); host.append(st);
      const claps = [...st.querySelectorAll('.clap')]; const b = btn('▶ 리듬 듣기'); st.append(b); const unit = 520;
      b.onclick = async () => { b.disabled = true; for (let rep = 0; rep < 2; rep++) { let prev = 0; for (let i = 0; i < pat.length; i++) { await later((pat[i] - prev) * unit); prev = pat[i]; claps[i].classList.add('hit'); api.sfx('clap'); setTimeout(() => claps[i].classList.remove('hit'), 180); } await later(1200); }
        const sig = el('<div class="signal go">우리 차례!</div>'); st.append(sig); api.sfx('go'); await later(3500); sig.remove(); b.disabled = false; b.textContent = '🔁 다시 듣기'; }; },
    cmd() { const mk = {
        opposite: () => sample([['🙌', '손 올려!'], ['👇', '손 내려!'], ['🧍', '일어서!'], ['🙇', '앉아!'], ['😮', '입 벌려!'], ['😶', '입 다물어!'], ['😄', '웃어!'], ['😢', '우는 얼굴!'], ['👀', '눈 크게 떠!'], ['😌', '눈 감아!'], ['🤲', '손 펴!'], ['✊', '주먹 쥐어!']], m.n).map(x => ({ e: x[0], l: x[1], s: '반대로!' })),
        remote: () => { const C = [['▶️', '재생', '제자리 걷기'], ['⏸️', '정지', '꼼짝 마!'], ['🐢', '느리게', '아주 천천히'], ['⏪', '되감기', '거꾸로 걷는 흉내']]; const o = [C[0]]; while (o.length < m.n) { const c = pick(C); if (c !== o[o.length - 1]) o.push(c); } if (!o.includes(C[1])) o[2] = C[1]; return o.map(x => ({ e: x[0], l: x[1], s: x[2], freeze: x[1] === '정지' })); },
        sky: () => Array.from({ length: m.n }, () => pick([['☁️', '하늘', '만세!'], ['🌱', '땅', '앉기!'], ['🌊', '바다', '수영!']])).map(x => ({ e: x[0], l: x[1], s: x[2] })),
        dir: () => Array.from({ length: m.n }, () => pick([['⬅️', '왼쪽'], ['➡️', '오른쪽'], ['⬆️', '위'], ['⬇️', '아래']])).map(x => ({ e: x[0], l: x[1], s: '반대쪽을 가리켜요!' })),
        ban: () => { const o = []; let ban = 0; while (o.length < m.n) { const a = pick(ACTIONS.slice(0, 6)); if (a === o[o.length - 1]) continue; if (a.l === '만세') ban++; o.push(a); } if (ban < 2) { o[2] = ACTIONS[1]; o[5] = ACTIONS[1]; } return o.map(a => ({ e: a.e, l: a.l, s: a.l === '만세' ? '' : '따라 해요', ban: a.l === '만세' })); },
        animals: () => sample(ANIMALS, m.n).map(a => ({ e: a.e, l: a.l, s: '변신!' })),
        feel: () => [['😄', '기쁨'], ['😢', '슬픔'], ['😲', '놀람'], ['😠', '화남']].map(x => ({ e: x[0], l: x[1], s: '표정과 몸으로!' })),
        team: () => [['🙇', '앉기'], ['🧍', '일어나기'], ['👏', '박수']].map(x => ({ e: x[0], l: x[1], s: '모두 동시에!' }))
      }; const seq = mk[m.mode]();
      const st = el(`<div class="stage"><div class="cmd"><div class="bigicon">🎬</div><b>준비!</b><small></small></div><div class="dots">${seq.map(() => '<i></i>').join('')}</div></div>`); host.append(st);
      const box = st.querySelector('.cmd'), dots = [...st.querySelectorAll('.dots i')]; const b = btn('▶ 시작'); st.append(b);
      b.onclick = async () => { b.remove(); for (let i = 0; i < seq.length; i++) { const c = seq[i]; box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop'); box.children[0].textContent = c.e; box.children[1].textContent = c.l; box.children[2].textContent = c.s || ''; dots[i].classList.add('on'); api.sfx(c.freeze ? 'end' : 'tick');
          if (c.freeze) { await later(900); api.arm(true); await later(m.gap * 1000 - 900); api.arm(false, true); } else await later(m.gap * 1000); }
        api.armDone && api.armDone(); box.children[0].textContent = '🏁'; box.children[1].textContent = '끝!'; box.children[2].textContent = ''; api.sfx('end');
        if (m.mode === 'ban') st.append(el('<p class="note">🙌 만세를 따라 한 친구가 있으면 실패!</p>')); }; },
    dice() { const st = el(`<div class="stage"><div class="dice3d"><div class="cube">${[1, 2, 3, 4, 5, 6].map(n => `<div class="face f${n}">${'<i></i>'.repeat(n)}</div>`).join('')}</div></div><p class="note">${m.need}보다 크거나 같으면 성공!</p></div>`); host.append(st);
      const cube = st.querySelector('.cube'); const ROT = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] }; let spins = 0; const b = btn('🎲 주사위 굴리기'); st.append(b);
      b.onclick = async () => { b.disabled = true; const n = 1 + rnd(6); spins += 2; api.sfx('dice'); cube.style.transform = `rotateX(${ROT[n][0] + 360 * spins}deg) rotateY(${ROT[n][1] + 360 * spins}deg)`; await later(1700);
        st.querySelector('.note').innerHTML = `<b class="res">${n}</b> — ${n >= m.need ? '성공! 🎉' : '아쉬워요 😢'}`; api.sfx(n >= m.need ? 'ok' : 'fail'); api.suggest(n >= m.need ? 'ok' : 'fail', `주사위 ${n}`); W.value = n; }; },
    gone() { const objs = GEN.objs(8), gone = pick(objs); const st = el(`<div class="stage"><div class="objs hidden">${objs.map(o => `<span>${o}</span>`).join('')}</div><div class="memhide hidden">🙈 눈을 감아요…</div></div>`); host.append(st);
      const grid = st.children[0], hide = st.children[1]; const b = btn('▶ 6초 동안 보기'); st.append(b);
      b.onclick = async () => { b.remove(); grid.classList.remove('hidden'); api.sfx('go'); await later(6000); grid.classList.add('hidden'); hide.classList.remove('hidden'); await later(1800); hide.classList.add('hidden');
        grid.innerHTML = shuffle(objs.filter(o => o !== gone)).map(o => `<span>${o}</span>`).join(''); grid.classList.remove('hidden'); st.append(el('<p class="note">무엇이 사라졌을까?</p>')); api.sfx('end');
        const { box, b: rb } = answerBox(`<span class="ansemo">${gone}</span>`); st.append(box, rb); }; },
    silh() { const t = GEN.things(); const st = el(`<div class="stage"><div class="silh dark">${t[0]}</div></div>`); host.append(st); const { box, b } = answerBox(t[1]); b.addEventListener('click', () => st.querySelector('.silh').classList.remove('dark')); st.append(box, b); },
    zoom() { const t = GEN.zoom(); const ox = 20 + rnd(60), oy = 20 + rnd(60); const st = el(`<div class="stage"><div class="zoomwin"><span style="transform-origin:${ox}% ${oy}%;transform:scale(7)">${t[0]}</span></div></div>`); host.append(st);
      const sp = st.querySelector('span'); const steps = [4, 2.2]; const zb = btn('🔍 조금 멀리서 보기', 'ghost'); zb.onclick = () => { sp.style.transform = `scale(${steps.shift()})`; api.sfx('pop'); if (!steps.length) zb.remove(); };
      const { box, b } = answerBox(t[1]); b.addEventListener('click', () => { sp.style.transform = 'scale(1)'; zb.remove(); }); const row = el('<div class="wrow"></div>'); row.append(zb, b); st.append(box, row); },
    diff() { const pool = ['🌳', '🌻', '🏠', '☁️', '🌞', '🐶', '🐱', '🚗', '🦋', '🍎', '⚽', '🎈', '🐦', '🌈', '🚲', '🐰', '🍄', '⭐', '🐢', '🌷']; const cells = sample(pool, 12), diffs = sample([...Array(12).keys()], 3), B = cells.slice(); diffs.forEach(i => { B[i] = pick(pool.filter(x => !cells.includes(x))); });
      const st = el(`<div class="stage"><div class="diffwrap"><div class="scene">${cells.map(c => `<span>${c}</span>`).join('')}</div><div class="scene b">${B.map((c, i) => `<span data-i="${i}">${c}</span>`).join('')}</div></div><p class="note">오른쪽 그림에서 다른 곳을 눌러요 — <b class="cnt">0</b> / 3</p></div>`); host.append(st);
      let found = 0; const mark = sp => { if (sp.classList.contains('found')) return; sp.classList.add('found'); st.querySelector(`.scene:not(.b) span:nth-child(${+sp.dataset.i + 1})`).classList.add('found'); found++; st.querySelector('.cnt').textContent = found; api.sfx('pop'); if (found === 3) { api.sfx('ok'); api.suggest('ok', '세 군데 다 찾았어요'); } };
      st.querySelectorAll('.scene.b span').forEach(sp => sp.onclick = () => { if (diffs.includes(+sp.dataset.i)) mark(sp); else { sp.classList.add('shake'); api.sfx('fail'); setTimeout(() => sp.classList.remove('shake'), 400); } });
      const r = btn('👁 정답 보기', 'ghost reveal'); r.onclick = () => { diffs.forEach(i => { const sp = st.querySelector(`.scene.b span[data-i="${i}"]`); sp.classList.add('found'); st.querySelector(`.scene:not(.b) span:nth-child(${i + 1})`).classList.add('found'); }); r.remove(); }; st.append(r); },
    count7() { const n = 30, k = 3 + rnd(6), pos = new Set(sample([...Array(n).keys()], k)); const cells = Array.from({ length: n }, (_, i) => pos.has(i) ? 7 : pick([1, 2, 3, 4, 5, 6, 8, 9, 0, 1, 2, 4]));
      const st = el(`<div class="stage"><div class="numgrid">${cells.map(c => `<span class="${c === 7 ? 'seven' : ''}" style="transform:rotate(${rnd(31) - 15}deg)">${c}</span>`).join('')}</div></div>`); host.append(st);
      const { box, b } = answerBox(`${k}개`); b.addEventListener('click', () => st.querySelector('.numgrid').classList.add('show')); st.append(box, b); },
    order() { const q = GEN.order(); const st = el(`<div class="stage"><h3 class="qtitle">${q.q}</h3><div class="slots">${q.order.map((_, i) => `<span class="slot">${i + 1}</span>`).join('<b>→</b>')}</div><div class="cards">${q.shown.map(c => `<button class="ocard" data-l="${c[1]}"><span>${c[0]}</span>${c[1]}</button>`).join('')}</div><p class="note">먼저인 것부터 차례대로 눌러요</p></div>`); host.append(st);
      const slots = [...st.querySelectorAll('.slot')]; let picked = [];
      st.querySelectorAll('.ocard').forEach(c => c.onclick = () => { if (c.disabled) return; c.disabled = true; slots[picked.length].innerHTML = c.innerHTML; slots[picked.length].classList.add('fill'); picked.push(c.dataset.l); api.sfx('pop');
        if (picked.length === q.order.length) { if (picked.every((l, i) => l === q.order[i][1])) { api.sfx('ok'); api.suggest('ok', '차례가 맞아요'); st.querySelector('.slots').classList.add('good'); } else { api.sfx('fail'); st.querySelector('.slots').classList.add('shake'); setTimeout(() => { st.querySelector('.slots').classList.remove('shake'); picked = []; slots.forEach((s, i) => { s.textContent = i + 1; s.classList.remove('fill'); }); st.querySelectorAll('.ocard').forEach(x => x.disabled = false); }, 700); } } });
      const { box, b } = answerBox(q.a); st.append(box, b); },
    match() { const q = GEN.match(); const L = shuffle(q.pairs.map((p, i) => [p[0], i])), Rr = shuffle(q.pairs.map((p, i) => [p[1], i]));
      const st = el(`<div class="stage"><h3 class="qtitle">${q.q}</h3><div class="match"><div class="col">${L.map(x => `<button class="mcard" data-k="${x[1]}">${x[0]}</button>`).join('')}</div><div class="col">${Rr.map(x => `<button class="mcard r" data-k="${x[1]}">🏡 ${x[0]}</button>`).join('')}</div></div><p class="note">동물을 누르고, 그 동물의 집을 눌러요</p></div>`); host.append(st);
      let sel = null, done = 0; st.querySelectorAll('.mcard').forEach(c => c.onclick = () => { if (c.classList.contains('ok')) return; if (!c.classList.contains('r')) { st.querySelectorAll('.mcard.sel').forEach(x => x.classList.remove('sel')); c.classList.add('sel'); sel = c; api.sfx('pop'); return; } if (!sel) return;
        if (sel.dataset.k === c.dataset.k) { [sel, c].forEach(x => { x.classList.remove('sel'); x.classList.add('ok', 'k' + done); }); done++; sel = null; api.sfx('pop'); if (done === 3) { api.sfx('ok'); api.suggest('ok', '모두 이었어요'); } } else { c.classList.add('shake'); api.sfx('fail'); setTimeout(() => c.classList.remove('shake'), 400); } });
      const { box, b } = answerBox(q.pairs.map(p => `${p[0]} — ${p[1]}`).join('<br>')); st.append(box, b); },
    secret() { const w = GEN.charade(); const st = el(`<div class="stage"><div class="bigicon">🤸</div><p class="note">대표 친구만 화면 앞으로! 나머지는 눈을 감아요 🙈</p><div class="peek">❓❓❓</div></div>`); host.append(st);
      const pk = st.querySelector('.peek'); const hb = btn('✋ 누르고 있는 동안만 제시어 보기', 'ghost'); const show = on => { pk.textContent = on ? w : '❓❓❓'; pk.classList.toggle('on', on); };
      hb.onpointerdown = e => { e.preventDefault(); show(true); }; hb.onpointerup = hb.onpointerleave = hb.onpointercancel = () => show(false); st.append(hb); W.peek = show;
      const { box, b } = answerBox(w); st.append(box, b); },
    taboo() { const w = GEN.taboo(); host.append(el(`<div class="stage"><div class="tabooword">${w}</div><div class="ban">🚫 「${w}」라는 말을 쓰면 안 돼요!</div><p class="note">친구들이 알아듣게 설명해 보세요</p></div>`)); },
    jigsaw() { const sc = pick([['🏰', '#bfdbfe', '#86efac', ['☁️', '🌞', '🌳', '🌷']], ['🚀', '#1e1b4b', '#312e81', ['⭐', '🌙', '☄️', '✨']], ['🐳', '#7dd3fc', '#0ea5e9', ['🐟', '🐚', '🐠', '🦀']], ['🦁', '#fde68a', '#fbbf24', ['🌴', '🌞', '🦒', '🌵']], ['🚂', '#bae6fd', '#bbf7d0', ['☁️', '🌲', '🏠', '🌼']], ['🎪', '#fecaca', '#fde68a', ['🎈', '🎠', '⭐', '🤹']], ['🌈', '#e0f2fe', '#bbf7d0', ['☁️', '🌞', '🦋', '🌻']], ['🦖', '#bbf7d0', '#4ade80', ['🌋', '🌴', '🥚', '☁️']], ['⛄', '#e0f2fe', '#f8fafc', ['❄️', '🌲', '🧤', '🏠']], ['🚒', '#fecaca', '#e5e7eb', ['🏢', '🔥', '☁️', '🚦']]]);
      const CW = 600, CH = 400, cols = 3, rows = 2; const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const g = cv.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, sc[1]); gr.addColorStop(1, sc[2]); g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '230px serif'; g.fillText(sc[0], CW / 2, CH / 2 + 20); g.font = '84px serif'; [[80, 70], [520, 80], [90, 330], [510, 320]].forEach((p, i) => g.fillText(sc[3][i], p[0], p[1])); let url = ''; try { url = cv.toDataURL('image/jpeg', .85); } catch (_) {}
      let ord = shuffle([...Array(cols * rows).keys()]); if (ord.every((v, i) => v === i)) ord.reverse();
      const st = el(`<div class="stage"><div class="jig"></div><p class="note">조각 두 개를 차례로 누르면 자리가 바뀌어요</p></div>`); host.append(st); const jig = st.querySelector('.jig'); let sel = -1, solved = false;
      const draw = () => { jig.innerHTML = ''; ord.forEach((piece, slot) => { const d = el(`<button class="piece${slot === sel ? ' sel' : ''}"></button>`); d.style.backgroundImage = `url(${url})`; d.style.backgroundSize = `${cols * 100}% ${rows * 100}%`; d.style.backgroundPosition = `${(piece % cols) / (cols - 1) * 100}% ${Math.floor(piece / cols) / (rows - 1) * 100}%`;
          d.onclick = () => { if (solved) return; if (sel < 0) { sel = slot; api.sfx('pop'); } else { [ord[sel], ord[slot]] = [ord[slot], ord[sel]]; sel = -1; api.sfx('pop'); if (ord.every((v, i) => v === i)) { solved = true; jig.classList.add('done'); api.sfx('ok'); api.suggest('ok', '그림 완성!'); } } draw(); }; jig.append(d); }); };
      draw(); W.solve = () => { ord = ord.map((_, i) => i); solved = true; draw(); api.suggest('ok', '그림 완성!'); }; },
    oddpic() { const p = pick([['😀', '😄'], ['🌝', '🌞'], ['🐱', '😺'], ['🍊', '🍑'], ['⭐', '🌟'], ['🐰', '🐹'], ['🌷', '🌹'], ['🍒', '🍓'], ['🐥', '🐤'], ['🚗', '🚙'], ['🙂', '🙃'], ['🐶', '🐻'], ['🍎', '🍅'], ['🌲', '🌳']]); if (rnd(2)) p.reverse(); const n = 24, k = rnd(n);
      const st = el(`<div class="stage"><div class="oddgrid">${Array.from({ length: n }, (_, i) => `<button data-i="${i}">${i === k ? p[1] : p[0]}</button>`).join('')}</div></div>`); host.append(st);
      st.querySelectorAll('button').forEach(b => b.onclick = () => { if (+b.dataset.i === k) { b.classList.add('found'); api.sfx('ok'); api.suggest('ok', '찾았어요'); } else { b.classList.add('shake'); api.sfx('fail'); setTimeout(() => b.classList.remove('shake'), 400); } });
      const r = btn('👁 정답 보기', 'ghost reveal'); r.onclick = () => { st.querySelector(`[data-i="${k}"]`).classList.add('found'); r.remove(); }; st.append(r); },
    sound() { const q = GEN.sound(); const st = el(`<div class="stage"><div class="bigicon">🔊</div><p class="note">소리를 잘 듣고 어떤 동물인지 맞혀요</p><div class="peek">❓❓❓</div></div>`); host.append(st);
      const pk = st.querySelector('.peek'); const b = btn('🔊 소리 듣기'); b.onclick = () => { api.sfx('pop'); try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(q.say); u.lang = 'ko-KR'; u.rate = .9; u.pitch = 1.3; speechSynthesis.speak(u); } catch (_) {} };
      const hb = btn('✋ 소리가 안 나면: 누르고 있는 동안 선생님만 보기', 'ghost small'); const show = on => { pk.textContent = on ? q.say : '❓❓❓'; pk.classList.toggle('on', on); }; hb.onpointerdown = e => { e.preventDefault(); show(true); }; hb.onpointerup = hb.onpointerleave = hb.onpointercancel = () => show(false);
      const { box, b: rb } = answerBox(q.a); const row = el('<div class="wrow"></div>'); row.append(b, rb); st.append(box, row, hb); },
    signal() { const st = el(`<div class="stage"><div class="sigbox">🙈<small>준비…</small></div></div>`); host.append(st); const box = st.querySelector('.sigbox'); const b = btn('▶ 시작'); st.append(b);
      b.onclick = async () => { b.disabled = true; box.className = 'sigbox'; box.innerHTML = '🤫<small>기다려요…</small>'; const fakes = rnd(3); for (let i = 0; i < fakes; i++) { await later(1200 + rnd(1800)); box.innerHTML = `${pick(['✊', '🦶', '👃', '👂'])}<small>아직 아니에요!</small>`; api.sfx('tick'); await later(900); box.innerHTML = '🤫<small>기다려요…</small>'; }
        await later(1500 + rnd(3000)); box.className = 'sigbox go'; box.innerHTML = '✋<small>지금 박수!</small>'; api.sfx('go'); await later(2500); b.disabled = false; b.textContent = '🔁 한 번 더'; }; },
    robot() { const st = el(`<div class="stage"><div class="bigicon">🤖</div><div class="cmd"><b>3초 안에 로봇 자세!</b><small>그다음 3초 동안 꼼짝 마!</small></div></div>`); host.append(st); const b = btn('▶ 시작'); st.append(b); const tx = st.querySelector('.cmd b');
      b.onclick = async () => { b.remove(); for (const t of [3, 2, 1]) { tx.textContent = `변신! ${t}`; api.sfx('tick'); await later(1000); } tx.textContent = '🧊 꼼짝 마!'; api.sfx('end'); await later(400); api.arm(true); for (const t of [3, 2, 1]) { st.querySelector('.cmd small').textContent = t; await later(1000); } api.arm(false); tx.textContent = '끝!'; st.querySelector('.cmd small').textContent = ''; api.sfx('end'); }; },
    relaydraw() { const st = el(`<div class="stage"><div class="bigicon">🚗</div><div class="cmd"><b>종이에 자동차를 이어 그려요</b><small>한 사람 ${m.each}초!</small></div><div class="dots">${Array.from({ length: m.n }, () => '<i></i>').join('')}</div></div>`); host.append(st); const b = btn('▶ 시작'); st.append(b); const tx = st.querySelector('.cmd b'), sm = st.querySelector('.cmd small'), dots = [...st.querySelectorAll('.dots i')];
      b.onclick = async () => { b.remove(); for (let i = 0; i < m.n; i++) { dots[i].classList.add('on'); tx.textContent = `✏️ ${i + 1}번 친구!`; api.sfx('go'); for (let t = m.each; t > 0; t--) { sm.textContent = t; await later(1000); } } tx.textContent = '연필 내려놓기!'; sm.textContent = ''; api.sfx('end'); }; },
    lucky() { const cols = [['빨강', '#ef4444'], ['파랑', '#3b82f6'], ['노랑', '#facc15']]; const prize = shuffle([1, 2, 3]); const teams = api.teams; const choice = {};
      const st = el(`<div class="stage"><div class="lucky">${cols.map((c, i) => `<div class="lcard" style="background:${c[1]}" data-i="${i}"><b>?</b><em>${c[0]}</em></div>`).join('')}</div><div class="lteams">${teams.map(t => `<div class="lrow" data-t="${t.idx}"><span>${t.emoji} ${t.name}</span>${cols.map((c, i) => `<button data-i="${i}" style="--c:${c[1]}"></button>`).join('')}</div>`).join('')}</div></div>`); host.append(st);
      st.querySelectorAll('.lrow button').forEach(bn => bn.onclick = () => { const row = bn.parentElement; row.querySelectorAll('button').forEach(x => x.classList.remove('on')); bn.classList.add('on'); choice[row.dataset.t] = +bn.dataset.i; api.sfx('pop'); });
      const b = btn('🎁 보상 공개!'); st.append(b); b.onclick = async () => { b.remove(); st.querySelectorAll('.lrow button').forEach(x => x.disabled = true); for (let i = 0; i < 3; i++) { await later(600); const c = st.querySelector(`.lcard[data-i="${i}"]`); c.classList.add('open'); c.querySelector('b').textContent = `+${prize[i]}칸`; api.sfx('pop'); }
        const out = {}; teams.forEach(t => { if (choice[t.idx] != null) out[t.idx] = prize[choice[t.idx]]; }); api.sfx('ok'); api.custom(out); }; W.choose = (t, i) => { choice[t] = i; }; }
  };
  (K[m.kind] || K.act)();
  return W;
}
