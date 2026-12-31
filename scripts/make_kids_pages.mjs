// 케이키즈 화면마다의 index.html 을 만든다(내용은 모두 app.js 하나가 띄운다). node scripts/make_kids_pages.mjs
import { writeFileSync, mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const V = 75, ROOT = fileURLToPath(new URL('../kids/', import.meta.url));      // V: 어린이 집 모든 부품의 꼬리표(다 같은 번호)
const page = (up, title) => `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<meta name="robots" content="noindex">
<link rel="icon" href="data:,">
<title>${title ? title + ' — 케이키즈' : '케이키즈'}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Jua&family=Noto+Sans+KR:wght@700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${up}play/frame.css?v=${V}">
<link rel="stylesheet" href="${up}house.css?v=${V}">
</head>
<body>
<script type="module" src="${up}app.js?v=${V}"></script>
</body>
</html>
`;
const L = { 'house/town': '동네 지도', 'house/play': '놀이', 'house/play/count': '수 세기', 'house/play/hangul-build': '글자 만들기', 'house/play/eng-act': '조림이, 해 봐!', 'house/lab': '놀이 방법 견본판', 'house/day': '오늘의 놀이', 'house/box': '놀이 상자', 'house/stickers': '스티커 책', 'house/bookroom': '책방', 'house/books': '조림이 그림책', 'house/basket': '빵 바구니', 'house/words': '낱말 책', 'house/words/board': '눌러 보는 그림판', 'house/lab/words': '낱말 모두 듣기', 'house/letters': '글자 방', 'house/tales': '옛이야기 책장', 'house/lab/tales': '옛이야기 모두 보기', 'house/letters/book': '글자 공책', 'house/lab/strokes': '획 차례 모두 보기', 'house/voice/pick/letters': '글자 소리 듣기', 'house/map': '차례', 'house/parent': '부모 화면' };
writeFileSync(ROOT + 'index.html', page('house/', ''));
for (const [d, t] of Object.entries(L)) { mkdirSync(ROOT + d, { recursive: true }); writeFileSync(ROOT + d + '/index.html', page('../'.repeat(d.split('/').length - 1), t)); }
console.log(Object.keys(L).length + 1, '쪽');
