// 점원 2: 사람 몸 본(MakeHuman, CC0)에서 만든 점원(assets/clerk2.glb, tools/make_clerk2.py).
// 하는 일 셋: ① 움직임을 부드럽게 바꿔 틀기(AnimationMixer) ② 보는 곳 · 눈 깜빡임 · 입 모양 ③ 아이의 행동을 기다렸다 답하는 차례(상태 기계).
// 가게 장면(scene.js)과 따로 떨어져 있어, 시험 화면에서도 가게 안에서도 같은 것을 쓴다.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const san = (n) => THREE.PropertyBinding.sanitizeNodeName(n);
const FACE = ['blink', 'jaw', 'smile'], ONCE = ['greet', 'bow', 'scan'];
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

export async function createClerk2({ url = './assets/clerk2.glb', loader = new GLTFLoader() } = {}) {
  const gltf = await loader.loadAsync(url);
  const root = new THREE.Group(); root.name = 'clerk2'; root.add(gltf.scene);
  let tris = 0, bones = 0;
  gltf.scene.traverse((o) => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; if (o.material.map) o.material.map.anisotropy = 4; }
    if (o.isBone) bones++;
  });
  const temp = []; gltf.scene.traverse((o) => { if (o.userData && typeof o.userData.temp === 'string' && o.userData.temp) temp.push(...o.userData.temp.split(',')); });
  const bone = (n) => gltf.scene.getObjectByName(san(n));
  const B = { head: bone('head'), neck: bone('neck02'), eyeL: bone('eye.L'), eyeR: bone('eye.R') };
  const REST = Object.values(B).filter(Boolean).map((b) => [b, b.quaternion.clone()]);   // 움직임 파일에 값이 없는 뼈는 틀 때마다 쉬는 자세에서 시작한다(돌림이 쌓이지 않게)

  // ── 움직임
  const mixer = new THREE.AnimationMixer(gltf.scene), act = {}, face = {};
  for (const clip of gltf.animations) {
    if (FACE.includes(clip.name)) {
      // 얼굴만 움직이는 것: 실제로 값이 바뀌는 뼈만 남겨, 다른 움직임 위에 덧얹는다
      clip.tracks = clip.tracks.filter((t) => { const v = t.values, n = t.getValueSize(); for (let i = n; i < v.length; i++) if (Math.abs(v[i] - v[i % n]) > 1e-4) return true; return false; });
      THREE.AnimationUtils.makeClipAdditive(clip);
      const a = mixer.clipAction(clip); a.setEffectiveWeight(1); face[clip.name] = a;
    } else {
      const a = mixer.clipAction(clip);
      if (ONCE.includes(clip.name)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      act[clip.name] = a;
    }
  }
  if (face.blink) { face.blink.setLoop(THREE.LoopOnce, 1); }
  for (const k of ['jaw', 'smile']) if (face[k]) { face[k].play(); face[k].paused = true; face[k].time = 0; }
  let now = null, after = null, pace = 1, calm = false;
  function play(name, { fade = 0.45, then = null } = {}) {
    const next = act[name]; if (!next) return false;
    after = ONCE.includes(name) ? (then || 'idle') : null;
    if (now === name && !ONCE.includes(name)) return true;
    next.reset().setEffectiveWeight(1).play();
    if (now && act[now] !== next) act[now].crossFadeTo(next, fade / pace, false); else if (!now) next.fadeIn(0);
    now = name; return true;
  }
  mixer.addEventListener('finished', (e) => { const n = e.action.getClip().name; if (n === now && after) { const to = after; after = null; play(to, { fade: 0.5 }); } });

  // ── 보는 곳: 목과 머리를 먼저 돌리고, 모자라는 만큼 눈이 간다
  const look = { on: false, target: new THREE.Vector3(), yaw: 0, pitch: 0, eyeYaw: 0, eyePitch: 0 };
  const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _qp = new THREE.Quaternion(), _qr = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
  function turnWorld(b, yaw, pitch) {
    if (!b) return; root.getWorldQuaternion(_qr); _e.set(-pitch, yaw, 0); _q.setFromEuler(_e); _q.premultiply(_qr).multiply(_qr.clone().invert());   // 점원 기준의 돌림을 세상 기준으로
    b.parent.getWorldQuaternion(_qp); b.quaternion.premultiply(_qp.clone().invert().multiply(_q).multiply(_qp));
  }
  function lookTick(dt) {
    let ty = 0, tp = 0;
    if (look.on && B.head) {
      B.head.getWorldPosition(_v); const d = root.worldToLocal(look.target.clone()).sub(root.worldToLocal(_v.clone()));
      ty = Math.atan2(d.x, d.z); tp = Math.atan2(d.y, Math.hypot(d.x, d.z));
    }
    const hy = THREE.MathUtils.clamp(ty, -1.0, 1.0) * 0.8, hp = THREE.MathUtils.clamp(tp, -0.5, 0.4) * 0.7, k = (calm ? 2.2 : 4.5) * pace;
    look.yaw = damp(look.yaw, hy, k, dt); look.pitch = damp(look.pitch, hp, k, dt);
    look.eyeYaw = damp(look.eyeYaw, THREE.MathUtils.clamp(ty - look.yaw, -0.42, 0.42), k * 2.2, dt); look.eyePitch = damp(look.eyePitch, THREE.MathUtils.clamp(tp - look.pitch, -0.3, 0.3), k * 2.2, dt);
    turnWorld(B.neck, look.yaw * 0.4, look.pitch * 0.35); turnWorld(B.head, look.yaw * 0.6, look.pitch * 0.65);
    turnWorld(B.eyeL, look.eyeYaw, look.eyePitch); turnWorld(B.eyeR, look.eyeYaw, look.eyePitch);
  }

  // ── 눈 깜빡임
  let blinkIn = 2.5;
  function blinkTick(dt) { blinkIn -= dt; if (blinkIn > 0 || !face.blink) return; blinkIn = 2.6 + Math.random() * 3.6; face.blink.reset().play(); }

  // ── 입 모양: 글자의 모음이 입을 얼마나 벌리는지로 짠 시간표를 따라간다(소리 파일이든 브라우저 말소리든 길이만 맞추면 된다)
  const OPEN = [1, 0.8, 1, 0.8, 0.75, 0.65, 0.75, 0.65, 0.5, 0.75, 0.7, 0.55, 0.5, 0.42, 0.6, 0.55, 0.45, 0.42, 0.32, 0.36, 0.3];   // ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ
  const mouth = { line: null, t: 0, open: 0, smile: 0, smileTo: 0 };
  function mouthPlan(text, secs) {
    const syl = []; for (const ch of text) { const c = ch.charCodeAt(0); if (c >= 0xac00 && c <= 0xd7a3) { const i = c - 0xac00; syl.push({ o: OPEN[Math.floor(i / 28) % 21], close: i % 28 ? 0.25 : 0 }); } else if (/[\s,.!?…]/.test(ch)) syl.push({ o: 0, close: 0 }); else syl.push({ o: 0.6, close: 0 }); }
    return { syl, per: secs / Math.max(1, syl.length), secs };
  }
  function speakMouth(text, secs) { mouth.line = text ? mouthPlan(text, secs || Math.max(0.6, text.length * 0.19)) : null; mouth.t = 0; }
  function syncMouth(charIndex) { if (mouth.line) mouth.t = charIndex * mouth.line.per; }
  function mouthTick(dt) {
    let want = 0;
    if (mouth.line) { mouth.t += dt; const L = mouth.line, i = Math.floor(mouth.t / L.per); if (i >= L.syl.length) mouth.line = null; else { const s = L.syl[i], u = (mouth.t / L.per) % 1; want = s.o * Math.sin(Math.min(1, u * 1.25) * Math.PI) * (1 - s.close * u); } }
    mouth.open = damp(mouth.open, want, 22, dt); mouth.smile = damp(mouth.smile, mouth.smileTo, 4, dt);
    if (face.jaw) face.jaw.time = THREE.MathUtils.clamp(mouth.open, 0, 0.999) * face.jaw.getClip().duration;
    if (face.smile) face.smile.time = THREE.MathUtils.clamp(mouth.smile, 0, 0.999) * face.smile.getClip().duration;
  }

  function update(dt) { for (const [b, r] of REST) b.quaternion.copy(r); mixer.update(dt * pace); blinkTick(dt); mouthTick(dt); lookTick(dt); }
  play('idle', { fade: 0 });
  return {
    root, mixer, clips: Object.keys(act), face: Object.keys(face), info: { tris: Math.round(tris), bones, temp },
    play, update, get now() { return now; }, _face: face,
    headPos(v = new THREE.Vector3()) { gltf.scene.updateWorldMatrix(true, true); return B.head.getWorldPosition(v); },
    lookAt(v) { if (v) { look.on = true; look.target.copy(v); } else look.on = false; },
    speakMouth, syncMouth, smile(k) { mouth.smileTo = k; },
    setPace(p, c) { pace = p; calm = !!c; },
  };
}

