/* 「한 집안 백 년」 채우기 2 — 끝나도 남는다(설계 ①-7, 2026-12-09): 끝 화면 다섯 칸 · 족보 한 줄(kworld_scene_trail) · 도감 표.
   놀이 규칙은 건드리지 않는다 — 집안 기록(kworld_farm_line_v1)과 3대 끝의 값을 읽어 글만 만든다.
   「진짜 역사는」 칸은 README 의 지도서 확인 줄만 옮긴다(교과서 밖은 «교과서 밖 이야기»로 따로). */
import { STARTS } from './house.js?v=7';
import { C_NAME, LEARN } from './gen2.js?v=2';
import { END8, D3_NAME, TAG1862 } from './gen3.js?v=3';
import { H6 } from './start6.js?v=2';

const jo = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? a : b; };
const ro = (w) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 && c % 28 !== 8 ? '으로' : '로'; };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const C1 = { ship: '거둔 쌀을 배에 실어 한양으로 보냈다', town: '거둔 쌀을 읍내 장에 팔았다' };
const C2 = { self: '고추를 사서 다른 장에 팔아 보았다', pedd: '보부상에게 밑천을 맡겼다', farm: '장사 대신 농사에만 힘썼다' };
const D4SAN = { petition: '산골 밤 모임에서 화전민들과 이름을 모았다', watch: '산골 밤 모임을 지켜보았다', bribe: '산길 장수에게 줄을 댔다' };

/* ① 내가 걸어온 길 — 대마다 고른 것을 차례로 한 줄씩 */
function road(c) { const { g1, g2, e } = c, out = [], add = (n, t) => { if (t) out.push([n, t]); };
  if (g1) { const a = g1.assets || {}, st = STARTS[g1.start] || STARTS.sojak;
    add(1, `${st.name}${ro(st.name)} 출발했다`);
    if (a.freed === 'buy') add(1, `엽전을 모아 속량했다 — 노비 문서를 돌려받았다`); else if (a.freed === 'run') add(1, '밤길로 달아나 산골에서 제 이름으로 살았다'); else if (a.slave) add(1, '주인집 일을 먼저 하며 엽전을 모았다');
    if (a.ybBorn) add(1, `서당에서 글을 가르쳤다${a.office ? ' · 고을 일을 맡았다' : ''}${a.exam ? ' · 아이에게 과거 공부를 시켰다' : ''}`);
    if (a.yangban && !a.ybBorn) add(1, '공명첩(이름 없는 임명장)을 사서 양반이 되었다');
    if (a.ox) add(1, '소를 들였다'); if ((a.bo | 0) >= 6) add(1, '개울에 보를 쌓았다');
    if (a.duty) add(1, `품삯 없는 부역에 ${a.duty}번 나갔다${a.dutyFam ? ` · 큰아들도 ${a.dutyFam}철 끌려 나갔다` : ''}`);
    if (a.nobi) add(1, '빚을 못 갚아 빚 문서를 쓰고 노비가 되었다'); if (a.fled) add(1, a.san ? '빚 때문에 밤에 고을을 떠나 산골에서 화전을 일구었다' : '빚 때문에 밤에 고을을 떠났다');
    add(1, (a.own | 0) ? `내 논 ${a.own}배미 — 「${g1.label}」` : `「${g1.label}」`);
    if (g1.heir) add(1, `↓ ${g1.heir.name}에게 집을 물려주었다`); }
  if (g2) { const k = g2.choices || {}, a = g2.assets || {};
    if (a.freed === 'buy') add(2, '엽전을 모아 속량했다'); add(2, C1[k.c1]); add(2, C2[k.c2]); add(2, (C_NAME.c3 || {})[k.c3]); if (g2.learn && LEARN[g2.learn]) add(2, `선비에게 ${LEARN[g2.learn].t}를 배웠다`); add(2, (C_NAME.c4 || {})[k.c4]); add(2, (C_NAME.c5 || {})[k.c5]);
    add(2, `「${g2.label}」`); if (g2.heir) add(2, `↓ ${g2.heir.name}에게 집을 물려주었다`); }
  { const d = c.d || {}, H = D3_NAME;
    add(3, (H.h1 || {})[d.d1]); add(3, (H.h2 || {})[d.d2]); add(3, d.d3 === 'yb' ? '양반이라 군포를 안 냈다' : (H.h3 || {})[d.d3]); add(3, c.san && D4SAN[d.d4] ? D4SAN[d.d4] : (H.h4 || {})[d.d4]); add(3, (H.h5 || {})[d.d5]);
    if (c.raid === 'raid') add(3, '봉기의 밤 곳간을 털렸다 — 다친 사람은 없었다'); else if (c.raid === 'pass') add(3, '횃불 무리가 「곳간을 열었던 집」이라며 지나갔다'); }
  return `<ol class="f5road">${out.map(([n, t]) => `<li><i>${n}대</i>${esc(t)}</li>`).join('')}</ol><p class="f5rule">→ ${esc(e.rule || '')}</p>`; }

