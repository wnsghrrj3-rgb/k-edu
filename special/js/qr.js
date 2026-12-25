// 큐알을 그 자리에서 그린다. 주소를 밖의 서비스로 보내지 않는다(저장소 안의 작은 코드).
//   qrMatrix(text) → { size, get(x, y) }   글(주소)을 바이트로 담는다. 오류 고침 수준은 M, 넘치면 L. 판은 들어가는 가장 작은 것(1~22, 주소 천 바이트쯤까지. 다른 읽개로 읽어 맞는지 본 데까지만 쓴다)
//   qrDraw(canvas, text, { scale, quiet, dark, light })   캔버스에 그린다(둘레 흰 띠 4칸)
// 만드는 차례는 표준(ISO/IEC 18004) 그대로다: 바이트 모드 → 리드 솔로몬 → 엇갈려 놓기 → 가림 무늬 여덟 가운데 벌점이 가장 낮은 것.

const ECC_WORDS = {      // 블록 하나의 오류 고침 낱말 수(판 1~40)
  L: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
};
const BLOCKS = {         // 블록 수(판 1~40)
  L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
};
const FORMAT_BITS = { L: 1, M: 0 };

// 판 하나에 들어가는 낱말(8비트) 수: 기능 무늬를 뺀 나머지
function rawModules(ver) {
  let n = (16 * ver + 128) * ver + 64;
  if (ver >= 2) { const a = Math.floor(ver / 7) + 2; n -= (25 * a - 10) * a - 55; if (ver >= 7) n -= 36; }
  return n;
}
const dataWords = (ver, ecl) => Math.floor(rawModules(ver) / 8) - ECC_WORDS[ecl][ver - 1] * BLOCKS[ecl][ver - 1];

