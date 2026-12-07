precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform float uSpeed;
uniform float uTurbulence;

void main() {
  vUv = uv;
  vec3 pos = position;

  float heightFactor = smoothstep(0.0, 1.0, uv.y);
  float swayX = sin(uv.y * 4.5 - uTime * (uSpeed * 3.8)) * 0.018 * uTurbulence * heightFactor;
  float swayZ = cos(uv.y * 3.4 - uTime * (uSpeed * 2.9)) * 0.012 * uTurbulence * heightFactor;

  pos.x += swayX;
  pos.z += swayZ;

  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}
