// 끌기의 약속(50번 문서 1-3). 끄는 부품(담으며 세기 · 수만큼 담기 · 갈라 담기 …)이 함께 쓴다.
// - 손가락이 닿으면 조금 커지고 손가락 위쪽에 붙어 따라온다. 놓을 자리는 끄는 동안 밝아진다.
// - 자리의 반 넘게 겹친 채 놓으면 들어간다. 자리가 아닌 곳에 놓으면 제자리로 통통 돌아온다 — 헛누름이 아니다(손이 미끄러진 것).
// - 틀린 자리는 부품이 정한다(accept 가 'wrong' 을 돌려주면 튕겨 돌아오고 헛누름).
// - 끌기를 못 하는 아이: 끌 것을 한 번 누르면 들린 채로 있고, 놓을 자리를 누르면 날아가 들어간다. 두 방식이 늘 함께 된다.
// - 도움 3단계 · 보기: carry() 가 손 그림과 함께 집어 옮긴다.
// 자리는 모두 field 의 % 로 잡는다(field 는 position:absolute 인 상자).

export function dragger(ctx, { field, accept, onDrop, onPick = () => {}, canPick = (el) => !el.classList.contains('kl-in'), back = null }) {
  const { T } = ctx; let held = null, drag = null, enabled = true;
  const zones = new Set();
  const fr = () => field.getBoundingClientRect();
  const pctOf = (x, y) => { const r = fr(); return [((x - r.left) / r.width) * 100, ((y - r.top) / r.height) * 100]; };
  const setPos = (el, l, t) => { el.style.left = l + '%'; el.style.top = t + '%'; };
  const home = (el) => { el.classList.remove('kl-lift', 'kl-held', 'kl-dragging'); if (back && back(el)) return; setPos(el, +el.dataset.hl, +el.dataset.ht); };      // back: 부품이 돌아갈 자리를 따로 정할 때(바구니 속 것은 바구니로)
  const overlap = (a, b) => { const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)), y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)); return (x * y) / Math.max(1, a.width * a.height); };
  const zoneAt = (el) => { const a = el.getBoundingClientRect(); let best = null, bo = 0; for (const z of zones) { const o = overlap(a, z.getBoundingClientRect()); if (o > bo) { bo = o; best = z; } } return bo >= 0.5 ? best : null; };
  const lit = (on) => zones.forEach((z) => z.classList.toggle('kl-on', !!on && !z.classList.contains('kl-closed')));
  function unhold() { if (held) { held.classList.remove('kl-held'); held = null; lit(false); } }
  async function settleInto(el, z, by) {
    const v = accept(el, z);
    if (v === 'wrong') { el.classList.remove('kl-dragging', 'kl-lift', 'kl-held'); el.classList.add('kl-bounce'); setTimeout(() => el.classList.remove('kl-bounce'), 500); home(el); if (by === 'child') ctx.slip('other'); return false; }
    if (v !== 'in') { home(el); return false; }
    el.classList.remove('kl-dragging', 'kl-lift', 'kl-held'); if (by === 'child') ctx.progress(); await onDrop(el, z, by); return true;
  }
  // 손 그림이 집어 옮긴다(도움 3단계 · 보기). 아이가 할 때와 같은 빠르기
  async function carry(el, z, by = 'help') {
    if (!el || !z) return; unhold();
    el.classList.add('kl-lift'); ctx.hand.point(z); await ctx.sleep(80);
    const r = z.getBoundingClientRect(), [l, t] = pctOf(r.left + r.width / 2, r.top + r.height * 0.3);
    el.classList.add('kl-carry'); setPos(el, l - el.offsetWidth / fr().width * 50, t - el.offsetHeight / fr().height * 50);
    await ctx.sleep(T.handMove); el.classList.remove('kl-carry'); ctx.hand.hide();
    return settleInto(el, z, by);
  }
  const onDown = (e) => {
    if (!enabled) return; const el = e.target.closest('.kl-drag-it'); let z = e.target.closest('.kl-zone');
    // 들고 있는 채로 바구니 속에 쌓인 것 위를 눌러도 바구니를 누른 것으로 친다(쌓인 것이 바구니를 가려 담기지 않던 것)
    const piled = !!(held && el && el !== held && el.classList.contains('kl-in'));
    if (!z && piled) z = [...zones].find((zz) => { const r = zz.getBoundingClientRect(); return !zz.classList.contains('kl-closed') && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom && accept(held, zz) === 'in'; }) || null;
    if (z && field.contains(z) && held && (!el || piled)) { e.preventDefault(); const h = held; unhold(); carry(h, z, 'child'); return; }      // 들고 있는 것을 자리로
    if (!el || !field.contains(el) || el.classList.contains('kl-carry') || !canPick(el)) return;      // 날아가는 중인 것은 집지 않는다
    e.preventDefault(); ctx.progress(); try { el.setPointerCapture(e.pointerId); } catch (_) { /* 없음 */ }
    const r = el.getBoundingClientRect(); drag = { el, id: e.pointerId, x0: e.clientX, y0: e.clientY, moved: false, dx: r.width / 2, dy: r.height * 0.86 };
    el.classList.add('kl-lift'); onPick(el);
  };
  const onMove = (e) => {
    if (!drag || e.pointerId !== drag.id) return; const d = Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0);
    if (!drag.moved && d < 10) return;
    if (!drag.moved) { drag.moved = true; unhold(); drag.el.classList.add('kl-dragging'); lit(true); }
    const [l, t] = pctOf(e.clientX - drag.dx, e.clientY - drag.dy); setPos(drag.el, l, t);      // 손가락 위쪽에 붙어 따라온다
  };
  const onUp = (e) => {
    if (!drag || e.pointerId !== drag.id) return; const { el, moved } = drag; drag = null; lit(false);
    if (!moved) { el.classList.remove('kl-lift'); if (held === el) { unhold(); return; } unhold(); held = el; el.classList.add('kl-held'); lit(true); return; }      // 눌러서 들기
    const z = zoneAt(el); if (!z) { home(el); return; }      // 자리가 아닌 곳: 제자리로(헛누름 아님)
    settleInto(el, z, 'child');
  };
  field.addEventListener('pointerdown', onDown); field.addEventListener('pointermove', onMove); field.addEventListener('pointerup', onUp); field.addEventListener('pointercancel', onUp);
  return {
    item(el, l, t) { el.classList.add('kl-drag-it'); el.dataset.hl = l; el.dataset.ht = t; setPos(el, l, t); return el; },
    zone(z) { z.classList.add('kl-zone'); zones.add(z); return z; },
    carry, home, unhold, setPos,
    set enabled(v) { enabled = !!v; if (!v) { unhold(); drag = null; lit(false); } },
    destroy() { field.removeEventListener('pointerdown', onDown); field.removeEventListener('pointermove', onMove); field.removeEventListener('pointerup', onUp); field.removeEventListener('pointercancel', onUp); },
  };
}

