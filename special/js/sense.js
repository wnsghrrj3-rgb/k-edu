// 감각 설정과 아이 프로필. 설정값은 여기 한 곳에만 있다.
// 화면 꾸밈(CSS), 소리, 글자, 3D 재질 · 조명 · 카메라 이동 시간이 모두 이 값을 읽는다.
//
//   sense.get()        지금 적용 중인 여섯 가지 값 { sound, motion, color, speed, express, praise }
//   sense.derived()    그 값에서 나온 숫자(전환 시간, 카메라 시간, 기다리는 시간, 3D 채도와 밝기 …)
//   sense.on(fn)       값이 바뀔 때마다 부른다
//   sense.set(patch)   지금 화면에만 적용한다(시연 막대). { save: true } 면 아이 프로필에도 적는다
//   sense.login(id) / logout()   아이 그림을 눌러 들어올 때 / 처음으로 돌아갈 때
//   sense.text(x)      표현 방식에 맞는 글자. x 는 문자열이거나 { w: 낱말, s: 문장 }
//
// 처음 값은 전부 가장 낮은 자극이다.

export const ITEMS = [
  { key: 'sound', name: '소리', values: ['끔', '효과음만', '말 안내까지', '배경 소리까지'] },
  { key: 'motion', name: '움직임', values: ['정지 화면 넘김', '느린 이동', '보통'] },
  { key: 'color', name: '색 세기', values: ['낮음', '보통', '선명'] },
  { key: 'speed', name: '속도', values: ['느림', '보통'] },
  { key: 'express', name: '표현', values: ['그림만', '그림과 낱말', '문장'] },
  { key: 'praise', name: '칭찬', values: ['조용한 표시', '소리', '좋아하는 주제 그림'] },
];
export const TOPICS = [
  { key: 'train', name: '기차' },
  { key: 'dino', name: '공룡' },
  { key: 'number', name: '숫자' },
];
export const WAITS = [3, 5, 8, 12, 20]; // 도움이 나오기까지 기다리는 시간(초)
export const LOW = Object.freeze({ sound: 0, motion: 0, color: 0, speed: 0, express: 0, praise: 0 });
export const HIGH = Object.freeze({ sound: 3, motion: 2, color: 2, speed: 1, express: 2, praise: 2 });

// 시연용 「한 번에 바꾸기」 막대의 다섯 자리. 가장 조용한 상태 → 가장 선명한 상태.
export const BAR = [
  { sound: 0, motion: 0, color: 0 },
  { sound: 1, motion: 0, color: 0 },
  { sound: 1, motion: 1, color: 1 },
  { sound: 2, motion: 2, color: 1 },
  { sound: 3, motion: 2, color: 2 },
];

// 아이 프로필의 모양. 실명은 쓰지 않는다(별명과 그림).
//   mode  주로 쓰는 표현 방식: 'speech' 말 / 'card' 카드 / 'gesture' 동작
//   calm  감정 온도계 3단계에서 쓸 조절 방법: 'breath' 깊은 숨 / 'headphone' 헤드폰 / 'fidget' 손에 쥐는 물건
//   after 「끝」 화면에서 보여 줄 다음에 할 일
const newProfile = (id, nick, avatar, more = {}) => ({
  id, nick, avatar,
  goal: '급식 받기 8단계 가운데 6단계 이상을 도움 없이 한다',
  mode: 'card',
  sense: { ...LOW },
  topic: 'train',
  waitSec: 5,
  calm: ['breath'],
  after: { icon: 'teacher', label: { w: '선생님', s: '선생님께 가요' } },
  ...more,
});
// 시연용 아이 셋. 설정이 서로 달라서, 같은 화면이 아이마다 다르게 열리는 것을 볼 수 있다.
const SEED = () => [
  newProfile('c1', '별', 'star'),
  newProfile('c2', '기차', 'train', {
    mode: 'speech', waitSec: 5, topic: 'train',
    sense: { sound: 2, motion: 1, color: 1, speed: 0, express: 1, praise: 2 },
  }),
  newProfile('c3', '공룡', 'dino', {
    mode: 'gesture', waitSec: 3, topic: 'dino', calm: ['fidget'],
    sense: { sound: 3, motion: 2, color: 2, speed: 1, express: 2, praise: 1 },
  }),
];

