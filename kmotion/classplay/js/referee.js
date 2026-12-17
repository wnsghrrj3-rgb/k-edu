// 카메라 심판 — 보조 심판이다. 최종 판정은 언제나 선생님 버튼.
// 영상은 이 브라우저 안에서만 계산하고 저장·전송하지 않는다.
//  motion : 얼음(freeze) · 느리게(slow) · 흔들림 게이지(sway) · 모둠 자리 7구역(zones)
//  quiet  : 마이크 소리 게이지
//  hands  : 손가락 합(fingers) · 모두 같은 개수(same) · 같은 가위바위보(rps)
//  smile  : 웃음 감지(얼굴 모델은 인터넷에서 받아 옴 — 막히면 선생님 판정)
const LS = { cam: 'kmotion.camId', sens: 'classplay.sens', zones: 'classplay.zones' };
const VENDOR = new URL('../../vendor/', import.meta.url).href;
const FACE_MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
const MW = 64, MH = 36;
let visionMod = null, handLm = null, faceLm = null;

export const INFO = {
  freeze: ['🧊 움직임 심판', '움직이면 「땡!」'], slow: ['🐢 빠르기 심판', '너무 빠르면 경고'], sway: ['🦩 흔들림 게이지', '참고용 — 판정은 선생님이'],
  zones: ['🧊 모둠 자리 심판', '모둠 자리마다 움직임을 봐요'], quiet: ['🤫 소리 심판', '소리가 크면 「땡!」'],
  fingers: ['🖐️ 손가락 세기', '카메라 가까이에서 손을 펴요'], same: ['🖐️ 같은 숫자 심판', '한 사람이 한 손만 보여 줘요'], rps: ['✌️ 가위바위보 심판', '한 사람이 한 손만 보여 줘요'], smile: ['😐 웃음 심판', '얼굴을 카메라 쪽으로']
};

export function defaultZones(n) { const cols = 4, rows = 2; return { cols, rows, map: Array.from({ length: cols * rows }, (_, i) => i < n ? i : -1) }; }

