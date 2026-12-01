"""핸드오프 자료(kedu/english/world/learn_v1.js — 배움: 사다리 · 세 판 · 다시 만나기)를 world/data/learn.js 로 옮긴다. 끝의 내보내기 줄만 ES 모듈 꼴로 바꾼다.
쓰기:   python3 tools/sync_learn_data.py <handoff 폴더>          → data/learn.js 를 다시 쓴다
견주기: python3 tools/sync_learn_data.py <handoff 폴더> --check  → 다르면 1 로 끝난다(묶음마다 돌린다)"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'data', 'learn.js')
NL = chr(10)
src = open(os.path.join(sys.argv[1], 'kedu', 'english', 'world', 'learn_v1.js'), encoding='utf-8').read().replace(chr(13) + NL, NL)
i = src.rindex('module.exports = '); body = src[i + len('module.exports = '):].strip().rstrip(';')
head = ('/* 이 파일은 핸드오프 자료 kedu/english/world/learn_v1.js 를 그대로 옮긴 것이다(맨 끝 내보내기 줄만 ES 모듈 꼴). 손으로 고치지 않는다 —' + NL
        + ' * 자료를 고치고 tools/sync_learn_data.py 로 다시 옮긴다. 사다리 · 판(2판 · 3판) · 수레의 낱말 · 부탁 · 문장 · 수치는 여기서만 읽는다. */' + NL)
out = head + src[:i] + 'export const LEARN = ' + body + ';' + NL + 'export default LEARN;' + NL
if '--check' in sys.argv:
    same = os.path.exists(OUT) and open(OUT, encoding='utf-8').read().replace(chr(13) + NL, NL) == out
    print('같다' if same else '다르다'); sys.exit(0 if same else 1)
open(OUT, 'w', encoding='utf-8', newline=NL).write(out); print('옮김', os.path.normpath(OUT))
