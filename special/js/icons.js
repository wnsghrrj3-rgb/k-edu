// 직접 그린 단순한 그림. 모든 그림은 64×64, 선 굵기와 모서리가 같다.
// 색은 글자색(currentColor)을 따르므로 감각 설정의 색 세기가 그대로 적용된다.
const S = 'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const wrap = (body) =>
  `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true" focusable="false"><g ${S}>${body}</g></svg>`;

export const ICONS = {
  // 순서 띠와 흐름
  start: wrap('<circle cx="32" cy="32" r="24"/><path d="M22 32h20M34 24l8 8-8 8"/>'),
  end: wrap('<rect x="10" y="10" width="44" height="44" rx="8"/><path d="M21 33l8 8 14-17"/>'),
  check: wrap('<circle cx="32" cy="32" r="24"/><path d="M21 33l8 8 14-17"/>'),
  none: wrap('<path d="M24 32h16" opacity=".45"/>'),

  // 활동
  story: wrap('<path d="M32 16c-6-4-14-5-22-4v36c8-1 16 0 22 4 6-4 14-5 22-4V12c-8-1-16 0-22 4z"/><path d="M32 16v36"/>'),
  wash: wrap('<path d="M12 14h22a10 10 0 0 1 10 10v4"/><path d="M38 28h12"/><path d="M22 14V8"/><path d="M44 38c-3 5-5 8-5 11a5 5 0 0 0 10 0c0-3-2-6-5-11z"/><path d="M12 54h18"/>'),
  meal: wrap('<rect x="6" y="16" width="52" height="34" rx="6"/><path d="M6 32h52M24 16v16M42 16v16M32 32v18"/>'),
  feel: wrap('<circle cx="32" cy="32" r="24"/><path d="M24 27v2M40 27v2"/><path d="M24 39c5 4 11 4 16 0"/>'),
  teacher: wrap('<circle cx="32" cy="16" r="8"/><path d="M16 56V40a10 10 0 0 1 10-10h12a10 10 0 0 1 10 10v16"/>'),

  // 늘 같은 자리에 있는 세 가지
  rest: wrap('<path d="M14 34V22a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v12"/><path d="M8 34a6 6 0 0 1 12 0v6h24v-6a6 6 0 0 1 12 0v12a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z"/><path d="M16 50v6M48 50v6"/>'),
  back: wrap('<path d="M26 20L12 32l14 12"/><path d="M12 32h28a12 12 0 0 1 12 12v4"/>'),
  board: wrap('<rect x="8" y="8" width="20" height="20" rx="4"/><rect x="36" y="8" width="20" height="20" rx="4"/><rect x="8" y="36" width="20" height="20" rx="4"/><rect x="36" y="36" width="20" height="20" rx="4"/>'),
  thermo: wrap('<path d="M26 38V14a6 6 0 0 1 12 0v24a11 11 0 1 1-12 0z"/><path d="M32 24v20"/><circle cx="32" cy="47" r="3" fill="currentColor"/>'),
  close: wrap('<path d="M18 18l28 28M46 18L18 46"/>'),
};

export function icon(name) {
  return ICONS[name] || ICONS.none;
}
