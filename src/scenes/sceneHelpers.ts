import * as THREE from 'three';
import type { DaylightPreset } from '../data/schoolData';

export interface ArticulatedCharacter {
  root: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  headPivot: THREE.Group;
}

export interface CharacterBuilder {
  create: (variant: number, scale?: number, seated?: boolean, withBackpack?: boolean) => ArticulatedCharacter;
}

export function createCharacterBuilder(
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  trackMat: <T extends THREE.Material>(m: T) => T,
): CharacterBuilder {
  const skins = [
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xd99b66, roughness: 0.65 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x8d5524, roughness: 0.65 })),
  ];
  const hairs = [
    trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.78 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 })),
  ];
  const shirts = [
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.62 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.62 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.62 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.62 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.62 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.62 })),
  ];
  const pantsList = [
    trackMat(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.72 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 })),
  ];
  const packMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.68 }));

  const legGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.056, 0.48, 8));
  legGeo.translate(0, -0.24, 0);
  const torsoGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.44, 0.19));
  const armGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.042, 0.38, 8));
  armGeo.translate(0, -0.19, 0);
  const headGeo = trackGeo(new THREE.SphereGeometry(0.145, 14, 12));
  const hairCapGeo = trackGeo(new THREE.SphereGeometry(0.152, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58));
  const packGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.3, 0.12));

  return {
    create(variant: number, scale = 1, seated = false, withBackpack = false): ArticulatedCharacter {
      const charRoot = new THREE.Group();
      const skin = skins[variant % skins.length];
      const hair = hairs[variant % hairs.length];
      const shirt = shirts[variant % shirts.length];
      const pants = pantsList[variant % pantsList.length];

      const leftLegPivot = new THREE.Group();
      leftLegPivot.position.set(-0.085, 0.48, 0);
      const leftLeg = new THREE.Mesh(legGeo, pants);
      leftLeg.castShadow = true;
      leftLegPivot.add(leftLeg);

      const rightLegPivot = new THREE.Group();
      rightLegPivot.position.set(0.085, 0.48, 0);
      const rightLeg = new THREE.Mesh(legGeo, pants);
      rightLeg.castShadow = true;
      rightLegPivot.add(rightLeg);

      if (seated) {
        leftLegPivot.rotation.x = -Math.PI / 2.15;
        rightLegPivot.rotation.x = -Math.PI / 2.15;
      }

      const torso = new THREE.Mesh(torsoGeo, shirt);
      torso.position.y = 0.7;
      torso.castShadow = true;

      if (withBackpack) {
        const pack = new THREE.Mesh(packGeo, packMat);
        pack.position.set(0, 0.72, -0.15);
        pack.castShadow = true;
        charRoot.add(pack);
      }

      const leftArmPivot = new THREE.Group();
      leftArmPivot.position.set(-0.21, 0.88, 0);
      const leftArm = new THREE.Mesh(armGeo, shirt);
      leftArm.castShadow = true;
      leftArmPivot.add(leftArm);

      const rightArmPivot = new THREE.Group();
      rightArmPivot.position.set(0.21, 0.88, 0);
      const rightArm = new THREE.Mesh(armGeo, shirt);
      rightArm.castShadow = true;
      rightArmPivot.add(rightArm);

      const headPivot = new THREE.Group();
      headPivot.position.set(0, 1.06, 0);
      const head = new THREE.Mesh(headGeo, skin);
      head.castShadow = true;
      const hairMesh = new THREE.Mesh(hairCapGeo, hair);
      hairMesh.position.y = 0.02;
      hairMesh.rotation.x = -0.15;
      headPivot.add(head, hairMesh);

      charRoot.add(leftLegPivot, rightLegPivot, torso, leftArmPivot, rightArmPivot, headPivot);
      charRoot.scale.setScalar(scale);

      return {
        root: charRoot,
        leftLegPivot,
        rightLegPivot,
        leftArmPivot,
        rightArmPivot,
        headPivot,
      };
    },
  };
}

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

