// 연습용 돈 · 동전 · 영수증 · 돈 접시 · 봉투(골라 사기 설계 7장). 장면 안에 놓이는 물건이다(가게와 같은 빛을 받는다). 가게 파일(store.glb)은 다시 굽지 않는다.
// 돈은 지어낸 **연습용 돈**이다. 진짜 돈의 그림(사람 얼굴 · 무늬 · 은행 이름)을 옮기지 않는다: 푸른빛 바탕에 큰 숫자, 가게의 해 그림, 귀퉁이마다 「연습용」.
// 포장 · 간판과 같은 길로 그린다(그 자리에서 그려 물건의 겉에 입힌다).
import * as THREE from 'three';

const F = '"Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
export const BW = 0.15, BH = 0.07;      // 천 원 한 장의 크기(m). 진짜 돈과 길이 · 너비의 견줌도 다르게 했다
const texOf = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const sun = (G, x, y, r, col) => { G.fillStyle = col; G.beginPath(); G.arc(x, y, r, 0, 7); G.fill(); G.strokeStyle = col; G.lineWidth = r * 0.24; G.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; G.beginPath(); G.moveTo(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4); G.lineTo(x + Math.cos(a) * r * 1.8, y + Math.sin(a) * r * 1.8); G.stroke(); } };
const stamp = (G, x, y, w, h, px) => { G.fillStyle = '#1d3f66'; G.beginPath(); G.roundRect(x, y, w, h, h * 0.3); G.fill(); G.fillStyle = '#fff'; G.font = `800 ${px}px ${F}`; G.textAlign = 'center'; G.textBaseline = 'middle'; G.fillText('연습용', x + w / 2, y + h / 2 + 2); };

