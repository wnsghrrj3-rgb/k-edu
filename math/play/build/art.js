/* 놓기 본보기 「다리 놓아 건너기」 그림 이름표 — 모형 · 빛깔 · 화면 그림이 닿는 곳을 이 파일 한 곳에 모은다(정본 27 문서 8절). 자체 그림으로 바꿀 때 이 파일만 고친다. */
export const ASSETS = './assets/';
/** 모형: 주인공 · 친구 · 벼랑(바위) · 판자(선착장 모형에서 판자 조각만 떼어 씀) */
export const MODEL = { hero: 'Characters_Anne', friend: 'Characters_Henry', cliff: 'Environment_Cliff1', dock: 'Environment_Dock' };
/** 친구는 틈마다 옷 빛깔이 다르다(같은 모형에 옅게 입힘). */
export const FRIEND_TINT = [null, '#7ec8ff', '#ffb35c', '#9be08a', '#ff9ec4'];
/** 벼랑 위 길(판자 모형에 어두운 빛깔) · 놓는 판자는 모형 빛깔 그대로 · 빈 칸 자리(흐린 테) */
export const LAND = '#b9c4cc';
export const GHOST = { opacity: .5, glow: '#ffffff' };
/** 물 튐(코드로 그리는 것은 이것과 빈 칸 자리뿐) */
export const SPLASH = { color: '#ffffff', ring: '#e8f8ff' };
/** 화면 위 그림(common/art.js 이름표) */
export const ICON = { star: 'flag.star' };
