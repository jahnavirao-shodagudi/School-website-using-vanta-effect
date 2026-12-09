import * as THREE from 'three';
import type { AtmospherePreset } from '../data/campusData';

const NOISE_GLSL = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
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
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += a * noise2(p);
      p = rot * p * 2.05 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }
`;

export function createVantaRiftSkyMaterial(preset: AtmospherePreset): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uRiftIntensity: { value: 0.82 },
      uSkyTop: { value: new THREE.Color(preset.skyTop) },
      uSkyHorizon: { value: new THREE.Color(preset.skyHorizon) },
      uRiftPrimary: { value: new THREE.Color(preset.riftPrimary) },
      uRiftSecondary: { value: new THREE.Color(preset.riftSecondary) },
      uRiftAccent: { value: new THREE.Color(preset.riftAccent) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uRiftIntensity;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyHorizon;
      uniform vec3 uRiftPrimary;
      uniform vec3 uRiftSecondary;
      uniform vec3 uRiftAccent;

      varying vec3 vWorldDir;

      ${NOISE_GLSL}

      void main() {
        vec3 dir = normalize(vWorldDir);
        float elev = clamp(dir.y, -0.2, 1.0);

        // Base night sky gradient
        float horizonMix = smoothstep(-0.08, 0.55, elev);
        vec3 col = mix(uSkyHorizon, uSkyTop, horizonMix);

        // Spherical coordinates for continuous sky mapping
        float azimuth = atan(dir.z, dir.x);
        vec2 skyUv = vec2(azimuth * 1.45, elev * 3.1);

        // Domain-warped Vanta Rift tear across upper hemisphere
        float t = uTime * 0.14;
        vec2 q = vec2(
          fbm(skyUv * 1.4 + vec2(t * 0.6, -t * 0.3)),
          fbm(skyUv * 1.4 + vec2(5.2 - t * 0.4, 1.3 + t * 0.5))
        );
        float f = fbm(skyUv * 2.1 + 2.2 * q + vec2(t * 0.25, -t * 0.18));

        // Diagonal dimensional rift ridge slicing above the campus observatory
        float riftCurve = sin(dir.x * 2.1 + dir.z * 0.8 + f * 2.6) * 0.16;
        float riftDist = abs((dir.y - 0.36 - riftCurve) + (q.x - 0.5) * 0.28);
        float upperMask = smoothstep(0.02, 0.22, dir.y);

        float riftCore = exp(-riftDist * 18.0) * upperMask;
        float riftAura = exp(-riftDist * 4.8) * upperMask;
        float filament = pow(clamp(1.0 - abs(f - 0.52) * 4.5, 0.0, 1.0), 2.5) * upperMask;

        float intensity = 0.28 + uRiftIntensity * 1.15;

        // Layer Vanta Rift plasma colors
        col += uRiftSecondary * riftAura * 0.55 * intensity;
        col += uRiftPrimary * (riftCore * 1.05 + filament * 0.52) * intensity;
        col += uRiftAccent * pow(riftCore, 2.2) * 0.85 * intensity;

        // Subtle horizon rift glow band
        float horizonBand = exp(-abs(elev - 0.04) * 10.0) * (0.45 + 0.55 * f);
        col += mix(uRiftSecondary, uRiftPrimary, 0.45) * horizonBand * 0.28 * intensity;

        // Crisp procedural starfield above the horizon
        vec2 starGrid = floor(vec2(azimuth * 46.0, elev * 46.0));
        vec2 starLocal = fract(vec2(azimuth * 46.0, elev * 46.0)) - 0.5;
        float starRand = hash21(starGrid);
        if (starRand > 0.962 && elev > 0.06) {
          float d = length(starLocal);
          float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + starRand * 62.0);
          float star = smoothstep(0.18, 0.01, d) * twinkle * smoothstep(0.06, 0.25, elev);
          col += mix(vec3(0.85, 0.93, 1.0), uRiftAccent, step(0.99, starRand)) * star * 0.9;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createRiftVortexMaterial(preset: AtmospherePreset): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uRiftIntensity: { value: 0.82 },
      uRiftPrimary: { value: new THREE.Color(preset.riftPrimary) },
      uRiftSecondary: { value: new THREE.Color(preset.riftSecondary) },
      uRiftAccent: { value: new THREE.Color(preset.riftAccent) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uRiftIntensity;
      uniform vec3 uRiftPrimary;
      uniform vec3 uRiftSecondary;
      uniform vec3 uRiftAccent;
      varying vec2 vUv;

      ${NOISE_GLSL}

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float angle = atan(p.y, p.x);

        // Spiral Vanta Rift vortex arms
        float swirl = angle + 4.5 / (r + 0.35) - uTime * 1.15;
        float n = fbm(vec2(cos(swirl) * 2.0 + r * 3.0, sin(swirl) * 2.0 - uTime * 0.4));

        float ring = exp(-pow((r - 0.56) * 5.2, 2.0));
        float innerCore = exp(-r * 3.6);
        float outerFade = smoothstep(1.0, 0.65, r);

        float alpha = (ring * (0.65 + 0.6 * n) + innerCore * 0.45) * outerFade * (0.35 + uRiftIntensity * 0.85);
        vec3 col = mix(uRiftSecondary, uRiftPrimary, clamp(ring + n * 0.5, 0.0, 1.0));
        col = mix(col, uRiftAccent, pow(innerCore, 1.6) * 0.75);

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
      }
    `,
  });
}

