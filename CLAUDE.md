# K-edu (keduclass.com) — Claude Code 작업 규칙

준호(초등교사)가 혼자 만드는 K-edu. 2026-11-09부터 Claude Code(데스크톱)에서 이어 감.

## 폴더
- 작업 폴더 = `C:\Users\KST26\Desktop\지도서` (지도서 PDF·zip 들). **지도서 파일은 건드리지 않는다**(읽기만).
- 그 안에 `k-edu/`(이 저장소, github.com/wnsghrrj3-rgb/k-edu) · `handoff/`(github.com/wnsghrrj3-rgb/handoff).
- 지금 트랙 = **교과서판 2학기**. 현황판 = `handoff/STATUS-kedu-textbook2.md`. 짝 = `handoff/STATUS-kedu-worksheet.md`(허브·엔진 잠금) + `-g12`·`-g34`·`-g56`, `handoff/kedu/케이학습지_3종_설계_v2.md`.
- 시작할 때 handoff·k-edu 둘 다 `git pull`, 푸시 직전 `git pull --rebase`.

## 교과서판 작업 규칙 (준호 2026-11-09)
- 모든 교과서판 문항은 반드시 **지도서의 해당 단원을 직접 열어 읽고**, 그 내용을 근거로 만든다. 기존 문항이나 기억에 기대어 만들지 않는다.
- 해당 단원 지도서가 폴더에 없으면 만들지 말고 현황판에 「지도서 없음」으로 적고 다음 단원으로 넘어간다.
- 범위는 **2학기만**. 1학기는 이번에 하지 않는다.
- 현황판에 있는 2학기 단원 전부를, 모든 학년대에 걸쳐 **현황판 차례대로 단원 하나씩** 진행한다.
- 단원마다 순서: **케이학습지 → 케이티처 대조 → 대표 활동**. 이미 진행된 층은 건드리지 않는다.
- **2단계(2026-11-10 준호)**: 대조·보탬만 했던 단원의 케이티처는 **지도서 직행으로 다시 짓는다**(본보기 `gen_g6s2_math_u1.js`). 옛 data·생성기는 `kedu/teacher/archive/neutral/` 로 복사해 보관(지우지 않음, 무대에서만 빠짐). 대상·절차 = handoff `STATUS-kedu-textbook2.md` 「2단계」 · `kedu/textbook2/_단원절차_ClaudeCode.md` §5.
- 기존 문항은 지우거나 덮지 않는다. 교과서와 다르게 지어 만든 기존 문항은 그대로 두고 교과서판(`tb_`)을 추가로 만든다(옛 세트는 「응용」 칸). 이미 교과서대로 된 부분은 손대지 않는다.
- 교과서 그림을 그대로 옮기지 말고, 교과서 곳곳의 자세한 내용과 활동을 빠짐없이 반영한다. 작가 작품(동시·동화) 본문은 몇 줄 인용까지만.
- 5-2·6-2 수학 지도서는 「공통자료」라고 적힌 파일이다. 1-2·2-2 수학 지도서는 zip(쪽 이미지).
- 교사 화면에 `u1`·`L01` 같은 영어 코드를 보이지 않게 말로 풀어 쓴다(「1단원」「2차시」).
- 단원 하나 끝날 때마다 점검(게이트) → k-edu와 handoff 둘 다 커밋·푸시, 현황판 갱신.
- 막히면 현황판에 적고 다음 단원으로 넘어간다. 준호 손이 필요한 일(SQL 실행 등)은 현황판 「✋ 준호 손 대기」 칸에 모은다.
- 준호에게 묻지 말고 끝까지 진행한다. 보고는 한 줄로, 단원은 「3단원」처럼 쓴다.
- 기준은 「아주 제대로 멋지게」. 양 늘리기보다 깊이 있고 다양한 문항.

## 진행 방식 (준호 2026-11-09 추가)
- 멈추지 말고 끝까지. 한 단원이 끝나면 커밋·푸시·현황판 갱신 후 **보고 없이 바로 다음 단원**.
- 확인받거나 질문하지 않는다. 애매하면 가장 나은 쪽으로 정하고 현황판에 그 결정을 한 줄 적는다.
- 멈춰도 되는 때는 현황판의 2학기 단원이 모두 끝났거나 건너뛴 상태일 때뿐. 대화가 정리되면 현황판과 이 파일을 다시 읽고 이어 간다.
- 다 끝나면 마지막에만 한 줄로 보고.
- 절차서 = `handoff/kedu/textbook2/_단원절차_ClaudeCode.md`. 단원 하나씩 하위 에이전트에 맡기고 결과(게이트 숫자·diff)를 검증해도 된다. 공용 파일(_lesson_map·_concepts·_CATALOG)을 쓰는 단계는 한 번에 한 단원만.

