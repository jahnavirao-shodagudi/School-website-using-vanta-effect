import * as THREE from 'three';
import { CAMPUS_BUILDINGS, type AtmospherePreset } from '../data/campusData';
import {
  createRiftBeamMaterial,
  createRiftConduitMaterial,
  createRiftParticleMaterial,
  createRiftVortexMaterial,
  createVantaRiftSkyMaterial,
} from './shaders';
import type { CampusTextures } from './textures';

export interface CampusEnvironment {
  root: THREE.Group;
  skyMaterial: THREE.ShaderMaterial;
  vortexMaterial: THREE.ShaderMaterial;
  beamMaterial: THREE.ShaderMaterial;
  conduitMaterial: THREE.ShaderMaterial;
  particleMaterial: THREE.ShaderMaterial;
  vortexMesh: THREE.Mesh;
  update: (elapsed: number, riftIntensity: number, preset: AtmospherePreset, pixelRatio: number) => void;
  dispose: () => void;
}

export function buildCampusEnvironment(
  textures: CampusTextures,
  initialPreset: AtmospherePreset,
): CampusEnvironment {
  const root = new THREE.Group();
  root.name = 'CampusEnvironment';

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // 1. Vanta Rift Sky Dome
  const skyMaterial = trackMat(createVantaRiftSkyMaterial(initialPreset));
  const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(230, 48, 32)), skyMaterial);
  root.add(skyDome);

  // 2. Expansive Campus Ground Terrain + Outer Rolling Hills (no floating void box)
  const terrainGeo = trackGeo(new THREE.PlaneGeometry(360, 360, 72, 72));
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const dist = Math.hypot(x, z);
    if (dist > 52) {
      const t = Math.min((dist - 52) / 90, 1);
      const hills =
        (Math.sin(x * 0.045) * Math.cos(z * 0.045) * 4.5 +
          Math.sin(x * 0.09 + 1.2) * 2.1 +
          2.2) *
        t *
        t;
      posAttr.setY(i, hills - 0.15);
    } else {
      posAttr.setY(i, -0.02);
    }
  }
  terrainGeo.computeVertexNormals();

  const groundMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.groundPaver,
      roughness: 0.86,
      metalness: 0.12,
    }),
  );
  const terrain = new THREE.Mesh(terrainGeo, groundMat);
  terrain.receiveShadow = true;
  root.add(terrain);

  // 3. Central Campus Quad Terrace & Reflecting Pool Basin
  const quadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1b2230,
      roughness: 0.72,
      metalness: 0.16,
    }),
  );
  const quadBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(16.5, 17.5, 0.14, 48)), quadMat);
  quadBase.position.set(0, 0.05, 1.5);
  quadBase.receiveShadow = true;
  root.add(quadBase);

  const poolMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0a1c2e,
      roughness: 0.06,
      metalness: 0.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
  );
  const reflectingPool = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(8.4, 13.8, 48)),
    poolMat,
  );
  reflectingPool.rotation.x = -Math.PI / 2;
  reflectingPool.position.set(0, 0.13, 1.5);
  root.add(reflectingPool);

  // 4. Radial Campus Stone Walkways & Animated Rift Energy Conduits
  const walkwayMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x283244,
      roughness: 0.78,
      metalness: 0.14,
    }),
  );
  const conduitMaterial = trackMat(createRiftConduitMaterial(initialPreset));
  const origin = new THREE.Vector3(0, 0, 1.5);

  for (const b of CAMPUS_BUILDINGS) {
    if (b.id === 'rift-observatory') continue;
    const target = new THREE.Vector3(b.position[0], 0, b.position[2]);
    const dir = target.clone().sub(origin);
    const len = dir.length();
    const mid = origin.clone().addScaledVector(dir, 0.5);
    const angle = Math.atan2(dir.x, dir.z);

    const pathMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.06, len)), walkwayMat);
    pathMesh.position.set(mid.x, 0.03, mid.z);
    pathMesh.rotation.y = angle;
    pathMesh.receiveShadow = true;
    root.add(pathMesh);

    const conduit = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(len, 0.9)), conduitMaterial);
    conduit.rotation.x = -Math.PI / 2;
    conduit.rotation.z = angle - Math.PI / 2;
    conduit.position.set(mid.x, 0.075, mid.z);
    root.add(conduit);
  }

  // 5. Central Vanta Rift Vortex & Ascending Volumetric Light Column above Observatory
  const vortexMaterial = trackMat(createRiftVortexMaterial(initialPreset));
  const vortexMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(24, 24)), vortexMaterial);
  vortexMesh.rotation.x = -Math.PI / 2;
  vortexMesh.position.set(0, 16.5, 1.5);
  root.add(vortexMesh);

  const beamMaterial = trackMat(createRiftBeamMaterial(initialPreset));
  const beamColumn = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(3.2, 1.4, 34, 28, 1, true)),
    beamMaterial,
  );
  beamColumn.position.set(0, 26, 1.5);
  root.add(beamColumn);

  // 6. Instanced Stylized Campus Trees (Composite Trunks + Tiered Foliage Crowns)
  const treeCoords: [number, number][] = [
    [-12, -16],
    [12, -16],
    [-16, 6],
    [16, 6],
    [-12, 28],
    [12, 28],
    [-33, -20],
    [-36, 4],
    [-34, 22],
    [33, -20],
    [36, 4],
    [34, 22],
    [-14, -36],
    [14, -36],
    [0, -40],
    [-28, -32],
    [28, -32],
    [-32, 32],
    [32, 32],
    [0, 36],
    [-42, -10],
    [42, -10],
    [-40, 14],
    [40, 14],
    [-20, 38],
    [20, 38],
  ];

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8));
  trunkGeo.translate(0, 0.9, 0);
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b2f2f,
      roughness: 0.9,
      metalness: 0.05,
    }),
  );
  const crownGeo = trackGeo(new THREE.DodecahedronGeometry(1.55, 1));
  crownGeo.translate(0, 2.75, 0);
  const crownMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x264b46,
      roughness: 0.82,
      metalness: 0.06,
    }),
  );

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCoords.length);
  trunks.castShadow = true;
  crowns.castShadow = true;
  crowns.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const colorTemp = new THREE.Color();
  treeCoords.forEach(([x, z], idx) => {
    const scale = 0.85 + ((idx * 37) % 30) / 100;
    dummy.position.set(x, 0, z);
    dummy.rotation.set(0, idx * 0.9, 0);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);
    crowns.setMatrixAt(idx, dummy.matrix);

    const tint = 0.88 + ((idx * 19) % 24) / 100;
    colorTemp.setRGB(0.14 * tint, 0.34 * tint, 0.30 * tint);
    crowns.setColorAt(idx, colorTemp);
  });
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  root.add(trunks, crowns);

  // 7. Instanced Campus Light Bollards along Quad Perimeter
  const bollardCount = 24;
  const bollardPostGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.13, 1.35, 10));
  bollardPostGeo.translate(0, 0.675, 0);
  const bollardPostMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x283244, roughness: 0.45, metalness: 0.75 }),
  );
  const bollardHeadGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.25, 10));
  bollardHeadGeo.translate(0, 1.42, 0);
  const bollardHeadMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 1.5,
      roughness: 0.2,
    }),
  );

  const bollardPosts = new THREE.InstancedMesh(bollardPostGeo, bollardPostMat, bollardCount);
  const bollardHeads = new THREE.InstancedMesh(bollardHeadGeo, bollardHeadMat, bollardCount);
  for (let i = 0; i < bollardCount; i++) {
    const ang = (i / bollardCount) * Math.PI * 2;
    const r = 15.2;
    dummy.position.set(Math.cos(ang) * r, 0.12, 1.5 + Math.sin(ang) * r);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    bollardPosts.setMatrixAt(i, dummy.matrix);
    bollardHeads.setMatrixAt(i, dummy.matrix);
  }
  bollardPosts.instanceMatrix.needsUpdate = true;
  bollardHeads.instanceMatrix.needsUpdate = true;
  bollardPosts.computeBoundingSphere();
  bollardHeads.computeBoundingSphere();
  root.add(bollardPosts, bollardHeads);

  // 8. Ascending Vanta Rift Energy Particles
  const particleCount = 720;
  const pGeo = trackGeo(new THREE.BufferGeometry());
  const pPositions = new Float32Array(particleCount * 3);
  const pScales = new Float32Array(particleCount);
  const pPhases = new Float32Array(particleCount);
  const pMix = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const radius = 3 + Math.pow(Math.random(), 0.75) * 44;
    const angle = Math.random() * Math.PI * 2;
    pPositions[i * 3] = Math.cos(angle) * radius;
    pPositions[i * 3 + 1] = Math.random() * 34;
    pPositions[i * 3 + 2] = 1.5 + Math.sin(angle) * radius;
    pScales[i] = 0.55 + Math.random() * 1.45;
    pPhases[i] = Math.random() * Math.PI * 2;
    pMix[i] = Math.random();
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  pGeo.setAttribute('aScale', new THREE.BufferAttribute(pScales, 1));
  pGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhases, 1));
  pGeo.setAttribute('aMix', new THREE.BufferAttribute(pMix, 1));

  const particleMaterial = trackMat(
    createRiftParticleMaterial(initialPreset, textures.particleSprite),
  );
  const particles = new THREE.Points(pGeo, particleMaterial);
  particles.frustumCulled = false;
  root.add(particles);

  const cTarget = new THREE.Color();

  return {
    root,
    skyMaterial,
    vortexMaterial,
    beamMaterial,
    conduitMaterial,
    particleMaterial,
    vortexMesh,
    update: (elapsed, riftIntensity, preset, pixelRatio) => {
      skyMaterial.uniforms.uTime.value = elapsed;
      skyMaterial.uniforms.uRiftIntensity.value = riftIntensity;
      skyMaterial.uniforms.uSkyTop.value.lerp(cTarget.set(preset.skyTop), 0.08);
      skyMaterial.uniforms.uSkyHorizon.value.lerp(cTarget.set(preset.skyHorizon), 0.08);
      skyMaterial.uniforms.uRiftPrimary.value.lerp(cTarget.set(preset.riftPrimary), 0.08);
      skyMaterial.uniforms.uRiftSecondary.value.lerp(cTarget.set(preset.riftSecondary), 0.08);
      skyMaterial.uniforms.uRiftAccent.value.lerp(cTarget.set(preset.riftAccent), 0.08);

      vortexMaterial.uniforms.uTime.value = elapsed;
      vortexMaterial.uniforms.uRiftIntensity.value = riftIntensity;
      vortexMaterial.uniforms.uRiftPrimary.value.copy(skyMaterial.uniforms.uRiftPrimary.value);
      vortexMaterial.uniforms.uRiftSecondary.value.copy(skyMaterial.uniforms.uRiftSecondary.value);
      vortexMaterial.uniforms.uRiftAccent.value.copy(skyMaterial.uniforms.uRiftAccent.value);
      vortexMesh.rotation.z = elapsed * 0.18;

      beamMaterial.uniforms.uTime.value = elapsed;
      beamMaterial.uniforms.uRiftIntensity.value = riftIntensity;
      beamMaterial.uniforms.uRiftPrimary.value.copy(skyMaterial.uniforms.uRiftPrimary.value);
      beamMaterial.uniforms.uRiftSecondary.value.copy(skyMaterial.uniforms.uRiftSecondary.value);

      conduitMaterial.uniforms.uTime.value = elapsed;
      conduitMaterial.uniforms.uRiftIntensity.value = riftIntensity;
      conduitMaterial.uniforms.uRiftPrimary.value.copy(skyMaterial.uniforms.uRiftPrimary.value);
      conduitMaterial.uniforms.uRiftAccent.value.copy(skyMaterial.uniforms.uRiftAccent.value);

      particleMaterial.uniforms.uTime.value = elapsed;
      particleMaterial.uniforms.uPixelRatio.value = pixelRatio;
      particleMaterial.uniforms.uRiftIntensity.value = riftIntensity;
      particleMaterial.uniforms.uPrimary.value.copy(skyMaterial.uniforms.uRiftPrimary.value);
      particleMaterial.uniforms.uSecondary.value.copy(skyMaterial.uniforms.uRiftSecondary.value);
      particleMaterial.uniforms.uAccent.value.copy(skyMaterial.uniforms.uRiftAccent.value);
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
