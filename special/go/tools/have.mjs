// cards/have.json 을 지금 있는 그림 파일대로 다시 쓴다: { made: [...], raw: [...] } (한 벌 규칙)
//   made = cards/made/<열쇠>.webp (스스로 찍은 벌, tools/make_go_cards.py) · raw = cards/<열쇠>.webp (넣어 준 벌, tools/cards_in.mjs)
//   node special/go/tools/have.mjs
import { writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const GO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export async function writeHave() {
  const { ART_KEYS } = await import(pathToFileURL(path.join(GO, 'js/data.js')).href);
  const has = async (f) => { try { await access(path.join(GO, 'cards', f)); return true; } catch { return false; } };
  const have = { made: [], raw: [] };
  for (const k of ART_KEYS) { if (await has(`made/${k}.webp`)) have.made.push(k); if (await has(`${k}.webp`)) have.raw.push(k); }
  await writeFile(path.join(GO, 'cards/have.json'), JSON.stringify(have) + '\n');
  return { have, ART_KEYS };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { have, ART_KEYS } = await writeHave();
  console.log(`찍은 벌 ${have.made.length} / ${ART_KEYS.length} · 넣은 벌 ${have.raw.length} / ${ART_KEYS.length}`);
  const none = ART_KEYS.filter((k) => !have.made.includes(k) && !have.raw.includes(k));
  if (none.length) console.log('글자 카드로 남은 것: ' + none.join(' '));
}
