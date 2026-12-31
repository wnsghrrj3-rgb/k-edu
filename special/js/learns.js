// 장면마다: 이름 · 그림 · 단계의 이름 · 「배우는 것」 쉬운 말 세 줄(지하철 묶음 설계 2.2). 「오늘 한 것 한 장」(today/)이 읽는다.
// 교육과정의 문장과 번호는 적지 않는다(고시 원문과 대조할 수 있을 때 따로 한다). 쉬운 말로만 적는다.
import { SUBWAY_STEP } from './subway_words.js?v=1';
import { STEPS, GARDEN_STEP, CLINIC_STEP, CROSSING_STEP, HAIRCUT_STEP, BUS_STEP } from './steps.js?v=6';
export const SCENES = {
  store: { name: '편의점에서 물건 사기', pic: 'img/piece_store.jpg', step: (s) => STEPS[(s.n || 1) - 1], learn: ['살 것을 스스로 고른다', '그림 목록을 보고 차례로 담는다', '모자라지 않게 낸다'] },
  bus: { name: '버스 타고 가기', pic: 'img/piece_bus.jpg', step: (s) => BUS_STEP[s.id], learn: ['우리 버스를 번호로 알아본다', '버스가 멈춘 뒤에 타고 내린다', '내릴 곳 앞에서 벨을 한 번 누른다'] },
  subway: { name: '지하철 타고 가기', pic: 'img/piece_subway.jpg', step: (s) => SUBWAY_STEP[s.id], learn: ['가는 곳 카드와 방향 판을 견줘 우리 방향을 고른다', '내리는 사람이 다 내린 뒤에 탄다', '문 위의 띠를 보고 내릴 역에서 내린다'] },
  garden: { name: '텃밭 가꾸기', pic: 'img/piece_garden.jpg', step: (s) => GARDEN_STEP[s.id], learn: ['차례대로 심고 돌본다', '날마다 달라진 것을 살펴본다', '쓴 도구를 제자리에 둔다'] },
  clinic: { name: '병원에서 진찰 받기', pic: 'img/piece_clinic.jpg', step: (s) => CLINIC_STEP[s.id], learn: ['차례를 기다린다', '진찰 받는 차례를 미리 안다', '힘들 때 「잠깐만요」 하고 말한다'] },
  crossing: { name: '횡단보도 건너기', pic: 'img/piece_crossing.jpg', step: (s) => CROSSING_STEP[s.id], learn: ['길 앞에서 멈춘다', '초록 불을 기다린다', '왼쪽과 오른쪽을 살피고 건넌다'] },
  haircut: { name: '미용실에서 머리 자르기', pic: 'img/piece_haircut.jpg', step: (s) => HAIRCUT_STEP[s.id], learn: ['차례를 기다린다', '머리 자르는 차례를 미리 안다', '가만히 앉아 있는다'] },
};
// 장면의 차림(편의점 틀을 쓰는 다른 가게처럼)은 scene + ':' + kind 로 따로 적을 수 있다
export const sceneOf = (run) => SCENES[run.scene + (run.kind ? ':' + run.kind : '')] || SCENES[run.scene] || null;
