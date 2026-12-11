// 어린이 차림이 말하는 것 전부(차시 밖과 겉). 차시 안의 말은 차시 자료(kids/data)에 있다.
// 아이를 부르는 이름은 쓰지 않는다(아이 이름을 받지 않는다). {이름} 은 단짝의 이름이다.
export const LINES = {
  pickEgg: '알을 하나 골라 봐!',
  askName: '이름을 지어 줄까?',
  named: '{이름}! 반가워. 우리 같이 놀자!',
  hello: '{이름}{야} 안녕!',
  helloBuddy: '안녕! 나 {이름}{야}.',
  missed: '보고 싶었어!',
  demo: '잘 봐!',
  alone: '이번엔 혼자 해 볼까?',
  cheers: ['좋아!', '그렇지!', '우아!'],
  slip: '다시 해 볼까?',
  side: '한 번 더 해 볼까?',
  sprout: '오늘 많이 했다! 내일 또 하자.',
  piece: '조각 하나!',
  boss: '다 모았다! 그림이 살아났어!',
  hatch: '안녕! 나 깨어났어!',
  grow: '나 이만큼 컸어!',
  wear: '뭐가 좋을까?',
  flower: '꽃이 폈네!',
  quit: '그만할까?',
  soon: '곧 만나요!',
};
// 받침이 있으면 「이야」, 없으면 「야」
export function josa(name, a = '이야', b = '야') { const c = (name || '').charCodeAt((name || '').length - 1); if (c >= 0xac00 && c <= 0xd7a3) return (c - 0xac00) % 28 ? a : b; return b; }
export function line(key, name = '') {
  let t = LINES[key]; if (Array.isArray(t)) t = t[0];
  return String(t || '').replace('{이름}{야}', name + josa(name)).replace('{이름}', name);
}
// 소리 이름 여덟(이름 붙이기의 풍선)
export const NAMES = ['토리', '몽글', '새싹', '콩이', '별이', '구름', '보리', '달이'];
