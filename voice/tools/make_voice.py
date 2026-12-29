"""말소리 파일을 만드는 도구 하나(특별한 수업 · 어린이가 같이 쓴다).

    python voice/tools/make_voice.py --root special/voice             바뀐 문장만
    python voice/tools/make_voice.py --root kids/voice --all          모두 다시
    python voice/tools/make_voice.py --root kids/voice --samples      고르는 화면의 후보
    python voice/tools/make_voice.py --root kids/voice --letters      글자 소리 확인판의 후보(kids 만)
    python voice/tools/make_voice.py --root kids/house/areas/num/voice --rate 0.8 --out-sub s1    케이키즈 영역의 1단계 소리
    python voice/tools/make_voice.py --voices                         쓸 수 있는 구글 목소리 목록 → voice/tools/google_voices.json

<root> 에 있는 것:  lines.json [{ id, text, role, where, speak?, ssml? }] · voices.json { 역할: { engine, voice, rate, pitch? } }
만드는 것:          audio/<역할>/<id>.mp3 · manifest.json { voices, files: { '역할|글': 파일 }, groups: { 화면: [파일] }, len: { 파일: ms } } · tools/made.json

--rate 0.80~1.00   역할마다의 빠르기에 곱한다(천천히 읽는 역할은 그만큼 더 천천히). --out-sub s1  소리와 목록을 <root>/s1/ 아래에 따로 만든다:
                   s1/<역할>/<id>.mp3 · s1/manifest.json · s1/tools/made.json. 다른 단계와 audio/ 는 건드리지 않는다. 둘 다 안 주면 예전과 똑같다.
                   <root> 에 voices.json 이 없으면 kids/house/voice/voices.json 의 목소리를 쓴다(영역 폴더)

엔진(voices.json 의 역할마다 engine)
  google  구글 클라우드 음성 Chirp 3 HD. rate = speakingRate(숫자, 1.0 보통). 높낮이는 보내지 않는다(이 목소리가 받지 않는다)
  edge    edge-tts(비공식). rate '+0%' · pitch '+0Hz'

키: 환경 변수 GOOGLE_TTS_KEY 가 있으면 헤더(X-Goog-Api-Key)로 붙이고, 없으면 붙이지 않고 부른다(프록시가 붙여 주는 환경).
    주소(?key=)에는 붙이지 않는다. 키를 찍거나 파일에 쓰지 않는다. 401 · 403 이면 그 자리에서 멈추고, 이미 있는 파일은 지우지 않는다.
쓴 글자 수는 돌릴 때마다 voice/tools/usage.log 에 한 줄(날짜와 글자 수만).
다듬기: ffmpeg(imageio-ffmpeg 꾸러미의 것)로 앞뒤 빈 소리를 자르고 크기를 고르게(loudnorm) 맞춘 작은 mp3(모노 48kbps).
준비: pip install imageio-ffmpeg truststore  (edge 엔진을 쓸 때만 edge-tts)
"""
import argparse, asyncio, base64, datetime, hashlib, json, os, re, subprocess, sys, tempfile, urllib.error, urllib.request
from pathlib import Path

try:
    import truststore; truststore.inject_into_ssl()      # 학교 · 회사 망의 인증서를 쓴다
except ImportError:
    pass
import imageio_ffmpeg

TOOLS = Path(__file__).resolve().parent
REPO = TOOLS.parent.parent
FF = imageio_ffmpeg.get_ffmpeg_exe()
TRIM = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,'
        'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,'
        'loudnorm=I=-18:TP=-2:LRA=7')
API = 'https://texttospeech.googleapis.com/v1/'
LBL = '가나다라마바사아자차카타파하'
USED = {'chars': 0}


class Stop(Exception):
    """키가 없거나 틀렸다(401 · 403). 더 부르지 않는다"""


class Quiet(Exception):
    """소리가 비어서 왔다. 바로 다시"""


class Busy(Exception):
    """1분 한도에 걸렸다(429). 쉬었다 다시"""


