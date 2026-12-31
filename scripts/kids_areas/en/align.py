"""소리를 만든 뒤 다듬는다. make_voice.py 를 돌린 다음에 돌린다(여러 번 돌려도 같다).

    python scripts/kids_areas/en/align.py 2            맞추기(단계. 안 적으면 1)
    python scripts/kids_areas/en/align.py 2 --check    재기만. 어긋난 줄이 있으면 1 로 끝난다

알파벳 노래의 줄(abc.*): 글자 하나하나의 시작을 박자(한 박 0.75초) 자리에 놓는다. 줄은 한 파일로 만든 것이고 여기서는 사이의 조용한 곳만 늘이거나 줄인다.
챈트에서 쉼표 자리를 띄워 만든 줄(ch.*): 구절마다의 시작을 박자 자리에 놓는다.
2단계부터: 영어 말 줄마다 낱말의 시작 때를 재어 voice/s<단계>/times.json 에 적는다(파일 → [초…]). 글자의 길이로 어림한 자리 가까이에서 가장 조용한 곳을 고른다. 화면이 읽히는 낱말을 차례로 빛낼 때 쓴다.
그림책의 끝 줄(b.*.end)은 조금 느리게(0.92배) 늘인다.
글자의 음 길이는 kids/house/areas/en/methods/song.js 의 TUNE 과 같다(2 는 두 박).
"""
import array, hashlib, json, math, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import imageio_ffmpeg

REPO = Path(__file__).resolve().parents[3]; ROOT = REPO / 'kids/house/areas/en/voice'
FF, HZ, BEAT, STEP = imageio_ffmpeg.get_ffmpeg_exe(), 24000, .75, 240      # STEP = 10ms
TUNE = {k: v.split() for k, v in re.findall(r"'([A-Z][A-Za-z ]*)': '([A-G0-9 ]+)'", (REPO / 'kids/house/areas/en/methods/song.js').read_text('utf-8').split('TUNE = {')[1].split('};')[0])}


def pcm_of(p):
    a = array.array('h'); a.frombytes(subprocess.run([FF, '-v', 'error', '-i', str(p), '-f', 's16le', '-ac', '1', '-ar', str(HZ), '-'], capture_output=True, check=True, stdin=subprocess.DEVNULL).stdout); return a


def amp(a):
    return max(max(a), -min(a))


def parts(pcm, n):
    """소리가 나는 덩이 n 개 [(시작, 끝)…]. 덩이가 더 많으면 가장 짧은 틈부터 잇는다"""
    top = max(1, amp(pcm)); lim = top * .035; loud = [amp(pcm[i:i + STEP]) > lim for i in range(0, len(pcm), STEP)]; L = []
    for i, on in enumerate(loud):
        if on:
            if L and L[-1][1] == i:
                L[-1][1] = i + 1
            else:
                L.append([i, i + 1])
    L = [x for x in L if x[1] - x[0] >= 3]
    k = 0
    while k < len(L) - 1:      # 0.3초보다 짧은 틈은 글자 안의 틈(「에이-치」)이다
        if L[k + 1][0] - L[k][1] < 30:
            L[k][1] = L.pop(k + 1)[1]
        else:
            k += 1
    while len(L) > n:
        k = min(range(len(L) - 1), key=lambda j: L[j + 1][0] - L[j][1]); L[k][1] = L.pop(k + 1)[1]
    return [(max(0, a - 2) * STEP, min(len(pcm), (b + 6) * STEP)) for a, b in L]


def lead(M, check):
    """줄 앞의 빈틈이 0.25초를 넘으면 0.08초만 남긴다(머리말이 늦게 들리지 않게)"""
    bad = made = 0
    rels = sorted(set(M['files'].values()))
    with ThreadPoolExecutor(6) as ex:
        P = list(ex.map(lambda r: pcm_of(ROOT / r), rels))
    for rel, pcm in zip(rels, P):
        top = max(1, amp(pcm)); i = next(k for k in range(0, len(pcm), STEP) if amp(pcm[k:k + STEP]) > top * .05)
        if i <= .25 * HZ:
            continue
        if check:
            print('  ✗ 앞 빈틈', rel, round(i / HZ, 2)); bad += 1; continue
        out = pcm[max(0, i - int(.08 * HZ)):]; write(ROOT / rel, out); M['len'][rel] = round(len(out) / HZ * 1000); made += 1
    print(f'앞 빈틈 줄임 {made}'); return bad, made


def save(p, o):
    p.parent.mkdir(exist_ok=True); p.write_text(json.dumps(o, ensure_ascii=False, indent=1) + '\n', 'utf-8', newline='\n')


def mark(p):
    return hashlib.sha1(p.read_bytes()).hexdigest()[:12]


def write(p, out):
    with tempfile.TemporaryDirectory() as td:
        t = Path(td) / 'o.mp3'; subprocess.run([FF, '-v', 'error', '-y', '-f', 's16le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k', str(t)], input=out.tobytes(), check=True); p.write_bytes(t.read_bytes())


def slow(M, L, done, check):
    """그림책의 끝 줄은 조금 느리게"""
    bad = 0
    for x in L:
        rel = M['files'].get(x['role'] + '|' + x['text'])
        if not re.fullmatch(r'b\.\d\.end', x['id']) or not rel or done.get(rel) == mark(ROOT / rel):
            continue
        if check:
            print('  ✗ 끝 줄', x['id']); bad += 1; continue
        out = array.array('h'); out.frombytes(subprocess.run([FF, '-v', 'error', '-i', str(ROOT / rel), '-af', 'atempo=0.92', '-f', 's16le', '-ac', '1', '-ar', str(HZ), '-'], capture_output=True, check=True, stdin=subprocess.DEVNULL).stdout); write(ROOT / rel, out); M['len'][rel] = round(len(out) / HZ * 1000); done[rel] = mark(ROOT / rel)
    return bad


