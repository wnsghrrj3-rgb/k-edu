"""lines.json + voices.json → audio/<role>/<id>.mp3 + manifest.json (바뀐 문장만 다시 만든다)

    python special/voice/tools/make_voice.py            문장 모두
    python special/voice/tools/make_voice.py --samples  고르는 화면(/special/voice/)의 후보 소리

만드는 도구: edge-tts(가입 · 열쇠 없음, 엣지 브라우저의 읽기 기능을 빌려 쓰는 비공식 방법).
**바깥에 내놓기 전에는 사용 조건이 분명한 서비스로 다시 뽑는다** — 그때는 아래 speak() 하나만 바꾸고 --all 로 다시 돌리면 된다.
다듬기: ffmpeg(imageio-ffmpeg 꾸러미의 것)로 앞뒤 빈 소리를 자르고 크기를 고르게(loudnorm) 맞춰 작은 mp3(모노 48kbps)로.
준비: pip install edge-tts imageio-ffmpeg truststore
"""
import asyncio, hashlib, json, subprocess, sys, tempfile
from pathlib import Path

try:
    import truststore; truststore.inject_into_ssl()      # 학교 · 회사 망의 인증서를 쓴다
except ImportError:
    pass
import edge_tts, imageio_ffmpeg

HERE = Path(__file__).resolve().parent.parent
FF = imageio_ffmpeg.get_ffmpeg_exe()
TRIM = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,'
        'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08,areverse,'
        'loudnorm=I=-18:TP=-2:LRA=7')


async def speak(text, v, out):
    """글 하나를 소리로. 다른 서비스로 바꿀 때는 이 함수만 바꾼다"""
    await edge_tts.Communicate(text, v['voice'], pitch=v.get('pitch', '+0Hz'), rate=v.get('rate', '+0%')).save(str(out))


def polish(raw, out):
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([FF, '-v', 'error', '-y', '-i', str(raw), '-af', TRIM, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', str(out)], check=True)


async def make(text, v, out, tries=3):
    for k in range(tries):
        try:
            with tempfile.TemporaryDirectory() as td:
                raw = Path(td) / 'raw.mp3'
                await speak(text, v, raw)
                polish(raw, out)
            return True
        except Exception as e:      # 막히면 몇 번 다시. 끝내 안 되면 그 문장은 기기 목소리로 남는다
            err = e
            await asyncio.sleep(1 + k)
    print('  안 됨:', text, '·', err)
    return False


def sig(text, v):
    return hashlib.sha1(json.dumps([text, v['voice'], v.get('pitch'), v.get('rate'), TRIM], ensure_ascii=False).encode()).hexdigest()[:12]


async def lines(force=False):
    L = json.loads((HERE / 'lines.json').read_text('utf-8'))
    V = json.loads((HERE / 'voices.json').read_text('utf-8'))
    made_p = HERE / 'tools' / 'made.json'
    made = json.loads(made_p.read_text('utf-8')) if made_p.exists() else {}
    files, groups, n_new, n_bad = {}, {}, 0, 0
    sem = asyncio.Semaphore(4)

    async def one(x):
        nonlocal n_new, n_bad
        v = V[x['role']]; rel = f"audio/{x['role']}/{x['id']}.mp3"; out = HERE / rel; s = sig(x['text'], v)
        if force or made.get(rel) != s or not out.exists() or out.stat().st_size == 0:
            async with sem:
                ok = await make(x['text'], v, out)
            if not ok:
                n_bad += 1; return
            made[rel] = s; n_new += 1
        files[f"{x['role']}|{x['text']}"] = rel
        for w in x['where']:
            groups.setdefault(w, []).append(rel)

    await asyncio.gather(*(one(x) for x in L))
    keep = set(files.values())
    for f in (HERE / 'audio').rglob('*.mp3'):      # 표에서 빠진 문장의 파일은 지운다
        if f.relative_to(HERE).as_posix() not in keep:
            f.unlink(); made.pop(f.relative_to(HERE).as_posix(), None)
    man = {'_': '프로그램(js/sound.js)이 읽는 것. 손으로 고치지 않는다: tools/make_voice.py 가 만든다',
           'voices': {k: V[k] for k in ('guide', 'child', 'adult')},
           'files': dict(sorted(files.items())), 'groups': {k: sorted(set(v)) for k, v in sorted(groups.items())}}
    (HERE / 'manifest.json').write_text(json.dumps(man, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    made_p.write_text(json.dumps(dict(sorted(made.items())), ensure_ascii=False, indent=1) + '\n', 'utf-8')
    size = sum((HERE / p).stat().st_size for p in keep)
    print(f'문장 {len(L)} · 파일 {len(keep)} · 새로 {n_new} · 안 됨 {n_bad} · 모두 {size // 1024} kB')
    return n_bad


# 고르는 화면의 후보. 이름표(가 · 나 · 다 …)는 차례대로 붙는다
SAMPLE = {'guide': '우유를 사러 가요', 'child': '우유 어디 있어요?', 'adult': '저기 냉장고에 있어요'}


def candidates(voices):
    F = [x for x in voices if 'Female' == x[1]]; M = [x for x in voices if 'Male' == x[1]]
    c = {'guide': [], 'child': [], 'adult': []}
    for name, g in F + M:
        for rate in ('+0%', '-10%'):
            c['guide'].append({'voice': name, 'pitch': '+0Hz', 'rate': rate})
    for name, g in F:
        for p in ('+10Hz', '+20Hz', '+30Hz'):
            c['child'].append({'voice': name, 'pitch': p, 'rate': '+0%'})
        c['child'].append({'voice': name, 'pitch': '+20Hz', 'rate': '+10%'})
    for name, g in M + F:
        for rate in ('-10%', '-20%'):
            c['adult'].append({'voice': name, 'pitch': '+0Hz', 'rate': rate})
    return c


async def samples():
    vs = sorted({(v['ShortName'], v['Gender']) for v in await edge_tts.list_voices() if v['Locale'] == 'ko-KR'})
    print('한국어 목소리:', ', '.join(f'{n}({g})' for n, g in vs))
    C, out = candidates(vs), {}
    LBL = '가나다라마바사아자차카타파하'
    for role, cs in C.items():
        out[role] = []
        for i, v in enumerate(cs):
            rel = f'samples/{role}_{i}.mp3'
            if await make(SAMPLE[role], v, HERE / rel):
                out[role].append({'label': LBL[i], **v, 'file': rel})
    (HERE / 'samples.json').write_text(json.dumps({'text': SAMPLE, 'voices': [n for n, _ in vs], 'roles': out}, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    print('후보', {k: len(v) for k, v in out.items()})


if __name__ == '__main__':
    if '--samples' in sys.argv:
        asyncio.run(samples())
    else:
        sys.exit(1 if asyncio.run(lines('--all' in sys.argv)) else 0)
