// 자연과 과학의 소리 파일: 그 단계의 말 줄만 그 단계의 빠르기로 만든다. 이미 있는 것은 두고 바뀐 줄만.
//   GOOGLE_TTS_KEY=… node scripts/kids_areas/sci/voice.mjs <단계> [--python=파이썬]
// 공통 도구(voice/tools/make_voice.py)는 <root>/lines.json 하나를 통째로 읽으므로, 잠깐 쓰는 자리(voice/_tmp)에 그 단계의 줄만 두고 돌린 뒤 되돌린다. 열쇠는 그 도구가 환경 변수에서만 읽는다.
// 보낸 글자 수는 화면에만 알린다: 도구가 고치는 voice/tools/usage.log 는 우리 폴더가 아니라서 되돌려 둔다
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), VO = path.join(ROOT, 'kids/house/areas/sci/voice'), n = +process.argv[2], TMP = path.join(VO, '_tmp'), LOG = path.join(ROOT, 'voice/tools/usage.log');
const rate = JSON.parse(fs.readFileSync(path.join(ROOT, 'kids/house/areas/map.json'), 'utf8')).stages.find((s) => s.n === n).rate, py = (process.argv.find((a) => a.startsWith('--python=')) || '--python=python').slice(9);
const lines = JSON.parse(fs.readFileSync(path.join(VO, 'lines.json'), 'utf8')).filter((l) => !l.stages || l.stages.includes(n)), log = fs.existsSync(LOG) ? fs.readFileSync(LOG) : null;
fs.mkdirSync(TMP, { recursive: true }); fs.writeFileSync(path.join(TMP, 'lines.json'), JSON.stringify(lines)); if (fs.existsSync(path.join(VO, 's' + n))) fs.renameSync(path.join(VO, 's' + n), path.join(TMP, 's' + n));
let code = 1; try { code = spawnSync(py, ['voice/tools/make_voice.py', '--root', 'kids/house/areas/sci/voice/_tmp', '--rate', String(rate), '--out-sub', 's' + n], { cwd: ROOT, stdio: 'inherit', env: { ...process.env, PYTHONUTF8: '1' } }).status; } finally { if (fs.existsSync(path.join(TMP, 's' + n))) fs.renameSync(path.join(TMP, 's' + n), path.join(VO, 's' + n)); fs.rmSync(TMP, { recursive: true, force: true }); if (log) fs.writeFileSync(LOG, log); }
process.exit(code);
