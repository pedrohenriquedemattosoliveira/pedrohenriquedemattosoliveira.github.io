export const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform float uPixelRatio;
  varying float vHeight;
  varying float vFocus;

  // ruído simplex 2D (Ashima Arts, MIT)
  vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 a0 = x - floor(x + 0.5);
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec3 p = position;
    float relief = snoise(p.xz * 0.22 + vec2(uTime * 0.06, uScroll * 1.5));
    float detail = snoise(p.xz * 0.6 - uTime * 0.05) * 0.3;
    float d = distance(p.xz, uMouse);
    float focus = smoothstep(3.5, 0.0, d);
    p.y += (relief + detail) * (1.0 + uScroll * 1.4) + focus * (0.8 + sin(d * 4.0 - uTime * 3.0) * 0.25);
    vHeight = relief + detail;
    vFocus = focus;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (2.0 + focus * 3.0) * uPixelRatio * (12.0 / -mv.z);
  }
`

export const fragmentShader = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uPeak;
  uniform vec3 uFocus;
  varying float vHeight;
  varying float vFocus;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    vec3 color = mix(uBase, uPeak, smoothstep(-0.2, 0.9, vHeight));
    color = mix(color, uFocus, vFocus);
    gl_FragColor = vec4(color, smoothstep(0.5, 0.2, d) * 0.9);
  }
`