// GF(256) 곱셈과 리드 솔로몬
function mul(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; }
function rsDivisor(deg) { const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1; for (let i = 0; i < deg; i++) { for (let j = 0; j < deg; j++) { r[j] = mul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
function rsRemainder(data, div) { const r = div.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); } return r; }

function alignPos(ver) {
  if (ver === 1) return [];
  const n = Math.floor(ver / 7) + 2, step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2, out = [6];
  for (let p = ver * 4 + 10; out.length < n; p -= step) out.splice(1, 0, p);
  return out;
}

export function qrMatrix(text) {
  const bytes = [...new TextEncoder().encode(String(text))];
  // 판과 수준 고르기: M 으로 들어가는 가장 작은 판. 같은 판에 L 로만 들어가면 L
  let ver = 0, ecl = 'M';
  for (let v = 1; v <= 22 && !ver; v++) { const need = 4 + (v < 10 ? 8 : 16) + bytes.length * 8; if (need <= dataWords(v, 'M') * 8) { ver = v; ecl = 'M'; } else if (need <= dataWords(v, 'L') * 8) { ver = v; ecl = 'L'; } }
  if (!ver) throw new Error('큐알에 담기에는 글이 너무 길다');
  // 비트 줄: 모드(0100) · 길이 · 바이트들 · 끝 표시 · 채움
  const bits = []; const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); for (const b of bytes) put(b, 8);
  const cap = dataWords(ver, ecl) * 8; put(0, Math.min(4, cap - bits.length)); put(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) put(pad, 8);
  const words = []; for (let i = 0; i < bits.length; i += 8) words.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  // 블록으로 나눠 오류 고침 낱말을 붙이고 엇갈려 놓는다
  const nb = BLOCKS[ecl][ver - 1], ecLen = ECC_WORDS[ecl][ver - 1], raw = Math.floor(rawModules(ver) / 8), shortN = nb - (raw % nb), shortLen = Math.floor(raw / nb), div = rsDivisor(ecLen), blocks = [];
  for (let i = 0, k = 0; i < nb; i++) { const dat = words.slice(k, k + shortLen - ecLen + (i < shortN ? 0 : 1)); k += dat.length; const ecc = rsRemainder(dat, div); if (i < shortN) dat.push(0); blocks.push(dat.concat(ecc)); }
  const all = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - ecLen || j >= shortN) all.push(b[i]); });

  const size = ver * 4 + 17, m = Array.from({ length: size }, () => new Array(size).fill(false)), fn = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (x, y, dark) => { m[y][x] = !!dark; fn[y][x] = true; };
  // 기능 무늬: 시간 줄 · 찾는 무늬 셋 · 맞춤 무늬 · 형식 · 판 정보
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const finder = (cx, cy) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4); } };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  const ap = alignPos(ver);
  ap.forEach((x, i) => ap.forEach((y, j) => { if ((i === 0 && j === 0) || (i === 0 && j === ap.length - 1) || (i === ap.length - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const format = (mask) => {
    const data = (FORMAT_BITS[ecl] << 3) | mask; let rem = data; for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const b = ((data << 10) | rem) ^ 0x5412, bit = (i) => ((b >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i)); set(8, size - 8, true);
  };
  format(0);
  if (ver >= 7) { let rem = ver; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25); const b = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) { const bit = ((b >>> i) & 1) !== 0, a = size - 11 + (i % 3), c = Math.floor(i / 3); set(a, c, bit); set(c, a, bit); } }
  // 낱말을 지그재그로 놓는다
  { let i = 0; for (let right = size - 1; right >= 1; right -= 2) { if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) { const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
      if (!fn[y][x] && i < all.length * 8) { m[y][x] = ((all[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0; i++; } } } }
  // 가림 무늬
  const MASK = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0, (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0];
  const apply = (k) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && MASK[k](x, y)) m[y][x] = !m[y][x]; };
  const penalty = () => {
    let p = 0;
    const runs = (get) => { for (let a = 0; a < size; a++) { let run = 0, col = null; const hist = [0, 0, 0, 0, 0, 0, 0];
      const push = (r) => { hist.pop(); hist.unshift(r); }, pat = () => { const n = hist[1]; return n > 0 && hist[2] === n && hist[3] === n * 3 && hist[4] === n && hist[5] === n ? (hist[0] >= n * 4 && hist[6] >= n ? 1 : 0) + (hist[6] >= n * 4 && hist[0] >= n ? 1 : 0) : 0; };
      let first = true;
      for (let b = 0; b < size; b++) { const c = get(a, b); if (c === col) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { if (col !== null) { push(first ? run + size : run); first = false; if (!col) p += pat() * 40; } col = c; run = 1; } }
      if (col) { push(first ? run + size : run); first = false; run = 0; } push((first ? run + size : run) + size); p += pat() * 40; } };
    runs((a, b) => m[a][b]); runs((a, b) => m[b][a]);
    for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3; }
    let dark = 0; for (const row of m) for (const c of row) if (c) dark++;
    p += (Math.ceil(Math.abs(dark * 20 - size * size * 10) / (size * size)) - 1) * 10;
    return p;
  };
  let best = 0, low = Infinity;
  for (let k = 0; k < 8; k++) { apply(k); format(k); const p = penalty(); if (p < low) { low = p; best = k; } apply(k); }
  apply(best); format(best);
  return { size, version: ver, level: ecl, get: (x, y) => x >= 0 && y >= 0 && x < size && y < size && m[y][x] };
}

export function qrDraw(canvas, text, o = {}) {
  const q = qrMatrix(text), quiet = o.quiet ?? 4, n = q.size + quiet * 2, scale = o.scale || Math.max(2, Math.floor((o.px || 240) / n));
  canvas.width = canvas.height = n * scale; const g = canvas.getContext('2d');
  g.fillStyle = o.light || '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.fillStyle = o.dark || '#1f2a30';
  for (let y = 0; y < q.size; y++) for (let x = 0; x < q.size; x++) if (q.get(x, y)) g.fillRect((x + quiet) * scale, (y + quiet) * scale, scale, scale);
  return q;
}