// 브라우저에 들어 있는 말소리(추가 비용 없음). 말하는 동안 입 모양 시간표를 같이 돌린다.
export function createVoice(clerk, { rate = () => 0.9 } = {}) {
  const ok = 'speechSynthesis' in window; let voice = null;
  const pick = () => { const vs = ok ? speechSynthesis.getVoices() : []; voice = vs.find((v) => /ko/i.test(v.lang) && /female|여|Yuna|SunHi|Heami/i.test(v.name)) || vs.find((v) => /ko/i.test(v.lang)) || null; };
  if (ok) { pick(); speechSynthesis.addEventListener?.('voiceschanged', pick); }
  return {
    ok, get voice() { return voice; },
    stop() { if (ok) speechSynthesis.cancel(); clerk.speakMouth(null); },
    say(text, on = true, slow = 1) {
      const r = rate() * slow, secs = Math.max(0.7, text.replace(/\s/g, '').length * 0.2 / r);
      return new Promise((done) => {
        if (!on || !ok || !voice) { clerk.speakMouth(text, secs); setTimeout(done, secs * 1000); return; }   // 소리를 끄면 입만 움직인다
        const u = new SpeechSynthesisUtterance(text); u.voice = voice; u.lang = voice.lang; u.rate = r; u.pitch = 1.05;
        u.onstart = () => clerk.speakMouth(text, secs); u.onboundary = (e) => clerk.syncMouth(e.charIndex);
        u.onend = u.onerror = () => { clerk.speakMouth(null); done(); };
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      });
    },
  };
}

