// 목소리를 들어 보고 고르는 화면. 후보 = 구글 Chirp 3 HD 목소리 모두 × 빠르기 셋(느리게 0.9 · 보통 1.0 · 빠르게 1.1).
// 이름표: 목소리마다 글자 하나(가 나 다 …) + 빠르기 번호(1 느리게 · 2 보통 · 3 빠르게) → 「가2」. 견줄 예전(edge) 목소리는 「예전」.
// 역할마다 하나를 고르면 아래에 한 줄이 나온다. 그 한 줄을 알려 주면 voices.json 을 그 값으로 바꿔 다시 뽑는다.
export const VL = '가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허고노도로모보소오조초코토포호';
const RATE = [[0.9, '느리게'], [1, '보통'], [1.1, '빠르게']];
const PLAY = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg>';
const $ = (id) => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
let audio = null, playingBtn = null;
export function play(src, btn) {
  if (audio) { audio.pause(); audio = null; } if (playingBtn) playingBtn.classList.remove('playing');
  audio = new Audio(src); playingBtn = btn; btn.classList.add('playing'); audio.onended = () => btn.classList.remove('playing'); audio.play().catch(() => btn.classList.remove('playing'));
  (window.__played = window.__played || []).push(src);
}
const short = (v) => String(v.voice).replace(/^[a-z]{2}-[A-Z]{2}-(Chirp3-HD-)?|Neural$/g, '');
const same = (a, b) => a && b && a.voice === b.voice && String(a.rate) === String(b.rate) && (a.pitch || '') === (b.pitch || '');

export async function picker({ names, order }) {
  const [S, M] = await Promise.all([fetch('samples.json').then((r) => r.json()), fetch('manifest.json').then((r) => r.json()).catch(() => ({ voices: {} }))]);
  const chosen = {};
  const ALL = [...new Set(order.flatMap((r) => (S.roles[r] || []).filter((c) => c.engine === 'google').map((c) => short(c))))].sort();      // 이름표의 글자는 목소리마다 하나 — 역할이 달라도 같은 목소리는 같은 글자
  const bar = () => {
    const done = order.filter((r) => chosen[r]);
    $('pick').textContent = done.length ? order.map((r) => `${names[r]} ${chosen[r] ? chosen[r].label : '?'}`).join(' · ') : order.map((r) => names[r]).join(' · ') + '를 하나씩 골라 주세요';
    $('pick-how').textContent = done.map((r) => `${names[r]}: ${short(chosen[r])} ${chosen[r].engine === 'google' ? chosen[r].rate : ''}`).join('  /  ');
  };
  for (const r of order) {
    const list = (S.roles[r] || []), goog = list.filter((c) => c.engine === 'google'), old = list.filter((c) => c.engine !== 'google');
    const voices = [...new Set(goog.map((c) => c.voice))];
    const sec = el('section', '', `<h2>${names[r]}<small>목소리 ${voices.length} × 빠르기 셋${old.length ? ' · 예전 목소리 1' : ''}</small></h2><p class="say">들어 볼 말: <b>「${S.text[r]}」</b></p><div class="rows"></div>`), rows = sec.querySelector('.rows');
    const cell = (c, tag) => {
      const d = el('div', 'c'), now = same(c, M.voices && M.voices[r]);
      d.append(el('span', 'tag' + (now ? ' now' : ''), now ? '지금 쓰는 것' : tag));
      const p = el('button', 'play', PLAY + c.label); p.type = 'button'; p.setAttribute('aria-label', `${names[r]} ${c.label} 듣기`); p.onclick = () => play(c.file, p);
      const k = el('button', 'pick', '이것으로'); k.type = 'button'; k.setAttribute('aria-pressed', 'false');
      k.onclick = () => { chosen[r] = c; sec.querySelectorAll('.c').forEach((x) => { x.classList.toggle('on', x === d); x.querySelector('.pick').setAttribute('aria-pressed', String(x === d)); }); bar(); };
      d.append(p, k); return d;
    };
    voices.forEach((name, vi) => {
      const mine = goog.filter((c) => c.voice === name), row = el('div', 'v');
      const L = VL[ALL.indexOf(short(mine[0]))]; row.append(el('div', 'lb', `<b>${L}</b><small>${mine[0].gender === 'FEMALE' ? '여' : '남'} · ${short(mine[0])}</small>`));
      RATE.forEach(([rate, word], ri) => { const c = mine.find((x) => +x.rate === rate); if (c) { c.label = L + (ri + 1); row.append(cell(c, word)); } else row.append(el('div', 'c')); });
      rows.append(row);
    });
    for (const c of old) { c.label = '예전'; const row = el('div', 'v wide'); row.append(el('div', 'lb', `<b>예전</b><small>${short(c)}</small>`), cell(c, '지금까지 쓰던 목소리')); rows.append(row); }
    $('roles').append(sec);
  }
  bar();
}
