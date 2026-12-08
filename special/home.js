// 홈의 첫 장면: 편의점 조각의 가게 앞을 그대로 살려 둔다. 찍어 둔 그림이 아니라 돌아가는 장면이다.
// 여기서는 누를 것이 없다(누르는 것은 아래의 버튼과 카드). 소리도 없다.
const hero = document.getElementById('hero'), canvas = document.getElementById('view');
const q = new URLSearchParams(location.search), shot = q.has('shot');
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const size = () => { const r = hero.getBoundingClientRect(); return [Math.max(2, Math.round(r.width)), Math.max(2, Math.round(r.height)), Math.min(window.devicePixelRatio || 1, 2)]; };
try {
  const { createScene } = await import('./scenes/store/scene.js?v=7');
  const s = await createScene(canvas, { base: './scenes/store/assets/', quality: q.get('q') || 'high', shot, say: () => false, width: size()[0], height: size()[1], dpr: size()[2] });
  s.applySense({ sound: 0, motion: still ? 0 : 2, color: 2, speed: 1, express: 0, praise: 0 });
  // 가로수와 화분의 잎이 아주 조금 흔들린다
  const wind = { value: 0 };
  if (!still) s.scene.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!/^leaf/.test(m.name) || m.userData.wind) continue; m.userData.wind = true;
      m.onBeforeCompile = (sh) => { sh.uniforms.uWind = wind; sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  { float w = clamp(position.y, 0.0, 4.0); transformed.x += sin(uWind * 1.1 + position.y * 1.7 + position.z * 0.9) * 0.012 * w; transformed.z += sin(uWind * 0.8 + position.x * 1.3) * 0.008 * w; }'); };
      m.needsUpdate = true;
    }
  });
  // 글 판이 아이를 가리지 않게, 화면이 좁을수록 카메라를 왼쪽으로 조금 옮겨 아이가 판 오른쪽에 서게 한다
  const say = hero.querySelector('.say'); let shift = 0;
  const look = () => { s.camera.position.x -= shift; s.camera.lookAt(s.cam.look.x - shift, s.cam.look.y, s.cam.look.z); s.camera.updateMatrixWorld(); };
  const frame = () => {
    const hr = hero.getBoundingClientRect(), sr = say.getBoundingClientRect(), want = Math.min(0.5, ((sr.right - hr.left + 70) / hr.width) * 2 - 1);
    shift = 0;
    for (let i = 0; i < 4; i++) {
      s.tick(0); look(); const kp = s.actors.kid.holder.position.clone(); kp.y += 0.7; const d = kp.distanceTo(s.camera.position); kp.project(s.camera);
      const half = Math.tan((s.camera.fov * Math.PI) / 360) * s.camera.aspect * d; shift = Math.min(3.2, Math.max(0, shift + (want - kp.x) * half));
    }
  };
  const step = (dt) => { s.flow.state.idle = 0; wind.value += dt; s.tick(dt); look(); };
  frame();
  window.addEventListener('resize', () => { s.setSize(...size()); frame(); });
  if (shot) { window.__h = { scene: s, run(sec, d = 1 / 30) { for (let t = 0; t < sec; t += d) step(d); s.render(); } }; window.__h.run(0.1); }
  else {
    let on = true, last = performance.now(), slow = 0, frames = 0, acc = 0;
    new IntersectionObserver((e) => { on = e[0].isIntersecting; last = performance.now(); }).observe(hero);
    (function loop(now) {
      requestAnimationFrame(loop); if (!on || document.hidden) { last = now; return; }
      const dt = Math.min(0.25, (now - last) / 1000); last = now; step(dt); s.render();
      frames++; acc += dt; if (acc > 2.5) { const fps = frames / acc; frames = 0; acc = 0; slow = fps < 26 ? slow + 1 : 0; if (slow >= 2) { s.lower(); slow = 0; } }
    })(last);
  }
  hero.classList.add('live');
} catch (e) { console.error(e); hero.classList.add('still'); }
document.title = '특수교육 영역'; document.documentElement.dataset.ready = '1';
