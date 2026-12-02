/* 기차 배달부 v2 — 역의 틀이 쓰는 화면 조각(기차에 묶이지 않는 것만 · 다음에 engine/ 으로 옮긴다).
 *   createDots   걸음 표시(점 여섯 가운데 지금 것이 켜진다 — 수 · 글 없음)
 *   createBubble 말풍선(그림 또는 귀 그림 「♪」 · 따라 말하기의 마이크 그림 · 누르면 다시 듣기)
 *   createMic    따라 말하기의 마이크 — 소리의 크기만 본다(알아듣기 · 발음 재기 없음 · 소리를 저장 · 전송하지 않는다)
 *   createBook   장부(오늘의 낱말 넷 · 도장 · 헷갈린 짝 · 다음 역 / 노선도 단추)
 * 때는 전부 놀이의 시계로 잰다(after(초, 일) 을 넘겨받는다 — 자동 확인에서도 같게 돈다). 저장소를 만지지 않는다. */

/** 걸음 표시. el = 빈 요소, ids = 걸음 이름들(차례대로). set(id) = 지금 걸음(앞의 것은 지난 걸음으로). */
export function createDots(el, ids) {
  el.innerHTML = ''; const dots = ids.map(() => { const i = document.createElement('i'); el.appendChild(i); return i; });
  let now = -1;
  return { ids,
    set(id) { const k = ids.indexOf(id); if (k < 0) { if (id === 'book') dots.forEach(d => { d.className = 'done'; }); return; } now = k; dots.forEach((d, i) => { d.className = i < k ? 'done' : i === k ? 'now' : ''; }); },
    hide() { el.style.display = 'none'; }, get now() { return ids[now] || ''; } };
}

/** 말풍선 하나(말하는 이의 머리 위를 따라다닌다). el = <div class="bubble"><img><b>♪</b><u></u></div> */
export function createBubble(el, o = {}) {
  const img = el.querySelector('img'), B = { on: false, pic: false, mic: false, src: '' };
  el.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (o.onTap) o.onTap(); });
  const paint = () => { el.classList.toggle('on', B.on); el.classList.toggle('pic', B.pic); el.classList.toggle('mic', B.mic); };
  return { el, state: B,
    /** 말풍선을 띄운다. src = 그림(없으면 귀 그림만) · pic = 그림을 보이나 · mic = 마이크 그림(따라 말하기) */
    show({ src = '', pic = false, mic = false } = {}) { B.on = true; B.src = src; B.pic = !!(pic && src); B.mic = mic; if (src && img.getAttribute('src') !== src) img.setAttribute('src', src); paint(); },
    /** 그림을 켜고 끈다(도움 2단 · 걸음이 바뀔 때). */
    picture(on) { B.pic = !!(on && B.src); paint(); },
    hide() { B.on = false; paint(); },
    /** 통 튄다(말할 때). */
    bump() { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); },
    heard(on) { el.classList.toggle('heard', !!on); },
    place(x, y) { el.style.left = x + 'px'; el.style.top = y + 'px'; } };
}

/** 마이크. o = { fake(소리가 난 것으로 친다 — 확인용), ask(처음에 허락을 구해도 되나 — 주소에 ?mic) }
 *  ready() → 쓸 수 있나(이미 허락된 상태이거나 fake). 놀이 도중에는 허락을 묻지 않는다 — prepare() 는 놀이를 시작하기 전에 한 번만 부른다. */
export function createMic(o = {}) {
  const M = { ok: !!o.fake, fake: !!o.fake, stream: null, ac: null, an: null, buf: null, on: false, peak: 0, base: 0, n: 0, t: 0 };
  async function prepare() {
    if (M.fake) return true;
    try {
      let granted = false; if (navigator.permissions && navigator.permissions.query) { const p = await navigator.permissions.query({ name: 'microphone' }).catch(() => null); granted = !!p && p.state === 'granted'; }
      if (!granted && !o.ask) return false;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      M.stream = await Promise.race([navigator.mediaDevices.getUserMedia({ audio: true }), new Promise(r => setTimeout(() => r(null), 12000))]);   // 허락 창은 놀이 전에만 — 답이 없으면 마이크 없이 간다
      if (!M.stream) return false;
      M.ac = new (window.AudioContext || window.webkitAudioContext)(); M.an = M.ac.createAnalyser(); M.an.fftSize = 512; M.ac.createMediaStreamSource(M.stream).connect(M.an); M.buf = new Uint8Array(M.an.fftSize);   // 어디에도 잇지 않는다(스피커로 내보내지 않고 · 녹음하지 않는다)
      M.ok = true; return true;
    } catch (_) { return false; }
  }
  /** 듣기 시작(크기만 잰다). */
  function listen() { M.on = true; M.peak = 0; M.base = 0; M.n = 0; M.t = 0; if (M.ac && M.ac.state === 'suspended') M.ac.resume().catch(() => {}); }
  /** 매 장면: 소리가 났나 → true. 처음 0.25초는 둘레의 소리 크기를 재고, 그보다 뚜렷이 큰 소리가 나면 「났다」. */
  function tick(dt) {
    if (!M.on) return false; M.t += dt;
    if (M.fake) return M.t > (o.fakeAfter ?? 0.9);
    if (!M.an) return false; M.an.getByteTimeDomainData(M.buf); let s = 0; for (let i = 0; i < M.buf.length; i++) { const v = (M.buf[i] - 128) / 128; s += v * v; } const rms = Math.sqrt(s / M.buf.length);
    if (M.t < 0.25) { M.base = Math.max(M.base, rms); return false; }
    M.peak = Math.max(M.peak, rms); if (rms > Math.max(0.06, M.base * 2.2)) M.n++; else M.n = Math.max(0, M.n - 1);
    return M.n >= 4;
  }
  function stop() { M.on = false; }
  return { prepare, listen, tick, stop, get ok() { return M.ok; }, get on() { return M.on; }, get fake() { return M.fake; } };
}

