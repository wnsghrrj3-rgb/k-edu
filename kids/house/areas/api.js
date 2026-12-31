// 틀과 영역이 맞물리는 부품. 부르는 이름과 주고받는 값은 핸드오프 kedu/kids/93_케이키즈_맞물림_약속_v1.md 6절과 같다. 영역 화면은 기억과 공통 겉모양을 이것으로만 다룬다.
//   area.stage(id)      이 아이의 그 영역 단계(1~6). 적힌 것이 없으면 나이로, 나이도 모르면 3
//   area.rules(stage)   { stage, name, age, min 하루 분, pick 보기 수, rate 말 빠르기, gap 문장 사이 쉼(초), plays [적게, 많게] 하루 놀이 수, sent 한 번에 듣는 말 }
//   area.header({ area, head, adult, step, of })   화면 위의 띠. 띠는 곧바로 서고, 머리말을 다 말하면 끝나는 약속을 돌려준다. step 은 1부터
//                       1단계에서는 안내 글을 보이지 않는다: 머리말과 안내 줄은 소리로만, 차례는 동그라미로, 글은 물음표 안에만. 낱말 글자(data-word)는 보인다
//   area.done(cellId, { tries, skipped })   칸을 마쳤다고 적는다
//   area.next(id)       약속 → 다음에 할 칸의 번호. 단계가 아직 안 열렸거나(ready 거짓) 다 했으면 null
//   area.cells(id, stage)   약속 → 그 단계의 칸 목록. 없으면 []
//   area.graduate(id)   다음 단계를 연다. 돌려주는 것 = 지금 단계
//   area.say(lines, key)   영역의 말 줄(voice/lines.json 의 줄들)에서 id 가 key 인 것을 보이고 들려준다. 다 말하면 끝나는 약속
//   area.word(el, { text, lang, lead })   그림 아래에 낱말의 글자를 얹는다(모든 단계에서 늘 보인다). area.say 나 놀이가 그 낱말을 말하는 동안 빛난다. lang 'ko'|'en'(없으면 글자를 보고), lead 가 참이면 첫 낱자만 다른 빛깔. text 를 비우면 뗀다. 돌려주는 것 = 글자(span[data-word])
//   area.back()         온 곳으로(오늘의 놀이 ?from=day → 다음 차례, 아니면 영역의 문. 영역의 문에서 부르면 집 지도 /kids/)
//
// 그 밖에 영역 화면을 짓는 데 쓰는 것(본보기 areas/_sample/ 을 볼 것)
//   start(하는 일, { onHome })   무대 · 소리 열기까지 하고 하는 일(t)을 시작한다      HERE 이 화면의 영역 id      go(주소, 꼬리) 확인용 꼬리를 달고 옮겨 간다
//   F · J · Place · kit · play · methodNo(이름)   놀이 틀과 방법. **틀의 파일을 따로 import 하지 않고 여기서 받는다**(판 번호가 다르면 무대와 기억이 두 벌이 된다)
//   확인용 주소 꼬리 ?stage=N : 적힌 단계를 바꾸지 않고 N단계로 본다. ready 가 거짓인 단계도 이때는 next 가 칸을 준다(만드는 동안 볼 때)
import * as F from '../play/frame.js?v=75';
import * as S from '../store.js?v=75';
import * as K from '../course/course.js?v=75';
import * as kit from '../play/methods/kit.js?v=75';
import * as Word from '../play/word.js?v=75';
import { play } from '../play/methods/index.js?v=75';
import { MAP, dirOf, manifest, readJson } from './registry.js?v=75';
export { F, kit, play };
export { manifest, registry } from './registry.js?v=75';
export const { J, Place } = F;
const { V } = F;

// 영역 색. 영어는 디자인 규칙(71번 4절)의 영어 말 색, 나머지는 지금 그림들이 쓰는 색에서
export const AREA_COLORS = { ko: '#ff9a3d', en: '#3f8fd6', num: '#4fb556', sci: '#a9cf4a', life: '#ff8fb0', art: '#a07be0' };
const GAP = [0, .8, .8, .6, .6, .4, .4];      // 문장 사이 쉼(지도 9절)
export const METHOD_NAMES = ['', 'put', 'pair', 'share', 'fetch', 'hide', 'trace', 'command', 'sort', 'order', 'fix', 'bakery', 'stepping', 'listen', 'build', 'drum', 'compare', 'stamp', 'chant', 'picture', 'teach'];
// 칸 자료의 methods 이름(play/methods/m04_fetch.js 의 fetch) → 번호. 공통에 없으면 0(그 영역의 methods/ 에서 찾는다)
export const methodNo = (name) => Math.max(0, METHOD_NAMES.indexOf(name));

