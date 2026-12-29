// 맞추기 한 장(골라 사기 설계 4장): 어른이 오늘의 심부름을 차린다. 장면을 띄우지 않는 가벼운 화면이다.
// 맞춘 것은 모두 주소에 담긴다(../setup.js). 기기에 적는 것은 「이 기기에 간직하기」를 누를 때뿐이다(kedu-sp:sets:v1). 주소도 그림도 밖으로 보내지 않는다(큐알은 여기서 그린다).
// 이 관문에서 장면에 닿는 것만 보인다: 살 것(셋까지. 둘부터는 바구니에 담는다) · 누가 고르나(정해 줌 / 아이가 고름 · 둘 셋 넷 가운데 · 갈래째) · 가게 이름 · 손님 · 누르기와 보이는 것. 뒤 관문의 스위치는 그 관문이 올 때 여기에 생긴다.
import { ITEMS, GROUPS, PICKS, pickOf, itemOf, readSetup, startUrl, carry, bundlesNow, bundleImg, bundleSetup, sameList, isGroup, isG, candsOf, boardsOf, MAX_LIST, moreOk, loadSets, keepSet, dropSet, SHOP, SHOP_MAX, soldPlan, setupParams } from '../setup.js?v=7';
import { stairOf, withStair, stairParams, stairSwap, stairMatch, stairRow, STAIR_NAME, STAIRS_STORE } from '../../../js/stairs.js?v=1';
import { guideOf } from '../guide_data.js?v=9';
import { demo } from '../../../js/demo.js?v=8';
import { qrDraw } from '../../../js/qr.js?v=1';
import { addOwn, dropOwn, isOwn, OWN_SHAPES } from '../items.js?v=3';
import { ownAll, ownAdd, ownDrop, OWN_MAX, OWN_NAME, OWN_WHY } from '../../../js/ownitems.js?v=1';

const $ = (id) => document.getElementById(id), q = withStair(new URLSearchParams(location.search), STAIRS_STORE);
const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); kids.forEach((k) => e.append(k)); return e; };
const SPOTS = await fetch('../assets/items.json?v=3').then((r) => r.json()).catch(() => ({}));
const GJ = await fetch('../assets/groups.json?v=1').then((r) => r.json()).catch(() => ({}));      // 가게 안에서 고를 수 있는 갈래 묶음
// 내가 넣은 것(설계 10.1): 이 기기에 있는 것을 살 것의 표에 올린다. 사진은 기기에서 꺼내 그대로 보인다(밖으로 보내지 않는다 · 주소에는 `my…` 열쇠만 담긴다)
const OWNCELL = await fetch('../assets/own.json?v=1').then((r) => (r.ok ? r.json() : null)).catch(() => null), OWNPIC = {};
const putOwn = (o) => { addOwn(o); if (OWNPIC[o.id]) URL.revokeObjectURL(OWNPIC[o.id]); OWNPIC[o.id] = URL.createObjectURL(o.blob); SPOTS[o.id] = { ...OWNCELL }; };
let OWN = OWNCELL ? await ownAll() : []; OWN.forEach(putOwn);
const pic = (id) => OWNPIC[id] || `../img/items/${id}.jpg`;
const can = (id) => !!SPOTS[id], canG = (k) => !!GJ[k];
const S = readSetup(q, demo.get().guide || {}, can, canG);      // 주소 → 창이 기억한 것 → 처음 값
const SCENE = new URL('../', location.href).href, BUN = bundlesNow(can, canG);
const nameOf = (id) => (itemOf(id) || {}).w || '', COUNT = ['', '', '둘', '셋', '넷'];
const many = () => S.list.length > 1, grpOf = () => (isGroup(S) ? pickOf(S.list[0]) : null), cands = () => (S.pick === 'child' && !many() && !grpOf() ? candsOf(S, can) : []);
// 계단 셋(지하철 묶음 설계 2.1): 맨 위의 한 줄. 누르면 그 계단의 값(누르기 · 보이는 것 · 누가 고르나 · 뜻밖의 일)이 아래 줄들에 같이 놓인다. 그 뒤에 하나씩 고쳐도 된다. 주소에 ?step= 이 붙는다
let STAIR = stairOf(q) || stairMatch(setupParams(S), STAIRS_STORE);
const stairsRow = stairRow({ id: 'stairs', say: false, now: () => STAIR, pick: (n) => { const p = withStair(stairSwap(setupParams(S), n, STAIRS_STORE), STAIRS_STORE); Object.assign(S, readSetup(p, {}, can, canG)); STAIR = n; sel = 0; paint(); } });
document.querySelector('header').append(stairsRow);
let sel = 0;      // 「오늘 살 것」에서 지금 바꾸는 칸. 목록 길이와 같으면 「더 넣기」를 누른 뒤(다음에 누르는 물건이 새 칸에 들어간다)
const entName = (k) => (isG(k) ? `${pickOf(k).w} 가운데 하나` : nameOf(k)), entImg = (k) => (isG(k) ? `../img/groups/${k.slice(2)}.jpg` : pic(k));
const tidy = () => { const inG = new Set(S.list.filter(isG).flatMap((k) => pickOf(k).ids)); S.list = S.list.filter((k, i) => (isG(k) || !inG.has(k)) && S.list.indexOf(k) === i).slice(0, MAX_LIST); if (isGroup(S)) S.pick = 'child'; if (many() || isGroup(S)) S.cand = []; sel = Math.min(sel, S.list.length); };

