// 첫 화면: 가게 앞. 문을 누르면 자동문이 열리고 아이가 들어가며 카메라가 따라 들어간다.
import { createScene } from './scene.js?v=30';
import { createMotion } from './motion.js?v=7';
import { sense } from '../../js/sense.js';
import { sound } from '../../js/sound.js?v=3';
import { demo } from '../../js/demo.js?v=8';
import { useStair, stairParams, stairIntro, stairBox, STAIRS_STORE } from '../../js/stairs.js?v=1';
import { createGuide } from '../../js/guide.js?v=9';
import { guideOf, ASK_PICK, ASK_MORE, PAY_SAY, SOLD_SAY, BOUGHT } from './guide_data.js?v=9';
import { won } from './pay.js?v=1';
import { createChooser } from '../../js/choose.js?v=4';
import { itemId, itemOf, addOwn, isOwn } from './items.js?v=3';
import { ownAll } from '../../js/ownitems.js?v=1';
import { readSetup, setupParams, carry, startUrl, bundlesNow, bundleImg, bundleSetup, isGroup, isG, boardsOf, soldPlan, SHOP } from './setup.js?v=7';
import { eul, iga, wa, join } from '../../js/josa.js?v=1';

const q = useStair(STAIRS_STORE);
const shot = q.has('shot');
const canvas = document.getElementById('view');

// 연출 설정: 아이 고르기(들어오기)는 뒤 관문에서 만든다. 그때까지는 가장 낮은 자극으로 열리고, 확인할 때만 ?sense=high 로 가장 높은 값을 본다.
if (q.get('sense') === 'high') sense.set(sense.HIGH); else if (q.get('sense') === 'mid') sense.set({ sound: 1, motion: 1, color: 1, speed: 0, express: 1, praise: 0 }); else sense.set(sense.LOW);

const easy = q.get('ease') === 'one'; document.body.classList.toggle('easy', easy);
const size = () => [window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2)];
// ── 얹는 층: 할 일 카드 · 지금 할 일 줄 · 말소리 · 물어보기 · 「보이는 것」 판(special/js/guide.js). 넷을 모두 끄면 지금까지와 같다
// 수준 층 3(?level=3)은 기억해서 하기: 할 일 카드 없이, 진짜 가게 같은 눈높이 화면으로 연다
const level3 = q.get('level') === '3', muted = () => q.has('mute') || shot;
const view = q.get('view') === 'top' ? 'top' : q.get('view') === 'eye' || (level3 && q.get('view') !== 'clear') ? 'eye' : 'clear';
// 살 것: 주소 ?list=…(없으면 ?item=…) → 창이 기억한 것 → 우유. 표(assets/items.json)에 자리가 있는 물건만 살 수 있다. 옛 열쇠 milk · water · snack 도 그대로 받는다
// 판에서 바꾸면 그 살 것으로 처음부터 다시 연다(가게에 놓인 것이 달라지므로)
const SPOTS = await fetch('./assets/items.json?v=3').then((r) => r.json()).catch(() => ({}));
// 내가 넣은 것(설계 10.1): 이 기기에 있는 것(셋까지)을 살 것의 표에 올린다. 사진은 기기 안에서 꺼내 그대로 쓴다(밖으로 나가지 않는다). 다른 기기에서 연 주소의 `my…` 는 그 기기에 없으므로 목록에서 빠진다
const OWNCELL = await fetch('./assets/own.json?v=1').then((r) => (r.ok ? r.json() : null)).catch(() => null), OWN = OWNCELL ? await ownAll() : [], OWNPIC = {};
for (const o of OWN) { o.url = URL.createObjectURL(o.blob); o.img = await new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = o.url; }); if (!o.img) continue; addOwn(o); OWNPIC[o.id] = o.url; SPOTS[o.id] = { ...OWNCELL }; }
const can = (k) => (itemId(k) && SPOTS[itemId(k)] ? itemId(k) : '');
// 맞춘 값(살 것 · 가게 이름 · 손님)은 주소가 첫째다(setup.js). 주소에 없으면 창이 기억한 것, 그것도 없으면 처음 값. 읽은 값은 창이 기억한다(한 번 더 · 다른 길로 다시 들어올 때 같은 값)
// 갈래 묶음(assets/groups.json): 갈래째 넣으면(?list=g:milk) 가게 안, 그 갈래의 것들이 나란히 보이는 화면에서 아이가 고른다
const GROUPS = await fetch('./assets/groups.json?v=1').then((r) => r.json()).catch(() => ({}));
const SET = readSetup(q, demo.get().guide || {}, (id) => !!can(id), (k) => !!GROUPS[k]), LIST = SET.list, MANY = LIST.length > 1;      // 살 것은 셋까지(장보기 목록). 칸마다 낱개이거나 갈래째(g:…)
// 누가 고르나: 갈래째 칸은 가게 안에서, 「아이가 고름」이면 낱개 칸마다 시작의 고르기 판에서(한 칸씩 차례로. 앞에서 고른 것은 다음 판에서 빠진다). 그 밖에는 어른이 정한 그것
const GRP = isGroup(SET) ? { ...GROUPS[LIST[0].slice(2)], key: LIST[0].slice(2) } : null, BOARDS = boardsOf(SET, (id) => !!can(id)), SLOTS = BOARDS.slots.slice(), TOOK = [];
const CANDS = SLOTS.length ? BOARDS.next(SLOTS[0], []) : [], NOW = LIST.slice();      // NOW: 지금의 목록(아이가 고르면 그 칸이 고른 것으로 바뀐다)
const item = isG(LIST[0]) ? GROUPS[LIST[0].slice(2)].ids[0] : LIST[0], CHOSE = [];      // CHOSE: 아이가 고른 것(기록에 남긴다. 무엇 가운데 무엇을, 눌러서인지 밝을 때 눌러서인지)
let picking = SLOTS.length > 0;                             // 시작의 고르기 판(들)이 끝나기 전
if (!shot) demo.setGuide(MANY || isG(LIST[0]) ? { shop: SET.shop, guests: SET.guests } : { item, shop: SET.shop, guests: SET.guests });
// 살 것의 그림(맞추기 한 장 · 고르기 판과 같은 그림): 목록 카드 · 쪽지 · 계산대 화면이 쓴다. 갈래째 칸은 그 갈래가 나란한 자리의 그림
const PICS = {}, picUrl = (k) => (isG(k) ? `img/groups/${k.slice(2)}.jpg` : OWNPIC[k] || `img/items/${k}.jpg`);
const loadPics = (ids) => Promise.all(ids.filter((k) => !PICS[k]).map((k) => new Promise((ok) => { const im = new Image(); im.onload = () => { PICS[k] = im; ok(); }; im.onerror = () => ok(); im.src = picUrl(k); })));
await loadPics([...LIST, ...LIST.filter(isG).flatMap((k) => GROUPS[k.slice(2)].ids)]);
// 「살 것 정하기」: 맞추기 한 장(set/)으로 간다. 지금 값과 온 곳을 들고 간다
const toSet = () => { const p = carry(q, stairParams(setupParams({ ...SET, guide: guide.state, ease: q.get('ease') === 'one' ? 'one' : '', level: q.get('level') === '3' ? '3' : '' }), window.__kStair.set, STAIRS_STORE)); location.href = new URL('./set/?' + p.toString(), location.href).href; };
const MORE = { guests: SET.guests, groups: GROUPS, price: !!SET.price };
let DATA = guideOf(LIST, SPOTS, 0, MORE), s = null, holdSec = 0; const faces = {};
if (GRP) DATA.goal.wide = true;      // 갈래 그림은 가로로 길다
const grpNow = () => (s && s.flow.group) || GRP || { w: '' };      // 지금 가게 안에서 고르는 갈래
const toScreen = (v) => { if (!v || !s) return null; const p = v.clone().project(s.camera); if (p.z > 1) return null; const r = canvas.getBoundingClientRect(); return [r.left + (p.x / 2 + 0.5) * r.width, r.top + (0.5 - p.y / 2) * r.height]; };
const guide = createGuide({ q, demo, data: DATA, muted, first: level3 ? { card: 'off' } : {},
  top: [{ name: '살 것 정하기', go: () => toSet() }, ...(LIST.some(isG) || CANDS.length > 1 ? [{ name: '다시 고르기', go: () => restart() }] : [])],      // 다시 고르는 길은 아이 화면에 없다. 어른 손잡이의 판에만 있다
  stepImg: (k) => { if (k === '2basket') return BKPIC; if (parseInt(k, 10) === 1 && s && s.flow.noteUrl()) return s.flow.noteUrl();      // 첫 단계(살 것 보기)의 글은 살 것의 이름이다: 그 옆 그림도 가게 앞이 아니라 살 것
    const im = document.querySelectorAll('#strip img')[parseInt(k, 10) - 1]; return im ? im.src : ''; },
  face: (who) => faces[who] || '',
  under: () => { let u = 0; for (const id of ['cap', 'fam']) { const e = document.getElementById(id); if (e && !e.hidden && e.classList.contains('on') && !e.classList.contains('end')) u = Math.max(u, window.innerHeight - e.getBoundingClientRect().top + 8); } return u; },
  askUp: () => !document.body.classList.contains('easy'),
  onAsk: (a, n) => doAsk(a, n),
  onChange: (st, k) => { if (k === 'text' && s) s.flow.redrawNote(); },
});
const doAsk = (a, n = 1) => { if (!s.flow.ask(a, n)) return false; const r = REC[s.flow.state.step - 1]; if (r) { r.asked = true; r.q = a.q; } const ri = RECI[s.flow.list.i]; if (ri && (s.flow.state.step === 3 || a.must)) ri.asked = true; return true; };
// 소개 판에도 같은 스위치를 작게 둔다(들어가기 전에 고를 수 있게)
{ const host = document.querySelector('#intro .sw'); if (host) { stairIntro(host, STAIRS_STORE); guide.switches(host, true); } }
// 소개 판의 묶음 그림 넷: 누르면 그 묶음으로 바로 시작한다(맞추지 않고 시작하는 길). 그 옆의 「살 것 정하기」는 맞추기 한 장으로
{ const row = document.querySelector('#intro .sets'), here = new URL('./', location.href).href;
  if (row) { for (const b of bundlesNow((id) => !!can(id), (k) => !!GROUPS[k])) { const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'set'; bt.dataset.k = b.k; const im = new Image(); im.src = bundleImg(b); im.alt = ''; const nm = document.createElement('span'); nm.textContent = b.name; bt.append(im, nm);
      bt.onclick = () => { location.href = startUrl(bundleSetup(b, { shop: SET.shop, guests: SET.guests, guide: guide.state }), here, q); }; row.append(bt); } }
  const bt = document.querySelector('#intro [data-a="set"]'); if (bt) bt.onclick = toSet; }