export function createDarkVantaRiftSkyMaterial(preset: DaylightPreset): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uRiftIntensity: { value: 0.92 },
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
        vec3 col = mix(uSkyHorizon, uSkyTop, smoothstep(-0.08, 0.55, elev));

        float azimuth = atan(dir.z, dir.x);
        vec2 skyUv = vec2(azimuth * 1.45, elev * 3.1);
        float t = uTime * 0.14;
        vec2 q = vec2(
          fbm(skyUv * 1.4 + vec2(t * 0.6, -t * 0.3)),
          fbm(skyUv * 1.4 + vec2(5.2 - t * 0.4, 1.3 + t * 0.5))
        );
        float f = fbm(skyUv * 2.1 + 2.2 * q + vec2(t * 0.25, -t * 0.18));

        float riftCurve = sin(dir.x * 2.1 + dir.z * 0.8 + f * 2.6) * 0.16;
        float riftDist = abs((dir.y - 0.34 - riftCurve) + (q.x - 0.5) * 0.28);
        float upperMask = smoothstep(0.0, 0.2, dir.y);

        float riftCore = exp(-riftDist * 17.0) * upperMask;
        float riftAura = exp(-riftDist * 4.6) * upperMask;
        float filament = pow(clamp(1.0 - abs(f - 0.52) * 4.5, 0.0, 1.0), 2.5) * upperMask;

        float intensity = 0.35 + uRiftIntensity * 1.1;
        col += uRiftSecondary * riftAura * 0.62 * intensity;
        col += uRiftPrimary * (riftCore * 1.05 + filament * 0.52) * intensity;
        col += uRiftAccent * pow(riftCore, 2.2) * 0.85 * intensity;

        vec2 starGrid = floor(vec2(azimuth * 48.0, elev * 48.0));
        vec2 starLocal = fract(vec2(azimuth * 48.0, elev * 48.0)) - 0.5;
        float starRand = hash21(starGrid);
        if (starRand > 0.96 && elev > 0.04) {
          float d = length(starLocal);
          float twinkle = 0.65 + 0.35 * sin(uTime * 2.4 + starRand * 62.0);
          float star = smoothstep(0.18, 0.01, d) * twinkle * smoothstep(0.04, 0.22, elev);
          col += mix(vec3(0.85, 0.93, 1.0), uRiftAccent, step(0.99, starRand)) * star * 0.95;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createDaylightVantaRiftSkyMaterial(preset: DaylightPreset): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uRiftIntensity: { value: 0.7 },
      uSkyTop: { value: new THREE.Color(preset.skyTop) },
      uSkyHorizon: { value: new THREE.Color(preset.skyHorizon) },
      uRiftPrimary: { value: new THREE.Color(preset.riftPrimary) },
      uRiftSecondary: { value: new THREE.Color(preset.riftSecondary) },
      uRiftAccent: { value: new THREE.Color(preset.riftAccent) },
      uSunDir: { value: new THREE.Vector3(...preset.sunPosition).normalize() },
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
      uniform vec3 uSunDir;
      varying vec3 vWorldDir;

      ${NOISE_GLSL}

      void main() {
        vec3 dir = normalize(vWorldDir);
        float elev = clamp(dir.y, -0.2, 1.0);
        vec3 col = mix(uSkyHorizon, uSkyTop, smoothstep(-0.04, 0.68, elev));

        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        col += vec3(1.0, 0.95, 0.84) * pow(sunDot, 18.0) * 0.45;
        col += vec3(1.0, 0.98, 0.92) * smoothstep(0.996, 0.9994, sunDot) * 0.9;

        float azimuth = atan(dir.z, dir.x);
        vec2 cloudUv = vec2(dir.x / max(elev + 0.35, 0.25), dir.z / max(elev + 0.35, 0.25)) * 1.4;
        float clouds = fbm(cloudUv + vec2(uTime * 0.015, uTime * 0.008));
        float cloudMask = smoothstep(0.52, 0.78, clouds) * smoothstep(0.05, 0.35, elev);
        col = mix(col, vec3(0.98, 0.99, 1.0), cloudMask * 0.36);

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

export function createPaintingCanvasTexture(variant: number, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 192);
  if (variant % 2 === 0) {
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.55, '#fde68a');
    grad.addColorStop(1, '#16a34a');
  } else {
    grad.addColorStop(0, '#6366f1');
    grad.addColorStop(0.5, '#fb7185');
    grad.addColorStop(1, '#f59e0b');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 192);

  // Stylized painted sun & rolling hills
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(190, 52, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = variant % 2 === 0 ? '#15803d' : '#1e293b';
  ctx.beginPath();
  ctx.moveTo(0, 192);
  ctx.quadraticCurveTo(85, 110, 170, 145);
  ctx.quadraticCurveTo(220, 165, 256, 130);
  ctx.lineTo(256, 192);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}
