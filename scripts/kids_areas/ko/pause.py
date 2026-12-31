"""한 줄에 문장이 여럿인 말(「딩동! 누가 왔을까?」)의 문장 사이를 단계의 쉼(1 · 2단계 0.8초, 3단계 0.6초)으로 맞추고, 한 글자짜리 말(낱자 소리 ls · 받침 bn · 글자 gl)의 앞뒤에 0.15초 쉼을 둔다. voice.py 가 소리를 만든 다음에 부른다.

    python scripts/kids_areas/ko/pause.py 1            맞추기(이미 맞으면 건드리지 않는다)
    python scripts/kids_areas/ko/pause.py 1 --check    재기만. 0.1초 넘게 벗어난 줄이 있으면 1 로 끝난다

문장이 N개면 안쪽의 조용한 곳 가운데 가장 긴 N-1 곳이 문장 사이다. manifest.json 의 길이(len)도 같이 고친다.
"""
import array, json, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[3] / 'kids/house/areas/ko/voice'
N = int(next((a for a in sys.argv[1:] if a.isdigit()), '1'))
FF, HZ, GAP, STEP, PAD = imageio_ffmpeg.get_ffmpeg_exe(), 24000, [0, .8, .8, .6, .6, .4, .4][N], 240, .15      # STEP = 10ms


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


def read(p):
    pcm = array.array('h'); pcm.frombytes(subprocess.run([FF, '-v', 'error', '-i', str(p), '-f', 's16le', '-ac', '1', '-ar', str(HZ), '-'], capture_output=True, check=True).stdout); return pcm


def write(p, pcm):
    with tempfile.TemporaryDirectory() as td:
        t = Path(td) / 'o.mp3'; subprocess.run([FF, '-v', 'error', '-y', '-f', 's16le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k', str(t)], input=pcm.tobytes(), check=True); p.write_bytes(t.read_bytes())


def pad(args):
    """앞뒤의 조용한 곳이 0.15초보다 짧으면 채운다. 돌려주는 것: (파일, 고쳤나, 길이, 소리 나는 길이, 가장 큰 소리)"""
    rel, check = args; p = ROOT / rel; pcm = read(p); lim = max(1, max(abs(s) for s in pcm)) * .02; on = [i for i in range(0, len(pcm), STEP) if max(abs(s) for s in pcm[i:i + STEP]) > lim]
    a, b = on[0] / HZ, (len(pcm) - on[-1] - STEP) / HZ; need = [max(0, PAD - x) for x in (a, b)]; made = max(need) > .02 and not check
    if made:
        pcm = array.array('h', [0]) * int(need[0] * HZ) + pcm + array.array('h', [0]) * int(need[1] * HZ); write(p, pcm)
    return rel, made, round(len(pcm) / HZ * 1000), round((on[-1] + STEP - on[0]) / HZ * 1000), max(abs(s) for s in pcm)


def main():
    check = '--check' in sys.argv; L = json.loads((ROOT.parent / f's{N}/lines.json').read_text('utf-8')); mp = ROOT / f's{N}/manifest.json'; M = json.loads(mp.read_text('utf-8'))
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
    short = {M['files']['guide|' + x['text']]: x for x in L if x['id'].split('.')[0] in ('ls', 'bn', 'gl') and 'guide|' + x['text'] in M['files']}
    with ThreadPoolExecutor(6) as ex:
        S1 = list(ex.map(pad, [(k, check) for k in short]))
    for rel, made, ms, _, _ in S1:
        if made:
            M['len'][rel] = ms
    if any(x[1] for x in S1):
        mp.write_text(json.dumps(M, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    if '--list' in sys.argv:
        for rel, _, ms, on, top in S1:
            print('  ', short[rel]['id'], short[rel]['text'], f'소리 {on}ms · 크기 {top / 32768:.2f}')
    print(f"한 글자 말 {len(S1)} · 쉼을 붙임 {sum(x[1] for x in S1)} · 가장 짧은 소리 {min((x[3] for x in S1), default=0)}ms · 가장 작은 소리 {min((x[4] for x in S1), default=0) / 32768:.2f}")
    print(f"문장이 여럿인 줄 {len(R)} · 고침 {sum(s == 'made' for _, s, _ in R)} · 이미 맞음 {sum(s == 'ok' for _, s, _ in R)} · 못 맞춤 {sum(s in ('few', 'off') for _, s, _ in R)}")
    return 1 if any(s in ('few', 'off') for _, s, _ in R) else 0


sys.exit(main())
