// 우리말의 바탕(단계마다 같은 것을 쓴다) — 띠 · 말 · 그림 · 낱말 글자 · 낱자 카드 · 누르기. 무대와 기억은 areas/api.js 에서만 받는다.
//   say(열쇠…)      말 줄을 차례로 들려준다(사이는 단계의 쉼). 누르면 거기서 끝난다          head({…})   글자 없는 띠 + 머리말
//   pic(이름, 너비)  그림 하나의 html. 진짜 그림(art/registry.json 의 file) → 임시 그림        kcard(이름, x, y, {…})   그림 카드
//   tap(목록, t, 가만히 있을 때)   누르기      childName() · nameTag(이름) · callName(t, 딱지)
import { area, start as open, go, HERE, F, J, Place, kit, manifest, doorOf, METHOD_NAMES } from '../api.js?v=75';
import { strokesOf, split } from '../../play/methods/strokes.js?v=75';      // 획 차례는 글자 방의 자료를 읽기만 한다
import * as T from './art/temp.js';
export { area, go, HERE, F, J, Place, kit, manifest, doorOf, T, strokesOf, split };
// 이 화면의 단계: 주소의 ?stage=N(있는 단계면 열리지 않았어도) → 아이의 단계 → 그것이 아직 안 열렸으면 열린 것 가운데 바로 아래(없으면 맨 처음)
const MAN = await manifest('ko'), HAS = Object.keys(MAN.stages).map(Number).sort((a, b) => a - b), OPEN = HAS.filter((n) => MAN.stages[n].ready), Q0 = +new URLSearchParams(location.search).get('stage'), WANT = area.stage('ko');
export const N = HAS.includes(Q0) ? Q0 : OPEN.filter((n) => n <= WANT).at(-1) || OPEN[0] || 1, STAGES = OPEN.includes(N) ? OPEN : [...OPEN, N], V = F.V, { mk, glow, wobble, sfx } = F, { leave, shuffle, hopEl, pop, move } = kit;
const HOME = new URL('./', import.meta.url).href; export const get = (f) => fetch(HOME + f, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null));
const UPTO = HAS.filter((n) => n <= N);      // 앞 단계의 낱말도 읽을 것 · 이야기에 나온다
export const [LINES, WORDS, FACES, LETTERS, ART, VO, OLD] = await Promise.all([get(`s${N}/lines.json`), get(`s${N}/words.json`), get(`s${N}/faces.json`), get(`s${N}/letters.json`), get('art/registry.json').then((r) => (r && r.items) || {}), get(`voice/s${N}/manifest.json`).then((m) => ({ files: {}, len: {}, ...m })), Promise.all(UPTO.filter((n) => n < N).map((n) => get(`s${n}/words.json`)))]);
export const lenOf = (k) => { const l = LINES.find((x) => x.id === k); return ((l && VO.len[VO.files['guide|' + l.text]]) || 1200) / 1000; };
export const W = Object.fromEntries([...OLD.flat(), ...WORDS].map((w) => [w.id, w])), KEY = {}; for (const l of LINES) if (!(l.text in KEY)) KEY[l.text] = l.id;
// 「나」는 거울 속의 얼굴. 낱말 방의 그림은 「아이」와 거의 같은데, 이 단계에서는 그 둘이 서로 보기로 나온다
if (ART['ko:me'] && W['people.1.7']) W['people.1.7'].f = 'ko:me';
export const RULE = area.rules(N), DOOR = doorOf(HERE);
export const method = (m) => (/^m\d+$/.test(m) ? METHOD_NAMES[+m.slice(1)] : m);

// 아이의 단계가 이 화면의 단계와 다르면(아직 안 연 단계 · 졸업한 아이) 기억은 바꾸지 않고 주소의 꼬리로만 맞춘다
export const stay = () => { if (area.stage(HERE) === N) return true; const q = new URLSearchParams(location.search); q.set('stage', N); location.replace(location.pathname + '?' + q); return false; };

