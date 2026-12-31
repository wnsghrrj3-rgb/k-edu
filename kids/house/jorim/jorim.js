// 조림이 부품 — 견본(handoff kedu/kids/jorim/sample/engine.js)의 움직임 코드를 한 부품으로 묶은 것.
// 움직임의 수치(배율 ds · 닻 자리 UA · 뼈 자리 DEF · 시간)는 준호가 보고 통과한 값이라 바꾸지 않았다.
// 견본과 다른 것: ① 그림을 글자(base64) 대신 img/ 파일로 불러온다 ② 꼭 필요한 그림(앉은 표정 · 서기와 앉기 · 걷기)부터 받고
// 나머지는 뒤에서 받는다 — 다 오기 전에 부른 동작은 그 그림이 올 때까지 기다렸다가 한다 ③ WebGL 이 없으면 그물 휘기 없이 그림만 바꿔 그린다.
//
// 쓰는 법
//   import { Jorim } from '…/jorim/jorim.js';
//   await Jorim.mount(stageEl);            // 무대(1280×720 기준 좌표, 바닥은 y 470~672) 안에 그림자 · 캔버스를 둔다
//   Jorim.run(async (t) => { await Jorim.go(640, 620, 'walk', t); await Jorim.sitDown(t); });
//   go(x,y,'walk'|'run'|'bag') · sitDown() · standUp() · lieDown() · show(name, 넘어가는 시간) · hopUp() · bubi() · point(u,v) · good() · hmm()
//   t(차례 표)는 빼도 된다 — 빼면 지금 차례로 친다. run() 을 다시 부르면 앞 차례의 움직임은 그 자리에서 멈춘다(Stop).
//   주소에 ?nogl 이면 WebGL 을 쓰지 않는 길로, ?speed=3 이면 세 배 빠르게(확인용).

const SIZE = { walk0: [582, 422], walk1: [582, 422], walk2: [582, 422], walk3: [582, 422], bag0: [649, 426], bag1: [649, 426], bag2: [649, 426], bag3: [649, 426], sit0: [390, 425], sit1: [390, 425], sit2: [390, 425], sit3: [390, 425], run0: [680, 418], run1: [680, 418], run2: [680, 418], run3: [680, 418], bubi0: [761, 374], bubi1: [708, 389], bubi2: [747, 386], bubi3: [739, 407], side0: [572, 405], side1: [543, 393], side2: [462, 425], side3: [604, 332], jump: [822, 746], sniff: [718, 760], bun: [247, 132], br0: [760, 403], br1: [718, 411], br2: [778, 423], br3: [634, 417], wave: [379, 402], laugh: [331, 394], wink: [319, 366], bow: [404, 366], sleep: [405, 252] };
const IMG_V = 1;
const imgUrl = (n) => new URL('img/' + n + '.webp?v=' + IMG_V, import.meta.url).href;

