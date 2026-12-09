import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { SceneFactoryContext, SceneInstance } from '../components/SceneViewport';
import { DAYLIGHT_PRESETS } from '../data/schoolData';
import { createCampusTextures } from '../three/textures';
import {
  createCharacterBuilder,
  createDaylightVantaRiftSkyMaterial,
  type ArticulatedCharacter,
} from './sceneHelpers';

export function createPlaygroundScene({
  width,
  height,
  renderer,
  isSoftwareGl,
}: SceneFactoryContext): SceneInstance {
  const preset = DAYLIGHT_PRESETS.morning;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(preset.fogColor);
  scene.fog = new THREE.FogExp2(preset.fogColor, 0.009);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.4, 260);
  camera.position.set(11.5, 7.2, 13.5);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.4, 0);
  controls.enableDamping = !isSoftwareGl;
  controls.enableZoom = false; // Keep vertical scroll smooth
  controls.enablePan = false;
  controls.minPolarAngle = 0.25;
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
  sun.position.set(18, 28, 18);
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

  const textures = createCampusTextures(renderer.capabilities.getMaxAnisotropy());
  const chars = createCharacterBuilder(trackGeo, trackMat);

  // Daylight Sky
  const skyMat = trackMat(createDaylightVantaRiftSkyMaterial(preset));
  const sky = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(150, 36, 24)), skyMat);
  scene.add(sky);

  // Lush Green Meadow Ground
  const lawn = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(160, 160)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.groundGrass, roughness: 0.88 })),
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  scene.add(lawn);

  // Cushioned Sand Play Pad & Green Soccer Field
  const playPad = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(7.2, 7.5, 0.12, 36)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xebb471, roughness: 0.86 })),
  );
  playPad.position.set(-2.6, 0.06, 0);
  playPad.receiveShadow = true;
  scene.add(playPad);

  const soccerTurf = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(8.5, 0.1, 10.5)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3da35d, roughness: 0.85 })),
  );
  soccerTurf.position.set(5.2, 0.05, 0.2);
  soccerTurf.receiveShadow = true;
  scene.add(soccerTurf);

  const lineMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  const centerCircle = new THREE.Mesh(trackGeo(new THREE.RingGeometry(1.1, 1.24, 32)), lineMat);
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.set(5.2, 0.11, 0.2);
  scene.add(centerCircle);

  // Shared Equipment Materials
  const blueSteelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.5 }));
  const yellowSlideMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.26 }));
  const redCarouselMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.36 }));
  const woodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc28e5c, roughness: 0.65 }));
  const chromeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 }));

  // 1. Double Swing Set with 2 Animated Swinging Children
  const swingFrame = new THREE.Group();
  swingFrame.position.set(-4.6, 0.12, -2.4);
  const poleGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 3.5, 10));
  for (const xs of [-2.1, 2.1]) {
    for (const zt of [-0.68, 0.68]) {
      const pole = new THREE.Mesh(poleGeo, blueSteelMat);
      pole.position.set(xs, 1.65, zt);
      pole.rotation.x = zt > 0 ? 0.24 : -0.24;
      pole.castShadow = true;
      swingFrame.add(pole);
    }
  }
  const topBar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 4.6, 12)), blueSteelMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.y = 3.3;
  swingFrame.add(topBar);

  const swingPivots: THREE.Group[] = [];
  const chainGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 2.25, 6));
  const seatGeo = trackGeo(new THREE.BoxGeometry(0.65, 0.07, 0.36));
  [-0.95, 0.95].forEach((sx, idx) => {
    const sp = new THREE.Group();
    sp.position.set(sx, 3.3, 0);
    for (const cx of [-0.27, 0.27]) {
      const c = new THREE.Mesh(chainGeo, chromeMat);
      c.position.set(cx, -1.12, 0);
      sp.add(c);
    }
    const seat = new THREE.Mesh(seatGeo, yellowSlideMat);
    seat.position.set(0, -2.25, 0);
    sp.add(seat);

    const kid = chars.create(idx + 1, 0.88, true, false);
    kid.root.position.set(0, -2.4, 0);
    kid.leftArmPivot.rotation.x = -1.2;
    kid.rightArmPivot.rotation.x = -1.2;
    sp.add(kid.root);

    swingFrame.add(sp);
    swingPivots.push(sp);
  });
  scene.add(swingFrame);

  // 2. Colorful Playground Slide
  const slideGroup = new THREE.Group();
  slideGroup.position.set(-4.8, 0.12, 2.7);
  slideGroup.rotation.y = 0.55;
  const tower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.6, 2.3, 1.6)), woodMat);
  tower.position.set(0, 1.15, 0);
  tower.castShadow = true;
  const roof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.35, 1.05, 4)), redCarouselMat);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(0, 2.8, 0);
  const chute = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.14, 3.2)), yellowSlideMat);
  chute.position.set(0, 1.15, 2.05);
  chute.rotation.x = 0.62;
  chute.castShadow = true;
  slideGroup.add(tower, roof, chute);
  scene.add(slideGroup);

  // 3. Rotating Merry-Go-Round Carousel with 2 Children
  const carouselPivot = new THREE.Group();
  carouselPivot.position.set(-0.6, 0.12, 0.6);
  const cDeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(1.75, 1.75, 0.16, 24)), redCarouselMat);
  cDeck.position.y = 0.18;
  cDeck.castShadow = true;
  const cPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.1, 1.1, 12)), chromeMat);
  cPost.position.y = 0.65;
  const cRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(1.3, 0.045, 8, 28)), chromeMat);
  cRing.rotation.x = Math.PI / 2;
  cRing.position.y = 1.08;
  carouselPivot.add(cDeck, cPost, cRing);

  [0, Math.PI].forEach((ang, idx) => {
    const rider = chars.create(idx + 3, 0.86, false, false);
    rider.root.position.set(Math.cos(ang) * 1.18, 0.26, Math.sin(ang) * 1.18);
    rider.root.rotation.y = -ang + Math.PI / 2;
    carouselPivot.add(rider.root);
  });
  scene.add(carouselPivot);

  // 4. Soccer Goal, Bouncing Soccer Ball & 3 Running Children
  const goal = new THREE.Group();
  goal.position.set(5.2, 0.1, -4.5);
  const bar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 3.2, 8)), chromeMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = 1.55;
  goal.add(bar);
  for (const gx of [-1.6, 1.6]) {
    const p = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.55, 8)), chromeMat);
    p.position.set(gx, 0.78, 0);
    goal.add(p);
  }
  scene.add(goal);

  const soccerBall = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.25, 16, 14)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })),
  );
  soccerBall.castShadow = true;
  scene.add(soccerBall);

  const runners: { char: ArticulatedCharacter; phase: number; rx: number; rz: number }[] = [];
  for (let i = 0; i < 3; i++) {
    const kid = chars.create(i + 2, 0.9, false, false);
    scene.add(kid.root);
    runners.push({ char: kid, phase: (i * Math.PI * 2) / 3, rx: 2.2 + i * 0.35, rz: 3.1 - i * 0.25 });
  }

  // Surrounding Trees & Flower Clusters
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8));
  const crownGeo = trackGeo(new THREE.DodecahedronGeometry(1.55, 1));
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b4f3b, roughness: 0.9 }));
  const crownMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4ca65c, roughness: 0.78 }));
  const flowerColors = [0xf43f5e, 0xfbbf24, 0xa855f7];
  const flowerGeo = trackGeo(new THREE.SphereGeometry(0.22, 8, 8));

  for (const [tx, tz] of [
    [-11, -7],
    [-12, 4],
    [11, -7],
    [12, 5],
    [0, -10],
  ]) {
    const tr = new THREE.Mesh(trunkGeo, trunkMat);
    tr.position.set(tx, 0.9, tz);
    tr.castShadow = true;
    const cr = new THREE.Mesh(crownGeo, crownMat);
    cr.position.set(tx, 2.75, tz);
    cr.castShadow = true;
    scene.add(tr, cr);
  }

  for (let f = 0; f < 12; f++) {
    const fl = new THREE.Mesh(
      flowerGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: flowerColors[f % 3], roughness: 0.6 })),
    );
    const a = (f / 12) * Math.PI * 2;
    fl.position.set(-2.6 + Math.cos(a) * 7.8, 0.16, Math.sin(a) * 7.8);
    scene.add(fl);
  }

  return {
    scene,
    camera,
    update: (elapsed) => {
      skyMat.uniforms.uTime.value = elapsed;

      swingPivots.forEach((p, idx) => {
        p.rotation.x = Math.sin(elapsed * 2.4 + idx * Math.PI) * 0.58;
      });
      carouselPivot.rotation.y = elapsed * 1.15;

      const ba = elapsed * 1.65;
      soccerBall.position.set(
        5.2 + Math.cos(ba) * 1.9,
        0.28 + Math.abs(Math.sin(elapsed * 4.5)) * 0.68,
        0.2 + Math.sin(ba * 1.2) * 2.2,
      );

      runners.forEach((r) => {
        const t = elapsed * 1.35 + r.phase;
        const x = 5.2 + Math.cos(t) * r.rx;
        const z = 0.2 + Math.sin(t) * r.rz;
        const nx = 5.2 + Math.cos(t + 0.05) * r.rx;
        const nz = 0.2 + Math.sin(t + 0.05) * r.rz;

        r.char.root.position.set(x, 0.1 + Math.abs(Math.sin(elapsed * 9 + r.phase)) * 0.08, z);
        r.char.root.rotation.y = Math.atan2(nx - x, nz - z);

        const stride = Math.sin(elapsed * 9 + r.phase) * 0.75;
        r.char.leftLegPivot.rotation.x = stride;
        r.char.rightLegPivot.rotation.x = -stride;
        r.char.leftArmPivot.rotation.x = -stride * 0.85;
        r.char.rightArmPivot.rotation.x = stride * 0.85;
      });

      controls.update();
    },
    dispose: () => {
      controls.dispose();
      textures.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