const Q = () => new URLSearchParams(location.search), HOUSE = new URL('../', import.meta.url).pathname;
export const HERE = (/\/areas\/([^/]+)\//.exec(location.pathname) || [])[1] || '';
export const doorOf = (id) => new URL(dirOf(id)).pathname;
export function go(path, q = '') { const keep = location.search.split(/[?&]/).filter((x) => /^(speed|nogl|day|stage)\b/.test(x) && !(/^stage\b/.test(x) && !/\/areas\//.test(path))), k = [q, ...keep].filter(Boolean).join('&'); location.href = path + (k ? '?' + k : ''); }

// ── 단계 · 칸
const peek = (id) => { const n = +Q().get('stage'); return id === HERE && n >= 1 && n <= 6 ? n : 0; }, stage = (id) => peek(id) || S.areaStage(id);
function rules(n) { const s = MAP.stages[Math.max(1, Math.min(6, n)) - 1]; return { stage: s.n, name: s.name, age: s.age, min: s.min, pick: s.pick, rate: s.rate, gap: GAP[s.n], plays: [...s.plays], sent: s.sent }; }
const CELLS = new Map();
function cells(id, n) {
  const k = id + '/' + n;
  if (!CELLS.has(k)) CELLS.set(k, manifest(id).then((m) => { const s = m && m.stages[n]; return s && s.path ? readJson(dirOf(id) + s.path) : null; }).then((j) => (Array.isArray(j) ? j : (j && j.cells) || [])));
  return CELLS.get(k);
}
// 파일의 차례대로 아직 안 한 것. 「옆으로 넓힌 칸」(side)은 주지 않는다: 졸업선을 못 넘었을 때 영역이 문 안에서 내준다
async function next(id) {
  const n = stage(id), m = await manifest(id), s = m && m.stages[n]; if (!s || !(s.ready || peek(id))) return null;
  const L = await cells(id, n), D = S.areaDone(id), c = L.find((x) => !x.side && !D[x.id]);
  return c ? c.id : null;
}
const areaOfCell = (cellId) => { const m = /^(.+)-[1-6]-(\d{3}|[a-z]+)$/.exec(cellId); if (!m) throw new Error('칸 번호의 모양이 다르다(<영역>-<단계>-<세 자리>, 또는 peek · grad 같은 이름): ' + cellId); return m[1]; };
const done = (cellId, { tries = 0, skipped = false } = {}) => S.areaCellDone(areaOfCell(cellId), cellId, { tries, skipped });
const graduate = (id) => S.areaGraduate(id, stage(id));

// ── 목소리: areas/<id>/voice/s<단계>/ 에 그 단계의 빠르기로 만든 파일(make_voice.py --rate --out-sub s1). manifest.json 의 files 가 '역할|글' → 파일
const VOICE = new Map(), BUF = new Map();
const voiceDir = (id) => dirOf(id) + 'voice/';
function voiceOf(id, n) { const k = id + '/' + n; if (!VOICE.has(k)) { const v = { files: {} }; v.ready = readJson(voiceDir(id) + `s${n}/manifest.json`).then((m) => { v.files = (m && m.files) || {}; return v; }); VOICE.set(k, v); } return VOICE.get(k); }
const load = (url) => { if (!BUF.has(url)) BUF.set(url, fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(V.decodeAudio).catch(() => { BUF.delete(url); return null; })); return BUF.get(url); };
const fileFor = (id, v, key) => (v.files[key] ? load(voiceDir(id) + v.files[key]) : null);
// 읽을 만큼 소리 없이 머문다(voice.js 의 dwell). 누르거나 다음 말이 나오면 거기서 끝난다
function hush(text) { const sec = V.dwell(text) * J.speed / 1000, a = V.ctx(); return a ? V.playBuf(a.createBuffer(1, Math.round(a.sampleRate * sec), a.sampleRate)) : new Promise((r) => setTimeout(r, V.dwell(text))); }
async function speak(id, role, text, house) {
  const k = V.mark(), v = await voiceOf(id, stage(id)).ready, b = await fileFor(id, v, role + '|' + text); if (k !== V.mark()) return;      // 받는 사이에 다른 말이 시작됐다
  if (b) { const off = V.heard(text); try { return await V.playBuf(b); } finally { off(); } } if (house && V.hasFile(role === 'guide' ? text : role + ':' + text)) return V.say(role === 'guide' ? text : role + ':' + text); const off = V.heard(text); try { return await hush(text); } finally { off(); }
}
let band = null, now = '';
async function say(lines, key) {
  const x = (Array.isArray(lines) ? lines : (lines && lines.lines) || []).find((l) => l.id === key); if (!x) throw new Error('말 줄에 없다: ' + key);
  if (F.stage) F.guide(x.text); await speak(now || HERE, x.role || 'guide', x.text, false);
}

// ── 화면 위의 띠: 영역 색과 그림 · 머리말(없으면 영역 이름, 이때는 말하지 않는다) · 「셋 가운데 첫째」 · 어른 한 줄 물음표. 집 단추 · 차례 딱지 · 안내 줄은 놀이 틀의 것을 그대로 쓴다
// 1단계(씨앗)는 안내 글만 숨긴다(지도 7절 5 · 준호 12-29 밤): 띠의 머리말 · 안내 줄 · 끝 단추의 글. 「셋 가운데 첫째」는 동그라미로 보인다. 낱말과 낱자 카드의 글자는 숨기지 않는다
const NOTEXT = 1, hideText = (id) => F.stage.classList.toggle('notext', !!id && stage(id) === NOTEXT);
const CSS = `.stage.notext #guide .gt{display:none}.stage.notext #guide{padding:.25cqw 1.4cqw .25cqw .5cqw}.stage.notext .endbtn{font-size:0}
.aband .st i{width:1.7cqw;height:1.7cqw;border-radius:50%;box-shadow:inset 0 0 0 .3cqw var(--ac)}.aband .st i.on{background:var(--ac)}.aband .st i+i{margin-left:.6cqw}
.aband{position:absolute;left:0;right:0;top:0;height:3.9cqw;z-index:950;background:var(--ac);color:#3b2f25;font-family:"Jua",sans-serif;pointer-events:none;box-shadow:0 .25cqw 0 rgba(60,40,10,.14)}
.aband .ic{position:absolute;left:7.2cqw;top:.35cqw;width:3.2cqw;height:3.2cqw;border-radius:50%;background:#fff;display:grid;place-items:center}.aband .ic>*{width:80%;height:80%}
.aband .hd,.aband .st{position:absolute;top:.45cqw;height:3cqw;display:flex;align-items:center;border-radius:99px;background:rgba(255,255,255,.88);padding:0 1.1cqw;white-space:nowrap}
.aband .hd{left:11.2cqw}.aband .st{right:13.4cqw;font-size:1.8cqw}
.stage .corner.aq{top:1.4cqw;right:7.6cqw;left:auto;transform:none;color:var(--coral);font:2.8cqw/1 "Jua",sans-serif}
.aadult{position:absolute;right:1.4cqw;top:7.2cqw;max-width:56cqw;z-index:980;background:#fff;color:#4a3a2a;border:.35cqw solid var(--ac);border-radius:1.6cqw;padding:1cqw 1.6cqw;font:700 max(14px,1.8cqw)/1.45 "Noto Sans KR",sans-serif;word-break:keep-all;box-shadow:0 .4cqw 0 rgba(0,0,0,.12)}`;
const ln = (d) => `<path d="${d}" fill="none" stroke="#4a3a2a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`, tx = (w, s = 17) => `<text x="12" y="${12 + s * .36}" text-anchor="middle" font-family="Jua,sans-serif" font-size="${s}" fill="#4a3a2a">${w}</text>`;
const ICON = { ko: tx('가'), en: tx('A', 19), num: tx('3', 19), sci: ln('M12 21v-9 M12 12q-8 0-8-7q8 0 8 7 M12 14q7 0 7-6q-7 0-7 6'), life: ln('M12 20l-7-7a4.4 4.4 0 0 1 7-5a4.4 4.4 0 0 1 7 5z'), art: ln('M9 18V6l10-2v12') + '<circle cx="7" cy="18" r="2.6" fill="#4a3a2a"/><circle cx="17" cy="16" r="2.6" fill="#4a3a2a"/>' };
const NTH = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째'], CNT = ['', '하나', '둘', '셋', '넷', '다섯', '여섯'];
export const stepText = (step, of) => (step && of > 1 ? `${CNT[of] || of} 가운데 ${NTH[step] || step + '째'}` : '');
export const clearHeader = () => { if (band) band.forEach((e) => e.remove()); band = null; if (F.stage) hideText(HERE); };
function addCss() { if (document.getElementById('aband-css')) return; const s = document.createElement('style'); s.id = 'aband-css'; s.textContent = CSS; document.head.append(s); }
function header({ area: id, head = '', adult = '', step, of } = {}) {
  if (!F.stage) throw new Error('무대가 아직 없다: start() 안에서 부른다'); addCss();
  clearHeader(); now = id; const bare = hideText(id); const mk = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };
  const b = mk('div', 'aband'), ic = mk('span', 'ic'), label = head || (MAP.areas.find((a) => a.id === id) || {}).name || '', hd = mk('span', 'hd', label), st = stepText(step, of), color = AREA_COLORS[id] || '#f5b83d'; b.dataset.area = id; b.style.setProperty('--ac', color);
  ic.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[id] || '<circle cx="12" cy="12" r="6" fill="#4a3a2a"/>'}</svg>`; hd.style.fontSize = Math.max(1.3, Math.min(1.9, 27 / Math.max(1, label.length))) + 'cqw'; b.append(ic); if (label && !bare) b.append(hd); if (label) { b.setAttribute('role', 'img'); b.setAttribute('aria-label', [label, st].filter(Boolean).join(' · ')); }
  if (st) { const e = mk('span', 'st', bare ? '' : st); if (bare) for (let i = 1; i <= of; i++) e.append(mk('i', i === step ? 'on' : '')); b.append(e); }
  band = [b]; F.stage.append(b);
  manifest(id).then((m) => { if (!m || !m.icon || !b.isConnected) return; const im = new Image(); im.alt = ''; im.onload = () => ic.replaceChildren(im); im.src = dirOf(id) + m.icon; if (!AREA_COLORS[id] && m.color) b.style.setProperty('--ac', m.color); });
  if (adult) {      // 물음표: 어른 한 줄이 글로 뜬다. 다시 누르거나 여덟 초가 지나면 들어간다. 놀이는 멈추지 않는다
    const q = mk('button', 'corner aq', '?'); let box = null, tm = 0; const shut = () => { clearTimeout(tm); if (box) box.remove(); box = null; }; q.setAttribute('aria-label', '어른을 위한 한 줄');
    const flip = () => { if (box) return shut(); box = mk('div', 'aadult', adult); box.style.setProperty('--ac', b.style.getPropertyValue('--ac')); box.addEventListener('pointerdown', (e) => { e.stopPropagation(); shut(); }); F.stage.append(box); band.push(box); tm = setTimeout(shut, 8000); };
    q.addEventListener('pointerdown', (e) => { e.stopPropagation(); flip(); }); band.push(q); F.stage.append(q);
  }
  if (!head) return Promise.resolve(); F.guide(head); return speak(id, 'guide', head, true);
}

// ── 온 곳으로
// 영역의 문에서 부르면 집 지도로 나간다(문이 온 곳이므로)
function back() { if (Q().get('from') === 'day') return go(HOUSE + 'day/'); const door = doorOf(HERE); go(location.pathname.replace(/index\.html$/, '') === door ? new URL('../', location.origin + HOUSE).pathname : door); }

// ── 낱말 글자
const word = (el, o) => Word.attach(el, o);

export const area = { stage, rules, header, done, next, cells, graduate, say, word, back };

// ── 영역 화면 하나를 연다. 놀이 안의 말도 그 단계의 소리 파일이 있으면 그것으로 들린다(없으면 집의 소리, 그것도 없으면 글만)
export async function start(fn, { onHome } = {}) {
  const css = (href) => new Promise((ok) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = ok; document.head.append(l); });
  css('https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Jua&family=Noto+Sans+KR:wght@700;900&display=swap');      // 글꼴은 기다리지 않는다
  await Promise.all([css(HOUSE + 'play/frame.css?v=75').then(() => css(HOUSE + 'house.css?v=75')), S.DAY ? K.load() : null]);
  const v = voiceOf(HERE, stage(HERE)); V.setOwn((key) => fileFor(HERE, v, key)); V.setHear(Word.lit); kit.words.on = true;
  await Promise.all([F.build({ onHome: onHome || back }), v.ready]); V.setVolume(S.get().vol); F.stage.dataset.screen = 'area'; addCss(); hideText(HERE);
  V.unlock(); if (!V.unlocked()) await new Promise((r) => setTimeout(r, 200)); if (V.unlocked()) return F.run(fn);
  const c = document.createElement('div'); c.className = 'startcover'; c.innerHTML = '<button class="play" aria-label="시작">' + F.ICON.play + '</button>'; F.stage.append(c);
  await new Promise((r) => c.addEventListener('pointerdown', r, { once: true })); V.unlock(); c.remove(); return F.run(fn);
}
