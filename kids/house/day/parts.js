// 하루의 작은 장면들 — 가방에서 꺼내기 · 스티커 · 목줄 장식 · 오늘의 카드 · 바구니와 물건 · 그림책 꽂기 · 부모 한 줄
import * as F from '../play/frame.js?v=70';
import * as S from '../store.js?v=70';
import * as K from '../course/course.js?v=70';
import { card, face, move, pop, gone, rowX, makeCtx, KNUM } from '../play/methods/kit.js?v=70';
import { bagIn, METHODS } from '../play/methods/index.js?v=70';
import { split } from '../play/methods/strokes.js?v=70';
import { UI } from '../voice/ui.js?v=70';
import { PLACES } from '../place/place.js?v=70';
import { EPISODES, COVER } from '../story/data.js?v=70';
const { J, V, Place, Art, mk, sfx, guide } = F;
export const weatherOf = (n) => EPISODES[Math.floor((n - 1) / 5) % 20].weather;
const say = (s) => { guide(V.plain(s)); return F.say(s); }, told = async (s, min, t) => { guide(V.plain(s)); await F.talk(s, min, t); }, idle = async (t) => { await V.idle(); await J.wait(.25, t); };      // 하던 말이 끝난 뒤에 넘어간다
export const pick = async (els, want, s, t) => { els = [els].flat(); F.expect(want || els[0]); return F.tapIdle(els, t, 6, () => s && say(s)); };
// 칸 이름을 읽는 말: 영어로만 된 이름은 영어 목소리로
export const nameSay = (id) => { const n = K.cell(id).name.replace(/\s*[·—]\s*/g, ', '); return /[가-힣ㄱ-ㅣ]/.test(n) ? n : 'en1:' + n; };