// 돌아가기(끝 화면 · 소개 판): 온 곳으로
const goBack = () => {
        // 끝 화면의 길: 일과표에서 왔으면 일과표로(그 카드가 주머니로 들어간다), 선생님에게서 왔으면 별이 카드로, 집에서 같이 했으면 오늘의 소식으로. 이 셋은 같은 틀 안에서 넘어간다
        const from = q.get('from'), b = demo.get().board, inside = family || from === 'schedule' || from === 'teacher';
        const to = family ? '../../family/' : from === 'schedule' ? '../../tools/schedule/' + ((b && b.back) || '?sense=mid&cards=arrive,study,store,lunch,home&at=2&back=store') : from === 'teacher' ? '../../teacher/#byeol' : from === 'tour' ? '../../' : from === 'set' ? './' : from === 'real' ? './real/?' + (() => { const p = carry(q, setupParams(SET)); p.delete('mode'); p.delete('from'); return p.toString(); })() : '../';
        const up = new URL(to, location.href).href; if (inside) { location.href = up; return; } try { window.top.location.href = up; } catch (_) { location.href = up; } };
{ const t = document.getElementById('intro-t'); if (t && SET.shop && SET.shop !== '햇살 편의점') t.textContent = `${SET.shop}에서 물건 사기`; }      // 가게 이름(설계 10.2): 소개 판의 이름도 같이 바뀐다
{ const out = document.querySelector('#intro [data-a="out"]'); if (out) out.onclick = (e) => { e.preventDefault(); goBack(); }; }
// 같은 값으로 처음부터(한 번 더 · 다시 고르기): 고른 방식(?mode=)을 이어 소개 판을 다시 띄우지 않는다. 고르기 판은 자리를 섞어 다시 뜬다
const restart = () => { const u = new URL(location.href); if (mode) u.searchParams.set('mode', mode); location.href = u.href; };
const COUNT = ['', '', '둘', '셋', '넷', '다섯'];
{ const li = document.querySelector('#intro .do li'); if (li) li.textContent = MANY ? `쪽지를 보고 가게에 들어가 바구니를 들고, ${CANDS.length > 1 ? '고른 것' : eul(DATA.name)} 차례로 찾아 담습니다.` : CANDS.length > 1 ? `${COUNT[CANDS.length]} 가운데 살 것 하나를 고르고, 가게에 들어가 찾아 집습니다.` : GRP ? `쪽지를 보고 가게에 들어가 ${GRP.w} 가운데 하나를 골라 집습니다.` : li.textContent.replace('우유를', eul(DATA.name)); }
const layer = { noteName: () => guide.words({ w: DATA.goal.w }), card: () => guide.state.card, span: (t) => guide.span(t), hold: () => holdSec,
  goal(phase, url) { if (phase !== 'dock') guide.goal({ big: false, img: url }); if (phase !== 'show') guide.dock(); },
  // 말풍선의 자리: 머리 꼭대기의 화면 자리와 머리의 크기(픽셀). 머리 위에 자리가 없으면 안내 층이 얼굴 옆에 띄운다
  bubble: (who, text, at, x = {}) => guide.bubble({ who, text, img: x.img, mark: x.mark, at: () => { const v = at(), p = toScreen(v); if (!p || !v) return p; const q = toScreen(v.clone().setY(v.y - 0.3)); return q ? [p[0], p[1], Math.abs(q[1] - p[1])] : p; } }),
  bubbleOff: (who) => guide.bubbleOff(who),
  // 가게 안에서 고를 때(갈래째): 쉬운 누르기인가 · 빠르기가 느림인가 · 지금 밝은 것의 이름(화면 읽기와 확인에 쓴다) · 어른 손잡이 밝히기
  easy: () => easy, slow: () => sense.get().speed === 0, peg: (on) => guide.peg(on),
  lit: (name) => { canvas.setAttribute('aria-label', name ? `${grpNow().w} 고르기. 지금 밝은 것: ${name}` : `${grpNow().w} 고르기`); canvas.dataset.lit = name; },
  flash: () => guide.flash() };
