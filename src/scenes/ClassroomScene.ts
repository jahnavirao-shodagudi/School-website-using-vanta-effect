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

export function createClassroomScene({
  width,
  height,
  renderer,
  isSoftwareGl,
}: SceneFactoryContext): SceneInstance {
  const preset = DAYLIGHT_PRESETS.morning;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(preset.fogColor);
  scene.fog = new THREE.FogExp2(preset.fogColor, 0.008);

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.3, 250);
  camera.position.set(5.4, 4.4, 7.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.5, -0.8);
  controls.enableDamping = !isSoftwareGl;
  controls.enableZoom = false; // Preserve smooth vertical webpage scrolling
  controls.enablePan = false;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI * 0.48;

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

  const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x94a3b8, 1.3);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfffbeb, 2.25);
  sun.position.set(10, 18, 10);
  if (!isSoftwareGl) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const d = 12;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0004;
  }
  scene.add(sun);

  const textures = createCampusTextures(renderer.capabilities.getMaxAnisotropy());
  const chars = createCharacterBuilder(trackGeo, trackMat);

  // Daylight Sky outside classroom windows
  const skyMat = trackMat(createDaylightVantaRiftSkyMaterial(preset));
  const sky = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(140, 36, 24)), skyMat);
  scene.add(sky);

  // Warm Wood Classroom Floor & Cheerful Sunny Pastel Walls
  const woodFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(10.5, 0.32, 9.2)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xe2c08d, roughness: 0.5 })),
  );
  woodFloor.position.y = 0.16;
  woodFloor.receiveShadow = true;
  scene.add(woodFloor);

  const sunnyWallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfff3c4, roughness: 0.76 }));
  const skyWainscotMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.68 }));
  const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 4.1, 0.26)), sunnyWallMat);
  backWall.position.set(0, 2.35, -4.45);
  backWall.receiveShadow = true;
  const backWainscot = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.48, 1.05, 0.29)), skyWainscotMat);
  backWainscot.position.set(0, 0.85, -4.43);
  scene.add(backWall, backWainscot);

  const leftWallLower = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.26, 1.2, 9.0)), skyWainscotMat);
  leftWallLower.position.set(-5.12, 0.9, 0);
  const leftWallGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 2.6, 8.6)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        roughness: 0.12,
        metalness: 0.4,
        transparent: true,
        opacity: 0.48,
      }),
    ),
  );
  leftWallGlass.position.set(-5.12, 2.8, 0);
  scene.add(leftWallLower, leftWallGlass);

  // Open Skylight Roof Frame with Colorful Pennant Bunting
  const chromeMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.8 }));
  const colGeo = trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 4.2, 12));
  for (const [cx, cz] of [
    [-5.0, -4.3],
    [5.0, -4.3],
    [-5.0, 4.3],
    [5.0, 4.3],
  ]) {
    const col = new THREE.Mesh(colGeo, chromeMat);
    col.position.set(cx, 2.4, cz);
    scene.add(col);
  }
  const roofFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.8, 0.22, 9.5)), sunnyWallMat);
  roofFrame.position.y = 4.45;
  scene.add(roofFrame);

  const pennantColors = [0xec4899, 0x38bdf8, 0xfbbf24, 0x22c55e, 0x8b5cf6];
  const pennantGeo = trackGeo(new THREE.ConeGeometry(0.22, 0.42, 3));
  for (let i = 0; i < 11; i++) {
    const p = new THREE.Mesh(
      pennantGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: pennantColors[i % pennantColors.length], roughness: 0.5 })),
    );
    p.rotation.x = Math.PI;
    p.position.set(-4.0 + i * 0.8, 4.15, -4.22);
    scene.add(p);
  }

  // Smart Chalkboard with Geometry + Solar System Diagram
  const deskWoodMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xc48a54, roughness: 0.54 }));
  const boardFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 2.2, 0.14)), deskWoodMat);
  boardFrame.position.set(0, 2.45, -4.26);
  const boardFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(4.45, 1.9)),
    trackMat(new THREE.MeshStandardMaterial({ map: textures.chalkboard, roughness: 0.42 })),
  );
  boardFace.position.set(0, 2.45, -4.18);
  scene.add(boardFrame, boardFace);

  // Colorful Educational Wall Posters Flanking Chalkboard
  const posterSpecs: [number, number, number][] = [
    [-3.6, 2.8, 0xf472b6],
    [3.6, 2.8, 0x38bdf8],
    [3.6, 1.65, 0x4ade80],
  ];
  for (const [px, py, pCol] of posterSpecs) {
    const poster = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.1, 0.85, 0.06)),
      trackMat(new THREE.MeshStandardMaterial({ color: pCol, roughness: 0.55 })),
    );
    poster.position.set(px, py, -4.26);
    scene.add(poster);
  }

  // Classroom Bookshelf + Colorful Books on Left-Back Corner
  const shelf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.6, 1.9, 0.45)), deskWoodMat);
  shelf.position.set(-3.8, 1.25, -3.9);
  shelf.castShadow = true;
  scene.add(shelf);
  const bookColors = [0xe11d48, 0x0284c7, 0x16a34a, 0xf59e0b, 0x7c3aed];
  const bookGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.34, 0.26));
  for (let i = 0; i < 6; i++) {
    const book = new THREE.Mesh(
      bookGeo,
      trackMat(new THREE.MeshStandardMaterial({ color: bookColors[i % bookColors.length], roughness: 0.65 })),
    );
    book.position.set(-4.25 + i * 0.17, 2.35, -3.9);
    scene.add(book);
  }

  // Teacher Lectern & Desk Globe
  const lectern = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.2, 0.98, 0.68)), deskWoodMat);
  lectern.position.set(2.4, 0.81, -2.85);
  lectern.castShadow = true;
  const globeStand = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.18, 0.22, 12)), chromeMat);
  globeStand.position.set(2.4, 1.4, -2.85);
  const globe = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.24, 16, 14)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 })),
  );
  globe.position.set(2.4, 1.72, -2.85);
  scene.add(lectern, globeStand, globe);

  // Animated Teacher Explaining at the Board
  const teacher = chars.create(0, 1.18, false, false);
  teacher.root.position.set(-1.35, 0.32, -2.85);
  teacher.root.rotation.y = 0.28;
  const pointer = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.015, 0.012, 0.9, 6)), deskWoodMat);
  pointer.rotation.z = Math.PI / 2.2;
  pointer.position.set(0.3, -0.35, 0.24);
  teacher.rightArmPivot.add(pointer);
  scene.add(teacher.root);

  // 6 Student Desks, Colorful Chairs, Books & Attentive Seated Students
  const seatedStudents: ArticulatedCharacter[] = [];
  const deskTopGeo = trackGeo(new THREE.BoxGeometry(1.32, 0.08, 0.76));
  const deskLegGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6));
  const chairSeatGeo = trackGeo(new THREE.BoxGeometry(0.58, 0.06, 0.54));
  const chairBackGeo = trackGeo(new THREE.BoxGeometry(0.58, 0.54, 0.06));
  const nbGeo = trackGeo(new THREE.BoxGeometry(0.45, 0.03, 0.32));
  const nbMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }));
  const chairMats = [
    trackMat(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.48 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.48 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.48 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.48 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.48 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.48 })),
  ];

  let sIdx = 1;
  for (const rz of [-0.45, 1.95]) {
    for (const cx of [-2.7, 0, 2.7]) {
      const dg = new THREE.Group();
      dg.position.set(cx, 0.32, rz);

      const top = new THREE.Mesh(deskTopGeo, deskWoodMat);
      top.position.y = 0.72;
      top.castShadow = true;
      dg.add(top);

      for (const lx of [-0.55, 0.55]) {
        for (const lz of [-0.28, 0.28]) {
          const leg = new THREE.Mesh(deskLegGeo, chromeMat);
          leg.position.set(lx, 0.36, lz);
          dg.add(leg);
        }
      }

      const nb = new THREE.Mesh(nbGeo, nbMat);
      nb.position.set(0, 0.78, 0.05);
      dg.add(nb);

      const cMat = chairMats[sIdx % chairMats.length];
      const seat = new THREE.Mesh(chairSeatGeo, cMat);
      seat.position.set(0, 0.42, 0.65);
      const back = new THREE.Mesh(chairBackGeo, cMat);
      back.position.set(0, 0.71, 0.91);
      dg.add(seat, back);

      const st = chars.create(sIdx, 0.94, true, false);
      st.root.position.set(0, 0.14, 0.62);
      st.root.rotation.y = Math.PI;
      st.leftArmPivot.rotation.x = -0.85;
      st.rightArmPivot.rotation.x = -0.85;
      dg.add(st.root);

      seatedStudents.push(st);
      scene.add(dg);
      sIdx++;
    }
  }

  return {
    scene,
    camera,
    update: (elapsed) => {
      skyMat.uniforms.uTime.value = elapsed;
      globe.rotation.y = elapsed * 0.4;

      teacher.rightArmPivot.rotation.x = -0.95 + Math.sin(elapsed * 2.1) * 0.26;
      teacher.rightArmPivot.rotation.z = -0.22 + Math.cos(elapsed * 1.5) * 0.15;
      teacher.headPivot.rotation.y = Math.sin(elapsed * 0.85) * 0.35;

      seatedStudents.forEach((st, idx) => {
        st.headPivot.rotation.x = Math.sin(elapsed * 1.8 + idx * 0.9) * 0.09;
        st.headPivot.rotation.y = Math.sin(elapsed * 0.7 + idx * 1.2) * 0.11;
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
