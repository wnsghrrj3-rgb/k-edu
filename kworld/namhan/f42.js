/* 남한산성 · f42 — 자리 잡이(도우미가 채운다). 한 줄 가운데 슬래시 두 개 주석 금지. */
export default function f42(c) {
  const { S, pad, PLACES, endChapter, say } = c;
  const v0 = JSON.parse(JSON.stringify(S.v)), t0 = JSON.parse(JSON.stringify(S.tags));
  const ch = { title: '자리', place: '행궁 앞', when: 'f42', goal: '아직 만드는 중', len: 60, idle: '' };
  const st = { ph: 'walk', done: false }; ch.st = st;
  const X = PLACES.palace.x, Z = PLACES.palace.z + 21.5; S.px = X + 4; S.pz = Z + 4;
  pad('go', X, Z, 0xffcf4d, 2.4);
  ch.start = () => { say('노란 고리로', 'w0', 2); c.kingCmd('(자리 잡이)'); };
  ch.tasks = () => [{ id: 'go', t: '노란 고리로 간다', req: true, done: () => st.done, at: () => [X, Z], how: '노란 고리에 가만히 서기', tag: '🏛' }];
  ch.job = () => (!st.done && Math.hypot(S.px - X, S.pz - Z) < 2.6 ? { key: 'go', label: '🏛 선다', need: 0.6, fn: fin } : null);
  function fin() { st.done = true; S.tags.diary = { ...(S.tags.diary || {}), f42: 'f42 — (자리 잡이)' }; S.tags.kline = { ...(S.tags.kline || {}), f42: ['임금(자리 잡이)', '나(자리 잡이)'] }; endChapter({ head: '자리 잡이', v0, t0, lines: ['아직 만드는 중'] }); }
  ch.update = () => {}; ch.tags = () => {}; ch.mini = () => {}; ch.dispose = () => {};
  return ch;
}