// ---------- 뼈 자리(견본 그대로) ----------
const R = (k, cx, cy, rx, ry, px, py, amp, f, ph) => ({ t: 'rot', k, cx, cy, rx, ry, px, py, amp, f, ph: ph || 0, cur: 0, p: Math.random() * 6 });
const E = (cx, cy, rx, ry) => ({ t: 'eye', cx, cy, rx: rx || .065, ry: ry || .06 });
const DEF = {};
const grp = (name, ds, b) => { for (let i = 0; i < 4; i++)DEF[name + i] = { ds, b }; };
grp('walk', .64, [R('tail', .17, .3, .2, .32, .27, .5, 6, 1.6), R('tail', .2, .1, .16, .15, .2, .3, 6, 1.6, -1.1), R('ear', .6, .3, .12, .2, .62, .12, 6, 3.2), R('tag', .77, .65, .08, .08, .76, .56, 10, 3.2), R('tongue', .9, .42, .07, .07, .85, .36, 7, 3.2), R('head', .78, .25, .3, .3, .66, .48, 1.8, 3.2), E(.8, .185, .05, .06)]);
grp('bag', .62, [R('tail', .17, .28, .2, .3, .28, .5, 7, 1.6), R('ear', .6, .33, .11, .18, .63, .15, 5, 3.2), R('tag', .72, .66, .07, .07, .72, .57, 9, 3.2), R('bag', .88, .6, .15, .24, .86, .38, 6, 1.6), E(.75, .18, .045, .06)]);
grp('run', .62, []);
const st = [R('tail', .1, .83, .14, .15, .22, .9, 8, 2.2), R('tag', .62, .69, .12, .13, .6, .58, 6, 1.3)];
DEF.sit0 = { ds: .7, b: [...st, R('head', .55, .3, .6, .38, .55, .55, 2, .45), R('ear', .2, .4, .12, .2, .25, .2, 3, .9), R('ear', .87, .35, .1, .2, .83, .18, 3, .9, 1), E(.47, .2), E(.69, .175)] };
DEF.sit1 = { ds: .7, b: [R('tail', .1, .83, .14, .15, .22, .9, 8, 2.2), R('tag', .72, .72, .12, .13, .7, .6, 6, 1.3), R('head', .55, .3, .6, .4, .6, .56, 3, .5), E(.35, .28), E(.52, .165)] };
DEF.sit2 = { ds: .7, b: [R('tail', .1, .83, .14, .15, .22, .9, 5, 1.2), R('tag', .62, .67, .12, .13, .6, .57, 7, 2), R('ear', .3, .12, .16, .16, .38, .25, 5, 6), R('ear', .8, .1, .14, .15, .72, .22, 5, 6, 1), E(.5, .235), E(.69, .225)] };
DEF.sit3 = { ds: .7, b: [R('tail', .1, .83, .14, .15, .22, .9, 3, .5), R('head', .55, .4, .6, .36, .5, .62, 1.6, .35), E(.57, .435, .06, .05), E(.76, .455, .06, .05)] };
DEF.side0 = { ds: .7, b: [R('tail', .17, .3, .2, .3, .25, .48, 7, 2), R('ear', .6, .3, .12, .2, .63, .13, 3, .9), R('tag', .79, .65, .08, .08, .78, .56, 7, 1.3), E(.83, .175, .045, .06)] };
DEF.side1 = { ds: .7, b: [R('tail', .17, .55, .18, .28, .22, .75, 7, 2), R('ear', .62, .3, .12, .2, .65, .13, 3, .9), R('tag', .76, .66, .08, .08, .75, .57, 7, 1.3), E(.82, .185, .045, .06)] };
DEF.side2 = { ds: .7, b: [R('tail', .12, .78, .16, .2, .25, .85, 8, 2.2), R('ear', .55, .3, .15, .22, .6, .12, 3, .9), R('tag', .78, .62, .08, .08, .77, .53, 7, 1.3), R('head', .7, .25, .4, .32, .6, .5, 2, .5), E(.77, .16, .06, .06)] };
DEF.side3 = { ds: .62, b: [R('tail', .12, .75, .15, .2, .25, .8, 5, .6), R('ear', .64, .33, .11, .25, .67, .12, 2, .5), R('tag', .78, .76, .08, .08, .77, .66, 5, 1), R('head', .78, .3, .28, .35, .68, .6, 2, .4), E(.83, .24, .045, .07)] };
for (let i = 0; i < 4; i++)DEF['bubi' + i] = { ds: .56, b: [] };
DEF.jump = { ds: .36, b: [R('tail', .2, .3, .24, .3, .36, .5, 6, 3), R('ear', .42, .25, .13, .14, .52, .2, 7, 3), R('ear', .93, .3, .09, .13, .88, .18, 7, 3, 1), R('tongue', .79, .47, .08, .09, .76, .38, 6, 3)] };
DEF.sniff = { ds: .36, b: [R('tail', .82, .48, .2, .24, .67, .58, 8, 2.6), R('head', .3, .2, .42, .3, .36, .46, 3, 1.4), R('tag', .22, .67, .1, .08, .22, .58, 6, 1.4)] };
for (const n of ['br0', 'br1', 'br2', 'br3'])DEF[n] = { ds: .62, b: [] };
DEF.br0.b = [R('tail', .13, .25, .18, .3, .22, .5, 10, 4), E(.555, .535, .05, .07), E(.685, .46, .04, .07)];
DEF.br1.b = [R('tail', .13, .42, .17, .28, .24, .62, 9, 3.5), R('head', .6, .3, .4, .36, .55, .6, 2, 1.2)];
DEF.br2.b = [R('tail', .1, .25, .16, .26, .2, .45, 11, 4.5), R('paw', .8, .6, .14, .14, .66, .58, 7, 5), E(.62, .31, .05, .07), E(.74, .25, .035, .07)];
DEF.br3.b = [R('tail', .14, .42, .17, .28, .26, .6, 9, 3.5), R('head', .62, .35, .42, .38, .5, .7, 2.4, 4)];
const ft = [R('tail', .1, .82, .14, .15, .22, .9, 8, 2.2)];
DEF.wave = { ds: .74, b: [...ft, R('paw', .87, .42, .17, .17, .76, .62, 13, 3.2), R('tag', .6, .63, .11, .1, .6, .55, 6, 1.3), E(.43, .225), E(.62, .155)] };
DEF.laugh = { ds: .74, b: [R('tail', .1, .82, .14, .15, .22, .9, 10, 3), R('head', .5, .3, .62, .42, .5, .56, 2.6, 3), R('tag', .6, .63, .11, .1, .6, .55, 8, 3)] };
DEF.wink = { ds: .74, b: [R('tail', .1, .82, .14, .15, .22, .9, 8, 2.2), R('head', .55, .3, .62, .42, .55, .6, 2, .6), E(.62, .165)] };
DEF.bow = { ds: .74, b: [R('tail', .25, .18, .26, .24, .2, .4, 13, 4.5), E(.6, .53, .05, .06), E(.8, .455, .05, .06)] };
DEF.sleep = { ds: .74, b: [] };
const UA = { side0: .68, side1: .68, side2: .7, side3: .6, walk0: .66, walk1: .66, walk2: .66, walk3: .66, bag0: .6, bag1: .6, bag2: .6, bag3: .6, run0: .6, run1: .6, run2: .6, run3: .6 };
const CYC = { walk: ['walk0', 'walk1', 'walk2', 'walk3'], bag: ['bag0', 'bag1', 'bag2', 'bag3'], run: ['run0', 'run1', 'run2', 'run3'] };
const FRONT = (n) => /^sit\d$/.test(n);
const VIEW = (n) => /^bubi/.test(n) ? 'up' : /^(sit\d|wave|laugh|wink|jump|sleep|bow)/.test(n) ? 'front' : 'side';
// 먼저 받는 그림: 앉은 표정 · 서기와 앉기 · 걷기(이것이 오면 움직이기 시작한다)
const FIRST = ['sit0', 'sit1', 'sit2', 'sit3', 'side0', 'side1', 'side2', 'side3', 'walk0', 'walk1', 'walk2', 'walk3'];

