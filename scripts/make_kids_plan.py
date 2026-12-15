# 놀이 지도의 차시 목록 kids/data/plan.json 을 과목 설계 v2 의 표에서 한 번 만든다.
#   python scripts/make_kids_plan.py <handoff/kedu/kids 폴더>
# 수학 · 국어는 단계마다 차시 표가 있다. 영어는 1구간(E001~E030)만 차시 표가 있고, 그 뒤는 묶음 표 + 구간의 계단으로 만든다(30번 문서 4절).
import json, re, sys, pathlib
src = pathlib.Path(sys.argv[1]); out = pathlib.Path(__file__).resolve().parent.parent / 'kids' / 'data' / 'plan.json'
def stages_from(md, prefix):
    text = (src / md).read_text(encoding='utf-8'); stages = []; cur = None
    for line in text.splitlines():
        m = re.match(r'^### (\d+)단계 — (.+?) \(', line)
        if m: cur = {'n': int(m.group(1)), 'name': m.group(2).strip(), 'can_do': '', 'lessons': []}; stages.append(cur); continue
        if cur and line.startswith('할 수 있게 되는 것:') and not cur['can_do']: cur['can_do'] = line.split(':', 1)[1].strip()
        m = re.match(r'^\| (%s\d+) \| (.+?) \| (.+?) \| (.+?) \|' % prefix, line)
        if cur and m: cur['lessons'].append({'id': m.group(1), 'name': m.group(2).strip(), 'what': m.group(3).strip(), 'new': m.group(4).strip().strip('()')})
    return stages
math, korean = stages_from('10_수학_설계_v2.md', 'M'), stages_from('20_국어_설계_v2.md', 'K')
# ── 영어
t = (src / '30_영어_설계_v2.md').read_text(encoding='utf-8').splitlines()
first = []
for line in t:
    m = re.match(r'^\| (E0\d\d) \| (.+?) \| (.+?) \| (.+?) \|', line)
    if m: first.append({'id': m.group(1), 'name': m.group(2).strip(), 'what': m.group(3).strip(), 'new': m.group(4).strip().strip('()')})
def bundles(sec_start, sec_end):
    rows = []; inside = False
    for line in t:
        if line.startswith('## ' + sec_start): inside = True; continue
        if inside and line.startswith('## ' + sec_end): break
        m = re.match(r'^\| (\d+)(?: ([^|]+?))? \| ([^|]+?) \|', line)
        if inside and m and m.group(1).isdigit(): rows.append((int(m.group(1)), (m.group(2) or '').strip(), m.group(3).strip()))
    return rows
STEP_WORDS = ['듣고 누르기', '듣고 고르기', '듣고 하기', '가려듣고 따라 말하기', '작은 고비']
ALPHA = ['듣고 누르기', '듣고 고르기', '짝 맞추기', '따라 긋고 말하기', '차례 놓기']
SOUND = ['듣고 누르기', '모으기', '글자 놓기', '가려듣고 따라 말하기', '글자 보고 고르기']
STORY = ['이야기 듣기', '장면 고르기', '차례 놓기', '따라 말하기', '이야기 바꾸기']
def eid(b, k): return 'E%03d' % ((b - 1) * 5 + k)
sections = [
  (1, '첫 낱말', '낱말 스물넷을 듣고 알고, 따라 말한다', None),
  (2, '낱말 넓히기와 두 낱말', '낱말 마흔여덟을 알고, 낱말 둘이 이어진 말(big dog)을 알아듣는다', ('6.', '7.', STEP_WORDS)),
  (3, '알파벳', '알파벳 스물여섯 자의 이름을 듣고 가리고, 큰 글자와 작은 글자를 짝짓는다', ('7.', '8.', ALPHA)),
  (4, '짧은 말', '짧은 말 여섯 가지를 알아듣고 따라 말한다', ('8.', '9.', STEP_WORDS)),
  (5, '첫소리와 세 글자 낱말', '첫 글자가 같은 낱말을 모으고, 끝이 같은 세 글자 낱말을 글자를 보고 읽기 시작한다', ('9.', '10.', SOUND)),
  (6, '짧은 이야기', '네 장면짜리 이야기를 듣고 따라가며, 주인공의 말을 따라 한다', None),
]
english = []
for n, name, can, b in sections:
    st = {'n': n, 'name': name, 'can_do': can, 'lessons': []}
    if n == 1: st['lessons'] = first
    elif n == 6:
        for bi in range(31, 37):
            for k in range(5): st['lessons'].append({'id': eid(bi, k + 1), 'name': f'이야기 {bi - 30} · {STORY[k]}', 'what': STORY[k], 'new': '고비' if bi == 36 and k == 4 else ''})
    else:
        for bi, label, words in bundles(*b[:2]):
            for k in range(5):
                head = label or words
                st['lessons'].append({'id': eid(bi, k + 1), 'name': f'{head} · {b[2][k]}', 'what': words, 'new': ''})
    english.append(st)
MERGED = {'M03': 'M02', 'M09': 'M08'}      # 앞 차시에 녹인 차시(셋째 묶음): 목록에는 남고 merged 로 적힌다 — 놀이 지도 · 섬 지도에서 빠진다
plan = {'_': '과목 설계 v2 의 표에서 scripts/make_kids_plan.py 로 만든 차시 목록(놀이 지도 /kids/map/). 손으로 고치지 않는다.', 'subjects': {}}
for key, sts, total in [('math', math, 80), ('korean', korean, 100), ('english', english, 180)]:
    ids = [l['id'] for s in sts for l in s['lessons']]
    assert len(ids) == total and len(set(ids)) == total, (key, len(ids), len(set(ids)))
    plan['subjects'][key] = {'total': total, 'stages': [{'n': s['n'], 'name': s['name'], 'can_do': s['can_do'], 'lessons': [{'id': l['id'], 'name': l['name'], 'new': l['new'], **({'merged': MERGED[l['id']]} if l['id'] in MERGED else {})} for l in s['lessons']]} for s in sts]}
out.write_text(json.dumps(plan, ensure_ascii=False, indent=1), encoding='utf-8')
print('plan.json', {k: v['total'] for k, v in plan['subjects'].items()}, {k: len(v['stages']) for k, v in plan['subjects'].items()})
