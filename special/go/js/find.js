// (뒤 관문에서 채운다)
import { h } from './ui.js';
export function screen() { return { mount(el) { el.append(h('<p class="soon">곧 열려요</p>')); } }; }