const W = typeof window !== 'undefined';
const QS = W ? location.search : '';
const SPEED = Math.max(1, Math.min(8, +((/[?&]speed=(\d+)/.exec(QS) || [])[1] || 1)));
const NOGL = /[?&]nogl\b/.test(QS);

const CW = 760, AX = 380, AY = 690, N = 36;
let stage = null, cv = null, shadow = null, gl = null, gl2 = false, ctx = null, U = 1;
const pc = (n) => (n / 12.8) + 'cqw';

// ---------- WebGL(못 쓰면 2D) ----------
let prog, uA, pb, V = (N + 1) * (N + 1);
const pos = new Float32Array(V * 2), uvs = new Float32Array(V * 2), idx = new Uint16Array(N * N * 6);
for (let j = 0, k = 0; j <= N; j++)for (let i = 0; i <= N; i++, k++) { uvs[k * 2] = i / N; uvs[k * 2 + 1] = j / N; }
for (let j = 0, k = 0; j < N; j++)for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx[k++] = a; idx[k++] = b; idx[k++] = c; idx[k++] = b; idx[k++] = d; idx[k++] = c; }
function initGL() {
  if (NOGL) return false;
  try { gl = cv.getContext('webgl2', { premultipliedAlpha: true, antialias: true }) || cv.getContext('webgl', { premultipliedAlpha: true, antialias: true }); } catch (e) { gl = null; }
  if (!gl) return false;
  gl2 = (typeof WebGL2RenderingContext !== 'undefined') && gl instanceof WebGL2RenderingContext;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p;attribute vec2 uv;varying vec2 v;void main(){v=uv;gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D t;uniform float a;varying vec2 v;void main(){gl_FragColor=texture2D(t,v)*a;}'));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; }
  gl.useProgram(prog); uA = gl.getUniformLocation(prog, 'a');
  pb = gl.createBuffer(); const ub = gl.createBuffer(), ib = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
  const aUV = gl.getAttribLocation(prog, 'uv'); gl.enableVertexAttribArray(aUV); gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
  const aP = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  return true;
}

// ---------- 그림 받기 ----------
const SP = {}, LOADING = {};
function load(name) {
  if (LOADING[name]) return LOADING[name];
  LOADING[name] = new Promise((res) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => {
      const d = DEF[name]; let tx = null;
      if (gl) {
        tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (gl2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
        else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        d.b.forEach((b) => { if (b.w) return; b.w = new Float32Array(V); for (let k = 0; k < V; k++) { const u = uvs[k * 2], v = uvs[k * 2 + 1]; const dd = Math.hypot((u - b.cx) / b.rx, (v - b.cy) / b.ry);
          let x = dd < .5 ? 1 : dd >= 1 ? 0 : 1 - ((dd - .5) / .5); b.w[k] = x * x * (3 - 2 * x); } });
      }
      SP[name] = { tx, im, w: SIZE[name][0], h: SIZE[name][1], ds: d.ds, b: d.b, ua: UA[name] || .5 }; res(true);
    };
    im.onerror = () => { delete LOADING[name]; res(false); };      // 못 받았다: 다음에 부를 때 다시 받는다
    im.src = imgUrl(name);
  });
  return LOADING[name];
}
// 그 그림들이 올 때까지 기다린다(이미 왔으면 바로)
async function want(names, t) {
  const miss = names.filter((n) => !SP[n] && DEF[n]); if (!miss.length) return;
  await Promise.all(miss.map(load)); if (t != null) chk(t);
}

// ---------- 조림이 상태 ----------
const dog = { x: -300, y: 610, flip: 1, fv: 1, sprite: 'sit0', prev: null, fade: 1, fadeDur: .12, cyc: null, mode: 'still', hop: 0, lean: 0, gait: 1, sx: 1, sy: 1, s: 0, sv: 0, ph: 0, blink: 0, nextBlink: 2,
  gain: { tail: 1, ear: 1, head: 1, tag: 1, tongue: 1, bag: 1, paw: 1 }, rate: 1, breath: 1 };
// dog.fix 를 주면 자리와 상관없이 그 크기로 선다(집 지도처럼 작은 방 안). 화면이 바뀌면 app.js 가 0 으로 되돌린다
const depth = () => dog.fix || .78 + (dog.y - 470) / 210 * .34;
function setSprite(n, fade, kick) {
  if (!SP[n]) { load(n); return; }      // 아직 안 온 그림: 바꾸지 않고 받기만 시작한다(동작들은 want 로 미리 기다린다)
  if (dog.sprite === n && !dog.cyc) return; dog.prev = dog.sprite; dog.sprite = n; dog.cyc = null; dog.fadeDur = fade == null ? .12 : fade; dog.fade = dog.fadeDur > 0 ? 0 : 1;
  const va = VIEW(dog.prev), vb = VIEW(n); dog.kind = (va === vb || dog.fadeDur < .09) ? null : (va === 'up' || vb === 'up') ? 'roll' : 'turn'; if (dog.kind) dog.fadeDur = Math.max(dog.fadeDur, .26); if (kick) { dog.s = kick; dog.sv = 0; }
}
function pt(u, v) { const s = SP[dog.sprite] || SP.sit0 || { ua: .5, w: 390, h: 425, ds: .7 }, d = depth(); return [dog.x + dog.flip * (u - s.ua) * s.w * s.ds * d, dog.y - ((1 - v) * s.h * s.ds + dog.hop) * d]; }

let last = 0, T = 0, frameWaiters = [], ticking = false;
function tick(ms) {
  const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms;
  for (let i = 0; i < SPEED; i++) { T += dt; update(dt); }
  draw(); const fw = frameWaiters; frameWaiters = []; fw.forEach((f) => f(dt * SPEED)); requestAnimationFrame(tick);
}
const TAU = 6.2832;
function update(dt) {
  dog.sv += (-260 * dog.s - 16 * dog.sv) * dt; dog.s += dog.sv * dt; dog.fv += (dog.flip - dog.fv) * Math.min(1, dt * 20);
  if (dog.fade < 1) dog.fade = Math.min(1, dog.fade + dt / dog.fadeDur);
  const g = dog.gait;
  if (dog.mode === 'walk' || dog.mode === 'bag') { dog.ph += dt * TAU * 1.55 * (.25 + .75 * g); dog.hop = 4 * (1 + Math.cos(2 * dog.ph - 4.712)) * g; dog.lean = Math.sin(2 * dog.ph - 3.6) * .012 * g; dog.sx = 1; dog.sy = 1; }
  else if (dog.mode === 'run') { const p0 = dog.ph % TAU; dog.ph += dt * TAU * 2.25 * (.45 + .55 * g); const p1 = dog.ph % TAU; const s = Math.sin(dog.ph - 1.5708);
    dog.hop = Math.max(0, s) * 44 * g; dog.lean = -.08 * Math.cos(dog.ph - 1.5708) * g; dog.sx = 1 + .04 * s * g; dog.sy = 1 - .03 * s * g;
    if (p0 < 4.712 && p1 >= 4.712) { dog.s = -.06; puffs(2); } }
  else { dog.hop += (0 - dog.hop) * Math.min(1, dt * 14); if (!dog.rock) dog.lean += (0 - dog.lean) * Math.min(1, dt * 10); dog.sx += (1 - dog.sx) * Math.min(1, dt * 12); dog.sy += (1 - dog.sy) * Math.min(1, dt * 12); }
  dog.nextBlink -= dt; if (dog.nextBlink < 0) { dog.blinkT = .16; dog.nextBlink = 2.2 + Math.random() * 3; }
  if (dog.blinkT > 0) { dog.blinkT -= dt; dog.blink = Math.sin(Math.max(0, dog.blinkT) / .16 * Math.PI); } else dog.blink = 0;
  const idle = dog.mode === 'still' && (dog.sprite === 'sit0' || dog.sprite === 'side2');
  const burst = idle ? .55 + 1.1 * Math.max(0, Math.sin(T * .7) + Math.sin(T * 1.13)) / 2 : 1;
  const seen = new Set();
  for (const n of dog.cyc || [dog.sprite, dog.prev]) { const s = SP[n]; if (!s || seen.has(s.b)) continue; seen.add(s.b);
    for (const b of s.b) { if (b.t !== 'rot') continue; const k = b.k === 'tail' ? burst : 1, mv = dog.cyc ? (.3 + .7 * g) : 1;
      b.p += dt * TAU * b.f * dog.rate * (b.k === 'tail' && idle ? .7 + .5 * burst : 1) * (dog.cyc ? (.25 + .75 * g) : 1);
      b.cur = b.amp * (dog.gain[b.k] || 1) * k * mv * Math.sin(b.p + b.ph) * Math.PI / 180; } }
}
const boxOf = (s) => ({ L: -s.ua * s.w * s.ds, W: s.w * s.ds, H: s.h * s.ds });
function drawS(name, alpha, sx, sy, cl, sl, bx) {
  const s = SP[name]; if (!s || alpha <= 0) return;
  if (!gl) {      // WebGL 이 없는 기기: 그물 휘기 없이 그림 한 장을 같은 자리 · 크기 · 기울기로
    const k = cv.width / CW; ctx.globalAlpha = Math.min(1, alpha);
    ctx.setTransform(k * cl, k * sl, -k * sl, k * cl, AX * k, (AY - dog.hop) * k); ctx.scale(sx, sy);
    ctx.drawImage(s.im, bx.L, -bx.H, bx.W, bx.H); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; return;
  }
  const W2 = s.w, H = s.h;
  for (let k = 0; k < V; k++) { const u = uvs[k * 2], v = uvs[k * 2 + 1]; let dx = 0, dy = 0;
    for (const b of s.b) { const w = b.w[k]; if (!w) continue;
      if (b.t === 'rot') { const X = (u - b.px) * W2, Y = (v - b.py) * H, c = Math.cos(b.cur), n = Math.sin(b.cur); dx += w * ((X * c - Y * n) - X); dy += w * ((X * n + Y * c) - Y); }
      else dy += w * dog.blink * .92 * (b.cy - v) * H; }
    const x = (bx.L + (u + dx / W2) * bx.W) * sx, y = -(1 - v - dy / H) * bx.H * sy;
    const rx = x * cl - y * sl, ry = x * sl + y * cl - dog.hop;
    pos[k * 2] = (AX + rx) / CW * 2 - 1; pos[k * 2 + 1] = 1 - (AY + ry) / CW * 2; }
  gl.uniform1f(uA, alpha); gl.bindTexture(gl.TEXTURE_2D, s.tx); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
  gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
}
function draw() {
  if (!SP[dog.sprite]) return;
  const br = Math.sin(T * 2.4) * .012 * dog.breath;
  const sy = (1 + dog.s + br) * dog.sy, sx = (1 - dog.s * .6 - br * .5) * dog.sx, cl = Math.cos(dog.lean), sl = Math.sin(dog.lean);
  if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } else ctx.clearRect(0, 0, cv.width, cv.height);
  let a = null, b = dog.sprite, f = 1, m = 0;
  if (dog.cyc) { const fp = ((dog.ph / 1.5708) % 4 + 4) % 4, i = Math.floor(fp), fr = fp - i; const w0 = dog.mode === 'run' ? .72 : .45; let x = Math.max(0, (fr - w0) / (1 - w0)); f = x * x * (3 - 2 * x); a = dog.cyc[i]; b = dog.cyc[(i + 1) % 4]; dog.sprite = f < .5 ? a : b; m = f; }
  else if (dog.fade < 1 && dog.prev) { a = dog.prev; const x = dog.fade; m = x * x * (3 - 2 * x); f = m; }
  if (!SP[b]) return;
  const B = boxOf(SP[b]); let bx = B;
  if (a && SP[a] && !dog.cyc && dog.kind) {      // 보는 방향이 바뀔 때: 겹치지 않고 휙 돌기
    const first = m < .5, q = first ? 1 - 1.5 * m : .25 + 1.5 * (m - .5), nm = first ? a : b; bx = boxOf(SP[nm]);
    if (dog.kind === 'turn') drawS(nm, 1, sx * q, sy * (1 + .06 * (1 - q)), cl, sl, bx); else { const r = (first ? -1 : 1) * (1 - q) * .5; drawS(nm, 1, sx * (1 + .1 * (1 - q)), sy * (.55 + .45 * q), Math.cos(dog.lean + r), Math.sin(dog.lean + r), bx); } }
  else {
    if (a && SP[a]) { const A = boxOf(SP[a]); bx = { L: A.L + (B.L - A.L) * m, W: A.W + (B.W - A.W) * m, H: A.H + (B.H - A.H) * m }; drawS(a, Math.min(1, 2.2 * (1 - f)), sx, sy, cl, sl, bx); }
    drawS(b, a ? Math.min(1, 2.2 * f) : 1, sx, sy, cl, sl, bx); }
  const d = depth();
  cv.style.transform = `translate(${(dog.x - AX) * U}px,${(dog.y - AY) * U}px) scale(${(Math.abs(dog.fv) < .06 ? .06 * Math.sign(dog.fv || 1) : dog.fv) * d},${d})`;
  cv.style.zIndex = Math.round(dog.y);
  const sw = bx.W * .74 * d, k = 1 - Math.min(.6, dog.hop / 220), scx = dog.x + dog.flip * (bx.L + bx.W / 2) * d;
  shadow.style.width = sw * U + 'px'; shadow.style.height = sw * .2 * U + 'px';
  shadow.style.transform = `translate(${(scx - sw / 2) * U}px,${(dog.y - sw * .1) * U}px) scale(${k})`; shadow.style.opacity = k;
}