// 이 영역의 겉모양. 틀의 frame.css 는 start() 안에서 나중에 붙으므로, 문을 연 뒤에 한 번 더 맨 뒤로 옮겨 틀의 .ui 보다 앞서게 한다
export const style = (css) => { const s = document.createElement('style'); s.dataset.ko = 1; s.textContent = css; document.head.append(s); };
export const start = (fn, o) => open((t) => { document.head.append(...document.querySelectorAll('style[data-ko]')); return fn(t); }, o);
const CSS = `.stage #guide,.stage .fx.word{display:none!important}
.wpic>.kbox{width:auto!important;height:100%;aspect-ratio:1}.kc>.aword{z-index:2}.kc.bare>.aword{background:rgba(255,255,255,.92)}.kc.off>.aword{opacity:.6}.kc.bare>.aword.lit,.kwt .aword.lit{background:#ffe07a}
.kltr{display:flex;align-items:center;justify-content:center;width:100%;height:100%}.kltr svg{flex:0 1 62%;min-width:0;overflow:visible}
.kwater{width:69cqw;height:12.4cqw;border-radius:3cqw;background:linear-gradient(#a9e0f7,#7cc8ec);box-shadow:inset 0 .6cqw 0 rgba(255,255,255,.45);pointer-events:none;z-index:1}
.kwt{pointer-events:none;z-index:905;background:#fff;border-radius:1.6cqw;padding:.5cqw 1.5cqw .6cqw;box-shadow:0 .4cqw 0 rgba(120,90,40,.22),0 0 0 .35cqw #ffd9a8;animation:pop .3s}.kwt>.wpic{display:none}.kwt>.aword{position:relative!important;left:auto!important;bottom:auto!important;transform:none!important;display:block;font-size:var(--fs)!important}
.ksl{position:absolute;transform:translate(-50%,0);z-index:3;font-size:calc(var(--w)*.115)!important;background:rgba(255,255,255,.94);bottom:auto!important}
.klt{border-radius:50%!important;background:#fff!important;box-shadow:inset 0 0 0 .75cqw var(--lc),0 .6cqw 0 rgba(120,90,40,.2)!important}.klt.glow{box-shadow:inset 0 0 0 .75cqw var(--lc),0 0 0 .7cqw #ffc62e,0 0 2.6cqw 1cqw rgba(255,206,60,.85)!important}.klt.sq{border-radius:2.4cqw!important}.klt>.lw{position:static!important;transform:none!important;width:66%;background:none!important;padding:0;display:block;line-height:0}.klt>.lw svg{width:100%;overflow:visible}.klt>.lw.lit{box-shadow:none!important;scale:1.12;filter:drop-shadow(0 0 .7cqw #ffc62e) drop-shadow(0 0 1.2cqw #ffd84d)}
.ktx{background:#fff!important;border-radius:2.2cqw!important;box-shadow:inset 0 0 0 .5cqw #ffd9a8,0 .6cqw 0 rgba(120,90,40,.2)!important;font-family:"Noto Sans KR","Malgun Gothic",sans-serif;font-weight:900;color:#3b2f25;line-height:1;white-space:nowrap;display:flex!important;align-items:center;justify-content:center;gap:.05em}.ktx .aword{position:relative!important;left:auto!important;bottom:auto!important;transform:none!important;font-size:inherit!important;display:inline-block;padding:.04em .06em}.ktx i{font-style:normal;transition:color .15s,scale .15s;display:inline-block}.ktx i.on{color:#ef6f5a;scale:1.14}

.kx{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;font-style:normal}.kx>*{grid-area:1/1}.kx .art,.kbox>.art{width:var(--w)!important}.kx .fj{width:var(--w);max-width:none!important;max-height:none!important}
.kbox{position:relative;display:block;width:100%;height:100%;overflow:hidden;border-radius:inherit}.kx.win{border-radius:50%;background:#eaf8ff;box-shadow:0 0 0 .3cqw #fff,0 0 0 .55cqw rgba(74,58,42,.35);overflow:hidden;aspect-ratio:1}.kx.win>*{transform:scale(.86)}
.kc.bare{background:none!important;box-shadow:none!important}.kc.bare .art{width:var(--w)}.kc.tint{background:#dcecf6}.kc.night{background:#27346e}.kc.mild{background:#fff7e6}
.kc.glow{box-shadow:0 0 0 .7cqw #ffc62e,0 0 2.6cqw 1cqw rgba(255,206,60,.85)!important}.kc.bare.glow{box-shadow:none!important}.kc.bare.glow>*{filter:drop-shadow(0 0 .5cqw #ffb700) drop-shadow(0 0 1cqw #ffd84d)}
.kc.off{opacity:.3;pointer-events:none;filter:saturate(.4)!important}.kc.up{transform:translate(-50%,-50%) scale(1.12);z-index:870}.kc.in{transform:translate(-50%,-50%) scale(.3)!important;opacity:0}
.hot{border-radius:2cqw;background:transparent;z-index:760}.hot.round{border-radius:50%}.hot.glow,.kc.call{animation:khot .85s ease-in-out infinite alternate}.hot.glow{box-shadow:inset 0 0 0 .55cqw #ffc62e,0 0 1.8cqw .7cqw rgba(255,206,60,.75)!important}@keyframes khot{to{scale:1.05}}
.hid{display:block;position:relative;width:100%;height:100%}.hid>i{position:absolute;left:50%;transform:translate(-50%,0);transition:all .4s cubic-bezier(.3,1.3,.5,1);display:grid;place-items:center}.hid>i{font-style:normal}.hid>.pk{top:0;width:78%;aspect-ratio:1;background:#fff;border-radius:2cqw;box-shadow:0 .4cqw 0 rgba(120,90,40,.2)}.hid>.cv{bottom:0;width:100%;height:58%}.hid>.cv .art{width:calc(var(--w)*.98)!important}.hid.op>.cv{bottom:-12%;opacity:.45;transform:translate(-50%,0) rotate(9deg) scale(.8)}.hid.op>.pk{top:9%;scale:1.12}
.kshade{filter:brightness(0) opacity(.3);display:grid;place-items:center}
.ntag{display:grid;place-items:center;width:92%;height:74%;border-radius:1.6cqw;background:#fffdf6;border:.55cqw solid #e9dcc4;color:#3b2f25;font-family:"Jua","Malgun Gothic",sans-serif;line-height:1;white-space:nowrap}.ntag.mine{border-color:#ff9a3d}
@keyframes kbeat{30%{scale:1.16;filter:drop-shadow(0 0 1.2cqw #ffd84d)}}.kbeat{animation:kbeat .4s ease-out}
.kdot{width:3.4cqw;height:3.4cqw;border-radius:50%;background:#ffc62e;border:.5cqw solid #fff;box-shadow:0 .3cqw 0 rgba(0,0,0,.15);pointer-events:none;z-index:785}
.kc{transition:transform .25s,opacity .3s}.khand{transition:none!important}.kc.carried .art,.kc.carried .kshade{scale:.62}
.half{display:block;width:100%;height:100%;overflow:hidden;position:relative}.half>*{position:absolute;top:0;width:200%!important;height:100%!important;object-fit:contain}.half.h1>*{left:-100%}
.kc.round{border-radius:50%;background:rgba(255,255,255,.82)}
.kstamp{width:7cqw;pointer-events:none;z-index:880;rotate:-14deg;animation:pop .3s}.kear{width:9.6cqw;height:9.6cqw;border-radius:50%;background:#fff;box-shadow:0 .5cqw 0 rgba(0,0,0,.1);display:grid;place-items:center}.kear svg{width:58%}
.kscene{position:absolute;inset:0;overflow:hidden;background:#cfeeff;pointer-events:none}.kscene .full,.kscene .full>*{position:absolute;inset:0;width:100%!important;height:100%!important;object-fit:cover}.kscene svg{display:block}.kscene .full svg{width:100%;height:100%}
.kwig>*{animation:kwig .5s ease-in-out}@keyframes kwig{25%{rotate:-7deg}60%{rotate:7deg}80%{rotate:-3deg}}.kjump{animation:kjump .55s ease-out}@keyframes kjump{40%{translate:0 -5cqw}}.kdash{transition:left 1.1s ease-in,top 1.1s!important}
@media (prefers-reduced-motion:reduce){.hot.glow,.kc.call{animation:none}}`;
style(CSS);

