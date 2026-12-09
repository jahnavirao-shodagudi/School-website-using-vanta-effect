import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface SceneInstance {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update: (elapsed: number, delta: number) => void;
  onPointerMove?: (ndcX: number, ndcY: number) => void;
  onPointerClick?: (ndcX: number, ndcY: number) => void;
  dispose: () => void;
}

export interface SceneFactoryContext {
  renderer: THREE.WebGLRenderer;
  container: HTMLElement;
  width: number;
  height: number;
  pixelRatio: number;
  isSoftwareGl: boolean;
}

interface SceneViewportProps {
  sceneFactory: (ctx: SceneFactoryContext) => SceneInstance;
  className?: string;
  fallbackBg?: string;
  ariaLabel: string;
}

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

export function SceneViewport({
  sceneFactory,
  className = 'w-full h-full',
  fallbackBg = '#080E1E',
  ariaLabel,
}: SceneViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const factoryRef = useRef(sceneFactory);
  factoryRef.current = sceneFactory;

  const [shouldMountGl, setShouldMountGl] = useState(false);
  const isVisibleRef = useRef(false);
  const [contextLost, setContextLost] = useState(false);

  // Lazy-mount WebGL when near viewport & pause rendering when scrolled off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const mountObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setShouldMountGl(entry.isIntersecting);
        }
      },
      { rootMargin: '550px 0px', threshold: 0.01 },
    );

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          isVisibleRef.current = entry.isIntersecting;
        }
      },
      { threshold: 0.02 },
    );

    mountObserver.observe(el);
    visibilityObserver.observe(el);

    return () => {
      mountObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!shouldMountGl) return;
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    pmremGenerator.dispose();

    const instance = factoryRef.current({
      renderer,
      container,
      width,
      height,
      pixelRatio,
      isSoftwareGl,
    });
    instance.scene.environment = envTarget.texture;
    instance.scene.environmentIntensity = 0.72;

    if (!isSoftwareGl) {
      renderer.compile(instance.scene, instance.camera);
    }

    let pointerDownPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!instance.onPointerMove) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      instance.onPointerMove(ndcX, ndcY);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!instance.onPointerClick) return;
      if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      instance.onPointerClick(ndcX, ndcY);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 1);
      const h = Math.max(entry.contentRect.height, 1);
      instance.camera.aspect = w / h;
      instance.camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let hasRenderedInitial = false;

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

      if (isVisibleRef.current || !hasRenderedInitial) {
        hasRenderedInitial = true;
        instance.update(elapsed, delta);
        renderer.render(instance.scene, instance.camera);
        if (isSoftwareGl) {
          afterDraw(tick);
          return;
        }
      }

      if (isSoftwareGl) {
        frameId = window.setTimeout(tick, 140);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      instance.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [shouldMountGl]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: fallbackBg }}
      aria-label={ariaLabel}
    >
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-slate-300">
          3D graphics context paused. Scroll or refresh to resume.
        </div>
      )}
    </div>
  );
}
