// 단계 증서(40번 문서 12절). 위에 단짝(지금의 꾸밈 그대로), 가운데에 그 단계의 「할 수 있게 된 것」 한 줄, 아래에 살아난 퍼즐 그림, 날짜.
// 아이 화면(3초 · 읽어 준다)과 부모 기록(크게 · 인쇄 · 그림으로 저장)이 같은 그림을 쓴다. 글이 들어가는 단 하나의 그림이다(어른이 읽는 것).
import { INK, svg, shadow, shine } from './defs.js';
import { buddy } from './buddy.js';
import { board } from './puzzles.js';

const RIB = { math: ['#FFD86B', '#E9A325'], korean: ['#FF9F92', '#E8584A'], english: ['#B7A9FF', '#6650D2'] };
// 바탕 종이(800×1000): 크림색 종이 · 둘레의 띠 · 위의 리본 매듭 · 아래 그늘 · 바닥 그림자
export function certFrame(subject = 'math') {
  const [a, b] = RIB[subject] || RIB.math;
  return `${shadow(400, 984, 360, 14, 0.12)}<rect x="20" y="20" width="760" height="950" rx="48" fill="url(#k-cream)"/><rect x="20" y="20" width="760" height="950" rx="48" fill="url(#k-shade)" opacity=".5"/>`
    + `<rect x="52" y="52" width="696" height="886" rx="30" fill="none" stroke="${a}" stroke-width="10"/><rect x="66" y="66" width="668" height="858" rx="22" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>`
    + `<path d="M330 40L300 150L340 128L362 166L384 52Z" fill="${b}"/><path d="M470 40L500 150L460 128L438 166L416 52Z" fill="${b}"/><circle cx="400" cy="60" r="44" fill="${a}"/><circle cx="400" cy="60" r="44" fill="url(#k-shade)" opacity=".5"/><circle cx="400" cy="60" r="28" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/>`
    + shine(120, 110, 40, 12, -18, 0.6);
}
const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 긴 한 줄을 두 줄로(낱말 사이에서)
function lines2(t, max = 15) { const w = String(t || '').split(' '); const out = ['']; for (const x of w) { const cur = out[out.length - 1]; if ((cur + ' ' + x).trim().length > max && cur) out.push(x); else out[out.length - 1] = (cur + ' ' + x).trim(); } return out.slice(0, 3); }
const day = (d) => { const [y, m, dd] = String(d || '').split('-'); return y ? `${y}년 ${+m}월 ${+dd}일` : ''; };
// 증서 한 장. o: { subject, stage, kind, wear, can_do, day, name }
export function cert(o) {
  const L = lines2(o.can_do), font = `font-family="'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif"`;
  const text = L.map((t, i) => `<text x="400" y="${436 + i * 50}" text-anchor="middle" font-size="40" font-weight="800" fill="${INK}" ${font}>${esc(t)}</text>`).join('');
  return certFrame(o.subject)
    + `<svg x="290" y="104" width="220" height="242" viewBox="0 0 200 220" overflow="visible">${buddy(o.kind || 'tori', 'grown', { face: 'joy', wear: o.wear || {} })}</svg>`
    + `<text x="400" y="384" text-anchor="middle" font-size="30" font-weight="700" fill="#6E678A" ${font}>${esc(o.name || '')}</text>`
    + text
    + `<svg x="152" y="${452 + L.length * 50}" width="496" height="330" viewBox="0 0 1200 800">${board(o.stage, o.kind || 'tori', { cols: o.cols || 5, rows: o.rows || 2, have: 99, alive: true })}</svg>`
    + `<text x="400" y="908" text-anchor="middle" font-size="28" font-weight="700" fill="#6E678A" ${font}>${esc(day(o.day))}</text>`;
}
export const certSvg = (o, opt = {}) => svg(cert(o), 800, 1000, { defs: true, ...opt });
