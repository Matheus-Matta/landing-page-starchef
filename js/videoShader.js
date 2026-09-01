export const fullscreenVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`

// Mantém a proporção do vídeo com o mesmo comportamento de object-fit: cover.
export const coverFragmentShader = /* glsl */ `
  uniform sampler2D uVideo;
  uniform vec2 uResolution;
  uniform vec2 uVideoResolution;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    float screenAspect = uResolution.x / max(uResolution.y, 1.0);
    float videoAspect = uVideoResolution.x / max(uVideoResolution.y, 1.0);

    if (screenAspect > videoAspect) {
      uv.y = (uv.y - 0.5) * (videoAspect / screenAspect) + 0.5;
    } else {
      uv.x = (uv.x - 0.5) * (screenAspect / videoAspect) + 0.5;
    }

    gl_FragColor = texture2D(uVideo, uv);
  }
`

export const videoEffectShader = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: null },
    uGridSize: { value: 12.0 },
    uDotSize: { value: 0.76 },
    uContrast: { value: 1.25 },
    uBrightness: { value: 1.04 },
    uEffectStrength: { value: 1.0 },
    uTime: { value: 0.0 },
    uMouse: { value: null }
  },
  vertexShader: fullscreenVertexShader,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uGridSize;
    uniform float uDotSize;
    uniform float uContrast;
    uniform float uBrightness;
    uniform float uEffectStrength;
    uniform float uTime;
    uniform vec2 uMouse;
    varying vec2 vUv;

    float getLuminance(vec3 color) {
      return dot(color, vec3(0.299, 0.587, 0.114));
    }

    float ditherThreshold(vec2 position) {
      return fract(dot(floor(position), vec2(0.754877, 0.569840)));
    }

    void main() {
      vec4 original = texture2D(tDiffuse, vUv);
      vec2 grid = max(vec2(uGridSize), vec2(2.0));

      // Pixelização.
      vec2 pixelUv = (floor(vUv * uResolution / grid) + 0.5) * grid / uResolution;
      vec3 pixelColor = texture2D(tDiffuse, pixelUv).rgb;
      pixelColor = (pixelColor - 0.5) * uContrast + 0.5;
      pixelColor *= uBrightness;

      // Dithering e pontos de halftone.
      float gray = getLuminance(pixelColor);
      float threshold = ditherThreshold(gl_FragCoord.xy / grid);
      float dithered = floor(gray * 5.0 + threshold) / 5.0;
      vec2 cell = fract(vUv * uResolution / grid) - 0.5;
      float dotRadius = mix(0.08, 0.48, clamp(dithered * uDotSize, 0.0, 1.0));
      float halftone = 1.0 - smoothstep(dotRadius, dotRadius + 0.08, length(cell));

      vec3 ink = vec3(0.025, 0.018, 0.012);
      vec3 orange = vec3(0.992, 0.475, 0.008);
      vec3 effectColor = mix(ink, orange * (0.38 + dithered), halftone);

      float scanline = sin(gl_FragCoord.y * 0.55 + uTime * 1.7) * 0.035;
      float column = floor(gl_FragCoord.x / grid.x);
      float columnNoise = fract(sin(column * 12.9898 + floor(uTime * 3.0)) * 43758.5453);
      float digitalBreak = step(0.9, columnNoise) * step(0.78, fract(gl_FragCoord.y / (grid.y * 4.0)));
      float mouseGlow = 1.0 - smoothstep(0.0, 0.48, distance(vUv, uMouse));
      effectColor += orange * (scanline + digitalBreak * 0.1 + mouseGlow * 0.055);

      // O vídeo original permanece atrás do canvas.
      // 0 deixa o canvas transparente; 1 mostra o efeito completo.
      float strength = clamp(uEffectStrength, 0.0, 1.0);
      gl_FragColor = vec4(effectColor, strength);
    }
  `
}
