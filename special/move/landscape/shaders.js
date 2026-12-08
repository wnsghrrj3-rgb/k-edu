// 바다 장면의 셰이더. 하늘 · 물 · 모래가 같은 하늘 함수를 쓴다(물과 젖은 모래에 비치는 하늘이 진짜 하늘과 같다).

// ── 하늘: 세 층의 바탕색 + 해 쪽의 따뜻한 빛 + 구름 두 겹 + 먼 곶. 물에 비칠 때도 이 함수를 그대로 부른다
export const SKY = /* glsl */`
uniform vec3 uZen, uMid, uHor, uGlow, uHalo, uCloudLit, uCloudDark, uLand, uSunDisk;
uniform vec3 uSunDir;
uniform float uCloudT, uStars, uCover, uRidge;
uniform vec2 uCloudOff;
uniform sampler2D tNoise;

vec3 skyBase(vec3 d) {
  float y = max(d.y, 0.0);
  vec3 c = mix(uZen, uMid, exp(-y * 4.2));
  c = mix(c, uHor, exp(-y * 8.5));
  vec2 dh = normalize(d.xz + vec2(1e-5)), sh = normalize(uSunDir.xz);
  float az = max(dot(dh, sh), 0.0);
  c += uGlow * (pow(az, 5.0) * exp(-y * 8.0) + 0.35 * pow(az, 40.0) * exp(-y * 3.2));
  float mu = max(dot(normalize(vec3(d.x, y, d.z)), uSunDir), 0.0);
  c += uHalo * (0.10 * pow(mu, 60.0) + 0.55 * pow(mu, 700.0));
  return c;
}
// 구름: 하늘의 한 높이에 놓인 판을 올려다본 것. 수평선 가까이에서는 저절로 가는 띠가 된다
vec3 skyClouds(vec3 d, vec3 base) {
  float y = max(d.y, 0.0);
  vec2 uv = d.xz / (y + 0.11);
  vec2 q = uv * vec2(0.046, 0.125) + vec2(uCloudT, uCloudT * 0.25) + uCloudOff;
  float n = texture2D(tNoise, q).r * 0.62 + texture2D(tNoise, q * 2.9 + vec2(0.31, 0.67)).b * 0.30 + texture2D(tNoise, q * 7.3 + vec2(0.7, 0.2)).r * 0.08;
  // 해 쪽(아래 · 수평선 쪽)의 짙기와 견주어, 해를 보는 쪽 가장자리를 밝힌다
  vec2 uvs = uSunDir.xz / 0.11;
  vec2 tow = normalize(uvs - uv + vec2(1e-4)) * vec2(0.046, 0.125) * 0.55;
  float n2 = texture2D(tNoise, q + tow).r * 0.62 + texture2D(tNoise, (q + tow) * 2.9 + vec2(0.31, 0.67)).b * 0.30 + 0.04;
  float cv = uCover + 0.09 * smoothstep(0.10, 0.32, y);
  float cov = smoothstep(cv, cv + 0.13, n);
  float lit = clamp((n - n2) * 7.0 + 0.40, 0.0, 1.0);
  vec2 dh = normalize(d.xz + vec2(1e-5)), sh = normalize(uSunDir.xz);
  float az = pow(max(dot(dh, sh), 0.0), 3.0);
  lit *= 0.35 + 0.65 * az;
  vec3 cc = mix(uCloudDark, uCloudLit, lit);
  float mu = max(dot(d, uSunDir), 0.0);
  cc += uHalo * 0.5 * pow(mu, 24.0) * (1.0 - cov * 0.6);            // 해 가까이의 얇은 구름은 빛이 비쳐 나온다
  cc = mix(cc, base, 0.80 * exp(-y * 16.0));                        // 먼 구름은 공기에 묻힌다
  float a = cov * 0.92 * smoothstep(0.0, 0.025, y) * (1.0 - 0.55 * smoothstep(0.22, 0.6, y));
  // 높은 새털구름 한 겹
  vec2 q2 = uv * vec2(0.016, 0.075) + vec2(uCloudT * 0.6 + 0.5, 0.1);
  float w = texture2D(tNoise, q2).b * 0.6 + texture2D(tNoise, q2 * 3.1).r * 0.4;
  float a2 = smoothstep(0.50, 0.78, w) * 0.30 * smoothstep(0.05, 0.25, y);
  vec3 c = mix(base, mix(uCloudDark * 1.25, uCloudLit, 0.55 + 0.45 * az), a2);
  return mix(c, cc, a);
}
// 먼 곶과 섬: 방위에 따른 능선의 높이. 하늘의 일부로 그려서 물에도 그대로 비친다
float ridge(float a) {
  float h = 0.060 * smoothstep(-0.34, -0.80, a) * (0.72 + 0.20 * sin(a * 9.0 + 1.0) + 0.08 * sin(a * 31.0));
  h = max(h, 0.016 * smoothstep(0.08, 0.0, abs(a - 0.62)) * (0.8 + 0.2 * sin(a * 60.0)));
  h = max(h, 0.009 * smoothstep(0.05, 0.0, abs(a - 0.80)));
  return h;
}
float ridge2(float a) { return 0.115 * smoothstep(-0.62, -1.15, a) * (0.75 + 0.18 * sin(a * 6.0 + 2.0) + 0.07 * sin(a * 23.0 + 0.5)); }
vec3 skyLand(vec3 d, vec3 c, float soft) {
  if (uRidge < 0.5) return c;
  float a = atan(d.x, -d.z), y = d.y;
  float m1 = smoothstep(soft, -soft, y - ridge(a));
  c = mix(c, mix(uLand, uHor, 0.42), m1);
  float m2 = smoothstep(soft, -soft, y - ridge2(a));
  c = mix(c, mix(uLand, uHor, 0.16), m2);
  return c;
}
// 비치는 하늘(해의 둥근 면은 빼고: 그건 물 쪽에서 따로 낸다)
vec3 skyReflect(vec3 d) {
  vec3 b = skyBase(d);
  vec3 c = skyClouds(d, b);
  return skyLand(d, c, 0.004);
}
`;