// 가게 안에서 골랐다: 그 물건으로 글 · 할 일 카드 · 순서 띠의 그림이 바뀐다
const onChoose = (c) => { CHOSE.push({ at: c.at, from: c.from, got: c.got, how: c.how, ms: c.ms }); canvas.dataset.lit = ''; canvas.setAttribute('aria-label', `${itemOf(c.got).w} 골랐어요`); NOW[c.i || 0] = c.got; useData(NOW, c.i || 0);
  if (MANY) { loadPics([c.got]); guide.listSet(c.i, { img: picUrl(c.got), w: itemOf(c.got).w, price: SET.price ? won(itemOf(c.got).price) : '' }); } else { guide.goal({ big: false, img: s.flow.shootItem(220, 260) }); guide.dock(); } setThumbs(); };
// 장보기 목록(설계 6장): 담을 때마다 목록 카드의 그 그림이 바구니 그림으로 들어가고, 다음 것이 또렷해진다. 계산대에서 찍을 때마다 「삑」
let BKPIC = '', setDots = () => {};
const gotIds = () => s.flow.list.got.map((r) => r.id);
const onGot = (i) => { guide.listGot(i, s.shootSet(gotIds(), { basket: true, w: 240, h: 180 })); setDots(); };
const onNext = (i) => { useData(NOW, i); guide.listAt(i); setThumbs(); setDots(); if (s.flow.state.step === 3) { guide.step(''); guide.step(3); } };
// ── 돈 내기(설계 7장): 내는 것을 아이가 고르는 판(카드 그림 · 돈 그림) · 봉투를 묻는 판(봉투에 담기 · 그냥 들고 가기). 시작의 고르기 판과 같은 판이다(틀린 것이 없다 · 대신 골라 주지 않는다)
// ── 뜻밖의 일(설계 8장) 「다 팔렸어요」: 물어본 뒤 고르기 판(같은 갈래의 다른 것 둘)이 뜬다. 고른 것이 그 칸의 살 것이 된다. 대신할 것이 없으면 그 칸은 오늘 사지 않는다(GONE)
const GONE = new Set(), live = () => NOW.filter((k, i) => !GONE.has(i));
const armSold = () => { if (SET.odd !== 'sold') return; const p = soldPlan(NOW, (id) => !!can(id)); if (p) s.flow.setSold(p); };
const onSold = (p) => { loadPics(p.alts).then(() => chooser.open({ items: p.alts.map((id) => ({ id, w: itemOf(id).w, img: picUrl(id), sub: SET.price ? won(itemOf(id).price) : '' })), ask: SOLD_SAY.pick, easy,
  onPick: (c) => { CHOSE.push({ at: 'sold', from: c.from, got: c.id, how: c.how, ms: c.ms }); },
  onDone: (id) => { NOW[p.i] = id; if (MANY) guide.listSet(p.i, { img: picUrl(id), w: itemOf(id).w, price: SET.price ? won(itemOf(id).price) : '' }); s.flow.soldPick(id); if (!MANY) { guide.goal({ big: false, img: s.flow.shootItem(220, 260) }); guide.dock(); } canvas.setAttribute('aria-label', `${itemOf(id).w} 골랐어요`); } })); };
const onSoldDrop = (i) => { GONE.add(i); guide.listDrop(i); CHOSE.push({ at: 'sold', from: [], got: '' }); };
let PAID = null, HEYS = 0; const payMore = SET.pay === 'cash2' || SET.pay === 'ask2';
const onPayAsk = () => { const P = s.flow.payPics(); chooser.open({ items: [{ id: 'card', w: PAY_SAY.card, img: P.card }, { id: 'cash', w: PAY_SAY.cash, img: P.cash }], ask: PAY_SAY.ask, easy,
  onPick: (c) => { CHOSE.push({ at: 'pay', from: c.from, got: c.id, how: c.how, ms: c.ms }); }, onDone: (id) => { s.flow.payWith(id); } }); };
const onBagAsk = () => { const P = s.flow.payPics(); chooser.open({ items: [{ id: 'bag', w: PAY_SAY.bagYes, img: P.bagYes }, { id: 'hand', w: PAY_SAY.bagNo, img: P.bagNo }], ask: PAY_SAY.bagAsk, easy,
  onPick: (c) => { CHOSE.push({ at: 'bag', from: c.from, got: c.id, how: c.how, ms: c.ms }); }, onDone: (id) => { s.flow.bagWith(id === 'bag'); } }); };