// ── 띠와 말. 1단계는 틀이 글을 숨긴다(소리로만). 2단계부터는 머리말이 띠에 글로도 보인다. 안내 줄(#guide)은 어느 단계에서도 쓰지 않는다: 답이 되는 낱말이 글로 먼저 떠 버린다
export function head(o) { const p = area.header({ area: HERE, ...o }); if (N === 1) document.querySelectorAll('.aband .hd,.aband .st').forEach((e) => e.remove()); const ic = document.querySelector('.aband .ic svg'); if (ic) ic.remove(); return p; }
export async function say(...keys) { if (window.__heard) window.__heard.push(...keys);      // 확인 도구가 읽는다
 
  keys = keys.flat().filter(Boolean); for (const [i, k] of keys.entries()) { if (i) { const m = V.mark(); await new Promise((r) => setTimeout(r, (k[0] === 'w' || keys[i - 1] === 'fb.this' ? .12 : RULE.gap) * 1000 / J.speed)); if (m !== V.mark()) return; } const m = V.mark(); await area.say(LINES, k); if (V.mark() > m + 1) return; }
}
export const rest = (t) => J.wait(RULE.gap, t);
const warm = new Set(); export function preload(keys) { LINES.filter((l) => keys.includes(l.id)).forEach((l) => { const u = VO.files['guide|' + l.text]; if (!u || warm.has(u)) return; warm.add(u); fetch(HOME + 'voice/' + u).catch(() => {}); }); }

