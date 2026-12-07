// 3차 영역에서 쓰는 기본 카드. 글자는 항상 그림과 같이 보인다.
// bg: 카드 바탕색(기분 카드는 카드마다 다르게, 채도 낮은 색)
window.CARDS = {
  // 기분 (정답 없음). 'unknown'(모르겠어요)은 프로필과 상관없이 항상 같이 나온다.
  moods: [
    { id: 'good',   text: '좋아요',   symbol: 'mood-good',   bg: '#FCF0D4' },
    { id: 'okay',   text: '괜찮아요', symbol: 'mood-okay',   bg: '#D9F2EA' },
    { id: 'upset',  text: '속상해요', symbol: 'mood-upset',  bg: '#E3EAFA' },
    { id: 'angry',  text: '화나요',   symbol: 'mood-angry',  bg: '#FBE2DE' },
    { id: 'scared', text: '무서워요', symbol: 'mood-scared', bg: '#DDF2FB' },
    { id: 'tired',  text: '피곤해요', symbol: 'mood-tired',  bg: '#E9ECF2' }
  ],
  moodUnknown: { id: 'unknown', text: '모르겠어요', symbol: 'mood-unknown', bg: '#F8EEE4' },
  // 하고 싶은 것
  wants: [
    { id: 'rest',  text: '쉬고 싶어요',       symbol: 'want-rest' },
    { id: 'help',  text: '도와주세요',        symbol: 'want-help' },
    { id: 'alone', text: '혼자 있고 싶어요',  symbol: 'want-alone' },
    { id: 'talk',  text: '이야기하고 싶어요', symbol: 'want-talk' },
    { id: 'fine',  text: '괜찮아요',          symbol: 'mood-okay' }
  ],
  // 몸과 주변 (프로필에서 켤 때만)
  body: [
    { id: 'noisy',  text: '시끄러워요',         symbol: 'body-noisy' },
    { id: 'bright', text: '눈이 부셔요',        symbol: 'body-bright' },
    { id: 'hurt',   text: '아파요',             symbol: 'body-hurt' },
    { id: 'hungry', text: '배고파요',           symbol: 'body-hungry' },
    { id: 'toilet', text: '화장실 가고 싶어요', symbol: 'body-toilet' },
    { id: 'hot',    text: '더워요',             symbol: 'body-hot' }
  ]
};

// 프로필 설정에 따라 첫 화면에 보일 기분 카드(모르겠어요 빼고)
window.CARDS.moodsFor = function (s) {
  var all = CARDS.moods;
  var n = [2, 4, 6].indexOf(s.moodCount) >= 0 ? s.moodCount : 6;
  if (n >= all.length) return all.slice();
  var chosen = all.filter(function (m) { return (s.moodCards || []).indexOf(m.id) >= 0; });
  // 고른 카드가 모자라면 앞에서부터 채운다
  all.forEach(function (m) { if (chosen.length < n && chosen.indexOf(m) < 0) chosen.push(m); });
  return all.filter(function (m) { return chosen.slice(0, n).indexOf(m) >= 0; });
};
