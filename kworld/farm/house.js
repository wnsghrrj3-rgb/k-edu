/* 「한 집안 백 년」 틀(2026-12-07, 설계 「시간탐험대_큰판셋_깊고넓게_전체설계_v1」 ② A-14 차례 1)
   시절(대) · 출발 · 식구 일 나누기 · 물려주기 기록 — 놀이 규칙은 farm.js, 여기는 표와 화면 조각만. */

/* ───── 시절 셋(A-2) — 1대는 처음부터, 2대는 1대를 끝내면 · 3대는 2대를 끝내면 열린다(needGen) ───── */
export const GENS = [
  { n: 1, king: '영조 임금 때', short: '영조', q: '왜 어떤 집은 부자가 되고 어떤 집은 땅을 잃었을까', open: true,
    /* A-7 「지금 판에서 고칠 것」: 군포는 무겁다가 넷째 해에 반으로(균역법 — 두 필 → 한 필). 해마다 무거워지는 것은 3대로 옮김 */
    gunpo: [24, 24, 24, 12, 12], gunpoWhy: ['장정 몫 베 두 필', '장정 몫 베 두 필', '장정 몫 베 두 필', '균역법으로 한 필로 줄었다', '균역법으로 한 필로 줄었다'], injing: false },
  { n: 2, king: '정조 임금 때', short: '정조', q: '농사 말고도 사는 길이 생겼다. 무엇으로 살까', open: true, needGen: 1,
    /* 균역법 뒤 — 해마다 한 필(12냥) */
    gunpo: [12, 12, 12, 12, 12], gunpoWhy: ['균역법 뒤로 장정 몫 베 한 필', '균역법 뒤로 장정 몫 베 한 필', '균역법 뒤로 장정 몫 베 한 필', '균역법 뒤로 장정 몫 베 한 필', '균역법 뒤로 장정 몫 베 한 필'], injing: false },
  { n: 3, king: '세도 정치 때', short: '세도', q: '참을까, 떠날까, 일어날까', open: true, needGen: 2,   /* A 차례 4: 2대를 끝내면 열린다(셋째 해까지 — 넷째 해부터는 다음 차례) */
    /* 예전 「다섯 해」의 갈수록 무거워지는 군포 — 3대에서 쓴다(달아난 이웃 몫은 셋째 해부터 따로 붙는다) */
    gunpo: [15, 25, 35, 45, 45], gunpoWhy: ['장정 한 몫', '갓난아기 몫까지', '돌아가신 증조할아버지 몫까지', '달아난 이웃 몫까지', '달아난 이웃 몫까지'], injing: true }];
export const CLOTH_GUNPO = 12;   /* 집에서 짠 군포 베 한 필 = 군포 12냥 몫 */

/* ───── 출발 넷(A-3) ───── */
export const STARTS = {
  sojak: { name: '남의 땅 짓는 집', first: true, can: '땅 빌려 짓기 · 품팔이 · 장에 팔기', cant: '처음엔 소와 제 논이 없다', load: '거둔 것의 반은 땅 주인 몫', up: '넓게 지어 제 땅 사기', down: '빚 · 고을 떠나기', rice: 3, coin: 12 },
  jajak: { name: '제 땅 짓는 집', can: '위에 더해 논 늘리기 · 소 부리기', cant: '—', load: '세금이 다 내 몫', up: '부농 · 공명첩', down: '흉년 한 번에 땅 팔기', rice: 2, coin: 10, needDone: true },
  /* A 차례 6: 두 출발을 연다 — 한 번 1대를 끝내면 열리고(제 땅 짓는 집과 같다) «어려운 출발» 꼬리표. ?start=nobi · ?start=yangban 이면 바로 */
  nobi: { name: '노비', hard: true, needDone: true, can: '주인집 일을 먼저 한 뒤 남는 시간에 내 일', cant: '고을 밖으로 못 나감 · 땅 문서에 내 이름 못 씀', load: '주인에게 바치는 몫', up: '돈을 모아 벗어나기 · 달아나기', down: '붙잡히면 더 무거운 일', rice: 2, coin: 4 },
  yangban: { name: '가난한 양반', hard: true, needDone: true, can: '글 가르치기 · 문서 써 주기 · 군포 안 냄', cant: '장사와 품팔이를 하면 눈총(인심이 깎임)', load: '체면 · 제사', up: '과거 공부 · 고을 일', down: '땅을 다 팔고 이름만 남기', rice: 3, coin: 8 } };