const onPaid = (p) => { PAID = p; canvas.setAttribute('aria-label', p.pay === 'card' ? '카드로 냈어요' : `천 원 ${p.bills}장을 냈어요`); }, onHey = () => { HEYS++; };
const onBill = (n) => { canvas.setAttribute('aria-label', `천 원 ${n}장을 올렸어요`); };      // 화면을 읽어 주는 도구에도 올린 장수를 알린다
s = await createScene(canvas, { own: OWN.some((o) => OWNPIC[o.id]) ? { cell: OWNCELL, items: OWN.filter((o) => OWNPIC[o.id]) } : null, odd: SET.odd, vary: shot ? Number(q.get('vary')) || 0 : demo.shop().n, askSold: () => doAsk(DATA.steps['4sold'].ask), onSold, onSoldDrop, pay: { mode: SET.pay, price: !!SET.price, bag: !!SET.bag && MANY, sum: shot ? Number(q.get('sum')) || 0 : 0 }, price: !!SET.price, onPayAsk, onBagAsk, onPaid, onHey, onBill, wait: +q.get('wait') || 0, nonext: q.get('next') === '0', quality: q.get('q') || 'high', shot, move: q.get('move'), view, item, list: LIST, groups: GROUPS, anyOrder: level3, pics: PICS, beep: () => sound.fx('beep'), onGot, onNext, hold: picking, onChoose, spots: SPOTS, shop: SET.shop === SHOP ? '' : SET.shop, guests: SET.odd === 'line' ? Math.max(1, SET.guests) : SET.guests, guide: layer, say: (t) => { guide.talk(t, 'guide'); }, width: size()[0], height: size()[1], dpr: size()[2] });
// 물어보기 단추에 넣을 얼굴: 점원과 앞사람을 작게 찍은 것
{ const fc = (x, y, yaw, h) => s.snapshot([x + Math.sin(yaw) * 0.8, y - Math.cos(yaw) * 0.8, h, x, y, h - 0.02], 96, 96, 26);
  faces.clerk = fc(s.spots.clerk[0], s.spots.clerk[1], s.spots.clerk[2], 1.6); { const cA = s.flow.customerAt(); faces.customer = fc(cA[0], cA[1], cA[2], 1.6); }
  // 위에서 내려다보는 화면(찾기 · 줄)에서 아이 머리 위에 뜨는 표: 글자 「나」 대신 아이의 얼굴
  { const k = s.kid, yaw = s.actors.kid.holder.rotation.y, h = 1.22; faces.kid = s.snapshot([s.spots.kid[0] + Math.sin(yaw) * 1.5, s.spots.kid[1] - Math.cos(yaw) * 1.5, h, s.spots.kid[0], s.spots.kid[1], 1.06], 160, 160, 28); /* 머리와 어깨까지(노란 옷이 같이 보여야 화면 속 그 아이로 읽힌다) */ void k; s.probe.meFace(faces.kid); } }
// 「손으로 하기」 단추의 그림: 글자 그림(✋) 대신 이 장면의 아이가 든 손을 찍은 것
{ const G = s.flow.gestures.kid, was = G.wave; G.wave = 1; const h = s.flow.handAt(), kp = s.actors.kid.holder.position, kx = kp.x, ky = -kp.z, yaw = s.actors.kid.holder.rotation.y, fx = Math.sin(yaw), fy = -Math.cos(yaw);
  // 손만 가까이 찍으면 소매 기둥으로 보인다(손가락이 없는 손이다): 얼굴과 든 팔이 같이 들어오게 앞에서 찍는다 — 「손을 든 아이」로 읽힌다. 찍는 동안만 밝은 둥근 바탕을 아이 둘레에 두르고 손에 든 쪽지는 감춘다
  const T3 = s.three, back = T3 ? new T3.Mesh(new T3.SphereGeometry(2.2, 20, 14), new T3.MeshBasicMaterial({ color: 0xf6ecd6, side: T3.BackSide, fog: false })) : null; if (back) { back.position.copy(kp); s.scene.add(back); }
  const nt = s.flow.noteMesh, nv = nt && nt.visible; if (nt) nt.visible = false;
  const cx = (kx + h[0]) / 2, cy = (ky + h[1]) / 2, cz = h[2] - 0.06;
  const url = s.snapshot([cx + fx * 1.0 - fy * 0.1, cy + fy * 1.0 + fx * 0.1, cz + 0.05, cx, cy, cz], 264, 264, 36); G.wave = was; s.flow.handAt(); if (back) s.scene.remove(back); if (nt) nt.visible = nv;
  const bt = document.getElementById('hand'); bt.textContent = ''; bt.append(Object.assign(new Image(), { src: url, alt: '' })); }
s.applySense(sense.get());
// 목록 카드: 살 것이 둘 · 셋이면 할 일 카드 대신 목록(그림 세로 한 줄 + 바구니 그림). 바구니 그림은 이 장면의 바구니를 찍은 것이다
const listCard = () => { if (!MANY) return; BKPIC = BKPIC || s.shootSet([], { basket: true, w: 240, h: 180 }); guide.list(NOW.map((k) => ({ img: picUrl(k), w: isG(k) ? GROUPS[k.slice(2)].w : itemOf(k).w, price: SET.price && !isG(k) ? won(itemOf(k).price) : '' })), BKPIC); };      // 값 보이기: 목록 카드의 그림마다 값(설계 7.1)
if (!picking) { listCard(); armSold(); }
// 가게 안에서 고를 때: 고를 수 있는 것마다 화면에 반듯한 주황 테(바닥 고리 · 고르기 판과 같은 주황. 조용한 화면에서도 같은 빛깔). 테는 속이 비어 물건과 값표를 가리지 않는다
{ const host = document.createElement('div'); host.id = 'frames'; host.setAttribute('aria-hidden', 'true'); document.body.append(host); let was = 0;
  const loop = () => { requestAnimationFrame(loop); const fr = s.flow.frames(); if (!fr) { if (was) { host.replaceChildren(); was = 0; } return; }
    while (host.children.length < fr.length) host.append(document.createElement('i')); while (host.children.length > fr.length) host.lastChild.remove(); was = fr.length;
    const r = canvas.getBoundingClientRect(), pad = Math.max(6, r.height * 0.012);
    fr.forEach((f, i) => { const e = host.children[i], x = r.left + (f.x0 / 2 + 0.5) * r.width - pad, y = r.top + (0.5 - f.y1 / 2) * r.height - pad, w = (f.x1 - f.x0) / 2 * r.width + pad * 2, h = (f.y1 - f.y0) / 2 * r.height + pad * 1.3;
      e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; e.style.width = w.toFixed(1) + 'px'; e.style.height = h.toFixed(1) + 'px'; e.className = (f.kind === 'scan' ? (f.lit ? 'lit' : 'off') : f.kind === 'peek' && f.lit ? 'lit' : '') + (f.slow ? ' slow' : ''); }); };
  if (!shot) requestAnimationFrame(loop); else window.__frames = () => { const fr = s.flow.frames(); host.replaceChildren(); if (!fr) return; const r = canvas.getBoundingClientRect(), pad = Math.max(6, r.height * 0.012);
    for (const f of fr) { const e = document.createElement('i'); e.style.transform = `translate(${r.left + (f.x0 / 2 + 0.5) * r.width - pad}px, ${r.top + (0.5 - f.y1 / 2) * r.height - pad}px)`; e.style.width = (f.x1 - f.x0) / 2 * r.width + pad * 2 + 'px'; e.style.height = (f.y1 - f.y0) / 2 * r.height + pad * 1.3 + 'px'; e.className = (f.kind === 'scan' ? (f.lit ? 'lit' : 'off') : f.kind === 'peek' && f.lit ? 'lit' : '') + (f.slow ? ' slow' : ''); host.append(e); } }; }
sense.on((v) => s.applySense(v));
window.addEventListener('resize', () => s.setSize(...size()));

