// GLSL for the aurora backdrop dome. Colours are linear (THREE.Color handles conversion).
export const BG_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const BG_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uA;
  uniform vec3 uB;
  uniform vec3 uC;
  varying vec3 vDir;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vDir.xy * 1.6 + vec2(uTime * 0.015, 0.0);
    float warp = fbm(uv * 2.0 + uTime * 0.04);
    float n = fbm(uv * 2.2 + warp * 1.5);
    vec3 col = mix(uA, uB, smoothstep(-0.7, 0.9, vDir.y + (n - 0.5) * 0.5));
    col += uC * pow(n, 3.0) * 0.22;
    float vig = smoothstep(1.6, 0.2, length(vDir.xy));
    col *= 0.55 + 0.45 * vig;
    gl_FragColor = vec4(col, 1.0);
  }
`