// 물건 하나(끌 것): 그림 한 장
export function thingBtn(ctx, material, i) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'kl-item kl-dragi'; b.dataset.i = i; b.setAttribute('aria-label', '옮길 물건');
  const im = new Image(); im.src = ctx.art(material); im.alt = ''; im.draggable = false; b.append(im); b.style.animationDelay = (i * ctx.T.appear) + 'ms'; return b;
}
// 문제용 바구니: 들어간 물건이 쌓이는 자리(바구니 입 위)
export function binBox(label = '바구니') {
  const z = document.createElement('div'); z.className = 'kl-bin'; z.setAttribute('role', 'button'); z.setAttribute('aria-label', label); z.tabIndex = 0;
  const pile = document.createElement('div'); pile.className = 'kl-pile'; z.append(pile); return z;
}
// 바구니 안 자리(무대 % 가 아니라 바구니 상자의 %): 입 위에 겹쳐 쌓인다
export const PILE = [[20, 44], [50, 46], [80, 44], [35, 28], [65, 28], [20, 12], [50, 12], [80, 12], [50, -4]];      // 바구니 입 안쪽부터      // 셀 수 있게 겹치지 않는 자리(아래 줄이 앞)
export const pileZ = (k) => 30 - [0, 0, 0, 5, 5, 10, 10, 10, 15][k % 9] + (k % 3);
// 바구니 상자 안 자리 → field %
export function pileAt(field, bin, el, k) {
  const [px, py] = PILE[k % PILE.length], r = bin.getBoundingClientRect(), f = field.getBoundingClientRect();
  const l = ((r.left - f.left) + (px / 100) * r.width) / f.width * 100, t = ((r.top - f.top) + (py / 100) * r.height) / f.height * 100;
  return [l - el.offsetWidth / f.width * 50, t - el.offsetHeight / f.height * 50];
}
// 끌 것이 놓이는 왼쪽 자리(field %): 한 줄 또는 흩어짐
export function leftSpots(n, layout, spots, area) {
  const [x0, x1, y0, y1] = area;
  if (layout === 'scatter' && spots) return spots.map(([u, v]) => [x0 + u * (x1 - x0), y0 + v * (y1 - y0)]);
  const rows = n <= 3 ? 1 : n <= 6 ? 2 : 3, per = Math.ceil(n / rows), out = [];      // 한 줄에 셋까지(손가락 크기의 물건이 겹치지 않게)
  for (let i = 0; i < n; i++) { const r = Math.floor(i / per), c = i % per, cnt = Math.min(per, n - r * per); out.push([x0 + ((c + 0.5) / cnt) * (x1 - x0), rows === 1 ? (y0 + y1) / 2 : y0 + ((r + 0.5) / rows) * (y1 - y0)]); }
  return out;
}