// 기록 한 줄(시연 기억): 단계마다 그 단계에서 실제로 나온 가장 높은 도움과 걸린 시간을 모았다가, 끝 화면에서 한 번 적는다.
// help 0 혼자 · 1 밝힘 · 2 안내 · 3 본보기. ms 는 단계가 열리고 끝나기까지, idle 은 그 가운데 누르기를 기다린 시간. 예시 아이 「별이」의 것으로만 남고 창을 닫으면 사라진다.
const family = q.get('with') === 'family';
const REC = Array.from({ length: 8 }, (_, i) => ({ n: i + 1, help: 0, ms: 0, idle: 0 })); let saved = false;
// 물건마다의 도움(목록): 찾기 · 집기(3 · 4단계)에서 그 물건에 나온 가장 높은 도움과 걸린 시간
const RECI = LIST.map(() => ({ help: 0, ms: 0 }));
const recTick = (dt) => { const F = s.flow.state, r = REC[F.step - 1]; if (!r || intro) return; r.ms += dt * 1000; r.help = Math.max(r.help, s.flow.help.level || 0); if (F.idle > 0.5) r.idle += dt * 1000;
  if (F.step === 3 || F.step === 4) { const ri = RECI[s.flow.list.i]; if (ri) { ri.ms += dt * 1000; ri.help = Math.max(ri.help, s.flow.help.level || 0); } } };
let rests = 0;
// asked: 그 단계에서 물어봤다(도움과 따로 남긴다. 물어봐서 한 것은 스스로 한 것이다). guide: 글씨 · 말소리를 무엇으로 했는지
const finData = () => (GONE.size ? guideOf(live(), SPOTS, 0, MORE) : DATA);      // 끝에 남기는 이름들: 다 팔려 사지 않은 칸은 빠진다
const saveRun = () => { if (saved || shot) return; saved = true; const D = finData(); demo.addBought(live().filter((k) => !isG(k))); demo.addRun({ scene: 'store', what: `${D.items.map((x) => x.w).join(' · ')} 사기`, picked: CHOSE.filter((c) => c.got).map((c) => ({ card: '카드로 내기', cash: '돈으로 내기', bag: '봉투에 담기', hand: '그냥 들고 가기' }[c.got] || (itemOf(c.got) || {}).w || '')).filter(Boolean), where: family ? 'home' : 'school', item: D.item, list: D.list, names: D.items.map((x) => x.w), ...(SET.odd ? { odd: SET.odd } : {}), ...(MANY ? { items: RECI.map((r, i) => ({ id: NOW[i], help: r.help, ms: Math.round(r.ms), ...(r.asked ? { asked: true } : {}) })).filter((_, i) => !GONE.has(i)) } : {}), ...(CHOSE.length ? { chose: CHOSE.map((c) => ({ ...c })) } : {}), ...(PAID ? { pay: PAID.pay, total: PAID.total, ...(PAID.pay !== 'card' ? { bills: PAID.bills } : {}) } : {}), guide: guide.label(), card: guide.state.card, steps: REC.map((r) => ({ n: r.n, help: r.help, ms: Math.round(r.ms), idle: Math.round(r.idle), ...(r.asked ? { asked: true, q: r.q } : {}) })), rest: rests }); };
// 쉬기: 장면이 멈추고 흐려지며 쉬는 자리 카드가 뜬다. 쉬는 동안은 시간이 흐르지 않고(도움도 오르지 않는다), 기록의 걸린 시간에도 들어가지 않는다
let resting = false;
{ const btn = document.getElementById('rest'), card = document.getElementById('restcard');
  const setRest = (on) => { if (on === resting) return; resting = on; if (on) rests++; document.body.classList.toggle('resting', on); btn.setAttribute('aria-pressed', String(on)); card.classList.toggle('on', on); card.tabIndex = on ? 0 : -1; };
  btn.addEventListener('click', () => setRest(!resting)); card.addEventListener('click', () => setRest(false)); }