PACE = {'t': 0.0, 'gap': 0.45}      # 구글 음성은 1분에 부를 수 있는 수가 정해져 있다: 부름 사이를 띄운다


async def pace():
    import time
    wait = PACE['t'] + PACE['gap'] - time.monotonic()
    PACE['t'] = max(time.monotonic(), PACE['t'] + PACE['gap'])
    if wait > 0:
        await asyncio.sleep(wait)


def label(i):      # 고르는 화면(voice/pick.js)이 목소리 글자 + 빠르기 번호로 다시 붙인다. 여기 것은 차례 번호
    return LBL[i % len(LBL)] + (str(i // len(LBL) + 1) if i >= len(LBL) else '')


def google(path, body=None):
    h = {'Content-Type': 'application/json; charset=utf-8'}
    key = os.environ.get('GOOGLE_TTS_KEY', '').strip()
    if key:
        h['X-Goog-Api-Key'] = key
    req = urllib.request.Request(API + path, data=json.dumps(body).encode('utf-8') if body is not None else None, headers=h, method='POST' if body is not None else 'GET')
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        try:
            msg = json.loads(e.read().decode('utf-8'))['error']['message'].splitlines()[0]
        except Exception:
            msg = str(e.reason)
        if key:
            msg = msg.replace(key, '***')
        if e.code in (401, 403):
            raise Stop(f'{e.code} · {msg}')
        if e.code == 429:
            raise Busy(msg)
        raise RuntimeError(f'{e.code} · {msg}')


def speak_google(x, v, out):
    name = v['voice']; lang = '-'.join(name.split('-')[:2])
    inp = {'ssml': x['ssml']} if x.get('ssml') else {'text': x.get('speak') or x['text']}
    USED['chars'] += len(inp.get('ssml') or inp['text'])
    cfg = {'audioEncoding': 'LINEAR16', 'sampleRateHertz': 24000}
    if v.get('rate') not in (None, 1, 1.0):
        cfg['speakingRate'] = float(v['rate'])
    d = google('text:synthesize', {'input': inp, 'voice': {'languageCode': lang, 'name': name}, 'audioConfig': cfg})
    raw = base64.b64decode(d['audioContent'])
    import array
    pcm = array.array('h'); pcm.frombytes(raw[44:44 + (len(raw) - 44) // 2 * 2])
    if sum(1 for s in pcm if abs(s) > 1500) < 24000 * 0.03:      # 한 음절(「아」「그」)은 가끔 빈 소리가 온다: 다시 부른다
        raise Quiet('빈 소리가 왔다')
    out.write_bytes(raw)


async def speak_edge(x, v, out):
    import edge_tts
    await edge_tts.Communicate(x.get('speak') or x['text'], v['voice'], pitch=v.get('pitch', '+0Hz'), rate=v.get('rate', '+0%')).save(str(out))


def polish(raw, out, pad=0.0):
    out.parent.mkdir(parents=True, exist_ok=True)
    af = TRIM + (f',apad=pad_dur={pad}' if pad else '')
    subprocess.run([FF, '-v', 'error', '-y', '-i', str(raw), '-af', af, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', str(out)], check=True)


def length_ms(p):
    r = subprocess.run([FF, '-v', 'error', '-i', str(p), '-f', 's16le', '-ac', '1', '-ar', '8000', '-'], capture_output=True)
    return round(len(r.stdout) / 16)


async def make(x, v, out, tries=6, pad=0.0):
    """글 하나(x = { text, speak?, ssml? })를 소리 파일로. 막히면 몇 번 다시. 끝내 안 되면 그 문장은 기기 목소리로 남는다"""
    err = None; k = -1; quiet = 0
    while k < tries - 1:
        k += 1
        try:
            with tempfile.TemporaryDirectory() as td:
                if v.get('engine', 'edge') == 'google':
                    raw = Path(td) / 'raw.wav'; await pace(); await asyncio.to_thread(speak_google, x, v, raw)
                else:
                    raw = Path(td) / 'raw.mp3'; await speak_edge(x, v, raw)
                await asyncio.to_thread(polish, raw, out, pad)
            return True
        except Stop:
            raise
        except Quiet as e:
            err = e; quiet += 1
            if quiet < 40:
                k -= 1
        except Busy as e:
            err = e
            await asyncio.sleep(20 + 10 * k)
        except Exception as e:
            err = e
            await asyncio.sleep(1 + 2 * k)
    print('  안 됨:', x['text'], '·', err)
    return False


def sig(x, v):
    return hashlib.sha1(json.dumps([x['text'], x.get('speak'), x.get('ssml'), v.get('engine', 'edge'), v['voice'], v.get('pitch'), v.get('rate'), TRIM], ensure_ascii=False).encode()).hexdigest()[:12]


def log_usage(root, what):
    if not USED['chars']:
        return
    with open(TOOLS / 'usage.log', 'a', encoding='utf-8') as f:
        f.write(f"{datetime.date.today().isoformat()} {USED['chars']} {root.relative_to(REPO).as_posix()} {what}\n")
    print(f"구글 음성에 보낸 글자 수: {USED['chars']}")


def slower(v, rate):
    """그 역할의 빠르기에 rate 를 곱한다. edge 는 '+0%' 꼴"""
    if v.get('engine', 'edge') == 'google':
        return {**v, 'rate': round(float(v.get('rate') or 1) * rate, 3)}
    return {**v, 'rate': f"{round((1 + float(v.get('rate', '+0%').rstrip('%')) / 100) * rate * 100 - 100):+d}%"}


async def lines(root, force=False, rate=None, sub=None):
    L = json.loads((root / 'lines.json').read_text('utf-8'))
    vp = root / 'voices.json'
    V = json.loads((vp if vp.exists() else REPO / 'kids/house/voice/voices.json').read_text('utf-8'))
    if rate is not None:
        V = {k: slower(v, rate) if isinstance(v, dict) else v for k, v in V.items()}
    home, pre = (root / sub, sub) if sub else (root, 'audio')      # 목록이 놓이는 곳 · 소리 파일의 앞머리(root 에서부터)
    made_p = home / 'tools' / 'made.json'
    made = json.loads(made_p.read_text('utf-8')) if made_p.exists() else {}
    old = json.loads((home / 'manifest.json').read_text('utf-8')) if (home / 'manifest.json').exists() else {}
    files, groups, lens, n = {}, {}, dict(old.get('len') or {}), {'new': 0, 'bad': 0}
    sem = asyncio.Semaphore(4); stop = []

    async def one(x):
        v = V[x['role']]; rel = f"{pre}/{x['role']}/{x['id']}.mp3"; out = root / rel; s = sig(x, v)
        if force or made.get(rel) != s or not out.exists() or out.stat().st_size == 0:
            async with sem:
                if stop:
                    return
                try:
                    ok = await make(x, v, out)
                except Stop as e:
                    stop.append(str(e)); return
            if not ok:
                n['bad'] += 1; return
            made[rel] = s; n['new'] += 1; lens[rel] = length_ms(out)
        elif rel not in lens:
            lens[rel] = length_ms(out)
        files[f"{x['role']}|{x['text']}"] = rel
        for w in x.get('where') or []:
            groups.setdefault(w, []).append(rel)

    await asyncio.gather(*(one(x) for x in L))
    made_p.parent.mkdir(parents=True, exist_ok=True)
    made_p.write_text(json.dumps(dict(sorted(made.items())), ensure_ascii=False, indent=1) + '\n', 'utf-8')
    if stop:      # 키가 없다: 멈춘다. 이미 있는 파일 · 목록은 그대로 둔다
        log_usage(root, 'lines(멈춤)')
        print('멈춤: 구글 음성이 받아 주지 않는다 ·', stop[0]); print('이미 있는 파일과 manifest.json 은 그대로 두었다.')
        return 2
    keep = set(files.values())
    for f in (root / pre).rglob('*.mp3'):      # 표에서 빠진 문장의 파일은 지운다
        rel = f.relative_to(root).as_posix()
        if rel not in keep:
            f.unlink(); made.pop(rel, None)
    made_p.write_text(json.dumps(dict(sorted(made.items())), ensure_ascii=False, indent=1) + '\n', 'utf-8')
    roles = sorted({x['role'] for x in L} | {k for k in V if not k.startswith('_')})
    man = {'_': '프로그램이 읽는 것. 손으로 고치지 않는다: voice/tools/make_voice.py 가 만든다',
           'voices': {k: V[k] for k in roles if k in V},
           'files': dict(sorted(files.items())), 'groups': {k: sorted(set(v)) for k, v in sorted(groups.items())},
           'len': {k: lens[k] for k in sorted(keep)}}
    (home / 'manifest.json').write_text(json.dumps(man, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    size = sum((root / p).stat().st_size for p in keep)
    print(f"문장 {len(L)} · 파일 {len(keep)} · 새로 {n['new']} · 안 됨 {n['bad']} · 모두 {size // 1024} kB")
    log_usage(root, 'lines')
    return 1 if n['bad'] else 0


def fetch_voices():
    out = {}
    for lang in ('ko-KR', 'en-US'):
        vs = google(f'voices?languageCode={lang}')['voices']
        out[lang] = sorted(({'name': v['name'], 'gender': v['ssmlGender']} for v in vs if 'Chirp3-HD' in v['name']), key=lambda v: v['name'])
    (TOOLS / 'google_voices.json').write_text(json.dumps({'_': 'GET /v1/voices 에서 받은 Chirp 3 HD 목소리. make_voice.py --voices 가 만든다', **out}, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print({k: len(v) for k, v in out.items()})


def concat(parts, out, gap=0.45):
    """소리 여럿을 사이를 두고 한 파일로(후보 하나에 문장 여럿을 들려줄 때)"""
    with tempfile.TemporaryDirectory() as td:
        lst = Path(td) / 'l.txt'; lst.write_text(''.join(f"file '{p.as_posix()}'\n" for p in parts), 'utf-8')
        subprocess.run([FF, '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c:a', 'libmp3lame', '-b:a', '48k', '-ac', '1', '-ar', '24000', str(out)], check=True)


async def samples(root):
    """고르는 화면의 후보: Chirp 3 HD 목소리 모두 × 빠르기 셋. samples_plan.json = { 역할: { lang, text: [들려줄 문장…] }, _edge?: { 역할: 지금 쓰던 edge 값 } }"""
    P = json.loads((root / 'samples_plan.json').read_text('utf-8'))
    G = json.loads((TOOLS / 'google_voices.json').read_text('utf-8'))
    old_p = root / 'samples.json'; old = json.loads(old_p.read_text('utf-8')) if old_p.exists() else {}
    have = {(c['voice'], c.get('rate'), r) for r, cs in (old.get('roles') or {}).items() for c in cs if c.get('engine') == 'google' and (root / c['file']).exists()} if old.get('plan') == P else set()
    out, sem, stop = {}, asyncio.Semaphore(4), []

    async def cand(role, i, v, texts):
        rel = f'samples/{role}_{i}.mp3'; c = {'label': label(i), **v, 'file': rel}
        if (v['voice'], v.get('rate'), role) in have:
            return c
        async with sem:
            if stop:
                return None
            try:
                with tempfile.TemporaryDirectory() as td:
                    parts = []
                    for k, t in enumerate(texts):
                        p = Path(td) / f'{k}.mp3'
                        if not await make({'text': t}, v, p, pad=0.45 if k < len(texts) - 1 else 0):
                            return None
                        parts.append(p)
                    (root / 'samples').mkdir(exist_ok=True)
                    if len(parts) == 1:
                        (root / rel).write_bytes(parts[0].read_bytes())
                    else:
                        await asyncio.to_thread(concat, parts, root / rel)
            except Stop as e:
                stop.append(str(e)); return None
        return c

    for role, spec in P.items():
        if role.startswith('_'):
            continue
        vs = [{'engine': 'google', 'voice': g['name'], 'rate': r, 'gender': g['gender']} for g in G[spec['lang']] for r in (0.9, 1.0, 1.1)]
        got = await asyncio.gather(*(cand(role, i, v, spec['text']) for i, v in enumerate(vs)))
        out[role] = [c for c in got if c]
        e = (P.get('_edge') or {}).get(role)      # 견줄 수 있게 예전 edge 목소리 한 줄
        if e and not stop:
            rel = f'samples/{role}_edge.mp3'
            if (root / rel).exists() or await make({'text': spec['text'][0]}, e, root / rel):
                out[role].append({'label': '예전', **e, 'file': rel})
    if stop:
        log_usage(root, 'samples(멈춤)'); print('멈춤:', stop[0]); return 2
    old_p.write_text(json.dumps({'plan': P, 'text': {r: ' · '.join(s['text']) for r, s in P.items() if not r.startswith('_')}, 'roles': out}, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print('후보', {k: len(v) for k, v in out.items()}); log_usage(root, 'samples')
    return 0


async def letters(root):
    """글자 소리 확인판: 낱자마다 적는 법 후보 셋. letters_plan.json = [{ key, name, ways: [{ speak? | ssml? }] }] → letters/<n>_<k>.mp3 · letters_samples.json"""
    P = json.loads((root / 'letters_plan.json').read_text('utf-8'))
    v = json.loads((root / 'voices.json').read_text('utf-8'))['letter']
    made_p = root / 'tools' / 'made_letters.json'; made = json.loads(made_p.read_text('utf-8')) if made_p.exists() else {}
    sem, stop, out = asyncio.Semaphore(4), [], []

    async def one(i, k, row, way):
        rel = f'letters/{i:02d}_{k + 1}.mp3'; x = {'text': row['text'], **way}; s = sig(x, v)
        if made.get(rel) == s and (root / rel).exists():
            return rel
        async with sem:
            if stop:
                return None
            try:
                ok = await make(x, v, root / rel)
            except Stop as e:
                stop.append(str(e)); return None
        if ok:
            made[rel] = s
        return rel if ok else None

    for i, row in enumerate(P):
        fs = await asyncio.gather(*(one(i, k, row, w) for k, w in enumerate(row['ways'])))
        out.append({'key': row['key'], 'text': row['text'], 'kind': row.get('kind', ''), 'ways': [{'how': w.get('how', ''), 'file': f} for w, f in zip(row['ways'], fs)]})
    made_p.parent.mkdir(parents=True, exist_ok=True); made_p.write_text(json.dumps(made, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    if stop:
        log_usage(root, 'letters(멈춤)'); print('멈춤:', stop[0]); return 2
    (root / 'letters_samples.json').write_text(json.dumps({'voice': v, 'rows': out}, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print('글자', len(out), '· 파일', sum(1 for r in out for w in r['ways'] if w['file'])); log_usage(root, 'letters')
    return 0


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--root'); ap.add_argument('--all', action='store_true'); ap.add_argument('--samples', action='store_true')
    ap.add_argument('--letters', action='store_true'); ap.add_argument('--voices', action='store_true')
    ap.add_argument('--rate', type=float); ap.add_argument('--out-sub')
    a = ap.parse_args()
    if a.rate is not None and not 0.8 <= a.rate <= 1:
        ap.error('--rate 는 0.80 에서 1.00 사이')
    if a.out_sub is not None and (not re.fullmatch(r'[A-Za-z0-9_-]+', a.out_sub) or a.out_sub in ('audio', 'tools')):
        ap.error('--out-sub 는 폴더 이름 하나(s1 처럼)')
    if (a.rate is not None or a.out_sub) and (a.samples or a.letters or a.voices):
        ap.error('--rate 와 --out-sub 는 문장을 만들 때만 쓴다')
    try:
        if a.voices:
            fetch_voices(); sys.exit(0)
        if not a.root:
            ap.error('--root special/voice 처럼 자리를 준다')
        root = (REPO / a.root).resolve()
        sys.exit(asyncio.run(samples(root) if a.samples else letters(root) if a.letters else lines(root, a.all, a.rate, a.out_sub)))
    except Stop as e:
        print('멈춤: 구글 음성이 받아 주지 않는다 ·', e); sys.exit(2)
