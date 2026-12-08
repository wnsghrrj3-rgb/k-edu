/* 큰 판 셋(한 집안 백 년 · 독립군의 1920년 · 남한산성)에서 만난 사람 · 물건 · 곳을 도감에 남긴다(2026-12-08, 설계 ①-7).
   저장은 /kedu_scope.js 를 따른다(계정별, 동의 없으면 기기에도 안 남음) — 못 남겨도 판은 그대로 간다.
   meet('farm', 'geojunggi', { name: '거중기', kind: 'thing', line: '도르래로 무거운 돌을 들어 올린다', fact: true })
   kind: 'person' 사람 · 'thing' 물건 · 'place' 곳.  fact: true = 교과서에 나오는 것, false = 꾸민 것. */
export const BIG_KEY = 'kworld_big_dogam';
export const BIG_BOARDS = { farm: '조선 후기 · 한 집안 백 년', 1920: '일제 강점기 · 독립군의 1920년', namhan: '병자호란 · 남한산성', cheongsan: '일제 강점기 · 청산리 엿새' };
const read = () => { try { return JSON.parse(localStorage.getItem(BIG_KEY) || '{}') || {}; } catch (e) { return {}; } };
export function meet(board, id, o = {}) {
  try { const all = read(), b = all[board] || (all[board] = {}); const was = b[id]; b[id] = { name: o.name || (was && was.name) || id, kind: o.kind || (was && was.kind) || 'thing', line: o.line || (was && was.line) || '', fact: o.fact != null ? !!o.fact : !!(was && was.fact), n: ((was && was.n) || 0) + 1, at: (was && was.at) || new Date().toISOString() }; localStorage.setItem(BIG_KEY, JSON.stringify(all)); return !was; } catch (e) { return false; }
}
export function met(board) { return read()[board] || {}; }
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ICON = { person: '🧑', thing: '🧺', place: '📍' }, KIND = { person: '만난 사람', thing: '본 물건', place: '가 본 곳' };
export const BIG_CSS = `.bigd{margin:18px 0 6px;padding:14px 16px;border:1px solid rgba(154,106,28,.28);border-radius:14px;background:rgba(154,106,28,.05)}.bigd h3{margin:0 0 4px;font-size:17px}.bigd .sub{margin:0 0 10px;font-size:12.5px;color:#7a6a4c}.bigd h4{margin:12px 0 6px;font-size:14px;color:#6a4a12}.bigd .k{font-size:11.5px;font-weight:700;color:#9a6a1c;margin:8px 0 4px}.bigd ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px}.bigd li{border-radius:10px;padding:7px 9px;background:#fff;border:1px solid rgba(154,106,28,.18);font-size:13px;line-height:1.45}.bigd li b{font-size:13.5px}.bigd li small{display:block;color:#6a5a3c;font-size:12px}.bigd li .f{font-size:10.5px;border-radius:6px;padding:1px 5px;margin-left:5px;background:rgba(60,120,60,.12);color:#2f6a34}.bigd li .m{background:rgba(120,90,40,.12);color:#7a5a20}`;
export function bigDogamHtml() {
  const all = read(); let out = '';
  for (const b of Object.keys(BIG_BOARDS)) { const e = all[b]; if (!e || !Object.keys(e).length) continue; let part = '';
    for (const k of ['person', 'thing', 'place']) { const rows = Object.values(e).filter((r) => r.kind === k); if (!rows.length) continue; part += `<div class="k">${ICON[k]} ${KIND[k]} ${rows.length}</div><ul>` + rows.map((r) => `<li><b>${esc(r.name)}</b><span class="f${r.fact ? '' : ' m'}">${r.fact ? '교과서' : '꾸민 것'}</span>${r.line ? `<small>${esc(r.line)}</small>` : ''}</li>`).join('') + '</ul>'; }
    out += `<h4>${esc(BIG_BOARDS[b])}</h4>` + part; }
  return out ? `<div class="bigd"><h3>🗺 큰 판에서 만난 사람 · 물건 · 곳</h3><p class="sub">큰 판을 하다가 만나면 여기에 남는다. 「교과서」는 교과서에 나오는 것, 「꾸민 것」은 이야기를 위해 지어낸 것.</p>${out}</div>` : '';
}