// 순서 띠와 쉬기 버튼의 그림은 이 장면을 작게 찍은 것이다
let setThumbs = () => {};
const useData = (list, at = 0) => { DATA = guideOf(list, SPOTS, at, MORE); guide.setData(DATA); };
{
  const strip = document.getElementById('strip');
  // 3 찾기 · 4 집기 · 7 올려놓기는 오늘 살 그 물건으로 그 자리에서 찍는다(쪽지 그림과 같은 길)
  const mine = s.flow.thumbs();
  s.spots.thumbs.forEach((v, i) => { const im = new Image(); im.src = mine[i + 1] || s.snapshot(v); im.alt = ''; if (i === 0) im.className = 'now'; strip.append(im); });
  setThumbs = () => { const m = s.flow.thumbs(), ims = strip.querySelectorAll('img'); for (const k of Object.keys(m)) if (ims[k - 1] && m[k]) ims[k - 1].src = m[k]; };      // 아이가 고른 뒤: 그 물건으로 다시 찍는다
  const im = new Image(); im.src = s.snapshot(s.spots.rest_view, 200, 150); im.alt = ''; document.getElementById('rest').append(im);
  document.body.classList.add('on');
  // 순서 띠: 지금 단계만 밝고, 끝낸 단계는 채워진다. 끝나면 다음에 할 일 둘을 그림으로 보여 준다
  const imgs = [...strip.querySelectorAll('img')];
  // 목록이면 3 · 4번 칸 아래에 작은 점: 몇 번째 물건인지(담은 것은 채워지고, 지금 찾는 것은 주황)
  if (MANY) { const dots = document.createElement('span'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true'); for (let i = 0; i < LIST.length; i++) dots.append(document.createElement('i')); strip.append(dots);
    setDots = () => { const a = imgs[2].getBoundingClientRect(), b = imgs[3].getBoundingClientRect(), r = strip.getBoundingClientRect(), F = s.flow.state, L = s.flow.list; dots.style.left = `${(a.left + b.right) / 2 - r.left}px`;
      [...dots.children].forEach((d, i) => { d.className = L.got.some((x) => x.i === i) ? 'got' : (F.step === 3 || F.step === 4) && i === L.i ? 'cur' : ''; }); strip.dataset.at = String(L.got.length); };
    setDots(); window.addEventListener('resize', setDots); }
  s.flow.on((n, sub) => {
    imgs.forEach((im, i) => { im.className = i + 1 === n ? 'now' : i + 1 < n ? 'done' : ''; });
    strip.setAttribute('aria-label', n > 8 ? '순서: 여덟 단계를 모두 마침' : `순서: 여덟 단계 가운데 ${n}째 단계`);
    setDots(); if (!intro && !picking) { const sb = sub === 'change' && !s.flow.pay.coins.length ? 'receipt' : sub; guide.step(n > 8 ? null : DATA.steps[n + sb] ? n + sb : n); }
    if (n > 8) {
      const SHELF = shot ? (q.get('shelf') || '').split(',').map((k) => can(k.trim())).filter(Boolean) : demo.shop().shelf;      // 선반: 이 창에서 앞 판들에 산 것(오늘 것은 식탁 위에 있다)
      saveRun(); guide.hide(true);
      // 어른 손잡이 판(끝 화면에서만): 지금 계단 · 두 판 뒤의 한 줄 · 한 계단 위로 / 아래로 · 오늘 한 것 한 장. 아이 화면에는 아무것도 없다
      { const pn = document.getElementById('g-panel'); if (pn && !shot) { const bx = stairBox({ scene: 'store', runs: demo.get().runs, T: STAIRS_STORE, mode, today: new URL('../../today/', location.href).href }), cl = pn.querySelector('.g-close'); if (cl) cl.after(bx); else pn.prepend(bx); } }
      const end = document.getElementById('end'), again = end.querySelector('[data-a="again"]'), back = end.querySelector('[data-a="back"]');
      // 두 단추의 그림이 서로 달라 보이게: 「한 번 더」는 가게 앞에 살 것의 쪽지가 다시 떠 있는 그림(처음 장면), 「돌아가기」는 가게 안에서 나가는 문을 본 그림
      { const im = Object.assign(new Image(), { alt: '' }), base = new Image(), cv = Object.assign(document.createElement('canvas'), { width: 480, height: 360 }), G = cv.getContext('2d'); again.prepend(im); im.src = s.snapshot(s.spots.thumbs[0], 240, 180);
        // 산 것이 여럿이면 쪽지에도 여럿(셋까지): 「한 번 더」가 하나만 다시 사는 것으로 읽히지 않게
        const firsts = live().filter((k) => !isG(k)).slice(0, 3); if (!firsts.length) firsts.push(LIST[0]); const notes = firsts.map(() => new Image()); let n = 0;
        const done = () => { if (++n < notes.length + 1) return; G.drawImage(base, 0, 0, 480, 360); G.fillStyle = 'rgba(31,42,48,0.22)'; G.fillRect(0, 0, 480, 360);
          const m = notes.length, w = m === 1 ? 190 : m === 2 ? 168 : 134, h = m === 1 ? 236 : m === 2 ? 208 : 168, gap = m === 3 ? 12 : 16, x0 = 240 - (m * w + (m - 1) * gap) / 2;
          notes.forEach((note, i) => { const x = x0 + i * (w + gap), y = 180 - h / 2; G.save(); G.translate(x + w / 2, y + h / 2); G.rotate(m === 1 ? -0.05 : (i - (m - 1) / 2) * 0.05); G.shadowColor = 'rgba(0,0,0,0.35)'; G.shadowBlur = 18; G.shadowOffsetY = 6; G.fillStyle = '#fffdf6'; G.beginPath(); G.roundRect(-w / 2, -h / 2, w, h, 12); G.fill(); G.shadowColor = 'transparent';
            const k = Math.max((w - 16) / note.width, (h - 16) / note.height), nw = note.width * k, nh = note.height * k; G.beginPath(); G.roundRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 8); G.clip(); G.drawImage(note, -nw / 2, -nh / 2, nw, nh); G.restore(); });
          try { im.src = cv.toDataURL('image/jpeg', 0.86); } catch (_) { /* 그대로 둔다 */ } };
        base.onload = done; base.src = s.snapshot(s.spots.thumbs[0], 480, 360); notes.forEach((note, i) => { note.onload = done; note.onerror = done; note.src = isG(firsts[i]) ? `./img/groups/${firsts[i].slice(2)}.jpg` : picUrl(firsts[i]); }); }
      back.prepend(Object.assign(new Image(), { src: s.snapshot([0.9, 2.4, 1.5, 0.5, -0.5, 1.0], 240, 240), alt: '' }));      // 가게 안에서 본 나가는 문(유리문 두 짝과 문 앞 깔개. 예전 자리는 진열대 옆면이 그림을 반쯤 덮었다)
      { const got = end.querySelector('.got'); if (got) { got.src = s.shootHome(live().filter((k) => !isG(k)), SHELF, { w: 960, h: 480, bag: s.flow.pay.bagged ? s.flow.homeBag() : null }); got.hidden = false; got.alt = `오늘 산 것: ${finData().name}`; }      // 오늘 산 것을 크게: 산 물건들을 나란히 놓고 찍은 그림
        const fin = end.querySelector('.fin'), D9 = finData(); if (fin) fin.textContent = SET.shop && SET.shop !== '햇살 편의점' && D9.items.length < 2 ? `다 했어요. ${SET.shop}에서 ${eul(D9.name)} 샀어요` : `다 했어요. ${eul(D9.name)} 샀어요`; guide.talk(BOUGHT(D9.items.map((x) => x.w)), 'guide'); const ts = end.querySelector('[data-a="set"]'); if (ts && q.get('from') === 'set') { ts.hidden = false; ts.onclick = (e) => { e.preventDefault(); toSet(); }; } }
      { const tr = end.querySelector('[data-a="real"]'); if (tr) { const p = carry(q, setupParams(SET)); p.delete('mode'); p.delete('from'); tr.href = './real/' + (p.toString() ? '?' + p.toString() : ''); tr.onclick = (e) => { e.preventDefault(); const up = new URL(tr.getAttribute('href'), location.href).href; try { window.top.location.href = up; } catch (_) { location.href = up; } }; } }
      again.onclick = restart; back.onclick = goBack;
      end.hidden = false; requestAnimationFrame(() => end.classList.add('on'));
    }
  });
}