export class Referee {
  constructor(host, mode, opts = {}) { this.host = host; this.mode = mode; this.o = opts; this.armed = false; this.viol = new Set(); this.okHold = 0; this.dead = false; this.prev = null; this.hot = {}; this.level = {}; this.sens = get(LS.sens, 6);
    this.kind = ['freeze', 'slow', 'sway', 'zones'].includes(mode) ? 'motion' : mode === 'quiet' ? 'quiet' : mode === 'smile' ? 'smile' : 'hands';
    this.zones = mode === 'zones' ? this.loadZones() : null; this.build(); this.start(); }
  loadZones() { const z = get(LS.zones, null), n = this.o.teams.length; return z && z.map && z.map.length === z.cols * z.rows ? z : defaultZones(n); }
  build() { const [title, sub] = INFO[this.mode]; const teams = this.o.teams || [];
    this.root = el(`<div class="ref"><div class="refhead"><b>${title}</b><small>${sub}</small><button class="refx" title="닫기">✕</button></div>
      <div class="refbody"><div class="refcam"><video autoplay playsinline muted></video><canvas class="ov"></canvas><div class="refst">카메라 준비 중…</div></div>
      <div class="refside"><div class="gauges"></div><div class="refmsg"></div>
      <div class="reffoot"><label class="sens">민감도 <input type="range" min="1" max="10" value="${this.sens}"></label>${this.mode === 'zones' ? '<button class="zbtn">🗺️ 자리 정하기</button>' : ''}</div>
      <div class="reftools"><select class="camsel"></select></div></div></div></div>`);
    this.host.append(this.root); this.video = this.root.querySelector('video'); this.ov = this.root.querySelector('.ov'); this.st = this.root.querySelector('.refst'); this.msg = this.root.querySelector('.refmsg'); this.gz = this.root.querySelector('.gauges');
    this.root.querySelector('.refx').onclick = () => this.o.onClose && this.o.onClose();
    this.root.querySelector('.sens input').oninput = e => { this.sens = +e.target.value; set(LS.sens, this.sens); };
    this.root.querySelector('.camsel').onchange = e => { set(LS.cam, e.target.value); this.openCam(e.target.value); };
    const zb = this.root.querySelector('.zbtn'); if (zb) zb.onclick = () => this.zoneSetup();
    const labels = this.mode === 'zones' ? teams.map(t => `${t.emoji} ${t.name}`) : this.kind === 'quiet' ? ['소리'] : this.kind === 'motion' ? ['움직임'] : [];
    this.gz.innerHTML = labels.map((l, i) => `<div class="gauge" data-i="${i}"><span>${l}</span><div class="gbar"><i></i></div><em></em></div>`).join('');
    this.mc = document.createElement('canvas'); this.mc.width = MW; this.mc.height = MH; this.mg = this.mc.getContext('2d', { willReadFrequently: true }); }
  async start() { try { if (this.kind === 'quiet') await this.openMic(); else { await this.openCam(get(LS.cam, '')); await this.listCams(); if (this.kind === 'hands') await this.loadHands(); if (this.kind === 'smile') await this.loadFace(); } if (!this.dead) { this.ready = true; this.st.textContent = ''; this.tick = setInterval(() => this.step(), 100); } }
    catch (e) { if (this.dead) return; this.failed = true; this.st.textContent = this.kind === 'smile' ? '😢 웃음 심판을 불러오지 못했어요. 선생님이 판정해 주세요.' : this.kind === 'quiet' ? '😢 마이크를 쓸 수 없어요. 선생님이 판정해 주세요.' : '😢 카메라를 쓸 수 없어요. 선생님이 판정해 주세요.'; console.warn('[심판]', e); } }
  async openCam(id) { if (this.stream) this.stream.getTracks().forEach(t => t.stop()); const base = { width: { ideal: 960 }, height: { ideal: 540 } };
    try { this.stream = await navigator.mediaDevices.getUserMedia({ video: Object.assign(id ? { deviceId: { exact: id } } : { facingMode: 'user' }, base), audio: false }); } catch (e) { if (!id) throw e; this.stream = await navigator.mediaDevices.getUserMedia({ video: base, audio: false }); }
    if (this.dead) { this.stream.getTracks().forEach(t => t.stop()); return; } this.video.srcObject = this.stream; await this.video.play().catch(() => {}); this.prev = null; }
  async listCams() { try { const ds = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); const cur = this.stream.getVideoTracks()[0].getSettings().deviceId; this.root.querySelector('.camsel').innerHTML = ds.map((d, i) => `<option value="${d.deviceId}"${d.deviceId === cur ? ' selected' : ''}>📷 ${d.label || '카메라 ' + (i + 1)}</option>`).join(''); } catch (_) {} }
  async openMic() { this.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); this.ac = new (window.AudioContext || window.webkitAudioContext)(); const src = this.ac.createMediaStreamSource(this.mic); this.an = this.ac.createAnalyser(); this.an.fftSize = 1024; src.connect(this.an); this.buf = new Float32Array(this.an.fftSize); this.root.querySelector('.refcam').classList.add('mic'); this.root.querySelector('.camsel').remove(); }
  async vision() { if (!visionMod) visionMod = await import(VENDOR + 'tasks-vision/vision_bundle.mjs'); return visionMod; }
  async loadHands() { if (handLm) return; this.st.textContent = '손 인식 준비 중…'; const v = await this.vision(); const files = await v.FilesetResolver.forVisionTasks(VENDOR + 'tasks-vision/wasm');
    const mk = d => v.HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: VENDOR + 'models/hand_landmarker.task', delegate: d }, runningMode: 'VIDEO', numHands: 8, minHandDetectionConfidence: .4, minHandPresenceConfidence: .4, minTrackingConfidence: .4 });
    try { handLm = await mk('GPU'); } catch (_) { handLm = await mk('CPU'); } }
  async loadFace() { if (faceLm) return; this.st.textContent = '웃음 심판 준비 중…'; const v = await this.vision(); const files = await v.FilesetResolver.forVisionTasks(VENDOR + 'tasks-vision/wasm');
    const mk = d => v.FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: FACE_MODEL, delegate: d }, runningMode: 'VIDEO', numFaces: 4, outputFaceBlendshapes: true });
    try { faceLm = await mk('GPU'); } catch (_) { faceLm = await mk('CPU'); } }

  // 심판 켜기/끄기 · 결과 알리기
  arm(on) { if (on && !this.armed) { this.armAt = performance.now(); } this.armed = !!on; this.root.classList.toggle('armed', this.armed); if (on) this.say('👀 지켜보는 중…', ''); }
  reset() { this.viol.clear(); this.okHold = 0; this.gz.querySelectorAll('.gauge').forEach(g => g.classList.remove('bad')); this.say('', ''); }
  report() { if (!this.ready || this.mode === 'sway') return; const teams = this.o.teams || [];
    if (this.kind === 'hands') return;   // 손 심판은 맞는 순간 바로 알린다
    if (this.mode === 'zones') { const bad = [...this.viol].sort(); this.say(bad.length ? `땡! ${bad.map(i => teams[i].name).join(' · ')}` : '모든 모둠 통과! 👍', bad.length ? 'bad' : 'good'); this.o.onVerdict && this.o.onVerdict({ zones: bad, note: bad.length ? `카메라: ${bad.map(i => teams[i].name).join(' · ')} 움직임` : '카메라: 모두 통과' }); }
    else { const bad = this.viol.size > 0; const why = this.kind === 'quiet' ? '소리가 났어요' : this.kind === 'smile' ? '웃었어요' : this.mode === 'slow' ? '너무 빨랐어요' : '움직였어요'; this.say(bad ? `땡! ${why}` : '통과! 👍', bad ? 'bad' : 'good'); this.o.onVerdict && this.o.onVerdict({ res: bad ? 'fail' : 'ok', note: (this.kind === 'quiet' ? '마이크: ' : '카메라: ') + (bad ? why : '통과') }); }
    this.viol.clear(); }
  say(t, cls) { this.msg.textContent = t; this.msg.className = 'refmsg ' + (cls || ''); }
  ddang(i) { if (this.viol.has(i)) return; this.viol.add(i); const g = this.gz.querySelector(`.gauge[data-i="${i}"]`); if (g) g.classList.add('bad'); this.say('땡!', 'bad'); this.o.sfx && this.o.sfx('ddang'); this.root.classList.add('flash'); setTimeout(() => this.root.classList.remove('flash'), 350); }
  thr() { const base = 0.003 + (10 - this.sens) * 0.004; return this.mode === 'slow' ? base * 4 : this.o.loose ? base * 2.5 : base; }
  gauge(i, v, thr) { const g = this.gz.querySelector(`.gauge[data-i="${i}"]`); if (!g) return; const p = Math.min(1, v / (thr * 2)); const bar = g.querySelector('i'); bar.style.width = (p * 100) + '%'; bar.classList.toggle('over', v > thr); }

  step() { if (this.dead || !this.ready) return; if (this.kind === 'quiet') return this.stepMic(); const v = this.video; if (!v.videoWidth) return;
    const ov = this.ov; if (ov.width !== 320) { ov.width = 320; ov.height = 180; } const g = ov.getContext('2d'); g.save(); g.translate(320, 0); g.scale(-1, 1); g.drawImage(v, 0, 0, 320, 180); g.restore();
    if (this.kind === 'motion') this.stepMotion(g); else if (this.kind === 'hands') this.stepHands(g); else this.stepSmile(g); }
  stepMotion(g) { this.mg.save(); this.mg.translate(MW, 0); this.mg.scale(-1, 1); this.mg.drawImage(this.video, 0, 0, MW, MH); this.mg.restore(); const d = this.mg.getImageData(0, 0, MW, MH).data; const cur = new Uint8Array(MW * MH); for (let i = 0, j = 0; i < d.length; i += 4, j++) cur[j] = (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10;
    const prev = this.prev; this.prev = cur; if (!prev) return; const Z = this.zones, nz = Z ? this.o.teams.length : 1; const cnt = new Float32Array(nz), tot = new Float32Array(nz);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const j = y * MW + x; let z = 0; if (Z) { z = Z.map[Math.min(Z.rows - 1, Math.floor(y / MH * Z.rows)) * Z.cols + Math.min(Z.cols - 1, Math.floor(x / MW * Z.cols))]; if (z < 0 || z >= nz) continue; } tot[z]++; if (Math.abs(cur[j] - prev[j]) > 22) cnt[z]++; }
    const thr = this.thr(), grace = performance.now() - (this.armAt || 0) < 500;
    for (let z = 0; z < nz; z++) { const val = tot[z] ? cnt[z] / tot[z] : 0; this.level[z] = (this.level[z] || 0) * .5 + val * .5; this.gauge(z, this.level[z], thr);
      if (val > thr) this.hot[z] = (this.hot[z] || 0) + 1; else this.hot[z] = 0; if (this.armed && !grace && this.mode !== 'sway' && this.hot[z] >= 2) this.ddang(z); }
    if (Z) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const cw = 320 / Z.cols, ch = 180 / Z.rows; Z.map.forEach((t, i) => { const x = (i % Z.cols) * cw, y = Math.floor(i / Z.cols) * ch; g.strokeRect(x, y, cw, ch); if (t >= 0 && t < nz) { g.fillStyle = this.viol.has(t) ? 'rgba(239,68,68,.55)' : 'rgba(0,0,0,.35)'; g.fillRect(x + cw / 2 - 16, y + ch / 2 - 13, 32, 26); g.fillStyle = '#fff'; g.fillText(String(t + 1), x + cw / 2, y + ch / 2); } }); } }
  stepMic() { this.an.getFloatTimeDomainData(this.buf); let s = 0; for (let i = 0; i < this.buf.length; i++) s += this.buf[i] * this.buf[i]; const rms = Math.sqrt(s / this.buf.length); const thr = 0.01 + (10 - this.sens) * 0.012; this.level[0] = (this.level[0] || 0) * .6 + rms * .4; this.gauge(0, this.level[0], thr);
    if (rms > thr) this.hot[0] = (this.hot[0] || 0) + 1; else this.hot[0] = 0; if (this.armed && performance.now() - this.armAt > 500 && this.hot[0] >= 3) this.ddang(0); }
  static fingers(h) { const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y); const w = h[0], span = d(h[9], w) || 1; const tips = [8, 12, 16, 20], pips = [6, 10, 14, 18]; const ext = tips.filter((t, i) => d(h[t], w) > d(h[pips[i]], w) * 1.05).length; const thumb = d(h[4], h[17]) > d(h[3], h[17]) * 1.1 && d(h[4], h[5]) > span * .45; return ext + (thumb ? 1 : 0); }
  stepHands(g) { if (!handLm) return; let res; try { res = handLm.detectForVideo(this.video, performance.now()); } catch (_) { return; } const hands = (res && res.landmarks) || []; const counts = hands.map(Referee.fingers);
    g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; hands.forEach((h, i) => { const x = (1 - h[9].x) * 320, y = h[9].y * 180; const lab = this.mode === 'rps' ? (counts[i] <= 1 ? '✊' : counts[i] <= 3 ? '✌️' : '🖐️') : String(counts[i]); g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText(lab, x, y + 1); });
    const need = this.o.need || 4; let ok = false, text = '';
    if (this.mode === 'fingers') { const sum = counts.reduce((a, b) => a + b, 0); ok = sum === this.o.target; text = `손 ${hands.length}개 · 손가락 ${sum}개 (목표 ${this.o.target})`; }
    else if (this.mode === 'same') { ok = hands.length >= need && counts.every(c => c === counts[0]) && counts[0] >= 1; text = `손 ${hands.length}개 (${need}개 필요) · ${counts.join(' ') || '–'}`; }
    else { const k = counts.map(c => c <= 1 ? 0 : c <= 3 ? 1 : 2); ok = hands.length >= need && k.every(c => c === k[0]); text = `손 ${hands.length}개 (${need}개 필요)`; }
    this.okHold = ok ? this.okHold + 1 : 0; if (this.okHold === 8) { this.say('딱 맞아요! 🎉', 'good'); this.o.sfx && this.o.sfx('ok'); this.o.onVerdict && this.o.onVerdict({ res: 'ok', note: '카메라: 맞았어요' }); } else if (this.okHold < 8) this.say(text, ''); }
  stepSmile(g) { if (!faceLm) return; let res; try { res = faceLm.detectForVideo(this.video, performance.now()); } catch (_) { return; } const bs = (res && res.faceBlendshapes) || []; let mx = 0; bs.forEach((b, i) => { const sc = n => (b.categories.find(c => c.categoryName === n) || { score: 0 }).score; const s = (sc('mouthSmileLeft') + sc('mouthSmileRight')) / 2; mx = Math.max(mx, s); const lm = res.faceLandmarks[i][1]; g.font = '22px sans-serif'; g.textAlign = 'center'; g.fillText(s > .5 ? '😆' : '😐', (1 - lm.x) * 320, lm.y * 180 - 26); });
    const thr = 0.35 + (10 - this.sens) * 0.05; if (!this.gz.children.length) this.gz.innerHTML = '<div class="gauge" data-i="0"><span>웃음</span><div class="gbar"><i></i></div><em></em></div>'; this.gauge(0, mx, thr); if (!this.viol.size) this.say(`얼굴 ${bs.length}개`, '');
    if (mx > thr) this.hot[0] = (this.hot[0] || 0) + 1; else this.hot[0] = 0; if (this.armed && this.hot[0] >= 3) this.ddang(0); }

  // 모둠 자리 정하기: 칸을 누를 때마다 모둠 번호가 바뀐다
  zoneSetup() { const n = this.o.teams.length; const Z = this.zones; const dlg = el(`<div class="zdlg"><div class="zcard"><h3>🗺️ 모둠 자리 정하기</h3><p>카메라에 보이는 대로, 칸을 눌러 그 자리에 앉은 모둠 번호를 맞춰요. (✕ = 안 봄)</p>
      <div class="zsize">칸 나누기 <button data-g="3x2">3×2</button><button data-g="4x2">4×2</button><button data-g="4x3">4×3</button><button data-g="7x1">7×1</button></div><div class="zgridwrap"><canvas width="640" height="360"></canvas><div class="zgrid"></div></div><div class="wrow"><button class="wbtn">저장</button></div></div></div>`); document.body.append(dlg);
    const cv = dlg.querySelector('canvas'), cg = cv.getContext('2d'), grid = dlg.querySelector('.zgrid'); const paint = setInterval(() => { if (this.video.videoWidth) { cg.save(); cg.translate(640, 0); cg.scale(-1, 1); cg.drawImage(this.video, 0, 0, 640, 360); cg.restore(); } }, 120);
    const draw = () => { grid.style.gridTemplateColumns = `repeat(${Z.cols},1fr)`; grid.style.gridTemplateRows = `repeat(${Z.rows},1fr)`; grid.innerHTML = Z.map.map((t, i) => `<button data-i="${i}" class="${t < 0 ? 'off' : ''}">${t < 0 ? '✕' : (t + 1) + '모둠'}</button>`).join(''); grid.querySelectorAll('button').forEach(b => b.onclick = () => { const i = +b.dataset.i; Z.map[i] = Z.map[i] + 1 >= n ? -1 : Z.map[i] + 1; draw(); }); };
    dlg.querySelectorAll('.zsize button').forEach(b => b.onclick = () => { const [c, r] = b.dataset.g.split('x').map(Number); Z.cols = c; Z.rows = r; Z.map = Array.from({ length: c * r }, (_, i) => i < n ? i : -1); draw(); });
    dlg.querySelector('.wbtn').onclick = () => { set(LS.zones, Z); clearInterval(paint); dlg.remove(); }; draw(); }
  destroy() { this.dead = true; clearInterval(this.tick); if (this.stream) this.stream.getTracks().forEach(t => t.stop()); if (this.mic) this.mic.getTracks().forEach(t => t.stop()); if (this.ac) this.ac.close().catch(() => {}); this.root.remove(); }
}