export async function bag(t, slots, left) {
  F.clearUI(); Place.sleepToys(); await bagIn({ introSay: left ? UI.bagLeft : UI.bagOut }, t); guide(left ? UI.bagLeft : UI.bagOut);
  const C = []; for (let i = 0; i < slots.length; i++) { const [x, y] = J.point(.9, .7), e = card(K.faceOf(slots[i].id), x, y, { w: 196, tag: 'div', cls: 'bagcard' }); C.push(e); void e.offsetWidth; move(e, rowX(slots.length, 262, 700)[i], 280); sfx('pop'); await J.wait(.3, t); e.insertAdjacentHTML('beforeend', `<em class="where">${PLACES[slots[i].place].name}</em>`); await J.wait(.45, t); }
  await J.show('laugh', .12, 0, t); await J.wait(1, t); J.setSprite('sit0', .18); C.forEach((e, i) => i && e.classList.add('later')); if (C[0]) pop(C[0]); await J.wait(.9, t); await idle(t); gone(C);
}
const STK = (f) => `<span class="stk">${face(f)}</span>`;
// 스티커는 조림이 얼굴을 가리지 않게 옆에 띄운다
export async function stickerGet(t, f) { const x = Math.abs(J.dog.x - 640) > 330 ? 640 : J.dog.x < 640 ? J.dog.x + 350 : J.dog.x - 350, e = mk('div', 'stickerbig pop', x, 300, STK(f)); sfx('spark'); say(UI.sticker); J.sparks(x - 120, 200); J.sparks(x + 130, 230); await J.show('laugh', .12, 0, t); await J.wait(1.4, t); await idle(t); e.classList.add('flyoff'); F.mv(e, 1200, 60); await J.wait(.6, t); e.remove(); J.setSprite('sit0', .18); }
// ── 목줄 장식: 단계마다 하나. 갈래마다 모양이, 단계마다 색이 다르다
const HUES = ['#ef6f5a', '#f5b83d', '#5fb86a', '#3f8fd6', '#a07be0', '#ff94bd'];
export const charmSvg = (st) => { const c = HUES[(+st.slice(1) - 1) % 6], s = { N: '<path d="M50 14 l11 24 26 3 -19 18 5 26 -23 -13 -23 13 5 -26 -19 -18 26 -3z" fill="#fff"/>', H: '<path d="M50 84 q-36 -24 -33 -46 q6 -22 33 -5 q27 -17 33 5 q3 22 -33 46z" fill="#fff"/>', E: '<path d="M30 78 V22 h26 a15 14 0 0 1 4 27 a15 15 0 0 1 -4 29z M44 34 v10 h9 a5 5 0 0 0 0 -10z M44 55 v11 h10 a5 5 0 0 0 0 -11z" fill="#fff" fill-rule="evenodd"/>' }[st[0]]; return `<svg viewBox="0 0 100 112" aria-hidden="true"><path d="M50 0 v14" stroke="#b98a2e" stroke-width="7"/><circle cx="50" cy="60" r="47" fill="${c}" stroke="#fff" stroke-width="5"/><g transform="translate(9 19) scale(.82)">${s}</g></svg>`; };
// 앉은 조림이의 목에 걸어 둔다(다른 자세에서는 잠깐 숨는다)
export function wear(st, w = 58) { const e = mk('div', 'charm', -200, 0, charmSvg(st)); e.style.width = F.pc(w); const f = () => { if (!e.isConnected) return; const on = /^(sit[012]|laugh|wink|wave)$/.test(J.dog.sprite); e.style.opacity = on ? 1 : 0; const [x, y] = J.point(.6, .74); e.style.left = F.pc(x); e.style.top = (y / 7.2) + '%'; e.style.zIndex = Math.round(J.dog.y) + 1; requestAnimationFrame(f); }; f(); return e; }
export async function charm(t, st) {
  F.clearUI(); await J.place(640, 620, t); const e = mk('button', 'charmbig pop', 640, 250, charmSvg(st)); say(UI.charm); F.glow(e, true); await pick(e, e, UI.charm, t); F.glow(e, false); const [x, y] = J.point(.6, .74); e.style.width = F.pc(58); F.mv(e, x, y); sfx('bell'); await J.wait(.5, t); e.remove(); wear(st); J.sparks(x, y - 20); await J.show('laugh', .12, 0, t); await told(UI.charmOn, 1.4, t); F.clearUI(); J.setSprite('sit0', .18);
}
// ── 오늘의 카드 한 장(81번 4-2): 만나기 → 한글 이름(마디) → 영어 이름 → 수 → 스티커. 켜 두면 스티커 앞에 따라 쓰기.
const SND = { duck: 'quack', cat: 'meow', dog: 'bark', bird: 'tweet', frog: 'ribbit', bus: 'bus', clock: 'tick', water: 'water', drum: 'drum', wind: 'wind', rain: 'water', sea: 'splash', boat: 'splash', door: 'knock' };
export async function cardShow(t, k, write) {
  const W = K.WORDS[k], x = K.T.words[k], f = 'card.' + k; F.clearUI(); await J.place(190, 640, t); let skipped = false, onSkip; const skipP = new Promise((r) => { onSkip = r; });
  const sk = F.mk('button', 'skipb', 1176, 660, '건너뛰기'); sk.addEventListener('pointerdown', (e) => { e.stopPropagation(); skipped = true; onSkip(); });
  const go = async () => {
    const pic = card(f, 640, 330, { w: 330, cls: 'cardbig pop' }); say(UI.cardIn); F.glow(pic, true); await pick(pic, pic, UI.cardIn, t); F.glow(pic, false); pic.classList.add('alive'); await Promise.all([told(SND[k] ? ['sfx:' + SND[k], W.ko] : W.ko, .8, t), J.wait(.8, t)]); pic.classList.remove('alive');
    pic.style.width = pic.style.height = F.pc(250); move(pic, 430, 320); const L = [...W.ko], w = Math.min(170, 560 / L.length), T2 = L.map((c, i) => card('txt:' + c, rowX(L.length, w + 12, 850)[i], 270, { w, cls: 'syl' })); const cl = UI.cardClap(W.ko); say(cl);
    for (let i = 0; i < L.length; i++) { F.glow(T2[i], true); await pick(T2[i], T2[i], cl, t); F.glow(T2[i], false); T2[i].classList.add('hit'); sfx('drum'); J.dog.s = .05; await J.wait(.22, t); } await told(W.ko, .6, t);
    const en = card('en:' + W.en, 850, 460, { w: 400, h: 130, cls: 'enw pop' }); say(UI.cardEn); F.glow(en, true); await pick(en, en, UI.cardEn, t); F.glow(en, false); guide(`<b class="en">${W.en}</b>`); await F.talk('en:' + W.en, 1, t);
    if (x.n) { gone(T2, en); pic.style.opacity = 0; const n = x.n, C = rowX(n, Math.min(210, 900 / n), 690).map((q) => card(f, q, 250, { w: Math.min(190, 860 / n), cls: 'thing' })); say(UI.cardNum); for (let i = 0; i < n; i++) { F.glow(C[i], true); await pick(C[i], C[i], UI.cardNum, t); F.glow(C[i], false); C[i].insertAdjacentHTML('beforeend', `<i class="cnt">${i + 1}</i>`); pop(C[i]); F.say(KNUM[i + 1]); await J.wait(.28, t); } await idle(t); const s = `${W.ko} ${KNUM[n]}`; await told(s, .9, t); if (x.enN) { guide(`<b class="en">${x.enN}</b>`); await F.talk('en1:' + x.enN, 1, t); } gone(C); pic.style.opacity = 1; } else gone(T2, en);
    if (write) { pic.style.opacity = 0; for (const ch of W.ko) { if (!split(ch)) continue; const c = makeCtx(t, { g: ch, way: 'wide', say: UI.cardWrite }, 'alone', false); await METHODS[6].run(c, c.r); } pic.style.opacity = 1; }
    pic.style.width = pic.style.height = F.pc(300); move(pic, 640, 330); say(UI.cardGet); F.glow(pic, true); await pick(pic, pic, UI.cardGet, t); pic.remove();
  };
  await Promise.race([go(), skipP]); if (skipped) { F.chk(t); const t2 = J.renew(); F.stopNudge(); V.stop(); F.clearUI(); return { skipped, t: t2 }; }
  sk.remove(); await stickerGet(t, f); return { skipped: false, t };
}
// ── 빵 바구니와 물건
export async function basketIn(t, n) {
  F.clearUI(); await J.place(300, 640, t); const b = mk('div', 'bask', 740, 420, Art.html('prop.basket')), k = (n - 1) % 7 + 1; const at = (i) => [640 + (i % 4) * 66 + (i > 3 ? 33 : 0), 300 - (i > 3 ? 46 : 0)];
  for (let i = 0; i < k - 1; i++) { const e = mk('div', 'bbun', ...at(i), Art.html('card.bread')); e.style.zIndex = 640 - i; } b.style.zIndex = 700; say(UI.breadIn); const e = mk('div', 'bbun', 740, 90, Art.html('card.bread')); e.style.zIndex = 640; void e.offsetWidth; await J.wait(.3, t); F.mv(e, ...at(k - 1)); await J.wait(.45, t); sfx('pop'); await J.show('laugh', .12, 0, t); await J.wait(1.3, t); await idle(t); J.setSprite('sit0', .18);
}
export async function gift(t, pickPlace) {
  const st = S.get(), [id, name] = S.nextGift(); F.clearUI(); Place.sleepToys(); await J.place(300, 640, t); const b = card('prop.box', 720, 320, { w: 300, cls: 'thing pop' }); say(UI.giftOpen); F.glow(b, true); await pick(b, b, UI.giftOpen, t); sfx('drawer'); b.remove(); const g = card('gift.' + id, 720, 310, { w: 300, tag: 'div', cls: 'thing pop' }); J.sparks(600, 200); J.sparks(840, 200); await J.show('laugh', .12, 0, t); await told(UI.giftIs(name), 1.3, t); g.remove();
  const open = S.ORDER.filter((k) => S.isPlaceOpen(k, st.n) && S.freeSlots(k).length), k = await pickPlace(t, { open, say: UI.giftWhere, hint: 'gift.' + id }); F.clearUI(); Place.show(k, {}); Place.sleepToys(); await J.place(640, 640, t); const fr = S.freeSlots(k), R = fr.map((i) => { const [x, y] = PLACES[k].slots[i], e = mk('button', 'slotring', x, y, `<span class="ghost">${Art.html('gift.' + id)}</span>`); e.dataset.i = i; return e; });
  say(UI.giftSpot); const e = await pick(R, R[0], UI.giftSpot, t); st.gifts.push({ id, place: k, slot: +e.dataset.i }); S.save(); F.clearUI(); Place.setGifts(S.giftMap()); Place.show(k, {}); Place.wakeToys(); sfx('pop'); J.sparks(...PLACES[k].slots[+e.dataset.i]); await J.hopUp(t); await told(UI.giftDone, 1.2, t);
}
// ── 그림책 한 권
export const cover = (no) => { const [pl, sp, col] = COVER[no]; return `<span class="cov" style="--c:${col}"><span class="covp">${Art.html('bg.' + pl)}<img src="${J.img(sp)}" alt=""></span><b>${EPISODES[no - 1].title}</b></span>`; };
export async function bookNew(t, no) { F.clearUI(); await J.place(260, 640, t); const b = mk('button', 'book pop', 660, 330, cover(no)); say(UI.bookNew); F.glow(b, true); await pick(b, b, UI.bookNew, t); sfx('paper'); b.classList.add('flyoff'); F.mv(b, 1200, 80); await J.show('wink', .12, .08, t); await J.wait(1, t); b.remove(); J.setSprite('sit0', .18); }
// ── 부모 한 줄(80번 9절의 세 줄)
const PRAISE = ['', '하나하나 놓으며 센 것을', '둘을 번갈아 보며 견준 것을', '똑같아질 때까지 옮겨 본 것을', '끝까지 듣고 고른 것을', '구석구석 살펴본 것을', '금색 점부터 차례대로 그린 것을', '듣고 바로 움직인 것을', '왜 거기에 넣었는지 생각한 것을', '차례를 다시 살펴본 것을', '이상한 데를 알아챈 것을', '주문을 끝까지 들은 것을', '하나씩 차근차근 건넌 것을', '귀 기울여 들은 것을', '조각을 하나씩 맞춰 본 것을', '박자를 잘 듣고 친 것을', '둘을 나란히 놓고 견준 것을', '끝까지 다 찾아낸 것을', '박자에 맞춰 따라 한 것을', '그림을 꼼꼼히 본 것을', '조림이에게 친절하게 알려 준 것을'];
export function threeLines(d) { const P = (d ? d.plan : []).filter((x) => x.done); if (!P.length) return null; const x = P[(d.n - 1) % P.length], c = K.cell(x.id); return { today: P.map((q) => K.cell(q.id).can.replace(/요$/, '요')).join(' · '), home: c.home, praise: `「${PRAISE[x.m]} 봤어. 멋지다!」 하고 말해 주세요.` }; }
export async function parentLine(t, d) {
  const L = threeLines(d); F.clearUI(); await J.place(210, 650, t); J.show('wave', .16, 0, t); say(UI.dayEnd); const e = mk('div', 'pline', 760, 370, `<h3>엄마 아빠께</h3>${L ? `<p><b>오늘</b><span>${L.today}</span></p><p><b>집에서</b><span>${L.home}</span></p><p><b>이렇게 칭찬해 주세요</b><span>${L.praise}</span></p>` : ''}`);
  const ok = mk('button', 'okb', 760, 640, '다 봤어요'); F.expect(ok); await F.tapOf([ok], t); e.remove();
}
