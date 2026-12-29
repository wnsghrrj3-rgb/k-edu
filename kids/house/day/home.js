// 첫 화면(현관) — 가운데 큰 단추 「오늘의 놀이」, 아래 구석에 동네 지도 · 놀이 상자 · 스티커 책 · 책방 · 빵 바구니, 위에 부모 자물쇠(꾹).
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import { UI } from '../voice/ui.js?v=75';
import { weatherOf, wear, gift } from './parts.js?v=75';
import { pickPlace, MAP } from '../town/town.js?v=75';
const { J, Place, Art, mk } = F;
const LOCK = '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#8a7560" stroke-width="2.4"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.6" fill="#c9b08c"/><circle cx="12" cy="15.4" r="1.7" fill="#fff"/></svg>';
const STK = '<svg viewBox="0 0 24 24"><rect x="3.5" y="3" width="17" height="18" rx="2.6" fill="#7cb7ea"/><rect x="3.5" y="3" width="4" height="18" rx="1.6" fill="#4c8fce"/><path d="M14 7.2l1.4 2.9 3.2.4-2.3 2.2.6 3.2-2.9-1.6-2.8 1.6.5-3.2-2.3-2.2 3.2-.4z" fill="#ffd84d"/></svg>';
const SHELF = '<svg viewBox="0 0 24 24"><path d="M2.5 20.5h19" stroke="#a9673a" stroke-width="2.6" stroke-linecap="round"/><rect x="4" y="5" width="4.4" height="14" rx="1" fill="#ef6f5a"/><rect x="9" y="7.5" width="4" height="11.5" rx="1" fill="#f5b83d"/><path d="M14.2 7.6l3.7-1 3.2 11.6-3.7 1z" fill="#5fb86a"/></svg>';
export async function home(t, { go }) {
  const st = S.get(), d = S.today(); F.clearUI(); Place.show('door', { weather: weatherOf(d.n) }); Place.wakeToys();
  const more = d.ok.length > 0 && !d.done, s = d.done ? UI.homeDone : more ? UI.homeMore : UI.home;
  const big = mk('button', 'todayb' + (d.done ? ' done' : ''), 590, 296, `<span class="ic">${d.done ? Art.html('prop.box') : F.ICON.play}</span><em>${d.done ? '한 번 더' : '오늘의 놀이'}</em>`); big.dataset.go = d.done ? 'box/' : 'day/';
  const B = [['town/', MAP, '동네 지도', 92], ['box/', Art.html('prop.box'), '놀이 상자', 232], ['stickers/', STK, '스티커 책', 372], ['bookroom/', SHELF, '책방', 1008], ['basket/', Art.html('prop.basket'), '빵 바구니', 1160]].map(([p, ic, n, x]) => { const e = mk('button', 'nook', x, 628, `<span class="ic">${ic}</span><em>${n}</em>`); e.dataset.go = p; return e; });
  if (S.giftDue()) B[4].classList.add('hey');
  const lock = mk('button', 'corner lockb', 0, 0, LOCK); lock.style.cssText = ''; lock.setAttribute('aria-label', '부모 화면(꾹 누르기)'); let h = 0; const off = () => { clearTimeout(h); lock.classList.remove('hold'); }; lock.addEventListener('pointerdown', (e) => { e.stopPropagation(); lock.classList.add('hold'); h = setTimeout(() => go('parent/'), 1300); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((k) => lock.addEventListener(k, off));
  if (st.charms.length) wear(st.charms.at(-1));
  F.guide(s); const tp = F.tapOf([big, ...B], t); F.expect(big);
  (async () => { F.say(s); await J.place(822, 640, t); await J.show('wave', .16, 0, t); await J.wait(1.2, t); J.setSprite('sit0', .18); J.calm(); for (;;) { await J.wait(9, t); await J.show(['wink', 'laugh', 'wave'][Math.floor(Math.random() * 3)], .14, 0, t); await J.wait(1.2, t); J.setSprite('sit0', .18); } })().catch(() => {});
  const e = await tp; e.classList.add('pressed'); await J.wait(.15, t); if (e === B[4] && S.giftDue()) { await gift(t, pickPlace); return go(''); } go(e.dataset.go);
}
// ── 처음 한 번: 부모에게 묻는 세 가지(80번 6-1)와 저장 동의
const Q = [['N', '수', [['아직 세지 않아요', 'N1'], ['다섯까지 세요', 'N4'], ['열까지 세요', 'N7']]], ['H', '한글', [['글자를 아직 몰라요', 'H1'], ['몇 글자 알아요', 'H3'], ['받침 없는 글자를 읽어요', 'H7']]], ['E', '영어', [['처음이에요', ''], ['낱말을 조금 알아요', 'skip']]]];
export async function setup(t, { go }) {
  F.clearUI(); Place.show('door', { weather: 'sunny' }); Place.sleepToys(); J.dog.x = -300; const a = { N: '', H: '', E: null }; let name = '';
  const e = mk('div', 'pline ask', 640, 372, `<h3>엄마 아빠께 — 처음 한 번만 여쭤봐요</h3><p class="sub">아이가 지금 어디쯤인지 골라 주세요. 언제든 바꿀 수 있어요.</p>${Q.map(([k, n, L]) => `<div class="qr" data-q="${k}"><b>${n}</b>${L.map(([w, v]) => `<button type="button" data-v="${v}">${w}</button>`).join('')}</div>`).join('')}<button type="button" class="okb in" disabled>다음</button>`), ok = e.querySelector('.okb');
  F.guide(''); await new Promise((res) => { e.querySelectorAll('.qr').forEach((r) => r.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; a[r.dataset.q] = b.dataset.v; r.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); ok.disabled = !(a.N && a.H && a.E !== null); })); ok.addEventListener('click', res, { once: true }); }); F.chk(t);
  e.innerHTML = '<h3>아이 이름과 놀이 기록</h3><p class="sub">이름은 「내 이름 만나기」 놀이에만 쓰고 밖으로 보내지 않아요. 적지 않아도 됩니다.</p><label class="nm">아이 이름 <input type="text" maxlength="5" placeholder="예: 지우" autocomplete="off"></label><p class="sub big">이 기기에 놀이 기록을 남길까요? 남기지 않으면 창을 닫을 때 지워져요.</p><div class="qr two"><button type="button" class="okb in" data-c="1">남길게요</button><button type="button" class="okb in soft" data-c="0">남기지 않을게요</button></div>';
  const c = await new Promise((res) => e.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => res(b.dataset.c === '1'), { once: true }))); F.chk(t); name = e.querySelector('input').value.replace(/[^가-힣]/g, '').slice(0, 5); S.begin({ N: a.N, H: a.H, skip: a.E === 'skip', name, consent: c }); e.remove(); go('day/');
}
