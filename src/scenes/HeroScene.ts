import * as THREE from 'three';
import type { SceneFactoryContext, SceneInstance } from '../components/SceneViewport';
import { BRIGHT_HERO_PRESET } from '../data/schoolData';
import { createCampusTextures } from '../three/textures';
import { createRiftParticleMaterial } from '../three/shaders';
import { createDaylightVantaRiftSkyMaterial } from './sceneHelpers';

interface ButterflyActor {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  center: THREE.Vector3;
  rx: number;
  rz: number;
  speed: number;
  phase: number;
}

interface BirdActor {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  radius: number;
  height: number;
  speed: number;
  phase: number;
}

export function createHeroScene({
  width,
  height,
  renderer,
  pixelRatio,
  isSoftwareGl,
}: SceneFactoryContext): SceneInstance {
  const preset = BRIGHT_HERO_PRESET;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(preset.fogColor);
  scene.fog = new THREE.FogExp2(preset.fogColor, 0.0062);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 420);
  camera.position.set(0, 14, 52);
  camera.lookAt(0, 5.2, 0);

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

  // Bright Pixar-inspired Sunshine & Soft Sky Fill Lighting
  const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x6db86a, 1.35);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfffbeb, 2.5);
  sun.position.set(32, 46, 30);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const d = 44;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
  }
  scene.add(sun);

  const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.65);
  rimLight.position.set(-28, 18, -26);
  scene.add(rimLight);

  const textures = createCampusTextures(renderer.capabilities.getMaxAnisotropy());

  // 1. Bright Blue Sky Dome with Subtle Daylight Rainbow Prism Ribbon
  const skyMat = trackMat(createDaylightVantaRiftSkyMaterial(preset));
  skyMat.uniforms.uRiftIntensity.value = 0.55;
  const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(210, 48, 28)), skyMat);
  scene.add(skyDome);

  // Radiant Glowing Golden Sun Orb High in the Sky
  const sunOrb = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(5.2, 24, 18)),
    trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a })),
  );
  sunOrb.position.set(42, 42, -55);
  const sunHalo = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(8.5, 24, 18)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      }),
    ),
  );
  sunHalo.position.copy(sunOrb.position);
  scene.add(sunOrb, sunHalo);

  // 2. Fluffy Moving 3D White Clouds
  const cloudMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, metalness: 0 }),
  );
  const cloudPuffGeo = trackGeo(new THREE.SphereGeometry(1, 14, 12));
  const clouds: { group: THREE.Group; speed: number; baseZ: number }[] = [];
  const cloudSeeds: [number, number, number, number][] = [
    [-38, 27, -36, 3.2],
    [-10, 31, -48, 3.8],
    [22, 26, -40, 2.9],
    [45, 30, -32, 3.4],
    [-55, 25, -24, 2.8],
    [8, 28, -62, 4.1],
  ];
  for (const [cx, cy, cz, cs] of cloudSeeds) {
    const cg = new THREE.Group();
    cg.position.set(cx, cy, cz);
    const puffs: [number, number, number, number][] = [
      [0, 0.2, 0, 1.35],
      [-1.3, -0.1, 0.2, 1.05],
      [1.35, -0.05, -0.15, 1.1],
      [-0.55, 0.7, 0.1, 0.95],
      [0.65, 0.65, 0.15, 0.9],
    ];
    for (const [px, py, pz, pr] of puffs) {
      const m = new THREE.Mesh(cloudPuffGeo, cloudMat);
      m.position.set(px * cs, py * cs, pz * cs);
      m.scale.set(pr * cs * 1.15, pr * cs * 0.85, pr * cs);
      cg.add(m);
    }
    scene.add(cg);
    clouds.push({ group: cg, speed: 0.75 + (Math.abs(cx) % 10) * 0.08, baseZ: cz });
  }

  // 3. Sunlit Green Campus Lawn & Gently Rolling Hills
  const lawnMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.groundGrass, roughness: 0.86 }));
  const lawn = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(280, 280)), lawnMat);
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  scene.add(lawn);

  const hillMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5fb865, roughness: 0.88 }));
  for (const [hx, hz, hr, hy] of [
    [-48, -42, 24, 5.5],
    [52, -46, 28, 6.8],
    [0, -68, 36, 7.5],
  ]) {
    const hill = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(hr, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45)),
      hillMat,
    );
    hill.scale.set(1.6, hy / hr, 1.1);
    hill.position.set(hx, -0.4, hz);
    hill.receiveShadow = true;
    scene.add(hill);
  }

  // Warm Sandstone Central Plaza & Welcoming Curved Walkway
  const paverMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.courtyardPaver, roughness: 0.76 }));
  const plaza = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(18, 19, 0.16, 48)), paverMat);
  plaza.position.set(0, 0.06, 4);
  plaza.receiveShadow = true;
  const walkway = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 0.12, 34)), paverMat);
  walkway.position.set(0, 0.05, 19);
  walkway.receiveShadow = true;
  scene.add(plaza, walkway);

  // 4. Hero Centerpiece: Colorful Pixar-Inspired Modern International School Campus
  const schoolGroup = new THREE.Group();
  schoolGroup.position.set(0, 0, -8);

  const creamWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.62 }));
  const skyWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45, metalness: 0.12 }));
  const coralRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.52 }));
  const sunnyGoldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.32, metalness: 0.25 }));
  const violetAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.42 }));
  const pinkAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.42 }));
  const emeraldAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 }));
  const glassFacadeMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.facadeCool, roughness: 0.14, metalness: 0.55 }),
  );
  const warmGlassMat = trackMat(
    new THREE.MeshStandardMaterial({ map: textures.facadeWarm, roughness: 0.16, metalness: 0.48 }),
  );
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false, opacity: 0.44 }),
  );

  const campusShadow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(46, 26)), shadowMat);
  campusShadow.rotation.x = -Math.PI / 2;
  campusShadow.position.set(0, 0.03, 0);
  schoolGroup.add(campusShadow);

  // Main Central Two-Story Pavilion
  const mainPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24, 0.8, 12.5)), creamWallMat);
  mainPlinth.position.y = 0.4;
  mainPlinth.receiveShadow = true;

  const mainLower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(21, 4.4, 10)), warmGlassMat);
  mainLower.position.y = 3.0;
  mainLower.castShadow = true;

  const mainUpper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(22.4, 3.2, 10.8)), creamWallMat);
  mainUpper.position.y = 6.8;
  mainUpper.castShadow = true;

  const upperGlass = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(20.6, 1.6, 10.95)), glassFacadeMat);
  upperGlass.position.y = 6.85;

  const mainRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(24.2, 0.75, 12.4)), coralRoofMat);
  mainRoof.position.y = 8.75;
  mainRoof.castShadow = true;

  // Sunlit Clock & Observatory Rotunda Crown
  const clockDrum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.2, 3.6, 2.6, 24)), skyWallMat);
  clockDrum.position.set(0, 10.3, 0);
  clockDrum.castShadow = true;
  const clockDome = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(3.15, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52)),
    sunnyGoldMat,
  );
  clockDome.position.set(0, 11.6, 0);
  const clockFace = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.15, 1.15, 0.25, 24)),
    creamWallMat,
  );
  clockFace.rotation.x = Math.PI / 2;
  clockFace.position.set(0, 10.4, 3.35);

  schoolGroup.add(
    mainPlinth,
    mainLower,
    mainUpper,
    upperGlass,
    mainRoof,
    clockDrum,
    clockDome,
    clockFace,
  );

  // Colorful Welcoming School Entrance Arch & Rainbow Pillars
  const portico = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.6, 0.55, 4.4)), sunnyGoldMat);
  portico.position.set(0, 4.9, 6.2);
  portico.castShadow = true;
  schoolGroup.add(portico);

  const pillarMats = [skyWallMat, emeraldAccentMat, violetAccentMat, pinkAccentMat];
  const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.32, 0.36, 4.5, 14));
  [-3.4, -1.7, 1.7, 3.4].forEach((px, idx) => {
    const p = new THREE.Mesh(pillarGeo, pillarMats[idx]);
    p.position.set(px, 2.55, 7.6);
    p.castShadow = true;
    schoolGroup.add(p);
  });

  // Left & Right Colorful Flanking Academic & Arts Wings
  const wingSpecs: [number, number, THREE.Material, THREE.Material][] = [
    [-17.5, 2.5, skyWallMat, violetAccentMat],
    [17.5, 2.5, emeraldAccentMat, sunnyGoldMat],
  ];
  for (const [wx, wz, bodyMat, roofMat] of wingSpecs) {
    const base = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.5, 0.6, 9.5)), creamWallMat);
    base.position.set(wx, 0.3, wz);
    const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.2, 4.8, 8.2)), bodyMat);
    hall.position.set(wx, 3.0, wz);
    hall.castShadow = true;
    const winBand = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.8, 2.2, 8.36)), glassFacadeMat);
    winBand.position.set(wx, 3.3, wz);
    const wRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.6, 0.6, 9.4)), roofMat);
    wRoof.position.set(wx, 5.7, wz);
    wRoof.castShadow = true;
    schoolGroup.add(base, hall, winBand, wRoof);
  }

  // Festive Flagpoles Flanking Entrance
  const poleGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.08, 7.5, 8));
  const poleMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 }));
  const flagGeo = trackGeo(new THREE.BoxGeometry(1.4, 0.85, 0.06));
  const flags: THREE.Mesh[] = [];
  [
    { x: -6.8, z: 9.2, mat: pinkAccentMat },
    { x: 6.8, z: 9.2, mat: skyWallMat },
  ].forEach(({ x, z, mat }) => {
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(x, 3.75, z);
    const flag = new THREE.Mesh(flagGeo, mat);
    flag.position.set(x + 0.72, 6.8, z);
    schoolGroup.add(pole, flag);
    flags.push(flag);
  });

  scene.add(schoolGroup);

  // 5. Lush Stylized Trees Around Campus Lawn (Instanced)
  const treeCoords: [number, number][] = [
    [-26, -14],
    [-28, 4],
    [-19, 14],
    [-11, 20],
    [11, 20],
    [19, 14],
    [28, 4],
    [26, -14],
    [-34, -22],
    [34, -22],
    [-16, -24],
    [16, -24],
  ];
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.36, 2.2, 10));
  trunkGeo.translate(0, 1.1, 0);
  const crownGeo = trackGeo(new THREE.DodecahedronGeometry(1.9, 1));
  crownGeo.translate(0, 3.3, 0);
  const trunks = new THREE.InstancedMesh(
    trunkGeo,
    trackMat(new THREE.MeshStandardMaterial({ color: 0x7c5338, roughness: 0.88 })),
    treeCoords.length,
  );
  const crowns = new THREE.InstancedMesh(
    crownGeo,
    trackMat(new THREE.MeshStandardMaterial({ color: 0x38b35a, roughness: 0.76 })),
    treeCoords.length,
  );
  trunks.castShadow = true;
  crowns.castShadow = true;
  const dummy = new THREE.Object3D();
  const cTint = new THREE.Color();
  const treePalette = [0x22c55e, 0x4ade80, 0x16a34a, 0x65a30d];
  treeCoords.forEach(([tx, tz], i) => {
    const s = 0.88 + ((i * 19) % 28) / 100;
    dummy.position.set(tx, 0, tz);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    crowns.setMatrixAt(i, dummy.matrix);
    crowns.setColorAt(i, cTint.setHex(treePalette[i % treePalette.length]));
  });
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  scene.add(trunks, crowns);

  // 6. Colorful Garden Flower Beds Along the Walkway & Plaza (Instanced)
  const flowerCount = 64;
  const flowerHeadGeo = trackGeo(new THREE.DodecahedronGeometry(0.28, 0));
  const flowerHeadMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
  const flowers = new THREE.InstancedMesh(flowerHeadGeo, flowerHeadMat, flowerCount);
  const flowerPalette = [0xec4899, 0xfbbf24, 0x8b5cf6, 0x38bdf8, 0xf97316];
  for (let i = 0; i < flowerCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const row = Math.floor(i / 2);
    const fx = side * (4.2 + (row % 3) * 1.4 + Math.sin(i * 1.7) * 0.45);
    const fz = 6.5 + (row % 12) * 1.85;
    const fs = 0.75 + (i % 4) * 0.16;
    dummy.position.set(fx, 0.25, fz);
    dummy.scale.set(fs, fs * 0.85, fs);
    dummy.rotation.set(0, i * 0.6, 0);
    dummy.updateMatrix();
    flowers.setMatrixAt(i, dummy.matrix);
    flowers.setColorAt(i, cTint.setHex(flowerPalette[i % flowerPalette.length]));
  }
  flowers.instanceMatrix.needsUpdate = true;
  if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
  flowers.computeBoundingSphere();
  scene.add(flowers);

  // 7. Animated 3D Butterflies Gliding Above Flower Beds
  const butterflies: ButterflyActor[] = [];
  const wingGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.02, 0.22));
  const wingColors = [0xf472b6, 0xfbbf24, 0x38bdf8, 0xa855f7, 0xfb7185, 0x34d399];
  for (let i = 0; i < 8; i++) {
    const bg = new THREE.Group();
    const wMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: wingColors[i % wingColors.length],
        emissive: new THREE.Color(wingColors[i % wingColors.length]),
        emissiveIntensity: 0.25,
        roughness: 0.4,
      }),
    );
    const lWing = new THREE.Mesh(wingGeo, wMat);
    lWing.position.set(-0.16, 0, 0);
    const rWing = new THREE.Mesh(wingGeo, wMat);
    rWing.position.set(0.16, 0, 0);
    bg.add(lWing, rWing);
    scene.add(bg);
    butterflies.push({
      group: bg,
      leftWing: lWing,
      rightWing: rWing,
      center: new THREE.Vector3((i % 2 === 0 ? -7 : 7) + (i - 3.5) * 1.2, 2.2 + (i % 3) * 0.75, 11 + (i % 4) * 2.5),
      rx: 2.8 + (i % 3) * 0.8,
      rz: 2.2 + (i % 2) * 1.1,
      speed: 1.15 + (i % 4) * 0.2,
      phase: i * 1.1,
    });
  }

  // 8. Animated 3D Birds Soaring Across the Sunny Sky
  const birds: BirdActor[] = [];
  const birdWingGeo = trackGeo(new THREE.BoxGeometry(0.75, 0.04, 0.24));
  const birdMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
  for (let i = 0; i < 5; i++) {
    const bg = new THREE.Group();
    const lw = new THREE.Mesh(birdWingGeo, birdMat);
    lw.position.set(-0.38, 0, 0);
    const rw = new THREE.Mesh(birdWingGeo, birdMat);
    rw.position.set(0.38, 0, 0);
    bg.add(lw, rw);
    scene.add(bg);
    birds.push({
      group: bg,
      leftWing: lw,
      rightWing: rw,
      radius: 16 + i * 3.5,
      height: 16 + (i % 3) * 2.8,
      speed: 0.32 + i * 0.04,
      phase: i * 1.35,
    });
  }

  // 9. Colorful Floating Sunlight & Prism Sparkle Particles
  const pCount = isSoftwareGl ? 160 : 340;
  const pGeo = trackGeo(new THREE.BufferGeometry());
  const pPos = new Float32Array(pCount * 3);
  const pScales = new Float32Array(pCount);
  const pPhases = new Float32Array(pCount);
  const pMix = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    const r = 3 + Math.random() * 34;
    const a = Math.random() * Math.PI * 2;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = 1 + Math.random() * 22;
    pPos[i * 3 + 2] = Math.sin(a) * r;
    pScales[i] = 0.55 + Math.random() * 1.15;
    pPhases[i] = Math.random() * Math.PI * 2;
    pMix[i] = Math.random();
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aScale', new THREE.BufferAttribute(pScales, 1));
  pGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhases, 1));
  pGeo.setAttribute('aMix', new THREE.BufferAttribute(pMix, 1));

  const particleMat = trackMat(createRiftParticleMaterial(preset, textures.particleSprite));
  const particles = new THREE.Points(pGeo, particleMat);
  particles.frustumCulled = false;
  scene.add(particles);

  let targetTiltX = 0;
  let targetTiltY = 0;

  return {
    scene,
    camera,
    onPointerMove: (ndcX, ndcY) => {
      targetTiltX = ndcX * 3.4;
      targetTiltY = ndcY * 1.6;
    },
    update: (elapsed, delta) => {
      skyMat.uniforms.uTime.value = elapsed;
      particleMat.uniforms.uTime.value = elapsed;
      particleMat.uniforms.uPixelRatio.value = pixelRatio;

      // Drifting white fluffy clouds
      for (const c of clouds) {
        c.group.position.x += c.speed * delta;
        if (c.group.position.x > 68) c.group.position.x = -68;
      }

      // Gentle flag flutter
      flags.forEach((flag, idx) => {
        flag.rotation.y = Math.sin(elapsed * 4.5 + idx) * 0.24;
      });

      // Fluttering butterflies
      for (const b of butterflies) {
        const t = elapsed * b.speed + b.phase;
        const x = b.center.x + Math.sin(t) * b.rx;
        const z = b.center.z + Math.sin(t * 2) * b.rz * 0.65;
        const y = b.center.y + Math.sin(elapsed * 3 + b.phase) * 0.45;
        const nx = b.center.x + Math.sin(t + 0.05) * b.rx;
        const nz = b.center.z + Math.sin((t + 0.05) * 2) * b.rz * 0.65;
        b.group.position.set(x, y, z);
        b.group.rotation.y = Math.atan2(nx - x, nz - z);
        const flap = Math.sin(elapsed * 16 + b.phase) * 0.72;
        b.leftWing.rotation.z = flap;
        b.rightWing.rotation.z = -flap;
      }

      // Soaring birds
      for (const bird of birds) {
        const t = elapsed * bird.speed + bird.phase;
        const x = Math.cos(t) * bird.radius;
        const z = -6 + Math.sin(t) * bird.radius * 0.7;
        const y = bird.height + Math.sin(elapsed * 0.9 + bird.phase) * 1.1;
        bird.group.position.set(x, y, z);
        bird.group.rotation.y = -t;
        const flap = Math.sin(elapsed * 5.2 + bird.phase) * 0.42;
        bird.leftWing.rotation.z = flap;
        bird.rightWing.rotation.z = -flap;
      }

      // Cinematic camera reveal zoom-in + smooth pointer parallax
      const zoomDist = THREE.MathUtils.lerp(48, 32, Math.min(elapsed * 0.16, 1));
      const desiredX = Math.sin(elapsed * 0.14) * 5.0 + targetTiltX;
      const desiredY = 12.2 + targetTiltY;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredX, 3.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredY, 3.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, zoomDist, 2.4, delta);
      camera.lookAt(0, 4.8, -4);
    },
    dispose: () => {
      textures.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