// ── 차례(상태 기계). 점원은 한 단계에서 아이의 행동 하나를 기다린다. 시간 제한도 틀림도 없다.
// 오래 기다려도 다음으로 넘어가지 않는다. 정한 시간이 지나면 도움만 한 칸씩 는다: 1 같은 말을 한 번 더(천천히) → 2 눌러야 할 카드가 밝아진다.
// 아이가 다른 카드를 눌러도 틀림이 아니다. 점원이 그 말에 답하고 다시 기다린다.
export const STEPS = {
  idle:    { anim: 'idle', want: 'hello', say: null },
  greet:   { anim: 'wait', enter: 'greet', say: '어서 오세요', want: 'this', smile: 0.7 },
  receive: { anim: 'receive', say: '여기에 올려 주세요', want: 'put' },
  scan:    { anim: 'scan_ready', enter: 'scan', say: '천이백 원입니다', want: 'card', auto: 'pay' },
  pay:     { anim: 'card', say: '카드를 여기에 대 주세요', want: 'card' },
  give:    { anim: 'give', say: '여기 있습니다', want: 'take', smile: 0.5 },
  bye:     { anim: 'wait', enter: 'bow', say: '안녕히 가세요', want: 'thanks', smile: 0.8 },
};
const NEXT = { idle: 'greet', greet: 'receive', receive: 'scan', scan: 'pay', pay: 'give', give: 'bye', bye: 'idle' };
// 아이가 쓸 수 있는 카드(그림 · 글자 · 말소리 어느 것으로 보여 줄지는 화면이 정한다)
export const CARDS = [
  { k: 'hello', w: '안녕하세요', icon: '👋' }, { k: 'this', w: '이거 주세요', icon: '🥛' }, { k: 'put', w: '올려놓기', icon: '⬇️' },
  { k: 'card', w: '카드', icon: '💳' }, { k: 'take', w: '받기', icon: '🤲' }, { k: 'thanks', w: '감사합니다', icon: '🙇' },
  { k: 'where', w: '우유 어디 있어요?', icon: '❓' }, { k: 'again', w: '다시 말해 주세요', icon: '🔁' },
];
export function createBrain(clerk, { say, show = () => {}, wait = () => 8, where = 'point_l' } = {}) {
  const st = { step: 'idle', idle: 0, help: 0, busy: false, log: [] };
  const S = () => STEPS[st.step];
  async function enter(step) {
    st.step = step; st.idle = 0; st.help = 0; st.busy = true; const s = S();
    clerk.smile(s.smile || 0); show({ step, want: s.want, help: 0, text: s.say });
    if (s.enter) clerk.play(s.enter, { then: s.anim }); else clerk.play(s.anim);
    if (s.say) await say(s.say);
    st.busy = false; st.idle = 0;
    if (s.auto) enter(s.auto);
  }
  async function reply(text, anim) {     // 차례를 바꾸지 않는 대답
    st.busy = true; const back = S().anim; if (anim) clerk.play(anim); show({ step: st.step, want: S().want, help: st.help, text });
    await say(text); if (anim) clerk.play(back); st.busy = false; st.idle = 0;
  }
  return {
    state: st, steps: STEPS,
    start() { return enter('idle'); },
    // 아이의 행동 하나. 기다리던 것이면 다음 차례로, 아니면 그 말에 답하고 그대로 기다린다
    async act(k) {
      if (st.busy) return 'busy';
      st.log.push({ step: st.step, k, help: st.help, waited: +st.idle.toFixed(1) });
      if (k === 'where') { await reply('저기 냉장고에 있어요', where); return 'answer'; }
      if (k === 'again') { const t = S().say; if (t) await reply(t); return 'again'; }
      if (k === S().want) { await enter(NEXT[st.step]); return 'next'; }
      if (k === 'hello') { await reply('안녕하세요'); return 'answer'; }
      if (k === 'thanks') { await reply('네, 감사합니다'); return 'answer'; }
      st.idle = 0; show({ step: st.step, want: S().want, help: Math.max(st.help, 2), text: S().say }); return 'wait';   // 다른 카드: 틀림이 아니다. 눌러야 할 카드만 밝힌다
    },
    tick(dt) {
      if (st.busy || st.step === 'idle') return; st.idle += dt; const w = wait();
      if (st.help === 0 && st.idle > w) { st.help = 1; const t = S().say; show({ step: st.step, want: S().want, help: 1, text: t }); if (t) { st.busy = true; say(t, 0.85).then(() => { st.busy = false; st.idle = w; }); } }
      else if (st.help === 1 && st.idle > w * 2) { st.help = 2; show({ step: st.step, want: S().want, help: 2, text: S().say }); }
    },
  };
}