// ── 그리기
const WHAT = {
  press: { one: '화면 어디를 눌러도 다음으로 넘어가요. 고르는 것만은 아이가 해요.', find: '문 · 물건 · 계산대처럼 눌러야 할 곳을 찾아서 눌러요. 못 찾으면 「다음」 단추를 눌러도 돼요.', 3: '찾아서 누르기와 같고, 살 것 그림 없이 기억해서 사요. 물건을 집을 때도 아이 눈높이 화면이에요.' },
  card: { on: '살 것 그림이 화면 왼쪽 위에 늘 보여요.', first: '살 것 그림을 시작할 때만 보여 줘요.', off: '살 것 그림을 보여 주지 않아요. 기억해서 찾아요.' },
  text: { 0: '화면 아래에 글을 적지 않아요. 그림과 소리로만 알려요.', word: '화면 아래에 낱말 하나를 적어요. 「문」 「줄」', sentence: '화면 아래에 문장으로 적어요. 「문을 눌러요」' },
  voice: { 0: '할 일을 소리로 읽어 주지 않아요.', 1: '할 일을 소리로 읽어 줘요.' },
  ask: { always: '점원에게 물어보는 버튼이 늘 보여요.', stuck: '오래 못 찾을 때만 물어보는 버튼이 나와요.', off: '물어보는 버튼이 나오지 않아요.' },
};
const say = () => guideOf(S.list, SPOTS, 0, { groups: GJ }).goal.s;
// 내는 것(설계 7장): 주소의 한 값(?pay=)을 화면에서는 둘로 나눠 고른다. 무엇으로(카드 · 돈 · 아이가 고름) + 돈을 어떻게(그냥 내기 · 넉넉히 내기)
const payWay = () => (S.pay === 'card' ? 'card' : S.pay === 'ask' || S.pay === 'ask2' ? 'ask' : 'cash'), payMore = () => S.pay === 'cash2' || S.pay === 'ask2';
const setPay = (way, more) => { S.pay = way === 'card' ? 'card' : way === 'ask' ? (more ? 'ask2' : 'ask') : more ? 'cash2' : 'cash'; if (more) S.price = 1; };
const groupIds = (k) => (GJ[k] ? GJ[k].ids : []);
const PAY_WHAT = { card: '카드를 내요.', cash: '연습용 돈(천 원)을 내요.', ask: '카드 그림과 돈 그림 가운데 아이가 골라요.' };
const PRESS_NAME = { one: '어디든 눌러도 됨', 3: '아이 눈높이로' };
function paint() {
  stairsRow.paint();
  const g = grpOf(), cs = cands(), box = $('nowimgs'), L = S.list, adding = sel >= L.length && L.length < MAX_LIST; box.replaceChildren();
  const slot = (src, wide) => box.append(el('div', { className: 'slot' + (wide ? ' wide' : '') }, [el('img', { src, alt: '' })]));
  let name, line;
  if (many()) {      // 장보기 목록: 칸을 누르면 그 칸을 바꾸고, 「빼기」로 뺀다
    L.forEach((k, i) => { const b = el('button', { type: 'button', className: 'slot' + (isG(k) ? ' wide' : '') + (i === sel ? ' sel' : ''), ariaLabel: `${entName(k)}. 누르면 이 칸을 바꿉니다`, onclick: () => { sel = i; paint(); } }, [el('img', { src: entImg(k), alt: '' })]); b.dataset.slot = String(i);
      const out = el('button', { type: 'button', className: 'out', textContent: '빼기', ariaLabel: `${entName(k)} 빼기`, onclick: () => { S.list.splice(i, 1); sel = 0; tidy(); paint(); } }); out.dataset.out = String(i);
      box.append(el('div', { className: 'cell' }, [b, out])); });
    name = L.map(entName).join(' · ');
    const B = boardsOf(S, can), kids = B.slots.map((i) => B.next(i, []).map(nameOf).join(' · ')), gs = L.filter(isG).map((k) => pickOf(k).w);
    line = (B.slots.length ? `시작할 때 아이가 칸마다 골라요(${COUNT[Math.max(2, ...B.slots.map((i) => B.next(i, []).length))]} 가운데 하나).` : '바구니를 들고 차례로 담아 와요.') + (gs.length ? ` ${gs.join(' · ')}: 가게 안에서 골라요.` : ''); $('nowsay').title = kids.join(' / ');
  }
  else if (g) { slot(`../img/groups/${g.k}.jpg`, true); name = `${g.w} 가운데 하나`; line = `${say()}. 가게 안에서 아이가 골라요: ${GJ[g.k].ids.map(nameOf).join(' · ')}`; }
  else if (cs.length) {      // 아이가 고를 것들: 칸마다 「빼기」(둘은 남는다). 넣는 것은 아래 그림을 눌러서(넷까지). 몇 가운데인지는 이 칸의 수가 곧 그 수다
    cs.forEach((id) => { const pic0 = el('div', { className: 'slot cand' }, [el('img', { src: pic(id), alt: '' })]), kids = [pic0];
      if (cs.length > 2) { const out = el('button', { type: 'button', className: 'out', textContent: '빼기', ariaLabel: `${nameOf(id)} 빼기`, onclick: () => tapItem(id) }); out.dataset.out = id; kids.push(out); }
      box.append(el('div', { className: 'cell' }, kids)); });
    name = `${COUNT[cs.length]} 가운데 하나`; line = `아이가 골라요: ${cs.map(nameOf).join(' · ')}`; }
  else { slot(pic(L[0])); name = nameOf(L[0]); line = say(); }
  if (L.length < MAX_LIST && !cs.length) { const add = el('button', { type: 'button', className: 'slot add' + (adding ? ' sel' : ''), id: 'add', textContent: '더 넣기', ariaLabel: '살 것 더 넣기(셋까지)', onclick: () => { sel = adding ? 0 : L.length; paint(); } }); add.setAttribute('aria-pressed', String(adding)); box.append(many() ? el('div', { className: 'cell' }, [add]) : add); }
  const press = S.ease === 'one' ? 'one' : S.level === '3' ? '3' : 'find';
  $('nowname').textContent = name; $('nowsay').textContent = line;
  $('nownote').textContent = adding ? '아래에서 더 넣을 것을 눌러 주세요(셋까지).' : many() ? '주황 테두리 칸이 아래에서 누른 것으로 바뀌어요.' : cs.length ? (cs.length >= 4 ? '넷이 다 찼어요. 바꾸려면 먼저 「빼기」를 눌러 주세요.' : '아래 그림을 누르면 고를 것에 더 들어가요(넷까지).') : '';
  $('fold').textContent = '누르기 · 글씨 맞추기: ' + [{ one: '어디든 눌러도 됨', find: '찾아서 누르기', 3: '아이 눈높이로' }[press], { 0: '글씨 없음', word: '낱말', sentence: '문장' }[S.guide.text], S.guide.voice === '1' ? '말소리 켬' : '말소리 끔'].join(' · ');      // 두 단추가 같은 꼴: 「무엇 맞추기: 지금 값들」      // 누르는 방법을 바꿔 두었으면 그 버튼에 적는다
  const lit = g ? GJ[g.k].ids : cs.length ? cs : L.flatMap((k) => (isG(k) ? pickOf(k).ids : [k]));
  document.querySelectorAll('.it').forEach((b) => { const on = lit.includes(b.dataset.id); b.setAttribute('aria-pressed', String(on)); });
  document.querySelectorAll('.grp .one').forEach((b) => b.setAttribute('aria-pressed', String(L.includes('g:' + b.dataset.k))));
  document.querySelectorAll('#bundles button').forEach((b) => { const d = BUN.find((x) => x.k === b.dataset.k); b.setAttribute('aria-pressed', String(sameList(d.set.list, S.list) && (d.set.ease || '') === S.ease && !S.level && (d.set.pick || 'adult') === S.pick && (d.set.pay || 'card') === S.pay && !!d.set.bag === !!S.bag && (!d.set.cand || sameList(d.set.cand, cands())))); });
  document.querySelectorAll('[data-sw]').forEach((b) => b.setAttribute('aria-pressed', String(valOf(b.dataset.sw) === b.dataset.v)));
  const ofOn = many() && S.pick === 'child' && L.some((k) => !isG(k)); /* 하나를 고를 때는 위의 칸 수가 곧 그 수다(같은 수를 두 군데서 맞추지 않는다) */ $('of').hidden = !ofOn; if ($('oftail')) $('oftail').hidden = !ofOn;
  document.querySelectorAll('#extra .what').forEach((p) => { p.textContent = WHAT[p.dataset.k][valOf(p.dataset.k)] || ''; });
  // 내는 것: 돈이 아니면 「돈 내기」가 들어가고, 목록이 아니면 「봉투」가 들어간다. 넉넉히 내기는 값이 보여야 해서 「값 보이기」가 같이 켜진다
  { const way = payWay(), ok = moreOk(S, can, groupIds); if (payMore() && !ok) setPay(way, false);
    if (!many()) S.bag = 0;      // 쓸 수 없는 줄은 감추지 않고 흐리게 두고, 그 까닭을 줄 아래에 적는다
    document.querySelectorAll('[data-sw="paymore"]').forEach((b) => { b.disabled = way === 'card' || (b.dataset.v === '1' && !ok); });
    const p0 = document.querySelector('[data-sw="price"][data-v="0"]'); if (p0) p0.disabled = payMore();
    document.querySelectorAll('[data-sw="bag"]').forEach((b) => { b.disabled = !many(); });
    document.querySelectorAll('[data-sw]').forEach((b) => b.setAttribute('aria-pressed', String(!b.disabled || b.dataset.sw === 'price' ? valOf(b.dataset.sw) === b.dataset.v : false)));
    $('payway-w').textContent = PAY_WHAT[way];
    $('paymore-w').textContent = way === 'card' ? '카드로 낼 때는 쓰지 않아요. 「내는 것」을 돈으로 바꾸면 고를 수 있어요.' : (payMore() ? '넉넉히 내기: 천 원을 한 장씩 접시에 올려요. 모자라지 않게 되면 점원이 받아요. 셈을 시키지 않아요.' : '그냥 내기: 손에 든 돈을 한 번에 내요.') + (!ok ? ' 넉넉히 내기는 지금 쓸 수 없어요(천 원이 아홉 장 넘게 들어요).' : '');
    $('price-w').textContent = payMore() ? '넉넉히 내기에서는 값이 늘 보여요. 얼마인지 보여야 한 장씩 낼 수 있어요.' : S.price ? '값표 · 살 것 그림 · 계산대 화면에 값이 보여요.' : '값을 적지 않아요. 그림만 보여요.';
    $('bag-w').textContent = !many() ? '살 것이 둘 · 셋일 때만 물어봐요. 하나는 손에 들고 가요.' : S.bag ? '점원이 「봉투에 담아 드릴까요?」 하고 물어요. 아이가 골라요.' : '묻지 않아요. 산 것을 그대로 들고 가요.';
    $('payfold').textContent = '계산 맞추기: ' + [{ card: '카드', cash: '돈', ask: '아이가 고름' }[way], ...(way !== 'card' ? [payMore() ? '넉넉히 내기' : '그냥 내기'] : []), ...(S.price ? ['값 보임'] : []), ...(S.bag && many() ? ['봉투 물어봄'] : [])].join(' · '); }
  // 뜻밖의 일(설계 8장): 한 판에 하나만. 「다 팔림」은 낱개로 넣은 첫 물건의 자리가 비어 있다. 쓸 수 없으면 흐리게 두고 까닭을 적는다
  { const sp = soldPlan(S.list, can), b = document.querySelector('[data-sw="odd"][data-v="sold"]'), boards = boardsOf(S, can).slots.length > 0; if (!sp && !boards && S.odd === 'sold') S.odd = ''; if (b) b.disabled = !sp && !boards;
    document.querySelectorAll('[data-sw="odd"]').forEach((x) => x.setAttribute('aria-pressed', String((S.odd || '0') === x.dataset.v)));
    $('oddsay').textContent = S.odd === 'sold' ? (boards ? '다 팔림: 아이가 고른 것 가운데 하나의 자리가 비어 있어요. 점원에게 묻고, 다른 것을 골라요.' : sp.alts.length ? `다 팔림: ${nameOf(sp.id)} 자리가 비어 있어요. 아이가 점원에게 묻고, ${sp.alts.map(nameOf).join(' · ')} 가운데 골라요.` : `다 팔림: ${nameOf(sp.id)} 자리가 비어 있어요. 아이가 묻고, 점원이 「다음에 와요」 해요. 오늘은 나머지만 사요.`)
      : S.odd === 'line' ? '긴 줄: 앞에 손님이 둘 있어요. 기다리는 동안 계산대 화면의 물건 그림이 하나씩 줄어들어요.' : !sp && !boards ? '「다 팔림」은 지금 쓸 수 없어요: 낱개로 넣은 물건이 없거나, 하나뿐인 살 것을 대신할 것이 없어요.' : ''; }
  refit();      // 줄이 바뀌었을 수 있다(「둘 · 셋 · 넷」이 나오고 들어가면)
}
let refit = () => {}, rebuild = () => {};
const valOf = (k) => (k === 'payway' ? payWay() : k === 'paymore' ? (payMore() ? '1' : '0') : k === 'price' ? String(S.price ? 1 : 0) : k === 'bag' ? String(S.bag ? 1 : 0) : k === 'odd' ? S.odd || '0' : k === 'guests' ? String(S.guests) : k === 'pick' ? S.pick : k === 'of' ? String(many() ? S.of : cands().length || S.of) : k === 'press' ? (S.ease === 'one' ? 'one' : S.level === '3' ? '3' : 'find') : S.guide[k]);
function setVal(k, v) {
  if (k === 'payway') setPay(v, payMore()); else if (k === 'paymore') setPay(payWay(), v === '1'); else if (k === 'price') S.price = v === '1' || payMore() ? 1 : 0; else if (k === 'bag') S.bag = v === '1' ? 1 : 0; else if (k === 'odd') S.odd = v === '0' ? '' : v;
  else if (k === 'guests') S.guests = +v;
  else if (k === 'pick') { const g = grpOf(); if (v === 'adult') { if (g) S.list = [GJ[g.k].ids[0]]; else if (many()) S.list = S.list.map((x) => (isG(x) ? pickOf(x).ids.find((id) => !S.list.includes(id)) || pickOf(x).ids[0] : x)); else if (S.cand.length) S.list = [S.cand[0]]; S.pick = 'adult'; S.cand = []; } else if (!g) { S.pick = 'child'; S.cand = []; } }
  else if (k === 'of') { S.of = +v; S.cand = []; }
  else if (k === 'press') { S.ease = v === 'one' ? 'one' : ''; S.level = v === '3' ? '3' : ''; } else S.guide[k] = v;
  paint();
}
// 물건 그림을 눌렀다: 정해 줌이면 그것이 오늘 살 것. 아이가 고름이면 고를 것들에 넣고 뺀다(둘에서 넷까지)
function tapItem(id) {
  const cs = cands(), L = S.list;
  if (sel >= L.length && L.length < MAX_LIST) {      // 「더 넣기」를 누른 뒤: 새 칸에 넣는다. 셋이 찰 때까지 이어서 넣을 수 있다
    if (L.includes(id)) { toast('이미 넣은 것이에요'); return; }
    if (L.some((k) => isG(k) && pickOf(k).ids.includes(id))) { toast(`${pickOf(L.find((k) => isG(k) && pickOf(k).ids.includes(id))).w} 가운데 하나에 들어 있어요`); return; }
    if (!many() && cs.length) S.pick = 'adult';      // 하나를 고르던 중이었으면 목록은 정해 준 것으로 시작한다
    L.push(id); S.cand = []; sel = L.length; if (sel >= MAX_LIST) sel = MAX_LIST - 1; paint(); return; }
  if (many()) { const at = L.indexOf(id); if (at >= 0) { sel = at; paint(); return; } L[sel] = id; tidy(); paint(); return; }
  if (!cs.length) { S.list = [id]; if (S.pick === 'child') { S.cand = []; } paint(); return; }      // 갈래째였으면 그 물건 하나로(아이가 고름은 그대로: 그 물건에 더해 서로 다른 갈래에서 채운다)
  let next;
  if (cs.includes(id)) { if (cs.length <= 2) { toast('둘은 있어야 고를 수 있어요'); return; } next = cs.filter((x) => x !== id); }
  else { if (cs.length >= 4) { toast('넷까지 넣을 수 있어요. 뺄 것을 먼저 눌러 주세요'); return; } next = [...cs, id]; }
  S.list = [next[0]]; S.of = next.length; S.cand = [];
  if (!sameList(candsOf(S, can), next)) S.cand = next;      // 스스로 채운 것과 같으면 주소에 적지 않는다(주소가 짧게)
  paint();
}
const seg = (host, k, opts) => { for (const [v, name] of opts) host.append(el('button', { type: 'button', textContent: name, onclick: () => setVal(k, v) })); [...host.children].forEach((b, i) => { b.dataset.sw = k; b.dataset.v = opts[i][0]; }); };