/* ② 가 보지 않은 길 — 기록에서 고르지 않은 큰 갈림길 2~4개 */
function notTaken(c) { const { g1, g2, e } = c, d = c.d || {}, k = (g2 && g2.choices) || {}, a1 = (g1 && g1.assets) || {}, out = [];
  if (d.d5) { const alt = c.san ? { lead: ['follow', '고개를 내려가 따라갔다면 — 🤝 +1, 고을 사람들과 함께 장부가 타는 것을 보았을 것이다'], follow: ['shut', '산골에 남았다면 — 봄 일은 했겠지만 🤝 −1'], shut: ['follow', '고개를 내려가 따라갔다면 — 🤝 +1, 떠난 집을 고을 사람들이 다시 반겼을 것이다'], gov: ['follow', '따라갔다면 — 상은 없었겠지만 고을 사람들이 등을 돌리지 않았을 것이다'] }
      : { lead: ['shut', '문을 닫았다면 — 잡혀갈 일은 없었겠지만 「읍내 쪽 하늘이 붉다」는 소식만 들었을 것이다(🤝 −1)'], follow: ['lead', '앞장섰다면 — 무리가 내 뒤를 따랐을 것이다(🤝 +2) · 대신 뒤에 관아에 잡혀갔을 것이다'], shut: ['follow', '따라갔다면 — 관아 장부가 탈 때 우리 빚 문서도 함께 없어졌을 것이다(🤝 +1)'], gov: ['follow', '따라갔다면 — 관아의 상은 없었겠지만 이웃의 인심을 잃지 않았을 것이다'] };
    const x = alt[d.d5]; if (x) out.push(x[1]); }
  if (g2 && k.c3 && k.c3 !== 'go' && e.k !== 'craft') out.push('2대에 화성 쌓는 터에 직접 갔다면 — 일한 만큼 품삯을 받고, 돌 다듬는 솜씨가 집안에 남았을 것이다(「솜씨로 사는 집」 쪽 길)');
  else if (g2 && k.c3 === 'go') out.push('2대에 화성에 가지 않았다면 — 그해 우리 논마다 쌀이 한 섬씩 더 났을 것이다');
  if (g2 && k.c4 && k.c4 !== 'trade' && e.k !== 'trade') out.push('2대 넷째 해에 포구에 가게를 냈다면 — 철마다 돈이 쌓이고, 3대까지 이어지면 「장사로 일어선 집」이 되었을 것이다');
  else if (g2 && k.c4 === 'trade') out.push('2대에 아이들을 서당에 보냈다면 — 글 아는 식구가 늘어 3대에 관아 문서를 따지기 쉬웠을 것이다');
  if (g2 && k.c5 && k.c5 !== 'open' && out.length < 4) out.push('2대 흉년에 곳간을 열었다면 — 3대에 이웃 손자들이 「그 은혜 안 잊었소!」 하고 반겼을 것이다');
  if (!a1.yangban && !a1.ybBorn && e.k !== 'yb' && out.length < 4) out.push('공명첩(이름 없는 임명장)을 샀다면 — 군포를 안 내는 「양반이 된 집」이 되었을 것이다(대신 「이름만 양반」 소리를 듣는다)');
  if (d.d3 && d.d3 !== 'leave' && !c.fled && out.length < 4) out.push('3대 셋째 해 군포 때 밤에 떠났다면 — 산골에서 화전을 일구는 「고을을 떠난 집」으로 살았을 것이다');
  if (out.length < 2) out.push(`다른 출발(${Object.values(STARTS).filter((s) => s !== STARTS[(g1 && g1.start) || 'sojak']).map((s) => s.name).join(' · ')})로 시작했다면 — 할 수 있는 일과 못 하는 일이 달랐을 것이다`);
  return `<ul>${out.slice(0, 4).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`; }

