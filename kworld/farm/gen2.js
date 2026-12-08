/* 「한 집안 백 년」 2대 · 정조 임금 때 — 표와 화면 조각(2026-12-08, 설계 ② A-8 · A-12 · A-14 차례 2 · 차례 3)
   놀이 규칙은 farm.js(2대 갈래는 S.gen === 2 로 가른다), 여기는 식구 · 값 · 장날 · 고르기 카드만.
   사실 / 꾸민 것: 장시가 닷새마다 · 보부상 · 상평통보 · 벼 벤 논에 보리 = 지도서 5-2 p.209~212.
   포구 · 배로 쌀 실어 보내기 · 포구 큰 상인 · 고개 도둑 소문 · 모든 값과 이름 = 꾸민 것(✋ README).
   차례 3(셋째~다섯째 해): 실학(p216~217) · 한글 소설과 전기수(p222) · 판소리 · 탈놀이(p224) · 서당 = 지도서.
   수원 화성을 쌓은 일 · 품삯 · 거중기 · 임금이 돌아가신 일 · 흉년의 곳간 · 수차 · 모든 값과 이름 = 교과서 밖 / 꾸민 것(✋ README). */

export const GEN2_OPEN_YEARS = 5;   /* 2대는 다섯 해 모두 열렸다(A 차례 3) — 다섯째 해 끝에 물려주기, 3대는 다음 차례 */

/* ───── 2대 식구: 물려받은 아이가 「나」, 짝 하나와 아이 둘 ───── */
export function FAMILY2(heir) {
  const sp = heir.girl ? { id: 'g2spm', name: '만복', rel: '바깥양반', age0: heir.age + 2, shirt: 0xd8ccb0, hat: 'scarf', sc: 1, role: 'sp', man: true }
    : { id: 'g2sp', name: '말순', rel: '안사람', age0: Math.max(26, heir.age - 3), girl: true, shirt: 0xf0dcc0, chima: 0x2e5a4a, hat: 'bun', sc: 1, role: 'sp' };
  return [sp,
    { id: 'g2k1', name: '칠복', rel: '큰아들', age0: 12, shirt: 0xe4d6b8, hat: 'scarf', sc: 0.86, role: 'son' },
    { id: 'g2k2', name: '옥분', rel: '딸', age0: 9, girl: true, shirt: 0xf6dcc8, chima: 0x7a3a5a, hat: 'bun', sc: 0.76, role: 'kid' }].map((m) => ({ ...m, job: null, ill: false, did: {}, edu: 0, sold: 0 }));
}
export const G2_IDS = ['g2sp', 'g2spm', 'g2k1', 'g2k2'];

/* ───── 물려받은 첫 솜씨가 2대에서 하는 일(A-10 3) ───── */
export const SKILL2 = {
  geul: '배 문서를 읽어 셈에 속지 않는다(배 값을 덜 받는 일이 없다)',
  non: '논일이 빠르다(심기 · 거두기 · 보리 심기)',
  jang: '어느 장에서 팔든 1냥씩 더 받는다',
  pum: '어느 장에서 팔든 1냥씩 더 받는다',
  bae: '베 짜는 식구가 한 필씩 더 짠다',
  so: '소 값이 싸고(60냥) 달구지에 더 싣는다',
  bat: '밭에서 더 거둔다',
  jip: '이웃과 잘 지낸다 — 인심 +1로 시작'
};

/* ───── 이웃 세 집안의 2대(A-12) ───── */
export const NB2 = { A: { name: '김 덕구', son: '덕구', dad: '김 서방', old: '김 영감' }, B: { name: '박 만득', son: '만득', dad: '박 서방', old: '박 영감' }, C: { name: '최 용이', son: '용이', dad: '최 서방', old: '최 영감' } };

/* ───── 값(꾸민 것) — 2대 해마다 쌀 한 섬의 장날 값 ───── */
export const PRICE2 = [6, 6, 7, 6, 9];
export const GOODS = { buy: 4, buyOff: 6, sell: 9, sellOff: 7 };   /* 고추 한 짐: 포구 큰 장 장날 4냥(다른 날 가게 6냥) → 고개 너머 장 장날 9냥(다른 날 7냥) */
export const TRUST = { amt: 20, back: 26 };                       /* 보부상에게 맡긴 밑천 20냥 → 가을에 26냥 */

/* ───── 장날(장은 닷새마다) — 한 철 = 닷새. 고을마다 장날을 엇갈려 열어 보부상이 이 장 저 장을 돈다 ───── */
export const JANG = { town: 1, port: 2, next: 3 };   /* 0부터 센 날: 둘째 날(2·7일) 읍내 · 셋째 날(3·8일) 포구 큰 장 · 넷째 날(4·9일) 고개 너머 */
export const JANG_NAME = { town: '읍내 장', port: '포구 큰 장', next: '고개 너머 장' };
export const JANG_DAYS = { town: '2·7일', port: '3·8일', next: '4·9일' };
export const DAY_NAME = ['하루', '이틀', '사흘', '나흘', '닷새'];
export function jangHtml(day, frac) {
  const cell = (i) => { const k = Object.keys(JANG).find((w) => JANG[w] === i); return `<span class="jd${i === day ? ' now' : ''}${k ? ' on' : ''}"><b>${i + 1}일</b>${k ? `<small>${{ town: '읍내', port: '포구', next: '고개 너머' }[k]}</small>` : '<small>·</small>'}${i === day ? `<i style="width:${Math.round(frac * 100)}%"></i>` : ''}</span>`; };
  const open = Object.keys(JANG).find((w) => JANG[w] === day);
  return `<div class="jh">🗓 장날 — 장은 닷새마다</div><div class="jr">${[0, 1, 2, 3, 4].map(cell).join('')}</div><div class="jt">${open ? `오늘은 <b>${JANG_NAME[open]}</b>이 선다 — 제값` : '오늘은 장이 없다 — 가게에서는 헐값'}</div>`;
}