/* ───── 식구(A-5) — 나 말고 셋. 나이는 첫 해 나이, 해마다 한 살씩 ───── */
export const FAMILY0 = () => [
  { id: 'sun', name: '순덕', rel: '안사람', age0: 31, girl: true, shirt: 0xe8c8b0, chima: 0x8e2c3c, hat: 'bun', sc: 1 },
  { id: 'sam', name: '삼돌', rel: '큰아들', age0: 12, shirt: 0xd8ccb0, hat: 'scarf', sc: 0.86 },
  { id: 'kkot', name: '꽃님', rel: '딸', age0: 9, girl: true, shirt: 0xf4e6b4, chima: 0x34467e, hat: 'bun', sc: 0.76 }].map((m) => ({ ...m, job: null, ill: false, did: {}, edu: 0, sold: 0 }));
export const JOBS = {
  non: { t: '논일', ic: '🌾' }, bat: { t: '밭일', ic: '🥬' }, bae: { t: '베 짜기', ic: '🧵' }, so: { t: '소 돌보기', ic: '🐂' },
  pum: { t: '품팔이', ic: '🪙' }, jang: { t: '장에 가기', ic: '🧺' }, seodang: { t: '서당', ic: '📖' }, jip: { t: '집 지키기', ic: '🏠' },
  hwa: { t: '화성 일꾼', ic: '🪨' }, hwajeon: { t: '화전 일', ic: '⛰' } };   /* hwajeon = 산골 비탈 뙈기밭(A 차례 6 — 산골에서만 칩이 보인다) */   /* 2대 셋째 해 여름에만(A-5 「화성 일꾼(2대)」) — 칩은 ctx.order 에 있을 때만 보인다 */
export const HWA_PAY = { kid: 10, adult: 14 };   /* 식구를 화성에 보내면 철 끝에 받는 품삯(꾸민 값) */
export const JOB_ORDER = ['non', 'bat', 'bae', 'so', 'pum', 'jang', 'seodang', 'jip'];
export const EDU_NEED = 4;   /* 서당 네 철이면 글을 깨친다(📖) */
export const ageOf = (m, year) => m.age0 + year - 1;
/* 못 하는 까닭(없으면 null) — 회색 칩에 한 줄로 */
export function jobWhy(m, j, c) { const a = ageOf(m, c.year), sn = c.season;
  if (m.ill) return '앓아누웠다 — 이번 철은 쉰다';
  if (m.away) return '부역 — 이번 철은 없다';   /* 채우기 2(A-5): 1대 여름 부역에 나간 식구 */
  if (c.san && !['hwajeon', 'bae', 'jip'].includes(j)) return '산골에선 못 하는 일';   /* A 차례 6: 산골 살림 — 화전 일 · 베 짜기 · 집 지키기만 */
  if (j === 'non') return sn === 3 ? '겨울엔 논일이 없다' : a < 11 ? '아직 어리다(열한 살부터)' : !c.paddies ? '지을 논이 없다' : null;
  if (j === 'bat') return sn === 3 ? '겨울엔 밭일이 없다' : !c.field ? '우리 밭이 없다' : null;
  if (j === 'bae') return a < 12 ? '아직 어리다(열두 살부터)' : null;
  if (j === 'so') return !c.ox ? '소가 없다' : null;
  if (j === 'pum') return a < 14 ? '아직 어리다(열네 살부터)' : null;
  if (j === 'jang') return sn < 2 ? '팔 것은 가을부터' : a < 15 ? '아직 어리다(열다섯 살부터)' : null;
  if (j === 'seodang') return c.san ? '산골엔 서당이 없다' : a > 15 ? '다 큰 사람은 서당에 안 간다' : null;
  if (j === 'hwajeon') return !c.san ? '화전은 산골에서' : sn === 3 ? '겨울엔 화전 일이 없다' : a < 11 ? '아직 어리다(열한 살부터)' : null;
  if (j === 'hwa') return !c.hwa ? '화성 일은 셋째 해 여름 한 철' : a < 14 ? '아직 어리다(열네 살부터)' : null;
  return null; }