// 보는 사람용 설명. 처음에 소개 판이 뜨고, 「설명과 함께 보기」면 단계마다 아래에 두 줄 자막이 나온다. 「아이처럼 해 보기」면 글이 하나도 없다.
// 「한 번 더」로 다시 열릴 때는 고른 방식(?mode=)을 그대로 이어 판을 다시 띄우지 않는다.
const caps = () => { const NAME = DATA.name, PLACE = DATA.cur.place, it = DATA.cur, sp = it.group ? GROUPS[it.id.slice(2)] : SPOTS[it.id], COLD = !!(sp && sp.door != null); const out = [null,
  [`쪽지를 누르면 오늘 살 것, ${NAME} 그림이 크게 보입니다.`, '할 일을 글이 아니라 그림 한 장으로 먼저 보여 줍니다.'],
  ['유리문을 누르면 자동문이 열리고 걸어 들어갑니다.', '누를 곳은 문 하나뿐입니다. 가만히 있으면 문 가장자리가 깜빡이지 않고 은은하게 밝아집니다.'],
  [`${eul(PLACE)} 누르면 그 앞으로 걸어갑니다.`, '막히면 도움이 한 칸씩 늘어납니다. 밝힘, 바닥의 발자국과 짧은 말, 본보기 친구 순서입니다.'],
  [MANY ? `쪽지와 같은 ${eul(DATA.cur.w)} 누르면 집어서 바구니에 담습니다. 다 담을 때까지 다음 것을 찾으러 갑니다.` : COLD ? `쪽지와 같은 ${eul(NAME)} 누르면 문이 열리고 ${eul(NAME)} 꺼냅니다.` : `쪽지와 같은 ${eul(NAME)} 누르면 손을 뻗어 집습니다.`, `그림과 진짜 물건을 짝짓습니다. 다른 것을 눌러도 틀림이 아니고, ${iga(NAME)} 밝아질 뿐입니다.`],
  ['줄 끝의 바닥 표시를 누르면 그 위에 섭니다.', '어디에 서야 하는지를 말이 아니라 바닥의 표시로 알려 줍니다.'],
  ['누르지 않습니다. 앞사람의 물건이 하나씩 계산되면 한 칸 나아갑니다.', '기다리기가 가장 어렵습니다. 남은 시간을 시계가 아니라 앞사람의 물건 개수로 보여 줍니다.'],
  [MANY ? '계산대 위를 누르면 바구니를 올려놓습니다. 점원이 하나씩 찍을 때마다 계산대 화면에 그림이 쌓입니다.' : `계산대 위를 누르면 ${eul(NAME)} 올려놓습니다.`, '「이거 주세요」는 말, 그림 카드, 동작 어느 것으로 전해도 되게 설계했습니다. 이 샘플은 누르기만 됩니다.'],
  [MANY ? '카드를 건네고, 산 것과 카드를 받고, 인사하고 문으로 나갑니다.' : `카드를 건네고, ${wa(NAME)} 카드를 받고, 인사하고 문으로 나갑니다.`, '주고받기와 인사까지가 한 묶음입니다. 점수도 시간 제한도 없습니다.'],
  [MANY ? '가게 앞으로 돌아와 산 것을 들고 섭니다.' : `가게 앞으로 돌아와 ${eul(NAME)} 들고 섭니다.`, '혼자 해낸 단계는 다음번에 도움이 한 칸 낮게 시작합니다.'],
];
  if (SET.pay !== 'card') { const more = payMore ? '천 원을 한 장씩 접시에 올립니다. 모자라지 않게 되면 점원이 받고, 거스름돈과 영수증을 내밉니다.' : '손에 든 돈을 누르면 접시에 올려 냅니다. 점원이 거스름돈과 영수증을 내밉니다.';
    out[8] = [(SET.pay === 'ask' || SET.pay === 'ask2' ? '카드 그림과 돈 그림 가운데 낼 것을 고릅니다. ' : '') + more, '돈은 연습용 돈이고 천 원만 씁니다. 셈을 시키지 않습니다. 「모자라지 않게 한 장 더」만 익힙니다. 넘치게 낼 수도, 틀릴 수도 없습니다.']; }
  if (CANDS.length > 1) out[1] = [`큰 그림 ${COUNT[CANDS.length]} 가운데 하나를 누르면 그것이 오늘 살 것이 됩니다.`, '고르는 자리에는 틀린 것이 없습니다. 기다려도 대신 골라 주지 않고, 그림을 하나씩 읽어 주며 기다립니다.'];
  if (DATA.cur.group) out[4] = [`${DATA.cur.w} 가운데 하나를 누르면 그것을 집습니다.`, '어느 것을 골라도 됩니다. 고른 것으로 할 일 카드와 뒤의 말이 바뀝니다.'];
  return out; };
// ── 시작에서 고르기(설계 5.1): 할 일 카드 자리에 고르기 판이 뜬다. 고른 그림이 할 일 카드가 되어 왼쪽 위로 가고, 바로 2단계로 이어진다
const chooser = createChooser({ words: (x) => guide.words(x), say: (t) => { guide.talk(t, 'guide'); }, span: (t) => guide.span(t), slow: () => sense.get().speed === 0, peg: (on) => guide.peg(on),
  dock: () => { const w = Math.max(window.innerHeight * 0.1, 60); return [10, 8, w]; } });
// 목록이 둘 · 셋이면 한 칸씩 차례로 고른다. 앞에서 고른 것은 다음 판에서 빠진다. 후보가 하나뿐인 칸은 판 없이 그것으로 한다
function openBoard() {
  if (!picking || chooser.on) return;
  let cands = []; while (SLOTS.length && (cands = BOARDS.next(SLOTS[0], TOOK)).length < 2) { if (cands[0]) { NOW[SLOTS[0]] = cands[0]; TOOK.push(cands[0]); } SLOTS.shift(); }
  if (!SLOTS.length) { loadPics(NOW).then(() => { useData(NOW); picking = false; listCard(); armSold(); s.flow.begin(MANY ? NOW : NOW[0]); s.flow.auto1(); setThumbs(); setDots(); }); return; }
  const slot = SLOTS[0];
  chooser.open({ items: cands.map((id) => ({ id, w: itemOf(id).w, img: picUrl(id), sub: SET.price ? won(itemOf(id).price) : '' })), ask: TOOK.length ? ASK_MORE : ASK_PICK, easy,
    onPick: (c) => { CHOSE.push({ at: 'start', from: c.from, got: c.id, how: c.how, ms: c.ms }); },
    onDone: (id) => { NOW[slot] = id; TOOK.push(id); SLOTS.shift(); openBoard(); } });
}
let mode = ['explain', 'child'].includes(q.get('mode')) ? q.get('mode') : '', intro = false;
{
  const panel = document.getElementById('intro'), cap = document.getElementById('cap'), line = { do: cap.querySelector('[data-k="do"]'), why: cap.querySelector('[data-k="why"]') };
  let shown = 0, timer = 0;
  const caption = (n) => {
    if (mode !== 'explain') return; n = Math.min(9, Math.max(1, n)); if (n === shown) return;
    const put = () => { cap.classList.toggle('end', n === 9); const C = caps(); line.do.textContent = C[n][0]; line.why.textContent = C[n][1]; cap.classList.remove('swap'); cap.classList.add('on'); };
    clearTimeout(timer); if (shown) { cap.classList.add('swap'); timer = setTimeout(put, 260); } else { cap.hidden = false; requestAnimationFrame(put); } shown = n;
  };
  const pick = (m) => { mode = m; intro = false; document.body.classList.toggle('child', m === 'child'); document.body.classList.toggle('explain', m === 'explain'); panel.classList.add('off'); setTimeout(() => { panel.hidden = true; }, 900); caption(s.flow.state.step); if (picking) openBoard(); else { guide.step(s.flow.state.step); s.flow.auto1(); } };
  s.flow.on((n) => caption(n));
  if (mode) pick(mode);
  else if (!shot || q.has('intro')) { intro = true; panel.hidden = false; panel.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => pick(b.dataset.m); }); panel.querySelector('[data-m="explain"]').focus({ preventScroll: true }); }
}
if (!intro && !mode) { if (picking) openBoard(); else { guide.step(s.flow.state.step); s.flow.auto1(); } }
// 집에서 같이 하기(?with=family): 아래 가운데에 보호자를 위한 작은 한 줄. 아이의 화면을 가리지 않고, 누를 수 없다.
// 학교와 집에서 어른이 같은 방식으로 돕게 하려는 줄이다. 재촉하지 않기, 대신해 주지 않기, 한 것을 그대로 말해 주기.
const famTick = (() => {
  if (!family) return () => {};
  const el = document.getElementById('fam'); el.hidden = false; let cur = '', acc = 1;
  const pick = () => {
    const F = s.flow.state, lv = s.flow.help.level || 0;
    if (window.innerHeight > window.innerWidth * 1.1) return '전화기를 가로로 돌려 주세요.';
    if (F.step > 8) return `한 것을 그대로 말해 주세요. 「${eul(DATA.name)} ${MANY ? '샀네' : '골랐네'}.」`;
    if (picking || s.flow.choosing()) return '고르는 것은 아이의 일이에요. 어느 것이든 돼요. 기다려 주세요.';
    if (lv >= 3) return '친구가 먼저 해 보여요. 같이 봐 주세요.';
    if (F.step === 7 && !F.busy) return '말, 카드, 손짓 어느 것으로 해도 돼요.';
    if (!F.busy && F.idle > 1.5) return '조금 있으면 눌러야 할 곳이 밝아져요. 기다려 주세요.';
    if (F.step === 1) return '아이가 누를 때까지 기다려 주세요. 대신 눌러 주지 않아도 돼요.';
    return '';
  };
  return (dt) => { acc += dt; if (acc < 0.4) return; acc = 0; const t = pick(); if (t === cur) return; cur = t; el.classList.toggle('end', s.flow.state.step > 8); el.classList.remove('on'); setTimeout(() => { if (cur !== t) return; el.textContent = t; el.classList.toggle('on', !!t); }, 280); };
})();

