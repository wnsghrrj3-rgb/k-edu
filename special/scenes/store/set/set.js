// 맞추기 한 장(골라 사기 설계 4장): 어른이 오늘의 심부름을 차린다. 장면을 띄우지 않는 가벼운 화면이다.
// 맞춘 것은 모두 주소에 담긴다(../setup.js). 기기에 적는 것은 「이 기기에 간직하기」를 누를 때뿐이다(kedu-sp:sets:v1). 주소도 그림도 밖으로 보내지 않는다(큐알은 여기서 그린다).
// 이 관문에서 장면에 닿는 것만 보인다: 살 것 하나 · 가게 이름 · 손님 · 누르기와 보이는 것. 뒤 관문의 스위치는 그 관문이 올 때 여기에 생긴다.
import { ITEMS, GROUPS, readSetup, setupParams, startUrl, carry, bundlesNow, bundleSetup, sameList, loadSets, keepSet, dropSet, SHOP, SHOP_MAX, GUIDE_BASE } from '../setup.js?v=1';
import { guideOf } from '../guide_data.js?v=4';
import { demo } from '../../../js/demo.js?v=4';
import { qrDraw } from '../../../js/qr.js?v=1';

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search);
const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); kids.forEach((k) => e.append(k)); return e; };
const SPOTS = await fetch('../assets/items.json?v=3').then((r) => r.json()).catch(() => ({}));
const can = (id) => !!SPOTS[id];
const S = readSetup(q, demo.get().guide || {}, can);      // 주소 → 창이 기억한 것 → 처음 값
const SCENE = new URL('../', location.href).href, BUN = bundlesNow(can);

// ── 그리기
const say = () => guideOf(S.list, SPOTS).goal.s;
function paint() {
  const it = ITEMS.find((x) => x.id === S.list[0]);
  $('nowimg').src = `../img/items/${it.id}.jpg`; $('nowname').textContent = it.w; $('nowsay').textContent = say();
  document.querySelectorAll('.it').forEach((b) => b.setAttribute('aria-pressed', String(S.list.includes(b.dataset.id))));
  document.querySelectorAll('#bundles button').forEach((b) => { const d = BUN.find((x) => x.k === b.dataset.k); b.setAttribute('aria-pressed', String(sameList(d.set.list, S.list) && (d.set.ease || '') === S.ease && !S.level)); });
  document.querySelectorAll('[data-sw]').forEach((b) => b.setAttribute('aria-pressed', String(valOf(b.dataset.sw) === b.dataset.v)));
  // 접어 둔 「더 맞추기」 안에서 처음 값과 다른 것은 단추에 이름이 보인다(묶음이 「쉬운 누르기」를 켠 것을 닫힌 채로도 알게)
  { const diff = [...document.querySelectorAll('#extra [data-sw][aria-pressed="true"]')].filter((b) => b.dataset.v !== (b.dataset.sw === 'press' ? 'find' : GUIDE_BASE[b.dataset.sw])).map((b) => (b.dataset.sw === 'press' ? '' : b.parentElement.getAttribute('aria-label') + ' ') + b.textContent);
    $('fold').textContent = '더 맞추기' + (diff.length ? ' · ' + diff.join(' · ') : ''); }
}
const valOf = (k) => (k === 'guests' ? String(S.guests) : k === 'press' ? (S.ease === 'one' ? 'one' : S.level === '3' ? '3' : 'find') : S.guide[k]);
function setVal(k, v) {
  if (k === 'guests') S.guests = +v; else if (k === 'press') { S.ease = v === 'one' ? 'one' : ''; S.level = v === '3' ? '3' : ''; } else S.guide[k] = v;
  paint();
}
const seg = (host, k, opts) => { for (const [v, name] of opts) host.append(el('button', { type: 'button', textContent: name, onclick: () => setVal(k, v) })); [...host.children].forEach((b, i) => { b.dataset.sw = k; b.dataset.v = opts[i][0]; }); };

// 묶음 넷
for (const b of BUN) { const bt = el('button', { type: 'button', onclick: () => { Object.assign(S, bundleSetup(b, { shop: S.shop, guests: S.guests, guide: S.guide })); paint(); } }, [el('img', { src: `../img/sets/${b.k}.jpg`, alt: '' }), el('span', { textContent: b.name })]); bt.dataset.k = b.k; $('bundles').append(bt); }
// 물건 격자: 두 줄로 나눠 한 화면에 든다(윗줄 우유 · 마실 것 · 라면, 아랫줄 과자 둘 · 먹을 것 · 그 밖)
{ const LINES = [['milk', 'drink', 'cup'], ['bag', 'box', 'meal', 'etc']];
  for (const gs of LINES) { const line = el('div', { className: 'line' });
    for (const g of gs) { const items = ITEMS.filter((x) => x.g === g && can(x.id)); if (!items.length) continue; const box = el('div', { className: 'items' });
      for (const it of items) { const b = el('button', { type: 'button', className: 'it', id: 'it-' + it.id, onclick: () => { S.list = [it.id]; paint(); } }, [el('img', { src: `../img/items/${it.id}.jpg`, alt: '', loading: 'eager' }), el('span', { textContent: it.w })]); b.dataset.id = it.id; box.append(b); }
      line.append(el('div', { className: 'grp' }, [el('h2', { textContent: GROUPS.find((x) => x.g === g).w }), box])); }
    $('shelf').append(line); } }
