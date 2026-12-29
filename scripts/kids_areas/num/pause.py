"""한 줄에 문장이 여럿인 말(「딩동! 누가 왔을까?」)의 문장 사이를 단계의 값(1 · 2단계 0.8초, 3단계 0.6초)으로 맞춘다. voice.py 가 부른다.

    python scripts/kids_areas/num/pause.py            맞추기(이미 맞으면 건드리지 않는다)
    python scripts/kids_areas/num/pause.py --stage 2  2단계의 것(주지 않으면 1)
    python scripts/kids_areas/num/pause.py --check    재기만. 그 값에서 0.1초 넘게 벗어난 줄이 있으면 1 로 끝난다

문장이 N개면 안쪽의 조용한 곳 가운데 가장 긴 N-1 곳이 문장 사이다. manifest.json 의 길이(len)도 같이 고친다.
"""
import array, json, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[3] / 'kids/house/areas/num/voice'
ST = int(sys.argv[sys.argv.index('--stage') + 1]) if '--stage' in sys.argv else 1
FF, HZ, GAP, STEP = imageio_ffmpeg.get_ffmpeg_exe(), 24000, .6 if ST == 3 else .8, 240      # STEP = 10ms


def quiet(pcm, part=.02, run=8):
    """조용한 곳 [(시작, 끝)…] 표본 자리. 처음과 끝은 뺀다"""
    top = max(1, max(abs(s) for s in pcm)); lim = top * part; loud = [max(abs(s) for s in pcm[i:i + STEP]) > lim for i in range(0, len(pcm), STEP)]
    out, a = [], None
    for i, on in enumerate(loud):
        if not on and a is None:
            a = i
        if on and a is not None:
            if a and i - a >= run:
                out.append((a * STEP, i * STEP))
            a = None
    return out


def fix(args):
    rel, n, at0, check = args; p = ROOT / rel
    pcm = array.array('h'); pcm.frombytes(subprocess.run([FF, '-v', 'error', '-i', str(p), '-f', 's16le', '-ac', '1', '-ar', str(HZ), '-'], capture_output=True, check=True).stdout)
    Q = sorted(sorted(quiet(pcm), key=lambda q: q[0] - q[1])[:n - 1]); off = [abs((b - a) / HZ - GAP) for a, b in Q]
    if len(Q) < n - 1 and n == 2:      # 쉬지 않고 이어 읽은 줄: 글자 수로 어림한 자리에서 가장 가까운 짧은 틈을 문장 사이로 본다
        want = len(pcm) * at0; Q = sorted(quiet(pcm, .08, 2), key=lambda q: abs((q[0] + q[1]) / 2 - want))[:1]; off = [abs((b - a) / HZ - GAP) for a, b in Q]
        if Q:
            print('  ', rel, '이어 읽은 줄: 어림', round(want / HZ, 2), '틈', [round(v / HZ, 2) for v in Q[0]], '길이', round(len(pcm) / HZ, 2))
    if len(Q) < n - 1:
        return rel, 'few', None
    if max(off) <= .1:
        return rel, 'ok', None
    if check:
        return rel, 'off', [round((b - a) / HZ, 2) for a, b in Q]
    out, at = array.array('h'), 0
    for a, b in Q:      # 앞말의 꼬리와 뒷말의 머리는 남기고 가운데를 늘이거나 줄인다
        keep = min((b - a) // 2, int(GAP * HZ) // 2); out += pcm[at:a + keep]; out += array.array('h', [0]) * (int(GAP * HZ) - 2 * keep); at = b - keep
    out += pcm[at:]
    with tempfile.TemporaryDirectory() as td:
        t = Path(td) / 'o.mp3'; subprocess.run([FF, '-v', 'error', '-y', '-f', 's16le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k', str(t)], input=out.tobytes(), check=True); p.write_bytes(t.read_bytes())
    return rel, 'made', round(len(out) / HZ * 1000)


def main():
    check = '--check' in sys.argv; L = [x for x in json.loads((ROOT / 'lines.json').read_text('utf-8')) if ST in x['stages']]; mp = ROOT / f's{ST}/manifest.json'; M = json.loads(mp.read_text('utf-8'))
    S = lambda x: re.split(r'(?<=[.?!])\s+(?=\S)', x['text']); syl = lambda s: len(re.findall('[가-힣]', s))
    J = {M['files'][x['role'] + '|' + x['text']]: (len(S(x)), syl(S(x)[0]) / syl(x['text'])) for x in L if x['role'] + '|' + x['text'] in M['files']}
    with ThreadPoolExecutor(6) as ex:
        R = list(ex.map(fix, [(k, n, a, check) for k, (n, a) in J.items() if n > 1]))
    for rel, s, v in R:
        if s == 'made':
            M['len'][rel] = v
        if s in ('few', 'off'):
            print('  ', rel, s, v or '')
    if any(s == 'made' for _, s, _ in R):
        mp.write_text(json.dumps(M, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print(f"문장이 여럿인 줄 {len(R)} · 고침 {sum(s == 'made' for _, s, _ in R)} · 이미 맞음 {sum(s == 'ok' for _, s, _ in R)} · 못 맞춤 {sum(s in ('few', 'off') for _, s, _ in R)}")
    return 1 if any(s in ('few', 'off') for _, s, _ in R) else 0


sys.exit(main())
