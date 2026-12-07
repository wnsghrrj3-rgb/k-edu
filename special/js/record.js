// 기록. 아이가 단계를 하나 해낼 때마다 한 줄을 기기 안(localStorage)에 남긴다. 밖으로 보내지 않는다.
// 맞았다 · 틀렸다가 아니라 「어느 정도의 도움으로 해냈는지」를 남긴다. 영상과 음성은 남기지 않는다.
//
// 한 줄의 모양 (v: 1)
//   공통   v, kind, child(프로필 id), t(ISO 시각), day('YYYY-MM-DD', 기기 시각), dow(0 일 ~ 6 토), hour(0~23),
//          slot('오전' | '점심' | '오후'), area('story' | 'wash' | 'greet' | 'meal' | 'feel'), step(예: 'meal.3')
//   kind: 'step'    단계를 하나 해냄
//          help     도움 수준 0 혼자 / 1 밝힘 / 2 안내 / 3 본보기
//          rtMs     안내가 나온 뒤(안내가 없었으면 단계가 열린 뒤) 누르기까지 걸린 시간. 쉬는 동안과 판이 열린 동안은 뺀다
//          mode     표현 방식 'tap' 누르기 / 'speech' 말 / 'card' 카드 / 'gesture' 동작 / 'skip' 「다음」 버튼으로 넘어감
//          rest     이 단계에서 쉬기를 누른 횟수
//          thermo   이 단계에서 마지막으로 고른 감정 온도계 단계(1~5). 고르지 않았으면 null
//          sense    그때의 감각 설정 { sound, motion, color, speed, express, praise }
//          extra    그 밖(일반화 「변화」가 켜져 있었는지, 돌발 상황 이름 등). 없으면 빠진다
//   kind: 'rest'    쉬기를 누름 (어느 단계에서 눌렀는지). sense 포함
//   kind: 'thermo'  감정 온도계를 고름. level(1~5), sense 포함
//
// 쓰는 법 (활동 쪽)
//   rec.begin('meal', 'meal.3')        단계가 열릴 때
//   rec.cue()                          도움(밝힘 · 안내 · 본보기)이 나올 때마다. 반응 시간을 여기서부터 다시 잰다
//   rec.done({ help: 1, mode: 'tap' }) 해냈을 때 → 한 줄이 남는다
//   rec.thermo(3)                      감정 온도계에서 고를 때(5단계)
// 읽는 법 (교사 화면)
//   rec.lines(childId)   그 아이의 모든 줄      rec.children()   기록이 있는 아이 id 들
//   rec.put(childId, lines)  시연용 기록 넣기   rec.clear(childId)   rec.exportAll()  내보내기용 객체

const KEY = 'kedu-sp:log:v1:';
const pad = (n) => String(n).padStart(2, '0');

export function stamp(d = new Date()) {
  const hour = d.getHours();
  return {
    t: d.toISOString(),
    day: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    dow: d.getDay(),
    hour,
    slot: hour < 12 ? '오전' : hour < 14 ? '점심' : '오후',
  };
}

function read(child) {
  try { return JSON.parse(localStorage.getItem(KEY + child)) || []; } catch (e) { return []; }
}
function write(child, lines) {
  try { localStorage.setItem(KEY + child, JSON.stringify(lines)); return true; } catch (e) { return false; }
}

export function createRecorder(frame, sense, now = () => performance.now()) {
  let cur = null;        // 지금 열려 있는 단계
  let pausedAt = null;   // 쉬거나 판이 열린 때
  const fns = [];

  const add = (line) => {
    const p = sense.child();
    if (!p) return null; // 아이가 들어와 있지 않으면 남기지 않는다
    const full = { v: 1, ...line, child: p.id, ...stamp(), sense: sense.get() };
    const lines = read(p.id);
    lines.push(full);
    write(p.id, lines);
    fns.forEach((fn) => fn(full));
    return full;
  };
  const here = () => (cur ? { area: cur.area, step: cur.step } : { area: (frame.where().activity || {}).id || frame.where().kind, step: null });

  frame.on('pause', () => { if (pausedAt == null) pausedAt = now(); });
  frame.on('resume', () => {
    if (pausedAt == null || frame.paused()) return;
    if (cur) cur.from += now() - pausedAt; // 멈춰 있던 시간은 반응 시간에서 뺀다
    pausedAt = null;
  });
  frame.on('rest', (e) => {
    if (!e.on) return;
    if (cur) cur.rest += 1;
    add({ kind: 'rest', ...here() });
  });

  return {
    on: (fn) => { fns.push(fn); },
    begin(area, step, extra) {
      cur = { area, step, from: now(), rest: 0, thermo: null, extra: extra || null };
    },
    cue() { if (cur) cur.from = now(); },
    done({ help = 0, mode = 'tap', extra } = {}) {
      if (!cur) return null;
      const end = pausedAt == null ? now() : pausedAt;
      const line = {
        kind: 'step', area: cur.area, step: cur.step,
        help, rtMs: Math.max(0, Math.round(end - cur.from)), mode,
        rest: cur.rest, thermo: cur.thermo,
      };
      const ex = { ...(cur.extra || {}), ...(extra || {}) };
      if (Object.keys(ex).length) line.extra = ex;
      cur = null;
      return add(line);
    },
    thermo(level) {
      if (cur) cur.thermo = level;
      return add({ kind: 'thermo', level, ...here() });
    },
    current: () => (cur ? { ...cur } : null),
    lines: read,
    put: write,
    clear: (child) => { try { localStorage.removeItem(KEY + child); } catch (e) { /* 없음 */ } },
    children: () => Object.keys(localStorage).filter((k) => k.startsWith(KEY)).map((k) => k.slice(KEY.length)),
    exportAll() {
      const out = { v: 1, made: new Date().toISOString(), profiles: sense.profiles(), lines: {} };
      for (const p of out.profiles) out.lines[p.id] = read(p.id);
      return out;
    },
  };
}