// 가게 이름 · 손님
{ const inp = $('shop'); inp.maxLength = SHOP_MAX; inp.value = S.shop; inp.placeholder = SHOP; inp.oninput = () => { S.shop = inp.value.trim() || SHOP; }; inp.onkeydown = (e) => { if (e.key === 'Enter') inp.blur(); };
  seg($('guests'), 'guests', [['0', '없음'], ['1', '한 사람'], ['2', '두 사람']]); }
// 더 맞추기(처음에는 닫혀 있다): 누르기 수준과 「보이는 것」 넷
{ const box = $('extra'), row = (name, k, opts) => { const s = el('div', { className: 'seg', role: 'group', ariaLabel: name }); seg(s, k, opts); box.append(el('span', { textContent: name }), s); };
  row('누르기', 'press', [['one', '쉬운 누르기'], ['find', '곳을 찾아 누르기'], ['3', '눈높이 화면']]);
  row('할 일 카드', 'card', [['on', '보이기'], ['first', '처음에만'], ['off', '안 보이기']]);
  row('글씨', 'text', [['0', '없음'], ['word', '낱말'], ['sentence', '문장']]);
  row('말소리', 'voice', [['0', '끔'], ['1', '켬']]);
  row('물어보기', 'ask', [['always', '늘 보이기'], ['stuck', '막힐 때만'], ['off', '없음']]);
  const fold = $('fold'), open = (on) => { box.hidden = !on; fold.setAttribute('aria-expanded', String(on)); };
  fold.onclick = () => open(box.hidden);
  document.addEventListener('pointerdown', (e) => { if (!box.hidden && !box.contains(e.target) && e.target !== fold) open(false); }, true); }

// ── 시작 · 주소 · 큐알 · 간직하기
const address = () => startUrl(S, SCENE, q);
const toast = (t) => { const b = $('toast'); b.textContent = t; b.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => b.classList.remove('on'), 2200); };
$('go').onclick = () => { location.href = address(); };
async function copy() {
  const t = address();
  try { await navigator.clipboard.writeText(t); toast('주소를 복사했어요'); return true; } catch (_) { /* 막힌 곳에서는 아래 길로 */ }
  const ta = el('textarea', { value: t }); ta.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0'; document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) { ok = false; } ta.remove();
  if (ok) toast('주소를 복사했어요'); else { showQr(); toast('주소를 길게 눌러 복사해 주세요'); } return ok;
}
function showQr() { const t = address(); try { qrDraw($('qrcv'), t, { px: 528 }); $('qrcv').hidden = false; } catch (_) { $('qrcv').hidden = true; /* 너무 긴 주소: 앞의 그림을 남기지 않고 글로만 보인다 */ } $('qraddr').textContent = t; $('qrveil').hidden = false; }
$('copy').onclick = copy; $('qr').onclick = showQr; $('qrcopy').onclick = copy;
document.querySelectorAll('.veil').forEach((v) => { v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('[data-close]')) v.hidden = true; }); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.veil').forEach((v) => { v.hidden = true; }); });
// 이 기기에 간직하기: 어른이 누를 때만 적는다. 이름은 「월요일 심부름」처럼 요일로 먼저 채워 둔다(아이 이름을 넣는 칸이 아니다)
function paintKept() {
  const sets = loadSets(), list = $('keptlist'); $('kept').hidden = !sets.length; $('keptbtn').textContent = `간직한 것 ${sets.length}`; list.replaceChildren();
  for (const s of sets) { const use = el('button', { type: 'button', className: 'use', textContent: s.name, onclick: () => { Object.assign(S, readSetup(new URLSearchParams(s.q), {}, can)); $('shop').value = S.shop; paint(); openKept(false); toast(`「${s.name}」로 맞췄어요`); } });
    const del = el('button', { type: 'button', className: 'del', textContent: '지우기', ariaLabel: `${s.name} 지우기`, onclick: () => { dropSet(s.name); paintKept(); if (!loadSets().length) openKept(false); } }); list.append(el('div', { className: 'one' }, [use, del])); }
}
const openKept = (on) => { $('keptlist').hidden = !on; $('keptbtn').setAttribute('aria-expanded', String(on)); };
$('keptbtn').onclick = () => openKept($('keptlist').hidden);
document.addEventListener('pointerdown', (e) => { if (!$('keptlist').hidden && !$('kept').contains(e.target)) openKept(false); }, true);
$('keep').onclick = () => { $('keepname').value = '일월화수목금토'[new Date().getDay()] + '요일 심부름'; $('keepveil').hidden = false; $('keepname').focus(); $('keepname').select(); };
$('keepok').onclick = () => { const out = keepSet($('keepname').value, S); $('keepveil').hidden = true; if (out) { paintKept(); toast('이 기기에 간직했어요'); } else toast('이 기기에는 적을 수 없어요'); };
$('keepname').onkeydown = (e) => { if (e.key === 'Enter') $('keepok').click(); };
// 돌아가기: 온 화면으로. 바로 열었으면 장면의 소개 판으로
$('up').href = SCENE + (carry(q).toString() ? '?' + carry(q).toString() : '');
$('up').onclick = (e) => { let same = false; try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (_) { same = false; } if (same && history.length > 1) { e.preventDefault(); history.back(); } };

paint(); paintKept();
document.title = '살 것 정하기 · 편의점에서 물건 사기';