/* 고르기 전에 무엇을 얻고 잃는지 */
export function jobGain(m, j, c) { const a = ageOf(m, c.year), sn = c.season, kid = a < 15;
  if (j === 'non') return sn === 0 ? '우리 논에 심는다' : sn === 1 ? '우리 논 김을 맨다' : '우리 논을 거둔다';
  if (j === 'bat') return sn === 0 ? ((c.open || c.year) >= 2 ? '밭에 담배를 심는다(팔 것)' : '밭에 콩을 심는다') : sn === 1 ? '밭 김을 맨다' : '밭을 거둔다';
  if (j === 'bae') return `베 +${sn === 3 ? 2 : 1}필 — 군포를 베로 낸다`;
  if (j === 'so') return `소를 빌려주고 +${sn < 2 ? 4 : 2}냥`;
  if (j === 'pum') return `+${(kid ? 4 : 6) / (sn === 3 ? 2 : 1)}냥${c.yb ? ' · 양반 집 눈총 🤝 −1' : ''}`;
  if (j === 'hwajeon') return sn === 0 ? '비탈 덤불을 베고 감자 · 조를 심는다' : sn === 1 ? '뙈기밭 김을 맨다' : '감자를 캐고 조를 벤다';
  if (j === 'jang') return '남는 쌀과 베를 읍내에 판다';
  if (j === 'seodang') return `글 ${Math.min(EDU_NEED, m.edu + (sn === 3 ? 2 : 1))}/${EDU_NEED} · 일손 하나 빈다`;
  if (j === 'hwa') return `품삯 +${kid ? HWA_PAY.kid : HWA_PAY.adult}냥 · 돌 다듬는 솜씨`;
  return sn === 3 ? '아픈 식구를 돌본다' : '닭·텃밭 — 쌀 +1섬'; }
/* 아무것도 고르지 않았을 때(가만히 눌러도) 이렇게 나눈다 */
export function jobDefault(m, c) { const sn = c.season, ok = (j) => !jobWhy(m, j, c);
  const r = m.role || (m.id === 'sun' ? 'sp' : m.id === 'sam' ? 'son' : 'kid');   /* 2대 식구는 role 로(바깥양반은 베 대신 품팔이) */
  const want = c.san ? (r === 'kid' ? ['jip'] : sn < 3 ? ['hwajeon', 'jip'] : r === 'sp' ? ['bae', 'jip'] : ['jip']) : c.yb && r !== 'sp' ? ['seodang', 'jip'] : r === 'sp' ? (m.man ? (sn < 3 ? ['non', 'pum'] : ['pum', 'jip']) : sn < 3 ? ['non', 'bae'] : ['bae', 'jip']) : r === 'son' ? (sn < 3 ? ['non', 'jip'] : ['seodang', 'jip']) : (sn < 3 ? ['jip'] : ['seodang', 'jip']);
  if (m.mine && m.job && ok(m.job)) return m.job;   /* 내가 골라 준 일은 다음 철에도 그대로(그 철에 못 하는 일이면 다시 권함) */
  return want.find(ok) || 'jip'; }