/* ③ 진짜 역사는 — README 의 지도서 확인 줄만 */
function history(c) { const { g1, g2, e } = c, a1 = (g1 && g1.assets) || {}, k = (g2 && g2.choices) || {}, L = [];
  L.push('몇몇 힘센 집안이 나라 일을 쥐고 흔들었다(세도 정치).');
  L.push('「사람이 곧 하늘」이라며 사람은 누구나 귀하다고 가르친 동학이 퍼졌다.');
  if (e.k === 'yb' || a1.yangban) L.push(H6.paper + '.');
  if (a1.ybBorn) L.push(H6.yb + '.');
  if (e.k === 'free' || a1.slave || a1.nobi) L.push(H6.nobi + '.');
  L.push('모내기가 퍼져 적은 일손으로 넓게 짓는 농민이 나타났고, 벼를 벤 논에 보리를 심어 두 번 거두었다.');
  L.push('장시가 닷새마다 서고 보부상이 장과 장을 이었다 · 담배 같은 팔 작물을 기르고, 상평통보가 널리 쓰였다.');
  if (g2 && (k.c4 === 'show' || k.c4 === 'seodang' || g2.learn)) L.push('한글 소설 · 판소리 · 탈놀이가 서민들 사이에 퍼졌다 · 실학자들은 농업과 상공업처럼 백성의 살림에 쓸모 있는 학문을 연구했다.');
  return `<ul>${L.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="f5out">«교과서 밖 이야기» — 1862년 농민 봉기의 모습 · 환곡 · 군포의 몫들 · 균역법 · 화성 쌓기와 거중기 · 포구 · 산골과 광산 · 우리 고을과 사람 이름 · 모든 값</p>`; }

/* ④ 너라면? — 끝을 가른 가장 큰 고르기에 묶은 물음 하나 */
function ifMe(c) { const { g1, e } = c, a1 = (g1 && g1.assets) || {};
  const Q = { rich3: '세 대 내내 땅을 늘렸다. 그동안 땅을 판 이웃은 어떻게 살았을까? 너라면 흉년에 곳간을 열었을까?',
    yb: a1.ybBorn ? '가난한 양반 — 너라면 땅을 팔아서라도 체면을 지켰을까, 품을 팔아서라도 살림을 챙겼을까?' : '돈으로 양반 이름을 살 수 있다면 너라면 샀을까? 「이름만 양반」이라는 말을 들으면 어떤 마음일까?',
    trade: '농사 대신 장사를 고른 집 — 너라면 논과 가게 가운데 무엇을 아이에게 물려줄까?',
    craft: '화성에서 배운 돌 다듬는 솜씨가 집안을 살렸다. 너라면 땅과 솜씨 가운데 무엇을 더 믿을까?',
    keep: '크게 늘리지도 잃지도 않은 집 — 너라면 더 가지려고 모험했을까, 지키는 쪽을 골랐을까?',
    tenant: '땅 없이 세 대를 버틴 집 — 너라면 무엇이 있어야 「잘 살았다」고 할 수 있을까?',
    free: `노비 문서에서 벗어난 집 — 너라면 ${a1.freed === 'run' ? '밤길로 달아났을까, 엽전을 모았을까' : '엽전을 모았을까, 밤길로 달아났을까'}? 신분은 왜 자식에게까지 이어졌을까?`,
    leave: '세금이 너무 무거울 때 너라면 고을에 남았을까, 떠났을까? 떠나면 무엇을 두고 가게 될까?' };
  return `<p>${esc(Q[e.k] || Q.tenant)}</p>`; }