// ---------- 효과(침방울 · 먼지 · 반짝임 · 글자는 코드로) ----------
function fx(cls, x, y, txt, vars) {
  const e = document.createElement('div'); e.className = 'fx ' + cls; e.style.left = pc(x); e.style.top = (y / 7.2) + '%'; e.style.zIndex = 900;
  if (txt) e.textContent = txt; if (vars) for (const k in vars) e.style.setProperty(k, vars[k]); stage.appendChild(e);
  e.addEventListener('animationend', () => e.remove()); setTimeout(() => e.remove(), 1600); return e;
}
function puffs(n) { if (!stage) return; for (let i = 0; i < n; i++)fx('puff', dog.x + (Math.random() - .5) * 90 * depth() - dog.flip * 40, dog.y - 6, null, { '--dx': ((Math.random() - .5) * 8) + 'cqw' }); }
function sparks(x, y) { [-150, -90, -30].forEach((r) => fx('spark', x, y, null, { '--r': r + 'deg' })); }

// ---------- 차례대로 움직이기 ----------
let seq = 0; class Stop extends Error { }
const chk = (t) => { if (t !== seq) throw new Stop(); };
const frame = (t) => new Promise((r) => frameWaiters.push(r)).then((dt) => { chk(t); return dt; });
async function wait(sec, t = seq) { let e = 0; while (e < sec) e += await frame(t); }
async function tween(sec, fn, t = seq) { let e = 0; while (e < sec) { e += await frame(t); fn(Math.min(1, e / sec)); } }
function calm() { if (dog.cyc) { dog.cyc = null; dog.prev = null; dog.fade = 1; } dog.mode = 'still'; dog.rock = false; dog.rate = 1; dog.breath = 1; Object.keys(dog.gain).forEach((k) => dog.gain[k] = 1); }
async function step(n, d, t = seq) { await want([n], t); setSprite(n, d); await wait(d, t); }
async function standUp(t = seq) {
  const n = dog.sprite; if (n === 'side0' || /^(walk|run|bag)/.test(n)) return;
  if (FRONT(n) || !/^side/.test(n)) await step('side2', .2, t);
  if (dog.sprite === 'side3') await step('side2', .3, t);
  await step('side1', .2, t); await step('side0', .18, t);
}
async function sitDown(t = seq) {
  calm(); const n = dog.sprite;
  if (!FRONT(n)) {
    if (n === 'side3') await step('side2', .32, t);
    else if (n !== 'side2') { if (n !== 'side0' && n !== 'side1') await step('side0', .18, t);
      if (dog.sprite === 'side0') await step('side1', .24, t);
      await step('side2', .28, t); }
    await wait(.3, t); await step('sit0', .3, t);
  }
  dog.gain.tail = .9;
}
async function lieDown(t = seq) { if (dog.sprite !== 'side2') await step('side2', .28, t); await step('side3', .42, t); }
async function go(tx, ty, mode = 'walk', t = seq) {
  await want([...CYC[mode], ...(mode === 'run' ? ['run3'] : [])], t);
  tx = Math.max(-300, Math.min(1580, tx)); const nf = tx < dog.x ? -1 : 1, turn = nf !== dog.flip;
  if (dog.x > -250 && dog.x < 1530) await standUp(t);
  dog.flip = nf; if (turn) await wait(.12, t);
  dog.rate = 1; dog.gait = 0;
  if (mode === 'run' && Math.abs(tx - dog.x) > 200) { setSprite('run0', .1, -.1); await tween(.18, (p) => { dog.lean = -.08 * p; }, t); }
  dog.cyc = CYC[mode]; dog.ph = 0; dog.mode = mode; const base = mode === 'run' ? 480 : mode === 'bag' ? 175 : 165; let v = 0;
  for (; ;) { const dt = await frame(t); const dx = tx - dog.x, dy = ty - dog.y, dist = Math.hypot(dx, dy), top = base * (dog.fix ? .9 : depth());
    const wantV = top * Math.min(1, dist / (mode === 'run' ? 150 : 70) + .28); v += (wantV - v) * Math.min(1, dt * (mode === 'run' ? 7 : 9)); dog.gait = v / top;
    if (dist < v * dt + 1) { dog.x = tx; dog.y = ty; break; } dog.x += dx / dist * v * dt; dog.y += dy / dist * v * dt; }
  const cur = dog.sprite; dog.cyc = null; dog.prev = null; dog.fade = 1; dog.sprite = cur; dog.mode = 'still'; dog.gait = 1;
  if (mode === 'run') { setSprite('run3', .08); dog.lean = -.13; dog.s = -.1; for (let i = 0; i < 4; i++)fx('puff', dog.x + dog.flip * (40 + Math.random() * 60) * depth(), dog.y - 6, null, { '--dx': (dog.flip * (2 + Math.random() * 5)) + 'cqw' }); await wait(.22, t); }
}
async function hopUp(t = seq, h) {
  await want(['jump'], t);
  h = h || 130; calm(); setSprite('sit0', .08, -.16); await wait(.14, t); setSprite('jump', .06, .12); dog.rate = 1.6;
  await tween(.56, (p) => { dog.hop = 4 * h * p * (1 - p); dog.lean = -.1 + .2 * p; }, t); dog.hop = 0; dog.lean = 0; setSprite('sit0', .08, -.17); puffs(3); dog.rate = 1;
}
async function front(t = seq) { if (!FRONT(dog.sprite)) await sitDown(t); else calm(); }
async function bark(t = seq) { const [x, y] = pt(.5, 0); fx('word', x + dog.flip * 40, y + 30, '멍!'); await hopUp(t, 70); }
async function bubi(t = seq) {
  await want(['bubi0', 'bubi1', 'bubi2', 'bubi3'], t);
  await front(t);
  await lieDown(t); await step('bubi0', .3, t); puffs(2); await wait(.15, t); dog.rock = true;
  const order = [1, 0, 2, 0, 1, 0, 2, 0, 1, 2, 3]; let k = 0;
  for (const i of order) { setSprite('bubi' + i, .13); const dur = i === 3 ? .9 : .26; const [hx, hy] = pt(.3 + Math.random() * .4, 0); if (k++ % 3 === 0) fx('heart', hx, hy + 10, '♥');
    await tween(dur, (p) => { dog.lean = Math.sin(T * (i === 3 ? 20 : 15)) * (i === 3 ? .035 : .05); dog.hop = i === 3 ? Math.abs(Math.sin(T * 10)) * 5 : 0; }, t); }
  dog.rock = false; await step('bubi0', .2, t); await wait(.2, t); await step('side3', .32, t); await sitDown(t);
}
// 한 번 맞힘: 윙크와 반짝임(big 이면 깔깔) · 갸웃(「?」)
async function good(t = seq, big) {
  await want([big ? 'laugh' : 'wink'], t);
  const [x, y] = pt(.9, .1); sparks(x + 20, y);
  if (big) { setSprite('laugh', .12); await tween(.9, () => { dog.hop = Math.abs(Math.sin(T * 11)) * 7; }, t); } else { setSprite('wink', .12, .08); await wait(.9, t); }
  setSprite('sit0', .16); calm();
}
async function hmm(t = seq) { setSprite('sit1', .18); dog.gain.head = 2; const [x, y] = pt(.85, .02); fx('word q', x, y + 20, '?'); await wait(1.1, t); setSprite('sit0', .18); calm(); }
// 그림 하나로 바꾸기(그림이 아직 안 왔으면 올 때까지 기다린다). 넘어가는 시간만큼 기다리지는 않는다
async function show(name, fade, kick, t = seq) { await want([name], t); setSprite(name, fade, kick); }
// 무대 밖 왼쪽에서 달려 들어와 앉기 · 그 자리로 가서 앞 보고 앉기(멀면 달리기)
async function enter(x, y, t = seq) { await want(CYC.run, t); dog.x = -300; dog.y = y; dog.flip = 1; dog.sprite = 'run0'; dog.prev = null; dog.fade = 1; await go(x, y, 'run', t); await sitDown(t); }
async function place(x, y, t = seq) {
  if (Math.hypot(dog.x - x, dog.y - y) > 30 || dog.x < 0) {
    if (dog.x < -100 || dog.x > 1380) await enter(x, y, t);
    else { await go(x, y, Math.hypot(dog.x - x, dog.y - y) > 420 ? 'run' : 'walk', t); await sitDown(t); }
  } else await front(t);
}