/* ───── 고르기 카드: 고르기 전에 얻는 것 · 잃는 것 · 위험을 보여 준다 ───── */
export function choiceCard(el, { title, lead, opts, hist, made, onPick }) {
  el.innerHTML = `<div class="cbox"><h2>${title}</h2>${lead ? `<p class="clead">${lead}</p>` : ''}<div class="copts">` +
    opts.map((o) => `<button class="chc${o.off ? ' off' : ''}${o.def ? ' def' : ''}" data-k="${o.k}" ${o.off ? 'disabled' : ''}><span class="cic">${o.ic}</span><b>${o.t}</b>` +
      `<span class="cg">➕ ${o.gain}</span><span class="cl">➖ ${o.lose}</span>${o.risk ? `<span class="cr">⚠ ${o.risk}</span>` : ''}${o.off ? `<em>${o.off}</em>` : o.note ? `<em class="cn">${o.note}</em>` : ''}</button>`).join('') +
    `</div>${hist ? `<p class="chist">📜 ${hist}</p>` : ''}${made ? `<p class="cmade">꾸민 것 — ${made}</p>` : ''}</div>`;
  el.querySelectorAll('.chc:not(.off)').forEach((b) => { b.onclick = () => { el.style.display = 'none'; onPick(b.dataset.k); }; });
  el.style.display = 'flex';
}

/* ───── 차례 3 — 셋째 해 「화성을 쌓는다는 소식」 · 넷째 해 「구경과 글」 · 다섯째 해 「흉년」(값은 모두 꾸민 것) ───── */
export const HWA = { lift: 3, dress: 2, liftN: 4, dressN: 3, dressMax: 6, skillN: 3 };   /* 돌 하나 올리면 3냥 · 하나 다듬으면 2냥 · 셋 넘게 다듬으면 돌 다듬는 솜씨 */
export const C4 = { seodang: 6, show: 2, shop: 40, till: [6, 6, 6, 4] };                 /* 서당 사례 · 구경 값 · 포구 가게 밑천 · 가게가 철마다 버는 돈 */
export const FAMINE = 1.45;                                                              /* 흉년 겨울 쌀값(장날 값 × 1.45) */
export const LEARN = { sucha: { t: '수차(물레바퀴)로 물 퍼 올리기', ic: '💧', d: '가뭄이 들어도 우리 논에 물을 댄다' }, geoleum: { t: '거름 넉넉히 만들어 주기', ic: '🌱', d: '우리 논마다 해마다 쌀 +1섬' } };
export const C_NAME = { c3: { go: '한 철 내가 화성에 일하러 갔다', fam: '식구를 화성에 보냈다', no: '화성에 가지 않고 농사에 힘썼다' }, c4: { seodang: '아이들을 서당에 보냈다', show: '한글 소설과 탈놀이를 구경했다', land: '논을 샀다', trade: '포구 큰 장에 작은 가게를 냈다' }, c5: { open: '흉년에 곳간을 열었다', sell: '쌀값이 오를 때 팔았다', shut: '흉년에 문을 닫았다' } };
/* 견주는 카드(셋째 해: 1대의 부역 ↔ 2대의 화성 일) — 왼쪽 · 오른쪽 두 칸, 단추 하나 */
export function compareCard(el, { title, head, left, right, foot, made, btn, onOk }) {
  const col = (c, k) => `<div class="cmpc ${k}"><h3>${c.h}</h3>${c.rows.map((r) => `<p>${r}</p>`).join('')}</div>`;
  el.innerHTML = `<div class="cbox"><h2>${title}</h2>${head ? `<p class="cmph">${head}</p>` : ''}<div class="cmp">${col(left, 'l')}${col(right, 'r')}</div>${foot ? `<p class="chist">📜 ${foot}</p>` : ''}${made ? `<p class="cmade">${made}</p>` : ''}<button class="cok" data-k="ok">${btn}</button></div>`;
  el.querySelector('.cok').onclick = () => { el.style.display = 'none'; onOk(); };
  el.style.display = 'flex';
}
/* 장면 한 장(선비와의 이야기 · 탈놀이 · 전기수 끝) — 말 한 줄들 + 단추 */
export function talkCard(el, { title, lines, foot, made, btn, onOk }) {
  el.innerHTML = `<div class="cbox"><h2>${title}</h2><div class="tlk">${lines.map(([who, t]) => `<p><b>${who}</b> ${t}</p>`).join('')}</div>${foot ? `<p class="chist">📜 ${foot}</p>` : ''}${made ? `<p class="cmade">${made}</p>` : ''}<button class="cok" data-k="ok">${btn}</button></div>`;
  el.querySelector('.cok').onclick = () => { el.style.display = 'none'; onOk(); };
  el.style.display = 'flex';
}
