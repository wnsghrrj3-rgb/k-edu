// 순서 띠 · 할 일 카드 · 먼저 까는 그림을 장면에서 찍는다(shot.mjs 의 코드로 돈다. 노선 색마다 한 번씩: ?color=…). window.__hold 면 자리 없는 날의 그림(hold)만 찍는다.
const f = S.flow, F = f.state, sc = S.scene, view = document.getElementById('view'), color = new URLSearchParams(location.search).get('color') || 'green', files = {}, got = {};
const crop = (w, h, q = 0.86) => { sc.render(); const c = document.createElement('canvas'); c.width = w; c.height = h; const sw = view.width, sh = view.height, a = w / h; let cw = sw, ch = sw / a; if (ch > sh) { ch = sh; cw = sh * a; } c.getContext('2d').drawImage(view, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, w, h); return c.toDataURL('image/jpeg', q); };
const put = (id, w = 480, h = 360) => { if (got[id]) return; got[id] = 1; files[`${color}_${id}.jpg`] = crop(w, h); };
const step = (sec) => { for (let t = 0; t < sec; t += 1 / 30) S.run(1 / 30, 1 / 30, false); };
if (!window.__hold) { step(0.6); files[`${color}_poster.jpg`] = crop(1600, 900, 0.82); }
let n = 0, waitT = 0;
while (!F.done && F.t < 500) { step(0.2); const t = f.target();
  if (window.__hold) { if (F.id === 'ride' && sc.train.v > 3) { put('hold'); break; } }
  else {
    if (F.id === 'wait' && F.where === 'plat' && !sc.kid.path) { waitT += 0.2; if (waitT > 2.5) put('wait'); }
    if (F.id === 'board' && f.ready()) { put('board'); put('goal', 640, 360); if (color === 'green' && !got.piece) { got.piece = 1; files['_piece.jpg'] = crop(1200, 675); files['_cardpic.jpg'] = crop(800, 600); } }      // 장면 목록의 그림 · 일과표 카드의 그림(초록일 때만)
    if (F.id === 'ride' && sc.train.v > 3) { put('ride'); if (!got.poster_in) { got.poster_in = 1; files[`${color}_poster_in.jpg`] = crop(1600, 900, 0.82); } }
    if (F.id === 'off' && t === 'door' && f.ready() && F.holding) put('off');
    if (t && f.ready()) { step(0.7); if (t === 'card_in') put('card'); if (t.startsWith('board_')) put('dir'); if (t === 'seat') put('seat'); if (t === 'card_out') put('exit'); }
  }
  if (t && f.ready()) f.tap([], true);
  if (++n % 40 === 0) await S.rest(); }
return JSON.stringify({ color, got: Object.keys(got).join(' '), files });
