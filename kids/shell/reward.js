// 성취 규칙(화면 없는 순수 함수). 진행기의 result 만 보고 정한다. 검사 스크립트(scripts/smoke_kids_reward.mjs)가 그대로 불러 돌린다.
//   stars · settle · open · flower · growth · puzzleBoard · todaySubject · dayKey
// 모두 쌓이기만 하고 줄지 않는다: 별은 줄지 않고, 꽃은 시들지 않고, 조각 · 카드는 한 번만 들어온다.

const pad = (n) => String(n).padStart(2, '0');
export const DAY_SHIFT_HOURS = 4;      // 새벽 4시에 날이 바뀐다(밤늦게 한 것이 다음 날로 넘어가지 않게)
export function dayKey(d = new Date()) { const t = new Date(d.getTime() - DAY_SHIFT_HOURS * 3600e3); return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`; }
export function addDays(key, n) { const [y, m, d] = key.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, d + n)); return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`; }
export const daysBetween = (a, b) => Math.round((Date.UTC(...b.split('-').map((x, i) => (i === 1 ? x - 1 : +x))) - Date.UTC(...a.split('-').map((x, i) => (i === 1 ? x - 1 : +x)))) / 864e5);

export function blank() { return { v: 1, buddy: null, lessons: {}, stages: {}, garden: [], streak: { days: 0, last: null }, cards: [], seen: {}, settings: {}, visits: { last: null } }; }
const clone = (x) => JSON.parse(JSON.stringify(x));
const lessonOf = (st, id) => ({ stars: 0, tries: 0, side: false, first: null, last: null, sprout: false, done: false, forced: false, carded: false, ...(st.lessons[id] || {}) });

// ── 별: 혼자 하기 셋이 다 깨끗 ★★★ · 둘(통과) ★★ · 옆 판을 거쳐 통과 ★ · 옆 판도 못 함 0. 판정이 없는 차시는 끝까지 하면 ★★
export function stars(result, viaSide = false) {
  if (!result) return 0;
  if (result.judged === false) return 2;
  if (!result.passed) return 0;
  if (viaSide) return 1;
  const clean = (result.steps || []).filter((s) => s.help === 0 && !s.slips).length;
  return clean >= (result.steps || []).length ? 3 : 2;
}

// ── 퍼즐 판: 차시 수 이상인 가장 작은 판. 조각이 맞춰지는 차례 = 가장자리부터 안쪽으로, 주인공이 있는 조각이 마지막
const BOARDS = [[2, 2], [3, 2], [4, 2], [3, 3], [5, 2], [4, 3], [5, 3], [4, 4], [5, 4], [6, 4], [6, 5]];
export function puzzleBoard(n, hero = null) {
  const fixed = { 10: [5, 2], 12: [4, 3], 13: [5, 3], 15: [5, 3], 16: [4, 4], 30: [6, 5] }[n];
  const [cols, rows] = fixed || BOARDS.find(([c, r]) => c * r >= n) || [6, 5];
  const H = hero || [Math.floor(cols / 2), Math.floor(rows / 2)], cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ i: r * cols + c, ring: Math.min(c, r, cols - 1 - c, rows - 1 - r), far: Math.hypot(c - H[0], r - H[1]), hero: c === H[0] && r === H[1] });
  cells.sort((a, b) => (a.hero - b.hero) || (a.ring - b.ring) || (b.far - a.far) || (a.i - b.i));
  return { cols, rows, cells: cols * rows, order: cells.map((x) => x.i) };
}

// ── 꽃: 그날 첫 차시를 끝까지 마치면 하나(통과와 상관없다). 이어 온 날이 3 · 10 · 17 …이면 나비 꽃, 7의 배수면 무지개 꽃
export function flower(state, today) {
  if (state.garden.some((g) => g.day === today)) return { bloom: false, days: state.streak.days };
  const last = state.streak.last, days = last && addDays(last, 1) === today ? state.streak.days + 1 : last === today ? state.streak.days : 1;
  const kind = days % 7 === 0 ? 'rainbow' : days % 7 === 3 ? 'butterfly' : 'plain';
  return { bloom: true, kind, shape: state.garden.length % 5, days };
}
// ── 단짝: 첫 차시를 끝까지 마치면 아기, 어느 과목이든 첫 고비 판을 넘으면 자란 모습
export function growth(state) {
  if (Object.values(state.stages || {}).some((s) => s && s.cleared)) return 'grown';
  if (Object.values(state.lessons || {}).some((l) => l && l.done)) return 'baby';
  return 'egg';
}

