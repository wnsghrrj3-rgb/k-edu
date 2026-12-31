/* step.js 가 화면 안에 물려 쓰는 글 — 행동 하나를 하고(__do), 지금 화면을 글로 말한다(__see). 답은 말하지 않는다. */
(function () {
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
  window.__log = [];
  const tell = (l) => typeof l === 'string' ? l : l.t + (l.count ? ' (같이 세기: ' + l.count.words.join(', ') + ')' : l.hi ? ' (밝힘: ' + l.hi.words.join(', ') + ')' : l.seq ? ' (차례: ' + l.seq.steps.join(' → ') + ')' : '');
  const p0 = KT2L.box.play;
  KT2L.box.play = function (ls, cb, more) { (ls || []).filter(Boolean).forEach(l => window.__log.push(tell(l))); return p0.call(this, ls, cb, more); };
  const need = (e, m) => { if (!e) throw new Error(m); return e; };
  const hit = (q, m) => need($('#kt2-paper ' + q), m || '지금 화면에 그 칸이 없음').click();
  const chk = () => { const b = $('#kt2-paper [data-lact="check"]'); if (b) b.click(); };
  window.__do = function (a) {
    window.__SETTLE(); window.__log = [];
    const m = /^(\S+)\s*(.*)$/.exec(a), v = m[2].trim(), list = v.split(/\s*,\s*/), pair = (f) => list.forEach(x => { const [i, j] = x.split('-'); f(i - 1, j - 1); });
    if ($('#kt2-paper .lw.wk-wait') && /^(고르기|모두|수|분수|잇기|담기|차례|정답보기)$/.test(m[1])) throw new Error('지금은 말풍선의 작은 물음에 먼저 답해야 함(큰 답 칸은 흐려져 있음)');
    switch (m[1]) {
      case '다음': KT2L.next(); break;
      case '이전': KT2L.prev(); break;
      case '보기': need($$('#wk-ctl .wk-ch').find(x => x.textContent.trim() === v), '그런 보기가 없음. 지금 보기: ' + $$('#wk-ctl .wk-ch').map(x => x.textContent).join(' | ')).click(); break;
      case '고르기': hit('.lopt[data-i="' + (v - 1) + '"]'); break;
      case '모두': { const want = list.map(n => n - 1); $$('#kt2-paper .lw .lopt').forEach(e => { const i = +e.dataset.i; if (e.classList.contains('on') !== want.includes(i)) hit('.lopt[data-i="' + i + '"]'); }); chk(); break; }
      case '수': case '분수': { const ins = $$('#kt2-paper .lw .lw-in'); if (ins.length !== list.length) throw new Error('칸이 ' + ins.length + '개임'); ins.forEach((e, i) => { e.value = list[i]; e.dispatchEvent(new Event('input', { bubbles: true })); }); hit('[data-lact="check"]'); break; }
      case '잇기': pair((i, j) => { hit('[data-lact="ml"][data-i="' + i + '"]'); hit('[data-lact="mr"][data-i="' + j + '"]'); }); chk(); break;
      case '담기': pair((i, j) => { hit('[data-lact="si"][data-i="' + i + '"]'); hit('[data-lact="sb"][data-b="' + j + '"]'); }); chk(); break;
      case '차례': list.forEach(n => hit('[data-lact="oi"][data-i="' + (n - 1) + '"]')); chk(); break;
      case '도와줘': need($('#wk-ctl .wk-help:not(.wk-hint)'), '도움 단추가 지금 없음').click(); break;
      case '앞의말': need($('#wk-ctl [data-wk="hint"],#wk-ctl [data-wk="back"]'), '「앞의 말」 단추가 지금 없음').click(); break;
      case '다했어요': need($('#wk-ctl [data-wk=did]'), '그런 단추가 지금 없음').click(); break;
      case '가만히': KT2L.wkStall(); break;
      case '정답보기': hit('[data-lact="show"]'); break;
      case '수준': need($$('.lv-tabs button').find(b => b.dataset.k === v || b.textContent.includes(v)), '그런 단추가 없음').click(); break;
      case '펼치기': { const n = $$('#kt2-paper [data-act=flip]').length; for (let i = 0; i < n; i++) { const e = $$('#kt2-paper [data-act=flip]')[i]; if (e) e.click(); } break; } // 하나를 누르면 장이 다시 그려지므로 그때마다 새로 찾는다
      case '캡처': break;
      default: throw new Error('모르는 행동: ' + a);
    }
    window.__SETTLE(); return { 말: window.__log.slice() };
  };
  // 화면 글 — 가려진 것은 빼고, 그림은 그림 속 글만
  function read(n) {
    if (n.nodeType === 3) return n.nodeValue; if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.tagName)) return '';
    const c = n.classList; if (n.isConnected && getComputedStyle(n).display === 'none') return ''; if (c.contains('wk-hide') || c.contains('wk-hidep')) return ''; if (c.contains('wk-mask')) return ' [가려짐] ';
    if (n.tagName.toLowerCase() === 'svg') { const t = [...n.querySelectorAll('text')].map(x => x.textContent).join(' '); return ' [그림' + (t ? ': ' + t : '') + '] '; }
    if (n.tagName === 'INPUT') return ' [빈칸' + (n.value ? ' ' + n.value : '') + '] '; const s = [...n.childNodes].map(read).join(''), mark = n.tagName === 'BUTTON' || c.contains('lopt');
    return mark ? ' [' + s.trim() + '] ' : /^(DIV|P|LI|H1|H2|H3|TR|TD)$/.test(n.tagName) ? ' ' + s + ' ' : s;
  }
  window.__see = function () {
    const lw = $('#kt2-paper .lw'), pt = $$('#kt2-paper .wk-pt').map(e => read(e).replace(/\s+/g, ' ').trim().slice(0, 60));
    return { 장: (KT2L.idx + 1) + ' / ' + KT2L.slides.length, 장_제목: String(KT2L.cur().data.title || '').replace(/\*\*/g, ''), 말풍선_마지막_줄: KT2L.box.last, 짚은_곳: pt.length ? pt : undefined, 보기: $$('#wk-ctl .wk-ch').map(x => x.textContent), 단추: $$('#wk-ctl button:not(.wk-ch)').map(x => x.textContent.trim()).filter(Boolean), 답칸: !lw ? undefined : lw.classList.contains('wk-wait') ? '흐려져 있음(작은 물음에 먼저 답하기)' : '열려 있음', 화면: read($('#kt2-paper')).replace(/\s+/g, ' ').trim().slice(0, 1500) };
  };
})();