// 차려 둔 것 넷: 그림은 그 물건(갈래째면 그 갈래가 나란한 자리)을 크게. 넷이 서로 달라 보이게
for (const b of BUN) { const src = '../' + bundleImg(b);
  const bt = el('button', { type: 'button', onclick: () => { Object.assign(S, bundleSetup(b, { shop: S.shop, guests: S.guests, guide: S.guide })); sel = 0; paint(); } }, [el('img', { src, alt: '' }), el('span', { textContent: b.name })]); bt.dataset.k = b.k; $('bundles').append(bt); }
// 물건 격자: 넓은 화면은 두 줄, 좁은 화면은 세 줄(그림이 화면 너비를 채우게). 갈래 이름 옆의 「○○ 가운데 하나」는 갈래째 넣기(가게 안에서 아이가 고른다)
{ const WIDE = [['milk', 'box', 'cup', 'meal', 'etc'], ['drink', 'bag', 'own']], MID = [['milk', 'bag'], ['drink', 'meal', 'etc'], ['box', 'cup', 'own']];
  const have = (g) => ITEMS.filter((x) => x.g === g && can(x.id));
  const tiles = (g) => have(g).length + (g === 'own' && OWNCELL && have(g).length < OWN_MAX ? 1 : 0);      // 내가 넣은 것: 「넣기」 칸까지 센다
  const build = (LINES) => { $('shelf').replaceChildren();
    for (const gs of LINES) { const line = el('div', { className: 'line' });
      for (const g of gs) { const items = have(g); if (!tiles(g)) continue; const box = el('div', { className: 'items' });
        for (const it of items) { const b = el('button', { type: 'button', className: 'it', id: 'it-' + it.id, onclick: () => tapItem(it.id) }, [el('img', { src: pic(it.id), alt: '', loading: 'eager' }), el('span', { textContent: it.w })]); b.dataset.id = it.id;
          if (g === 'own') { const del = el('button', { type: 'button', className: 'del', textContent: '지우기', ariaLabel: `${it.w} 지우기`, onclick: () => { if (del.dataset.sure) { removeOwn(it.id); return; } del.dataset.sure = '1'; del.textContent = '정말 지우기'; setTimeout(() => { delete del.dataset.sure; del.textContent = '지우기'; }, 3500); } }); del.dataset.del = it.id; box.append(el('div', { className: 'mine' }, [b, del])); } else box.append(b); }
        if (g === 'own' && items.length < OWN_MAX) { const add = el('button', { type: 'button', className: 'it addown', id: 'ownadd', ariaLabel: '물건 직접 넣기', onclick: () => openOwn() }, [el('span', { className: 'plus', textContent: '사진으로 넣기' })]); box.append(add); }
        const head = el('div', { className: 'head' }, [el('h2', { textContent: GROUPS.find((x) => x.g === g).w })]); if (g === 'own') head.append(el('span', { className: 'only', textContent: '이 사진은 이 기기에만 있습니다' }));
        for (const p of PICKS) { if (!canG(p.k) || (itemOf(p.ids[0]) || {}).g !== g) continue; const one = el('button', { type: 'button', className: 'one', textContent: `${p.w} 가운데 하나`, title: '가게 안에서 아이가 고릅니다', onclick: () => { const k = 'g:' + p.k; if (S.list.includes(k)) { sel = S.list.indexOf(k); paint(); return; } if (sel >= S.list.length && S.list.length < MAX_LIST) { S.list.push(k); sel = S.list.length; } else if (many()) S.list[sel] = k; else { S.list = [k]; S.pick = 'child'; S.cand = []; } tidy(); if (sel >= MAX_LIST) sel = MAX_LIST - 1; paint(); } }); one.dataset.k = p.k; head.append(one); }
        line.append(el('div', { className: 'grp' }, [head, box])); }
      $('shelf').append(line); }
    const old = $('morebelow'); if (old) old.remove(); const mb = el('div', { className: 'morebelow', id: 'morebelow', textContent: '물건 칸을 아래로 넘기면 더 있어요' }); $('shelf').after(mb); const sh = $('shelf'), chk = () => mb.classList.toggle('end', sh.scrollTop + sh.clientHeight >= sh.scrollHeight - 30); sh.onscroll = chk; requestAnimationFrame(chk); };
  let mode = '';
  rebuild = () => { mode = ''; fit(); };
  const fit = () => { const W = window.innerWidth, H = window.innerHeight, m = W < 760 ? 'small' : W < 1200 ? 'mid' : 'wide';
    if (m !== mode) { mode = m; document.querySelector('.page').classList.toggle('mid', m === 'mid'); build(m === 'mid' ? MID : WIDE); paint(); }
    if (m === 'small') { document.documentElement.style.removeProperty('--pw'); return; }
    const LINES = m === 'mid' ? MID : WIDE;
    let pw = Infinity; for (const gs of LINES) { const ns = gs.map((g) => tiles(g)).filter(Boolean), n = ns.reduce((a, b) => a + b, 0), fixed = ns.length * 24 + (ns.length - 1) * 10 + ns.reduce((a, b) => a + (b - 1) * 10, 0); if (n) pw = Math.min(pw, (W - 40 - fixed - 2) / n); }
    // 넓은 화면: 한 화면에 들 때까지 그림을 줄이고, 남는 높이는 맨 윗줄(오늘 살 것 · 차려 둔 것)이 쓴다. 좁은 화면(세 줄)은 아래로 조금 길어진다
    const root = document.documentElement, set = (v) => root.style.setProperty('--pw', Math.max(60, Math.min(170, Math.floor(v))) + 'px');
    root.style.setProperty('--th', m === 'mid' ? '186px' : '170px'); set(pw);
    const tall = () => document.querySelector('.more').getBoundingClientRect().bottom + window.scrollY + 24 + document.querySelector('.bar').offsetHeight;
    const page = document.querySelector('.page'); page.classList.remove('tight');
    if (m === 'wide') for (let i = 0; i < 4; i++) { const over = tall() - H; if (over <= 0) break; pw -= over / LINES.length * 0.8 + 1; set(pw); }
    // 그래도 넘치면(낮은 화면에 맞추는 줄이 두 줄일 때): 줄 사이를 좁히고 설명 한 줄을 접고, 맨 윗줄을 낮춘다
    if (m === 'wide' && tall() - H > 0) { page.classList.add('tight'); const over = tall() - H; if (over > 0) root.style.setProperty('--th', Math.max(108, 170 - over - 2) + 'px');
      let p2 = parseFloat(root.style.getPropertyValue('--pw')) || 60; for (let i = 0; i < 4; i++) { const o2 = tall() - H; if (o2 <= 0) break; p2 = Math.max(48, p2 - o2 / LINES.length * 0.8 - 1); root.style.setProperty('--pw', Math.floor(p2) + 'px'); } }
    const spare = H - tall(); if (m === 'wide' && spare > 0 && !page.classList.contains('tight')) root.style.setProperty('--th', Math.min(170 + spare, H * 0.34) + 'px');
    // 가운데 너비: 물건 칸에 줄이 통째로 들어가게 맞춘다(줄이 가운데서 잘리지 않게). 한 줄이 다 들어갈 때까지 그림을 줄이고, 남는 높이는 맨 윗줄에 준다
    if (m === 'mid') { const sh = $('shelf'), line = sh.querySelector('.grp'); if (line) { let p3 = parseFloat(root.style.getPropertyValue('--pw')) || 100, th = 186; root.style.setProperty('--th', th + 'px');
        for (let i = 0; i < 8 && line.offsetHeight > sh.clientHeight; i++) { if (th > 132) { th = Math.max(132, th - (line.offsetHeight - sh.clientHeight) - 2); root.style.setProperty('--th', th + 'px'); } else { p3 = Math.max(60, p3 - (line.offsetHeight - sh.clientHeight) / 1.25 - 1); root.style.setProperty('--pw', Math.floor(p3) + 'px'); } }
        const LH = line.offsetHeight, A = sh.clientHeight, k = Math.max(1, Math.floor((A + 8) / (LH + 8))), spare = A - (k * LH + (k - 1) * 8); if (spare > 1 && spare < LH) root.style.setProperty('--th', (th + spare - 1) + 'px'); } }
    fitSlots(); };
  // 「오늘 살 것」의 그림 칸: 칸 수가 늘어도 이름과 설명이 눌리지 않게, 카드 너비의 절반 남짓 안에서 칸 크기를 정한다
  const fitSlots = () => { const card = document.querySelector('.today'), box = $('nowimgs'), n = box.children.length || 1, wide = box.querySelectorAll('.wide').length, h0 = card.clientHeight - 62 - (box.querySelector('.out') ? 30 : 0);
    const w = Math.min(h0 * 0.8, (card.clientWidth * (n >= 3 ? 0.44 : 0.56) - (n - 1) * 10) / (n + wide * 0.67)); box.style.setProperty('--sw', Math.max(44, Math.floor(w)) + 'px'); };
  window.addEventListener('resize', fit); fit(); let busy = false; refit = () => { if (busy) return; busy = true; fit(); busy = false; }; }
