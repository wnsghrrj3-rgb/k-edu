/* 「한 집안 백 년」 3대 · 세도 정치 때 — 표와 화면 조각(2026-12-08, 설계 ② A-9 · A-12 · A-14 차례 4)
   놀이 규칙은 farm.js(3대 갈래는 S.gen === 3 으로 가른다), 여기는 식구 · 이웃 · 값 · 손 장면(모래 고르기 · 문서 견주기)만.
   지도서(사회 5-2): 세도 정치(p218 교사 배경 — 외척 중심으로 권력을 잡음) · 신분제 동요 · 공명첩 · 족보를 사서 양반에 가까워짐(p218) ·
   동학 「사람이 곧 하늘」(p217~218 — 넷째 해 몫, 여기선 길손이 한 번 귀띔만).
   교과서 밖(✋ README, 놀이 안에선 «교과서 밖 이야기»): 환곡 · 억지로 꿔 주는 쌀 · 모래 섞인 쌀 · 땅 세금 문서 · 없는 땅 / 묵은 땅 세금 ·
   갓난아기 · 돌아가신 분 몫 군포 · 달아난 이웃 몫 · 모든 값과 이름. */

export const GEN3_OPEN_YEARS = 3;   /* 3대는 셋째 해까지 열렸다(A 차례 4) — 넷째 해(밤 모임)부터는 다음 차례 */

/* ───── 3대 식구: 물려받은 아이(2대의 아들딸)가 「나」, 짝 하나와 아이 둘 ───── */
export function FAMILY3(heir) {
  const sp = heir.girl ? { id: 'g3spm', name: '덕보', rel: '바깥양반', age0: heir.age + 2, shirt: 0xc8c0a8, hat: 'scarf', sc: 1, role: 'sp', man: true }
    : { id: 'g3sp', name: '복례', rel: '안사람', age0: Math.max(26, heir.age - 3), girl: true, shirt: 0xe8d4c0, chima: 0x5a3a6e, hat: 'bun', sc: 1, role: 'sp' };
  return [sp,
    { id: 'g3k1', name: '갑동', rel: '큰아들', age0: 12, shirt: 0xdcd0b4, hat: 'scarf', sc: 0.86, role: 'son' },
    { id: 'g3k2', name: '연이', rel: '딸', age0: 9, girl: true, shirt: 0xf2d8d0, chima: 0x3a5a7a, hat: 'bun', sc: 0.76, role: 'kid' }].map((m) => ({ ...m, job: null, ill: false, did: {}, edu: 0, sold: 0 }));
}
export const BABY3 = '복동이';   /* 둘째 해 봄에 태어나는 막내(군포 「갓난아기 몫」) — 식구 카드에는 안 나온다 */

/* ───── 물려받은 첫 솜씨가 3대에서 하는 일 ───── */
export const SKILL3 = {
  geul: '문서를 읽는다 — 관아 문서의 속임수를 알아챈다(📖)',
  non: '논일이 빠르다(심기 · 거두기 · 보리 심기)',
  jang: '어느 장에서 팔든 1냥씩 더 받는다',
  pum: '어느 장에서 팔든 1냥씩 더 받는다',
  bae: '베 짜는 식구가 한 필씩 더 짠다',
  so: '소 값이 싸고(60냥) 달구지에 더 싣는다',
  bat: '밭에서 더 거둔다',
  jip: '이웃과 잘 지낸다 — 인심 +1로 시작',
  hwa: '돌 다듬는 솜씨 — 겨울마다 돌 다듬는 품으로 +6냥'
};

/* ───── 이웃 세 집안의 3대(A-12) — 1대의 이웃 → 2대의 아들딸 → 3대의 손자 ───── */
export const NB3 = { A: { name: '김 복남', me: '복남', g2: '덕구' }, B: { name: '박 재수', me: '재수', g2: '만득' }, C: { name: '최 칠성', me: '칠성', g2: '용이' } };

/* ───── 값(꾸민 것) ───── */
export const PRICE3 = [7, 7, 8, 8, 9];                /* 3대 해마다 쌀 한 섬 장날 값 */
export const HWAN3 = { sack: 2, pay: 3 };             /* 환곡: 쌀 두 섬을 떠안기고 가을에 세 섬 값을 받는다 */
export const SAND = { sand: 9, rice: 30, sec: 26, help: 4.6 };   /* 쌀자루: 모래 아홉 알 · 쌀알 서른 · 26초 · 식구가 4.6초마다 한 알 */
export const DOC = { own: 5, rent: 2, fake: 5, sec: 34, hint: 9 }; /* 땅 세금 문서: 우리 논 5냥 · 빌린 논 2냥(땅 주인이 떠넘김) · 틀린 줄 5냥 · 34초 · 9초마다 읽는 사람이 귀띔 */
export const D3_NAME = { h1: { take: '억지로 꿔 주는 쌀을 받았다', resist: '억지로 꿔 주는 쌀을 버텼다' }, h2: { pay: '땅 세금 문서대로 그냥 냈다', check: '땅 세금 문서를 따졌다' }, h3: { pay: '군포를 다 냈다', share: '군포를 이웃과 나눠 냈다', leave: '밤에 고을을 떠났다' } };
export const H3LINE = [
  '<small>교과서 밖 이야기</small> — 관아가 봄에 곡식을 꿔 주고 가을에 이자를 붙여 받았는데, 억지로 떠안기거나 모래를 섞는 일이 많았다고 한다(환곡)',
  '<small>교과서 밖 이야기</small> — 없는 땅이나 묵은 땅에도 세금을 매기는 일이 있었다고 한다 — 글을 아는 사람이 있어야 문서를 따질 수 있었다',
  '<small>교과서 밖 이야기</small> — 갓난아기와 돌아가신 분 몫까지 군포를 물리고, 달아난 이웃 몫은 남은 집이 냈다고 한다'];