// 천 원: 푸른빛. 가운데 큰 「1000」, 왼쪽에 해, 귀퉁이 둘에 「연습용」
let billT = null;
function billTex() {
  if (billT) return billT;
  const cv = Object.assign(document.createElement('canvas'), { width: 900, height: 420 }), G = cv.getContext('2d');
  const gr = G.createLinearGradient(0, 0, 900, 420); gr.addColorStop(0, '#9fc6ea'); gr.addColorStop(1, '#6f9fd3'); G.fillStyle = gr; G.fillRect(0, 0, 900, 420);
  G.strokeStyle = '#2f5f96'; G.lineWidth = 18; G.strokeRect(20, 20, 860, 380); G.strokeStyle = 'rgba(63,116,168,0.45)'; G.lineWidth = 4; G.strokeRect(42, 42, 816, 336);
  G.fillStyle = 'rgba(255,255,255,0.7)'; G.beginPath(); G.arc(190, 232, 104, 0, 7); G.fill(); sun(G, 190, 232, 46, '#e9a516');
  G.fillStyle = '#1d3f66'; G.textAlign = 'center'; G.textBaseline = 'middle'; G.font = `900 190px ${F}`; G.fillText('1000', 575, 200); G.font = `800 62px ${F}`; G.fillText('천 원', 575, 330);
  stamp(G, 56, 56, 190, 68, 48); stamp(G, 654, 296, 190, 68, 48);
  return (billT = texOf(cv));
}
const paper = new THREE.MeshStandardMaterial({ color: 0x8db5dd, roughness: 0.8 });
export function makeBill() {
  const face = new THREE.MeshStandardMaterial({ map: billTex(), roughness: 0.75, emissive: 0xffffff, emissiveMap: billTex(), emissiveIntensity: 0.05 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(BW, 0.0012, BH), [paper, paper, face, face, paper, paper]); m.castShadow = true; m.userData.face = face; m.name = 'bill'; return m;
}
// 동전: 오백 원은 노란빛, 백 원은 은빛(둘이 한눈에 다르게). 숫자와 「연습용」
const coinT = {};
function coinTex(v) {
  if (coinT[v]) return coinT[v];
  const cv = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), G = cv.getContext('2d'), gold = v === 500;
  G.fillStyle = gold ? '#e6c665' : '#cfd4d8'; G.beginPath(); G.arc(128, 128, 128, 0, 7); G.fill(); G.strokeStyle = gold ? '#a8862a' : '#8b9399'; G.lineWidth = 12; G.beginPath(); G.arc(128, 128, 112, 0, 7); G.stroke();
  G.fillStyle = gold ? '#5a4410' : '#3b4247'; G.textAlign = 'center'; G.textBaseline = 'middle'; G.font = `900 96px ${F}`; G.fillText(String(v), 128, 116); G.font = `800 34px ${F}`; G.fillText('연습용', 128, 186);
  return (coinT[v] = texOf(cv));
}
export function makeCoin(v) {
  const r = v === 500 ? 0.0135 : 0.0115, h = 0.0022, gold = v === 500, g = new THREE.Group();
  const side = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), new THREE.MeshStandardMaterial({ color: gold ? 0xd9b84f : 0xbfc5c9, roughness: 0.4, metalness: 0.6 })); side.position.y = h / 2; side.castShadow = true;
  const top = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshStandardMaterial({ map: coinTex(v), roughness: 0.45, metalness: 0.25, emissive: 0xffffff, emissiveMap: coinTex(v), emissiveIntensity: 0.1 })); top.rotation.x = -Math.PI / 2; top.position.y = h + 0.0002;
  g.add(side, top); g.userData.r = r; g.userData.v = v; g.name = 'coin'; return g;
}
// 영수증: 흰 종이 한 장. 가게 이름 · 산 것의 이름 줄. 값 보이기를 켰을 때만 값과 합이 적힌다
export const RW = 0.075, RH = 0.16;
export function makeReceipt(shop, rows, total, price, paid = 0) {
  const cv = Object.assign(document.createElement('canvas'), { width: 300, height: 640 }), G = cv.getContext('2d');
  G.fillStyle = '#fdfdf8'; G.fillRect(0, 0, 300, 640); G.fillStyle = '#2f7f86'; G.fillRect(0, 0, 300, 84); G.fillStyle = '#fff'; G.textAlign = 'center'; G.textBaseline = 'middle'; G.font = `800 38px ${F}`; G.fillText(shop || '햇살 편의점', 150, 44, 280);
  G.fillStyle = '#2b3338'; G.font = `800 34px ${F}`; G.fillText('영수증', 150, 126);
  G.strokeStyle = '#9aa3a8'; G.setLineDash([8, 8]); G.lineWidth = 3; G.beginPath(); G.moveTo(20, 164); G.lineTo(280, 164); G.stroke();
  rows.slice(0, 3).forEach((r, i) => { const y = 214 + i * 76; G.textAlign = 'left'; G.font = `700 30px ${F}`; G.fillStyle = '#2b3338'; G.fillText(r.w, 22, y, price ? 160 : 256); if (price) { G.textAlign = 'right'; G.fillText(Number(r.price).toLocaleString('ko-KR'), 280, y); } G.fillStyle = '#d5dade'; G.fillRect(22, y + 26, 256, 4); });
  G.beginPath(); G.moveTo(20, 462); G.lineTo(280, 462); G.stroke(); G.setLineDash([]);
  if (price) { G.textAlign = 'left'; G.font = `800 34px ${F}`; G.fillStyle = '#2b3338'; G.fillText('합', 22, 516); G.textAlign = 'right'; G.font = `900 44px ${F}`; G.fillText(Number(total).toLocaleString('ko-KR') + '원', 280, 516); }
  else { G.fillStyle = '#d5dade'; G.fillRect(22, 500, 256, 10); G.fillRect(22, 530, 170, 10); }
  if (price && paid > total) { G.textAlign = 'left'; G.font = `700 27px ${F}`; G.fillStyle = '#2b3338'; G.fillText('낸 돈', 22, 562); G.fillText('거스름돈', 22, 604); G.textAlign = 'right'; G.fillText(Number(paid).toLocaleString('ko-KR') + '원', 280, 562); G.font = `900 30px ${F}`; G.fillText(Number(paid - total).toLocaleString('ko-KR') + '원', 280, 604); }      // 영수증에 낸 돈과 거스름돈(값 보이기를 켠 날. 받은 동전과 맞아떨어진다)
  else sun(G, 150, 590, 16, '#f2b530');
  const mat = new THREE.MeshStandardMaterial({ map: texOf(cv), roughness: 0.85, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 });
  const geo = new THREE.PlaneGeometry(RW, RH, 1, 8), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getY(i) / RH + 0.5) * Math.PI) * 0.004);      // 종이가 살짝 휘어 있다
  geo.computeVertexNormals(); geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.name = 'receipt'; return m;
}
// 돈 접시: 계산대 위의 얕은 접시. 돈을 여기에 올린다. slots(n): 올릴 자리 n 칸의 자리와, 옅은 테두리(도움 「자리와 짧은 말」에서만 보인다)
export const TRAY = { w: 0.34, d: 0.25, h: 0.014 };
export const slotK = (n) => (n > 3 ? 1.0 : 1.22);      // 접시 위의 돈 한 장의 크기(장수가 적으면 조금 크게)
export function makeTray() {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0x2f7f86, roughness: 0.5 }), inner = new THREE.MeshStandardMaterial({ color: 0x3f9299, roughness: 0.7 }), { w, d, h } = TRAY, t = 0.012;
  const box = (sx, sy, sz, x, y, z, m = mat) => { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; g.add(b); };
  box(w, 0.004, d, 0, 0.002, 0, inner); box(w + t, h, t, 0, h / 2, d / 2); box(w + t, h, t, 0, h / 2, -d / 2); box(t, h, d + t, w / 2, h / 2, 0); box(t, h, d + t, -w / 2, h / 2, 0);
  const lineM = new THREE.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }), slotsG = new THREE.Group(); g.add(slotsG);
  g.userData.lineM = lineM;
  // 칸 i 의 자리(접시 안, 접시의 좌표): 계단처럼 조금씩 어긋나게 겹친다. 뒤에 올린 것이 앞(이쪽)으로 온다
  // 올린 돈은 한 장 한 장이 다 보이게 놓인다(몇 장을 올렸는지 셀 수 있게): 석 장까지는 한 줄로 크게, 넉 장부터는 두 줄로. 뒤에 올린 것이 앞(이쪽)으로 온다
  const lay = (n) => { const cols = n > 3 ? 2 : 1, rows = Math.ceil(n / cols), K = slotK(n), pitch = rows > 1 ? Math.min(BH * K + 0.006, (d - 0.016 - BH * K) / (rows - 1)) : 0; return { cols, rows, K, pitch }; };
  g.userData.slot = (i, n) => { const L = lay(n), col = L.cols === 2 ? i % 2 : 0, row = Math.floor(i / L.cols); return new THREE.Vector3(L.cols === 2 ? (col ? 0.081 : -0.081) : 0, 0.0055 + i * 0.0014, -(L.rows - 1) / 2 * L.pitch + row * L.pitch); };
  const nextM = new THREE.MeshBasicMaterial({ color: 0xf08a1c, transparent: true, opacity: 0, toneMapped: false, depthWrite: false, depthTest: false }), nextG = new THREE.Group(); g.add(nextG); g.userData.nextM = nextM;
  // 다음에 올릴 자리 하나: 굵은 주황 테(도움 「자리와 짧은 말」). 바닥 고리 · 고르기 테와 같은 주황
  g.userData.setNext = (i, n) => { nextG.clear(); if (i < 0 || i >= n) return; const p = g.userData.slot(i, n), K = slotK(n), e = 0.011; for (const [sx, sz, x, z] of [[BW * K + e, e, 0, -BH * K / 2], [BW * K + e, e, 0, BH * K / 2], [e, BH * K + e, -BW * K / 2, 0], [e, BH * K + e, BW * K / 2, 0]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), nextM); b.rotation.x = -Math.PI / 2; b.position.set(p.x + x, 0.0052 + i * 0.0014, p.z + z); b.renderOrder = 4; b.raycast = () => {}; nextG.add(b); } };
  g.userData.setSlots = (n) => { slotsG.clear(); for (let i = 0; i < n; i++) { const p = g.userData.slot(i, n), e = 0.004;
    const K = slotK(n), e2 = e * 1.5; for (const [sx, sz, x, z] of [[BW * K, e2, 0, -BH * K / 2], [BW * K, e2, 0, BH * K / 2], [e2, BH * K, -BW * K / 2, 0], [e2, BH * K, BW * K / 2, 0]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), lineM); b.rotation.x = -Math.PI / 2; b.position.set(p.x + x, 0.0046 + i * 0.0003, p.z + z); b.renderOrder = 3; b.raycast = () => {}; slotsG.add(b); } } };
  g.name = 'money_tray'; return g;
}
// 봉투: 가게 이름이 적힌 종이 봉투(손잡이 둘). 산 것이 위로 조금 보인다
export const BAG = { w: 0.4, d: 0.17, h: 0.3 };
export function makeBag(shop) {
  const g = new THREE.Group(), { w, d, h } = BAG, cv = Object.assign(document.createElement('canvas'), { width: 512, height: 460 }), G = cv.getContext('2d');
  G.fillStyle = '#f3ead6'; G.fillRect(0, 0, 512, 460); G.fillStyle = '#2f7f86'; G.fillRect(0, 300, 512, 110); sun(G, 256, 150, 52, '#f2b530'); G.fillStyle = '#fff'; G.textAlign = 'center'; G.textBaseline = 'middle'; G.font = `800 60px ${F}`; G.fillText(shop || '햇살 편의점', 256, 358, 480);
  const front = new THREE.MeshStandardMaterial({ map: texOf(cv), roughness: 0.85, side: THREE.DoubleSide }), plain = new THREE.MeshStandardMaterial({ color: 0xefe5cf, roughness: 0.9, side: THREE.DoubleSide }), dark = new THREE.MeshStandardMaterial({ color: 0xcdbf9f, roughness: 0.9, side: THREE.DoubleSide });
  const wall = (sx, sy, m, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), m); p.position.set(x, y, z); p.rotation.y = ry; p.castShadow = true; p.receiveShadow = true; g.add(p); };
  wall(w, h, front, 0, h / 2, d / 2, 0); wall(w, h, front, 0, h / 2, -d / 2, Math.PI); wall(d, h, plain, w / 2, h / 2, 0, Math.PI / 2); wall(d, h, plain, -w / 2, h / 2, 0, -Math.PI / 2);
  { const b = new THREE.Mesh(new THREE.PlaneGeometry(w, d), dark); b.rotation.x = -Math.PI / 2; b.position.y = 0.002; g.add(b); }
  const hm = new THREE.MeshStandardMaterial({ color: 0x2f7f86, roughness: 0.6 });
  for (const z of [d / 2, -d / 2]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.006, 8, 20, Math.PI), hm); t.position.set(0, h - 0.004, z); t.castShadow = true; g.add(t); }
  g.userData.grip = h + 0.05;      // 손잡이를 쥐는 높이
  // 봉투 안 k 째 물건의 자리(n 개 가운데): 나란히 서서 위가 조금 보인다
  g.userData.slot = (k, n, tall = 0.2) => new THREE.Vector3((k - (n - 1) / 2) * Math.min(0.095, (w - 0.08) / Math.max(1, n - 1)), Math.max(0.005, h - tall * 0.72), 0);
  g.name = 'bag'; return g;
}
