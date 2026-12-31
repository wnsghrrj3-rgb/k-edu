// 어른용 차례 — 단계 여섯 × 영역 여섯(설계 96번 4절). 배우는 것과 설계한 칸 수는 areas/map.json(핸드오프 지도에서 옮긴 것), 만들어진 칸 수와 열림은 영역의 명함에서.
// 무대(16:9) 밖의 온 화면을 쓴다: 가로에서는 표 한 장과 옆의 「자세히」, 세로에서는 영역이 접히는 목록. 화면이 바뀌면 app.js 가 치운다(.amap)
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import { AREA_COLORS, area, doorOf, registry } from '../areas/api.js?v=75';
import { MAP, openStage } from '../areas/registry.js?v=75';
import { PAW, STEP } from '../day/road.js?v=75';
import { UI } from '../voice/ui.js?v=75';
const num = (n) => n.toLocaleString('ko-KR'), top = (w) => { const L = []; let d = 0, s = ''; for (const c of w) { if (c === '(') d++; if (c === ')') d--; if (c === '·' && !d) { L.push(s.trim()); s = ''; } else s += c; } return [...L, s.trim()]; };
// 첫 구절은 방 길의 한 줄과 똑같이 붙여 둔다(「낱말을 그림 · 소리 · 글자로 함께 만나기」)
const list = ({ learn, first }) => { const n = top(first).length; return [first, ...top(learn).slice(n)]; };
// 꾹 누르기(1.3초): 부모 화면으로 가는 자물쇠와 같다
export function hold(b, fn) { let h = 0; const off = () => { clearTimeout(h); b.classList.remove('hold'); }; b.addEventListener('pointerdown', () => { b.classList.add('hold'); h = setTimeout(() => { off(); fn(); }, 1300); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((k) => b.addEventListener(k, off)); b.addEventListener('contextmenu', (e) => e.preventDefault()); }
export async function map(t, { go }) {
  F.clearUI(); F.Place.sleepToys(); F.J.dog.x = -300; const reg = await registry(); F.chk(t); document.querySelectorAll('.amap').forEach((e) => e.remove());
  const A = reg.map((r, i) => ({ ...r, tag: UI.rooms[i], color: AREA_COLORS[r.id], m: r.manifest })), ready = (a, n) => !!(a.m && a.m.stages[n] && a.m.stages[n].ready), cells = (a, n) => (ready(a, n) ? a.m.stages[n].cells || 0 : 0), plan = (a, n) => MAP.quantity.play[a.id][n - 1];
  const now = (a) => openStage(a.m, area.stage(a.id)), sum = (f) => A.reduce((s, a) => s + MAP.stages.reduce((q, x) => q + f(a, x.n), 0), 0), built = sum(cells), all = sum(plan);
  const w = document.createElement('div'); w.className = 'amap'; document.body.append(w); let pick = null, note = ''; const tall = matchMedia('(max-aspect-ratio: 1/1)');
  const cell = (a, s) => { const on = ready(a, s.n), me = now(a) === s.n, sel = pick && pick.a === a && pick.n === s.n; return `<button type="button" class="cell${on ? ' on' : ' plan'}${me ? ' me' : ''}${sel ? ' sel' : ''}" data-id="${a.id}" data-n="${s.n}" style="--ac:${a.color}" aria-label="${a.tag} ${s.name} 단계, ${on ? '열림' : '설계만 있음'}${me ? ', 이 아이가 있는 단계' : ''}">${tall.matches ? `<i class="sn">${STEP[s.n - 1]}<b>${s.name}</b><small>${s.age}</small></i>` : ''}<span class="lt">${MAP.content[a.id][s.n - 1].first}</span><span class="ct">${on ? num(cells(a, s.n)) + '칸' : '설계 ' + plan(a, s.n) + '칸'}</span>${me ? PAW : ''}</button>`; };
  const detail = () => { if (!pick) return `<div class="det empty"><p>칸을 누르면 여기에 자세히 나와요.</p><ul class="key"><li><i class="k on"></i>만들어져 열린 단계</li><li><i class="k plan"></i>설계만 있는 단계</li><li>${PAW}이 아이가 지금 노는 단계</li></ul></div>`;
    const { a, n } = pick, s = MAP.stages[n - 1], c = MAP.content[a.id][n - 1], on = ready(a, n), me = now(a) === n, mine = area.stage(a.id);
    return `<div class="det" style="--ac:${a.color}"><h2><span class="tagb">${a.tag}</span> ${n}단계 ${s.name}</h2><p class="age">${s.age}</p>${note ? `<p class="note">${note}</p>` : ''}<h3>배우는 것</h3><ul>${list(c).map((x) => `<li>${x}</li>`).join('')}</ul><h3>이만큼 하면 다음 단계로</h3><p>${c.goal}</p><p class="did">${on ? `이 아이가 한 칸 <b>${S.areaCount(a.id, n)}</b> / ${num(cells(a, n))}` : `아직 만드는 중이에요. 설계는 ${plan(a, n)}칸이에요.`}</p>${me && mine !== n ? `<p class="did">나이로는 「${MAP.stages[mine - 1].name}」이지만, 그 단계를 만들 때까지 여기에서 놀아요.</p>` : ''}${on ? `<button type="button" class="abtn look" data-look>이 단계 구경하기</button>${me ? '<p class="here">지금 여기에서 놀고 있어요.</p>' : '<button type="button" class="abtn begin" data-begin><span>여기서 시작하게 하기<small>꾹 누르기</small></span></button>'}` : ''}</div>`; };
  const draw = () => {
    const head = `<header><h1>케이키즈 차례</h1><p>만들어진 놀이 <b>${num(built)}</b>칸 / 설계 <b>${num(all)}</b>칸</p><button type="button" class="abtn home" data-home>집 지도로</button></header>`, y = w.scrollTop, open = new Set([...w.querySelectorAll('details[open]')].map((e) => e.dataset.id)); if (pick) open.add(pick.a.id);
    w.innerHTML = tall.matches ? `${head}<div class="list">${A.map((a) => `<details data-id="${a.id}" style="--ac:${a.color}"${open.has(a.id) ? ' open' : ''}><summary><span class="tagb">${a.tag}</span><span class="sm">${num(MAP.stages.reduce((q, s) => q + cells(a, s.n), 0))}칸 · 지금 ${now(a) ? MAP.stages[now(a) - 1].name : '준비 중'}</span></summary>${MAP.stages.map((s) => cell(a, s) + (pick && pick.a === a && pick.n === s.n ? detail() : '')).join('')}</details>`).join('')}</div>`
      : `${head}<div class="two"><div class="tbl"><span></span>${MAP.stages.map((s) => `<div class="sh">${STEP[s.n - 1]}<b>${s.name}</b><small>${s.age.replace(/\(.*\)/, '')}</small></div>`).join('')}${A.map((a) => `<div class="ah" style="--ac:${a.color}">${a.tag}</div>${MAP.stages.map((s) => cell(a, s)).join('')}`).join('')}</div><aside>${detail()}</aside></div>`; w.scrollTop = y;
    const b = w.querySelector('[data-begin]'); if (b) hold(b, () => { const { a, n } = pick; S.setAreaStage(a.id, n); note = `이제 ${a.tag} 방은 「${MAP.stages[n - 1].name}」부터 놀아요.`; draw(); });
  };
  draw(); const flip = () => draw(); tall.addEventListener('change', flip);
  w.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || 'begin' in b.dataset) return; if ('home' in b.dataset) { tall.removeEventListener('change', flip); return go(''); } if ('look' in b.dataset) { const { a, n } = pick; location.href = doorOf(a.id) + '?stage=' + n + location.search.split(/[?&]/).filter((x) => /^(speed|nogl|day)\b/.test(x)).map((x) => '&' + x).join(''); return; }
    const a = A.find((x) => x.id === b.dataset.id), n = +b.dataset.n; pick = tall.matches && pick && pick.a === a && pick.n === n ? null : { a, n }; note = ''; draw(); });
}
