// 부모 화면 — 두 자리 덧셈을 맞히면 열린다. 오늘 세 줄 · 어디까지 · 더 쉽게/어렵게 · 카드 쓰기 · 소리 · 처음부터 다시 · 의견 한 줄.
// 점수 · 틀린 횟수 · 걸린 시간은 보여 주지 않는다. 덜 익힌 것은 「조금 더 익히는 중」이라고만 적는다.
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import * as K from '../course/course.js?v=75';
import { threeLines, charmSvg } from '../day/parts.js?v=75';
import * as Fam from '../voice/family.js?v=75';
import * as Mic from '../voice/mic.js?v=75';
import { family } from './family.js?v=75';
import { loadSteps, stepsBlock, stepTap } from './steps.js?v=75';
import { wordsBlock } from './spiral.js?v=75';
const { J, V, Place, mk } = F; const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const until = (el, f) => new Promise((r) => { const h = (e) => { const v = f(e); if (v) { el.removeEventListener('click', h); r(v); } }; el.addEventListener('click', h); });
const HOUSE = new URL('../', import.meta.url).pathname, tail = () => { const k = location.search.split(/[?&]/).filter((x) => /^(day|speed|nogl)\b/.test(x)).join('&'); return k ? '?' + k : ''; };
export async function parent(t, { go }) {
  F.clearUI(); Place.show('living', { weather: 'sunny' }); Place.sleepToys(); J.dog.x = -300; F.guide(''); const steps = loadSteps();
  for (let ok = false; !ok;) {
    const a = R(12, 48), b = R(11, 49), s = a + b, set = new Set([s]); while (set.size < 4) set.add(s + [-11, -10, -2, -1, 1, 2, 10, 11][R(0, 7)]); const e = mk('div', 'pline ask gate', 640, 380, `<h3>엄마 아빠만 들어가요</h3><p class="sum">${a} + ${b} = ?</p><div class="qr">${[...set].sort((x, y) => x - y).map((n) => `<button type="button" data-n="${n}"${n === s ? ' data-want="1" data-tap="1"' : ''}>${n}</button>`).join('')}</div>`);
    const n = await until(e, (ev) => { const q = ev.target.closest('[data-n]'); return q && q.dataset.n; }); F.chk(t); e.remove(); ok = +n === s;
  }
  await steps; F.chk(t); const st = S.get(); const P = mk('div', 'psheet', 640, 392, ''); let note = '';
  const draw = () => {
    const d = st.today && (st.today.plan.some((x) => x.done) || S.slotsOf(st.today).some((x) => S.slotDone(x))) ? st.today : st.last, L = threeLines(d), here = d === st.today; const row = (s) => { const c = K.C[s][Math.min(st.pos[s], K.C[s].length - 1)], all = K.stagesOf(s), i = all.indexOf(c.stage), can = K.C[s].slice(0, st.pos[s]).filter((x) => st.stickers.includes(x.id) && !st.hard.includes(x.id)).slice(-4).map((x) => x.can), hard = st.hard.filter((x) => x[0] === s).map((x) => K.cell(x).name);
      return `<section class="lv" data-s="${s}"><h4>${K.NAME[s]} <span>${i + 1}단계 · ${esc(K.STAGES[c.stage])}</span></h4><div class="bar" aria-label="${all.length}단계 가운데 ${i + 1}단계">${all.map((_, k) => `<i class="${k < i ? 'on' : k === i ? 'now' : ''}"></i>`).join('')}</div>${can.length ? `<p><b>할 수 있게 된 것</b> ${esc(can.join(' · '))}</p>` : '<p>이제 시작이에요.</p>'}${hard.length ? `<p><b>조금 더 익히는 중</b> ${esc(hard.join(' · '))}</p>` : ''}<div class="lvb"><button type="button" data-lv="-1"${i ? '' : ' disabled'}>더 쉽게</button><button type="button" data-lv="1"${i < all.length - 1 ? '' : ' disabled'}>더 어렵게</button></div></section>`; };
    P.innerHTML = `<div class="pin"><h2>${st.name ? esc(st.name) + '의 ' : ''}부모 화면</h2>${note ? `<p class="note">${esc(note)}</p>` : ''}
    <section><h3>${here || !d ? '오늘' : '지난번'}${d ? ` <span>${d.n}일째</span>` : ''}</h3>${L ? `<dl><dt>오늘</dt><dd>${esc(L.today)}</dd><dt>${L.mid}</dt><dd>${esc(L.home)}</dd><dt>이렇게 칭찬해 주세요</dt><dd>${esc(L.praise)}</dd></dl>${d.plan.some((x) => x.done) ? `<details><summary>놀이마다 집에서 해 볼 것</summary>${d.plan.filter((x) => x.done).map((x) => `<p><b>${esc(K.cell(x.id).name)}</b> ${esc(K.cell(x.id).home)}</p>`).join('')}</details>` : ''}<p><a class="btn" href="${HOUSE}print/${tail()}">따라 쓰기 한 장 인쇄</a> <a class="btn" href="${HOUSE}print/${tail() ? tail() + '&' : '?'}letters=">글자 공책 인쇄</a></p>` : '<p>오늘의 놀이를 하고 나면 여기에 세 줄이 적혀요.</p>'}</section>
    ${stepsBlock()}
    <h3>집에 있던 놀이는 어디까지 왔나요</h3><div class="lvs">${wordsBlock()}${row('N')}${row('H')}${row('E')}</div>
    ${st.charms.filter((c) => c[0] !== 'L').length ? `<section><h3>목줄 장식과 칭찬장</h3><div class="chs">${st.charms.filter((c) => c[0] !== 'L').map((c) => `<a href="${HOUSE}print/${tail() ? tail() + '&' : '?'}cert=${c}"><span>${charmSvg(c)}</span>${esc(K.NAME[c[0]])} ${c.slice(1)}단계</a>`).join('')}</div><p class="sub">누르면 인쇄할 수 있는 칭찬장이 나와요.</p></section>` : ''}
    <section><details><summary>글자표와 이름</summary><p>아이 화면에서는 글자의 이름을 말하지 않고 소리로만 들려줘요.</p><p>${K.LET.filter((l) => !l.up).map((l) => `${l.ch} ${l.name}`).join(' · ')}</p></details></section>
    <section class="set"><h3>맞추기</h3><label><input type="checkbox" data-write${st.write ? ' checked' : ''}> 낱말을 읽고 쓰는 날에 손가락으로 따라 쓰기</label><label><input type="checkbox" data-gana${st.gana ? ' checked' : ''}> 글자 방에서 가나다 차례로 보기</label>${Mic.can() ? `<label><input type="checkbox" data-echo${st.echo ? ' checked' : ''}> 따라 말하기(마이크). 아이가 말하면 원래 소리와 아이 소리를 이어 들려주고, 녹음은 바로 버려요</label>` : ''}<label>소리 크기 <input type="range" min="0" max="100" step="5" value="${Math.round(st.vol * 100)}" data-vol></label><label>아이 이름 <input type="text" maxlength="5" value="${esc(st.name)}" data-name></label><label><input type="checkbox" data-consent${st.consent ? ' checked' : ''}> 이 기기에 놀이 기록 남기기</label>${st.consent && Mic.can() ? '<p><button type="button" class="soft" data-family>우리 집 목소리</button></p>' : ''}<p><button type="button" class="soft" data-reset>처음부터 다시</button></p></section>
    <section><h3>의견 한 줄</h3><p class="op"><input type="text" maxlength="200" placeholder="해 보니 어땠나요?" data-op><button type="button" data-send>저장</button></p>${st.notes.length ? `<ul>${st.notes.slice(-5).map((x) => `<li>${esc(x.t)}</li>`).join('')}</ul><p><button type="button" class="soft" data-copy>모두 복사</button></p>` : ''}<p class="sub">의견은 이 기기에만 남아요. 복사해서 보내 주세요.</p></section>
    <footer><p>케이키즈는 강아지 조림이와 하루 세 가지 놀이로 여섯 방의 것을 하나씩 만나는 곳이에요.</p><p><a href="${HOUSE}lab/">놀이 방법 견본판</a> · <a href="/kids/isle/">예전 섬 놀이</a></p></footer></div>`; note = '';
  };
  const re = () => { const y = P.scrollTop; draw(); P.scrollTop = y; }; draw(); let asked = 0;
  let off = false; P.addEventListener('change', async (e) => { const q = e.target; if (q.matches('[data-echo]')) { if (q.checked && !(await Mic.ask())) { q.checked = false; note = '마이크를 쓸 수 없어서 켜지 못했어요. 브라우저의 마이크 허락을 확인해 주세요.'; st.echo = false; S.save(); draw(); P.scrollTop = 0; return; } st.echo = q.checked; } else if (q.matches('[data-write]')) st.write = q.checked; else if (q.matches('[data-gana]')) st.gana = q.checked; else if (q.matches('[data-writelow]')) st.writeLow = q.checked; else if (q.matches('[data-twice]')) st.twice = q.checked; else if (q.matches('[data-vol]')) { st.vol = +q.value / 100; V.setVolume(st.vol); F.sfx('spark'); } else if (q.matches('[data-name]')) { st.name = q.value.replace(/[^가-힣]/g, ''); q.value = st.name; } else if (q.matches('[data-consent]')) { if (!q.checked && Fam.count() && !off) { off = true; q.checked = true; note = '끄면 녹음한 우리 집 목소리도 함께 지워져요. 그래도 끄려면 한 번 더 눌러 주세요.'; draw(); P.scrollTop = 0; return; } off = false; if (!q.checked) await Fam.clear(); S.consent(q.checked); if (q.checked) await Fam.open(); re(); } S.save(); });
  P.addEventListener('click', async (e) => {
    const q = e.target.closest('button'); if (!q) return;
    if (q.dataset.st) { const y = P.scrollTop; const m = stepTap(q); draw(); P.scrollTop = y; P.querySelector('.stp .sub').insertAdjacentHTML('afterend', `<p class="note">${esc(m)}</p>`); }
    else if (q.dataset.wl) { const m = S.tuneWords(+q.dataset.wl); note = { fast: '이번 바퀴의 낱말을 빠르게 지나가요. 하루에 한 주씩, 틀린 낱말만 찬찬히 만나요.', easy: '새 낱말을 하루에 하나 줄이고, 한 주를 더 길게 해요.', '': '낱말을 보통 빠르기로 해요.' }[m]; draw(); P.scrollTop = 0; }
    else if (q.dataset.lv) { const s = q.closest('[data-s]').dataset.s, mid = st.today && !st.today.done && S.doneGames(st.today); const g = S.level(s, +q.dataset.lv); note = `${K.NAME[s]}을 ${+g.slice(1)}단계로 옮겼어요. ${mid || (st.today && st.today.done) ? '다음 날부터' : '오늘 놀이부터'} 그 단계로 해요.`.replace('영어을', '영어를').replace('수을', '수를'); draw(); P.scrollTop = 0; }
    else if ('reset' in q.dataset) { asked++; if (asked === 1) { q.textContent = Fam.count() ? '스티커와 빵과 녹음한 목소리까지 모두 지워져요. 정말 지울까요?' : '스티커와 빵까지 모두 지워져요. 정말 지울까요?'; q.classList.add('warn'); } else { await Fam.clear().catch(() => {}); S.reset(); go(''); } }
    else if ('family' in q.dataset) family(P, t, () => { draw(); }).catch(() => {});
    else if ('send' in q.dataset) { const v = P.querySelector('[data-op]').value.trim(); if (v) { st.notes.push({ t: v, n: st.n }); S.save(); re(); } }
    else if ('copy' in q.dataset) { try { await navigator.clipboard.writeText(st.notes.map((x) => x.t).join('\n')); q.textContent = '복사했어요'; } catch (x) { q.textContent = '복사하지 못했어요. 글을 길게 눌러 골라 주세요.'; } }
  });
}
