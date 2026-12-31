"""한 단계의 소리를 만든다(바뀐 줄만). 공통 도구 voice/tools/make_voice.py 를 그대로 부른다.

    python scripts/kids_areas/en/voice.py 2            2단계: voice/lines.s2.json → voice/s2/ (빠르기 0.85)
    python scripts/kids_areas/en/voice.py 2 ln.        줄 번호가 ln. 으로 시작하는 것만 먼저(시험 삼아 들어 볼 때)

도구는 <root>/lines.json 한 벌만 읽는다. 단계마다 말 줄이 따로라, 옆에 작은 작업 폴더를 만들어 그 단계의 줄을 lines.json 으로 두고 부른 뒤 결과를 제자리로 옮긴다.
키는 도구가 환경 변수 GOOGLE_TTS_KEY 에서 읽는다. 여기서는 만지지도 찍지도 않는다. 끝나면 align.py <단계> 를 돌린다.
"""
import json, shutil, subprocess, sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]; ROOT = REPO / 'kids/house/areas/en/voice'; RATE = {1: .8, 2: .85, 3: .9, 4: .92, 5: .95, 6: 1.0}
n = int(sys.argv[1]); only = tuple(sys.argv[2:]); sub = f's{n}'; tmp = ROOT / f'.work-{sub}'; src = ROOT / ('lines.json' if n == 1 else f'lines.{sub}.json')
if tmp.exists():
    sys.exit(f'앞서 하던 것이 남아 있다: {tmp} (안의 {sub}/ 를 voice/ 로 옮기고 지운 뒤 다시)')
tmp.mkdir(); L = json.loads(src.read_text('utf-8')); keep = []
if only:
    L = [x for x in L if x['id'].startswith(only)]
(tmp / 'lines.json').write_text(json.dumps(L, ensure_ascii=False), 'utf-8')
try:
    if (ROOT / sub).exists() and not only:
        shutil.move(ROOT / sub, tmp / sub)
    r = subprocess.run([sys.executable, str(REPO / 'voice/tools/make_voice.py'), '--root', str(tmp), '--rate', str(RATE[n]), '--out-sub', sub]).returncode
finally:
    if only:
        shutil.rmtree(ROOT / f'try-{sub}', ignore_errors=True); shutil.move(tmp / sub, ROOT / f'try-{sub}')
    elif (tmp / sub).exists():
        shutil.move(tmp / sub, ROOT / sub)
    shutil.rmtree(tmp)
sys.exit(r)
