import * as THREE from 'three';
import { CAMPUS_BUILDINGS, type CampusBuilding } from '../data/campusData';
import type { CampusTextures } from './textures';

export interface BuildingEntry {
  data: CampusBuilding;
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  selectionRing: THREE.Mesh;
  orbitalRings?: THREE.Mesh[];
  domeGroup?: THREE.Group;
}

export interface CampusArchitecture {
  root: THREE.Group;
  buildings: BuildingEntry[];
  hitProxies: THREE.Mesh[];
  dispose: () => void;
}

export function buildCampusArchitecture(textures: CampusTextures): CampusArchitecture {
  const root = new THREE.Group();
  root.name = 'CampusArchitecture';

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

  // Shared calibrated PBR material palette (varied roughness & metalness)
  const stonePlinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x222938,
      roughness: 0.85,
      metalness: 0.08,
    }),
  );
  const darkSlateMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x151a26,
      roughness: 0.72,
      metalness: 0.18,
    }),
  );
  const limestoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b5568,
      roughness: 0.78,
      metalness: 0.06,
    }),
  );
  const brushedMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8d9bb0,
      roughness: 0.24,
      metalness: 0.88,
    }),
  );
  const warmBronzeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb68952,
      roughness: 0.28,
      metalness: 0.85,
    }),
  );
  const warmGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.facadeWarm,
      emissiveMap: textures.facadeWarm,
      emissive: new THREE.Color(0xffcf87),
      emissiveIntensity: 0.65,
      roughness: 0.16,
      metalness: 0.65,
    }),
  );
  const coolGlassMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.facadeCool,
      emissiveMap: textures.facadeCool,
      emissive: new THREE.Color(0x56ccf2),
      emissiveIntensity: 0.6,
      roughness: 0.14,
      metalness: 0.72,
    }),
  );
  const skylightGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 1.45,
      roughness: 0.2,
      metalness: 0.1,
    }),
  );
  const amberGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: new THREE.Color(0xf59e0b),
      emissiveIntensity: 1.35,
      roughness: 0.25,
      metalness: 0.1,
    }),
  );
  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.68,
    }),
  );

  const buildings: BuildingEntry[] = [];
  const hitProxies: THREE.Mesh[] = [];

  for (const data of CAMPUS_BUILDINGS) {
    const group = new THREE.Group();
    group.name = `building_${data.id}`;
    group.position.set(data.position[0], data.position[1], data.position[2]);

    // Ground contact shadow plane
    const shadowSize = data.id === 'athletics-arena' ? 25 : 21;
    const shadowPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(shadowSize, shadowSize)),
      contactShadowMat,
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.015;
    group.add(shadowPlane);

    // Selection/Hover perimeter ring on ground
    const ringRadius = data.id === 'rift-observatory' ? 9.6 : 10.6;
    const selectionRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(data.accentColor),
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    const selectionRing = new THREE.Mesh(
      trackGeo(new THREE.RingGeometry(ringRadius - 0.26, ringRadius, 64)),
      selectionRingMat,
    );
    selectionRing.rotation.x = -Math.PI / 2;
    selectionRing.position.y = 0.04;
    group.add(selectionRing);

    let orbitalRings: THREE.Mesh[] | undefined;
    let domeGroup: THREE.Group | undefined;
    let hitW = 16;
    let hitH = 10;
    let hitD = 14;

    if (data.id === 'academic-hall') {
      hitW = 19;
      hitH = 11;
      hitD = 12;

      // 1. Stepped stone plinth
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19, 0.7, 12)), stonePlinthMat);
      plinth.position.y = 0.35;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      group.add(plinth);

      // 2. Entry stairs
      const stairs = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8, 0.35, 2.2)), limestoneMat);
      stairs.position.set(0, 0.175, 6.6);
      stairs.receiveShadow = true;
      group.add(stairs);

      // 3. Lower glass & stone core
      const lowerBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.4, 4.2, 9.2)), warmGlassMat);
      lowerBody.position.y = 2.8;
      lowerBody.castShadow = true;
      lowerBody.receiveShadow = true;
      group.add(lowerBody);

      // 4. Colonnade pillars along front portico
      const colGeo = trackGeo(new THREE.CylinderGeometry(0.28, 0.32, 4.5, 16));
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        const col = new THREE.Mesh(colGeo, limestoneMat);
        col.position.set(i * 2.3, 2.95, 5.2);
        col.castShadow = true;
        group.add(col);
      }

      // 5. Cantilevered upper floor wing
      const upperWing = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(17.8, 3.0, 10.2)), darkSlateMat);
      upperWing.position.y = 6.4;
      upperWing.castShadow = true;
      upperWing.receiveShadow = true;
      group.add(upperWing);

      // 6. Upper recessed glowing clerestory strip
      const clerestory = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.6, 1.35, 10.35)), warmGlassMat);
      clerestory.position.y = 6.45;
      group.add(clerestory);

      // 7. Overhanging beveled roof slab
      const roof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.2, 0.55, 11.6)), brushedMetalMat);
      roof.position.y = 8.15;
      roof.castShadow = true;
      group.add(roof);

      // 8. Glowing skylight prism crown
      const skylight = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.2, 3.0, 1.3, 4)), amberGlowMat);
      skylight.rotation.y = Math.PI / 4;
      skylight.position.y = 9.05;
      group.add(skylight);
    } else if (data.id === 'stem-lab') {
      hitW = 17;
      hitH = 11;
      hitD = 15;

      // 1. Podium base
      const podium = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16, 0.6, 13.5)), stonePlinthMat);
      podium.position.y = 0.3;
      podium.receiveShadow = true;
      group.add(podium);

      // 2. Main high-bay robotics hall
      const mainHall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.5, 6.2, 9.6)), coolGlassMat);
      mainHall.position.set(-2.2, 3.7, -0.8);
      mainHall.castShadow = true;
      mainHall.receiveShadow = true;
      group.add(mainHall);

      // 3. Structural dark steel exo-frame ribs
      const ribGeo = trackGeo(new THREE.BoxGeometry(0.45, 6.8, 10.3));
      for (let i = -2; i <= 2; i++) {
        const rib = new THREE.Mesh(ribGeo, darkSlateMat);
        rib.position.set(-2.2 + i * 2.4, 3.85, -0.8);
        rib.castShadow = true;
        group.add(rib);
      }

      // 4. Roof deck & angled solar array
      const labRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.4, 0.45, 10.4)), brushedMetalMat);
      labRoof.position.set(-2.2, 7.0, -0.8);
      labRoof.castShadow = true;
      group.add(labRoof);

      const panelGeo = trackGeo(new THREE.BoxGeometry(4.2, 0.12, 2.2));
      const panelMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x0f2942,
          roughness: 0.18,
          metalness: 0.85,
        }),
      );
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 2; col++) {
          const panel = new THREE.Mesh(panelGeo, panelMat);
          panel.position.set(-4.5 + col * 4.6, 7.75, -2.5 + row * 3.2);
          panel.rotation.x = 0.35;
          group.add(panel);
        }
      }

      // 5. Geodesic botanical research dome annex
      const domeBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(3.7, 4.0, 1.0, 24)), limestoneMat);
      domeBase.position.set(4.5, 1.1, 2.2);
      domeBase.castShadow = true;
      group.add(domeBase);

      const domeCore = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(3.4, 1)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: new THREE.Color(0x0ea5e9),
            emissiveIntensity: 0.5,
            roughness: 0.15,
            metalness: 0.4,
            transparent: true,
            opacity: 0.72,
          }),
        ),
      );
      domeCore.position.set(4.5, 2.0, 2.2);
      group.add(domeCore);

      const domeWire = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(3.48, 1)),
        trackMat(new THREE.MeshBasicMaterial({ color: 0xbae6fd, wireframe: true })),
      );
      domeWire.position.set(4.5, 2.0, 2.2);
      group.add(domeWire);

      // 6. Telemetry spire
      const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.18, 3.6, 12)), brushedMetalMat);
      mast.position.set(-6.2, 8.9, -4.2);
      group.add(mast);

      const beacon = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 16, 16)), skylightGlowMat);
      beacon.position.set(-6.2, 10.75, -4.2);
      group.add(beacon);
    } else if (data.id === 'arts-pavilion') {
      hitW = 17;
      hitH = 9.5;
      hitD = 15;

      // 1. Stone plaza deck
      const deck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.5, 0.55, 14)), stonePlinthMat);
      deck.position.y = 0.275;
      deck.receiveShadow = true;
      group.add(deck);

      // 2. Stepped curved amphitheater tiers
      for (let t = 0; t < 4; t++) {
        const tier = new THREE.Mesh(
          trackGeo(
            new THREE.CylinderGeometry(5.6 - t * 0.85, 5.8 - t * 0.85, 0.45, 28, 1, false, -Math.PI * 0.4, Math.PI * 0.8),
          ),
          limestoneMat,
        );
        tier.position.set(3.4, 0.75 + t * 0.42, 0);
        tier.rotation.y = Math.PI * 0.5;
        tier.receiveShadow = true;
        group.add(tier);
      }

      // 3. Acoustic performance gallery volume
      const gallery = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.5, 4.8, 10.5)), warmGlassMat);
      gallery.position.set(-3.2, 2.95, 0);
      gallery.castShadow = true;
      gallery.receiveShadow = true;
      group.add(gallery);

      // 4. Vertical bronze brise-soleil fins
      const finGeo = trackGeo(new THREE.BoxGeometry(0.18, 5.1, 0.55));
      for (let f = -4; f <= 4; f++) {
        const fin = new THREE.Mesh(finGeo, warmBronzeMat);
        fin.position.set(-7.6, 3.05, f * 1.15);
        fin.castShadow = true;
        group.add(fin);
      }

      // 5. Sweeping extruded acoustic shell roof
      const shellShape = new THREE.Shape();
      shellShape.moveTo(-6.2, 0);
      shellShape.quadraticCurveTo(0, 4.4, 6.2, 1.2);
      shellShape.lineTo(6.2, 1.85);
      shellShape.quadraticCurveTo(0, 5.15, -6.2, 0.65);
      shellShape.closePath();

      const shellGeo = trackGeo(
        new THREE.ExtrudeGeometry(shellShape, {
          depth: 11.4,
          bevelEnabled: true,
          bevelThickness: 0.15,
          bevelSize: 0.12,
          bevelSegments: 2,
        }),
      );
      shellGeo.center();
      const shellRoof = new THREE.Mesh(shellGeo, darkSlateMat);
      shellRoof.position.set(-1.5, 6.2, 0);
      shellRoof.castShadow = true;
      group.add(shellRoof);

      // 6. Warm stage rim light strip
      const stageGlow = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(2.3, 2.3, 0.22, 32)), amberGlowMat);
      stageGlow.position.set(3.4, 0.65, 0);
      group.add(stageGlow);
    } else if (data.id === 'rift-observatory') {
      hitW = 14;
      hitH = 14;
      hitD = 14;

      // 1. Stepped circular library plinth
      const plinth1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(8.2, 8.6, 0.55, 40)), stonePlinthMat);
      plinth1.position.y = 0.275;
      plinth1.receiveShadow = true;
      group.add(plinth1);

      const plinth2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(6.8, 7.1, 0.45, 40)), limestoneMat);
      plinth2.position.y = 0.775;
      plinth2.receiveShadow = true;
      group.add(plinth2);

      // 2. Cylindrical glass reading rotunda
      const rotunda = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(5.3, 5.5, 4.2, 36)), coolGlassMat);
      rotunda.position.y = 3.1;
      rotunda.castShadow = true;
      rotunda.receiveShadow = true;
      group.add(rotunda);

      // 3. Exterior vertical structural mullions
      const mullionGeo = trackGeo(new THREE.BoxGeometry(0.24, 4.5, 0.45));
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        const m = new THREE.Mesh(mullionGeo, darkSlateMat);
        m.position.set(Math.cos(ang) * 5.55, 3.15, Math.sin(ang) * 5.55);
        m.rotation.y = -ang;
        group.add(m);
      }

      // 4. Cantilevered mezzanine collar
      const collar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(6.2, 5.8, 0.6, 40)), brushedMetalMat);
      collar.position.y = 5.45;
      collar.castShadow = true;
      group.add(collar);

      // 5. Rotating observatory dome assembly
      domeGroup = new THREE.Group();
      domeGroup.position.y = 5.75;

      const domeShell = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(3.9, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52)),
        darkSlateMat,
      );
      domeShell.castShadow = true;
      domeGroup.add(domeShell);

      // Glowing slit window on observatory dome
      const slit = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 2.2, 4.1)), skylightGlowMat);
      slit.position.set(0, 1.8, 1.4);
      slit.rotation.x = -0.35;
      domeGroup.add(slit);

      group.add(domeGroup);

      // 6. Dual suspended orbital bronze & cyan gyroscope rings
      const ring1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(6.8, 0.14, 14, 72)), warmBronzeMat);
      ring1.position.y = 7.4;
      ring1.rotation.set(0.45, 0.2, 0);
      group.add(ring1);

      const ring2 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(7.6, 0.1, 14, 72)), skylightGlowMat);
      ring2.position.y = 7.4;
      ring2.rotation.set(-0.55, -0.35, 0.25);
      group.add(ring2);

      orbitalRings = [ring1, ring2];
    } else if (data.id === 'athletics-arena') {
      hitW = 20;
      hitH = 9.5;
      hitD = 15;

      // 1. Arena plinth
      const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.5, 0.6, 14.5)), stonePlinthMat);
      plinth.position.y = 0.3;
      plinth.receiveShadow = true;
      group.add(plinth);

      // 2. Translucent glowing clerestory walls
      const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(17.2, 3.6, 12.2)), coolGlassMat);
      wall.position.y = 2.4;
      wall.castShadow = true;
      group.add(wall);

      // 3. Vaulted curved barrel roof
      const barrelGeo = trackGeo(new THREE.CylinderGeometry(6.6, 6.6, 17.8, 28, 1, false, 0, Math.PI));
      barrelGeo.rotateZ(Math.PI / 2);
      const barrel = new THREE.Mesh(barrelGeo, darkSlateMat);
      barrel.scale.set(1, 0.52, 1);
      barrel.position.y = 4.15;
      barrel.castShadow = true;
      group.add(barrel);

      // 4. Exterior structural steel arch ribs
      const archGeo = trackGeo(new THREE.TorusGeometry(6.8, 0.22, 12, 36, Math.PI));
      for (let i = -2; i <= 2; i++) {
        const arch = new THREE.Mesh(archGeo, brushedMetalMat);
        arch.rotation.y = Math.PI / 2;
        arch.scale.set(1, 0.55, 1);
        arch.position.set(i * 4.0, 4.15, 0);
        arch.castShadow = true;
        group.add(arch);
      }

      // 5. Glowing aquatic skylight spine
      const spine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(15.0, 0.35, 1.8)), skylightGlowMat);
      spine.position.y = 7.75;
      group.add(spine);
    } else if (data.id === 'student-commons') {
      hitW = 17;
      hitH = 8.5;
      hitD = 15;

      // 1. Stepped terrace base
      const terrace = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.5, 0.55, 14.0)), stonePlinthMat);
      terrace.position.y = 0.275;
      terrace.receiveShadow = true;
      group.add(terrace);

      // 2. Main L-shaped warm glass dining & lounge wings
      const wingA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(14.0, 3.8, 5.8)), warmGlassMat);
      wingA.position.set(0, 2.45, -3.2);
      wingA.castShadow = true;
      group.add(wingA);

      const wingB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2, 3.8, 7.6)), warmGlassMat);
      wingB.position.set(-3.9, 2.45, 2.8);
      wingB.castShadow = true;
      group.add(wingB);

      // 3. Overhanging cantilevered timber-slate roofs
      const roofA = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(15.4, 0.45, 7.2)), darkSlateMat);
      roofA.position.set(0, 4.55, -3.2);
      roofA.castShadow = true;
      group.add(roofA);

      const roofB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.6, 0.45, 8.8)), darkSlateMat);
      roofB.position.set(-3.9, 4.55, 2.8);
      roofB.castShadow = true;
      group.add(roofB);

      // 4. Shaded courtyard pergola trellis beams
      const beamGeo = trackGeo(new THREE.BoxGeometry(7.0, 0.16, 0.22));
      for (let b = 0; b < 6; b++) {
        const beam = new THREE.Mesh(beamGeo, warmBronzeMat);
        beam.position.set(3.2, 3.65, 0.4 + b * 1.1);
        beam.castShadow = true;
        group.add(beam);
      }

      // 5. Upper study pavilion box
      const upperStudy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.5, 2.2, 4.5)), limestoneMat);
      upperStudy.position.set(-2.5, 5.85, -3.2);
      upperStudy.castShadow = true;
      group.add(upperStudy);

      const upperGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 1.1, 4.65)), amberGlowMat);
      upperGlow.position.set(-2.5, 5.85, -3.2);
      group.add(upperGlow);
    }

    // Simplified invisible raycast proxy mesh on Layer 1 for crisp hover/click selection
    const hitProxy = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(hitW, hitH, hitD)),
      trackMat(new THREE.MeshBasicMaterial({ visible: false })),
    );
    hitProxy.position.y = hitH / 2;
    hitProxy.layers.set(1);
    hitProxy.userData.buildingId = data.id;
    group.add(hitProxy);

    root.add(group);
    buildings.push({
      data,
      group,
      hitProxy,
      selectionRing,
      orbitalRings,
      domeGroup,
    });
    hitProxies.push(hitProxy);
  }

  return {
    root,
    buildings,
    hitProxies,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
