// 문제 내는 규칙 · 계단 검사 · 조작의 판정. 화면이 없는 순수 함수만 둔다(차림 kids · special 이 같은 답을 낸다).
// 차림이 바꾸는 것은 PLAN 의 문제 수와 재료 그림의 이름뿐이다.
export const PLAN = {
  kids: { demo: 1, together: 2, alone: 3, review: 1 },      // 보기 1 · 같이 2 · 혼자 3 · 되살리기 1 (셋째 묶음: 한 차시가 길다 → 줄임)
  special: { review: 1, demo: 1, together: 2, alone: 3 },   // 되살리기 1 · 보기 1 · 같이 2 · 혼자 3
};
// 걸음의 차례. 어린이 차림: 보기 → 같이 하기 → 혼자 하기 → 되살리기(끝에서 「아까 했던 것도 해 볼까?」). 특별한 수업은 예전 그대로
export const ORDER = { kids: ['demo', 'together', 'alone', 'review'], special: ['review', 'demo', 'together', 'alone'] };
// 고비 판(차시 자료에 mix 가 있는 차시): 보기 없이 같이 1 · 혼자 6(그 단계의 차시들에서 고르게)
export const BOSS_PLAN = {
  kids: { review: 0, demo: 0, together: 1, alone: 6 },
  special: { review: 0, demo: 0, together: 1, alone: 4 },
};
export const NEW_KINDS = ['조작', '재료', '범위', '배치', '표현'];

