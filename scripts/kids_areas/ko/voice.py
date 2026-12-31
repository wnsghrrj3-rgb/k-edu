"""한 단계의 소리를 만든다: 틀의 voice/tools/make_voice.py 를 그 단계의 빠르기로 부르고, 쉼을 맞춘다(pause.py).

    python scripts/kids_areas/ko/voice.py 2

make_voice.py 는 <root>/lines.json 하나를 다 읽는데, 이 영역의 voice/lines.json 에는 세 단계의 말 줄이 다 있고 단계마다 빠르기가 다르다. 그래서 그 파일을 읽을 때만 그 단계의 줄(s<단계>/lines.json)을 건넨다. 파일은 바꾸지 않는다.
열쇠는 환경 변수 GOOGLE_TTS_KEY 로만 받는다. 바뀐 줄과 새 줄만 만든다(voice/s<단계>/tools/made.json).
"""
import runpy, subprocess, sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]; KO = REPO / 'kids/house/areas/ko'; N = int(sys.argv[1]); RATE = {1: '0.80', 2: '0.85', 3: '0.90'}[N]
ALL, MINE, read = (KO / 'voice/lines.json').resolve(), KO / f's{N}/lines.json', Path.read_text
Path.read_text = lambda p, *a, **k: read(MINE if p.name == 'lines.json' and p.resolve() == ALL else p, *a, **k)
sys.argv = ['make_voice.py', '--root', 'kids/house/areas/ko/voice', '--rate', RATE, '--out-sub', f's{N}']
try:
    runpy.run_path(str(REPO / 'voice/tools/make_voice.py'), run_name='__main__'); r = 0
except SystemExit as e:
    r = e.code or 0
sys.exit(r or subprocess.run([sys.executable, '-X', 'utf8', 'scripts/kids_areas/ko/pause.py', str(N), '--list'], cwd=REPO).returncode)