// ── 그림
const kx = (L, w, h, names) => `<span class="kbox">${(names || []).map((n) => `<span class="aword ksl" data-word="${n.w}" style="--w:${F.pc(w)};left:${n.x * 100}%;top:${n.y * 100}%">${n.w}</span>`).join('')}${L.map(([f, x, y, k, c]) => `<i class="kx ${c || ''}" style="left:${x * 100}%;top:${y * 100}%;--w:${F.pc(k * w)}">${pic(f, k * w)}</i>`).join('')}</span>`;
const STEAM = '<svg viewBox="0 0 120 120" overflow="visible" aria-hidden="true"><path d="M38 22 q-8 -14 0 -26 M60 16 q-8 -14 0 -26 M82 22 q-8 -14 0 -26" fill="none" stroke="#b9c6d2" stroke-width="6" stroke-linecap="round"/></svg>';
export function pic(f, w = 200, h = w) {
  if (f.startsWith('ltr:')) return `<span class="kltr">${[...f.slice(4)].map((g) => glyph(g, /[가-힣]/.test(g) ? '#3b2f25' : isVowel(g) ? '#f08a1f' : '#3f86d0', 13)).join('')}</span>`;
  const r = ART[f]; if (r) { if (r.file) return `<img class="art" src="${HOME}art/${r.file}" alt="" draggable="false">`; if (r.temp && r.temp !== 'code') return pic(r.temp, w, h); }
  let m; if ((m = /^half:([01]):(.*)$/.exec(f))) return `<span class="half h${m[1]}">${pic(m[2], w * 2, h)}</span>`; if (f.startsWith('ko:')) return T.svg(f.slice(3)); if ((m = /^(plate|night):(\d)$/.exec(f))) return kx(T.EXTRA[m[1]](+m[2]), w, h); if (f.startsWith('sce:')) return kx(T.sent(f.slice(4)), w, h); if (f.startsWith('say:')) return kx(T.scene(f.slice(4)), w, h, T.nouns(f.slice(4))); if ((m = /^act:steam:(.*)$/.exec(f))) return `<span class="fact"><span class="fin">${kit.face(m[1])}</span>${STEAM}</span>`;
  if ((m = /^(x[\d.]+|act:[a-z]+):(ko:.*)$/.exec(f))) return m[1][0] === 'x' ? `<span class="fz" style="--k:${m[1].slice(1)}">${pic(m[2], w)}</span>` : `<span class="fact a-${m[1].slice(4)}"><span class="fin">${pic(m[2], w)}</span></span>`;
  if (f.startsWith('with:') && f.includes('ko:')) { const [a, b] = f.slice(5).split('~'); return `<span class="fwith">${pic(a, w * .7)}<i>${pic(b, w * .4)}</i></span>`; }      // 틀의 겹쳐 놓기는 이 영역의 임시 그림을 모른다
  return kit.face(f).replace(/<text[\s\S]*?<\/text>/g, '');      // 그림 안의 간판 글자도 이 단계에서는 뗀다
}
export function kcard(f, x, y, o = {}) {
  const w = o.w || 200, h = o.h || w, e = kit.card('ko', x, y, { ...o, w, h, cls: 'kc ' + (o.cls || '') + (/^night/.test(f) ? ' night' : '') }); const pw = o.word ? h * .6 : w; e.innerHTML = o.html || pic(f, o.word ? Math.min(w, h * .74) : w, o.word ? pw : h); if (o.word) label(e, o.word); e.dataset.f = f; e._f = f; e.setAttribute('aria-label', o.label || '그림'); return e;
}
// ── 낱말 글자(틀의 area.word). 그림 아래에 얹히고 첫 낱자만 다른 빛깔, 그 낱말의 소리가 나는 동안 빛난다
export const label = (e, text) => area.word(e, { text, lang: 'ko', lead: true });
// 카드가 아닌 곳에 뜨는 글자 딱지(이야기에서 누른 것의 이름 · 책의 낱말 · 흉내 말)
export function wtag(text, x, y, size = 58) { const e = mk('div', 'kwt', x, y, ''); e.style.setProperty('--fs', F.pc(size)); label(e, text); e.dataset.w = text; const h = e.offsetWidth * 1280 / F.stage.clientWidth / 2 + 14; F.mv(e, Math.max(h, Math.min(1280 - h, x)), y); e._x = x; e._y = y; return e; }
// 문장 속에서 그 낱말이 소리 나는 동안만 빛나게: 글자 수로 때를 어림한다. 문장에 없는 낱말이면 그대로 둔다
export async function litIn(tag, key, word) {
  const l = LINES.find((x) => x.id === key), s = tag && tag.querySelector('.aword'); if (!l || !s) return; const clean = l.text.replace(/[\s.,!?「」]/g, ''), at = clean.indexOf(word.replace(/\s/g, '')); if (at < 0) return; const ms = lenOf(key) * 1000 / J.speed / Math.max(1, clean.length);
  setTimeout(() => { s.classList.add('lit'); setTimeout(() => s.classList.remove('lit'), Math.max(420, (word.length + .5) * ms)); }, at * ms);
}
// ── 낱자 카드: 둥근 흰 카드에 낱자 하나. 모음은 주황 테, 자음은 파랑 테. 글자 카드(가)는 네모
export const isVowel = (ch) => /[ㅏ-ㅣ]/.test(ch), soundOf = (ch) => 'ls.' + ch;
export const glyph = (g, ink = '#3b2f25', sw = 12) => `<svg viewBox="-7 -7 114 114" aria-hidden="true">${strokesOf(g).map((d) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;
export function lcard(ch, x, y, o = {}) {
  const w = o.w || 240, syl = /[가-힣]/.test(ch), e = kit.card('ko', x, y, { ...o, w, h: w, cls: 'kc klt ' + (syl ? 'sq ' : '') + (o.cls || '') }), l = syl ? null : LINES.find((k) => k.id === soundOf(ch)); e.style.setProperty('--lc', syl ? '#ffd9a8' : isVowel(ch) ? '#ff9a3d' : '#4f9be0');
  e.innerHTML = `<span class="aword lw" data-word="${l ? l.text : ch}">${glyph(ch, '#3b2f25', syl ? 9 : 12)}</span>`; e.dataset.ch = ch; e.dataset.f = 'ltr:' + ch; e._f = 'ltr:' + ch; e.setAttribute('aria-label', ch); return e;
}
// 글자만 있는 딱지(읽을 낱말). 한 글자씩 빛낼 수 있게 글자마다 나눈다
export function tcard(text, x, y, o = {}) { const n = text.length, h = o.h || 150, w = o.w || Math.max(h * 1.1, n * h * .72 + h * .4), e = kit.card('ko', x, y, { ...o, w, h, cls: 'kc ktx ' + (o.cls || '') }); e.style.fontSize = F.pc(h * .62); e.innerHTML = `<span class="aword" data-word="${text}">${[...text].map((c) => `<i>${c}</i>`).join('')}</span>`; e.dataset.f = 'ltr:' + text; e._f = 'ltr:' + text; e.setAttribute('aria-label', text); return e; }
export const syllOn = (e, i) => e.querySelectorAll('i').forEach((x, k) => x.classList.toggle('on', k === i));
// 배경의 한 곳을 누르는 자리(그림 없이 금색 테만)
export const hot = (x, y, w, h, round) => { const e = mk('button', 'hot' + (round ? ' round' : ''), x, y, ''); e.style.width = F.pc(w); e.style.height = F.pc(h || w); e._x = x; e._y = y; e.setAttribute('aria-label', '눌러 보기'); return e; };
export const ear = (x, y) => { const e = mk('button', 'kear', x, y, kit.face('spk').replace(/^<span[^>]*>|<\/span>$/g, '')); e._x = x; e._y = y; e.setAttribute('aria-label', '다시 듣기'); return e; };
export const again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };

// ── 누르기: 여섯 초 가만히 있으면 fn(다시 들려주기)
export const tap = (list, t, fn, want) => { if (want) F.expect(want); return F.tapIdle(list, t, 6, (one) => { fn && fn(one); if (want && one) [want].flat().forEach(hopEl); }).finally(F.stopNudge); };

// ── 아이의 이름(읽기만). 없으면 「조림이」
export const childName = () => { const n = (F.load().name || '').trim(); return n && n !== '조림이' ? n : ''; };
export const nameTag = (n, mine) => `<span class="ntag${mine ? ' mine' : ''}" style="font-size:calc(var(--w)*${Math.min(.34, .8 / Math.max(2, n.length)).toFixed(3)})">${n.replace(/[&<>]/g, '')}</span>`;
// 부모 화면 「우리 집 목소리」에 녹음한 이름이 있으면 그것. 저장소가 없으면 새로 만들지 않는다
let rec; async function recorded(n) {
  if (rec !== undefined) return rec; rec = null; try { if (!(await indexedDB.databases()).some((d) => d.name === 'kedu.kids.house.voice')) return rec; const q = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }), db = await q(indexedDB.open('kedu.kids.house.voice')); try { const x = await q(db.transaction('clips').objectStore('clips').get('guide|' + n)); if (x) rec = await V.decodeAudio(x.data.slice(0)); } finally { db.close(); } } catch (e) { /* 녹음 없음 */ } return rec;
}
export async function callName(t, e) {
  const n = childName(); if (e) { J.sparks(e._x, e._y - 60); again(e, 'kjump'); } if (!n) return say('name.fallback'); const b = await recorded(n); F.chk(t); if (b) return V.playBuf(b);
  J.setSprite('laugh', .1); await Promise.all([sfx('bark'), J.wait(.7, t)]); J.setSprite('sit0', .14);
}

// 조림이가 입에 문 것: 조림이를 따라다닌다. 뗄 때는 remove()
export function hold(f, w = 130, u = .92, v = .5, html) { const e = kcard(f, -300, -300, { tag: 'div', cls: 'bare', w, z: 860, html }); follow(e, u, v); return e; }
export function follow(e, u = .92, v = .5) { e._fol = 1; const go = () => { if (!e.isConnected || !e._fol) return; const [x, y] = J.point(u, v); move(e, x, y); requestAnimationFrame(go); }; go(); }
export const away = () => { J.calm(); J.dog.x = -500; };      // 조림이가 화면 밖에
export const WEATHER = { 노을: 'sunset', 비: 'rain', 밤: 'night', 눈: 'snow', 바람: 'wind' }; export const weather = (w) => WEATHER[w] || 'sunny';
export const heart = (t) => J.sparks(...J.point(.8, .1));
// 조림이가 그대로 한다: 글의 끝말로 무엇을 하는지 안다
export async function act(t, text) {
  const has = (...a) => a.some((x) => text.includes(x)), { dog } = J, [x0, y0] = [dog.x, dog.y];
  if (has('먹어', '냠냠')) { const b = hold('card.bread', 90, .96, .5); try { J.setSprite('br2', .14); await J.wait(.6, t); for (let i = 0; i < 3; i++) { J.setSprite(i % 2 ? 'br2' : 'br3', .1); await J.wait(.3, t); } } finally { b.remove(); } }
  else if (has('마셔', '꿀꺽')) { const b = hold('card.water', 100, 1, .62); try { J.setSprite('wink', .12); for (let i = 0; i < 3; i++) { sfx('bubble'); await J.wait(.4, t); } } finally { b.remove(); } }
  else if (has('자요', '쿨쿨')) { await J.lieDown(t); await J.show('sleep', .3, 0, t); await J.wait(1.4, t); }
  else if (has('앉아')) { J.setSprite('walk1', .1); await J.wait(.6, t); await J.sitDown(t); await J.wait(.5, t); }
  else if (has('걸어', '엉금')) { J.dog.flip = 1; await J.go(x0 + 170, y0, 'walk', t); await J.go(x0, y0, 'walk', t); }
  else if (has('달려')) { await J.go(x0 + 330, y0, 'run', t); await J.go(x0, y0, 'run', t); }
  else if (has('뛰어', '깡충', '폴짝', '훨훨')) { await J.hopUp(t); await J.hopUp(t); }
  else if (has('웃어', '기뻐')) { await J.show('laugh', .12, 0, t); await J.wait(1.1, t); }
  else if (has('열어')) { sfx('knock'); J.setSprite('side1', .14); await J.wait(.8, t); sfx('bell'); await J.wait(.3, t); }
  else if (has('닫아')) { J.setSprite('bow', .14); sfx('thud'); await J.wait(1, t); }
  else if (has('씻어')) { sfx('water'); J.setSprite('laugh', .12); for (let i = 0; i < 8; i++) { J.fx('drop', ...J.point(Math.random(), Math.random() * .6)); await J.wait(.14, t); } }
  else if (has('울어', '엉엉', '슬퍼')) { await J.show('sit3', .16, 0, t); for (let i = 0; i < 4; i++) { J.fx('drop', ...J.point(.8, .4)); await J.wait(.28, t); } }
  else await J.good(t);
  dog.x = x0; dog.y = y0; dog.flip = 1; await J.sitDown(t); J.setSprite('sit0', .16);
}
