// 문제 내는 규칙 · 계단 검사 · 조작의 판정. 화면이 없는 순수 함수만 둔다(차림 kids · special 이 같은 답을 낸다).
// 차림이 바꾸는 것은 PLAN 의 문제 수와 재료 그림의 이름뿐이다.
export const PLAN = {
  kids: { review: 2, demo: 1, together: 3, alone: 5 },      // 되살리기 2 · 보기 1 · 같이 3 · 혼자 5
  special: { review: 1, demo: 1, together: 2, alone: 3 },   // 되살리기 1 · 보기 1 · 같이 2 · 혼자 3
};
export const NEW_KINDS = ['조작', '재료', '범위', '배치', '표현'];

// 씨앗이 같으면 같은 차례가 나오는 난수
export function rng(seed = 1) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (rand, list) => list[Math.floor(rand() * list.length)];
const shuffle = (rand, list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 재료: 차림마다 그림 묶음이 다르다. special 은 special_material 의 차례를 쓴다(다시 열면 다음 것)
export function material(lesson, mode = 'kids', visit = 0) {
  if (lesson.action !== 'tap_count') return null;
  if (mode === 'special' && lesson.special_material) { const m = [].concat(lesson.special_material); return m[visit % m.length]; }
  return lesson.material;
}

// 수의 차례: 범위 안에서 고르게, 연달아 같은 수 없이, 가장 큰 수가 빠지지 않게
function counts(lo, hi, count, rand) {
  const vals = []; for (let v = lo; v <= hi; v++) vals.push(v);
  if (vals.length === 1) return Array(count).fill(lo);
  for (let tries = 0; tries < 200; tries++) {
    // 고르게: 한 바퀴씩 채우되, 남는 자리는 가장 큰 수부터
    const base = Math.floor(count / vals.length), extra = count % vals.length; let bag = [];
    for (const v of vals) for (let k = 0; k < base; k++) bag.push(v);
    const rest = [hi, ...shuffle(rand, vals.filter((v) => v !== hi))]; for (let k = 0; k < extra; k++) bag.push(rest[k]);
    bag = shuffle(rand, bag);
    if (bag.every((v, i) => i === 0 || v !== bag[i - 1])) return bag;
  }
  const out = []; for (let i = 0; i < count; i++) out.push(vals[(i * 2 + 1) % vals.length === (out[i - 1] - lo) ? (i * 2 + 2) % vals.length : (i * 2 + 1) % vals.length]); return out;
}
// 같이 하기: 작은 수에서 큰 수로 올라가 가장 큰 수에서 끝난다
function rising(lo, hi, count) {
  if (count <= 1) return [hi];
  if (count === 2) return [Math.max(lo, Math.round((lo + hi) / 2)), hi];
  return Array.from({ length: count }, (_, i) => Math.round(lo + ((hi - lo) * i) / (count - 1)));
}
// 글자의 차례: 글자마다 고르게 나오고, 같은 글자가 세 번 잇달아 나오지 않는다
function turns(letters, count, rand) {
  for (let tries = 0; tries < 200; tries++) {
    let bag = []; for (let i = 0; i < count; i++) bag.push(letters[i % letters.length]);
    bag = shuffle(rand, bag); if (bag.every((v, i) => i < 2 || !(v === bag[i - 1] && v === bag[i - 2]))) return bag;
  }
  return Array.from({ length: count }, (_, i) => letters[i % letters.length]);
}

// 한 걸음의 문제들. phase: review | demo | together | alone
export function problems(lesson, phase, count, rand) {
  if (count <= 0) return [];
  if (lesson.action === 'tap_count') {
    const [lo, hi] = lesson.range; let ns;
    if (phase === 'demo') ns = Array(count).fill(Math.min(hi, Math.max(lo, 2)));
    else if (phase === 'together') ns = rising(lo, hi, count);
    else if (phase === 'review') ns = counts(Math.max(lo, Math.min(hi, 2)), hi, count, rand);
    else ns = counts(lo, hi, count, rand);
    return ns.map((n) => ({ action: 'tap_count', lesson: lesson.id, phase, n }));
  }
  if (lesson.action === 'listen_tap') {
    const L = lesson.letters, ts = turns(L, count, rand), flip = rand() < 0.5 ? 0 : 1;      // 두 글자의 자리는 문제마다 바뀐다
    return ts.map((target, i) => ({ action: 'listen_tap', lesson: lesson.id, phase, target, choices: (i + flip) % 2 === 0 ? [...L] : [...L].reverse(), sound: lesson.sounds[target] }));
  }
  throw new Error('모르는 조작: ' + lesson.action);
}

// 한 차시의 모든 걸음. lessons 는 같은 과목의 차시 목록(되살리기가 앞 차시를 찾는다)
// counts: 차림이 한 판만 문제 수를 바꿀 때(어린이 차림의 옆 판 · 다시 여는 새싹 차시). 없으면 PLAN 그대로
export function build(lesson, lessons, mode = 'kids', seed = 1, visit = 0, counts = null) {
  const plan = counts ? { ...PLAN[mode], ...counts } : PLAN[mode], rand = rng(seed), phases = [];
  const from = (lesson.review_from || []).map((id) => lessons.find((l) => l.id === id)).filter(Boolean);
  if (from.length && plan.review) { const list = []; for (let i = 0; i < plan.review; i++) { const src = from[i % from.length]; list.push({ ...problems(src, 'review', 1, rand)[0], material: material(src, mode, visit) }); } phases.push({ name: 'review', problems: list }); }
  for (const name of ['demo', 'together', 'alone']) phases.push({ name, problems: problems(lesson, name, plan[name], rand).map((p) => ({ ...p, material: material(lesson, mode, visit) })) });
  return { id: lesson.id, mode, seed, visit, material: material(lesson, mode, visit), phases };
}

// ── 조작의 판정(차림과 상관없이 하나)
// 눌러 세기: counted 는 이미 센 자리들. i 를 눌렀을 때
export function tapCount(n, counted, i) {
  if (i < 0 || i >= n) return { ok: false, again: false, count: counted.length, done: counted.length >= n };
  if (counted.includes(i)) return { ok: false, again: true, count: counted.length, done: counted.length >= n };
  const next = [...counted, i]; return { ok: true, again: false, count: next.length, done: next.length >= n, counted: next };
}
// 듣고 누르기
export function listenTap(problem, letter) { return { ok: letter === problem.target }; }

// 깨끗한 문제: 도움이 나오기 전에, 헛누름 없이 끝낸 문제
export const clean = (r) => r.help === 0 && !r.slips;
// 통과(kids 차림만): 혼자 하기 다섯 중 넷이 깨끗하다. special 차림에는 통과 · 탈락이 없다
export function judge(mode, alone) {
  const alone0 = alone.filter((r) => r.help === 0).length;
  if (mode === 'special') return { passed: null, alone: alone0, of: alone.length };
  return { passed: alone.filter(clean).length >= Math.ceil(alone.length * 0.8), alone: alone0, of: alone.length };
}

// ── 계단 검사: 차시마다 새로 나오는 것은 하나만
export function newThings(lessons, mode = 'kids') {
  const seen = { action: new Set(), material: new Set(), layout: new Set(), show: new Set(), letters: new Set() }; let top = 0; const out = [];
  for (const l of lessons) {
    const now = [], mat = material(l, mode, 0);
    if (!seen.action.has(l.action)) now.push('조작');
    if (mat && !seen.material.has(mat)) now.push('재료');
    if (l.range ? l.range[1] > top : (l.letters || []).some((c) => !seen.letters.has(c))) now.push('범위');
    if (l.layout && !seen.layout.has(l.layout)) now.push('배치');
    if (l.show_numeral != null && !seen.show.has(!!l.show_numeral)) now.push('표현');
    out.push({ id: l.id, declared: l.new, found: out.length ? now : [] });      // 과목의 첫 차시는 모든 것이 처음이다(시작)
    seen.action.add(l.action); if (mat) seen.material.add(mat); if (l.layout) seen.layout.add(l.layout); if (l.show_numeral != null) seen.show.add(!!l.show_numeral);
    if (l.range) top = Math.max(top, l.range[1]); (l.letters || []).forEach((c) => seen.letters.add(c));
  }
  return out;
}
export function checkNew(lessons, mode = 'kids') {
  const errs = [];
  newThings(lessons, mode).forEach((x, i) => {
    if (i === 0) { if (x.declared !== '시작') errs.push(`${x.id}: 첫 차시는 「시작」이어야 한다`); return; }
    if (x.found.length > 1) errs.push(`${x.id}: 새로 나오는 것이 둘 이상이다(${x.found.join(' · ')})`);
    const want = x.found[0] || '되풀이'; if (!['고비'].includes(x.declared) && x.declared !== want) errs.push(`${x.id}: 적힌 것 「${x.declared}」 ≠ 견준 것 「${want}」`);
  });
  return errs;
}
