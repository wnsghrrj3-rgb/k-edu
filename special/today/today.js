// 오늘 한 것 한 장(지하철 묶음 설계 2.2): 이 창에서 한 판들(시연 기억의 runs)을 종이 한 장으로 보여 준다.
// 적어 두지 않는다. 창을 닫으면 없다. 밖으로 보내지 않는다. 숫자 점수 · 그래프 · 등수 · 걸린 시간이 없다.
// 단추 둘: 「인쇄」 · 「글로 복사」(선생님이 자기 기록에 붙일 수 있는 글).
import { demo } from '../js/demo.js?v=8';
import { SCENES, sceneOf } from '../js/learns.js?v=2';
import { STAIR_NAME, HELP_NAME } from '../js/stairs.js?v=1';
import { copyText } from '../js/setup.js?v=2';

const $ = (id) => document.getElementById(id), el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); kids.forEach((k) => e.append(k)); return e; };
const TIMES = ['', '한 번', '두 번', '세 번', '네 번', '다섯 번'], times = (n) => TIMES[n] || '여러 번';
const runs = demo.get().runs.filter((r) => sceneOf(r) && Array.isArray(r.steps) && r.steps.length);
const d = new Date(), DATE = `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
const top = (r) => Math.max(0, ...r.steps.map((s) => s.help || 0));
const keyOf = (r) => r.scene + (r.kind ? ':' + r.kind : '');

// 판 하나에서 읽는 것: 맞춘 것 한 줄 · 단계마다 도움의 이름 · 스스로 고른 것 · 물어본 것 · 쉰 것
const whatOf = (r) => r.what || (r.names && r.names.length ? `${r.names.join(' · ')} 사기` : r.name || '');
const choseOf = (r) => { const out = []; for (const c of r.chose || []) if (c.got) out.push(c.name || c.gotName || ''); return out.filter(Boolean); };
const askedOf = (r) => [...new Set(r.steps.filter((s) => s.asked && s.q).map((s) => `「${s.q}」`))];
function lineOf(r) {
  const S = sceneOf(r), steps = r.steps.map((s) => ({ name: S.step(s) || '', help: Math.max(0, Math.min(3, s.help || 0)) })).filter((s) => s.name);
  const more = []; const ch = (r.picked && r.picked.length ? r.picked : choseOf(r)); if (ch.length) more.push(['스스로 고른 것', ch.join(' · ')]); else if ((r.chose || []).some((c) => c.got)) more.push(['스스로 고른 것', '있음']);
  if (r.notThis) more.push(['스스로 정한 것', '다른 버스를 보냄']);
  const as = askedOf(r); if (r.loud) as.push('「시끄러워요」'); if (as.length) more.push(['물어본 것 · 말한 것', as.join(' ')]);
  if (r.rest) more.push(['쉰 것', times(r.rest)]);
  return { S, name: S.name, stair: STAIR_NAME[r.stair] || '', what: whatOf(r), steps, more };
}
// 다음에 해 볼 것: 장면마다 한 줄(계단의 규칙이 만든다). 같은 장면 · 같은 계단을 두 판 이어서 했을 때만 올리거나 내리자고 한다
function nextOf(k) {
  const rs = runs.filter((r) => keyOf(r) === k), a = rs[rs.length - 1], b = rs[rs.length - 2], st = a.stair || 0, same = b && (b.stair || 0) === st;
  if (same && st && st < 3 && top(a) <= 1 && top(b) <= 1) return `다음에는 「${STAIR_NAME[st + 1]}」 계단으로 해 볼까요.`;
  if (same && st > 1 && top(a) >= 3 && top(b) >= 3) return `다음에는 「${STAIR_NAME[st - 1]}」 계단으로 해 볼까요.`;
  return st ? `「${STAIR_NAME[st]}」 계단으로 한 번 더 해 봐요.` : '같은 방법으로 한 번 더 해 봐요.';
}
const keys = [...new Set(runs.map(keyOf))], L = runs.map(lineOf);

// ── 종이
const sheet = $('sheet');
sheet.append(el('header', {}, [el('h2', { textContent: '오늘 한 것' }), el('span', { className: 'date', textContent: DATE }), el('span', { className: 'name' }, ['이름', el('i')])]));
if (!L.length) sheet.append(el('div', { className: 'none' }, [el('div', { textContent: '아직 이 창에서 한 판이 없어요.' }), el('div', { textContent: '장면을 한 판 끝까지 하면 여기에 나와요.' }), el('a', { href: '../scenes/', textContent: '장면 하러 가기' })]));
L.forEach((x) => {
  const ul = el('ul', { className: 'steps' }, x.steps.map((s) => el('li', { className: 'h' + s.help }, [el('b', { textContent: s.name }), el('span', { textContent: HELP_NAME[s.help] })])));
  const more = x.more.length ? [el('p', { className: 'more' }, x.more.flatMap(([k, v], i) => [...(i ? ['  ·  '] : []), el('b', { textContent: k + ' ' }), v]))] : [];
  sheet.append(el('section', { className: 'run' }, [el('img', { src: '../' + x.S.pic, alt: '' }), el('div', {}, [el('h3', {}, [x.name, ...(x.stair ? [el('small', { textContent: '계단 ' + x.stair })] : [])]), ...(x.what ? [el('p', { className: 'what', textContent: x.what })] : []), ul, ...more])]));
});
if (L.length) {
  sheet.append(el('section', { className: 'sec', id: 'learn' }, [el('h3', { textContent: '배우는 것' }), el('ul', {}, keys.map((k) => el('li', {}, [el('b', { textContent: SCENES[k] ? SCENES[k].name + ': ' : '' }), (SCENES[k] || SCENES[k.split(':')[0]]).learn.join(' · ')])))]));
  sheet.append(el('section', { className: 'sec', id: 'next' }, [el('h3', { textContent: '다음에 해 볼 것' }), el('ul', {}, keys.map((k) => el('li', {}, [el('b', { textContent: (SCENES[k] || SCENES[k.split(':')[0]]).name + ': ' }), nextOf(k)])))]));
  sheet.append(el('p', { className: 'foot', textContent: '도움의 이름: 혼자(도움 없이) · 살짝 알려 줌(누를 곳이 밝아짐) · 길을 알려 줌(발자국과 짧은 말) · 먼저 보여 줌(본보기). 화면에서 연습한 것입니다. 진짜 그곳은 화면과 다릅니다.' }));
}

// ── 글로 복사: 종이와 같은 것을 글로
function asText() {
  const out = [`오늘 한 것 (${DATE})`, '이름: '];
  L.forEach((x, i) => { out.push('', `${i + 1}. ${x.name}${x.stair ? ` (계단 ${x.stair})` : ''}`); if (x.what) out.push(`   ${x.what}`); out.push('   ' + x.steps.map((s) => `${s.name}: ${HELP_NAME[s.help]}`).join(' / ')); for (const [k, v] of x.more) out.push(`   ${k}: ${v}`); });
  if (L.length) { out.push('', '배우는 것'); for (const k of keys) { const S = SCENES[k] || SCENES[k.split(':')[0]]; out.push(`- ${S.name}: ${S.learn.join(' · ')}`); } out.push('', '다음에 해 볼 것'); for (const k of keys) out.push(`- ${(SCENES[k] || SCENES[k.split(':')[0]]).name}: ${nextOf(k)}`); }
  return out.join('\n');
}
const toast = (t) => { const b = $('toast'); b.textContent = t; b.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => b.classList.remove('on'), 2200); };
$('print').onclick = () => window.print();
$('copy').onclick = async () => { const t = asText(), ok = await copyText(t); if (ok) toast('글을 복사했어요'); else { const r = $('raw'); r.value = t; r.classList.add('on'); r.focus(); r.select(); toast('아래 칸의 글을 길게 눌러 복사해 주세요'); } };
// 돌아가기: 온 곳이 이 사이트 안이면 그리로
$('up').onclick = (e) => { let same = false; try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (_) { same = false; } if (same && history.length > 1) { e.preventDefault(); history.back(); } };
window.__today = { text: asText, runs: L.length };
