import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { SceneFactoryContext, SceneInstance } from '../components/SceneViewport';
import { DAYLIGHT_PRESETS } from '../data/schoolData';
import { createCampusTextures } from '../three/textures';
import {
  createCharacterBuilder,
  createDaylightVantaRiftSkyMaterial,
  createPaintingCanvasTexture,
} from './sceneHelpers';

export function createStudentLifeScene({
  width,
  height,
  renderer,
  isSoftwareGl,
}: SceneFactoryContext): SceneInstance {
  const preset = DAYLIGHT_PRESETS.afternoon;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(preset.fogColor);
  scene.fog = new THREE.FogExp2(preset.fogColor, 0.0085);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.4, 240);
  camera.position.set(12.5, 8.2, 13.5);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.4, 0);
  controls.enableDamping = !isSoftwareGl;
  controls.enableZoom = false; // Preserve smooth page scrolling
  controls.enablePan = false;
  controls.minPolarAngle = 0.3;
  controls.maxPolarAngle = Math.PI * 0.46;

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

  const hemi = new THREE.HemisphereLight(preset.hemiSkyColor, preset.hemiGroundColor, 1.25);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(preset.keyLightColor, 2.35);
  sun.position.set(16, 28, 16);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const d = 18;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
  }
  scene.add(sun);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createCampusTextures(maxAniso);
  const paintTexA = createPaintingCanvasTexture(0, maxAniso);
  const paintTexB = createPaintingCanvasTexture(1, maxAniso);
  const chars = createCharacterBuilder(trackGeo, trackMat);

  // Daylight Sky
  const skyMat = trackMat(createDaylightVantaRiftSkyMaterial(preset));
  const sky = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(150, 36, 24)), skyMat);
  scene.add(sky);

  // Sunlit Grass Lawn & Central Sandstone Student Life Courtyard
  const lawn = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(160, 160)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.groundGrass, roughness: 0.88 })),
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  scene.add(lawn);

  const courtyard = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(10.5, 10.8, 0.14, 48)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.courtyardPaver, roughness: 0.78 })),
  );
  courtyard.position.y = 0.07;
  courtyard.receiveShadow = true;
  scene.add(courtyard);

  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb98350, roughness: 0.58 }));
  const chromeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 }));

  // Central Courtyard Shade Tree & Circular Bench + Colorful Flower Ring
  const centerBench = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.1, 2.1, 0.45, 24)), woodMat);
  centerBench.position.y = 0.36;
  centerBench.castShadow = true;
  const centerTrunk = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.28, 0.4, 2.5, 10)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x7c5338, roughness: 0.9 })),
  );
  centerTrunk.position.y = 1.4;
  centerTrunk.castShadow = true;
  const centerCrown = new THREE.Mesh(
    trackGeo(new THREE.DodecahedronGeometry(2.3, 1)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x38b35a, roughness: 0.76 })),
  );
  centerCrown.position.y = 3.85;
  centerCrown.castShadow = true;
  scene.add(centerBench, centerTrunk, centerCrown);

  const fGeo = trackGeo(new THREE.DodecahedronGeometry(0.24, 0));
  const fColors = [0xec4899, 0xfbbf24, 0x38bdf8, 0x8b5cf6];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const fl = new THREE.Mesh(
      fGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: fColors[i % fColors.length], roughness: 0.55 })),
    );
    fl.position.set(Math.cos(a) * 10.9, 0.22, Math.sin(a) * 10.9);
    scene.add(fl);
  }

  // STATION 1 (North-West): Outdoor Reading & Study Table with Sunny Umbrella
  const readGroup = new THREE.Group();
  readGroup.position.set(-4.6, 0.14, -4.2);
  const umbrellaPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 2.7, 8)), chromeMat);
  umbrellaPole.position.set(0, 1.35, 0);
  const umbrellaCanopy = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(1.75, 0.65, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })),
  );
  umbrellaCanopy.position.set(0, 2.65, 0);
  umbrellaCanopy.castShadow = true;
  readGroup.add(umbrellaPole, umbrellaCanopy);
  const readTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.1, 1.3)), woodMat);
  readTable.position.y = 0.78;
  readTable.castShadow = true;
  const readLegGeo = trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.78, 8));
  for (const lx of [-1.0, 1.0]) {
    for (const lz of [-0.45, 0.45]) {
      const l = new THREE.Mesh(readLegGeo, chromeMat);
      l.position.set(lx, 0.39, lz);
      readGroup.add(l);
    }
  }
  const bookMatA = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.7 }));
  const bookMatB = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }));
  for (const bx of [-0.55, 0.55]) {
    const bk = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.06, 0.32)), bookMatB);
    bk.position.set(bx, 0.86, 0);
    readGroup.add(bk);
  }
  const bookStack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.22, 0.28)), bookMatA);
  bookStack.position.set(0, 0.94, -0.2);
  readGroup.add(readTable, bookStack);

  const reader1 = chars.create(0, 0.95, true, false);
  reader1.root.position.set(-0.6, 0.08, 0.85);
  reader1.root.rotation.y = Math.PI;
  reader1.leftArmPivot.rotation.x = -0.9;
  reader1.rightArmPivot.rotation.x = -0.9;
  const reader2 = chars.create(3, 0.95, true, false);
  reader2.root.position.set(0.6, 0.08, -0.85);
  reader2.leftArmPivot.rotation.x = -0.9;
  reader2.rightArmPivot.rotation.x = -0.9;
  readGroup.add(reader1.root, reader2.root);
  scene.add(readGroup);

  // STATION 2 (North-East): Science Experiment Table
  const sciGroup = new THREE.Group();
  sciGroup.position.set(4.6, 0.14, -4.2);
  const sciTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.12, 1.3)), chromeMat);
  sciTable.position.y = 0.86;
  sciTable.castShadow = true;
  sciGroup.add(sciTable);
  for (const lx of [-1.0, 1.0]) {
    const l = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.86, 1.0)), chromeMat);
    l.position.set(lx, 0.43, 0);
    sciGroup.add(l);
  }
  const flaskColors = [0x38bdf8, 0x2dd4bf, 0xfbbf24];
  for (let i = 0; i < 3; i++) {
    const flask = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.14, 0.34, 12)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: flaskColors[i],
          emissive: new THREE.Color(flaskColors[i]),
          emissiveIntensity: 0.45,
          roughness: 0.15,
        }),
      ),
    );
    flask.position.set(-0.55 + i * 0.52, 1.08, 0);
    sciGroup.add(flask);
  }
  const sciKid1 = chars.create(1, 0.96, false, false);
  sciKid1.root.position.set(-0.55, 0, 0.95);
  sciKid1.root.rotation.y = Math.PI;
  const sciKid2 = chars.create(4, 0.96, false, false);
  sciKid2.root.position.set(0.6, 0, 0.95);
  sciKid2.root.rotation.y = Math.PI;
  sciGroup.add(sciKid1.root, sciKid2.root);
  scene.add(sciGroup);

  // STATION 3 (South-West): Art & Painting Easels
  const artGroup = new THREE.Group();
  artGroup.position.set(-4.8, 0.14, 4.2);
  const artists: ReturnType<typeof chars.create>[] = [];
  [
    { x: -1.1, tex: paintTexA, v: 2 },
    { x: 1.1, tex: paintTexB, v: 5 },
  ].forEach(({ x, tex, v }) => {
    const easel = new THREE.Group();
    easel.position.set(x, 0, -0.5);
    const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 1.75, 0.08)), woodMat);
    frame.position.y = 0.88;
    const canvasBoard = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.95, 0.72, 0.06)),
      trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })),
    );
    canvasBoard.position.set(0, 1.25, 0.06);
    canvasBoard.rotation.x = -0.15;
    easel.add(frame, canvasBoard);
    artGroup.add(easel);

    const artist = chars.create(v, 0.95, false, false);
    artist.root.position.set(x, 0, 0.55);
    artist.root.rotation.y = Math.PI;
    artGroup.add(artist.root);
    artists.push(artist);
  });
  scene.add(artGroup);

  // STATION 4 (South-East): Basketball Hoop & Active Sports Friends
  const sportGroup = new THREE.Group();
  sportGroup.position.set(4.8, 0.14, 4.2);
  const hoopPole = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 10)), chromeMat);
  hoopPole.position.set(1.5, 1.6, -1.2);
  const backboard = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.4, 0.95, 0.08)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 })),
  );
  backboard.position.set(1.5, 2.85, -0.95);
  const rim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.24, 0.03, 8, 20)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.4 })),
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.set(1.5, 2.55, -0.65);
  sportGroup.add(hoopPole, backboard, rim);

  const basketball = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.2, 14, 12)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.55 })),
  );
  basketball.castShadow = true;
  sportGroup.add(basketball);

  const player1 = chars.create(0, 0.96, false, false);
  player1.root.position.set(-0.7, 0, 0.3);
  player1.root.rotation.y = 0.9;
  const player2 = chars.create(3, 0.96, false, false);
  player2.root.position.set(0.6, 0, 0.9);
  player2.root.rotation.y = -2.1;
  sportGroup.add(player1.root, player2.root);
  scene.add(sportGroup);

  return {
    scene,
    camera,
    update: (elapsed) => {
      skyMat.uniforms.uTime.value = elapsed;

      // Reading students gentle nod
      reader1.headPivot.rotation.x = 0.25 + Math.sin(elapsed * 1.4) * 0.07;
      reader2.headPivot.rotation.y = Math.sin(elapsed * 1.1) * 0.22;

      // Science experiment arm motion
      sciKid1.rightArmPivot.rotation.x = -0.85 + Math.sin(elapsed * 2.2) * 0.18;
      sciKid2.headPivot.rotation.y = -0.25 + Math.sin(elapsed * 1.5) * 0.15;

      // Art painting brush stroke
      artists.forEach((a, i) => {
        a.rightArmPivot.rotation.x = -1.05 + Math.sin(elapsed * 3.0 + i) * 0.22;
        a.rightArmPivot.rotation.z = Math.cos(elapsed * 2.4 + i) * 0.15;
      });

      // Basketball bounce & sports players
      const bounce = Math.abs(Math.sin(elapsed * 3.8));
      basketball.position.set(-0.15, 0.22 + bounce * 1.15, 0.5);
      player1.rightArmPivot.rotation.x = -0.6 - bounce * 0.5;
      player2.leftArmPivot.rotation.z = 0.25 + Math.sin(elapsed * 3.8) * 0.2;

      // Gentle ambient camera orbit
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.45;
      controls.update();
    },
    dispose: () => {
      controls.dispose();
      textures.dispose();
      paintTexA.dispose();
      paintTexB.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
