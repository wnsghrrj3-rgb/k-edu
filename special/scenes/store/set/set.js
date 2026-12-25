// 맞추기 한 장(골라 사기 설계 4장): 어른이 오늘의 심부름을 차린다. 장면을 띄우지 않는 가벼운 화면이다.
// 맞춘 것은 모두 주소에 담긴다(../setup.js). 기기에 적는 것은 「이 기기에 간직하기」를 누를 때뿐이다(kedu-sp:sets:v1). 주소도 그림도 밖으로 보내지 않는다(큐알은 여기서 그린다).
// 이 관문에서 장면에 닿는 것만 보인다: 살 것 하나 · 누가 고르나(정해 줌 / 아이가 고름 · 둘 셋 넷 가운데 · 갈래째) · 가게 이름 · 손님 · 누르기와 보이는 것. 뒤 관문의 스위치는 그 관문이 올 때 여기에 생긴다.
import { ITEMS, GROUPS, PICKS, pickOf, itemOf, readSetup, startUrl, carry, bundlesNow, bundleSetup, sameList, isGroup, candsOf, loadSets, keepSet, dropSet, SHOP, SHOP_MAX } from '../setup.js?v=2';
import { guideOf } from '../guide_data.js?v=5';
import { demo } from '../../../js/demo.js?v=4';
import { qrDraw } from '../../../js/qr.js?v=1';

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search);
const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); kids.forEach((k) => e.append(k)); return e; };
const SPOTS = await fetch('../assets/items.json?v=3').then((r) => r.json()).catch(() => ({}));
const GJ = await fetch('../assets/groups.json?v=1').then((r) => r.json()).catch(() => ({}));      // 가게 안에서 고를 수 있는 갈래 묶음
const can = (id) => !!SPOTS[id], canG = (k) => !!GJ[k];
const S = readSetup(q, demo.get().guide || {}, can, canG);      // 주소 → 창이 기억한 것 → 처음 값
const SCENE = new URL('../', location.href).href, BUN = bundlesNow(can, canG);
const nameOf = (id) => (itemOf(id) || {}).w || '', COUNT = ['', '', '둘', '셋', '넷'];
const grpOf = () => (isGroup(S) ? pickOf(S.list[0]) : null), cands = () => (S.pick === 'child' && !grpOf() ? candsOf(S, can) : []);