const guideTick = (dt) => { nextTick(); chooser.tick(dt); const F = s.flow.state; holdSec = guide.tick(dt, { stuck: F.stuck && !intro, busy: F.busy || !!s.kid.path || intro || F.done }); };
// 소개 판이 떠 있는 동안에는 장면이 기다린다(도움이 먼저 나오지 않게)
const hold = () => { if (intro) s.flow.state.idle = 0; };

// 누르기: 손가락이든, 케이모션의 손이든 같은 길로 들어온다
// 쉬운 누르기(?ease=one): 화면 어디를 눌러도 지금 단계가 나아간다. 걸어갈 곳을 찾아 누르지 않아도 별이가 스스로 가서 한다.
// 가만히 있으면 도움은 지금처럼 차례로 오른다(그래서 기다렸다 누르면 그 도움으로 해낸 것으로 남는다).
const easeTap = () => { const F = s.flow.state; if (F.done || F.busy || s.kid.path) return 'busy'; if (F.step === 6) { F.poke = 3; return 'wait'; } return s.flow.act() ? 'act' : null; };
const tapAt = (x, y) => { if (intro || resting || picking || guide.blocking()) return false; if (easy && !s.flow.choosing()) return easeTap();      // 쉬운 누르기에서도 고르기만은 아무 곳 누르기로 넘어가지 않는다(가게 안에서 고를 때: 밝아져 있는 것이 골라진다)
  const r = canvas.getBoundingClientRect(); return s.tap(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); };
canvas.addEventListener('pointerup', (e) => tapAt(e.clientX, e.clientY));
const motion = createMotion({ button: document.getElementById('hand'), box: document.getElementById('handbox'), cursor: document.getElementById('cursor'), tapAt, calm: () => sense.get().motion === 0 });
if (q.has('hand')) motion.start();
// 「다음」 단추: 바닥의 고리를 찾아 누르지 않아도, 이것을 누르면 별이가 스스로 가서 지금 할 일을 한다(쉬운 누르기와 같은 길).
// 고르는 일만은 대신 해 주지 않는다 — 그때는 단추가 숨는다.
const nextB = document.getElementById('next'); let nextDead = '';
const nextKey = () => { const F = s.flow.state; return F.step + ':' + (F.sub || '') + ':' + s.flow.list.i; };
nextB.addEventListener('click', () => { if (intro || resting || picking || guide.blocking()) return; if (!easeTap()) nextDead = nextKey(); });
const nextOff = q.get('next') === '0';      // 「다음」 단추는 계단 「쉬움」에만(?next=0 이면 없다)
// 가야 할 곳(바닥 고리)이 화면에 없을 때(진열대 뒤 · 등 뒤): 단추의 주황 테가 굵어져 「이것을 누르면 된다」고 나선다. 움직임을 낮춘 판(처음 값)에서는 한 번 굵어져 머물고, 움직임을 켠 판에서는 천천히 숨 쉬듯 굵어졌다 가늘어진다
let lostAt = 0;
const nextTick = () => { const F = s.flow.state, off = nextOff || shot || intro || resting || picking || chooser.on || s.flow.choosing() || F.done || guide.blocking() || nextDead === nextKey(); nextB.classList.toggle('on', !off);      /* 가게 안에서 고르는 동안에도 숨는다(고르는 것은 아이의 일이고, 단추가 오른쪽 끝 후보를 덮는다) */ nextB.classList.toggle('wait', !off && (F.busy || !!s.kid.path));
  const walk = F.step === 3 || F.step === 5 || (F.step === 2 && F.sub === 'basket') || (F.step === 8 && F.sub === 'bye'), lost = !off && walk && !F.busy && !s.kid.path && s.phase === 'inside' && !s.goSeen(), now = performance.now(); if (!lost) lostAt = 0; else if (!lostAt) lostAt = now;
  const call = lost && now - lostAt > 1500; nextB.classList.toggle('call', call); nextB.classList.toggle('breathe', call && sense.get().motion > 0); };

if (shot) {
  // 확인용: 시간을 손으로 돌린다
  window.__s = { get paid() { return PAID; }, scene: s, motion, rec: REC, easeTap, guide, chooser, chose: CHOSE, openBoard, run(sec, step = 1 / 30) { for (let t = 0; t < sec; t += step) { hold(); s.tick(step); recTick(step); famTick(step); guideTick(step); } s.render(); }, sense };
  window.__s.run(0.1);
} else {
  let last = performance.now(), slow = 0, frames = 0, acc = 0;
  (function loop(now) {
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    if (!resting) { hold(); s.tick(dt); recTick(dt); famTick(dt); guideTick(dt); } s.render();
    // 끊기면 그리는 수준을 한 단계 내린다(형태 · 재질 · 빛은 그대로)
    frames++; acc += dt; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { s.lower(); slow = 0; } }
    requestAnimationFrame(loop);
  })(last);
}
// 확인용: 지금 단계 · 누를 곳의 화면 자리 · 계단
window.__cl = () => { const F = s.flow.state; return { step: F.step, sub: F.sub || '', busy: !!(F.busy || s.kid.path), done: !!F.done, help: s.flow.help.level || 0, at: toScreen((s.wayAt && s.wayAt()) || s.flow.targetAt()), end: document.getElementById('end').classList.contains('on'), intro, picking, choosing: s.flow.choosing(), stair: window.__kStair, next: document.getElementById('next').classList.contains('on') }; };
document.getElementById('veil').classList.add('off');
if (shot) document.title = 'ready';
