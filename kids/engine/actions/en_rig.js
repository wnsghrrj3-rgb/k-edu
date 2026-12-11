// 영어 묶음 1의 놀이 기구: 수레(초록 · 빨간 단추) · 풍선(위 · 아래 손잡이). 옆 판이면 배 · 연(낱말과 일은 같다 — 60번 5절).
// 누르면 그 낱말의 일이 벌어진다(does): go = 수레가 달린다 · stop = 끽 선다 · up = 풍선이 오른다 · down = 내려온다.
// 그림 낱말이나 글자는 없다(E004 귀로만). 부품(en_tap · en_do)이 함께 쓴다.
import { enUrl } from '../../art/things.js';

export const WORD_PART = { go: 'cart', stop: 'cart', up: 'balloon', down: 'balloon' };
const img = (src, cls) => { const i = new Image(); i.src = src; i.alt = ''; i.draggable = false; i.className = cls; return i; };

export function rig(ctx, field, words, material = 'cart') {
  const side = material === 'boat', parts = new Set(words.map((w) => WORD_PART[w]).filter(Boolean)), controls = {};
  const box = document.createElement('div'); box.className = 'kl-rig' + (parts.size === 1 ? ' kl-rig-one' : ''); field.append(box);
  let cart = null, balloon = null, level = 1;
  const btn = (word, src, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'kl-ctl ' + cls; b.dataset.word = word; b.setAttribute('aria-label', '단추'); b.append(img(src, '')); controls[word] = b; return b; };
  if (parts.has('cart')) {
    cart = document.createElement('div'); cart.className = 'kl-cart' + (side ? ' kl-boat' : ''); cart.append(img(enUrl(side ? 'boat' : 'cart'), 'kl-body'));
    const pad = document.createElement('div'); pad.className = 'kl-pad'; pad.append(btn('go', enUrl('push', 'go'), 'kl-push'), btn('stop', enUrl('push', 'stop'), 'kl-push')); cart.append(pad); box.append(cart);
  }
  if (parts.has('balloon')) {
    const lane = document.createElement('div'); lane.className = 'kl-lane';
    balloon = document.createElement('div'); balloon.className = 'kl-balloonbody' + (side ? ' kl-kite' : ''); balloon.dataset.level = level; balloon.append(img(enUrl(side ? 'kite' : 'balloon'), 'kl-body'));
    lane.append(btn('up', enUrl('arrow', 'up'), 'kl-arrow kl-up'), balloon, btn('down', enUrl('arrow', 'down'), 'kl-arrow kl-down')); box.append(lane);
  }
  return {
    box, controls,
    does(word) {      // 그 낱말의 일이 벌어진다
      if (word === 'go' && cart) { cart.classList.remove('kl-brake'); cart.classList.add('kl-moving'); ctx.fx('tap'); }
      if (word === 'stop' && cart) { const was = cart.classList.contains('kl-moving'); cart.classList.remove('kl-moving', 'kl-brake'); void cart.offsetWidth; cart.classList.add('kl-brake'); if (was) ctx.fx('pop'); }
      if ((word === 'up' || word === 'down') && balloon) { level = Math.max(0, Math.min(2, level + (word === 'up' ? 1 : -1))); balloon.dataset.level = level; balloon.classList.remove('kl-bob'); void balloon.offsetWidth; balloon.classList.add('kl-bob'); ctx.fx('tap'); }
      const c = controls[word]; if (c) { c.classList.remove('kl-pressed'); void c.offsetWidth; c.classList.add('kl-pressed'); }
    },
  };
}