export function createRiftBeamMaterial(preset: AtmospherePreset): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uRiftIntensity: { value: 0.82 },
      uRiftPrimary: { value: new THREE.Color(preset.riftPrimary) },
      uRiftSecondary: { value: new THREE.Color(preset.riftSecondary) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uRiftIntensity;
      uniform vec3 uRiftPrimary;
      uniform vec3 uRiftSecondary;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewPos;

      ${NOISE_GLSL}

      void main() {
        float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float streak = fbm(vec2(vUv.x * 10.0, vUv.y * 4.0 - uTime * 0.85));
        float fresnel = abs(dot(normalize(vViewPos), normalize(vNormal)));
        float edge = pow(fresnel, 1.4);

        float alpha = verticalFade * edge * (0.28 + streak * 0.55) * (0.25 + uRiftIntensity * 0.75);
        vec3 col = mix(uRiftSecondary, uRiftPrimary, streak);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.55));
      }
    `,
  });
}

export function createRiftConduitMaterial(preset: AtmospherePreset): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uRiftIntensity: { value: 0.82 },
      uRiftPrimary: { value: new THREE.Color(preset.riftPrimary) },
      uRiftAccent: { value: new THREE.Color(preset.riftAccent) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uRiftIntensity;
      uniform vec3 uRiftPrimary;
      uniform vec3 uRiftAccent;
      varying vec2 vUv;

      void main() {
        float centerGlow = exp(-pow((vUv.y - 0.5) * 4.8, 2.0));
        float pulse = 0.5 + 0.5 * sin(vUv.x * 16.0 - uTime * 2.2);
        float edgeFade = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);

        float alpha = centerGlow * edgeFade * (0.22 + 0.42 * pulse) * (0.3 + uRiftIntensity * 0.7);
        vec3 col = mix(uRiftPrimary, uRiftAccent, pow(pulse, 3.0) * 0.45);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export function createRiftParticleMaterial(
  preset: AtmospherePreset,
  sprite: THREE.Texture,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uRiftIntensity: { value: 0.82 },
      uSprite: { value: sprite },
      uPrimary: { value: new THREE.Color(preset.riftPrimary) },
      uSecondary: { value: new THREE.Color(preset.riftSecondary) },
      uAccent: { value: new THREE.Color(preset.riftAccent) },
    },
    vertexShader: /* glsl */ `
      attribute float aScale;
      attribute float aPhase;
      attribute float aMix;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;
      varying float vMix;

      void main() {
        vMix = aMix;
        vec3 pos = position;
        float drift = mod(pos.y + uTime * (0.55 + aScale * 0.35), 34.0);
        pos.y = drift + 0.8;
        pos.x += sin(uTime * 0.6 + aPhase) * 0.85;
        pos.z += cos(uTime * 0.5 + aPhase * 1.3) * 0.85;

        float lifeFade = smoothstep(0.8, 5.0, pos.y) * smoothstep(34.5, 22.0, pos.y);
        vAlpha = lifeFade * (0.55 + 0.45 * sin(uTime * 1.8 + aPhase * 4.0));

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = (22.0 * aScale * uPixelRatio) / max(-mvPosition.z, 1.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSprite;
      uniform float uRiftIntensity;
      uniform vec3 uPrimary;
      uniform vec3 uSecondary;
      uniform vec3 uAccent;
      varying float vAlpha;
      varying float vMix;

      void main() {
        vec4 tex = texture2D(uSprite, gl_PointCoord);
        vec3 col = mix(uSecondary, uPrimary, smoothstep(0.0, 0.7, vMix));
        col = mix(col, uAccent, smoothstep(0.75, 1.0, vMix));
        gl_FragColor = vec4(col, tex.a * vAlpha * (0.35 + uRiftIntensity * 0.65));
      }
    `,
  });
}
