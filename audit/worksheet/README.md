# 케이학습지 전수 점검 (2026-12-15)

화면에 보이는 교과서판 문항(lesson_basic · lesson_challenge · unit_review, 바꾼 문제 포함)을 학년 → 과목 → 단원 차례로 모두 검사한 도구.
문항 저장소는 `kedu/worksheet/data/*.json`. 결과표는 handoff `audit/케이학습지점검-20261215/`.

## 다시 돌리기 (모두 0 이어야 함)

```
node audit/worksheet/scan.js              # 정해진 규칙 검사 → out/findings.json (A 0 이어야 함, B 는 읽어 볼 후보)
node audit/worksheet/numjosa.js           # 수 뒤 조사(3이에요/3예요 …)
node audit/worksheet/unitjosa.js          # 단위 뒤 조사(kg이면 · 명으로 …)
node audit/worksheet/gen_literal.js --dry # 낱말 오탈자 규칙
node audit/worksheet/gen_echo.js          # 해설이 정답 말에 「예요」를 바로 붙여 깨진 것
node audit/worksheet/round_check.js       # 올림 · 버림 · 반올림 다시 계산
node audit/worksheet/charcount_check.js   # 「N 글자로」 · □ 칸 수와 정답 글자 수
node audit/worksheet/verify_fixes.js      # 고침 목록이 모두 문항에 들어갔는지
FUZZ=2 node kedu/worksheet/tools/check_sets.js
```

## 고친 방법

- `fixes/<단원>.json` — 고침 한 줄 = { set, seq, alt, path, from, to, why, src }. `apply_fixes.js <목록>` 로 넣는다(지금 글에 from 이 있어야만 바꿈, 파일 꼴은 그대로).
- `hand_edits.js` — 글자가 아닌 그림 수치 고침(생활 계획표 · 버스 그림 개수).
- `allow_A.json` — scan.js 의 A 가운데 일부러 그렇게 쓴 것(틀린 식 찾기, 빈칸 식).

## 읽기 검토

- `dump.js` 로 단원별 글을 펼치고(out/dump, 저장 안 함) `REVIEW_PROMPT.md` 대로 읽은 결과가 `out/sem/job_NN.jsonl`.
- 사람이 내린 판정은 `out/decisions.jsonl` (fix = 고침 · judge = 판단 대기 · reject = 오류 아님). `pending.js` 는 판정 없는 줄.
- 손으로 고칠 때 `mfix.js 'set#seq[~alt]' 'path' 'from' 'to' 'why'`, 판정 기록은 `judge.js`, 도우미 제안 그대로 받기는 `accept.js`.
