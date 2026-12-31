// 지도의 단계 값과 영역 여섯을 kids/house/areas/map.json 으로 옮긴다. map.json 은 손으로 고치지 않는다.
//   node scripts/kids_areas/_frame/copy_map.mjs [핸드오프 폴더]      없으면 ../handoff
//   --check 옮기지 않고, 지금 것이 지도와 같은지만 본다(다르면 1)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..'), arg = process.argv.slice(2), check = arg.includes('--check');
const from = path.join(path.resolve(arg.find((a) => !a.startsWith('--')) || path.join(ROOT, '../handoff')), 'kedu/kids/data/map_v2.json'), to = path.join(ROOT, 'kids/house/areas/map.json');
const M = JSON.parse(fs.readFileSync(from, 'utf8')), NUM = { 하나: 1, 둘: 2, 셋: 3, 넷: 4, 다섯: 5 };
// 「둘이나 셋」 → [2, 3] · 「셋」 → [3, 3]
const range = (w) => { const n = (w.match(/하나|다섯|둘|셋|넷/g) || []).map((x) => NUM[x]); if (!n.length) throw new Error('하루 놀이 수를 읽지 못했다: ' + w); return [n[0], n.at(-1)]; };
const out = { _: '손으로 고치지 않는다. 핸드오프 kedu/kids/data/map_v2.json 에서 scripts/kids_areas/_frame/copy_map.mjs 가 옮긴다', version: M.version,
  stages: M.stages.map((s) => ({ n: s.n, name: s.name, age: s.age, min: s.min, plays: range(s.plays), pick: s.pick, rate: s.rate, sent: s.sent })), areas: M.areas.map((a) => ({ id: a.id, name: a.name })) };
if (out.stages.length !== 6 || out.areas.length !== 6 || out.stages.some((s, i) => s.n !== i + 1 || !s.min || !s.pick || !s.rate || !s.sent)) throw new Error('지도의 모양이 다르다');
const txt = JSON.stringify(out, null, 1) + '\n';
if (check) { const same = fs.existsSync(to) && fs.readFileSync(to, 'utf8').replace(/\r\n/g, '\n') === txt; console.log(same ? '지도와 같다' : '지도와 다르다: 다시 옮긴다'); process.exit(same ? 0 : 1); }
fs.writeFileSync(to, txt); console.log('옮김:', path.relative(ROOT, to));