// 누가 고르나 · 가게 이름 · 손님
{ seg($('pick'), 'pick', [['adult', '정해 줌'], ['child', '아이가 고름']]); seg($('of'), 'of', [['2', '둘'], ['3', '셋'], ['4', '넷']]); $('of').after(el('span', { className: 'lab tailw', id: 'oftail', textContent: '가운데 하나', hidden: true }));      // 「둘 · 셋 · 넷」 뒤에 붙는 말(누르는 칸이 아니라 글이다)
  const inp = $('shop'); inp.maxLength = SHOP_MAX; inp.value = S.shop; inp.placeholder = SHOP; inp.oninput = () => { S.shop = inp.value.trim() || SHOP; }; inp.onkeydown = (e) => { if (e.key === 'Enter') inp.blur(); };
  seg($('guests'), 'guests', [['0', '없음'], ['1', '한 사람'], ['2', '두 사람']]);
  seg($('payway'), 'payway', [['card', '카드'], ['cash', '돈'], ['ask', '아이가 고름']]); seg($('paymore'), 'paymore', [['0', '그냥 내기'], ['1', '넉넉히 내기']]); seg($('price'), 'price', [['0', '끔'], ['1', '켬']]); seg($('bag'), 'bag', [['0', '안 물음'], ['1', '물어봄']]); seg($('odd'), 'odd', [['0', '없음'], ['sold', '다 팔림'], ['line', '긴 줄']]); $('payfold').onclick = () => { $('payveil').hidden = false; }; }
