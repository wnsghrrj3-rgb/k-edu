// 편의점 여덟 단계의 이름. 선생님 · 가정 화면이 같이 쓴다. 그림은 img/steps/s1~s8.jpg
// 이름에 물건을 못 박지 않는다(살 것은 서른 가지쯤이다). 물건 이름이 들어간 글은 stepName 으로 짓는다: 「초코 우유 찾으러 가기」
export const STEPS = ['살 것 보기', '문 열고 들어가기', '살 것 찾으러 가기', '살 것 집기', '줄 끝에 서기', '차례 기다리기', '계산대에 올려놓기', '돈 내고 인사하기'];
export const stepName = (n, item = '') => (item && (n === 3 || n === 4) ? STEPS[n - 1].replace('살 것', item) : STEPS[n - 1]);
// 도움: 0 혼자 · 1 밝힘 · 2 안내 · 3 본보기. 화면에는 모양과 낱말로만 보인다
export const HELP = ['혼자', '살짝 알려 줌', '길을 알려 줌', '친구가 먼저 보여 줌'];
// 텃밭 가꾸기: 날의 이름과 단계의 이름. 그림은 scenes/garden/img/step_<id>.jpg
export const GARDEN_DAY = [null, '심는 날', '살피는 날', '잡초 뽑는 날', '물 안 주는 날', '벌레 보는 날', '따는 날'];
export const GARDEN_STEP = { tools: '도구 들기', dig: '흙 파기', seed: '씨 넣기', cover: '흙 덮기', water: '물 주기', home: '도구 제자리', wash: '손 씻기', look: '살펴보기', weed: '잡초 뽑기', nowater: '물 주지 않기', bug: '벌레 보기', pick: '열매 따기', rinse: '열매 씻기' };
export const GARDEN_HELP = ['혼자', '할 곳을 밝혀 줌', '발자국과 짧은 말', '친구가 먼저 보여 줌'];
// 병원에서 진찰 받기: 단계의 이름. 그림은 scenes/clinic/img/step_<id>.jpg
export const CLINIC_STEP = { checkin: '접수하기', wait: '기다리기', enter: '들어가기', sit: '앉아서 인사', steth: '숨소리 듣기', light: '입 벌리기', thermo: '열 재기', bye: '인사하고 나오기' };
export const CLINIC_HELP = ['혼자', '누를 곳을 밝혀 줌', '발자국과 짧은 말', '본보기를 보여 줌'];
// 횡단보도 건너기: 단계의 이름. 그림은 scenes/crossing/img/step_1~8.jpg
export const CROSSING_STEP = { stop: '멈추기', signal: '신호등 보기', wait: '기다리기', green: '초록 불 보기', left: '왼쪽 보기', right: '오른쪽 보기', cross: '건너기', arrive: '인도로 올라서기' };
export const CROSSING_HELP = ['혼자', '할 곳을 밝혀 줌', '발자국과 짧은 말', '친구가 먼저 보여 줌'];
// 미용실에서 머리 자르기: 단계의 이름. 그림은 scenes/haircut/img/step_<id>.jpg
export const HAIRCUT_STEP = { greet: '들어가서 인사', wait: '기다리기', sit: '의자에 앉기', cape: '가운 두르기', spray: '머리 적시기', cut: '가위로 자르기', clip: '기계로 다듬기', bye: '털고 인사하기' };
export const HAIRCUT_HELP = ['혼자', '누를 곳을 밝혀 줌', '발자국과 짧은 말', '본보기를 보여 줌'];
// 버스 타고 가기: 단계의 이름. 그림은 scenes/bus/img/step_<id>.jpg (자리가 없는 날의 「자리에 앉기」는 step_hold.jpg)
export const BUS_STEP = { wait: '기다리기', num: '번호 보기', board: '멈추면 타기', card: '카드 찍기', seat: '자리에 앉기', ride: '타고 가기', bell: '벨 누르기', off: '멈추면 내리기' };
export const BUS_HELP = ['혼자', '누를 곳을 밝혀 줌', '발자국과 짧은 말', '어른이 손으로 알려 줌'];