// 씨앗이 같으면 같은 차례가 나오는 난수
export function rng(seed = 1) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (rand, list) => list[Math.floor(rand() * list.length)];
const shuffle = (rand, list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 재료: 차림마다 그림 묶음이 다르다. special 은 special_material 의 차례를 쓴다(다시 열면 다음 것)
export function material(lesson, mode = 'kids', visit = 0) {
  if (!lesson.material) return null;      // 재료가 있는 조작(눌러 세기 · 담으며 세기 · 숫자 고르기 · 수만큼 담기 …)만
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
  if (letters.length > count) letters = shuffle(rand, letters);      // 글자가 문제보다 많으면 어느 글자가 빠질지도 씨앗마다 다르게
  for (let tries = 0; tries < 200; tries++) {
    let bag = []; for (let i = 0; i < count; i++) bag.push(letters[i % letters.length]);
    bag = shuffle(rand, bag); if (bag.every((v, i) => i < 2 || !(v === bag[i - 1] && v === bag[i - 2]))) return bag;
  }
  return Array.from({ length: count }, (_, i) => letters[i % letters.length]);
}

// 흩어진 자리(layout: scatter): 단위 정사각형을 칸으로 나눠 n 칸을 고르고 칸 안에서 조금 흔든다 — 겹치지 않고, 씨앗이 같으면 자리도 같다
export function spots(n, rand, cols = n <= 6 ? 3 : 4, rows = n <= 6 ? 2 : 3) {
  const cells = shuffle(rand, Array.from({ length: cols * rows }, (_, i) => i)).slice(0, n);
  return cells.map((c) => { const cx = c % cols, cy = Math.floor(c / cols); return [+((cx + 0.5 + (rand() - 0.5) * 0.36) / cols).toFixed(3), +((cy + 0.5 + (rand() - 0.5) * 0.36) / rows).toFixed(3)]; });
}
// 답의 자리: 한 걸음 안에서 자리마다 고르게(앞 · 가운데 · 뒤가 치우치지 않게)
function places(count, k, rand) { const off = Math.floor(rand() * k), bag = []; for (let i = 0; i < count; i++) bag.push((i + off) % k); return shuffle(rand, bag); }      // 몫이 남는 자리도 씨앗마다 돌아간다
// 숫자 고르기의 고를 것 셋: 답 + 1 차이 나는 수 + 2 넘게 차이 나는 수(범위 안에 없으면 2 차이). 0 은 쓰지 않는다(M19 전)
export function numeralChoices(n, lo, hi, rand, at) {
  const top = Math.max(hi, 5), near = shuffle(rand, [n - 1, n + 1].filter((v) => v >= 1 && v <= top))[0];
  const pool = (d) => { const out = []; for (let v = 1; v <= top; v++) if (v !== n && v !== near && Math.abs(v - n) > d) out.push(v); return out; };
  const farList = pool(2).length ? pool(2) : pool(1), far = farList[Math.floor(rand() * farList.length)];
  const rest = shuffle(rand, [near, far]), out = []; let r = 0;
  for (let i = 0; i < 3; i++) out.push(i === at ? n : rest[r++]);
  return out;
}
// 헷갈리는 짝(50번 K-2: 일부러 붙인다). 고를 것의 첫 곁은 이 짝에서, 나머지는 pool 에서
export const CONFUSE = { go: ['stop'], stop: ['go'], up: ['down'], down: ['up'], 'ㅏ': ['ㅓ', 'ㅗ'], 'ㅓ': ['ㅏ', 'ㅡ'], 'ㅗ': ['ㅜ', 'ㅏ'], 'ㅜ': ['ㅗ', 'ㅡ'], 'ㅡ': ['ㅣ', 'ㅜ'], 'ㅣ': ['ㅡ', 'ㅏ'] };
export function letterChoices(target, pool, k, rand, at) {
  const others = pool.filter((x) => x !== target), near = shuffle(rand, (CONFUSE[target] || []).filter((x) => others.includes(x)));
  const pick = []; if (near.length) pick.push(near[0]);
  for (const x of shuffle(rand, others)) { if (pick.length >= k - 1) break; if (!pick.includes(x)) pick.push(x); }
  const rest = shuffle(rand, pick), out = []; let r = 0; for (let i = 0; i < k; i++) out.push(i === at ? target : rest[r++]);
  return out;
}
// 같은 차례의 수(눌러 세기 · 담으며 세기 · 숫자 고르기 · 수만큼 담기가 함께 쓴다)
function numbersFor(lesson, phase, count, rand) {
  const [lo, hi] = lesson.range;
  if (phase === 'demo') return Array(count).fill(Math.min(hi, Math.max(lo, lesson.action === 'tap_count' || lesson.action === 'drag_count' ? 2 : 3)));
  if (phase === 'together') return rising(lo, hi, count);
  if (phase === 'review') { const a = Math.max(lo, Math.min(hi, 2)); return lesson.vary1 && count === 1 ? [a + Math.floor(rand() * (hi - a + 1))] : counts(a, hi, count, rand); }      // vary1(어린이 차림): 한 문제만 낼 때 늘 가장 큰 수가 나오지 않게
  return counts(lo, hi, count, rand);
}
const actionAt = (lesson, phase, k, count) => {      // 조작이 둘인 차시: 혼자 하기의 앞 셋은 첫 조작, 뒤 둘은 둘째 조작(같이 하기는 앞 반 · 뒤 반)
  if (!Array.isArray(lesson.action)) return lesson.action;
  const [a, b] = lesson.action; if (phase === 'demo' || phase === 'review') return a;
  const cut = phase === 'alone' ? Math.ceil(count * 0.6) : Math.ceil(count / 2); return k < cut ? a : b;
};
// 한 걸음의 문제들. phase: review | demo | together | alone
export function problems(lesson, phase, count, rand) {
  if (count <= 0) return [];
  if (Array.isArray(lesson.action)) {      // 조작이 둘: 조작마다 따로 내고 자리에 맞춰 잇는다
    const [a, b] = lesson.action, want = Array.from({ length: count }, (_, k) => actionAt(lesson, phase, k, count));
    const na = want.filter((x) => x === a).length, pa = problems({ ...lesson, action: a }, phase, na, rand), pb = problems({ ...lesson, action: b, from_k: na }, phase, count - na, rand);      // from_k: 둘째 조작이 몇째 문제부터인지(고를 것의 수를 셀 때)
    let ia = 0, ib = 0; return want.map((x) => (x === a ? pa[ia++] : pb[ib++]));
  }
  const base = { action: lesson.action, lesson: lesson.id, phase };
  if (lesson.action === 'tap_count' || lesson.action === 'drag_count') {
    const ns = numbersFor(lesson, phase, count, rand);
    return ns.map((n) => ({ ...base, n, ...(lesson.layout === 'scatter' ? { layout: 'scatter', spots: spots(n, rand) } : {}), ...(lesson.action === 'drag_count' && lesson.show_numeral ? { show_numeral: true } : {}) }));
  }
  if (lesson.action === 'pick_numeral') {
    const [lo, hi] = lesson.range, ns = numbersFor(lesson, phase, count, rand), at = places(count, 3, rand);
    const warm = phase === 'together' && lesson.warm_action === 'drag_count';      // 같이 하기: 먼저 담으며 센 뒤(아는 일) 숫자를 고른다
    return ns.map((n, i) => ({ ...base, n, choices: numeralChoices(n, lo, hi, rand, at[i]), ...(warm ? { warm: true } : {}) }));
  }
  if (lesson.action === 'put_n') {
    const ns = numbersFor(lesson, phase, count, rand);
    return ns.map((n) => { const pool = Math.min(9, n + 2 + Math.floor(rand() * 3)); return { ...base, n, pool }; });
  }
  if (lesson.action === 'en_tap' || lesson.action === 'en_do') {      // 영어 듣고 누르기(E-1) · 듣고 하기(E-3 drive): 들린 낱말의 것을 누른다. 낱말은 고르게
    const W = lesson.targets, ts = turns(shuffle(rand, W), count, rand);
    return ts.map((target) => ({ ...base, target, words: [...W], kind: lesson.kind || null, sound: { en: target } }));
  }
  if (lesson.action === 'en_contrast') {      // 영어 가려듣기(E-4): 짝(go · stop / up · down) 둘 가운데 하나 · 답 · 단추의 자리 · 빛깔은 고르게
    const P = lesson.pairs, at = places(count, 2, rand), ts = turns(shuffle(rand, P.flat()), count, rand);      // 답 낱말은 넷이 고르게, 짝은 그 낱말의 짝
    return ts.map((target, i) => { const other = P.find((q) => q.includes(target)).find((w) => w !== target), choices = at[i] === 0 ? [target, other] : [other, target];
      const tones = shuffle(rand, ['coral', 'mint', 'grape', 'sun']).slice(0, 2); return { ...base, target, choices, tones, sound: { en: target } }; });
  }
  if (lesson.action === 'en_pick') {      // 영어 듣고 고르기(E-2): listen_pick 과 같은 부품 · 그림 카드 · 맞으면 그 그림이 낱말의 일을 해 보인다
    const sounds = Object.fromEntries((lesson.pool || lesson.targets).map((w) => [w, { en: w }]));
    return problems({ ...lesson, action: 'listen_pick', words: null, sounds }, phase, count, rand).map((p) => ({ ...p, action: 'en_pick', en: true, show: 'picture', word: p.target, art: p.target }));
  }
  if (lesson.action === 'listen_pick') {      // 듣고 고르기(50번 K-2): 고를 것은 처음 둘, 혼자 하기 넷째 문제부터 셋(choices_all 이면 늘 그 수)
    const T = lesson.targets || lesson.letters, pool = lesson.pool || T, ts = turns(shuffle(rand, T), count, rand);      // 먼저 섞어 남는 한 문제가 어느 글자에 갈지도 고르게
    const more = lesson.more_at == null ? 3 : lesson.more_at, ks = ts.map((_, i) => lesson.choices_all || (phase === 'alone' && i + (lesson.from_k || 0) >= more ? (lesson.more_k || 3) : 2));      // more_at: 어린이 차림은 혼자 하기 셋째 문제부터(문제가 셋으로 줄었다)
    const at2 = places(ks.filter((k) => k === 2).length, 2, rand), at3 = places(ks.filter((k) => k === 3).length, 3, rand); let i2 = 0, i3 = 0;
    return ts.map((target, i) => { const k = ks[i], at = k === 2 ? at2[i2++] : at3[i3++];
      const word = lesson.words ? lesson.words.find((w) => w.first === target) || null : null;
      return { ...base, target, choices: letterChoices(target, pool, k, rand, at), sound: lesson.sounds[target], sounds: lesson.sounds, show: word ? 'picture' : 'letter', ...(word ? { word: word.text, art: word.art } : {}) }; });
  }
  if (lesson.action === 'find_hidden') {      // 숨은 것 찾기(50번 M-12 · K09): 장면 여섯 자리 가운데 넷에 글자 모양, 찾을 것은 문제마다 하나
    const T = lesson.targets || lesson.letters, pool = lesson.pool || T, ts = turns(shuffle(rand, T), count, rand), at = places(count, 4, rand);
    return ts.map((target, i) => { const choices = letterChoices(target, pool, 4, rand, at[i]), spots = shuffle(rand, [0, 1, 2, 3, 4, 5]).slice(0, 4), tones = shuffle(rand, [0, 1, 2, 3]);
      return { ...base, target, choices, spots, tones, sound: lesson.sounds[target], sounds: lesson.sounds }; });
  }
  if (lesson.action === 'say_after') {      // 따라 말하기(50번 K-3): 판정 없음
    const T = lesson.targets || lesson.letters, ts = turns(shuffle(rand, T), count, rand);
    return ts.map((target) => ({ ...base, target, sound: lesson.sounds[target], show: 'letter' }));
  }
  if (lesson.action === 'listen_tap') {
    const L = lesson.letters, ts = turns(L, count, rand), flip = rand() < 0.5 ? 0 : 1;      // 두 글자의 자리는 문제마다 바뀐다
    return ts.map((target, i) => ({ action: 'listen_tap', lesson: lesson.id, phase, target, choices: (i + flip) % 2 === 0 ? [...L] : [...L].reverse(), sound: lesson.sounds[target] }));
  }
  if (lesson.action === 'en_meet') {      // 영어 만나기(묶음 1 동물): 동물마다 taps 번 누른다. 보기 · 되살리기는 한 번씩
    const W = lesson.targets, taps = phase === 'demo' || phase === 'review' ? 1 : (lesson.taps || 3);
    return Array.from({ length: count }, () => ({ ...base, words: [...W], letters: [...W], taps }));
  }
  if (lesson.action === 'en_find') {      // 영어 듣고 찾기: 들린 낱말의 동물을 누른다. 고를 것은 처음 둘 · 혼자 하기(넷째 문제)부터 넷. layout roam 이면 넷이 돌아다닌다
    const W = lesson.targets, ts = turns(shuffle(rand, W), count, rand), roam = lesson.layout === 'roam';
    return ts.map((target) => { const k = roam || phase === 'alone' ? W.length : Math.min(2, W.length);
      return { ...base, target, choices: letterChoices(target, W, k, rand, Math.floor(rand() * k)), ...(roam ? { layout: 'roam' } : {}), ...(lesson.gather ? { gather: true } : {}), sound: { en: target } }; });
  }
  throw new Error('모르는 조작: ' + lesson.action);
}

// 혼자 하기 셋째 문제(어린이 차림): 같이 하기와 똑같지 않게 배치를 바꾼다 — 이미 배운 배치 안에서(줄 ↔ 흩어짐), 듣고 누르기는 이미 배운 글자 하나를 곁에 더 놓는다
function vary3(p, lesson, lessons, rand) {
  const upto = lessons.slice(0, lessons.indexOf(lesson) + 1).filter((l) => !l.merged);
  const knowScatter = upto.some((l) => l.layout === 'scatter');
  if (p.action === 'tap_count' || p.action === 'drag_count') {
    if (p.layout === 'scatter') { delete p.layout; delete p.spots; } else if (knowScatter) { p.layout = 'scatter'; p.spots = spots(p.n, rand); }
  } else if (p.action === 'put_n') { if (knowScatter && p.pool <= 6) { p.layout = 'scatter'; p.spots = spots(p.pool, rand); } }
  else if (p.action === 'listen_tap' && !p.mode) {
    const known = [...new Set(upto.slice(0, -1).flatMap((l) => l.letters || []))].filter((c) => !p.choices.includes(c));
    if (known.length) { const extra = pick(rand, known), at = Math.floor(rand() * 3); p.choices = [...p.choices]; p.choices.splice(at, 0, extra); }
  }
  p.varied = true;
}
// 한 차시의 모든 걸음. lessons 는 같은 과목의 차시 목록(되살리기가 앞 차시를 찾는다)
// counts: 차림이 한 판만 문제 수를 바꿀 때(어린이 차림의 옆 판 · 다시 여는 새싹 차시). 없으면 PLAN 그대로
export function build(lesson, lessons, mode = 'kids', seed = 1, visit = 0, counts = null) {
  if (lesson.mix) return buildBoss(lesson, lessons, mode, seed, visit, counts);
  const plan0 = counts ? { ...PLAN[mode], ...counts } : PLAN[mode], plan = mode === 'kids' && lesson.plan ? { ...plan0, ...lesson.plan } : plan0, rand = rng(seed), made = {};      // lesson.plan: 그 차시만 문제 수가 다르다(영어 만나기 · 작은 고비)
  const from = (lesson.review_from || []).map((id) => lessons.find((l) => l.id === id)).filter(Boolean);
  if (from.length && plan.review) { const list = []; for (let i = 0; i < plan.review; i++) { const src = from[i % from.length]; list.push({ ...problems(mode === 'kids' ? { ...src, vary1: true } : src, 'review', 1, rand)[0], material: material(src, mode, visit) }); } made.review = { name: 'review', problems: list }; }
  // 만나는 걸음(50번 K-1 · 60번 4절): 듣고 누르기 차시의 보기와 같이 하기 첫 문제는 글자를 만나는 걸음. 어린이 차림에서만(특별한 수업의 다섯 차시는 예전 그대로)
  const meets = mode === 'kids' && (lesson.action === 'listen_tap' || lesson.action === 'en_tap') && lesson.meet !== false;      // 만나는 걸음: 한글 K01~K03 · 영어 듣고 누르기(50번 E-1: 낱말마다 세 번)
  // 재료가 둘인 차시(어린이 차림 · materials): 문제마다 번갈아 나온다 — 재료만 바뀌던 차시(M03 · M09)를 앞 차시에 녹였다
  const mats = mode === 'kids' && lesson.materials ? lesson.materials : null; let mi = 0; const mat = () => (mats ? mats[mi++ % mats.length] : material(lesson, mode, visit));
  const L2 = mode === 'kids' && lesson.more_at == null ? { ...lesson, more_at: 2 } : lesson;      // 듣고 고르기: 혼자 하기 셋째 문제에 곁 글자 하나 더
  for (const name of ['demo', 'together', 'alone']) {
    const m = meets && name !== 'alone' && plan[name] > 0, ps = problems(L2, name, plan[name] - (m ? 1 : 0), rand).map((p) => ({ ...p, material: mat() }));
    const meet = !m ? null : lesson.action === 'en_tap' ? { action: 'en_tap', mode: 'meet', lesson: lesson.id, phase: name, letters: [...lesson.targets], words: [...lesson.targets], sounds: Object.fromEntries(lesson.targets.map((w) => [w, { en: w }])), taps: 3, material: lesson.material || 'cart' }
      : { action: 'listen_tap', mode: 'meet', lesson: lesson.id, phase: name, letters: [...lesson.letters], sounds: { ...lesson.sounds }, taps: 3, material: null };
    made[name] = { name, problems: m ? [meet, ...ps] : ps };
  }
  if (mode === 'kids' && made.alone && made.alone.problems[2]) vary3(made.alone.problems[2], lesson, lessons, rand);
  // 짧은 보기(어린이 차림): 다른 조작이 처음 나오는 걸음 앞에 손 그림이 한 문제를 해 보인다 — 둘째 조작의 첫 문제 · 오늘 차시와 조작이 다른 되살리기
  if (mode === 'kids') {
    const acts = [].concat(lesson.action), show = (src, action, phase, mat) => ({ ...problems({ ...src, action }, 'demo', 1, rand)[0], phase, watch: true, material: mat });
    if (acts.length > 1 && made.together) { const ps = made.together.problems, i = ps.findIndex((p) => p.action === acts[1]); if (i >= 0) ps.splice(i, 0, show(lesson, acts[1], 'together', material(lesson, mode, visit))); }
    if (made.review) { const out = [], seen = new Set(); for (const p of made.review.problems) { if (!acts.includes(p.action) && !seen.has(p.action)) { seen.add(p.action); const src = lessons.find((l) => l.id === p.lesson); if (src) out.push(show(src, p.action, 'review', p.material)); } out.push(p); } made.review.problems = out; }
  }
  const phases = ORDER[mode].map((n) => made[n]).filter(Boolean);
  return { id: lesson.id, mode, seed, visit, material: material(lesson, mode, visit), phases };
}

// 고비 판: 그 단계의 차시들(mix)에서 돌아가며 한 문제씩. 이야기 한 줄(tell)이 문제마다 붙는다(차시 자료의 boss_tell)
export function buildBoss(lesson, lessons, mode = 'kids', seed = 1, visit = 0, counts = null) {
  const plan = counts ? { ...BOSS_PLAN[mode], ...counts } : BOSS_PLAN[mode], rand = rng(seed), phases = [];
  const from = lesson.mix.map((id) => lessons.find((l) => l.id === id)).filter(Boolean); if (!from.length) throw new Error('고비 판의 mix 가 비었다: ' + lesson.id);
  let turn = 0; const order = () => { const cyc = Math.floor(turn / from.length), list = shuffle(rng(seed * 31 + cyc), from); return list[turn++ % from.length]; };
  // 어린이 차림: 차시마다 그 걸음에 나올 문제를 한꺼번에 내서 차례로 꺼낸다(하나씩 따로 내면 수가 늘 가장 큰 수만 나온다). 특별한 수업은 예전 그대로
  const seq = {}; for (const name of ['demo', 'together', 'alone']) { seq[name] = []; for (let i = 0; i < (plan[name] || 0); i++) seq[name].push(order()); }
  const bank = new Map(), take = (src, name, kind) => { if (mode !== 'kids') return problems(src, kind, 1, rand)[0]; const key = src.id + '|' + name; if (!bank.has(key)) bank.set(key, problems(src, kind, seq[name].filter((x) => x === src).length, rand)); return bank.get(key).shift(); };
  for (const name of ['demo', 'together', 'alone']) {
    const list = []; for (let i = 0; i < (plan[name] || 0); i++) { const src = seq[name][i]; const p = take(src, name, name === 'together' ? 'together' : 'alone'); const bm = mode === 'special' ? null : (lesson.boss_material || {})[src.action]; list.push({ ...p, lesson: lesson.id, from: src.id, material: bm || material(src, mode, visit), tell: (lesson.boss_tell || {})[src.action] || null }); }      // 재료는 이야기에 맞춰 바꿀 수 있다(아는 재료만)
    phases.push({ name, problems: list });
  }
  return { id: lesson.id, mode, seed, visit, material: null, boss: true, phases };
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
// 듣고 고르기
export function listenPick(problem, v) { return { ok: v === problem.target }; }
// 영어 듣고 하기 · 가려듣기
export function enDo(problem, word) { return { ok: word === problem.target }; }
export const enContrast = (problem, word) => listenPick(problem, word);
// 영어 듣고 찾기
export function enFind(problem, word) { return { ok: word === problem.target }; }
// 숨은 것 찾기
export function findHidden(problem, id, found = []) {      // 찾을 것이 여럿일 수 있다(M33 · 50번 M-12). K09 는 하나(target)
  const ts = problem.targets || [problem.target]; if (found.includes(id)) return { ok: false, again: true, done: found.length >= ts.length };
  const ok = ts.includes(id), next = ok ? [...found, id] : found; return { ok, again: false, found: next, done: next.length >= ts.length };
}
// 만나는 걸음: 글자마다 taps 번 눌렀으면 끝
export function meetDone(problem, count) { return problem.letters.every((c) => (count[c] || 0) >= (problem.taps || 3)); }
// 담으며 세기: 담긴 수 = n 이면 끝(틀릴 길이 없다)
export function dragCount(n, inBasket) { return { count: inBasket, done: inBasket >= n }; }
// 숫자 고르기
export function pickNumeral(problem, v) { return { ok: +v === problem.n }; }
// 수만큼 담기: 종을 칠 때 담긴 수 = n
export function putN(n, inBasket) { return { ok: inBasket === n, short: inBasket < n, over: inBasket > n }; }

// 깨끗한 문제: 도움이 나오기 전에, 헛누름 없이 끝낸 문제
export const clean = (r) => r.help === 0 && !r.slips;
// 통과(kids 차림만): 혼자 하기 셋 가운데 깨끗한 둘 이상(고비 판은 여섯 가운데 다섯 이상) — 하나까지는 봐준다. special 차림에는 통과 · 탈락이 없다
export function judge(mode, alone, lesson = null) {
  alone = alone.filter((r) => r.action !== 'say_after');      // 따라 말하기는 늘 깨끗하다 — 통과는 다른 조작의 문제로 정한다(50번 K-3)
  const alone0 = alone.filter((r) => r.help === 0).length;
  if (lesson && lesson.judged === false) return { passed: mode === 'special' ? null : true, judged: false, alone: alone0, of: alone.length };      // 판정이 없는 차시(만나기만): 끝까지 하면 통과
  if (mode === 'special') return { passed: null, alone: alone0, of: alone.length };
  return { passed: alone.filter(clean).length >= (alone.length ? Math.max(1, alone.length - 1) : 0), alone: alone0, of: alone.length };
}

// ── 계단 검사: 차시마다 새로 나오는 것은 하나만
export function newThings(lessons, mode = 'kids') {
  const seen = { action: new Set(), material: new Set(), layout: new Set(), show: new Set(), letters: new Set() }, pickL = {}; let top = 0; const out = [];      // pickL: 조작마다 이미 나온 글자(듣고 고르기의 답 글자가 넓어지는 것도 범위)
  for (const l of lessons) {
    if (l.parked) continue;      // 옮겨 둔 차시(영어 묶음 5 의 예전 자료)는 아직 계단에 없다
    const now = [], mat = material(l, mode, 0);
    if (l.mix) { out.push({ id: l.id, declared: l.new, found: ['고비'] }); continue; }
    if (mode === 'kids' && l.merged) continue;      // 앞 차시에 녹인 차시(M03 · M09)는 건너뛴다. 그 차시의 새 재료는 앞 차시의 materials 로 함께 온다(따로 세지 않는다)      // 고비 판: 새로 나오는 것 없이 그 단계를 섞는다
    const acts = [].concat(l.action); if (acts.some((a) => !seen.action.has(a))) now.push('조작');
    if (l.choices_all && !seen.show.has('c' + l.choices_all)) now.push('범위');      // 고를 것이 늘 셋(K06)
    if (mat && !seen.material.has(mat)) now.push('재료');
    const Ls = l.targets || l.letters || [], oldActs = acts.filter((a) => seen.action.has(a));      // 처음 나온 조작이면 그 글자는 조작과 함께 오는 것이라 따로 세지 않는다
    if (l.range ? l.range[1] > top : oldActs.length === acts.length && Ls.some((c) => oldActs.some((a) => !(pickL[a] || new Set()).has(c)))) now.push(l.subject === 'english' ? '재료' : '범위');      // 영어는 낱말이 곧 재료(그 낱말의 그림)
    if (l.layout && !seen.layout.has(l.layout)) now.push('배치');
    if (l.show_numeral != null && !seen.show.has(!!l.show_numeral)) now.push('표현');
    if (l.words && l.words.some((w) => w.art) && !seen.show.has('pic')) now.push('표현');      // 그림 낱말이 처음 뜬다(K08)
    out.push({ id: l.id, declared: l.new, found: out.length ? now : [] });      // 과목의 첫 차시는 모든 것이 처음이다(시작)
    acts.forEach((a) => seen.action.add(a)); if (l.choices_all) seen.show.add('c' + l.choices_all); if (mat) seen.material.add(mat); if (mode === 'kids') (l.materials || []).forEach((x) => seen.material.add(x)); if (l.layout) seen.layout.add(l.layout); if (l.show_numeral != null) seen.show.add(!!l.show_numeral); if (l.words && l.words.some((w) => w.art)) seen.show.add('pic');
    if (l.range) top = Math.max(top, l.range[1]); (l.letters || []).forEach((c) => seen.letters.add(c)); acts.forEach((a) => { pickL[a] = pickL[a] || new Set(); Ls.forEach((c) => pickL[a].add(c)); });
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
