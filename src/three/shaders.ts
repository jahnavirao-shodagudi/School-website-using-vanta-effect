import * as THREE from 'three';
import type { DaylightPreset } from '../data/schoolData';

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

export function createVantaRiftSkyMaterial(preset: DaylightPreset): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uRiftIntensity: { value: 0.72 },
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

        // Broad daylight sky gradient (rich azure zenith to luminous bright horizon)
        float horizonMix = smoothstep(-0.04, 0.68, elev);
        vec3 col = mix(uSkyHorizon, uSkyTop, horizonMix);

        // Warm sunlit solar glow in upper-right sky
        vec3 sunDir = normalize(vec3(0.55, 0.58, 0.58));
        float sunDot = max(dot(dir, sunDir), 0.0);
        col += vec3(1.0, 0.96, 0.85) * pow(sunDot, 22.0) * 0.42;
        col += vec3(1.0, 0.98, 0.92) * smoothstep(0.996, 0.9995, sunDot) * 0.9;

        // Soft drifting sunlit cumulus wisps
        float azimuth = atan(dir.z, dir.x);
        vec2 cloudUv = vec2(dir.x / max(elev + 0.35, 0.25), dir.z / max(elev + 0.35, 0.25)) * 1.4;
        float clouds = fbm(cloudUv + vec2(uTime * 0.015, uTime * 0.008));
        float cloudMask = smoothstep(0.52, 0.78, clouds) * smoothstep(0.05, 0.35, elev);
        col = mix(col, vec3(0.98, 0.99, 1.0), cloudMask * 0.38);

        // Daylight Vanta Rift atmospheric prism ribbon arcing cleanly overhead
        vec2 skyUv = vec2(azimuth * 1.35, elev * 2.9);
        float t = uTime * 0.12;
        vec2 q = vec2(
          fbm(skyUv * 1.35 + vec2(t * 0.5, -t * 0.25)),
          fbm(skyUv * 1.35 + vec2(4.1 - t * 0.35, 1.8 + t * 0.4))
        );
        float f = fbm(skyUv * 2.0 + 2.0 * q + vec2(t * 0.2, -t * 0.14));

        float riftCurve = sin(dir.x * 2.0 + dir.z * 0.9 + f * 2.4) * 0.15;
        float riftDist = abs((dir.y - 0.38 - riftCurve) + (q.x - 0.5) * 0.24);
        float upperMask = smoothstep(0.06, 0.24, dir.y);

        float riftCore = exp(-riftDist * 16.0) * upperMask;
        float riftAura = exp(-riftDist * 4.5) * upperMask;
        float filament = pow(clamp(1.0 - abs(f - 0.5) * 4.2, 0.0, 1.0), 2.2) * upperMask;

        float intensity = uRiftIntensity * 0.85;
        vec3 prismCol = mix(uRiftSecondary, uRiftPrimary, clamp(f * 1.3, 0.0, 1.0));
        prismCol = mix(prismCol, uRiftAccent, pow(riftCore, 1.8) * 0.65);

        col = mix(col, prismCol + vec3(0.18), clamp((riftAura * 0.4 + riftCore * 0.72 + filament * 0.35) * intensity, 0.0, 0.78));

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createRiftVortexMaterial(preset: DaylightPreset): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uRiftIntensity: { value: 0.72 },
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

        float swirl = angle + 4.2 / (r + 0.38) - uTime * 1.1;
        float n = fbm(vec2(cos(swirl) * 2.0 + r * 3.0, sin(swirl) * 2.0 - uTime * 0.35));

        float ring = exp(-pow((r - 0.56) * 5.2, 2.0));
        float innerCore = exp(-r * 3.8);
        float outerFade = smoothstep(1.0, 0.65, r);

        float alpha = (ring * (0.55 + 0.45 * n) + innerCore * 0.38) * outerFade * (0.2 + uRiftIntensity * 0.65);
        vec3 col = mix(uRiftSecondary, uRiftPrimary, clamp(ring + n * 0.5, 0.0, 1.0));
        col = mix(col, uRiftAccent, pow(innerCore, 1.5) * 0.8);
        col += vec3(0.18);

        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
      }
    `,
  });
}

export function createRiftBeamMaterial(preset: DaylightPreset): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uRiftIntensity: { value: 0.72 },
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
        float streak = fbm(vec2(vUv.x * 10.0, vUv.y * 4.0 - uTime * 0.8));
        float fresnel = abs(dot(normalize(vViewPos), normalize(vNormal)));
        float edge = pow(fresnel, 1.4);

        float alpha = verticalFade * edge * (0.2 + streak * 0.4) * (0.15 + uRiftIntensity * 0.5);
        vec3 col = mix(uRiftSecondary, uRiftPrimary, streak) + vec3(0.2);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.38));
      }
    `,
  });
}

export function createRiftConduitMaterial(preset: DaylightPreset): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uRiftIntensity: { value: 0.72 },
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

        float alpha = centerGlow * edgeFade * (0.24 + 0.36 * pulse) * (0.25 + uRiftIntensity * 0.65);
        vec3 col = mix(uRiftPrimary, uRiftAccent, pow(pulse, 2.5) * 0.45);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export function createRiftParticleMaterial(
  preset: DaylightPreset,
  sprite: THREE.Texture,
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uRiftIntensity: { value: 0.72 },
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
        float drift = mod(pos.y + uTime * (0.55 + aScale * 0.3), 32.0);
        pos.y = drift + 1.2;
        pos.x += sin(uTime * 0.6 + aPhase) * 0.85;
        pos.z += cos(uTime * 0.5 + aPhase * 1.3) * 0.85;

        float lifeFade = smoothstep(1.2, 5.5, pos.y) * smoothstep(33.0, 21.0, pos.y);
        vAlpha = lifeFade * (0.45 + 0.35 * sin(uTime * 1.8 + aPhase * 4.0));

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = (18.0 * aScale * uPixelRatio) / max(-mvPosition.z, 1.0);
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
        col += vec3(0.25);
        gl_FragColor = vec4(col, tex.a * vAlpha * (0.2 + uRiftIntensity * 0.55));
      }
    `,
  });
}
