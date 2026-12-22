// 준호가 넣은 그림(cards/raw/, 이름은 아무래도 됨)을 길잡이 카드로 들인다(설계 12장).
//   1) 클로드 코드가 raw 의 그림을 하나씩 눈으로 보고 어느 카드인지 cards/raw/map.json 에 적는다: { "받은 파일 이름": "열쇠" | null }
//      열쇠: help stop rest give more home hurt toilet hungry thirsty sleepy loud bright hot cold good bad scared angry sad · body · s_stop s_wait s_hand · ask_adult
//      (null = 맞출 수 없음 · 손가락이 이상함 · 글자가 들어감 → 아래에 따로 적힌다)
//   2) node special/go/tools/cards_in.mjs   → cards/<열쇠>.webp(정사각형 512, 가운데 맞춤) · cards/have.json 의 raw. 원본은 raw/ 에 그대로
//      말해요 스무 장이 다 차면 화면이 이 벌로 바뀐다. 그전에는 스스로 찍은 벌(cards/made/)이 보인다
//   3) node special/go/tools/precache.mjs   (인터넷 없이 열 때 새 그림도 담기게)
//   확인 화면: /special/go/cards/check.html
import { readdir, readFile, writeFile, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const GO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), RAW = path.join(GO, 'cards/raw');
const { ART_KEYS } = await import(pathToFileURL(path.join(GO, 'js/data.js')).href);
const py = process.env.PYTHON || 'python3';
const FF = execFileSync(py, ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())']).toString().trim();
const map = JSON.parse(await readFile(path.join(RAW, 'map.json'), 'utf8').catch(() => '{}'));
const pics = (await readdir(RAW)).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
const done = [], skip = [], unknown = [];
for (const f of pics) {
  const key = map[f];
  if (key === undefined) { unknown.push(f); continue; }
  if (!key || !ART_KEYS.includes(key)) { skip.push(`${f}${key ? ` (모르는 열쇠 ${key})` : ''}`); continue; }
  execFileSync(FF, ['-y', '-loglevel', 'error', '-i', path.join(RAW, f), '-vf', "crop='min(iw,ih)':'min(iw,ih)',scale=512:512:flags=lanczos", '-c:v', 'libwebp', '-quality', '82', path.join(GO, 'cards', key + '.webp')]);
  done.push(`${f} → ${key}`);
}
const { writeHave } = await import('./have.mjs');
const have = (await writeHave()).have.raw;      // have.json = { made, raw } (한 벌 규칙). 여기서 들인 것은 raw 벌
console.log(`들인 그림 ${done.length}\n  ${done.join('\n  ')}`);
if (skip.length) console.log(`따로 볼 것(맞추지 못함 · 다시 그릴 것) ${skip.length}\n  ${skip.join('\n  ')}`);
if (unknown.length) console.log(`map.json 에 아직 없는 그림 ${unknown.length}: ${unknown.join(', ')}`);
console.log(`그림이 있는 카드 ${have.length} / ${ART_KEYS.length} · 아직 글자 카드: ${ART_KEYS.filter((k) => !have.includes(k)).join(' ')}`);