export const N3LINE = ['봄이면 막내가 태어난다 · 가을엔 관아에서 땅 세금 문서가 온다 — 글을 아는 식구가 있으면 따질 수 있다(📖).', '군포가 또 오른다는 말이 돈다 — 돌아가신 분 몫까지 걷는단다.'];

/* ───── 손 장면 ① 쌀자루에서 모래 골라내기 ─────
   모래(회색 돌)만 콕콕 — 쌀알을 집으면 버린다. 가만히 있어도 식구가 한 알씩 골라내고, 시간이 다 되면 자루를 묶는다.
   tick(dt)는 farm.js 의 update 에서 부른다(S.mode === 'hand'). 끝나면 onDone({ left, picked, miss, help }). */
export function sandPanel(el, { title, lead, helper, made, hist, onDone, rnd = Math.random }) {
  const H = { t: 0, sec: SAND.sec, picked: 0, miss: 0, help: 0, helpT: SAND.help, done: false, endT: -1 };
  const items = []; for (let i = 0; i < SAND.rice + SAND.sand; i++) items.push({ sd: i < SAND.sand, x: 4 + rnd() * 88, y: 6 + rnd() * 80, r: Math.round(rnd() * 180) });
  el.innerHTML = `<div class="cbox hand"><h2>${title}</h2><p class="clead">${lead}</p><div class="sfield">${items.map((o, i) => `<span class="${o.sd ? 'sd' : 'gr'}" data-i="${i}" style="left:${o.x.toFixed(1)}%;top:${o.y.toFixed(1)}%"><i style="transform:rotate(${o.r}deg)"></i></span>`).join('')}<b class="sfx"></b></div>` +
    `<div class="hbar"><i></i></div><p class="hstat"></p><button class="hok">다 골랐다 — 자루를 묶는다</button>${hist ? `<p class="chist">📜 ${hist}</p>` : ''}${made ? `<p class="cmade">${made}</p>` : ''}</div>`;
  const fx = el.querySelector('.sfx'), bar = el.querySelector('.hbar i'), stat = el.querySelector('.hstat');
  const left = () => el.querySelectorAll('.sfield .sd').length;
  const say = (t, ok) => { fx.textContent = t; fx.className = 'sfx on' + (ok ? ' ok' : ' no'); H.fxT = 0.9; };
  const draw = () => { stat.innerHTML = `모래 <b>${SAND.sand - left()}/${SAND.sand}</b> 골라냄${H.help ? ` (${helper} ${H.help})` : ''} · 버린 쌀알 <b>${H.miss}</b>`; bar.style.width = Math.max(0, 1 - H.t / H.sec) * 100 + '%'; };
  const finish = () => { if (H.done) return; H.done = true; el.style.display = 'none'; onDone({ left: left(), picked: H.picked, miss: H.miss, help: H.help }); };
  const take = (s, who) => { if (H.done || !s || !s.parentNode) return; const sd = s.classList.contains('sd'); s.remove(); if (sd) { if (who) H.help++; else H.picked++; say(who ? `${helper}${jo(helper)} 한 알 골라냈다` : '모래! 골라냈다', true); } else { H.miss++; say('앗, 쌀알을 버렸다', false); } draw(); if (!left() && H.endT < 0) H.endT = 0.6; };
  el.querySelectorAll('.sfield span').forEach((s) => { s.onclick = (e) => { e.stopPropagation(); take(s, null); }; });
  el.querySelector('.hok').onclick = finish;
  H.tick = (dt) => { if (H.done) return; H.t += dt; H.helpT -= dt; if (H.fxT > 0) { H.fxT -= dt; if (H.fxT <= 0) fx.className = 'sfx'; }
    if (H.helpT <= 0) { H.helpT = SAND.help; const s = el.querySelector('.sfield .sd'); if (s) take(s, true); }
    if (H.endT >= 0) { H.endT -= dt; if (H.endT < 0) finish(); } if (H.t >= H.sec) finish(); draw(); };
  H.pick = (n = 1, grain = false) => { for (let k = 0; k < n; k++) take(el.querySelector(grain ? '.sfield .gr' : '.sfield .sd'), null); return left(); };
  H.left = left; H.finish = finish;
  el.style.display = 'flex'; draw(); return H;
}

