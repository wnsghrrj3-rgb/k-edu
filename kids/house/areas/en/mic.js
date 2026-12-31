// 마이크(따라 말하기 · 그림책 따라 읽기). 어른이 켠 집에서만 켜지고, 녹음은 이 자리에서 한 번 들려준 뒤 버린다: 기기 밖으로 나가지 않고 어디에도 저장하지 않는다. 말을 알아듣거나 맞고 틀림을 재지 않는다.
//   어른이 켜는 곳: 물음표를 누르면 뜨는 어른 한 줄 안의 마이크 단추. 허락 창은 그때만 뜬다(아이에게는 뜨지 않는다)
//   켜졌는지는 브라우저가 기억하는 마이크 허락으로 안다. 이 영역의 기억 열쇠를 따로 만들지 않는다. 끄면 이 화면을 닫을 때까지 꺼진다
import { F, J, V, Mic } from './en.js';
const OFF = 'en.mic.off', off = () => { try { return !!sessionStorage.getItem(OFF); } catch (e) { return false; } }, setOff = (v) => { try { if (v) sessionStorage.setItem(OFF, '1'); else sessionStorage.removeItem(OFF); } catch (e) { /* 없어도 된다 */ } };
// 기다림에는 끝이 있다: 바쁜 기기에서 마이크가 늦게 열리거나 끝났다는 신호가 안 와도 놀이가 멈추지 않는다
const within = (p, sec, no = null) => new Promise((ok) => { const id = setTimeout(() => ok(no), sec * 1000), fin = (v) => { clearTimeout(id); ok(v); }; Promise.resolve(p).then(fin, () => fin(no)); });
let asked = false;      // 이 화면에서 어른이 켰다
export async function micOn() {
  if (off() || !Mic.can()) return false; if (asked) return Mic.usable();
  try { if ((await navigator.permissions.query({ name: 'microphone' })).state !== 'granted') return false; } catch (e) { return false; } return Mic.usable();
}
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="3" width="7" height="12" rx="3.5" fill="currentColor"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M8.500 21h7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
export const MIC = ICON;
{ const s = document.createElement('style'); s.textContent = `.emic{display:flex;align-items:center;gap:1cqw;margin-top:.8cqw;border:0;border-radius:99px;padding:.7cqw 1.6cqw;background:#eef5fd;color:#2c66b4;font:700 max(13px,1.6cqw)/1.35 "Noto Sans KR",sans-serif;text-align:left;cursor:pointer}.emic svg{width:3cqw;min-width:22px;flex:none}.emic.on{background:#e4f6e2;color:#2f8a3c}
.eear{width:9cqw;height:9cqw;border-radius:50%;background:#fff;color:#ef6f5a;display:grid;place-items:center;box-shadow:0 .5cqw 0 rgba(0,0,0,.12);pointer-events:none;z-index:880}.eear svg{width:62%}.eear.on{animation:emic 1s ease-in-out infinite}@keyframes emic{50%{box-shadow:0 0 0 1.5cqw rgba(239,111,90,.25)}}.eear.none{color:#9aa8b8}.eear.none svg{display:none}.eear.none::after{content:"";width:46%;height:46%;border-radius:50%;background:#ffd34d}`; document.head.append(s); }
// 어른 한 줄이 뜰 때마다 그 안에 마이크 단추를 둔다. 말하기가 있는 칸에서만 부른다
let watch = null;
export function adultMic() {
  if (watch) return; watch = new MutationObserver((L) => { for (const m of L) for (const e of m.addedNodes) if (e.classList && e.classList.contains('aadult') && Mic.can()) add(e); }); watch.observe(F.stage, { childList: true });
}
async function add(box) {
  const b = document.createElement('button'), draw = (on, no) => { b.className = 'emic' + (on ? ' on' : ''); b.innerHTML = ICON + `<span>${no ? '마이크를 쓸 수 없어요. 브라우저의 마이크 허락을 확인해 주세요' : on ? '마이크 켜짐. 들려준 뒤 바로 지웁니다. 누르면 끕니다' : '어른이 누르면 마이크가 켜집니다. 저장하지 않고 밖으로 보내지 않습니다'}</span>`; }; draw(await micOn()); box.append(b);
  b.addEventListener('pointerdown', (e) => e.stopPropagation()); b.addEventListener('click', async (e) => { e.stopPropagation(); if (await micOn()) { setOff(true); return draw(false); } setOff(false); asked = await Mic.ask(); draw(asked && await micOn(), !asked); });
}
// 아이가 말할 틈. 조림이가 귀를 쫑긋 세우고 세 숨을 기다린다. 마이크가 켜져 있으면 그동안 듣고, 들은 소리(없으면 null)를 돌려준다. ear 를 누르면 그만 듣는다
export async function listenChild(t, x, y, sec = 3) {
  const on = await within(micOn(), 1.5, false); F.chk(t); const e = F.mk('div', 'eear pop' + (on ? '' : ' none'), x, y, ICON); let rec = null, blob = null; J.setSprite('sit2', .14); F.turn('me');
  try {
    if (on) { let late = false; const p = Mic.record(sec * 1000); p.then((x) => { if (late && x) x.stop(); }); rec = await within(p, 3); late = !rec; F.chk(t); e.classList.add(rec ? 'on' : 'none');      // 정말 열린 뒤에 반짝인다: 그때 말하면 된다
    }
    if (rec) { for (let i = 0; i < 3; i++) { J.dog.s = -.04; await Promise.race([rec.done, J.wait(sec / 3, t)]); } rec.stop(); blob = await within(rec.done, 2.5); } else for (let i = 0; i < 3; i++) { J.dog.s = -.04; await J.wait(sec / 3, t); }
  } finally { if (rec) rec.stop(); e.remove(); }
  F.chk(t); F.turn('jo'); const clip = blob ? await within(Mic.tidy(blob), 3) : null; F.chk(t); return clip;
}
// 조림이가 끄덕인다
export async function nod(t) { J.setSprite('laugh', .12); for (let i = 0; i < 2; i++) { J.dog.s = -.1; await J.wait(.22, t); } }
export const playBack = async (clip, t) => { J.setSprite('laugh', .1); await within(V.playBuf(clip), clip.duration + 1.5); F.chk(t); J.setSprite('sit0', .16); };
