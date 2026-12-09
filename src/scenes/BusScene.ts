import * as THREE from 'three';
import type { SceneFactoryContext, SceneInstance } from '../components/SceneViewport';
import { DAYLIGHT_PRESETS } from '../data/schoolData';
import { createCampusTextures } from '../three/textures';
import { createCharacterBuilder, createDaylightVantaRiftSkyMaterial } from './sceneHelpers';

export function createBusScene({
  width,
  height,
  renderer,
  isSoftwareGl,
}: SceneFactoryContext): SceneInstance {
  const preset = DAYLIGHT_PRESETS.morning;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(preset.fogColor);
  scene.fog = new THREE.FogExp2(preset.fogColor, 0.008);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 320);
  camera.position.set(11, 6.2, 16.5);
  camera.lookAt(-0.5, 2.1, 0);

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

  // Bright Sunlit Morning Rig
  const hemi = new THREE.HemisphereLight(preset.hemiSkyColor, preset.hemiGroundColor, 1.25);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(preset.keyLightColor, 2.35);
  sun.position.set(20, 32, 22);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const d = 24;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
  }
  scene.add(sun);

  const textures = createCampusTextures(renderer.capabilities.getMaxAnisotropy());
  const chars = createCharacterBuilder(trackGeo, trackMat);

  // Daylight Vanta Rift Sky
  const skyMat = trackMat(createDaylightVantaRiftSkyMaterial(preset));
  const sky = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(180, 40, 24)), skyMat);
  scene.add(sky);

  // Sunlit Green Campus Meadow Ground
  const lawn = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(180, 180)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.groundGrass, roughness: 0.88 })),
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.receiveShadow = true;
  scene.add(lawn);

  // Boulevard Asphalt Road & Sidewalk Plaza
  const asphaltMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.86 }));
  const road = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(90, 0.06, 5.2)), asphaltMat);
  road.position.set(0, 0.03, 1.5);
  road.receiveShadow = true;
  scene.add(road);

  const sidewalk = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(90, 0.14, 6.2)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.courtyardPaver, roughness: 0.78 })),
  );
  sidewalk.position.set(0, 0.07, -4.2);
  sidewalk.receiveShadow = true;
  scene.add(sidewalk);

  // Road Center Dashes & White Zebra Crosswalk
  const dashMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xfef08a }));
  const dashGeo = trackGeo(new THREE.PlaneGeometry(2.0, 0.15));
  for (let x = -38; x <= 38; x += 4.2) {
    const d = new THREE.Mesh(dashGeo, dashMat);
    d.rotation.x = -Math.PI / 2;
    d.position.set(x, 0.065, 1.5);
    scene.add(d);
  }

  const stripeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xf8fafc }));
  const stripeGeo = trackGeo(new THREE.PlaneGeometry(0.45, 4.4));
  for (let i = -3; i <= 3; i++) {
    const s = new THREE.Mesh(stripeGeo, stripeMat);
    s.rotation.x = -Math.PI / 2;
    s.position.set(4.5 + i * 0.82, 0.066, 1.5);
    scene.add(s);
  }

  // School Entrance Gateway & Bright Colorful Academic Hall Facade
  const creamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.65 }));
  const terracottaMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.56 }));
  const glassMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.facadeWarm, roughness: 0.16, metalness: 0.5 }));
  const skyAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.38 }));
  const pinkAccentMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.42 }));
  const sunnyYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.35 }));

  const schoolBackdrop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(26, 8.5, 9)), glassMat);
  schoolBackdrop.position.set(0, 4.25, -14);
  schoolBackdrop.castShadow = true;
  const schoolRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(27.5, 0.75, 10.2)), terracottaMat);
  schoolRoof.position.set(0, 8.85, -14);
  const entranceArchTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.2, 0.7, 2.2)), sunnyYellowMat);
  entranceArchTop.position.set(0, 4.7, -8.8);
  const archPillarL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.35, 4.4, 12)), skyAccentMat);
  archPillarL.position.set(-3.4, 2.2, -8.8);
  const archPillarR = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.35, 4.4, 12)), pinkAccentMat);
  archPillarR.position.set(3.4, 2.2, -8.8);
  scene.add(schoolBackdrop, schoolRoof, entranceArchTop, archPillarL, archPillarR);

  // Sheltered Bus Drop-Off Canopy & Bench
  const shelterGroup = new THREE.Group();
  shelterGroup.position.set(4.5, 0.14, -3.4);
  const bench = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.4, 0.42, 0.75)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 })),
  );
  bench.position.y = 0.21;
  bench.castShadow = true;
  const canopy = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.8, 0.18, 1.9)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.28, metalness: 0.35 })),
  );
  canopy.position.y = 2.55;
  canopy.castShadow = true;
  const postGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 2.5, 10));
  const chromeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 }));
  for (const px of [-1.9, 1.9]) {
    const p = new THREE.Mesh(postGeo, chromeMat);
    p.position.set(px, 1.25, -0.55);
    shelterGroup.add(p);
  }
  shelterGroup.add(bench, canopy);
  scene.add(shelterGroup);

  // Campus Trees & Colorful Flower Beds Along Boulevard
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8));
  const crownGeo = trackGeo(new THREE.DodecahedronGeometry(1.55, 1));
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c5338, roughness: 0.9 }));
  const crownMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x34b85e, roughness: 0.76 }));
  for (const tx of [-16, -9, 11, 18, 25]) {
    const tr = new THREE.Mesh(trunkGeo, trunkMat);
    tr.position.set(tx, 0.9, -8.2);
    tr.castShadow = true;
    const cr = new THREE.Mesh(crownGeo, crownMat);
    cr.position.set(tx, 2.75, -8.2);
    cr.castShadow = true;
    scene.add(tr, cr);
  }

  const flowerGeo = trackGeo(new THREE.DodecahedronGeometry(0.24, 0));
  const flowerColors = [0xec4899, 0xfbbf24, 0x8b5cf6, 0x38bdf8, 0xf97316];
  for (let i = 0; i < 18; i++) {
    const fl = new THREE.Mesh(
      flowerGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.55 })),
    );
    fl.position.set(-14 + i * 1.65, 0.28, -6.9 + (i % 2) * 0.45);
    scene.add(fl);
  }

  // Waiting / Greeting Students at Drop-off Shelter
  const waitingKids = [
    chars.create(1, 0.95, false, true),
    chars.create(2, 0.92, false, true),
    chars.create(4, 0.96, false, true),
  ];
  waitingKids[0].root.position.set(2.4, 0.14, -2.8);
  waitingKids[1].root.position.set(4.5, 0.14, -2.5);
  waitingKids[2].root.position.set(6.4, 0.14, -2.9);
  waitingKids.forEach((k) => {
    k.root.rotation.y = 0.15;
    scene.add(k.root);
  });

  // Detailed Yellow School Bus
  const busGroup = new THREE.Group();
  busGroup.position.set(-24, 0, 0.6);

  const busYellowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: 0.28, metalness: 0.16 }));
  const busBlackMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.65 }));
  const busGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.1,
      metalness: 0.55,
      transparent: true,
      opacity: 0.68,
    }),
  );
  const headlightMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: new THREE.Color(0xfef08a), emissiveIntensity: 1.4 }),
  );
  const redSignMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));

  const chassis = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.2, 0.36, 2.5)), busBlackMat);
  chassis.position.set(0, 0.56, 0);
  chassis.castShadow = true;
  const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.6, 1.95, 2.48)), busYellowMat);
  body.position.set(-0.6, 1.72, 0);
  body.castShadow = true;
  const hood = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 1.12, 2.2)), busYellowMat);
  hood.position.set(3.45, 1.3, 0);
  hood.castShadow = true;
  const grille = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.72, 1.3)), chromeMat);
  grille.position.set(4.24, 1.25, 0);
  const windshield = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.82, 2.15)), busGlassMat);
  windshield.position.set(2.76, 2.14, 0);
  windshield.rotation.z = 0.18;
  const sideWin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.0, 0.72, 2.54)), busGlassMat);
  sideWin.position.set(-0.65, 2.12, 0);
  const rubRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.64, 0.12, 2.54)), busBlackMat);
  rubRail.position.set(-0.6, 1.35, 0);
  const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2, 0.16, 2.2)), creamMat);
  roof.position.set(-0.6, 2.75, 0);
  busGroup.add(chassis, body, hood, grille, windshield, sideWin, rubRail, roof);

  const hlGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 14));
  hlGeo.rotateZ(Math.PI / 2);
  for (const zs of [-0.82, 0.82]) {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(4.24, 1.18, zs);
    busGroup.add(hl);
  }

  // Visible Student Silhouettes Seated Inside Bus Windows
  const headGeo = trackGeo(new THREE.SphereGeometry(0.17, 10, 10));
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6b88a, roughness: 0.65 }));
  const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }));
  for (let r = 0; r < 5; r++) {
    for (const sz of [-0.66, 0.66]) {
      const h = new THREE.Mesh(headGeo, skinMat);
      h.position.set(-2.9 + r * 1.15, 2.08, sz);
      const hr = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.175, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)),
        hairMat,
      );
      hr.position.set(-2.9 + r * 1.15, 2.11, sz);
      busGroup.add(h, hr);
    }
  }

  // Animated Swing-Out Stop Sign Arm
  const stopArmPivot = new THREE.Group();
  stopArmPivot.position.set(2.2, 1.65, 1.28);
  const stopSign = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.28, 0.05, 8)), redSignMat);
  stopSign.rotation.x = Math.PI / 2;
  stopSign.position.set(0, 0, 0.28);
  stopArmPivot.add(stopSign);
  busGroup.add(stopArmPivot);

  // 4 Rotating Bus Wheels
  const tireGeo = trackGeo(new THREE.CylinderGeometry(0.48, 0.48, 0.36, 18));
  tireGeo.rotateX(Math.PI / 2);
  const hubGeo = trackGeo(new THREE.CylinderGeometry(0.25, 0.25, 0.38, 12));
  hubGeo.rotateX(Math.PI / 2);
  const wheels: THREE.Group[] = [];
  for (const [wx, wz] of [
    [2.5, -1.1],
    [2.5, 1.1],
    [-2.4, -1.1],
    [-2.4, 1.1],
  ]) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.48, wz);
    const t = new THREE.Mesh(tireGeo, busBlackMat);
    t.castShadow = true;
    const h = new THREE.Mesh(hubGeo, chromeMat);
    wg.add(t, h);
    busGroup.add(wg);
    wheels.push(wg);
  }
  scene.add(busGroup);

  return {
    scene,
    camera,
    update: (elapsed, delta) => {
      skyMat.uniforms.uTime.value = elapsed;

      // Smooth 14s arrival sequence:
      // 0..0.42: enters from left (-26) & decelerates smoothly to crosswalk (-1.5)
      // 0.42..0.72: stopped at crosswalk, STOP sign extends, students wave
      // 0.72..1.0: accelerates smoothly out to right (+26)
      const cycle = (elapsed * 0.07) % 1;
      let busX = -1.5;
      let speed = 0;

      if (cycle < 0.42) {
        const t = cycle / 0.42;
        const easeOut = 1 - Math.pow(1 - t, 3);
        busX = THREE.MathUtils.lerp(-26, -1.5, easeOut);
        speed = (1 - t) * 18;
      } else if (cycle <= 0.72) {
        busX = -1.5;
        speed = 0;
      } else {
        const t = (cycle - 0.72) / 0.28;
        const easeIn = t * t * t;
        busX = THREE.MathUtils.lerp(-1.5, 28, easeIn);
        speed = t * 20;
      }

      const isStopped = cycle >= 0.42 && cycle <= 0.72;
      busGroup.position.x = busX;
      busGroup.position.y = speed > 0.2 ? Math.abs(Math.sin(elapsed * 14)) * 0.025 : 0;

      for (const w of wheels) {
        w.rotation.z -= speed * delta * 0.85;
      }

      const targetStopAngle = isStopped ? Math.PI * 0.48 : 0;
      stopArmPivot.rotation.y = THREE.MathUtils.damp(stopArmPivot.rotation.y, targetStopAngle, 8, delta);

      waitingKids.forEach((kid, idx) => {
        kid.headPivot.rotation.y = Math.sin(elapsed * 1.4 + idx) * 0.25;
        kid.rightArmPivot.rotation.z = isStopped ? -2.1 + Math.sin(elapsed * 6.5 + idx) * 0.35 : 0.08;
      });
    },
    dispose: () => {
      textures.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