export const SKY_VERT = /* glsl */`
varying vec3 vDir;
void main() { vDir = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); gl_Position = p.xyww; }
`;
export const SKY_FRAG = /* glsl */`
precision highp float;
varying vec3 vDir;
${SKY}
float hash31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
void main() {
  vec3 d = normalize(vDir);
  vec3 b = skyBase(d);
  // 별: 새벽에만. 가만히 있다(반짝이지 않는다)
  if (uStars > 0.003 && d.y > 0.0) {
    vec3 g = d * 210.0, id = floor(g), f = fract(g) - 0.5;
    float h = hash31(id);
    float s = step(0.988, h) * smoothstep(0.30, 0.0, length(f)) * (0.35 + 0.65 * fract(h * 91.7));
    b += vec3(0.75, 0.82, 1.0) * s * 0.55 * uStars * smoothstep(0.03, 0.30, d.y);
  }
  vec3 c = skyClouds(d, b);
  // 해: 가장자리가 부드러운 둥근 면
  float mu = dot(d, uSunDir);
  float disk = smoothstep(0.99970, 0.99982, mu);
  c += uSunDisk * disk;
  c = skyLand(d, c, 0.0012);
  gl_FragColor = vec4(c, 1.0);
}
`;

// ── 땅과 물: 한 장의 면. 모래의 높이와 물의 높이를 식으로 알고 있어서, 점마다 「물이 덮였나 · 얼마나 깊나」를 바로 안다.
const GROUND_COMMON = /* glsl */`
uniform float uLevel, uT, uLobeT;
float sandZ(vec2 p) { return p.y + 0.55 * (0.5 * sin(p.x * 0.21 + 1.3) + 0.3 * sin(p.x * 0.47 - 0.6) + 0.2 * sin(p.x * 0.83 + 2.1)); }
float sandB(float z) { float zm = min(z + 3.0, 0.0); return max(0.031 * z - 0.0035 * zm * zm + 0.10 * smoothstep(4.5, 12.0, z), -9.0); }
float sandH(vec2 p) {
  float z = sandZ(p);
  return sandB(z) + 0.008 * sin(p.x * 0.9 + z * 0.35) * sin(z * 0.6 + 0.4 * sin(p.x * 0.3));
}
float lobe(float x) { return 0.5 * sin(x * 0.33 + uLobeT * 0.9) + 0.3 * sin(x * 0.71 - uLobeT * 1.3 + 1.0) + 0.2 * sin(x * 1.37 + uLobeT * 1.9 + 2.0); }
float lobeS(float x) { return 0.5 * sin(x * 0.33) + 0.3 * sin(x * 0.71 + 1.0) + 0.2 * sin(x * 1.37 + 2.0); }
float waterBase(vec2 p) { return (uLevel + 0.016 * lobe(p.x)) * smoothstep(-26.0, -5.0, p.y); }
float waves(vec2 p, float d0, float dist) {
  float bend = 0.9 * sin(p.x * 0.13 + uT * 0.07) + 0.5 * sin(p.x * 0.31 - uT * 0.05);
  float w1 = sin((p.y - 0.80 * uT) * 1.45 + bend);
  float w2 = sin((p.y * 0.93 + p.x * 0.28 - 0.6 * uT) * 0.74 + 1.7);
  float w3 = sin((p.y * 0.8 - p.x * 0.6 - 1.2 * uT) * 0.21);
  float a1 = 0.020 * smoothstep(0.0, 0.30, d0) / (1.0 + dist * dist / 2000.0);
  float a2 = 0.030 * smoothstep(0.0, 0.80, d0) / (1.0 + dist * dist / 12000.0);
  float a3 = 0.060 * smoothstep(0.3, 2.50, d0) / (1.0 + dist * dist / 160000.0);
  float c1 = pow(0.5 + 0.5 * w1, 1.7) * 2.0 - 0.9;
  return a1 * c1 + a2 * w2 + a3 * w3;
}
`;
export const GROUND_VERT = /* glsl */`
varying vec2 vXZ;
uniform vec2 uCenter;
${GROUND_COMMON}
void main() {
  vec2 p = position.xz + uCenter;
  float hs = sandH(p), d0 = waterBase(p) - hs, h = hs;
  if (d0 > 0.0) { float dist = distance(p, cameraPosition.xz); h = hs + d0 + waves(p, d0, dist) / (1.0 + dist * dist / 900.0); }
  vXZ = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p.x, h, p.y, 1.0);
}
`;
export const GROUND_FRAG = /* glsl */`
precision highp float;
varying vec2 vXZ;
${SKY}
${GROUND_COMMON}
uniform sampler2D tRipple;
uniform vec3 uAmb, uSkyL, uSunL, uSunSpec, uDeep, uFoam;
uniform float uWetH, uFilmH, uRise, uFoamy, uAdv, uRip, uChop, uCalm, uPath;
uniform vec4 uSplashA, uSplashB;   // x, z, 나이(초), 세기

vec3 lit(vec3 alb, vec3 n) {
  vec3 toS = normalize(vec3(uSunDir.x, 0.22, uSunDir.z));
  return alb * (uAmb * (0.50 + 0.50 * n.y) + uSkyL * max(dot(n, toS) - 0.10, 0.0) + uSunL * max(dot(n, uSunDir), 0.0));
}
float fres(float c) { float f = 1.0 - clamp(c, 0.0, 1.0); float f2 = f * f; return 0.02 + 0.98 * f2 * f2 * f; }
float hash21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// 해가 물과 젖은 모래에 놓는 빛: 잔물결의 기울기가 퍼진 정도(s2)만큼 길게 늘어진다
vec3 sunLobe(vec3 V, vec2 slope, float s2, float ndv) {
  vec3 L = uSunDir; if (L.y < -0.02) return vec3(0.0);
  vec3 H = normalize(L + V);
  vec2 need = -H.xz / max(H.y, 0.05) - slope;
  float D = exp(-dot(need, need) / (2.0 * s2)) / (6.2832 * s2);
  float F = fres(dot(V, H));
  return uSunSpec * min(D * F / (4.0 * max(ndv, 0.06)), 9.0);
}
float splashRing(vec2 p, vec4 s, float lace) {
  if (s.z < 0.0) return 0.0;
  float d = distance(p, s.xy), age = s.z;
  float r = 0.35 + 1.05 * sqrt(age) * s.w, w = 0.22 + 0.10 * age;
  float ring = smoothstep(w, 0.0, abs(d - r)) * (0.55 + 0.45 * lace);
  float mid = smoothstep(r, 0.0, d) * (0.35 + 0.65 * lace) * exp(-age * 0.55);
  float fade = smoothstep(0.0, 0.25, age) * exp(-age * 0.42) * smoothstep(9.0, 6.0, age);
  return (ring * 0.7 + mid) * fade * s.w;
}

void main() {
  vec2 p = vXZ;
  vec3 cam = cameraPosition;
  float dist = distance(p, cam.xz);
  float hs = sandH(p);
  float base = waterBase(p);
  float d0 = base - hs;
  float wv = d0 > 0.0 ? waves(p, d0, dist) : 0.0;
  float depth = d0 + wv;
  vec3 P = vec3(p.x, hs + max(depth, 0.0), p.y);
  vec3 V = normalize(cam - P);
  float under = smoothstep(-0.0015, 0.0035, depth);

  // ───────── 모래
  vec4 nlow = texture2D(tNoise, p * 0.043 + vec2(0.2, 0.6));
  vec4 nmid = texture2D(tNoise, p * 0.31);
  float grain = texture2D(tNoise, p * 0.83).a * 0.40 + texture2D(tNoise, p * 2.9 + vec2(0.37)).a * 0.35 + texture2D(tNoise, p * 9.1).a * 0.25;
  float lb = lobe(p.x);
  float wet = smoothstep(0.007, -0.007, sandB(sandZ(p)) - uWetH - 0.012 * lobeS(p.x) - 0.004 * (nmid.r - 0.5));
  float film = smoothstep(0.0, 0.045, uFilmH + 0.016 * lb - hs) * wet;
  wet = max(wet, under); film = max(film, under);
  float dry = 1.0 - wet;
  // 굴곡: 넓은 물결 자국 + 바람 자국(마른 모래에만) + 알갱이
  vec2 sl = (texture2D(tRipple, p * 0.19).rg - 0.5) * 2.0 * (0.055 + 0.045 * wet);
  sl += (texture2D(tRipple, p * 1.7).rg - 0.5) * 2.0 * 0.13 * dry + (texture2D(tRipple, p * 5.9).rg - 0.5) * 2.0 * 0.10 * dry;
  float ph = p.y * 50.0 + 26.0 * nlow.b + 3.0 * sin(p.x * 0.9) + 7.0 * nmid.r;
  float rmask = dry * smoothstep(0.35, 0.60, nlow.r + 0.25 * smoothstep(3.5, 6.0, p.y));
  sl.y += 0.05 * cos(ph) * rmask * smoothstep(8.0, 3.5, dist);
  // 물이 빠지며 남긴 가는 물길(젖은 모래)
  float rill = texture2D(tNoise, vec2(p.x * 0.55, p.y * 0.09) + vec2(0.1, 0.3)).g;
  sl.x += (rill - 0.3) * 0.10 * wet * (1.0 - under);
  // 조약돌 · 조개 조각: 칸마다 하나쯤. 납작한 돔으로 빛을 받는다
  vec3 peb = vec3(0.0); float pm = 0.0, pao = 0.0; vec2 psl = vec2(0.0);
  for (int k = 0; k < 2; k++) {
    vec2 g = p * (k == 0 ? 2.3 : 5.1) + float(k) * 17.3, id = floor(g), f = fract(g);
    float h1 = hash21(id), h2 = hash21(id + 31.7), h3 = hash21(id + 77.1), h4 = hash21(id + 5.3);
    float want = (k == 0 ? 0.05 : 0.06) + 0.10 * smoothstep(0.02, 0.0, abs(hs - uWetH - 0.005)) + 0.10 * smoothstep(0.60, 0.85, nlow.b);
    if (h1 < want) {
      vec2 c = 0.28 + 0.44 * vec2(h2, h3);
      float r = 0.06 + 0.10 * h4, ang = h2 * 6.283;
      vec2 e = f - c; e = vec2(cos(ang) * e.x + sin(ang) * e.y, -sin(ang) * e.x + cos(ang) * e.y); e.y *= 1.0 + 0.7 * h3;
      float dd = length(e) / r;
      float m = smoothstep(1.0, 0.72, dd);
      if (m > pm) {
        pm = m;
        vec2 e2 = vec2(cos(ang) * e.x - sin(ang) * e.y, sin(ang) * e.x + cos(ang) * e.y);
        psl = normalize(e2 + 1e-5) * dd * dd * 0.9;
        vec3 stone = mix(vec3(0.20, 0.19, 0.185), vec3(0.42, 0.37, 0.31), h3);
        stone = mix(stone, vec3(0.50, 0.46, 0.40), step(0.80, h4));      // 조개 조각
        stone = mix(stone, vec3(0.36, 0.20, 0.13), step(0.90, h2));      // 붉은 돌
        peb = stone;
      }
      pao = max(pao, smoothstep(1.45, 0.95, dd) * (1.0 - m));
    }
  }
  vec3 dryC = vec3(0.50, 0.375, 0.245) * (0.88 + 0.24 * nlow.b) * (0.74 + 0.52 * grain);
  vec3 wetC = vec3(0.250, 0.190, 0.130) * (0.92 + 0.16 * nlow.b) * (0.90 + 0.20 * grain);
  vec3 alb = mix(dryC, wetC, wet);
  alb *= 1.0 - 0.22 * smoothstep(0.55, 0.9, nmid.b) * dry;                     // 마른 모래의 눅눅한 얼룩
  alb = mix(alb, peb * mix(1.0, 0.55, wet), pm);
  alb *= 1.0 - 0.28 * pao;
  vec2 sls = mix(sl, psl, pm);
  vec3 Ns = normalize(vec3(-sls.x, 1.0, -sls.y));
  vec3 sand = lit(alb, Ns);
  // 마른 모래알의 잔빛(해가 뜬 뒤에만, 가만히 있는 빛)
  sand += uSunL * 0.35 * dry * smoothstep(0.93, 1.0, texture2D(tNoise, p * 21.0).a) * (1.0 - pm);

  // 젖은 모래: 얇은 물막이 하늘을 비춘다
  vec3 Nf = normalize(mix(Ns, vec3(-sls.x * 0.10, 1.0, -sls.y * 0.10), film));
  float ndvS = max(dot(Nf, V), 0.0);
  vec3 Rs = reflect(-V, Nf); Rs.y = abs(Rs.y);
  float Fs = fres(ndvS) * 1.9 + 0.03;
  float mir = film * (1.0 - 0.6 * pm) + 0.10 * wet * (1.0 - film);
  vec3 sandCol = sand;
  if (under < 1.0) {
    vec3 reflS = skyReflect(normalize(Rs));
    sandCol = sand * (1.0 - min(Fs, 1.0) * mir) + reflS * min(Fs, 1.0) * mir;
    sandCol += sunLobe(V, -Nf.xz / Nf.y, 0.0012, ndvS) * film;
  }

  // ───────── 물
  vec3 col = sandCol;
  if (under > 0.0) {
    float e = 0.05 + dist * 0.004;
    vec2 px = p + vec2(e, 0.0), pz = p + vec2(0.0, e);
    float hx0 = waterBase(px) - sandH(px), hz0 = waterBase(pz) - sandH(pz);
    float hX = waterBase(px) + (hx0 > 0.0 ? waves(px, hx0, dist) : 0.0), hZ = waterBase(pz) + (hz0 > 0.0 ? waves(pz, hz0, dist) : 0.0);
    float hC = base + wv;
    vec2 slope = vec2(hX - hC, hZ - hC) / e;
    // 잔물결: 세 겹이 서로 다른 쪽으로 흐른다. 아주 얕은 곳에서는 잦아든다
    float shal = smoothstep(0.0, 0.10, depth);
    float amp = uRip * (0.35 + 0.65 * shal) * (1.0 + 1.6 * uChop);
    vec2 pa = vec2(0.955 * p.x - 0.296 * p.y, 0.296 * p.x + 0.955 * p.y), pb = vec2(0.878 * p.x + 0.479 * p.y, -0.479 * p.x + 0.878 * p.y);
    vec2 r1 = texture2D(tRipple, pa * 0.27 + vec2(0.013, 0.050) * uT).rg - 0.5; r1 = vec2(0.955 * r1.x + 0.296 * r1.y, -0.296 * r1.x + 0.955 * r1.y);
    vec2 r2 = texture2D(tRipple, pb * 0.71 + vec2(-0.031, 0.070) * uT + 0.37).rg - 0.5; r2 = vec2(0.878 * r2.x - 0.479 * r2.y, 0.479 * r2.x + 0.878 * r2.y);
    vec2 r3 = texture2D(tRipple, p * 0.057 + vec2(0.004, 0.011) * uT + 0.71).rg - 0.5;
    vec2 r4 = texture2D(tRipple, p * 2.3 + vec2(0.05, -0.09) * uT).rg - 0.5;
    slope += (r1 * 1.0 + r2 * 0.55 + r3 * 1.5 + r4 * 0.30 * (1.0 + 2.0 * uChop)) * 2.0 * amp;
    vec3 N = normalize(vec3(-slope.x, 1.0, -slope.y));
    float ndv = max(dot(N, V), 0.02);
    float F = fres(ndv);
    vec3 R = reflect(-V, N);
    R.y = abs(R.y) + 0.012 + 0.07 * smoothstep(25.0, 700.0, dist);          // 먼 물은 잔물결이 뭉개져 조금 위의 하늘을 비춘다
    vec3 refl = skyReflect(normalize(R));
    // 물속: 얕으면 모래가 비쳐 보이고, 깊으면 물빛
    vec3 tr = exp(-max(depth, 0.0) * vec3(3.4, 1.7, 1.45));
    vec3 body = sand * tr * 0.92 + uDeep * (1.0 - tr);
    vec3 w = mix(body, refl * 0.94, F);
    float s2 = 0.0006 + 0.0016 * smoothstep(4.0, 60.0, dist) + 0.0060 * smoothstep(40.0, 900.0, dist) + 0.004 * uChop + 0.0030 * uCalm;
    // 잔물결 마루마다 빛이 맺힌다(낮은 연출에서는 고르게 편다)
    float glit = mix(0.10 + 1.6 * smoothstep(0.46, 1.0, (r1.y + r2.y * 0.7 + r3.y * 0.8 + r4.y * 0.4) * 2.8 + 0.5), 0.7, 0.6 * uCalm);
    glit = mix(glit, 0.8, smoothstep(60.0, 500.0, dist));
    w += sunLobe(V, slope * (1.0 - 0.5 * uCalm), s2, ndv) * (1.0 + 0.6 * uPath) * glit;
    // 빛의 길: 해가 다 뜨면 해 아래로 넓고 고운 빛이 한 겹 더 놓인다
    if (uPath > 0.0) {
      vec2 toS = normalize(uSunDir.xz), rel = p - cam.xz;
      float along = dot(rel, toS), side = abs(rel.x * toS.y - rel.y * toS.x);
      float wdt = 1.6 + along * 0.035;
      w += uSunSpec * 0.020 * uPath * exp(-side * side / (wdt * wdt)) * smoothstep(1.0, 9.0, along) * glit * F * 2.2;
    }
    // 거품: 물가의 가는 띠 + 얕은 물의 그물 무늬 + 돌고래가 남긴 둥근 자국
    vec2 fuv = p + vec2(0.0, -uAdv) + (texture2D(tNoise, p * 0.07 + 0.3).rb - 0.5) * 1.6;
    float lc1 = texture2D(tNoise, fuv * 0.21 + vec2(0.0, 0.02) * uT).g;
    float lc2 = texture2D(tNoise, fuv * 0.53 + 0.4).g;
    float brk = texture2D(tNoise, fuv * 0.9 + 0.2).r;
    float edge = smoothstep(0.014 + 0.050 * uRise + 0.020 * brk, 0.0, depth - 0.006 * (brk - 0.5));
    float band = smoothstep(0.09 + 0.07 * uFoamy, 0.010, depth);
    float lacef = max(lc1 * 0.8, lc2 * 0.6) * band * (0.20 + 0.70 * uFoamy);
    lacef *= smoothstep(0.25, 0.65, brk + 0.35 * uFoamy);
    float crest = smoothstep(0.55, 1.0, wv / 0.022) * smoothstep(0.30, 0.10, depth) * lc2 * 0.5;
    float foam = clamp(edge * (0.55 + 0.45 * brk) + lacef + crest, 0.0, 1.0);
    vec3 foamC = uFoam * (0.86 + 0.14 * brk);
    w = mix(w, foamC, foam * 0.92);
    float spl = clamp(splashRing(p, uSplashA, lc2) + splashRing(p, uSplashB, lc2), 0.0, 1.0);
    w = mix(w, uFoam * 1.9, spl);
    // 물가의 가는 그늘: 물막의 두께가 모래 위에 드리우는 선
    w *= 1.0 - 0.22 * smoothstep(0.0, 0.004, depth) * smoothstep(0.02, 0.004, depth) * (1.0 - foam);
    col = mix(sandCol, w, under);
  } else {
    // 물이 물러난 자리에 남는 거품 방울 줄
    float resid = smoothstep(0.012, 0.0, abs(uFilmH + 0.016 * lb - hs - 0.004)) * step(0.55, texture2D(tNoise, p * 1.9).r) * uFoamy * 0.0;
    col = mix(col, uFoam, resid);
  }
  // 아주 먼 물은 수평선의 공기에 묻힌다
  col = mix(col, uHor * 0.92 + uZen * 0.08, 0.55 * smoothstep(900.0, 5000.0, dist));
  gl_FragColor = vec4(col, 1.0);
}
`;

// ── 마무리: 밝기 맞춤 · 톤 · 채도(연출 설정) · 가장자리 어둡게 · 띠가 지지 않게 고운 알갱이(움직이지 않는다)
export const FINISH = {
  uniforms: { tDiffuse: { value: null }, uExp: { value: 1 }, uSat: { value: 1 }, uVig: { value: 0.22 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uExp, uSat, uVig; varying vec2 vUv;
    vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    void main() {
      vec3 c = max(texture2D(tDiffuse, vUv).rgb, 0.0) * uExp;
      // 밝은 곳이 한 색으로 타지 않게: 가장 밝은 채널을 기준으로 누른 뒤 채널별 톤과 섞는다
      float m = max(c.r, max(c.g, c.b));
      vec3 a = aces(c), b = c * (aces(vec3(m)).r / max(m, 1e-4));
      c = mix(a, b, 0.55);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, uSat);
      vec2 q = vUv - 0.5; c *= 1.0 - uVig * dot(q, q) * 1.6;
      c = pow(max(c, 0.0), vec3(1.0 / 2.2));
      c += (hash(gl_FragCoord.xy) + hash(gl_FragCoord.xy + 17.3) - 1.0) / 255.0;
      gl_FragColor = vec4(c, 1.0);
    }`,
};