// 새 차례를 연다: 앞 차례의 움직임은 멈추고(Stop) 조림이는 가만히
function run(fn) {
  const t = ++seq; calm(); dog.hop = 0; dog.lean = 0;
  return Promise.resolve().then(() => fn(t)).catch((e) => { if (!(e instanceof Stop)) { console.error(e); throw e; } });
}

let mounted = null;
function mount(el) {
  if (mounted) return mounted;
  stage = el; stage.classList.add('j-stage');
  if (!document.querySelector('link[data-jorim]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('jorim.css?v=' + IMG_V, import.meta.url).href; l.dataset.jorim = '1'; document.head.append(l); }
  shadow = document.createElement('div'); shadow.className = 'j-shadow';
  cv = document.createElement('canvas'); cv.className = 'j-dog'; cv.width = 1100; cv.height = 1100;
  stage.prepend(cv); stage.prepend(shadow);
  if (!initGL()) {      // 그물 휘기를 못 하는 기기: 새 캔버스로 2D(앞 캔버스에 실패한 WebGL 흔적이 남지 않게)
    gl = null; const c2 = cv.cloneNode(); cv.replaceWith(c2); cv = c2; ctx = cv.getContext('2d');
  }
  const fit = () => { U = stage.clientWidth / 1280; }; if (W && 'ResizeObserver' in window) new ResizeObserver(fit).observe(stage); fit();
  addEventListener('resize', fit);
  const first = Promise.all(FIRST.map(load));
  mounted = first.then(() => {
    if (!ticking) { ticking = true; requestAnimationFrame((ms) => { last = ms; requestAnimationFrame(tick); }); }
    // 나머지 그림은 뒤에서(조금씩 띄워 받는다)
    Object.keys(DEF).filter((n) => !SP[n]).forEach((n, i) => setTimeout(() => load(n), 40 + i * 30));
    return Jorim;
  });
  return mounted;
}

export const Jorim = {
  mount, run, Stop, go, sitDown, standUp, lieDown, show, hopUp, bubi, point: pt, good, hmm, bark, front, enter, place, want,
  // 같은 흐름 안에서 새 차례만 연다(건너뛰기 · 책장 넘기기): 앞 차례에 남은 움직임은 멈춘다
  renew() { calm(); dog.hop = 0; dog.lean = 0; return ++seq; },
  // 놀이 · 견본이 쓰는 속살
  dog, setSprite, step, wait, tween, frame, calm, fx, puffs, sparks, depth, pc, FRONT,
  get SP() { return SP; }, get T() { return T; }, get seq() { return seq; }, get webgl() { return !!gl; }, get speed() { return SPEED; },
  loaded: () => Object.keys(SP).length, total: Object.keys(DEF).length,
  img: imgUrl, size: (n) => SIZE[n],
};
if (W) window.__jorim = Jorim;