## 교과서판 기술 메모
- 세트 이름 = `tb_` + 옛 접두(예 `tb_g2_2_math_u1_L02_basic`), kind 는 평소대로. 옛 세트 → `python3 kedu/worksheet/tools/tb_flip.py <접두> --write`.
- 검사: `FUZZ=200 node kedu/worksheet/tools/check_sets.js tb_<접두>` · `FUZZ=5` 전체(실패 0만 봄) · `tests/test_kedu_worksheet_apply.js` · build · report.
- 시드: `python3 kedu/worksheet/tools/sets_to_seed.py tb_<접두>` (+ 옛 접두 갈래 갱신).
- 지도서 글자본은 `handoff/지도서/<과목><학년-학기>_<N>단원_지도서_text.txt` 로 남겨 다음에 다시 뽑지 않게.
- 공용 엔진(play.html·check_sets.js·sets_to_seed.py·build.html·tests)을 고칠 때는 허브 「공용 엔진 잠금」 규칙.

## 검수단 (준호 2026-12-22)
- 준호가 모든 것을 직접 눌러 보고 풀어 볼 수 없어 만든 판단 층. **준호가 「검수 실행해」「검수단 실행해」라고 하면 `/inspect` 를 그대로 돈다**(`.claude/commands/inspect.md`). 뒤에 대상을 붙이면 그것(「검수 실행해 자석 핀볼」「검수 실행해 5학년 1학기 수학」), 안 붙이면 `audit/panel/차례.md` 의 다음 것(최근에 만든 것부터 — 자기주도·케이티처·학습지는 다른 채팅에서 다시 올리는 중이라 차례에서 뺐다). **「검수 실행해 전부」면 차례를 끝까지 알아서 돈다** — 묻지 않고, 대상마다 판정·장부·푸시, 끝에 모음 한 장(「전부 — 시간 탐험대부터」처럼 먼저 볼 것을 붙일 수 있다).
- 이름은 **케이검수단**. 클로드 코드를 `k-edu` 폴더에서 열었으면 `/inspect` 와 하위 에이전트 셋이 바로 잡힌다. 그 위 폴더(`지도서`)에서 열었으면 `k-edu/.claude/commands/inspect.md` 를 읽고 그 글대로 돈다(거기에 그 경우의 방법이 적혀 있다).
- 걸음: 손(브라우저로 눌러 보기) → 아이 셋(답지 없이 직접 풀기) → 교육자 여섯 자리(따로 판단) → 판정 한 장(작동 판정 + 나아갈 방향 셋). 규칙 = `audit/panel/역할.md` · `기준.md`. 판정과 장부는 `handoff/audit/검수/` · `handoff/audit/검수_장부.md`.
- 검수단은 고치지 않는다. 판정을 보고 준호가 「고쳐」라고 한 것만 고친다. 준호가 판정에 고개를 저으면 `audit/panel/기준.md` 에 한 줄 보탠다.
- 화면(`audit/walk/config.json` 의 roots)을 새로 만들거나 고쳤으면, 준호에게 보고하기 전에 `node audit/walk/walk.mjs --changed` 를 돌려 「막힘」이 없는지 본다. 새 화면에는 그 폴더에 `inspect.json` 대본(끝까지 한 판 가는 차례)을 같이 둔다.
- 교과서판·학습지 양산 흐름에는 끼워 넣지 않는다(그쪽은 기존 게이트 그대로).

## 이 PC 도구 경로
- Blender 5.3.0 (winget `BlenderFoundation.Blender`, 2026-11-17 설치): `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe` — PATH 에 없음. Git Bash 에서는 `"/c/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --python <script.py>` 로 화면 없이 실행.

## 모둠 놀이판 (준호 2026-12-22)
- 태블릿으로 여럿이 하는 놀이(`/kple/pad/`). 준호가 「놀이판 돌려」「놀이판 다음 돌려」「놀이판 나머지 돌려」라고 하면 `handoff/kple/pad/모둠놀이판_절차_ClaudeCode.md` 를 처음부터 읽고 `handoff/kple/pad/장부.md` 에서 「됨」이 아닌 첫 칸부터 이어 간다.
- 케이플 코어 · 케이플 뿌리 파일 · 케이모션 엔진 · 수학 놀이터 파일은 고치지 않는다. 새 파일은 `kple/pad/` 아래에만.
- 커밋에는 이 묶음이 손댄 파일만 넣는다(경로를 짚어 `git add`).
