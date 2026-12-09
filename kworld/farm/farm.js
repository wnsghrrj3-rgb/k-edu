/* 시간 탐험대 · 조선 후기 「다섯 해」 — 큰 판(2026-11-19). 공통 부품 = ../scene/kit.js.
   준호(11-19): 「조선 후기에 부농이 생기잖아. 왜 부농이 된 거야? 모내기에 따른 것들도 있잖아. 역사 내용을 최대한 반영하고, 한 시대 안에서도 확장을 많이.
   맵을 진짜 크게, 실제 게임 수준으로, 긴장감 돌면서」.
   한 줄: 다섯 해 뒤, 우리 집은 어떤 집이 되어 있을까 — 부농 · 제 땅 짓는 집 · 남의 땅 짓는 집 · 고을을 떠난 집.
   한 해 = 네 철(봄 씨뿌리기/모내기 · 여름 김매기와 보 · 가을 거두고 팔고 세금 · 겨울 살림 정하기). 철마다 마감이 있다.
   역사: 모내기(품이 줄어 넓게 짓는다 · 가뭄에 약하다 → 보) · 넓게 짓기(남의 땅 빌려 짓기 — 반씩/정해진 만큼) · 팔려고 짓는 담배 · 장마다 다른 값 ·
         군포(갓난아기·죽은 사람 몫) · 이름 없는 임명장으로 양반 되기 · 땅을 잃고 떠나는 이웃(내가 넓힌 만큼 누군가는 잃는다).
   좌표: x 동쪽(+), z 남쪽(+). 서쪽 우리 마을 → 가운데 들 → 동쪽 읍내 → 고개 너머 이웃 고을 장. 남쪽 강과 포구. */
import * as THREE from 'three';
import { $, clamp, lerp, dist, rng, stage, sunLight, M, box, cyl, at, flatMaker, skyDome, ringsFx, people, tone as kTone, noise as kNoise, resumeAudio, sayLine, overlay as kitOverlay, controls, followCam, edgeGoal, overBar, runLoop, loadArt, art as kitArt, artGeo, artMat, artInst as kitInst, scatter, missions } from '../scene/kit.js?v=5';
/* (예전 민짜 모델 묶음 people·nature·build·props·market·night·farm·farmset 은 이제 읽지 않는다 — 모두 구워 입힌 묶음 f*.glb 로 바뀜) */
import { beastKit } from './beasts.js?v=3';
import { makeLand, dikes, hAt, lineDist, STREAM } from './land.js?v=2';
import { airKit, sunAt } from './air.js?v=1';
import { BAKED, loadBaked, bakedMesh, bakedInst, tintMat, eachInst } from './models.js?v=3';
/* 구워 입힌 모델(블렌더 kw_bake — 이엉 결·나뭇결·돌·회벽 무늬와 구석 그늘): 같은 이름이 있으면 그것으로 갈아 끼운다 */
await loadBaked('fhouse', 'ftown', 'ffolk', 'fbeasts', 'fyard', 'fprops');
/* 채우기 1(12-08 「블렌더로 할 수 있는 만큼 다 했나」): 자리 묶음 둘 — fplaces(포구 · 고개 · 화성 쌓는 터 · 놀이판 · 수차 · 깃발) · fplaces2(3대 고을 · 밤 · 출발 넷 · 산골).
   tools/blender/make_fplaces.py · make_fplaces2.py. 못 읽으면 B1 이 null 을 돌려주어 예전 도형이 그대로 선다(놀이는 같다) */
await Promise.allSettled([loadBaked('fplaces'), loadBaked('fplaces2')]);
import { folkKit } from './folk.js?v=3';
import { GENS, CLOTH_GUNPO, STARTS, FAMILY0, EDU_NEED, ageOf, jobDefault, heirSkill, famCard, readLine, writeLine, JOB_ORDER, HWA_PAY } from './house.js?v=7';
import { GEN2_OPEN_YEARS, FAMILY2, G2_IDS, SKILL2, NB2, PRICE2, GOODS, TRUST, JANG, JANG_NAME, JANG_DAYS, jangHtml, choiceCard, HWA, C4, FAMINE, LEARN, C_NAME, compareCard, talkCard } from './gen2.js?v=2';
import { GEN3_OPEN_YEARS, FAMILY3, BABY3, SKILL3, NB3, PRICE3, HWAN3, SAND, DOC, D3_NAME, H3LINE, N3LINE, sandPanel, docPanel, gunpoBars, PET, RISE, TAG1862, END8, endOf, jokboHtml } from './gen3.js?v=3';
import { SOK, RUN_OK, MW, MW_T, DUES, YB, SANP, H6, MADE6, SAN_LINE, SAN_SAY, SAN_FOLK, MINE, MINE_LINE, MINE_SAY } from './start6.js?v=2';   /* A 차례 6: 출발 넷(노비 · 가난한 양반)과 산골 */   /* 3대 · 세도 정치 때(A 차례 4) */   /* 2대 · 정조 임금 때(A 차례 2) */   /* 「한 집안 백 년」 틀: 시절 · 출발 · 식구 · 집안 기록 */
import { meet } from '../core/bigdogam.js';   /* 채우기 2: 큰 판 도감(사람 · 물건 · 곳) */
import { fiveHtml, trailRow, writeTrail, DG } from './keep.js?v=1';   /* 채우기 2: 끝 화면 다섯 칸 · 족보 한 줄 · 도감 표 */
import { tenseKit } from './tense.js?v=1';   /* 채우기 3: 긴장 손질 — 마감 막대 · 간신히/놓쳤다 · 뒤집히는 카드 · 👁 · 거리 칩 */
/* 소리 끄기(채우기 3 — 오른쪽 위 🔊): 모든 소리가 이 둘을 거친다 */
const MUTE = { on: (() => { try { return localStorage.getItem('kworld_mute') === '1'; } catch (e) { return false; } })() };
const tone = (...a) => { if (!MUTE.on) kTone(...a); }, noise = (...a) => { if (!MUTE.on) kNoise(...a); };
/* 덮개: kit 의 overlay 는 「.marks」가 있으면 족보 줄(kworld_scene_trail)을 저절로 남긴다 — 해마다 · 대마다 줄이 쌓이던 것을 막고, 3대 끝에 한 줄만 직접 남긴다(keep.js writeTrail) */
const overlay = (html, btn, fn) => kitOverlay(html.replace(/class="marks"/g, 'class="marks fm"'), btn, fn);
const art = (n, tints, o) => (typeof n === 'string' && BAKED[n] ? bakedMesh(n, o) : kitArt(n, tints, o));
const artInst = (sc, n, list, tints, o) => (typeof n === 'string' && BAKED[n] ? bakedInst(sc, n, list, o) : kitInst(sc, n, list, tints, o));
const geoOf = (n) => (BAKED[n] ? BAKED[n].geo : artGeo(n)), matOf = (n) => (BAKED[n] ? BAKED[n].mat : artMat);   /* 벼·볏단처럼 직접 InstancedMesh 를 짓는 것용 */
const B1 = (n, o) => (BAKED[n] ? bakedMesh(n, o) : null);   /* 자리 묶음 모델 하나 — 없으면 null(부르는 쪽이 예전 도형을 쓴다) */
const B1at = (n, x, y, z, ry = 0, s = 1, o) => { const m = B1(n, o); if (m) { m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(s); } return m; };
const flagOf = (h, col, n = 'jangdae', h0 = 7) => { const m = B1(n); if (m) { m.material = tintMat(BAKED[n].mat, col); m.scale.setScalar(h / h0); } return m; };   /* 깃발: 구운 무늬는 그대로, 천 색만 곱한다(tmask) */
const NOSH = { shadow: false };
/* 읽어 들인 farm = 모·벼·이삭·볏단·그루터기·콩(tools/blender/make_farm.py) */

const W = 380, H = 240;
const seed0 = +(new URLSearchParams(location.search).get('seed') || (Date.now() % 100000));
const SEASONS = ['봄', '여름', '가을', '겨울'], SLEN = [80, 96, 124, 52], YEARS = 5;
const HOME = [46, 150], GRAN = [53, 145], SEED = [50, 157], NURS = [37, 161], TOBS = [43, 165], DOOR = [44, 147];
const BO = [150, 47], LORD = [226, 66], TOWN = [250, 128], GWE = [271, 104], PAPER = [281, 110], OX = [263, 142], CLOTH = [240, 120];
const DUTY = [104, 142.5]; const TOWN_PTS = [[242, 119], [250, 117], [258, 119], [242, 137], [252, 139], [238, 128], [264, 127]], NEXT_PTS = [[340, 121], [350, 121], [346, 137]], PASS = [302, 128], NEXT = [346, 128], PORT = [262, 207], PEDD = [62, 138];
/* 값 */
const YIELD = 8, FOOD = 8, CAP = 6, CAP_OX = 18, P_OX = 80, P_NB = 120, P_LORD = 160, P_PAPER = 200, HELP = 4, FIXED = 3;
/* 군포는 시절(대)마다 다르다(house.js GENS) — 1대 영조 때는 무겁다가 넷째 해에 반으로(균역법), 해마다 무거워지는 것은 3대 몫 */
/* 2대(포구 큰 장 · A 차례 2): 포구 큰 장 파는 자리 · 포구 큰 상인(배에 싣기) · 보리 씨 · 고개 앞 보부상 무리 */
const PMKT = [247, 195.5], MERCH = [281, 196.5], BSEED = [55, 162], PASSG = [293, 128.5];
const G2 = () => S.gen === 2, G3 = () => S.gen === 3, GL = () => S.gen >= 2, OPEN = () => (S.gen >= 2 ? 9 : S.year);   /* 1대에서 해마다 열리던 것(고갯길 · 담배 · 포구)은 2대엔 처음부터 열려 있다 */
const wetOK = (p) => (p.wet && S.bo >= 6) || (GL() && S.learn === 'sucha' && p.farmer === 'me');   /* 물이 드는 논: 보가 선 개울가 논(1대와 같다) · 2대에 선비에게 수차를 배웠으면 우리 논 */
const GEN = () => GENS[(S.gen || 1) - 1], GUNPO_OF = (y) => (GEN().gunpo || GENS[0].gunpo)[y - 1], GUNPO_WHY_OF = (y) => (GEN().gunpoWhy || GENS[0].gunpoWhy)[y - 1];

/* ───── 화면 ───── */
const { canvas, renderer, scene, cam, resize } = stage({ fog: [0xe4ecd8, 130, 400], exposure: 1.08 });
const hemi = new THREE.HemisphereLight(0xeaf2ff, 0x8a8a5a, 1.3); scene.add(hemi);
const sun = sunLight(scene, { color: 0xfff2d6, intensity: 2.2, box: [64, 64], far: 230, pos: [HOME[0] - 40, 64, HOME[1] + 30], target: [HOME[0], 0, HOME[1]] });
sun.shadow.radius = 3; sun.shadow.blurSamples = 12;   /* 그림자 가장자리를 부드럽게 */
addEventListener('resize', resize); resize();
const drnd = rng(18200), sky = skyDome(scene, drnd, { top: 0x6aa6e8, low: 0xeaf2e0, stars: 0 });
const flat = flatMaker(scene);
const skyMeshes = scene.children.filter((m) => m.geometry && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius >= 250);
const { walkAnim } = people(scene), { person } = folkKit(scene);   /* 사람 = 구워 입힌 모델(folk.js) · 걷기는 kit 그대로 */
const { ring, update: ringsUpdate } = ringsFx(scene);
const v3 = new THREE.Vector3(), _o = new THREE.Object3D(), _c = new THREE.Color();

/* 땅 · 길 · 개울 · 강 */
/* 땅은 land.js 한 장(굴곡 지형 + 칠한 무늬) — 길·마당은 판을 깔지 않고 무늬로 칠한다(가장자리가 칼로 자른 듯하지 않게) */
const ROADS = [], YARDS = [];
const road = (x0, z0, x1, z1) => ROADS.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
road(40, 140.5, 96, 144.5); road(92, 30, 98, 200); road(96, 140.5, 214, 144.5); road(214, 126, 380, 131); road(210, 60, 216, 144.5); road(258, 131, 264, 208);
road(228, 192.5, 298, 197.5); YARDS.push([226, 185, 300, 210, 0xd6c49a]);   /* 포구 큰 장 거리(2대) — 강가를 따라 동서로 */
road(98, 192.4, 122, 195.6); YARDS.push([112, 185, 208, 206, 0xd0bc94]);   /* 화성 쌓는 터 일터 바닥(2대 셋째 해) — 들 남쪽 강가 */
/* 판 밖 세 겹: 언덕 · 먼 마을 · 산 능선 */
/* 먼 산(준호 11-23 「배경도 실감 나게」): 능선 세 겹 — 가까울수록 짙고 멀수록 하늘빛에 묻힌다. 밑자락은 안개빛(골짜기 안개). 하늘 둥근 지붕 안쪽 */
const RIDGES = []; { const ridge = (r, h0, h1, col, seed, n = 128) => { const pos = [], colr = [], idx = [], c0 = new THREE.Color(col); let h = (h0 + h1) / 2;
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; h = clamp(h + (Math.sin(i * 0.9 + seed) * 0.6 + Math.sin(i * 0.23 + seed * 2) * 0.9 + (drnd() - 0.5) * 1.2) * (h1 - h0) * 0.12, h0, h1); const hh = i === n ? pos[4] : h;
      pos.push(190 + Math.cos(a) * r, -20, 110 + Math.sin(a) * r, 190 + Math.cos(a) * r, hh, 110 + Math.sin(a) * r); colr.push(1, 1, 1, 0, 0, 0); if (i < n) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.userData = { c0, r }; m.renderOrder = -1; scene.add(m); RIDGES.push(m); return m; };
  ridge(1000, 60, 170, 0xa8b8c4, 3); ridge(860, 40, 120, 0x8ea4a8, 7); ridge(720, 24, 80, 0x6f8c78, 11); }
/* 능선 빛: 철·하늘빛에 맞춰 — 멀수록 하늘(안개)빛, 밑자락은 안개 */
function paintRidges(haze) { RIDGES.forEach((m, k) => { const ca = m.geometry.attributes.color, top = m.userData.c0.clone().lerp(haze, [0.55, 0.38, 0.22][k]), bot = haze.clone(); for (let i = 0; i < ca.count; i += 2) { ca.setXYZ(i, bot.r, bot.g, bot.b); ca.setXYZ(i + 1, top.r, top.g, top.b); } ca.needsUpdate = true; }); }
paintRidges(new THREE.Color(0xdfe8e4));
{ artInst(scene, 'thatch_a', [[-30, 60, 1.2, 1], [-44, 74, 1.2, 0.4], [150, -30, 1.2, 0], [170, -40, 1.2, 2], [410, 180, 1.2, 1]].map(([x, z, k, r]) => [x, hAt(x, z) - 0.3, z, k, r]), { wall: 0xd9c6a2 }, { shadow: false }); }
/* 고개(이웃 고을 가는 길): 양쪽 언덕 사이 좁은 길 */
/* (고개 양쪽 언덕은 land.js 지형이 솟아서 만든다) */
const passGate = art('hongsal') || box(8, 5, 0.4, 0xb0302a); passGate.position.set(PASS[0], 0, PASS[1] + 0.5); passGate.rotation.y = Math.PI / 2; scene.add(passGate);
const passBar = B1('mokchaek') || box(0.5, 1.2, 9, 0x6a4a2a); if (BAKED.mokchaek) { passBar.position.set(PASS[0] - 2, 0, PASS[1] + 0.5); passBar.rotation.y = Math.PI / 2; } else at(passBar, PASS[0] - 2, 0.9, PASS[1] + 0.5); scene.add(passBar);   /* 길막이 목책(채우기 1) */
const portBar = B1('mokchaek') || box(9, 1.2, 0.5, 0x6a4a2a); if (BAKED.mokchaek) portBar.position.set(261, 0, 170); else at(portBar, 261, 0.9, 170); scene.add(portBar);

/* 집 · 읍내 · 장 */
const putArt = (n, x, z, ry = 0, s = 1, tint) => { const m = art(n, tint); if (!m) return null; m.position.set(x, 0, z); m.rotation.y = ry; m.scale.setScalar(s); scene.add(m); return m; };
putArt('thatch_a', HOME[0], HOME[1] - 6, 0, 1.15, { wall: 0xe0cda8 }); putArt('shed', GRAN[0] + 4, GRAN[1] - 4, 0, 1); putArt('ssaldok', GRAN[0], GRAN[1]); putArt('jangdok', 38, 150); putArt('jige', SEED[0] + 2.2, SEED[1]); putArt('sack', SEED[0], SEED[1]);
putArt('well', 58, 128); putArt('tree_big', 64, 122, 0, 1.3); putArt('jangseung', 90, 138); putArt('jangseung', 90, 148, 0.4); putArt('sotdae', 88, 152);
putArt('tile_a', LORD[0], LORD[1] - 8, 0, 1.3); putArt('tile_b', LORD[0] + 16, LORD[1] - 4, -1.57, 1.1); putArt('gate_house', LORD[0], LORD[1] + 2, 0, 1);
putArt('hall', 278, 94, 0, 1.25); putArt('gwe', GWE[0], GWE[1]); putArt('drum', GWE[0] - 5, GWE[1]); putArt('hongsal', 271, 114, 0, 0.9);
artInst(scene, 'stall', [[242, 0, 118, 1, 0], [250, 0, 116, 1, 0], [258, 0, 118, 1, 0], [242, 0, 138, 1, 3.14], [252, 0, 140, 1, 3.14]], {}, {});
artInst(scene, 'shop', [[234, 0, 128, 1, 1.57], [268, 0, 126, 1, -1.57]], {}, {}); putArt('goods_rice', 250, 117.5); putArt('goods_cloth', CLOTH[0] + 2, CLOTH[1] - 2); putArt('goods_tob', 258, 119.5); putArt('stage', 252, 152, 0, 1);
artInst(scene, 'thatch_b', [[232, 0, 150, 1, 0.3], [272, 0, 148, 1, -0.4], [284, 0, 130, 1, 1.2], [226, 0, 110, 1, 0.8], [290, 0, 150, 1, 0.2]], { wall: 0xd9c6a2 }, {});
artInst(scene, 'stall', [[340, 0, 120, 1, 0], [350, 0, 120, 1, 0], [346, 0, 138, 1, 3.14]], {}, {}); artInst(scene, 'thatch_a', [[334, 0, 108, 1, 0.5], [360, 0, 112, 1, -0.3], [362, 0, 140, 1, 0.9], [332, 0, 148, 1, 0.2]], { wall: 0xd2bc94 }, {}); putArt('goods_tob', 350, 121.5); putArt('goods_cloth', 340, 121.5);
putArt('dock', PORT[0], PORT[1] + 5); const ship = putArt('ferry', PORT[0] + 6, PORT[1] + 12, 0.3, 1.4); putArt('sack_pile', PORT[0] - 5, PORT[1] - 1); putArt('barrel', PORT[0] + 5, PORT[1] - 1);
/* ───── 포구 큰 장(2대 — A-6 「포구 큰 장」 새 지역): 강가 장거리 · 가게 줄 · 쌀가마 더미 · 객주 · 배 셋. 1대에는 숨겨 둔다(포구는 2대에 커진다) ───── */
const PORTG = [], BOATS = [];
{ const P = (m) => { if (m) { PORTG.push(m); m.visible = false; } return m; };
  P(artInst(scene, 'stall', [[237, 0, 188.6, 1, 0], [247, 0, 188.6, 1, 0], [275, 0, 188.6, 1, 0], [285, 0, 188.6, 1, 0], [237, 0, 201.2, 1, Math.PI], [247, 0, 201.2, 1, Math.PI], [275, 0, 201.6, 1, Math.PI]], {}, {}));
  P(putArt('chail_w', 242, 188.2, 0)); P(putArt('chail_b', 280, 188.4, 0)); P(putArt('chail_b', 242, 201.6, Math.PI)); P(putArt('chail_w', 270, 201.8, Math.PI));
  P(putArt('goods_rice', 247, 189.4)); P(putArt('goods_cloth', 237, 189.4)); P(putArt('goods_tob', 275, 189.4)); P(putArt('goods_rice', 285, 189.4)); P(putArt('goods_tob', 237, 200.4, Math.PI)); P(putArt('goods_rice', 247, 200.4, Math.PI)); P(putArt('goods_cloth', 275, 200.8, Math.PI));
  for (const [x, z, r] of [[253, 205, 0.2], [269, 205.6, 1.1], [291, 203, 0.6], [232, 205, 2]]) P(putArt('sack_pile', x, z, r));
  for (const [x, z] of [[256, 203.4], [272, 203.6], [289.5, 201], [235, 203.2], [266, 204.2]]) P(putArt(x % 2 ? 'barrel' : 'sack', x, z, x * 0.7));
  P(putArt('tile_b', 292, 186, Math.PI, 0.82)); P(putArt('jangdok', 286.5, 190.6)); P(putArt('jangdok', 297.5, 190.4));   /* 객주(포구 큰 상인의 집) */
  { let pole = flagOf(7, 0xc8402a); if (!pole) { pole = new THREE.Group(); pole.add(at(cyl(0.12, 0.14, 7, 0x5a4630, 6), 0, 3.5, 0)); const fl = box(0.08, 1.6, 2.6, 0xc8402a); fl.castShadow = false; pole.add(at(fl, 0, 6.1, 1.3)); } pole.position.set(257.5, 0, 189.5); scene.add(pole); P(pole); }   /* 장대 깃발: 포구 큰 장이 선다 */
  /* 채우기 1: 선창(강으로 뻗은 나무 다리 — 짐배가 닿는 곳) · 그물 말리는 틀. 꾸밈이라 부딪힘은 없다 */
  for (const [n, x, z, r] of [['seonchang', 287, 209.4, 0], ['geumul_dae', 231.4, 208.3, 0.22], ['geumul_dae', 296.6, 207.6, -0.5]]) { const m = B1at(n, x, 0, z, r); if (m) { scene.add(m); P(m); } }
  /* 배 셋: 나룻배 둘 + 돛을 단 큰 짐배(채우기 1 — 황포돛배 모델. 못 읽으면 예전처럼 나룻배를 키우고 돛대와 돛을 세운다) */
  for (const [x, z, r, s] of [[244, 219.5, 0.15, 1.25], [253, 225, -0.4, 1.1]]) { const b = P(putArt('ferry', x, z, r, s)); if (b) BOATS.push({ m: b, y0: b.position.y, ph: x }); }
  { const g = new THREE.Group(), hp = B1('hwangpo'); if (hp) { hp.position.set(1.9, -0.2, 0); g.add(hp); } else { const hull = art('ferry'); if (hull) { hull.scale.set(2.1, 1.9, 2.1); g.add(hull); } g.add(at(cyl(0.16, 0.2, 9.5, 0x6a4a2a, 6), 0, 4.9, 0)); const sail = box(0.1, 6.2, 4.4, 0xf0e4c8); sail.castShadow = true; g.add(at(sail, 0.3, 5.6, 0)); g.add(at(box(0.14, 0.14, 4.8, 0x6a4a2a), 0.3, 8.7, 0));
    for (const [x, z] of [[-0.6, -1.6], [0.6, -1.2], [0, 1.4]]) { const s = art('sack'); if (s) { s.position.set(x, 0.9, z); s.scale.setScalar(1.2); g.add(s); } } }
    g.position.set(285, 0, 224); g.rotation.y = 0.12; scene.add(g); P(g); BOATS.push({ m: g, y0: 0, ph: 3, big: true, x0: 285 }); } }
/* ───── 화성 쌓는 터(2대 셋째 해 — A-6 새 지역 · 교과서 밖 이야기): 들 남쪽 강가. 성벽 · 치(튀어나온 네모 성벽) · 비계 · 들어 올리는 틀(거중기를 닮게 우리가 세운 막대 · 바퀴 · 밧줄) · 돌 다듬는 자리 · 역소.
   2대 셋째 해부터만 보인다 — 셋째 해엔 쌓는 중(비계 · 틀 · 일꾼), 넷째 해부터는 다 쌓은 성벽(꾸민 자리: 놀이에서는 우리 고을 남쪽 강가) ───── */
const LIFT = [163.4, 197.6], DRESS = [178, 188.9], PAYT = [124, 191.6], STONE0 = [156, 199.2], HWA_TAGP = [152, 200];
const HWAG = [], HWA3 = [], HWA4 = [], LIFTB = [], HWA_RECT = [[117.6, 206.4, 201.7, 205.3], [125.6, 134.4, 197.2, 205.3]], HWA_COL = [[153.6, 197.1, 0.5], [153.6, 201.3, 0.5], [158.4, 197.1, 0.5], [158.4, 201.3, 0.5], [160.6, 199.2, 1.1], [156, 199.2, 1.0], [124, 188.4, 1.5]];
const hwaRig = { lift: 0, stone: null, rope: null, wheel: null, dressB: null, chips: [] };
{ const sm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.93 }), bg = new THREE.BoxGeometry(1, 1, 1), base = [], later = [], cols = [0xb4ad9e, 0xa8a090, 0xc2baa8, 0x9c9586, 0xb8b0a0, 0xaca898, 0xbcb2a0];
  const WZ = 203.5, CH = 0.9, courses = (x) => (x < 151 ? 6 : x < 172 ? 3 : x < 188 ? 2 : 1);   /* 셋째 해: 틀 앞은 아직 세 줄 — 올린 돌이 보이게 */
  for (let c = 0; c < 7; c++) for (let x = 118 + (c % 2) * 0.9; x < 206; x += 1.8) { const L = Math.min(1.8, 206 - x); if (L < 0.7) continue;
    if (c === 6) { if (Math.round((x - 118) / 1.8) % 2) continue; (x < 151 ? base : later).push([x + L / 2, 6 * CH + 0.4, WZ - 1.05, L - 0.08, 0.8, 0.9]); continue; }   /* 여장(맨 윗줄 낮은 담): 띄엄띄엄 */
    const b = [x + L / 2, c * CH + CH / 2, WZ, L - 0.06, CH - 0.05, 3];
    if (c === 3 && x >= 151 && x < 158.5) LIFTB.push(b); else (c < courses(x) ? base : later).push(b); }
  for (let c = 0; c < 7; c++) for (let x = 126 + (c % 2) * 0.9; x < 134; x += 1.8) { const L = Math.min(1.8, 134 - x); if (L < 0.7) continue; if (c === 6) { if (Math.round((x - 126) / 1.8) % 2) continue; base.push([x + L / 2, 6 * CH + 0.4, 197.7, L - 0.08, 0.8, 0.8]); continue; } base.push([x + L / 2, c * CH + CH / 2, 199.6, L - 0.06, CH - 0.05, 4.6]); }   /* 치 */
  /* 채우기 1: 성돌 · 여장(성가퀴)은 구운 돌 모델을 같은 자리 · 같은 크기로 — 돌마다 빛만 조금씩 달리 곱한다 */
  const BD = BAKED.seong_dol, BY = BAKED.yeojang, cols2 = [0xffffff, 0xeeeae0, 0xfff6ea, 0xe2ded4, 0xf6f0e6, 0xeae6dc, 0xfaf2e6], isY = (q) => q[4] === 0.8 && q[5] < 1, liftM = BD ? BD.mat.clone() : null; if (liftM) liftM.color.setRGB(1.34, 1.31, 1.24);   /* 내가 올린 돌은 갓 다듬어 더 희다 */
  const mk1 = (geo, mat, list, grp, den, cl, br = 1) => { if (!list.length) return null; const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { _o.position.set(q[0], q[1], q[2]); _o.scale.set(q[3] / den[0], q[4] / den[1], q[5] / den[2]); _o.rotation.set(0, 0, 0); _o.updateMatrix(); m.setMatrixAt(i, _o.matrix); m.setColorAt(i, _c.set(cl[(i * 5 + Math.floor(q[0] * 1.7)) % cl.length]).multiplyScalar(br)); }); m.castShadow = true; m.receiveShadow = true; m.visible = false; scene.add(m); grp.push(m); return m; };
  const mk = (list, grp) => { if (BD && BY) { mk1(BD.geo, BD.mat, list.filter((q) => !isY(q)), grp, [1.74, 0.85, 3.0], cols2, 1.2); mk1(BY.geo, BY.mat, list.filter(isY), grp, [1.72, 0.8, 0.9], cols2, 1.2); } else mk1(bg, sm, list, grp, [1, 1, 1], cols); };
  mk(base, HWAG); mk(later, HWA4);
  for (const q of LIFTB) { const m = B1('seong_dol') || box(q[3], q[4], q[5], 0xd2cab8); if (BD) { m.scale.set(q[3] / 1.74, q[4] / 0.85, q[5] / 3.0); m.material = liftM; } m.position.set(q[0], q[1], q[2]); m.visible = false; scene.add(m); q.m = m; }   /* 내가 틀로 올리는 돌(넷) */
  const G3 = (m) => { if (m) { m.visible = false; scene.add(m); HWA3.push(m); } return m; };
  /* 비계: 쌓는 중인 가운데 토막 앞 */
  if (BAKED.bigye && BAKED.bigye_post) { const L = []; for (let x = 147; x < 175; x += 4) L.push([x, 0, 201.1, 1, 0]); G3(bakedInst(scene, 'bigye', L)); G3(B1at('bigye_post', 175, 0, 201.1)); G3(B1at('sadari', 169, 0, 198.86)); G3(B1at('sadari', 149, 0, 198.86)); G3(B1at('heotgan', 147, 0, 187.1)); G3(B1at('mokjae', 156.6, 0, 187.3, 0.06)); G3(B1at('mokjae', 133.4, 0, 196.4, 0.02, 0.9)); }   /* 채우기 1: 새끼줄로 묶은 통나무 비계 · 발판 · 사다리 */
  else { for (let x = 147; x <= 175; x += 4) G3(at(cyl(0.09, 0.11, 6.4, 0x7a5a36, 5), x, 3.2, 201.1));
    for (let x = 147; x < 175; x += 4) for (const y of [2.1, 4.1]) G3(at(box(4.1, 0.12, 0.9, 0xa07a4a), x + 2, y, 200.7)); }
  /* 들어 올리는 틀: A 모양 다리 둘 · 윗보 · 도르래 · 옆 바퀴(돌리면 밧줄이 감긴다) · 매달린 돌 */
  const pole = (a, b, r = 0.13, col = 0x6a4a2a) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), m = cyl(r, r * 1.15, L, col, 6); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };
  const fr = new THREE.Group(), GJ = !!(BAKED.geojunggi && BAKED.geojunggi_wheel && BAKED.geojunggi_hook && BAKED.rope_unit);
  /* 채우기 1: 거중기 — 나무 틀 · 위아래 도르래(바퀴 넷씩) · 밧줄 · 옆 물레 · 매달린 돌. 움직이는 셋(물레 · 밧줄 · 돌)은 따로 구운 조각이라 예전과 똑같이 돈다 */
  if (GJ) { fr.add(B1('geojunggi')); const wh = B1('geojunggi_wheel'); wh.position.set(4.6, 2.05, 0); fr.add(wh); hwaRig.wheel = wh; const rope = B1('rope_unit', NOSH); fr.add(rope); hwaRig.rope = rope; const stn = B1('geojunggi_hook'); fr.add(stn); hwaRig.stone = stn; stn.position.set(0, 0.45, 0); hwaRig.hookTop = 1.5; }
  else {
  for (const dx of [-2.4, 2.4]) { fr.add(pole([dx, 0, -2.1], [dx * 0.9, 7.1, 0]), pole([dx, 0, 2.1], [dx * 0.9, 7.1, 0]), at(box(0.12, 0.12, 3.3, 0x6a4a2a), dx * 0.95, 2.4, 0)); }
  fr.add(at(box(4.8, 0.34, 0.34, 0x5a3e24), 0, 7.15, 0));
  { const pl = at(cyl(0.36, 0.36, 0.3, 0x8a6a40, 12), 0, 6.8, 0); pl.rotation.z = Math.PI / 2; fr.add(pl); }
  const wh = new THREE.Group(); { const rim = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.11, 6, 22), M(0x7a5634)); rim.castShadow = true; rim.rotation.y = Math.PI / 2; wh.add(rim); for (let k = 0; k < 6; k++) { const sp = box(0.08, 3.4, 0.1, 0x6a4a2a); sp.rotation.x = (k / 6) * Math.PI; wh.add(sp); } for (let k = 0; k < 8; k++) { const hd = box(0.5, 0.09, 0.09, 0x5a3e24); const a = (k / 8) * Math.PI * 2; hd.position.set(0, Math.cos(a) * 1.9, Math.sin(a) * 1.9); wh.add(hd); } const ax = at(cyl(0.22, 0.22, 1.3, 0x5a3e24, 8), 0, 0, 0); ax.rotation.z = Math.PI / 2; wh.add(ax); }   /* 바퀴(손잡이 여덟) */
  wh.position.set(4.6, 2.05, 0); fr.add(wh); hwaRig.wheel = wh;
  for (const dx of [-0.55, 0.55]) fr.add(at(box(0.18, 2.2, 0.18, 0x6a4a2a), 4.6 + dx, 1.1, 0));
  fr.add(pole([0.25, 6.75, 0], [4.6, 2.2, 0], 0.035, 0xd8c8a0));   /* 도르래 → 바퀴 밧줄 */
  const rope = cyl(0.04, 0.04, 1, 0xd8c8a0, 5); fr.add(rope); hwaRig.rope = rope;
  const stn = box(1.6, 0.86, 1.1, 0xc8c0ae); fr.add(stn); hwaRig.stone = stn; stn.position.set(0, 0.45, 0); }
  fr.position.set(STONE0[0], 0, STONE0[1]); G3(fr);
  /* 돌 다듬는 자리: 받침 통나무 · 다듬을 돌 · 돌 조각 · 망치 */
  if (BAKED.dol_teo && BAKED.dol_rough && BAKED.dol_dressed) { G3(B1at('dol_teo', 178.1, 0, 191.4)); hwaRig.dressR = G3(B1at('dol_rough', 178.1, 0.8, 191.4)); hwaRig.dressB = G3(B1at('dol_dressed', 178.1, 0.8, 191.4));   /* 채우기 1: 거친 돌 → (다듬는 동안) 반듯한 돌 */
    for (const [x, z, r] of [[183, 193.4, 0.3], [186.6, 192.6, 1.1], [181.2, 193.8, 2]]) G3(B1at('dol_dressed', x, 0.4, z, r)); }
  else { for (const [x, z] of [[176.8, 191.4], [179.4, 191.4]]) { const lg = cyl(0.2, 0.2, 1.6, 0x7a5a36, 6); lg.rotation.x = Math.PI / 2; G3(at(lg, x, 0.2, z)); }
  hwaRig.dressB = G3(at(box(1.5, 0.8, 1.0, 0xa8a090), 178.1, 0.8, 191.4));
  for (let k = 0; k < 9; k++) { const c = box(0.22 + (k % 3) * 0.08, 0.08, 0.18, 0xc8c0b0); c.rotation.y = k; G3(at(c, 176.4 + (k * 0.47) % 3.6, 0.05, 189.9 + ((k * 0.73) % 1.4))); }
  for (const [x, z, r] of [[183, 193.4, 0.3], [186.6, 192.6, 1.1], [181.2, 193.8, 2]]) { const b = box(1.4, 0.8, 1.0, 0xbab2a2); b.rotation.y = r; G3(at(b, x, 0.4, z)); } }   /* 다듬은 돌 */
  G3(artInst(scene, 'rock_a', [[194, 0, 190.6, 1.3, 0.2], [196.4, 0, 192.2, 1.1, 1.3], [198.2, 0, 190.2, 1.4, 2.4], [195.6, 0, 188.8, 1.0, 0.7], [200, 0, 192.4, 1.2, 1.8], [192.6, 0, 192.8, 0.9, 2.9]], {}, {}));   /* 막돌 더미 */
  G3(putArt('handcart', 190, 195.2, 0.4)); G3(putArt('sack', 186.4, 195.6, 1));
  /* 역소(품삯 셈하는 곳): 차일 · 책상 · 장부 · 엽전 · 노란 깃발 */
  G3(putArt('chail_w', 124, 187.4, 0)); if (BAKED.yeokso_desk) G3(B1at('yeokso_desk', 124, 0, 188.6)); else { G3(at(box(2.6, 0.75, 1.0, 0x8a6a40), 124, 0.38, 188.6)); G3(at(box(0.7, 0.05, 0.5, 0xf4ecd8), 123.4, 0.78, 188.6)); }
  { const cn = G3(putArt('coins', 124.8, 188.6, 0)); if (cn) cn.position.y = 0.76; }
  for (const [x, col] of [[119.8, 0xe8b830], [139.6, 0xc8402a], [171, 0xe8b830]]) { let g = flagOf(7.5, col); if (!g) { g = new THREE.Group(); g.add(at(cyl(0.1, 0.12, 7.5, 0x5a4630, 6), 0, 3.75, 0)); const f = box(0.06, 1.4, 2.2, col); f.castShadow = false; g.add(at(f, 0, 6.6, 1.1)); } g.position.set(x, 0, 187.2 + (x > 160 ? 9 : 0)); G3(g); }   /* 공사 깃발 */
}
/* 넷째 해 장터 놀이판(읍내 남쪽 — 탈놀이 마당 · 전기수 멍석) · 고을에 온 선비 · 포구 우리 가게(장사 밑천) · 수차 */
const TALC = [252, 158.8], TALP = [252, 165.6], JEONC = [238, 160.6], JEONP = [238.6, 166.4], SEONBI = [89.6, 136.0], SEONBI_P = [86.6, 137.8], GIVE = [58.4, 145.6], GATE_OUT = [64.6, 144.2], RATION = [40.4, 153.6], SHOPP = [264.5, 197.6];
const TALG = [], SHOPG = [];
{ const T = (m) => { if (m) { m.visible = false; scene.add(m); TALG.push(m); } return m; };
  T(B1at('meongseok', JEONC[0], 0, JEONC[1] + 1.4) || at(box(5.6, 0.06, 3.4, 0xc8b070), JEONC[0], 0.04, JEONC[1] + 1.4));   /* 멍석 */
  if (BAKED.buk && BAKED.janggu) { T(B1at('buk', TALC[0] - 4.75, 0, TALC[1] - 1.45, 0.3, 0.85)); T(B1at('janggu', TALC[0] + 4.7, 0, TALC[1] - 1.5, -0.3)); }   /* 채우기 1: 북(받침에 얹은) · 장구 — 앉은 풍물잡이 앞에 놓는다 */
  else { const dr = cyl(0.55, 0.55, 0.62, 0xa8402a, 14); dr.rotation.z = Math.PI / 2; T(at(dr, TALC[0] - 5.2, 0.62, TALC[1] - 3.6)); const jg = cyl(0.3, 0.3, 1.1, 0xc89a5a, 12); jg.rotation.z = Math.PI / 2; T(at(jg, TALC[0] + 5.0, 0.5, TALC[1] - 3.6)); }   /* 북 · 장구 */
  const S2 = (m) => { if (m) { m.visible = false; scene.add(m); SHOPG.push(m); } return m; };
  S2(putArt('stall', 264.5, 201.4, Math.PI)); S2(putArt('chail_w', 264.5, 201.8, Math.PI)); S2(putArt('goods_cloth', 263.4, 200.6, Math.PI)); S2(putArt('goods_tob', 265.8, 200.6, Math.PI));
  { let g = flagOf(6, 0xffcf4d); if (!g) { g = new THREE.Group(); g.add(at(cyl(0.1, 0.12, 6, 0x5a4630, 6), 0, 3, 0)); const f = box(0.06, 1.3, 2, 0xffcf4d); f.castShadow = false; g.add(at(f, 0, 5.2, 1)); } g.position.set(268.4, 0, 200.8); S2(g); } }
const suchaM = (() => { const g = new THREE.Group(); if (BAKED.sucha_wheel && BAKED.sucha_frame) { const w = B1('sucha_wheel'), f = B1('sucha_frame'); w.position.y = 0.45; f.position.y = 0.3; g.add(f, w); g.userData.wh = w; return (g.visible = false, scene.add(g), g); }   /* 채우기 1: 받침틀은 서 있고 바퀴만 돈다 */
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.09, 6, 18), M(0x7a5634)); rim.rotation.y = Math.PI / 2; g.add(rim); for (let k = 0; k < 8; k++) { const b = box(0.06, 0.5, 0.3, 0x8a6a40); const a = (k / 8) * Math.PI * 2; b.position.set(0, Math.cos(a) * 1.2, Math.sin(a) * 1.2); b.rotation.x = -a; g.add(b); } for (const dz of [-0.5, 0.5]) g.add(at(box(0.14, 1.6, 0.14, 0x6a4a2a), 0, 0.8, dz)); g.visible = false; scene.add(g); return g; })();   /* 수차(물레바퀴) — 선비에게 배운 집만 */
/* 나무(준호 11-23 「좀 더 정교하게」): 고르게 흩던 것을 숲 덩이로 모아 심는다 — 소나무 숲(가지·솔잎 구름이 보이는 farmtree 모델), 느티나무·떨기 섞임,
   개울가엔 버드나무 줄, 놀이 넓이 밖 산비탈엔 숲(멀어서 가벼운 모델·그림자 없음). 잎이 따로인 나무는 철마다 물들고 겨울엔 잎이 진다(LEAFS). */
const treeAvoid = (x, z) => (x > 96 && x < 222 && z > 40 && z < 200) || (x > 14 && x < 96 && z > 96 && z < 206) || (x > 216 && x < 296 && z > 52 && z < 212) || (x > 324 && x < 372 && z > 98 && z < 156) || Math.abs(z - 128.5) < 7 || Math.abs(z - 142.5) < 5 || lineDist(x, z, STREAM)[0] < 6.5 || (Math.abs(x - 95) < 4);
const LEAFS = [], LITE = [];   /* LITE = 느린 기기에서 그림자를 끌 장식(나무·떨기) */
{ const T = { ft_pine: [], ft_pine2: [], zel: [], ft_bush: [], rock_a: [], wil: [] }, put = [];
  const ok = (x, z, gap) => !treeAvoid(x, z) && !put.some((q) => Math.abs(q[0] - x) < gap && Math.abs(q[1] - z) < gap);
  for (let c = 0; c < 17; c++) { const cx = 4 + drnd() * 372, cz = 20 + drnd() * 190, pineLand = cz < 60 || cx > 296 || cx < 14; let n = 3 + Math.floor(drnd() * 5);
    for (let i = 0; i < n * 3 && n > 0; i++) { const a = drnd() * 6.28, r = Math.sqrt(drnd()) * 11, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (!ok(x, z, 3.6)) continue; n--; put.push([x, z]);
      const k = drnd(), nm = pineLand ? (k < 0.45 ? 'ft_pine' : k < 0.8 ? 'ft_pine2' : k < 0.92 ? 'ft_bush' : 'rock_a') : (k < 0.3 ? 'ft_pine' : k < 0.5 ? 'zel' : k < 0.62 ? 'ft_pine2' : k < 0.86 ? 'ft_bush' : 'rock_a');
      T[nm].push([x, hAt(x, z) - 0.05, z, (nm === 'zel' ? 0.75 : nm === 'rock_a' ? 1.2 : 0.85) + drnd() * 0.4, drnd() * 6.28]); } }
  /* 개울가 버드나무: 물가를 따라 드문드문 */
  for (let x = 66; x < 250; x += 9 + drnd() * 12) { const z = drnd() < 0.5 ? 39.4 - drnd() * 1.5 : 53.6 + drnd() * 1.5; if ((Math.abs(x - 95) < 6) || Math.abs(x - 150) < 9 || Math.abs(x - 118) < 5 || (z > 52 && x > 104 && x < 216)) continue; T.wil.push([x, hAt(x, z), z, 0.85 + drnd() * 0.35, drnd() * 6.28]); }
  T.wil.push([60, 0, 126, 1, 0.4], [100, 0, 120, 0.95, 2]);
  for (const nm in T) T[nm] = T[nm].filter((q) => !(q[0] > 325 && q[0] < 357 && q[2] > 39 && q[2] < 73));   /* A 차례 6: 산골 뙈기밭 자리(비탈)는 나무를 비운다 — 다른 나무 자리는 그대로 */
  for (const nm of ['ft_pine', 'ft_pine2', 'ft_bush', 'rock_a']) LITE.push(artInst(scene, nm, T[nm], {}, { shadow: true }));
  LITE.push(artInst(scene, 'ft_zel_trunk', T.zel, {}, { shadow: true })); const zl = artInst(scene, 'ft_zel_leaf', T.zel, {}, { shadow: true }); if (zl) LEAFS.push([zl, 'ft_zel_leaf', 'zel']); LITE.push(zl);
  LITE.push(artInst(scene, 'ft_wil_trunk', T.wil, {}, { shadow: true })); const wl = artInst(scene, 'ft_wil_leaf', T.wil, {}, { shadow: true }); if (wl) LEAFS.push([wl, 'ft_wil_leaf', 'wil']); LITE.push(wl);
  /* 판 밖 산비탈 숲: 언덕마다 덩이로 */
  const F = { pine_a: [], pine_b: [], tree_b: [] };
  for (let c = 0; c < 46; c++) { let cx, cz; const side = c % 4; if (side === 0) { cx = -150 + drnd() * 680; cz = -150 + drnd() * 150; } else if (side === 1) { cx = -200 + drnd() * 190; cz = drnd() * 260; } else if (side === 2) { cx = 392 + drnd() * 200; cz = drnd() * 260; } else { cx = -150 + drnd() * 680; cz = 292 + drnd() * 120; }
    const n = 5 + Math.floor(drnd() * 8); for (let i = 0; i < n; i++) { const a = drnd() * 6.28, r = Math.sqrt(drnd()) * 16, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; const k = drnd(), nm = k < 0.5 ? 'pine_a' : k < 0.8 ? 'pine_b' : 'tree_b'; F[nm].push([x, hAt(x, z) - 0.2, z, 1.4 + drnd() * 1.1, drnd() * 6.28]); } }
  for (const nm in F) artInst(scene, nm, F[nm], { leaf: 0x4e7a3a, bark: 0x5a4636 }, { shadow: false }); }
artInst(scene, 'reed', Array.from({ length: 110 }, () => { const x = 70 + drnd() * 180, z = 40.4 + drnd() * 2.6 + (drnd() < 0.5 ? 9.2 : 0); return [x, hAt(x, z), z, 0.8 + drnd() * 0.6, drnd() * 6]; }), {}, { shadow: false });

/* ───── 고을 꾸미기(준호 11-23 「블렌더로 디자인 해 보자」) — farmset.glb(tools/blender/make_farmset.py).
   집마다 마당(흙바닥·돌담·싸리울·사립문·장독대·텃밭·외양간·감나무), 마을 어귀 정자나무와 평상·서낭당, 개울에 섶다리와 물레방아,
   읍내에 주막·차일 가게·관아 담과 삼문·방 붙이는 판. 낮은 담(돌담·싸리울)은 넘어간다(느려짐), 관아·양반댁 높은 담은 막힌다(WALLS) — 문으로 다닌다. 놀이 규칙은 그대로. ───── */
const WALLS = [], _runs = {};
function wallRun(name, x0, z0, x1, z1, block = true) { const along = Math.abs(x1 - x0) >= Math.abs(z1 - z0), L = along ? Math.abs(x1 - x0) : Math.abs(z1 - z0), n = Math.max(1, Math.round(L / 4)), k = L / (n * 4);
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; (_runs[name] = _runs[name] || []).push([lerp(x0, x1, t), 0, lerp(z0, z1, t), along ? [k, 1, 1] : [k, 1, 1], along ? 0 : Math.PI / 2]); }
  if (block) WALLS.push([Math.min(x0, x1) - (along ? 0 : 0.45), Math.max(x0, x1) + (along ? 0 : 0.45), Math.min(z0, z1) - (along ? 0.45 : 0), Math.max(z0, z1) + (along ? 0.45 : 0), name !== 'gwana_dam']); }   /* 다섯째 = 낮은 담(넘어간다 — 느려질 뿐 막히지 않는다) */
const yard = (x0, z0, x1, z1, c) => YARDS.push([x0, z0, x1, z1, c]);
const SEASON_LEAF = [], SEASON_FRUIT = [];
function gam(x, z, s = 1, ry = 0) { const a = putArt('gam_trunk', x, z, ry, s), b = putArt('gam_leaf', x, z, ry, s), c = putArt('gam_fruit', x, z, ry, s); if (b) LEAFS.push([b, 'gam_leaf', 'gam']); if (c) SEASON_FRUIT.push(c); }
/* 우리 집 */
yard(33, 136, 61, 162); wallRun('dam_stone', 33, 136, 61, 136); wallRun('dam_stone2', 33, 136, 33, 160); wallRun('ul_ssari', 61, 136, 61, 139.5); wallRun('ul_ssari', 61, 149, 61, 157);
putArt('sarip', 61, 147.6, Math.PI / 2); putArt('jangdokdae', 37.5, 139.5, 0); putArt('oeyanggan', 57, 153.5, -Math.PI / 2); putArt('namutdan', 42, 137.4, 0); putArt('teotbat', 57, 167, 0, 0.9); gam(36, 157.5, 1.05, 1);
/* 김 서방네 · 박 서방네(넉넉하다) · 최 서방네(빠듯하다) */
yard(19, 105, 41, 124); wallRun('dam_stone', 19, 105, 41, 105); wallRun('ul_ssari', 19, 105, 19, 121); putArt('jangdokdae', 23, 109, 0, 0.9); putArt('teotbat', 24, 129, 0, 0.85); gam(38.5, 108, 0.95, 2); putArt('namutdan', 36, 106.4, 0);
yard(60, 95, 86, 114); wallRun('dam_stone2', 60, 95, 86, 95); wallRun('dam_stone', 60, 95, 60, 111); wallRun('dam_stone', 86, 95, 86, 107); putArt('jangdokdae', 64, 99, 0, 1.1); putArt('oeyanggan', 81.5, 100, 0); gam(63, 110, 1.15, 0.5); gam(83, 110.5, 0.9, 3); putArt('namutdan', 70, 96.4, 0); putArt('namutdan', 73.5, 96.4, 0); putArt('teotbat', 66, 119, 0, 0.9);
yard(73, 145, 91, 162, 0xc4ac7c); wallRun('ul_ssari', 73, 145, 73, 159); wallRun('ul_ssari', 73, 145, 81, 145); putArt('teotbat', 86, 166, 0, 0.7); putArt('namutdan', 76, 146.4, 0);
/* 마을 어귀: 정자나무와 평상 · 서낭당 */
{ const a = putArt('jeongja_trunk', 82, 128), b = putArt('jeongja_leaf', 82, 128); if (b) LEAFS.push([b, 'jeongja_leaf', 'zel']); putArt('pyeongsang', 85.5, 130.5, 0.3); putArt('pyeongsang', 79, 131.5, -0.4); putArt('seonang', 101.5, 151, 1.2); }
/* 개울: 섶다리(큰길이 건너는 곳) · 물레방아 */
putArt('seopdari', 95, 46.5, Math.PI / 2); putArt('mulle_house', 118, 41.4, 0); const mulleWheel = putArt('mulle_wheel', 118, 41.4); if (mulleWheel) mulleWheel.position.set(118, 1.05, 43.0);   /* 바퀴 아래가 개울물에 잠기게 */
{ const d = putArt('didimdol', 176, 46.5, Math.PI / 2, 1.6); if (d) { d.position.y = -0.3; d.scale.set(1.6, 4, 1.6); } }
/* 읍내: 장터 바닥 · 주막 · 차일 가게 · 관아 담과 삼문 · 방 */
yard(232, 112, 270, 146, 0xd2bc8c); putArt('jumak', 224, 139.5, Math.PI); putArt('chail_w', 264, 139, Math.PI); putArt('chail_b', 236, 138.5, Math.PI); putArt('chail_b', 264.5, 118, 0); putArt('chail_w', 236, 118.5, 0);
yard(261, 84, 295, 112, 0xd8c8a0); wallRun('gwana_dam', 261, 112, 267, 112); wallRun('gwana_dam', 275, 112, 295, 112); wallRun('gwana_dam', 295, 84, 295, 112); wallRun('gwana_dam', 261, 84, 261, 112); wallRun('gwana_dam', 261, 84, 295, 84);
putArt('sammun', 271, 112, 0); putArt('bang_pan', 263.5, 116.5, Math.PI);
/* 양반댁 담 */
wallRun('gwana_dam', 208, 46, 244, 46); wallRun('gwana_dam', 244, 46, 244, 68); wallRun('gwana_dam', 208, 46, 208, 68); wallRun('gwana_dam', 208, 68, 220, 68); wallRun('gwana_dam', 232, 68, 244, 68); yard(208, 46, 244, 68, 0xd8c8a0); gam(240, 63, 1.2, 1); gam(212, 50, 1.1, 4);
for (const k in _runs) artInst(scene, k, _runs[k], {}, {});
/* 풀 포기와 들꽃: 길가 · 담 밑 · 논두렁 */
{ const P = [], F = []; for (let i = 0; i < 520; i++) { const x = 10 + drnd() * 360, z = 34 + drnd() * 174; if (WALLS.some((w) => x > w[0] - 1 && x < w[1] + 1 && z > w[2] - 1 && z < w[3] + 1)) continue; if (x > 110 && x < 214 && z > 60 && z < 180) { const gx = (x - 112) % 26, gz = (z - 62) % 30; if (gx < 22.6 && gz < 26.6) continue; } if ((Math.abs(z - 142.5) < 2.4 && x > 40 && x < 214) || (Math.abs(z - 128.5) < 3 && x > 214) || (Math.abs(x - 95) < 3.4) || (z > 43 && z < 50 && x > 86 && x < 244)) continue; (i % 6 ? P : F).push([x, 0, z, 0.8 + drnd() * 0.9, drnd() * 6]); }
  artInst(scene, 'pul', P, {}, { shadow: false }); artInst(scene, 'deulkkot', F, {}, { shadow: false }); }
/* 길잡이가 담을 돌아가게: 관아 안팎이 갈리면 삼문을 먼저 가리킨다 */
const BLOCKS = [[261, 295, 84, 112], [208, 244, 46, 68]];   /* 높은 담으로 두른 곳: 관아 · 양반댁 */
const inGwana = (x, z) => x > 261.4 && x < 294.6 && z > 84.4 && z < 111.6;   /* 담 안쪽만(담 두께에 선 것을 안으로 보면 길잡이가 담 모서리에 걸렸다) */
function segHits(ax, az, bx, bz, r, pad) { const x0 = r[0] - pad, x1 = r[1] + pad, z0 = r[2] - pad, z1 = r[3] + pad; let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
  for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dz, az - z0], [dz, z1 - az]]) { if (p === 0) { if (q < 0) return false; } else { const t = q / p; if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } } } return t0 < t1; }
function routeTo(p) { if (!p) return p; const a = inGwana(S.px, S.pz), b = inGwana(p[0], p[1]), atGate = Math.abs(S.px - 271) < 2.4 && S.pz > 106 && S.pz < 119;   /* 안팎이 갈리면 삼문 안쪽 앞(271,108)과 바깥 앞(271,116)을 거쳐 간다 — 담 모서리로 곧장 가다 막히던 것 */
  if (a && !b) return atGate ? [271, 116.5] : [271, 108]; if (!a && b) { if (atGate) return S.pz > 110.4 ? [271, 107.5] : p; p = [271, 116]; }
  for (const r of BLOCKS) { if (!segHits(S.px, S.pz, p[0], p[1], r, 0.8)) continue; let best = null, bd = 1e9; for (const c of [[r[0] - 2.5, r[2] - 2.5], [r[1] + 2.5, r[2] - 2.5], [r[0] - 2.5, r[3] + 2.5], [r[1] + 2.5, r[3] + 2.5]]) { if (dist(S.px, S.pz, c[0], c[1]) < 1.6 || segHits(S.px, S.pz, c[0], c[1], r, 0.6)) continue; const d = dist(S.px, S.pz, c[0], c[1]) + dist(c[0], c[1], p[0], p[1]) + (segHits(c[0], c[1], p[0], p[1], r, 0.8) ? 400 : 0); if (d < bd) { bd = d; best = c; } } if (best) return best; }
  return p; }
/* 철마다 잎: 봄 연두 · 여름 짙은 초록(모델 색) · 가을 단풍(느티 붉은 갈색 · 감 주황 · 버들 노랑) · 겨울 잎 짐 */
const LEAF_T = { zel: [{ leaf: 0x80c04c, leafd: 0x62a03c, leafl: 0xa4d468 }, {}, { leaf: 0xc8702c, leafd: 0xa25424, leafl: 0xe0a040 }], gam: [{ leaf: 0x7ab84a, leafd: 0x5c9a3a, leafl: 0x9ccc60 }, {}, { leaf: 0xd4642a, leafd: 0xb04a22, leafl: 0xe89a3a }], wil: [{ wil: 0xb4d868, wild: 0x94bc50 }, {}, { wil: 0xdccc58, wild: 0xc0aa44 }] };
let leafSn = -1;
const LEAF_C = { zel: [0x90cc5a, 0x5e9e42, 0xc8702c], gam: [0x86c654, 0x5c9c3e, 0xd4642a], wil: [0xb6da6a, 0x8ebe50, 0xdccc58] };   /* 구워 입힌 나무: 흰 바탕 잎에 철 색을 곱한다 */
function leafSeason(sn) { if (sn === leafSn) return; leafSn = sn; for (const [m, nm, k] of LEAFS) { m.visible = sn !== 3; if (sn < 3) { if (BAKED[nm]) { const mt = tintMat(BAKED[nm].mat, LEAF_C[k][sn]); eachInst(m, (q) => { q.material = mt; }); } else { const g = artGeo(nm, LEAF_T[k][sn]); if (g) m.geometry = g; } } } }
function dressTick() { const sn = S.season; leafSeason(sn); for (const m of SEASON_LEAF) m.visible = sn !== 3; for (const m of SEASON_FRUIT) m.visible = sn === 2; if (mulleWheel) mulleWheel.rotation.z = -S.t * 0.9; }

/* ───── 논 열넷 + 밭 둘 ───── */
const COLX = [112, 138, 164, 190], ROWZ = [62, 92, 122, 152], PW = 22, PD = 26;
const OWN0 = [['lord', 'A', 'lord', 'B'], ['me', 'lord', 'C', 'lord'], ['A', 'me', 'lord', 'B'], ['lord', 'C', null, null]];
const WHO_COL = { me: 0xffcf4d, A: 0x4a8ad6, B: 0xd6564a, C: 0x4ab07a, lord: 0x3a3a44 }, WHO_NAME = { me: '우리', A: '김 서방', B: '박 서방', C: '최 서방', lord: '양반댁' };
const TUFTS = 88;   /* 한 배미에 88그루 — 한 그루 = 포기 넷(블렌더 모델) */
const plots = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const o = OWN0[r][c]; if (!o) continue; plots.push({ id: plots.length, r, c, x0: COLX[c], z0: ROWZ[r], cx: COLX[c] + PW / 2, cz: ROWZ[r] + PD / 2, wet: r < 2, owner0: o, kind: 'paddy' }); }
plots.push({ id: plots.length, x0: 16, z0: 178, cx: 24, cz: 185, w: 16, d: 14, owner0: 'me', kind: 'field', wet: false }, { id: plots.length + 1, x0: 38, z0: 182, cx: 46, cz: 189, w: 16, d: 14, owner0: 'lord', kind: 'field', wet: false });
/* 논에 서는 것(준호 11-20 「벼가 뿔 모양이다」 → 원뿔 대신 블렌더 모델): 자람새마다 한 겹씩, 그 철에 그 모습인 그루만 그린다(그리기 한 번씩) */
const STAGES = ['rice_young', 'rice_grow', 'rice_ripe', 'rice_dead', 'rice_stub', 'tob_plant', 'bean'], stIM = {};
for (const n of STAGES) { const im = new THREE.InstancedMesh(geoOf(n), matOf(n), plots.length * TUFTS); im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; scene.add(im); stIM[n] = im; }
/* 보리(2대): 벼 모델을 빌려 빛깔만 바꾼다 — 겨울 싹은 짙은 초록, 봄에 익으면 옅은 누런빛 */
for (const [n, src, col] of [['barley_young', 'rice_young', 0x8ec060], ['barley_ripe', 'rice_ripe', 0xfff0b0]]) { const mt = matOf(src).clone(); mt.color = new THREE.Color(col); const im = new THREE.InstancedMesh(geoOf(src), mt, plots.length * TUFTS); im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; scene.add(im); stIM[n] = im; }
const ROWLEN = 13.5;   /* 보리 한 고랑 = 논 안을 13.5칸 걸으며 뿌리기(한 논에 네 고랑) */
const rowsDone = (p) => (p.bRow ? p.bRow.filter((v) => v >= ROWLEN).length : 0);
const SHEAF_N = 10, sheafIM = new THREE.InstancedMesh(geoOf('rice_sheaf'), matOf('rice_sheaf'), plots.length * SHEAF_N); sheafIM.count = 0; sheafIM.frustumCulled = false; sheafIM.castShadow = true; scene.add(sheafIM);
let plotDirty = true;
for (const p of plots) { p.w = p.w || PW; p.d = p.d || PD;
  p.soil = box(p.w, 0.14, p.d, 0x9a7a4e); p.soil.castShadow = false; p.soil.receiveShadow = true; at(p.soil, p.cx, 0.05, p.cz); scene.add(p.soil);
  p.flag = new THREE.Group(); p.flagM = flagOf(3, 0x888888, 'gitbal_s', 3); if (p.flagM) p.flag.add(p.flagM); else { p.flag.add(at(cyl(0.07, 0.07, 3, 0x5a4630, 5), 0, 1.5, 0)); p.cloth = box(0.06, 0.7, 1.1, 0xffffff); p.cloth.castShadow = false; p.flag.add(at(p.cloth, 0, 2.6, 0.6)); } p.flag.position.set(p.x0 + 1.2, 0, p.z0 + p.d - 1.2); scene.add(p.flag);
  p.sign = new THREE.Group(); if (BAKED.patmal) p.sign.add(B1('patmal')); else p.sign.add(at(cyl(0.08, 0.08, 1.6, 0x6a4a2a, 5), 0, 0.8, 0), at(box(1.6, 0.9, 0.1, 0xf2e2b8), 0, 1.7, 0)); p.sign.position.set(p.cx, 0, p.z0 + p.d + 1.6); p.sign.visible = false; scene.add(p.sign);
  p.pos = Array.from({ length: TUFTS }, (_, i) => { const gx = i % 8, gz = Math.floor(i / 8); return { gx: p.x0 + 2 + gx * (p.w - 4) / 7, gz: p.z0 + 2 + gz * (p.d - 4) / 10, rx: p.x0 + 1.6 + drnd() * (p.w - 3.2), rz: p.z0 + 1.6 + drnd() * (p.d - 3.2), s: 0.8 + drnd() * 0.5, ry: drnd() * 6.28 }; }); }
/* 땅 · 물 · 논두렁(land.js) */
const land = makeLand(scene, { roads: ROADS, yards: YARDS, plotsRects: plots.map((p) => [p.x0, p.z0, p.x0 + p.w, p.z0 + p.d]) }), groundM = land.ground;
const dikeM = dikes(scene, plots.map((p) => [p.x0, p.z0, p.x0 + p.w, p.z0 + p.d]));
/* 물 댄 논: 하늘이 비치는 물낯(논마다 한 장 — 물을 댔을 때만) */
const paddyW = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), land.wPaddy, plots.length); paddyW.count = 0; paddyW.frustumCulled = false; paddyW.renderOrder = 2; scene.add(paddyW);
const waterSky = new THREE.Color(0xcfe2f0);
/* 이 배미가 지금 어떤 모습인가 → [모델, 높이 배율, 너비 배율] */
function plotStage(p) { if (p.barley) return p.barley === 'ripe' ? ['barley_ripe', 0.92, 1.15] : ['barley_young', S.season === 3 ? 0.5 : 0.62, 0.95];
  if (p.sow === 'none' && !p.stub) return null; const g = clamp(p.grow, 0.12, 1), wb = p.weedBad ? 0.8 : 1;
  if (p.cut) return ['rice_stub', 1, 1];
  if (p.sow === 'tob') return ['tob_plant', (0.35 + 0.75 * g) * wb, 0.55 + 0.5 * g];
  if (p.sow === 'bean') return ['bean', (0.5 + 0.6 * g) * wb, 0.8 + 0.3 * g];
  if (p.dead) return ['rice_dead', 1, 1.15];
  if (p.ripe) return ['rice_ripe', wb, 1.3];
  if (g < 0.4) return ['rice_young', 0.55 + g * 1.2, 0.8 + g];
  return ['rice_grow', (0.45 + 0.55 * g) * wb, 0.95 + 0.35 * g]; }
function flushPlots() { if (!plotDirty) return; plotDirty = false; const cnt = {}; for (const n in stIM) cnt[n] = 0; let sc = 0;
  for (const p of plots) { const st = plotStage(p); if (!st) continue; const im = stIM[st[0]]; if (!im) continue; const neat = p.sow === 'mo' || p.sow === 'tob' || !!p.barley, part = !p.barley && p.bRow && p.cut ? p.bRow : null;   /* 보리를 뿌리는 중: 다 뿌린 고랑만 싹 */
    for (let i = 0; i < TUFTS; i++) { const q = p.pos[i]; let nm = st[0], sx = st[2], sy = st[1], nt = neat;
      if (part && part[clamp(Math.floor((q.gx - p.x0) / (p.w / 4)), 0, 3)] >= ROWLEN) { nm = 'barley_young'; sx = 0.95; sy = S.season === 3 ? 0.5 : 0.62; nt = true; }
      _o.position.set(nt ? q.gx : q.rx, 0.08, nt ? q.gz : q.rz); _o.scale.set(q.s * sx, q.s * sy, q.s * sx); _o.rotation.set(0, q.ry, 0); _o.updateMatrix(); stIM[nm].setMatrixAt(cnt[nm]++, _o.matrix); }
    /* 벤 논에는 볏단을 두 줄로 세워 말린다 */
    if (p.cut && p.kind === 'paddy' && !p.dead && p.sow !== 'tob' && p.sow !== 'bean') for (let k = 0; k < SHEAF_N; k++) { const q = p.pos[(k * 37 + p.id * 11) % TUFTS]; _o.position.set(p.x0 + 3 + (k % 5) * (p.w - 6) / 4 + (q.s - 1) * 1.5, 0.08, p.z0 + (k < 5 ? p.d * 0.33 : p.d * 0.68) + (q.s - 1) * 2); _o.scale.setScalar(1.1 + (q.s - 1) * 0.4); _o.rotation.set(0, q.ry, 0); _o.updateMatrix(); sheafIM.setMatrixAt(sc++, _o.matrix); } }
  for (const n in stIM) { stIM[n].count = cnt[n]; stIM[n].instanceMatrix.needsUpdate = true; } sheafIM.count = sc; sheafIM.instanceMatrix.needsUpdate = true;
  let wc = 0; for (const p of plots) if (p.flood) { _o.position.set(p.cx, 0.17, p.cz); _o.scale.set(p.w - 0.2, 1, p.d - 0.2); _o.rotation.set(0, 0, 0); _o.updateMatrix(); paddyW.setMatrixAt(wc++, _o.matrix); } paddyW.count = wc; paddyW.instanceMatrix.needsUpdate = true; }
function drawPlot(p) { plotDirty = true;
  p.flood = p.kind !== 'field' && p.sow !== 'none' && !p.cut && S.season <= 1 && !(S.drought && !wetOK(p) && S.season >= 1);   /* 물 댄 논 → 물낯을 띄운다 */
  p.soil.material.color.set(S.season === 3 ? 0xdfe3e4 : p.kind === 'field' ? 0x8a6a44 : p.flood ? 0x5a4a34 : S.drought && S.season >= 1 && !wetOK(p) ? 0xb39a66 : 0x8a6c44);
  if (p.flagM) p.flagM.material = tintMat(BAKED.gitbal_s.mat, WHO_COL[p.farmer] || 0x888888); else p.cloth.material.color.set(WHO_COL[p.farmer] || 0x888888); p.flag.visible = !!p.farmer; }
/* 보 · 물길 */
const boG = new THREE.Group(); for (let k = 0; k < 6; k++) { const s = BAKED.bo_stone ? art('bo_stone') : box(3.2, 1.9 + (k % 2) * 0.3, 2.2, 0x8a8a84); if (BAKED.bo_stone) { s.position.set(BO[0] - 8 + k * 3.2, -0.7, BO[1]); s.rotation.y = (k % 3) * 2.1; s.scale.set(1, 1 + (k % 2) * 0.12, 1.05); } else at(s, BO[0] - 8 + k * 3.2, 0.25, BO[1]); s.visible = false; boG.add(s); } scene.add(boG);   /* 보의 돌: 상자 대신 포개 쌓은 막돌(fyard.glb bo_stone) */   /* 개울 바닥(-0.6)부터 쌓는다 */
/* 물길(보가 서면): 보 자리에서 갈라져 나와 논 위쪽을 따라 흐르는 좁은 도랑 — 예전엔 10칸 넓이라 개울이 두 배로 넓어진 것처럼 보였다 */
const canal = land.ribbon([[214, 55.1], [108, 55.1]], 1.5, 0.06); canal.visible = false; const canalHead = land.ribbon([[BO[0], 49.6], [BO[0], 55.1]], 1.4, 0.07); canalHead.visible = false; const canal2 = land.ribbon([[136, 55.6], [136, 120]], 1.4, 0.06); canal2.visible = false; const canal3 = land.ribbon([[188, 55.6], [188, 120]], 1.4, 0.06); canal3.visible = false;
/* 물꼬: 물길에서 물 댄 논으로 흘러드는 작은 터진 자리(보가 서면) */
const mulkko = []; for (const [x, z, ax] of [[134.6, 75, -1], [137.4, 75, 1], [134.6, 105, -1], [137.4, 105, 1], [186.6, 75, -1], [189.4, 75, 1], [186.6, 105, -1], [189.4, 105, 1]]) { const r = land.ribbon([[x - ax * 0.7, z], [x + ax * 1.2, z]], 0.8, 0.5, land.wCanal); r.visible = false; mulkko.push(r); }
/* 보에 물이 넘치는 모습: 보 아래(서쪽 — 개울은 서쪽으로 흐른다)에 흰 물보라 */
const boFoam = land.ribbon([[BO[0] - 1.5, 46.5], [BO[0] - 5.5, 46.5]], 7.4, -0.1, (() => { const m = land.waters[0].clone(); m.uniforms = THREE.UniformsUtils.clone(land.waters[0].uniforms); m.uniforms.uDeep.value.set(0xd8eef2); m.uniforms.uShallow.value.set(0xffffff); m.uniforms.uFlow.value = 2.6; land.waters.push(m); return m; })()); boFoam.visible = false;
const boPile = putArt('stone_pile', BO[0] + 14, BO[1] + 5) || putArt('rock_big', BO[0] + 14, BO[1] + 5);
/* 표시 고리(걸어가서 고르는 자리) */
const pads = {}; function pad(key, x, z, col = 0xffcf4d) { const m = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.7, 28), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.09, z); m.visible = false; scene.add(m); pads[key] = { m, x, z }; return pads[key]; }
pad('seed', ...SEED); pad('nurs', ...NURS, 0x7ad65a); pad('tobs', ...TOBS, 0x6a9a3a); pad('gran', ...GRAN); pad('granT', GRAN[0] + 4, GRAN[1] + 3, 0x6a9a3a); pad('door', ...DOOR, 0xffffff);
pad('bo', BO[0], BO[1] + 4, 0x7ac8ff); pad('town', ...TOWN); pad('next', ...NEXT); pad('port', ...PORT); pad('pedd', ...PEDD); pad('gwe', GWE[0], GWE[1] + 2.4, 0xff6a4a); pad('paper', ...PAPER, 0xc8a0ff);
pad('pmkt', ...PMKT); pad('merch', ...MERCH, 0xc8a0ff); pad('bseed', ...BSEED, 0xe8c860); pad('passg', ...PASSG, 0xff9a4a); pad('trust', PEDD[0], PEDD[1] + 0.2, 0xffcf4d);   /* 2대 */
pad('payt', ...PAYT); pad('lift', ...LIFT, 0xff9a4a); pad('dress', ...DRESS, 0xe8e0d0); pad('seonbi', ...SEONBI_P, 0xc8a0ff); pad('tal', ...TALP, 0xff9a4a); pad('jeon', ...JEONP); pad('give', ...GIVE, 0x7ad65a); pad('ration', ...RATION, 0x7ad65a); pad('shop', ...SHOPP);   /* 2대 셋째~다섯째 해 */
pad('duty', ...DUTY, 0xff6a4a); pad('ox', ...OX); pad('cloth', ...CLOTH, 0x9ad0ff); pad('lordBuy', LORD[0], LORD[1] + 6, 0xc8a0ff); pad('work', LORD[0] - 8, LORD[1] + 6, 0xffffff);
const nurseryM = (() => { const g = new THREE.Group(); g.add(at(box(6, 0.12, 5, 0x6f8f9a), 0, 0.07, 0)); const im = new THREE.InstancedMesh(geoOf('rice_young'), matOf('rice_young'), 15); im.castShadow = false; for (let i = 0; i < 15; i++) { _o.position.set(-2.2 + (i % 5) * 1.1, 0.12, -1.6 + Math.floor(i / 5) * 1.6); _o.scale.set(0.42, 0.6, 0.42); _o.rotation.set(0, i * 1.7, 0); _o.updateMatrix(); im.setMatrixAt(i, _o.matrix); } g.add(im); g.userData.im = im; g.position.set(NURS[0], 0, NURS[1] + 4.6); scene.add(g); return g; })();   /* 못자리: 촘촘한 어린 모 */
/* 움직이는 짐승(beasts.js): 개 한 마리 · 닭 넷(흰 둘·누런 둘) · 소 셋(우리 소 · 읍내 소 장수의 둘) */
const BK = beastKit(scene), dogH = BK.herd('dog', 1), henW = BK.herd('hen', 2, { fur: 0xf4f0e6, tail: 0x3a3a34 }), henB = BK.herd('hen', 2, { fur: 0xc07c40, tail: 0x5a2c18 }), oxH = BK.herd('ox', 3);
const oxM = oxH.rigs[0].root; oxM.position.set(HOME[0] + 9, 0, HOME[1] + 2); oxM.rotation.y = 1.2; oxM.visible = false; const oxS = { x: HOME[0] + 9, z: HOME[1] + 2, face: 1.2, sp: 0, on: false, cx: 0, cz: 0 }; const cartM = putArt('cart', HOME[0] + 12, HOME[1] + 4, 1.2) || putArt('handcart', HOME[0] + 12, HOME[1] + 4); if (cartM) cartM.visible = false;
const cartLoad = cartM && art('sack_pile'); if (cartLoad) { cartLoad.position.set(0, 0.8, 0.1); cartLoad.scale.setScalar(0.75); cartLoad.visible = false; cartM.add(cartLoad); }   /* 소가 실어 가는 짐은 달구지 위에 */
oxH.rigs[1].root.position.set(OX[0] + 3, 0, OX[1] + 2); oxH.rigs[1].root.rotation.y = 0.6; oxH.rigs[2].root.position.set(OX[0] + 5.5, 0, OX[1] - 1); oxH.rigs[2].root.rotation.y = 2;
/* 지고 가는 것 */
const carryM = { bseed: art('sack'), gochu: art('bundle'), seed: art('sack'), mo: art('mo_bundle'), tob: art('pk_tob') || art('bundle'), rice: art('pk_rice') || art('sack'), tobl: art('goods_tob') || art('bundle'), cloth: art('pk_cloth') || art('bundle'), stone: art('rock_a'), coin: art('coins') };
for (const k in carryM) if (carryM[k]) { carryM[k].visible = false; scene.add(carryM[k]); }
/* 눈 · 비 */
const wx = (() => { const N = 700, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { p[i * 3] = drnd() * 120 - 60; p[i * 3 + 1] = drnd() * 40; p[i * 3 + 2] = drnd() * 120 - 60; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.42, transparent: true, opacity: 0.9, depthWrite: false })); m.visible = false; m.frustumCulled = false; scene.add(m); return { m, p, N }; })();

/* ───── 사람들 ───── */
const { workPose, hipify, dogPose, henPose, oxPose } = BK;
const mkP = (o, sc) => { const m = hipify(person({ pants: 0xe8e2d2, skin: 0xf0c48e, ...o })); m.rotation.order = 'YXZ'; if (sc) m.scale.setScalar(sc); return m; };
const pMesh = mkP({ shirt: 0xf2ead8, hat: 'scarf' });
const pRing = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.84, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false, depthTest: false })); pRing.rotation.x = -Math.PI / 2; pRing.renderOrder = 5; scene.add(pRing);   /* 낮은 시점에서 집 뒤로 가도 발밑 고리는 보이게 */
const NB = { A: { name: '김 서방', home: [30, 118], col: 0x4a8ad6 }, B: { name: '박 서방', home: [72, 108], col: 0xd6564a }, C: { name: '최 서방', home: [82, 156], col: 0x4ab07a } };
for (const k in NB) { const n = NB[k]; n.k = k; n.name0 = n.name; n.mesh = mkP({ shirt: n.col, hat: k === 'B' ? 'paeraengi' : 'scarf' }); n.house = putArt(k === 'B' ? 'thatch_a' : 'thatch_b', n.home[0], n.home[1] - 5, 0, 1.05, { wall: 0xdcc8a2 }); n.x = n.home[0]; n.z = n.home[1]; n.tx = n.x; n.tz = n.z; n.wait = 0;
  n.sell = pad('sell' + k, n.home[0] - 3, n.home[1] + 3, 0xc8a0ff); n.help = pad('help' + k, n.home[0] + 3, n.home[1] + 3, 0x7ad65a); }
/* 굴뚝 연기(air.js): 초가 낮은 굴뚝 자리(모델 오른쪽 뒤) — 우리 집 · 이웃 셋 · 읍내 · 이웃 고을 · 산비탈 먼 마을 · 주막 아궁이 */
const air = airKit(scene);
{ const ch = (x, z, ry, sc, a, y0 = 0) => { const lx = (a ? 3.56 : 2.56) * sc, lz = -(a ? 0.9 : 0.8) * sc; return [x + lx * Math.cos(ry) + lz * Math.sin(ry), y0 + 1.6 * sc, z - lx * Math.sin(ry) + lz * Math.cos(ry), sc]; };
  air.chimneys([ch(HOME[0], HOME[1] - 6, 0, 1.15, true), ...Object.values(NB).map((n) => ch(n.home[0], n.home[1] - 5, 0, 1.05, n.k === 'B')), ch(232, 150, 0.3, 1, false), ch(272, 148, -0.4, 1, false), ch(226, 110, 0.8, 1, false), ch(334, 108, 0.5, 1, true), ch(362, 140, 0.9, 1, true),
    ...[[-30, 60, 1.2, 1], [-44, 74, 1.2, 0.4], [150, -30, 1.2, 0], [170, -40, 1.2, 2], [410, 180, 1.2, 1]].map(([x, z, k, r]) => ch(x, z, r, 1.2 * k, true, hAt(x, z) - 0.3)), [224 - 3.9, 0.9, 139.5 - 1.4, 0.8]]); }
const extras = [[LORD[0] + 4, LORD[1] + 7, { shirt: 0xdfe6f0, hat: 'gat', hair: 0x8e8c86 }, 0],   /* 양반: 대문 앞에서 길(남쪽)을 보고 섰다 → 다가가면 흘끗 보고 등을 돌린다 */ [GWE[0] + 2.4, GWE[1] - 1, { shirt: 0x3a4a7a, hat: 'gat' }, 3.14], [OX[0] + 1.6, OX[1] - 2, { shirt: 0xb08a5a, hat: 'paeraengi' }, 0], [247, 121, { shirt: 0xc8b08a, hat: 'scarf' }, 0], [256, 122, { shirt: 0x9a8a68, hat: 'paeraengi' }, 0.4], [244, 135, { shirt: 0xd0b890, hat: 'scarf' }, 3], [346, 123, { shirt: 0xb89a70, hat: 'paeraengi' }, 0], [352, 134, { shirt: 0xc8b08a, hat: 'scarf' }, 3], [PORT[0] - 3, PORT[1] + 1, { shirt: 0x6a7a8a, hat: 'paeraengi' }, 1.2]].map(([x, z, o, ry]) => { const m = mkP(o); m.position.set(x, 0, z); m.rotation.y = ry; walkAnim(m, 0, false); return m; });
const crowd = Array.from({ length: 7 }, (_, i) => ({ m: mkP(i % 3 === 1 ? { shirt: [0xf4e6b4, 0xdcecd4, 0xf0d4dc][i % 3 + (i > 3 ? 1 : 0)] || 0xf4e6b4, pants: [0x34467e, 0x8e2c3c, 0x2e5a4a][(i >> 1) % 3], hat: 'bun', chima: true } : { shirt: [0xf2ead8, 0xd8c8a8, 0xc8d8e8, 0xe8d0c0][i % 4], hat: i % 3 ? 'scarf' : 'gat', hair: i === 0 ? 0x9a9890 : 0x241c16 }),   /* 장꾼 일곱 가운데 둘은 여인(쪽머리·치마저고리), 갓 쓴 노인은 센 머리 */ a: i * 0.9, r: 7 + (i % 3) * 3, sp: 0.25 + (i % 4) * 0.06 }));
const peddler = mkP({ shirt: 0xb07a4a, hat: 'paeraengi', hair: 0x6e6a64, beard: true }); peddler.visible = false; const peddlerPack = B1('deungjim') || art('bundle'); if (peddlerPack) { peddlerPack.visible = false; scene.add(peddlerPack); }   /* 채우기 1: 내려놓은 보부상 등짐 */
const ajeon = mkP({ shirt: 0x2a3a6a, hat: 'gat' }); ajeon.visible = false;
/* 아전 뒤에 포졸 둘(11-23: 멀리서 걸어오는 게 눈에 띄게) · 화면 밖에 있으면 가장자리에 붉은 알림 */
const pojol = [0, 1].map(() => { const m = mkP({ shirt: 0x2a2a30, pants: 0x3a3a40, hat: 'guard' }); m.visible = false; return m; });
const ajMark = document.createElement('div'); ajMark.id = 'ajm'; ajMark.style.cssText = 'position:fixed;transform:translate(-50%,-50%);background:rgba(150,30,20,.94);color:#fff;font-weight:900;font-size:16px;padding:6px 12px;border-radius:14px;white-space:nowrap;width:max-content;pointer-events:none;display:none;z-index:4;box-shadow:0 3px 0 rgba(0,0,0,.3);animation:pul .8s ease-in-out infinite'; document.body.appendChild(ajMark);
const servant = mkP({ shirt: 0xa89878, hat: 'scarf' }); servant.visible = false;
/* 2대 포구 사람들: 포구 큰 상인 · 짐꾼 둘(하나는 1대에 땅을 잃은 이웃의 아들) · 장꾼 다섯 · 고개 앞 보부상 무리 둘 — 1대에는 숨긴다 */
const merchant = mkP({ shirt: 0x46557e, hat: 'gat', beard: true, hair: 0x5e5a54 }); merchant.position.set(MERCH[0] + 1.6, 0, MERCH[1] - 2.6); merchant.rotation.y = 0.2;
const porters = [0, 1].map((i) => { const m = mkP({ shirt: i ? 0xc8b896 : 0xb8a882, hat: 'scarf' }), sk = art('sack'); if (sk) { sk.position.set(0, 1.55, -0.42); sk.scale.setScalar(0.8); m.add(sk); } return { m, i, t: i * 7, from: [258 + i * 4, 206], to: [i ? 284 : 247, 192.5] }; });
const portCrowd = Array.from({ length: 5 }, (_, i) => ({ m: mkP(i % 2 ? { shirt: [0xf0d8c8, 0xdce6d0][i % 2], pants: [0x8e2c3c, 0x34467e][(i >> 1) % 2], hat: 'bun', chima: true } : { shirt: [0xe8dcc4, 0xc8d4e0, 0xd8c4a4][i % 3], hat: i === 4 ? 'paeraengi' : 'scarf' }), i }));
const PORT_PTS = [[236, 194.5], [246, 195], [256, 194.5], [268, 195.2], [284, 194.8], [262, 203]];
const passGang = [0, 1].map((i) => { const m = mkP({ shirt: i ? 0x9a7a52 : 0xa8885a, hat: 'paeraengi', beard: !i, hair: i ? 0x241c16 : 0x8a8680 }), pk = B1('deungjim') || art('bundle'); if (pk) { if (BAKED.deungjim) pk.position.set(0, 1.02, -0.4); else { pk.position.set(0, 1.4, -0.45); pk.scale.setScalar(0.9); } m.add(pk); } m.visible = false; return m; });
const G2PEOPLE = [merchant, ...porters.map((p) => p.m), ...portCrowd.map((c) => c.m)]; for (const m of G2PEOPLE) m.visible = false;
/* 2대 셋째~다섯째 해 사람들: 화성 쌓는 터 일꾼(역소 관리 · 바퀴 돌리는 이 · 십장 · 석수 둘 · 돌 지는 이 셋) · 탈놀이패(말뚝이 · 양반 탈 · 북 · 장구) · 구경꾼 · 전기수와 듣는 이 · 선비 */
const hwaFolk = { carriers: [], dressers: [] };
{ const H = (o, x, z, ry) => { const m = mkP(o); m.position.set(x, 0, z); m.rotation.y = ry; m.visible = false; HWA3.push(m); return m; };
  hwaFolk.official = H({ shirt: 0x3a4a7a, hat: 'gat' }, 124, 187.3, 0);
  hwaFolk.wheel = H({ shirt: 0xc8b490, hat: 'scarf' }, 162.2, 200.6, -Math.PI / 2);
  hwaFolk.boss = H({ shirt: 0x7a5a3a, hat: 'paeraengi', beard: true }, 149.6, 195.8, 0.7);
  for (let i = 0; i < 2; i++) hwaFolk.dressers.push(H({ shirt: [0xd8c8a8, 0xc0b090][i], hat: 'scarf' }, 182.6 + i * 3.6, 194.6 - i * 0.4, Math.PI + 0.2 - i * 0.5));
  for (let i = 0; i < 3; i++) { const m = H({ shirt: [0xe0d4b8, 0xb8a882, 0xccbc9a][i], hat: i === 1 ? 'paeraengi' : 'scarf' }, 196, 191, 0), st = B1('dol_jim') || box(0.85, 0.55, 0.7, 0xb4ad9e); st.position.set(0, 1.42, -0.48); m.add(st); hwaFolk.carriers.push({ m, st, i, t: i * 5.3 }); } }
const HB = (() => { const g = BAKED.folk_head && BAKED.folk_head.geo; if (!g) return { y: 1.62, z: 0.2 }; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; return { y: (b.min.y + b.max.y) / 2 - 0.02, z: b.max.z + 0.005 }; })();
function maskOn(m, col, eye = 0x2a1a10) { const bm = B1(col === 0xc8402a ? 'tal_malttugi' : 'tal_yangban', NOSH); if (bm) { bm.position.set(0, HB.y, HB.z - 0.03); m.userData.head.add(bm); return m; }   /* 채우기 1: 깎아 만든 탈(말뚝이 · 양반) */
  const g = new THREE.Group(), f = box(0.36, 0.44, 0.07, col); f.castShadow = false; g.add(f); for (const dx of [-0.08, 0.08]) g.add(at(box(0.07, 0.035, 0.02, eye), dx, 0.06, 0.045)); g.add(at(box(0.16, 0.03, 0.02, 0xa02a2a), 0, -0.11, 0.045)); g.position.set(0, HB.y, HB.z); m.userData.head.add(g); return m; }   /* 탈: 얼굴 앞에 판 하나(눈 · 입) */
const talFolk = (() => { const T = (o, x, z, ry, sc) => { const m = mkP(o, sc); m.position.set(x, 0, z); m.rotation.y = ry; m.visible = false; TALG.push(m); return m; };
  const malttugi = maskOn(T({ shirt: 0xe8e0c8, pants: 0x2a3a6a, hat: 'paeraengi' }, TALC[0] - 1.4, TALC[1], 0), 0xc8402a, 0x1a1008), yb = maskOn(T({ shirt: 0xf4f0e6, hat: 'gat', beard: false }, TALC[0] + 1.4, TALC[1], 0), 0xf2ead8);
  const drum = T({ shirt: 0xc8b08a, hat: 'scarf' }, TALC[0] - 5.2, TALC[1] - 2.4, 0.3), jang = T({ shirt: 0xd8c8a8, hat: 'scarf' }, TALC[0] + 5.0, TALC[1] - 2.4, -0.3);
  const ring = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.95 + (i / 6) * Math.PI * 1.25 - Math.PI / 2, r = 5.2, x = TALC[0] + Math.cos(a) * r, z = TALC[1] + Math.sin(a) * r * 0.9, girl = i % 3 === 1;
    ring.push(T(girl ? { shirt: [0xf0d8c8, 0xdce6d0, 0xf4e6b4][i % 3], pants: [0x8e2c3c, 0x34467e][i % 2], hat: 'bun', chima: true } : { shirt: [0xe8dcc4, 0xc8d4e0, 0xd8c4a4, 0xf2ead8][i % 4], hat: i === 4 ? 'gat' : 'scarf', hair: i === 4 ? 0x9a9890 : 0x241c16 }, x, z, Math.atan2(TALC[0] - x, TALC[1] - z), i === 5 ? 0.8 : 1)); }
  ring.push(T({ shirt: 0xe4d6b8, hat: 'scarf' }, TALC[0] + 6.3, TALC[1] + 3.2, Math.atan2(-6.3, -3.2), 0.82));
  const reader = T({ shirt: 0xd8d0b8, hat: 'gat', beard: true, hair: 0x5e5a54 }, JEONC[0], JEONC[1], 0); const bk = B1('chaek_open', NOSH) || box(0.5, 0.06, 0.36, 0xe8d8a8); bk.position.set(0, 1.12, 0.42); bk.rotation.x = -0.9; reader.add(bk);
  const hear = []; for (let i = 0; i < 5; i++) { const a = Math.PI * (0.15 + i * 0.175), x = JEONC[0] + Math.cos(a) * 2.6 - 0.1, z = JEONC[1] + Math.sin(a) * 2.2 + 0.4, girl = i % 2 === 1; hear.push(T(girl ? { shirt: [0xf6dcc8, 0xe8d0c0][i % 2], pants: [0x7a3a5a, 0x2e5a4a][i % 2], hat: 'bun', chima: true } : { shirt: [0xe0d4b8, 0xc8d4e0, 0xd8c8a8][i % 3], hat: 'scarf' }, x, z, Math.atan2(JEONC[0] - x, JEONC[1] - z), i === 2 ? 0.78 : 1)); }
  return { malttugi, yb, drum, jang, ring, reader, hear }; })();
const seonbi = mkP({ shirt: 0xeeeee4, hat: 'gat', beard: true, hair: 0x6e6a64 }); seonbi.position.set(SEONBI[0], 0, SEONBI[1]); seonbi.rotation.y = -1.0; seonbi.visible = false; { const bk = B1('chaek', NOSH) || box(0.42, 0.07, 0.3, 0x3a4a6a); bk.position.set(0.32, 1.0, 0.28); seonbi.add(bk); }
const sitDown = (m) => { const u = m.userData; if (!u.legL) return; m.position.y = -0.6; u.legL.rotation.x = u.legR.rotation.x = -1.5; };   /* 앉은 사람(다리를 앞으로) */
for (const m of [talFolk.reader, ...talFolk.hear, talFolk.drum, talFolk.jang]) sitDown(m);
/* ───── 3대 · 달라진 고을(A-6 「3대의 우리 고을은 같은 땅인데 달라져 있다」): 관아 앞 긴 줄 · 포졸 둘 · 장부 든 아전 · 곳간 앞 쌀가마 · 빈집(무성한 풀 · 쓰러진 사립문) · 길손 · 받은 쌀자루 — 1대 · 2대에는 숨긴다 ───── */
const G3G = [], G3Q = [], G3P = [], EMPTYG = {}, TRAV = [92.2, 139.2];
{ const P = (m) => { if (m) { G3G.push(m); m.visible = false; } return m; };
  const Q = (o, x, z, ry, sc) => { const m = mkP(o, sc); m.position.set(x, 0, z); m.rotation.y = ry; return P(m); };
  for (let i = 0; i < 5; i++) G3Q.push(Q(i % 3 === 1 ? { shirt: [0xf0d8c8, 0xdce6d0][i % 2], pants: [0x8e2c3c, 0x34467e][i % 2], hat: 'bun', chima: true } : { shirt: [0xe0d4b8, 0xc8bca0, 0xd8c8a8, 0xbcb09a][i % 4], hat: i === 3 ? 'paeraengi' : 'scarf', hair: i === 4 ? 0x9a9890 : 0x241c16 }, 270.8 + (i % 2) * 0.5, 115.4 + i * 2.0, Math.PI, i === 2 ? 0.8 : 1));   /* 관아 문 쪽(북)을 보고 늘어선 줄 */
  for (const x of [268.1, 273.9]) G3P.push(Q({ shirt: 0x2a2a30, pants: 0x3a3a40, hat: 'guard' }, x, 113.1, 0));   /* 관아 문 양쪽 포졸(다섯째 해 밤엔 물러선다) */
  { const a = Q({ shirt: 0x2a3a6a, hat: 'gat' }, 269.2, 113.4, 0.6), bk = B1('chaek_open', NOSH) || box(0.46, 0.06, 0.34, 0xe8d8a8); bk.position.set(0.3, 1.05, 0.34); bk.rotation.x = -0.8; a.add(bk); G3Q.push(a); }   /* 줄 앞에서 장부를 든 아전 */
  P(putArt('sack_pile', 277.6, 114.8, 0.4)); P(putArt('sack_pile', 280.6, 114.0, -0.3));
  const weedM = M(0x7f9a3c), weedD = M(0xb5a062), weedG = new THREE.ConeGeometry(0.055, 1.1, 3);
  for (const k in NB) { const n = NB[k], g = new THREE.Group(), [hx, hz] = n.home;
    if (BAKED.japcho) { const L = [[-4.2, -0.8, 1], [3.6, -0.4, 1.2], [-2.0, 1.6, 0.9], [4.6, 1.9, 1], [0.6, 2.8, 1.1], [-5.2, 2.4, 0.8], [2.2, -1.2, 0.9], [-1, 3.4, 1], [-3.3, 3.0, 0.7], [3.2, 3.3, 0.85], [5.4, 0.4, 0.75], [-0.4, 0.9, 0.7], [1.5, 1.2, 0.6], [-5.6, 0.6, 0.9]], im = new THREE.InstancedMesh(BAKED.japcho.geo, BAKED.japcho.mat, L.length);   /* 채우기 1: 웃자란 풀(구운 풀포기) · 쓰러진 사립문 · 깨진 독 */
      L.forEach(([dx, dz, s], j) => { _o.position.set(hx + dx, 0, hz + dz); _o.rotation.set(0, j * 2.1, 0); _o.scale.set(s, s * 1.05, s); _o.updateMatrix(); im.setMatrixAt(j, _o.matrix); }); im.castShadow = false; im.receiveShadow = true; g.add(im);
      const sp = B1at('sarip_fallen', hx + 1.7, 0, hz + 3.5, 0.5); if (sp) g.add(sp); const dk = B1at('dok_broken', hx - 3.4, 0, hz + 2.2, k.charCodeAt(0)); if (dk) g.add(dk);
      g.visible = false; scene.add(g); EMPTYG[k] = g; continue; }
    for (const [dx, dz, s] of [[-4.2, -0.8, 1], [3.6, -0.4, 1.2], [-2.0, 1.6, 0.9], [4.6, 1.9, 1], [0.6, 2.8, 1.1], [-5.2, 2.4, 0.8], [2.2, -1.2, 0.9], [-1, 3.4, 1]]) for (let j = 0; j < 7; j++) { const a = j / 7 * Math.PI * 2, c = new THREE.Mesh(weedG, j % 3 === 2 ? weedD : weedM); c.scale.set(1, s * (0.8 + (j % 3) * 0.2), 1); c.position.set(hx + dx + Math.cos(a) * 0.22, 0.5 * s, hz + dz + Math.sin(a) * 0.22); c.rotation.set(Math.sin(a) * 0.38, 0, -Math.cos(a) * 0.38); g.add(c); }   /* 웃자란 풀 한 포기: 가는 잎 일곱 장이 바깥으로 벌어진다 */
    const pl = box(2.2, 0.12, 0.5, 0x7a6448); pl.position.set(hx + 1.6, 0.08, hz + 3.4); pl.rotation.y = 0.5; g.add(pl);   /* 쓰러진 사립문 */
    g.visible = false; scene.add(g); EMPTYG[k] = g; } }
const traveller = mkP({ shirt: 0xb8a888, hat: 'paeraengi', beard: true, hair: 0x7a766e }); traveller.position.set(TRAV[0], 0, TRAV[1]); traveller.rotation.y = -0.9; traveller.visible = false; { const pk = B1('goenari') || art('bundle'); if (pk) { if (BAKED.goenari) pk.position.set(0, 1.18, -0.3); else { pk.position.set(0, 1.4, -0.45); pk.scale.setScalar(0.9); } traveller.add(pk); } }   /* 셋째 해 여름 정자나무 아래 길손 */
const sack3 = B1('hwan_jaru') || art('sack'); if (sack3) { sack3.position.set(HOME[0] + 5, 0, HOME[1] + 4); sack3.visible = false; scene.add(sack3); }   /* 첫째 해: 억지로 받은 쌀자루 */
for (const k in NB) { const n = NB[k]; pad('share' + k, n.home[0], n.home[1] + 3.6, 0xff9a4a); }   /* 셋째 해: 이웃과 군포를 나눠 낼 때 몫을 받는 자리 */
/* ───── 3대 넷째 · 다섯째 해(A 차례 5): 모닥불 · 모임 사람들 · 등불 · 횃불 무리 · 내 횃불 · 관아 곳간 장부 — 밤에만 보인다(다치는 사람은 없다) ───── */
const RP = [[95, 141], [99, 150], [214, 150], [214, 128.5], [262, 128.5], [270, 122], [271, 120.4]];   /* 논 사이 두렁 길(z 150)로 — 논 한가운데를 밟지 않게 */
const RPL = (() => { const L = [0]; for (let i = 1; i < RP.length; i++) L.push(L[i - 1] + dist(RP[i - 1][0], RP[i - 1][1], RP[i][0], RP[i][1])); return L; })();
function along(s) { s = clamp(s, 0, RPL[RPL.length - 1]); let i = 1; while (i < RPL.length - 1 && RPL[i] < s) i++; const a = RP[i - 1], b = RP[i], f = (s - RPL[i - 1]) / Math.max(1e-6, RPL[i] - RPL[i - 1]); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(b[1] - a[1], b[0] - a[0])]; }
const RGATE = [271, 121.2], LEDG = [276.6, 118.8], RGOV = [281.4, 118.8], RSHUT = [GATE_OUT[0] - 3.4, GATE_OUT[1] + 0.4], FIRE = [96.2, 136.4];
const GLOW = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const FLM = [new THREE.MeshBasicMaterial({ color: 0xff8a2a }), new THREE.MeshBasicMaterial({ color: 0xffe08a })];
function flame(s = 1) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.ConeGeometry(0.16 * s, 0.55 * s, 6), FLM[0]), b = new THREE.Mesh(new THREE.ConeGeometry(0.09 * s, 0.34 * s, 6), FLM[1]); a.position.y = 0.27 * s; b.position.y = 0.2 * s; g.add(a, b);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xff9a3a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 })); sp.scale.setScalar(2.2 * s); sp.position.y = 0.3 * s; g.add(sp); g.userData.sy = 1; return g; }
let LANT_M = null;
function groundGlow(r, op = 0.5) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ map: GLOW, color: 0xff8a3a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op })); m.rotation.x = -Math.PI / 2; m.position.y = 0.07; return m; }
function torchM() { const g = new THREE.Group(), st = B1('hwaetbul', NOSH) || box(0.07, 1.1, 0.07, 0x5a3a1e); if (!BAKED.hwaetbul) st.position.y = 1.3; st.castShadow = false; g.add(st); const f = flame(1); f.position.y = 1.85; g.add(f); g.userData.fl = f; return g; }
const FIRE_G = (() => { const g = new THREE.Group(), mb = B1('modakbul', NOSH), fl = mb ? new THREE.Group() : g; if (mb) { g.add(mb, fl); g.userData.flk = fl; const em = B1('modakbul_glow', NOSH); if (em) { em.material = new THREE.MeshBasicMaterial({ map: BAKED.modakbul_glow.mat.map, color: 0xffd0a0 }); g.add(em); } }   /* 채우기 1: 돌을 두른 모닥불 자리 · 엇걸어 쌓은 장작 · 불씨 — 불꽃만 일렁인다 */
  else for (let i = 0; i < 4; i++) { const lg = box(1.5, 0.22, 0.22, 0x4a3018); lg.rotation.y = i * Math.PI / 4; lg.position.y = 0.14; g.add(lg); } for (const [dx, dz, s] of [[0, 0, 2.4], [0.35, 0.2, 1.6], [-0.3, -0.15, 1.7]]) { const f = flame(s); f.position.set(dx, 0.2, dz); fl.add(f); } g.add(groundGlow(6, 0.6)); g.position.set(FIRE[0], 0, FIRE[1]); g.visible = false; scene.add(g); g.userData.sy = 1; return g; })();
const MEET_M = [[0xe0d4b8, 'scarf'], [0xc8bca0, 'paeraengi'], [0xd8c8a8, 'scarf'], [0xf0d8c8, 'bun']].map(([sh, hat], i) => { const a = 3.7 + i * 0.75, m = mkP(hat === 'bun' ? { shirt: sh, pants: 0x34467e, hat: 'bun', chima: true } : { shirt: sh, hat }), x = FIRE[0] + Math.cos(a) * 3.1, z = FIRE[1] + Math.sin(a) * 3.1; m.position.set(x, 0, z); m.rotation.y = Math.atan2(FIRE[0] - x, FIRE[1] - z); m.visible = false; return m; });
function lantern(post) { const g = new THREE.Group(), ly = post ? 1.55 : 1.05, bk = !!(BAKED.deungrong && BAKED.deungrong_bul && BAKED.deungrong_post);
  const mkSp = () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffc060, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 })); sp.scale.setScalar(2.4); return sp; };
  if (bk) { if (post) g.add(B1('deungrong_post', NOSH)); const fr = B1('deungrong', NOSH); fr.position.y = ly; g.add(fr); const fl = new THREE.Group(), l = B1('deungrong_bul', NOSH); l.material = LANT_M || (LANT_M = new THREE.MeshBasicMaterial({ map: BAKED.deungrong_bul.mat.map }), LANT_M.color.setRGB(1.5, 1.2, 0.74), LANT_M); fl.add(l, mkSp()); fl.position.y = ly; g.add(fl); g.userData.flk = fl; g.add(groundGlow(2.6, 0.45)); g.visible = false; scene.add(g); g.userData.sy = 1; return g; }   /* 채우기 1: 등롱(나무 틀 · 불 밝힌 한지) · 등 거는 기둥 — 불빛만 일렁인다 */
  if (post) { const p = box(0.08, 1.7, 0.08, 0x5a4028); p.position.y = 0.85; g.add(p); } const l = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.34), new THREE.MeshBasicMaterial({ color: 0xffd27a })); l.position.y = ly; g.add(l);
  const sp = mkSp(); sp.position.y = l.position.y; g.add(sp); g.add(groundGlow(2.6, 0.45)); g.visible = false; scene.add(g); g.userData.sy = 1; return g; }
const LAMPS = {}; for (const k in NB) { const n = NB[k]; LAMPS[k] = lantern(true); LAMPS[k].position.set(n.home[0] + 2.8, 0, n.home[1] + 1.4); } LAMPS.L = lantern(true); LAMPS.L.position.set(LORD[0] - 5.5, 0, LORD[1] + 6.5);
const LAMP_C = lantern(false);   /* 지켜볼 때: 이웃이 들고 도는 등불 */
const RISE_M = Array.from({ length: 8 }, (_, i) => { const m = mkP(i % 4 === 3 ? { shirt: 0xf2ead8, pants: 0x5a4a6a, hat: 'bun', chima: true } : { shirt: [0xf2ead8, 0xe0d8c4, 0xd8ccb0][i % 3], hat: 'scarf', beard: i === 2, hair: i === 5 ? 0x9a9890 : 0x241c16 }), t = torchM(); t.position.set(0.42, 0, 0.16); m.add(t); const gg = groundGlow(2.4, 0.42); gg.position.set(0.42, 0.07, 0.16); m.add(gg);
  const sk = art('sack'); if (sk) { sk.position.set(0, 1.5, -0.45); sk.scale.setScalar(0.8); sk.visible = false; m.add(sk); } m.visible = false; return { m, fl: t.userData.fl, sack: sk || { visible: false }, x: FIRE[0], z: FIRE[1], gone: false }; });   /* 머릿수건 맨 사람들 — 횃불만 들었다 */
const TORCH_ME = (() => { const g = torchM(); g.add(groundGlow(2.6, 0.45)); g.visible = false; scene.add(g); return g; })();
const LEDGER = (() => { const g = new THREE.Group(), desk = B1('gwana_desk') || box(1.5, 0.8, 0.8, 0x6a4a2a); if (!BAKED.gwana_desk) desk.position.y = 0.4; g.add(desk); const books = [0, 1, 2].map((i) => { const b = B1('jangbu', NOSH) || box(0.52, 0.12, 0.38, 0xe8dcb0); if (BAKED.jangbu) { b.material = BAKED.jangbu.mat.clone(); b.userData.c0 = 0xffffff; }   /* 채우기 1: 관아 책상 · 장부(권마다 재질을 따로 — 타면서 빛이 바뀐다) */
    b.position.set((BAKED.gwana_desk ? -0.44 : -0.32) + i * 0.32, 0.86 + (i === 1 ? 0.12 : 0), (i - 1) * 0.06); b.rotation.y = (i - 1) * 0.25; g.add(b); return b; });
  const fire = new THREE.Group(); for (const [dx, s] of [[0, 1.5], [-0.35, 1.1], [0.35, 1.2]]) { const f = flame(s); f.position.set(dx, 0.84, 0); fire.add(f); } fire.add(groundGlow(4, 0.55)); fire.visible = false; fire.userData.sy = 1; g.add(fire);
  const ash = box(0.9, 0.06, 0.5, 0x2a2622); ash.position.y = 0.83; ash.visible = false; g.add(ash);
  const embers = Array.from({ length: 12 }, () => { const e = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true, depthWrite: false })); e.visible = false; g.add(e); return e; });
  g.userData = { books, fire, ash, embers }; g.position.set(LEDG[0], 0, LEDG[1]); g.visible = false; scene.add(g); return g; })();
pad('meet', FIRE[0] - 1.2, FIRE[1] + 3.6, 0xffb24a); for (const k in NB) { const n = NB[k]; pad('sign' + k, n.home[0], n.home[1] + 3.6, 0xfff0a0); } pad('signL', LORD[0] - 3, LORD[1] + 7.5, 0xfff0a0);
pad('wdoor', GIVE[0] - 1.6, GIVE[1] + 0.4, 0xffffff); pad('bribe', 257.6, 100, 0xc8a0ff); pad('ledger', LEDG[0], LEDG[1] + 1.9, 0xff7a3a); pad('rgov', RGOV[0], RGOV[1], 0x8ab0e8); pad('rshut', RSHUT[0], RSHUT[1], 0xffffff);
const tagBox = $('tags'), tags = Array.from({ length: 16 }, () => { const d = document.createElement('div'); d.className = 'tag'; d.innerHTML = '<span class="ic"></span>'; tagBox.appendChild(d); return d; });

/* ───── 사람들이 살아 있게(준호 11-23 「다른 캐릭터들도 각자 역할·움직임·반응 — 재밌는 반응도」)
   말풍선: 다가가면 돌아보고 한마디(처지·철·내 형편에 따라 다름) · 양반은 등을 돌림 · 부역엔 이웃도 나옴 · 쌀 꾸어 준 이웃은 품앗이를 옴 · 논을 사들인 이웃은 싸늘 · 개와 닭 */
const talkBox = $('tags'), talks = Array.from({ length: 7 }, () => { const d = document.createElement('div'); d.className = 'talk'; talkBox.appendChild(d); return d; }), TALKERS = [];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
function talk(m, text, sec = 3.4, h = 3.3) { if (!m || !text) return; dgTalk(m); if (!TALKERS.includes(m)) TALKERS.push(m); m._talk = { text, t: sec, h }; if (dist(S.px, S.pz, m.position.x, m.position.z) < 30) tone(520 + Math.random() * 200, 700, 0.06, 'triangle', 0.05); }
const nbCount = (k) => plots.filter((p) => p.farmer === k && p.kind === 'paddy').length;
function nbLine(n) { const k = n.k, sn = S.season, my = paddies().length, his = nbCount(k);
  if (G3()) { const g = (S.greet3 || {})[k]; if (g && g.t && !g.done) { g.done = 1; return g.t; }   /* 3대: 이웃 손자의 첫인사 — 2대 흉년에 곳간을 열었나 */
    if (n.rel < 0) return pick(['…', '흥.', '할아버지 때 일이지만, 우리 집은 잊지 않았소.']);
    if (S.year === 1 && sn === 0 && !S.sandDone) return pick(['자네 집에도 아전이 왔지? 받기 싫다는데 억지로 안기더군.', '묵은 쌀에 모래가 섞였다는 소문이오.']);
    if (S.year === 2 && sn === 2) return pick(['땅 세금 문서 받았소? 우리 집엔 없는 논까지 적혀 있다오.', '글을 아는 사람이 있어야 문서를 따지지…']);
    if (S.year === 3 && sn === 2) return S.d3 === 'share' ? '같이 지면 덜 무겁소. 우리 몫 받아 가시오.' : pick(['갓난아기 몫 군포라니, 세상에.', '떠난 집 몫까지 남은 집이 내라니…']);
    if (n.rel > 0 && Math.random() < 0.5) return pick(['할아버지께서 그 흉년에 쌀을 주셨다지요. 그 은혜 잊지 않았소!', '어려우면 말하시오. 이번엔 우리가 돕겠소.']); }
  if (n.rel < 0) return pick(['…', '흥.', '내 논이 자네 논이 됐구먼. 잘 지으시오.', '대대로 짓던 논이었소.']);
  if (S.slow > 0) return pick(['아이고, 곤장 맞았다며? 엉덩이는 괜찮소?', '된장을 바르시오, 된장을.', '쯧쯧, 남 일 같지 않구먼.']);
  if (sn === 3 && n.trouble) return k === 'B' ? '올해는 나도 빠듯하네그려.' : pick(['…솥에 넣을 것이 없소. 염치없지만 쌀 좀 꾸어 주겠나.', '올겨울을 어찌 나나…']);
  if (n.rel > 0 && Math.random() < 0.5) return pick(['지난겨울 쌀, 잊지 않았소!', '자네 덕에 겨울을 났소. 품으로 갚으리다.']);
  if (S.ybBorn && S.gen === 1 && Math.random() < 0.5) return pick(['훈장 나리, 우리 애 글 좀 봐 주시오.', '나리, 체면 지키시느라 고생이 많으시오.']);
  if (S.yangban && Math.random() < 0.5) return pick(['어이쿠, 양반 나리 납시었소?', '나리, 어제까지 같이 김매던 사이 아니오. 허허.']);
  if (S.ox && Math.random() < 0.3) return pick(['소 좋네! 한번 쓰다듬어 봐도 되오?', '그 소, 하루만 빌려주면 안 되겠나?']);
  if (S.duty && S.duty.nbT > 0) return pick(['양반댁은 오늘도 아무도 안 나왔구먼.', '품삯도 없는 일, 얼른 끝내고 논에 가야 하는데.', '내 논 풀은 누가 매 주나…']);
  if (k === 'A') return pick(sn === 0 ? [n.method === 'mo' ? '나도 모내기를 해 보네. 허리는 아파도 풀이 덜 나!' : '올해도 볍씨나 뿌려야지. 모내기는 겁이 나서 원…', '봄볕이 좋소. 올해는 풍년이려나.'] : sn === 1 ? [S.drought ? '하늘도 무심하오. 비 한 방울을 안 주네.' : '김매다 허리가 부러지겠소.', S.bo >= 6 ? '자네가 쌓은 보 덕에 우리 논에도 물이 드오. 고맙소!' : '개울에 보라도 있으면 좋으련만.'] : sn === 2 ? [S.gen === 1 && S.year < 4 ? '군포 베 두 필에 허리가 휘오.' : '군포가 한 필로 줄었다네! 이제 숨 좀 쉬겠소.', '아전 나리가 뜨기 전에 얼른 내야지.'] : ['긴 겨울이오. 새끼나 꼬아야지.', '내년엔 나도 못자리를 해 볼까…']);
  if (k === 'B') return pick([my > his ? '허, 자네가 나보다 넓게 짓다니… 내년엔 두고 보세.' : `자네 논이 몇 배미지? 나는 ${['영', '한', '두', '세', '네', '다섯', '여섯', '일곱'][his] || his} 배미일세. 세어 보게.`, sn === 0 ? '양반댁 논? 좋은 건 내가 먼저 찜했네!' : sn === 2 ? '쌀은 고개 너머가 값이 좋지. 아, 이건 비밀인데.' : sn === 3 ? '논 팔 사람 없나 둘러보는 중이네.' : '모내기를 하니 일손이 남아. 남는 손으로 논을 더 짓지!', '부지런한 놈이 땅을 갖는 걸세. 허허.']);
  return pick(sn === 0 ? ['모내기? 그거 하다 가물면 다 죽는다던데.', '씨 뿌리고 나면 낮잠이나 한숨 자야지.'] : sn === 1 ? ['잠깐 쉬는 중이오. 풀도 쉬어야 자라지.', S.drought ? '논바닥이 거북이 등짝 같소…' : '이놈의 풀은 뽑아도 뽑아도 나네.'] : sn === 2 ? ['아전 나리만 보면 다리가 후들거려.', '거둔 것의 반은 양반댁, 남은 건 관아… 내 몫은 어디 있나.'] : ['군불이나 때야지. 땔나무는 공짜니까.', '내년엔 좀 나아지려나.']); }
const ACT = [
  { m: extras[0], r: 8, away: () => !S.yangban, line: () => (S.yangban && !S.ybBorn && !S.ybLine ? pick(['…자네가 양반? 족보가 어디 있나, 족보가.', '돈 주고 산 갓이 머리에 맞던가?']) : paddies().some((p) => p.owner === 'lord') ? pick(['내 논 잘 짓고 있겠지? 반은 내 것이다.', '에헴. 올해 소출이 시원찮으면 논을 거둘 것이야.']) : pick(['에헴.', '어허, 길을 비켜라.', '부역? 그건 상것들 일이지.'])) },
  { m: extras[1], line: () => (G3() && !S.yangban ? pick(['줄을 서시오, 줄을! 환곡 받을 사람은 이쪽.', '장부에 적힌 대로 걷을 뿐이오.', S.year >= 3 ? '군포는 집집마다 몫이 정해져 있소. 떠난 집 몫도 남은 집이 내야지.' : '나라 곡식을 꿔 주는 것이니 고마운 줄 아시오.']) : S.yangban ? '나리, 군포는 면제이옵니다.' : S.debt > 0 ? '빚 문서는 잘 있다. 이자도 무럭무럭 자라고.' : pick(['세금은 가을에. 한 푼도 깎아 줄 수 없다.', (S.gen === 1 && S.year < 4 ? '군포는 베 두 필. 한 자도 모자라면 안 된다.' : '나라에서 군포를 한 필로 줄여 주셨다. 고마운 줄 알아라.'), '억울하면 양반으로 태어나든가.'])) },
  { m: extras[2], line: () => (S.seizedOx && !S.ox ? '소를 뺏겼다고? 쯧쯧… 마침 한 마리 더 있는데.' : S.ox ? '그 녀석 잘 먹이고 있나? 내가 키운 소일세.' : pick([`소 한 마리 ${pOx()}냥! 이빨 좀 보게, 튼튼하지?`, '소가 있으면 달구지에 세 곱절을 싣는다네.', '겨울에 오게. 겨울에만 판다네.'])) },
  { m: extras[3], line: () => pick([`쌀 사려! 읍내 쌀은 ${price('town')}냥!`, '저울은 속이지 않소. …많이는.', '오늘 장은 사람이 많구먼.']) },
  { m: extras[4], line: () => pick(['담배 한 대 피워 보시게. 요즘 다들 이것만 찾아.', '담배 농사가 쌀농사보다 낫다는 사람도 있소.']) },
  { m: extras[5], line: () => pick(['엿 사시오, 엿! 가위 소리 들리오?', '울릉도 호박엿은 아니지만 달기는 다오.', '베 한 필 6냥. 고개 너머 가면 11냥 받는다던데, 내가 왜 이걸 말하나.']) },
  { m: extras[6], line: () => pick(['고개 넘어오느라 애썼소. 값은 잘 쳐 주리다.', '저 고개에 호랑이가 나온다던데, 못 봤소?']) },
  { m: extras[7], line: () => pick(['여긴 담배가 귀하오. 있으면 다 주시오!', '읍내보다 값이 좋지? 소문내지는 마시오.']) },
  { m: extras[8], line: () => (GL() ? pick(['큰 짐배는 한양까지 열흘 넘게 가오. 바람이 나쁘면 더 걸리고.', '배가 늦는 일은 흔하오. 그래도 돌아는 오지.', '포구가 커지니 뱃사공도 바쁘오.']) : S.year < 3 ? '한양 배? 아직 물길이 안 열렸소.' : shipIn() ? '한양 가는 배요! 곧 닻을 올리니 서두르시오.' : pick(['배는 가을 한가운데 떠나오. 늦으면 헤엄쳐 오시게.', '한양 사람들은 쌀을 돈 주고 사 먹는다오. 신기하지?'])) },
  { m: peddler, line: () => GL() ? pick(['나는 보부상이오. 오늘은 읍내 장, 내일은 포구 큰 장, 모레는 고개 너머 장 — 장과 장을 잇는 게 내 일이오.', S.c2 === 'pedd' ? (S.trusted ? '맡긴 밑천은 가을에 불려서 돌려드리리다. 내 몫은 조금 떼고.' : '밑천을 맡기면 내가 이 장 저 장 돌며 불려 오리다.') : '장마다 장날이 엇갈려서, 닷새면 다섯 장을 다 돈다오.']) : pick(['방방곡곡 안 가 본 장이 없지. 아랫녘에선 다들 모를 옮겨 심더이다.', '값은 좀 싸게 쳐도, 내가 여기까지 걸어온 값이오.', '짚신이 한 달에 세 켤레씩 닳는다오.']) },
  { m: ajeon, r: 9, line: () => (G3() && S.year === 1 && S.season === 0 && !S.sandDone ? '나라 곡식이오. 가을에 이자 쳐서 갚으시오.' : S.taxPaid ? '흠, 냈군. 아쉽… 아니, 잘했다.' : '세금! 세금은 냈는가!') },
  { m: servant, line: () => pick(['주인어른, 김은 제가 매겠습니다.', '…저 논이 원래 제 논이었지요.']) },
  /* 3대 */
  { m: traveller, r: 6, line: () => (S.donghak ? pick(['먼 길 가는 중이오. 이 고을도 살기가 팍팍하구먼.', '양반이고 상민이고 다 같은 사람이라 — 그런 세상이 오려나.']) : '쉬어 가는 길손이오. 가까이 와 보시오, 이야기 하나 해 주리다.') },
  { m: G3Q[0], line: () => pick(['봄에 꾼 쌀보다 가을에 갚는 게 더 많소.', '아침부터 줄을 섰는데 아직이오.', '받기 싫다 해도 억지로 안기니…']) },
  { m: G3Q[5], r: 6, line: () => pick(['이름! 몇 섬! 장부에 다 적혀 있소.', '다음!', '사람은 바뀌어도 장부는 그대로요.']) },
  /* 2대 포구(A-12: 땅을 잃은 이웃의 아들은 포구에서 짐을 진다) */
  { m: merchant, r: 7, line: () => (S.c1 === 'ship' && S.shipped && !S.shipPaid ? '배는 아직이오. 한양까지 물길이 머니, 돌아오면 셈하리다.' : S.c1 === 'ship' || S.shipped ? '자네 쌀은 한양 사람들 밥상에 오를 걸세. 셈은 문서대로 하네.' : pick(['쌀을 배에 실으면 읍내보다 값을 더 쳐 주지. 다만 돈은 배가 돌아와야 주네.', '요즘은 다들 상평통보로 셈하오. 엽전 꾸러미가 쌀자루보다 가볍지!', '장은 닷새마다 서지만, 나는 날마다 사오.'])) },
  { m: porters[0].m, line: () => (S.porter ? pick([`${S.porter.dad}네 아들 ${S.porter.son}이오. 아버지가 논을 내놓은 뒤로 나는 포구에서 짐을 지오.`, '품삯은 그날그날 엽전으로 받소. 땅은 없어도 굶지는 않소.', S.porter.rel < 0 ? '…그 논, 잘 짓고 계시오? 우리 아버지가 대대로 짓던 논이오.' : '고향 마을은 잘 있소?']) : pick(['영차! 쌀가마 하나에 엽전 한 푼이오.', '배가 들어오는 날은 허리가 휘오.'])) },
  { m: porters[1].m, line: () => pick(['영차! 한양 가는 쌀이오, 비키시오!', '이 소금 배는 아랫녘에서 왔다오.', '포구 일은 장날이 따로 없소. 배 들어오는 날이 장날이지.']) },
  { m: passGang[0], line: () => '고개 넘을 땐 여럿이 같이 가는 게 상책이오. 우리 보부상은 이 장 저 장을 돌며 장과 장을 잇는다오.' },
  /* 2대 셋째~다섯째 해 */
  { m: hwaFolk.official, r: 6, line: () => (S.c3 === 'go' && !S.hwaReg ? '일하러 왔소? 이름부터 올리시오. 품삯은 일한 만큼 날마다 셈하오.' : S.c3 === 'go' ? pick([`오늘까지 품삯 ${S.hwaPay}냥이오. 장부에 다 적혀 있소.`, '돌 하나 올리면 하루 품이오.']) : pick(['나라 일이지만 품삯은 꼬박꼬박 주오.', '일꾼이 모자라오. 식구라도 보내 주시오.'])) },
  { m: hwaFolk.boss, line: () => pick(['무거운 돌은 저 틀로 올리오. 바퀴를 돌리면 사람 몇이서도 번쩍 들지!', '줄 맞춰 쌓으시오, 비뚤면 다시 쌓소!', '돌은 반듯하게 다듬어야 틈 없이 맞물리오.']) },
  { m: hwaFolk.dressers[0], line: () => (S.stoneSkill ? '이제 제법이오! 그 솜씨면 어디 가도 밥은 먹겠소.' : pick(['정으로 살살, 결을 따라 쪼는 거요.', '돌도 결이 있다오. 나무처럼.'])) },
  { m: talFolk.reader, r: 6, line: () => (S.sawJeon ? '다음 장날에 뒷이야기를 들려주리다!' : '자, 자, 모이시오! 오늘은 아주 재미난 이야기요!') },
  { m: talFolk.drum, r: 6, line: () => pick(['덩 덕 쿵 — 박자 맞춰 어깨를 들썩이시오!', '얼쑤! 놀이판은 다 같이 노는 거요.']) },
  { m: seonbi, r: 7, line: () => (S.learn ? pick(['책상 앞 공부보다 백성 사는 형편을 살피는 공부가 먼저일세.', `${LEARN[S.learn].t} — 잊지 말게.`]) : '이보게, 잠깐 이리 와 보게. 물어볼 것이 있네.') }];
for (const a of ACT) { a.cool = 0; a.ry0 = a.m.rotation.y; }
/* 개 한 마리 · 닭 네 마리 */
const dog = { m: dogH.rigs[0].root, x: HOME[0] + 4, z: HOME[1] + 5, bark: 0, barkT: 0, sp: 0, idle: 0, sit: 0, lie: 0, face: 0 };
const hens = Array.from({ length: 4 }, (_, i) => { const r = (i % 2 ? henB : henW).rigs[i >> 1]; return { r, m: r.root, sp: 0, pk: 0, pkT: i * 1.3, x: HOME[0] + 8 + i * 1.6, z: HOME[1] + 9 + (i % 2) * 2, tx: HOME[0] + 9, tz: HOME[1] + 10, wait: i, run: 0, hx: HOME[0] + 9, hz: HOME[1] + 10 }; });
function actorsUpdate(dt) {
  for (const a of ACT) { a.cool -= dt; const m = a.m; if (!m.visible) continue; const d = dist(S.px, S.pz, m.position.x, m.position.z);
    if (a.chat > 0) { a.chat -= dt; if (m !== ajeon && m !== servant) { const to = -Math.atan2(S.pz - m.position.z, S.px - m.position.x) + Math.PI / 2 + (a.away && a.away() && a.chat < 2.7 ? Math.PI : 0);   /* 등 돌리기: 처음 0.7초는 흘끗 보고, 그다음 돌아선다 */ m.rotation.y += Math.atan2(Math.sin(to - m.rotation.y), Math.cos(to - m.rotation.y)) * Math.min(1, dt * 7); if (a.chat <= 0 && m !== peddler) a.back = 1; } }
    else if (a.back) { m.rotation.y += Math.atan2(Math.sin(a.ry0 - m.rotation.y), Math.cos(a.ry0 - m.rotation.y)) * Math.min(1, dt * 4); }
    if (d < (a.r || 5.5) && a.cool <= 0) { a.cool = 15; a.chat = 3.4; a.back = 0; talk(m, a.line()); } }
  for (const k in NB) { const n = NB[k]; n.cool = (n.cool || 0) - dt; if (n.gone) continue; if (dist(S.px, S.pz, n.x, n.z) < 6 && n.cool <= 0 && !(n.chatT > 0)) { n.cool = 16; n.chatT = 3.4; if (S.yangban && n.rel >= 0) n.bowT = 1.2; talk(n.mesh, nbLine(n)); } }
  /* 개: 마을 안에서는 내 뒤 오른쪽에 붙어 따라온다(바로 뒤면 가까이 시점에서 화면 밖으로 빠진다) */
  if (dog.m) { const inV = S.px < 108 && S.pz > 96, cx = Math.cos(S.pdir), sz = Math.sin(S.pdir), tx = inV ? S.px - cx * 2.1 - sz * 1.4 : HOME[0] + 4, tz = inV ? S.pz - sz * 2.1 + cx * 1.4 : HOME[1] + 5, d = dist(dog.x, dog.z, tx, tz), mv = d > 1.2;
    const x0 = dog.x, z0 = dog.z; let face = dog.face;
    if (mv) { const v = Math.min(9.5, 3 + d * 1.6); dog.x += (tx - dog.x) / d * v * dt; dog.z += (tz - dog.z) / d * v * dt; face = Math.atan2(tx - dog.x, tz - dog.z); }
    else if (inV) face = Math.atan2(S.px - dog.x, S.pz - dog.z) + (dog.sit > 0.5 ? 0 : 0.6);
    dog.sp += (Math.hypot(dog.x - x0, dog.z - z0) / Math.max(dt, 1e-3) - dog.sp) * Math.min(1, dt * 8); dog.idle = mv ? 0 : dog.idle + dt; dog.bark -= dt; dog.barkT -= dt;
    const ajNear = S.aj && !S.taxPaid && dist(dog.x, dog.z, S.aj.x, S.aj.z) < 34;
    if (ajNear && dog.bark <= 0) { dog.bark = 2.2; dog.barkT = 0.8; talk(dog.m, pick(['멍! 멍멍!', '으르르…', '멍!']), 1.4, 1.6); tone(420, 300, 0.09, 'square', 0.06); tone(440, 310, 0.09, 'square', 0.05, 0.14); }
    else if (inV && !mv && !S.moving && dog.bark <= 0 && Math.random() < dt * 0.05) { dog.bark = 6; if (Math.random() < 0.5) { dog.barkT = 0.4; talk(dog.m, pick(['멍?', '멍!']), 1.6, 1.6); } else talk(dog.m, pick(['헥헥', '(꼬리를 흔든다)']), 1.6, 1.6); }
    if (ajNear) face = Math.atan2(S.aj.x - dog.x, S.aj.z - dog.z);
    dog.face += Math.atan2(Math.sin(face - dog.face), Math.cos(face - dog.face)) * Math.min(1, dt * (mv ? 9 : 4));
    dog.sit += ((inV && dog.idle > 0.7 && !ajNear ? 1 : 0) - dog.sit) * Math.min(1, dt * 5); dog.lie += ((!inV && dog.idle > 2.5 ? 1 : 0) - dog.lie) * Math.min(1, dt * 2.5);
    const lk = inV && !mv ? Math.atan2(Math.sin(Math.atan2(S.px - dog.x, S.pz - dog.z) - dog.face), Math.cos(Math.atan2(S.px - dog.x, S.pz - dog.z) - dog.face)) : 0;
    dogPose(dogH.rigs[0], { sp: dog.sp, sit: dog.sit, lie: dog.lie, wag: ajNear ? 0.06 : inV && !mv ? (S.moving ? 0.5 : 0.75) : 0.3, tuck: ajNear && dog.barkT <= 0, bark: dog.barkT > 0 ? 1 : 0, look: clamp(lk, -0.9, 0.9), t: S.t, dt });
    dog.m.position.set(dog.x, 0, dog.z); dog.m.rotation.y = dog.face; }
  for (const h of hens) { const d = dist(S.px, S.pz, h.x, h.z); if (d < 3.6 && S.moving) { if (h.run <= 0) talk(h.m, pick(['꼬꼬댁!', '꼬꼬꼬!', '꼬끼오?!']), 1.2, 1.3); h.run = 1.2; const a = Math.atan2(h.z - S.pz, h.x - S.px) + (Math.random() - 0.5); h.tx = h.x + Math.cos(a) * 6; h.tz = h.z + Math.sin(a) * 6; }
    h.run -= dt; h.wait -= dt; if (h.run <= 0 && h.wait <= 0) { h.wait = 2 + Math.random() * 4; h.tx = h.hx + (Math.random() - 0.5) * 9; h.tz = h.hz + (Math.random() - 0.5) * 7; }
    const dd = dist(h.x, h.z, h.tx, h.tz), v = h.run > 0 ? 7 : 1.4, x0 = h.x, z0 = h.z; if (dd > 0.3) { h.x += (h.tx - h.x) / dd * v * dt; h.z += (h.tz - h.z) / dd * v * dt; const f = Math.atan2(h.tx - h.x, h.tz - h.z); h.m.rotation.y += Math.atan2(Math.sin(f - h.m.rotation.y), Math.cos(f - h.m.rotation.y)) * Math.min(1, dt * 12); }
    h.sp += (Math.hypot(h.x - x0, h.z - z0) / Math.max(dt, 1e-3) - h.sp) * Math.min(1, dt * 10);
    h.pkT -= dt; if (dd <= 0.3 && h.pkT <= 0) { h.pkT = 1.2 + Math.random() * 2.6; h.pkOn = 0.5 + Math.random() * 0.9; } h.pkOn = (h.pkOn || 0) - dt; h.pk += ((h.pkOn > 0 && dd <= 0.3 ? 1 : 0) - h.pk) * Math.min(1, dt * 10);
    henPose(h.r, { sp: h.sp, flee: h.run > 0 && dd > 0.3, peck: h.pk, t: S.t + h.hx * 0, dt }); h.m.position.set(h.x, 0, h.z); } }

/* ───── 소리 ───── */
const SFX = { pick: () => tone(660, 990, 0.12, 'triangle', 0.15), plant: () => { noise(0.06, 0.25, 900); tone(330, 440, 0.1, 'triangle', 0.08); }, coin: () => { tone(1320, 1760, 0.09, 'triangle', 0.14); tone(1760, 2100, 0.1, 'triangle', 0.1, 0.07); },
  drum: (v = 0.3) => { tone(70, 45, 0.5, 'sine', v); noise(0.18, v, 120); }, bad: () => { tone(300, 160, 0.5, 'sawtooth', 0.1); }, good: () => { [523, 659, 784].forEach((f, i) => tone(f, f, 0.3, 'triangle', 0.13, i * 0.1)); },
  season: () => { tone(392, 392, 0.3, 'sine', 0.12); tone(523, 523, 0.5, 'sine', 0.1, 0.2); }, cut: () => noise(0.12, 0.3, 1600), beat: (v) => { tone(62, 40, 0.12, 'sine', v); tone(54, 36, 0.14, 'sine', v * 0.8, 0.16); }, win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.6, 'triangle', 0.16, i * 0.18)); }, sad: () => { tone(330, 220, 1.2, 'sine', 0.14); tone(262, 175, 1.4, 'sine', 0.1, 0.4); } };

let skyKey = '';
/* 하루(철 하나 = 아침부터 저녁): 해가 동쪽에서 남쪽 하늘을 지나 서쪽으로 · 아침 분홍빛 · 저녁 주황빛 노을 */
const DAY = { top: new THREE.Color(0x6aa6e8), low: new THREE.Color(0xeaf2e0), sunBase: 2.2, repaint: 0, hot: 0, sun: sunAt(0.3), warmC: new THREE.Color(0xffc890), t2: new THREE.Color(), l2: new THREE.Color() };
/* ───── 상태 ───── */
const S = { mode: 'title', view: 0, yaw: 0, yawT: 0, zoom: 1, camYaw: -Math.PI / 2, t: 0, st: 0, year: 1, season: 0, px: HOME[0], pz: HOME[1] + 2, pdir: 0, moving: false, running: false, said: {}, sayT: 0,
  rice: 2, coin: 10, tob: 0, debt: 0, favor: 1, ox: false, yangban: false, knowMo: false, nursery: false, bo: 0, carry: null, taxDue: 0, taxPaid: false, drought: false, good: false,
  workT: 0, workKey: '', introT: 0, beatT: 0, stepT: 0, log: [], lost: [], gone: [], servant: null, labor: 0, soldY: 0, harvY: 0, lordY: 0, stats: { rented: 0, bought: 0, helped: 0, mo: 0, farMarket: 0 } };
const { say, tick: sayTick } = sayLine(S);
const ctl = controls(S, say, ['위에서', '가까이', '어깨 너머', '지도', '높이서']);   /* 다섯째 「높이서」 = 예전 기본 시점(논이 한눈에) */
if (ctl.isTouch) $('keys').textContent = '왼쪽 동그라미로 걷기 · 뛰기 단추 · 노란 고리나 논 안에 가만히 서면 그 일을 한다 · 「시점」 ⟲⟳';
let R = rng(seed0);
const mine = () => plots.filter((p) => p.farmer === 'me'), owned = () => plots.filter((p) => p.owner === 'me');
const cap = () => (S.ox ? CAP_OX + (GL() && S.meSkill === 'so' ? 4 : 0) : CAP), duro = () => (S.favor >= 3 ? 0.72 : 1) * (S.ox ? 0.8 : 1) * (GL() && S.meSkill === 'non' ? 0.8 : 1);
const pOx = () => (GL() && S.meSkill === 'so' ? 60 : P_OX);
const shipIn = () => !GL() && S.year >= 3 && S.season === 2 && S.st < SLEN[2] * 0.6;   /* 1대의 「한양 배」(가을 한가운데까지) — 2대는 포구 큰 상인이 날마다 산다 */
/* 장날(2대): 한 철 = 닷새. 그 장의 장날이면 제값, 아니면 가게에 헐값 */
const jday = () => Math.min(4, Math.floor(clamp(S.st / SLEN[S.season], 0, 0.999) * 5)), isJang = (w) => GL() && jday() === JANG[w];
const eye = () => (GL() && (S.meSkill === 'jang' || S.meSkill === 'pum') ? 1 : 0);   /* 첫 솜씨 「장사 눈」 */
const price = (where) => { if (GL()) { const b0 = (G3() ? PRICE3 : PRICE2)[S.year - 1] || 6, b = G2() && S.year === 5 && S.season === 3 ? Math.round(b0 * FAMINE) : b0;   /* 흉년 겨울엔 쌀값이 뛴다 */ return (where === 'ship' ? Math.round(b * 1.5) : where === 'next' ? (isJang('next') ? Math.round(b * 1.3) : b) : where === 'port' ? (isJang('port') ? b + 1 : b - 1) : where === 'pedd' ? Math.round(b * 0.7) : isJang('town') ? b : b - 1) + eye(); }
  return Math.round(([6, 5, 8, 6, 8][S.year - 1] || 6) * (where === 'next' ? 1.3 : where === 'port' ? 1.5 : where === 'pedd' ? 0.7 : 1)); };
const tobPrice = (where) => (where === 'next' ? 11 : where === 'port' ? 9 : where === 'pedd' ? 4 : 6) + eye();
const goodsPrice = (buy) => (buy ? (isJang('port') ? GOODS.buy : GOODS.buyOff) : (isJang('next') ? GOODS.sell : GOODS.sellOff) + eye());   /* 고추 한 짐(2대 장사) */

function newGame() { R = rng(seed0 * 7 + 11); document.body.classList.remove('night3'); tvReset();
  S.gen = 1; S.start = STARTS[S.start] ? S.start : 'sojak'; const st0 = STARTS[S.start]; let ybN = 0;
  for (const p of plots) { p.owner = p.owner0; p.farmer = p.owner0 === 'lord' ? null : p.owner0; p.rent = null; p.keep = false; resetPlot(p);
    if (p.owner0 === 'me' && p.kind === 'paddy' && (S.start === 'sojak' || S.start === 'nobi' || (S.start === 'yangban' && ybN++ > 0))) { p.owner = 'lord'; p.farmer = 'me'; p.rent = 'half'; p.keep = true; } }   /* 노비: 주인댁 논 둘을 반씩 · 가난한 양반: 우리 논 하나 + 빌린 논 하나 */   /* 남의 땅 짓는 집: 우리 논 둘이 양반댁 논(반씩)으로 — 텃밭은 그대로 */
  for (const k in NB) { const n = NB[k]; n.name = n.name0; n.coin = k === 'B' ? 80 : 20; n.method = 'jik'; n.gone = false; n.trouble = false; n.rel = 0; n.helpY = 0; n.chatT = 0; n.cheer = 0; n.mesh.visible = true; if (n.house) n.house.visible = true; n.x = n.home[0]; n.z = n.home[1]; }
  Object.assign(S, { t: 0, st: 0, year: 1, season: 0, px: HOME[0], pz: HOME[1] + 2, rice: 2, coin: 10, tob: 0, debt: 0, favor: 1, ox: false, yangban: false, knowMo: false, nursery: false, bo: 0, carry: null, taxDue: 0, taxPaid: false, drought: false, good: false, workT: 0, log: [], lost: [], gone: [], goals: [], servant: null, labor: 0, nobi: false, fled: false, nobiNB: [], slow: 0, flogN: 0, dutyN: 0, dutyFamN: 0, seizedN: 0, seizedOx: false, hwan: 0, duty: null, aj: null, debtY: 0, seenTown: 0, clothY: 0, nextY: 0, portY: 0, tobY: 0, rentY: 0, boughtY: 0, stats: { rented: 0, bought: 0, helped: 0, mo: 0, farMarket: 0 } });
  Object.assign(S, { meName: null, meGirl: false, meSkill: null, meSkillT: '', meAge: 0, label1: '', c1: null, c2: null, ships: [], seenPort: 0, trusted: 0, trustDue: 0, farmOnly: false, tradeGain: 0, tradeGainAll: 0, tradeBuy: 0, tradeSold: 0, tradeLost: 0, passedY: 0, crossed: 0, passPick: null, rainOn: false, boriSownY: 0, boriY: 0, boriAll: 0, porter: null, nbNames: null, y2: [] });
  Object.assign(S, { c3: null, c4: null, c5: null, hwaReg: 0, hwaLift: 0, hwaDress: 0, hwaPay: 0, stoneSkill: false, hwaSeen: 0, payShown: 0, hwaFam: null, stoneFam: null, learn: null, sawTal: 0, sawJeon: 0, talGood: 0, shop: 0, shopTill: 0, shopAll: 0, memory: null, ration: 0, knocks: null, gaveN: 0, kingNews: 0, cheerY: 0, g1duty: null, choiceKind: null, rhyGoodJob: 0 });
  Object.assign(S, { d1: null, d2: null, d3: null, label2: '', elder: null, mem2: null, greet3: null, grudge: 0, hwanSack: 0, hwanGot: null, sandDone: 0, sandLeft: null, sandMiss: 0, sandHelp: 0, sandWho: null, docRows: null, docDone: 0, docFound: 0, docMiss: 0, docSaved: 0, docTax: null, gunpoBill: 0, gunpoPaid: 0, shareEach: 0, shareGot: null, shareIn: 0, y3: [], baby: null, seenLine: 0, donghak: 0, seenEmpty: 0, houseLabel3: '', leaveT: 0 });   /* 3대 */
  Object.assign(S, { d4: null, d5: null, night: null, nightT: 0, meet: null, rise: null, petNames: 0, petOk: false, bribed: 0, burnCut: 0, raid: null, raidN: 0, promise: 0, torch: 0, mem1: null, fledPlace: null, endRec: null });
  Object.assign(S, { slave: S.start === 'nobi', freed: null, freedY: 0, freedGen: 0, heavy: 0, mwork: null, mlate: 0, ybBorn: S.start === 'yangban', ybLine: false, teachN: 0, writeN: 0, nunN: 0, nunK: 0, teachK: 0, writeK: 0, writeY: 0, exam: 0, examDone: 0, office: 0, jesaN: 0, landSold: 0, san: null, g6k: {}, runTry: 0, debtLeft: 0, y6: null }); if (S.ybBorn) S.yangban = true;   /* A 차례 6 */   /* 3대 넷째 · 다섯째 해(A 차례 5) */ HAND = null;   /* 2대 셋째~다섯째 해 */
  for (const p of plots) { p.barley = null; p.bRow = null; }
  S.rice = st0.rice; S.coin = st0.coin; S.cloth = 0; S.fam = FAMILY0(); S.famKey = null; S.famSettled = null; S.famLast = ''; S.famPrevJip = false; famPlace();
  S.droughtYears = R() < 0.5 ? [3, 5] : [3, 4]; S.goodYear = 2;
  boG.children.forEach((c) => (c.visible = false)); canal.visible = canalHead.visible = canal2.visible = canal3.visible = boFoam.visible = false; for (const m of mulkko) m.visible = false; if (oxM) oxM.visible = false; if (cartM) cartM.visible = false; servant.visible = false;
  if (mis) mis.reset(); startSeason(0, true); }
function resetPlot(p) { p.sow = 'none'; p.weed = 0; p.grow = 0; p.ripe = false; p.cut = false; p.dead = false; p.stub = false; p.weedBad = false; p.yield = 0; }

/* ───── 중간 저장(준호 11-19): 철이 바뀔 때마다 이 기기에 적어 둔다 → 첫 화면 「이어서 하기」 ───── */
const SAVE_KEY = 'kworld_farm_save_v2', OLD_SAVE_KEY = 'kworld_farm_save_v1', S_KEYS = ['gen', 'start', 'cloth', 'fam', 'famLast', 'famPrevJip', 'year', 'season', 'rice', 'coin', 'tob', 'debt', 'favor', 'ox', 'yangban', 'knowMo', 'nursery', 'bo', 'taxDue', 'taxPaid', 'drought', 'good', 'droughtYears', 'goodYear', 'log', 'lost', 'gone', 'servant', 'labor', 'soldY', 'harvY', 'lordY', 'stats', 'clothY', 'nextY', 'portY', 'tobY', 'rentY', 'boughtY', 'goals', 'taxOnTime', 'boY', 'oxY', 'ybY', 'tripY', 'seenTown', 'debtY', 'nobi', 'fled', 'nobiNB', 'slow', 'flogN', 'dutyN', 'dutyFamN', 'seizedN', 'seizedOx', 'hwan',
  /* 2대 */ 'meName', 'meGirl', 'meSkill', 'meSkillT', 'meAge', 'label1', 'c1', 'c2', 'ships', 'seenPort', 'trusted', 'trustDue', 'farmOnly', 'tradeGain', 'tradeGainAll', 'tradeBuy', 'tradeSold', 'tradeLost', 'passedY', 'crossed', 'passPick', 'boriSownY', 'boriY', 'boriAll', 'porter', 'nbNames', 'y2',
  /* 2대 셋째~다섯째 해 */ 'c3', 'c4', 'c5', 'hwaReg', 'hwaLift', 'hwaDress', 'hwaPay', 'stoneSkill', 'hwaSeen', 'payShown', 'hwaFam', 'stoneFam', 'learn', 'sawTal', 'sawJeon', 'talGood', 'shop', 'shopTill', 'shopAll', 'memory', 'ration', 'knocks', 'gaveN', 'kingNews', 'cheerY', 'g1duty',
  /* 3대 */ 'd1', 'd2', 'd3', 'label2', 'elder', 'mem2', 'greet3', 'grudge', 'hwanSack', 'hwanGot', 'sandDone', 'sandLeft', 'sandMiss', 'sandHelp', 'sandWho', 'docRows', 'docDone', 'docFound', 'docMiss', 'docSaved', 'docTax', 'gunpoBill', 'gunpoPaid', 'shareEach', 'shareGot', 'shareIn', 'y3', 'baby', 'seenLine', 'donghak', 'seenEmpty', 'houseLabel3',
  /* A 차례 6 */ 'slave', 'freed', 'freedY', 'freedGen', 'heavy', 'mwork', 'mlate', 'ybBorn', 'ybLine', 'teachN', 'writeN', 'nunN', 'nunK', 'teachK', 'writeK', 'writeY', 'exam', 'examDone', 'office', 'jesaN', 'landSold', 'san', 'g6k', 'runTry', 'debtLeft', 'y6'];
const P_KEYS = ['owner', 'farmer', 'rent', 'sow', 'weed', 'grow', 'ripe', 'cut', 'dead', 'stub', 'weedBad', 'yield', 'keep', 'barley', 'bRow'];
function saveGame() { if (S.mode === 'title') return; try { const d = { v: 2, at: Date.now(), S: {}, plots: plots.map((p) => P_KEYS.map((k) => p[k])), nb: {} }; for (const k of S_KEYS) d.S[k] = S[k]; for (const k in NB) { const n = NB[k]; d.nb[k] = [n.coin, n.method, n.gone, n.trouble, n.rel || 0, n.helpY || 0]; } localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) {} }
function readSave() { try { let d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (!d) { d = JSON.parse(localStorage.getItem(OLD_SAVE_KEY) || 'null'); if (d && d.v === 1) { d.v = 2; d.S.gen = 1; d.S.start = 'jajak'; } }   /* 예전 「다섯 해」 저장 = 1대 · 제 땅 짓는 집 */
    return d && d.v === 2 && d.plots && d.plots.length === plots.length ? d : null; } catch (e) { return null; } }
function clearSave() { try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(OLD_SAVE_KEY); } catch (e) {} }
function loadGame(d) { S.start = d.S.start; newGame(); Object.assign(S, JSON.parse(JSON.stringify(d.S))); if (!S.fam) S.fam = FAMILY0(); if (S.cloth === undefined) S.cloth = 0; S.famKey = null; S.famSettled = null; famPlace(); d.plots.forEach((a, i) => P_KEYS.forEach((k, j) => (plots[i][k] = a[j])));
  for (const k in NB) { const n = NB[k], a = d.nb[k]; if (!a) continue; [n.coin, n.method, n.gone, n.trouble] = a; n.rel = a[4] || 0; n.helpY = a[5] || 0; n.mesh.visible = !n.gone; n.x = n.home[0]; n.z = n.home[1]; n.wait = 0; if (S.nbNames && S.nbNames[k]) n.name = S.nbNames[k]; }
  if (!S.ships) S.ships = []; if (!S.y2) S.y2 = []; if (!S.y3) S.y3 = [];
  R = rng(seed0 * 7 + 11 + S.year * 10 + S.season); boG.children.forEach((c, i) => (c.visible = i < S.bo)); canal.visible = canalHead.visible = canal2.visible = canal3.visible = boFoam.visible = S.bo >= 6; for (const m of mulkko) m.visible = S.bo >= 6; if (oxM) oxM.visible = S.ox; if (cartM) cartM.visible = S.ox;
  S.st = 0; S.workT = 0; S.said = {}; S.carry = null; { const h6 = homeSpot(); S.px = h6[0]; S.pz = h6[1]; } SANV.dirty = true; skyKey = ''; for (const p of plots) drawPlot(p); refreshTasks(); hud();
  say(`${S.year}번째 해 ${SEASONS[S.season]} — 이어서 한다`, null, 3.4); }

/* ───── 철 넘기기 ───── */
function startSeason(sn, first) { if (S.famKey && S.famSettled !== S.famKey) famSettle(); S.season = sn; S.st = 0; S.workT = 0; S.said = {}; SFX.season();
  if (GL() && S.shop && S.mode !== 'stop') S.shopTill = (S.shopTill || 0) + C4.till[sn];   /* 포구 우리 가게가 철마다 번 돈(넷째 해 「장사 밑천」) */
  if (sn === 0) { S.drought = S.droughtYears.includes(S.year); S.good = S.year === S.goodYear; S.taxPaid = false; S.taxOnTime = false; S.labor = 0; S.soldY = 0; S.harvY = 0; S.lordY = 0; S.tripY = 0; S.seenTown = S.seenTown || 0; S.clothY = 0; S.nextY = 0; S.portY = 0; S.tobY = 0; S.rentY = 0; S.boughtY = 0;
    for (const p of plots) { resetPlot(p); if (p.farmer && p.farmer !== 'me' && NB[p.farmer] && NB[p.farmer].gone) p.farmer = null; }
    /* 빌린 땅은 한 해 계약 — 봄마다 다시 */
    for (const p of plots) if (p.owner === 'lord') { if (p.farmer !== 'me' || !p.keep) { if (p.farmer === 'me') { /* 이어 짓기 */ p.keep = true; } } }
    if (OPEN() >= 2) for (const k in NB) { const n = NB[k]; if (k === 'B') n.method = 'mo'; if (k === 'A' && OPEN() >= 4) n.method = 'mo'; }
    if (GL()) { S.boriSownY = 0; S.boriY = 0; S.boriPl = 0; S.passedY = 0; S.tradeGain = 0; S.tradeBuy = 0; S.tradeLost = 0; S.rainOn = false; S.farmOnly = false; S.ration = 0; for (const p of plots) if (p.barley === 'sown') p.barley = 'ripe'; shipPay(); }   /* 벼 벤 논에 심은 보리가 봄에 익는다 · 늦은 배 */
    if (S.hwan && S.gen === 1) say('봄 — 관아가 묵은 쌀을 억지로 꾸어 주고 갔다. 가을에 10냥을 더 내야 한다', 'hwan', 4.2);
    if (S.year === 4 && S.gen === 1) S.log.push('나라에서 장정이 내던 군포를 두 필에서 한 필로 줄였다(균역법)');
    if (S.san) {} else if (G3()) g3Spring(); else if (G2()) say(S.year === 1 ? '봄 — 2대의 첫 봄. 식구와 모를 내고, 강가 포구 큰 장에 가 보자(남쪽 길 끝)' : S.year === 3 ? '봄 — 한양에서 소문이 왔다. 수원에 큰 성(화성)을 쌓는데 일꾼에게 품삯을 준단다 — 여름에 정하자' : S.year === 4 ? '봄 — 정자나무 아래에 한양에서 온 선비가 쉬어 간다. 농사 이야기를 묻는단다' : S.year === 5 ? '봄 — 겨울 눈이 적었다. 올해는 가물겠다는 걱정이 돈다(보를 쌓아 물을 대자)' : plots.some((p) => p.farmer === 'me' && p.barley === 'ripe') ? '봄 — 지난가을 벼 벤 논에 심은 보리가 누렇게 익었다! 보리를 먼저 베고 모를 내자' : `${S.year}번째 해의 봄 — 모를 지고 논으로`, null, 4.4);
    else say(S.year === 4 && S.gen === 1 && !S.yangban ? '봄 — 나라에서 군포를 두 필에서 한 필로 줄였다(균역법)! 숨이 트인 돈으로 무엇을 할까 — 논 · 서당 · 빚 갚기' : S.year === 1 ? '봄 — 볍씨 자루를 지고 깃발 노란 우리 논 둘에 뿌리자' : S.drought ? '봄 — 지난겨울 눈이 적었다. 올해는 가물겠다는 말이 돈다' : `${S.year}번째 해의 봄 — ${S.nursery ? '못자리의 모가 자랐다. 모를 지고 논으로' : '씨를 뿌릴 철'}`, null, 4.2); }
  S.duty = null; S.aj = null; ajeon.visible = false;
  if (sn === 0 && S.year >= 3 && !S.yangban && S.gen === 1 && !SLV() && !S.san) { S.hwan = 10; S.rice += 1; S.log.push('관아가 겨 섞인 묵은 쌀 1섬을 억지로 꾸어 주었다 — 가을에 10냥으로 갚아야 한다'); } else if (sn === 0) S.hwan = 0;
  if (sn === 1) { S.dutyAt = S.yangban || GL() || SLV() || S.san ? 0 : 20 + R() * 16;   /* 2대에는 부역 대신 장사(셋째 해 화성 일은 품삯을 받는다 — 다음 차례) */ for (const p of plots) if (p.sow !== 'none') p.grow = 0.45;
    if (S.drought) say(S.bo >= 6 ? '여름 — 가뭄이다! 하지만 보의 물이 개울가 논을 적신다' : '여름 — 가뭄이다! 논바닥이 갈라진다. 보가 없으면 옮겨 심은 모는 말라 죽는다', null, 4.4); else say('여름 — 김을 매자. 논 안에 가만히 서 있으면 맨다' + (S.bo < 6 ? ' · 개울에 보를 쌓아 두면 가뭄에 버틴다' : ''), null, 4);
    if (G2() && S.year === 4) say('여름 — 읍내 장터 남쪽 놀이판에 탈놀이패와 전기수(이야기책 읽어 주는 사람)가 왔다!', null, 4.6); }
  if (sn === 2) { for (const p of plots) if (p.sow !== 'none') { grade(p); p.grow = 1; p.ripe = true; }
    S.boY = 0; S.injing = S.yangban || SLV() || S.san || !GEN().injing || (G3() && S.year < 3) ? 0 : 15 * S.gone.length;   /* 3대: 달아난 이웃 몫은 셋째 해 「군포」부터 */
    if (G3() && ((S.year === 4 && (S.petOk || S.bribed)) || (S.year === 5 && S.promise))) S.injing = 0;   /* 넷째 해: 글이 받아들여졌거나 아전에게 줄을 댔으면 · 다섯째 해: 새 관리의 약속 */
    { const g = S.yangban || SLV() || S.san ? 0 : G3() && S.year === 5 && S.promise ? Math.min(15, GUNPO_OF(5)) : GUNPO_OF(S.year); S.clothPaid = Math.min(S.cloth || 0, Math.floor(g / CLOTH_GUNPO)); S.cloth = (S.cloth || 0) - S.clothPaid; S.gunpoNow = g - S.clothPaid * CLOTH_GUNPO; }   /* 집에서 짠 베로 군포를 먼저 낸다 */
    S.taxDue = S.gunpoNow + S.injing + (S.hwan || 0) + (G3() && S.year === 2 ? docBill() : owned().filter((p) => p.kind === 'paddy').length * 5);   /* 3대 둘째 해: 관아 「땅 세금 문서」대로 */ S.taxPaid = S.taxDue === 0; if (S.taxPaid) S.taxOnTime = true;
    if (G2() && S.trusted && S.trustDue) { TV.q.push({ key: `pedd${S.year}`, ic: '🧳', wait: '봄에 밑천을 맡긴 보부상 — 돌아올까…', res: `돌아왔다 — 맡긴 ${S.trusted}냥이 ${S.trustDue}냥이 되었다`, sub: '이 장 저 장 돌며 불려 왔단다(보부상 몫은 떼고)' }); S.coin += S.trustDue; S.tradeGain += S.trustDue - S.trusted; S.log.push(`보부상이 맡긴 밑천 ${S.trusted}냥을 ${S.trustDue}냥으로 불려 돌려주었다(보부상 몫은 떼고)`); say(`보부상이 돌아왔다 — 맡긴 ${S.trusted}냥이 ${S.trustDue}냥이 되었다`, null, 3.6); S.trustDue = 0; }
    say(`가을 — 거두자. 관아 북이 울리기 전에 낼 것 ${S.taxDue}냥${S.yangban ? '(양반이라 군포는 없다)' : ` (군포는 ${GUNPO_WHY_OF(S.year)}${S.clothPaid ? ` — 집에서 짠 베 ${S.clothPaid}필로 ${S.clothPaid * CLOTH_GUNPO}냥 몫을 냈다` : ''}${S.injing ? ` · 떠난 이웃 몫 ${S.injing}냥도 남은 집이 문다` : ''}${S.hwan ? ` · 억지로 꾼 쌀 값 ${S.hwan}냥` : ''})`}`, null, 5.5); }
  if (sn === 3) { if (GL()) shipPay(); for (const p of plots) if (p.sow !== 'none' && !p.cut) { p.dead = true; p.ripe = false; if (p.farmer === 'me') S.log.push('거두지 못한 논이 서리를 맞았다'); }
    settleTax(); neighborsYear(); if (S.year === 1 && !S.knowMo) { S.knowMo = true; }
    if (G2() && S.year === 5) { S.knocks = ['C', 'A', 'B'].filter((k) => !NB[k].gone).map((k, i) => ({ k, at: 5 + i * 8, st: 'home', w: 0 })); S.kingNews = 0; say('겨울 — 흉년이다. 고을 사람 모두 거둔 것이 적다 · 곳간을 어떻게 할까', null, 4.6); }
    else if (G3() && !S.san) g3Winter(); else if (G2() && !S.san) say(plots.some((p) => p.farmer === 'me' && p.barley === 'sown') ? '겨울 — 벼 벤 논에 보리 싹이 올라왔다. 봄이면 한 번 더 거둔다' : '겨울 — 벼 벤 논에 아직 보리를 못 심었다. 겨울 첫머리까지는 심을 수 있다', null, 4.6);
    else say(S.year === 1 ? '겨울 — 보부상 말로는 아랫녘에서는 모를 길러 옮겨 심는단다. 못자리(초록 고리)를 만들어 두자' : '겨울 — 남은 것으로 무엇을 할까. 소 · 논 · 임명장 · 이웃 돕기', null, 5); }
  season6(sn, first); for (const p of plots) drawPlot(p); refreshTasks(); hud(); saveGame(); }
/* 한 해 농사 등급(여름이 끝날 때): 김매기 · 가뭄 · 모내기 */
function grade(p) { if (p.sow === 'tob' || p.sow === 'bean') { p.yield = (p.sow === 'tob' ? (p.weed >= 1 ? 5 : 3) : 3) + (GL() && S.meSkill === 'bat' && p.farmer === 'me' ? 2 : 0); return; }
  const mo = p.sow === 'mo', wf = mo ? [0.7, 1][Math.min(1, p.weed)] : [0.45, 0.75, 1][Math.min(2, p.weed)], watered = wetOK(p);
  let y = YIELD * (mo ? 1.4 : 1) * wf; if (S.drought && !watered) y *= mo ? 0.3 : 0.75; if (S.good) y *= 1.2; p.weedBad = wf < 1; p.dead = S.drought && !watered && mo; p.yield = Math.round(y) + (GL() && S.farmOnly && p.farmer === 'me' ? 1 : 0) + (GL() && S.learn === 'geoleum' && p.farmer === 'me' && p.kind === 'paddy' ? 1 : 0); }   /* 선비에게 배운 거름: 논마다 +1섬 */   /* 2대 둘째 해 「농사만 짓는다」: 논마다 +1섬 */
/* 긴장(준호 11-20 「시간 안에 못 하면 곤장을 맞거나 가진 걸 뺏긴다 — 실제로 그랬고 불공평했다」)
   부역: 여름에 관아가 길 닦기에 불러낸다(양반은 안 나간다) · 아전: 가을에 세금을 안 낸 집으로 걸어온다 → 닿으면 소나 쌀을 헐값에 가져간다 · 곤장을 맞으면 한동안 느리다(때리는 모습은 없다) */
function flog(why, sec) { for (const k in NB) { const n = NB[k]; if (!n.gone && dist(S.px, S.pz, n.x, n.z) < 80) { n.chatT = 3; n.cool = 10; talk(n.mesh, n.rel < 0 ? '…쌤통이오.' : pick(['아이고, 저런…', '쯧쯧, 남 일 같지 않구먼.', '엉덩이에 된장을 바르시오.', '저 나리는 사람을 왜 저리 치나.'])); } } S.slow = Math.max(S.slow || 0, sec); S.flogN = (S.flogN || 0) + 1; SFX.drum(0.5); SFX.bad(); $('vig').style.transition = 'none'; $('vig').style.background = 'rgba(160,20,10,.45)'; setTimeout(() => { $('vig').style.transition = 'background 1.2s'; $('vig').style.background = 'transparent'; }, 60); say(why, null, 4.6); S.log.push(why); }
function seize() { let due = S.taxDue; const fromCoin = Math.min(S.coin, due); S.coin -= fromCoin; due -= fromCoin; let took = '';
  if (due > 0 && S.ox) { S.ox = false; if (oxM) oxM.visible = false; if (cartM) cartM.visible = false; due = 0; took = '소를 끌고 갔다'; S.seizedOx = true; }
  if (due > 0 && S.rice > 0) { const take = Math.min(S.rice, Math.ceil(due / 3)); S.rice -= take; due = Math.max(0, due - take * 3); took = `곳간에서 쌀 ${take}섬을 헐값(3냥씩)에 실어 갔다`; }
  if (due > 0) { S.debt += Math.round(due * 1.2); took += `${took ? ' · ' : ''}모자란 ${due}냥은 빚 문서가 되었다`; }
  S.taxPaid = true; S.seizedN = (S.seizedN || 0) + 1; flog(`아전이 들이닥쳤다 — ${took || '남은 엽전을 털어 갔다'}. 늦었다고 곤장까지 맞았다`, 34); hud(); }
function settleTax() { if (S.taxPaid) return; let due = S.taxDue; const fromCoin = Math.min(S.coin, due); S.coin -= fromCoin; due -= fromCoin;
  if (due > 0 && S.rice > 0) { const needRice = Math.ceil(due / 3), take = Math.min(S.rice, needRice); S.rice -= take; due = Math.max(0, due - take * 3); S.log.push(`세금을 제때 못 내 관아가 곳간에서 쌀 ${take}섬을 헐값에 가져갔다`); }
  if (due > 0) { S.debt += Math.round(due * 1.2); S.log.push(`모자란 ${due}냥은 관아 빚(환곡)이 되었다`); } S.taxPaid = true; SFX.drum(0.4); }
/* 이웃들의 한 해(셈으로): 거둔 것 − 먹을 것 − 세금 → 모자라면 땅을 내놓는다 */
function neighborsYear() { for (const k in NB) { const n = NB[k]; if (n.gone) continue; let got = 0; for (const p of plots) if (p.farmer === k && p.kind === 'paddy') { const mo = n.method === 'mo', watered = p.wet && S.bo >= 6; let y = YIELD * (mo ? 1.4 : 1) * (k === 'C' ? 0.75 : k === 'A' ? 0.9 : 1); if (S.drought && !watered) y *= mo ? 0.3 : 0.75; if (S.good) y *= 1.2; if (p.owner === 'lord') y *= 0.5; got += y; }
    n.coin += Math.round((got - FOOD) * 6) - (GUNPO_OF(S.year) + 10); n.trouble = n.coin < 0; } }
function endYear() { if (S.famKey && S.famSettled !== S.famKey) famSettle();
  if (GL() && S.shopTill > 0) { S.coin += S.shopTill; S.shopAll = (S.shopAll || 0) + S.shopTill; S.log.push(`포구 우리 가게에서 번 돈 ${S.shopTill}냥을 식구가 가져왔다`); S.shopTill = 0; }
  if (G2() && S.year === 5) for (const q of S.knocks || []) if (q.st !== 'given' && q.st !== 'left') q.st = 'left';
  dues6();   /* 노비: 주인에게 바치는 몫 */
  /* 먹을 것 · 빚 · 겨울의 뒷일 */
  const need = FOOD - (GL() && S.ration ? 1 : 0), ate = Math.min(S.rice, need); S.rice -= ate; if (ate < need) { const lack = need - ate; S.debt += lack * 9; S.log.push(`먹을 쌀이 ${lack}섬 모자라 장리쌀을 꾸었다`); }
  for (const k in NB) { const n = NB[k]; if (n.gone || !n.trouble) continue; const own = plots.filter((p) => p.owner === k);
    if (own.length) { const p = own[0]; const b = NB.B; if (k !== 'B' && !b.gone && b.coin >= 60 && R() < 0.75) { p.owner = 'B'; b.coin -= 60; S.log.push(`${n.name}네 논 한 배미를 ${b.name}이 샀다`); } else { p.owner = 'lord'; S.log.push(`${n.name}네 논 한 배미가 양반댁으로 넘어갔다`); } p.farmer = k; n.coin = 10; n.trouble = false; }
    else { n.gone = true; n.mesh.visible = false; S.gone.push(n.name); for (const p of plots) if (p.farmer === k) p.farmer = null; const nobiN = k === 'A' || R() < 0.5; if (nobiN) { S.nobiNB = (S.nobiNB || []).concat(n.name); S.log.push(`빚을 못 갚은 ${n.name}네가 문서를 쓰고 양반댁 노비가 되었다`); } else S.log.push(`${n.name}네가 고을을 떠났다`); if (!S.servant && mine().length >= 5) { S.servant = n.name; S.gone.pop(); S.log.pop(); if (nobiN) S.nobiNB.pop(); S.log.push(`땅을 다 잃은 ${n.name}이 우리 집 머슴으로 들어왔다 — 김매기를 대신 한다`); } } }
  if (S.debt > 0) { S.debt = Math.round(S.debt * 1.3); if (S.debt >= 70 && (SLV() || S.san)) debt6(); else if (S.debt >= 70) { const o = owned().find((p) => p.kind === 'paddy');
    if (!o && GL()) { const rp = paddies().find((p) => p.owner === 'lord');   /* 2대: 판은 끝나지 않는다 — 소나 빌린 논을 내준다(노비 · 떠난 집으로 가는 길은 뒤 차례) */
      if (S.ox) { S.ox = false; if (oxM) oxM.visible = false; if (cartM) cartM.visible = false; S.debt = Math.max(0, S.debt - 60); S.log.push('빚 문서 때문에 소를 내주었다 — 빚 60냥을 덜었다'); }
      else if (rp && paddies().length > 1) { rp.farmer = null; rp.rent = null; rp.keep = false; S.debt = Math.max(0, S.debt - 30); S.log.push('빚 때문에 양반댁이 빌려주던 논 한 배미를 거둬 갔다 — 빚 30냥을 덜었다'); }
      else S.log.push('빚이 무겁다 — 이대로면 집을 지키기 어렵다'); }
    else if (!o) { S.mode = 'ledger'; hud(); sellSelf(); return; } if (o) { o.owner = 'lord'; o.rent = 'half'; S.debt = Math.max(0, S.debt - 90); S.lost.push(S.year); S.log.push('빚 때문에 우리 논 한 배미가 양반댁으로 넘어갔다 — 이제 그 논은 반씩 나눠야 한다'); } } }
  /* 박 서방은 해마다 넓힌다 */
  const B = NB.B; if (!B.gone && OPEN() >= 2) { const free = plots.filter((p) => p.owner === 'lord' && !p.farmer && p.kind === 'paddy'); if (free.length && plots.filter((p) => p.farmer === 'B').length < 6) { free[0].farmer = 'B'; S.log.push(`${B.name}이 양반댁 논을 한 배미 더 빌렸다`); } }
  S.mode = 'ledger'; hud(); ledger(); }
/* 빚은 남았는데 내줄 논이 없다 — 조선 후기에는 빚과 굶주림에 몰려 스스로 몸을 팔아 노비가 되는 사람들이 있었다(자매, 그 문서가 자매문기) */
function sellSelf() { SFX.sad();
  overlay(`<h1>빚 문서가 왔다</h1><p>빚이 <b>${S.debt}냥</b>으로 불었다. 내줄 논은 한 배미도 남지 않았다.</p><p style="text-align:left;line-height:1.7;background:rgba(255,255,255,.08);border-radius:10px;padding:10px 14px">양반댁 마름이 말한다.<br>「빚은 우리 댁에서 갚아 주마. 대신 <b>문서를 쓰고 우리 댁 노비가 되어라.</b> 굶지는 않을 게다.」<br><br>문서를 쓰면 식구는 굶지 않는다. 하지만 노비 신분은 <b>자식에게도 이어진다.</b><br>쓰지 않으려면 오늘 밤 고을을 떠나야 한다.</p><p><button id="flee" style="background:#5a6a8a;color:#fff">밤에 고을을 떠난다</button></p>`,
    '문서를 쓴다 — 양반댁 노비가 된다', () => { S.nobi = true; S.log = []; handover(); });
  const b = document.getElementById('flee'); if (b) b.onclick = () => { S.fled = true; S.log = []; if (S.gen === 1 && S.year < YEARS) sanArrive('debt'); else handover(); }; }   /* A 차례 6: 남은 해는 산골에서 */
function ledger() { const yg = YG(), ygOk = !!yg.ok(); S.goals[S.year - 1] = ygOk; const m = mine().filter((p) => p.kind === 'paddy').length, o = owned().filter((p) => p.kind === 'paddy').length, last = (S.gen === 1 || G2()) && S.year >= YEARS, stop2 = false, end3 = G3() && S.year >= GEN3_OPEN_YEARS;   /* 3대는 다섯째 해 끝에 「한 해 뒤」 → 끝 여덟 → 족보(A 차례 5) */   /* 2대도 다섯째 해 끝에 물려주기(A 차례 3) */
  const rows = [`🌾 거둔 쌀 <b>${S.harvY}</b>섬 (양반댁 몫으로 나간 것 ${S.lordY}섬)`, `🪙 판 돈 <b>${S.soldY}</b>냥 · 낸 세금 ${S.taxDue}냥`, `🏠 곳간 <b>${S.rice}</b>섬 · 엽전 <b>${S.coin}</b>냥${S.debt ? ` · <span style="color:#ff9a8a">빚 ${S.debt}냥</span>` : ''}`, `🚩 짓는 논 <b>${m}</b>배미 (우리 것 ${o})`];
  if (G2()) { const b = (S.ships || []).find((x) => x.y === S.year); rows.push(`🌱 보리 — 봄에 거둔 것 <b>${S.boriY || 0}</b>섬 · 가을에 벼 벤 논 <b>${S.boriSownY || 0}</b>배미에 심음`); if (b) rows.push(`⛵ 배에 실은 쌀 ${b.n}섬 — ${b.paid ? `${b.got}냥 받음${b.short ? '(조금 덜 받음)' : ''}` : '배가 늦는다 — 다음 봄에 셈'}`); if (S.year === 3) rows.push(`🏯 화성 — ${C_NAME.c3[S.c3] || '—'}${S.hwaPay ? ` · 품삯 <b>${S.hwaPay}</b>냥` : ''}${S.c3 === 'go' ? ` (돌 올리기 ${S.hwaLift} · 다듬기 ${S.hwaDress})` : ''}${S.stoneSkill ? ' · 🪨 돌 다듬는 솜씨' : ''}`);
    if (S.year === 4) rows.push(`🎭 ${C_NAME.c4[S.c4] || '—'} · 탈놀이 ${S.sawTal ? '봄' : '못 봄'} · 전기수 ${S.sawJeon ? '들음' : '못 들음'}${S.learn ? ` · 선비에게 배움 ${LEARN[S.learn].ic} ${LEARN[S.learn].t}` : ''}`);
    if (S.year === 5) rows.push(`🍚 흉년 — ${C_NAME.c5[S.c5] || '—'} · 쌀을 나눈 이웃 ${S.gaveN || 0}집${S.ration ? ' · 죽을 쑤어 아껴 먹음' : ''}`);
    if (S.shop && S.year >= 4) rows.push(`🏪 포구 우리 가게 — 지금까지 ${S.shopAll || 0}냥`);
    if (S.c2 && S.year === 2) rows.push(`🎒 장사 — ${S.c2 === 'farm' ? '농사만(논마다 +1섬)' : `${S.tradeGain >= 0 ? '+' : ''}${S.tradeGain}냥`}${S.c2 === 'self' && S.passPick ? ` · 고개는 ${S.passPick === 'group' ? '보부상 무리와' : '날이 밝은 뒤'}` : ''}`);
    S.tradeGainAll = (S.tradeGainAll || 0) + (S.tradeGain || 0); S.y2 = (S.y2 || []).filter((y) => y.y !== S.year).concat({ y: S.year, coin: S.coin, rice: S.rice, debt: S.debt, favor: S.favor, c: [S.c1, S.c2, S.c3, S.c4, S.c5][S.year - 1], hwaPay: S.hwaPay || 0, learn: S.learn, gaveN: S.gaveN || 0, shopAll: S.shopAll || 0, talGood: S.talGood || 0, label: S.year >= 5 ? HOUSE_LABEL() : '', boriSownY: S.boriSownY || 0, boriY: S.boriY || 0, ship: b ? { n: b.n, paid: !!b.paid, late: !!b.late, got: b.got || 0 } : null, trade: S.tradeGain || 0, pass: S.passPick || null, goal: ygOk, log: S.log.slice() }); }
  ledger6(rows); if (G3()) ledger3(rows, ygOk);
  if (S.debt > 0) S.log.push(owned().some((p) => p.kind === 'paddy') ? `⚠ 빚 ${S.debt}냥 — 해를 넘길 때마다 불어난다. 70냥이 넘으면 논이 넘어간다` : `⚠ 빚 ${S.debt}냥 — 내줄 논이 없다. 70냥이 넘으면 몸을 팔거나 고을을 떠나야 한다`);
  const news = S.log.length ? S.log.map((l) => '· ' + l).join('<br>') : '· 별일 없는 한 해였다';
  const nb = Object.values(NB).map((n) => `<span class="${n.gone ? '' : 'ok'}">${n.name} ${n.gone ? (S.servant === n.name ? '우리 머슴' : (S.nobiNB || []).includes(n.name) ? '양반댁 노비' : '떠남') : '논 ' + plots.filter((p) => p.farmer === n.k && p.kind === 'paddy').length}</span>`).join('');
  overlay(`<h1>${S.year}번째 해가 저문다</h1><p style="text-align:left;line-height:1.8">${rows.join('<br>')}</p><p style="font-weight:800;color:${ygOk ? '#ffe08a' : '#ffb0a0'}">⭐ 올해의 목표 ${ygOk ? '이룸 ✅' : '못 이룸'} — ${yg.t}</p><div class="marks">${nb}</div><p style="text-align:left;font-size:14px;line-height:1.6;background:rgba(255,255,255,.08);border-radius:10px;padding:8px 12px"><b>올해 있었던 일</b><br>${news}</p><p class="cliff">다음 — ${cliffNext()}</p>${last ? (G2() ? `<p class="keys">📜 ${H2LINE[4]}</p>` : '') : G3() ? `<p class="keys">📜 ${H3LINE[S.year - 1]}${end3 ? '' : `<br>다음 해의 목표 — <b>${YG(S.year + 1).t}</b><br>${N3LINE[S.year - 1] || ''}`}</p>` : G2() ? `<p class="keys">📜 ${H2LINE[S.year - 1]}<br>다음 해의 목표 — <b>${YG(S.year + 1).t}</b><br>${N2LINE[S.year - 1]}</p>` : `<p class="keys">다음 해의 목표 — <b>${YG(S.year + 1).t}</b><br>${S.droughtYears.includes(S.year + 1) ? '눈이 적게 왔다. 가물 것 같다.' : '눈이 넉넉히 왔다.'}${S.year === 1 && !SL1() && !S.san ? ' 이웃 고을로 넘어가는 고갯길이 열린다.' : S.year === 2 ? ' 포구에 한양 가는 배가 들어온다.' : S.year === 3 && S.gen === 1 ? ' 나라에서 군포를 반으로 줄인다는 소문이 돈다.' : ''}</p>`}`,
    last ? '집을 물려준다' : end3 ? '3대를 마친다 — 한 해 뒤' : stop2 ? '2대 둘째 해를 마친다' : `${S.year + 1}번째 해 봄으로`, () => { S.log = []; if (last) { handover(); return; } if (end3) { ending3(); return; } if (stop2) { stopCard(); return; } S.year++; { const h6 = homeSpot(); S.px = h6[0]; S.pz = h6[1]; } S.carry = null; S.mode = 'play'; startSeason(0); }); }
/* 2대 해마다의 역사 한 줄(지도서) · 다음 해 예고 — 셋째 해(화성)는 교과서 밖 이야기 */
const H2LINE = ['벼를 거둔 논에 보리를 심어 한 해에 두 번 거두었다 · 돈(상평통보)이 널리 쓰였다', '장이 닷새마다 서고 보부상이 장과 장을 이었다', '<small>교과서 밖 이야기</small> — 정조 임금 때 수원에 화성을 쌓으며 일꾼에게 일한 만큼 품삯을 주었다고 한다. 1대의 부역에는 품삯이 없었다', '판소리 · 탈놀이 · 한글 소설이 서민들 사이에 퍼졌다 — 탈놀이는 양반을 비꼬고 세상의 잘못을 꼬집어 인기였다', '「농사짓는 사람이 잘살아야 한다」고 말한 학자들이 있었다 — 백성의 삶과 이어진 문제를 풀려는 학문(실학)'];
const N2LINE = ['눈이 넉넉히 왔다. 봄이면 벼 벤 논의 보리가 익는다 · 장마다 값이 다르니 장사할 길도 있다.', '한양에서 큰 성을 쌓는다는 소문이 돈다 — 일꾼에게 품삯을 준단다.', '번 돈을 어디에 쓸지 봄에 정한다 — 여름엔 장터에 탈놀이패가 온다.', '눈이 적게 왔다. 가물 것 같다 — 보를 쌓아 물을 대자.'];
function rank() { if (S.nobi || S.fled || S.san || SLV()) return 0; const m = mine().filter((p) => p.kind === 'paddy').length, o = owned().filter((p) => p.kind === 'paddy').length; if (S.debt >= 150 || (o === 0 && S.debt >= 60)) return 0; if ((o >= 4 || (m >= 6 && o >= 2)) && S.debt === 0) return 3; if (o >= 2 && S.debt < 60) return 2; if (m >= 1) return 1; return 0; }
/* ───── HUD ───── */
function hud() { const m = mine().filter((p) => p.kind === 'paddy').length, o = owned().filter((p) => p.kind === 'paddy').length; S.stats.maxFarm = Math.max(S.stats.maxFarm || 0, m);
  $('hRice').textContent = `🌾 곳간 ${S.rice}섬${S.tob ? ` · 담배 ${S.tob}` : ''}`; $('hCoin').textContent = `🪙 ${S.coin}냥${S.debt ? ` (빚 ${S.debt})` : ''}`; $('hLand').textContent = `🚩 논 ${m}배미(내 것 ${o})${S.yangban ? ' · 양반' : ''}`; hud6();
  const c = S.carry; $('hCarry').textContent = (S.slow > 0 ? '🩹 곤장 맞음 · ' : '') + (!c ? '빈손' : c.k === 'seed' ? '볍씨 자루' : c.k === 'mo' ? '모 다발' : c.k === 'tob' ? '담배 모종' : c.k === 'rice' ? `${c.n ? `쌀 ${c.n}섬` : ''}${c.tob ? ` 담배 ${c.tob}단` : ''} 지고 있음` : c.k === 'tobl' ? `담배 ${c.n}단` : c.k === 'cloth' ? `베 ${c.n}필` : c.k === 'stone' ? '돌' : c.k === 'bseed' ? '보리 씨 자루' : c.k === 'gochu' ? `🌶 고추 ${c.n}짐` : '');
  $('night').firstChild.textContent = `${GEN().short} · ${S.gen || 1}대 · ${S.year}번째 해 · ${SEASONS[S.season]} `; $('hHouse').textContent = `🧵 베 ${S.cloth || 0} · 🤝 인심 ${S.favor} · 📖 글 ${letters()}`; $('night').querySelector('i').style.width = clamp(1 - S.st / SLEN[S.season], 0, 1) * 100 + '%';
  drawTodo();
  { const el = $('jang'), on = GL() && S.mode === 'play'; if (on) { const f5 = clamp(S.st / SLEN[S.season], 0, 0.999) * 5, h = jangHtml(Math.floor(f5), f5 % 1); if (el._h !== h) { el.innerHTML = h; el._h = h; } } if (el.style.display !== (on ? 'block' : 'none')) el.style.display = on ? 'block' : 'none'; }   /* 2대: 장날 표(장은 닷새마다) */
  $('nb').innerHTML = Object.values(NB).map((n) => `<span style="border-left:4px solid #${n.col.toString(16)}">${n.name} ${n.gone ? (S.servant === n.name ? '머슴' : (S.nobiNB || []).includes(n.name) ? '노비' : '떠남') : '논' + plots.filter((p) => p.farmer === n.k && p.kind === 'paddy').length + (n.trouble ? ' ⚠' : '')}</span>`).join(''); }

/* ───── 할 일(준호 11-19 「처음 몇 개 하고 나면 다음에 뭘 해야 할지 안 뜬다 · 미션을 더 다양하게」)
   다섯 해 내내, 철마다 「꼭 할 일」과 「골라서 할 일」이 목록으로 뜨고, 지금 할 일 하나에 빛기둥·화살표가 선다. 해마다 「올해의 목표」가 하나 있다. ───── */
const paddies = () => mine().filter((p) => p.kind === 'paddy'), myField = () => mine().find((p) => p.kind === 'field');
const YEAR_GOAL = [
  { t: '첫 농사 — 세금을 다 내고, 겨울에 못자리를 만든다', ok: () => S.taxOnTime && S.nursery },
  { t: '모내기로 논 세 배미 넘게 짓는다', ok: () => paddies().length >= 3 && S.stats.mo > 0 },
  { t: '가뭄을 넘긴다 — 보를 다 쌓고, 빚 없이', ok: () => S.bo >= 6 && S.debt === 0 },
  { t: '살림 넓히기 — 소를 들이거나 논을 산다', ok: () => S.ox || owned().filter((p) => p.kind === 'paddy').length >= 3 },
  { t: '부농까지 — 우리 논 네 배미(또는 짓는 논 여섯 · 우리 논 둘), 빚 없이', ok: () => rank() >= 3 }];
const bestFree = () => plots.filter((p) => p.owner === 'lord' && !p.farmer && p.kind === 'paddy').sort((a, b) => (b.wet - a.wet) || (a.cx - b.cx))[0];
const bestMarket = () => (SL1() ? TOWN : GL() ? (isJang('port') ? PMKT : isJang('next') && SLEN[S.season] - S.st > 26 ? NEXT : TOWN) : shipIn() ? PORT : S.year >= 2 && S.season === 2 && SLEN[2] - S.st > 62 ? NEXT : TOWN);   /* 2대: 오늘 장이 선 곳(없으면 가까운 읍내 가게) */
const YEAR_GOAL2 = [
  { t: '포구가 열렸다 — 쌀을 팔아(장이든 배든) 세금을 제때 내고, 벼 벤 논에 보리를 심는다', ok: () => S.taxOnTime && S.boriSownY > 0 },
  { t: '장사 — 장날을 맞춰 사고팔아 밑천을 늘리거나 농사에 힘쓰고, 빚 없이 한 해를 넘긴다', ok: () => S.debt === 0 && (S.tradeGain > 0 || S.c2 === 'farm') },
  { t: '화성을 쌓는다는 소식 — 한 철 품삯을 벌거나(나 · 식구) 논을 지키고, 세금을 제때 낸다', ok: () => S.taxOnTime && (S.hwaPay > 0 || S.c3 === 'no') },
  { t: '구경과 글 — 선비에게 한 가지를 배우고, 장터에서 탈놀이와 전기수를 본다', ok: () => !!S.learn && S.sawTal > 0 && S.sawJeon > 0 },
  { t: '흉년 — 문을 두드리는 이웃을 어떻게 맞을지 정하고, 빚 없이 집을 물려준다', ok: () => S.debt === 0 && (S.knocks || []).every((q) => q.st === 'given' || q.st === 'left') }];
const YG = (y = S.year) => (S.san ? SAN_GOAL : G3() ? YEAR_GOAL3 : G2() ? YEAR_GOAL2 : SL1() ? YEAR_GOAL_N : YB1() ? YEAR_GOAL_Y : YEAR_GOAL)[y - 1] || YEAR_GOAL[0];
const shipPlan = () => G2() && S.c1 === 'ship', shipNow = () => (S.ships || []).filter((b) => b.y === S.year).reduce((a, b) => a + b.n, 0);
const bPlot = () => paddies().find((p) => p.cut && !p.barley && !p.dead);   /* 보리를 심을 수 있는 논(벼를 벤 우리 논) */
function barleyAt() { const c = S.carry; if (!(c && c.k === 'bseed')) return BSEED; const h = plots.find(inPlot), p = h && h.farmer === 'me' && h.kind === 'paddy' && h.cut && !h.barley && !h.dead ? h : bPlot(); if (!p) return null;
  const k = Math.max(0, p.bRow ? p.bRow.findIndex((v) => v < ROWLEN) : 0), x = p.x0 + (k + 0.5) * p.w / 4, zA = p.z0 + 2.4, zB = p.z0 + p.d - 2.4, inStrip = inPlot(p) && Math.abs(S.px - x) < p.w / 8;
  return inStrip ? [x, (S.rowDir || 1) > 0 ? zB : zA] : [x, Math.abs(S.pz - zA) < Math.abs(S.pz - zB) ? zA : zB]; }
const jangToday = () => { const w = Object.keys(JANG).find((k) => JANG[k] === jday()); return w ? `오늘 ${JANG_NAME[w]} 장날` : '오늘은 장 없는 날'; };
const selling = () => S.carry && S.carry.k === 'rice', canLoad = () => S.rice > FOOD || S.tob > 0;
function tasks() { if (FL) return fleeTasks(); if (S.san) return sanTasks(); if (G3() && S.night) return nightTasks(); const sn = S.season, c = S.carry, P = paddies(), L = [], add = (o) => L.push(o), fld = myField();
  const firstP = (f) => { const p = P.find(f); return p ? [p.cx, p.cz] : null; };
  if (sn === 0) { const mo = S.nursery, want = mo ? 'mo' : 'seed', sown = P.filter((p) => p.sow !== 'none').length;
    if (G2() && S.year === 4) add({ id: 'seonbi', req: true, t: '고을에 온 선비 만나기 — 정자나무 아래', how: '마을 어귀 정자나무 곁 보라 고리 — 선비가 「자네는 농사를 어떻게 짓나?」 묻는다 · 대답에 따라 한 가지를 배운다', done: () => !!S.learn, at: () => SEONBI_P, tag: '🧑‍🏫 선비' });
    if (GL() && (P.some((p) => p.barley === 'ripe') || S.boriPl)) add({ id: 'reap', req: true, t: '보리 베기 — 지난가을 벼 벤 논에 심은 보리', n: [S.boriPl || 0, (S.boriPl || 0) + P.filter((p) => p.barley === 'ripe').length], how: '누렇게 익은 보리 논 <b>안에</b> 가만히 서기 · 보릿고개를 넘길 양식이 된다 · 보리를 베어야 그 논에 모를 낸다', done: () => !P.some((p) => p.barley === 'ripe'), at: () => firstP((p) => p.barley === 'ripe'), tag: '🌾 보리 베기' });
    if (OPEN() >= 2) add({ id: 'rent', req: S.gen === 1 && S.year === 2, t: '양반댁 논 한 배미 빌리기', how: '팻말 앞 고리 둘 가운데 하나에 서기 — <b>반씩</b> 나누기 / 해마다 <b>3섬</b> 내기' + (S.bo >= 6 ? '' : ' · 개울가 논은 보가 서면 가뭄에 버틴다'), done: () => S.rentY > 0 || !bestFree(), at: () => { const p = bestFree(); return p ? [p.cx - 3.4, p.z0 + p.d + 3.4] : null; }, tag: '📜 빌리기' });
    add({ id: 'sow', req: true, t: mo ? '모를 지고 가 옮겨 심기' : '볍씨를 지고 가 뿌리기', n: [sown, P.length], how: mo ? '못자리(초록 고리)에서 모 다발 → 깃발 노란 논 <b>안에</b> 가만히 서기' : '집 앞 볍씨 자루 → 깃발 노란 논 <b>안에</b> 가만히 서기', done: () => P.every((p) => p.sow !== 'none'), at: () => (c && c.k === want ? firstP((p) => p.sow === 'none' && p.barley !== 'ripe') : mo ? NURS : SEED), tag: () => (c && c.k === want ? '🌱 논 안에 가만히' : mo ? '🌱 모 다발' : '볍씨 자루') });
    if (OPEN() >= 2 && fld) add({ id: 'tob', t: '밭에 담배 심기 — 팔려고 짓는 것', how: '집 남쪽 담배 모종 → 밭 안에 가만히 서기. 가을에 고개 너머 장이 값이 좋다', done: () => fld.sow === 'tob', at: () => (c && c.k === 'tob' ? [fld.cx, fld.cz] : TOBS), tag: () => (c && c.k === 'tob' ? '밭 안에 가만히' : '담배 모종') }); }
  if (sn === 1) { const G = mine().filter((p) => p.sow !== 'none'), J = G.filter((p) => p.sow === 'jik'), half = S.st > SLEN[1] * 0.5;
    if (S.duty) add({ id: 'duty', req: true, t: '부역 — 관아가 부른 길 닦기', n: S.duty.done ? null : [Math.ceil(S.duty.left), 40], how: `마을 앞 큰길(장승 곁) 붉은 고리에 가만히 서기 · <b>${Math.ceil(S.duty.left)}초</b> 안에 못 가면 곤장을 맞고 벌금을 문다 · 품삯은 없고, 양반은 안 나간다`, gone: () => S.duty.miss, done: () => S.duty.done && !S.duty.miss, at: () => DUTY, tag: '⚠ 부역' });
    const hwaMe = G2() && S.year === 3 && S.c3 === 'go';   /* 셋째 해 여름에 내가 화성에 가면 김매기는 식구 몫 */
    add({ id: 'wd1', req: !hwaMe, t: hwaMe ? '김매기 — 식구에게 맡겼다' : '김매기', n: [G.filter((p) => p.weed >= 1).length, G.length], how: '벼가 자라는 우리 논 <b>안에</b> 가만히 서기', done: () => G.every((p) => p.weed >= 1), at: () => { const p = G.find((p) => p.weed < 1); return p ? [p.cx, p.cz] : null; }, tag: '🌿 김매기' });
    if (J.length) add({ id: 'wd2', req: !hwaMe, t: '한여름 두 번째 김매기 (씨 뿌린 논)', n: [J.filter((p) => p.weed >= 2).length, J.length], how: half ? '씨를 뿌린 논은 한 번 더 — 모내기를 하면 이 일이 없다' : '한여름이 되면 한 번 더 매야 한다 — 그때까지 다른 일을', done: () => J.every((p) => p.weed >= 2), at: () => (half ? firstP((p) => p.sow === 'jik' && p.weed === 1) : null), wait: !half, tag: '🌿 한 번 더' });
    if (S.bo < 6 || S.boY) add({ id: 'bo', req: G3() ? S.drought : G2() ? S.year <= 2 || S.drought : S.year <= 3, t: '개울에 보 쌓기 — 가뭄 대비', n: [Math.min(6, S.bo), 6], how: '북쪽 개울 파란 고리에 가만히 서기 · 다 쌓으면 개울가 논 여덟 배미에 물이 든다', done: () => S.bo >= 6, at: () => [BO[0], BO[1] + 4], tag: '💧 보 쌓기' });
    add({ id: 'lab', t: '양반댁에 품 팔기', n: [S.labor, 3], how: '양반댁 앞 흰 고리에 가만히 서기 — 한 번에 5냥', done: () => S.labor >= 3, at: () => [LORD[0] - 8, LORD[1] + 6], tag: '품 팔기 5냥' });
    if (G2() && S.year === 2) { const g = c && c.k === 'gochu';   /* 2대 둘째 해 「장사」 — 고른 길마다 할 일 */
      if (S.c2 === 'self') { add({ id: 'tbuy', req: true, t: `포구 큰 장에서 고추 사기 (한 짐 ${goodsPrice(true)}냥${isJang('port') ? ' · 오늘 장날' : ` · 장날 ${JANG_DAYS.port}엔 ${GOODS.buy}냥`})`, how: '강가 포구 큰 장 노란 고리 — 엽전만큼 짐을 진다(소가 있으면 더) · 장날(셋째 날)에 사면 싸다', why: `엽전 ${GOODS.buy}냥은 있어야`, can: () => g || S.coin >= goodsPrice(true), done: () => S.tradeBuy > 0, at: () => PMKT, tag: '🌶 고추 사기' });
        if (S.tradeBuy) { add({ id: 'tpass', req: true, t: '고개 넘기 — 고추를 지고 고개 너머로', how: '고개 앞 보부상 무리(주황 고리)에서 같이 넘을지, 날이 밝기를 기다릴지 고른다 · 비가 오면 고갯길이 미끄럽다', done: () => S.crossed > 0 || S.tradeSold > 0, at: () => (g ? (S.passedY ? NEXT : PASSG) : null), tag: () => (S.passedY ? '고개 너머로' : '⛰ 고개 앞') });
          add({ id: 'tsell', req: true, t: `고개 너머 장에 고추 팔기 (한 짐 ${goodsPrice(false)}냥${isJang('next') ? ' · 오늘 장날' : ` · 장날 ${JANG_DAYS.next}엔 ${GOODS.sell + eye()}냥`})`, how: '고개 너머 장 고리 — 싸게 산 것을 비싼 장에 판다', done: () => S.tradeSold > 0, at: () => (g ? NEXT : null), tag: '🌶 여기서 팔기' }); } }
      if (S.c2 === 'pedd') add({ id: 'ttrust', req: true, t: `보부상에게 밑천 ${Math.min(TRUST.amt, S.coin)}냥 맡기기`, how: '마을 어귀(장승 곁) 보부상 앞 고리에 가만히 서기 — 가을에 불려서 돌려준다(보부상 몫은 뗀다)', why: '엽전 10냥은 있어야', can: () => S.coin >= 10, done: () => S.trusted > 0, at: () => PEDD, tag: '🧳 밑천 맡기기' });
      if (S.c2 === 'farm') add({ id: 'tfarm', t: '농사만 — 우리 논 김을 빠짐없이 매 두기', how: '장사 대신 논을 돌본다 — 가을에 논마다 쌀 +1섬', done: () => mine().filter((p) => p.sow !== 'none').every((p) => p.weed >= 1), at: () => { const p = mine().find((p) => p.sow !== 'none' && p.weed < 1); return p ? [p.cx, p.cz] : null; }, tag: '🌿 김매기' }); }
    if (hwaMe) { add({ id: 'hreg', req: true, t: '화성 쌓는 터 역소에 이름 올리기', how: '들 남쪽 강가, 노란 깃발 차일 아래 역소(노란 고리) — 일한 만큼 날마다 품삯을 셈해 준다', done: () => S.hwaReg > 0, at: () => PAYT, tag: '📝 역소' });
      add({ id: 'hlift', req: true, t: `거중기로 돌 올리기 (하루 품삯 ${HWA.lift}냥)`, n: [S.hwaLift, HWA.liftN], how: '틀 옆 바퀴(주황 고리)에 가만히 서서 돌린다 · 바퀴가 「영차」 할 때 스페이스(또는 「영차!」 단추) — 박자를 맞추면 빨리 오르고 품삯도 더', why: '먼저 역소에 이름을', can: () => S.hwaReg > 0, done: () => S.hwaLift >= HWA.liftN, at: () => LIFT, tag: '🏗 바퀴 돌리기' });
      add({ id: 'hdress', req: true, t: `돌 다듬기 (한 개에 ${HWA.dress}냥 · 솜씨가 는다)`, n: [Math.min(S.hwaDress, HWA.dressN), HWA.dressN], how: '석수 곁 돌 받침(흰 고리)에 가만히 앉아 정으로 쫀다 · 셋을 다듬으면 돌 다듬는 솜씨가 붙는다', why: '먼저 역소에 이름을', can: () => S.hwaReg > 0, done: () => S.hwaDress >= HWA.dressN, at: () => DRESS, tag: '🪨 돌 다듬기' });
      if (S.hwaDress >= HWA.dressN && S.hwaDress < HWA.dressMax) add({ id: 'hmore', t: `돌 더 다듬기 (${HWA.dress}냥씩 · ${S.hwaDress}/${HWA.dressMax})`, how: '여름이 가기 전까지 — 일한 만큼 품삯', done: () => S.hwaDress >= HWA.dressMax, at: () => DRESS, tag: '🪨 더 다듬기' }); }
    if (G2() && S.year === 3 && S.c3 === 'fam') add({ id: 'hvisit', t: `화성 쌓는 터에 간 ${S.hwaFam || '식구'} 보러 가기`, how: '들 남쪽 강가 — 성벽이 올라가고, 바퀴 달린 틀로 돌을 들어 올린다', done: () => S.hwaSeen > 0, at: () => [150, 192], tag: '🏯 화성 쌓는 터' });
    if (G2() && S.year === 3 && S.c3 === 'no') add({ id: 'tfarm3', t: '농사만 — 우리 논 김을 빠짐없이 매 두기', how: '화성 대신 논을 돌본다 — 가을에 논마다 쌀 +1섬', done: () => mine().filter((p) => p.sow !== 'none').every((p) => p.weed >= 1), at: () => { const p = mine().find((p) => p.sow !== 'none' && p.weed < 1); return p ? [p.cx, p.cz] : null; }, tag: '🌿 김매기' });
    if (G2() && S.year === 4) { add({ id: 'tal', req: true, t: '장터 탈놀이 구경 — 박자 맞춰 어깨춤', how: '읍내 장터 남쪽 놀이판(주황 고리)에 가만히 서기 · 북이 「덩」 할 때 스페이스(또는 「얼쑤!」 단추) — 박자를 맞추면 놀이판이 신이 난다', done: () => S.sawTal > 0, at: () => TALP, tag: '🎭 탈놀이' });
      add({ id: 'jeon', req: true, t: '전기수가 읽어 주는 한글 소설 듣기', how: '놀이판 서쪽 멍석(노란 고리)에 가만히 앉아 듣기 · 글을 몰라도 이야기를 즐긴다', done: () => S.sawJeon > 0, at: () => JEONP, tag: '📖 전기수' }); }
    if (OPEN() >= 2 && !GL()) add({ id: 'cloth', t: '베 장사 — 읍내에서 사서 고개 너머에 팔기', how: '읍내 6냥 → 고개 너머 11냥. 엽전이 있어야 살 수 있다', why: '엽전 6냥이 있어야', can: () => (c && c.k === 'cloth') || S.coin >= 6, done: () => S.clothY > 0, at: () => (c && c.k === 'cloth' ? NEXT : CLOTH), tag: () => (c && c.k === 'cloth' ? '🧵 여기서 팔기' : '🧵 베 사기') }); }
  if (sn === 2) { const G = mine().filter((p) => p.sow !== 'none'), firstG = () => { const p = G.find((p) => p.ripe && !p.cut); return p ? [p.cx, p.cz] : null; };
    const pr = GL() ? `읍내 ${price('town')}냥 · 포구 큰 장 ${price('port')}냥 · 고개 너머 ${price('next')}냥 — ${jangToday()}${shipPlan() ? ` · 배 ${price('ship')}냥(나중에)` : ''}` : `읍내 ${price('town')}냥${S.year >= 2 ? ` · 고개 너머 ${price('next')}냥` : ''}${shipIn() ? ` · 포구 ${price('port')}냥(배가 곧 떠난다)` : ''}${peddler.visible ? ` · 보부상 ${price('pedd')}냥(가깝다)` : ''}`;
    add({ id: 'cut', req: true, t: '거두기', n: [G.filter((p) => p.cut).length, G.length], how: '누렇게 익은 우리 논·밭 <b>안에</b> 가만히 서기', done: () => G.every((p) => p.cut), at: firstG, tag: '🌾 거두기' });
    const shipT = shipPlan() ? { id: 'ship', req: S.year <= 2, t: `쌀을 배에 실어 한양으로 (한 섬 ${price('ship')}냥 · 돈은 배가 돌아와야)`, how: '곳간에서 지고 강가 포구 큰 상인(보라 고리)에게 — 셈은 겨울에(배가 늦으면 다음 봄)', done: () => shipNow() > 0, can: () => selling() || canLoad(), at: () => (selling() && S.carry.n ? MERCH : canLoad() ? GRAN : null), tag: () => (selling() ? '⛵ 배에 싣기' : '🌾 쌀 지기') } : null;
    if (shipT && (S.taxPaid || S.coin >= S.taxDue)) add(shipT);   /* 세금 낼 엽전이 있으면 배부터, 모자라면 읍내에서 먼저 판다 */
    add({ id: 'sell', req: true, t: '쌀을 지고 장에 가서 팔기', how: `곳간 고리에서 지고 장으로 — ${pr}`, done: () => S.tripY > 0 || (!canLoad() && !selling() && S.taxPaid), at: () => (selling() ? bestMarket() : canLoad() || S.rice > 0 ? GRAN : null), tag: () => (selling() ? '🪙 여기서 팔기' : '🌾 쌀 지기') });
    add({ id: 'tax', req: true, t: S.taxPaid && S.taxDue === 0 ? '군포는 집에서 짠 베로 다 냈다' : S.aj && !S.taxPaid ? `아전이 닿기 전에 세금 ${S.taxDue}냥 내기!` : `아전이 오기 전에 세금 ${S.taxDue}냥 내기`, n: S.coin < S.taxDue && !S.taxPaid ? [S.coin, S.taxDue] : null, how: (S.coin >= S.taxDue ? '읍내 북쪽 관아의 궤 앞 붉은 고리에 가만히 서기' : `엽전이 모자란다 — 쌀을 더 팔아 오자 (${pr})`) + (S.yangban ? '' : ` · 올해 군포는 ${GUNPO_WHY_OF(S.year)}`), done: () => S.taxPaid, at: () => (S.coin >= S.taxDue ? [GWE[0], GWE[1] + 2.4] : selling() ? bestMarket() : S.rice > 0 ? GRAN : null), tag: () => (S.coin >= S.taxDue ? '🥁 세금 내기' : selling() ? '🪙 여기서 팔기' : '🌾 쌀 지기') });
    if (shipT && !(S.taxPaid || S.coin >= S.taxDue)) add(shipT);
    if (GL()) add({ id: 'barley', req: true, t: '벼 벤 논에 보리 심기 — 한 해에 두 번 거두기', n: [P.filter((p) => p.barley).length, P.filter((p) => !p.dead).length], how: '집 앞 보리 씨 자루(누런 고리) → 벼를 벤 우리 논에서 <b>고랑을 따라 걸으며</b> 뿌린다(한 논에 네 고랑) · 봄에 보리를 거둔다', why: '먼저 벼를 베어야', can: () => !!bPlot(), done: () => P.length > 0 && P.every((p) => p.barley || p.dead), at: barleyAt, tag: () => (c && c.k === 'bseed' ? '🌾 고랑 따라 걷기' : '보리 씨 자루') });
    if (S.debt > 0 || S.debtY === S.year) add({ id: 'debt', req: true, t: '빚 갚기 — 해를 넘기면 불어난다', n: [0, S.debt], how: '세금을 낸 뒤 관아 궤 앞 고리에 가만히 서기 · 못 갚으면 논이 넘어가고, 논도 없으면 몸을 팔게 된다', can: () => S.taxPaid && S.coin > 0, done: () => S.debt === 0, at: () => [GWE[0], GWE[1] + 2.4], tag: '빚 갚기' });
    add({ id: 'more', t: '남는 쌀 더 팔아 겨울 밑천 만들기', how: `먹을 ${FOOD}섬은 곳간에 남는다 — ${pr}. 겨울에 소·논·임명장을 살 수 있다`, can: () => selling() || canLoad(), done: () => S.taxPaid && !canLoad() && !selling(), at: () => (selling() ? bestMarket() : GRAN), tag: () => (selling() ? '🪙 여기서 팔기' : '🌾 쌀 지기') });
    if (OPEN() >= 2) add({ id: 'next', soft: true, t: `고개 너머 장에 팔아 보기 (${price('next')}냥)`, how: '멀어서 한 번 다녀오면 철이 훌쩍 간다', done: () => S.nextY > 0, at: () => NEXT });
    if (S.gen === 1 && S.year >= 3) add({ id: 'port', soft: true, t: `한양 배가 떠나기 전에 포구에 팔기 (${price('port')}냥)`, how: '가을 한가운데에 배가 떠난다', gone: () => !shipIn() && !S.portY, done: () => S.portY > 0, at: () => PORT });
    if (G.some((p) => p.sow === 'tob') || S.tobY) add({ id: 'tobs', soft: true, t: '담배 팔기 — 쌀과 같이 지고 간다', how: '고개 너머 장이 가장 비싸다', done: () => S.tobY > 0, at: () => GRAN }); }
  if (sn === 3) { if (GL() && bPlot()) add({ id: 'barley', req: true, t: '벼 벤 논에 보리 심기 — 겨울 첫머리까지', n: [P.filter((p) => p.barley).length, P.filter((p) => !p.dead).length], how: '집 앞 보리 씨 자루 → 벼를 벤 우리 논에서 <b>고랑을 따라 걸으며</b> 뿌린다 · 봄에 보리를 거둔다', done: () => !bPlot(), at: barleyAt, tag: () => (c && c.k === 'bseed' ? '🌾 고랑 따라 걷기' : '보리 씨 자루') });
    if (S.knowMo && !GL()) add({ id: 'nurs', req: true, t: '못자리 만들기 — 내년에 모내기', how: '집 남쪽 초록 고리에 가만히 서기. 모를 옮겨 심으면 김매기가 한 번으로 줄고 더 거둔다', done: () => S.nursery, at: () => NURS, tag: '🌱 못자리' });
    if (S.debt > 0 || S.debtY === S.year) add({ id: 'debt', req: true, t: '빚 갚기 — 해를 넘기면 불어난다', n: [0, S.debt], how: '읍내 관아 궤 앞 고리에 가만히 서기 · 못 갚으면 논이 넘어가고, 논도 없으면 몸을 팔게 된다', can: () => S.coin > 0, done: () => S.debt === 0, at: () => [GWE[0], GWE[1] + 2.4], tag: '빚 갚기' });
    if (!S.ox || S.oxY === S.year) add({ id: 'ox', t: `소 사기 ${pOx()}냥`, how: '읍내 소 장수 앞 고리 — 달구지로 한 번에 세 곱절을 싣고, 논일도 빨라진다', why: `엽전 ${pOx()}냥이 있어야`, can: () => S.coin >= pOx(), done: () => S.ox, at: () => OX, tag: '🐂 소' });
    add({ id: 'land', t: `양반댁 논 사기 ${P_LORD}냥`, how: '양반댁 대문 앞 보라 고리 — 빌려 짓던 논부터 내 것이 된다(반을 안 내도 된다)', why: `엽전 ${P_LORD}냥(소가 없으면 소 값까지)이 있어야`, can: () => S.coin >= P_LORD && (S.ox || S.coin >= P_LORD + pOx()), done: () => S.boughtY > 0, at: () => [LORD[0], LORD[1] + 6], tag: '논 사기' });
    if (!S.yangban || S.ybY === S.year) add({ id: 'paper', t: `이름 없는 임명장 사기 ${P_PAPER}냥`, how: '관아 옆 보라 고리 — 양반이 되어 군포를 내지 않는다', why: `우리 논 네 배미와 ${P_PAPER}냥이 있어야`, can: () => S.coin >= P_PAPER && owned().filter((p) => p.kind === 'paddy').length >= 4, done: () => S.yangban, at: () => PAPER, tag: '📜 임명장' });
    const fam5 = G2() && S.year === 5;   /* 다섯째 해 흉년 겨울: 죽 쑤기 · 문 두드리는 이웃 · (팔기로 했으면) 비싼 값에 팔기 */
    if (fam5) { add({ id: 'ration', req: true, t: '죽을 쑤어 겨울 양식 아끼기', how: '집 서쪽 장독대 곁(초록 고리)에 가만히 서기 · 쌀에 나물 · 시래기를 섞어 죽을 쑤면 겨울 양식이 한 섬 준다', done: () => !!S.ration, at: () => RATION, tag: '🍲 죽 쑤기' });
      for (const q of S.knocks || []) { if (q.st === 'home') continue; const n = NB[q.k]; (q.st === 'wait' && S.c5 === 'open' ? (o) => L.unshift(o) : add)({ id: 'give' + q.k, req: S.c5 === 'open', t: `똑똑 — ${n.name}네가 문을 두드린다: 쌀 한 섬 나눠 주기`, how: '사립문 안 초록 고리에 가만히 서기 — 곳간에서 한 섬을 내준다' + (S.c5 === 'open' ? ' · 내가 못 가면 식구가 내준다' : ' · 그냥 두면 돌아간다'), done: () => q.st === 'given', gone: () => q.st === 'left', why: '곳간이 비었다', can: () => S.rice >= 1, at: () => (q.st === 'wait' ? GIVE : null), wait: q.st === 'come', soft: S.c5 !== 'open', tag: `🍚 ${n.name}네` }); }
      if (knPend()) add({ id: 'kwait', req: S.c5 === 'open', t: '이웃이 문을 두드릴지 모른다 — 사립문 곁에서 기다리기', how: '흉년 겨울 — 이웃이 한 집씩 찾아온다 · 사립문 안 초록 고리 곁에 있으면 바로 맞을 수 있다' + (S.c5 === 'open' ? '' : ' · 쌀을 내줄지는 그때 정해도 된다(고리에 서면 내준다)'), done: () => !knPend(), at: () => [GIVE[0] - 1.8, GIVE[1] + 1.4], tag: '🚪 이웃 기다리기' });
      if (S.c5 === 'sell') add({ id: 'fsell', req: true, t: `쌀값이 오른 읍내 장에 남는 쌀 팔기 (한 섬 ${price('town')}냥)`, how: `곳간에서 지고 읍내로 — 흉년이라 값이 비싸다 · 먹을 ${FOOD}섬은 남긴다`, can: () => selling() || canLoad(), done: () => !canLoad() && !selling(), at: () => (selling() ? TOWN : GRAN), tag: () => (selling() ? '🪙 여기서 팔기' : '🌾 쌀 지기') }); }
    if (!(fam5 && S.c5 === 'sell')) add({ id: 'wsell', t: '남는 쌀 팔아 엽전 만들기', how: `곳간에서 지고 읍내로(${price('town')}냥) — 겨울에도 장은 선다`, can: () => selling() || canLoad(), done: () => !canLoad() && !selling(), at: () => (selling() ? TOWN : GRAN), tag: () => (selling() ? '🪙 여기서 팔기' : '🌾 쌀 지기') });
    for (const k in NB) { const n = NB[k]; if (fam5 || n.gone || !(n.trouble || n['t' + S.year])) continue; n['t' + S.year] = 1; const has = plots.some((p) => p.owner === k);
      add({ id: 'nb' + k, soft: true, t: `❗ ${n.name}네가 어렵다 — ${has ? '논을 살까, ' : ''}쌀을 꾸어 줄까`, how: `${has ? `보라 고리: 논 사기 ${P_NB}냥 · ` : ''}초록 고리: 쌀 ${HELP}섬 꾸어 주기`, done: () => !n.trouble, at: () => [n.home[0], n.home[1] + 3] }); } }
  if (G2() && c && c.k === 'gochu' && sn >= 2) L.unshift({ id: 'gochuL', req: true, t: `지고 있는 고추 ${c.n}짐 팔기`, how: '고개 너머 장 고리 — 팔아야 곳간 쌀을 질 수 있다', done: () => !(S.carry && S.carry.k === 'gochu'), at: () => (S.passedY ? NEXT : PASSG), tag: '🌶 고추 팔기' });
  if (G2() && S.year === 1 && sn <= 1) add({ id: 'g2port', t: '포구 큰 장 구경 — 큰 상인 만나기', how: '읍내에서 남쪽 길 끝 강가 — 배가 들어오고, 장은 3·8일에 선다 · 가을에 쌀을 어디에 팔지 미리 알아 두자', done: () => S.seenPort > 0, at: () => MERCH, tag: '⛵ 포구 큰 장' });
  if (sn >= 2 && c && c.k === 'cloth') L.unshift({ id: 'clothL', req: true, t: `지고 있는 베 ${c.n}필 팔기`, how: '고개 너머 장 고리에 서면 11냥씩 — 팔아야 곳간 쌀을 질 수 있다', done: () => !(S.carry && S.carry.k === 'cloth'), at: () => NEXT, tag: '🧵 베 팔기 11냥' });
  if (GL() && S.shop && S.shopTill >= 6) add({ id: 'shopc', t: `포구 우리 가게 돈 거두기 (${S.shopTill}냥)`, how: '강가 포구 큰 장의 노란 깃발 가게 앞 고리 — 안 거둬도 해 끝에 식구가 가져온다', done: () => S.shopTill < 6, at: () => SHOPP, tag: '🏪 우리 가게' });
  if (sn === 0 && S.year === 1 && S.gen === 1) add({ id: 'tour', t: '읍내 장터까지 가 보기 — 고을 구경', how: '동쪽 큰길 끝. 가을에 쌀을 지고 올 길이다 · V 를 누르면 온 고을이 보인다', done: () => S.seenTown > 0, at: () => TOWN, tag: '읍내 장터' });
  if (G3()) tasks3(L, add, sn);
  tasks6(L, sn);
  return L; }
let TL = [], curTask = null; const DOOR_TASK = { id: 'door', t: '집에 들어가 철 넘기기', how: '할 일을 다 했으면 집 문 앞 흰 고리에 가만히 서기 — 기다려도 철은 넘어간다', at: () => (S.san ? SAN_DOOR : DOOR), tag: '철 넘기기', done: () => false };
const doneSeen = {}; let popT2 = 0;
function refreshTasks() { TL = tasks(); for (const t of TL) { t.ok = t.done(); t.lost = !t.ok && t.gone && t.gone(); const key = S.year + '|' + S.season + '|' + t.id; if (t.ok && doneSeen[key] === false) { const pop = document.getElementById('mpop') || document.querySelector('.mpop'); if (pop) { pop.innerHTML = `✅ 해냈다!<small>${t.t}</small>`; pop.classList.add('on'); popT2 = 1.8; } tone(660, 660, 0.12, 'triangle', 0.12); tone(880, 880, 0.12, 'triangle', 0.12, 0.11); tone(1320, 1320, 0.22, 'triangle', 0.1, 0.22); } doneSeen[key] = t.ok; }
  const live = (t) => !t.ok && !t.lost && !t.wait && !t.soft && (!t.can || t.can()) && t.at();
  if (S.debt > 0) S.debtY = S.year;
  curTask = TL.find((t) => t.req && live(t)) || TL.find((t) => !t.req && live(t)) || DOOR_TASK; }   /* 「지금 할 일」이 비는 때가 없게(철 첫 8초에도 문 앞을 가리킨다) */
function drawTodo() { const el = $('todo'), g = YG(), req = TL.filter((t) => t.req), opt = TL.filter((t) => !t.req);
  const line = (t) => { const off = !t.ok && !t.lost && t.can && !t.can(); return `<div class="${t.ok ? 'on' : t === curTask ? 'now' : t.lost ? 'on' : off ? 'off' : ''}">${t.ok ? '✅' : t === curTask ? '▶' : t.lost ? '✖' : t.req ? '⬜' : '◻'} ${t.t}${t.n && !t.ok ? ` ${t.n[0]}/${t.n[1]}` : ''}${off && t.why ? `<small> — ${t.why}</small>` : ''}</div>`; };   /* 못 하는 일은 숨기지 않고 회색 + 까닭 한 줄 */
  const html = `<div class="main">⭐ 올해의 목표 — ${g.t}</div>` + req.map(line).join('') + (opt.length ? `<div class="sub">골라서 할 일</div>` + opt.map(line).join('') : '');
  if (el._h !== html) { el.innerHTML = html; el._h = html; } }

/* ───── 가만히 서서 하는 일: 지금 자리에서 할 수 있는 일 하나 ───── */
const near = (a, r = 2.2) => dist(S.px, S.pz, a[0], a[1]) < r, inPlot = (p) => S.px > p.x0 + 1 && S.px < p.x0 + p.w - 1 && S.pz > p.z0 + 1 && S.pz < p.z0 + p.d - 1;
/* 지금 하는 일 → 몸짓(beasts.js workPose) */
const jobKind = (k) => (!k ? null : /^(pm|pt|pb)/.test(k) ? 'plant' : /^pj/.test(k) ? 'sow' : /^wd/.test(k) ? 'weed' : /^cut/.test(k) ? 'cut' : /^(bo|duty|lab|nurs)/.test(k) ? 'dig' : jobKind6(k));
function job() { const sn = S.season, c = S.carry, D = duro();
  const here = plots.find(inPlot);
  if (G3() && S.night) return nightJob();   /* 3대 넷째 · 다섯째 해 밤: 밤 일만 */
  if (S.san) return sanJob(sn, D); { const g3j = G3() ? job3(sn) : null; if (g3j) return g3j; } { const j6 = job6(sn, here); if (j6) return j6; }   /* 3대: 군포 몫 받기 · 군포 내는 줄 */
  if (sn === 0 && GL() && here && here.farmer === 'me' && here.barley === 'ripe') return { key: 'br' + here.id, need: 2.2 * D, label: '보리 베기', fn: () => reapBarley(here) };   /* 2대: 보리를 먼저 베고 모를 낸다 */
  if (sn === 0 && G2() && S.year === 4 && !S.learn && near(SEONBI_P, 2.2)) return { key: 'seonbi', need: 1.2, label: '선비와 이야기하기', fn: () => openSeonbi() };
  if (sn === 0) {
    if (here && here.farmer === 'me' && here.sow === 'none') { if (here.kind === 'field') { if (c && c.k === 'tob') return { key: 'pt' + here.id, need: 2 * D, label: '담배 심기', fn: () => { here.sow = 'tob'; here.grow = 0.15; SFX.plant(); say('담배를 심었다 — 장에 내다 팔 것', 'tob1', 2.4); } }; if (c && c.k === 'seed') return { key: 'pb' + here.id, need: 2 * D, label: '콩 심기', fn: () => { here.sow = 'bean'; here.grow = 0.15; SFX.plant(); } }; return null; }
      if (c && c.k === 'mo') return { key: 'pm' + here.id, need: 3.2 * D, label: '모내기', fn: () => { here.sow = 'mo'; here.grow = 0.3; S.stats.mo++; SFX.plant(); ring(here.cx, here.cz, 8, 0x7ad65a); say('줄 맞춰 모를 옮겨 심었다 — 여름에 김을 한 번만 매면 된다', 'mo1', 3); } };
      if (c && c.k === 'seed') return { key: 'pj' + here.id, need: 1.5 * D, label: '볍씨 뿌리기', fn: () => { here.sow = 'jik'; here.grow = 0.15; SFX.plant(); ring(here.cx, here.cz, 8, 0xffcf4d); say('볍씨를 뿌렸다 — 여름에 김을 두 번 매야 한다', 'jik1', 3); } }; }
    for (const p of plots) if (p.owner === 'lord' && !p.farmer) { for (const [kind, dx] of [['half', -3.4], ['fixed', 3.4]]) if (dist(S.px, S.pz, p.cx + dx, p.z0 + p.d + 3.4) < 1.8) return { key: 'rent' + p.id + kind, need: 1, label: kind === 'half' ? '반씩 나누기로 빌리기' : `해마다 ${FIXED}섬 내기로 빌리기`, fn: () => { p.farmer = 'me'; p.rent = kind; S.stats.rented++; S.rentY++; SFX.good(); ring(p.cx, p.cz, 10, 0xffcf4d); say(kind === 'half' ? '양반댁 논을 빌렸다 — 거둔 것의 반을 낸다' : `양반댁 논을 빌렸다 — 풍년이든 흉년이든 ${FIXED}섬을 낸다`, null, 3); } }; }
  }
  if (sn === 1) {
    if (G2() && S.year === 3 && S.c3 === 'go') {   /* 화성 쌓는 터: 역소 → 바퀴 돌려 돌 올리기(박자) · 돌 다듬기 */
      if (!S.hwaReg && near(PAYT, 2.2)) return { key: 'hreg', need: 1.4, label: '역소에 이름 올리기', fn: () => { S.hwaReg = 1; SFX.good(); talk(hwaFolk.official, '이름을 적었소. 일한 만큼 날마다 품삯을 셈해 주오.', 4.4); say(`화성 쌓는 터 역소에 이름을 올렸다 — 돌 하나 올리면 ${HWA.lift}냥, 하나 다듬으면 ${HWA.dress}냥`, null, 4); } };
      if (S.hwaReg && S.hwaLift < HWA.liftN && near(LIFT, 2.2)) return { key: 'hlift' + S.hwaLift, need: 7, rhy: 'lift', label: `바퀴 돌려 돌 올리기 ${S.hwaLift + 1}/${HWA.liftN}`, fn: () => liftDone() };
      if (S.hwaReg && S.hwaDress < HWA.dressMax && near(DRESS, 2.2)) return { key: 'hdress' + S.hwaDress, need: 4.2, label: `돌 다듬기 — ${S.hwaDress + 1}개째`, fn: () => dressDone() }; }
    if (G2() && S.year === 4) { if (!S.sawTal && near(TALP, 2.4)) return { key: 'tal', need: 9, rhy: 'dance', label: '탈놀이 구경 — 「덩」 할 때 얼쑤!', fn: () => talDone() }; if (!S.sawJeon && near(JEONP, 2.2)) return { key: 'jeon', need: 6.5, label: '전기수의 이야기 듣기', fn: () => jeonDone() }; }
    if (here && here.farmer === 'me' && here.sow !== 'none') { const max = here.sow === 'jik' ? 2 : 1, open = here.sow === 'jik' ? (S.st > SLEN[1] * 0.5 ? 2 : 1) : 1; if (here.weed < Math.min(max, open)) return { key: 'wd' + here.id + here.weed, need: (here.sow === 'jik' ? 3 : 2) * D, label: here.sow === 'jik' ? `김매기 ${here.weed + 1}/2` : '김매기', fn: () => { here.weed++; SFX.cut(); ring(here.cx, here.cz, 6, 0x7ad65a); if (here.sow === 'jik' && here.weed === 1) say('애벌매기 끝 — 한여름에 한 번 더 매야 한다', 'wd1', 3); } }; }
    if (S.bo < 6 && near([BO[0], BO[1] + 4], 2.4)) return { key: 'bo' + S.bo, need: 2.6, label: `보 쌓기 ${S.bo + 1}/6`, fn: () => { S.bo++; S.boY = 1; boG.children[S.bo - 1].visible = true; SFX.plant(); noise(0.2, 0.3, 200); if (S.bo >= 6) { canal.visible = canalHead.visible = canal2.visible = canal3.visible = boFoam.visible = true; for (const m of mulkko) m.visible = true; S.favor++; SFX.good(); ring(BO[0], BO[1], 16, 0x7ac8ff); for (const k in NB) { const n = NB[k]; if (n.gone) continue; n.hopT = 2.2; n.cool = 30; n.cheer = 26; n.cheerSaid = 0; talk(n.mesh, pick(['물이다! 물이 든다!', '보가 섰다! 고맙소!', '이제 가뭄도 무섭지 않소!']), 3.6); } say('보가 섰다! 개울가 논 여덟 배미는 가뭄에도 물이 든다 — 이웃들이 고마워한다', null, 4.2); for (const p of plots) drawPlot(p); } } };
    if (S.duty && !S.duty.done && near(DUTY, 2.6)) return { key: 'duty', need: 7, label: '부역 — 길 닦기', fn: () => { S.duty.done = true; S.dutyN = (S.dutyN || 0) + 1; SFX.plant(); say('부역을 마쳤다 — 품삯은 없다. 내 논일 할 시간만 줄었다', null, 3.6); } };
    if (G2() && S.c2 === 'pedd' && !S.trusted && S.coin >= 10 && near(PEDD, 2.2)) return { key: 'trust', need: 1.6, label: '보부상에게 밑천 맡기기', fn: () => { const a = Math.min(TRUST.amt, S.coin); S.coin -= a; S.trusted = a; S.trustDue = Math.round(a * TRUST.back / TRUST.amt); SFX.coin(); ring(PEDD[0], PEDD[1], 4, 0xffcf4d); talk(peddler, `${a}냥 받았소. 이 장 저 장 돌며 불려서 가을에 ${S.trustDue}냥 드리리다.`, 4.4); S.log.push(`보부상에게 밑천 ${a}냥을 맡겼다 — 가을에 ${S.trustDue}냥으로 돌려받기로`); say(`보부상에게 ${a}냥을 맡겼다 — 가을에 ${S.trustDue}냥(보부상 몫은 뗀다)`, null, 3.6); } };
    if (S.labor < 3 && near([LORD[0] - 8, LORD[1] + 6])) return { key: 'lab' + S.labor, need: 3, label: '양반댁 품 팔기', fn: () => { S.labor++; S.coin += 5; SFX.coin(); say('하루 품을 팔아 5냥을 받았다', 'lab', 2.4); nun6('양반댁에 품을 팔았다'); } };
  }
  if (sn === 2) { if (here && here.farmer === 'me' && here.ripe && !here.cut) return { key: 'cut' + here.id, need: 2.5 * D, label: '거두기', fn: () => harvest(here) };
    if (S.taxPaid && S.debt > 0 && S.coin > 0 && near([GWE[0], GWE[1] + 2.4], 2.4)) return payDebt();
    if (!S.taxPaid && near([GWE[0], GWE[1] + 2.4], 2.4)) return { key: 'tax', need: 1.2, label: `세금 ${S.taxDue}냥 내기`, fn: () => { if (S.coin >= S.taxDue) { S.coin -= S.taxDue; S.taxPaid = true; S.taxOnTime = true; SFX.coin(); SFX.drum(0.2); ring(GWE[0], GWE[1], 4, 0xffcf4d); say('낼 것을 다 냈다', null, 2.4); } else { SFX.bad(); say(`엽전이 모자란다 (${S.coin}/${S.taxDue}냥) — 쌀을 팔아 오자`, null, 2.6); S.workKey = 'x'; } } }; }
  if (sn === 3) {
    if (G2() && S.year === 5) { if (!S.ration && near(RATION, 2)) return { key: 'ration', need: 3, label: '죽 쑤기 — 겨울 양식 아끼기', fn: () => { S.ration = 1; SFX.good(); ring(RATION[0], RATION[1], 4, 0x7ad65a); S.log.push('흉년 겨울, 쌀에 나물과 시래기를 섞어 죽을 쑤어 아껴 먹었다 — 겨울 양식을 한 섬 아꼈다'); say('쌀에 나물 · 시래기를 섞어 죽을 쑤었다 — 겨울 양식을 한 섬 아낀다', null, 3.6); } };
      const q = (S.knocks || []).find((q) => q.st === 'wait'); if (q && near(GIVE, 2)) return { key: 'give' + q.k, need: 1.6, label: `${NB[q.k].name}네에 쌀 한 섬 내주기`, fn: () => giveRice(q, null) }; }
    if (S.debt > 0 && S.coin > 0 && near([GWE[0], GWE[1] + 2.4], 2.4)) return payDebt();
    if (S.knowMo && !S.nursery && near(NURS)) return { key: 'nurs', need: 2.5, label: '못자리 만들기', fn: () => { S.nursery = true; SFX.good(); ring(NURS[0], NURS[1], 4, 0x7ad65a); say('못자리를 만들었다 — 봄에 모를 지고 나가 옮겨 심는다', null, 3.4); } };
    if (!S.ox && near(OX)) return { key: 'ox', need: 1.2, label: `소 사기 ${pOx()}냥`, fn: () => { if (S.coin >= pOx()) { S.coin -= pOx(); S.ox = true; S.oxY = S.year; if (oxM) oxM.visible = true; if (cartM) cartM.visible = true; SFX.good(); say('소를 샀다! 달구지로 한 번에 18섬을 싣고, 논일도 빨라진다', null, 3.6); } else { SFX.bad(); say(`엽전이 모자란다 (${S.coin}/${pOx()}냥)`, null, 2.2); S.workKey = 'x'; } } };
    if (!S.yangban && near(PAPER)) return { key: 'paper', need: 1.4, label: `이름 없는 임명장 ${P_PAPER}냥`, fn: () => { if (S.coin >= P_PAPER) { S.coin -= P_PAPER; S.yangban = true; S.ybY = S.year; SFX.good(); ring(PAPER[0], PAPER[1], 5, 0xc8a0ff); say('이름 칸이 빈 임명장을 샀다 — 이제 양반이다. 군포를 내지 않는다', null, 4); } else { SFX.bad(); say(`엽전이 모자란다 (${S.coin}/${P_PAPER}냥)`, null, 2.2); S.workKey = 'x'; } } };
    if (near([LORD[0], LORD[1] + 6])) { const p = plots.find((p) => p.owner === 'lord' && p.farmer === 'me' && p.kind === 'paddy') || plots.find((p) => p.owner === 'lord' && !p.farmer && p.kind === 'paddy'); if (p) return { key: 'lbuy' + p.id, need: 1.4, label: `양반댁 논 사기 ${P_LORD}냥`, fn: () => { if (S.coin >= P_LORD) { S.coin -= P_LORD; S.boughtY++; p.owner = 'me'; p.farmer = 'me'; p.rent = null; S.stats.boughtLord = (S.stats.boughtLord || 0) + 1; SFX.good(); ring(p.cx, p.cz, 10, 0xffcf4d); say('논 한 배미가 우리 것이 되었다', null, 3); drawPlot(p); } else { SFX.bad(); say(`엽전이 모자란다 (${S.coin}/${P_LORD}냥)`, null, 2.2); S.workKey = 'x'; } } }; }
    for (const k in NB) { const n = NB[k]; if (n.gone || !n.trouble || (G2() && S.year === 5)) continue;
      if (near([n.sell.x, n.sell.z], 1.8)) { const p = plots.find((p) => p.owner === k); if (p) return { key: 'nbuy' + k, need: 1.4, label: `${n.name}네 논 사기 ${P_NB}냥`, fn: () => { if (S.coin >= P_NB) { S.coin -= P_NB; S.boughtY++; p.owner = 'me'; p.farmer = 'me'; p.rent = null; n.trouble = false; n.coin = 30; n.rel = -1; n.chatT = 4; n.cool = 12; talk(n.mesh, pick(['…잘 지으시오. 대대로 짓던 논이오.', '돈은 받았소만… 속이 쓰리구먼.']), 4); S.favor = Math.max(0, S.favor - 1); S.stats.bought++; SFX.coin(); ring(p.cx, p.cz, 10, 0xffcf4d); say(`${n.name}네 논을 샀다 — ${n.name}은 지을 땅이 한 배미 줄었다`, null, 3.6); drawPlot(p); } else { SFX.bad(); say(`엽전이 모자란다 (${S.coin}/${P_NB}냥)`, null, 2.2); S.workKey = 'x'; } } }; }
      if (near([n.help.x, n.help.z], 1.8)) return { key: 'nhelp' + k, need: 1.4, label: `쌀 ${HELP}섬 꾸어 주기`, fn: () => { if (S.rice >= HELP + FOOD) { S.rice -= HELP; n.coin = 15; n.trouble = false; n.rel = 1; n.chatT = 4; n.bowT = 2.4; n.cool = 12; talk(n.mesh, pick(['이 은혜는 꼭 갚으리다! 여름에 품으로 갚겠소.', '살았소… 자네 논 김은 내가 매 주리다.']), 4); S.favor++; S.stats.helped++; SFX.good(); ring(n.home[0], n.home[1], 5, 0x7ad65a); say(`${n.name}네에 쌀을 꾸어 주었다 — 이웃이 품으로 갚는다(일이 빨라진다)`, null, 3.6); } else { SFX.bad(); say('우리 먹을 것도 빠듯하다', null, 2.2); S.workKey = 'x'; } } }; } }
  if (GL() && S.shop && S.shopTill > 0 && near(SHOPP, 2.2)) return { key: 'shopc', need: 1.2, label: `우리 가게 돈 거두기 ${S.shopTill}냥`, fn: () => { const n = S.shopTill; S.coin += n; S.shopAll = (S.shopAll || 0) + n; S.shopTill = 0; SFX.coin(); ring(SHOPP[0], SHOPP[1], 4, 0xffcf4d); say(`포구 우리 가게에서 ${n}냥을 거두었다 — 장사하는 집`, null, 3); } };
  if (near(DOOR, 1.6) && S.st > 8 && !knPend()) return { key: 'door', need: 2.2, label: `집에 들어가 ${SEASONS[S.season]}을 넘긴다`, fn: () => { S.st = SLEN[S.season]; } };
  return null; }
/* 2대: 보리 거두기 · 배 셈 */
function reapBarley(p, who) { const y = 3 + (S.good ? 1 : 0); p.barley = null; p.bRow = null; p.stub = false; S.rice += y; S.boriY = (S.boriY || 0) + y; S.boriPl = (S.boriPl || 0) + 1; SFX.cut(); ring(p.cx, p.cz, 8, 0xe8c860); say(`${who ? who + '이 ' : ''}보리 ${y}섬을 거뒀다 — 보릿고개를 넘길 양식. 이제 이 논에 모를 낸다`, null, 2.8); drawPlot(p); hud(); }
function shipPay() { const now = S.year * 10 + S.season;
  for (const b of S.ships || []) { if (b.paid) continue;
    if (now >= b.when) { const got = b.short ? Math.round(b.due * 0.85) : b.due; b.paid = true; b.got = got; S.coin += got; S.soldY += got; S.log.push(`한양에 간 배가 돌아와 쌀 ${b.n}섬 값 ${got}냥을 받았다${b.short ? ' — 물길에 쌀이 조금 젖어 덜 받았다' : ''}${b.late ? ' (배가 늦었다)' : ''}`); SFX.coin(); TV.q.push({ key: `ship${b.y}-${now}`, ic: '⛵', wait: b.late ? '늦던 배가 드디어 포구에 들어온다 — 쌀값은…' : '⛵ 한양 간 배가 제때 돌아왔을까…', res: b.short ? '돌아왔다 — 그런데 물길에 쌀이 조금 젖었다' : '돌아왔다! 쌀값을 다 받았다', sub: `쌀 ${b.n}섬 값 ${got}냥${b.short ? ' (15% 덜 받음)' : ''}${b.late ? ' · 한 철 늦게' : ''}`, bad: !!b.short }); say(`⛵ 한양 갔던 배가 돌아왔다 — 쌀 ${b.n}섬 값 ${got}냥${b.short ? ' (물길에 쌀이 젖어 조금 덜 받았다)' : ''}`, null, 4.6); }
    else if (S.season === 3 && b.late && !b.toldLate) { b.toldLate = 1; TV.q.push({ key: `shipl${b.y}`, ic: '🌬', wait: '⛵ 한양 간 배가 제때 돌아왔을까…', res: '아직 안 왔다 — 바람이 나빠 늦는단다', sub: '쌀값은 다음 봄에 — 그때까지 엽전 없이 겨울을 난다', bad: true }); S.log.push('한양 간 배가 늦는다 — 쌀값은 다음 봄에 받는다'); say('⛵ 배가 아직 안 돌아왔다 — 바람이 나빠 늦는단다. 셈은 다음 봄에', null, 4.6); } } }
function payDebt() { const pay = Math.min(S.coin, S.debt); return { key: 'debt' + S.debt, need: 1.2, label: `빚 ${pay}냥 갚기`, fn: () => { S.coin -= pay; S.debt -= pay; SFX.coin(); ring(GWE[0], GWE[1], 4, 0x7ad65a); say(S.debt ? `빚 ${pay}냥을 갚았다 — 아직 ${S.debt}냥 남았다` : '빚을 다 갚았다! 빚 문서를 돌려받았다', null, 3); } }; }
function harvest(p, who) { p.cut = true; p.ripe = false; p.stub = true; SFX.cut(); ring(p.cx, p.cz, 8, 0xe2b43a);
  if (p.sow === 'tob') { S.tob += p.yield; say(`담배 ${p.yield}단을 거뒀다 — 고개 너머 장이 값이 좋다`, null, 2.6); }
  else if (p.sow === 'bean') { S.rice += p.yield; S.harvY += p.yield; }
  else { let y = p.yield, lord = 0; if (p.owner === 'lord') { lord = p.rent === 'fixed' ? Math.min(y, FIXED) : Math.round(y / 2); y -= lord; } S.rice += y; S.harvY += y; S.lordY += lord; say(p.dead ? '말라 죽은 논 — 건질 것이 거의 없다' : `${who ? who + '이 거둬 ' : ''}${y}섬을 곳간에 들였다${lord ? ` (양반댁 몫 ${lord}섬)` : ''}`, null, 2.4); }
  drawPlot(p); hud(); }
/* 닿으면 바로 되는 것: 들기 · 내려놓기 · 팔기 */
function touch() { const sn = S.season, c = S.carry;
  if (sn === 0) { if ((!c || c.k !== 'seed') && near(SEED, 1.7)) { S.carry = { k: 'seed' }; SFX.pick(); say('볍씨 자루를 졌다 — 논 안에 가만히 서면 뿌린다', 'seed', 2.6); }
    if (S.nursery && (!c || c.k !== 'mo') && near(NURS, 1.7)) { S.carry = { k: 'mo' }; SFX.pick(); say('모 다발을 졌다 — 논 안에 가만히 서면 옮겨 심는다', 'mo0', 2.6); }
    if (OPEN() >= 2 && (!c || c.k !== 'tob') && near(TOBS, 1.7)) { S.carry = { k: 'tob' }; SFX.pick(); say('담배 모종 — 밭에 심는다', 'tob0', 2.4); } }
  if (sn === 1) { if (S.bo < 6 && !c && boPile && near([BO[0] + 14, BO[1] + 5], 2.6)) { /* 돌은 보 자리 곁에 넉넉하다 — 따로 나르지 않는다 */ }
    if (OPEN() >= 2 && !GL() && !c && near(CLOTH, 1.8) && S.coin >= 6) { const n = Math.min(cap(), Math.floor(S.coin / 6)); S.coin -= n * 6; S.carry = { k: 'cloth', n }; SFX.coin(); say(`베 ${n}필을 샀다 — 고개 너머 장에서는 11냥`, null, 3); nun6('베 장사를 했다'); }
  }
  /* 베는 철과 상관없이 고개 너머에서 판다(11-20: 여름이 끝날 때 지고 있으면 가을에 곳간 쌀을 못 져 세금을 못 내던 것) */
  { if (c && c.k === 'cloth' && near(NEXT, 2.2)) { S.coin += c.n * 11; S.soldY += c.n * 5; S.carry = null; S.clothY++; SFX.coin(); ring(NEXT[0], NEXT[1], 4, 0xffcf4d); say(`베를 팔았다 — ${c.n * 5}냥이 남았다. 싼 데서 사서 비싼 데 파는 것`, null, 3.4); S.stats.farMarket++; } }
  /* 2대: 고추 장사(포구 큰 장에서 사서 → 고개 너머 장에 판다) · 보리 씨 */
  if (GL()) { if (G2() && S.year === 2 && S.c2 === 'self' && !c && !S.tradeBuy && sn >= 1 && near(PMKT, 2.2)) { const pr = goodsPrice(true), n = Math.min(cap(), 10, Math.floor(S.coin / pr));   /* 고갯길이 좁아 달구지가 있어도 열 짐까지 */ if (n > 0) { S.coin -= n * pr; S.carry = { k: 'gochu', n, cost: n * pr }; S.tradeBuy = n; SFX.coin(); ring(PMKT[0], PMKT[1], 4, 0xffcf4d); say(`고추 ${n}짐을 ${pr}냥씩 ${n * pr}냥에 샀다${isJang('port') ? '(장날 값)' : '(장 없는 날 가게 값)'} — 고개 너머 장에서 판다`, null, 3.6); } }
    if (c && c.k === 'gochu' && near(NEXT, 2.2)) { const pr = goodsPrice(false), got = c.n * pr; S.coin += got; S.soldY += got; S.tradeGain += got - (c.cost || 0); S.tradeSold = c.n; S.carry = null; S.stats.farMarket++; SFX.coin(); ring(NEXT[0], NEXT[1], 4, 0xffcf4d); S.log.push(`포구 큰 장에서 산 고추 ${c.n}짐을 고개 너머 장에 ${pr}냥씩 팔았다 — 남은 돈 ${got - (c.cost || 0)}냥${S.tradeLost ? ' (길동무 값으로 한 짐을 나눠 주었다)' : ''}`); say(`고추 ${c.n}짐을 ${pr}냥씩 팔았다${isJang('next') ? '(장날 값)' : '(장 없는 날 값)'} — ${got}냥, 남은 돈 ${got - (c.cost || 0)}냥`, null, 3.8); }
    if ((sn === 2 || sn === 3) && !c && near(BSEED, 1.7) && bPlot()) { S.carry = { k: 'bseed' }; SFX.pick(); say('보리 씨 자루를 졌다 — 벼를 벤 논에서 고랑을 따라 걸으면 뿌린다', 'bseed', 3); }
    if (sn === 2 && c && c.k === 'rice' && c.n > 0 && near(MERCH, 2.3)) { const pr = price('ship'); let b = S.ships.find((x) => x.y === S.year && !x.paid); if (!b) { const late = R() < 0.35, short = S.meSkill !== 'geul' && R() < 0.2; b = { y: S.year, n: 0, due: 0, late, short, paid: false, when: late ? (S.year + 1) * 10 : S.year * 10 + 3 }; S.ships.push(b); }
      b.n += c.n; b.due += pr * c.n; S.tripY = (S.tripY || 0) + 1; S.stats.farMarket++; SFX.coin(); ring(MERCH[0], MERCH[1], 4, 0xc8a0ff); talk(merchant, '문서에 적었네. 배가 돌아오면 셈하세.', 3.6); say(`쌀 ${c.n}섬을 한양 가는 배에 실었다 — 한 섬 ${pr}냥, 셈은 배가 돌아와서(겨울에 오기로 했다)`, null, 4); S.carry = c.tob ? { k: 'rice', n: 0, tob: c.tob } : null; } }
  if (sn >= 2) { if ((!c || c.k === 'bseed') && near(GRAN, 1.7) && (S.rice > FOOD || S.tob > 0 || (S.rice > 0 && !S.taxPaid && sn === 2))) { const n = S.rice > FOOD ? Math.min(cap(), S.rice - FOOD) : S.tob > 0 ? 0 : Math.min(cap(), S.rice), tb = S.tob; if (n > 0 && S.rice <= FOOD) say('먹을 쌀까지 진다 — 겨울에 쌀을 꾸어야 할지도 모른다', 'food', 3); S.rice -= n; S.tob = 0; S.carry = { k: 'rice', n, tob: tb }; SFX.pick(); say(`${n ? `쌀 ${n}섬` : ''}${n && tb ? '과 ' : ''}${tb ? `담배 ${tb}단` : ''}을 ${S.ox ? '달구지에 실었다' : '지게에 졌다'} — 장으로`, 'load', 2.6); }
    if (c && c.k === 'rice') for (const [w, at2] of [['town', TOWN], ['next', NEXT], ['port', GL() ? PMKT : PORT], ['pedd', PEDD]]) { if (w === 'pedd' && !peddler.visible) continue; if (w === 'next' && OPEN() < 2) continue; if (w === 'port' && !GL() && (S.year < 3 || !shipIn())) continue;
      if (near(at2, 2.3)) { const tb = c.tob || 0, got = price(w) * c.n + tobPrice(w) * tb; S.coin += got; S.soldY += got; S.carry = null; SFX.coin(); ring(at2[0], at2[1], 4, 0xffcf4d); if (w === 'next' || w === 'port') S.stats.farMarket++; if (w === 'next') S.nextY++; if (w === 'port') S.portY++; if (tb) S.tobY++; S.tripY = (S.tripY || 0) + 1; say(`${c.n ? `쌀 ${c.n}섬(${price(w)}냥씩)` : ''}${c.n && tb ? ' · ' : ''}${tb ? `담배 ${tb}단(${tobPrice(w)}냥씩)` : ''}을 팔았다 — ${got}냥`, null, 3); nun6('장바닥에서 쌀을 팔았다'); break; } } }
  if (sn !== 0 && c && (c.k === 'seed' || c.k === 'mo' || c.k === 'tob')) S.carry = null;
  if (sn <= 1 && c && c.k === 'bseed') S.carry = null; }

/* ───── 하늘 ───── */
const cT = new THREE.Color(), cL = new THREE.Color(), tc = new THREE.Color(); 
function lightFor() { const sn = S.season, d = S.drought && sn >= 1 && sn <= 2, nt = G3() && !!S.night;   /* 3대 넷째 · 다섯째 해 밤: 하늘 · 빛을 밤으로(횃불 · 등불이 밝게 보이게) */
  const key = sn + '|' + d + (nt ? '|n' : ''); if (key !== skyKey) { skyKey = key; const top = nt ? 0x0a1228 : [0x6aa6e8, d ? 0x9ab0d0 : 0x5a9ae6, 0x6f9fe0, 0x9aa8ba][sn], low = nt ? 0x26304c : [0xeaf2e0, d ? 0xf2e2b0 : 0xe6f0ea, 0xffe6b8, 0xe8ecf0][sn]; sky.paint(cT.set(top), cL.set(low)); scene.fog.color.set(low);
    groundM.material.color.set([0xffffff, d ? 0xf0dc98 : 0xe4f0d8, 0xf8e0a4, 0xffffff][sn]); land.setSeason(sn); dikeM.userData.snow(sn === 3); waterSky.copy(cL).lerp(cT, 0.35); paintRidges(cL.clone().lerp(cT, 0.15)); DAY.sunBase = nt ? 0.22 : [2.2, d ? 2.8 : 2.4, 2.0, 1.4][sn]; hemi.intensity = nt ? 0.38 : [1.3, 1.3, 1.2, 1.5][sn]; if (nt) groundM.material.color.set(0x7a86a0); wx.m.visible = sn === 3; DAY.top.set(top); DAY.low.set(low); DAY.repaint = 0; air.setSeason(sn); DAY.hot = sn === 1 ? (d ? 1 : 0.6) : 0; } }

/* ───── 한 걸음 ───── */
const COL = [[224, 139.5, 4.2], [118, 40, 2.6], [82, 128, 1.3], [57, 153.8, 0.1], [HOME[0], HOME[1] - 6, 4.6], [LORD[0], LORD[1] - 8, 6.5], [278, 94, 7], [NB.A.home[0], NB.A.home[1] - 5, 4], [NB.B.home[0], NB.B.home[1] - 5, 4.2], [NB.C.home[0], NB.C.home[1] - 5, 4], [64, 122, 1.6], [304, 86, 21], [304, 172, 21]];
/* ───── 식구 일 나누기(A-5, 12-07) — 나 말고 식구 셋이 철마다 일 하나씩. 논일·밭일·장은 걸어가서 직접 하고, 베·품삯·서당·집은 철 끝에 셈한다 ───── */
const COL2 = [[292, 185.5, 4.6]];
const SEODANG = [49, 103.5]; putArt('thatch_b', 49, 97.5, 0, 0.95, { wall: 0xe2d2b0 }); COL.push([49, 97.5, 3.6]);   /* 마을 서당(꾸민 자리: 김 서방네와 박 서방네 사이) */
const FAM_M = {}, famSt = {};
for (const m of [...FAMILY0(), ...FAMILY2({ girl: false, age: 30 }), FAMILY2({ girl: true, age: 30 })[0], ...FAMILY3({ girl: false, age: 30 }), FAMILY3({ girl: true, age: 30 })[0]]) { const o = m.girl ? { shirt: m.shirt, pants: m.chima, hat: 'bun', chima: true } : { shirt: m.shirt, hat: m.hat }; FAM_M[m.id] = mkP(o, m.sc); famSt[m.id] = { x: 0, z: 0, work: 0, p: null, sold: false, acts: 0, cool: 0, face: 0 }; }   /* 1대 식구 셋 + 2대 식구(안사람/바깥양반 · 아이 둘) */
const pMeshF = mkP({ shirt: 0xf4e6c8, pants: 0x8e2c3c, hat: 'bun', chima: true }); pMeshF.visible = false;   /* 2대에 딸이 집을 이으면 「나」는 여인 */
const letters = () => (S.fam || []).filter((m) => m.edu >= EDU_NEED).length + (GL() && S.meSkill === 'geul' ? 1 : 0) + (G3() && S.elder && S.elder.read ? 1 : 0);   /* 3대: 글을 아는 집안 어른(2대의 「나」 · 삼촌 · 고모) */
const famHome = (i) => (S.san ? [SAN_HOMEP[0] - 7 + i * 3.2, SAN_HOMEP[1] + 3] : [HOME[0] - 5 + i * 3.2, HOME[1] + 7]);
function famPlace() { for (const k in FAM_M) FAM_M[k].visible = (S.fam || []).some((m) => m.id === k); (S.fam || []).forEach((m, i) => { const st = famSt[m.id], h = famHome(i); st.x = h[0]; st.z = h[1]; st.p = null; st.work = 0; st.sold = false; st.acts = 0; FAM_M[m.id].position.set(st.x, 0, st.z); FAM_M[m.id].rotation.y = 0; }); }
const famCtx = () => { const hwa = G2() && S.year === 3 && S.season === 1 && S.c3 === 'fam'; return { year: S.year, open: OPEN(), season: S.season, paddies: paddies().length, field: !!myField(), ox: S.ox, hwa, san: !!S.san, yb: YB1(), order: S.san ? ['hwajeon', 'bae', 'jip'] : hwa ? [...JOB_ORDER, 'hwa'] : JOB_ORDER }; };
/* 부역 나갈 식구: 열다섯 살이 된 큰아들(장정) — 앓는 식구는 빼고 · 다 큰 아들이 없는 해는 「나」 혼자 나간다(예전 그대로).
   처음엔 짝도 보냈는데 1대 자동 판의 끝이 뒤집혀(가만히 → 노비) 무게를 줄였다(채우기 2 · README) */
const dutyYear = () => (S.gen || 1) === 1 && !S.yangban && !S.ybBorn && !SLV() && !S.san;
function awayPick() { return (S.fam || []).filter((m) => !m.ill && !m.girl && m.id !== 'sun' && m.role !== 'sp' && ageOf(m, S.year) >= 15).sort((a, b) => b.age0 - a.age0)[0] || null; }
function openFam() { const sn = S.season; S.famKey = S.year * 10 + sn; S.mode = 'family'; let ill = null;
  if (!(S.year === 1 && sn === 0) && R() < [0.06, 0.1, 0.06, 0.16][sn] * (S.famPrevJip ? 0.5 : 1) * (G2() && S.cheerY === S.year ? 0.5 : 1)) { ill = S.fam[Math.floor(R() * S.fam.length)]; ill.ill = true; }   /* 식구가 앓으면 그 철은 일손이 하나 빈다 */
  const away = sn === 1 && dutyYear() ? awayPick() : null; if (away) away.away = true;   /* 채우기 2(A-5): 1대 여름 부역 — 다 큰 식구 하나가 이번 철엔 없다(난수를 쓰지 않는다) */
  const c = famCtx(); for (const m of S.fam) if (!m.ill && !m.away) m.job = jobDefault(m, c);   /* 앓은 식구 · 부역 나간 식구는 골라 둔 일을 그대로 두고 쉰다 */
  for (const k in famSt) { famSt[k].sold = false; famSt[k].acts = 0; famSt[k].work = 0; }
  const last = [S.famLast ? '지난 철 — ' + S.famLast : '', ill ? `🤒 ${ill.name}이 앓아누웠다 — 이번 철은 일손이 하나 빈다` : '', away ? `🚧 <b>이번 철 — ${away.name}${jo2(away.name, '이', '가')} 부역에 나간다 · 일손 하나가 빈다</b> (관아가 부른 길 닦기 — 품삯은 없다)` : ''].filter(Boolean).join('<br>');
  famCard($('fam'), { title: `${GEN().short} ${S.gen || 1}대 · ${S.year}번째 해 · ${SEASONS[sn]}`, last, fam: S.fam, ctx: c, onDone: () => { S.mode = 'play'; refreshTasks(); hud(); }, me: GL() ? `나 — <b>${S.meName}</b> ${S.meAge + S.year - 1}살 · 첫 솜씨 ${S.meSkillT} — ${(G3() ? SKILL3 : SKILL2)[S.meSkill] || ''} · ${G2() && S.year === 3 && sn === 1 && S.c3 === 'go' ? '이번 여름은 <b>화성 쌓는 터</b>에서 일한다(김매기는 식구에게)' : '가장 급한 일에 직접 붙는다'}` : me6() }); }
function famSettle() { const sn = S.season, out = []; S.famSettled = S.famKey; S.famPrevJip = false;
  for (const m of S.fam) { const st = famSt[m.id], j = m.job; if (m.ill) { m.ill = false; out.push(`${m.name} 앓음`); continue; } if (m.away) { m.away = false; S.dutyFamN = (S.dutyFamN || 0) + 1; out.push(`${m.name} 부역(품삯 없음)`); continue; } if (!j) continue; m.did[j] = (m.did[j] || 0) + 1; const kid = ageOf(m, S.year) < 15;
    if (j === 'bae') { const n = (sn === 3 ? 2 : 1) + (GL() && S.meSkill === 'bae' ? 1 : 0); S.cloth = (S.cloth || 0) + n; out.push(`${m.name} 베 ${n}필`); }
    else if (j === 'so' && !S.ox) out.push(`${m.name} 소를 잃어 집일을 거들었다`);
    else if (j === 'so') { const n = sn < 2 ? 4 : 2; S.coin += n; out.push(`${m.name} 소 빌려주고 ${n}냥`); }
    else if (j === 'pum') { const n = (kid ? 4 : 6) / (sn === 3 ? 2 : 1); S.coin += n; out.push(`${m.name} 품삯 ${n}냥`); nun6('식구에게 품을 팔게 했다'); }
    else if (j === 'seodang') { const e0 = m.edu; m.edu += sn === 3 ? 2 : 1; out.push(`${m.name} 서당 ${Math.min(m.edu, EDU_NEED)}/${EDU_NEED}`); if (e0 < EDU_NEED && m.edu >= EDU_NEED) S.log.push(`${m.name}${jo2(m.name, '이', '가')} 서당에서 글을 깨쳤다 — 우리 집에 글을 아는 사람이 생겼다 📖`); }
    else if (j === 'hwa') { const n = kid ? HWA_PAY.kid : HWA_PAY.adult; S.coin += n; S.hwaPay = (S.hwaPay || 0) + n; S.stoneFam = m.name; out.push(`${m.name} 화성 품삯 ${n}냥 🪨`); S.log.push(`${m.name}${jo2(m.name, '이', '가')} 화성 쌓는 터에서 한 철 일하고 품삯 ${n}냥을 받아 왔다 — 돌 다듬는 솜씨도 배웠다 🪨`); }
    else if (j === 'jip') { S.famPrevJip = true; if (sn < 3) { S.rice += 1; out.push(`${m.name} 달걀·푸성귀 쌀 1섬 몫`); } else out.push(`${m.name} 집 돌봄`); }
    else if (j === 'jang') out.push(st.sold ? `${m.name} 장에서 ${m.soldLast}냥` : `${m.name} 장 — 팔 쌀이 없었다`);
    else out.push(`${m.name} ${j === 'non' ? '논일' : j === 'hwajeon' ? '화전 일' : '밭일'} ${st.acts}번`); }
  S.famLast = out.join(' · '); }
function famDoPlot(m, p) { const sn = S.season, st = famSt[m.id]; st.acts++;
  if (GL() && sn === 0 && p.barley === 'ripe') { reapBarley(p, m.name); return; }   /* 2대: 보리부터 벤다 */
  if (GL() && sn === 2 && p.cut && !p.barley) { p.barley = 'sown'; p.bRow = [ROWLEN, ROWLEN, ROWLEN, ROWLEN]; S.boriSownY = (S.boriSownY || 0) + 1; S.boriAll = (S.boriAll || 0) + 1; SFX.plant(); ring(p.cx, p.cz, 6, 0x8ec060); say(`${m.name}이 벼 벤 논에 보리를 뿌렸다`, null, 2.4); drawPlot(p); hud(); return; }
  if (sn === 0) { if (p.kind === 'field') { p.sow = OPEN() >= 2 ? 'tob' : 'bean'; p.grow = 0.15; } else { const mo = S.nursery; p.sow = mo ? 'mo' : 'jik'; p.grow = mo ? 0.3 : 0.15; if (mo) S.stats.mo++; } SFX.plant(); ring(p.cx, p.cz, 6, 0x7ad65a); }
  else if (sn === 1) { p.weed++; SFX.cut(); ring(p.cx, p.cz, 5, 0x7ad65a); }
  else harvest(p, m.name);
  drawPlot(p); hud(); }
const FAM_LINE = { non: ['허리야… 그래도 우리 논이니 힘이 나요.', '모 줄이 비뚤어졌나 봐 줘요.', '이 논은 내가 맡을게요!'], bat: ['콩이 잘 올라와요.', '밭은 걱정 마요.'], bae: ['찰칵찰칵 — 이 베로 군포를 내요.', '한 필 다 짜면 저녁이에요.'], so: ['소가 오늘 잘 먹어요.', '소를 빌려줬더니 품삯이 들어와요.'],
  pum: ['품삯은 저녁에 받아요.', '양반댁 일은 끝이 없어요.'], jang: ['쌀값 잘 받아 올게요.', '장에 다녀올게요!'], seodang: ['하늘 천, 따 지… 오늘 글자 세 개 배웠어요!', '훈장님이 회초리를 들었어요…'], jip: ['닭이 알을 낳았어요!', '집은 제가 볼게요.'] };
function famUpdate(dt) { if (!S.fam) return; const claimed = new Set(), sn = S.season;
  S.fam.forEach((m, i) => { const st = famSt[m.id], mesh = FAM_M[m.id]; if (!st || !mesh) return; const kid = ageOf(m, S.year) < 15, slow = kid ? 1.5 : 1; let tgt = famHome(i), act = null, pose = null;
    const plotJob = (list, need) => { let p = st.p && list.includes(st.p) && need(st.p) && !claimed.has(st.p.id) ? st.p : list.find((q) => need(q) && !claimed.has(q.id)); if (!p) { st.p = null; return; } claimed.add(p.id); st.p = p; tgt = [p.x0 + 3 + i * 2.4, p.z0 + p.d - 4]; act = { need: [12, 9, 12][sn] * slow, kind: ['plant', 'weed', 'cut'][sn], fn: () => famDoPlot(m, p) }; };
    if (m.ill) { const d6 = S.san ? SAN_DOOR : DOOR; tgt = [d6[0] + 1.2 + i * 1.2, d6[1] + 1.6]; }
    else if (m.away) { tgt = [DUTY[0] - 4 + i * 1.6, DUTY[1] + 3]; pose = 'dig'; }   /* 부역: 마을 앞 큰길에서 길을 닦는다 */
    else if (m.job === 'non' && sn <= 2) plotJob(paddies(), (p) => (sn === 0 ? p.sow === 'none' : sn === 1 ? p.sow !== 'none' && !p.dead && p.weed < (p.sow === 'jik' ? (S.st > SLEN[1] * 0.5 ? 2 : 1) : 1) : (p.ripe && !p.cut) || (GL() && S.st > SLEN[2] * 0.6 && p.cut && !p.barley && !p.dead && !(p.bRow && p.bRow.some((v) => v > 0)) && !paddies().some((q) => q.ripe && !q.cut))));   /* 2대 가을: 다 거둔 뒤, 가을이 깊으면 보리도 뿌린다(먼저 내 손으로 뿌려 보게 · 내가 뿌리던 논은 그대로 둔다) */
    else if (m.job === 'bat' && sn <= 2) { const f = myField(); if (f) plotJob([f], (p) => (sn === 0 ? p.sow === 'none' : sn === 1 ? p.sow !== 'none' && p.weed < 1 : p.ripe && !p.cut)); }
    else if (m.job === 'hwajeon' && S.san) { if (sn <= 2) { const r6 = sanFam(m, st, i, slow, claimed); if (r6) { tgt = r6.tgt; act = r6.act; } } }   /* 산골: 뙈기밭 일 */
    else if (m.job === 'pum') { tgt = [LORD[0] - 10 + i * 2.6, LORD[1] + 9]; pose = 'dig'; }
    else if (m.job === 'jang') { if (!st.sold && (S.rice > FOOD || (S.cloth || 0) > 2)) { tgt = [TOWN[0] - 3 + i * 2, TOWN[1] + 2]; act = { need: 1.5, kind: null, fn: () => { const n = Math.max(0, Math.min(CAP, S.rice - FOOD)), nc = Math.max(0, (S.cloth || 0) - 2), got = price('town') * n + 6 * nc; S.rice -= n; S.cloth -= nc; S.coin += got; S.soldY += got; if (n) S.tripY = (S.tripY || 0) + 1; st.sold = true; m.soldLast = got; SFX.coin(); say(`${m.name}이 읍내에서 ${n ? `쌀 ${n}섬` : ''}${n && nc ? '과 ' : ''}${nc ? `베 ${nc}필` : ''}을 팔아 ${got}냥을 가져왔다 (군포 베 두 필은 남김)`, null, 3.4); hud(); } }; } }
    else if (m.job === 'so') { tgt = [HOME[0] + 7 + i * 0.6, HOME[1] + 4.5]; }
    else if (m.job === 'seodang') { tgt = [SEODANG[0] - 2 + i * 1.6, SEODANG[1] + 0.6]; }
    else if (m.job === 'hwa') { tgt = [150.5 + i * 1.6, 196.8]; pose = 'dig'; }
    else if (m.job === 'bae') { const h6 = S.san ? SAN_HOMEP : HOME; tgt = [h6[0] - 3.5, h6[1] - 1.4]; pose = 'haggle'; }
    else if (m.job === 'jip') { tgt = (S.san ? [SAN_HOMEP[0] - 7 + Math.sin(S.t * 0.3 + i) * 3, SAN_HOMEP[1] - 2 + Math.cos(S.t * 0.23 + i) * 2] : [HOME[0] + 9 + Math.sin(S.t * 0.3 + i) * 3, HOME[1] + 10 + Math.cos(S.t * 0.23 + i) * 2]); }
    const d = dist(st.x, st.z, tgt[0], tgt[1]), mv = d > 0.6;
    if (mv) { const k = Math.min(1, (kid ? 4.2 : 4.6) * dt / d); st.x += (tgt[0] - st.x) * k; st.z += (tgt[1] - st.z) * k; st.face = -Math.atan2(tgt[1] - st.z, tgt[0] - st.x) + Math.PI / 2; st.work = 0;
      for (const q of COL) { const dx = st.x - q[0], dz = st.z - q[1], r = q[2] + 0.7, dd = Math.hypot(dx, dz); if (dd < r && dd > 1e-3) { st.x = q[0] + dx / dd * r; st.z = q[1] + dz / dd * r; } } }   /* 집채를 뚫지 않고 둘레로 돈다 */
    else if (act) { st.work += dt; pose = act.kind; if (st.work >= act.need) { st.work = 0; act.fn(); } }
    mesh.position.set(st.x, gy(st.x, st.z), st.z); mesh.rotation.y += Math.atan2(Math.sin(st.face - mesh.rotation.y), Math.cos(st.face - mesh.rotation.y)) * Math.min(1, dt * 8);
    walkAnim(mesh, S.t * 9 + i, mv); workPose(mesh, mv ? null : pose, S.t + i, dt);
    st.cool -= dt; if (st.cool <= 0 && dist(S.px, S.pz, st.x, st.z) < 5 && !(Math.abs(S.t - (S.famTalkT ?? -99)) < 3.6)) { st.cool = 18; S.famTalkT = S.t; talk(mesh, m.ill ? '콜록… 이번 철은 미안해요.' : m.away ? '관아 길 닦기에 끌려 나왔어요. 품삯은 없대요…' : pick(FAM_LINE[m.job] || ['…']), 3.4, (m.sc < 0.9 ? 2.8 : 3.3) + gy(st.x, st.z)); } }); }

/* ───── 2대 · 정조 임금 때(A-8 · A-14 차례 2) — 포구 큰 장 · 배 · 장사 · 보리 ───── */
const jo2 = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? a : b; };
function openChoiceIfDue() { if (S.year === 1 && S.season === 2 && !S.c1) { openChoice1(); return true; } if (S.year === 2 && S.season === 1 && !S.c2) { openChoice2(); return true; } if (S.year === 5 && S.season === 3 && !S.c5) { openChoice5(); return true; } return false; }
/* 식구 카드보다 먼저 여는 것: 셋째 해 여름 「화성 소식」(식구를 보내면 식구 카드에 🪨 화성 일꾼이 선다) · 셋째 해 가을 품삯 셈 · 넷째 해 봄 「구경과 글」 */
function preFamChoice() { if (S.year === 3 && S.season === 1 && !S.c3) { openChoice3(); return true; } if (S.year === 3 && S.season === 2 && (S.c3 === 'go' || S.c3 === 'fam') && !S.payShown) { openPayCard(); return true; } if (S.year === 4 && S.season === 0 && !S.c4) { openChoice4(); return true; } if (S.year === 4 && S.season === 1 && !S.learn) { openSeonbi(true); return true; } return false; }
function openChoice1() { S.mode = 'choice'; S.choiceKind = 'c1'; const b = PRICE2[0] + eye(), s = price('ship'), sell = Math.max(0, S.rice - FOOD);
  choiceCard($('chc'), { title: '⛵ 2대 첫째 해 가을 — 포구가 열렸다', lead: `거둔 쌀을 어디에 팔까? 곳간 ${S.rice}섬(먹을 ${FOOD}섬은 남긴다) · 세금 ${S.taxDue}냥은 엽전으로 낸다 — 지금 엽전 ${S.coin}냥.`,
    opts: [{ k: 'town', def: true, ic: '🧺', t: '쌀을 읍내 장에 판다', gain: `바로 엽전 — 장날(${JANG_DAYS.town}) 한 섬 ${b}냥 · 장 없는 날 가게 ${b - 1}냥`, lose: '배보다 값이 덜하다', note: '늘 하던 대로 — 걱정이 없다' },
      { k: 'ship', ic: '⛵', t: '배에 실어 한양으로 보낸다', gain: `값이 좋다 — 한 섬 ${s}냥(포구 큰 상인)${sell ? ` · 남는 쌀이 다 가면 ${sell * s}냥쯤` : ''}`, lose: '돈은 배가 돌아와야 받는다 — 겨울에(늦으면 다음 봄)', risk: `배가 늦을 수 있다 · 드물게 조금 덜 받는다${S.meSkill === 'geul' ? ' — 📖 글을 알아 문서를 읽으니 덜 받는 일은 없다' : ''} · 크게 잃는 일은 없다`, note: S.coin < S.taxDue ? '세금 낼 엽전이 모자라다 — 쌀 몇 섬은 먼저 읍내에 팔아야 한다' : '세금 낼 엽전은 이미 있다' }],
    hist: '벼를 거둔 논에 보리를 심어 한 해에 두 번 거두었다 · 돈(상평통보)이 널리 쓰였다', made: '포구 · 배로 쌀을 실어 보내는 장사 · 포구 큰 상인 · 값',
    onPick: (k) => { S.c1 = k; S.log.push(k === 'ship' ? '거둔 쌀을 배에 실어 한양으로 보내기로 했다' : '거둔 쌀을 읍내 장에 팔기로 했다'); S.mode = 'play'; refreshTasks(); hud(); say(k === 'ship' ? '배에 싣기로 했다 — 벼를 거두고, 곳간 쌀을 지고 강가 포구 큰 상인에게' : '읍내 장에 팔기로 했다 — 장날(2·7일)에 가면 제값을 받는다', null, 4.2); } }); }
function openChoice2() { S.mode = 'choice'; S.choiceKind = 'c2'; const n = Math.min(cap(), 10, Math.floor(S.coin / GOODS.buy)), sp = GOODS.sell + eye(), a = Math.min(TRUST.amt, S.coin), back = Math.round(a * TRUST.back / TRUST.amt);
  choiceCard($('chc'), { title: '🎒 2대 둘째 해 여름 — 장사', lead: `장마다 값이 다르고 장날이 엇갈린다. 엽전 ${S.coin}냥 — 가을 세금은 쌀을 팔아 낸다.`,
    opts: [{ k: 'self', ic: '🌶', t: '싼 장에서 사서 비싼 장에 판다', gain: `포구 큰 장(${JANG_DAYS.port})에서 고추 한 짐 ${GOODS.buy}냥 → 고개 너머 장(${JANG_DAYS.next}) ${sp}냥${n ? ` · ${n}짐이면 +${n * (sp - GOODS.buy)}냥` : ''}`, lose: '짐을 내가 지고 고개를 넘는다 — 여름 일이 바쁘다', risk: '비 · 고개 도둑 소문(소문일 뿐) — 길동무 값이나 시간을 조금 잃을 수 있다 · 장날을 놓치면 값이 덜하다', off: S.coin < GOODS.buy ? `엽전 ${GOODS.buy}냥은 있어야(지금 ${S.coin}냥)` : '' },
      { k: 'pedd', ic: '🧳', t: '보부상에게 맡긴다', gain: `밑천 ${a}냥을 맡기면 가을에 ${back}냥 · 걷지 않는다`, lose: `몫이 작다(보부상이 ${a}냥 가운데 일부를 몫으로 뗀다)`, risk: '없다 — 보부상은 약속을 지킨다', off: S.coin < 10 ? `엽전 10냥은 있어야(지금 ${S.coin}냥)` : '' },
      { k: 'farm', def: true, ic: '🌾', t: '농사만 짓는다', gain: '김을 꼼꼼히 매 가을에 논마다 쌀 +1섬 · 걱정 없다', lose: '장사로 버는 돈은 없다', note: '농사짓는 집으로 남는다' }],
    hist: '장이 닷새마다 서고 보부상이 장과 장을 이었다 · 18세기에는 한 고을에 장이 대여섯 곳, 닷새 간격으로 열렸다', made: '고추 값 · 고개 도둑 소문 · 보부상 몫',
    onPick: (k) => { S.c2 = k; if (k === 'farm') S.farmOnly = true; S.log.push(k === 'self' ? '싼 장에서 사서 비싼 장에 팔아 보기로 했다' : k === 'pedd' ? '보부상에게 밑천을 맡기기로 했다' : '장사는 하지 않고 농사만 짓기로 했다'); S.mode = 'play'; refreshTasks(); hud(); say(k === 'self' ? '포구 큰 장 장날(셋째 날)에 고추를 사서 → 고개 너머 장 장날(넷째 날)에 팔자' : k === 'pedd' ? '마을 어귀에 보부상이 왔다 — 밑천을 맡기자' : '올여름은 논에 힘을 쏟는다', null, 4.4); } }); }
function openPassCard() { S.mode = 'choice'; S.choiceKind = 'pass'; S.passedY = 1; const c = S.carry;
  choiceCard($('chc'), { title: '⛰ 고개 앞 — 도둑이 나온다는 소문', lead: `빗줄기에 고갯길이 미끄럽다. 주막 사람 말로는 요즘 고개에 도둑이 나온다는 <b>소문</b>이 있다. 고추 ${c.n}짐을 지고 있다 · 오늘은 ${jday() + 1}일, 고개 너머 장은 ${JANG_DAYS.next}에 선다.`,
    opts: [{ k: 'group', ic: '🧑‍🤝‍🧑', t: '보부상 무리와 같이 넘는다', gain: '여럿이 같이 가니 걱정 없다 · 곧 떠난다', lose: c.n > 1 ? '길동무 값으로 고추 한 짐을 나눠 준다' : '길동무 값으로 엽전 2냥', risk: '무리 걸음에 맞춰 조금 느리다' },
      { k: 'wait', def: true, ic: '🌅', t: '날이 밝을 때까지 주막에서 기다린다', gain: '짐을 하나도 잃지 않는다', lose: '반나절이 간다', risk: `장날(${JANG_DAYS.next})을 놓치면 장 없는 날 값(${GOODS.sellOff + eye()}냥)에 판다` }],
    hist: '보부상은 짐을 지고 여러 장을 돌아다니며 장사했다', made: '고개 도둑 소문 · 주막 · 값 — 다치는 사람은 없다',
    onPick: (k) => { S.passPick = k; if (k === 'group') { if (c.n > 1) { c.n--; S.tradeLost = 1; c.cost = c.cost || 0; } else S.coin = Math.max(0, S.coin - 2); talk(passGang[0], '같이 갑시다! 여럿이면 소문도 비켜 가지.', 4); say('보부상 무리와 같이 고개를 넘는다 — 걸음을 맞추자', null, 3.4); }
      else { S.st = Math.min(SLEN[S.season] - 2, S.st + SLEN[S.season] / 10); $('fade').style.transition = 'none'; $('fade').style.opacity = 0.85; setTimeout(() => { $('fade').style.transition = 'opacity 1.4s'; $('fade').style.opacity = 0; }, 80); say('주막에서 기다렸다 — 날이 밝고 비도 그쳐 간다. 이제 넘자', null, 3.4); }
      S.mode = 'play'; refreshTasks(); hud(); } }); }
function g2Slow() { const c = S.carry, g = c && c.k === 'gochu'; return (S.rainOn && S.px > 278 && S.px < 338 ? 0.8 : 1) * (g && S.passPick === 'group' && S.px > 286 && S.px < 338 ? 0.9 : 1); }   /* 비 오는 고갯길 · 무리 걸음 */
function g2Tick(dt) { const c = S.carry, sn = S.season;
  if (!S.seenPort && (dist(S.px, S.pz, MERCH[0], MERCH[1]) < 10 || dist(S.px, S.pz, PMKT[0], PMKT[1]) < 9)) { S.seenPort = 1; talk(merchant, '어서 오게! 쌀을 배에 실으면 한양까지 가네. 값은 읍내보다 낫지.', 4.6); say('포구 큰 장이다 — 강으로 배가 드나들고, 장은 닷새마다(3·8일) 선다 · 장날 표를 보자', null, 4.6); SFX.good(); }
  /* 보리 뿌리기: 벼를 벤 우리 논에서 고랑을 따라 걷는다(가만히 서면 안 뿌려진다) */
  if ((sn === 2 || sn === 3) && c && c.k === 'bseed') { const p = plots.find(inPlot);
    if (p && p.farmer === 'me' && p.kind === 'paddy' && p.cut && !p.barley && !p.dead) { if (!p.bRow) p.bRow = [0, 0, 0, 0]; const k = clamp(Math.floor((S.px - p.x0) / (p.w / 4)), 0, 3), zA = p.z0 + 2.4, zB = p.z0 + p.d - 2.4;
      if (S.pz > zB - 1) S.rowDir = -1; else if (S.pz < zA + 1) S.rowDir = 1;
      const mv = Math.hypot(S.px - (S.lpx == null ? S.px : S.lpx), S.pz - (S.lpz == null ? S.pz : S.lpz));
      if (S.moving && p.bRow[k] < ROWLEN && mv < 1) { p.bRow[k] += mv; S.sowFx = (S.sowFx || 0) - mv; if (S.sowFx <= 0) { S.sowFx = 1.4; noise(0.04, 0.1, 1800); plotDirty = true; }
        if (p.bRow[k] >= ROWLEN) { plotDirty = true; SFX.plant(); ring(p.x0 + (k + 0.5) * p.w / 4, p.cz, 5, 0xe8c860); const n = rowsDone(p);
          if (n >= 4) { p.barley = 'sown'; S.boriSownY = (S.boriSownY || 0) + 1; S.boriAll = (S.boriAll || 0) + 1; SFX.good(); ring(p.cx, p.cz, 9, 0x8ec060); say('보리를 다 뿌렸다 — 봄에 한 번 더 거둔다(한 해에 두 번)', null, 3.2); if (!bPlot()) S.carry = null; drawPlot(p); hud(); }
          else say(`보리 고랑 ${n}/4 — 옆 고랑으로`, null, 1.8); } } } }
  S.lpx = S.px; S.lpz = S.pz;
  /* 고개 넘기(고추를 지고) */
  const g = c && c.k === 'gochu'; S.rainOn = !!g && S.px > 266;
  if (g && !S.passedY && S.px > PASSG[0] - 1.6 && Math.abs(S.pz - 128.5) < 9 && S.px < 320) openPassCard();
  if (g && S.passedY && S.px > 334 && !S.crossed) { S.crossed = 1; S.gangT = 26; say(S.passPick === 'group' ? '고개를 넘었다 — 보부상 무리와 같이 와서 아무 일도 없었다' : '고개를 넘었다 — 날이 밝으니 소문도 잠잠하다', null, 3.4); if (S.passPick === 'group') talk(passGang[0], '잘 넘었구려! 우리는 또 다음 장으로 가오.', 4); }
  const rainNow = S.rainOn && sn !== 3; if (rainNow !== !!wx.rain) { wx.rain = rainNow; wx.m.material.color.set(rainNow ? 0xb4c4dc : 0xffffff); wx.m.material.size = rainNow ? 0.26 : 0.42; } wx.m.visible = sn === 3 || rainNow;
  g2People(dt); }
function g2People(dt) { const t = S.t;
  for (const b of BOATS) { b.m.position.y = b.y0 + Math.sin(t * 1.3 + b.ph) * 0.07; b.m.rotation.z = Math.sin(t * 0.9 + b.ph) * 0.025;
    if (b.big) { const out = (S.ships || []).some((x) => !x.paid), tx = out ? b.x0 + 110 : b.x0; b.m.position.x += clamp(tx - b.m.position.x, -dt * 5, dt * 5); b.m.visible = b.m.position.x < b.x0 + 100; } }   /* 쌀을 실은 큰 짐배는 떠났다가 셈하는 날 돌아온다 */
  for (const P of porters) { const m = P.m, a = ACT.find((x) => x.m === m); if (a && a.chat > 0) { walkAnim(m, 0, false); continue; }
    P.t += dt; const ph = P.t % 16, A = P.from, B = P.to; let x, z, mv = true; if (ph < 6) { x = lerp(A[0], B[0], ph / 6); z = lerp(A[1], B[1], ph / 6); } else if (ph < 8) { x = B[0]; z = B[1]; mv = false; } else if (ph < 14) { x = lerp(B[0], A[0], (ph - 8) / 6); z = lerp(B[1], A[1], (ph - 8) / 6); } else { x = A[0]; z = A[1]; mv = false; }
    const dx = x - m.position.x, dz = z - m.position.z; if (mv && Math.hypot(dx, dz) > 1e-3) m.rotation.y = Math.atan2(dx, dz); m.position.set(x, 0, z); const sk = m.children[m.children.length - 1]; if (sk && sk.isMesh) sk.visible = ph < 6; walkAnim(m, t * 8 + P.i * 3, mv); if (a) a.ry0 = m.rotation.y; }
  for (const c of portCrowd) { if (c.x === undefined) { const q = PORT_PTS[c.i % PORT_PTS.length]; c.x = q[0] + 1.5; c.z = q[1] + 0.8; c.tx = c.x; c.tz = c.z; c.wait = c.i * 0.9; }
    const d = dist(c.x, c.z, c.tx, c.tz); if (d > 0.5) { c.x += (c.tx - c.x) / d * 2.6 * dt; c.z += (c.tz - c.z) / d * 2.6 * dt; c.m.rotation.y = Math.atan2(c.tx - c.x, c.tz - c.z); walkAnim(c.m, t * 8 + c.i, true); workPose(c.m, null, t, dt); }
    else { walkAnim(c.m, 0, false); workPose(c.m, c.i % 2 ? 'haggle' : null, t + c.i, dt); c.wait -= dt; if (c.wait <= 0) { const q = PORT_PTS[Math.floor(Math.random() * PORT_PTS.length)]; c.tx = q[0] + (Math.random() - 0.5) * 5; c.tz = q[1] + (Math.random() - 0.5) * 1.6; c.wait = 3 + Math.random() * 5; if (Math.random() < 0.35 && dist(S.px, S.pz, c.x, c.z) < 30) talk(c.m, pick(['한양 가는 배가 들어왔다네!', '포구 장은 읍내 장보다 크구먼.', '고추 한 짐에 얼마요?', '엽전 꾸러미가 무겁소.', '아랫녘 물건이 다 여기 모이오.', '오늘이 장날이오?']), 2.6); } }
    c.m.position.set(c.x, 0, c.z); }
  const gg = S.carry && S.carry.k === 'gochu', show = gg && !S.crossed; if (S.gangT > 0) S.gangT -= dt;
  passGang.forEach((m, i) => { const on = show || S.gangT > 0; if (on && !m.visible) m.position.set(PASSG[0] + 2 + i * 1.8, 0, PASSG[1] + (i ? 3.2 : -3.2)); m.visible = on; if (!on) return;
    const tx = show && S.passPick === 'group' ? S.px - 2.2 - i * 1.6 : show ? PASSG[0] + 2 + i * 1.8 : NEXT[0] + 6 + i * 2.2, tz = show && S.passPick === 'group' ? S.pz + (i ? 1.5 : -1.5) : show ? PASSG[1] + (i ? 3.2 : -3.2) : NEXT[1] - 7, d = dist(m.position.x, m.position.z, tx, tz);
    if (d > 0.4) { const v = Math.min(d * 3, 7.5) * dt; m.position.x += (tx - m.position.x) / d * v; m.position.z += (tz - m.position.z) / d * v; m.rotation.y = Math.atan2(tx - m.position.x, tz - m.position.z); } else if (show && !S.passPick) m.rotation.y = -Math.PI / 2;
    walkAnim(m, t * 9 + i, d > 0.4); }); }

/* ───── 2대 셋째~다섯째 해(A-8 · A-14 차례 3) — 화성 쌓는 터 · 구경과 글 · 흉년 ───── */
const famHwa = () => (S.fam || []).filter((m) => m.role !== 'sp' && ageOf(m, S.year) >= 14).sort((a, b) => b.age0 - a.age0)[0] || (S.fam || []).find((m) => m.role === 'sp');   /* 화성에 보낼 식구: 열네 살 넘은 큰아이, 없으면 짝 */
const back = () => { S.mode = 'play'; S.choiceKind = null; refreshTasks(); hud(); };
function openChoice3() { S.mode = 'choice'; S.choiceKind = 'c3'; const w = famHwa(), wa = w ? ageOf(w, S.year) : 0, wpay = w && wa < 15 ? HWA_PAY.kid : HWA_PAY.adult, P = paddies().length;
  choiceCard($('chc'), { title: '🏯 2대 셋째 해 여름 — 화성을 쌓는다는 소식', lead: `한양에서 소문이 왔다. 임금님이 수원에 큰 성(화성)을 쌓는데, 일하러 온 사람에게 <b>일한 만큼 날마다 품삯</b>을 준단다. 1대에는 길 닦는 부역에 품삯 한 푼 없이 끌려 나갔는데… 엽전 ${S.coin}냥 · 짓는 논 ${P}배미.`,
    opts: [{ k: 'go', ic: '⛏', t: '한 철 내가 일하러 간다', gain: `돌 하나 올리면 하루 품삯 ${HWA.lift}냥 · 하나 다듬으면 ${HWA.dress}냥 — 일한 만큼 받는다 · 돌 다듬는 솜씨를 배운다`, lose: '여름 김매기는 식구에게 맡긴다', risk: '고된 일이지만 다치는 일은 없다 · 늦었다고 곤장을 맞지도 않는다', note: '솜씨로 사는 집으로 가는 길' },
      { k: 'fam', def: true, ic: '👦', t: `식구를 보낸다 — ${w ? `${w.name}(${wa}살)` : '보낼 식구가 없다'}`, gain: `철 끝에 품삯 ${wpay}냥 · ${w ? w.name + jo2(w.name, '이', '가') : '식구가'} 돌 다듬는 솜씨를 배워 온다`, lose: `${w ? w.name : '그 식구'}의 일손이 한 철 빈다`, note: '나는 집에서 농사를 돌본다', off: w ? '' : '열네 살 넘은 식구가 없다' },
      { k: 'no', ic: '🌾', t: '안 간다 — 농사에 힘쓴다', gain: '김을 꼼꼼히 매면 가을에 논마다 쌀 +1섬', lose: '품삯은 없다', note: '그대로 농사짓는 집' }],
    hist: '<small>교과서 밖 이야기</small> — 정조 임금 때 수원에 화성을 쌓으며 일꾼에게 품삯을 주었다고 한다', made: '일터 자리(우리 고을 남쪽 강가) · 품삯 값 · 이름 · <small>교과서 밖 이야기</small>: 수원 화성을 쌓은 일 · 품삯 · 들어 올리는 틀(거중기)은 사회 5-2 지도서에 없다',
    onPick: (k) => { S.c3 = k; S.log.push(C_NAME.c3[k]); if (k === 'fam' && w) { w.job = 'hwa'; w.mine = true; S.hwaFam = w.name; } if (k === 'no') S.farmOnly = true; back(); say(k === 'go' ? '들 남쪽 강가 화성 쌓는 터로 — 먼저 역소에 이름을 올리자(김매기는 식구가 한다)' : k === 'fam' ? `${w.name}${jo2(w.name, '이', '가')} 화성 쌓는 터로 간다 — 한 철 품삯을 받아 온다` : '올여름은 논에 힘을 쏟는다', null, 4.4); } }); }
function liftDone() { const bonus = (S.rhyGoodJob || 0) >= 3 ? 1 : 0, pay = HWA.lift + bonus, b = LIFTB[S.hwaLift]; S.hwaLift++; S.coin += pay; S.hwaPay += pay; hwaRig.lift = 0; if (b) b.m.visible = true;
  SFX.coin(); SFX.good(); ring(STONE0[0], 203.5, 6, 0xffcf4d); talk(hwaFolk.official, `돌 하나 올렸구려 — 오늘 품삯 ${pay}냥이오.`, 3.6); talk(hwaFolk.wheel, '영차! 잘 올라갔소!', 2.6);
  say(`돌을 성벽 위로 올렸다 — 하루 품삯 ${pay}냥${bonus ? '(박자를 잘 맞춰 1냥 더)' : ''} · 1대 부역에는 품삯이 없었다`, null, 3.8); hud(); }
function dressDone() { S.hwaDress++; S.coin += HWA.dress; S.hwaPay += HWA.dress; SFX.coin(); noise(0.12, 0.25, 2400); ring(DRESS[0], DRESS[1] + 2.4, 4, 0xe8e0d0); const sk = !S.stoneSkill && S.hwaDress >= HWA.skillN;
  if (sk) { S.stoneSkill = true; S.log.push('화성 쌓는 터에서 돌 다듬는 솜씨를 배웠다 🪨 — 솜씨로 사는 길이 생겼다'); SFX.win(); talk(hwaFolk.dressers[0], '이제 제법이오! 그 솜씨면 어디 가도 밥은 먹겠소.', 4); }
  say(sk ? '돌 다듬는 솜씨가 붙었다 🪨 — 석수가 「이제 제법이오」 한다(솜씨로 사는 길)' : `돌 하나를 반듯하게 다듬었다 — 품삯 ${HWA.dress}냥`, null, 3.6); hud(); }
function openPayCard() { S.mode = 'choice'; S.choiceKind = 'pay'; S.payShown = 1; const g = S.g1duty || {}, known = g.duty != null;
  const line = '1대에는 끌려가 곤장을 맞았다 — 이번엔 일한 만큼 품삯을 받았다'; S.log.push(line);
  compareCard($('chc'), { title: '🏯 화성 일 셈 — 1대의 부역과 견주면', head: `«${line}»`,
    left: { h: '1대 · 영조 임금 때 — 부역', rows: ['관아가 부르면 <b>끌려 나갔다</b>', '품삯은 <b>한 푼도 없었다</b>', '늦으면 <b>곤장</b>을 맞고 벌금까지', '양반은 나오지 않았다', known ? `우리 집 1대 — 부역 ${g.duty}번 · 곤장 ${g.flog}번` : '우리 집 1대 — 여름마다 길 닦기에 불려 나갔다'] },
    right: { h: '2대 · 정조 임금 때 — 화성 일', rows: [S.c3 === 'go' ? `내가 돌을 <b>${S.hwaLift}</b>번 올리고 <b>${S.hwaDress}</b>개 다듬었다` : `${S.hwaFam || '식구'}${jo2(S.hwaFam || '식구', '이', '가')} 한 철 돌을 나르고 다듬었다`, `품삯 <b>${S.hwaPay}냥</b> — 일한 만큼 날마다 셈`, '늦어도 곤장은 없다', S.stoneSkill || S.c3 === 'fam' ? '🪨 돌 다듬는 솜씨를 배웠다' : '솜씨는 아직 — 돌을 셋 넘게 다듬어야'] },
    foot: '<small>교과서 밖 이야기</small> — 정조 임금 때 수원 화성을 쌓으며 일꾼에게 품삯을 주었다고 전한다. 무거운 돌은 바퀴와 도르래가 달린 들어 올리는 틀(거중기)로 올렸다고 한다',
    made: '꾸민 것 — 일터 자리(우리 고을 남쪽 강가) · 품삯 값 · 틀의 모양(우리가 만든 막대 · 바퀴 · 밧줄)', btn: '가을로', onOk: () => back() }); }
function openChoice4() { S.mode = 'choice'; S.choiceKind = 'c4'; const kids = (S.fam || []).filter((m) => m.role !== 'sp' && ageOf(m, S.year) <= 15), lp = paddies().find((p) => p.owner === 'lord') || bestFree(), shc = Math.min(C4.show, S.coin);
  choiceCard($('chc'), { title: '🎭 2대 넷째 해 봄 — 구경과 글', lead: `지난해에 번 돈이 있다 — 엽전 ${S.coin}냥${S.debt ? ` (빚 ${S.debt}냥)` : ''}. 어디에 쓸까? 여름엔 읍내 장터에 탈놀이패와 전기수(이야기책 읽어 주는 사람)가 온단다.`,
    opts: [{ k: 'seodang', def: S.coin >= C4.seodang && kids.length > 0, ic: '📖', t: '아이들을 서당에 보낸다', gain: `훈장님께 사례 ${C4.seodang}냥 — ${kids.map((m) => m.name).join(' · ') || '아이'} 글 +1, 올해 내내 서당 · 글을 알면 3대에 문서를 읽는다`, lose: '아이 일손이 한 해 빈다', off: S.coin < C4.seodang ? `엽전 ${C4.seodang}냥은 있어야` : !kids.length ? '서당 갈 나이의 아이가 없다' : '' },
      { k: 'show', def: !(S.coin >= C4.seodang && kids.length > 0), ic: '🎭', t: '한글 소설과 탈놀이를 구경한다', gain: `구경 값 ${shc}냥 — 이웃과 어울려 🤝 인심 +1 · 식구가 웃으니 올해는 덜 앓는다 · 놀이판에서 엿을 더 얻는다`, lose: '살림은 늘지 않는다', note: '서민들 사이에 퍼진 놀이' },
      { k: 'land', ic: '🚩', t: `논을 산다 (${P_LORD}냥)`, gain: '양반댁 논 한 배미가 우리 것이 된다 — 반을 안 내도 된다', lose: `엽전 ${P_LORD}냥`, off: SLV() ? '노비는 땅 문서에 이름을 못 쓴다 — 먼저 노비에서 벗어나야' : S.coin < P_LORD ? `엽전 ${P_LORD}냥은 있어야(지금 ${S.coin}냥)` : !lp ? '살 수 있는 논이 없다' : '' },
      { k: 'trade', ic: '🏪', t: '장사 밑천 — 포구에 작은 가게', gain: `밑천 ${C4.shop}냥으로 포구 큰 장에 가게를 낸다 — 철마다 돈이 들어온다 · 장사하는 집으로 가는 길`, lose: `엽전 ${C4.shop}냥`, risk: '가게 돈은 포구에 가서 거둔다(안 가면 해 끝에 식구가 가져온다)', off: S.coin < C4.shop ? `엽전 ${C4.shop}냥은 있어야(지금 ${S.coin}냥)` : '' }],
    hist: '판소리 · 탈놀이 · 한글 소설이 서민들 사이에 퍼졌다 · 서당에서 아이들이 글을 배웠다', made: '값 · 가게 · 이름',
    onPick: (k) => { S.c4 = k; S.log.push(C_NAME.c4[k]);
      if (k === 'seodang') { S.coin -= C4.seodang; for (const m of kids) { m.edu += 1; m.job = 'seodang'; m.mine = true; } }
      else if (k === 'show') { S.coin -= shc; S.favor = Math.min(6, S.favor + 1); S.cheerY = S.year; }
      else if (k === 'land' && lp) { S.coin -= P_LORD; lp.owner = 'me'; lp.farmer = 'me'; lp.rent = null; S.boughtY = (S.boughtY || 0) + 1; S.stats.boughtLord = (S.stats.boughtLord || 0) + 1; ring(lp.cx, lp.cz, 10, 0xffcf4d); drawPlot(lp); }
      else if (k === 'trade') { S.coin -= C4.shop; S.shop = 1; S.shopTill = 0; }
      back(); say(k === 'seodang' ? '아이들을 서당에 보냈다 — 하늘 천 따 지…' : k === 'show' ? '여름 장날이 기다려진다 — 탈놀이와 한글 소설!' : k === 'land' ? '논 한 배미를 샀다 — 우리 논이다' : '포구 큰 장에 우리 가게를 냈다 — 노란 깃발이 우리 가게', null, 4); } }); }
function openSeonbi(late) { S.mode = 'choice'; S.choiceKind = 'seonbi'; if (!late) talk(seonbi, '자네는 농사를 어떻게 짓나?', 4); const alt = S.bo >= 6 ? 'geoleum' : 'sucha';
  choiceCard($('chc'), { title: '🧑‍🏫 고을에 온 선비', lead: (late ? '봄에 정자나무 아래서 못 만난 선비가, 고을을 떠나기 전에 우리 집 사립문 앞에 들렀다.' : '갓 쓴 선비가 정자나무 그늘에서 책을 덮고 묻는다.') + ' 「나는 책만 읽지 않고, 농사짓는 사람들의 형편을 살피러 다니네. <b>자네는 농사를 어떻게 짓나?</b>」',
    opts: [{ k: 'mo', ic: '🌱', t: '「모를 길러 옮겨 심습니다」', gain: `선비: 「모내기는 물이 목숨이지」 → ${LEARN.sucha.ic} ${LEARN.sucha.t}를 배운다 — ${LEARN.sucha.d}`, lose: '거름 이야기는 다음에' },
      { k: 'fert', ic: '🍂', t: '「거름은 조금만 줍니다」', gain: `선비: 「땅도 먹어야 힘을 쓰네」 → ${LEARN.geoleum.ic} ${LEARN.geoleum.t}를 배운다 — ${LEARN.geoleum.d}`, lose: '수차 이야기는 다음에' },
      { k: 'rent', def: true, ic: '📜', t: '「남의 논을 빌려 짓습니다」', gain: `선비: 「농사짓는 사람이 제 땅을 가져야 하네」 → 우리 집에 맞는 것(${LEARN[alt].ic} ${LEARN[alt].t})을 알려 준다`, lose: '선비가 고른다' }],
    hist: '실학 — 백성의 삶과 이어진 현실 문제를 풀려는 학문. 토지 제도를 고쳐 농민 생활을 안정시키자는 학자들이 있었다', made: '선비 · 수차 · 거름 이야기와 그 값',
    onPick: (k) => { S.learn = k === 'mo' ? 'sucha' : k === 'fert' ? 'geoleum' : alt; const L = LEARN[S.learn]; S.log.push(`고을에 온 선비에게 ${L.t}를 배웠다 ${L.ic}`); SFX.good();
      talkCard($('chc'), { title: `${L.ic} 선비에게 배운 것 — ${L.t}`, lines: [['선비', k === 'mo' ? '「모내기는 김매는 품을 덜지만, 가물면 끝장이지. 물레바퀴(수차)를 돌려 낮은 물을 논으로 퍼 올리게.」' : k === 'fert' ? '「풀 · 짚 · 재 · 똥오줌을 한데 모아 썩히면 좋은 거름이 되네. 같은 논에서 더 거둔다네.」' : '「농사짓는 사람이 제 땅을 가져야 나라가 산다고 나는 생각하네. 그건 나라가 할 일이고 — 자네에겐 이것부터 알려 주지.」'], ['선비', `「${L.d} — 이것만은 잊지 말게.」`], ['나', '「고맙습니다, 나리. 올해부터 해 보겠습니다.」']],
        foot: '실학 — 책 속 공부보다 백성 사는 형편을 살피는 공부. 농사 · 땅 제도 · 상공업 · 우리 역사와 지리를 연구했다', made: '선비의 말 · 수차 · 거름 — 꾸민 것', btn: '고맙습니다', onOk: () => { back(); say(`${L.ic} ${L.t} — ${L.d}`, null, 4); } }); S.mode = 'choice'; S.choiceKind = 'ok'; } }); }
function talDone() { S.sawTal = 1; S.talGood = S.rhyGoodJob || 0; const good = S.talGood >= 4; if (good) S.favor = Math.min(6, S.favor + 1); SFX.win(); S.log.push(`장터에서 탈놀이를 보았다 — 말뚝이가 양반을 놀리자 구경꾼들이 껄껄 웃었다${good ? ' (박자를 잘 맞춰 놀이패와 함께 어깨춤을 추었다 🤝)' : ''}`);
  S.mode = 'choice'; S.choiceKind = 'ok'; talkCard($('chc'), { title: '🎭 탈놀이 한 마당', lines: [['말뚝이', '「쉬이— 양반 나오신다! 에헴, 에헴!」'], ['양반 탈', '「이놈 말뚝아, 길을 비켜라! 내 갓이 어디 갔느냐?」'], ['말뚝이', '「갓은 나으리 머리 위에 있소. 헛기침만 하시니 그것도 모르시지!」'], ['구경꾼', `「얼쑤! 하하하!」${good ? ' — 박자 맞춰 같이 어깨춤을 추니 놀이패가 엿을 한 가락 준다' : ''}`]],
    foot: '탈놀이 — 탈을 쓰고 춤을 추는 연극. 양반을 비꼬거나 세상의 잘못을 꼬집어 서민에게 인기가 많았다 · 판소리도 소리꾼과 북 치는 사람, 구경꾼이 어울려 즐겼다', made: '탈놀이패의 말과 차림 — 꾸민 것', btn: '놀이판을 나선다', onOk: () => back() }); }
function jeonDone() { S.sawJeon = 1; SFX.good(); const ok = (S.fam || []).find((m) => m.role === 'kid'); S.log.push('장터에서 전기수가 읽어 주는 한글 소설을 들었다 — 글을 몰라도 이야기를 즐겼다');
  if (ok && ok.edu < EDU_NEED && S.c4 !== 'seodang') { ok.job = 'seodang'; ok.mine = true; S.log.push(`${ok.name}이 「나도 글을 배우고 싶어요」 했다 — 다음 철엔 서당에 보내 보자`); }
  S.mode = 'choice'; S.choiceKind = 'ok'; talkCard($('chc'), { title: '📖 전기수의 한글 소설', lines: [['전기수', '「옛날 어느 고을에, 가난하지만 마음 고운 아이가 살았는데…」'], ['전기수', '「…그 아이가 마침내 큰 고개를 넘으려는 순간!」 (책을 탁 덮는다)'], ['구경꾼', '「아이고, 거기서 멈추면 어떡하오! 뒷이야기는?」 (엽전이 멍석에 떨어진다)'], [ok ? ok.name : '아이', '「나도 글을 배워서 뒷이야기를 읽고 싶어요!」']],
    foot: '한글 소설 — 여러 신분의 사람이 나오고 서민의 바람이 담겼다. 전기수가 사람들을 모아 읽어 주어 글 모르는 사람도 즐겼다', made: '이야기 내용 · 멈추는 대목 · 엽전 — 꾸민 것', btn: '멍석에서 일어난다', onOk: () => back() }); }
function openChoice5() { S.mode = 'choice'; S.choiceKind = 'c5'; const p = price('town'), spare = Math.max(0, S.rice - FOOD), nbN = (S.knocks || []).length;
  choiceCard($('chc'), { title: '🍚 2대 다섯째 해 겨울 — 흉년', lead: `가뭄으로 고을 사람 모두 거둔 것이 적다. 곳간 ${S.rice}섬(겨울 양식 ${FOOD}섬) · 엽전 ${S.coin}냥 · 읍내 쌀값이 한 섬 <b>${p}냥</b>으로 뛰었다. 이웃 ${nbN}집이 걱정이다.`,
    opts: [{ k: 'open', def: true, ic: '🏠', t: '곳간을 연다', gain: '문을 두드리는 이웃에게 쌀을 나눈다 — 🤝 인심이 오르고, 이웃이 오래 기억한다', lose: `한 집에 쌀 한 섬씩(${nbN}집이면 ${nbN}섬) — 곳간 자루가 하나씩 준다 · 우리 양식이 빠듯해진다`, note: '죽을 쑤어 아껴 먹으면 버틴다 · 3대까지 이어지는 일' },
      { k: 'sell', ic: '🪙', t: '쌀값이 오를 때 판다', gain: `남는 쌀을 비싼 값(한 섬 ${p}냥)에 판다${spare ? ` — ${spare}섬이면 ${spare * p}냥` : ''}`, lose: '🤝 인심 −1 — 이웃이 서운해한다', risk: '문을 두드리는 이웃을 그냥 돌려보내게 될 수도' },
      { k: 'shut', ic: '🚪', t: '문을 닫는다', gain: '우리 식구 양식은 넉넉하다', lose: '🤝 인심 −1 — 이웃이 문 앞에서 돌아간다', risk: '사립문 밖 줄은 그대로다 — 빈손으로 돌아간 집을 3대가 기억한다' }],
    hist: '「농사짓는 사람이 잘살아야 한다」고 말한 학자들이 있었다 — 백성의 삶과 이어진 문제를 풀려는 학문(실학)', made: '흉년의 곳간 · 쌀값 · 이웃이 문을 두드리는 일 (다치거나 굶는 모습은 없다)',
    onPick: (k) => { S.c5 = k; S.log.push(C_NAME.c5[k]); S.memory = { ...(S.memory || {}), c5: k, openedGranary: k === 'open' }; if (k !== 'open') S.favor = Math.max(0, S.favor - 1); back(); say(k === 'open' ? '곳간을 열기로 했다 — 이웃이 문을 두드리면 사립문 안 고리로' : k === 'sell' ? `쌀값이 올랐다 — 남는 쌀을 읍내에 한 섬 ${p}냥에 팔자` : '문을 닫고 우리 식구 양식을 지킨다', null, 4.2); } }); }
function giveRice(q, who) { const n = NB[q.k]; if (S.rice < 1) { if (who) { q.st = 'left'; talk(n.mesh, '…곳간이 비었구려. 괜찮소.', 3.6); return; } SFX.bad(); say('곳간이 비었다 — 내줄 쌀이 없다', null, 2.4); S.workKey = 'x'; return; }
  S.rice -= 1; q.st = 'given'; S.gaveN = (S.gaveN || 0) + 1; n.rel = Math.max(n.rel || 0, 1); S.favor = Math.min(6, S.favor + 1); n.bowT = 2.6; n.chatT = 3; n.cool = 14;
  talk(n.mesh, pick(['이 은혜는 잊지 않겠소. 손주들한테도 말해 두리다.', '살았소… 이 쌀로 아이들 죽을 쑤겠소.', '흉년에 곳간을 열어 주다니 — 고맙소, 고맙소.']), 4.4); SFX.good(); ring(GIVE[0], GIVE[1], 4, 0x7ad65a);
  S.memory = { ...(S.memory || {}), openedGranary: true, gave: [...((S.memory && S.memory.gave) || []), q.k] }; S.log.push(`흉년 겨울, 문을 두드린 ${n.name}네에 ${who ? who + jo2(who, '이', '가') + ' ' : ''}쌀 한 섬을 나눠 주었다`); say(`${who ? who + jo2(who, '이', '가') + ' ' : ''}${n.name}네에 쌀 한 섬을 내주었다 — 이웃이 오래 기억한다`, null, 3.4); hud(); }
const knPend = () => G2() && S.year === 5 && S.season === 3 && (S.knocks || []).some((q) => q.st === 'home' || q.st === 'come' || (S.c5 !== 'open' && q.st === 'wait'));   /* 흉년 겨울: 이웃이 다 다녀가기 전엔 철을 못 넘긴다 */
function knocksTick(dt) { if (!(G2() && S.year === 5 && S.season === 3)) return;
  for (const q of S.knocks || []) { const n = NB[q.k]; if (n.gone) { if (q.st !== 'left' && q.st !== 'given') q.st = 'left'; continue; }
    if (q.st === 'home' && S.st >= q.at) q.st = 'come';
    if (q.st === 'wait') { q.w += dt; if (S.c5 === 'open' && q.w > 13 && !(S.workKey || '').startsWith('give')) { const sp = (S.fam || []).find((m) => m.role === 'sp' && !m.ill) || (S.fam || [])[0]; giveRice(q, sp ? sp.name : '식구'); }
      else if (S.c5 !== 'open' && q.w > 15) { q.st = 'left'; S.memory = { ...(S.memory || {}), turned: [...((S.memory && S.memory.turned) || []), q.k] }; talk(n.mesh, S.c5 === 'sell' ? '…쌀값이 금값이라더니. 알겠소.' : '…알겠소. 폐를 끼쳤소.', 4); say(`${n.name}네가 빈손으로 돌아갔다`, null, 3); } } }
  if (!S.kingNews && S.st > SLEN[3] * 0.62) { S.kingNews = 1; S.log.push('한양에서 임금이 돌아가셨다는 소식이 왔다'); say('겨울 끝 무렵 — 한양에서 임금이 돌아가셨다는 소식이 왔다', null, 4.6); } }
/* 박자 놀이(거중기 「영차」 · 탈놀이 「덩」): 가만히 서 있으면 일은 저절로 되고, 박자에 맞춰 누르면 빨라진다(스페이스 · 단추 · 화면 단추) */
const RHY = { on: false, ph: 0, cool: 0, fxT: 0, kind: '', spPrev: false };
function rhyTick(dt, j) { const el = $('rhy'), on = !!(j && j.rhy && !S.moving && S.mode === 'play' && S.workT > 0);
  if (on !== RHY.on) { RHY.on = on; el.style.display = on ? 'block' : 'none'; if (on) { RHY.kind = j.rhy; RHY.ph = 0.05; const how = ctl.isTouch ? '단추를 누른다' : '스페이스 또는 단추'; el.querySelector('.rlab').innerHTML = j.rhy === 'lift' ? `⛏ 동그라미가 <b>초록 칸</b>에 올 때 「영차!」 — ${how}` : `🥁 북이 「덩」 — 동그라미가 <b>초록 칸</b>에 올 때 「얼쑤!」 — ${how}`; $('rhyB').textContent = j.rhy === 'lift' ? '영차!' : '얼쑤!'; } }
  const sp = !!ctl.keys.Space; if (!on) { RHY.spPrev = sp; S.rhyTap = false; return; }
  const T = RHY.kind === 'lift' ? 1.15 : 0.85, p0 = RHY.ph; RHY.ph = (RHY.ph + dt / T) % 1; RHY.cool -= dt; RHY.fxT -= dt;
  if (p0 < 0.5 && RHY.ph >= 0.5) { if (RHY.kind === 'lift') tone(150, 110, 0.18, 'triangle', 0.08); else SFX.drum(0.22); }
  const tap = S.rhyTap || (sp && !RHY.spPrev); RHY.spPrev = sp; S.rhyTap = false;
  if (tap && RHY.cool <= 0) { RHY.cool = 0.28; const good = Math.abs(RHY.ph - 0.5) < 0.13, fx = el.querySelector('.rfx');
    if (good) { S.workT += j.need * 0.16; S.rhyGoodJob = (S.rhyGoodJob || 0) + 1; fx.textContent = RHY.kind === 'lift' ? `영차! ×${S.rhyGoodJob}` : `얼쑤! ×${S.rhyGoodJob}`; fx.className = 'rfx good'; tone(660, 880, 0.1, 'triangle', 0.12); if (RHY.kind === 'lift' && Math.abs(RHY.ph - 0.5) > 0.085) { fx.textContent = `아슬아슬! 영차! ×${S.rhyGoodJob}`; TV.sway = Math.max(TV.sway, 0.12); TV.edgeN = (TV.edgeN || 0) + 1; } }   /* 채우기 3: 가장자리에서 맞추면 「아슬아슬」 · 돌이 흔들린다 */
    else { fx.textContent = RHY.ph < 0.5 ? '조금 빨랐다' : '조금 늦었다'; fx.className = 'rfx miss'; if (RHY.kind === 'lift') { TV.sway = Math.max(TV.sway, 0.22); sndT(() => tone(120, 90, 0.22, 'sawtooth', 0.04)); } }
    RHY.fxT = 0.8; }
  if (RHY.fxT <= 0) el.querySelector('.rfx').className = 'rfx';
  el.querySelector('.rdot').style.left = (RHY.ph * 100).toFixed(1) + '%'; }
/* 화성 쌓는 터 · 놀이판 · 선비 · 가게 · 수차 — 보이기와 움직임 */
function hwaVis(dt) { const on = (G2() && S.year >= 3) || G3(), y3 = G2() && S.year === 3, done = on && (S.year >= 4 || G3()), key = `${on}|${y3}|${done}`, t = S.t;   /* 3대: 할아버지 때 다 쌓은 성벽 */
  if (hwaVis.k !== key) { hwaVis.k = key; for (const m of HWAG) m.visible = on; for (const m of HWA3) m.visible = y3; for (const m of HWA4) m.visible = done; }
  for (let i = 0; i < LIFTB.length; i++) { const v = on && (done || i < S.hwaLift); if (LIFTB[i].m.visible !== v) LIFTB[i].m.visible = v; }
  if (!y3) return;
  const lj = (S.workKey || '').startsWith('hlift') && !S.moving && S.mode === 'play' ? clamp(S.workT / 7, 0, 1) : 0; hwaRig.lift += (lj - hwaRig.lift) * Math.min(1, dt * 6);
  const sy = 0.45 + hwaRig.lift * 2.75; hwaRig.stone.position.y = sy; hwaRig.stone.visible = S.hwaLift < HWA.liftN; const top = 6.62, bot = sy + (hwaRig.hookTop || 0.43); hwaRig.rope.position.set(0, (top + bot) / 2, 0); hwaRig.rope.scale.y = Math.max(0.05, top - bot); hwaRig.wheel.rotation.x = -hwaRig.lift * 9;
  const wk = hwaFolk.wheel; walkAnim(wk, 0, false); workPose(wk, lj > 0 ? 'dig' : null, t * 1.3, dt);
  hwaFolk.dressers.forEach((m, i) => { walkAnim(m, 0, false); workPose(m, 'dig', t * 1.6 + i * 1.7, dt); });
  { const dj = (S.workKey || '').startsWith('hdress') && !S.moving ? S.workT / 4.2 : 0; if (hwaRig.dressR) { hwaRig.dressR.visible = !(dj > 0.5); hwaRig.dressB.visible = dj > 0.5; } else hwaRig.dressB.material.color.setHex(dj > 0.5 ? 0xc8c0b0 : 0xa8a090); }
  for (const C of hwaFolk.carriers) { const m = C.m; C.t += dt; const ph = C.t % 15, A = [196 - C.i * 1.2, 191.2 + C.i * 0.8], B = [178 + C.i * 7, 200.4]; let x, z, mv = true;
    if (ph < 6) { x = lerp(A[0], B[0], ph / 6); z = lerp(A[1], B[1], ph / 6); } else if (ph < 7.5) { x = B[0]; z = B[1]; mv = false; } else if (ph < 13.5) { x = lerp(B[0], A[0], (ph - 7.5) / 6); z = lerp(B[1], A[1], (ph - 7.5) / 6); } else { x = A[0]; z = A[1]; mv = false; }
    const dx = x - m.position.x, dz = z - m.position.z; if (mv && Math.hypot(dx, dz) > 1e-3) m.rotation.y = Math.atan2(dx, dz); m.position.set(x, 0, z); C.st.visible = ph < 7; walkAnim(m, t * 8 + C.i * 2, mv); }
  if (!S.hwaSeen && dist(S.px, S.pz, 152, 194) < 18) { S.hwaSeen = 1; say('화성 쌓는 터다 — 성벽이 올라가고, 바퀴 달린 틀로 무거운 돌을 들어 올린다(교과서 밖 이야기)', null, 4.4); if (S.hwaFam) { const m = (S.fam || []).find((f) => f.name === S.hwaFam); if (m) talk(FAM_M[m.id], '여기선 일한 만큼 품삯을 줘요! 돌 다듬는 것도 배워요.', 4); } } }
function cultureVis(dt) { const t = S.t, g2 = G2(), gl = GL(), talOn = g2 && S.year === 4 && S.season === 1, sbOn = g2 && S.year === 4 && S.season === 0;
  if (cultureVis.k !== `${talOn}|${sbOn}|${gl && !!S.shop}|${gl && S.learn === 'sucha'}|${S.gen}`) { cultureVis.k = `${talOn}|${sbOn}|${gl && !!S.shop}|${gl && S.learn === 'sucha'}|${S.gen}`; for (const m of TALG) m.visible = talOn; seonbi.visible = sbOn; for (const m of SHOPG) m.visible = gl && !!S.shop;
    suchaM.visible = gl && S.learn === 'sucha'; if (suchaM.visible) { const p = paddies().find((q) => q.wet) || paddies()[0]; if (p) suchaM.position.set(p.x0 - 1.1, 0, p.z0 + 3); } }
  if (suchaM.visible) (suchaM.userData.wh || suchaM).rotation.x = -t * 0.8;
  if (sbOn) { walkAnim(seonbi, 0, false); workPose(seonbi, S.choiceKind === 'seonbi' ? 'haggle' : null, t, dt); }
  if (!talOn) return; const F = talFolk, play = (S.workKey || '') === 'tal' && !S.moving, k = play ? clamp(S.workT / 9, 0, 1) : 0, beat = play ? Math.max(0, Math.cos((RHY.ph - 0.5) * Math.PI * 2)) : Math.max(0, Math.sin(t * 3.6));
  [[F.malttugi, 1, 0], [F.yb, -0.7, Math.PI]].forEach(([m, w, a0], i) => { const a = a0 + t * w * (play ? 1.1 : 0.5), r = 1.6 + i * 0.3; m.position.set(TALC[0] + Math.cos(a) * r, beat * (i ? 0.12 : 0.28), TALC[1] + Math.sin(a) * r * 0.8); m.rotation.y = Math.sin(t * 1.7 + i * 2) * 0.7; walkAnim(m, t * 7, true); const u = m.userData; u.armL.rotation.x = -2.5 + Math.sin(t * 4 + i) * 0.5; u.armR.rotation.x = -2.2 + Math.cos(t * 4 + i) * 0.6; u.armL.rotation.z = 0.5; u.armR.rotation.z = -0.5; });
  for (const m of [F.drum, F.jang]) { const u = m.userData; u.armR.rotation.x = -1.2 - beat * 0.8; u.armL.rotation.x = -1.0 - (1 - beat) * 0.5; }
  F.ring.forEach((m, i) => { m.position.y = play && beat > 0.85 && i % 2 ? 0.12 : 0; const u = m.userData; if (play && k > 0.3) { u.armL.rotation.x = u.armR.rotation.x = -2.6 + Math.sin(t * 6 + i) * 0.3; } else { u.armL.rotation.x = u.armR.rotation.x = 0; } });
  { const u = F.reader.userData; u.armR.rotation.x = -0.9 + Math.sin(t * 2.4) * 0.25; u.armL.rotation.x = -0.9; }
  if (play) { const L = [[0.04, F.malttugi, '쉬이— 양반 나오신다! 에헴, 에헴!'], [0.3, F.yb, '이놈 말뚝아, 길을 비켜라!'], [0.56, F.malttugi, '헛기침 소리에 길이 다 막혔소, 나으리!'], [0.8, F.ring[2], '얼쑤! 잘한다!']]; for (const [at2, m, tx] of L) if (k >= at2 && !S.said['tl' + at2]) { S.said['tl' + at2] = 1; talk(m, tx, 2.8, 3.6); } }
  const lj = (S.workKey || '') === 'jeon' && !S.moving ? clamp(S.workT / 6.5, 0, 1) : 0; if (lj > 0) { const L = [[0.05, '옛날 어느 고을에, 가난하지만 마음 고운 아이가 살았는데…'], [0.5, '…그 아이가 마침내 큰 고개를 넘으려는 순간!'], [0.86, '— 뒷이야기는 다음 장날에!']]; for (const [at2, tx] of L) if (lj >= at2 && !S.said['jn' + at2]) { S.said['jn' + at2] = 1; talk(F.reader, tx, 2.8, 2.2); } } }
/* 1대 기록 → 2대 출발(A-3 「2대의 출발은 앞 대의 끝이 정한다」) */
function startGen2() { const line = readLine(), g1 = line.gens.find((g) => g.gen === 1); if (!g1) return false;
  const A = g1.assets || {}, H = g1.heir || {}, lost = !!(A.nobi || A.fled), rec = {}; for (const r of g1.nb || []) rec[r.k] = r;
  S.mode = 'title'; S.start = (A.own | 0) > 0 && !lost ? 'jajak' : 'sojak'; newGame(); S.gen = 2; R = rng(seed0 * 13 + 5);
  const slv = !!(A.nobi || A.slave) && !A.freed, own = lost ? 0 : clamp(A.own | 0, 0, 6), farm = clamp(Math.max(lost ? (slv ? 2 : 1) : A.farm | 0, own, 1), 1, 8);
  /* 이웃 세 집안의 2대(A-12): 땅을 잃었거나 우리가 논을 사들인 집의 아들은 포구에서 짐을 지거나 우리 집 머슴으로 */
  S.nbNames = {}; S.porter = null; let servantK = null; const nbTxt = [];
  for (const k in NB) { const n = NB[k], r = rec[k] || {}, n2 = NB2[k], lostLand = !!(r.gone || r.nobi || r.servant);
    n.rel = r.rel || 0; n.method = 'mo'; n.trouble = false; n.coin = k === 'B' ? 90 : 25; n.gone = lostLand; n.name = n.rel < 0 && !lostLand ? n2.old : n2.name; S.nbNames[k] = n.name; n.mesh.visible = !n.gone;
    if (r.servant && !servantK) servantK = k; else if ((lostLand || n.rel < 0) && !S.porter) S.porter = { k, son: n2.son, dad: n2.dad, rel: n.rel };
    nbTxt.push(r.servant ? `${n2.dad}네 — 1대에 땅을 다 잃고 우리 집 머슴이 되었다. 이제 아들 <b>${n2.son}</b>이 우리 집 김매기를 거든다.` : r.nobi ? `${n2.dad}네 — 1대에 빚 문서를 쓰고 양반댁 노비가 되었다. 아들 <b>${n2.son}</b>은 포구에서 짐을 진다.` : r.gone ? `${n2.dad}네 — 1대에 고을을 떠났다. 아들 <b>${n2.son}</b>은 포구로 돌아와 짐을 진다.` : n.rel < 0 ? `${n2.dad}네 — 1대에 우리가 그 집 논을 사들였다. 늙은 ${n2.old}은 남은 논을 짓고, 아들 <b>${n2.son}</b>은 포구에서 품을 판다.` : n.rel > 0 ? `${n2.dad}네 — 1대에 쌀을 꾸어 준 집. 아들 <b>${n2.son}</b>이 논을 잇고, 우리 집을 고맙게 여긴다.` : `${n2.dad}네 — 아들 <b>${n2.son}</b>이 논을 이었다.`); }
  /* 논: 1대 끝의 「내 것 · 짓는」 수를 다시 세운다(내 논이던 자리 → 사들인 이웃 논 → 양반댁 논 차례) */
  for (const p of plots) { p.owner = p.owner0; p.farmer = p.owner0 === 'lord' ? null : p.owner0; p.rent = null; p.keep = false; resetPlot(p); p.barley = null; p.bRow = null; }
  for (const k in NB) if (NB[k].gone) for (const p of plots) if (p.owner0 === k) { p.owner = 'lord'; p.farmer = null; }
  const pad = plots.filter((p) => p.kind === 'paddy'), boughtL = Object.keys(rec).filter((k) => (rec[k].rel || 0) < 0).map((k) => pad.find((p) => p.owner0 === k)).filter(Boolean);
  const cand = [...pad.filter((p) => p.owner0 === 'me'), ...boughtL, ...pad.filter((p) => p.owner === 'lord' && p.owner0 !== 'me' && !boughtL.includes(p)).sort((a, b) => (b.wet - a.wet) || (a.cx - b.cx))];
  cand.forEach((p, i) => { if (i < own) { p.owner = 'me'; p.farmer = 'me'; } else if (p.owner0 === 'me' || boughtL.includes(p)) { p.owner = 'lord'; p.farmer = 'me'; p.rent = 'half'; p.keep = true; } });
  let fm = pad.filter((p) => p.farmer === 'me').length; for (const p of pad.filter((p) => p.owner === 'lord' && !p.farmer).sort((a, b) => (b.wet - a.wet) || (a.cx - b.cx))) { if (fm >= farm) break; p.farmer = 'me'; p.rent = 'half'; p.keep = true; fm++; }
  const hAge = H.age || 30;
  Object.assign(S, { year: 1, season: 0, rice: 4 + (own >= 2 ? 2 : 0), coin: clamp(Math.round((A.coin | 0) * 0.6) + 10, 10, 120), debt: (A.debt | 0) > 0 ? Math.min(50, Math.round(A.debt * 0.7)) : 0, ox: !!A.ox && !lost, yangban: !!A.yangban && !lost,
    favor: clamp((A.favor | 0) + (H.skill === 'jip' ? 1 : 0), 0, 5), cloth: Math.min(A.cloth | 0, 2), bo: clamp(A.bo | 0, 0, 6), knowMo: true, nursery: true, droughtYears: [5], goodYear: 0, g1duty: { duty: A.duty, flog: A.flog },
    meName: H.name || '삼돌', meGirl: !!H.girl, meSkill: H.skill || 'jip', meSkillT: H.skillT || '🤝 이웃과 잘 지낸다', meAge: hAge, label1: g1.label, servant: servantK ? NB[servantK].name : null, ships: [], y2: [] });
  S.fam = FAMILY2({ girl: !!H.girl, age: hAge }); famPlace(); S.slave = slv; S.ybLine = !!A.ybBorn;   /* A 차례 6: 노비 집안의 2대는 노비로 · 가난한 양반 집안 */
  boG.children.forEach((c, i) => (c.visible = i < S.bo)); canal.visible = canalHead.visible = canal2.visible = canal3.visible = boFoam.visible = S.bo >= 6; for (const m of mulkko) m.visible = S.bo >= 6; if (oxM) oxM.visible = S.ox; if (cartM) cartM.visible = S.ox;
  S.mode = 'g2intro'; for (const p of plots) drawPlot(p); hud();
  const m = plots.filter((p) => p.farmer === 'me' && p.kind === 'paddy').length, o = plots.filter((p) => p.owner === 'me' && p.kind === 'paddy').length, nm = S.meName;
  overlay(`<h1 style="font-size:34px">2대 · 정조 임금 때<br><small style="font-size:22px">${nm}${jo2(nm, '이', '가')} 집을 잇는다</small></h1>
    <p>1대 「${g1.label}」에서 스무 해가 흘렀다. 이제 <b>${nm}(${hAge}살)</b>${jo2(nm, '이', '가')} 「나」다.<br>첫 솜씨 <b>${S.meSkillT}</b> — ${SKILL2[S.meSkill] || ''}</p>${intro6(A)}
    <div class="marks"><span class="${o >= 2 ? 'ok' : ''}">🌾 내 논 ${o} · 짓는 ${m}배미</span><span class="${S.ox ? 'ok' : ''}">🐂 소 ${S.ox ? '있음' : '없음'}</span><span class="${S.coin >= 30 ? 'ok' : ''}">🪙 ${S.coin}냥</span><span class="${S.debt ? '' : 'ok'}">📜 빚 ${S.debt ? S.debt + '냥' : '없음'}</span><span class="${S.favor >= 2 ? 'ok' : ''}">🤝 인심 ${S.favor}</span><span class="${letters() ? 'ok' : ''}">📖 글 ${letters()}</span>${S.bo >= 6 ? '<span class="ok">💧 1대가 쌓은 보</span>' : ''}</div>
    <p class="g2fam">🏠 식구 — ${S.fam.map((f) => `<b>${f.name}</b> ${f.rel} ${f.age0}살`).join(' · ')}</p>
    <p class="g2nb"><b>이웃 세 집안의 2대</b><br>· ${nbTxt.join('<br>· ')}</p>
    <div class="fact">📜 정조 임금 때 — 장시가 전국에 들어서고, 여러 장시를 돌아다니며 장사하는 보부상이 많아졌다. 상평통보가 전국에서 쓰였다. 벼를 거둔 논에 보리를 심어 한 해에 두 번 거두는 집도 늘었다.<br><small style="opacity:.75">꾸민 것 — 이름 · 스무 해 동안의 셈 · 포구 큰 장</small></div>`,
    '2대 첫째 해 봄으로', () => { resumeAudio(); S.mode = 'intro'; S.introT = 0; SFX.season(); });
  return true; }
/* 2대 둘째 해 끝 — 셋째 해(화성 소식)는 다음 차례. 셋째 해 봄에 저장해 두고 첫 화면으로 */
function stopCard() { S.mode = 'stop'; S.year = GEN2_OPEN_YEARS + 1; S.px = HOME[0]; S.pz = HOME[1] + 2; S.carry = null; startSeason(0); S.mode = 'stop'; saveGame();
  const m = paddies().length, o = owned().filter((p) => p.kind === 'paddy').length, Y = S.y2 || [], nm = S.meName;
  const tl = { town: '읍내 장에 팔았다', ship: '배에 실어 한양으로 보냈다' }[S.c1] || '—', t2 = { self: `싼 장에서 사서 비싼 장에 팔았다(${S.tradeGainAll >= 0 ? '+' : ''}${S.tradeGainAll || 0}냥)`, pedd: `보부상에게 맡겼다(${S.tradeGainAll >= 0 ? '+' : ''}${S.tradeGainAll || 0}냥)`, farm: '농사만 지었다' }[S.c2] || '—';
  overlay(`<h1 style="font-size:34px">2대 둘째 해까지 — ${nm}네</h1><p>정조 임금 때 두 해를 살았다 · 곳간 ${S.rice}섬</p>
    <div class="marks"><span class="${o >= 2 ? 'ok' : ''}">🌾 내 논 ${o} · 짓는 ${m}배미</span><span class="${S.ox ? 'ok' : ''}">🐂 소 ${S.ox ? '있음' : '없음'}</span><span class="${S.coin > 0 ? 'ok' : ''}">🪙 ${S.coin}냥</span><span class="${S.debt ? '' : 'ok'}">📜 빚 ${S.debt ? S.debt + '냥' : '없음'}</span><span class="${S.favor >= 2 ? 'ok' : ''}">🤝 인심 ${S.favor}</span><span class="${letters() ? 'ok' : ''}">📖 글 ${letters()}</span></div>
    <p style="text-align:left;font-size:15px;line-height:1.7;background:rgba(255,255,255,.08);border-radius:10px;padding:8px 12px"><b>두 해 동안 고른 것</b><br>· 첫째 해 「포구가 열렸다」 — ${tl}<br>· 둘째 해 「장사」 — ${t2}<br>· 벼 벤 논에 보리 — 심은 논 ${S.boriAll || 0}배미 · 거둔 보리 ${Y.reduce((a, y) => a + (y.boriY || 0), 0)}섬<br>· ⭐ 해마다의 목표 ${Y.map((y) => (y.goal ? '✅' : '▫️')).join('')}</p>
    <p class="stopn">🔒 「2대 셋째 해(화성 소식)부터는 다음 차례에 열린다」<br><small>셋째 해 봄에 저장해 두었다 — 다음 차례가 열리면 첫 화면에서 이어 간다</small></p>
    <div class="fact">📜 <b>장과 돈</b> — 18세기에는 한 고을에 장이 대여섯 곳, 날을 엇갈려 닷새마다 열렸고 18세기 말에는 전국에 천 곳이 넘었다. 보부상이 장과 장을 이었고 상평통보가 전국에서 쓰였다.<br>📜 <b>두 번 거두기</b> — 벼를 거둔 논에 보리를 심어 이듬해 봄에 거두었다. 고추 · 인삼 · 담배처럼 팔려고 짓는 것도 늘었다.<br><small style="opacity:.75">꾸민 것 — 포구 · 배로 쌀을 실어 보내는 장사 · 포구 큰 상인 · 고개 도둑 소문 · 모든 값과 이름</small></div>`,
    '처음 화면으로', () => { S.mode = 'title'; newGame(); for (const p of plots) drawPlot(p); hud(); showTitle(); }); }
/* ───── 3대 · 세도 정치 때(A-9 · A-14 차례 4) — 달라진 고을 · 첫째 해 환곡(모래 고르기) · 둘째 해 땅 세금 문서(틀린 곳 찾기) · 셋째 해 군포 ─────
   교과서 밖 이야기(사회 5-2 지도서에 없음 — ✋ README): 환곡 · 억지로 꿔 주는 쌀 · 모래 · 땅 세금 문서 · 없는 땅 / 묵은 땅 세금 · 갓난아기 · 돌아가신 분 · 달아난 이웃 몫 군포 · 값 · 이름 */
let HAND = null;   /* 지금 열린 손 장면(모래 고르기 · 문서 견주기) — update 에서 tick */
const YEAR_GOAL3 = [
  { t: '억지로 꿔 주는 쌀 — 자루의 모래를 골라내고, 가을에 낼 것(꾼 쌀 값까지)을 제때 낸다', ok: () => !!S.sandDone && S.taxOnTime },
  { t: '땅 세금 문서 — 문서를 보고(따지든 그대로 내든) 세금을 제때 내고, 빚 없이 한 해를 넘긴다', ok: () => !!S.d2 && S.taxOnTime && S.debt === 0 },
  { t: '군포 — 갈수록 무거워지는 군포를 어떻게 할지 정하고, 식구를 지킨다', ok: () => !!S.d3 && (S.d3 === 'leave' || S.taxOnTime) },
  { t: '밤 모임 — 우리 집은 어떻게 할지 정하고, 가을에 낼 것을 제때 낸다', ok: () => !!S.d4 && S.taxOnTime },
  { t: '1862년 — 그 밤에 할 일을 정하고, 식구와 함께 마지막 해를 넘긴다', ok: () => !!S.d5 && S.taxOnTime }];
const nbSack = () => ['A', 'C', 'B'].find((k) => !NB[k].gone && NB[k].rel >= 0) || ['A', 'C', 'B'].find((k) => !NB[k].gone);
const readerName = () => { if (S.meSkill === 'geul') return S.meName; const k = (S.fam || []).find((m) => m.edu >= EDU_NEED); if (k) return k.name; return S.elder && S.elder.read ? `${S.elder.rel} ${S.elder.name}` : ''; };
function preFam3() { if (S.year === 1 && S.season === 0 && !S.d1) { openH1(); return true; } if (S.year === 2 && S.season === 2 && !S.d2) { openH2(); return true; } if (S.year === 3 && S.season === 2 && !S.d3) { openH3(); return true; } if (S.year === 4 && S.season === 1 && !S.d4 && !S.night) return openMeet(); if (S.year === 5 && S.season === 0 && !S.d5 && !S.night) { open1862(); return true; } return false; }
function g3Spring() { if (S.year === 1) say('봄 — 3대의 첫 봄. 그런데 사립문 앞에 새 아전과 포졸이 서 있다…', null, 4.4);
  else if (S.year === 2) { S.baby = BABY3; S.log.push(`막내 ${BABY3}${jo2(BABY3, '이', '가')} 태어났다`); say(`봄 — 막내 ${BABY3}${jo2(BABY3, '이', '가')} 태어났다! 그런데 갓난아기 몫 군포까지 걷는다는 말이 돈다`, null, 4.6); }
  else if (S.year === 3) say('봄 — 군포가 또 오른다는 소문 · 돌아가신 분 몫까지 걷는단다. 여름엔 길손이 정자나무 아래 쉬어 간다', null, 4.6);
  else if (S.year === 4) say('봄 — 넷째 해. 군포가 마흔다섯 냥이란다 · 고을 사람들이 밤마다 수군거린다 — 여름 첫날 밤에 모이자고', null, 4.6);
  else say('봄 — 다섯째 해. 아랫녘 고을들에서 사람들이 횃불을 들었다는 소식이 온다…', null, 4.6); }
function g3Winter() { if (S.meSkill === 'hwa') { S.coin += 6; S.log.push('겨울 — 할아버지께 배운 돌 다듬는 솜씨로 품을 팔아 6냥을 벌었다 🪨'); }
  say(plots.some((p) => p.farmer === 'me' && p.barley === 'sown') ? '겨울 — 벼 벤 논에 보리 싹이 올라왔다. 고을엔 또 누가 떠난다는 말이 돈다' : '겨울 — 벼 벤 논에 아직 보리를 못 심었다. 겨울 첫머리까지는 심을 수 있다', null, 4.6); }
/* 첫째 해 봄 「억지로 꿔 주는 쌀」 */
function openH1() { S.mode = 'choice'; S.choiceKind = 'h1'; const due = HWAN3.pay * PRICE3[0], nb = nbSack();
  choiceCard($('chc'), { title: '🌾 3대 첫째 해 봄 — 억지로 꿔 주는 쌀', lead: `새 아전이 포졸 둘을 데리고 사립문 앞에 왔다. 「나라 곡식이오. 봄에 받고 가을에 이자 쳐서 갚으시오.」 묵은 쌀 <b>${HWAN3.sack}섬</b> — 가을에 <b>${HWAN3.pay}섬 값(${due}냥)</b>을 내라 한다. 곳간 ${S.rice}섬 · 엽전 ${S.coin}냥.`,
    opts: [{ k: 'take', def: true, ic: '🌾', t: '받는다', gain: `봄 양식 쌀 ${HWAN3.sack}섬이 곳간에 든다(모래를 골라내야 다 먹는다)`, lose: `가을 세금에 ${due}냥이 붙는다 — 꾼 것보다 한 섬 값을 더 낸다`, risk: '자루에 모래가 섞여 있을지 모른다', note: '아전과 탈이 없다' },
      { k: 'resist', ic: '✋', t: '버틴다 — 「꿀 쌀은 필요 없소」', gain: `가을에 ${due}냥을 안 낸다 · 모래 섞인 쌀을 안 받는다`, lose: '아전의 눈 밖에 난다 — 가을에 아전이 우리 집에 일찍 오고, 내년 땅 세금 문서가 더 까다롭다', risk: `받은 이웃(${nb ? NB[nb].name + '네' : '이웃'})의 자루를 같이 골라 준다`, note: '다치는 일은 없다 — 장부에 이름이 적힐 뿐' }],
    hist: H3LINE[0], made: '억지로 꿔 주는 쌀 · 모래 섞인 쌀 · 이자 · 값 · 이름 — <small>교과서 밖 이야기</small>(사회 5-2 지도서에 없다)',
    onPick: (k) => { S.d1 = k; S.log.push(D3_NAME.h1[k]); if (k === 'take') { S.hwan = due; S.hwanSack = HWAN3.sack; talk(ajeon, '잘 생각했소. 가을에 잊지 마시오 — 장부에 다 적혀 있소.', 4); } else { S.grudge = (S.grudge || 0) + 1; talk(ajeon, '흠… 버틴다 이거지. 장부에 이름을 적어 두겠소.', 4.4); } openSand(k); } }); }
function openSand(k) { S.mode = 'hand'; S.choiceKind = 'sand'; const nb = k === 'take' ? null : nbSack(), sp = (S.fam || []).find((m) => m.role === 'sp') || { name: '식구' }, helper = nb ? NB3[nb].me : sp.name;
  HAND = sandPanel($('chc'), { title: nb ? `🌾 ${NB[nb].name}네 쌀자루 — 모래 같이 골라내기` : '🌾 받은 쌀자루 — 모래 골라내기', helper, rnd: R,
    lead: `${nb ? `우리는 버텼지만 ${NB[nb].name}네는 자루를 받았다. 풀어 보니` : '자루를 풀어 보니'} 묵은 쌀에 <b>모래</b>가 섞였다! 회색 <b>모래알</b>만 콕콕 골라낸다 — 하얀 쌀알을 집으면 버리게 된다. 가만히 있어도 ${helper}${jo2(helper, '이', '가')} 한 알씩 골라낸다.`,
    hist: H3LINE[0], made: '모래 섞인 쌀 · 숫자 — <small>교과서 밖 이야기</small>', onDone: (r) => sandDone(r, nb) }); }
function sandDone(r, nb) { tenseHand(r.left === 0, r.left ? (nb ? `모래 ${r.left}알이 남았다 — 이웃 자루에 모래가 섞인 채로` : `모래 ${r.left}알 — 쌀 한 섬은 먹을 수가 없다`) : ''); HAND = null; S.sandDone = 1; S.sandLeft = r.left; S.sandMiss = r.miss; S.sandHelp = r.help; S.sandWho = nb || 'me'; const clean = r.left === 0;
  if (!nb) { const got = clean ? HWAN3.sack : HWAN3.sack - 1; S.rice += got; S.hwanGot = got; S.log.push(clean ? `받은 쌀자루의 모래 ${SAND.sand}알을 다 골라냈다 — 쌀 ${got}섬을 곳간에 들였다` : `쌀자루에 모래가 ${r.left}알 남아 한 섬은 먹을 수가 없었다 — ${got}섬만 곳간에 들였다`);
    say(clean ? `모래를 다 골라냈다 — 쌀 ${got}섬을 곳간에 (가을에 ${S.hwan}냥을 갚는다)` : `모래가 ${r.left}알 남았다 — 쌀 ${got}섬만 먹을 수 있다 (갚을 것은 그대로 ${S.hwan}냥)`, null, 4.6); }
  else { const n = NB[nb], good = r.left <= 2; if (good) { n.rel = Math.max(n.rel || 0, 1); S.favor = Math.min(6, S.favor + 1); } S.log.push(`버틴 대신 ${n.name}네 쌀자루의 모래를 같이 골라 주었다${r.left ? ` (모래 ${r.left}알 남음)` : ' — 다 골라냈다'}`); talk(n.mesh, clean ? '고맙소! 모래가 한 알도 없구먼.' : '고맙소. 이 정도면 먹을 만하오.', 4);
    say(`${n.name}네 자루를 같이 골랐다 — ${r.left ? `모래 ${r.left}알 남음` : '모래를 다 골라냈다'}${good ? ' · 🤝 인심 +1' : ''}`, null, 4); }
  back(); }
/* 둘째 해 가을 「땅 세금 문서」 — 왼쪽 우리 집 땅 문서 · 오른쪽 관아 문서(없는 땅 · 묵은 땅, 눈 밖에 났으면 두 번 적은 논) */
const PADNAME = ['앞들 큰 논', '개울가 논', '서낭당 아래 논', '방죽 옆 논', '버드나무 논', '모퉁이 논', '긴 논', '세모 논'];
function docMake() { const P = paddies().slice().sort((a, b) => a.id - b.id), ours = [], gov = [];
  P.forEach((p, i) => { const nm = PADNAME[i % PADNAME.length], own = p.owner === 'me'; ours.push({ t: `${nm} — ${own ? '우리 논' : '빌린 논'}`, note: own ? '' : '땅 주인 몫 세금도 우리에게 떠넘김' }); gov.push({ t: `${nm} 한 배미`, amt: own ? DOC.own : DOC.rent }); });
  ours.push({ t: '개울 건너 땅 — 물이 안 들어 세 해째 묵힘', note: '짓지 않음 · 거둔 것 없음' });
  const fakes = [{ t: '뒷산 너머 논 한 배미', amt: DOC.fake, bad: '없는 땅 — 우리 문서에 없다' }, { t: '개울 건너 논 한 배미', amt: DOC.fake, bad: '묵은 땅 — 짓지도 않는데 세금' }];
  if (S.grudge && P.length) fakes.push({ t: `${PADNAME[0]} 한 배미 (또)`, amt: DOC.fake, bad: '두 번 적었다 — 같은 논이 또' });
  for (const f of fakes) gov.splice(Math.floor(R() * (gov.length + 1)), 0, f);
  S.docRows = { y: S.year, ours, gov }; return S.docRows; }
const docBill = () => (S.docRows && S.docRows.y === 2 ? S.docRows : docMake()).gov.reduce((a, g) => a + g.amt, 0);
function openH2() { S.mode = 'choice'; S.choiceKind = 'h2'; const D = S.docRows && S.docRows.y === 2 ? S.docRows : docMake(), bill = D.gov.reduce((a, g) => a + g.amt, 0), real = D.gov.filter((g) => !g.bad).reduce((a, g) => a + g.amt, 0), rd = readerName(), kid = (S.fam || []).filter((m) => m.role !== 'sp').sort((a, b) => b.edu - a.edu)[0];
  choiceCard($('chc'), { title: '📜 3대 둘째 해 가을 — 땅 세금 문서', lead: `관아에서 땅 세금 문서가 왔다. 적힌 땅 <b>${D.gov.length}줄 · ${bill}냥</b> — 그런데 우리 집이 짓는 논은 ${paddies().length}배미뿐인데…? 군포 ${S.gunpoNow}냥은 따로${S.clothPaid ? `(베 ${S.clothPaid}필로 ${S.clothPaid * CLOTH_GUNPO}냥 몫은 냈다)` : ''} · 엽전 ${S.coin}냥.`,
    opts: [{ k: 'pay', def: true, ic: '🪙', t: '그대로 낸다', gain: '아전과 다툴 일이 없다 · 바로 끝난다', lose: `문서대로 ${bill}냥 — 틀린 줄이 있어도 다 낸다`, note: '글을 몰라도 할 수 있다' },
      { k: 'check', ic: '📖', t: '문서를 따진다', gain: `우리 집 땅 문서와 견주어 틀린 줄을 찾으면 그만큼 빠진다(다 찾으면 ${real}냥)`, lose: '아전의 눈 밖에 난다 — 셋째 해 가을에 아전이 일찍 온다', risk: '틀린 곳을 못 찾으면 문서대로 낸다', note: rd ? `📖 ${rd}${jo2(rd, '이', '가')} 문서를 읽어 준다` : '',
        off: rd ? '' : `글을 아는 식구가 없다 — 문서를 읽을 수 없다${kid ? ` (${kid.name} 서당 ${Math.min(kid.edu, EDU_NEED)}/${EDU_NEED}철 — 네 철이면 📖)` : ''}` }],
    hist: H3LINE[1], made: '땅 세금 문서 · 없는 땅 / 묵은 땅 세금 · 빌린 논 세금을 떠넘김 · 땅 이름 · 값 — <small>교과서 밖 이야기</small>',
    onPick: (k) => { S.d2 = k; S.log.push(D3_NAME.h2[k]); if (k === 'pay') { S.docTax = bill; S.docFound = 0; S.docMiss = D.gov.filter((g) => g.bad).length; back(); say(`문서대로 내기로 했다 — 땅 세금 ${bill}냥(군포와 함께 관아 궤에)`, null, 4); } else openDoc(D, rd); } }); }
function openDoc(D, rd) { S.mode = 'hand'; S.choiceKind = 'doc';
  HAND = docPanel($('chc'), { title: '📜 문서 두 장 견주기 — 틀린 곳 찾기', lead: '왼쪽은 우리 집 땅 문서, 오른쪽은 관아가 보낸 땅 세금 문서. <b>오른쪽에서 우리 문서와 다른 줄</b>을 콕 누른다 — 없는 땅, 짓지 않는 묵은 땅…', reader: rd, ours: D.ours, gov: D.gov, hist: H3LINE[1], made: '문서 · 땅 이름 · 값 — <small>교과서 밖 이야기</small>',
    onDone: (r) => docDone(r, D) }); }
function docDone(r, D) { tenseHand(!r.missed.length, r.missed.length ? `틀린 곳 ${r.missed.length}군데를 못 찾았다 — ${r.missed.reduce((a, g) => a + g.amt, 0)}냥을 더 낸다` : ''); HAND = null; S.docDone = 1; S.docFound = r.found.length; S.docMiss = r.missed.length; S.docSaved = r.saved; S.taxDue = Math.max(0, S.taxDue - r.saved); S.docTax = D.gov.reduce((a, g) => a + g.amt, 0) - r.saved; if (S.taxDue === 0) { S.taxPaid = true; S.taxOnTime = true; }
  if (r.found.length) { S.grudge = (S.grudge || 0) + 1; if (!r.missed.length) S.favor = Math.min(6, S.favor + 1); }
  S.log.push(r.found.length ? `땅 세금 문서에서 틀린 곳 ${r.found.length}군데(${r.found.map((g) => g.bad.split(' — ')[0]).join(' · ')})를 찾아 ${r.saved}냥을 덜 냈다${r.missed.length ? ` — ${r.missed.length}군데는 못 찾았다` : ''}` : '땅 세금 문서를 따졌지만 틀린 곳을 찾지 못했다');
  back(); say(r.found.length ? `틀린 곳 ${r.found.length}군데 — 땅 세금 ${r.saved}냥이 빠졌다! 이제 낼 것 ${S.taxDue}냥${!r.missed.length ? ' · 이웃들이 우리 문서도 봐 달란다 (🤝 +1)' : ''}` : '틀린 곳을 못 찾았다 — 문서대로 낸다', null, 4.6); }
/* 셋째 해 가을 「군포」 — 해마다 오르는 몫(장정 · 갓난아기 · 돌아가신 분 · 달아난 이웃) */
function gunpoParts() { const g = GUNPO_OF(S.year), P = [{ t: '장정 몫', amt: Math.min(15, g) }]; if (g > 15) P.push({ t: `갓난아기(${BABY3}) 몫`, amt: Math.min(10, g - 15) }); if (g > 25) P.push({ t: '돌아가신 증조할아버지 몫', amt: g - 25 }); if (S.injing) P.push({ t: `달아난 이웃(${S.gone.join(' · ')}네) 몫`, amt: S.injing }); return P; }
function openH3() { S.mode = 'choice'; S.choiceKind = 'h3';
  if (S.yangban) { S.d3 = 'yb'; S.gunpoBill = 0; S.log.push('양반이라 군포는 없었다 — 이웃들은 「이름만 양반」이라 수군거렸다'); talkCard($('chc'), { title: '🧵 3대 셋째 해 가을 — 군포', lines: [['아전', '이 댁은 양반이시니 군포는 없소.'], ['이웃', '(수군수군) 돈 주고 산 양반, 이름만 양반이지…'], [S.meName, '…']], foot: H3LINE[2], made: '<small>교과서 밖 이야기</small> — 군포의 몫들', btn: '가을로', onOk: back }); return; }
  const P = gunpoParts(), tot = P.reduce((a, p) => a + p.amt, 0), extra = tot - P[0].amt, nbs = Object.values(NB).filter((n) => !n.gone), houses = 1 + nbs.length, each = Math.ceil(extra / houses), mine3 = tot - each * nbs.length, land = owned().filter((p) => p.kind === 'paddy').length * 5;
  const bars = gunpoBars(P, [{ t: '첫째 해', amt: GUNPO_OF(1) }, { t: '둘째 해', amt: GUNPO_OF(2) }, { t: '셋째 해', amt: tot, now: true }]);
  choiceCard($('chc'), { title: '🧵 3대 셋째 해 가을 — 군포', lead: `관아 북이 울린다. 올해 우리 집 군포 — <b>${tot}냥</b>${S.clothPaid ? ` (집에서 짠 베 ${S.clothPaid}필로 ${S.clothPaid * CLOTH_GUNPO}냥 몫은 먼저 냈다)` : ''}${land ? ` · 땅 세금 ${land}냥은 따로` : ''} · 엽전 ${S.coin}냥 · 곳간 ${S.rice}섬${bars}`,
    opts: [{ k: 'pay', def: true, ic: '🪙', t: '낸다', gain: '아전과 탈이 없다 · 집과 땅을 지킨다', lose: S.clothPaid ? `남은 군포 ${tot - S.clothPaid * CLOTH_GUNPO}냥을 마저 낸다(베로 낸 ${S.clothPaid * CLOTH_GUNPO}냥 빼고) — 쌀을 더 팔아야 할지 모른다` : `군포 ${tot}냥을 다 낸다 — 쌀을 더 팔아야 할지 모른다`, note: '관아 궤 앞 줄에 선다' },
      { k: 'share', ic: '🤝', t: '이웃과 나눠 낸다', gain: `억지로 붙은 몫(${extra}냥)을 남은 ${houses}집이 고루 나눈다 — 이웃 ${nbs.length}집에서 ${each}냥씩 모아 우리 몫은 ${mine3}냥`, lose: '집집이 돌며 몫을 모아야 한다 — 이웃이 어려울 땐 우리도 거든다', risk: '아전이 「동네가 짜고 버틴다」며 눈을 흘긴다', off: !nbs.length ? '남은 이웃이 없다' : S.favor < 2 ? `인심이 모자라 이웃이 모이지 않는다(🤝 2 — 지금 ${S.favor})` : '' },
      { k: 'leave', ic: '🌙', t: '밤에 떠난다', gain: '군포와 빚 문서에서 벗어난다', lose: '논과 집 · 이웃을 두고 간다 — 「떠난 집」이 된다(산골이나 포구에서 새로 — 다음 차례)', risk: '우리 몫은 남은 이웃이 지게 된다', note: '판이 끝나는 것이 아니다 — 다른 삶이다' }],
    hist: H3LINE[2], made: '갓난아기 · 돌아가신 분 · 달아난 이웃 몫 군포 · 나눠 내기 · 값 · 이름 — <small>교과서 밖 이야기</small>',
    onPick: (k) => { S.d3 = k; S.log.push(D3_NAME.h3[k]); S.gunpoBill = tot; if (k === 'share') { S.shareEach = each; S.shareGot = {}; S.grudge = (S.grudge || 0) + 1; back(); say(`이웃 ${nbs.length}집을 돌며 군포 몫을 ${each}냥씩 모으자 — 다 모으면 관아 궤로`, null, 4.4); } else if (k === 'leave') leaveNight(); else { back(); say(`군포 ${tot}냥 — 관아 궤 앞 줄에 서서 낸다(아전이 몫을 하나씩 부른다)`, null, 4); } } }); }
function shareTake(k, self) { const n = NB[k]; S.shareGot = { ...(S.shareGot || {}), [k]: 1 }; S.coin += S.shareEach; S.shareIn = (S.shareIn || 0) + S.shareEach; SFX.coin(); ring(n.home[0], n.home[1] + 3.6, 4, 0xff9a4a);
  talk(n.mesh, self ? '우리 몫 가져왔소. 같이 지고 가세.' : '여기 우리 몫이오. 혼자 지게 할 수야 없지.', 4); S.log.push(`${n.name}네${self ? '가 직접 가져온' : '에서 받은'} 군포 몫 ${S.shareEach}냥`); say(`${n.name}네 몫 ${S.shareEach}냥${self ? '을 이웃이 가져왔다' : '을 받았다'}`, null, 3);
  if (Object.values(NB).filter((x) => !x.gone).every((x) => S.shareGot[x.k])) { S.favor = Math.min(6, S.favor + 1); say('이웃 몫을 다 모았다 — 🤝 인심 +1 · 이제 관아 궤로', null, 3.6); } hud(); }
function gunpoPay() { S.coin -= S.taxDue; S.taxPaid = true; S.taxOnTime = true; S.gunpoPaid = S.gunpoBill; SFX.coin(); SFX.drum(0.25); ring(GWE[0], GWE[1], 4, 0xffcf4d); S.log.push(`군포 ${S.gunpoBill}냥을 냈다 — 갓난아기 · 돌아가신 분${S.injing ? ' · 달아난 이웃' : ''} 몫까지`); say(`낼 것을 다 냈다 — 군포 ${S.gunpoBill}냥 (장정 몫은 15냥뿐인데…)`, null, 4); }
function job3(sn) {
  if (S.year === 3 && sn === 2 && S.d3 === 'share') for (const k in NB) { const n = NB[k]; if (n.gone || (S.shareGot || {})[k]) continue; if (near([n.home[0], n.home[1] + 3.6], 2)) return { key: 'share' + k, need: 1.6, label: `${n.name}네 군포 몫 받기`, fn: () => shareTake(k, false) }; }
  if (S.year === 3 && sn === 2 && S.d3 && S.d3 !== 'yb' && !S.taxPaid && S.coin >= S.taxDue && near([GWE[0], GWE[1] + 2.4], 2.4)) return { key: 'gunpo3', need: 6, label: '군포 내는 줄 — 아전이 몫을 하나씩 부른다', fn: () => gunpoPay() };
  return null; }
function tasks3(L, add, sn) {
  if (S.year === 1 && sn <= 1) add({ id: 'g3look', t: '달라진 고을 둘러보기 — 관아 앞 긴 줄 · 빈집', how: '읍내 관아 앞 — 환곡을 받고 세금을 내러 온 사람들이 줄을 섰다 · 포졸이 늘었다 · 마을엔 풀이 무성한 빈집이 생겼다', done: () => S.seenLine > 0, at: () => [267.4, 120], tag: '🏛 관아 앞 줄' });
  if (S.year === 3 && sn === 1) add({ id: 'g3trav', t: '정자나무 아래 길손의 이야기 듣기', how: '마을 어귀 정자나무 곁 — 먼 길을 온 길손이 쉬어 간다', done: () => !!S.donghak, at: () => [TRAV[0] + 1.6, TRAV[1] + 1.4], tag: '🧳 길손' });
  if (S.year === 3 && sn === 2 && S.d3 === 'share') { const T = []; for (const k in NB) { const n = NB[k]; if (n.gone) continue; T.push({ id: 'share' + k, req: true, t: `${n.name}네에서 군포 몫 ${S.shareEach}냥 받아 오기`, how: `${n.name}네 마당 주황 고리에 가만히 서기 — 억지로 붙은 몫을 고루 나눈다 · 다 모으면 관아 궤로`, done: () => !!(S.shareGot || {})[k], at: () => [n.home[0], n.home[1] + 3.6], tag: `🤝 ${n.name}네` }); } L.splice(0, 0, ...T); } }
/* 밤에 떠나기(「떠난 집」) — 식구와 짐을 지고 동쪽 큰길로. 끝이 아니라 다른 삶(산골 · 포구는 다음 차례) */
const LEAVE_PATH = [[HOME[0] + 2, HOME[1] + 4], [64, 146], [90, 143.5], [104, 142.5], [132, 142.5]];
function leaveNight() { S.mode = 'leave'; S.choiceKind = null; S.leaveT = 0; S.fled = true; S.carry = null; S.log.push('군포를 감당할 수 없어, 식구와 함께 밤에 고을을 떠났다 — 논과 집은 두고'); S.y3 = (S.y3 || []).filter((r) => r.y !== S.year).concat(y3Row(true)); S.goals[S.year - 1] = true;
  document.body.classList.add('night3'); say('밤 — 짐을 싸서 식구와 함께 고을을 떠난다. 논과 집은 그대로 두고…', null, 7);
  for (const k of ['A', 'C', 'B']) { const n = NB[k]; if (!n.gone && n.rel >= 0) { talk(n.mesh, '…잘 가시오. 어디서든 살아만 계시오.', 5); break; } } }
function leaveTick(dt) { S.leaveT += dt; const T = 9, k = clamp(S.leaveT / T, 0, 1) * (LEAVE_PATH.length - 1), i = Math.min(LEAVE_PATH.length - 2, Math.floor(k)), f = k - i, A = LEAVE_PATH[i], B = LEAVE_PATH[i + 1];
  S.px = lerp(A[0], B[0], f); S.pz = lerp(A[1], B[1], f); S.pdir = Math.atan2(B[1] - A[1], B[0] - A[0]); S.moving = S.leaveT < T;
  (S.fam || []).forEach((m, j) => { const mesh = FAM_M[m.id]; if (!mesh) return; const b = 1.9 + j * 1.6; mesh.position.set(S.px - Math.cos(S.pdir) * b, 0, S.pz - Math.sin(S.pdir) * b + (j % 2 ? 0.7 : -0.7)); mesh.rotation.y = -S.pdir + Math.PI / 2; walkAnim(mesh, S.t * 9 + j, S.moving); });
  if (S.leaveT > T + 1.2) { S.moving = false; sanArrive('night3'); } }   /* A 차례 6: 포구 이야기 카드 대신 산골에서 넷째 · 다섯째 해를 논다(fledStory 는 남겨 둔다) */
/* 해마다의 셈(장부 카드의 줄 · 자동 판이 읽는 기록) */
const y3Row = (ygOk) => ({ y: S.year, coin: S.coin, rice: S.rice, debt: S.debt, favor: S.favor, c: [S.d1, S.d2, S.d3, S.d4, S.d5][S.year - 1] || null, petNames: S.petNames || 0, petOk: !!S.petOk, bribed: !!S.bribed, burnCut: S.burnCut || 0, raid: S.raid || null, raidN: S.raidN || 0, promise: !!S.promise, sandLeft: S.sandLeft, sandMiss: S.sandMiss, sandHelp: S.sandHelp || 0, sandWho: S.sandWho, hwanGot: S.hwanGot, docFound: S.docFound, docMiss: S.docMiss, docSaved: S.docSaved, docTax: S.docTax, gunpo: S.gunpoBill || 0, shareIn: S.shareIn || 0, tax: S.taxDue, letters: letters(), grudge: S.grudge || 0, fled: !!S.fled, goal: ygOk, log: S.log.slice() });
function ledger3(rows, ygOk) { const y = S.year;
  if (y === 1) rows.push(`🌾 환곡 — ${D3_NAME.h1[S.d1] || '—'}${S.d1 === 'take' ? ` · 먹을 수 있던 쌀 ${S.hwanGot == null ? '-' : S.hwanGot}섬 · 가을에 갚은 값 ${S.hwan || 0}냥` : ` · ${S.sandWho && NB[S.sandWho] ? NB[S.sandWho].name + '네 자루를 같이 고름' : ''}`} · 모래 ${S.sandLeft == null ? '-' : S.sandLeft}알 남김${S.sandMiss ? ` · 버린 쌀알 ${S.sandMiss}` : ''}`);
  if (y === 2) rows.push(`📜 땅 세금 문서 — ${D3_NAME.h2[S.d2] || '—'}${S.d2 === 'check' ? ` · 틀린 곳 ${S.docFound}/${S.docFound + S.docMiss} 찾음 · ${S.docSaved}냥 덜 냄` : ''} · 낸 땅 세금 ${S.docTax == null ? '-' : S.docTax}냥`);
  if (y === 3) rows.push(`🧵 군포 — ${D3_NAME.h3[S.d3] || (S.d3 === 'yb' ? '양반이라 군포는 없었다' : '—')} · 고지서 ${S.gunpoBill || 0}냥${S.d3 === 'share' ? ` · 이웃에게서 모은 몫 ${S.shareIn || 0}냥` : ''}`);
  if (y === 4) rows.push(`🌙 밤 모임 — ${D3_NAME.h4[S.d4] || '—'}${S.d4 === 'bribe' ? ` · 아전에게 ${PET.bribe}냥` : ` · 글에 모인 이름 ${S.petNames || 0}/${PET.need} → ${S.petOk ? '사또가 받아 줌(달아난 이웃 몫 뺌)' : '흐지부지'}`}`);
  if (y === 5) rows.push(`🔥 1862년 — ${D3_NAME.h5[S.d5] || '—'}${S.burnCut ? ` · 타 버린 장부와 함께 빚 ${S.burnCut}냥이 사라짐` : ''}${S.raid === 'pass' ? ' · 횃불 무리가 우리 문 앞을 그냥 지나감' : S.raid === 'raid' ? ' · 곳간이 털림(다친 사람은 없다)' : ''} · 새 관리의 약속으로 올해 군포는 장정 몫만`);
  rows.push(`🌱 보리 — 봄에 거둔 것 <b>${S.boriY || 0}</b>섬 · 가을에 벼 벤 논 <b>${S.boriSownY || 0}</b>배미에 심음`);
  if (S.shop) rows.push(`🏪 포구 우리 가게 — 지금까지 ${S.shopAll || 0}냥`);
  S.y3 = (S.y3 || []).filter((r) => r.y !== y).concat(y3Row(ygOk)); }
/* 보이기 · 움직임 · 고리 · 꼬리표 */
function g3Vis(dt) { const on = G3(), t = S.t, key = `${on}|${on && NB.A.gone}|${on && NB.B.gone}|${on && NB.C.gone}`;
  if (g3Vis.k !== key) { g3Vis.k = key; for (const k in EMPTYG) EMPTYG[k].visible = on && NB[k].gone; }
  const aj0 = on && S.year === 1 && S.season === 0 && !S.sandDone && !S.aj && S.mode !== 'title' && S.mode !== 'stop';   /* 첫째 해 봄: 새 아전과 포졸이 사립문 앞에 */
  if (aj0) { ajeon.visible = true; ajeon.position.set(GATE_OUT[0] + 1.6, 0, GATE_OUT[1] + 0.6); ajeon.rotation.y = -Math.PI / 2; walkAnim(ajeon, 0, false); g3Vis.aj = 1; } else if (g3Vis.aj) { g3Vis.aj = 0; if (!S.aj) ajeon.visible = false; }
  if (sack3) sack3.visible = on && S.year === 1 && S.season <= 1 && S.d1 === 'take';
  const meetGo = on && S.night === 'meet' && S.meet && S.meet.ph === 'go'; traveller.visible = (on && S.year === 3 && S.season === 1) || meetGo; if (meetGo) { const a = 3.05, x = FIRE[0] + Math.cos(a) * 3.2, z = FIRE[1] + Math.sin(a) * 3.2; traveller.position.set(x, 0, z); traveller.rotation.y = Math.atan2(FIRE[0] - x, FIRE[1] - z); } else { traveller.position.set(TRAV[0], 0, TRAV[1]); traveller.rotation.y = -0.9; }
  nightVis(dt);
  if (!on) return;
  G3Q.forEach((m, i) => { walkAnim(m, 0, false); workPose(m, (S.workKey === 'gunpo3' && i === 5) || (i === 5 && Math.sin(t * 0.7) > 0.6) ? 'haggle' : null, t + i, dt); });
  if (traveller.visible) { walkAnim(traveller, 0, false); workPose(traveller, null, t, dt); } }
function g3Pads(play, sn) { const sh = play && G3() && S.year === 3 && sn === 2 && S.d3 === 'share'; for (const k in NB) pads['share' + k].m.visible = sh && !NB[k].gone && !(S.shareGot || {})[k];
  const nt = play && G3() && S.night, M4 = S.meet || {}, R5 = S.rise || {};
  if (nt) for (const k in pads) if (!NIGHT_PADS.includes(k)) pads[k].m.visible = false;   /* 밤에는 밤 일 고리만 */
  pads.meet.m.visible = nt && ((S.night === 'meet' && M4.ph === 'go') || (S.night === 'rise' && R5.ph === 'gather')); for (const k in NB) pads['sign' + k].m.visible = nt && S.night === 'meet' && M4.ph === 'sign' && !M4.v[k]; pads.signL.m.visible = nt && S.night === 'meet' && M4.ph === 'sign' && !M4.v.L;
  pads.wdoor.m.visible = nt && S.night === 'meet' && M4.ph === 'watch' && !M4.home; pads.bribe.m.visible = nt && S.night === 'meet' && M4.ph === 'bribe';
  pads.ledger.m.visible = nt && S.night === 'rise' && R5.ph === 'gate' && (S.d5 === 'lead' || S.d5 === 'follow'); pads.rgov.m.visible = nt && S.night === 'rise' && S.d5 === 'gov' && !R5.stood && (R5.ph === 'gov' || R5.ph === 'gate'); pads.rshut.m.visible = nt && S.night === 'rise' && ((R5.ph === 'home' && !R5.stood) || R5.ph === 'rich'); }
const NIGHT_PADS = ['meet', 'signA', 'signB', 'signC', 'signL', 'wdoor', 'bribe', 'ledger', 'rgov', 'rshut'];
function g3Tags(put, lab) { lab('shop', `🏪 우리 가게 돈 ${S.shopTill}냥`); for (const k in NB) lab('share' + k, `🤝 ${NB[k].name}네 군포 몫 ${S.shareEach}냥`, true);
  { const d = dist(S.px, S.pz, 271, 119); if (d < 60 && d > 6) put(271, 4.2, 117, '🏛 관아 앞 긴 줄 — 환곡 · 세금'); }
  for (const k in NB) { const n = NB[k]; if (!n.gone) continue; const d = dist(S.px, S.pz, n.home[0], n.home[1]); if (d < 44) put(n.home[0], 5, n.home[1] - 3, `🏚 빈집 — ${n.name}네는 고을을 떠났다`); }
  { const d = dist(S.px, S.pz, 160, 200); if (d < 80 && d > 9) put(160, 9.5, 203, '🏯 화성 — 할아버지 때 다 쌓은 성벽 <small style="opacity:.8">교과서 밖 이야기</small>'); }
  if (traveller.visible && dist(S.px, S.pz, traveller.position.x, traveller.position.z) < 40) put(traveller.position.x, 3.6, traveller.position.z, '🧳 길손', !S.donghak);
  if (S.night) { const M4 = S.meet || {}, R5 = S.rise || {}; lab('meet', S.night === 'meet' ? '🔥 밤 모임' : '🔥 횃불 받기', true); for (const k in NB) lab('sign' + k, NB[k].gone ? '🏚 빈집' : `📜 ${NB[k].name}네`, true); lab('signL', '📜 양반댁'); lab('wdoor', '🚪 사립문 닫기', true); lab('bribe', `🪙 아전 — ${PET.bribe}냥`, true); lab('ledger', '📕 곳간 장부 태우기', true); lab('rgov', '🏛 관아 곳간 지키기', true); lab('rshut', S.rise && S.rise.ph === 'rich' ? '🚪 사립문 안' : '🚪 사립문 닫기', true);
    if (S.night === 'meet') { for (const k in NB) { const a = (M4.v || {})[k] || (M4.cv || {})[k], n = NB[k]; if (a && dist(S.px, S.pz, n.home[0], n.home[1]) < 50) put(n.home[0], 5, n.home[1] - 2, a.kind === 'empty' ? '🏚 빈집' : a.names ? `✍ 이름 ${a.names}` : '✖ 안 씀', false); } if (M4.ph === 'sign' || M4.ph === 'watch') put(S.px, 4.4, S.pz, `📜 모은 이름 ${M4.ph === 'watch' ? M4.cn : M4.names}/${PET.need}`, false); }
    if (S.night === 'rise' && RISE_M[0].m.visible && dist(S.px, S.pz, RISE_M[0].x, RISE_M[0].z) < 70 && R5.ph !== 'gather') put(RISE_M[0].x, 4.2, RISE_M[0].z, R5.ph === 'rich' ? '🔥 횃불 무리 — 우리 집 앞' : '🔥 횃불 무리', false);
    if (S.night === 'rise' && dist(S.px, S.pz, RGATE[0], RGATE[1]) < 60 && dist(S.px, S.pz, RGATE[0], RGATE[1]) > 5) put(RGATE[0], 6.5, 110, '🏛 관아', false); } }
function g3Tick(dt) { const sn = S.season;
  if (S.night) { S.nightT = (S.nightT || 0) + dt; if (S.night === 'meet') meetTick(dt); else riseTick(dt); return; }
  if (!S.seenLine && dist(S.px, S.pz, 271, 119) < 12) { S.seenLine = 1; say('관아 앞에 줄이 길다 — 환곡을 받거나 세금을 내러 온 사람들 · 포졸이 늘었다', null, 4.4); talk(G3Q[1], '받기 싫어도 받아야 한다오. 가을엔 이자까지…', 4); }
  if (!S.seenEmpty) for (const k in NB) { const n = NB[k]; if (n.gone && dist(S.px, S.pz, n.home[0], n.home[1]) < 11) { S.seenEmpty = 1; say(`빈집이다 — ${n.name}네는 빚과 군포를 못 견뎌 고을을 떠났다. 마당에 풀이 무성하다`, null, 4.4); break; } }
  if (S.year === 3 && sn === 1 && !S.donghak && traveller.visible && dist(S.px, S.pz, TRAV[0], TRAV[1]) < 5) { S.donghak = 1; talk(traveller, '저 아랫녘에선 「사람이 곧 하늘」이라 가르치는 이들이 있다더군. 양반이고 상민이고 다 같은 사람이라나.', 7, 3.4); S.log.push('정자나무 아래 길손이 「사람이 곧 하늘」이라는 가르침 이야기를 들려주었다'); say('길손 — 「사람이 곧 하늘」이라는 가르침이 아랫녘에 퍼진단다', null, 4.6); }
  if (S.year === 3 && sn === 2 && S.d3 === 'share' && S.st > SLEN[2] * 0.42) { const k = Object.keys(NB).find((q) => !NB[q].gone && !(S.shareGot || {})[q]); if (k) shareTake(k, true); }   /* 가만히 있어도: 이웃이 몫을 가져온다 */
  if (S.workKey === 'gunpo3' && !S.moving) { const f = S.workT / 6, P = gunpoParts(); P.forEach((p, i) => { if (f >= 0.06 + i * 0.8 / P.length && !S.said['gp' + i]) { S.said['gp' + i] = 1; talk(extras[1], `${p.t}! ${p.amt}냥!`, 2.6); if (i === 1) talk(G3Q[0], '갓난아기 몫까지…?', 2.6); if (i === 2) talk(G3Q[2], '돌아가신 분한테도 군포를?', 2.6); } }); } }
/* 2대 기록 → 3대 출발(A-3 「3대의 출발은 앞 대의 끝이 정한다」 · A-12 이웃의 손자들 · A-6 달라진 고을) */
function startGen3() { const line = readLine(), g2 = line.gens.find((g) => g.gen === 2), g1 = line.gens.find((g) => g.gen === 1) || {}; if (!g2) return false;
  const A = g2.assets || {}, H = g2.heir || {}, M = g2.memory || {}, me2 = g2.me || {}, rec = {}; for (const r of g2.nb || []) rec[r.k] = r;
  S.mode = 'title'; S.start = (A.own | 0) > 0 ? 'jajak' : 'sojak'; newGame(); S.gen = 3; R = rng(seed0 * 17 + 3);
  const own = clamp(A.own | 0, 0, 6), farm = clamp(Math.max(A.farm | 0, own, 1), 1, 8), gave = M.gave || [], turned = M.turned || [];
  /* 빈집 하나는 꼭 생긴다(2대에 떠난 집 · 아니면 흉년에 우리 쌀을 못 받은 집 · 아니면 최 씨네) — 박 씨네는 들을 넓게 덮는다 */
  const goneK = ['C', 'A'].find((k) => rec[k] && rec[k].gone) || ['C', 'A'].find((k) => !gave.includes(k)) || 'C';
  S.nbNames = {}; S.greet3 = {}; S.gone = []; const nbTxt = [];
  for (const k in NB) { const n = NB[k], r = rec[k] || {}, n3 = NB3[k], leave = k === goneK || !!r.gone;
    n.rel = gave.includes(k) ? 1 : turned.includes(k) ? -1 : 0; n.method = 'mo'; n.trouble = false; n.coin = k === 'B' ? 120 : 20; n.gone = leave; n.name = n3.name; S.nbNames[k] = n.name; n.mesh.visible = !leave; if (n.house) n.house.visible = true; n.x = n.home[0]; n.z = n.home[1];
    if (leave) S.gone.push(n.name);
    S.greet3[k] = { t: leave ? '' : gave.includes(k) ? '할아버지 말씀이, 흉년에 댁에서 쌀을 나눠 주셨다고요. 그 은혜 우리 집은 안 잊었소!' : turned.includes(k) ? '…흉년에 빈손으로 돌아온 이야기, 우리 집에선 아직도 하오.' : '', done: 0 };
    nbTxt.push(leave ? `${n3.g2}네 — 빚과 군포를 못 견뎌 고을을 떠났다. 마당엔 풀만 무성하다(<b>빈집</b>).` : gave.includes(k) ? `${n3.g2}네 손자 <b>${n3.me}</b> — 2대 흉년에 우리가 곳간을 연 집. 우리 집을 반긴다.` : turned.includes(k) ? `${n3.g2}네 손자 <b>${n3.me}</b> — 2대 흉년에 빈손으로 돌아간 집. 우리 집을 서먹하게 여긴다.` : k === 'B' ? `${n3.g2}네 손자 <b>${n3.me}</b> — 대대로 논을 사 모아 들을 넓게 덮었다.` : `${n3.g2}네 손자 <b>${n3.me}</b>${jo2(n3.me, '이', '가')} 논을 이었다.`); }
  for (const p of plots) { p.owner = p.owner0; p.farmer = p.owner0 === 'lord' ? null : p.owner0; p.rent = null; p.keep = false; resetPlot(p); p.barley = null; p.bRow = null; }
  for (const k in NB) if (NB[k].gone) for (const p of plots) if (p.owner0 === k) { p.owner = 'lord'; p.farmer = null; }
  const pad = plots.filter((p) => p.kind === 'paddy'), byWet = (a, b) => (b.wet - a.wet) || (a.cx - b.cx);
  const cand = [...pad.filter((p) => p.owner0 === 'me'), ...pad.filter((p) => p.owner === 'lord' && p.owner0 !== 'me').sort(byWet)];
  cand.forEach((p, i) => { if (i < own) { p.owner = 'me'; p.farmer = 'me'; } else if (p.owner0 === 'me') { p.owner = 'lord'; p.farmer = 'me'; p.rent = 'half'; p.keep = true; } });
  let fm = pad.filter((p) => p.farmer === 'me').length; for (const p of pad.filter((p) => p.owner === 'lord' && !p.farmer).sort(byWet)) { if (fm >= farm) break; p.farmer = 'me'; p.rent = 'half'; p.keep = true; fm++; }
  let bn = pad.filter((p) => p.farmer === 'B').length; for (const p of pad.filter((p) => p.owner === 'lord' && !p.farmer).sort(byWet)) { if (bn >= 6) break; p.farmer = 'B'; bn++; }
  /* 글을 아는 집안 어른: 2대 기록의 readers(없으면 글 수로 어림) — 「나」가 글을 알면 어른은 따로 안 센다 */
  const hAge = H.age || 36, rs = (g2.readers || []).filter((x) => x && x.name !== H.name); let elder = null;
  if (H.skill !== 'geul') { const r0 = rs[0]; if (r0) elder = { name: r0.name, rel: r0.who === 'me' ? (r0.girl ? '할머니' : '할아버지') : r0.girl ? '고모' : '삼촌', read: true }; else if (!g2.readers && (A.letters | 0) > 0) elder = { name: me2.name || '집안 어른', rel: me2.girl ? '할머니' : '할아버지', read: true }; }
  if (!elder && me2.name) elder = { name: me2.name, rel: me2.girl ? '할머니' : '할아버지', read: false };
  Object.assign(S, { year: 1, season: 0, rice: 4 + (own >= 2 ? 2 : 0), coin: clamp(Math.round((A.coin | 0) * 0.6) + 10, 10, 120), debt: (A.debt | 0) > 0 ? Math.min(50, Math.round(A.debt * 0.7)) : 0, ox: !!A.ox, yangban: !!A.yangban,
    favor: clamp((A.favor | 0) + (H.skill === 'jip' ? 1 : 0) + (gave.length ? 1 : 0) - (turned.length ? 1 : 0), 0, 5), cloth: Math.min(A.cloth | 0, 2), bo: clamp(A.bo | 0, 0, 6), knowMo: true, nursery: true, droughtYears: [], goodYear: 0,
    meName: H.name || '칠복', meGirl: !!H.girl, meSkill: H.skill || 'jip', meSkillT: H.skillT || '🤝 이웃과 잘 지낸다', meAge: hAge, label1: g1.label || g2.from1 || '', label2: g2.label || '', servant: null, ships: [], y2: [], y3: [],
    learn: g2.learn || null, shop: g2.shop ? 1 : 0, shopTill: 0, shopAll: 0, elder, mem2: M, grudge: 0, mem1: Object.fromEntries((g1.nb || []).map((r) => [r.k, r.rel || 0])) });
  S.fam = FAMILY3({ girl: !!H.girl, age: hAge }); famPlace(); if (A.slave) { S.slave = true; S.freed = 'era'; S.freedGen = 3; } S.ybLine = !!((g1.assets || {}).ybBorn);   /* A 차례 6: 3대(노비가 크게 줄던 때)에는 노비 문서를 돌려받는다 */
  boG.children.forEach((c, i) => (c.visible = i < S.bo)); canal.visible = canalHead.visible = canal2.visible = canal3.visible = boFoam.visible = S.bo >= 6; for (const m of mulkko) m.visible = S.bo >= 6; if (oxM) oxM.visible = S.ox; if (cartM) cartM.visible = S.ox;
  S.mode = 'g3intro'; for (const p of plots) drawPlot(p); hud();
  const m = paddies().length, o = owned().filter((p) => p.kind === 'paddy').length, nm = S.meName, rd = readerName(), left2 = [g2.shop ? '🏪 포구 가게(장사하는 집)' : '', g2.learn && LEARN[g2.learn] ? `${LEARN[g2.learn].ic} ${LEARN[g2.learn].t}` : '', g2.stone ? '🪨 돌 다듬는 솜씨' : '', S.bo >= 6 ? '💧 1대가 쌓은 보' : ''].filter(Boolean);
  overlay(`<h1 style="font-size:34px">3대 · 세도 정치 때<br><small style="font-size:22px">${nm}${jo2(nm, '이', '가')} 집을 잇는다</small></h1>
    <p>2대 「${S.label2}」에서 스무 해가 흘렀다. 이제 <b>${nm}(${hAge}살)</b>${jo2(nm, '이', '가')} 「나」다.<br>첫 솜씨 <b>${S.meSkillT}</b> — ${SKILL3[S.meSkill] || ''}</p>
    <div class="marks"><span class="${o >= 2 ? 'ok' : ''}">🌾 내 논 ${o} · 짓는 ${m}배미</span><span class="${S.ox ? 'ok' : ''}">🐂 소 ${S.ox ? '있음' : '없음'}</span><span class="${S.coin >= 30 ? 'ok' : ''}">🪙 ${S.coin}냥</span><span class="${S.debt ? '' : 'ok'}">📜 빚 ${S.debt ? S.debt + '냥' : '없음'}</span><span class="${S.favor >= 2 ? 'ok' : ''}">🤝 인심 ${S.favor}</span><span class="${letters() ? 'ok' : ''}">📖 글 ${letters()}</span>${left2.map((t) => `<span class="ok">${t}</span>`).join('')}</div>
    <p class="g2fam">🏠 식구 — ${S.fam.map((f) => `<b>${f.name}</b> ${f.rel} ${f.age0}살`).join(' · ')}${S.elder ? ` · ${S.elder.rel} ${S.elder.name}` : ''}<br>📖 문서를 읽을 사람 — ${rd ? `<b>${rd}</b>` : '아직 없다(아이를 서당에 네 철 보내면 둘째 해 가을 문서를 따질 수 있다)'}</p>
    ${S.freed === 'era' ? '<p class="keys">🕊 2대까지 노비 문서가 이어졌지만, 3대 — 노비가 크게 줄던 때 <b>문서를 돌려받았다</b>. 이제 제 이름으로 양반댁 논을 빌려 짓는다</p>' : ''}<p class="g2nb"><b>달라진 고을</b><br>· 관아 앞에 줄이 길다 — 포졸이 늘고 <b>새 아전</b>이 왔다(사람은 바뀌어도 하는 일은 같다).<br>· 빈집이 생겼다 · 장은 여전히 닷새마다 북적인다.</p>
    <p class="g2nb"><b>이웃 세 집안의 3대</b><br>· ${nbTxt.join('<br>· ')}</p>
    <div class="fact">📜 세도 정치 때 — 몇몇 힘센 집안이 나라 일을 쥐고 흔들었다. 돈으로 공명첩을 사거나 족보를 사서 양반에 가까워지는 사람이 늘어 신분 질서가 흔들렸다.<br><small style="opacity:.75">교과서 밖 이야기 — 환곡 · 땅 세금 문서 · 군포의 몫들 · 꾸민 것 — 이름 · 스무 해 동안의 셈</small></div>`,
    '3대 첫째 해 봄으로', () => { resumeAudio(); S.mode = 'intro'; S.introT = 0; SFX.season(); });
  return true; }

/* ───── 3대 넷째 해 「밤 모임」 · 다섯째 해 「1862년」 · 끝 여덟 · 족보(A-9 · A-11 · A 차례 5) ─────
   지도서: 동학 「사람이 곧 하늘」(p217~218) · 신분제 동요 · 공명첩 · 족보(p218). 교과서 밖(✋ README, 놀이 안에선 «교과서 밖 이야기»):
   1862년 농민 봉기 · 관아에 글 올리기 · 장부 태우기 · 새 관리의 약속 · 잡혀간 사람 · 모든 값과 이름.
   밤에는 철 시간이 멈춘다(S.night) — 밤 할 일만 보이고, 가만히 있어도 식구 · 이웃이 거들어 끝난다. 다치는 사람은 보이지 않는다. */
const mem1 = (k) => { if (!S.mem1) { const g1 = readLine().gens.find((g) => g.gen === 1) || {}; S.mem1 = {}; for (const r of g1.nb || []) S.mem1[r.k] = r.rel || 0; } return S.mem1[k] || 0; };
const mem2 = () => S.mem2 || {}, spName = () => ((S.fam || []).find((m) => m.role === 'sp') || { name: '식구' }).name;
const memBonus = () => ((mem2().openedGranary || (mem2().gave || []).length) ? 1 : 0) + (['A', 'B', 'C'].some((k) => mem1(k) > 0) ? 1 : 0);
const isRich = () => owned().filter((p) => p.kind === 'paddy').length >= 3 || rank() >= 3;
/* 글에 이름을 써 줄까 — 1대(논을 사들였나 · 쌀을 꾸어 주었나) · 2대(흉년에 곳간) · 3대(모래 · 군포를 같이 졌나) · 인심 · 글 읽어 줄 사람 */
function signAnswer(k, noReader) { const n = NB[k], r1 = Math.sign(mem1(k)), M = mem2(), gave = (M.gave || []).includes(k), turned = (M.turned || []).includes(k), share = !!(S.shareGot || {})[k], rich = k === 'B', rd = noReader ? '' : readerName();
  if (n.gone) return { names: 0, kind: 'empty', t: `${n.name}네는 고을을 떠났다 — 빈집엔 이름을 쓸 사람이 없다` };
  const sc = r1 + (n.rel || 0) + (S.favor >= 3 ? 1 : 0) + (share ? 1 : 0) - (rich ? 1 : 0);
  if (sc >= 1) return { names: 3, kind: 'warm', t: r1 > 0 ? '할아버지 때 우리 집에 쌀을 꾸어 준 댁 일인데, 이름 쓰고말고!' : gave ? '흉년에 곳간을 열어 준 댁 아니오 — 우리 식구 이름 다 쓰시오.' : share ? '군포도 같이 졌는데, 이것도 같이 지세.' : '같이 지는 짐이오. 우리 식구 이름 쓰겠소.' };
  if (sc === 0) return rd ? { names: 2, kind: 'ok', t: `${rd}${jo2(rd, '이', '가')} 읽어 주니 알겠소 — 이름 대신 동그라미라도 그리리다.` } : { names: 1, kind: 'meh', t: '글을 모르니 뭐라 적혔는지… 동그라미 하나만 그리겠소.' };
  return { names: 0, kind: 'no', t: r1 < 0 ? '댁 할아버지가 우리 논을 사들였지… 이름은 못 쓰겠소.' : turned ? '흉년에 우리를 빈손으로 돌려보낸 집 일에는 안 끼겠소.' : rich ? '우리는 논이 많아 탈이 날까 겁나오. 이름은 못 쓰겠소.' : '괜히 아전 눈 밖에 나기 싫소.' }; }
const LORD_ANS = { names: 0, kind: 'no', t: '양반댁 마름 — 「우리 댁이 상민들 글에 왜 이름을 쓰겠느냐. 썩 물러가라.」' };
/* ── 넷째 해 여름 첫날 밤: 정자나무 아래 모임 → 길손(동학) → 고르기 → 집집이 돌기 / 지켜보기 / 아전에게 ── */
function openMeet() { S.night = 'meet'; S.nightT = 0; S.meet = { ph: 'go', t: 0, v: {}, names: 0, cv: {}, cn: 0 }; S.carry = null; skyKey = ''; SFX.season();
  say('밤 — 정자나무 아래 모닥불 곁에 고을 사람들이 모인다. 우리 집도 오라는 기별이 왔다', null, 4.6); refreshTasks(); hud(); return true; }
function meetTalk(late) { S.mode = 'choice'; S.choiceKind = 'meet'; S.meet.heard = 1; S.donghak = 1;
  const a = Object.values(NB).find((n) => !n.gone) || { name: '이웃' }, b = Object.values(NB).filter((n) => !n.gone)[1] || a, rd = readerName();
  talkCard($('chc'), { title: '🔥 3대 넷째 해 여름 — 밤 모임', lines: [...(late ? [['', `<i>${spName()}${jo2(spName(), '이', '가')} 「다들 기다리오」 하며 데리러 왔다.</i>`]] : []), [a.name, `군포가 ${GUNPO_OF(4)}냥이라니 — 갓난아기 몫, 돌아가신 분 몫, 떠난 집 몫까지… 이게 사람 사는 세상이오?`], [b.name, '환곡엔 모래, 문서엔 없는 땅… 관아에 글이라도 올려야 하지 않겠소?'],
    ['길손', '「사람이 곧 하늘이라. 그러므로 사람은 평등하며…」 — 아랫녘에서 퍼지는 가르침이라오(동학).'], [S.meName, rd ? `(우리 집엔 글을 아는 ${rd}${jo2(rd, '이', '가')} 있다 — 글을 쓰고 읽어 줄 수 있다)` : '(우리 집엔 아직 글을 아는 사람이 없다)']],
    foot: H3LINE[3], made: '밤 모임 · 이웃의 말 — 꾸민 것 · 동학의 말은 지도서(사회 5-2 p217~218)', btn: '어떻게 할까', onOk: openH4 }); }
function openH4() { S.mode = 'choice'; S.choiceKind = 'h4'; const rd = readerName();
  choiceCard($('chc'), { title: '🌙 밤 모임 — 우리 집은 어떻게 할까', lead: `모인 사람들이 우리를 본다. 엽전 ${S.coin}냥 · 🤝 인심 ${S.favor}${rd ? ` · 📖 ${rd}` : ''}.`,
    opts: [{ k: 'petition', ic: '📜', t: '관아에 글을 올린다', gain: `집집이 돌며 이름을 모은다 — 이름 ${PET.need}개가 모이면 사또가 올해 「달아난 이웃 몫」 군포를 걷지 않는다 · 🤝 +1`, lose: '글 맨 앞에 우리 집 이름이 적힌다 — 아전의 눈 밖에 난다', risk: '이웃이 이름을 안 써 주면 헛걸음 — 할아버지 · 아버지 때 우리가 한 일을 이웃이 기억한다', note: rd ? `📖 ${rd}${jo2(rd, '이', '가')} 글을 읽어 준다 — 망설이는 집도 이름을 쓴다` : '글을 아는 식구가 없다 — 망설이는 집은 동그라미 하나만 그린다' },
      { k: 'watch', def: true, ic: '👀', t: '지켜본다', gain: '아전과 탈이 없다 · 밤에 집을 지킨다', lose: '이웃이 글을 들고 돈다 — 우리 집 이름이 빠져 모자랄 수 있다', note: '모임 일은 이웃들이 알아서 한다' },
      { k: 'bribe', ic: '🪙', t: '아전에게 줄을 댄다', gain: `아전이 올해 우리 집 「달아난 이웃 몫」을 빼 준다 · 다음 해 관아 편에 서면 상이 더 크다`, lose: `엽전 ${PET.bribe}냥 · 이웃이 알게 되면 🤝 −1`, risk: '사람들이 일어나는 날, 우리 집 문 앞에 올지 모른다', off: S.coin < PET.bribe ? `엽전이 모자란다(${PET.bribe}냥 — 지금 ${S.coin}냥)` : '' }],
    hist: H3LINE[3], made: '관아에 글 올리기 · 이름 모으기 · 아전에게 줄 대기 · 값 · 이름 — <small>교과서 밖 이야기</small>',
    onPick: (k) => { S.d4 = k; S.log.push(D3_NAME.h4[k]); const M4 = S.meet; M4.ph = k === 'petition' ? 'sign' : k; M4.t = 0;
      if (k === 'petition') { M4.names = PET.mine; S.grudge = (S.grudge || 0) + 1; say(`우리 집 이름 ${PET.mine}개를 맨 앞에 적었다 — 이웃 집집이 돌며 이름을 모으자 (${PET.need}개면 관아가 받아 준다)`, null, 4.6); }
      else if (k === 'watch') { M4.carrier = ['A', 'B', 'C'].filter((q) => !NB[q].gone).sort((x, y) => (NB[y].rel || 0) - (NB[x].rel || 0))[0] || null; say(`집으로 돌아가 지켜보기로 했다 — ${M4.carrier ? NB[M4.carrier].name : '이웃'}${jo2(M4.carrier ? NB[M4.carrier].name : '이웃', '이', '가')} 글을 들고 집집이 돈다`, null, 4.4); }
      else say(`관아 서쪽 담 밑에서 아전이 기다린다 — 엽전 ${PET.bribe}냥 꾸러미를 건네자`, null, 4.2);
      for (const q in NB) { const n = NB[q]; n.x = n.home[0]; n.z = n.home[1] + 2.2; } back(); } }); }
function signVisit(k, by) { const M4 = S.meet; if (M4.v[k]) return; const a = k === 'L' ? LORD_ANS : signAnswer(k), n = NB[k], nm = k === 'L' ? '양반댁' : `${n.name}네`; M4.v[k] = { ...a, by: by || null }; M4.names += a.names;
  if (k === 'L') talk(extras[0], '상민들 글에 우리 댁 이름을? 썩 물러가라.', 4.4); else if (!n.gone) talk(n.mesh, a.t, 5);
  if (a.names) { SFX.coin(); ring(k === 'L' ? LORD[0] : n.home[0], k === 'L' ? LORD[1] + 7 : n.home[1] + 3.6, 4, 0xfff0a0); } else SFX.bad();
  say(`${by ? `${by}${jo2(by, '이', '가')} 다녀왔다 — ` : ''}${nm} ${a.kind === 'empty' ? '빈집 — 이름을 쓸 사람이 없다' : a.names ? `이름 ${a.names}개` : '이름을 안 썼다'} · 모은 이름 ${M4.names}/${PET.need}`, null, 3.8); hud(); }
const signLeft = () => ['A', 'B', 'C'].filter((k) => !S.meet.v[k]);
function petResult(watch) { const M4 = S.meet, names = watch ? M4.cn : M4.names, ok = names >= PET.need; M4.ph = 'res'; S.petNames = names; S.petOk = ok; if (ok && !watch) S.favor = Math.min(6, S.favor + 1);
  S.log.push(ok ? `글에 이름 ${names}개 — 사또가 「올해는 달아난 이웃 몫을 걷지 않겠다」고 했다` : `글에 이름 ${names}개 — 사또는 글을 받기만 하고 아무 말이 없었다`);
  const rows = (watch ? Object.entries(M4.cv) : Object.entries(M4.v)).map(([k, a]) => [k === 'L' ? '양반댁' : `${NB[k].name}네`, `${a.kind === 'empty' ? '🏚 빈집' : a.names ? `✍ 이름 ${a.names}` : '✖ 안 씀'} — ${a.t}${a.by ? ` <small>(${a.by}${jo2(a.by, '이', '가')} 다녀옴)</small>` : ''}`]);
  revealThen('pet' + S.year, { ic: ok ? '📜' : '🍂', wait: '이튿날 아침 — 사또가 글을 받아 줄까…', res: ok ? '받았다! 「올해는 달아난 이웃 몫을 걷지 않겠다」' : '받기만 하고 아무 말이 없다…', sub: `모인 이름 ${names}/${PET.need}`, bad: !ok }, () => { S.mode = 'choice'; S.choiceKind = 'pet';   /* 채우기 3: 뒤집히는 카드 뒤에 이야기 카드 */
  talkCard($('chc'), { title: ok ? '📜 이튿날 아침 — 사또가 글을 받았다' : '📜 이튿날 아침 — 글은 흐지부지', lines: [...(watch ? [['', `<i>우리는 집에서 지켜보았다. ${M4.carrier ? NB[M4.carrier].name : '이웃'}${jo2(M4.carrier ? NB[M4.carrier].name : '이웃', '이', '가')} 글을 들고 돌았다.</i>`]] : [['우리 집', `✍ 이름 ${PET.mine} — 맨 앞에 적었다`]]), ...rows,
    ['', `<b>모인 이름 ${names}/${PET.need}</b> — ${ok ? '사또: 「올해는 달아난 이웃 몫 군포를 걷지 않겠다.」' : '사또는 글을 받기만 하고 아무 말이 없었다.'}${!watch ? ' 아전이 우리 집 이름을 장부에 적었다.' : ''}`]],
    foot: H3LINE[3], made: '관아에 글 올리기 · 사또의 대답 · 이름 수 — <small>교과서 밖 이야기</small>', btn: '아침 — 여름 일을 시작한다', onOk: endNight }); }); }
function bribeDone(miss) { const M4 = S.meet; M4.ph = 'res'; S.mode = 'choice'; S.choiceKind = 'pet';
  if (!miss) { S.coin -= PET.bribe; S.bribed = 1; S.favor = Math.max(0, S.favor - 1); S.log.push(`아전에게 엽전 ${PET.bribe}냥을 건넸다 — 이웃들이 수군거렸다`); talk(ajeon, '흠, 눈치가 있구먼. 올해 댁 몫은 내가 좀 봐주지.', 4.4); SFX.coin(); }
  else S.log.push('아전을 만나지 못하고 돌아왔다');
  talkCard($('chc'), { title: miss ? '🪙 밤길 — 아전을 만나지 못했다' : '🪙 관아 담 밑 — 아전에게 줄을 댔다', lines: miss ? [['', '밤이 깊도록 아전은 나오지 않았다. 엽전은 그대로 두고 돌아왔다.']] : [['아전', '흠, 눈치가 있구먼. 올해 댁 「달아난 이웃 몫」은 내가 빼 주지.'], ['이웃', '(이튿날 수군수군) 그 집은 아전한테 줄을 댔다며?'], ['', `엽전 −${PET.bribe}냥 · 🤝 −1 · 올해 군포에서 달아난 이웃 몫이 빠진다`]],
    foot: H3LINE[3], made: '아전에게 줄 대기 · 값 — <small>교과서 밖 이야기</small>', btn: '아침 — 여름 일을 시작한다', onOk: endNight }); }
function endNight() { S.night = null; skyKey = ''; if (S.meet) S.meet.ph = 'done'; S.px = HOME[0]; S.pz = HOME[1] + 2; S.carry = null; S.torch = 0; ajeon.visible = false; S.aj = null;
  for (const k in NB) { const n = NB[k]; n.x = n.home[0]; n.z = n.home[1]; n.wait = 1; n.mesh.visible = !n.gone; } back(); }
/* ── 다섯째 해 봄: 「1862년, 사람들이 일어난다」 ── */
function open1862() { S.mode = 'choice'; S.choiceKind = 'h5'; const rich = isRich(), M = mem2();
  choiceCard($('chc'), { title: '🔥 3대 다섯째 해 봄 — 1862년, 사람들이 일어난다', lead: `아랫녘 고을들에서 사람들이 횃불을 들었다는 소식 — 오늘 밤 우리 고을 사람들도 정자나무 아래 모여 관아로 간단다. 머릿수건을 매고, 억지 빚이 적힌 <b>곳간 장부</b>를 태우러.${rich ? ' 우리 집은 넓은 논을 가진 <b>부잣집</b>이다 — 사람들이 우리 문 앞에도 올지 모른다.' : ''} 🤝 인심 ${S.favor}${S.debt ? ` · 📜 빚 ${S.debt}냥` : ''}.`,
    opts: [{ k: 'lead', ic: '🔥', t: '앞장선다', gain: `🤝 인심 +2 · 사람들이 우리 집을 믿는다 · 장부가 타면 우리 집 빚 문서 ${RISE.debt}냥이 사라진다`, lose: '앞장선 사람은 뒤에 관아에 잡혀갈 수 있다', risk: '맨 앞에서 횃불을 들고 걷는다 — 사람들이 뒤따른다', note: '다치는 사람은 없다 — 장부만 탄다' },
      { k: 'follow', def: true, ic: '🧑‍🤝‍🧑', t: '따라간다', gain: `🤝 인심 +1 · 장부가 타면 우리 집 빚 문서 ${RISE.debt}냥이 사라진다`, lose: '밤에 집을 비운다', risk: '관아는 따라간 사람도 기억한다', note: '횃불 무리 뒤에서 걷는다' },
      { k: 'shut', ic: '🚪', t: '문을 닫는다', gain: '잡혀갈 일도, 아전 눈 밖에 날 일도 없다', lose: '🤝 인심 −1 — 「같이 안 나온 집」', risk: rich ? '부잣집이면 사람들이 문 앞에 올 수 있다' : '빚 문서는 그대로 남는다', note: '사립문을 닫고 집을 지킨다' },
      { k: 'gov', ic: '🏛', t: '관아 편에 선다', gain: `관아가 상으로 ${RISE.gov + (S.bribed ? 10 : 0)}냥${S.bribed ? '(지난해 줄을 댄 덕에 더)' : ''} · 아전과 탈이 없다`, lose: '🤝 인심 −2 — 이웃이 등을 돌린다', risk: rich ? '부잣집이면 곳간이 털릴 수 있다' : '이웃들이 오래 기억한다', note: '관아 곳간 앞에 선다' }],
    hist: H3LINE[4], made: '1862년 농민 봉기 · 횃불 · 장부 태우기 · 값 · 이름 — <small>교과서 밖 이야기</small>(사회 5-2 지도서에 없다)',
    onPick: (k) => { S.d5 = k; S.log.push(D3_NAME.h5[k]); const fv = { lead: 2, follow: 1, shut: -1, gov: -2 }[k]; S.favor = clamp(S.favor + fv, 0, 6); if (k === 'gov') { S.coin += RISE.gov + (S.bribed ? 10 : 0); S.grudge = 0; } if (k === 'lead' || k === 'follow') S.grudge = (S.grudge || 0) + (k === 'lead' ? 2 : 1);
      S.night = 'rise'; S.nightT = 0; S.carry = null; S.torch = 0; skyKey = ''; for (const c of RISE_M) { c.gone = false; c.x = FIRE[0]; c.z = FIRE[1]; } S.rise = { ph: k === 'lead' || k === 'follow' ? 'gather' : k === 'shut' ? 'home' : 'gov', t: 0, s: 0, crumbs: [], idle: 0, burnT: 0, burned: false, stood: 0, gateT: 0, richT: 0, rich: false, done: false };
      say(k === 'lead' || k === 'follow' ? '밤 — 정자나무 아래 모닥불 곁에 머릿수건을 맨 사람들이 횃불을 들고 모였다' : k === 'shut' ? '밤 — 마을 쪽에서 횃불이 일렁인다. 사립문을 닫고 집을 지키자' : '밤 — 관아로 가서 곳간 앞에 서자. 횃불 무리가 온다는 소문이다', null, 4.6); back(); } }); }
function burnLedger(byCrowd) { const R5 = S.rise; if (R5.ph === 'burn' || R5.burned) return; R5.ph = 'burn'; R5.burnT = 0; SFX.drum(0.4); noise(0.8, 0.12, 900);
  say(byCrowd ? '사람들이 횃불을 장부에 댔다 — 억지 빚이 적힌 장부가 탄다' : '횃불을 장부에 댔다 — 억지로 꾼 쌀 · 없는 땅 세금이 적힌 장부가 탄다', null, 4.4); }
function afterBurn() { const R5 = S.rise; R5.burned = true; const k = S.d5; if (k === 'lead' || k === 'follow') { const cut = Math.min(S.debt, RISE.debt); S.debt -= cut; S.burnCut = cut; S.log.push(`관아 곳간 장부가 탔다${cut ? ` — 우리 집 빚 문서 ${cut}냥도 같이 사라졌다` : ''}`); } else S.log.push('관아 곳간 장부가 탔다는 소식을 들었다');
  if (k === 'gov') talk(RISE_M[0].m, '…관아 편에 선 집이구먼.', 4.4); else if (k !== 'shut') talk(RISE_M[1].m, '장부가 탔다! 이제 억지 빚은 없다!', 3.6);
  if (isRich()) { R5.ph = 'rich'; R5.richT = 0; R5.rich = true; S.px = RSHUT[0] - 1; S.pz = RSHUT[1] + 0.6; S.torch = 0; const sc = S.favor + memBonus() - (S.bribed ? 1 : 0); R5.pass = sc >= RISE.rich; R5.score = sc; say('집으로 돌아오니 — 횃불 무리가 우리 집 사립문 앞에도 왔다!', null, 4.2); SFX.drum(0.35); }
  else promise1862(); }
function promise1862() { const R5 = S.rise; R5.ph = 'res'; S.mode = 'choice'; S.choiceKind = 'promise';
  talkCard($('chc'), { title: '📜 며칠 뒤 — 새로 온 관리의 약속', lines: [['', '<i>나라에서 새 관리를 보냈다. 관아 앞에 방이 붙었다.</i>'], ['새 관리', '「억지로 꿔 주는 쌀은 그만두고, 잘못 걷던 군포를 바로잡겠노라.」'], ['이웃', '이번엔 정말 고쳐질까…'], [S.meName, '올해 군포는 장정 몫만 나온단다. 갓난아기 몫 · 떠난 집 몫은 안 걷는다고.']],
    foot: H3LINE[4], made: '1862년 농민 봉기 · 장부 태우기 · 새 관리의 약속 · 값 · 이름 — <small>교과서 밖 이야기</small>', btn: '봄 일을 시작한다', onOk: () => { S.promise = 1; S.log.push('새 관리가 잘못 걷던 세금을 바로잡겠다고 약속했다'); endNight(); } }); }
/* ── 밤의 할 일 · 일 · 흐름(update 에서) ── */
function nightTasks() { const L = [], M4 = S.meet || {}, R5 = S.rise || {}, add = (o) => L.push({ req: true, ...o });
  if (S.night === 'meet') {
    if (M4.ph === 'go') add({ id: 'meet', t: '정자나무 아래 밤 모임에 가기', how: '마을 어귀 정자나무 곁 모닥불(노란 고리) — 고을 사람들과 먼 길 온 길손이 모였다', done: () => !!M4.heard, at: () => [pads.meet.x, pads.meet.z], tag: '🔥 밤 모임' });
    if (M4.ph === 'sign') { const rd = readerName(); for (const k of ['A', 'B', 'C']) { const n = NB[k]; add({ id: 'sign' + k, t: n.gone ? `${n.name}네 빈집에도 가 보기` : `${n.name}네에 글을 내밀고 이름 받기`, how: `${n.name}네 마당 노란 고리에 가만히 서기 — 할아버지 · 아버지 때 우리가 한 일을 그 집이 기억한다${rd ? ` · 📖 ${rd}${jo2(rd, '이', '가')} 글을 읽어 준다` : ''} · 가만히 있어도 ${spName()}${jo2(spName(), '이', '가')} 한 집씩 돈다`, done: () => !!M4.v[k], at: () => [pads['sign' + k].x, pads['sign' + k].z], tag: n.gone ? '🏚 빈집' : `📜 ${n.name}네` }); }
      L.push({ id: 'signL', t: '양반댁에도 글을 내밀어 보기', how: '양반댁 대문 앞 노란 고리 — 먼 길이다', done: () => !!M4.v.L, at: () => [pads.signL.x, pads.signL.z], tag: '📜 양반댁' }); }
    if (M4.ph === 'watch') add({ id: 'wdoor', t: '집으로 돌아가 사립문 닫고 지켜보기', how: `우리 집 사립문 안 흰 고리 — ${M4.carrier ? NB[M4.carrier].name : '이웃'}${jo2(M4.carrier ? NB[M4.carrier].name : '이웃', '이', '가')} 등불을 들고 집집이 돈다`, done: () => !!M4.home, at: () => [pads.wdoor.x, pads.wdoor.z], tag: '🚪 지켜보기' });
    if (M4.ph === 'bribe') add({ id: 'bribe', t: `관아 서쪽 담 밑에서 아전에게 엽전 ${PET.bribe}냥 건네기`, how: '읍내 관아 서쪽 담 밑(보라 고리) — 아전이 몰래 기다린다', done: () => false, at: () => [pads.bribe.x, pads.bribe.z], tag: '🪙 아전' });
    if (!L.length) add({ id: 'mwait', t: '아침을 기다리기', how: '이웃들이 이야기를 마무리한다', done: () => false, at: () => [pads.wdoor.x, pads.wdoor.z], tag: '🌙' }); }
  if (S.night === 'rise') { const ph = R5.ph, k = S.d5, arrived = R5.s >= RPL[RPL.length - 1] - 0.5;
    if (ph === 'gather') add({ id: 'torch', t: '정자나무 아래에서 횃불 받아 들기', how: '모닥불 곁 주황 고리 — 머릿수건을 맨 사람들이 횃불을 들고 모였다', done: () => R5.ph !== 'gather', at: () => [pads.meet.x, pads.meet.z], tag: '🔥 횃불' });
    if (ph === 'march' && k === 'lead') add({ id: 'rlead', t: '앞장서서 관아 문 앞으로 — 사람들이 뒤따른다', how: '동쪽 큰길 → 읍내 → 관아 문(주황 고리) · 뒤를 돌아보면 횃불이 줄지어 따라온다', done: () => R5.ph !== 'march', at: () => RGATE, tag: '🏛 관아 문' });
    if (ph === 'march' && k === 'follow') add({ id: 'rfollow', t: arrived ? '관아 문 앞에 선 사람들 곁으로' : '횃불 무리를 따라 관아로', how: '횃불 무리 뒤를 따라 걷는다 — 너무 뒤처지면 사람들이 기다려 준다', done: () => R5.ph !== 'march', at: () => (arrived ? RGATE : crowdBack()), tag: '🔥 횃불 무리' });
    if (ph === 'gate' && (k === 'lead' || k === 'follow')) add({ id: 'burn', t: '곳간 장부 태우기 — 억지 빚이 적힌 장부', how: '관아 문 앞 책상(주황 고리)에 가만히 서기 — 포졸들은 물러섰고 아무도 다치지 않는다 · 장부만 탄다', done: () => R5.burned, at: () => [pads.ledger.x, pads.ledger.z], tag: '📕 장부' });
    if (ph === 'burn') add({ id: 'rburn', t: '장부가 탄다…', how: '억지로 꾼 쌀 · 없는 땅 세금 · 갓난아기 몫 군포가 적힌 장부', done: () => R5.burned, at: () => [pads.ledger.x, pads.ledger.z], noBeam: true, tag: '🔥' });   /* noBeam: 타는 동안은 빛기둥을 끈다 — 불이 보이게 */
    if (ph === 'home') add({ id: 'rshut', t: R5.stood ? '사립문 안에서 횃불 무리가 지나가기를 기다리기' : '사립문을 닫고 집 지키기', how: '우리 집 사립문 안 흰 고리 — 큰길로 횃불이 지나간다', done: () => R5.burned, at: () => [pads.rshut.x, pads.rshut.z], tag: '🚪 집 지키기' });
    if (ph === 'gov' || (ph === 'gate' && k === 'gov')) add({ id: 'rgov', t: R5.stood ? '관아 곳간 앞에 서 있기 — 사람들이 온다' : '관아 곳간 앞을 지키기', how: '읍내 관아 문 동쪽 쌀가마 곁(파란 고리)', done: () => R5.burned, at: () => [pads.rgov.x, pads.rgov.z], tag: '🏛 관아 곳간' });
    if (ph === 'rich') add({ id: 'rrich', t: '횃불 무리가 우리 집 앞에 왔다 — 사립문 안에서 지켜보기', how: R5.pass ? '…사람들이 우리 집을 알아본다' : '식구들은 방 안에서 숨을 죽였다 — 다친 사람은 없다', done: () => R5.ph !== 'rich', at: () => [pads.rshut.x, pads.rshut.z], noBeam: true, tag: '🚪 사립문' });   /* 이미 사립문 안에 서 있다 — 빛기둥 없이 무리를 본다 */
    if (!L.length) add({ id: 'rwait', t: '날이 밝기를 기다리기', how: '횃불이 하나둘 꺼진다', done: () => false, at: () => [pads.rshut.x, pads.rshut.z], tag: '🌙' }); }
  return L; }
function nightJob() { const M4 = S.meet || {}, R5 = S.rise || {}, nr = (key) => near([pads[key].x, pads[key].z], 2);
  if (S.night === 'meet') {
    if (M4.ph === 'go' && nr('meet')) return { key: 'meet', need: 1.0, label: '모닥불 곁에 끼어 앉기', fn: () => meetTalk(false) };
    if (M4.ph === 'sign') { for (const k of ['A', 'B', 'C']) if (!M4.v[k] && nr('sign' + k)) return { key: 'sign' + k, need: 1.4, label: NB[k].gone ? '빈집 마당에 서 보기' : `${NB[k].name}네에 글을 내밀기`, fn: () => signVisit(k, null) }; if (!M4.v.L && nr('signL')) return { key: 'signL', need: 1.4, label: '양반댁에 글을 내밀기', fn: () => signVisit('L', null) }; }
    if (M4.ph === 'watch' && !M4.home && nr('wdoor')) return { key: 'wdoor', need: 1.6, label: '사립문 닫고 지켜보기', fn: () => { M4.home = 1; say(`사립문을 닫았다 — 멀리 ${M4.carrier ? NB[M4.carrier].name : '이웃'}의 등불이 집집이 옮겨 다닌다`, null, 4); } };
    if (M4.ph === 'bribe' && nr('bribe')) return { key: 'bribe', need: 2, label: `아전에게 엽전 ${PET.bribe}냥 꾸러미 건네기`, fn: () => bribeDone(false) };
    return null; }
  if (S.night === 'rise') { const k = S.d5, arrived = R5.s >= RPL[RPL.length - 1] - 0.5;
    if (R5.ph === 'gather' && nr('meet')) return { key: 'torch', need: 1.2, label: '횃불 받아 들기', fn: () => { R5.ph = 'march'; R5.s = 0; R5.idle = 0; S.torch = 1; R5.crumbs = [[S.px, S.pz]]; say(k === 'lead' ? '횃불을 높이 들었다 — 앞장서서 관아로! 사람들이 뒤따른다' : '횃불을 받아 들었다 — 사람들을 따라 관아로', null, 4); } };
    if (R5.ph === 'march' && (k === 'lead' || arrived) && near(RGATE, 2.6)) return { key: 'rgate', need: 0.8, label: '관아 문 앞에 선다', fn: () => gateOpen() };
    if (R5.ph === 'gate' && (k === 'lead' || k === 'follow') && nr('ledger')) return { key: 'burn', need: RISE.burn, label: '횃불을 장부에 — 억지 빚이 적힌 장부를 태운다', fn: () => burnLedger(false) };
    if (R5.ph === 'home' && !R5.stood && nr('rshut')) return { key: 'rshut', need: 1.5, label: '사립문을 닫는다', fn: () => { R5.stood = 1; say('사립문을 닫았다 — 큰길로 횃불이 줄지어 지나간다', null, 3.6); } };
    if ((R5.ph === 'gov' || R5.ph === 'gate') && k === 'gov' && !R5.stood && nr('rgov')) return { key: 'rgov', need: 1.5, label: '관아 곳간 앞에 선다', fn: () => { R5.stood = 1; say('관아 곳간 앞에 섰다 — 멀리서 횃불이 다가온다', null, 3.6); } };
    return null; }
  return null; }
const crowdBack = () => { const R5 = S.rise, c = along(R5.s - 6); return [c[0], c[1]]; };
function gateOpen() { const R5 = S.rise; if (R5.ph === 'gate') return; R5.ph = 'gate'; R5.gateT = 0; R5.idle = 0; R5.s = RPL[RPL.length - 1]; SFX.drum(0.5); T.step('관아 문 앞!', '포졸들이 물러섰다 — 아무도 다치지 않았다 · 이제 곳간 장부를', 2.8); say('관아 문 앞 — 포졸들이 물러섰다. 아무도 다치지 않았다. 이제 곳간 장부를!', null, 4.4); }
function meetTick(dt) { const M4 = S.meet; M4.t += dt;
  if (M4.ph === 'go' && S.nightT > PET.meetIdle) { S.px = pads.meet.x + 1.2; S.pz = pads.meet.z + 0.8; meetTalk(true); return; }
  if (M4.ph === 'sign') { if (M4.t > PET.help && signLeft().length) { M4.t = 0; const k = signLeft().sort((a, b) => dist(HOME[0], HOME[1], NB[a].home[0], NB[a].home[1]) - dist(HOME[0], HOME[1], NB[b].home[0], NB[b].home[1]))[0]; signVisit(k, spName()); }
    if (!signLeft().length) { M4.endT = (M4.endT || 0) + dt; if (M4.endT > 1.4) petResult(false); } }
  if (M4.ph === 'watch') { const ks = ['A', 'B', 'C'], seq = ks.filter((k) => k !== M4.carrier), step = PET.watchSec / (seq.length + 1);
    if (M4.carrier && !M4.cv[M4.carrier]) { M4.cv[M4.carrier] = { names: 3, kind: 'warm', t: '우리 집이 앞장서 글을 들었소.' }; M4.cn += 3; }
    seq.forEach((k, i) => { if (M4.t >= step * (i + 1) && !M4.cv[k]) { const a = signAnswer(k, true); M4.cv[k] = a; M4.cn += a.names; if (!NB[k].gone) talk(NB[k].mesh, a.t, 4.4); } });
    if (M4.t >= PET.watchSec && (M4.home || M4.t >= PET.watchSec + 8)) petResult(true); }
  if (M4.ph === 'bribe' && M4.t > 30) bribeDone(true); }
function riseTick(dt) { const R5 = S.rise, k = S.d5, L = RPL[RPL.length - 1]; R5.t += dt; R5.idle = S.moving ? 0 : R5.idle + dt;
  if (R5.ph === 'gather' && S.nightT > RISE.idle) { R5.ph = 'march'; R5.s = 0; S.torch = 1; const c = along(0); S.px = c[0] - 2; S.pz = c[1] + 1.6; R5.crumbs = [[S.px, S.pz]]; R5.idle = 0; say('이웃들이 「같이 가세」 하며 횃불을 쥐여 주었다', null, 4); }
  if (R5.ph === 'march') {
    if (k === 'lead') { const cb = R5.crumbs, last = cb[cb.length - 1]; if (!last || dist(last[0], last[1], S.px, S.pz) > 0.9) { cb.push([S.px, S.pz]); if (cb.length > 60) cb.shift(); } if (R5.idle > 12) { S.px = RGATE[0]; S.pz = RGATE[1] + 0.6; gateOpen(); } }
    else { const c = along(R5.s), far = dist(S.px, S.pz, c[0], c[1]); if (far < 22 || R5.s < 8) R5.s = Math.min(L, R5.s + RISE.v * dt); else say('사람들이 걸음을 늦추고 기다린다 — 횃불 무리를 따라가자', 'rwait', 3);
      if (R5.idle > 12 && R5.s >= L - 0.5) { S.px = RGATE[0] - 1.4; S.pz = RGATE[1] + 1.2; say('사람들 틈에 섞여 관아 문 앞까지 왔다', null, 3.4); gateOpen(); } else if (R5.idle > 12 && far > 22) { R5.s = Math.min(L, R5.s + RISE.v * dt); } } }
  if ((R5.ph === 'home' || R5.ph === 'gov') && R5.s < L) { R5.s = Math.min(L, R5.s + RISE.v * dt); if (R5.s >= L) { R5.ph = 'gate'; R5.gateT = 0; if (k === 'shut') say('멀리 읍내 쪽 하늘이 붉다 — 사람들이 관아 앞에 모였단다', null, 4); else say('횃불 무리가 관아 문 앞에 왔다 — 포졸들이 물러선다', null, 4); } }
  if (R5.ph === 'gate') { R5.gateT += dt; if (k === 'shut' || k === 'gov' ? R5.gateT > (k === 'gov' ? 4.5 : 3) : R5.idle > 10) burnLedger(true); }
  if (R5.ph === 'burn') { R5.burnT += dt; if (R5.burnT > 3.4) afterBurn(); }
  if (R5.ph === 'rich') { R5.richT += dt; const T = R5.richT;
    if (T > 4 && !R5.said) { R5.said = 1; const M = mem2(); talk(RISE_M[3].m, R5.pass ? (M.openedGranary || (M.gave || []).length ? '이 집은 곳간을 열었던 집이오! 지나가세.' : k === 'lead' || k === 'follow' ? '이 집은 우리와 같이 나선 집이오. 지나가세.' : '이 집은 이웃을 저버린 적이 없소. 지나가세.') : '이 집 곳간엔 쌀이 넘친다지! 곳간을 열어라!', 4.4); }
    if (!R5.pass && T > 7.5 && !R5.took) { R5.took = 1; const before = S.rice; S.rice = Math.min(S.rice, 1); S.raid = 'raid'; S.raidN = before - S.rice; S.log.push(S.raidN > 0 ? `횃불 무리가 우리 곳간에서 쌀 ${S.raidN}섬을 지고 갔다 — 다친 사람은 없었다` : '횃불 무리가 우리 곳간을 뒤졌지만 가져갈 쌀이 없었다 — 다친 사람은 없었다'); say(S.raidN > 0 ? `곳간이 털렸다 — 쌀 ${S.raidN}섬을 지고 갔다. 다친 사람은 없다` : '곳간을 뒤졌지만 가져갈 쌀이 없었다. 다친 사람은 없다', null, 4.4); SFX.sad(); hud(); }
    if (R5.pass && T > 4.2 && !S.raid) { S.raid = 'pass'; S.log.push('횃불 무리가 우리 집 사립문 앞에 왔다가 그냥 지나갔다'); }
    if (T > (R5.pass ? 9 : 12)) promise1862(); } }
/* ── 밤의 모습: 모닥불 · 모임 · 등불 · 횃불 무리 · 장부 · 내 횃불 ── */
function nightVis(dt) { const on = G3(), nm = on && S.night === 'meet', nr = on && S.night === 'rise', M4 = S.meet || {}, R5 = S.rise || {}, t = S.t;
  const fireOn = (nm && M4.ph === 'go') || (nr && R5.ph === 'gather'); FIRE_G.visible = fireOn; if (fireOn) flick(FIRE_G, t, 1.3);
  for (let i = 0; i < MEET_M.length; i++) { const m = MEET_M[i]; m.visible = nm && M4.ph === 'go'; if (m.visible) { walkAnim(m, 0, false); workPose(m, i % 2 ? 'haggle' : null, t + i, dt); } }
  if (on && S.night) { for (const k in NB) { const n = NB[k]; if (n.gone) continue; if (nm && M4.ph === 'go') { const i = { A: 0, B: 1, C: 2 }[k], a = 0.6 + i * 1.1; n.x = FIRE[0] + Math.cos(a) * 3; n.z = FIRE[1] + Math.sin(a) * 3; n.mesh.rotation.y = Math.atan2(FIRE[0] - n.x, FIRE[1] - n.z); }
      n.mesh.position.set(n.x, 0, n.z); n.mesh.visible = !(nr && R5.ph !== 'res'); walkAnim(n.mesh, 0, false); workPose(n.mesh, n.mesh._talk && n.mesh._talk.t > 0 ? 'haggle' : null, t, dt); }
    if (nm && M4.ph === 'watch' && M4.carrier) { const n = NB[M4.carrier], ks = ['A', 'B', 'C'].filter((q) => q !== M4.carrier), step = PET.watchSec / (ks.length + 1), pts = [[n.home[0], n.home[1] + 2.2], ...ks.map((q) => [NB[q].home[0], NB[q].home[1] + 3.2]), [n.home[0], n.home[1] + 2.2]], f = clamp(M4.t / step, 0, pts.length - 1.001), i = Math.floor(f), g = clamp((f - i) * 1.6, 0, 1), A = pts[i], B = pts[i + 1];
      n.x = lerp(A[0], B[0], g); n.z = lerp(A[1], B[1], g); n.mesh.position.set(n.x, 0, n.z); n.mesh.rotation.y = Math.atan2(B[0] - A[0], B[1] - A[1]); walkAnim(n.mesh, t * 9, g > 0 && g < 1); LAMP_C.visible = true; LAMP_C.position.set(n.x + 0.5, 0, n.z + 0.3); } else LAMP_C.visible = false; }
  else LAMP_C.visible = false;
  for (const k in LAMPS) { const v = (nm && ((M4.v && M4.v[k] && M4.v[k].names > 0) || (M4.cv && M4.cv[k] && M4.cv[k].names > 0))); LAMPS[k].visible = !!v; if (v) flick(LAMPS[k], t + k.charCodeAt(0), 0.6); }
  if (on) for (let i = 0; i < 6; i++) G3Q[i].visible = !S.night || (i === 5 && nr && R5.ph !== 'gate' && R5.ph !== 'burn' && R5.ph !== 'rich');
  const gateT = nr && (R5.ph === 'gate' || R5.ph === 'burn' || R5.ph === 'rich') ? (R5.ph === 'gate' ? R5.gateT : 9) : 0;
  G3P.forEach((m, i) => { const x0 = i ? 273.9 : 268.1; if (gateT > 0) { const f = clamp(gateT / 2, 0, 1); m.position.set(lerp(x0, 271 + (i ? 1.2 : -1.2), f), 0, lerp(113.1, 106.5, f)); m.rotation.y = Math.PI; walkAnim(m, t * 8 + i, f < 1); m.visible = f < 1; } else { m.position.set(x0, 0, 113.1); m.rotation.y = 0; m.visible = on && G3(); } });
  if (nm && M4.ph === 'bribe') { ajeon.visible = true; ajeon.position.set(pads.bribe.x - 1.6, 0, pads.bribe.z - 0.4); ajeon.rotation.y = Math.PI / 2; walkAnim(ajeon, 0, false); }
  /* 횃불 무리 */
  const crowdOn = nr && R5.ph !== 'res'; for (let j = 0; j < RISE_M.length; j++) { const c = RISE_M[j]; c.m.visible = crowdOn && !(R5.ph === 'rich' && c.gone); if (!c.m.visible) continue; flick(c.fl, t * 1.1 + j, 0.9); }
  if (crowdOn) crowdPlace(dt);
  TORCH_ME.visible = nr && !!S.torch && (R5.ph === 'march' || R5.ph === 'gate' || R5.ph === 'burn'); if (TORCH_ME.visible) { const a = S.pdir; TORCH_ME.position.set(S.px + Math.cos(a) * 0.15 - Math.sin(a) * 0.42, 0, S.pz + Math.sin(a) * 0.15 + Math.cos(a) * 0.42); flick(TORCH_ME.userData.fl, t * 1.2, 0.9); }
  /* 장부: 책상 위 장부 셋 → 타는 불 → 재 */
  const ledOn = on && S.year === 5 && (nr || (S.rise && S.rise.burned && S.season === 0)); LEDGER.visible = !!ledOn;
  if (ledOn) { const b = R5.ph === 'burn' ? clamp(R5.burnT / 3.2, 0, 1) : R5.burned ? 1 : 0, u = LEDGER.userData; u.books.forEach((bk, i) => { bk.scale.set(1 - b * 0.35, Math.max(0.05, 1 - b * (1.1 - i * 0.1)), 1 - b * 0.3); bk.material.color.setHex(b > 0.55 ? 0x2a2420 : b > 0.2 ? 0x8a6a40 : (bk.userData.c0 || 0xe8dcb0)); });
    u.fire.visible = R5.ph === 'burn'; if (u.fire.visible) { u.fire.scale.setScalar(0.4 + Math.sin(Math.min(1, b * 1.4) * Math.PI) * 0.9); flick(u.fire, t * 1.4, 1); }
    u.ash.visible = b >= 1; u.embers.forEach((e, i) => { e.visible = R5.ph === 'burn'; if (!e.visible) return; const ph = (t * 0.7 + i * 0.137) % 1; e.position.set(Math.sin(i * 2.3 + t) * 0.5 * ph, 0.95 + ph * 3.2, Math.cos(i * 1.7) * 0.4 * ph); e.material.opacity = 1 - ph; }); } }
function camFocus() { if (!G3() || S.night !== 'rise' || !S.rise) return null; const R5 = S.rise, ph = R5.ph; let q = null;
  if (ph === 'march' && S.d5 !== 'lead') { const c = along(R5.s); q = [c[0], c[1]]; } else if (ph === 'rich') q = [GATE_OUT[0] + 3.2, GATE_OUT[1]];
  if (!q || dist(q[0], q[1], S.px, S.pz) > 30) return null; return [(S.px + q[0]) / 2, (S.pz + q[1]) / 2]; }
function flick(g, t, k) { const f = 1 + (Math.sin(t * 13) * 0.08 + Math.sin(t * 7.3) * 0.06) * k, q = g.userData.flk || g; q.scale.y = f * (g.userData.sy || 1); }   /* flk: 구운 모닥불 · 등롱은 불빛 묶음만 일렁인다(돌 · 기둥은 가만히) */
function crowdPlace(dt) { const R5 = S.rise, k = S.d5, ph = R5.ph, n = RISE_M.length, t = S.t;
  const put = (j, x, z, face, moving) => { const c = RISE_M[j], d = dist(c.x, c.z, x, z), mv = moving == null ? d > 0.05 : moving; if (d > 6 && d < 30 && ph !== 'march') { c.x = lerp(c.x, x, Math.min(1, dt * 3)); c.z = lerp(c.z, z, Math.min(1, dt * 3)); } else { c.x = x; c.z = z; } c.m.position.set(c.x, 0, c.z); c.m.rotation.y = face; walkAnim(c.m, t * 9 + j, mv); };
  if (ph === 'gather' || ((ph === 'home' || ph === 'gov') && R5.s <= 0.01)) { for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2 + 0.3, x = FIRE[0] + Math.cos(a) * 3.6, z = FIRE[1] + Math.sin(a) * 3.2; put(j, x, z, Math.atan2(FIRE[0] - x, FIRE[1] - z), false); } return; }
  if (ph === 'march' && k === 'lead') { const cb = R5.crumbs; for (let j = 0; j < n; j++) { const idx = cb.length - 1 - (2 + j), p = cb[Math.max(0, idx)], q = cb[Math.max(0, idx - 1)] || p, side = (j % 2 ? 0.8 : -0.8), dx = p[0] - q[0], dz = p[1] - q[1], l = Math.hypot(dx, dz) || 1; put(j, p[0] - dz / l * side, p[1] + dx / l * side, Math.atan2(dx, dz), S.moving); } return; }
  if (ph === 'march' || ph === 'home' || ph === 'gov') { const c = along(R5.s), moving = R5.s < RPL[RPL.length - 1] - 0.5; for (let j = 0; j < n; j++) { const back = 0.6 + (j >> 1) * 1.5, side = (j % 2 ? 1 : -1) * 0.95, p = along(R5.s - back); put(j, p[0] - Math.sin(p[2]) * side, p[1] + Math.cos(p[2]) * side, -p[2] + Math.PI / 2, moving); } return; }
  if (ph === 'gate' || ph === 'burn') { for (let j = 0; j < n; j++) { const a = Math.PI * (0.15 + j / (n - 1) * 0.7), cx = ph === 'burn' ? LEDG[0] - 1.5 : RGATE[0], x = cx + Math.cos(a) * 4.2, z = RGATE[1] + 0.8 + Math.sin(a) * 2.6; put(j, x, z, Math.atan2(cx - x, 113 - z), false); } return; }
  if (ph === 'rich') { const T = R5.richT, gx = GATE_OUT[0] + 3.2, gz = GATE_OUT[1]; for (let j = 0; j < n; j++) { const c = RISE_M[j], row = (j >> 1) * 1.4, side = (j % 2 ? 1 : -1) * 0.9;
      let x = lerp(98, gx, clamp(T / 4, 0, 1)) + row, z = gz + side, face = -Math.PI / 2, mv = T < 4;
      if (R5.pass && T > 5) { x = lerp(gx, 112, clamp((T - 5) / 4, 0, 1)) + row; face = Math.PI / 2; mv = true; }
      if (!R5.pass && T > 5 && j < 3) { const g0 = [gx + row, gz + side], gr = [GRAN[0] + 1.4 + j * 1.2, GRAN[1] + 1.6]; if (T < 7.5) { const f = clamp((T - 5) / 2.5, 0, 1); x = lerp(g0[0], gr[0], f); z = lerp(g0[1], gr[1], f); face = Math.atan2(gr[0] - g0[0], gr[1] - g0[1]); mv = f < 1; } else { const f = clamp((T - 7.5) / 4, 0, 1); x = lerp(gr[0], 112, f); z = lerp(gr[1], gz + side, f); face = Math.PI / 2; mv = true; } }
      else if (!R5.pass && T > 8) { x = lerp(gx, 112, clamp((T - 8) / 4, 0, 1)) + row; face = Math.PI / 2; mv = true; }
      c.sack.visible = !R5.pass && j < 3 && T > 7.5; c.gone = x > 110; put(j, x, z, face, mv); } } }
/* ── 고을을 떠난 집의 넷째 · 다섯째 해(산골 지역은 다음 차례 — 여기선 포구 고을에서 품을 팔며 이야기 카드로) ── */
function fledStory() { S.mode = 'g3card'; document.body.classList.remove('night3'); S.year = 4; S.season = 0; S.fledPlace = '포구 고을'; const nm = S.meName;
  overlay(`<h1 style="font-size:32px">떠난 집 — 포구 고을에서</h1><p>밤길을 사흘 걸어 강 아래 <b>포구 고을</b>에 닿았다. ${nm}네는 포구에서 짐을 져 주고 품을 판다.</p>
    <p class="g2nb">· 군포 고지서도, 빚 문서도 여기까지는 따라오지 않았다.<br>· 대신 내 논이 없다 — 객주 창고 뒤 셋방에 산다.<br>· 아이들은 포구 장날마다 짐꾼 아이들과 어울린다.</p>
    <div class="fact"><small style="opacity:.8">꾸민 것 — 떠난 집이 포구에서 사는 모습 · 산골(광산 · 화전) 지역은 다음 차례에 열린다</small></div>`, '넷째 해 — 포구의 밤', fledH4); }
function fledH4() { S.mode = 'choice'; S.choiceKind = 'h4';
  choiceCard($('chc'), { title: '🌙 떠난 집 넷째 해 — 포구 주막 뒤뜰의 밤 모임', lead: '품팔이들이 주막 뒤뜰에 모였다. 먼 길 온 길손이 말한다. 「사람이 곧 하늘이라. 그러므로 사람은 평등하며…」 — 아랫녘에서 퍼지는 가르침(동학)이란다. 객주는 품삯을 자꾸 깎는다.',
    opts: [{ k: 'petition', ic: '📜', t: '객주에게 글을 올린다', gain: '품팔이들과 이름을 모아 품삯을 제대로 받는다(+8냥) · 🤝 +1', lose: '객주 눈 밖에 난다', note: '떠난 집끼리 서로 돕는다' }, { k: 'watch', def: true, ic: '👀', t: '지켜본다', gain: '탈이 없다', lose: '품삯은 그대로' }, { k: 'bribe', ic: '🪙', t: '객주 감독에게 줄을 댄다', gain: '일거리를 먼저 받는다(+12냥)', lose: '엽전 5냥 · 품팔이들이 등을 돌린다(🤝 −1)' }],
    hist: H3LINE[3], made: '포구의 밤 모임 · 객주 · 품삯 · 값 — 꾸민 것 · 동학의 말은 지도서(p217~218)',
    onPick: (k) => { S.d4 = k; S.donghak = 1; const pay = 24 + (k === 'petition' ? 8 : k === 'bribe' ? 7 : 0); S.coin += pay; S.favor = clamp(S.favor + (k === 'petition' ? 1 : k === 'bribe' ? -1 : 0), 0, 6); S.rice = Math.max(0, S.rice - 1);
      S.log = [`포구에서 짐을 져 품삯 ${pay}냥을 벌었다`, { petition: '품팔이들과 객주에게 글을 올렸다', watch: '포구의 밤 모임을 지켜보았다', bribe: '객주 감독에게 줄을 댔다' }[k]]; S.petNames = 0; S.petOk = k === 'petition';
      S.y3 = (S.y3 || []).filter((r) => r.y !== 4).concat({ ...y3Row(true), y: 4 }); S.goals[3] = true; S.year = 5; fledH5(); } }); }
function fledH5() { S.mode = 'choice'; S.choiceKind = 'h5';
  choiceCard($('chc'), { title: '🔥 떠난 집 다섯째 해 — 1862년, 포구 고을에서도', lead: '봄밤, 포구 고을 사람들이 머릿수건을 매고 횃불을 들었다. 관아 곳간의 장부를 태우러 간단다. 우리 집은 셋방살이 — 털릴 곳간도 없다.',
    opts: [{ k: 'lead', ic: '🔥', t: '앞장선다', gain: '🤝 +2 · 품팔이들이 우리를 믿는다', lose: '앞장선 사람은 뒤에 잡혀갈 수 있다' }, { k: 'follow', def: true, ic: '🧑‍🤝‍🧑', t: '따라간다', gain: '🤝 +1', lose: '밤에 셋방을 비운다' }, { k: 'shut', ic: '🚪', t: '문을 닫는다', gain: '탈이 없다', lose: '🤝 −1' }, { k: 'gov', ic: '🏛', t: '관아 편에 선다', gain: '관아가 상으로 10냥', lose: '🤝 −2 — 품팔이들이 등을 돌린다' }],
    hist: H3LINE[4], made: '1862년 농민 봉기 · 포구 고을 · 값 — <small>교과서 밖 이야기</small>',
    onPick: (k) => { S.d5 = k; S.favor = clamp(S.favor + { lead: 2, follow: 1, shut: -1, gov: -2 }[k], 0, 6); if (k === 'gov') S.coin += RISE.gov; S.coin += 24; S.promise = 1; S.raid = null;
      S.log = ['포구에서 짐을 져 품삯 24냥을 벌었다', D3_NAME.h5[k], k === 'lead' || k === 'follow' ? '관아 곳간 장부가 타는 것을 보았다 — 다친 사람은 없었다' : '멀리 관아 쪽 하늘이 붉었다', '새 관리가 잘못 걷던 세금을 바로잡겠다고 약속했다'];
      S.y3 = (S.y3 || []).filter((r) => r.y !== 5).concat({ ...y3Row(true), y: 5 }); S.goals[4] = true; S.mode = 'g3card';
      overlay(`<h1 style="font-size:30px">1862년 봄밤 — 포구 고을</h1><p>${k === 'lead' ? '횃불을 높이 들고 맨 앞에서 걸었다.' : k === 'follow' ? '횃불 무리 뒤를 따라 걸었다.' : k === 'shut' ? '셋방 문을 닫고 식구와 함께 있었다.' : '관아 곳간 앞에 섰다. 사람들이 우리를 차갑게 쳐다보았다.'} 관아 곳간 앞에서 억지 빚이 적힌 장부가 탔다. 포졸들은 물러섰고, <b>다친 사람은 없었다.</b></p><p class="g2nb">며칠 뒤 새 관리가 왔다 — 「잘못 걷던 세금을 바로잡겠노라.」</p><div class="fact">📜 ${H3LINE[4]}</div>`, '그 뒤', ending3); } }); }
/* ── 3대의 끝: 한 해 뒤(약속은 흐지부지) → 끝 여덟 → 족보 ── */
function ending3() { S.mode = 'g3card'; document.body.classList.remove('night3'); S.night = null; const lead = S.d5 === 'lead', nm = S.meName;
  overlay(`<h1 style="font-size:34px">한 해 뒤</h1><p style="font-size:22px;font-weight:900;color:#ffe08a">약속은 흐지부지되었다.</p>
    <p style="text-align:left;line-height:1.7">· 갓난아기 몫 · 떠난 집 몫 군포가 다시 붙고, 억지로 꿔 주는 쌀도 다시 왔다.<br>· 앞장선 사람들은 관아에 잡혀갔다.${lead ? ` 앞장섰던 ${nm}도 잡혀갔다가 이듬해에야 풀려났다.` : ''}<br>· 그래도 사람들은 「사람이 곧 하늘」이라는 말을 잊지 않았다.</p>
    <div class="fact">📜 ${H3LINE[4]}<br><small style="opacity:.75">교과서 밖 이야기 — 1862년 농민 봉기 · 장부 태우기 · 새 관리의 약속 · 잡혀간 사람 · 모든 값과 이름</small></div>`, '우리 집안은 어떻게 되었나', end8Screen); }
function end3Rec() { const line = readLine(), g1 = line.gens.find((g) => g.gen === 1) || null, g2 = line.gens.find((g) => g.gen === 2) || null, own = S.fled ? 0 : owned().filter((p) => p.kind === 'paddy').length;
  const e = endOf(g1, g2, { fled: !!S.fled, san: !!S.san, nobi: !!S.nobi, yangban: !!S.yangban, own, rank: S.fled ? 0 : rank(), raided: S.raid === 'raid', shop: !!S.shop, meSkill: S.meSkill });
  return { line, g1, g2, own, e, tag: TAG1862[S.d5] || '—' }; }
function heir3() { const kids = (S.fam || []).filter((m) => m.role !== 'sp'); const best = kids.slice().sort((a, b) => Object.values(b.did || {}).reduce((x, y) => x + y, 0) - Object.values(a.did || {}).reduce((x, y) => x + y, 0) || b.age0 - a.age0)[0] || { name: '갑동', did: {} }; const sk = heirSkill(best); return { name: best.name, girl: !!best.girl, skill: sk.k, skillT: sk.t }; }
function did1(g1) { const a = (g1 && g1.assets) || {}; if (!g1) return '—'; return (a.freed === 'buy' ? '노비로 출발해 엽전을 모아 속량했다' : a.freed === 'run' ? '노비로 출발해 밤길로 달아나 산골에서 제 이름으로 살았다' : a.slave ? '노비로 주인집 일을 먼저 하며 살았다 — 노비 문서는 그대로' : a.ybBorn ? `가난한 양반 — 서당에서 글을 가르쳤다${a.office ? ' · 고을 일을 맡았다' : ''}${(a.own | 0) === 0 ? ' · 땅을 다 팔아 «이름만 양반»' : ''}` : a.yangban ? '공명첩을 사서 양반이 되었다' : a.nobi ? '빚 문서를 쓰고 양반댁 노비가 되었다' : a.fled ? (a.san ? '빚을 못 갚아 밤에 고을을 떠나 산골에서 화전을 일구었다' : '빚을 못 갚아 밤에 고을을 떠났다') : (a.own | 0) >= 4 ? `논을 늘려 내 논 ${a.own}배미 — 부농이 되었다` : (a.own | 0) >= 1 ? `제 논 ${a.own}배미를 일구었다` : '남의 땅을 지으며 버텼다') + ((a.bo | 0) >= 6 ? ' · 개울에 보를 쌓았다' : '') + ((a.duty | 0) ? ` · 품삯 없는 부역 ${a.duty}번` : ''); }
function did2(g2) { if (!g2) return '—'; const c = g2.choices || {}, m = g2.memory || {}, b = [], a6 = g2.assets || {}; if (a6.freed === 'buy') b.push('엽전을 모아 속량했다 — 노비 문서를 돌려받았다'); else if (a6.slave) b.push('노비로 주인집 일을 먼저 하며 살았다'); if (g2.shop) b.push('포구 큰 장에 가게를 냈다'); else if (c.c3 === 'go' || g2.stone) b.push('화성 쌓는 터에서 품삯을 받고 돌 다듬는 솜씨를 배웠다'); else if (c.c1 === 'ship') b.push('쌀을 배에 실어 한양으로 보냈다'); else b.push('장과 포구를 오가며 농사지었다');
  b.push(m.openedGranary ? '흉년에 곳간을 열었다' : c.c5 === 'sell' ? '흉년에 쌀값이 오를 때 팔았다' : '흉년에 문을 닫았다'); return b.join(' · '); }
function did3() { const b = []; if (S.fled) b.push(S.san ? '군포를 감당 못 해 밤에 고을을 떠나 산골에서 화전을 일구었다' : '군포를 감당 못 해 밤에 고을을 떠나 포구에서 품을 팔았다'); else b.push({ take: '억지 환곡을 받아 모래를 골랐다', resist: '억지 환곡을 버텼다' }[S.d1] || '', S.d3 === 'share' ? '군포를 이웃과 나눠 냈다' : S.d3 === 'yb' ? '양반이라 군포를 안 냈다' : '');
  b.push((S.san ? D4SAN : D4TXT)[S.d4] || ''); b.push(`1862년 ${TAG1862[S.d5] ? TAG1862[S.d5].replace(/ 집$/, '') : '—'}`); return b.filter(Boolean).join(' · '); }
function end8Screen() { const { line, g1, g2, own, e, tag } = end3Rec(), h3 = heir3(), nm = S.meName, Y = S.y3 || [];
  const rec = { gen: 3, king: '세도', start: S.start, label: S.fled ? '떠난 집' : LABEL_BASE() + (S.shop ? ' · 포구에 가게' : ''), labelBase: S.fled ? '떠난 집' : LABEL_BASE(), stars: rank(), at: new Date().toISOString(), from2: S.label2 || (g2 && g2.label) || '', me: { name: nm, girl: !!S.meGirl, skill: S.meSkill, skillT: S.meSkillT }, heir: { ...h3, age: 30 },
    assets: { own, farm: S.fled ? 0 : paddies().length, ox: S.ox, coin: S.coin, debt: S.debt, favor: S.favor, letters: letters(), yangban: S.yangban, fled: !!S.fled, shop: !!S.shop, san: !!S.san, freed: S.freed || null },
    choices: { d1: S.d1, d2: S.d2, d3: S.d3, d4: S.d4, d5: S.d5 }, pet: { names: S.petNames || 0, ok: !!S.petOk }, raid: S.raid || null, years: Y.map((y) => ({ y: y.y, coin: y.coin, rice: y.rice, debt: y.debt, favor: y.favor, c: y.c, goal: y.goal })), end: { k: e.k, name: e.name, tag, tagK: S.d5 || null } };
  line.gens = line.gens.filter((g) => g.gen !== 3); line.gens.push(rec); line.end = { k: e.k, name: e.name, ic: e.ic, tag, tagK: S.d5 || null, san: !!S.san, at: rec.at, labels: [g1 ? g1.label : '', g2 ? g2.label : '', rec.label], names: ['나', g2 && g2.me ? g2.me.name : (g1 && g1.heir ? g1.heir.name : ''), nm] };
  line.past = [{ ...line.end }, ...(line.past || [])].slice(0, 5); line.seen = [...new Set([...(line.seen || []), ...line.past.map((x) => x.k).filter(Boolean), e.k])];   /* 채우기 2: 본 끝(다음에 열린 것 칸) */
  { const runK = (g1 && g1.at) || rec.at; if (line.trailRun !== runK) { line.trailRun = runK; writeTrail(trailRow({ g1, g2, rec, e, tag, own, letters: letters(), san: !!S.san })); } }   /* 족보 한 줄 — 한 집안 한 판에 한 번(다시 열어도 또 쌓이지 않는다) */
  writeLine(line); clearSave(); S.endRec = { e, tag }; S.mode = 'g3card'; SFX[e.k === 'tenant' || e.k === 'leave' ? 'sad' : 'win']();
  const ORD = ['sojak', 'jajak', 'nobi', 'yangban'], alt = ORD[(ORD.indexOf((g1 || {}).start || S.start) + 1) % ORD.length];
  const five = fiveHtml({ line, g1, g2, e, tag, d: { d1: S.d1, d2: S.d2, d3: S.d3, d4: S.d4, d5: S.d5 }, san: !!S.san, fled: !!S.fled, raid: S.raid || null, seen: line.seen, alt });   /* 다섯 칸 — 예전 「이렇게 된 까닭」 · 「세도 정치와 동학」 칸은 ① · ③ 으로 옮김 */
  overlay(`<h1 style="font-size:32px">끝 — ${e.ic} ${e.name}${S.san && e.k === 'leave' ? ' — 산골에서 새 삶' : ''}</h1><p>세 시절, 세 사람, 열다섯 해 · 1862년에 우리 집은 <b>「${tag}」</b></p>
    <div class="e8">${END8.map((x) => `<div class="e8c${x.k === e.k ? ' on' : ''}"><b>${x.ic} ${x.name}</b><small>${x.how}</small>${x.k === e.k ? '<em>우리 집안</em>' : ''}</div>`).join('')}</div>
    <div class="marks"><span class="${own >= 2 ? 'ok' : ''}">🌾 내 논 ${own}</span><span class="${S.coin > 0 ? 'ok' : ''}">🪙 ${S.coin}냥</span><span class="${S.debt ? '' : 'ok'}">📜 빚 ${S.debt ? S.debt + '냥' : '없음'}</span><span class="${S.favor >= 2 ? 'ok' : ''}">🤝 인심 ${S.favor}</span><span class="${letters() ? 'ok' : ''}">📖 글 ${letters()}</span><span class="ok">🔥 ${tag}</span></div>
    ${five}${DGLINKS}`, '📜 우리 집안 족보 한 장', () => jokboPage(false)); }
const DGLINKS = '<div class="dgl"><a href="/kworld/jokbo.html" target="_blank" rel="noopener">📜 족보 보기</a><a href="/kworld/dogam.html" target="_blank" rel="noopener">📖 도감 보기</a></div>';
function jokboRows(line) { const g1 = line.gens.find((g) => g.gen === 1), g2 = line.gens.find((g) => g.gen === 2), g3 = line.gens.find((g) => g.gen === 3), rows = [];
  if (g1) rows.push({ n: 1, king: '영조 임금 때', who: '「나」 — 안사람 순덕과', label: g1.label, did: did1(g1), heir: g1.heir ? `${g1.heir.name}${jo(g1.heir.name, '이', '가')} 잇다 · ${g1.heir.skillT || ''}` : '—' });
  if (g2) rows.push({ n: 2, king: '정조 임금 때', who: g2.me && g2.me.name ? g2.me.name : (g1 && g1.heir ? g1.heir.name : '—'), label: g2.label, did: did2(g2), heir: g2.heir ? `${g2.heir.name}${jo(g2.heir.name, '이', '가')} 잇다 · ${g2.heir.skillT || ''}` : '—' });
  if (g3) { const c = g3.choices || {}; rows.push({ n: 3, king: '세도 정치 때', who: g3.me ? g3.me.name : '—', label: g3.label, did: [g3.assets && g3.assets.fled ? (g3.assets.san ? '밤에 고을을 떠나 산골에서 화전을 일구었다' : '밤에 고을을 떠나 포구에서 품을 팔았다') : g3.assets && g3.assets.freed === 'era' ? '노비 문서를 돌려받고 제 이름으로 살았다' : '', (g3.assets && g3.assets.san ? D4SAN : D4TXT)[c.d4] || '', g3.end ? `1862년 「${g3.end.tag}」` : ''].filter(Boolean).join(' · '), heir: g3.heir ? `${g3.heir.name} — 다음 대(${g3.heir.skillT || ''})` : '—' }); }
  return rows; }
function jokboPage(fromTitle) { dg('jokbo'); const line = readLine(), g3 = line.gens.find((g) => g.gen === 3), end = line.end || (g3 && g3.end) || { name: '—', ic: '📜', tag: '—' }, E0 = END8.find((x) => x.k === end.k) || { ic: end.ic || '📜', name: end.name }, E = { ...E0, name: E0.name + (end.san && end.k === 'leave' ? ' — 산골에서 새 삶' : '') };
  if (!fromTitle) S.mode = 'end';
  const ORD = ['sojak', 'jajak', 'nobi', 'yangban'], alt = ORD[(ORD.indexOf((line.gens.find((g) => g.gen === 1) || {}).start || S.start) + 1) % ORD.length];   /* 다음 출발로 차례차례(A 차례 6: 넷) */
  overlay(`<h1 style="font-size:32px">📜 우리 집안 족보</h1>${jokboHtml({ head: `${g3 && g3.me ? g3.me.name : ''}네 집안 — 영조 임금 때부터 세도 정치 때까지`, rows: jokboRows(line), end: E, tag: end.tag })}
    ${DGLINKS}<div class="ifme"><b>너라면?</b> 1862년 그 봄밤, 너라면 앞장섰을까, 따라갔을까, 문을 닫았을까, 관아 편에 섰을까? — 할아버지 · 아버지 때 일이 그 밤을 어떻게 바꾸었는지 생각해 보자.</div>
    <div class="tbtn"><button id="again">처음부터 다시(다른 출발로 — ${STARTS[alt].name})</button></div>`, '처음 화면으로', () => { S.mode = 'title'; newGame(); for (const p of plots) drawPlot(p); hud(); showTitle(); });
  const b = document.getElementById('again'); if (b) b.onclick = () => { resumeAudio(); $('ov').style.display = 'none'; clearSave(); S.start = alt; S.startSel = alt; newGame(); S.mode = 'intro'; S.introT = 0; SFX.season(); }; }

/* ───── 물려주기(A-10) — 다섯 해 끝(또는 빚 끝에 노비·떠난 집)에 판이 끝나지 않고 집을 물려준다 ───── */
const LABEL_BASE = () => (S.nobi ? '노비가 된 집' : S.fled ? (S.san ? '떠난 집 — 산골에서 새 삶' : '떠난 집') : SLV() ? '노비로 사는 집' : S.freed && (S.freedGen === S.gen || S.freed === 'era') ? '노비에서 벗어난 집' : YB1() ? ybLabel() : S.yangban ? (S.ybLine ? '양반 집안' : '양반이 된 집') : ['남의 땅 짓는 집', '남의 땅 짓는 집', '제 땅 짓는 집', '부농'][rank()]);
/* 2대 이름표: 포구에 가게를 냈으면 「장사하는 집」, 돌 다듬는 솜씨가 집에 들었으면 「솜씨로 사는 집」, 1대와 같으면 「그대로 농사짓는 집」 */
const HOUSE_LABEL = () => { const b = LABEL_BASE(); if (!G2() || S.nobi || S.fled || SLV() || (S.freed && S.freedGen === 2)) return b; if (S.shop) return '장사하는 집 (포구에 가게)'; if ((S.stoneSkill || S.stoneFam) && rank() < 3 && !S.yangban) return '솜씨로 사는 집'; return b === S.label1 && !S.yangban && rank() < 3 ? '그대로 농사짓는 집' : b; };
const JOB_T = { non: '논일', bat: '밭일', bae: '베 짜기', so: '소 돌보기', pum: '품팔이', jang: '장', seodang: '서당', jip: '집 지키기', hwa: '화성 일' };
function why2() { const w = [], M = S.memory || {}, nm = (ks) => (ks || []).map((k) => NB[k] && NB[k].name).filter(Boolean).join(' · ');
  w.push(S.c1 === 'ship' ? '첫째 해, 쌀을 배에 실어 한양으로 보냈다.' : '첫째 해, 가을 쌀을 장에 내다 팔았다.'); w.push(S.c2 === 'self' ? `둘째 해, 싼 장에서 사서 비싼 장에 팔았다(${(S.tradeGainAll || 0) >= 0 ? '+' : ''}${S.tradeGainAll || 0}냥).` : S.c2 === 'pedd' ? '둘째 해, 보부상에게 밑천을 맡겼다.' : '둘째 해, 장사 대신 농사에 힘썼다.');
  if (S.boriAll) w.push(`벼 벤 논에 보리를 ${S.boriAll}배미 심어 한 해에 두 번 거두었다.`);
  w.push(S.c3 === 'go' ? `셋째 해, 화성 쌓는 터에서 돌을 ${S.hwaLift}번 올리고 ${S.hwaDress}개 다듬어 품삯 ${S.hwaPay}냥을 받았다 — 1대의 부역에는 품삯이 없었다.` : S.c3 === 'fam' ? `셋째 해, ${S.hwaFam || '식구'}${jo2(S.hwaFam || '식구', '이', '가')} 화성 쌓는 터에서 품삯 ${S.hwaPay}냥을 받아 왔다.` : '셋째 해, 화성에 가지 않고 농사에 힘썼다.');
  w.push(S.c4 === 'seodang' ? '넷째 해, 아이들을 서당에 보냈다.' : S.c4 === 'show' ? '넷째 해, 한글 소설과 탈놀이를 구경하며 이웃과 어울렸다.' : S.c4 === 'land' ? '넷째 해, 번 돈으로 논을 샀다.' : S.c4 === 'trade' ? `넷째 해, 포구 큰 장에 가게를 냈다 — 가게에서 ${S.shopAll || 0}냥을 벌었다.` : '넷째 해, 번 돈을 아꼈다.');
  if (S.learn) w.push(`고을에 온 선비에게 ${LEARN[S.learn].t}를 배웠다 ${LEARN[S.learn].ic}`);
  w.push(S.c5 === 'open' || S.gaveN ? `다섯째 해 흉년에 곳간을 열어 이웃 ${S.gaveN || 0}집(${nm(M.gave) || '—'})에 쌀을 나눴다 — 이웃이 오래 기억한다.` : S.c5 === 'sell' ? '다섯째 해 흉년에 쌀값이 오를 때 쌀을 팔았다.' : '다섯째 해 흉년에 문을 닫고 식구 양식을 지켰다.'); if ((M.turned || []).length) w.push(`문을 두드린 ${nm(M.turned)}네가 빈손으로 돌아갔다.`);
  return w; }
function whyList(m) { const why = []; why.push(S.stats.mo ? `모내기로 품을 아껴 한 해에 많게는 논 ${S.stats.maxFarm || m}배미를 지었다.` : '끝까지 씨를 바로 뿌려 지었다 — 김매는 품이 많이 들어 넓게 짓지 못했다.');
  if (S.bo >= 6) why.push('보를 쌓아 가뭄에도 개울가 논이 버텼다.'); else if (S.droughtYears.length) why.push('보가 없어 가뭄 든 해에 크게 잃었다.');
  if (S.stats.rented) why.push(`양반댁 논을 ${S.stats.rented}번 빌려 지었다 — 넓게 짓기.`); if (S.stats.farMarket) why.push(`값 좋은 먼 장까지 ${S.stats.farMarket}번 지고 갔다.`); if (S.ox) why.push('소를 들여 한 번에 세 곱절을 날랐다.');
  if (S.yangban && !S.ybBorn) why.push('이름 없는 임명장을 사서 양반이 되었다 — 군포를 내지 않는다.'); if (S.flogN) why.push(`곤장을 ${S.flogN}번 맞았다${S.seizedOx ? ' — 아전에게 소까지 뺏겼다' : S.seizedN ? ' — 아전에게 곳간을 털렸다' : ''}.`); if (S.dutyN) why.push(`품삯 없는 부역에 ${S.dutyN}번 나갔다${S.yangban ? '' : ' (양반댁은 한 번도 안 나왔다)'}.`); if (S.lost.length) why.push('빚 때문에 논을 잃었다.');
  if (S.nobi) why.push(`${S.year}번째 해, 빚을 갚지 못하고 내줄 논도 없어 문서를 쓰고 양반댁 노비가 되었다.`); if (S.fled) why.push(`${S.san ? S.san.y0 : S.year}번째 해, 빚을 갚지 못해 밤에 고을을 떠났다${S.san ? ' — 고개 너머 산골에서 화전을 일구며 살았다' : ' — 떠돌며 품을 팔거나 화전을 일구게 된다'}.`); if (S.stats.bought) why.push(`어려운 이웃의 논을 ${S.stats.bought}배미 사들였다.`); if (S.stats.helped) why.push(`어려운 이웃에게 쌀을 ${S.stats.helped}번 꾸어 주었다.`);
  why.push(...why6()); if (G2()) why.push(...why2());
  const fd = (S.fam || []).map((f) => { const d = Object.entries(f.did).sort((a, b) => b[1] - a[1])[0]; return d ? `${f.name}${jo2(f.name, '은', '는')} ${JOB_T[d[0]] || d[0]}${jo2(JOB_T[d[0]] || d[0], '을', '를')} 가장 많이 했다` : ''; }).filter(Boolean); if (fd.length) why.push(fd.join(', ') + '.');
  return why; }
function handover() { const r = rank(), label = HOUSE_LABEL(), win = r >= 2, m = mine().filter((p) => p.kind === 'paddy').length, o = owned().filter((p) => p.kind === 'paddy').length, goneN = S.gone.length;
  S.mode = 'end'; S.houseLabel = label; clearSave(); SFX[win ? 'win' : 'sad']();
  overlay(`<h1>${S.gen || 1}대가 저문다 — ${label}</h1><p style="font-size:30px;letter-spacing:6px;margin:2px 0">${'★'.repeat(r)}${'☆'.repeat(3 - r)}</p><p>${G2() ? `${GEN().king}, 1대 「${S.label1 || ''}」에서 이어 ${S.meName}${jo2(S.meName, '이', '가')} 다섯 해를 살았다` : `${GEN().king}, ${STARTS[S.start].name}${jo2(STARTS[S.start].name, "으로", "로")} 시작해 ${(S.nobi || S.fled) && !S.san ? `${S.year}번째 해 겨울` : '다섯 해'}를 살았다`} · 곳간 ${S.rice}섬</p>
    <div class="marks"><span class="${o >= 2 ? 'ok' : ''}">🌾 땅 내 것 ${o} · 짓는 ${m}배미</span><span class="${S.ox ? 'ok' : ''}">🐂 소 ${S.ox ? '있음' : '없음'}</span><span class="${S.coin > 0 ? 'ok' : ''}">🪙 ${S.coin}냥</span><span class="${S.debt ? '' : 'ok'}">📜 빚 ${S.debt ? S.debt + '냥' : '없음'}</span><span class="${S.favor >= 2 ? 'ok' : ''}">🤝 인심 ${S.favor}</span><span class="${letters() ? 'ok' : ''}">📖 글 ${letters()}</span><span class="${S.yangban || S.freed ? 'ok' : ''}">${S.yangban ? '📜 양반' : SLV() ? '🔗 노비' : S.freed ? '🕊 노비에서 벗어남' : '상민'}</span></div>
    <p style="text-align:left;font-size:14px;line-height:1.6;background:rgba(255,255,255,.08);border-radius:10px;padding:8px 12px"><b>이렇게 된 까닭</b><br>· ${whyList(m).join('<br>· ')}</p>
    <p>⭐ 해마다의 목표 ${S.goals.map((g) => (g ? '✅' : '▫️')).join('')}</p><p class="keys">그사이 고을에서는 ${goneN ? `<b>${S.gone.join(', ')}</b>네가 땅을 잃었다${(S.nobiNB || []).length ? ` (${S.nobiNB.join(', ')}네는 양반댁 노비가 되었다)` : ''}.` : '아무도 땅을 잃지 않았다.'} 누군가 넓게 지을수록, 누군가는 지을 땅을 잃었다.</p>
    ${G2() ? FACT2 : FACT1}${fact6()}`,
    '누구에게 물려줄까', heirPick); }
const FACT2 = `<div class="fact">📜 <b>장과 돈</b> — 장시가 늘고 보부상이 장과 장을 이었다. 상평통보가 널리 쓰였다. 벼 벤 논에 보리를 심어 한 해에 두 번 거두는 집이 늘었다.<br>📜 <b>서민 문화</b> — 서당에서 글을 배우는 아이가 늘었다. 한글 소설 · 판소리 · 탈놀이가 서민들 사이에 퍼졌고, 전기수가 사람들을 모아 소설을 읽어 주었다.<br>📜 <b>실학</b> — 백성의 삶과 이어진 현실 문제를 풀려는 학문. 농사 · 토지 제도 · 상공업 · 우리 역사와 지리를 연구했다.<br><small style="opacity:.75">교과서 밖 이야기 — 수원 화성을 쌓은 일 · 품삯 · 들어 올리는 틀(거중기) · 흉년의 곳간 이야기 · 모든 값과 이름은 꾸민 것</small></div>`;
const FACT1 = `<div class="fact">📜 <b>모내기</b> — 모를 길러 옮겨 심으면 김매는 품이 크게 줄고 더 많이 거둔다. 적은 일손으로 넓은 땅을 지어 잘사는 농민이 나타났다. 가뭄에는 약해서 보와 저수지를 많이 만들었다.<br>📜 <b>장과 돈</b> — 닷새마다 서는 장이 온 나라에 퍼지고 보부상이 장과 장을 이었다. 상평통보가 널리 쓰였다. 담배처럼 팔려고 짓는 것도 늘었다.<br>📜 <b>빚과 노비</b> — 흉년과 빚에 몰려 스스로 몸을 팔아 노비가 되는 사람이 있었다. 한편 돈을 내고 노비에서 벗어나는 사람도 늘어, 노비는 전체로는 줄어 갔다.<br>📜 <b>불공평한 짐</b> — 길과 성을 고치는 부역은 품삯 없이 백성이 졌고, 양반은 빠졌다. 세금을 못 내면 매를 맞거나 살림을 빼앗겼다. 관아가 곡식을 억지로 꾸어 주고 이자를 받는 일도 흔했다.<br>📜 <b>군포와 신분</b> — 장정은 해마다 군포(베)를 냈다. 영조 임금은 이것을 두 필에서 한 필로 줄였다(균역법). 곡식이나 돈을 내고 이름 없는 임명장(공명첩)을 사서 양반이 되는 사람이 늘었다.</div>`;
function heirPick() { const box = $('ov').firstElementChild, kids = S.fam.filter((f) => f.id !== 'sun' && f.role !== 'sp'), did = (f) => Object.entries(f.did).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${JOB_T[k] || k} ${n}철`).join(' · ') || '아직 맡은 일이 없었다', nx = (S.gen || 1) + 1;
  box.innerHTML = `<h1>누구에게 물려줄까</h1><p>${S.nobi || SLV() ? `노비 문서는 자식에게 이어진다 — ${nx}대${S.gen >= 2 ? '(노비가 크게 줄던 때)는 문서를 돌려받는다' : '도 노비로 시작한다'}.` : S.freed && S.freedGen === S.gen ? `노비에서 벗어난 집 — ${nx}대는 제 이름으로 시작한다.` : S.fled ? `고을을 떠난 집 — ${nx}대는 포구나 산골에서 시작한다.` : `「${HOUSE_LABEL()}」${jo2(HOUSE_LABEL().replace(/[^가-힣]+$/, ''), '을', '를')} 물려받는다. 그 아이가 무엇을 하며 컸는지가 ${nx}대의 첫 솜씨가 된다.`}</p>` +
    kids.map((f) => { const sk = heirSkill(f); return `<button class="heir" data-id="${f.id}"><b>${f.name}</b> ${f.rel} · 이제 ${ageOf(f, S.year)}살<small>${did(f)}</small><em>첫 솜씨 — ${sk.t}</em></button>`; }).join('');
  $('ov').style.display = 'flex'; box.querySelectorAll('.heir').forEach((b) => { b.onclick = () => (G2() ? afterYears2 : afterYears)(S.fam.find((f) => f.id === b.dataset.id)); }); }
const jo = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? a : b; };   /* 받침 있으면 a(은·이·을) */
const snapPort = () => snapAt([214, 44, 238], [258, 2, 168], 44);
function snapAt(P0, L0, fv, rd) { const cp = cam.position.clone(), fov = cam.fov, sn0 = S.season; let u = ''; S.season = 0; skyKey = ''; lightFor(); dressTick(); if (rd) { for (const p of plots) drawPlot(p); flushPlots(); } try { cam.position.set(...P0); cam.lookAt(...L0); cam.fov = fv; cam.updateProjectionMatrix(); renderer.render(scene, cam); u = canvas.toDataURL('image/jpeg', 0.82); } catch (e) { u = ''; } cam.fov = fov; cam.updateProjectionMatrix(); cam.position.copy(cp); S.season = sn0; skyKey = ''; lightFor(); dressTick(); if (rd) { for (const p of plots) drawPlot(p); flushPlots(); } return u; }   /* 그림은 봄빛으로 — 다음 대의 첫 봄 */
function afterYears(heir) { const label = HOUSE_LABEL(), sk = heirSkill(heir), m = mine().filter((p) => p.kind === 'paddy').length, o = owned().filter((p) => p.kind === 'paddy').length;
  const line = readLine(); line.gens = line.gens.filter((g) => g.gen < 1); delete line.end;   /* 1대 기록은 가장 마지막 판 것 하나 — 새 1대면 뒤 대 기록은 새로(마친 집안은 line.past 에 남는다) */
  line.gens.push({ gen: 1, king: '영조', start: S.start, label, stars: rank(), at: new Date().toISOString(), heir: { id: heir.id, name: heir.name, girl: !!heir.girl, age: ageOf(heir, S.year) + 20, skill: sk.k, skillT: sk.t },
    assets: { own: o, farm: m, ox: S.ox, coin: S.coin, debt: S.debt, favor: S.favor, letters: letters(), cloth: S.cloth || 0, yangban: S.yangban, nobi: !!S.nobi, fled: !!S.fled, bo: S.bo, duty: S.dutyN || 0, dutyFam: S.dutyFamN || 0, flog: S.flogN || 0, slave: SLV(), freed: S.freed || null, freedY: S.freedY || 0, san: !!S.san, ybBorn: !!S.ybBorn, office: !!S.office, exam: S.exam || 0, teach: S.teachN || 0, write: S.writeN || 0, nun: S.nunN || 0, mlate: S.mlate || 0, landSold: S.landSold || 0 }, nb: Object.values(NB).map((n) => ({ k: n.k, gone: n.gone, rel: n.rel || 0, servant: S.servant === n.name, nobi: (S.nobiNB || []).includes(n.name) })) });
  writeLine(line); dg('jokbo'); const img = snapPort();
  overlay(`<h1>그 뒤 스무 해</h1>${img ? `<img src="${img}" style="width:100%;max-width:560px;border-radius:12px;display:block;margin:6px auto">` : ''}<p style="text-align:left;line-height:1.7">· 영조 임금이 오래 다스린 뒤, 손자인 정조 임금이 왕위에 올랐다.<br>· 장과 포구가 커지고 상평통보가 널리 돈다. 벼를 벤 논에 보리를 심는 집도 늘었다.<br>· ${heir.name}${jo(heir.name, '은', '는')} 이제 ${ageOf(heir, S.year) + 20}살. 우리 집은 「${label}」로 2대를 맞는다 — 첫 솜씨 ${sk.t}.</p><p class="cliff">다음 — 2대 · 정조 임금 때. 포구에 한양 가는 배가 들어오고, 장마다 값이 다르다 — 그리고 고개엔 도둑 소문이…</p><p class="keys">족보에 1대 한 줄이 남았다. <b>2대 · 정조 임금 때가 열렸다</b> — 지금 이어 가거나, 처음 화면에서 고를 수 있다.</p><p><button id="to2">2대로 — ${heir.name}${jo(heir.name, '이', '가')} 집을 잇는다</button></p>`,
    '처음 화면으로', () => { S.mode = 'title'; newGame(); for (const p of plots) drawPlot(p); hud(); showTitle(); });
  const t2 = document.getElementById('to2'); if (t2) t2.onclick = () => { resumeAudio(); $('ov').style.display = 'none'; startGen2(); }; }

/* 2대 물려주기 — 족보에 2대 한 줄 · 「그 뒤 스무 해」 · 3대는 잠긴 채로 조용히 멈춘다 */
function afterYears2(heir) { const label = HOUSE_LABEL(), base = LABEL_BASE(), sk = heirSkill(heir), m = paddies().length, o = owned().filter((p) => p.kind === 'paddy').length, M = S.memory || {}, age = ageOf(heir, S.year) + 20;
  const mem = { openedGranary: !!(M.openedGranary || S.gaveN), gave: M.gave || [], turned: M.turned || [], soldHigh: S.c5 === 'sell', shut: S.c5 === 'shut' };
  const line = readLine(), g1 = line.gens.find((g) => g.gen === 1) || {}; line.gens = line.gens.filter((g) => g.gen < 2); delete line.end;
  line.gens.push({ gen: 2, king: '정조', start: S.start, label, labelBase: base, stars: rank(), at: new Date().toISOString(), from1: S.label1 || g1.label || '', me: { name: S.meName, girl: !!S.meGirl, skill: S.meSkill, skillT: S.meSkillT },
    heir: { id: heir.id, name: heir.name, girl: !!heir.girl, age, skill: sk.k, skillT: sk.t },
    assets: { own: o, farm: m, ox: S.ox, coin: S.coin, debt: S.debt, favor: S.favor, letters: letters(), cloth: S.cloth || 0, yangban: S.yangban, nobi: false, fled: false, slave: SLV(), freed: S.freed || null, ybLine: !!S.ybLine, bo: S.bo, stone: S.stoneSkill ? 'me' : S.stoneFam || false, shop: !!S.shop },
    nb: Object.values(NB).map((n) => ({ k: n.k, name: n.name, gone: n.gone, rel: n.rel || 0, servant: S.servant === n.name })), memory: mem, readers: [...(S.meSkill === 'geul' ? [{ name: S.meName, who: 'me', girl: !!S.meGirl }] : []), ...(S.fam || []).filter((f) => f.edu >= EDU_NEED).map((f) => ({ name: f.name, who: f.role === 'sp' ? 'me' : 'kid', girl: !!f.girl }))], learn: S.learn || null, shop: !!S.shop, stone: S.stoneSkill ? 'me' : S.stoneFam || false,
    choices: { c1: S.c1, c2: S.c2, c3: S.c3, c4: S.c4, c5: S.c5 }, years: (S.y2 || []).map((y) => ({ y: y.y, coin: y.coin, rice: y.rice, debt: y.debt, favor: y.favor, c: y.c, goal: y.goal })) });
  writeLine(line); clearSave(); const img = snapAt([56, 38, 240], [108, 2, 164], innerWidth < innerHeight ? 74 : 50, true), nm = (ks) => ks.map((k) => NB[k] && NB[k].name).filter(Boolean).join(' · ');
  const mline = mem.openedGranary ? `흉년에 곳간을 열어 준 일을 고을 사람들이 잊지 않았다${mem.gave.length ? ` — ${nm(mem.gave)}네 손주들이 우리 집을 반긴다` : ''}.` : mem.turned.length ? `흉년 겨울 빈손으로 돌아간 ${nm(mem.turned)}네는 우리 집을 서먹하게 여긴다.` : '흉년을 넘긴 고을은 다시 장날마다 북적인다.';
  const G = [g1.label ? `<b>1대</b> · 영조 임금 때 — 「${g1.label}」 → ${g1.heir ? g1.heir.name : ''}` : '', `<b>2대</b> · 정조 임금 때 — ${S.meName} · 「${label}」 → ${heir.name}`, `<b>3대</b> · 세도 정치 때 — ${heir.name}${jo(heir.name, '이', '가')} 잇는다 · 열렸다`].filter(Boolean);
  overlay(`<h1>그 뒤 스무 해</h1>${img ? `<img src="${img}" style="width:100%;max-width:520px;max-height:30vh;object-fit:cover;border-radius:12px;display:block;margin:6px auto">` : ''}<p style="text-align:left;line-height:1.6">· 정조 임금이 돌아가신 뒤 어린 임금이 오르고, 몇몇 힘센 집안이 나라 일을 쥐고 흔들었다(세도 정치).<br>· ${mline}<br>· ${heir.name}${jo(heir.name, '은', '는')} 이제 ${age}살. 우리 집은 「${label}」${jo(label.replace(/[^가-힣]+$/, ''), '으로', '로')} 3대를 맞는다 — 첫 솜씨 ${sk.t}.</p><p class="cliff">다음 — 3대 · 세도 정치 때. 첫 봄, 사립문 앞에 새 아전이 억지로 꿔 주는 쌀자루를 들고 선다…</p>
    <div class="jokbo"><b>📜 족보</b><br>${G.join('<br>')}</div><p class="stopn">「3대(세도 정치 때)가 열렸다」<br><small>2대 기록을 족보에 남겼다 — ${heir.name}${jo(heir.name, '이', '가')} 3대 다섯 해를 잇는다(넷째 해 밤 모임 · 다섯째 해 1862년)</small></p><div class="tbtn"><button id="to3">3대 · 세도 정치 때 — ${heir.name}${jo(heir.name, '이', '가')} 집을 잇는다</button></div>`,
    '처음 화면으로', () => { S.mode = 'title'; newGame(); for (const p of plots) drawPlot(p); hud(); showTitle(); });
  { const b = document.getElementById('to3'); if (b) b.onclick = () => { resumeAudio(); $('ov').style.display = 'none'; startGen3(); }; } }

/* ───── 첫 화면: 시절 셋 · 출발 넷(못 하는 것은 회색 + 까닭) · 지금 어디까지 왔나 ───── */
function showTitle() { const line = readLine(), done1 = line.gens.some((g) => g.gen === 1), save = readSave(), g1 = line.gens.find((g) => g.gen === 1), s2stop = save && save.S.gen === 2 && save.S.year > GEN2_OPEN_YEARS, s3stop = save && save.S.gen === 3 && save.S.year > GEN3_OPEN_YEARS, hn = g1 && g1.heir ? g1.heir.name : '', g2 = line.gens.find((g) => g.gen === 2), hn2 = g2 && g2.heir ? g2.heir.name : '', g3 = line.gens.find((g) => g.gen === 3), E = line.end && g3 ? line.end : null;
  if (!S.startSel) S.startSel = 'sojak';
  const box = $('ov').firstElementChild, lockOf = (s, k) => (s.later ? '뒤 차례에 만든다' : s.needDone && !done1 && new URLSearchParams(location.search).get('start') !== k ? '한 번 끝내면 열린다' : '');
  const where = save ? `지금 — ${save.S.gen || 1}대 · ${save.S.gen === 3 ? `${save.S.meName || ''}네(2대 「${save.S.label2 || ''}」에서)${save.S.fled ? ' · 「떠난 집」' : ''}` : save.S.gen === 2 ? `${save.S.meName || ''}네(1대 「${save.S.label1 || ''}」에서)` : (STARTS[save.S.start] ? STARTS[save.S.start].name : '') + (save.S.san ? ' · ⛰ 산골' : '') + (save.S.freed ? ' · 🕊 벗어남' : '')} · ${save.S.year}번째 해 ${SEASONS[save.S.season]}${s2stop ? ' — 셋째 해(화성 소식)는 다음 차례에 열린다' : ''}` : E ? `우리 집안 — 1대 「${g1 ? g1.label : ''}」 → 2대 「${g2 ? g2.label : ''}」 → 3대 「${g3.label}」 · 끝 ${E.ic || ''} 「${E.name}」 · 1862년 「${E.tag}」` : g2 ? `우리 집안 — 1대 「${g1 ? g1.label : ''}」 → 2대 「${g2.label}」 → 3대 ${hn2}(${g2.heir.skillT}) · 3대가 열렸다` : g1 ? `우리 집안 — 1대 「${g1.label}」 → 2대 ${hn}(${g1.heir.skillT}) · 2대가 열렸다` : '처음 — 1대 · 영조 임금 때부터';
  box.innerHTML = `<h1>한 집안 백 년</h1><p>조선 후기 어느 고을의 한 집. <b>다섯 해</b>를 살고 나면 집을 물려준다.<br>물려받은 사람으로 다시 다섯 해, 또 다섯 해 — 백 년 뒤 우리 집안은, 그리고 이웃 집안들은?</p>
    <p class="where">📍 ${where}</p>${E && !save ? `<div class="jokbo tjb">📜 <b>족보</b> — 1대 「${g1 ? g1.label : ''}」 ↓ 2대 ${g2 && g2.me ? g2.me.name : ''} 「${g2 ? g2.label : ''}」 ↓ 3대 ${g3.me ? g3.me.name : ''} 「${g3.label}」 → 끝 <b>${E.name}</b> · ${E.tag}</div>` : ''}
    <div class="tsec">시절</div><div class="cards">${GENS.map((g) => { const op = g.open && (!g.needGen || line.gens.some((x) => x.gen === g.needGen)); return `<div class="card ${op ? 'sel' : 'off'}"><b>${g.n}대 · ${g.king}</b><small>${g.q}</small>${op ? (g.n === 2 ? (g2 ? `<em class="okn">2대를 마쳤다 — 「${g2.label}」</em>` : `<em class="okn">${hn}${jo(hn, '이', '가')} 잇는다 · 다섯 해</em>`) : g.n === 3 ? (E ? `<em class="okn">3대를 마쳤다 — 끝 「${E.name}」 · ${E.tag}</em>` : `<em class="okn">${hn2}${jo(hn2, '이', '가')} 잇는다 · 다섯 해</em>`) : '') : `<em>${g.n === 3 && g2 ? `${hn2}${jo(hn2, '이', '가')} 잇는다 — 다음 차례에 열린다 🔒` : g.needGen ? '1대를 끝내면 열린다' : '다음 차례에 열린다'}</em>`}</div>`; }).join('')}</div>
    <div class="tsec">출발</div><div class="cards four">${Object.entries(STARTS).map(([k, s]) => { const lock = lockOf(s, k); return `<button class="card st${S.startSel === k ? ' sel' : ''}${lock ? ' off' : ''}" data-k="${k}" ${lock ? 'disabled' : ''}><b>${s.name}${s.first ? ' · 첫 판' : ''}</b>${s.hard ? '<i class="hard">어려운 출발</i>' : ''}<small>할 수 있는 일 — ${s.can}<br>못 하는 일 — ${s.cant}<br>짐 — ${s.load}</small>${lock ? `<em>${lock}</em>` : ''}</button>`; }).join('')}</div>
    <p class="keys" id="keys">${ctl.isTouch ? '왼쪽 동그라미로 걷기 · 뛰기 단추 · 노란 고리나 논 안에 가만히 서면 그 일을 한다 · 「시점」 ⟲⟳' : '방향키 걷기 · Shift 뛰기 · 노란 고리나 논 <b>안에 가만히 서면</b> 그 일을 한다 · V 시점 · Q/E 돌려 보기'}<br>철마다 식구 셋에게 일을 맡긴다 · 철이 바뀔 때마다 저장된다(로그인한 자리) — 다음에 「이어서 하기」</p>
    <div class="tbtn">${save ? (s2stop ? '<button id="cont" disabled style="opacity:.5">이어서 하기 — 셋째 해는 다음 차례에</button>' : '<button id="cont">이어서 하기</button>') : ''}${E ? '<button id="jb">📜 족보 보기</button>' : ''}${g2 ? `<button id="go3">3대 · 세도 정치 때 — ${hn2}${jo(hn2, '이', '가')} 집을 잇는다${save && save.S.gen === 3 ? ' (처음부터)' : E ? ' (다시)' : ''}</button>` : ''}${done1 ? `<button id="go2">2대 · ${GENS[1].king} — ${hn}${jo(hn, '이', '가')} 집을 잇는다${save && save.S.gen === 2 ? ' (처음부터)' : g2 ? ' (다시)' : ''}</button>` : ''}<button id="go">${save ? '처음부터 · ' : ''}1대 · ${STARTS[S.startSel].name}${jo2(STARTS[S.startSel].name, "으로", "로")} 시작</button></div>`;
  $('ov').style.display = 'flex'; $('say').style.opacity = 0; S.sayT = 0;
  box.querySelectorAll('.card.st:not(.off)').forEach((b) => { b.onclick = () => { S.startSel = b.dataset.k; showTitle(); }; });
  $('go').onclick = () => { resumeAudio(); $('ov').style.display = 'none'; S.start = S.startSel; newGame(); S.mode = 'intro'; S.introT = 0; SFX.season(); };
  const g2b = document.getElementById('go2'); if (g2b) g2b.onclick = () => { resumeAudio(); $('ov').style.display = 'none'; startGen2(); };
  const g3b = document.getElementById('go3'); if (g3b) g3b.onclick = () => { resumeAudio(); $('ov').style.display = 'none'; startGen3(); };
  const jbb = document.getElementById('jb'); if (jbb) jbb.onclick = () => jokboPage(true);
  const cb = document.getElementById('cont'); if (cb && !s2stop && !s3stop) cb.onclick = () => { resumeAudio(); $('ov').style.display = 'none'; S.mode = 'title'; loadGame(save); S.mode = 'play'; SFX.season(); }; }

function update(dt) {
  dogamTick(dt); if (S.mode !== 'reveal') S.t += dt; if (S.mode !== 'family') sayTick(dt);   /* 뒤집히는 카드 동안은 판의 시계(S.t)도 멈춘다 — 이웃 · 식구의 걸음 차례가 예전과 같게 */ ringsUpdate(dt); T.tick(dt, S.mode === 'play');   /* 채우기 3 */
  if (wx.m.visible) { wx.m.position.set(S.px, 0, S.pz); for (let i = 0; i < wx.N; i++) { wx.p[i * 3 + 1] -= (wx.rain ? 26 : 5) * dt; wx.p[i * 3] += Math.sin(S.t + i) * dt * 0.8; if (wx.p[i * 3 + 1] < 0) wx.p[i * 3 + 1] = 40; } wx.m.geometry.attributes.position.needsUpdate = true; }
  if (S.mode === 'intro') { S.introT += dt; if (S.introT > 5) { S.mode = 'play'; startSeason(0, true); } }
  if (S.mode === 'hand' && HAND) { HAND.tick(dt); handTense(dt); } if (S.mode === 'leave') leaveTick(dt); if (S.mode === 'reveal') { T.revealTick(dt); return; }   /* 뒤집히는 카드 동안은 판 전체가 숨을 멈춘다(사람 · 짐승의 걸음도 — 자동 판 값이 예전과 같게) */ if (S.mode === 'ledger' || S.mode === 'end') T.clock(dt, []);   /* 채우기 3: 아전이 책상을 톡톡 · 뒤집히는 카드 · 해 끝에 못 한 일 */   /* 3대 손 장면(모래 · 문서) · 밤에 떠나기 */
  if (S.mode !== 'play') { if (RHY.on) rhyTick(dt, null); place(dt); return; }
  if (preFam6() || (G2() && preFamChoice()) || (G3() && !S.san && preFam3())) { if (RHY.on) rhyTick(dt, null); place(dt); return; }   /* 2대 셋째 · 넷째 해: 식구 카드보다 먼저 여는 고르기 */
  if (!S.night && !FL && S.famKey !== S.year * 10 + S.season) { openFam(); place(dt); return; }   /* 철이 바뀌면 먼저 식구 일 나누기(3대 넷째 · 다섯째 해 밤이 끝난 뒤) */
  if (G2() && openChoiceIfDue()) { place(dt); return; }   /* 2대: 그 해의 큰 고르기(가을 「포구가 열렸다」 · 여름 「장사」) */
  if (!S.night && !FL) S.st += dt; lightFor();   /* 밤에는(노비 밤길도) 철 시간이 멈춘다 */
  /* 철 마감 */
  if (S.st >= SLEN[S.season]) { if (S.season === 3) { endYear(); place(dt); return; } startSeason(S.season + 1); }
  if (S.season === 2) { const k = S.st / SLEN[2]; if (!S.taxPaid) { if (k > 0.6) say('둥 — 관아 북이 울린다. 낼 것을 못 내면 곳간을 헐값에 털린다', 'drum1', 3.4); if (k > 0.6 && !S.said.d1) { S.said.d1 = 1; SFX.drum(0.35); } if (k > 0.82 && !S.said.d2) { S.said.d2 = 1; SFX.drum(0.5); say('둥 둥 — 곧 마감이다!', null, 2.6); } } }
  if (S.slow > 0) S.slow -= dt;
  /* 부역(여름) */
  if (S.season === 1) { if (!S.duty && S.dutyAt && S.st >= S.dutyAt) { S.dutyAt = 0; S.duty = { left: 40, done: false, nbT: 50 }; SFX.drum(0.45); say('둥 — 관아에서 부역을 부른다! 마을 앞 큰길 닦기 — 늦으면 곤장이다 (양반댁은 아무도 안 나온다)', null, 5); }
    if (S.duty) S.duty.nbT -= dt;
    const d = S.duty; if (d && !d.done) { d.left -= dt; if (d.left <= 0) { d.done = true; d.miss = true; const fine = Math.min(S.coin, 10); S.coin -= fine; flog(`부역에 안 나왔다고 곤장을 맞았다${fine ? ` — 벌로 ${fine}냥도 뺏겼다` : ''}. 한동안 걸음이 느리다`, 40); } }
    if (S.drought && S.bo < 6 && S.st > SLEN[1] * 0.45) say('논바닥이 갈라진다 — 여름이 가기 전에 보를 못 쌓으면 옮겨 심은 모는 말라 죽는다', 'dry', 4);
    if (S.st > SLEN[1] * 0.68 && mine().some((p) => p.sow !== 'none' && p.weed < (p.sow === 'jik' ? 2 : 1))) say('풀이 벼를 덮는다! 여름이 가기 전에 못 매면 거둘 것이 크게 준다', 'weedy', 3.6); }
  /* 아전(가을): 세금을 안 낸 집으로 걸어온다 */
  if (S.season === 2) { const k = S.st / SLEN[2];
    if (!S.aj && !S.taxPaid && k > (G3() && S.grudge ? 0.46 : 0.56)) { S.aj = { x: GWE[0], z: GWE[1] + 12 }; ajeon.visible = true; SFX.drum(0.4); say('아전이 관아를 나섰다 — 세금 안 낸 집으로 온다. 닿기 전에 내야 한다!', null, 4.4); }
    const a = S.aj; if (a) { const back = S.taxPaid, tx = back ? GWE[0] : DOOR[0] + 2, tz = back ? GWE[1] + 12 : DOOR[1] + 2, d = dist(a.x, a.z, tx, tz), leftT = Math.max(1, SLEN[2] * 0.94 - S.st), v = back ? 7 : Math.max(3.2, d / leftT);
      if (d > 1) { a.x += (tx - a.x) / d * v * dt; a.z += (tz - a.z) / d * v * dt; ajeon.rotation.y = -Math.atan2(tz - a.z, tx - a.x) + Math.PI / 2; walkAnim(ajeon, S.t * 10, true); } else if (back) { S.aj = null; ajeon.visible = false; } else seize();
      ajeon.position.set(a.x, 0, a.z); if (!back && !a.told && d < 70) { a.told = 1; SFX.drum(0.5); say('아전이 마을 어귀까지 왔다!', null, 3); } } }
  /* 자라기 */
  if (S.season <= 1 && !S.night) for (const p of plots) if (p.sow !== 'none') { const g0 = p.grow; p.grow = Math.min(S.season === 0 ? 0.42 : 0.95, p.grow + dt * 0.012); if (Math.floor(g0 * 12) !== Math.floor(p.grow * 12)) drawPlot(p); }
  if (S.season === 2 && S.gen === 1 && S.year >= 3 && S.st > SLEN[2] * 0.6 && !S.said.ship && !S.san && !SL1()) { S.said.ship = 1; say('포구의 한양 배가 닻을 올렸다 — 이제 읍내나 고개 너머 장으로', null, 3); }
  /* 보부상(가을 한가운데 마을에 온다 — 값은 싸지만 가깝다) */
  const pOn = !S.san && (S.season === 2 && S.st > 20 && S.st < 80) || (G2() && S.year === 2 && S.season === 1 && S.c2 === 'pedd'); if (pOn !== peddler.visible) { peddler.visible = pOn; if (peddlerPack) peddlerPack.visible = pOn; if (pOn) { peddler.position.set(PEDD[0] + 2, 0, PEDD[1] - 2); peddler.rotation.y = 3.6; if (peddlerPack) { peddlerPack.position.set(PEDD[0] + 3.4, BAKED.deungjim ? 0.36 : 0, PEDD[1] - 1.4); if (BAKED.deungjim) peddlerPack.rotation.y = 2.6; } if (S.season === 1) say('보부상이 마을 어귀에 왔다 — 밑천을 맡기면 이 장 저 장 돌며 불려 온다', 'pedd1', 4); else say(`보부상이 마을에 왔다 — 쌀 ${price('pedd')}냥(읍내는 ${price('town')}냥). 가깝지만 싸다`, 'pedd', 4); } }
  /* 나 */
  let { ix, iz, back } = ctl.read(dt); const il = Math.hypot(ix, iz); S.moving = il > 0.15; S.running = S.moving && ctl.running();
  if (S.moving) { ix /= Math.max(1, il); iz /= Math.max(1, il); const load = S.carry && (S.carry.k === 'rice' || S.carry.k === 'tobl' || S.carry.k === 'cloth' || S.carry.k === 'gochu');
    S.hopT = (S.hopT || 0) - dt; const sp = (S.running ? 8.6 : 5.2) * (S.hopT > 0 ? 0.5 : 1) * (S.slow > 0 ? 0.68 : 1) * (back ? 0.6 : 1) * (load ? (S.ox ? 0.86 : 0.8) : 1) * (GL() ? g2Slow() : 1); let nx = clamp(S.px + ix * sp * dt, 8, 372), nz = clamp(S.pz + iz * sp * dt, 30, 211);
    if (OPEN() < 2 && nx > PASS[0] - 4) { nx = PASS[0] - 4; say('고갯길은 아직 눈사태로 막혀 있다 — 내년에 열린다', 'pass', 2.6); } if (OPEN() < 3 && nz > 168 && nx > 250 && nx < 272) { nz = 168; say('포구 가는 길 — 한양 배는 세 번째 해부터 들어온다', 'port', 2.6); }
    if (SL1()) { if (nx > PASS[0] - 4) { nx = PASS[0] - 4; say('노비는 주인 허락 없이 고을 밖으로 못 나간다 — 고갯길 앞에서 돌아선다', 'pass6', 2.8); } if (nz > 168 && nx > 250 && nx < 272) { nz = 168; say('노비는 주인 허락 없이 포구(고을 밖)로 못 간다', 'port6', 2.8); } }   /* A 차례 6 */
    if (S.san) { const x6 = nx, z6 = nz; nx = clamp(nx, SAN_R[0] + 1, SAN_R[2] - 1); nz = clamp(nz, SAN_R[1] + 1, SAN_R[3] - 1); if (x6 !== nx || z6 !== nz) say('산골에서 새 삶 — 고을로는 돌아가지 않는다', 'sanb', 2.6); }
    for (const [cx, cz, r] of COL) { const d = dist(nx, nz, cx, cz); if (d < r) { nx = cx + (nx - cx) / d * r; nz = cz + (nz - cz) / d * r; } }
    if (GL()) for (const [cx, cz, r] of COL2) { const d = dist(nx, nz, cx, cz); if (d < r) { nx = cx + (nx - cx) / d * r; nz = cz + (nz - cz) / d * r; } }   /* 2대 포구: 객주 */
    { const hit = (x, z) => WALLS.some((w) => !w[4] && x > w[0] && x < w[1] && z > w[2] && z < w[3]); if (WALLS.some((w) => w[4] && nx > w[0] && nx < w[1] && nz > w[2] && nz < w[3])) S.hopT = 0.22; if (hit(nx, nz) && !hit(S.px, S.pz)) { if (!hit(nx, S.pz)) nz = S.pz; else if (!hit(S.px, nz)) nx = S.px; else { nx = S.px; nz = S.pz; } } }
    if ((G2() && S.year >= 3) || G3()) { const hh = (x, z) => HWA_RECT.some((w) => x > w[0] && x < w[1] && z > w[2] && z < w[3]); if (hh(nx, nz) && !hh(S.px, S.pz)) { if (!hh(nx, S.pz)) nz = S.pz; else if (!hh(S.px, nz)) nx = S.px; else { nx = S.px; nz = S.pz; } }
      if (G2() && S.year === 3) for (const [cx, cz, r] of HWA_COL) { const d = dist(nx, nz, cx, cz); if (d < r && d > 1e-4) { nx = cx + (nx - cx) / d * r; nz = cz + (nz - cz) / d * r; } } }   /* 화성 성벽 · 셋째 해 비계와 틀 */
    if (nz > 41.5 && nz < 51.5 && nx > 86 && nx < 244 && Math.abs(nx - 95) > 3 && Math.abs(nx - BO[0]) > 10) nz = S.pz < 46 ? 41.5 : 51.5;
    S.px = nx; S.pz = nz; S.pdir = Math.atan2(iz, ix); S.stepT -= dt * (S.running ? 2 : 1); if (S.stepT <= 0) { S.stepT = 0.4; noise(0.05, 0.05, 300); } }
  S.backT = dist(S.px, S.pz, GRAN[0], GRAN[1]) > 6 ? 9 : (S.backT || 0); if (S.carry && S.carry.k === 'rice' && near(GRAN, 3)) S.backT = Math.max(0, (S.backT || 0));
  if (!S.seenTown && dist(S.px, S.pz, TOWN[0], TOWN[1]) < 14) { S.seenTown = 1; say('읍내 장터다 — 가을에 여기서 쌀을 판다. 북쪽이 관아', null, 3.4); }
  if (!S.san && !FL) touch(); if (GL() && !S.san) { g2Tick(dt); knocksTick(dt); } if (G3() && !S.san) g3Tick(dt); tick6(dt); if (FL) fleeTick(dt);
  const j = FL ? null : job(); if (j && j.key === S.workKey && !S.moving) S.workT += dt; else { if ((j ? j.key : '') !== S.workKey) S.rhyGoodJob = 0; S.workT = j && !S.moving ? dt : 0; S.workKey = j ? j.key : ''; }
  rhyTick(dt, GL() ? j : null);   /* 박자 놀이(화성 「영차」 · 탈놀이 「얼쑤」) */
  S.jobLabel = j && !S.moving ? j.label : j ? j.label + ' — 가만히 서기' : '';
  overBar($('work'), cam, S.px, 2.8 + gy(S.px, S.pz), S.pz, j && S.workT > 0.05 ? S.workT / j.need : null);
  if (j && S.workT >= j.need) { S.workT = 0; S.workKey = ''; j.fn(); const h = plots.find(inPlot); if (h) drawPlot(h); hud(); }
  /* 머슴: 김매기를 대신 한다 */
  if (S.servant && S.season === 1) { const p = mine().find((p) => p.sow !== 'none' && p.weed < (p.sow === 'jik' ? 2 : 1)); servant.visible = true; if (p) { const d = dist(servant.position.x, servant.position.z, p.cx, p.cz); if (d > 1) { servant.position.x += (p.cx - servant.position.x) / d * 4 * dt; servant.position.z += (p.cz - servant.position.z) / d * 4 * dt; walkAnim(servant, S.t * 10, true); workPose(servant, null, S.t, dt); } else { p.sv = (p.sv || 0) + dt; walkAnim(servant, 0, false); workPose(servant, 'weed', S.t, dt); if (p.sv > 6) { p.sv = 0; p.weed++; drawPlot(p); } } } }
  if (!S.night && !FL) { neighborsMove(dt); famUpdate(dt); } place(dt);
  if (popT2 > 0) { popT2 -= dt; if (popT2 <= 0) { const pop = document.getElementById('mpop') || document.querySelector('.mpop'); if (pop) pop.classList.remove('on'); } }
  if (Math.floor(S.st * 4) !== Math.floor((S.st - dt) * 4)) { refreshTasks(); hud(); }
  tenseTick(dt);   /* 채우기 3: 조여 오는 마감(할 일 카드 아래 막대 · 가장자리 빛 · 빨라지는 소리) · 고비마다 모습 · 칩 · 뒤집히는 카드 — tense.js */
}
function neighborsMove(dt) { for (const k in NB) { const n = NB[k]; if (n.gone) continue; n.wait -= dt; n.hopT = (n.hopT || 0) - dt; n.bowT = (n.bowT || 0) - dt; const hop = n.hopT > 0 ? Math.abs(Math.sin(S.t * 11)) * 0.7 : 0;
    if (n.chatT > 0) { n.chatT -= dt; const to = -Math.atan2(S.pz - n.z, S.px - n.x) + Math.PI / 2 + (n.rel < 0 ? Math.PI : 0); n.mesh.rotation.y += Math.atan2(Math.sin(to - n.mesh.rotation.y), Math.cos(to - n.mesh.rotation.y)) * Math.min(1, dt * 7); n.mesh.position.set(n.x, hop, n.z); walkAnim(n.mesh, 0, false); workPose(n.mesh, n.bowT > 0 ? 'bow' : null, S.t, dt); continue; }
    n.cheer = (n.cheer || 0) - dt; let ov = null;
    const kq = G2() && S.year === 5 && S.season === 3 && S.mode === 'play' ? (S.knocks || []).find((q) => q.k === k && (q.st === 'come' || q.st === 'wait')) : null;
    if (kq) { const i = (S.knocks || []).indexOf(kq); ov = [GATE_OUT[0] + i * 0.2, GATE_OUT[1] + (i - 1) * 1.7, 'knock']; if (kq.st === 'come' && dist(n.x, n.z, ov[0], ov[1]) < 0.8) { kq.st = 'wait'; kq.w = 0; tone(520, 380, 0.08, 'square', 0.06); tone(520, 380, 0.08, 'square', 0.06, 0.16); talk(n.mesh, '계시오? 염치없지만… 아이들 끼니가 걱정이오.', 5); say(`똑똑 — ${n.name}네가 사립문을 두드린다`, null, 3.4); refreshTasks(); } }   /* 흉년 겨울: 사립문 밖에서 기다린다 */
    else if (n.cheer > 0 && n.rel >= 0) ov = [BO[0] + (k === 'A' ? -6 : k === 'B' ? 6 : -12), BO[1] + 5.6, 'cheer'];   /* 보가 서면 달려와 팔짝 */
    else if (S.duty && S.duty.nbT > 0) ov = [DUTY[0] + (k === 'A' ? -5 : k === 'B' ? 5 : 0.5), DUTY[1] + (k === 'C' ? 4.5 : -3.5), 'duty'];
    else if (S.season === 1 && n.rel > 0 && n.helpY !== S.year && S.st > 8) { const p = mine().find((p) => p.sow !== 'none' && p.weed < (p.sow === 'jik' ? 2 : 1)); if (p) ov = [p.cx + 4, p.cz + 3, 'help', p]; }
    if (ov) { n.tx = ov[0]; n.tz = ov[1]; n.wait = 1; n.p = null; }
    else if (n.wait <= 0) { const ps = plots.filter((p) => p.farmer === k); if (S.season === 3 || !ps.length) { n.tx = n.home[0] + 2; n.tz = n.home[1] + 2; n.wait = 6; } else { const p = ps[Math.floor(R() * ps.length)]; n.tx = p.x0 + 3 + R() * (p.w - 6); n.tz = p.z0 + 3 + R() * (p.d - 6); n.wait = 7 + R() * 5; n.p = p; } }
    const d = dist(n.x, n.z, n.tx, n.tz); let mv = false; if (d > 0.6) { const v = ov ? (ov[2] === 'cheer' ? 8.6 : 6.4) : 4.4; n.x += (n.tx - n.x) / d * v * dt; n.z += (n.tz - n.z) / d * v * dt; n.mesh.rotation.y = -Math.atan2(n.tz - n.z, n.tx - n.x) + Math.PI / 2; mv = true; }
    else if (ov && ov[2] === 'cheer') { n.hopT = Math.max(n.hopT, 0.3); if (!n.cheerSaid) { n.cheerSaid = 1; talk(n.mesh, { A: '물이 들어온다! 물이!', B: '허허, 이제 가뭄도 겁 안 나네!', C: '자네 덕일세! 얼쑤!' }[k], 3.4, k === 'B' ? 4.8 : 3.3); } n.cheer -= dt * 2; }
    else if (ov && ov[2] === 'help') { const p = ov[3]; if (!n.hw) talk(n.mesh, pick(['품앗이요! 지난겨울 쌀 값이오.', '자네 논 김은 내가 매 주리다!']), 5.6); n.hw = (n.hw || 0) + dt; if (n.hw > 5) { n.hw = 0; n.helpY = S.year; p.weed++; drawPlot(p); ring(p.cx, p.cz, 6, 0x7ad65a); SFX.good(); say(`${n.name}이 품앗이로 우리 논 김을 매 주고 갔다`, null, 3); hud(); } }
    else if (n.p && S.season < 3) { const p = n.p; if (S.season === 0 && p.sow === 'none' && S.st > 12) { p.sow = n.method; p.grow = n.method === 'mo' ? 0.3 : 0.15; drawPlot(p); } if (S.season === 1 && p.weed < 2) p.weed = 2; if (S.season === 2 && p.ripe && !p.cut && S.st > 18) { p.cut = true; p.ripe = false; p.stub = true; drawPlot(p); } }
    if (ov && ov[2] === 'knock' && !mv) n.mesh.rotation.y = -Math.PI / 2;
    n.mesh.position.set(n.x, hop, n.z); walkAnim(n.mesh, S.t * 10 + n.x, mv); workPose(n.mesh, mv ? null : ov ? (ov[2] === 'duty' ? 'dig' : ov[2] === 'help' ? 'weed' : ov[2] === 'knock' ? 'bow' : null) : S.season < 3 && n.p ? ['plant', 'weed', 'cut'][S.season] : null, S.t + n.x, dt); }
  for (const p of plots) { const n = NB[p.farmer]; if (!n || n.gone) continue; const ph = (p.id * 7) % 16;
    if (GL() && p.kind === 'paddy') { if (S.season === 2 && p.cut && !p.barley && S.st > 70 + ph) { p.barley = 'sown'; drawPlot(p); } if (S.season === 0 && p.barley === 'ripe' && S.st > 4 + ph * 0.5) { p.barley = null; p.stub = false; drawPlot(p); } }   /* 이웃도 벼 벤 논에 보리 */ if (S.season === 0 && p.sow === 'none' && S.st > 14 + ph) { p.sow = n.method; p.grow = n.method === 'mo' ? 0.3 : 0.15; drawPlot(p); } if (S.season === 2 && p.ripe && !p.cut && S.st > 26 + ph * 2) { p.cut = true; p.ripe = false; p.stub = true; drawPlot(p); } }
  /* 박 서방: 봄에 양반댁 논을 노린다(내가 먼저 빌리면 다른 논으로) */
  const B = NB.B; if (!B.gone && S.season === 0 && OPEN() >= 2 && S.st > 26 && !S.said.brent) { S.said.brent = 1; const free = plots.filter((p) => p.owner === 'lord' && !p.farmer && p.kind === 'paddy'); if (free.length && plots.filter((p) => p.farmer === 'B').length < 6) { const p = free[0]; p.farmer = 'B'; drawPlot(p); ring(p.cx, p.cz, 10, 0xd6564a); say(`${B.name}이 양반댁 논 한 배미를 먼저 빌렸다!`, null, 3); talk(B.mesh, '한발 늦었네, 허허!', 4); } }
  crowd.forEach((c, i) => { const P = i < 5 ? TOWN_PTS : NEXT_PTS; if (c.x === undefined) { const q = P[i % P.length]; c.x = q[0] + 2; c.z = q[1] + (q[1] < 130 ? 3 : -3); c.tx = c.x; c.tz = c.z; c.wait = i * 0.8; c.face = 0; }
    const d = dist(c.x, c.z, c.tx, c.tz); if (d > 0.5) { c.x += (c.tx - c.x) / d * 2.8 * dt; c.z += (c.tz - c.z) / d * 2.8 * dt; c.m.rotation.y = -Math.atan2(c.tz - c.z, c.tx - c.x) + Math.PI / 2; walkAnim(c.m, S.t * 8 + i, true); workPose(c.m, null, S.t, dt); }
    else { if (!c.at) { c.at = 1; c.m.rotation.y = c.face; if (Math.random() < 0.45 && dist(S.px, S.pz, c.x, c.z) < 40) talk(c.m, pick(['조금만 깎아 주시오!', '안 되오, 밑지는 장사요!', '이거 얼마요?', '어제보다 올랐네그려.', '덤으로 하나 더 주시오.', '아이고, 비싸다 비싸.', '구경만 하고 가오.', '우리 애가 엿을 좋아해서…']), 2.6); }
      walkAnim(c.m, 0, false); workPose(c.m, i % 2 && c.at ? 'haggle' : null, S.t + i, dt); c.wait -= dt; if (c.wait <= 0) { const q = P[Math.floor(Math.random() * P.length)]; c.tx = q[0] + (Math.random() - 0.5) * 4; c.tz = q[1] + (q[1] < 130 ? 2.6 : -2.6) + (Math.random() - 0.5); c.face = q[1] < 130 ? Math.PI : 0; c.wait = 3 + Math.random() * 5; c.at = 0; } }
    c.m.position.set(c.x, 0, c.z); }); actorsUpdate(dt); }
function place(dt) { flushPlots(); dressTick(); const PM = GL() && S.meGirl ? pMeshF : pMesh; (PM === pMesh ? pMeshF : pMesh).visible = false; PM.visible = true;   /* 2대에 딸이 이으면 「나」는 여인 */
  PM.position.set(S.px, (S.hopT > 0 ? 0.55 + Math.sin(S.t * 14) * 0.12 : 0) + gy(S.px, S.pz), S.pz); PM.rotation.y = -S.pdir + Math.PI / 2; walkAnim(PM, S.t * (S.running ? 16 : 10), S.moving); PM.rotation.x = 0; workPose(PM, !S.moving && S.workT > 0.1 ? jobKind(S.workKey) : null, S.t, dt || 0.016); pRing.position.set(S.px, (S.view === 3 ? 0.6 : 0.11) + gy(S.px, S.pz), S.pz); pRing.scale.setScalar(S.view === 3 ? Math.max(9, (S.mapH || 700) / 55) : 1); PM.scale.setScalar(S.view === 3 ? 5 : 1);
  if (place.g !== S.gen) { place.g = S.gen; const on = GL(); for (const m of G3G) m.visible = G3(); for (const m of PORTG) m.visible = on; for (const m of G2PEOPLE) m.visible = on; if (!on) { for (const m of passGang) m.visible = false; wx.rain = false; } }   /* 포구 큰 장은 2대에만 */
  for (const k in carryM) if (carryM[k]) carryM[k].visible = false; const c = S.carry; if (cartLoad) cartLoad.visible = oxS.on; if (c && carryM[c.k] && !oxS.on) { const m = carryM[c.k]; m.visible = true; m.position.set(S.px - Math.cos(S.pdir) * 0.5, 1.5 + gy(S.px, S.pz), S.pz - Math.sin(S.pdir) * 0.5); m.rotation.y = PM.rotation.y; }
  /* 우리 소: 짐을 실으면 멍에를 메고 내 앞 오른쪽에서 걷고, 달구지는 소 뒤에 매달려 끌려온다(전엔 소·나·달구지가 한 줄로 붙어 미끄러졌다) */
  { const r0 = oxH.rigs[0], load = S.ox && c && (c.k === 'rice' || c.k === 'tobl' || c.k === 'cloth' || c.k === 'gochu'), fx = Math.cos(S.pdir), fz = Math.sin(S.pdir), x0 = oxS.x, z0 = oxS.z;
    if (load) { const tx = S.px + fx * 1.9 - fz * 1.7, tz = S.pz + fz * 1.9 + fx * 1.7;
      if (!oxS.on) { oxS.on = true; oxS.x = tx; oxS.z = tz; oxS.face = Math.atan2(fx, fz); oxS.cx = tx - fx * 3.1; oxS.cz = tz - fz * 3.1; }
      oxS.x += (tx - oxS.x) * Math.min(1, (dt || 0.016) * 5); oxS.z += (tz - oxS.z) * Math.min(1, (dt || 0.016) * 5); }
    else if (oxS.on || !S.ox) { oxS.on = false; oxS.x = HOME[0] + 9; oxS.z = HOME[1] + 2; oxS.face = 1.2; oxS.cx = HOME[0] + 12; oxS.cz = HOME[1] + 4; oxS.sp = 0; }
    const v = Math.hypot(oxS.x - x0, oxS.z - z0) / Math.max(dt || 0.016, 1e-3); oxS.sp += (Math.min(v, 12) - oxS.sp) * Math.min(1, (dt || 0.016) * 6);
    if (oxS.on && v > 0.4) { const f = Math.atan2(oxS.x - x0, oxS.z - z0); oxS.face += Math.atan2(Math.sin(f - oxS.face), Math.cos(f - oxS.face)) * Math.min(1, (dt || 0.016) * 5); }
    oxM.position.set(oxS.x, 0, oxS.z); oxM.rotation.y = oxS.face; r0.yoke = oxS.on;
    if (cartM) { if (oxS.on) { const hx = oxS.x - Math.sin(oxS.face) * 0.2, hz = oxS.z - Math.cos(oxS.face) * 0.2, dx = hx - oxS.cx, dz = hz - oxS.cz, l = Math.hypot(dx, dz) || 1; oxS.cx = hx - dx / l * 3.05; oxS.cz = hz - dz / l * 3.05; cartM.position.set(oxS.cx, 0, oxS.cz); cartM.rotation.y = Math.atan2(dx, dz); } else { cartM.position.set(oxS.cx, 0, oxS.cz); cartM.rotation.y = 1.2; } }
    oxPose(r0, { sp: oxS.on ? oxS.sp : 0, t: S.t, dt: dt || 0.016 }); oxPose(oxH.rigs[1], { sp: 0, t: S.t, dt: dt || 0.016, look: Math.sin(S.t * 0.2) * 0.4 }); oxPose(oxH.rigs[2], { sp: 0, t: S.t + 3, dt: dt || 0.016 }); }
  hwaVis(dt || 0.016); cultureVis(dt || 0.016); g3Vis(dt || 0.016); dress6();
  nurseryM.userData.im.visible = S.nursery; nurseryM.visible = S.knowMo;
  passBar.visible = OPEN() < 2; portBar.visible = OPEN() < 3; if (ship) ship.visible = GL() || (S.year >= 3 && (S.season !== 2 || shipIn()));
  /* 고리 · 팻말 */
  const sn = S.season, play = S.mode === 'play', c2 = S.carry;
  pads.seed.m.visible = play && sn === 0; pads.nurs.m.visible = play && ((sn === 0 && S.nursery) || (sn === 3 && S.knowMo && !S.nursery)); pads.tobs.m.visible = play && sn === 0 && OPEN() >= 2;
  pads.gran.m.visible = play && sn >= 2 && !c2 && (S.rice > FOOD || S.tob > 0 || (S.rice > 0 && !S.taxPaid && sn === 2)); pads.granT.m.visible = false; pads.door.m.visible = play && !S.san;
  pads.bo.m.visible = play && sn === 1 && S.bo < 6; pads.work.m.visible = play && sn === 1 && S.labor < 3; pads.cloth.m.visible = play && sn === 1 && OPEN() >= 2 && !GL() && !c2;
  const selling = play && c2 && c2.k === 'rice'; pads.town.m.visible = selling; pads.next.m.visible = (selling || (c2 && (c2.k === 'cloth' || c2.k === 'gochu'))) && OPEN() >= 2; pads.port.m.visible = selling && shipIn(); pads.pedd.m.visible = selling && peddler.visible;
  { const g2 = play && GL(); pads.pmkt.m.visible = g2 && (selling || (S.year === 2 && S.c2 === 'self' && !S.tradeBuy && !c2 && sn >= 1)); pads.merch.m.visible = g2 && selling && sn === 2 && c2.n > 0; pads.bseed.m.visible = g2 && (sn === 2 || sn === 3) && !c2 && !!bPlot(); pads.passg.m.visible = g2 && !!c2 && c2.k === 'gochu' && !S.passedY; pads.trust.m.visible = g2 && sn === 1 && S.c2 === 'pedd' && !S.trusted; }
  pads.gwe.m.visible = play && ((sn === 2 && !S.taxPaid) || (sn >= 2 && S.debt > 0 && S.coin > 0 && (S.taxPaid || sn === 3))); pads.duty.m.visible = play && !!S.duty && !S.duty.done; pads.ox.m.visible = play && sn === 3 && !S.ox; pads.paper.m.visible = play && sn === 3 && !S.yangban; pads.lordBuy.m.visible = play && sn === 3;
  { const g2 = play && G2(), y3 = g2 && S.year === 3 && sn === 1 && S.c3 === 'go';   /* 2대 셋째~다섯째 해 고리 */
    pads.payt.m.visible = y3 && !S.hwaReg; pads.lift.m.visible = y3 && S.hwaReg > 0 && S.hwaLift < HWA.liftN; pads.dress.m.visible = y3 && S.hwaReg > 0 && S.hwaDress < HWA.dressMax;
    pads.seonbi.m.visible = g2 && S.year === 4 && sn === 0 && !S.learn; pads.tal.m.visible = g2 && S.year === 4 && sn === 1 && !S.sawTal; pads.jeon.m.visible = g2 && S.year === 4 && sn === 1 && !S.sawJeon;
    pads.give.m.visible = g2 && S.year === 5 && sn === 3 && (S.knocks || []).some((q) => q.st === 'wait'); pads.ration.m.visible = g2 && S.year === 5 && sn === 3 && !S.ration; pads.shop.m.visible = play && GL() && !!S.shop && S.shopTill > 0; }
  g3Pads(play, sn); pads6(play, sn);
  for (const k in NB) { const n = NB[k], on = play && sn === 3 && n.trouble && !n.gone && !(G2() && S.year === 5); n.sell.m.visible = on && plots.some((p) => p.owner === k); n.help.m.visible = on; }
  for (const p of plots) p.sign.visible = play && sn === 0 && p.owner === 'lord' && !p.farmer && !S.night;
  for (const k in pads) if (pads[k].m.visible) pads[k].m.scale.setScalar(1 + Math.sin(S.t * 4) * 0.08);
  /* 꼬리표: 가까운 것만 */
  let ti = 0; const put = (x, y, z, html, hot) => { const d = tags[ti]; if (!d) return; const q = v3.set(x, y, z).project(cam); if (q.z > 1 || Math.abs(q.x) > 1.05 || Math.abs(q.y) > 1.05) return; ti++; d.style.display = 'block'; d.style.left = ((q.x + 1) / 2) * innerWidth + 'px'; d.style.top = ((1 - q.y) / 2) * innerHeight + 'px'; d.className = 'tag' + (hot ? ' hot' : ''); const ic = d.firstChild; if (ic._h !== html) { ic.innerHTML = html; ic._h = html; } };
  if (play) { const R2 = 46; if (S.view === 3) put(S.px, 4, S.pz, '📍 나');
    for (const p of plots) { if (S.night || dist(S.px, S.pz, p.cx, p.cz) > R2) continue; const who = p.farmer ? WHO_NAME[p.farmer] : '빈 논';
      if (sn === 0 && p.owner === 'lord' && !p.farmer) { put(p.cx - 3.4, 2.2, p.z0 + p.d + 3.4, '반씩'); put(p.cx + 3.4, 2.2, p.z0 + p.d + 3.4, `${FIXED}섬`); put(p.cx, 3.6, p.z0 + p.d + 1.6, '📜 양반댁 논 — 빌려줌'); }
      else if (p.farmer === 'me' && GL() && p.kind === 'paddy' && (p.barley || (p.cut && (sn === 2 || sn === 3)))) { const bs = c2 && c2.k === 'bseed', n = rowsDone(p); put(p.cx, 3, p.cz, p.barley === 'ripe' ? (sn === 0 ? '🌾 보리 베기' : '보리') : p.barley ? '🌱 보리 심음' : bs ? `🌾 보리 고랑 ${n}/4` : n ? `보리 고랑 ${n}/4` : '보리 심을 자리', (p.barley === 'ripe' && sn === 0) || (bs && !p.barley)); }
      else if (p.farmer === 'me') { const t = sn === 0 ? (p.sow === 'none' ? (p.kind === 'field' ? '🌱 밭 — 담배나 콩' : '🌱 여기 심기') : p.sow === 'mo' ? '모내기 끝' : p.sow === 'jik' ? '씨 뿌림' : '심음') : sn === 1 ? (p.sow === 'none' ? '묵힌 땅' : p.weed >= (p.sow === 'jik' ? 2 : 1) ? '✓ 김맴' : (p.sow === 'jik' && p.weed === 1 && S.st <= SLEN[1] * 0.5 ? '한여름에 한 번 더' : '🌿 김매기')) : sn === 2 ? (p.cut ? '✓ 거둠' : p.ripe ? `🌾 거두기 (${p.yield}섬)` : p.dead ? '말라 죽음' : '') : (p.owner === 'me' ? '우리 논' : '빌린 논');
        if (t) put(p.cx, 3, p.cz, t, (sn === 0 && p.sow === 'none') || (sn === 2 && p.ripe && !p.cut)); }
      else if (dist(S.px, S.pz, p.cx, p.cz) < 20) put(p.cx, 2.6, p.cz, who + (p.owner === 'lord' && p.farmer ? ' (빌림)' : '')); }
    const ca = curTask && curTask.at ? curTask.at() : null;   /* 길잡이 꼬리표가 선 고리면 이름표는 고리 아래로 내려 겹치지 않게 */
    const lab = (key, txt, hot) => { const pd = pads[key]; if (!pd.m.visible || dist(S.px, S.pz, pd.x, pd.z) >= 60) return; const under = ca && dist(ca[0], ca[1], pd.x, pd.z) < 1.2; put(pd.x, under ? 0 : 2.4, pd.z + (under ? 3.4 : 0), txt, hot); };
    lab('seed', '볍씨 자루'); lab('nurs', sn === 0 ? '🌱 모 다발' : '🌱 못자리 만들기'); lab('tobs', '담배 모종'); lab('gran', S.rice > FOOD ? `🌾 쌀 지기 (${Math.min(cap(), S.rice - FOOD)}섬 · 먹을 ${FOOD}섬은 남김)${S.tob ? ' + 담배' : ''}` : S.tob ? '담배 지기' : '🌾 먹을 쌀까지 지기'); lab('granT', '담배 지기'); lab('bo', `💧 보 쌓기 ${S.bo}/6`, true); lab('work', YB1() ? '품 팔기 5냥 · 눈총 🤝 −1' : '품 팔기 5냥'); lab('cloth', '🧵 베 6냥');
    const tb = c2 && c2.tob ? (w) => ` · 담배 ${tobPrice(w)}냥` : () => '', rp = (w) => (c2 && c2.k === 'rice' && !c2.n ? '' : `${tb('x') ? '쌀 ' : ''}${price(w)}냥`);
    const jd = (w) => (GL() ? (isJang(w) ? ' · 🗓장날' : ` · 장날 ${JANG_DAYS[w]}`) : '');
    lab('town', `읍내 장 ${rp('town')}${tb('town')}${jd('town')}`); lab('next', c2 && c2.k === 'cloth' ? '베 11냥' : c2 && c2.k === 'gochu' ? `🌶 고개 너머 장 고추 ${goodsPrice(false)}냥${jd('next')}` : `고개 너머 장 ${rp('next')}${tb('next')}${jd('next')}`);
    lab('pmkt', selling ? `포구 큰 장 ${rp('port')}${tb('port')}${jd('port')}` : `🌶 고추 한 짐 ${goodsPrice(true)}냥${jd('port')}`); lab('merch', `⛵ 배에 싣기 — 한 섬 ${price('ship')}냥(나중에 셈)`); lab('bseed', '🌾 보리 씨 자루'); lab('passg', '⛰ 고개 앞 — 보부상 무리', true); lab('trust', `🧳 보부상에게 밑천 맡기기`);
    if (GL()) { if (dist(S.px, S.pz, MERCH[0], MERCH[1]) < 34) put(merchant.position.x, 3.7, merchant.position.z, '포구 큰 상인'); const pt = porters[0].m; if (S.porter && dist(S.px, S.pz, pt.position.x, pt.position.z) < 22) put(pt.position.x, 3.5, pt.position.z, `${S.porter.son} — ${S.porter.dad}네 아들`); if (dist(S.px, S.pz, 257.5, 189.5) < 60 && dist(S.px, S.pz, 257.5, 189.5) > 12) put(257.5, 8, 189.5, '🚩 포구 큰 장'); } lab('port', `⛵ 한양 배(곧 떠난다) ${rp('port')}${tb('port')}`); lab('pedd', `보부상 ${rp('pedd')}${tb('pedd')}`);
    if (G2()) { lab('payt', '📝 화성 역소 — 이름 올리기', true); if (!RHY.on) lab('lift', `⛏ 바퀴 돌려 돌 올리기 ${S.hwaLift}/${HWA.liftN}`, true); lab('dress', `🪨 돌 다듬기 ${S.hwaDress}개 · ${HWA.dress}냥씩`); lab('seonbi', '🧑‍🏫 선비와 이야기', true); if (!RHY.on) lab('tal', '🎭 탈놀이 구경', true); lab('jeon', '📖 전기수 이야기'); lab('give', '🍚 쌀 한 섬 내주기', true); lab('ration', '🍲 죽 쑤기'); lab('shop', `🏪 우리 가게 돈 ${S.shopTill}냥`);
      if (S.year >= 3) { const d = dist(S.px, S.pz, 160, 200); if (d < 80 && d > 9) put(160, 9.5, 203, `🏯 ${S.year === 3 ? '화성 쌓는 터' : '화성 — 다 쌓은 성벽'} <small style="opacity:.8">교과서 밖 이야기</small>`); }
      if (S.year === 4 && sn === 1) { if (dist(S.px, S.pz, TALC[0], TALC[1]) < 50) put(TALC[0], 4.6, TALC[1], '🎭 탈놀이 마당'); if (dist(S.px, S.pz, JEONC[0], JEONC[1]) < 30) put(JEONC[0], 3.4, JEONC[1], '📖 전기수'); }
      if (S.year === 4 && sn === 0 && seonbi.visible && dist(S.px, S.pz, SEONBI[0], SEONBI[1]) < 50) put(SEONBI[0], 3.6, SEONBI[1], '🧑‍🏫 고을에 온 선비');
      if (S.year === 5 && sn === 3) for (const q of S.knocks || []) { if (q.st !== 'wait') continue; const n = NB[q.k]; if (dist(S.px, S.pz, n.x, n.z) < 60) put(n.x, 3.6, n.z, `🚪 똑똑 — ${n.name}네`, true); } }
    if (G3()) g3Tags(put, lab); tags6(put, lab, sn);
    lab('duty', `⚠ 부역 — ${S.duty ? Math.ceil(S.duty.left) : 0}초 안에`, true); if (S.aj && !S.taxPaid) put(S.aj.x, 3.4, S.aj.z, '⚠ 아전 — 세금 독촉', true);
    lab('gwe', sn === 2 && !S.taxPaid ? `🥁 세금 ${S.taxDue}냥` : `빚 갚기 (남은 빚 ${S.debt}냥)`, true); lab('ox', `🐂 소 ${pOx()}냥`); lab('paper', SLV() ? '🔒 임명장 — 노비는 못 산다' : `📜 임명장 ${P_PAPER}냥`); lab('lordBuy', SLV() ? '🔒 논 사기 — 노비는 땅 문서에 이름을 못 쓴다' : `논 사기 ${P_LORD}냥`); lab('door', '철 넘기기');
    for (const k in NB) { const n = NB[k]; if (n.sell.m.visible) put(n.sell.x, 2.4, n.sell.z, `논 사기 ${P_NB}냥`); if (n.help.m.visible) put(n.help.x, 2.4, n.help.z, `쌀 ${HELP}섬 꾸어 주기`); if (!n.gone && n.trouble && sn === 3 && dist(S.px, S.pz, n.home[0], n.home[1]) < 60) put(n.home[0], 5, n.home[1] - 3, `🏚 ${n.name}네 — 먹을 것이 떨어졌다`, true); } }
  for (; ti < tags.length; ti++) tags[ti].style.display = 'none';
  { let bi = 0; for (const m of TALKERS) { const tk = m._talk; if (!tk || tk.t <= 0 || !m.visible) continue; tk.t -= dt || 0.016; const d = talks[bi]; if (!d) break; const q = v3.set(m.position.x, tk.h, m.position.z).project(cam); if (!play || q.z > 1 || Math.abs(q.x) > 1 || Math.abs(q.y) > 1 || dist(S.px, S.pz, m.position.x, m.position.z) > 60) continue; bi++; d.style.display = 'block'; d.style.left = ((q.x + 1) / 2) * innerWidth + 'px'; d.style.top = ((1 - q.y) / 2) * innerHeight + 'px'; d.style.opacity = Math.min(1, tk.t * 3); if (d._h !== tk.text) { d.textContent = tk.text; d._h = tk.text; } } for (; bi < talks.length; bi++) talks[bi].style.display = 'none'; }
  /* 아전 일행: 포졸 둘이 뒤따르고, 화면 밖이면 그쪽 가장자리에 「⚠ 아전」 */
  { const ry = ajeon.rotation.y, sx = Math.sin(ry), cz = Math.cos(ry);
    pojol.forEach((m, i) => { m.visible = ajeon.visible; if (!m.visible) return; const sd = i ? 1.3 : -1.3; m.position.set(ajeon.position.x - sx * 2 + cz * sd, 0, ajeon.position.z - cz * 2 - sx * sd); m.rotation.y = ry; walkAnim(m, S.t * 10 + i * 1.7, !!S.aj && play); });
    let show = false; if (play && S.aj && !S.taxPaid && innerWidth > 640) {   /* 폰은 가장자리 표 대신 아래 칩(🥁 아전 무리 — 걸음)으로 — 할 일 목록을 가리지 않게 */ const q = v3.set(S.aj.x, 1.6, S.aj.z).project(cam), behind = q.z > 1;
      if (behind || Math.abs(q.x) > 0.94 || Math.abs(q.y) > 0.86) { let gx = behind ? -q.x : q.x, gy = behind ? -1 : q.y; const k = 1 / Math.max(Math.abs(gx) / 0.84, Math.abs(gy) / 0.74, 0.001); show = true;
        const t = `${gx < -0.3 ? '◀ ' : ''}⚠ 아전 · 우리 집까지 ${Math.round(dist(S.aj.x, S.aj.z, DOOR[0], DOOR[1]))}걸음${gx > 0.3 ? ' ▶' : Math.abs(gx) <= 0.3 ? (gy > 0 ? ' ▲' : ' ▼') : ''}`; if (ajMark._h !== t) { ajMark.textContent = t; ajMark._h = t; } ajMark.style.display = 'block';
        const hw = (ajMark.offsetWidth || 260) / 2 + 10, hh = (ajMark.offsetHeight || 34) / 2 + 10; ajMark.style.left = clamp(((gx * k + 1) / 2) * innerWidth, hw, innerWidth - hw) + 'px'; ajMark.style.top = clamp(((1 - gy * k) / 2) * innerHeight, hh + 60, innerHeight - hh - 60) + 'px'; } }
    ajMark.style.display = show ? 'block' : 'none'; }
  BK.flushAll(); land.update(S.t, waterSky); air.update(dt || 0.016, S.t, clamp(S.st / SLEN[S.season], 0, 1), S.px, S.pz);
  $('jobl').textContent = play ? (S.jobLabel || '') : ''; $('jobl').style.display = play && S.jobLabel && !RHY.on ? 'block' : 'none';
}
const CAMV = { h: [24, 46], bk: [42, 76], fov: 32 };   /* 약 30° 내려다보기 — 예전 68° */
function view() {
  { const sc = innerHeight / (2 * Math.tan(cam.fov * Math.PI / 360)); const sm = air.smoke(); if (sm) sm.material.uniforms.uScale.value = sc; air.motes.material.uniforms.uScale.value = sc; }
  if (window.__camAt) { const c = window.__camAt; cam.position.set(c[0], c[1], c[2]); cam.lookAt(c[3], c[4], c[5]); if (cam.fov !== (c[6] || 40)) { cam.fov = c[6] || 40; cam.updateProjectionMatrix(); } return; }   /* 시험용(화면 찍기) */
  if (S.mode === 'title' || S.mode === 'intro') { const k = S.mode === 'intro' ? clamp(S.introT / 4.4, 0, 1) : 0, e = k * k * (3 - 2 * k); cam.position.set(lerp(300, HOME[0] + 6, e), lerp(60, 26, e), lerp(190, HOME[1] + 36, e)); cam.lookAt(lerp(200, HOME[0], e), 2, lerp(110, HOME[1] - 10, e)); if (cam.fov !== 50) { cam.fov = 50; cam.updateProjectionMatrix(); } }
  else { /* 「기울어 보인다」(준호 11-20, 11-23 다시): 화각이 넓으면(46°·62°) 화면 가장자리의 논두렁·집·나무가 바깥으로 비스듬히 눕는다.
       위에서(기본) = 약 68° 내려다보기를 화각 24°로, 멀리서 — 보이는 넓이는 그대로. 지도(V 셋째) = 화각 22°로 아주 높이서 거의 바로 위(약 6°) — 온 고을이 화면에 꽉 차게 높이를 화면 비율로 셈 */
    let farC = 1400;   /* 먼 능선(720~1000)까지 */
    if (S.view === 3) { const fov = 22, t = Math.tan(fov * Math.PI / 360), h = Math.max(272 / (2 * t), 404 / (2 * t * cam.aspect)); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.position.lerp(v3.set(W / 2, h, H / 2 + 4 + h * 0.1), 0.12); cam.lookAt(W / 2, 0, H / 2 + 4); farC = h * 1.4; S.mapH = h; }
    const cf = S.view !== 2 && S.view !== 3 ? camFocus() : null, cfo = cf ? [S.px, S.pz] : null; if (cf) { S.px = cf[0]; S.pz = cf[1]; }   /* 1862년 밤: 나와 횃불 무리 사이를 비춘다(폰에서도 무리가 화면 안에) — followCam 뒤에 되돌린다 */
    const nearC = S.view === 3 ? Math.max(0.5, (S.mapH || 700) * 0.3) : 0.5; if (cam.near !== nearC) { cam.near = nearC; cam.updateProjectionMatrix(); }   /* 아주 높이서 볼 때 앞면 깊이를 넉넉히 — 강·모래톱이 줄무늬로 깜빡이던 것 */
    else { const z0 = S.zoom, pk = T.push; if (pk > 0 && S.view !== 2) S.zoom = z0 * (1 - 0.2 * Math.sin(Math.min(1, pk) * Math.PI / 2)); followCam(cam, S, S.view === 4 ? { W, H, clampX: [-40, W + 40], clampZ: [0, H + 10], farH: [94, 118], farBk: [38, 48], farFov: 24 } : { W, H, clampX: [-40, W + 40], clampZ: [0, H + 10], farH: CAMV.h, farBk: CAMV.bk, farFov: CAMV.fov }); S.zoom = z0; }   /* 11-23 준호 「좀 더 정교하게」: 기본은 비스듬히 낮게(집 옆면·처마·담 높이가 보이게) */
    if (cfo) { S.px = cfo[0]; S.pz = cfo[1]; }
    if (cam.far !== farC) { cam.far = farC; cam.updateProjectionMatrix(); }
    for (const m of skyMeshes) m.scale.setScalar(S.view === 3 ? Math.max(8, farC / 280) : 4.2); scene.fog.near = S.view === 3 ? farC : 175; scene.fog.far = S.view === 3 ? farC * 1.6 : 470;
    const day = S.mode === 'play' || S.mode === 'hold' ? clamp(S.st / SLEN[S.season], 0, 1) : 0.3, sa = sunAt(day, DAY.sun), fx = Math.round(S.px / 4) * 4, fz = Math.round(S.pz / 4) * 4;
    sun.position.set(fx + sa.dir.x * 95, sa.dir.y * 95, fz + sa.dir.z * 95); sun.target.position.set(fx, 0, fz); sun.color.copy(sa.col); sun.intensity = DAY.sunBase * sa.k; for (const w of land.waters) w.uniforms.uSun.value.copy(sa.dir);
    DAY.repaint -= 1; if (DAY.repaint <= 0) { DAY.repaint = 12; const wm = sa.warm * (S.season === 3 ? 0.2 : 0.42); DAY.t2.copy(DAY.top).lerp(DAY.warmC, wm * 0.35); DAY.l2.copy(DAY.low).lerp(DAY.warmC, wm); sky.paint(DAY.t2, DAY.l2); scene.fog.color.copy(DAY.l2); }
    if (S.view !== 3) { scene.fog.near = 175 - DAY.hot * 45; scene.fog.far = 470 - DAY.hot * 80; } }
  edgeGoal($('goal'), cam, v3.set(0, 0, 0).clone(), false, 0.82);
}

/* ───── A 차례 6 — 출발 넷(노비 · 가난한 양반)과 산골(떠난 집의 삶) ─────
   노비(1대 · 노비 집안의 2대): 철마다 주인집 일이 먼저(늦으면 마님이 부르고, 더 늦으면 식구가 대신 가서 쌀 한 섬 몫을 깎인다) · 1대는 고을 밖(고개 · 포구)으로 못 나감 ·
   땅 문서에 이름을 못 씀(논 · 임명장 · 이웃 논 사기는 회색 + 까닭) · 해마다 주인에게 바치는 몫(군포 · 부역 · 환곡 대신) · 겨울마다 「노비 문서」 카드(속량 · 밤길로 달아나기 · 그대로).
   가난한 양반(1대): 서당에서 글 가르치기 · 문서 써 주기 · 군포 없음 · 품팔이 · 장에 나가 팔기 · 베 장사는 눈총(🤝 −1, 한 철에 한 번) · 봄 체면 값 · 겨울 제사 ·
   겨울 카드(과거 공부 · 고을 일 · 논 팔기 — 다 팔면 «이름만 양반») · 다섯째 해 봄 과거 날.
   산골(떠난 집의 삶): 1대 빚 끝에 밤에 떠난 집 · 노비가 밤길로 달아난 집 · 3대 군포 끝에 밤에 떠난 집이 남은 해를 고개 너머 북쪽 산골에서 산다 —
   비탈 덤불 베기 → 감자 · 조 심기 → 김매기 → 거두기 · 약초 · 숯. 세금 고지서는 오지 않는다. 지도서 밖(✋ README · 놀이 안 «교과서 밖 이야기»). */
const SLV = () => !!S.slave && !S.freed && S.gen <= 2, SL1 = () => S.gen === 1 && SLV(), YB1 = () => S.gen === 1 && !!S.ybBorn;
const MW_AT = [LORD[0] + 7, LORD[1] + 7], TEACH_AT = [SEODANG[0] + 3.2, SEODANG[1] + 4.2];
const SAN_R = [328, 30, 372, 100], SAN_HOME = [366, 82.5], SAN_HOMEP = [366, 88.5], SAN_DOOR = [366, 86.2], SAN_KILN = [353, 84], SAN_KILN_P = [353, 88.2], SAN_TRADE = [361, 96], SAN_TRADE_P = [358.6, 96.4], SAN_HERB = [[349, 37], [358, 40], [367, 36]];
const SAN_P = [[337, 50, 'gamja'], [346, 50, 'jo'], [337, 62, 'jo'], [346, 62, 'gamja']], SAN_PW = 8, SAN_PD = 7;
const MINE_DOOR = [330.9, 40.5], MINE_DOOR_P = [333.4, 40.6], MINE_SORT = [341.5, 35.6], MINE_SORT_P = [341.2, 38.3];   /* 채우기 2: 산골 비탈 위 광산 굴 입구 · 선광 자리(꾸민 자리) */
const gy0 = (x, z) => Math.max(0, hAt(x, z)), gy = (x, z) => (S.san ? gy0(x, z) : 0), homeSpot = () => (S.san ? [SAN_DOOR[0], SAN_DOOR[1] + 2] : [HOME[0], HOME[1] + 2]);
const D4TXT = { petition: '밤 모임에서 관아에 글을 올렸다', watch: '밤 모임을 지켜보았다', bribe: '아전에게 줄을 댔다' }, D4SAN = { petition: '산골 밤 모임에서 화전민들과 이름을 모았다', watch: '산골 밤 모임을 지켜보았다', bribe: '산길 장수에게 줄을 댔다' };
pad('mw', ...MW_AT, 0xff9a4a); pad('teach', ...TEACH_AT); pad('write', 0, 0, 0xc8a0ff);
/* 채우기 1 — 새로 놓는 꾸밈(부딪힘 없음 · 놀이는 그대로): 서당 앞 멍석과 서안 셋 · 양반댁 담 밑 노비 일터(철마다 MW_T 그대로: 모판 / 물지게와 싸리비 / 볏단 / 땔나무와 지게) · 가난한 양반 집 겨울 제사상 */
const DRESS6 = { mw: [null, null, null, null], jesa: null };
{ const add = (m, vis = true) => { if (m) { m.visible = vis; scene.add(m); } return m; }, grp = (list) => { const g = new THREE.Group(); let n = 0; for (const [nm, x, z, r, s, y] of list) { const m = BAKED[nm] ? bakedMesh(nm) : null; if (!m) continue; m.position.set(x, y || 0, z); m.rotation.y = r || 0; m.scale.setScalar(s || 1); g.add(m); n++; } return n ? add(g, false) : null; };
  if (BAKED.meongseok && BAKED.seoan) { add(B1at('meongseok', SEODANG[0] - 0.4, 0, SEODANG[1] + 1.0, 0, 0.92, NOSH)); for (let i = 0; i < 3; i++) add(B1at('seoan', SEODANG[0] - 2 + i * 1.6, 0.05, SEODANG[1] + 1.5, Math.PI)); }
  const mx = MW_AT[0] + 3.2, mz = LORD[1] + 3.3;
  if (BAKED.mopan && BAKED.mul_jige) { DRESS6.mw[0] = grp([['mopan', mx, mz, 0.15], ['mopan', mx + 2.6, mz + 0.5, -0.4], ['mopan', mx + 0.9, mz + 1.5, 1.2]]); DRESS6.mw[1] = grp([['mul_jige', mx + 0.6, mz - 0.3, 0]]);
    DRESS6.mw[2] = grp([['rice_sheaf', mx - 0.2, mz, 0], ['rice_sheaf', mx + 0.9, mz - 0.1, 1], ['rice_sheaf', mx + 2.0, mz + 0.1, 2], ['rice_sheaf', mx + 0.4, mz + 1.0, 3], ['rice_sheaf', mx + 1.5, mz + 1.1, 4], ['rice_sheaf', mx + 3.1, mz + 0.3, 5]]);
    DRESS6.mw[3] = grp([['namutdan', mx, mz, 0.2], ['namutdan', mx + 1.7, mz + 0.1, 1.4], ['namutdan', mx + 0.8, mz + 0.1, 0.7, 0.9, 0.55], ['jige', mx + 3.0, mz + 0.2, -0.3]]); }
  DRESS6.jesa = grp([['jesasang', HOME[0] - 4.9, HOME[1] - 2.6, 0.2]]); }
function dress6() { const sl = SLV() && !S.san, sn = S.season, k = `${sl ? sn : -1}|${YB1() && !S.san && sn === 3}`; if (dress6.k === k) return; dress6.k = k; DRESS6.mw.forEach((g, i) => { if (g) g.visible = sl && sn === i; }); if (DRESS6.jesa) DRESS6.jesa.visible = YB1() && !S.san && sn === 3; }
pad('zdoor', ...SAN_DOOR, 0xffffff); pad('zkiln', ...SAN_KILN_P, 0xff9a4a); pad('ztrade', ...SAN_TRADE_P, 0xc8a0ff); pad('zherb', 0, 0, 0x7ad65a);
/* 해마다의 목표(노비 · 가난한 양반 · 산골) */
const YEAR_GOAL_N = [
  { t: '주인집 일을 빠짐없이 하고, 우리 몫 농사로 빚 없이 한 해를 넘긴다', ok: () => !((S.y6 || {}).late) && S.debt === 0 },
  { t: '엽전을 모으기 시작한다 — 겨울까지 엽전 20냥', ok: () => S.coin >= 20 || !!S.freed },
  { t: '가뭄을 넘긴다 — 빚 없이', ok: () => S.debt === 0 },
  { t: `속량 값의 반 — 엽전 ${SOK[1] / 2}냥(또는 노비에서 벗어나기)`, ok: () => S.coin >= SOK[1] / 2 || !!S.freed },
  { t: '노비 문서에서 벗어나거나, 빚 없이 집을 물려준다', ok: () => !!S.freed || S.debt === 0 }];
const YEAR_GOAL_Y = [
  { t: '서당에서 글을 가르치며 체면을 지킨다 — 빚 없이', ok: () => (S.teachN || 0) > 0 && S.debt === 0 },
  { t: '문서를 써 주며 고을 사람과 가까워진다 — 🤝 인심 2', ok: () => S.favor >= 2 },
  { t: '가뭄을 넘긴다 — 보를 다 쌓고, 빚 없이', ok: () => S.bo >= 6 && S.debt === 0 },
  { t: '과거 공부를 시키거나 고을 일을 맡는다', ok: () => (S.exam || 0) > 0 || !!S.office },
  { t: '양반 이름을 지키며 집을 물려준다 — 땅을 다 팔지 않고, 빚 없이', ok: () => owned().some((p) => p.kind === 'paddy') && S.debt === 0 }];
const SAN_GOAL = Array.from({ length: 5 }, () => ({ t: '산골에서 새 삶 — 뙈기밭을 일구어 거두고, 숯 · 약초로 엽전을 모아 빚 없이 해를 넘긴다', ok: () => !!S.san && S.san.cropY > 0 && S.debt === 0 }));
/* 산골 그림(우리가 만든 단순한 모양): 오두막 · 숯가마 · 비탈 뙈기밭 넷(덤불 → 흙 → 감자 · 조) · 약초 · 화전민 둘 · 산길 장수 */
const SANG = new THREE.Group(); SANG.visible = false; scene.add(SANG);
const SANV = { pv: [], dirty: true, smoke: [], folk: [], herbs: [], trader: null, trCool: 0 }, _q6 = new THREE.Object3D();
function im6(geo, mat, list, sy = 1) { const m = new THREE.InstancedMesh(geo, mat, list.length); m.castShadow = true; m.receiveShadow = true; m.userData.list = list; m.userData.sy = sy; im6k(m, 1); return m; }
function im6k(m, k) { m.userData.list.forEach(([x, y, z, s, r], i) => { _q6.position.set(x, y, z); _q6.rotation.set(0, r || 0, 0); _q6.scale.set(s * k, s * k * m.userData.sy, s * k); _q6.updateMatrix(); m.setMatrixAt(i, _q6.matrix); }); m.instanceMatrix.needsUpdate = true; m.userData.k = k; }
{ const mS = M(0x6e4a2c), mB = M(0x5d7436), mB2 = M(0x77703e), mT = M(0x7a5c3c), mG = M(0x4f8e3c), mJ = M(0x8ea24c), mH = M(0xdcb84a), mW = M(0x76b04a), mL = new THREE.LineBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.75 });
  const gB = new THREE.IcosahedronGeometry(0.8, 0), gT = new THREE.CylinderGeometry(0.16, 0.2, 0.35, 6), gG = new THREE.IcosahedronGeometry(0.42, 0), gJ = new THREE.CylinderGeometry(0.04, 0.05, 1.3, 4), gH = new THREE.ConeGeometry(0.13, 0.5, 5), gW = new THREE.ConeGeometry(0.12, 0.45, 4);
  gJ.translate(0, 0.65, 0); gH.translate(0, 1.4, 0); gW.translate(0, 0.22, 0); gG.translate(0, 0.25, 0);
  /* 채우기 1: 덤불 · 마른 덤불 · 그루터기 · 감자 · 조(줄기 · 이삭) · 풀 · 약초를 구운 모델로(같은 자리 · 같은 묶음 차례). SK = 구운 것을 쓰는가 */
  const SK = ['san_brush', 'san_brush2', 'san_stump', 'gamja', 'jo_stalk', 'jo_ear', 'san_weed', 'yakcho'].every((n) => BAKED[n]), sg = (n) => BAKED[n].geo, sMat = SK ? BAKED.san_brush.mat : null, noSh = (m) => { if (SK && m) m.castShadow = false; return m; };
  SAN_P.forEach(([cx, cz, kind], i) => { const g = new THREE.Group(); SANG.add(g); const rnd = (n) => { const v = Math.sin(i * 91.7 + n * 12.9898) * 43758.5453; return v - Math.floor(v); }, L = (n, f) => Array.from({ length: n }, (_, k) => f(k));
    const pg = new THREE.PlaneGeometry(SAN_PW, SAN_PD, 8, 7); pg.rotateX(-Math.PI / 2); const pa = pg.attributes.position; for (let k = 0; k < pa.count; k++) pa.setY(k, gy0(cx + pa.getX(k), cz + pa.getZ(k)) + 0.06); pg.computeVertexNormals();
    const soil = new THREE.Mesh(pg, mS); soil.position.set(cx, 0, cz); soil.receiveShadow = true; g.add(soil);
    const per = [], hx = SAN_PW / 2, hz = SAN_PD / 2; for (let k = 0; k < 32; k++) { const t = k / 8, e = Math.floor(t), f = t - e, xz = e === 0 ? [-hx + f * 2 * hx, -hz] : e === 1 ? [hx, -hz + f * 2 * hz] : e === 2 ? [hx - f * 2 * hx, hz] : [-hx, hz - f * 2 * hz]; per.push(new THREE.Vector3(cx + xz[0], gy0(cx + xz[0], cz + xz[1]) + 0.2, cz + xz[1])); }
    const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(per), mL); g.add(line);
    const brushL = L(12, (k) => { const x = cx - 3 + (k % 4) * 2 + (rnd(k) - 0.5) * 0.8, z = cz - 2.4 + Math.floor(k / 4) * 2.4 + (rnd(k + 20) - 0.5) * 0.7; return [x, gy0(x, z) + 0.4, z, 0.8 + rnd(k + 40) * 0.5, rnd(k + 60) * 6]; });
    const brush = SK ? im6(sg('san_brush'), sMat, brushL.map(([x, y, z, s, r]) => [x, y, z, s * 1.05, r])) : im6(gB, mB, brushL, 0.75), b2L = brushL.slice(0, 6).map(([x, y, z, s, r]) => [x + 0.7, y + 0.2, z + 0.4, s * 0.6, r]), brush2 = SK ? im6(sg('san_brush2'), sMat, b2L.map(([x, y, z, s, r]) => [x, y - 0.1, z, s * 1.5, r + 1])) : im6(gB, mB2, b2L, 0.9);
    const stumps = im6(SK ? sg('san_stump') : gT, SK ? sMat : mT, L(6, (k) => { const x = cx - 3 + rnd(k + 80) * 6, z = cz - 2.6 + rnd(k + 90) * 5.2; return [x, gy0(x, z) + 0.15, z, 1, SK ? k * 1.3 : 0]; }));
    const rows = kind === 'gamja' ? L(20, (k) => { const x = cx - 3 + (k % 5) * 1.5, z = cz - 2.4 + Math.floor(k / 5) * 1.6; return [x, gy0(x, z) + 0.05, z, 1, rnd(k) * 6]; }) : L(28, (k) => { const x = cx - 3.2 + (k % 7) * 1.07, z = cz - 2.4 + Math.floor(k / 7) * 1.6; return [x, gy0(x, z) + 0.05, z, 1, rnd(k) * 6]; });
    const crop = noSh(SK ? im6(sg(kind === 'gamja' ? 'gamja' : 'jo_stalk'), sMat, rows) : im6(kind === 'gamja' ? gG : gJ, kind === 'gamja' ? mG : mJ, rows)), head = kind === 'jo' ? noSh(im6(SK ? sg('jo_ear') : gH, SK ? sMat : mH, rows)) : null;
    const weeds = noSh(im6(SK ? sg('san_weed') : gW, SK ? sMat : mW, L(14, (k) => { const x = cx - 3.4 + rnd(k + 100) * 6.8, z = cz - 2.9 + rnd(k + 120) * 5.8; return [x, gy0(x, z) + 0.05, z, 1, SK ? k * 1.9 : 0]; })));
    g.add(brush, brush2, stumps, crop, weeds); if (head) g.add(head);
    SANV.pv.push({ g, soil, line, brush, brush2, stumps, crop, head, weeds, kind }); });
  for (const [x, z] of SAN_HERB) { const hl = [[x - 0.5, gy0(x, z), z, 0.7, 0], [x + 0.4, gy0(x, z), z + 0.3, 0.55, 1], [x, gy0(x, z), z - 0.5, 0.6, 2]], h = SK ? noSh(im6(sg('yakcho'), sMat, [...hl, [x + 0.1, gy0(x, z), z + 0.75, 0.5, 3.3], [x - 0.75, gy0(x, z), z + 0.55, 0.45, 4.6]].map(([a, b, c, s, r]) => [a, b, c, s * 1.7, r]))) : im6(gG, mW, hl); SANG.add(h); SANV.herbs.push(h); }
  /* 오두막 둘 · 나뭇단 · 장수 짐 — 늘 보인다(고개 너머 북쪽 산자락) */
  if (BAKED.ummak) { const a = putArt('ummak', SAN_HOME[0], SAN_HOME[1], 0, 1), b = putArt('ummak', 358, 68, 0.5, 0.86); a.position.y = Math.min(gy0(SAN_HOME[0], SAN_HOME[1] - 2.5), gy0(SAN_HOME[0], SAN_HOME[1] + 2.5)); b.position.y = Math.min(gy0(358, 66), gy0(358, 70)); }   /* 채우기 1: 화전민 움막(서까래를 맞세우고 띠풀을 덮은 집) */
  else { putArt('thatch_a', SAN_HOME[0], SAN_HOME[1], 0, 0.85, { wall: 0xcdb48c }); putArt('thatch_b', 358, 68, 0.5, 0.8, { wall: 0xc8b08a }); }
  COL.push([SAN_HOME[0], SAN_HOME[1], 3.6]); COL.push([358, 68, 3.2]);
  putArt('namutdan', SAN_KILN[0] + 3.6, SAN_KILN[1] - 1, 0.3); putArt('namutdan', SAN_HOME[0] - 4.6, SAN_HOME[1] - 1.2, 0); putArt('jige', SAN_TRADE[0] + 1.6, SAN_TRADE[1] - 0.6, 0.4); putArt('sack', SAN_TRADE[0] + 2.4, SAN_TRADE[1] + 0.4);
  /* 숯가마: 흙 둥근 지붕 · 아궁이 · 굴뚝(연기는 산골 살림일 때만) */
  const kx = SAN_KILN[0], kz = SAN_KILN[1], ky = gy0(kx, kz);
  if (BAKED.sutgama) scene.add(B1at('sutgama', kx, ky, kz));   /* 채우기 1: 흙을 발라 올린 숯가마(돌 두른 아궁이 · 굴뚝 · 숯섬 · 참나무 토막) — 연기는 예전 그대로 코드 */
  else { const dome = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0x8c6a4c)); dome.scale.y = 0.8; dome.position.set(kx, ky, kz); dome.castShadow = dome.receiveShadow = true; scene.add(dome);
  scene.add(at(box(1.0, 0.9, 0.5, 0x2a2018), kx, ky + 0.45, kz + 1.95)); scene.add(at(cyl(0.28, 0.34, 1.4, 0x7a5a40), kx - 0.9, ky + 1.9, kz - 0.6)); }
  COL.push([kx, kz, 2.4]);
  for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd8d4cc, transparent: true, opacity: 0.4, depthWrite: false })); s.position.set(kx - 0.9, ky + 2.6, kz - 0.6); SANG.add(s); SANV.smoke.push(s); }
  /* 화전민 둘 · 산길 장수 */
  SANV.folk = [[352, 73, { shirt: 0xb8a888, hat: 'scarf' }, 1], [341.5, 70.5, { shirt: 0xd8c8a8, pants: 0x6a5a4a, hat: 'bun', chima: true }, 0.95]].map(([x, z, o, s]) => { const m = mkP(o, s); m.position.set(x, gy0(x, z), z); m.rotation.y = Math.PI * 0.8; SANG.add(m); return { m, x, z, cool: 0 }; });
  SANV.trader = mkP({ shirt: 0x6a5a7a, hat: 'paeraengi' }); SANV.trader.position.set(SAN_TRADE[0], gy0(SAN_TRADE[0], SAN_TRADE[1]), SAN_TRADE[1]); SANV.trader.rotation.y = -Math.PI / 2; SANG.add(SANV.trader);
  /* 산골 둘레 숲(소나무 · 떨기) — 뙈기밭 · 집 · 숯가마 · 약초 자리는 비운다 */
  const T = []; for (let k = 0; k < 70; k++) { const a = Math.sin(k * 12.9898) * 43758.5453, r1 = a - Math.floor(a), b = Math.sin(k * 78.233) * 12543.31, r2 = b - Math.floor(b), x = 329 + r1 * 42, z = 31 + r2 * 68;
    if ((x > 326 && x < 356 && z > 40 && z < 72) || dist(x, z, SAN_HOME[0], SAN_HOME[1] + 2) < 10 || dist(x, z, SAN_KILN[0], SAN_KILN[1] + 2) < 6 || dist(x, z, SAN_TRADE[0], SAN_TRADE[1]) < 6 || dist(x, z, 358, 68) < 6 || SAN_HERB.some((h) => dist(x, z, h[0], h[1]) < 3.5) || SANV.folk.some((f) => dist(x, z, f.x, f.z) < 3) || (x > 350 && z > 74) || dist(x, z, 335, 39) < 9) continue;   /* 광산 굴 입구 · 선광 자리도 비운다 */
    T.push([x, gy0(x, z) - 0.2, z, 0.8 + r1 * 0.5, r2 * 6]); }
  LITE.push(artInst(scene, 'ft_pine', T.filter((_, k) => k % 3 !== 2), {}, { shadow: true })); LITE.push(artInst(scene, 'ft_bush', T.filter((_, k) => k % 3 === 2), {}, { shadow: true })); }
function sanDraw() { if (!S.san) return; const sn = S.season;
  S.san.p.forEach((p, i) => { const v = SANV.pv[i]; v.brush.visible = v.brush2.visible = !p.clear; v.soil.visible = v.stumps.visible = !!p.clear;
    const on = !!p.sow && !p.cut && sn <= 2, k = sn === 0 ? 0.35 : sn === 1 ? 0.75 : 1; v.crop.visible = on; if (on && v.crop.userData.k !== k) im6k(v.crop, k);
    if (v.head) { v.head.visible = on && sn === 2; if (v.head.visible && v.head.userData.k !== k) im6k(v.head, k); }
    v.weeds.visible = sn === 1 && !!p.sow && !p.weed; });
  SANV.herbs.forEach((h, k) => (h.visible = S.san.herbY <= k && (sn === 1 || sn === 2))); SANV.dirty = false; }

/* ── 철 · 틱 · 일 ── */
function season6(sn, first) { if (sn === 0 || !S.y6) S.y6 = { teach: 0, write: 0, nun: 0, late: 0, face: 0, jesa: 0, mw: 0 };
  if (S.san) { S.taxDue = 0; S.taxPaid = true; S.hwan = 0; S.dutyAt = 0; S.duty = null; S.injing = 0;
    if (sn === 0) S.san.mineCut = 0; if (sn === 2 && S.san.mine && S.san.mine.y === S.year) { const N = S.san.mine; N.ore = 0; if (N.n < MINE.trips) S.log.push(`광산에서 광석 광주리를 ${N.n}번 날라 품삯 ${N.paid}냥 — 여름이 끝나 다 못 날랐다`); }   /* 채우기 2: 광산 */
    if (sn === 0) { S.san.cropY = 0; S.san.soldY = 0; S.san.herbY = 0; for (const p of S.san.p) { if (p.sow) { p.old++; p.sow = null; p.weed = 0; p.cut = 0; } if (p.old >= 2) { p.clear = 0; p.old = 0; } } }
    if (sn === 3) S.san.coalY = 0;
    SANV.dirty = true; say(SAN_SAY[sn] + (sn === 0 && S.san.p.some((p) => !p.clear) && S.san.y0 !== S.year - 1 ? ' · 두 해 지은 뙈기는 묵히고 새로 덤불을 벤다' : ''), null, 4.8); return; }
  if (SLV()) { const heavy = S.heavy === S.year; S.mwork = { k: S.year * 10 + sn, done: false, late: false, need: heavy ? MW.heavy : MW.need };
    say(`${SEASONS[sn]} — 먼저 주인집 일: ${MW_T[sn]}${heavy ? ' — 붙잡혀 온 해라 두 배로 무겁다' : ''} (양반댁 대문 곁 주황 고리) · 그다음 남는 시간에 우리 일${sn === 2 ? ' · 노비는 군포를 안 낸다(대신 해마다 주인에게 바치는 몫)' : ''}`, null, 5); }
  if (YB1()) { if (sn === 0 && S.year > 1) { const f = Math.min(S.coin, YB.face); S.coin -= f; S.y6.face = f; S.log.push(`양반 체면 값 — 갓을 손보고 도포를 빨아 입었다(${f}냥)`); }
    if (sn === 2 && S.office) { S.coin += YB.office; S.log.push(`고을 일(향청)을 본 사례 ${YB.office}냥`); }
    if (sn === 3) { const r = Math.min(S.rice, YB.jesaRice), c = Math.min(S.coin, YB.jesaCoin); S.rice -= r; S.coin -= c; S.jesaN = (S.jesaN || 0) + 1; S.y6.jesa = 1; S.log.push(`조상 제사를 지냈다 — 쌀 ${r}섬 · 엽전 ${c}냥`); }
    say(sn === 0 ? `봄 — ${S.year > 1 ? `양반 체면 값(갓 · 도포) ${YB.face}냥이 나갔다 · ` : ''}서당에서 아이들 글을 가르치고(사례), 우리 논에 씨를 뿌리자` : sn === 1 ? '여름 — 김을 매고 서당에서 글을 가르치자 · 양반이 품을 팔면 이웃들이 수군댄다(눈총)' : sn === 2 ? `가을 — 거두자. 양반이라 군포는 없다 · 낼 것 ${S.taxDue}냥 · 양반이 장바닥에 나가 쌀을 팔면 눈총(🤝 −1)${S.office ? ` · 고을 일 사례 ${YB.office}냥` : ''}` : '겨울 — 조상 제사를 지냈다(쌀 · 엽전) · 무엇을 할까 — 과거 공부 · 고을 일 · 논 팔기', null, 5); } }
function tick6(dt) {
  if (SLV() && S.mwork && !S.mwork.done && !S.san) { const k = S.st / SLEN[S.season];
    if (k > MW.call && !S.said.mwc) { S.said.mwc = 1; say('「얘야, 어디 있느냐! 어서 오너라!」 — 마님이 부른다. 주인집 일부터(양반댁 대문 곁 주황 고리)', null, 4); SFX.bad(); }
    if (k > MW.auto) { S.mwork.done = true; S.mwork.late = true; S.mlate = (S.mlate || 0) + 1; S.y6.late++; const sp = (S.fam || []).find((m) => m.role === 'sp' || m.id === 'sun'), nm = sp ? sp.name : '식구', r = Math.min(S.rice, 1); S.rice -= r; if (!r) S.coin = Math.max(0, S.coin - 4);
      S.log.push(`주인집 일에 늦어 ${nm}${jo2(nm, '이', '가')} 대신 갔다 — ${r ? '쌀 한 섬' : '엽전 4냥'} 몫을 깎였다`); say(`${nm}${jo2(nm, '이', '가')} 주인집 일을 대신 하러 갔다 — ${r ? '쌀 한 섬' : '엽전 4냥'} 몫을 깎였다. 이제 우리 일을 하자`, null, 4); refreshTasks(); hud(); } }
  if (S.san && MINEV.miner) { const w = MINEV.miner; w.cool -= dt; if (w.cool <= 0 && dist(S.px, S.pz, w.x, w.z) < 6) { w.cool = 14; talk(w.m, pick(MINE_SAY), 4.6, gy0(w.x, w.z) + 3.3); } }   /* 광산 우두머리 */
  if (S.san) { for (const f of SANV.folk) { f.cool -= dt; if (f.cool <= 0 && dist(S.px, S.pz, f.x, f.z) < 6) { f.cool = 14; talk(f.m, pick(SAN_FOLK), 4.6, gy0(f.x, f.z) + 3.3); } }
    SANV.trCool -= dt; if (SANV.trCool <= 0 && dist(S.px, S.pz, SAN_TRADE[0], SAN_TRADE[1]) < 7) { SANV.trCool = 16; talk(SANV.trader, pick(['약초 있소? 숯은? 고개 너머 장까지 지고 가 파는 게 내 일이오.', '감자 · 조도 남으면 사 가오.', '산골 사람들 숯이 좋아 장에서 잘 나가오.']), 4.4, gy0(SAN_TRADE[0], SAN_TRADE[1]) + 3.3); } } }
function mwDone() { S.mwork.done = true; S.y6.mw++; SFX.good(); ring(MW_AT[0], MW_AT[1], 4, 0xff9a4a); say(`주인집 일을 마쳤다 — ${MW_T[S.season]} · 이제 남는 시간에 우리 일`, null, 3); }
const teachPay = () => YB.teach + Math.min(2, Math.max(0, letters() - 1));
const writeWho = () => { const L = ['A', 'C', 'B'].map((k) => NB[k]).filter((n) => !n.gone); return L.length ? L[(S.year + S.season) % L.length] : null; }, writeAt = (n) => [n.home[0] + 1.5, n.home[1] + 5];
function teachDone() { S.teachK = S.year * 10 + S.season; S.teachN = (S.teachN || 0) + 1; S.y6.teach++; const p = teachPay(); S.coin += p; SFX.coin(); ring(TEACH_AT[0], TEACH_AT[1], 4, 0xffcf4d); say(`서당에서 아이들에게 천자문을 가르쳤다 — 사례 ${p}냥 · 📖 글을 아는 식구가 많을수록 사례가 는다`, null, 3.6); }
function writeDone(n) { S.writeK = S.year * 10 + S.season; S.writeN = (S.writeN || 0) + 1; S.y6.write++; S.coin += YB.write; const first = S.writeY !== S.year; if (first) { S.writeY = S.year; S.favor++; } n.chatT = 4; n.cool = 12; talk(n.mesh, pick(['고맙소, 나리! 글을 아는 분이 있어 다행이오.', '이 문서를 읽어 주시니 속이 시원하오.']), 4); SFX.good(); say(`${n.name}네 문서를 써 주었다 — 사례 ${YB.write}냥${first ? ' · 🤝 인심 +1' : ''}`, null, 3.2); }
function nun6(what) { if (!YB1()) return; const k = S.year * 10 + S.season; if (S.nunK === k) return; S.nunK = k; S.favor = Math.max(0, S.favor - 1); S.nunN = (S.nunN || 0) + 1; if (S.y6) S.y6.nun++;
  S.log.push(`양반이 ${what} — 이웃들이 수군댔다(눈총 🤝 −1)`); say(`양반 나리가 ${what}! — 이웃들이 수군댄다 · 눈총 🤝 −1(한 철에 한 번)`, null, 3.6);
  for (const kk in NB) { const n = NB[kk]; if (!n.gone && dist(S.px, S.pz, n.x, n.z) < 60) { n.chatT = 3; n.cool = 10; talk(n.mesh, pick(['양반 나리가 저런 일을…?', '체면이 말이 아니구먼.', '쯧, 갓 쓰고 장바닥이라니.']), 3.4); break; } } hud(); }
function dues6() { if (!SLV()) return; const r = Math.min(S.rice, DUES.rice), c = Math.min(S.coin, DUES.coin), lack = (DUES.rice - r) * 9 + (DUES.coin - c); S.rice -= r; S.coin -= c; if (lack) S.debt += lack; S.log.push(`주인댁에 해마다 바치는 몫 — 쌀 ${DUES.rice}섬 · 엽전 ${DUES.coin}냥${lack ? ` (모자란 ${lack}냥은 빚으로)` : ''}`); }
function debt6() { if (SLV()) { S.debt = Math.max(0, S.debt - 40); S.heavy = S.year + 1; S.log.push('빚이 70냥을 넘었다 — 주인댁이 빚 40냥을 떠안는 대신, 내년 주인집 일이 두 배로 무거워진다'); } else S.log.push(`빚 ${S.debt}냥 — 산길 장수에게 꾼 곡식 값이다. 숯과 약초로 갚아 나가자`); }
function job6(sn, here) {
  if (SLV() && S.mwork && !S.mwork.done) { if (near(MW_AT, 2.2)) return { key: 'mw' + S.mwork.k, need: S.mwork.need, label: `주인집 일 — ${MW_T[sn]}`, fn: mwDone };
    if (here && here.farmer === 'me') return { key: 'mwx', need: 1e9, label: '주인집 일이 먼저다 — 양반댁 대문 곁 주황 고리로' }; }
  if (SLV() && sn === 3) { if (near([LORD[0], LORD[1] + 6])) return { key: 'lbx', need: 1e9, label: '🔒 노비는 땅 문서에 이름을 못 쓴다 — 먼저 노비에서 벗어나야' }; if (near(PAPER)) return { key: 'ppx', need: 1e9, label: '🔒 노비는 임명장을 살 수 없다' };
    for (const k in NB) { const n = NB[k]; if (!n.gone && n.trouble && near([n.sell.x, n.sell.z], 1.8)) return { key: 'nbx', need: 1e9, label: '🔒 노비는 이웃 논도 살 수 없다 — 땅 문서에 이름을 못 쓴다' }; } }
  if (YB1() && sn !== 2 && S.teachK !== S.year * 10 + sn && near(TEACH_AT, 2.2)) return { key: 'teach' + S.year + sn, need: 6, label: `서당에서 글 가르치기 — 사례 ${teachPay()}냥`, fn: teachDone };
  if (YB1() && S.writeK !== S.year * 10 + sn) { const w = writeWho(); if (w && near(writeAt(w), 2)) return { key: 'write' + S.year + sn, need: 4, label: `${w.name}네 문서 써 주기 +${YB.write}냥`, fn: () => writeDone(w) }; }
  return null; }
const jobKind6 = (k) => (/^zcoal|^mw/.test(k) ? 'dig' : /^zs/.test(k) ? 'plant' : /^(zw|zh)/.test(k) ? 'weed' : /^(zc|zt)/.test(k) ? 'cut' : null);
function tasks6(L, sn) { const rm = (id) => { const i = L.findIndex((t) => t.id === id); if (i >= 0) L.splice(i, 1); };
  if (SLV()) { if (SL1()) { rm('next'); rm('port'); rm('cloth'); }
    for (const t of L) { if (t.id === 'land') { t.can = () => false; t.why = '노비는 땅 문서에 이름을 못 쓴다 — 먼저 노비에서 벗어나야'; t.how = '양반댁 대문 앞 보라 고리 — 노비는 땅을 살 수 없다(속량하면 열린다)'; }
      if (t.id === 'paper') { t.can = () => false; t.why = '노비는 임명장을 살 수 없다'; }
      if (/^nb/.test(t.id)) { t.t = t.t.replace('논을 살까, ', ''); t.how = `초록 고리: 쌀 ${HELP}섬 꾸어 주기 · 노비는 이웃 논을 살 수 없다(땅 문서에 이름을 못 쓴다)`; }
      if (t.id === 'tax' && S.taxDue === 0) t.t = '세금 — 노비는 군포를 안 낸다(대신 해마다 주인에게 바치는 몫)'; }
    if (S.mwork) L.unshift({ id: 'mw', req: true, t: `주인집 일 먼저 — ${MW_T[sn]}${S.mwork.need > MW.need ? ' (두 배)' : ''}`, how: '양반댁 대문 곁 주황 고리에 가만히 서기 · 이 일을 마쳐야 우리 논일을 할 수 있다 · 늦으면 마님이 부르고, 더 늦으면 식구가 대신 가서 쌀 한 섬 몫을 깎인다', done: () => !!(S.mwork && S.mwork.done), at: () => MW_AT, tag: '🏠 주인집 일' }); }
  if (YB1()) { if (sn !== 2) L.push({ id: 'teach', req: true, t: `서당에서 아이들 글 가르치기 (사례 ${teachPay()}냥)`, how: '마을 서당 앞 노란 고리에 가만히 서기 · 📖 글을 아는 식구가 많을수록 사례가 는다 · 양반이 떳떳하게 할 수 있는 벌이', done: () => S.teachK === S.year * 10 + S.season, at: () => TEACH_AT, tag: '📖 글 가르치기' });
    const w = writeWho(); if (w) L.push({ id: 'write', t: `${w.name}네 문서 써 주기 (+${YB.write}냥${S.writeY !== S.year ? ' · 🤝 +1' : ''})`, how: '글을 모르는 이웃의 땅 문서 · 편지를 대신 써 준다(보라 고리)', done: () => S.writeK === S.year * 10 + S.season, at: () => writeAt(w), tag: '✍ 문서 써 주기' });
    for (const t of L) { if (t.id === 'lab') t.t += ' · 양반 눈총 🤝 −1'; if (t.id === 'sell' || t.id === 'more' || t.id === 'wsell') t.how += ' · <b>양반이 장에 나가 팔면 눈총 🤝 −1(한 철에 한 번)</b>'; if (t.id === 'cloth') t.t += ' · 눈총 🤝 −1'; } } }
function hud6() { const el = $('hLand'); if (S.san) { el.textContent = `⛰ 산골 뙈기밭 ${S.san.p.filter((p) => p.clear).length}/4 · 약초 ${S.san.herb} · 숯 ${S.san.coal}`; return; }
  if (SLV()) el.textContent += ` · 🔗 노비(속량 ${S.coin}/${SOK[S.gen]}냥)`; else if (S.freed && S.gen <= 2) el.textContent += ' · 🕊 벗어남'; else if (YB1() && S.office) el.textContent += ' · 고을 일'; }
function ledger6(rows) { const y = S.y6 || {};
  if (S.san) rows.push(`⛰ 산골 — 뙈기밭 ${S.san.p.filter((p) => p.clear).length}/4 · 감자 · 조 <b>${S.san.cropY}</b>섬 · 약초 · 숯 · 곡식 판 돈 ${S.san.soldY}냥 · 세금 고지서 없음`);
  else if (SLV()) rows.push(`🔗 주인집 일 — 제때 ${y.mw || 0}철 · 식구가 대신 간 철 ${y.late || 0}${S.heavy === S.year ? ' · 두 배로 무거운 해' : ''} · 주인에게 바친 몫 쌀 ${DUES.rice}섬 · ${DUES.coin}냥 · 속량까지 엽전 ${S.coin}/${SOK[S.gen]}냥`);
  else if (S.freed && S.freedY === S.year && S.freedGen === S.gen) rows.push(`🕊 노비 문서를 돌려받았다(${S.freed === 'buy' ? '속량' : '밤길'}) — 주인집 일 · 바치는 몫이 없다`);
  if (YB1()) rows.push(`📖 글 가르치기 ${y.teach || 0}철 · 문서 써 주기 ${y.write || 0}번 · 눈총 ${y.nun || 0}번 · 체면 ${y.face || 0}냥 · 제사 쌀 ${YB.jesaRice}섬 · ${YB.jesaCoin}냥${S.office ? ` · 고을 일 사례 ${YB.office}냥` : ''}`); }
const me6 = () => (S.san ? '나 — 산골 살림 · 비탈 덤불 베기 · 뙈기밭 · 숯과 약초에 직접 붙는다 · 식구는 화전 일 · 베 짜기 · 집 지키기' : SL1() ? `나 — 노비 · 철마다 <b>주인집 일</b>을 먼저 하고 남는 시간에 우리 몫 논 · 속량까지 엽전 ${S.coin}/${SOK[1]}냥` : YB1() ? '나 — 가난한 양반 · 📖 글을 알아 <b>서당에서 글을 가르친다</b> · 아이들도 서당에 보내면 사례가 는다' : null);
/* 식구 카드보다 먼저 여는 것: 노비 문서(겨울) · 가난한 양반(겨울 · 다섯째 해 봄 과거 날) · 3대 산골의 넷째 해 밤 모임 · 다섯째 해 1862년 */
function preFam6() { const sn = S.season, k6 = (k) => { S.g6k = S.g6k || {}; if (S.g6k[k]) return false; S.g6k[k] = 1; return true; };
  if (S.san) { if (G3() && S.year === 4 && sn === 1 && !S.d4) { sanH4(); return true; } if (G3() && S.year === 5 && sn === 0 && !S.d5) { sanH5(); return true; } if (sn === 1 && k6('mine' + S.gen + S.year)) { mineCard(); return true; } return false; }
  if (SLV() && sn === 3 && k6('free' + S.gen + S.year)) { openFree(); return true; }
  if (YB1() && sn === 3 && S.year < YEARS && k6('yb' + S.year)) { openYb(); return true; }
  if (YB1() && sn === 0 && S.year === YEARS && S.exam && k6('exam')) { examCard(); return true; }
  return false; }
function openFree() { S.mode = 'choice'; S.choiceKind = 'free'; const p = SOK[S.gen] || 60, g1 = S.gen === 1;
  choiceCard($('chc'), { title: `🔗 ${S.gen}대 ${S.year}번째 해 겨울 — 노비 문서`, lead: `주인댁 사랑채에 우리 집 노비 문서가 있다. 엽전 <b>${S.coin}냥</b> · 곳간 ${S.rice}섬${S.heavy === S.year + 1 ? ' · 내년엔 주인집 일이 두 배' : ''}. 노비 신분은 자식에게도 이어진다.`,
    opts: [{ k: 'buy', ic: '🕊', t: `속량 — 엽전 ${p}냥을 내고 문서를 돌려받는다`, gain: '노비에서 벗어난다 — 주인집 일 · 바치는 몫이 없어지고, 고을 밖에도 가고 땅 문서에 이름을 쓸 수 있다', lose: `엽전 ${p}냥`, off: S.coin < p ? `엽전 ${S.coin}/${p}냥 — 더 모아야` : '' },
      { k: 'run', ic: '🌙', t: '밤길로 달아난다 — 고개 너머 산골로', gain: '산골에서 제 이름으로 산다 — 비탈을 일구어 감자 · 조를 심는다', lose: '빌려 짓던 논 · 곳간의 반을 두고 간다', risk: '들길로 고개까지 — 주인댁 사람들의 등불 둘을 피해야 한다 · 들키면 돌아와 이듬해 주인집 일이 두 배(다치는 사람은 없다)', off: !g1 ? '2대는 장과 포구에서 엽전을 모아 속량하는 길로' : S.year >= YEARS ? '다섯째 해 겨울 — 이제 집을 물려줄 때다' : '' },
      { k: 'stay', def: true, ic: '🏠', t: '그대로 — 주인집 일을 하며 엽전을 모은다', gain: '탈이 없다 · 내년에도 우리 몫 농사', lose: '노비 신분은 자식에게도 이어진다' }],
    hist: H6.nobi, made: MADE6.nobi,
    onPick: (k) => { if (k === 'buy') { S.coin -= p; S.freed = 'buy'; S.freedY = S.year; S.freedGen = S.gen; S.mwork = null; S.log.push(`엽전 ${p}냥을 내고 노비 문서를 돌려받았다 — 노비에서 벗어났다(속량)`); freeCard('buy'); return; }
      if (k === 'run') { S.runTry = (S.runTry || 0) + 1; R(); /* 채우기 3: 예전 주사위(열에 여섯) 자리 — 난수 차례를 그대로 두려고 한 번 굴리고 버린다. 이제는 손 장면(fleeStart)에서 하는 대로 */ fleeStart(); return; }
      S.log.push('노비 문서는 그대로 — 주인집 일을 하며 엽전을 모으기로 했다'); S.mode = 'play'; refreshTasks(); hud(); say('그대로 — 겨울 주인집 일부터 하고, 엽전을 모으자', null, 3); } }); }
function freeCard(kind) { S.mode = 'choice'; S.choiceKind = 'free2';
  const C = { buy: { title: '🕊 노비 문서를 돌려받았다', lines: [['주인댁 마님', '「문서를 돌려주마. 이제 너희는 너희 이름으로 살아라.」'], ['나', '이제 우리 집은 노비가 아니다 — 고을 밖에도 가고, 땅 문서에도 이름을 쓸 수 있다!']], btn: '겨울 일로 — 제 이름으로' },
    run: { title: '🌙 밤길 — 고개 너머 산골로', lines: [['나', '「달도 없는 밤, 식구 손을 잡고 고갯길을 넘었다.」'], ['산골 화전민', '「여기는 세금 고지서도 안 와요. 같이 비탈을 일굽시다.」']], btn: '산골로 — 새 삶' },
    caught: { title: '⛰ 고갯마루에서 붙잡혔다', lines: [['주인댁 사람', '「거기 서라! 어딜 가느냐.」'], ['나', '「…」 — 붙잡혀 돌아왔다. 다친 사람은 없지만, 내년엔 주인집 일이 두 배다.']], btn: '겨울 일로' } }[kind];
  talkCard($('chc'), { title: C.title, lines: C.lines, foot: kind === 'run' ? SAN_LINE : H6.nobi, made: kind === 'run' ? MADE6.san : MADE6.nobi, btn: C.btn, onOk: () => { if (kind === 'run') { enterSan('run'); say(SAN_SAY[3], null, 4.6); } S.mode = 'play'; refreshTasks(); hud(); } }); }
function openYb() { S.mode = 'choice'; S.choiceKind = 'yb'; const o = owned().filter((p) => p.kind === 'paddy').length, sam = (S.fam || []).find((m) => m.id === 'sam'), sn = sam ? sam.name : '큰아들';
  choiceCard($('chc'), { title: `📜 가난한 양반 ${S.year}번째 해 겨울 — 체면과 살림`, lead: `엽전 <b>${S.coin}냥</b> · 곳간 ${S.rice}섬 · 우리 논 ${o}배미 · 🤝 인심 ${S.favor} · 📖 글 ${letters()}${S.debt ? ` · 빚 ${S.debt}냥` : ''}. 양반은 군포를 안 내지만, 장사나 품팔이를 하면 눈총을 받는다.`,
    opts: [{ k: 'exam', ic: '📚', t: `과거 공부 — ${sn}에게 책을 사 준다`, gain: `${sn} 서당 📖 +2 · 과거에 붙으면 집안이 일어선다`, lose: `엽전 ${YB.book}냥`, risk: '지방 양반은 과거에 붙기조차 어려웠다', off: S.coin < YB.book ? `엽전 ${YB.book}냥은 있어야(지금 ${S.coin}냥)` : '' },
      { k: 'office', ic: '🏛', t: '고을 일(향청)을 맡는다', gain: `해마다 가을 사례 +${YB.office}냥 · 이름표 「고을 일 보는 양반」`, lose: '관아 아전들과 어울려야 한다 — 이웃 눈길이 식는다(🤝 −1)', off: S.office ? '이미 맡고 있다' : S.favor < 2 ? `🤝 인심 2는 있어야 고을 사람들이 맡긴다(지금 ${S.favor})` : '' },
      { k: 'sell', ic: '🚩', t: `논을 판다 (+${YB.land}냥)`, gain: `엽전 +${YB.land}냥 — 빚을 갚을 수 있다`, lose: `우리 논이 하나 준다(그 논은 반씩 내고 빌려 짓는다)${o === 1 ? ' · 마지막 논 — «이름만 양반»' : ''}`, off: o < 1 ? '팔 논이 없다' : '' },
      { k: 'stay', def: true, ic: '🏠', t: '그대로 — 체면을 지키며 버틴다', gain: '탈이 없다', lose: '살림은 그대로' }],
    hist: `${H6.yb} · ${H6.paper}`, made: MADE6.yb.replace(/^꾸민 것 — /, ''),
    onPick: (k) => { if (k === 'exam') { S.coin -= YB.book; S.exam = (S.exam || 0) + 1; if (sam) sam.edu = (sam.edu || 0) + 2; S.log.push(`${sn}에게 책을 사 주고 과거 공부를 시켰다 📖`); }
      if (k === 'office') { S.office = S.year; S.favor = Math.max(0, S.favor - 1); S.log.push('고을 일(향청)을 맡았다 — 해마다 가을에 사례를 받는다'); }
      if (k === 'sell') { const p = owned().find((q) => q.kind === 'paddy'); if (p) { p.owner = 'lord'; p.farmer = 'me'; p.rent = 'half'; p.keep = true; drawPlot(p); } S.coin += YB.land; S.landSold = (S.landSold || 0) + 1; S.log.push(owned().some((q) => q.kind === 'paddy') ? `우리 논 한 배미를 팔았다(+${YB.land}냥) — 이제 그 논은 반씩 내고 빌려 짓는다` : `마지막 우리 논까지 팔았다(+${YB.land}냥) — 고을 사람들이 「이름만 양반」이라 수군댄다`); }
      if (k === 'stay') S.log.push('그대로 — 체면을 지키며 겨울을 넘기기로 했다');
      S.mode = 'play'; refreshTasks(); hud(); say({ exam: '과거 공부 — 아이가 밤늦게까지 책을 읽는다 📖', office: '고을 일을 맡았다 — 가을마다 사례가 들어온다', sell: '논을 팔았다 — 엽전이 생겼지만 땅이 줄었다', stay: '그대로 — 체면을 지키며 겨울을 넘긴다' }[k], null, 3.4); } }); }
function examCard() { S.mode = 'choice'; S.choiceKind = 'exam'; const sam = (S.fam || []).find((m) => m.id === 'sam'), nm = sam ? sam.name : '큰아들';
  talkCard($('chc'), { title: '📚 다섯째 해 봄 — 과거 날', lines: [[nm, '「한양에 다녀왔습니다. 글은 다 썼는데… 이름이 붙지 않았습니다.」'], ['나', '「지방 양반이 과거에 붙기란 하늘의 별 따기라더니…」'], ['서당 아이들', '「그래도 훈장님 댁 형님은 글을 참 잘 써요!」']], foot: H6.yb, made: '꾸민 것 — 과거 날 이야기 · 말',
    btn: '봄 일로 — 글 아는 집안이라는 이름은 남는다(🤝 +1)', onOk: () => { S.examDone = 1; S.favor++; S.log.push(`${nm}${jo2(nm, '이', '가')} 과거를 보았지만 붙지 못했다 — 지방 양반은 과거에 붙기조차 어려웠다`); S.mode = 'play'; refreshTasks(); hud(); } }); }
/* ── 산골로: 떠나는 길(카드) · 들어가기 · 철마다 할 일 ── */
function sanArrive(from) { S.mode = 'g3card'; document.body.classList.remove('night3'); const yr = from === 'night3' ? 4 : S.year + 1;
  overlay(`<h1 style="font-size:32px">⛰ 산골로 — 떠난 집의 새 삶</h1><p>${from === 'debt' ? '빚 문서를 피해 식구와 함께 밤길로 고개를 넘었다.' : '군포 고지서를 두고 식구와 함께 밤길로 고개를 넘었다.'} 사흘 뒤 <b>고개 너머 북쪽 산골</b>에 닿았다.</p>
    <p class="g2nb">· 비탈엔 덤불이 우거졌다 — 낫으로 덤불을 베고 돌을 골라 뙈기밭(화전)을 일군다.<br>· 감자와 조는 비탈에서도 자란다 · 숲 가장자리엔 약초, 겨울엔 숯을 구워 산길 장수에게 판다.<br>· 세금 고지서도 아전도 여기까지는 오지 않는다. 대신 땅이 척박해 두 해 지으면 새 뙈기를 일군다.${from === 'debt' && S.debt ? `<br>· 고을엔 빚 문서 ${S.debt}냥이 남았다.` : ''}</p>
    <div class="fact">📜 ${SAN_LINE}<br><small style="opacity:.75">${MADE6.san}</small></div>`, `${yr}번째 해 봄 — 산골에서`, () => { enterSan(from); S.year = yr; S.mode = 'play'; S.said = {}; startSeason(0); }); }
/* ───── 산골 광산(채우기 2 · A-6 「광산 일꾼」): 비탈 위 굴 입구(어두운 문 · 나무 틀 · 레일 · 광차 · 광주리 · 등잔)와 선광 자리 — 우리가 만든 단순한 모양, 산골에서만 보인다.
   굴 안으로는 들어가지 않는다(입구까지만) · 사고 · 무너짐 없음 · 교과서 밖 이야기 ───── */
const MINEV = { lamp: null, basket: null, miner: null };
{ const g = new THREE.Group(); SANG.add(g); const [dx, dz] = MINE_DOOR, dy = gy0(dx, dz), wood = 0x7a5634, oreC = [0x5f8a78, 0xa8acb4, 0x6e6458];
  const ico = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, r > 2 ? 1 : 0), M(c)); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const ore = (x, y, z, n, s = 0.16) => { for (let k = 0; k < n; k++) ico(s * (0.8 + (k % 3) * 0.2), oreC[k % 3], x + Math.sin(k * 2.3) * s * 1.6, y + (k % 2) * s * 0.8, z + Math.cos(k * 1.7) * s * 1.6); };
  ico(4.6, 0x7a6e5c, dx - 3.3, dy - 0.7, dz, 1, 0.74, 1.35);   /* 굴이 뚫린 바위 비탈 */
  for (const [x, z, r] of [[dx - 1.1, dz + 3.4, 1.1], [dx - 1.3, dz - 3.3, 0.9], [dx + 0.7, dz - 2.7, 0.45], [dx + 1.6, dz + 3.6, 0.4]]) ico(r, 0x8a7c68, x, gy0(x, z) + r * 0.3, z);
  const hole = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.3, 1.9), new THREE.MeshBasicMaterial({ color: 0x0b0806 })); hole.position.set(dx - 0.1, dy + 1.15, dz); g.add(hole);   /* 어두운 굴 입구 */
  for (const sd of [-1, 1]) g.add(at(box(0.32, 2.8, 0.32, wood), dx + 0.32, dy + 1.4, dz + sd * 1.12)); g.add(at(box(0.44, 0.36, 2.95, wood), dx + 0.32, dy + 2.88, dz)); g.add(at(box(0.08, 0.46, 1.5, 0x5a3e24), dx + 0.58, dy + 3.3, dz));   /* 나무 틀 · 이름 판 */
  { const run = (x, z) => gy0(x, z) + 0.06; for (const sd of [-0.42, 0.42]) for (let k = 0; k < 5; k++) { const x = dx + 0.6 + k * 0.95, r = at(box(0.98, 0.07, 0.1, 0x4e4034), x, run(x, dz + sd), dz + sd); g.add(r); }
    for (let k = 0; k < 6; k++) { const x = dx + 0.5 + k * 0.8; g.add(at(box(0.22, 0.06, 1.2, 0x6e5238), x, run(x, dz) - 0.03, dz)); } }   /* 레일 · 침목 */
  { const cx = dx + 2.6, cz = dz, cy = gy0(cx, cz); g.add(at(box(1.5, 0.66, 1.0, 0x6a5a48), cx, cy + 0.72, cz)); for (const [ox, oz] of [[-0.5, -0.52], [0.5, -0.52], [-0.5, 0.52], [0.5, 0.52]]) { const w = cyl(0.24, 0.24, 0.1, 0x3a3028, 10); w.rotation.x = Math.PI / 2; w.position.set(cx + ox, cy + 0.26, cz + oz); g.add(w); } ore(cx, cy + 1.1, cz, 7, 0.17); }   /* 광차 */
  for (const [x, z] of [[dx + 1.6, dz - 2.0], [dx + 2.5, dz - 2.5], [dx + 1.3, dz + 2.2]]) { const y = gy0(x, z); g.add(at(cyl(0.42, 0.32, 0.55, 0xc8a060, 10), x, y + 0.28, z)); ore(x, y + 0.6, z, 4, 0.13); }   /* 광주리 */
  g.add(at(box(0.12, 1.7, 0.12, wood), dx + 1.0, dy + 0.85, dz - 1.55)); g.add(at(box(0.3, 0.36, 0.3, 0x3a2a1a), dx + 1.0, dy + 1.85, dz - 1.55)); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd070 })), dx + 1.0, dy + 1.85, dz - 1.38));   /* 입구 등잔 */
  { const [sx, sz] = MINE_SORT, sy = gy0(sx, sz); g.add(at(box(2.8, 0.32, 1.8, 0x8a8478), sx, sy + 0.16, sz)); ore(sx - 0.6, sy + 0.42, sz, 9, 0.18); ore(sx + 0.7, sy + 0.42, sz + 0.2, 6, 0.15); g.add(at(box(2.3, 0.36, 0.62, wood), sx, sy + 0.2, sz + 1.5)); g.add(at(box(2.1, 0.06, 0.48, 0x6aa0c0), sx, sy + 0.37, sz + 1.5)); g.add(at(cyl(0.42, 0.32, 0.5, 0xc8a060, 10), sx + 1.9, sy + 0.25, sz - 0.6));   /* 선광 자리: 돌 판 · 광석 더미 · 씻는 물통 */
    const w = mkP({ shirt: 0x8a7a62, hat: 'scarf' }); w.position.set(sx - 1.9, gy0(sx - 1.9, sz + 0.3), sz + 0.3); w.rotation.y = Math.PI / 2; g.add(w); MINEV.miner = { m: w, x: sx - 1.9, z: sz + 0.3, cool: 0 }; }
  { const L = new THREE.Group(); L.add(at(box(0.22, 0.26, 0.22, 0x3a2a1a), 0, 0, 0)); L.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd070 })), 0, 0, 0.12)); L.visible = false; scene.add(L); MINEV.lamp = L; }   /* 내가 드는 등잔 */
  { const B = new THREE.Group(), bk = cyl(0.36, 0.28, 0.48, 0xc8a060, 10); B.add(bk); for (let k = 0; k < 4; k++) { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 0), M(oreC[k % 3])); o.position.set(Math.sin(k * 2.3) * 0.14, 0.26, Math.cos(k * 1.7) * 0.14); B.add(o); } B.visible = false; scene.add(B); MINEV.basket = B; }   /* 등에 진 광석 광주리 */
  COL.push([dx - 3.3, dz, 3.4]); pad('zmine', ...MINE_DOOR_P, 0xff9a4a); pad('zsort', ...MINE_SORT_P, 0xff9a4a); }
const mineY = () => !!(S.san && S.san.mine && S.san.mine.y === S.year && S.season === 1);   /* 올여름 광산 일꾼으로 나섰나 */
function mineCard() { S.mode = 'choice'; S.choiceKind = 'mine'; const Z = S.san, all = MINE.trips * MINE.pay;
  choiceCard($('chc'), { title: `⛏ 산골 ${S.year}번째 해 여름 — 비탈 위 광산에서 일꾼을 구한다`, lead: `비탈 위 굴(은 · 구리를 캐는 광산) 앞에서 광석 광주리를 날라 줄 일꾼을 구한다. 엽전 <b>${S.coin}냥</b> · 뙈기밭 ${Z.p.filter((p) => p.sow).length}곳에 감자 · 조가 자란다.`,
    opts: [{ k: 'mine', ic: '⛏', t: '광산 일꾼 — 품삯은 좋지만 하루가 길다', gain: `광주리 하나 나를 때마다 엽전 ${MINE.pay}냥 — ${MINE.trips}번이면 ${all}냥`, lose: `이번 여름엔 뙈기밭을 못 돌본다 — 가을에 감자 · 조가 ${MINE.cropCut}섬 덜 난다`, risk: '여름이 끝나기 전에 다 날라야 품삯을 다 받는다', note: '굴은 입구까지만 — 등잔을 들고 광석을 담아 선광 자리로 나른다' },
      { k: 'farm', def: true, ic: '🥔', t: '뙈기밭을 돌본다', gain: '가을에 거둘 것 그대로 · 김매기 · 약초 캐기', lose: '엽전은 약초 · 숯으로만 번다' }],
    hist: MINE_LINE, made: '광산 · 품삯 · 값 · 일꾼 — <small>교과서 밖 이야기</small>',
    onPick: (k) => { if (k === 'mine') { Z.mine = { y: S.year, n: 0, ore: 0, paid: 0 }; Z.mineCut = MINE.cropCut; Z.mineN = (Z.mineN || 0) + 1; S.log.push('여름 한 철 광산 일꾼이 되었다 — 품삯은 좋지만 하루가 길다'); say('비탈 위 굴 입구로 — 등잔을 들고 광석을 담아 선광 자리로 나르자', null, 4); }
      else S.log.push('광산 일 대신 뙈기밭을 돌보기로 했다');
      S.mode = 'play'; refreshTasks(); hud(); } }); }
function minePay() { const N = S.san.mine; S.mode = 'choice'; S.choiceKind = 'minepay'; S.log.push(`광산에서 광석 광주리를 ${N.n}번 날라 품삯 ${N.paid}냥을 받았다 — 대신 가을 감자 · 조가 ${MINE.cropCut}섬 덜 난다`);
  talkCard($('chc'), { title: '⛏ 광산 품삯', lines: [['광산 우두머리', `「광주리 ${N.n}번 — 품삯 ${N.paid}냥이오. 하루가 길었지요? 수고했소.」`], ['나', `엽전 +${N.paid}냥 (지금 ${S.coin}냥). 대신 이번 여름 뙈기밭은 식구가 돌봤다 — 가을에 감자 · 조가 ${MINE.cropCut}섬 덜 난다.`]], foot: MINE_LINE, made: '<small>교과서 밖 이야기</small> — 광산 · 우두머리 · 품삯 · 값', btn: '여름 일로 — 뙈기밭 · 약초', onOk: () => { S.mode = 'play'; refreshTasks(); hud(); } }); }
function enterSan(from) { S.san = { from, y0: S.year, p: SAN_P.map(() => ({ clear: 0, sow: null, weed: 0, cut: 0, old: 0 })), herbY: 0, herb: 0, coal: 0, coalY: 0, cropY: 0, cropAll: 0, soldY: 0, soldAll: 0 }; S.fledPlace = '산골';
  if (from !== 'run') S.fled = true;
  for (const p of plots) { if (p.farmer === 'me') { p.farmer = null; p.rent = null; p.keep = false; } if (p.owner === 'me') p.owner = 'lord'; drawPlot(p); }
  S.debtLeft = S.debt; S.debt = 0; S.ox = false; if (oxM) oxM.visible = false; if (cartM) cartM.visible = false; S.carry = null; S.taxDue = 0; S.taxPaid = true; S.duty = null; S.aj = null; ajeon.visible = false; S.hwan = 0; S.knocks = null; S.servant = null; servant.visible = false; S.night = null; S.mwork = null;
  S.rice = Math.ceil(S.rice / 2); const h = homeSpot(); S.px = h[0]; S.pz = h[1]; famPlace(); SANV.dirty = true; hud(); }
function sanTasks() { const sn = S.season, Z = S.san, P = Z.p, L = [], pat = (f) => { const i = P.findIndex(f); return i < 0 ? null : [SAN_P[i][0], SAN_P[i][1]]; }, sw = P.filter((p) => p.sow).length;
  if (sn === 0) { L.push({ id: 'zclear', req: true, t: '비탈 덤불 베기 — 뙈기밭 일구기', n: [P.filter((p) => p.clear).length, 4], how: '산비탈 덤불 칸(흰 테두리) <b>안에</b> 가만히 서기 · 낫으로 덤불을 베고 돌을 골라낸다(불은 쓰지 않는다)', done: () => P.every((p) => p.clear), at: () => pat((p) => !p.clear), tag: '⛰ 덤불 베기' });
    L.push({ id: 'zsow', req: true, t: '감자 · 조 심기 — 비탈 뙈기밭', n: [sw, 4], how: '일군 뙈기밭 안에 가만히 서기 · 감자는 비탈에서도 잘 자라고, 조는 가뭄에 강하다', why: '먼저 덤불을 베어야', can: () => P.some((p) => p.clear && !p.sow), done: () => P.every((p) => p.sow), at: () => pat((p) => p.clear && !p.sow), tag: '🌱 심기' }); }
  if (mineY()) { const N = Z.mine; L.push({ id: 'zmine', req: true, t: '광산 일꾼 — 광석 광주리 나르기', n: [N.n, MINE.trips], how: N.ore ? '광주리를 지고 아래 선광 자리(주황 고리)로 — 내려놓으면 바로 품삯' : `비탈 위 굴 입구(주황 고리)에 가만히 서기 · 등잔을 들고 들어가 광석을 광주리에 담는다 · 한 번에 ${MINE.pay}냥`, done: () => N.n >= MINE.trips, at: () => (N.n >= MINE.trips ? null : N.ore ? MINE_SORT_P : MINE_DOOR_P), tag: () => (N.ore ? '🧺 선광 자리 — 내려놓기' : '⛏ 굴 입구 — 광석 담기') }); }   /* 채우기 2: 광산 일꾼(여름 한 철) */
  if (sn === 1) L.push({ id: 'zweed', req: !mineY(), t: '뙈기밭 김매기', n: [P.filter((p) => p.sow && p.weed).length, sw], how: '풀이 오른 뙈기밭 안에 가만히 서기 · 김을 매면 가을에 한 섬 더', done: () => P.every((p) => !p.sow || p.weed), at: () => pat((p) => p.sow && !p.weed), tag: '🌿 김매기' });
  if (sn === 2) L.push({ id: 'zcut', req: true, t: '감자 캐고 조 베기', n: [P.filter((p) => p.cut).length, sw], how: '익은 뙈기밭 안에 가만히 서기 · 거둔 것은 곳간으로(감자 · 조도 끼니가 된다)', done: () => P.every((p) => !p.sow || p.cut), at: () => pat((p) => p.sow && !p.cut), tag: '🥔 거두기' });
  if (sn === 1 || sn === 2) L.push({ id: 'zherb', t: `숲 가장자리에서 약초 캐기 (한 줌 ${SANP.herb}냥)`, n: [Z.herbY, SANP.herbN], how: '숲 가장자리 초록 고리에 가만히 서기 · 캔 약초는 산길 장수에게 판다', done: () => Z.herbY >= SANP.herbN, at: () => (Z.herbY < SANP.herbN ? SAN_HERB[Z.herbY] : null), tag: '🌿 약초' });
  if (sn === 3) L.push({ id: 'zcoal', req: true, t: `숯 굽기 — 숯가마(한 번에 ${SANP.coalN}짐)`, n: [Math.min(Z.coalY, 1), 1], how: '숯가마 앞 주황 고리에 가만히 서기 · 나무를 쌓고 흙을 덮어 천천히 굽는다', done: () => Z.coalY > 0, at: () => SAN_KILN_P, tag: '🔥 숯 굽기' });
  const goods = () => Z.herb > 0 || Z.coal > 0 || (S.season >= 2 && S.rice > FOOD);
  if (goods() || (sn === 3 && Z.coalY)) L.push({ id: 'zsell', req: sn === 3, t: `산길 장수에게 팔기 — 약초 ${Z.herb}줌 · 숯 ${Z.coal}짐${sn >= 2 && S.rice > FOOD ? ` · 남는 곡식 ${S.rice - FOOD}섬` : ''}`, how: `산길 장수(보라 고리) — 약초 ${SANP.herb}냥 · 숯 ${SANP.coal}냥 · 남는 감자 · 조 한 섬 4냥(먹을 ${FOOD}섬은 남긴다)`, done: () => !goods(), at: () => SAN_TRADE_P, tag: '🪙 산길 장수' });
  return L; }
function sanJob(sn, D) { const Z = S.san, i = SAN_P.findIndex((q) => Math.abs(S.px - q[0]) < SAN_PW / 2 && Math.abs(S.pz - q[1]) < SAN_PD / 2);
  if (mineY() && Z.mine.n < MINE.trips) { const N = Z.mine;   /* 광산: 굴 입구에서 담고 → 선광 자리에 내려놓기 */
    if (!N.ore && near(MINE_DOOR_P, 2.2)) return { key: 'zmine' + N.n, need: MINE.fill * D, label: '등잔을 들고 굴에 들어가 광석 담기', fn: () => { N.ore = 1; SFX.pick(); ring(MINE_DOOR[0] + 1.6, MINE_DOOR[1], 4, 0xffc860); say(`광석을 광주리에 담았다 (${N.n + 1}/${MINE.trips}) — 아래 선광 자리로 지고 가자`, null, 2.6); refreshTasks(); hud(); } };
    if (N.ore && near(MINE_SORT_P, 2.2)) return { key: 'zsort' + N.n, need: MINE.drop * D, label: '광석 내려놓기 — 선광 자리', fn: () => { N.ore = 0; N.n++; N.paid += MINE.pay; S.coin += MINE.pay; SFX.coin(); ring(MINE_SORT[0], MINE_SORT[1], 4, 0xffcf4d); say(`광주리 ${N.n}/${MINE.trips} — 품삯 ${MINE.pay}냥`, null, 2.4); refreshTasks(); hud(); if (N.n >= MINE.trips) minePay(); } }; }
  if (i >= 0) { const p = Z.p[i], gj = SAN_P[i][2] === 'gamja';
    if (sn === 0 && !p.clear) return { key: 'zc' + i, need: 3.2 * D, label: '덤불 베기 — 낫으로 베고 돌 골라내기', fn: () => sanDo(i, 'clear') };
    if (sn === 0 && !p.sow) return { key: 'zs' + i, need: 2.2 * D, label: gj ? '감자 심기' : '조 심기', fn: () => sanDo(i, 'sow') };
    if (sn === 1 && p.sow && !p.weed) return { key: 'zw' + i, need: 2 * D, label: '김매기', fn: () => sanDo(i, 'weed') };
    if (sn === 2 && p.sow && !p.cut) return { key: 'zt' + i, need: 2.4 * D, label: gj ? '감자 캐기' : '조 베기', fn: () => sanDo(i, 'cut') }; }
  if ((sn === 1 || sn === 2) && Z.herbY < SANP.herbN && near(SAN_HERB[Z.herbY], 2)) return { key: 'zh' + Z.herbY, need: 2.4, label: '약초 캐기', fn: () => { const h = SAN_HERB[Z.herbY]; Z.herbY++; Z.herb++; SFX.pick(); ring(h[0], h[1], 4, 0x7ad65a); SANV.dirty = true; say(`약초 한 줌을 캤다(${Z.herbY}/${SANP.herbN}) — 산길 장수에게 ${SANP.herb}냥`, null, 2.6); hud(); } };
  if (sn === 3 && !Z.coalY && near(SAN_KILN_P, 2.2)) return { key: 'zcoal', need: 6, label: '숯 굽기 — 나무 쌓고 흙 덮기', fn: () => { Z.coalY = 1; Z.coal += SANP.coalN; SFX.good(); ring(SAN_KILN[0], SAN_KILN[1], 5, 0xff9a4a); say(`숯 ${SANP.coalN}짐을 구웠다 — 산길 장수에게 한 짐 ${SANP.coal}냥`, null, 3); hud(); } };
  if (near(SAN_TRADE_P, 2.2) && (Z.herb > 0 || Z.coal > 0 || (sn >= 2 && S.rice > FOOD))) return { key: 'zsell', need: 1.2, label: '산길 장수에게 팔기', fn: sanSell };
  if (near(SAN_DOOR, 1.6) && S.st > 8) return { key: 'door', need: 2.2, label: `움막에 들어가 ${SEASONS[S.season]}을 넘긴다`, fn: () => { S.st = SLEN[S.season]; } };
  return null; }
function sanDo(i, op, who) { const p = S.san.p[i], q = SAN_P[i], nm = q[2] === 'gamja' ? '감자' : '조', w = who ? `${who}${jo2(who, '이', '가')} ` : '';
  if (op === 'clear') { if (p.clear) return; p.clear = 1; SFX.cut(); noise(0.15, 0.2, 400); ring(q[0], q[1], 7, 0xc8a060); say(`${w}비탈 덤불을 베고 돌을 골라냈다 — 뙈기밭 하나(불은 쓰지 않았다)`, null, 3); }
  else if (op === 'sow') { if (p.sow || !p.clear) return; p.sow = q[2]; SFX.plant(); ring(q[0], q[1], 6, 0x7ad65a); say(`${w}${nm}${jo2(nm, '을', '를')} 심었다 — ${q[2] === 'gamja' ? '감자는 비탈에서도 잘 자란다' : '조는 가뭄에 강하다'}`, null, 2.8); }
  else if (op === 'weed') { if (!p.sow || p.weed) return; p.weed = 1; SFX.cut(); ring(q[0], q[1], 5, 0x7ad65a); }
  else if (op === 'cut') { if (!p.sow || p.cut) return; p.cut = 1; const y0 = Math.max(1, (q[2] === 'gamja' ? SANP.gamja : SANP.jo) + (p.weed ? SANP.weed : 0) - (p.old ? SANP.old : 0)), y = S.san.mineCut > 0 ? Math.max(1, y0 - 1) : y0; if (y < y0) S.san.mineCut--;   /* 여름에 광산 일을 했으면 모두 2섬 덜 */ S.rice += y; S.harvY += y; S.san.cropY += y; S.san.cropAll = (S.san.cropAll || 0) + y; SFX.cut(); ring(q[0], q[1], 7, 0xe2b43a); say(`${w}${nm} ${y}섬을 거뒀다${p.old ? ' — 두 해째 땅이라 조금 덜 났다' : ''}${y < y0 ? ' — 여름에 광산 일을 하느라 한 섬 덜 났다' : ''}`, null, 2.8); }
  SANV.dirty = true; hud(); }
function sanSell() { const Z = S.san, b = G3() && S.petOk ? 1 : 0, r = S.season >= 2 ? Math.max(0, S.rice - FOOD) : 0, got = Z.herb * (SANP.herb + b) + Z.coal * (SANP.coal + b) + r * 4; S.coin += got; S.soldY += got; Z.soldY += got; Z.soldAll = (Z.soldAll || 0) + got; S.rice -= r;
  const t = [Z.herb ? `약초 ${Z.herb}줌` : '', Z.coal ? `숯 ${Z.coal}짐` : '', r ? `곡식 ${r}섬` : ''].filter(Boolean).join(' · '); Z.herb = 0; Z.coal = 0; SFX.coin(); ring(SAN_TRADE_P[0], SAN_TRADE_P[1], 4, 0xffcf4d); talk(SANV.trader, '좋은 물건이오! 고개 너머 장에 내다 팔겠소.', 3.4, gy0(SAN_TRADE[0], SAN_TRADE[1]) + 3.3); say(`${t}을 팔았다 — ${got}냥`, null, 3); hud(); }
function sanFam(m, st, i, slow, claimed) { const sn = S.season, P = S.san.p, need = (p) => (sn === 0 ? !p.clear || !p.sow : sn === 1 ? !!p.sow && !p.weed : sn === 2 ? !!p.sow && !p.cut : false);
  const j = st.zp != null && need(P[st.zp]) && !claimed.has('z' + st.zp) ? st.zp : P.findIndex((p, k) => need(p) && !claimed.has('z' + k)); if (j < 0) { st.zp = null; return null; }
  claimed.add('z' + j); st.zp = j; const p = P[j], q = SAN_P[j], op = sn === 0 ? (p.clear ? 'sow' : 'clear') : sn === 1 ? 'weed' : 'cut';
  return { tgt: [q[0] - 2.5 + (i % 3) * 2.5, q[1] + 1.5], act: { need: (op === 'clear' ? 12 : 9) * slow, kind: op === 'sow' ? 'plant' : op === 'weed' ? 'weed' : 'cut', fn: () => { st.acts++; sanDo(j, op, m.name); } } }; }
/* 3대 산골의 넷째 해 · 다섯째 해(1862년) — 포구 이야기 카드 대신, 산골에서 놀며 */
function sanH4() { S.mode = 'choice'; S.choiceKind = 'h4';
  choiceCard($('chc'), { title: '🌙 산골 넷째 해 여름 — 화전민 움막의 밤 모임', lead: '먼 길 온 길손이 산골까지 왔다. 「사람이 곧 하늘이라. 그러므로 사람은 누구나 귀하다…」 — 아랫녘에서 퍼지는 가르침(동학)이란다. 산길 장수는 숯 · 약초 값을 자꾸 깎는다.',
    opts: [{ k: 'petition', ic: '📜', t: '화전민들과 이름을 모아 장수에게 제값을 청한다', gain: '숯 · 약초 값 한 냥씩 더 · 🤝 +1', lose: '장수가 한동안 퉁명스럽다', note: '떠난 집끼리 서로 돕는다' }, { k: 'watch', def: true, ic: '👀', t: '지켜본다', gain: '탈이 없다', lose: '값은 그대로' }, { k: 'bribe', ic: '🪙', t: '장수에게 줄을 댄다', gain: '엽전 +6(물건을 먼저 사 준다)', lose: '엽전 3냥 · 화전민들이 등을 돌린다(🤝 −1)' }],
    hist: H3LINE[3], made: '산골 밤 모임 · 장수 · 값 — <small>교과서 밖 이야기</small> · 동학의 말은 지도서(p217~218)',
    onPick: (k) => { S.d4 = k; S.donghak = 1; S.petOk = k === 'petition'; S.petNames = 0; if (k === 'petition') S.favor = clamp(S.favor + 1, 0, 6); if (k === 'bribe') { S.coin += 3; S.favor = clamp(S.favor - 1, 0, 6); } S.log.push(D4SAN[k]); S.mode = 'play'; refreshTasks(); hud(); say('「사람이 곧 하늘」 — 산골 움막에도 그 말이 퍼진다', null, 3.6); } }); }
function sanH5() { S.mode = 'choice'; S.choiceKind = 'h5';
  choiceCard($('chc'), { title: '🔥 산골 다섯째 해 봄 — 1862년, 고을 쪽 하늘이 붉다', lead: '봄밤, 고개 아래 고을 사람들이 머릿수건을 매고 횃불을 들었다는 소식이 왔다. 관아 곳간의 장부를 태우러 간단다. 산골 우리 집엔 털릴 곳간도 없다.',
    opts: [{ k: 'lead', ic: '🔥', t: '고개를 내려가 앞장선다', gain: '🤝 +2 · 고을 사람들이 떠난 집을 다시 반긴다', lose: '앞장선 사람은 뒤에 잡혀갈 수 있다' }, { k: 'follow', def: true, ic: '🧑‍🤝‍🧑', t: '따라간다', gain: '🤝 +1', lose: '밤에 움막을 비운다' }, { k: 'shut', ic: '🚪', t: '산골에 남는다', gain: '탈이 없다 · 봄 일을 한다', lose: '🤝 −1' }, { k: 'gov', ic: '🏛', t: '관아 편에 선다', gain: `관아가 상으로 ${RISE.gov}냥`, lose: '🤝 −2 — 고을 사람들이 등을 돌린다' }],
    hist: H3LINE[4], made: '1862년 농민 봉기 · 산골에서 본 모습 · 값 — <small>교과서 밖 이야기</small>',
    onPick: (k) => { S.d5 = k; S.favor = clamp(S.favor + { lead: 2, follow: 1, shut: -1, gov: -2 }[k], 0, 6); if (k === 'gov') S.coin += RISE.gov; S.promise = 1; S.raid = null;
      S.log.push(D3_NAME.h5[k], k === 'lead' || k === 'follow' ? '관아 곳간 장부가 타는 것을 보았다 — 다친 사람은 없었다' : '고개 너머 고을 쪽 하늘이 붉었다', '새 관리가 잘못 걷던 세금을 바로잡겠다고 약속했다');
      talkCard($('chc'), { title: '1862년 봄밤 — 고개 아래 고을', lines: [['나', k === 'lead' ? '「횃불을 높이 들고 맨 앞에서 걸었다.」' : k === 'follow' ? '「횃불 무리 뒤를 따라 걸었다.」' : k === 'shut' ? '「움막 문을 닫고 식구와 함께 있었다.」' : '「관아 곳간 앞에 섰다. 사람들이 우리를 차갑게 쳐다보았다.」'], ['고을 사람', '「억지 빚이 적힌 장부가 탔다오. 포졸들은 물러섰고, 다친 사람은 없었소.」'], ['새 관리', '「잘못 걷던 세금을 바로잡겠노라.」']], foot: H3LINE[4], made: '<small>교과서 밖 이야기</small> — 1862년 그 밤의 모습 · 말', btn: '산골의 봄 일로', onOk: () => { S.mode = 'play'; refreshTasks(); hud(); } }); } }); }
/* ── 고리 · 꼬리표 ── */
function pads6(play, sn) { const key = S.year * 10 + sn, on = !!S.san;
  if (SANG.visible !== on) SANG.visible = on; if (on && SANV.dirty) sanDraw();
  pads.mw.m.visible = play && SLV() && !on && !!S.mwork && !S.mwork.done;
  pads.teach.m.visible = play && YB1() && sn !== 2 && S.teachK !== key;
  { const w = YB1() ? writeWho() : null, pw = pads.write; pw.m.visible = play && !!w && S.writeK !== key; if (w) { const a = writeAt(w); pw.x = a[0]; pw.z = a[1]; pw.m.position.set(a[0], 0.09, a[1]); } }
  const zz = (k, vis, xz) => { const pd = pads[k]; pd.m.visible = vis; if (vis) { if (xz) { pd.x = xz[0]; pd.z = xz[1]; } pd.m.position.set(pd.x, gy0(pd.x, pd.z) + 0.14, pd.z); } };
  zz('zdoor', play && on); zz('zmine', play && on && mineY() && S.san.mine.n < MINE.trips && !S.san.mine.ore); zz('zsort', play && on && mineY() && !!S.san.mine.ore);
  { const mon = on && mineY() && S.san.mine.n < MINE.trips, PM = GL() && S.meGirl ? pMeshF : pMesh, fx = Math.cos(S.pdir), fz = Math.sin(S.pdir), y = gy0(S.px, S.pz);   /* 광산 일꾼: 등잔을 들고 · 광석 광주리를 등에 */
    MINEV.lamp.visible = mon; if (mon) { MINEV.lamp.position.set(S.px + fx * 0.5 + fz * 0.42, y + 1.12, S.pz + fz * 0.5 - fx * 0.42); MINEV.lamp.rotation.y = PM.rotation.y; }
    MINEV.basket.visible = mon && !!S.san.mine.ore; if (MINEV.basket.visible) { MINEV.basket.position.set(S.px - fx * 0.5, y + 1.3, S.pz - fz * 0.5); MINEV.basket.rotation.y = PM.rotation.y; }
    if (on && MINEV.miner) workPose(MINEV.miner.m, 'cut', S.t + 2, 0.016); } zz('zkiln', play && on && sn === 3 && !S.san.coalY); zz('ztrade', play && on && (S.san.herb > 0 || S.san.coal > 0 || (sn >= 2 && S.rice > FOOD)));
  { const hi = on ? S.san.herbY : 9; zz('zherb', play && on && (sn === 1 || sn === 2) && hi < SANP.herbN, hi < SANP.herbN ? SAN_HERB[hi] : null); }
  if (on) { const t = S.t; SANV.smoke.forEach((s, k) => { const f = (t * 0.25 + k / SANV.smoke.length) % 1; s.position.y = gy0(SAN_KILN[0], SAN_KILN[1]) + 2.6 + f * 6; s.position.x = SAN_KILN[0] - 0.9 + Math.sin(t + k) * 0.4 * f; s.scale.setScalar(0.6 + f * 1.8); s.material.opacity = (sn === 3 ? 0.55 : 0.22) * (1 - f); });
    for (const f of SANV.folk) workPose(f.m, sn === 3 ? null : 'cut', t + f.x, 0.016); } }
function tags6(put, lab, sn) {
  if (SLV() && !S.san) lab('mw', `🏠 주인집 일 — ${MW_T[sn]}`, true);
  if (YB1()) { lab('teach', `📖 글 가르치기 — 사례 ${teachPay()}냥`, true); const w = writeWho(); if (w) lab('write', `✍ ${w.name}네 문서 써 주기 +${YB.write}냥`); }
  if (!S.san) return; const P = S.san.p, Y = (x, z, d) => gy0(x, z) + d;
  const nearP = SAN_P.some(([cx, cz]) => dist(S.px, S.pz, cx, cz) < 18);   /* 멀리서는 뙈기 이름표가 화면 위에 겹쳐 쌓인다 — 가까이 와야 넷 다 보인다(멀면 할 일 고리가 길을 알려 준다) */
  SAN_P.forEach(([cx, cz, kind], i) => { const p = P[i]; if (!nearP) return; const nm = kind === 'gamja' ? '감자' : '조';
    const t = sn === 0 ? (!p.clear ? '⛰ 덤불 베기' : !p.sow ? `🌱 ${nm} 심기` : `${nm} 심음`) : sn === 1 ? (!p.sow ? '묵힌 뙈기' : p.weed ? '✓ 김맴' : '🌿 김매기') : sn === 2 ? (!p.sow ? '묵힌 뙈기' : p.cut ? '✓ 거둠' : `🥔 ${nm} 거두기`) : (p.clear ? '뙈기밭(겨울)' : '덤불');
    put(cx, Y(cx, cz, 3), cz, t, (sn === 0 && (!p.clear || !p.sow)) || (sn === 1 && !!p.sow && !p.weed) || (sn === 2 && !!p.sow && !p.cut)); });
  const pl = (k, txt, h) => { const pd = pads[k]; if (!pd.m.visible || dist(S.px, S.pz, pd.x, pd.z) > 60) return; put(pd.x, Y(pd.x, pd.z, 2.4), pd.z, txt, h); };
  pl('zdoor', '철 넘기기'); pl('zkiln', `🔥 숯 굽기 — ${SANP.coalN}짐`, true); pl('ztrade', `🪙 산길 장수 — 약초 ${SANP.herb}냥 · 숯 ${SANP.coal}냥`); pl('zherb', `🌿 약초 캐기 ${S.san.herbY + 1}/${SANP.herbN}`, true);
  if (dist(S.px, S.pz, MINE_DOOR[0], MINE_DOOR[1]) < 40) put(MINE_DOOR[0] + 0.4, Y(MINE_DOOR[0], MINE_DOOR[1], 4.6), MINE_DOOR[1], '⛏ 광산 — 은 · 구리 캐는 굴 <small style="opacity:.8">교과서 밖 이야기</small>');
  if (dist(S.px, S.pz, SAN_HOME[0], SAN_HOME[1]) < 40) put(SAN_HOME[0], Y(SAN_HOME[0], SAN_HOME[1], 6.5), SAN_HOME[1], '⛰ 산골 우리 움막 <small style="opacity:.8">교과서 밖 이야기</small>'); }
/* ── 기록 · 까닭 · 이름표 ── */
const ybLabel = () => (S.office ? '고을 일 보는 양반' : owned().some((p) => p.kind === 'paddy') ? '가난한 양반' : '이름만 양반');
function why6() { const w = [];
  if (S.slave && S.gen === 1) { w.push(`노비로 출발했다 — 철마다 주인집 일을 먼저 하고(늦어서 식구가 대신 간 철 ${S.mlate || 0}), 남는 시간에 우리 몫 논을 지었다.`); if (S.runTry && S.freed !== 'run') w.push(`밤길로 달아나다 붙잡힌 일 ${S.runTry}번 — 이듬해 주인집 일이 두 배였다.`);
    w.push(S.freed === 'buy' ? `${S.freedY}번째 해 겨울, 엽전 ${SOK[1]}냥을 모아 속량했다 — 노비 문서를 돌려받았다.` : S.freed === 'run' ? `${S.freedY}번째 해 겨울, 밤길로 달아나 고개 너머 산골에서 제 이름으로 살았다.` : '노비 문서는 그대로 — 자식에게 이어진다.'); }
  if (YB1()) { w.push(`가난한 양반 — 서당에서 글을 ${S.teachN || 0}철 가르치고 문서를 ${S.writeN || 0}번 써 주었다. 군포는 내지 않았다.`); if (S.nunN) w.push(`품을 팔거나 장에 나가 눈총을 받은 철 ${S.nunN}번 — 인심이 깎였다.`); if (S.exam) w.push(`아이에게 과거 공부를 ${S.exam}번 시켰다${S.examDone ? ' — 과거엔 붙지 못했다(지방 양반은 붙기조차 어려웠다)' : ''}.`); if (S.office) w.push('고을 일(향청)을 맡아 사례를 받았다.'); if (S.landSold) w.push(`논을 ${S.landSold}배미 팔았다${owned().some((p) => p.kind === 'paddy') ? '' : ' — 땅이 없는 «이름만 양반»이 되었다'}.`); }
  if (S.san && S.san.mineN) w.push(`산골 여름 ${S.san.mineN}철, 광산 일꾼으로 광석 광주리를 날라 품삯을 받았다(그만큼 감자 · 조는 덜 났다).`);
  if (S.san && S.gen === 1) w.push(`산골에서 비탈 덤불을 베어 뙈기밭을 일구고 감자 · 조를 ${S.san.cropAll || 0}섬 거두었다 · 약초와 숯을 팔아 ${S.san.soldAll || 0}냥을 벌었다.`);
  return w; }
const fact6 = () => (S.gen !== 1 ? '' : `${S.slave ? `<div class="fact">📜 <b>노비</b> — ${H6.nobi}<br><small style="opacity:.75">${MADE6.nobi}</small></div>` : ''}${S.ybBorn ? `<div class="fact">📜 <b>양반의 분화</b> — ${H6.yb}<br>📜 ${H6.paper}<br><small style="opacity:.75">${MADE6.yb}</small></div>` : ''}${S.san ? `<div class="fact">${SAN_LINE}<br><small style="opacity:.75">${MADE6.san}</small></div>` : ''}`);
function intro6(A) { if (S.slave) return `<p class="keys">🔗 노비 문서는 자식에게 이어진다 — 2대도 <b>주인집 일을 먼저</b> 하고 남는 시간에 우리 일 · 해마다 주인에게 바치는 몫 · 땅 문서에 이름을 못 쓴다 · 겨울마다 엽전 ${SOK[2]}냥이면 속량</p>`;
  if (A.freed) return `<p class="keys">🕊 1대에 노비 문서에서 벗어났다(${A.freed === 'buy' ? '속량' : '밤길로 달아나 산골에서'}) — 2대는 제 이름으로 ${A.freed === 'run' ? '고을로 내려와 ' : ''}양반댁 논을 빌려 짓는다${A.freed === 'run' ? ' <small>교과서 밖 이야기</small>' : ''}</p>`;
  if (A.fled) return `<p class="keys">🌙 1대에 빚을 못 갚아 고을을 떠났던 집 — ${A.san ? '산골에서 화전을 일구다가 ' : ''}스무 해 뒤 고을로 돌아와 양반댁 논 한 배미를 빌려 짓는다 <small>교과서 밖 이야기</small></p>`;
  if (A.ybBorn) return `<p class="keys">📖 가난한 양반 집안 — 군포는 안 낸다${A.office ? ' · 1대가 고을 일을 보았다' : ''}${(A.own | 0) === 0 ? ' · 땅은 1대에 다 팔았다(«이름만 양반»)' : ''}</p>`;
  return ''; }

/* ───── 미션 카드: 「지금 할 일」 하나를 kit 의 카드·빛기둥·화살표로 비춘다(목록은 위 tasks) ───── */
const proxy = { get t() { return curTask ? curTask.t : '철이 바뀌기를 기다린다'; }, how: () => (curTask ? curTask.how : '') + '<i hidden>' + (curTask ? curTask.id + S.season + S.year : '') + '</i>', n: () => (curTask && curTask.n ? TL.find((t) => t.id === curTask.id).n : null), done: () => false, at: () => (curTask && !curTask.noBeam ? routeTo(curTask.at()) : null), tag: () => { const g = curTask && curTask.tag; return typeof g === 'function' ? g() : g || '여기!'; } };
const mis = missions(scene, cam, [proxy], {});
/* ───── 채우기 3 — 긴장 손질(2026-12-09 · 설계 ①-5): 마감이 느껴지게 · 다가오는 것이 보이게 · 아슬아슬 · 숨죽이는 장면 · 모른 채 고르기 → 드러남.
   tense.js = 판 전체 연장(마감 막대 · 간신히/놓쳤다 · 뒤집히는 카드 · 👁 · 거리 칩). 여기 = 마감 목록(clockList) · 열 군데 고비의 모습과 흐름(peaksTick).
   놀이 규칙 · 난수 차례는 그대로. 바뀐 규칙은 둘 — 노비 「밤길로 달아난다」(주사위 → 손 장면 · 주사위는 한 번 굴려 버려 난수 차례를 지킨다) ·
   밤 모임 이름 모으기 「날이 밝으면 끝」(식구가 먼저 다 돌아서 몰이 판 값은 같다). 다치는 사람 · 쫓아와 붙잡는 장면 없음 — 「들켰다」는 말뿐. ───── */
const QUIET = () => MUTE.on || document.hidden || !!navigator.webdriver;
const T = tenseKit({ $, tone, noise, quiet: QUIET, card: mis.card, vig: $('vig') });
const SIGN_DAWN = 27, TV = { rv: {}, q: [], sway: 0, crk: 0, drT: 0, tapT: 0, tapOn: false, rainT: -1, snowK: 0 };
function tvReset() { TV.rv = {}; TV.q = []; TV.seenMeet = 0; TV.edgeN = 0; TV.meetK = 0; TV.eyeMax = 0; TV.sneakF = 0; TV.rainT = -1; TV.sway = 0; if (T.T.rv) { T.T.rv.then = null; T.close(); } Object.assign(T.T, { prev: {}, missed: {}, hurried: {}, beatT: 0, push: 0, vk: 0 }); T.chip(null); T.eye(null); if (FL) { FL = null; } sneakOff(); document.body.classList.remove('dusk', 'tnight'); }   /* 새 판 · 이어 하기: 지난 판의 마감 기억 · 장면을 지운다 */
const sndT = (f) => { if (!QUIET()) try { f(); } catch (e) { /* 소리 없이 */ } };
const hurryBy = (who, line) => () => say(`${who} — 「${line}」`, null, 3.4);
/* ⑤ 뒤집히는 카드: 놀이 중에 열면 판이 잠깐 멈추고(S.mode 'reveal' — 철 시간도 멈춘다) 닫히면 놀이로 · revealThen 은 닫힌 뒤 fn(다음 카드)을 연다 */
function openReveal(key, o) { if (TV.rv[key] || S.mode !== 'play') return false;   /* 같은 걸음에 다른 카드(고르기 · 식구 · 해 끝)가 먼저 열렸으면 다음 놀이 걸음으로 미룬다 — 카드를 건너뛰지 않게 */ TV.rv[key] = 1; S.mode = 'reveal'; T.reveal({ ...o, id: key, then: () => { if (S.mode === 'reveal') S.mode = 'play'; if (o.after) o.after(); refreshTasks(); hud(); } }); return true; }
function revealThen(key, o, fn) { TV.rv[key] = 1; S.mode = 'reveal'; T.reveal({ ...o, id: key, then: fn }); }
/* ① 지금 걸린 마감들 — 모두 이미 있던 철 · 손 장면의 시간이다(새 마감을 만들지 않는다). 놓치면 무엇을 잃는지는 이미 있던 규칙 그대로 적는다 */
function clockList() { const L = [], sn = S.season, st = S.st, SL = SLEN[sn], left = SL - st, add = (o) => L.push(o), sp = spName(), yk = `${S.gen}-${S.year}-`;
  if (FL) return L;
  if (S.night === 'meet' && S.meet && S.meet.ph === 'sign') { const M4 = S.meet; add({ id: yk + 'sign', t: '날이 밝기 전에 — 집집이 이름 받기', left: SIGN_DAWN - (M4.dawn || 0), total: SIGN_DAWN, lost: '날이 밝으면 이름 모으기는 끝 — 모은 만큼만 관아에 낸다', ok: !signLeft().length, hurry: hurryBy(sp, '새벽닭이 울겠어요 — 어서 돌아요!'), relief: `${sp} — 「다 돌았어요! 날이 밝기 전에.」` }); }
  if (S.night) return L;
  if (S.san) { const Z = S.san, P = Z.p;
    if (sn === 0) add({ id: yk + 'zsow', t: '봄이 가기 전에 — 뙈기밭 일구고 심기', left, total: SL, lost: '못 심은 뙈기밭은 가을에 거둘 것이 없다', ok: P.every((p) => p.sow), hurry: hurryBy('화전민', '봄볕이 짧소 — 어서 심으시오!') });
    if (sn === 2 && P.some((p) => p.sow)) add({ id: yk + 'zcut', t: '서리 내리기 전에 — 감자 · 조 거두기', left, total: SL, lost: '못 거둔 감자 · 조는 서리를 맞는다', ok: P.every((p) => !p.sow || p.cut), hurry: hurryBy(sp, '서리가 오겠어요 — 마저 거둬요!') });
    if (mineY()) { const N = Z.mine; add({ id: yk + 'mine', t: '여름이 끝나기 전에 — 광주리 나르기', left, total: SL, lost: `못 나른 광주리는 품삯이 없다 (${N.n}/${MINE.trips})`, ok: N.n >= MINE.trips, hurry: hurryBy('광산 우두머리', '해 떨어지기 전에 마저 나르시오!') }); }
    if (sn === 3) { const goods = Z.herb > 0 || Z.coal > 0 || S.rice > FOOD; add({ id: yk + 'snow', t: '첫눈이 산길을 덮기 전에 — 숯 굽고 팔기', left, total: SL, lost: '눈이 산길을 덮으면 산길 장수가 못 온다 — 올겨울엔 못 판다', ok: Z.coalY > 0 && !goods, hurry: hurryBy('산길 장수', '눈구름이 내려오오 — 팔 것 있으면 어서!'), relief: '산길 장수 — 「눈 오기 전에 잘 왔소! 나도 이제 내려가오.」' }); }
    return L; }
  const P = paddies(), G = mine().filter((p) => p.sow !== 'none'), hwaMe = G2() && S.year === 3 && S.c3 === 'go';
  if (SLV() && S.mwork && !(S.mwork.done && S.mwork.late)) add({ id: yk + sn + 'mw', t: '주인집 일 — 마님이 부르기 전에', left: SL * MW.auto - st, total: SL * MW.auto, lost: `${sp}${jo2(sp, '이', '가')} 대신 가고 쌀 한 섬(없으면 4냥)을 깎인다`, ok: !!S.mwork.done, relief: '마님 — 「오냐, 제때 왔구나.」' });
  if (sn === 0 && P.length) add({ id: yk + 'sow', t: '봄이 가기 전에 — 논에 모 · 씨', left, total: SL, lost: '못 심은 논은 올해 거둘 것이 없다', ok: P.every((p) => p.sow !== 'none'), hurry: hurryBy(sp, '봄이 다 가요 — 빈 논이 남았어요!'), relief: `${sp} — 「휴, 늦지 않게 다 심었네요.」` });
  if (sn === 1 && G.length && !hwaMe) add({ id: yk + 'weed', t: '여름이 가기 전에 — 김매기', left, total: SL, lost: '풀이 벼를 덮어 거둘 것이 크게 준다', ok: G.every((p) => p.weed >= (p.sow === 'jik' ? 2 : 1)), hurry: hurryBy(sp, '풀이 벼보다 커요 — 서둘러요!') });
  if (sn === 1 && S.drought && (S.bo < 6 || S.boY)) add({ id: yk + 'bo', t: '가뭄 — 여름이 가기 전에 보 쌓기', left, total: SL, lost: '보가 없으면 옮겨 심은 모가 말라 죽는다', ok: S.bo >= 6, hurry: hurryBy(NB.A && !NB.A.gone ? NB.A.name : '이웃', '논바닥이 거북 등이오 — 보를 마저 쌓으시오!'), relief: `${NB.A && !NB.A.gone ? NB.A.name : '이웃'} — 「물이 든다! 살았소.」` });
  if (sn === 1 && S.duty && !(S.duty.done && S.duty.miss)) add({ id: yk + 'duty', t: '부역 — 관아가 부른 길 닦기', left: S.duty.left, total: 40, lost: '곤장 · 벌금(10냥까지) · 한동안 걸음이 느려진다', ok: !!S.duty.done, hurry: hurryBy(NB.B && !NB.B.gone ? NB.B.name : '이웃', '늦으면 곤장이오 — 어서 큰길로!'), relief: '이웃 — 「휴, 아슬아슬하게 닿았구먼.」' });
  if (hwaMe) { add({ id: yk + 'lift', t: '여름이 가기 전에 — 거중기로 돌 올리기', left, total: SL, lost: `못 올린 돌은 품삯이 없다 (${S.hwaLift}/${HWA.liftN})`, ok: S.hwaLift >= HWA.liftN, hurry: hurryBy('감독관', '해 지기 전에 마저 올리게!'), relief: '감독관 — 「됐네! 오늘 품삯은 다 셈해 주지.」' }); }
  if (sn === 2 && G.length) add({ id: yk + 'cut', t: '서리 내리기 전에 — 거두기', left, total: SL, lost: '거두지 못한 논은 서리를 맞는다', ok: G.every((p) => p.cut), hurry: hurryBy(sp, '서리가 와요 — 마저 거둬요!') });
  if (sn === 2 && (S.taxDue > 0 || !S.taxPaid) && (!S.taxPaid || S.taxOnTime)) { const lim = SLEN[2] * 0.94, a = S.aj, l2 = a ? Math.min(dist(a.x, a.z, DOOR[0] + 2, DOOR[1] + 2) / 3.2, lim - st) : lim - st;
    add({ id: yk + 'tax', t: a && !S.taxPaid ? '아전 무리가 우리 집에 닿기 전에 — 세금' : '아전이 오기 전에 — 세금 내기', left: l2, total: lim, lost: `아전이 곳간을 헐값에 털어 간다 (낼 것 ${S.taxDue}냥)`, ok: !!S.taxOnTime, hurry: hurryBy(sp, '아전 무리가 다리를 건넜대요 — 어서 관아로!'), relief: `${sp} — 「휴… 아전 코앞에서 냈네요.」`, after: '그래도 겨울은 온다 — 빚을 갚고 다시 일어서자' }); }
  if (G2() && S.year === 5 && sn === 3 && S.c5 !== 'open') for (const q of S.knocks || []) if (q.st === 'wait' || (q.st === 'given' && q.w > 0)) { const n = NB[q.k]; add({ id: yk + 'kn' + q.k, t: `${n.name}네가 사립문 앞에서 기다린다`, left: 15 - q.w, total: 15, lost: `${n.name}네가 빈손으로 돌아간다 — 3대가 기억한다`, ok: q.st === 'given', near: false, after: '문 밖 줄은 아직 길다' }); }
  return L; }
/* ② 아전 무리(1대 · 2대 · 3대 가을): 아전 뒤에 포졸 둘 · 길에 이는 먼지 — 관아 앞에 모였다가(나서기 조금 전) 우리 집으로 걸어온다. 아전의 걸음 · 닿는 때는 예전 그대로 */
const PARTY = (() => { const ms = [0, 1].map(() => { const m = mkP({ shirt: 0x3a3e52, hat: 'gat' }); m.visible = false; scene.add(m); return m; });
  const dust = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xb8a078, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return { s, t: 9 }; });
  return { ms, dust, dT: 0, di: 0 }; })();
function partyTick(dt) { const a = S.aj, play = S.mode === 'play' && S.season === 2 && !S.san && !S.night, k = S.st / SLEN[2], start = G3() && S.grudge ? 0.46 : 0.56; let show = false, chip = null;
  if (play && a && ajeon.visible) { const hd = ajeon.rotation.y, fx = Math.sin(hd), fz = Math.cos(hd);   /* 걸어오는 동안 포졸 둘은 예전 pojol 이 따른다 — 여기서는 먼지만 */
    PARTY.dT -= dt; if (PARTY.dT <= 0) { PARTY.dT = 0.2; const q = PARTY.dust[PARTY.di++ % PARTY.dust.length]; q.t = 0; q.s.position.set(a.x - fx * 2.4 + Math.sin(S.t * 7) * 0.7, 0.45, a.z - fz * 2.4 + Math.cos(S.t * 5) * 0.7); q.s.visible = true; }
    if (!S.taxPaid && ajMark.style.display !== 'block') { const d = dist(a.x, a.z, DOOR[0], DOOR[1]); chip = [`🥁 아전 무리 — 우리 집까지 ${Math.max(1, Math.round(d))}걸음`, d < 60]; } }   /* 걸음 셈은 화면 밖 표(⚠ 아전 · 우리 집까지)와 같게 · 그 표가 떠 있으면 칩은 쉰다 */
  else if (play && !a && !S.taxPaid && S.taxDue > 0 && k > start - 0.14 && k <= start) { show = true; PARTY.ms.forEach((m, i) => { m.position.set(GWE[0] + (i ? 2.2 : -2.2), 0, GWE[1] + 11); m.rotation.y = 0; walkAnim(m, 0, false); }); chip = ['🥁 관아 앞에 아전 무리가 모인다 — 곧 나선다', false]; }
  for (const m of PARTY.ms) if (m.visible !== show) m.visible = show;
  const dustOn = show || (play && !!a && ajeon.visible); for (const q of PARTY.dust) if (q.s.visible) { q.t += dt; q.s.material.opacity = Math.max(0, 0.45 * (1 - q.t / 1.6)); q.s.scale.setScalar(1.3 + q.t * 1.7); q.s.position.y += dt * 0.5; if (q.t > 1.6 || !dustOn) q.s.visible = false; }
  return chip; }
/* ② 구름: 여름 첫머리 먹구름(비가 올까) · 산골 겨울 눈구름(첫눈이 산길을 덮는다) — 멀리 능선 위(화면 위쪽)에만 */
const CLOUDS = (() => { const g = new THREE.Group(), mt = new THREE.MeshLambertMaterial({ color: 0x7c828e, transparent: true, opacity: 0.92, depthWrite: false }); for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(7 + (i % 3) * 3, 12, 8), mt); m.scale.y = 0.4; m.position.set((i - 3.5) * 10, (i % 2) * 3, Math.sin(i * 1.7) * 7); g.add(m); } g.visible = false; scene.add(g); return { g, mt }; })();
/* ② 고개(2대 둘째 해 장사): 저물녘 · 먼 고개 마루의 불빛 셋(소문의 불빛 — 넘고 나면 무엇이었는지 드러난다) */
const RIDGE_L = [[301, 115], [309, 141], [315, 119]].map(([x, z]) => { const l = lantern(false); l.position.set(x, Math.max(0, hAt(x, z)) + 0.6, z); l.scale.setScalar(1.6); return { l, x, z }; });
/* ② 흉년 겨울(2대 다섯째 해): 사립문 밖 줄 · 곳간 쌀자루 */
const FLINE = Array.from({ length: 5 }, (_, i) => { const m = mkP(i % 2 ? { shirt: 0xd8ccb0, hat: 'scarf' } : { shirt: 0xe8e0cc, pants: 0x6a5a4a, hat: 'bun', chima: true }); m.visible = false; scene.add(m); return m; });
const SACKS = Array.from({ length: 10 }, (_, i) => { const s = art('sack'); if (!s) return null; s.position.set(GRAN[0] - 3.6 + (i % 5) * 0.72, i < 5 ? 0 : 0.5, GRAN[1] + 3.2 + (i < 5 ? 0 : 0.1)); s.rotation.y = i * 0.7; s.visible = false; scene.add(s); return s; });
/* ④ 등불 도는 사람(밤 모임 가는 길 · 노비 밤길): 등불 든 사람과 땅에 비친 불빛 부채꼴 — 숨을 곳은 판에 있던 모델(나뭇단 · 덤불 · 바위) */
const PATROL = [0, 1, 2].map((i) => { const m = mkP({ shirt: 0x2e3448, hat: 'gat' }), l = lantern(false); scene.remove(l); l.visible = true; l.position.set(0.45, 0, 0.35); m.add(l); m.visible = false; scene.add(m);
  const g = new THREE.Group(), cone = new THREE.Mesh(new THREE.CircleGeometry(1, 24, -0.55, 1.1), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cone.rotation.x = -Math.PI / 2; cone.position.y = 0.09; g.add(cone); g.visible = false; scene.add(g);
  return { m, g, x: 0, z: 0, a: 0, range: 12, half: 0.55, i }; });
const PAT_DEF = { meet: [{ p: PATROL[0], A: [73, 132], B: [73, 158], v: 2.1, sw: 0.35 }], flee: [{ p: PATROL[1], A: [152, 139], B: [152, 161], v: 1.9, sw: 0.7 }, { p: PATROL[2], A: [240, 118], B: [240, 139], v: 1.7, sw: 0.7 }] };
const COVERS = { meet: [['namutdan', 69.6, 147.4], ['ft_bush', 79.2, 143.6]], flee: [['namutdan', 147.4, 147.6], ['rock_big', 157, 152.6], ['ft_bush', 235.6, 126.4], ['namutdan', 245.2, 131.2]] };
const COVER_M = {}; for (const k in COVERS) COVER_M[k] = COVERS[k].map(([n, x, z]) => { const m = art(n); if (m) { m.position.set(x, 0, z); m.scale.setScalar(n === 'rock_big' ? 0.55 : 1); m.rotation.y = x * 0.37; m.visible = false; scene.add(m); } return m; });
const SN = { on: '', eye: 0, t: 0, inCone: false, cover: false, danger: false, cool: 0, seenN: 0 };
function patrolTick(dt, key) { SN.t += dt; for (const d of PAT_DEF[key]) { const P = d.p, L = dist(d.A[0], d.A[1], d.B[0], d.B[1]), per = L / d.v, ph = (SN.t + P.i * 3.7) % (per * 2), f = ph < per ? ph / per : 2 - ph / per, dir = ph < per ? 1 : -1;
    P.x = lerp(d.A[0], d.B[0], f); P.z = lerp(d.A[1], d.B[1], f); const wa = Math.atan2((d.B[1] - d.A[1]) * dir, (d.B[0] - d.A[0]) * dir); P.a = wa + Math.sin(SN.t * 0.9 + P.i) * d.sw;
    P.m.visible = true; P.m.position.set(P.x, 0, P.z); P.m.rotation.y = Math.atan2(Math.cos(P.a), Math.sin(P.a)); walkAnim(P.m, SN.t * 7 + P.i, true); P.g.visible = true; P.g.position.set(P.x, 0, P.z); P.g.rotation.y = -P.a; P.g.scale.setScalar(P.range); } }
function sneakTick(dt, key, idleLead) { patrolTick(dt, key); let inCone = false; for (const d of PAT_DEF[key]) { const P = d.p, dx = S.px - P.x, dz = S.pz - P.z, r = Math.hypot(dx, dz); if (r < P.range) { let da = Math.atan2(dz, dx) - P.a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < P.half || r < 2.2) inCone = true; } }
  const cover = COVERS[key].some(([, x, z]) => dist(S.px, S.pz, x, z) < 1.9)   /* 길 위를 그냥 걸으면 숨은 게 아니다 — 곁으로 비켜 붙어야 */, seenNow = inCone && !cover && !idleLead;
  SN.cool -= dt; SN.eye = clamp(SN.eye + (seenNow ? (S.moving ? (S.running ? 1.4 : 0.85) : 0) : -0.35) * dt, 0, 1); SN.inCone = inCone; SN.cover = cover; SN.danger = inCone && !cover; SN.on = key; TV.eyeMax = Math.max(TV.eyeMax || 0, SN.eye); TV.sneakF = (TV.sneakF || 0) + 1;
  T.eye(SN.eye, key === 'meet' ? '👁 포졸의 등불' : '👁 주인댁 사람들의 등불', seenNow && S.moving ? 'seen' : cover || !inCone ? 'safe' : ''); return SN.eye >= 1 && SN.cool <= 0; }
/* 밤 모임 가는 길: 포졸이 도는 길을 「지금 내 자리 ↔ 모닥불」 가운데에 가로로 놓는다(어디서 밤을 맞든 한 번은 지나가게) · 숨을 나뭇단 · 덤불은 그 길 앞뒤 */
function meetRoute() { const fx = pads.meet.x, fz = pads.meet.z, L = Math.max(1, dist(S.px, S.pz, fx, fz)), dx = (fx - S.px) / L, dz = (fz - S.pz) / L, px = -dz, pz = dx, k = L > 30 ? 0.5 : 0.35, mx = S.px + (fx - S.px) * k, mz = S.pz + (fz - S.pz) * k, d = PAT_DEF.meet[0];
  d.A = [mx + px * 13, mz + pz * 13]; d.B = [mx - px * 13, mz - pz * 13]; const per = 26 / d.v, ta = L * k / 8; SN.t = (((13 - 8) / d.v - ta) % (2 * per) + 2 * per) % (2 * per);   /* 내가 길 가운데에 닿을 즈음 포졸이 8걸음 앞에서 이쪽으로 걸어온다 — 멈추거나 숨어야 지나간다 */
  COVERS.meet = [['namutdan', mx - dx * 5 + px * 2.6, mz - dz * 5 + pz * 2.6], ['ft_bush', mx + dx * 5 - px * 2.6, mz + dz * 5 - pz * 2.6]]; COVERS.meet.forEach(([, x, z], i) => { const m = COVER_M.meet[i]; if (m) m.position.set(x, 0, z); }); }
function sneakOff() { if (!SN.on) return; SN.on = ''; SN.eye = 0; SN.danger = false; T.eye(null); for (const P of PATROL) { P.m.visible = false; P.g.visible = false; } for (const k in COVER_M) for (const m of COVER_M[k]) if (m) m.visible = false; }
/* ④ 노비 「밤길로 달아난다」(1대 겨울 · 노비 문서 카드) — 들길로 고개까지, 등불 둘을 피해서. 가만히 있으면 짝이 앞장서 천천히 데려간다(날이 밝아 쌀 한 섬을 두고 옴) */
const FLEE_PATH = [[58, 150.5], [96, 146], [100, 150], [150, 150], [214, 150], [214, 128.5], [262, 128.5], [291, 128.5]];
let FL = null;
function fleeStart() { FL = { t: 0, idle: 0, lead: 0, wi: 0, p0: [S.px, S.pz] }; S.mode = 'play'; S.choiceKind = null; S.carry = null; S.px = FLEE_PATH[0][0] - 4; S.pz = FLEE_PATH[0][1]; SN.eye = 0; SN.t = 0; SN.cool = 0; document.body.classList.add('night3', 'tnight'); for (const m of COVER_M.flee) if (m) m.visible = true;
  say('달도 없는 밤 — 식구 손을 잡고 들길로. 등불이 이쪽을 비추면 멈추고, 비키면 걷는다 (숨을 곳: 나뭇단 · 바위 · 덤불)', null, 5.5); refreshTasks(); hud(); }
function fleeTasks() { const w = FLEE_PATH[Math.min(FL.wi, FLEE_PATH.length - 1)]; return [{ id: 'flee', req: true, t: FL.lead ? `${spName()}${jo2(spName(), '이', '가')} 앞장선다 — 따라 걷기` : '밤길로 고개까지 — 등불을 피해서', how: '등불 부채꼴 안에서 걸으면 👁 막대가 찬다 · <b>가만히 서거나</b> 나뭇단 · 바위 · 덤불 곁에 숨으면 안 보인다 · 다 차면 들킨다', done: () => false, at: () => w, tag: FL.wi >= FLEE_PATH.length - 1 ? '⛰ 고개' : '🌙 들길' }]; }
function fleeTick(dt) { FL.t += dt; const sp = (S.fam || []).find((m) => m.role === 'sp' || m.id === 'sun'), sm = sp && FAM_M[sp.id];
  while (FL.wi < FLEE_PATH.length - 1 && dist(S.px, S.pz, FLEE_PATH[FL.wi][0], FLEE_PATH[FL.wi][1]) < 3.2) { FL.wi++; refreshTasks(); }
  if (S.moving) { FL.idle = 0; if (FL.lead) { FL.lead = 0; refreshTasks(); } } else FL.idle += dt;
  if (!FL.lead && FL.idle > 9) { FL.lead = 1; say(`${sp ? sp.name : '식구'} — 「제가 앞장설게요. 등불이 비키면 천천히…」`, null, 4.4); refreshTasks(); }
  if (FL.lead) { const w = FLEE_PATH[FL.wi], d = dist(S.px, S.pz, w[0], w[1]), stop = SN.danger && FL.t % 3 < 1.6; if (d > 0.3 && !stop) { const v = Math.min(d, 2.4 * dt); S.px += (w[0] - S.px) / d * v; S.pz += (w[1] - S.pz) / d * v; S.pdir = Math.atan2(w[1] - S.pz, w[0] - S.px); } }
  if (sm) { const b = FL.lead ? 1.6 : -1.6, tx = S.px + Math.cos(S.pdir || 0) * b, tz = S.pz + Math.sin(S.pdir || 0) * b; sm.position.x += (tx - sm.position.x) * Math.min(1, dt * 4); sm.position.z += (tz - sm.position.z) * Math.min(1, dt * 4); sm.rotation.y = Math.atan2(Math.cos(S.pdir || 0), Math.sin(S.pdir || 0)); walkAnim(sm, S.t * 9, S.moving || FL.lead); }
  if (sneakTick(dt, 'flee', !!FL.lead)) { fleeEnd('caught'); return; }
  if (FL.wi >= FLEE_PATH.length - 1 && dist(S.px, S.pz, FLEE_PATH[FLEE_PATH.length - 1][0], FLEE_PATH[FLEE_PATH.length - 1][1]) < 3.4) fleeEnd(FL.lead ? 'slow' : 'run'); }
function fleeEnd(kind) { const p0 = FL.p0; FL = null; sneakOff(); document.body.classList.remove('night3', 'tnight'); S.fleeHow = kind; S.fleeSeen = SN.seenN;
  if (kind === 'caught') { S.px = p0[0]; S.pz = p0[1]; S.heavy = S.year + 1; S.log.push('밤길로 달아나다 고갯마루 아래서 주인댁 사람들의 등불에 들켜 돌아왔다 — 내년 주인집 일이 두 배'); freeCard('caught'); return; }
  S.freed = 'run'; S.freedY = S.year; S.freedGen = S.gen; S.mwork = null; S.log.push('밤길로 고을을 빠져나와 고개 너머 산골로 들어갔다 — 노비 문서에서 벗어났다');
  if (kind === 'slow') { const r = Math.min(S.rice, 1); S.rice -= r; S.log.push(`${spName()}${jo2(spName(), '이', '가')} 앞장서 천천히 넘느라 날이 밝아 왔다 — 서두르다 ${r ? '쌀 한 섬을 고갯길에 두고 왔다' : '짐 하나를 두고 왔다'}`); }
  T.near(kind === 'run' ? '고개를 넘었다!' : '날이 밝기 전에 — 간신히', kind === 'run' ? `${spName()} — 「해냈어요… 이제 우리 이름으로 살아요.」` : '서두르느라 쌀 한 섬을 두고 왔다'); freeCard('run'); }
/* ③ 손 장면(3대 모래 · 문서): 마지막 1/3 에 아전이 책상을 톡톡 — 시간 막대가 숨 쉬고 소리가 빨라진다 */
function handTense(dt) { const H = HAND; if (!H || H.done || !H.sec) return; const f = Math.max(0, 1 - H.t / H.sec), k = f < 1 / 3 ? (1 / 3 - f) * 3 : 0, box = $('chc'), bar = box.querySelector('.hbar'); if (!bar) return;
  bar.classList.toggle('tight', k > 0); let tp = box.querySelector('.htap'); if (!tp) { tp = document.createElement('p'); tp.className = 'htap'; bar.after(tp); }
  if (k > 0) { TV.tapT -= dt; if (TV.tapT <= 0) { TV.tapT = 0.42 - 0.24 * k; TV.tapOn = !TV.tapOn; if (TV.tapOn) sndT(() => tone(700, 520, 0.04, 'triangle', 0.05 + 0.05 * k)); } }
  const html = k > 0 ? `<i class="${TV.tapOn ? 't' : ''}">🤚</i> 아전이 책상을 톡톡 두드린다 — 「아직 멀었소?」 · ${Math.ceil(H.sec - H.t)}초` : `⏳ 아전이 기다린다 · ${Math.ceil(H.sec - H.t)}초`; if (tp._h !== html) { tp.innerHTML = html; tp._h = html; } T.T.vk = Math.max(T.T.vk, k); }
function tenseHand(ok, lost) { const H = HAND, f = H && H.sec ? Math.max(0, 1 - H.t / H.sec) : 1; if (ok && f < 0.15) T.near('간신히!', '아전 — 「…흠. 다 됐구먼.」'); else if (!ok && f <= 0.02 && lost) T.miss(lost, '그래도 가을은 온다'); }
/* 고비마다(놀이 중 매 걸음): 모습 · 칩 · 북 · 뒤집히는 카드 */
function peaksTick(dt) { let chip = partyTick(dt) || null; const sn = S.season, t = S.t;
  /* 가뭄 · 보: 여름 첫머리 — 서쪽 능선 먹구름 → 비가 올까 */
  if (sn === 1 && S.st < 2 && !S.san && !S.night && (S.drought || (S.gen === 1 && S.bo < 6))) { TV.rainT = 0; const dr = S.drought; openReveal(`rain${S.gen}-${S.year}`, { ic: dr ? '☀' : '🌧', wait: '☁ 서쪽 능선에 먹구름이 걸렸다 — 비가 올까…', res: dr ? '구름이 그냥 지나갔다 — 가뭄이다!' : '비가 내린다 — 논에 물이 찬다', sub: dr ? (S.bo >= 6 ? '보의 물이 개울가 논을 적신다 — 쌓아 둔 보가 살렸다' : '보가 없으면 옮겨 심은 모가 말라 죽는다 — 여름이 가기 전에 개울에 보를!') : '올여름은 물 걱정을 덜었다 · 그래도 보는 가뭄에 대비해 쌓아 두자', bad: dr && S.bo < 6 }); }
  if (TV.rainT >= 0) { TV.rainT += dt; const k = TV.rainT; CLOUDS.g.visible = k < 26; CLOUDS.mt.color.setHex(0x7c828e); CLOUDS.mt.opacity = clamp(0.92 - Math.max(0, k - 14) * 0.08, 0, 0.92); CLOUDS.g.position.set(S.px - 70 + k * (S.drought ? 6 : 3), 30, S.pz - 120); if (k >= 26) TV.rainT = -1; }
  else if (S.san && sn === 3 && S.mode === 'play') { const k = S.st / SLEN[3]; CLOUDS.g.visible = true; CLOUDS.mt.color.setHex(0xc8ccd6); CLOUDS.mt.opacity = 0.9; CLOUDS.g.position.set(352, 34, 65 - 150 + k * 110); chip = chip || [`❄ 북쪽 능선에 눈구름 — 산길이 닫히기까지 ${Math.max(0, Math.ceil(SLEN[3] - S.st))}초`, k > 0.66]; }
  else if (CLOUDS.g.visible) CLOUDS.g.visible = false;
  /* 고개(2대 둘째 해): 저물녘 · 먼 불빛 · 넘고 나면 드러남 */
  const pass = G2() && S.year === 2 && S.carry && S.carry.k === 'gochu' && !S.crossed && S.px > 240;
  document.body.classList.toggle('dusk', !!pass && S.mode === 'play');
  RIDGE_L.forEach((q, i) => { q.l.visible = !!pass; if (pass) { q.l.position.x = q.x + Math.sin(t * 0.35 + i * 2) * 2.4; flick(q.l, t + i, 1); } });
  if (pass) chip = [`⛰ 고개 너머까지 ${Math.max(1, Math.round((336 - S.px) / 0.8))}걸음 — 고개 마루에 불빛이…`, S.px > 286];
  if (G2() && S.year === 2 && S.crossed && S.passPick) openReveal(`pass${S.year}`, { ic: S.passPick === 'group' ? '🏮' : '🌅', wait: '어둑한 고갯길 — 고개 마루의 불빛은 무엇이었을까…', res: S.passPick === 'group' ? '다른 보부상 무리의 등불이었다 — 같이 넘으니 아무 일도 없었다' : '날이 밝으니 불빛도 소문도 사라졌다 — 아무 일도 없었다', sub: S.passPick === 'group' ? `길동무 값은 냈지만 짐은 그대로 — 고개 너머 장으로!${S.tradeLost ? ' (고추 한 짐을 나눠 줌)' : ''}` : `반나절이 갔다 — 오늘은 ${jday() + 1}일, 고개 너머 장날은 ${JANG_DAYS.next}`, after: () => talk(passGang[0], '잘 넘었구려! 장과 장을 잇는 게 우리 일이오.', 4) });
  /* 거중기(2대 셋째 해): 밧줄이 조여 오는 소리 · 매단 돌이 흔들린다(아슬아슬하게 맞추면 크게) */
  if (RHY.on && RHY.kind === 'lift') { const c = Math.floor(RHY.ph * 6); if (c !== TV.crk && c >= 1 && c <= 3) sndT(() => tone(180 + c * 70, 150 + c * 60, 0.09, 'sawtooth', 0.025)); TV.crk = c; }
  if (hwaRig.stone) { TV.sway = Math.max(0, TV.sway - dt * 0.25); hwaRig.stone.rotation.z = Math.sin(t * 6.5) * TV.sway; }
  /* 흉년 겨울(2대 다섯째 해): 사립문 밖 줄이 길어지고 곳간 자루가 준다 */
  const fam5 = G2() && S.year === 5 && sn === 3 && !S.san && S.mode !== 'title';
  { const came = fam5 ? (S.knocks || []).filter((q) => q.st !== 'home').length : 0, n = fam5 ? Math.min(FLINE.length, came + Math.floor(S.st / (SLEN[3] * 0.22))) : 0;
    FLINE.forEach((m, i) => { const on = i < n; if (m.visible !== on) m.visible = on; if (on) { m.position.set(GATE_OUT[0] + 2.2 + i * 1.25, 0, GATE_OUT[1] + 0.6 + (i % 2) * 0.5); m.rotation.y = -Math.PI / 2; walkAnim(m, 0, false); } });
    const gave = fam5 ? (S.knocks || []).filter((q) => q.st === 'given').length : 0, nS = fam5 ? clamp(Math.min(S.rice, 10 - 2 * gave - Math.floor(S.st / (SLEN[3] * 0.25))), S.rice > 0 ? 1 : 0, 10) : 0; SACKS.forEach((s, i) => { if (s) s.visible = i < nS; });   /* 겨우내 먹는 만큼 · 나눈 만큼 자루가 준다 */ if (fam5 && S.mode === 'play') chip = [`🍚 곳간 자루 ${nS} · 쌀 ${S.rice}섬 · 문 밖에 ${n}집이 줄을 섰다`, n >= 3 || S.rice <= FOOD]; }
  /* 밤 모임 가는 길(3대 넷째 해): 포졸의 등불 — 들키면 집 앞으로 돌아가 먼 길로(시간만 잃는다) */
  if (G3() && S.night === 'meet' && S.meet && S.meet.ph === 'go' && !S.san && S.mode === 'play' && TV.meetK !== -S.year) { if (TV.meetK !== S.year) { TV.meetK = S.year; SN.seenN = 0; meetRoute(); } for (const m of COVER_M.meet) if (m) m.visible = true;
    if (SN.seenN >= 2) { TV.meetK = -S.year; sneakOff(); say('포졸이 등불을 들고 다른 골목으로 돌아갔다 — 이제 길이 비었다', null, 3.6); }   /* ✋ 두 번 들키면 포졸이 다른 골목으로 — 끝없이 되돌아가지 않게 */
    else if (sneakTick(dt, 'meet', !!(S.meet.lead || S.meet.auto))) { SN.seenN++; TV.seenMeet = (TV.seenMeet || 0) + 1; SN.cool = 3; SN.eye = 0; const h = homeSpot(); S.px = h[0]; S.pz = h[1]; S.log.push('밤 모임에 가다 포졸의 등불에 들켜 집 앞으로 돌아갔다 — 먼 길로 다시'); say('포졸 — 「거기 누구요? 밤길에 함부로 다니지 마시오!」 · 집 앞으로 돌아왔다 — 등불이 비킬 때 다시', null, 4.6); SFX.bad(); } }
  else if (SN.on === 'meet') sneakOff();
  /* 이름 모으기: 날이 밝기 전에 */
  if (G3() && S.night === 'meet' && S.meet && S.meet.ph === 'sign' && S.mode === 'play') { const M4 = S.meet; M4.dawn = (M4.dawn || 0) + dt; chip = [`🌅 새벽까지 ${Math.max(0, Math.ceil(SIGN_DAWN - M4.dawn))}초 — 남은 집 ${signLeft().length}`, SIGN_DAWN - M4.dawn < 9]; if (M4.dawn > SIGN_DAWN && signLeft().length) { S.log.push('날이 밝아 남은 집은 못 돌았다'); petResult(false); } }
  /* 1862년 밤: 북 · 관아 문까지 걸음 · 부잣집 문 앞 — 지나갈까? */
  if (G3() && S.night === 'rise' && S.rise && S.mode === 'play') { const R5 = S.rise, Lr = RPL[RPL.length - 1];
    if (R5.ph === 'march') { const lead = S.d5 === 'lead', rem = lead ? dist(S.px, S.pz, RGATE[0], RGATE[1]) : Lr - R5.s, pr = clamp(1 - rem / Lr, 0, 1); chip = [`🏛 관아 문까지 ${Math.max(1, Math.round(rem / 0.8))}걸음 — 뒤로 횃불이 따른다`, pr > 0.7]; TV.drT -= dt; if (TV.drT <= 0) { TV.drT = lerp(1.3, 0.45, pr); sndT(() => SFX.drum(0.1 + 0.22 * pr)); } }
    if (R5.ph === 'rich' && R5.richT > 2.6) openReveal(`rich${S.year}`, { ic: R5.pass ? '🔥' : '🌾', wait: '횃불 무리가 우리 사립문 앞에 멈췄다 — 지나갈까, 들어올까…', res: R5.pass ? '「이 집은…」 — 무리가 돌아선다' : '「곳간을 열어라!」 — 무리가 곳간으로 간다', sub: R5.pass ? `우리 집안이 해 온 일이 우리를 지켰다 (인심 셈 ${R5.score} — ${RISE.rich} 넘으면 지나간다)` : `다친 사람은 없다 — 쌀이 한 섬만 남는다 (인심 셈 ${R5.score}/${RISE.rich})`, bad: !R5.pass }); }
  /* 늦게 드러나는 결과(배 · 보부상): 줄 서 있다가 놀이로 돌아오면 하나씩 */
  if (S.mode === 'play' && TV.q.length) { const o = TV.q.shift(); openReveal(o.key, o); }
  T.chip(chip ? chip[0] : null, chip && chip[1]); }
function tenseTick(dt) { T.clock(dt, clockList()); peaksTick(dt); }
/* 끝 카드 · 해 끝 카드의 「다음 — …」 한 줄(실제로 다음에 오는 것에서) */
function cliffNext() { const y = S.year, g = S.gen, n = y + 1;
  if (S.san) return y >= YEARS ? '집을 물려줄 때 — 산골에서 큰 아이가 고을로 돌아갈까?' : '봄이면 두 해 지은 뙈기는 묵히고 새 덤불을 벤다 · 여름엔 광산이 일꾼을 구한다';
  if (G3()) return ['가을에 관아가 땅 세금 문서를 보낸다 — 적힌 땅이 이상하다는데…', '셋째 해 군포 고지서 — 갓난아기 몫, 떠난 이웃 몫까지 붙는다는 소문…', '여름 밤, 정자나무 아래 모닥불에 사람들이 모인다 — 포졸이 등불을 들고 돈다', '1862년 봄 — 아랫녘 고을들에서 횃불을 들었다는 소식이 온다…', '한 해 뒤 — 그리고 우리 집안 세 대의 끝'][y - 1] || '';
  if (G2()) return ['고개 너머 장은 값이 좋다 — 그런데 고개에 도둑이 나온다는 소문이…', '한양에서 큰 성을 쌓는다는 소문 — 일꾼에게 품삯을 준단다', '봄에 한양 선비가 고을에 들른다 · 여름 장터엔 탈놀이패가 온다', '눈이 적게 왔다 — 흉년이 오면 곳간을 열 수 있을까?', '집을 물려줄 때 — 3대는 세도 정치 때를 산다'][y - 1] || '';
  if (y >= YEARS) return '집을 물려줄 때 — 누가 이을까? 그리고 2대는 정조 임금 때를 산다';
  if (SLV()) return n >= YEARS ? '다섯째 해 — 노비 문서는 자식에게도 이어진다. 그 전에 벗어날 수 있을까?' : '겨울마다 노비 문서 앞에 선다 — 속량할 엽전을 모을까, 밤길로 달아날까?';
  if (S.droughtYears.includes(n)) return '눈이 적게 왔다 — 여름에 비가 올까? 보가 버텨 줄까?';
  if (n === 3) return '봄에 관아가 묵은 쌀을 억지로 꾸어 주러 온다 — 가을에 갚을 것이 는다';
  if (n === 4) return '나라에서 군포를 반으로 줄인다는 소문 — 그런데 여름엔 큰아들이 부역에 불려 갈지도…';
  return '가을엔 또 아전 무리가 온다 — 그 전에 낼 것을 마련하자'; }
{ const b = $('bMute'); if (b) { const paint = () => { b.textContent = MUTE.on ? '🔇' : '🔊'; b.title = MUTE.on ? '소리 켜기' : '소리 끄기'; }; paint(); b.onclick = (e) => { e.stopPropagation(); MUTE.on = !MUTE.on; try { localStorage.setItem('kworld_mute', MUTE.on ? '1' : '0'); } catch (er) { /* 저장 못 해도 */ } paint(); }; } }
function misHead() { if (innerWidth <= 640 && mis.card.style.display === 'none') { const td = $('todo'); if (td.style.top !== '134px') td.style.top = '134px'; }   /* 좁은 화면: 카드가 없을 때 kit 이 목록을 60px 로 올려 알약 줄을 덮던 것 */
  const h = mis.card.firstElementChild, req = TL.filter((t) => t.req), txt = `${S.year}번째 해 ${SEASONS[S.season]} · ${curTask && !curTask.req && curTask.id !== 'door' ? '골라서 할 일' : `꼭 할 일 ${req.filter((t) => t.ok).length}/${req.length}`}`; if (h.textContent !== txt) h.textContent = txt; }

{ const q = new URLSearchParams(location.search).get('start'); S.startSel = STARTS[q] && !STARTS[q].later ? q : null; S.start = S.startSel || 'sojak'; }
newGame(); S.mode = 'title'; for (const p of plots) drawPlot(p); hud(); place(0.016); showTitle();
canvas.addEventListener('pointerdown', () => { if (S.mode === 'intro') S.introT = 99; });
/* 느린 기기(크롬북)면 저절로 가볍게: 놀이 첫 4초의 한 장면이 평균 40ms 를 넘으면 나무 그림자 · 낙엽 · 빛 알갱이를 끈다(?lite=1 이면 처음부터) */
const PERF = { t: 0, n: 0, lite: false };
function goLite() { if (PERF.lite) return; PERF.lite = true; for (const m of LITE) eachInst(m, (q) => { q.castShadow = false; }); air.leaves.material.opacity = 0; air.motes.material.visible = false; sun.shadow.blurSamples = 4; }
if (new URLSearchParams(location.search).get('lite') === '1') goLite();
runLoop((dt) => { if (S.mode === 'play' && !PERF.lite && PERF.t < 4) { PERF.t += dt; PERF.n++; if (PERF.t >= 4 && PERF.t / PERF.n > 0.04) goLite(); } update(dt); mis.update(dt, S.mode === 'play'); misHead(); }, view, () => renderer.render(scene, cam));
{ const b = $('rhyB'); if (b) { const f = (e) => { e.stopPropagation(); e.preventDefault(); S.rhyTap = true; }; b.addEventListener('pointerdown', f); b.addEventListener('touchstart', f, { passive: false }); } }   /* 박자 단추 */
/* ───── 도감(채우기 2 · 설계 ①-7): 처음 말을 건 사람 · 처음 쓰거나 본 물건 · 처음 간 곳을 ../core/bigdogam.js 에 남긴다 — 놀이 규칙 · 난수는 건드리지 않는다.
   처음 남으면(meet → true) 작은 알림 「📖 도감에 남았다 — ○○」(화면 아래 가운데 — 할 일 카드는 덮지 않는다). 표와 한 줄 글은 keep.js 의 DG ───── */
const DGS = new Set(), DGQ = [], DGT = document.createElement('div'); DGT.id = 'dgt'; document.body.appendChild(DGT); let dgT = 0, dgGap = 0, dgC = 0, DGM = null;
function dg(k, o) { if (DGS.has(k)) return; DGS.add(k); const e = o || DG[k]; if (!e) return; if (meet('farm', k, e)) DGQ.push(e.name); }
function dgTalk(m) { try { if (dist(S.px, S.pz, m.position.x, m.position.z) > 9) return;   /* 가까이 와서 말을 건 사람만 */
  if (!DGM) { DGM = new Map(); const put = (k, ...ms) => { for (const x of ms) if (x) DGM.set(x, k); };   /* 한 판에 15~30칸 — 자잘한 사람(장수 · 일꾼 · 식구 · 이웃)은 도감에 넣지 않는다 */
    put('lord', extras[0]); put('ajeon', extras[1], ajeon); put('bobusang', peddler, ...passGang); put('gilson', traveller); put('gaekju', merchant);
    put('jeongisu', talFolk.reader); put('seonbi', seonbi); put('santrader', SANV.trader); put('mineboss', MINEV.miner && MINEV.miner.m); }
  const k = DGM.get(m); if (k) dg(k); } catch (e) { /* 도감은 못 남겨도 판은 그대로 */ } }
function dogamTick(dt) {
  if (dgT > 0) { dgT -= dt; if (dgT <= 0) { DGT.classList.remove('on'); dgGap = 0.4; } } else if (dgGap > 0) dgGap -= dt; else if (DGQ.length) { DGT.textContent = `📖 도감에 남았다 — ${DGQ.shift()}`; DGT.classList.add('on'); dgT = 2.4; }
  if ((dgC -= dt) > 0) return; dgC = 0.4; if (S.mode === 'title' || S.mode === 'intro') return;
  try { const P = (a, r) => dist(S.px, S.pz, a[0], a[1]) < r, Z = S.san;
    if (S.mode === 'play' && !Z) dg('ourtown'); if (S.stats && S.stats.mo > 0) dg('modae'); if (S.duty) dg('buyeok'); if (S.season === 2 && S.gunpoNow > 0) dg('gunpo'); if (S.hwan > 0 || S.d1) dg('hwangok');
    if (!Z && P(TOWN, 16)) dg('jangsi'); if (S.soldY > 0) dg('sangpyeong'); if (plots.some((p) => p.farmer === 'me' && p.sow === 'tob')) dg('dambae'); 
    if (S.yangban && !S.ybBorn && !S.ybLine) dg('gongmyeong'); if (S.mode === 'play' && (S.fam || []).some((m) => m.job === 'seodang' && !m.ill && !m.away)) dg('seodang'); if (SLV()) dg('nobimun');
    if (S.seenPort) dg('port'); if ((S.boriAll || 0) > 0) dg('bori'); if (G2() && S.year === 3 && (S.hwaReg || P([160, 200], 22))) dg('hwaseong'); if (S.hwaLift > 0) dg('geojunggi');
    if (S.learn === 'sucha') dg('sucha'); if (S.learn === 'geoleum') dg('geoleum'); if (S.sawTal) dg('talnori'); if (S.sawJeon) { dg('hangeul'); dg('jeongisu'); } if (S.shop) dg('shop');
    if (G3()) dg('sedo'); if (S.donghak) dg('donghak'); if (S.d5) dg('y1862');
    if (Z) { dg('san'); if (Z.p.some((p) => p.clear)) dg('hwajeon'); if (Z.herbY > 0) dg('yakcho'); if (Z.mine || P(MINE_DOOR, 12)) dg('mine'); } } catch (e) { /* 도감은 못 남겨도 판은 그대로 */ } }

window.__scene = { S, update, get sneak() { return SN.on ? { on: SN.on, danger: SN.danger, eye: SN.eye, inCone: SN.inCone, cover: SN.cover, seenN: SN.seenN } : null; }, get flee() { return FL; }, tense: T, TV, clockList, PATROL, PAT_DEF, COVERS, FLEE_PATH, fleeStart, openReveal, PARTY, FLINE, RIDGE_L, CLOUDS, hwaRig, RHY,   /* 채우기 3 시험용 */ snapCam: () => { for (let i = 0; i < 90; i++) view(); },   /* 시험용(화면 찍기): 따라가는 카메라를 바로 붙인다 */ startGen3, ending3, end8Screen, jokboPage, fledStory, signAnswer, isRich, RISE_M, LEDGER, FIRE_G, LAMPS, RGATE, LEDG, FIRE, get hand() { return HAND; }, docBill, gunpoParts, readerName, G3G, G3Q, EMPTYG, traveller, TRAV, CAMV, scene, PERF, goLite, redraw() { for (const p of plots) drawPlot(p); }, beasts: { dog, hens, oxS, oxM, cartM }, ctl, plots, NB, mine, owned, job, price, rank, pads, shipIn, ACT, extras, get cur() { return curTask; }, guideAt() { return curTask ? routeTo(curTask.at()) : null; }, get TL() { return TL; }, saveGame, readSave, loadGame, readLine, showTitle, famSt, get fam() { return S.fam; }, famGo(plan) { if (plan) for (const m of S.fam) if (plan[m.id]) m.job = plan[m.id]; const b = document.getElementById('famGo'); if (b) b.click(); },
  go() { $('go').click(); S.introT = 99; update(0.01); }, snap(n = 240) { const m = S.mode; if (m === 'title' || m === 'intro') S.mode = 'hold'; for (let i = 0; i < n; i++) view(); S.mode = m; }, info() { renderer.render(scene, cam); const r = renderer.info.render; return { calls: r.calls, tris: r.triangles }; }, view(n) { S.view = n; }, step(sec) { for (let i = 0; i < sec * 30; i++) update(1 / 30); },
  next() { const b = document.querySelector('#ov button'); if (b && $('ov').style.display !== 'none') b.click(); },
  tap() { S.rhyTap = true; }, rhy() { return { on: RHY.on, ph: RHY.ph, cool: RHY.cool, kind: RHY.kind }; }, HOUSE_LABEL, afterYears2, preFamChoice, knocks() { return S.knocks; }, LIFTB, hwaRig,
  enterSan, sanArrive, sanTasks, openFree, openYb, get SANG() { return SANG; }, SAN_P, SAN_HOME, SAN_DOOR, MW_AT, TEACH_AT, writeAt, writeWho, LABEL_BASE, YG,
  startGen2, stopCard, choose(k) { const b = (k && document.querySelector(`#chc .chc[data-k="${k}"]:not(.off)`)) || document.querySelector('#chc .chc.def:not(.off)') || document.querySelector('#chc .chc:not(.off)') || document.querySelector('#chc .cok'); if (b) b.click(); return b ? b.dataset.k : null; }, get choiceKeys() { return [...document.querySelectorAll('#chc .chc')].map((b) => (b.classList.contains('off') ? '-' : '') + b.dataset.k); }, jday, isJang, barleyAt, bPlot, boats: BOATS, merchant, porters, passGang, PORTG,
  const: { HOME, GRAN, SEED, NURS, TOBS, DOOR, BO, LORD, TOWN, GWE, PAPER, OX, CLOTH, NEXT, PORT, PEDD, SLEN, P_OX, P_NB, P_LORD, P_PAPER, PMKT, MERCH, BSEED, PASSG, PASS, LIFT, DRESS, PAYT, TALP, JEONP, SEONBI_P, GIVE, RATION, SHOPP, GATE_OUT, HWA, C4 } };