// ── 그리기
const WHAT = {
  press: { one: '화면 어디를 눌러도 다음으로 넘어가요. 고르는 것만은 아이가 해요.', find: '문 · 물건 · 계산대처럼 눌러야 할 곳을 찾아서 눌러요.', 3: '아이 눈높이에서 본 화면으로 가게를 다녀요.' },
  card: { on: '살 것 그림이 화면 왼쪽 위에 늘 보여요.', first: '살 것 그림을 시작할 때만 보여 줘요.', off: '살 것 그림을 보여 주지 않아요. 기억해서 찾아요.' },
  text: { 0: '화면 아래에 글을 적지 않아요. 그림과 소리로만 알려요.', word: '화면 아래에 낱말 하나를 적어요. 「문」 「줄」', sentence: '화면 아래에 문장으로 적어요. 「문을 눌러요」' },
  voice: { 0: '할 일을 소리로 읽어 주지 않아요.', 1: '할 일을 소리로 읽어 줘요.' },
  ask: { always: '점원에게 물어보는 버튼이 늘 보여요.', stuck: '오래 못 찾을 때만 물어보는 버튼이 나와요.', off: '물어보는 버튼이 나오지 않아요.' },
};
const say = () => guideOf(S.list, SPOTS, 0, { groups: GJ }).goal.s;
const PRESS_NOTE = { one: '화면 어디를 눌러도 다음으로 넘어가요.', 3: '아이 눈높이에서 본 화면으로 다녀요.' };
function paint() {
  const g = grpOf(), cs = cands(), box = $('nowimgs'); box.replaceChildren();
  const slot = (src, wide) => box.append(el('div', { className: 'slot' + (wide ? ' wide' : '') }, [el('img', { src, alt: '' })]));
  let name, line;
  if (g) { slot(`../img/groups/${g.k}.jpg`, true); name = `${g.w} 가운데 하나`; line = `${say()}. 가게 안에서 아이가 골라요: ${GJ[g.k].ids.map(nameOf).join(' · ')}`; }
  else if (cs.length) { cs.forEach((id) => slot(`../img/items/${id}.jpg`)); name = `${COUNT[cs.length]} 가운데 하나`; line = `시작할 때 아이가 골라요: ${cs.map(nameOf).join(' · ')}`; }
  else { slot(`../img/items/${S.list[0]}.jpg`); name = nameOf(S.list[0]); line = say(); }
  const press = S.ease === 'one' ? 'one' : S.level === '3' ? '3' : 'find';
  $('nowname').textContent = name; $('nowsay').textContent = line; $('nownote').textContent = [cs.length ? '아래 그림을 눌러 넣고 뺄 수 있어요(둘에서 넷까지).' : '', PRESS_NOTE[press] || ''].filter(Boolean).join(' ');
  const lit = g ? GJ[g.k].ids : cs.length ? cs : S.list;
  document.querySelectorAll('.it').forEach((b) => { const on = lit.includes(b.dataset.id); b.setAttribute('aria-pressed', String(on)); });
  document.querySelectorAll('.grp .one').forEach((b) => b.setAttribute('aria-pressed', String(!!g && g.k === b.dataset.k)));
  document.querySelectorAll('#bundles button').forEach((b) => { const d = BUN.find((x) => x.k === b.dataset.k); b.setAttribute('aria-pressed', String(sameList(d.set.list, S.list) && (d.set.ease || '') === S.ease && !S.level && (d.set.pick || 'adult') === S.pick)); });
  document.querySelectorAll('[data-sw]').forEach((b) => b.setAttribute('aria-pressed', String(valOf(b.dataset.sw) === b.dataset.v)));
  $('of').hidden = !cs.length;
  document.querySelectorAll('#extra .what').forEach((p) => { p.textContent = WHAT[p.dataset.k][valOf(p.dataset.k)] || ''; });
  refit();      // 줄이 바뀌었을 수 있다(「둘 · 셋 · 넷」이 나오고 들어가면)
}
let refit = () => {};
const valOf = (k) => (k === 'guests' ? String(S.guests) : k === 'pick' ? S.pick : k === 'of' ? String(cands().length || S.of) : k === 'press' ? (S.ease === 'one' ? 'one' : S.level === '3' ? '3' : 'find') : S.guide[k]);
function setVal(k, v) {
  if (k === 'guests') S.guests = +v;
  else if (k === 'pick') { const g = grpOf(); if (v === 'adult') { if (g) S.list = [GJ[g.k].ids[0]]; else if (S.cand.length) S.list = [S.cand[0]]; S.pick = 'adult'; S.cand = []; } else if (!g) { S.pick = 'child'; S.cand = []; } }
  else if (k === 'of') { S.of = +v; S.cand = []; }
  else if (k === 'press') { S.ease = v === 'one' ? 'one' : ''; S.level = v === '3' ? '3' : ''; } else S.guide[k] = v;
  paint();
}
// 물건 그림을 눌렀다: 정해 줌이면 그것이 오늘 살 것. 아이가 고름이면 고를 것들에 넣고 뺀다(둘에서 넷까지)
function tapItem(id) {
  const cs = cands();
  if (!cs.length) { S.list = [id]; if (S.pick === 'child') { S.cand = []; } paint(); return; }      // 갈래째였으면 그 물건 하나로(아이가 고름은 그대로: 그 물건과 같은 갈래에서 채운다)
  let next;
  if (cs.includes(id)) { if (cs.length <= 2) { toast('둘은 있어야 고를 수 있어요'); return; } next = cs.filter((x) => x !== id); }
  else { if (cs.length >= 4) { toast('넷까지 넣을 수 있어요. 뺄 것을 먼저 눌러 주세요'); return; } next = [...cs, id]; }
  S.list = [next[0]]; S.of = next.length; S.cand = [];
  if (!sameList(candsOf(S, can), next)) S.cand = next;      // 스스로 채운 것과 같으면 주소에 적지 않는다(주소가 짧게)
  paint();
}
const seg = (host, k, opts) => { for (const [v, name] of opts) host.append(el('button', { type: 'button', textContent: name, onclick: () => setVal(k, v) })); [...host.children].forEach((b, i) => { b.dataset.sw = k; b.dataset.v = opts[i][0]; }); };