// 더 맞추기(가운데에 뜨는 판): 누르는 방법과 화면에 보이는 것 넷. 줄마다 지금 고른 것이 무슨 뜻인지 한 줄로 적는다
{ const box = $('extra'), row = (name, k, opts) => { const s = el('div', { className: 'seg', role: 'group', ariaLabel: name }); seg(s, k, opts); const w = el('p', { className: 'what' }); w.dataset.k = k; box.append(el('div', { className: 'rowx' }, [el('span', { textContent: name }), s, w])); };
  row('누르는 방법', 'press', [['one', '어디든 눌러도 됨'], ['find', '찾아서 누르기'], ['3', '아이 눈높이로']]);
  row('살 것 그림', 'card', [['on', '늘 보이기'], ['first', '처음에만'], ['off', '안 보이기']]);
  row('글씨', 'text', [['0', '없음'], ['word', '낱말'], ['sentence', '문장']]);
  row('말소리', 'voice', [['0', '끔'], ['1', '켬']]);
  row('물어보는 버튼', 'ask', [['always', '늘 보이기'], ['stuck', '막힐 때만'], ['off', '없음']]);
  $('fold').onclick = () => { $('extraveil').hidden = false; }; }

// ── 내가 넣은 것(설계 10.1): 이름 · 사진 · 값 · 모양. 사진은 기기에서 고르거나 그 자리에서 찍는다. 긴 쪽 512픽셀로 줄여 이 기기 안에만 둔다. 세 가지까지
const NEW = { file: null, url: '', price: 1000, shape: 'box', busy: false };
const paintOwn = () => { $('ownprice').textContent = `${NEW.price.toLocaleString('ko-KR')}원`; document.querySelectorAll('#ownshape button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === NEW.shape))); const im = $('ownpic'); im.hidden = !NEW.url; if (NEW.url) im.src = NEW.url; $('ownnone').hidden = !!NEW.url; $('ownok').disabled = NEW.busy; };
const ownSay = (t) => { $('ownsay').textContent = t || ''; };
function openOwn() { if (!OWNCELL) return; if (OWN.length >= OWN_MAX) { toast(OWN_WHY.count); return; } if (NEW.url) URL.revokeObjectURL(NEW.url); Object.assign(NEW, { file: null, url: '', price: 1000, shape: 'box', busy: false }); $('ownname').value = ''; $('ownname').maxLength = OWN_NAME; ownSay(''); paintOwn(); $('ownveil').hidden = false; }
{ const host = $('ownshape'); for (const sh of OWN_SHAPES) { const b = el('button', { type: 'button', textContent: sh.w, onclick: () => { NEW.shape = sh.k; paintOwn(); } }); b.dataset.v = sh.k; host.append(b); }
  const take = (inp) => { const f = inp.files && inp.files[0]; inp.value = ''; if (!f) return; if ((f.type && !/^image\//.test(f.type)) || !f.size) { NEW.bad = true; ownSay(OWN_WHY.bad); return; } if (NEW.url) URL.revokeObjectURL(NEW.url); NEW.file = f; NEW.bad = false; NEW.url = URL.createObjectURL(f); ownSay(''); paintOwn(); };
  $('ownfile').onchange = () => take($('ownfile')); $('owncam').onchange = () => take($('owncam')); $('ownpick').onclick = () => $('ownfile').click(); $('ownshoot').onclick = () => $('owncam').click();
  $('ownpic').onerror = () => { if (!NEW.url) return; URL.revokeObjectURL(NEW.url); NEW.url = ''; NEW.file = null; NEW.bad = true; ownSay(OWN_WHY.bad); paintOwn(); };
  $('ownless').onclick = () => { NEW.price = Math.max(100, NEW.price - 100); paintOwn(); }; $('ownmore').onclick = () => { NEW.price = Math.min(9000, NEW.price + 100); paintOwn(); };
  $('ownok').onclick = async () => { if (NEW.busy) return; if (!$('ownname').value.trim()) { ownSay(OWN_WHY.name); $('ownname').focus(); return; } if (!NEW.file) { ownSay(NEW.bad ? OWN_WHY.bad : '사진을 골라 주세요'); return; }
    NEW.busy = true; paintOwn(); ownSay('넣는 중…'); const r = await ownAdd({ w: $('ownname').value, price: NEW.price, shape: NEW.shape, file: NEW.file }); NEW.busy = false; paintOwn();
    if (!r.ok) { ownSay(OWN_WHY[r.why] || OWN_WHY.store); if (r.why === 'bad') { URL.revokeObjectURL(NEW.url); NEW.url = ''; NEW.file = null; paintOwn(); } return; }
    OWN.push(r.item); putOwn(r.item); $('ownveil').hidden = true; rebuild(); tapItem(r.item.id); toast(`「${r.item.w}」 넣었어요. 이 기기에만 있어요`); }; }
async function removeOwn(id) { const d = OWN.find((x) => x.id === id); await ownDrop(id); OWN = OWN.filter((x) => x.id !== id); dropOwn(id); delete SPOTS[id]; if (OWNPIC[id]) { URL.revokeObjectURL(OWNPIC[id]); delete OWNPIC[id]; }
  S.list = S.list.filter((k) => k !== id); if (!S.list.length) S.list = ['milk_white']; S.cand = (S.cand || []).filter((k) => k !== id); if (S.cand.length < 2) S.cand = []; sel = 0; tidy(); rebuild(); paint(); toast(d ? `「${d.w}」 지웠어요` : '지웠어요'); }
const hasOwn = () => [...S.list, ...cands()].some((k) => isOwn(k));

// ── 시작 · 주소 · 큐알 · 간직하기
const address = () => { const u = new URL(startUrl(S, SCENE, q)); stairParams(u.searchParams, STAIR, STAIRS_STORE); if (u.searchParams.get('from') === 'set') u.searchParams.delete('from'); return u.href; };
const toast = (t) => { const b = $('toast'); b.textContent = t; b.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => b.classList.remove('on'), 2200); };
$('go').onclick = () => { const u = new URL(address()); u.searchParams.set('from', 'set'); location.href = u.href; };      // 여기서 시작한 판은 끝 화면에 「살 것 정하기로」가 나온다(복사한 주소 · 큐알에는 넣지 않는다: 아이 태블릿에는 그 길이 없다)
async function copy() {
  const t = address();
  const done = hasOwn() ? '주소를 복사했어요. 내가 넣은 것은 이 기기에서만 나와요' : '주소를 복사했어요';
  try { await navigator.clipboard.writeText(t); toast(done); return true; } catch (_) { /* 막힌 곳에서는 아래 길로 */ }
  const ta = el('textarea', { value: t }); ta.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0'; document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) { ok = false; } ta.remove();
  if (ok) toast(done); else { showQr(true); toast('아래 칸의 주소를 길게 눌러 복사해 주세요'); } return ok;
}
// 큐알 판: 주소 글은 보이지 않는다(어른 화면에도 기호 같은 글을 내놓지 않는다). 무엇이 열리는지 말로 적는다. 복사가 막힌 기기에서만 주소 칸이 나온다
function showQr(raw = false) { const t = address(), g = grpOf(), cs = cands(); let ok = true; try { qrDraw($('qrcv'), t, { px: 528 }); $('qrcv').hidden = false; } catch (_) { $('qrcv').hidden = true; ok = false; /* 너무 긴 주소: 앞의 그림을 남기지 않는다 */ }
  const what = many() ? S.list.map(entName).join(' · ') : g ? `${g.w} 가운데 하나` : cs.length ? `${cs.map(nameOf).join(' · ')} 가운데 하나` : nameOf(S.list[0]);
  const B = boardsOf(S, can), who = g ? '가게 안에서 아이가 골라요' : B.slots.length ? (many() ? `시작할 때 아이가 칸마다 골라요(${B.slots.map((i) => B.next(i, []).map(nameOf).join(' · ')).join(' / ')})` : '시작할 때 아이가 골라요') : S.list.some(isG) ? '어른이 정해 줌 · 갈래째 넣은 칸은 가게 안에서 아이가 골라요' : '어른이 정해 줌';
  $('qrsum').replaceChildren(...[...(STAIR ? [`계단: ${STAIR_NAME[STAIR]}`] : []), `살 것: ${what}`, `누가 고르나: ${who}`, `가게 이름: ${S.shop}`, `가게 안 다른 손님: ${['없음', '한 사람', '두 사람'][S.guests]}`, `내는 것: ${{ card: '카드', cash: '돈', ask: '아이가 고름(카드 · 돈)' }[payWay()]}${payWay() !== 'card' ? (payMore() ? ' · 넉넉히 내기' : ' · 그냥 내기') : ''}`, ...(S.price ? ['값을 보여 줘요'] : []), ...(S.bag && many() ? ['봉투를 물어봐요'] : []), ...(S.odd === 'sold' ? ['뜻밖의 일: 한 물건이 다 팔려 있어요'] : S.odd === 'line' ? ['뜻밖의 일: 줄이 길어요'] : []), ...(hasOwn() ? ['내가 넣은 것은 사진이 이 기기에만 있어요. 다른 기기에서는 그 칸이 빠지고 나머지만 열려요.'] : []), ...(ok ? [] : ['주소가 길어 큐알로 그릴 수 없어요. 「주소 복사」를 눌러 주세요.'])].map((x) => el('div', { textContent: x })));
  $('qraddr').hidden = !raw; $('qraddr').value = raw ? t : ''; $('qrveil').hidden = false; }
$('print').onclick = () => { const u = new URL(address()); u.pathname = new URL('../list/', location.href).pathname; u.searchParams.delete('mode'); location.href = u.href; };
$('copy').onclick = copy; $('qr').onclick = () => showQr(); $('qrcopy').onclick = copy;
document.querySelectorAll('.veil').forEach((v) => { v.addEventListener('click', (e) => { if (e.target === v || e.target.closest('[data-close]')) v.hidden = true; }); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.veil').forEach((v) => { v.hidden = true; }); });
// 이 기기에 간직하기: 어른이 누를 때만 적는다. 이름은 「월요일 심부름」처럼 요일로 먼저 채워 둔다(아이 이름을 넣는 칸이 아니다)
function paintKept() {
  const sets = loadSets(), list = $('keptlist'); $('kept').hidden = !sets.length; $('keptbtn').textContent = `간직한 것 ${sets.length}`; list.replaceChildren();
  for (const s of sets) { const use = el('button', { type: 'button', className: 'use', textContent: s.name, onclick: () => { Object.assign(S, readSetup(new URLSearchParams(s.q), {}, can, canG)); sel = 0; $('shop').value = S.shop; paint(); openKept(false); toast(`「${s.name}」로 맞췄어요`); } });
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
