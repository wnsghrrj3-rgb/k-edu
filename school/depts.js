/* 부서와 부서별 업무 목록 — 여기에 적은 것이 모든 선생님 화면에 똑같이 보인다(공유).
   업무를 더할 때는 해당 부서 items 에 {title, desc, href} 한 줄을 더한다. href 가 없으면 「준비 중」으로 보인다.
   parent:true 는 학부모가 보는 화면 — 부서 화면에 「학부모용 링크 복사」 단추가 붙는다. 학부모 화면에는 교사 화면으로 가는 길을 두지 않는다. */
window.SCHOOL_DEPTS=[
  {key:'gyomu',name:'교무업무부',items:[
    {title:'출근명부',desc:'앱에 들어오면 한 달 표에 저절로 표시되고, 교감이 확인합니다',href:'/school/attend/'},
    {title:'학교 일지',desc:'일직·숙직 일지를 적고 인쇄합니다. 지난 날 일지도 넘겨 봅니다',href:'/school/ilji/'},
    {title:'한 해 행사와 할 일',desc:'세 해 학사력의 행사와 올해 짐작 날짜, 행사별 할 일',href:'/school/year/'}]},
  {key:'after',name:'방과후부',items:[
    {title:'방과후 관리',desc:'신청 승인, 대기 자리 주기, 환불 날짜, 반별 현황, 신청 코드',href:'/school/after/staff.html'},
    {title:'방과후 신청 화면',desc:'학부모가 신청 코드로 들어와 신청하는 화면',href:'/school/after/',parent:true}]},
  {key:'jinro',name:'진로교과부',items:[]},
  {key:'yeongu',name:'연구부',items:[
    {title:'주간 학습 계획',desc:'지난해 같은 주를 불러와 날짜를 올해에 맞추고, 고쳐서 인쇄합니다',href:'/school/weekly/'},
    {title:'수학박사',desc:'화·목 문제지를 진도에 맞춰 뽑고, 고친 뒤 인쇄하거나 아이들에게 보냅니다',href:'/school/mathdr/'},
    {title:'아이들에게 보낸 것',desc:'크롬북으로 푼 결과와 저절로 된 채점, 학부모에게 보낼 주소',href:'/school/quiz/'}]},
  {key:'anjeon',name:'안전생활부',items:[
    {title:'주번일지',desc:'주번이 돌아가며 적고, 안전생활부장, 교감, 교장 차례로 결재합니다',href:'/school/jubeon/'}]},
  {key:'jeongbo',name:'정보부',items:[]},
  {key:'gwahak',name:'과학부',items:[]}
];
/* 정기 제출 — 매주·매달 내는 것. 낸 것은 학년부장 → 교감 → 교장 차례로 검토한다(/school/submit/).
   book:true 는 파일 대신 기록부 화면(/school/book/)에서 바로 적어 낸다.
   나이스 출석부는 근거 자료(원본 서류)를 함께 붙여 내야 해서 여기 넣지 않는다 — 종이로 낸다(준호 2026-12-29).
   더할 때는 {key(영어 소문자), title, every:'week'|'month', dept} 한 줄. key 는 한번 정하면 바꾸지 않는다(이미 낸 것과 이어지는 열쇠). */
window.SCHOOL_SUBMITS=[
  {key:'dajigi',title:'다지기 계산학습 결과',every:'week',dept:'yeongu',book:true},
  {key:'mathdr',title:'수학박사 결과',every:'week',dept:'yeongu',book:true},
  {key:'intl',title:'국제이해교육(영어) 출석부',every:'month',dept:'after'},
  {key:'merit',title:'상벌점 통계표',every:'month',dept:'anjeon'}
];
window.SCHOOL_SUBMITS.forEach(function(s){var d=window.SCHOOL_DEPTS.filter(function(x){return x.key===s.dept})[0];
  if(d)d.items.push({title:s.title+' 제출',desc:(s.every==='week'?'매주':'매달')+' 냅니다. 학년부장, 교감, 교장 차례로 검토합니다',href:'/school/submit/?item='+s.key})});
/* 내 업무 — 처음 설정(/school/setup/)에서 선생님이 자기가 맡은 것을 고른다. 고른 것만 처음 화면 「내 업무」와 「내가 할 것」에 뜬다.
   지금 앱에 들어 있는 것만 적는다(준호 2026-12-31). 출근명부와 학교 일지는 모든 선생님 것이라 고르지 않고 처음 화면 왼쪽 위에 늘 둔다.
   submit 은 정기 제출 열쇠(SCHOOL_SUBMITS 의 key). key 는 한번 정하면 바꾸지 않는다(저장된 고름과 이어지는 열쇠). */
window.SCHOOL_MYTASKS=[
  {key:'dajigi',title:'다지기 계산학습 결과',when:'매주',href:'/school/book/?k=dajigi',submit:'dajigi'},
  {key:'mathdr',title:'수학박사 결과',when:'매주',href:'/school/book/?k=mathdr',submit:'mathdr'},
  {key:'mathsheet',title:'수학박사 문제지',when:'화·목',href:'/school/mathdr/'},
  {key:'weekly',title:'주간 학습 계획',when:'매주 · 학년부장',href:'/school/weekly/'},
  {key:'intl',title:'국제이해교육(영어) 출석부',when:'매달',href:'/school/submit/?item=intl',submit:'intl'},
  {key:'merit',title:'상벌점 통계표',when:'매달',href:'/school/submit/?item=merit',submit:'merit'},
  {key:'jubeon',title:'주번일지',when:'내 차례인 주',href:'/school/jubeon/'},
  {key:'after',title:'방과후 관리',when:'방과후 담당',href:'/school/after/staff.html'}
];