/** 장부. el = 빈 겹 화면. o = { after(초, 일), say(낱말), pic(낱말) → 그림 주소, next(다음 역으로 — 없으면 단추가 없다), map(노선도로), sound(이름) } */
export function createBook(el, o) {
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  const STAMP = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 5"/><g fill="currentColor"><rect x="27" y="44" width="30" height="20" rx="4"/><rect x="55" y="34" width="18" height="30" rx="4"/><rect x="33" y="33" width="8" height="12" rx="2"/><circle cx="36" cy="68" r="6"/><circle cx="52" cy="68" r="6"/><circle cx="67" cy="68" r="6"/></g></svg>';
  const B = { open: false, stamped: false, result: null, taps: 0 };
  function card(w, best) {
    const c = h('div', 'wcard' + (best === 'independent' ? ' solo' : '')), src = o.pic(w); c.innerHTML = `<i class="wpic"></i><b></b>`; if (src) c.firstChild.style.backgroundImage = `url("${src}")`; c.lastChild.textContent = w;
    c.addEventListener('pointerdown', e => { e.stopPropagation(); B.taps++; hear(c, w); }); c._w = w; return c;
  }
  function hear(c, w) { c.classList.remove('lit'); void c.offsetWidth; c.classList.add('lit'); o.say(w); }
  /** 장부를 편다. r = createLesson 의 결과({ stamp, words:[{ w, best }], confused:[[a, b]…], express }) */
  function open(r) {
    B.open = true; B.result = r; el.innerHTML = ''; const page = h('div', 'page');
    const stamp = h('div', 'bstamp ' + r.stamp, STAMP), words = h('div', 'words' + (r.words.length > 8 ? ' many' : '')), cards = r.words.map(x => card(x.w, x.best)); cards.forEach(c => words.appendChild(c));
    page.appendChild(words); page.appendChild(stamp);
    const pairs = h('div', 'pairs'), pc = [];
    const seen = new Set(); for (const [a, b] of r.confused || []) { const k = [a, b].sort().join('|'); if (seen.has(k)) continue; seen.add(k); const p = h('div', 'pair'), ca = card(a, ''), cb = card(b, ''); p.appendChild(ca); p.appendChild(h('i', 'vs')); p.appendChild(cb); pairs.appendChild(p); pc.push([ca, a], [cb, b]); }
    if (pc.length) page.appendChild(pairs);
    const btns = h('div', 'btns');
    const mapB = h('button', 'bbtn map', '<svg viewBox="0 0 100 100"><path d="M14 70 C30 30,46 84,60 46 S82 26,88 30" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="14" cy="70" r="9" fill="#fff"/><circle cx="60" cy="46" r="9" fill="#fff"/><circle cx="88" cy="30" r="9" fill="#fff"/></svg>'); mapB.setAttribute('aria-label', 'map'); mapB.addEventListener('pointerdown', e => { e.stopPropagation(); o.map(); }); btns.appendChild(mapB);
    if (o.next) { const nx = h('button', 'bbtn next', '<svg viewBox="0 0 100 100"><path d="M36 24 L76 50 L36 76 Z" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/></svg>'); nx.setAttribute('aria-label', 'next'); nx.addEventListener('pointerdown', e => { e.stopPropagation(); o.next(); }); btns.appendChild(nx); }
    page.appendChild(btns); el.appendChild(page); el.classList.add('on');
    // 낱말을 하나씩 들려주고 → 도장이 쿵 → 헷갈린 짝을 한 번씩
    let t = 0.5; cards.forEach(c => { o.after(t, () => { if (B.open) hear(c, c._w); }); t += 1.05; });
    o.after(t + 0.15, () => { stamp.classList.add('in'); B.stamped = true; if (o.sound) o.sound(r.stamp); }); t += 1.2;
    pc.forEach(([c, w]) => { o.after(t, () => { if (B.open) hear(c, w); }); t += 1.15; });
    o.after(t, () => btns.classList.add('in'));
  }
  return { open, state: B, close() { B.open = false; el.classList.remove('on'); } };
}
