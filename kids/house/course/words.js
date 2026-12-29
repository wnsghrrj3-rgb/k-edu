// 사물 낱말 108 — 81번 4-1 표. 묶음마다 열두 가지. 카드 그림은 card.<열쇠>
const T = `1|집 안|cup 컵,spoon 숟가락,chair 의자,bed 침대,door 문,clock 시계,sock 양말,shoe 신발,hat 모자,pants 바지,bag 가방,umbrella 우산
2|먹을 것|bread 빵,milk 우유,apple 사과,banana 바나나,water 물,egg 달걀,cheese 치즈,grapes 포도,cucumber 오이,carrot 당근,strawberry 딸기,sweet_potato 고구마
3|동물|dog 강아지,cat 고양이,duck 오리,rabbit 토끼,bird 새,fish 물고기,bear 곰,lion 사자,elephant 코끼리,butterfly 나비,frog 개구리,pig 돼지
4|탈것|car 자동차,bus 버스,train 기차,airplane 비행기,boat 배,bike 자전거,truck 트럭,fire_truck 소방차,taxi 택시,helicopter 헬리콥터,ambulance 구급차,rocket 로켓
5|몸|eye 눈,nose 코,mouth 입,ear 귀,hand 손,foot 발,head 머리,tummy 배,leg 다리,arm 팔,teeth 이,tail 꼬리
6|날씨와 자연|sun 해,moon 달,star 별,rain 비,snow 눈,cloud 구름,tree 나무,flower 꽃,wind 바람,rainbow 무지개,mountain 산,sea 바다
7|동네와 일하는 사람|house 집,bakery 빵집,park 공원,market 시장,hospital 병원,school 학교,baker 제빵사,doctor 의사,teacher 선생님,firefighter 소방관,police_officer 경찰관,mail_carrier 우체부
8|놀이와 장난감|ball 공,doll 인형,block 블록,balloon 풍선,swing 그네,slide 미끄럼틀,kite 연,drum 북,crayon 크레파스,book 책,robot 로봇,bubble 비눗방울
9|색과 모양|red 빨강,yellow 노랑,blue 파랑,green 초록,orange 주황,pink 분홍,white 하양,black 검정,circle 동그라미,triangle 세모,square 네모,heart 하트`;
export const GROUPS = {}, WORDS = {};
T.split('\n').forEach((l) => { const [g, n, w] = l.split('|'); GROUPS[g] = { id: +g, name: n, words: [] }; w.split(',').forEach((x) => { const [k, ko] = x.split(' '); GROUPS[g].words.push(k); WORDS[k] = { k, ko, en: k.replace('_', ' ').replace(/^./, (c) => c.toUpperCase()), g: +g }; }); });
export const ko = (k) => WORDS[k].ko, en = (k) => WORDS[k].en;
const last = (w) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 ? c % 28 : -1; };
// 조사 붙이기: j('사과', '를') → 사과를 / j('빵', '를') → 빵을
const JO = { '는': ['은', '는'], '를': ['을', '를'], '가': ['이', '가'], '와': ['과', '와'], '야': ['이야', '야'], '로': ['으로', '로'], '랑': ['이랑', '랑'] };
export const j = (w, p) => { const b = last(w); return w + JO[p][b > 0 && !(p === '로' && b === 8) ? 0 : 1]; };
export const KNUM = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
export const ENUM = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
export const ORD = ['', '첫째', '둘째', '셋째', '넷째', '다섯째'];
