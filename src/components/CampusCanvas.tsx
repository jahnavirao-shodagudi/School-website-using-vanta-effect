import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  ATMOSPHERE_PRESETS,
  CAMPUS_BUILDINGS,
  HERO_CAMERA,
  OVERVIEW_CAMERA,
  type AtmosphereId,
} from '../data/campusData';
import { createCampusTextures } from '../three/textures';
import { buildCampusArchitecture } from '../three/campusBuildings';
import { buildCampusEnvironment } from '../three/campusEnvironment';

interface CampusCanvasProps {
  hasEntered: boolean;
  selectedBuildingId: string | null;
  hoveredBuildingId: string | null;
  atmosphereId: AtmosphereId;
  riftIntensity: number;
  autoRotate: boolean;
  resetToken: number;
  onSelectBuilding: (id: string | null) => void;
  onHoverBuilding: (id: string | null) => void;
}

const _camTargetPos = new THREE.Vector3();
const _lookTargetPos = new THREE.Vector3();
const _colorTarget = new THREE.Color();
const _pointerNdc = new THREE.Vector2();
const _forwardVec = new THREE.Vector3();
const _rightVec = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function CampusCanvas({
  hasEntered,
  selectedBuildingId,
  hoveredBuildingId,
  atmosphereId,
  riftIntensity,
  autoRotate,
  resetToken,
  onSelectBuilding,
  onHoverBuilding,
}: CampusCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Store reactive React props in refs so WebGL scene never tears down on UI state changes
  const stateRef = useRef({
    hasEntered,
    selectedBuildingId,
    hoveredBuildingId,
    atmosphereId,
    riftIntensity,
    autoRotate,
  });
  stateRef.current = {
    hasEntered,
    selectedBuildingId,
    hoveredBuildingId,
    atmosphereId,
    riftIntensity,
    autoRotate,
  };

  const callbacksRef = useRef({ onSelectBuilding, onHoverBuilding });
  callbacksRef.current = { onSelectBuilding, onHoverBuilding };

  const cameraGoalRef = useRef<{
    active: boolean;
    camPos: THREE.Vector3;
    lookAt: THREE.Vector3;
  }>({
    active: false,
    camPos: new THREE.Vector3(...HERO_CAMERA.position),
    lookAt: new THREE.Vector3(...HERO_CAMERA.target),
  });

  // Trigger smooth camera glide when entering tour, picking a building, or resetting overview
  useEffect(() => {
    const goal = cameraGoalRef.current;
    if (!hasEntered) {
      goal.camPos.set(...HERO_CAMERA.position);
      goal.lookAt.set(...HERO_CAMERA.target);
      goal.active = true;
      return;
    }

    if (selectedBuildingId) {
      const building = CAMPUS_BUILDINGS.find((b) => b.id === selectedBuildingId);
      if (building) {
        goal.camPos.set(
          building.position[0] + building.cameraOffset[0],
          building.position[1] + building.cameraOffset[1],
          building.position[2] + building.cameraOffset[2],
        );
        goal.lookAt.set(
          building.position[0] + building.lookAtOffset[0],
          building.position[1] + building.lookAtOffset[1],
          building.position[2] + building.lookAtOffset[2],
        );
        goal.active = true;
        return;
      }
    }

    goal.camPos.set(...OVERVIEW_CAMERA.position);
    goal.lookAt.set(...OVERVIEW_CAMERA.target);
    goal.active = true;
  }, [hasEntered, selectedBuildingId, resetToken]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const initialPreset = ATMOSPHERE_PRESETS[stateRef.current.atmosphereId];

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialPreset.fogColor);
    scene.fog = new THREE.FogExp2(initialPreset.fogColor, 0.0072);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.5, 450);
    camera.position.set(...HERO_CAMERA.position);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    // Mandatory procedural RoomEnvironment IBL on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Lighting Rig + Central Rift Point Light
    const hemiLight = new THREE.HemisphereLight(
      initialPreset.hemiSkyColor,
      initialPreset.hemiGroundColor,
      0.88,
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialPreset.keyLightColor, 1.85);
    keyLight.position.set(34, 48, 28);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 5;
      keyLight.shadow.camera.far = 140;
      const d = 48;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.025;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialPreset.riftPrimary, 0.85);
    rimLight.position.set(-36, 22, -34);
    scene.add(rimLight);

    const riftPointLight = new THREE.PointLight(initialPreset.riftPrimary, 38, 55, 1.6);
    riftPointLight.position.set(0, 14, 1.5);
    scene.add(riftPointLight);

    // Procedural Textures, Architecture & Vanta Rift Environment
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const textures = createCampusTextures(maxAnisotropy);
    const architecture = buildCampusArchitecture(textures);
    const environment = buildCampusEnvironment(textures, initialPreset);
    scene.add(environment.root);
    scene.add(architecture.root);

    // Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...HERO_CAMERA.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 12;
    controls.maxDistance = 95;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.465;
    controls.autoRotateSpeed = 0.45;

    const handleControlStart = () => {
      cameraGoalRef.current.active = false;
    };
    controls.addEventListener('start', handleControlStart);

    // Post-Processing Bloom on GPU only
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.36, 0.55, 0.82);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
      renderer.compile(scene, camera);
    }

    // Raycasting for Hover & Click Selection
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    let lastHoverCheck = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.hasEntered) return;
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;

      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(architecture.hitProxies, false);
      const hitId = hits.length > 0 ? (hits[0].object.userData.buildingId as string) : null;
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      if (hitId !== stateRef.current.hoveredBuildingId) {
        callbacksRef.current.onHoverBuilding(hitId);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!stateRef.current.hasEntered) return;
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 6) return; // Dragged camera rather than clicked

      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(_pointerNdc, camera);
      const hits = raycaster.intersectObjects(architecture.hitProxies, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.buildingId as string;
        callbacksRef.current.onSelectBuilding(hitId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Keyboard WASD / Arrow navigation
    const activeKeys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        activeKeys.add(e.code);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      activeKeys.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // WebGL Context Loss Handling
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Resize Handling
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) composer.setSize(w, h);
      if (bloomPass) bloomPass.resolution.set(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation Loop with Software-WebGL afterDraw Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const current = stateRef.current;
      const preset = ATMOSPHERE_PRESETS[current.atmosphereId];

      // Smoothly transition atmosphere colors
      _colorTarget.set(preset.fogColor);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_colorTarget, 0.08);
      }
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_colorTarget, 0.08);
      }
      keyLight.color.lerp(_colorTarget.set(preset.keyLightColor), 0.08);
      hemiLight.color.lerp(_colorTarget.set(preset.hemiSkyColor), 0.08);
      hemiLight.groundColor.lerp(_colorTarget.set(preset.hemiGroundColor), 0.08);
      rimLight.color.lerp(_colorTarget.set(preset.riftPrimary), 0.08);
      riftPointLight.color.lerp(_colorTarget.set(preset.riftPrimary), 0.08);
      riftPointLight.intensity = 18 + current.riftIntensity * 42;

      // Update Vanta Rift shaders & particles
      environment.update(elapsed, current.riftIntensity, preset, pixelRatio);

      // Animate Observatory orbital gyroscope rings, dome & building selection rings
      for (const b of architecture.buildings) {
        if (b.orbitalRings) {
          b.orbitalRings[0].rotation.z = elapsed * 0.28;
          b.orbitalRings[1].rotation.x = -0.55 + Math.sin(elapsed * 0.4) * 0.14;
          b.orbitalRings[1].rotation.y = elapsed * -0.22;
        }
        if (b.domeGroup) {
          b.domeGroup.rotation.y = Math.sin(elapsed * 0.18) * 0.65;
        }

        const isSelected = current.selectedBuildingId === b.data.id;
        const isHovered = current.hoveredBuildingId === b.data.id;
        const targetOpacity = isSelected ? 0.9 : isHovered ? 0.58 : 0.14;
        const targetScale = isSelected ? 1.07 : isHovered ? 1.04 : 1.0;
        const mat = b.selectionRing.material as THREE.MeshBasicMaterial;
        mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOpacity, 8, delta);
        const s = THREE.MathUtils.damp(b.selectionRing.scale.x, targetScale, 8, delta);
        b.selectionRing.scale.set(s, s, 1);
      }

      // WASD / Arrow keyboard pan when tour is active
      if (current.hasEntered && activeKeys.size > 0) {
        cameraGoalRef.current.active = false;
        camera.getWorldDirection(_forwardVec);
        _forwardVec.y = 0;
        _forwardVec.normalize();
        _rightVec.crossVectors(_forwardVec, camera.up).normalize();

        const moveSpeed = 24 * delta;
        if (activeKeys.has('KeyW') || activeKeys.has('ArrowUp')) {
          camera.position.addScaledVector(_forwardVec, moveSpeed);
          controls.target.addScaledVector(_forwardVec, moveSpeed);
        }
        if (activeKeys.has('KeyS') || activeKeys.has('ArrowDown')) {
          camera.position.addScaledVector(_forwardVec, -moveSpeed);
          controls.target.addScaledVector(_forwardVec, -moveSpeed);
        }
        if (activeKeys.has('KeyD') || activeKeys.has('ArrowRight')) {
          camera.position.addScaledVector(_rightVec, moveSpeed);
          controls.target.addScaledVector(_rightVec, moveSpeed);
        }
        if (activeKeys.has('KeyA') || activeKeys.has('ArrowLeft')) {
          camera.position.addScaledVector(_rightVec, -moveSpeed);
          controls.target.addScaledVector(_rightVec, -moveSpeed);
        }
      }

      // Smooth damped camera preset transitions
      const goal = cameraGoalRef.current;
      if (goal.active) {
        _camTargetPos.copy(goal.camPos);
        _lookTargetPos.copy(goal.lookAt);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 4.2, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 4.2, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 4.2, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _lookTargetPos.x, 4.5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _lookTargetPos.y, 4.5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _lookTargetPos.z, 4.5, delta);

        if (
          camera.position.distanceTo(_camTargetPos) < 0.08 &&
          controls.target.distanceTo(_lookTargetPos) < 0.08
        ) {
          goal.active = false;
        }
      }

      controls.autoRotate =
        !isSoftwareGl &&
        (!current.hasEntered || (current.autoRotate && !current.selectedBuildingId && !goal.active));
      controls.enabled = current.hasEntered;
      controls.update();

      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.removeEventListener('start', handleControlStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      controls.dispose();
      composer?.dispose();
      architecture.dispose();
      environment.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (contextLost) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#05070E] text-slate-200 p-6">
        <div className="max-w-md rounded-xl border border-white/10 bg-[#0B101D] p-6 text-center">
          <h2 className="font-display text-lg font-semibold text-white">
            3D Viewport Context Paused
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Graphics context was temporarily suspended by the browser. Reload or switch tabs to resume the Vanta Rift campus viewport.
          </p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="fixed inset-0 w-full h-full z-0" aria-label="Interactive 3D School Campus" />;
}
