// 부모 화면의 「우리 집 목소리」(83번 10절): 낱말 책의 낱말과 옛이야기의 문장을 한 줄씩 녹음 · 다시 하기 · 들어 보기 · 모두 지우기
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import * as K from '../course/course.js?v=75';
import * as Fam from '../voice/family.js?v=75';
import * as Mic from '../voice/mic.js?v=75';
import { load, taleSay } from '../tales/tales.js?v=75';
const { V } = F, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), WORD = 5000, LINE = 15000;
export async function family(P, t, back) {
  await Fam.open(); const w = S.words(), G = K.WD.themes.map((h) => [h.name, K.WD.list.filter((x) => x.th === h.id && w.m[x.id]).map((x) => [x.ko, x.ko])]).filter(([, l]) => l.length), T = []; for (let b = 1; b <= S.READY.tales; b++) { const B = await load(b); T.push([B.title, B.scenes.flatMap((s) => s.ko.map((x) => [taleSay(x), x]))]); } F.chk(t);
  const SPEC = [], btn = (i) => { const h = Fam.has(SPEC[i][0]); return `<button type="button" data-rec="${i}">${h ? '다시 하기' : '녹음'}</button><button type="button" class="soft" data-hear="${i}">들어 보기</button>`; };
  const row = ([s, x]) => { const i = SPEC.push([s, x]) - 1; return `<li class="${Fam.has(s) ? 'has' : ''}" data-i="${i}"><span>${esc(x)}</span><em></em><p>${btn(i)}</p></li>`; }, part = ([n, l]) => `<details><summary>${esc(n)}</summary><ul class="fam">${l.map(row).join('')}</ul></details>`;
  P.innerHTML = `<div class="pin"><p><button type="button" class="soft" data-back>부모 화면으로</button></p><h2>우리 집 목소리</h2><p>녹음한 줄은 아이 화면에서 엄마 아빠 목소리로 나와요. 녹음하지 않은 줄은 원래 목소리로 나와요.</p><p class="sub">녹음은 이 기기에만 남아요. 어디에도 보내지 않아요.</p><p class="note" role="status" hidden></p>
    <section><h3>낱말 책의 낱말</h3>${G.length ? G.map(part).join('') : '<p>아이가 오늘의 낱말을 만나면 여기에 낱말이 생겨요.</p>'}</section><section><h3>옛이야기의 문장</h3>${T.map(part).join('')}</section>
    <section><p>녹음한 줄 <b data-n>${Fam.count()}</b>개</p><p><button type="button" class="soft" data-wipe${Fam.count() ? '' : ' disabled'}>모두 지우기</button></p></section></div>`; P.scrollTop = 0;
  const note = (s) => { const e = P.querySelector('.note'); e.textContent = s; e.hidden = !s; }, fresh = () => { P.querySelector('[data-n]').textContent = Fam.count(); const z = P.querySelector('[data-wipe]'); z.disabled = !Fam.count(); z.textContent = '모두 지우기'; z.classList.remove('warn'); };
  let rec = null, sure = false;
  await new Promise((done) => { const h = async (ev) => {
    const q = ev.target.closest('button'); if (!q) return; ev.stopPropagation();
    if ('back' in q.dataset) { if (rec) rec.stop(); V.stop(); P.removeEventListener('click', h, true); return done(); }
    if (q.dataset.hear) { if (rec) return; V.stop(); V.say(SPEC[+q.dataset.hear][0]); return; }
    if ('wipe' in q.dataset) { if (rec) return; if (!sure) { sure = true; q.textContent = '녹음한 목소리가 모두 지워져요. 정말 지울까요?'; q.classList.add('warn'); return; } sure = false; await Fam.clear(); P.querySelectorAll('li.has').forEach((e) => { e.classList.remove('has'); e.querySelector('p').innerHTML = btn(+e.dataset.i); }); fresh(); return note('모두 지웠어요.'); }
    if (!q.dataset.rec) return; if (rec) { if (rec.i === +q.dataset.rec) rec.stop(); return; }
    const i = +q.dataset.rec, li = q.closest('li'), em = li.querySelector('em'); note(''); sure = false; V.stop(); rec = { i, stop() {} }; const r = await Mic.record(SPEC[i][0].startsWith('tale:') ? LINE : WORD);
    if (!r) { rec = null; return note('마이크를 쓸 수 없어요. 브라우저의 마이크 허락을 확인해 주세요.'); } rec.stop = r.stop; q.textContent = '멈추기'; q.classList.add('warn'); em.textContent = '듣고 있어요';
    const b = await r.done; em.textContent = ''; let ok = false; try { ok = b && await Fam.put(SPEC[i][0], b); } catch (e) { note('이 기기에 남기지 못했어요.'); rec = null; li.querySelector('p').innerHTML = btn(i); return; }
    rec = null; li.classList.toggle('has', Fam.has(SPEC[i][0])); li.querySelector('p').innerHTML = btn(i); fresh(); if (!ok) return note('소리가 들리지 않았어요. 다시 해 볼까요?'); if (P.isConnected && P.contains(li)) V.say(SPEC[i][0]);
  }; P.addEventListener('click', h, true); }); back();
}