def starts(pcm, text):
    """낱말마다의 시작 때(초). 쉼표 뒤는 긴 틈, 나머지는 어림한 자리 가까이의 가장 조용한 곳"""
    W = text.split(' '); n = len(W); top = max(1, amp(pcm)); E = [amp(pcm[i:i + STEP]) for i in range(0, len(pcm), STEP)]; on = [i for i, e in enumerate(E) if e > top * .05]; a, b = (on[0], on[-1] + 1) if on else (0, len(E)); w = [len(re.sub(r'[^A-Za-z]', '', x)) + 1.6 + (3 if x.endswith((',', '.', '!', '?')) and i + 1 < n else 0) for i, x in enumerate(W)]; T = [a / 100]; prev = a
    for i in range(1, n):
        g = a + (b - a) * sum(w[:i]) / sum(w); r = 22 if W[i - 1].endswith((',', '.', '!', '?')) else 9; lo, hi = max(prev + 6, int(g - r)), min(b - 4, int(g + r)); k = min(range(lo, hi + 1), key=lambda j: (sum(E[max(0, j - 1):j + 2]), abs(j - g))) if hi > lo else int(g)
        while k + 1 < b and E[k] < top * .05:
            k += 1
        T.append(round(k / 100, 2)); prev = k
    return T


def times(M, L, sub):
    X = {}
    for x in L:
        rel = M['files'].get(x['role'] + '|' + x['text'])
        if rel and x['role'] == 'en' and ' ' in x['text'] and not x['id'].startswith('abc.'):
            X[rel] = x['text']
    with ThreadPoolExecutor(6) as ex:
        T = list(ex.map(lambda r: starts(pcm_of(ROOT / r), X[r]), X))
    (ROOT / sub / 'times.json').write_text('{\n' + ',\n'.join(json.dumps(k) + ': ' + json.dumps(v) for k, v in zip(X, T)) + '\n}\n', 'utf-8', newline='\n'); print(f'낱말 때 표 {len(X)}줄')


def main():
    stage = next((int(a) for a in sys.argv[1:] if a.isdigit()), 1); sub = f's{stage}'; LN = json.loads((ROOT / ('lines.json' if stage == 1 else f'lines.{sub}.json')).read_text('utf-8'))
    check = '--check' in sys.argv; mp = ROOT / sub / 'manifest.json'; M = json.loads(mp.read_text('utf-8')); seen = set(); bad, made = lead(M, check); sp = ROOT / 'tools/aligned.json'; done = json.loads(sp.read_text('utf-8')) if sp.exists() else {}      # 맞춘 파일의 지문: 맞춘 뒤에는 글자가 이어져 있어 다시 잴 수 없다
    bad += slow(M, LN, done, check)
    for x in LN:
        rel = M['files'].get(x['role'] + '|' + x['text'])
        chant = x['id'].startswith('ch.') and '350ms' in x.get('ssml', '')
        if not (chant or x['id'].startswith('abc.')) or not rel or rel in seen:
            continue
        seen.add(rel)
        if done.get(rel) == mark(ROOT / rel):
            continue
        if check and rel in done:
            print('  ✗', x['id'], x['text'], '새로 만든 뒤 아직 안 맞췄다'); bad += 1; continue
        pcm = pcm_of(ROOT / rel)
        if chant:      # 쉼표마다의 구절을 차례로 다음 박자 자리에
            n = x['text'].count(', ') + 1; P = parts(pcm, n); N = [max(1, math.ceil(((b - a) / HZ - .1) / BEAT)) for a, b in P]
        else:
            N = [int(n[1:] or 1) for n in TUNE[x['text']]]; P = parts(pcm, len(N))
        at = [sum(N[:i]) * BEAT for i in range(len(N))]
        if len(P) != (n if chant else len(N)):
            print('  ✗', x['id'], x['text'], f'글자 {len(N)} 인데 덩이 {len(P)}', [round(a / HZ, 2) for a, _ in P]); bad += 1; continue
        off = max(abs(a / HZ - w - P[0][0] / HZ) for (a, _), w in zip(P, at)); long = max((b - a) / HZ - n * BEAT for (a, b), n in zip(P, N))
        if off <= .04:
            done[rel] = mark(ROOT / rel); continue
        if check:
            print('  ✗', x['id'], x['text'], '박자에서', round(off, 2), '초'); bad += 1; continue
        out = array.array('h', [0]) * int((sum(N) * BEAT + .1) * HZ)
        for (a, b), w in zip(P, at):
            s = int(w * HZ); seg = pcm[a:b]; fade = 240
            for i in range(min(fade, len(seg))):
                seg[-1 - i] = int(seg[-1 - i] * i / fade)
            for i, v in enumerate(seg):
                if s + i < len(out):
                    out[s + i] = max(-32768, min(32767, out[s + i] + v))
        while len(out) > HZ // 2 and amp(out[-STEP:]) < 60:
            del out[-STEP:]
        write(ROOT / rel, out); done[rel] = mark(ROOT / rel)
        M['len'][rel] = round(len(out) / HZ * 1000); made += 1; save(mp, M); save(sp, done); print('  ', x['id'], x['text'], '글자 시작', [round(a / HZ, 2) for a, _ in P], '→', at, '넘침' if long > .1 else '')
    if not check:
        save(sp, done); save(mp, M)
        if stage > 1:
            times(M, LN, sub)
    print(f'박자 줄 {len(seen)} · 고침 {made} · 걸림 {bad}'); return 1 if bad else 0


sys.exit(main())