// ── 고비 판(40번 9-5): 옆 판이 없다. 못 하면 「내일 또 하자」(조각은 이미 다 모았으므로 주지 않는다) · 세 번째에는 통과로 친다.
//   통과하면 별 → 퍼즐의 남은 조각이 모두 맞고 그림이 살아난다 → 단계 증서 → (첫 고비) 자란 모습 · (그 뒤) 꾸밈 고르기
export function settleBoss(state0, lesson, result, today, o = {}) {
  const st = clone(state0), id = lesson.id, L = lessonOf(st, id), show = [], before = growth(st);
  const sid = o.stage ? o.stage.id : `${lesson.subject}-${lesson.stage}`, S = st.stages[sid] || { pieces: 0, cleared: null };
  const passed = !!(result && (result.passed || result.judged === false)), already = !!S.cleared;
  L.done = true; L.last = today; if (!L.first) L.first = today;
  if (!passed && !already) L.tries += 1;
  const forced = !passed && !already && L.tries >= 3;      // 세 번째에는 통과로 친다
  if (passed || forced || already) {
    const n = passed ? stars(result) : 1; L.stars = Math.max(L.stars, n); L.forced = L.forced || forced; L.sprout = false; L.failDay = null;
    show.push({ t: 'stars', n });
    if (!already) {
      const cells = o.cells || puzzleBoard((o.stage && (o.stage.cells || o.stage.lessons.length)) || 10).cells;
      S.pieces = cells; S.cleared = today; st.stages[sid] = S;
      show.push({ t: 'alive' }, { t: 'cert', stage: sid });
    }
  } else { L.failDay = today; show.push({ t: 'tomorrow' }); }
  if ((passed || forced) && !L.carded) { const ids = (lesson.cards || []).map((c) => c.id).filter((cid) => !st.cards.includes(cid)); st.cards.push(...ids); L.carded = true; if (ids.length) show.push({ t: 'cards', ids }); }
  st.lessons[id] = L; st.recent = id;
  const f = flower(st, today);
  if (f.bloom) { st.garden.push({ day: today, subject: lesson.subject, kind: f.kind, shape: f.shape }); st.streak = { days: f.days, last: today }; show.push({ t: 'flower', kind: f.kind, shape: f.shape, subject: lesson.subject }); }
  const after = growth(st);
  if (after !== before) show.push({ t: after === 'baby' ? 'hatch' : 'grow' });
  else if (before === 'grown' && !already && (passed || forced)) { st.wearPicks = (st.wearPicks || 0) + 1; show.push({ t: 'wear' }); }      // 둘째 고비부터: 꾸밈 셋 가운데 하나
  return { state: st, next: 'end', show };
}
// 증서: 넘은 고비 판마다 한 장(부모 기록 · 아이 화면). stage 자료의 can_do 한 줄 · 날짜
export function certs(state, stages) { return stages.filter((s) => state.stages[s.id] && state.stages[s.id].cleared).map((s) => ({ stage: s.id, subject: s.subject, name: s.name, can_do: s.can_do, day: state.stages[s.id].cleared })).sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0)); }

