// 옛 놀이의 이름표 — 영역 색 띠 · 할 일 한 줄 · 어른 한 줄(course/heads.json, scripts/make_kids_heads.mjs 가 만든다). 같은 띠가 이미 서 있으면 다시 말하지 않는다
import * as F from '../play/frame.js?v=75';
import * as K from '../course/course.js?v=75';
import { area } from '../areas/api.js?v=75';
export async function headBand(t, k, { quiet = false } = {}) {
  const h = K.HEADS[k]; if (!h) return; const b = F.stage.querySelector('.aband'); if (b && b.dataset.k === k) return;
  const p = area.header(h); F.stage.querySelector('.aband').dataset.k = k; if (quiet) return F.V.stop(); await p; F.chk(t); await F.J.wait(.3, t);
}