// 차려 둔 것 넷: 그림은 그 물건(갈래째면 그 갈래가 나란한 자리)을 크게. 넷이 서로 달라 보이게
for (const b of BUN) { const id = b.set.list[0], src = id.startsWith('g:') ? `../img/groups/${id.slice(2)}.jpg` : `../img/items/${id}.jpg`;
  const bt = el('button', { type: 'button', onclick: () => { Object.assign(S, bundleSetup(b, { shop: S.shop, guests: S.guests, guide: S.guide })); paint(); } }, [el('img', { src, alt: '' }), el('span', { textContent: b.name })]); bt.dataset.k = b.k; $('bundles').append(bt); }
// 물건 격자: 넓은 화면은 두 줄, 좁은 화면은 세 줄(그림이 화면 너비를 채우게). 갈래 이름 옆의 「○○ 가운데 하나」는 갈래째 넣기(가게 안에서 아이가 고른다)
{ const WIDE = [['milk', 'box', 'cup', 'meal'], ['drink', 'bag', 'etc']], MID = [['milk', 'bag'], ['drink', 'meal', 'etc'], ['box', 'cup']];
  const have = (g) => ITEMS.filter((x) => x.g === g && can(x.id));
  const build = (LINES) => { $('shelf').replaceChildren();
    for (const gs of LINES) { const line = el('div', { className: 'line' });
      for (const g of gs) { const items = have(g); if (!items.length) continue; const box = el('div', { className: 'items' });
        for (const it of items) { const b = el('button', { type: 'button', className: 'it', id: 'it-' + it.id, onclick: () => tapItem(it.id) }, [el('img', { src: `../img/items/${it.id}.jpg`, alt: '', loading: 'eager' }), el('span', { textContent: it.w })]); b.dataset.id = it.id; box.append(b); }
        const head = el('div', { className: 'head' }, [el('h2', { textContent: GROUPS.find((x) => x.g === g).w })]);
        for (const p of PICKS) { if (!canG(p.k) || (itemOf(p.ids[0]) || {}).g !== g) continue; const one = el('button', { type: 'button', className: 'one', textContent: `${p.w} 가운데 하나`, title: '가게 안에서 아이가 고릅니다', onclick: () => { S.list = ['g:' + p.k]; S.pick = 'child'; S.cand = []; paint(); } }); one.dataset.k = p.k; head.append(one); }
        line.append(el('div', { className: 'grp' }, [head, box])); }
      $('shelf').append(line); } };
  let mode = '';
  const fit = () => { const W = window.innerWidth, H = window.innerHeight, m = W < 760 ? 'small' : W < 1200 ? 'mid' : 'wide';
    if (m !== mode) { mode = m; build(m === 'mid' ? MID : WIDE); paint(); }
    if (m === 'small') { document.documentElement.style.removeProperty('--pw'); return; }
    const LINES = m === 'mid' ? MID : WIDE;
    let pw = Infinity; for (const gs of LINES) { const ns = gs.map((g) => have(g).length).filter(Boolean), n = ns.reduce((a, b) => a + b, 0), fixed = ns.length * 24 + (ns.length - 1) * 10 + ns.reduce((a, b) => a + (b - 1) * 10, 0); if (n) pw = Math.min(pw, (W - 40 - fixed - 2) / n); }
    // 넓은 화면: 한 화면에 들 때까지 그림을 줄이고, 남는 높이는 맨 윗줄(오늘 살 것 · 차려 둔 것)이 쓴다. 좁은 화면(세 줄)은 아래로 조금 길어진다
    const root = document.documentElement, set = (v) => root.style.setProperty('--pw', Math.max(60, Math.min(170, Math.floor(v))) + 'px');
    root.style.setProperty('--th', '160px'); set(pw);
    const tall = () => document.querySelector('.more').getBoundingClientRect().bottom + window.scrollY + 24 + document.querySelector('.bar').offsetHeight;
    if (m === 'wide') for (let i = 0; i < 4; i++) { const over = tall() - H; if (over <= 0) break; pw -= over / LINES.length * 0.8 + 1; set(pw); }
    const spare = H - tall(); if (spare > 0) root.style.setProperty('--th', Math.min(160 + spare, H * 0.34) + 'px'); };
  window.addEventListener('resize', fit); fit(); let busy = false; refit = () => { if (busy) return; busy = true; fit(); busy = false; }; }
