"""한 단계의 목소리를 만든다. voice/lines.json 에서 그 단계의 줄(stages)만 골라 voice/tools/make_voice.py 를 부르고, 문장 사이를 맞춘다.

    python scripts/kids_areas/num/voice.py --stage 2      빠르기 0.85 · 문장 사이 0.8초 → voice/s2/
    python scripts/kids_areas/num/voice.py --stage 3      빠르기 0.90 · 문장 사이 0.6초 → voice/s3/

모든 단계의 줄을 그대로 넘기면 단계마다 쓰지 않는 소리까지 만들게 되므로, 그 단계의 줄만 담은 임시 폴더(voice/_make)를 뿌리로 쓴다. 이미 만든 소리는 다시 만들지 않는다.
"""
import argparse, json, shutil, subprocess, sys
from pathlib import Path

TOP = Path(__file__).resolve().parents[3]; ROOT = TOP / 'kids/house/areas/num/voice'; HERE = Path(__file__).resolve().parent
RATE = {1: .8, 2: .85, 3: .9}
a = argparse.ArgumentParser(); a.add_argument('--stage', type=int, choices=RATE, required=True); st = a.parse_args().stage
sub, tmp = f's{st}', ROOT / '_make'
if tmp.exists():
    sys.exit(f'{tmp} 가 남아 있다. 앞에서 멈춘 것인지 보고 지운 뒤 다시 돌린다')
tmp.mkdir()
try:
    L = [x for x in json.loads((ROOT / 'lines.json').read_text('utf-8')) if st in x['stages']]; (tmp / 'lines.json').write_text(json.dumps([{k: v for k, v in x.items() if k != 'stages'} for x in L], ensure_ascii=False), 'utf-8')
    if (ROOT / 'voices.json').exists():
        shutil.copy2(ROOT / 'voices.json', tmp)
    if (ROOT / sub).exists():
        shutil.move(ROOT / sub, tmp / sub)
    code = subprocess.run([sys.executable, str(TOP / 'voice/tools/make_voice.py'), '--root', str(tmp), '--rate', str(RATE[st]), '--out-sub', sub], cwd=TOP).returncode
finally:
    if (tmp / sub).exists():
        shutil.move(tmp / sub, ROOT / sub)
    for f in ('lines.json', 'voices.json'):
        (tmp / f).unlink(missing_ok=True)
    tmp.rmdir()
if code:
    sys.exit(code)
sys.exit(subprocess.run([sys.executable, str(HERE / 'pause.py'), '--stage', str(st)], cwd=TOP).returncode)