/* ⑤ 다음에 열린 것 — 출발(STARTS 여는 규칙) · 본 끝 · 다음 길 */
const HINT = { rich3: '세 대 내내 논을 늘리고, 봉기의 밤에 곳간을 지켜 보자', yb: '공명첩(이름 없는 임명장)을 사 보자 — 1대 겨울 관아 곁', trade: '2대 넷째 해 봄에 포구에 가게를 내 보자', craft: '2대 셋째 해 여름에 화성 쌓는 터에 가 보자', keep: '제 논을 지키며 크게 늘리지도 잃지도 말아 보자', tenant: '남의 땅을 지으며 세 대를 버텨 보자', free: '「노비」로 출발해 보자', leave: '3대 셋째 해 군포 때 밤에 떠나 보자' };
function nextOpen(c) { const { line, e } = c, done1 = (line.gens || []).some((g) => g.gen === 1), L = [];
  const open = Object.entries(STARTS).filter(([, s]) => !s.later && (!s.needDone || done1)), shut = Object.entries(STARTS).filter(([, s]) => s.later || (s.needDone && !done1));
  L.push(`📜 첫 화면에 「📍 우리 집안」 줄과 <b>우리 집안 족보 한 장</b>이 남았다 — 끝 「${esc(e.name)}」`);
  L.push(shut.length ? `🧭 열린 출발 ${open.length}/4 — ${open.map(([, s]) => s.name).join(' · ')} · 아직 잠김: ${shut.map(([, s]) => s.name).join(' · ')}(1대를 한 번 끝내면 열린다)` : `🧭 출발 넷이 다 열려 있다 — ${open.map(([, s]) => s.name).join(' · ')}`);
  const seen = c.seen || [], left = END8.filter((x) => !seen.includes(x.k));
  if (!left.length) L.push('🏁 <b>다 열렸다</b> — 끝 여덟을 다 보았다! 다른 출발로 다른 길을 걸어 보자.');
  else { L.push(`🏁 본 끝 ${END8.length - left.length}/8 — 아직 못 본 끝: ${left.map((x) => `${x.ic} ${x.name}`).join(' · ')}`); const h = left[0]; L.push(`👉 다음엔 「${esc(STARTS[c.alt] ? STARTS[c.alt].name : '다른 출발')}」${ro(STARTS[c.alt] ? STARTS[c.alt].name : '출발')} — ${h.name}${jo(h.name, '을', '를')} 보려면 ${HINT[h.k] || '다른 길을 골라 보자'}`); }
  return `<ul>${L.map((t) => `<li>${t}</li>`).join('')}</ul>`; }

/* 다섯 칸 한 묶음. c = { line, g1, g2, e, tag, d:{d1..d5}, san, fled, raid, seen:[끝 k…], alt } */
export function fiveHtml(c) {
  const box = (n, ic, h, body) => `<section class="f5 f5-${n}"><h3><span>${ic}</span>${h}</h3>${body}</section>`;
  return `<div class="f5s">${box(1, '👣', '내가 걸어온 길', road(c))}${box(2, '🔀', '가 보지 않은 길', notTaken(c))}${box(3, '📜', '진짜 역사는', history(c))}${box(4, '❓', '너라면?', ifMe(c))}${box(5, '🔓', '다음에 열린 것', nextOpen(c))}</div>`; }

/* 족보 한 줄(kworld_scene_trail — /kworld/jokbo.html 이 읽는다): kit 의 remember 와 같은 모양 { id, title, head, at, marks:[{t, ok}] } */
export function trailRow({ g1, g2, rec, e, tag, own, letters, san }) {
  const bad = (l) => /노비|떠난/.test(l || '');
  const marks = [g1 ? { t: `1대 「${g1.label}」`, ok: !bad(g1.label) } : null, g2 ? { t: `2대 「${g2.label}」`, ok: !bad(g2.label) } : null, { t: `3대 「${rec.label}」`, ok: !bad(rec.label) }, { t: `🔥 1862년 ${tag}`, ok: tag === TAG1862.lead || tag === TAG1862.follow }, { t: `🌾 내 논 ${own}`, ok: own >= 1 }, { t: `📖 글 ${letters}`, ok: letters > 0 }].filter(Boolean);
  return { id: 'farm', title: '한 집안 백 년', head: `${e.ic} ${e.name}${san && e.k === 'leave' ? ' — 산골에서 새 삶' : ''} · 1862년 ${tag}`, at: new Date().toISOString(), marks }; }