// 누가 고르나 · 가게 이름 · 손님
{ seg($('pick'), 'pick', [['adult', '정해 줌'], ['child', '아이가 고름']]); seg($('of'), 'of', [['2', '둘'], ['3', '셋'], ['4', '넷']]); $('of').append(el('span', { className: 'tail', textContent: '가운데' }));
  const inp = $('shop'); inp.maxLength = SHOP_MAX; inp.value = S.shop; inp.placeholder = SHOP; inp.oninput = () => { S.shop = inp.value.trim() || SHOP; }; inp.onkeydown = (e) => { if (e.key === 'Enter') inp.blur(); };
  seg($('guests'), 'guests', [['0', '없음'], ['1', '한 사람'], ['2', '두 사람']]); }
// 더 맞추기(가운데에 뜨는 판): 누르는 방법과 화면에 보이는 것 넷. 줄마다 지금 고른 것이 무슨 뜻인지 한 줄로 적는다
{ const box = $('extra'), row = (name, k, opts) => { const s = el('div', { className: 'seg', role: 'group', ariaLabel: name }); seg(s, k, opts); const w = el('p', { className: 'what' }); w.dataset.k = k; box.append(el('div', { className: 'rowx' }, [el('span', { textContent: name }), s, w])); };
  row('누르는 방법', 'press', [['one', '어디든 눌러도 됨'], ['find', '찾아서 누르기'], ['3', '아이 눈높이로']]);
  row('살 것 그림', 'card', [['on', '늘 보이기'], ['first', '처음에만'], ['off', '안 보이기']]);
  row('글씨', 'text', [['0', '없음'], ['word', '낱말'], ['sentence', '문장']]);
  row('말소리', 'voice', [['0', '끔'], ['1', '켬']]);
  row('물어보는 버튼', 'ask', [['always', '늘 보이기'], ['stuck', '막힐 때만'], ['off', '없음']]);
  $('fold').onclick = () => { $('extraveil').hidden = false; }; }

