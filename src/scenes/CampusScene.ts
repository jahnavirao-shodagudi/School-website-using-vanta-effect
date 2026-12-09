import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { SceneFactoryContext, SceneInstance } from '../components/SceneViewport';
import { CAMPUS_WINGS, DAYLIGHT_PRESETS, type DaylightMode, type DaylightPreset } from '../data/schoolData';
import { createCampusTextures } from '../three/textures';
import {
  createRiftBeamMaterial,
  createRiftConduitMaterial,
  createRiftParticleMaterial,
  createRiftVortexMaterial,
} from '../three/shaders';
import { createDaylightVantaRiftSkyMaterial } from './sceneHelpers';

export interface CampusArchitectureSet {
  root: THREE.Group;
  hitProxies: THREE.Mesh[];
  buildings: {
    id: string;
    selectionRing: THREE.Mesh;
    orbitalRings?: THREE.Mesh[];
    domeGroup?: THREE.Group;
  }[];
  dispose: () => void;
}

export function buildSixWingArchitecture(
  textures: ReturnType<typeof createCampusTextures>,
): CampusArchitectureSet {
  const root = new THREE.Group();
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

  const stonePlinthMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.78, metalness: 0.04 }));
  const creamWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.65, metalness: 0.04 }));
  const limestoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xefe8dc, roughness: 0.7, metalness: 0.04 }));
  const terracottaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.56, metalness: 0.08 }));
  const brushedMetalMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.28, metalness: 0.45 }));
  const warmBronzeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.65 }));
  const slateRoofMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.45, metalness: 0.25 }));
  const warmGlassMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.facadeWarm, roughness: 0.14, metalness: 0.52 }));
  const coolGlassMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.facadeCool, roughness: 0.12, metalness: 0.58 }));
  const skylightGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: new THREE.Color(0x0284c7),
      emissiveIntensity: 0.65,
      roughness: 0.2,
    }),
  );
  const amberGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: new THREE.Color(0xd97706),
      emissiveIntensity: 0.55,
      roughness: 0.25,
    }),
  );
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, depthWrite: false, opacity: 0.52 }),
  );

  const hitProxies: THREE.Mesh[] = [];
  const buildings: CampusArchitectureSet['buildings'] = [];

  for (const data of CAMPUS_WINGS) {
    const group = new THREE.Group();
    group.position.set(...data.position);

    const shadowPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(22, 22)), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.02;
    group.add(shadowPlane);

    const ringRadius = data.id === 'digital-library' ? 9.6 : 10.6;
    const selectionRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(ringRadius - 0.3, ringRadius, 64)),
      trackMat(
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(data.accentColor),
          transparent: true,
          opacity: 0.18,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      ),
    );
    selectionRing.rotation.x = -Math.PI / 2;
    selectionRing.position.y = 0.045;
    group.add(selectionRing);

    let orbitalRings: THREE.Mesh[] | undefined;
    let domeGroup: THREE.Group | undefined;
    let hitW = 17;
    let hitH = 10;
    let hitD = 14;

    if (data.id === 'academic-wing') {
      hitW = 19;
      hitH = 11;
      hitD = 12;
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19, 0.7, 12)), stonePlinthMat);
      plinth.position.y = 0.35;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      const lower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.4, 4.2, 9.2)), warmGlassMat);
      lower.position.y = 2.8;
      lower.castShadow = true;
      const upper = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(17.8, 3.0, 10.2)), creamWallMat);
      upper.position.y = 6.4;
      upper.castShadow = true;
      const clerestory = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.6, 1.35, 10.35)), warmGlassMat);
      clerestory.position.y = 6.45;
      const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.2, 0.55, 11.6)), terracottaMat);
      roof.position.y = 8.15;
      roof.castShadow = true;
      const skylight = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.2, 3.0, 1.3, 4)), amberGlowMat);
      skylight.rotation.y = Math.PI / 4;
      skylight.position.y = 9.05;
      group.add(plinth, lower, upper, clerestory, roof, skylight);
      const colGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.32, 4.5, 12));
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        const c = new THREE.Mesh(colGeo, creamWallMat);
        c.position.set(i * 2.3, 2.95, 5.2);
        c.castShadow = true;
        group.add(c);
      }
    } else if (data.id === 'science-computer-lab') {
      hitW = 17;
      hitH = 11;
      hitD = 15;
      const podium = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 0.6, 13.5)), stonePlinthMat);
      podium.position.y = 0.3;
      podium.receiveShadow = true;
      const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 6.2, 9.6)), coolGlassMat);
      hall.position.set(-2.2, 3.7, -0.8);
      hall.castShadow = true;
      const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.4, 0.45, 10.4)), brushedMetalMat);
      roof.position.set(-2.2, 7.0, -0.8);
      const domeBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.7, 4.0, 1.0, 24)), limestoneMat);
      domeBase.position.set(4.5, 1.1, 2.2);
      const domeCore = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(3.4, 1)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.65 })),
      );
      domeCore.position.set(4.5, 2.0, 2.2);
      const domeWire = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(3.48, 1)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0x0284c7, wireframe: true })),
      );
      domeWire.position.set(4.5, 2.0, 2.2);
      group.add(podium, hall, roof, domeBase, domeCore, domeWire);
    } else if (data.id === 'digital-library') {
      hitW = 14;
      hitH = 14;
      hitD = 14;
      const plinth1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(8.2, 8.6, 0.55, 36)), stonePlinthMat);
      plinth1.position.y = 0.275;
      const rotunda = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(5.3, 5.5, 4.2, 32)), coolGlassMat);
      rotunda.position.y = 3.1;
      rotunda.castShadow = true;
      const collar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(6.2, 5.8, 0.6, 36)), brushedMetalMat);
      collar.position.y = 5.45;
      domeGroup = new THREE.Group();
      domeGroup.position.y = 5.75;
      const domeShell = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(3.9, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52)),
        slateRoofMat,
      );
      const slit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 2.2, 4.1)), skylightGlowMat);
      slit.position.set(0, 1.8, 1.4);
      slit.rotation.x = -0.35;
      domeGroup.add(domeShell, slit);

      const ring1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(6.8, 0.14, 12, 64)), warmBronzeMat);
      ring1.position.y = 7.4;
      ring1.rotation.set(0.45, 0.2, 0);
      const ring2 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(7.6, 0.1, 12, 64)), skylightGlowMat);
      ring2.position.y = 7.4;
      ring2.rotation.set(-0.55, -0.35, 0.25);
      orbitalRings = [ring1, ring2];
      group.add(plinth1, rotunda, collar, domeGroup, ring1, ring2);
    } else if (data.id === 'arts-creativity-wing') {
      hitW = 17;
      hitH = 9.5;
      hitD = 15;
      const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.5, 0.55, 14)), stonePlinthMat);
      deck.position.y = 0.275;
      const gallery = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.5, 4.8, 10.5)), warmGlassMat);
      gallery.position.set(-3.2, 2.95, 0);
      gallery.castShadow = true;
      const shellShape = new THREE.Shape();
      shellShape.moveTo(-6.2, 0);
      shellShape.quadraticCurveTo(0, 4.4, 6.2, 1.2);
      shellShape.lineTo(6.2, 1.85);
      shellShape.quadraticCurveTo(0, 5.15, -6.2, 0.65);
      shellShape.closePath();
      const shellGeo = trackGeo(new THREE.ExtrudeGeometry(shellShape, { depth: 11.4, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.12, bevelSegments: 2 }));
      shellGeo.center();
      const shellRoof = new THREE.Mesh(shellGeo, creamWallMat);
      shellRoof.position.set(-1.5, 6.2, 0);
      shellRoof.castShadow = true;
      const stageGlow = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.3, 2.3, 0.22, 28)), amberGlowMat);
      stageGlow.position.set(3.4, 0.65, 0);
      group.add(deck, gallery, shellRoof, stageGlow);
    } else if (data.id === 'sports-recreation-wing') {
      hitW = 20;
      hitH = 9.5;
      hitD = 15;
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.5, 0.6, 14.5)), stonePlinthMat);
      plinth.position.y = 0.3;
      const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(17.2, 3.6, 12.2)), coolGlassMat);
      wall.position.y = 2.4;
      wall.castShadow = true;
      const barrelGeo = trackGeo(new THREE.CylinderGeometry(6.6, 6.6, 17.8, 24, 1, false, 0, Math.PI));
      barrelGeo.rotateZ(Math.PI / 2);
      const barrel = new THREE.Mesh(barrelGeo, creamWallMat);
      barrel.scale.set(1, 0.52, 1);
      barrel.position.y = 4.15;
      barrel.castShadow = true;
      const spine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(15.0, 0.35, 1.8)), skylightGlowMat);
      spine.position.y = 7.75;
      group.add(plinth, wall, barrel, spine);
    } else {
      hitW = 17;
      hitH = 8.5;
      hitD = 15;
      const terrace = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.5, 0.55, 14.0)), stonePlinthMat);
      terrace.position.y = 0.275;
      const wingA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14.0, 3.8, 5.8)), warmGlassMat);
      wingA.position.set(0, 2.45, -3.2);
      wingA.castShadow = true;
      const wingB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2, 3.8, 7.6)), warmGlassMat);
      wingB.position.set(-3.9, 2.45, 2.8);
      wingB.castShadow = true;
      const roofA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(15.4, 0.45, 7.2)), terracottaMat);
      roofA.position.set(0, 4.55, -3.2);
      const roofB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.6, 0.45, 8.8)), terracottaMat);
      roofB.position.set(-3.9, 4.55, 2.8);
      group.add(terrace, wingA, wingB, roofA, roofB);
    }

    const hitProxy = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(hitW, hitH, hitD)),
      trackMat(new THREE.MeshBasicMaterial({ visible: false })),
    );
    hitProxy.position.y = hitH / 2;
    hitProxy.layers.set(1);
    hitProxy.userData.wingId = data.id;
    group.add(hitProxy);

    root.add(group);
    hitProxies.push(hitProxy);
    buildings.push({ id: data.id, selectionRing, orbitalRings, domeGroup });
  }

  return {
    root,
    hitProxies,
    buildings,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

export interface CampusSceneControls {
  daylightMode: DaylightMode;
  prismIntensity: number;
  selectedWingId: string | null;
  resetToken: number;
}

export function createCampusScene(
  ctx: SceneFactoryContext,
  stateRef: { current: CampusSceneControls },
  onSelectWing: (id: string | null) => void,
): SceneInstance {
  const { width, height, renderer, pixelRatio, isSoftwareGl } = ctx;
  const initialPreset = DAYLIGHT_PRESETS[stateRef.current.daylightMode];

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(initialPreset.fogColor);
  scene.fog = new THREE.FogExp2(initialPreset.fogColor, 0.0046);

  const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 400);
  camera.position.set(0, 34, 58);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 2.5, -2);
  controls.enableDamping = !isSoftwareGl;
  controls.enableZoom = false; // Keep vertical scroll smooth!
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI * 0.46;

  const hemi = new THREE.HemisphereLight(initialPreset.hemiSkyColor, initialPreset.hemiGroundColor, 1.2);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(initialPreset.keyLightColor, initialPreset.keyLightIntensity);
  sun.position.set(...initialPreset.sunPosition);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const d = 52;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0004;
  }
  scene.add(sun);

  const textures = createCampusTextures(renderer.capabilities.getMaxAnisotropy());
  const arch = buildSixWingArchitecture(textures);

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

  // Sky Dome, Green Grounds, Pathways, Trees, Reflecting Pool & Vanta Rift Prism
  const skyMat = trackMat(createDaylightVantaRiftSkyMaterial(initialPreset));
  const sky = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(210, 40, 28)), skyMat);
  scene.add(sky);

  const lawn = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(260, 260)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.groundGrass, roughness: 0.88 })),
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  scene.add(lawn);

  const paverMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.courtyardPaver, roughness: 0.78 }));
  const quad = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(16.5, 17.5, 0.14, 48)), paverMat);
  quad.position.set(0, 0.05, -2);
  quad.receiveShadow = true;
  scene.add(quad);

  const pool = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(8.4, 13.8, 48)),
    trackMat(new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.06, metalness: 0.2, clearcoat: 1 })),
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, 0.13, -2);
  scene.add(pool);

  const conduitMat = trackMat(createRiftConduitMaterial(initialPreset));
  const origin = new THREE.Vector3(0, 0, -2);
  for (const w of CAMPUS_WINGS) {
    if (w.id === 'digital-library') continue;
    const target = new THREE.Vector3(...w.position);
    const dir = target.clone().sub(origin);
    const len = dir.length();
    const mid = origin.clone().addScaledVector(dir, 0.5);
    const ang = Math.atan2(dir.x, dir.z);

    const path = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.06, len)), paverMat);
    path.position.set(mid.x, 0.03, mid.z);
    path.rotation.y = ang;
    path.receiveShadow = true;
    scene.add(path);

    const conduit = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(len, 0.8)), conduitMat);
    conduit.rotation.x = -Math.PI / 2;
    conduit.rotation.z = ang - Math.PI / 2;
    conduit.position.set(mid.x, 0.075, mid.z);
    scene.add(conduit);
  }

  const vortexMat = trackMat(createRiftVortexMaterial(initialPreset));
  const vortexMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(24, 24)), vortexMat);
  vortexMesh.rotation.x = -Math.PI / 2;
  vortexMesh.position.set(0, 16.5, -2);
  scene.add(vortexMesh);

  const beamMat = trackMat(createRiftBeamMaterial(initialPreset));
  const beam = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.2, 1.4, 34, 28, 1, true)), beamMat);
  beam.position.set(0, 26, -2);
  scene.add(beam);

  // Instanced Campus Trees
  const treeCoords: [number, number][] = [
    [-12, -16],
    [12, -16],
    [-16, 4],
    [16, 4],
    [-12, 22],
    [12, 22],
    [-34, -20],
    [-36, 4],
    [34, -20],
    [36, 4],
    [0, -39],
    [-26, -32],
    [26, -32],
    [-30, 28],
    [30, 28],
    [0, 32],
  ];
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8));
  trunkGeo.translate(0, 0.9, 0);
  const crownGeo = trackGeo(new THREE.DodecahedronGeometry(1.55, 1));
  crownGeo.translate(0, 2.75, 0);
  const trunks = new THREE.InstancedMesh(
    trunkGeo,
    trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4f3b, roughness: 0.9 })),
    treeCoords.length,
  );
  const crowns = new THREE.InstancedMesh(
    crownGeo,
    trackMat(new THREE.MeshStandardMaterial({ color: 0x4ca65c, roughness: 0.78 })),
    treeCoords.length,
  );
  trunks.castShadow = true;
  crowns.castShadow = true;
  const dummy = new THREE.Object3D();
  treeCoords.forEach(([tx, tz], i) => {
    const s = 0.85 + ((i * 29) % 30) / 100;
    dummy.position.set(tx, 0, tz);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    crowns.setMatrixAt(i, dummy.matrix);
  });
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  scene.add(trunks, crowns);

  const pCount = isSoftwareGl ? 200 : 420;
  const pGeo = trackGeo(new THREE.BufferGeometry());
  const pPos = new Float32Array(pCount * 3);
  const pScales = new Float32Array(pCount);
  const pPhases = new Float32Array(pCount);
  const pMix = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    const r = 3 + Math.random() * 38;
    const a = Math.random() * Math.PI * 2;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = Math.random() * 30;
    pPos[i * 3 + 2] = -2 + Math.sin(a) * r;
    pScales[i] = 0.55 + Math.random() * 1.25;
    pPhases[i] = Math.random() * Math.PI * 2;
    pMix[i] = Math.random();
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aScale', new THREE.BufferAttribute(pScales, 1));
  pGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhases, 1));
  pGeo.setAttribute('aMix', new THREE.BufferAttribute(pMix, 1));
  const particleMat = trackMat(createRiftParticleMaterial(initialPreset, textures.particleSprite));
  const particles = new THREE.Points(pGeo, particleMat);
  particles.frustumCulled = false;
  scene.add(particles);

  scene.add(arch.root);

  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const pointerNdc = new THREE.Vector2();
  const cTarget = new THREE.Color();
  const vTarget = new THREE.Vector3();
  const goalCamPos = new THREE.Vector3(0, 34, 58);
  const goalLookAt = new THREE.Vector3(0, 2.5, -2);
  let lastSelectedWing: string | null = null;
  let lastResetToken = stateRef.current.resetToken;
  let cameraGliding = false;

  controls.addEventListener('start', () => {
    cameraGliding = false;
  });

  return {
    scene,
    camera,
    onPointerMove: (ndcX, ndcY) => {
      pointerNdc.set(ndcX, ndcY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(arch.hitProxies, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    },
    onPointerClick: (ndcX, ndcY) => {
      pointerNdc.set(ndcX, ndcY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(arch.hitProxies, false);
      if (hits.length > 0) {
        onSelectWing(hits[0].object.userData.wingId as string);
      }
    },
    update: (elapsed, delta) => {
      const current = stateRef.current;
      const preset: DaylightPreset = DAYLIGHT_PRESETS[current.daylightMode];

      if (current.selectedWingId !== lastSelectedWing || current.resetToken !== lastResetToken) {
        lastSelectedWing = current.selectedWingId;
        lastResetToken = current.resetToken;
        if (current.selectedWingId) {
          const wing = CAMPUS_WINGS.find((w) => w.id === current.selectedWingId);
          if (wing) {
            goalCamPos.set(
              wing.position[0] + wing.cameraOffset[0],
              wing.position[1] + wing.cameraOffset[1],
              wing.position[2] + wing.cameraOffset[2],
            );
            goalLookAt.set(
              wing.position[0] + wing.lookAtOffset[0],
              wing.position[1] + wing.lookAtOffset[1],
              wing.position[2] + wing.lookAtOffset[2],
            );
            cameraGliding = true;
          }
        } else {
          goalCamPos.set(0, 34, 58);
          goalLookAt.set(0, 2.5, -2);
          cameraGliding = true;
        }
      }

      // Smoothly update Daylight Atmosphere & Vanta Rift Prism Intensity
      if (scene.fog instanceof THREE.FogExp2) scene.fog.color.lerp(cTarget.set(preset.fogColor), 0.08);
      if (scene.background instanceof THREE.Color) scene.background.lerp(cTarget.set(preset.fogColor), 0.08);
      sun.color.lerp(cTarget.set(preset.keyLightColor), 0.08);
      sun.intensity = THREE.MathUtils.damp(sun.intensity, preset.keyLightIntensity, 5, delta);
      sun.position.lerp(vTarget.set(...preset.sunPosition), 0.06);
      hemi.color.lerp(cTarget.set(preset.hemiSkyColor), 0.08);
      hemi.groundColor.lerp(cTarget.set(preset.hemiGroundColor), 0.08);

      skyMat.uniforms.uTime.value = elapsed;
      skyMat.uniforms.uRiftIntensity.value = current.prismIntensity;
      skyMat.uniforms.uSkyTop.value.lerp(cTarget.set(preset.skyTop), 0.08);
      skyMat.uniforms.uSkyHorizon.value.lerp(cTarget.set(preset.skyHorizon), 0.08);
      skyMat.uniforms.uRiftPrimary.value.lerp(cTarget.set(preset.riftPrimary), 0.08);
      skyMat.uniforms.uRiftSecondary.value.lerp(cTarget.set(preset.riftSecondary), 0.08);
      skyMat.uniforms.uRiftAccent.value.lerp(cTarget.set(preset.riftAccent), 0.08);
      skyMat.uniforms.uSunDir.value.copy(sun.position).normalize();

      vortexMat.uniforms.uTime.value = elapsed;
      vortexMat.uniforms.uRiftIntensity.value = current.prismIntensity;
      vortexMat.uniforms.uRiftPrimary.value.copy(skyMat.uniforms.uRiftPrimary.value);
      vortexMat.uniforms.uRiftSecondary.value.copy(skyMat.uniforms.uRiftSecondary.value);
      vortexMat.uniforms.uRiftAccent.value.copy(skyMat.uniforms.uRiftAccent.value);
      vortexMesh.rotation.z = elapsed * 0.18;

      beamMat.uniforms.uTime.value = elapsed;
      beamMat.uniforms.uRiftIntensity.value = current.prismIntensity;
      beamMat.uniforms.uRiftPrimary.value.copy(skyMat.uniforms.uRiftPrimary.value);
      beamMat.uniforms.uRiftSecondary.value.copy(skyMat.uniforms.uRiftSecondary.value);

      conduitMat.uniforms.uTime.value = elapsed;
      conduitMat.uniforms.uRiftIntensity.value = current.prismIntensity;
      conduitMat.uniforms.uRiftPrimary.value.copy(skyMat.uniforms.uRiftPrimary.value);
      conduitMat.uniforms.uRiftAccent.value.copy(skyMat.uniforms.uRiftAccent.value);

      particleMat.uniforms.uTime.value = elapsed;
      particleMat.uniforms.uPixelRatio.value = pixelRatio;
      particleMat.uniforms.uRiftIntensity.value = current.prismIntensity;
      particleMat.uniforms.uPrimary.value.copy(skyMat.uniforms.uRiftPrimary.value);
      particleMat.uniforms.uSecondary.value.copy(skyMat.uniforms.uRiftSecondary.value);
      particleMat.uniforms.uAccent.value.copy(skyMat.uniforms.uRiftAccent.value);

      for (const b of arch.buildings) {
        if (b.orbitalRings) {
          b.orbitalRings[0].rotation.z = elapsed * 0.28;
          b.orbitalRings[1].rotation.y = elapsed * -0.22;
        }
        if (b.domeGroup) {
          b.domeGroup.rotation.y = Math.sin(elapsed * 0.18) * 0.65;
        }
        const selected = current.selectedWingId === b.id;
        const ringMat = b.selectionRing.material as THREE.MeshBasicMaterial;
        ringMat.opacity = THREE.MathUtils.damp(ringMat.opacity, selected ? 0.92 : 0.18, 8, delta);
        const s = THREE.MathUtils.damp(b.selectionRing.scale.x, selected ? 1.08 : 1.0, 8, delta);
        b.selectionRing.scale.set(s, s, 1);
      }

      if (cameraGliding) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, goalCamPos.x, 4.2, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, goalCamPos.y, 4.2, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, goalCamPos.z, 4.2, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, goalLookAt.x, 4.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, goalLookAt.y, 4.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, goalLookAt.z, 4.5, delta);
        if (camera.position.distanceTo(goalCamPos) < 0.08 && controls.target.distanceTo(goalLookAt) < 0.08) {
          cameraGliding = false;
        }
      }

      controls.autoRotate = !isSoftwareGl && !current.selectedWingId && !cameraGliding;
      controls.autoRotateSpeed = 0.35;
      controls.update();
    },
    dispose: () => {
      controls.dispose();
      arch.dispose();
      textures.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

export function createFinalSunsetScene({
  width,
  height,
  renderer,
  pixelRatio,
  isSoftwareGl,
}: SceneFactoryContext): SceneInstance {
  const preset = DAYLIGHT_PRESETS.sunset;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(preset.fogColor);
  scene.fog = new THREE.FogExp2(preset.fogColor, 0.0055);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 380);
  camera.position.set(28, 18, 52);

  const hemi = new THREE.HemisphereLight(preset.hemiSkyColor, preset.hemiGroundColor, 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(preset.keyLightColor, 2.2);
  sun.position.set(...preset.sunPosition);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const d = 48;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
  }
  scene.add(sun);

  const textures = createCampusTextures(renderer.capabilities.getMaxAnisotropy());
  const arch = buildSixWingArchitecture(textures);
  scene.add(arch.root);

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

  const skyMat = trackMat(createDaylightVantaRiftSkyMaterial(preset));
  const sky = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(200, 40, 24)), skyMat);
  scene.add(sky);

  const lawn = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(240, 240)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.groundGrass, roughness: 0.88 })),
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  scene.add(lawn);

  // Colorful Flowers Around Golden-Hour Courtyard
  const flowerCount = 48;
  const flowerGeo = trackGeo(new THREE.DodecahedronGeometry(0.32, 0));
  const flowerInst = new THREE.InstancedMesh(
    flowerGeo,
    trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 })),
    flowerCount,
  );
  const fDummy = new THREE.Object3D();
  const fCol = new THREE.Color();
  const fPalette = [0xf472b6, 0xfbbf24, 0x38bdf8, 0xa855f7, 0xf97316];
  for (let i = 0; i < flowerCount; i++) {
    const angle = (i / flowerCount) * Math.PI * 2;
    const rad = 14.5 + (i % 3) * 1.4;
    fDummy.position.set(Math.cos(angle) * rad, 0.25, -2 + Math.sin(angle) * rad);
    fDummy.scale.setScalar(0.8 + (i % 3) * 0.22);
    fDummy.updateMatrix();
    flowerInst.setMatrixAt(i, fDummy.matrix);
    flowerInst.setColorAt(i, fCol.setHex(fPalette[i % fPalette.length]));
  }
  flowerInst.instanceMatrix.needsUpdate = true;
  if (flowerInst.instanceColor) flowerInst.instanceColor.needsUpdate = true;
  flowerInst.computeBoundingSphere();
  scene.add(flowerInst);

  const vortexMat = trackMat(createRiftVortexMaterial(preset));
  const vortexMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(24, 24)), vortexMat);
  vortexMesh.rotation.x = -Math.PI / 2;
  vortexMesh.position.set(0, 16.5, -2);
  scene.add(vortexMesh);

  const pCount = isSoftwareGl ? 180 : 380;
  const pGeo = trackGeo(new THREE.BufferGeometry());
  const pPos = new Float32Array(pCount * 3);
  const pScales = new Float32Array(pCount);
  const pPhases = new Float32Array(pCount);
  const pMix = new Float32Array(pCount);
  for (let i = 0; i < pCount; i++) {
    const r = 3 + Math.random() * 38;
    const a = Math.random() * Math.PI * 2;
    pPos[i * 3] = Math.cos(a) * r;
    pPos[i * 3 + 1] = Math.random() * 28;
    pPos[i * 3 + 2] = -2 + Math.sin(a) * r;
    pScales[i] = 0.6 + Math.random() * 1.3;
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

  return {
    scene,
    camera,
    update: (elapsed) => {
      skyMat.uniforms.uTime.value = elapsed;
      vortexMat.uniforms.uTime.value = elapsed;
      vortexMesh.rotation.z = elapsed * 0.2;
      particleMat.uniforms.uTime.value = elapsed;
      particleMat.uniforms.uPixelRatio.value = pixelRatio;

      for (const b of arch.buildings) {
        if (b.orbitalRings) {
          b.orbitalRings[0].rotation.z = elapsed * 0.28;
          b.orbitalRings[1].rotation.y = elapsed * -0.22;
        }
      }

      const angle = elapsed * 0.08 + 0.4;
      camera.position.set(Math.sin(angle) * 52, 20 + Math.sin(elapsed * 0.2) * 2.5, Math.cos(angle) * 52);
      camera.lookAt(0, 4.5, -2);
    },
    dispose: () => {
      arch.dispose();
      textures.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
