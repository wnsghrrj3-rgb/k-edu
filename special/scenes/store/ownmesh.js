// 내가 넣은 것의 모양(골라 사기 설계 10.1): 고른 모양(팩 · 병 · 캔 · 봉지 · 상자 · 컵 · 삼각 · 그 밖)의 물건에 그 사진을 포장 앞면으로 입힌다.
// 가게의 다른 물건과 같은 꼴로 내놓는다: 이름이 proto_<열쇠> 인 묶음, 그 안의 그물은 모두 제자리(바닥 한가운데가 원점, 앞면이 +Z)에 구워져 있다. 그래서 진열 · 손 · 바구니 · 계산대 · 찍어 두는 자리가 그대로 쓴다.
// 몸통의 빛깔은 사진의 고른 빛깔에서 가져온다(포장이 사진과 한 벌로 보이게).
import * as THREE from 'three';

// 사진을 앞면의 가로세로에 맞춰 가운데를 잘라 그린 판(무늬)
function faceTex(img, aspect) {
  const H = 384, W = Math.max(64, Math.round(H * aspect)), cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cv.getContext('2d');
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = Math.max(W / iw, H / ih), w = iw * k, h = ih * k;
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function avgColor(img) {
  const cv = Object.assign(document.createElement('canvas'), { width: 8, height: 8 }), g = cv.getContext('2d'); g.drawImage(img, 0, 0, 8, 8);
  let r = 0, gg = 0, b = 0; try { const d = g.getImageData(0, 0, 8, 8).data; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } r /= 64; gg /= 64; b /= 64; } catch (_) { r = gg = b = 200; }
  const c = new THREE.Color(r / 255, gg / 255, b / 255), hsl = {}; c.getHSL(hsl); c.setHSL(hsl.h, Math.min(0.55, hsl.s * 0.9 + 0.05), Math.min(0.78, Math.max(0.42, hsl.l)));      // 너무 어둡거나 하얗지 않게
  return c.convertSRGBToLinear();
}
const up = (geo, y) => { geo.translate(0, y, 0); return geo; };