// ── 시작 · 주소 · 큐알 · 간직하기
const address = () => { const u = new URL(startUrl(S, SCENE, q)); if (u.searchParams.get('from') === 'set') u.searchParams.delete('from'); return u.href; };
const toast = (t) => { const b = $('toast'); b.textContent = t; b.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => b.classList.remove('on'), 2200); };
$('go').onclick = () => { const u = new URL(address()); u.searchParams.set('from', 'set'); location.href = u.href; };      // 여기서 시작한 판은 끝 화면에 「살 것 정하기로」가 나온다(복사한 주소 · 큐알에는 넣지 않는다: 아이 태블릿에는 그 길이 없다)
async function copy() {
  const t = address();
  try { await navigator.clipboard.writeText(t); toast('주소를 복사했어요'); return true; } catch (_) { /* 막힌 곳에서는 아래 길로 */ }
  const ta = el('textarea', { value: t }); ta.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0'; document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) { ok = false; } ta.remove();
  if (ok) toast('주소를 복사했어요'); else { showQr(true); toast('아래 칸의 주소를 길게 눌러 복사해 주세요'); } return ok;
}
// 큐알 판: 주소 글은 보이지 않는다(어른 화면에도 기호 같은 글을 내놓지 않는다). 무엇이 열리는지 말로 적는다. 복사가 막힌 기기에서만 주소 칸이 나온다
function showQr(raw = false) { const t = address(), g = grpOf(), cs = cands(); let ok = true; try { qrDraw($('qrcv'), t, { px: 528 }); $('qrcv').hidden = false; } catch (_) { $('qrcv').hidden = true; ok = false; /* 너무 긴 주소: 앞의 그림을 남기지 않는다 */ }
  const what = g ? `${g.w} 가운데 하나(가게 안에서 아이가 고름)` : cs.length ? `${cs.map(nameOf).join(' · ')} 가운데 하나(아이가 고름)` : nameOf(S.list[0]);
  $('qrsum').replaceChildren(...[`살 것: ${what}`, `가게 이름: ${S.shop}`, `가게 안 다른 손님: ${['없음', '한 사람', '두 사람'][S.guests]}`, ...(ok ? [] : ['주소가 길어 큐알로 그릴 수 없어요. 「주소 복사」를 눌러 주세요.'])].map((x) => el('div', { textContent: x })));
  $('qraddr').hidden = !raw; $('qraddr').value = raw ? t : ''; $('qrveil').hidden = false; }
$('copy').onclick = copy; $('qr').onclick = () => showQr(); $('qrcopy').onclick = copy;
document.querySelectorAll('.veil').forEach((v) => { v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('[data-close]')) v.hidden = true; }); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.veil').forEach((v) => { v.hidden = true; }); });
// 이 기기에 간직하기: 어른이 누를 때만 적는다. 이름은 「월요일 심부름」처럼 요일로 먼저 채워 둔다(아이 이름을 넣는 칸이 아니다)
function paintKept() {
  const sets = loadSets(), list = $('keptlist'); $('kept').hidden = !sets.length; $('keptbtn').textContent = `간직한 것 ${sets.length}`; list.replaceChildren();
  for (const s of sets) { const use = el('button', { type: 'button', className: 'use', textContent: s.name, onclick: () => { Object.assign(S, readSetup(new URLSearchParams(s.q), {}, can, canG)); $('shop').value = S.shop; paint(); openKept(false); toast(`「${s.name}」로 맞췄어요`); } });
    const del = el('button', { type: 'button', className: 'del', textContent: '지우기', ariaLabel: `${s.name} 지우기`, onclick: () => { dropSet(s.name); paintKept(); if (!loadSets().length) openKept(false); } }); list.append(el('div', { className: 'one' }, [use, del])); }
}
const openKept = (on) => { $('keptveil').hidden = !on; };
$('keptbtn').onclick = () => openKept(true);
$('keep').onclick = () => { $('keepname').value = '일월화수목금토'[new Date().getDay()] + '요일 심부름'; $('keepveil').hidden = false; $('keepname').focus(); $('keepname').select(); };
$('keepok').onclick = () => { const out = keepSet($('keepname').value, S); $('keepveil').hidden = true; if (out) { paintKept(); toast('이 기기에 간직했어요'); } else toast('이 기기에는 적을 수 없어요'); };
$('keepname').onkeydown = (e) => { if (e.key === 'Enter') $('keepok').click(); };
// 돌아가기: 온 화면으로. 바로 열었으면 장면의 소개 판으로
$('up').href = SCENE + (carry(q).toString() ? '?' + carry(q).toString() : '');
$('up').onclick = (e) => { let same = false; try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (_) { same = false; } if (same && history.length > 1) { e.preventDefault(); history.back(); } };

paint(); paintKept();
document.title = '살 것 정하기 · 편의점에서 물건 사기';
