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
  yourTurn: '이제 네 차례!',
  review: '아까 했던 것도 해 볼까?',
  alone: '이번엔 혼자 해 볼까?',
  cheers: ['좋아!', '그렇지!', '우아!'],
  slip: '다시 해 볼까?',
  side: '한 번 더 해 볼까?',
  sprout: '오늘 많이 했다! 내일 또 하자.',
  piece: '조각 하나!',
  boss: '다 모았다! 그림이 살아났어!',
  tomorrow: '내일 또 하자!',
  cert: '이거 봐! 우리가 해냈어!',
  hatch: '안녕! 나 깨어났어!',
  grow: '나 이만큼 컸어!',
  wear: '뭐가 좋을까?',
  flower: '꽃이 폈네!',
  quit: '그만할까?',
  soon: '곧 만나요!',
  // 짧은 설명(40번 문서 20절): 화면마다 들어오자마자 한 마디
  tapIsle: '섬을 눌러 봐!',
  hereToday: '오늘은 여기야!',
  tapMe: '눌러 봐!',
};
// 영어 섬에서 단짝이 하는 영어 말
export const EN = { hello: 'Hello!', bye: 'Bye!' };
// 부모 기록의 「목소리 들어 보기」가 들려주는 것
export const LISTEN = { ko: ['아', '어', '그', '느'], en: ['dog', 'cat'] };
// 어른에게 — 글 한 줄(/kids/ 맨 아래 띠. 첫 차시를 마칠 때까지만)
export const NO_EN = '이 기기에는 영어 음성이 없어요. 영어 섬은 영어 음성이 있는 기기에서 열려요.';      // 어른에게 한 줄(40번 3절)
export const ADULT_BAND = '초등 입학 전 아이가 혼자 놀면서 한글 · 수 · 영어를 익히는 곳이에요. 소리를 켜고 아이에게 건네주세요.';
// 설명과 함께 보기(?guide=1)의 두 줄 자막: 걸음마다 한 벌 [지금 하는 일, 이렇게 만든 이유]
export const GUIDE = {
  review: ['앞에서 배운 것을 한 문제 다시 합니다', '오늘 것을 다 한 뒤에 되풀이해야 헷갈리지 않고 남습니다'],
  demo: ['단짝이 나와 「잘 봐!」 하고, 손 그림이 한 문제를 끝까지 해 보입니다', '글을 몰라도 무엇을 할지 알 수 있습니다'],
  together: ['아이가 하고, 멈추면 손 그림이 도와줍니다', '틀려도 꾸짖지 않고 이끕니다'],
  alone: ['도움 없이 세 문제를 합니다', '셋 가운데 둘을 혼자 해내면 다음으로 갑니다'],
  gather: ['별과 퍼즐 조각을 받습니다', '해낸 것이 눈에 보이게 쌓입니다'],
};
// 받침이 있으면 「이야」, 없으면 「야」
export function josa(name, a = '이야', b = '야') { const c = (name || '').charCodeAt((name || '').length - 1); if (c >= 0xac00 && c <= 0xd7a3) return (c - 0xac00) % 28 ? a : b; return b; }
export function line(key, name = '') {
  let t = LINES[key]; if (Array.isArray(t)) t = t[0];
  return String(t || '').replace('{이름}{야}', name + josa(name)).replace('{이름}', name);
}
// 소리 이름 여덟(이름 붙이기의 풍선)
export const NAMES = ['토리', '몽글', '새싹', '콩이', '별이', '구름', '보리', '달이'];