/* 클 때 한 일 → 물려받으면 첫 능력(A-10 3) */
export function heirSkill(m) { const d = m.did || {}, s = (k) => d[k] || 0;
  if (m.edu >= EDU_NEED) return { k: 'geul', t: '📖 글을 안다', why: `서당 ${s('seodang')}철` };
  const best = [['hwajeon', '🥬 밭 솜씨', '화전 일'], ['non', '🌾 논일 솜씨', '논일'], ['jang', '🪙 장사 눈', '장에 가기'], ['pum', '🪙 장사 눈', '품팔이'], ['bae', '🧵 베 짜는 솜씨', '베 짜기'], ['so', '🐂 소 다루는 솜씨', '소 돌보기'], ['bat', '🥬 밭 솜씨', '밭일'], ['hwa', '🪨 돌 다듬는 솜씨', '화성 일']].sort((x, y) => s(y[0]) - s(x[0]))[0];
  return s(best[0]) ? { k: best[0] === 'hwajeon' ? 'bat' : best[0], t: best[1], why: `${best[2]} ${s(best[0])}철` } : { k: 'jip', t: '🤝 이웃과 잘 지낸다', why: `집 지키기 ${s('jip')}철` }; }

/* ───── 식구 일 나누기 카드 ───── */
export function famCard(el, { title, last, fam, ctx, onDone, me }) {
  const draw = () => {
    el.innerHTML = `<div class="fbox"><h2>🏠 식구 일 나누기 <small>${title}</small></h2>${last ? `<p class="flast">${last}</p>` : ''}` +
      fam.map((m, i) => `<div class="mem"><div class="who"><b>${m.name}</b> ${m.rel} · ${ageOf(m, ctx.year)}살${m.edu ? ` · 📖 ${Math.min(m.edu, EDU_NEED)}/${EDU_NEED}${m.edu >= EDU_NEED ? ' 글을 안다' : ''}` : ''}${m.ill ? ' · <span class="ill">🤒 앓아누웠다</span>' : ''}${m.away ? ' · <span class="ill">🚧 부역에 나갔다 — 이번 철은 없다</span>' : ''}</div><div class="chips">` +
        (ctx.order || JOB_ORDER).map((j) => { const why = jobWhy(m, j, ctx), on = m.job === j; return `<button data-i="${i}" data-j="${j}" class="${on ? 'on' : ''}${why ? ' off' : ''}" ${why ? 'disabled' : ''}>${JOBS[j].ic} ${JOBS[j].t}<small>${why || jobGain(m, j, ctx)}</small></button>`; }).join('') + '</div></div>').join('') +
      `<p class="fme">🧑‍🌾 ${me || '나 — 가장 급한 일에 직접 붙는다(위의 길잡이 카드)'}</p><button id="famGo">이대로 — ${title.split('·').pop().trim()} 시작</button></div>`;
    el.querySelectorAll('.chips button:not(.off)').forEach((b) => { b.onclick = () => { fam[+b.dataset.i].job = b.dataset.j; fam[+b.dataset.i].mine = true; draw(); }; });
    el.querySelector('#famGo').onclick = () => { el.style.display = 'none'; onDone(); }; };
  draw(); el.style.display = 'flex'; }

/* ───── 집안 기록(대 단위 저장) — kedu_scope 를 따른다(동의한 자리만 기기에 남음) ───── */
export const LINE_KEY = 'kworld_farm_line_v1';
export function readLine() { try { const d = JSON.parse(localStorage.getItem(LINE_KEY) || 'null'); return d && d.v === 1 && Array.isArray(d.gens) ? d : { v: 1, gens: [] }; } catch (e) { return { v: 1, gens: [] }; } }
export function writeLine(d) { try { localStorage.setItem(LINE_KEY, JSON.stringify(d)); } catch (e) { /* 저장 못 해도 판은 그대로 */ } }