/* ───── 손 장면 ② 문서 두 장 견주어 틀린 곳 찾기 ─────
   왼쪽 = 우리 집 땅 문서(진짜) · 오른쪽 = 관아 땅 세금 문서. 오른쪽에서 틀린 줄을 콕 — 찾은 줄의 세금은 빠진다.
   글을 아는 식구(reader)가 몇 초마다 이상한 줄 하나를 짚어 준다. 끝나면 onDone({ found, missed, saved }). */
export function docPanel(el, { title, lead, reader, ours, gov, made, hist, onDone }) {
  const H = { t: 0, sec: DOC.sec, hintT: DOC.hint * 0.6, done: false, found: [], tries: 0, endT: -1 };
  el.innerHTML = `<div class="cbox hand"><h2>${title}</h2><p class="clead">${lead}</p><div class="cmp docs"><div class="cmpc r"><h3>🏠 우리 집 땅 문서</h3>${ours.map((o) => `<p class="dour">${o.t}${o.note ? `<small>${o.note}</small>` : ''}</p>`).join('')}</div>` +
    `<div class="cmpc l"><h3>🏛 관아 땅 세금 문서</h3>${gov.map((g, i) => `<button class="drow" data-i="${i}"${g.bad ? ' data-bad="1"' : ''}><span>${g.t}</span><b>${g.amt}냥</b><small></small></button>`).join('')}<p class="dsum"></p></div></div>` +
    `<div class="hbar"><i></i></div><p class="hstat"></p><button class="hok">다 견주었다 — 관아에 문서를 내민다</button>${hist ? `<p class="chist">📜 ${hist}</p>` : ''}${made ? `<p class="cmade">${made}</p>` : ''}</div>`;
  const bar = el.querySelector('.hbar i'), stat = el.querySelector('.hstat'), sum = el.querySelector('.dsum'), bads = gov.filter((g) => g.bad).length;
  const total = () => gov.reduce((a, g, i) => a + (H.found.includes(i) ? 0 : g.amt), 0);
  const draw = () => { sum.innerHTML = `합계 <b>${total()}냥</b>${H.found.length ? ` <s>${gov.reduce((a, g) => a + g.amt, 0)}냥</s>` : ''}`; stat.innerHTML = `틀린 곳 <b>${H.found.length}/${bads}</b> 찾음 · 📖 ${reader}${jo(reader)} 같이 읽는다`; bar.style.width = Math.max(0, 1 - H.t / H.sec) * 100 + '%'; };
  const finish = () => { if (H.done) return; H.done = true; el.style.display = 'none'; const found = H.found.map((i) => gov[i]), missed = gov.filter((g, i) => g.bad && !H.found.includes(i)); onDone({ found, missed, saved: found.reduce((a, g) => a + g.amt, 0) }); };
  const hit = (b) => { if (H.done) return; const i = +b.dataset.i, g = gov[i]; H.tries++; if (H.found.includes(i)) return;
    if (g.bad) { H.found.push(i); b.classList.add('found'); b.classList.remove('hint'); b.querySelector('small').textContent = '✔ ' + g.bad; if (H.found.length >= bads && H.endT < 0) H.endT = 1.1; }
    else { b.classList.add('okrow'); b.querySelector('small').textContent = '— 우리 문서와 같다'; setTimeout(() => b.classList.remove('okrow'), 700); }
    draw(); };
  el.querySelectorAll('.drow').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); hit(b); }; });
  el.querySelector('.hok').onclick = finish;
  H.tick = (dt) => { if (H.done) return; H.t += dt; H.hintT -= dt;
    if (H.hintT <= 0) { H.hintT = DOC.hint; const b = [...el.querySelectorAll('.drow[data-bad]')].find((x) => !x.classList.contains('found') && !x.classList.contains('hint')); if (b) { b.classList.add('hint'); b.querySelector('small').textContent = `📖 ${reader}: 「이 줄이 이상한데?」`; } }
    if (H.endT >= 0) { H.endT -= dt; if (H.endT < 0) finish(); } if (H.t >= H.sec) finish(); draw(); };
  H.pick = (n = 1) => { for (let k = 0; k < n; k++) { const b = [...el.querySelectorAll('.drow[data-bad]')].find((x) => !x.classList.contains('found')); if (b) hit(b); } return H.found.length; };
  H.finish = finish;
  el.style.display = 'flex'; draw(); return H;
}
const jo = (w) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? '이' : '가'; };

/* 군포 고지서(셋째 해): 해마다 오르는 몫을 막대로 */
export function gunpoBars(parts, years) {
  const max = Math.max(...years.map((y) => y.amt), 1);
  return `<div class="gpb">${years.map((y) => `<div class="gpr${y.now ? ' now' : ''}"><span>${y.t}</span><i style="width:${Math.round(y.amt / max * 100)}%"></i><b>${y.amt}냥</b></div>`).join('')}</div>` +
    `<p class="gpp">${parts.map((p) => `<span>${p.t} <b>${p.amt}냥</b></span>`).join(' + ')}</p>`;
}
