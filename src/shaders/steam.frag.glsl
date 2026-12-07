precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform float uOpacity;
uniform float uSoftness;
uniform float uTurbulence;
uniform float uDissipation;
uniform float uSpeed;
uniform float uEdgeFade;
uniform vec3 uColor;
uniform vec3 uRimColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    value += amp * valueNoise(p);
    p = rot * p * 2.04 + vec2(1.9, 6.7);
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = vUv;
  float rise = uTime * uSpeed;

  // Progressive broadening and dissipation with height
  float heightSpread = mix(0.62, 1.38 + uSoftness * 0.5, uv.y);
  vec2 centered = vec2((uv.x - 0.5) / heightSpread + 0.5, uv.y);

  float warp = fbm(vec2(centered.x * 3.1 * uTurbulence, uv.y * 2.3 - rise));
  float detail = fbm(vec2(centered.x * 5.2 * uTurbulence + warp * 0.92, uv.y * 3.6 - rise * 1.35));

  // Narrower soft edges so thin curling wisps emerge without box silhouettes
  float distFromCenter = abs(uv.x - 0.5) * 2.0;
  float horizontalFade = 1.0 - smoothstep(0.05, 0.88 - uEdgeFade * 0.3, distFromCenter);

  float bottomFade = smoothstep(0.02, 0.24, uv.y);
  float topFade = 1.0 - smoothstep(0.28, 0.94 - uDissipation * 0.25, uv.y);
  float verticalFade = bottomFade * topFade;

  float softMin = clamp(0.42 - uSoftness * 0.22 - uv.y * 0.1, 0.08, 0.65);
  float softMax = clamp(0.84 + uSoftness * 0.1, softMin + 0.1, 1.0);
  float wisp = smoothstep(softMin, softMax, detail);

  // Catch the cool silver rim light along the outer/upper-right curling tendrils
  float rimMask = smoothstep(0.12, 0.85, uv.y) * smoothstep(0.25, 0.92, detail + (uv.x - 0.3) * 0.42);
  vec3 litColor = mix(uColor, uRimColor, clamp(rimMask * 0.82, 0.0, 1.0));

  float alpha = wisp * horizontalFade * verticalFade * uOpacity;
  gl_FragColor = vec4(litColor, clamp(alpha, 0.0, 1.0));
}