export function buildOwn(id, shape, size, img) {
  const [w, d, h] = size, g = new THREE.Group(); g.name = 'proto_' + id;
  const col = avgColor(img), body = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, metalness: 0 }); body.name = 'own_body_' + id;
  const pale = new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: 0.5 }); pale.name = 'own_cap_' + id;
  const lab = (aspect) => { const m = new THREE.MeshStandardMaterial({ map: faceTex(img, aspect), roughness: 0.45, metalness: 0 }); m.name = 'own_label_' + id; return m; };
  const add = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m); return m; };
  const E = 0.0012;      // 앞면 판을 몸통에서 띄우는 틈
  const arc = (r0, r1, hh, y, L) => up(new THREE.CylinderGeometry(r1 + E, r0 + E, hh, 28, 1, true, -L / 2, L), y);      // 둥근 몸통의 앞쪽을 감싸는 판(가운데가 +Z)
  if (shape === 'bottle') { const r = w / 2, pts = [[0, 0], [r * 0.92, 0], [r, h * 0.03], [r, h * 0.66], [r * 0.8, h * 0.78], [r * 0.4, h * 0.88], [r * 0.4, h * 0.93]].map(([x, y]) => new THREE.Vector2(x, y));
    add(new THREE.LatheGeometry(pts, 28), body); add(up(new THREE.CylinderGeometry(r * 0.46, r * 0.46, h * 0.07, 20), h * 0.965), pale);
    const L = 2.7, hh = h * 0.5; add(arc(r, r, hh, h * 0.36, L), lab(r * L / hh)); }
  else if (shape === 'can') { const r = w / 2; add(up(new THREE.CylinderGeometry(r, r, h * 0.94, 28), h * 0.47), body); add(up(new THREE.CylinderGeometry(r * 0.9, r, h * 0.06, 28), h * 0.97), new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.3, metalness: 0.7, name: 'own_top_' + id }));
    const L = 2.8, hh = h * 0.8; add(arc(r, r, hh, h * 0.47, L), lab(r * L / hh)); }
  else if (shape === 'cup') { const r1 = w / 2, r0 = r1 * 0.72, bh = h * 0.9; add(up(new THREE.CylinderGeometry(r1, r0, bh, 28), bh / 2), body); add(up(new THREE.CylinderGeometry(r1 * 1.04, r1 * 1.04, h * 0.1, 28), h * 0.95), pale);
    const L = 2.6, y0 = 0.1, y1 = 0.9, ra = r0 + (r1 - r0) * y0, rb = r0 + (r1 - r0) * y1, hh = bh * (y1 - y0); add(arc(ra, rb, hh, bh * (y0 + y1) / 2, L), lab((ra + rb) / 2 * L / hh)); }
  else if (shape === 'bag') {      // 가운데가 불룩하고 위아래가 눌린 봉지
    const bulge = (t) => 0.12 + 0.88 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), 0.6);
    const geo = new THREE.BoxGeometry(w, h, d, 6, 10, 2), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + h / 2) / h, side = 1 - Math.pow(Math.abs(p.getX(i)) / (w / 2), 4) * 0.35; p.setZ(i, p.getZ(i) * bulge(t) * side); } geo.computeVertexNormals(); add(up(geo, h / 2), body);
    const fw = w * 0.84, fh = h * 0.62, f = new THREE.PlaneGeometry(fw, fh, 6, 8), q = f.attributes.position; for (let i = 0; i < q.count; i++) { const t = (q.getY(i) + h * 0.5) / h, side = 1 - Math.pow(Math.abs(q.getX(i)) / (w / 2), 4) * 0.35; q.setZ(i, d / 2 * bulge(t) * side + E); } f.computeVertexNormals(); add(up(f, h / 2), lab(fw / fh));
    // 위아래의 눌러 붙인 자리(세로 골이 촘촘한 띠): 앞에서 보아도 납작한 판이 아니라 봉지로 읽히게
    { const cv = Object.assign(document.createElement('canvas'), { width: 128, height: 16 }), c2 = cv.getContext('2d'), k = col.clone().convertLinearToSRGB(), dk = k.clone().multiplyScalar(0.62), lt = k.clone().lerp(new THREE.Color(1, 1, 1), 0.25); for (let x = 0; x < 128; x += 4) { c2.fillStyle = '#' + (x % 8 ? dk : lt).getHexString(); c2.fillRect(x, 0, 4, 16); }
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const seam = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 }); seam.name = 'own_seam_' + id;
      for (const y of [h * 0.045, h * 0.955]) { const sg = new THREE.BoxGeometry(w * 1.02, h * 0.09, d * 0.16); sg.translate(0, y, 0); add(sg, seam); } } }
  else if (shape === 'pack') {      // 지붕 달린 팩
    const bh = h * 0.78; add(up(new THREE.BoxGeometry(w, bh, d), bh / 2), body);
    const roof = new THREE.BufferGeometry(), x = w / 2, z = d / 2, y0 = bh, y1 = h * 0.95; roof.setAttribute('position', new THREE.Float32BufferAttribute([-x, y0, z, x, y0, z, x, y1, 0, -x, y0, z, x, y1, 0, -x, y1, 0, x, y0, -z, -x, y0, -z, -x, y1, 0, x, y0, -z, -x, y1, 0, x, y1, 0, -x, y0, -z, -x, y0, z, -x, y1, 0, x, y0, z, x, y0, -z, x, y1, 0], 3)); roof.computeVertexNormals(); add(roof, pale);
    add(up(new THREE.BoxGeometry(w, h * 0.06, 0.004), h * 0.97), pale);
    const f = new THREE.PlaneGeometry(w, bh); f.translate(0, bh / 2, d / 2 + E); add(f, lab(w / bh)); }
  else if (shape === 'tri') {      // 삼각(세모 김밥 꼴): 모서리가 둥근 세모 기둥
    const sh = new THREE.Shape(), r = w * 0.09, P = [[-w / 2, 0], [w / 2, 0], [0, h]]; for (let i = 0; i < 3; i++) { const a = P[i], b = P[(i + 1) % 3], c = P[(i + 2) % 3], ab = Math.hypot(b[0] - a[0], b[1] - a[1]), ac = Math.hypot(c[0] - a[0], c[1] - a[1]); const p1 = [a[0] + (c[0] - a[0]) * r / ac, a[1] + (c[1] - a[1]) * r / ac], p2 = [a[0] + (b[0] - a[0]) * r / ab, a[1] + (b[1] - a[1]) * r / ab]; if (i === 0) sh.moveTo(...p1); else sh.lineTo(...p1); sh.quadraticCurveTo(a[0], a[1], p2[0], p2[1]); } sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 6 }); geo.translate(0, 0, -d / 2); add(geo, body);
    const f = new THREE.ShapeGeometry(sh, 6), uv = f.attributes.uv, q = f.attributes.position; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / w + 0.5, q.getY(i) / h); f.translate(0, 0, d / 2 + E); add(f, lab(w / h)); }
  else {      // 상자 · 그 밖
    add(up(new THREE.BoxGeometry(w, h, d), h / 2), body); const f = new THREE.PlaneGeometry(w, h); f.translate(0, h / 2, d / 2 + E); add(f, lab(w / h)); }
  return g;
}