export const TRAIL_KEY = 'kworld_scene_trail';
export function writeTrail(row) { try { const list = JSON.parse(localStorage.getItem(TRAIL_KEY) || '[]'); list.push(row); while (list.length > 300) list.shift(); localStorage.setItem(TRAIL_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } }

/* 도감(../core/bigdogam.js meet): 사람 · 물건 · 곳. fact = README 가 지도서에 있다고 한 것만 true */
export const DG = {
  ourtown: { name: '우리 고을', kind: 'place', line: '논과 개울, 이웃 세 집이 사는 고을', fact: false },
  modae: { name: '모내기', kind: 'thing', line: '모를 길러 옮겨 심으면 김매기가 줄고 더 거둔다', fact: true },
  buyeok: { name: '부역', kind: 'thing', line: '관아가 불러낸 길 닦기 — 품삯이 없다', fact: false },
  gunpo: { name: '군포', kind: 'thing', line: '군대 가는 대신 내던 베 — 늘 무거웠다', fact: false },
  hwangok: { name: '환곡', kind: 'thing', line: '봄에 꿔 주고 가을에 이자를 붙여 받던 곡식', fact: false },
  jangsi: { name: '장시(읍내 장)', kind: 'place', line: '닷새마다 서는 장 — 쌀 · 베 · 담배를 사고판다', fact: true },
  sangpyeong: { name: '상평통보', kind: 'thing', line: '조선 후기에 널리 쓰인 엽전', fact: true },
  dambae: { name: '담배', kind: 'thing', line: '팔려고 기르는 작물(상품 작물)', fact: true },
  gongmyeong: { name: '공명첩', kind: 'thing', line: '이름 칸이 빈 임명장 — 돈을 내고 산다', fact: true },
  seodang: { name: '서당', kind: 'place', line: '아이들이 훈장님께 글을 배우던 곳', fact: false },
  nobimun: { name: '노비 문서', kind: 'thing', line: '노비 신분이 적힌 문서 — 자식에게 이어진다', fact: false },
  port: { name: '포구 큰 장', kind: 'place', line: '배가 드나드는 강가 큰 장', fact: false },
  bori: { name: '보리(두 번 거두기)', kind: 'thing', line: '벼 벤 논에 보리를 심어 한 해에 두 번', fact: true },
  hwaseong: { name: '화성 쌓는 터', kind: 'place', line: '일한 만큼 품삯을 받으며 성을 쌓던 곳', fact: false },
  geojunggi: { name: '거중기', kind: 'thing', line: '도르래와 바퀴로 무거운 돌을 들어 올린다', fact: false },
  sucha: { name: '수차(물레바퀴)', kind: 'thing', line: '논에 물을 퍼 올리는 바퀴 — 실학', fact: true },
  geoleum: { name: '거름', kind: 'thing', line: '거름을 넉넉히 만들어 더 거둔다 — 실학', fact: true },
  talnori: { name: '탈놀이', kind: 'thing', line: '탈을 쓰고 양반을 놀리던 놀이판', fact: true },
  hangeul: { name: '한글 소설', kind: 'thing', line: '글 모르는 사람도 귀로 즐긴 이야기책', fact: true },
  shop: { name: '포구 가게', kind: 'place', line: '우리 집이 포구 큰 장에 낸 작은 가게', fact: false },
  sedo: { name: '세도 정치', kind: 'thing', line: '몇몇 힘센 집안이 나라 일을 쥐고 흔들었다', fact: true },
  donghak: { name: '「사람이 곧 하늘」(동학)', kind: 'thing', line: '사람은 누구나 귀하다는 가르침', fact: true },
  y1862: { name: '1862년 봄밤', kind: 'thing', line: '여러 고을 농민들이 횃불을 들었다', fact: false },
  san: { name: '산골', kind: 'place', line: '고을을 떠난 사람들이 비탈을 일구는 곳', fact: false },
  hwajeon: { name: '화전(뙈기밭)', kind: 'thing', line: '덤불을 베어 일군 비탈 밭', fact: false },
  yakcho: { name: '약초', kind: 'thing', line: '숲 가장자리에서 캐어 장수에게 판다', fact: false },
  mine: { name: '광산 굴 입구', kind: 'place', line: '은 · 구리를 캐는 굴 — 우리는 입구까지만', fact: false },
  jokbo: { name: '족보', kind: 'thing', line: '집안 사람들을 대대로 적은 책', fact: true },
  /* 사람(모두 꾸민 사람 — 보부상 · 전기수만 교과서에 나오는 사람들) */
  lord: { name: '양반댁 나리', kind: 'person', line: '논 주인 — 거둔 것의 반을 가져간다', fact: false },
  ajeon: { name: '아전', kind: 'person', line: '관아에서 세금을 걷으러 오는 사람', fact: false },
  bobusang: { name: '보부상', kind: 'person', line: '이 장 저 장을 돌며 장과 장을 잇는 장사꾼', fact: true },
  gilson: { name: '길손', kind: 'person', line: '먼 길 온 나그네 — 아랫녘 소식을 전한다', fact: false },
  gaekju: { name: '객주(포구 큰 상인)', kind: 'person', line: '쌀을 배에 실어 한양에 보내는 상인', fact: false },
  jeongisu: { name: '전기수', kind: 'person', line: '장터에서 한글 소설을 읽어 주는 이야기꾼', fact: true },
  seonbi: { name: '고을에 온 선비', kind: 'person', line: '농사짓는 형편을 묻고 새 방법을 알려 준다', fact: false },
  santrader: { name: '산길 장수', kind: 'person', line: '숯 · 약초를 사서 고개 너머 장에 판다', fact: false },
  mineboss: { name: '광산 우두머리', kind: 'person', line: '광주리마다 품삯을 셈해 준다', fact: false } };