// ── 열린 차시와 오늘 차시(한 단계의 차시 목록 안에서). 앞 차시를 통과했거나, 세 번 못 해 열어 준 차시 다음이 열린다. 아이는 갇히지 않는다
export function open(state, ids) {
  const out = []; for (let i = 0; i < ids.length; i++) { if (i === 0) { out.push(ids[i]); continue; } const p = lessonOf(state, ids[i - 1]); if (p.stars > 0 || p.forced) out.push(ids[i]); else break; }
  const today = out.find((id) => { const L = lessonOf(state, id); return !(L.stars > 0) && !L.forced; }) || null;
  return { open: out, today };
}
// 오늘 할 섬: 그날 아직 안 한 과목 가운데 가장 오래 안 한 과목. 처음 온 날은 수 섬. 다 했으면 null
export function todaySubject(state, today, subjects = ['math', 'korean']) {
  const last = {}; for (const s of subjects) last[s] = null;
  for (const [id, L] of Object.entries(state.lessons || {})) { const s = id[0] === 'M' ? 'math' : id[0] === 'K' ? 'korean' : 'english'; if (s in last && L.last && (!last[s] || L.last > last[s])) last[s] = L.last; }
  const left = subjects.filter((s) => last[s] !== today); if (!left.length) return null;
  return left.sort((a, b) => (last[a] || '') < (last[b] || '') ? -1 : (last[a] || '') > (last[b] || '') ? 1 : subjects.indexOf(a) - subjects.indexOf(b))[0];
}

// ── 끝: 진행기가 result 를 주면 한 번에 정한다. 화면은 돌려준 show 를 차례대로 틀기만 한다
//   o: { side: 옆 판의 결과인가, stage: { id, lessons, hero }, cells }
//   돌려준다 { state, next: 'side' | 'end', show: [ {t:'side'} | {t:'stars',n} | {t:'sprout'} | {t:'piece'} | {t:'cards',ids} | {t:'flower',kind,shape} | {t:'hatch'}
//                                                | {t:'tomorrow'} | {t:'alive'} | {t:'cert',stage} | {t:'grow'} | {t:'wear'} ] }
export const isBoss = (lesson, o = {}) => !!(lesson.mix || (o.stage && o.stage.boss === lesson.id));
export function settle(state0, lesson, result, today, o = {}) {
  if (isBoss(lesson, o) && !o.side) return settleBoss(state0, lesson, result, today, o);
  const st = clone(state0), id = lesson.id, side = !!o.side;
  if (!side && result && result.judged !== false && !result.passed) return { state: st, next: 'side', show: [{ t: 'side' }] };      // 벌 없이 바로 옆 판
  const before = growth(st), L = lessonOf(st, id), passed = !!(result && (result.passed || result.judged === false)), n = stars(result, side), show = [];
  const firstDone = !L.done;
  L.done = true; L.last = today; if (!L.first) L.first = today;
  if (passed) { L.stars = Math.max(L.stars, n); L.sprout = false; if (side) L.side = true; show.push({ t: 'stars', n }); }
  else { L.tries += 1; L.sprout = !(L.stars > 0); if (L.tries >= 3) L.forced = true; show.push({ t: 'sprout' }); }
  // 조각: 그 차시를 처음 마쳤을 때만(옆 판도 못 했어도 준다 — 빈손으로 보내지 않는다)
  const sid = o.stage ? o.stage.id : `${lesson.subject}-${lesson.stage}`;
  if (firstDone) { const cells = o.cells || puzzleBoard((o.stage && (o.stage.cells || o.stage.lessons.length)) || 10).cells, S = st.stages[sid] || { pieces: 0, cleared: null }; S.pieces = Math.min(cells, (S.pieces || 0) + 1); st.stages[sid] = S; show.push({ t: 'piece' }); }
  // 카드: 처음 통과했을 때만. 같은 id 는 한 번만
  if (passed && !L.carded) { const ids = (lesson.cards || []).map((c) => c.id).filter((cid) => !st.cards.includes(cid)); st.cards.push(...ids); L.carded = true; if (ids.length) show.push({ t: 'cards', ids }); }
  st.lessons[id] = L; st.recent = id;
  // 꽃: 그날 첫 차시를 끝까지 마치면 하나
  const f = flower(st, today);
  if (f.bloom) { st.garden.push({ day: today, subject: lesson.subject, kind: f.kind, shape: f.shape }); st.streak = { days: f.days, last: today }; show.push({ t: 'flower', kind: f.kind, shape: f.shape, subject: lesson.subject }); }
  const after = growth(st); if (after !== before) show.push({ t: after === 'baby' ? 'hatch' : 'grow' });
  return { state: st, next: 'end', show };
}