const KEY = 'kedu-sp:profiles:v1';
const clamp = (s) => {
  const out = { ...LOW };
  for (const it of ITEMS) {
    const v = Number(s && s[it.key]);
    out[it.key] = Number.isInteger(v) && v >= 0 && v < it.values.length ? v : 0;
  }
  return out;
};

function load() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(list) && list.length) return list.map((p) => ({ ...newProfile(p.id, p.nick, p.avatar), ...p, sense: clamp(p.sense) }));
  } catch (e) { /* 저장된 것이 없거나 읽을 수 없으면 처음 값으로 */ }
  return SEED();
}

let profiles = load();
let childId = null;
let cur = { ...LOW };
const fns = [];

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(profiles)); } catch (e) { /* 저장 못 해도 화면은 그대로 쓴다 */ }
}

// 값에서 나오는 숫자. 3D 장면과 소리가 이 숫자를 읽는다.
function derived(s = cur) {
  const p = child();
  return {
    // 화면
    moveMs: [0, 900, 400][s.motion],        // 화면이 바뀌는 시간
    camMs: [0, 2600, 1300][s.motion],       // 카메라가 움직이는 시간. 0 이면 정지 화면이 넘어간다
    cut: s.motion === 0,
    people: [0, 0.6, 1][s.motion],          // 화면 속 사람의 움직임 빠르기(0 이면 자세만 바뀐다)
    // 3D 재질과 조명
    saturation: [0.35, 0.7, 1][s.color],
    light: [0.8, 1, 1.15][s.color],
    contrast: [0.85, 1, 1.1][s.color],
    // 소리
    fx: s.sound >= 1,
    voice: s.sound >= 2,
    ambient: s.sound >= 3,
    speechRate: [0.8, 1][s.speed],
    // 기다림: 교사가 아이별로 정한 시간. 속도가 「느림」이면 절반만큼 더 기다린다.
    waitMs: Math.round((p ? p.waitSec : 5) * 1000 * [1.5, 1][s.speed]),
    // 글자와 칭찬
    express: ['pic', 'word', 'sentence'][s.express],
    praise: ['quiet', 'sound', 'topic'][s.praise],
    topic: p ? p.topic : 'train',
  };
}

function apply() {
  const d = document.documentElement;
  for (const it of ITEMS) d.dataset[it.key] = cur[it.key];
  const dv = derived();
  fns.forEach((fn) => fn(cur, dv));
}

function child() {
  return profiles.find((p) => p.id === childId) || null;
}

export const sense = {
  ITEMS, TOPICS, WAITS, LOW, HIGH, BAR,
  get: () => ({ ...cur }),
  derived,
  on: (fn) => { fns.push(fn); },
  apply,
  set(patch, { save: keep = false } = {}) {
    cur = clamp({ ...cur, ...patch });
    const p = child();
    if (keep && p) { p.sense = { ...cur }; save(); }
    apply();
  },
  // 프로필
  profiles: () => profiles.map((p) => ({ ...p, sense: { ...p.sense } })),
  child,
  login(id) {
    childId = id;
    const p = child();
    cur = p ? { ...p.sense } : { ...LOW };
    apply();
    return p;
  },
  logout() {
    childId = null;
    cur = { ...LOW };
    apply();
  },
  // 교사가 프로필을 고친다. 지금 들어와 있는 아이라면 화면에도 바로 적용된다.
  update(id, patch) {
    const p = profiles.find((x) => x.id === id);
    if (!p) return null;
    Object.assign(p, patch);
    if (patch.sense) p.sense = clamp(patch.sense);
    save();
    if (id === childId) { cur = { ...p.sense }; apply(); }
    return p;
  },
  reset() { profiles = SEED(); save(); if (childId) sense.login(childId); },
  // 표현 방식에 맞는 글자
  text(x, s = cur) {
    if (x == null) return '';
    if (typeof x === 'string') return x;
    return s.express === 2 ? (x.s || x.w) : (x.w || x.s);
  },
  sentence: (x) => (x == null ? '' : typeof x === 'string' ? x : x.s || x.w),
};
