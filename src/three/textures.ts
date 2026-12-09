import * as THREE from 'three';

export interface CampusTextures {
  groundPaver: THREE.CanvasTexture;
  facadeWarm: THREE.CanvasTexture;
  facadeCool: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  particleSprite: THREE.CanvasTexture;
  dispose: () => void;
}

export function createCampusTextures(maxAnisotropy: number): CampusTextures {
  const groundPaver = buildGroundPaverTexture(maxAnisotropy);
  const facadeWarm = buildFacadeWindowTexture(maxAnisotropy, 'warm');
  const facadeCool = buildFacadeWindowTexture(maxAnisotropy, 'cool');
  const contactShadow = buildContactShadowTexture();
  const particleSprite = buildParticleSpriteTexture();

  return {
    groundPaver,
    facadeWarm,
    facadeCool,
    contactShadow,
    particleSprite,
    dispose: () => {
      groundPaver.dispose();
      facadeWarm.dispose();
      facadeCool.dispose();
      contactShadow.dispose();
      particleSprite.dispose();
    },
  };
}

function buildGroundPaverTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Base dark architectural slate
  ctx.fillStyle = '#141923';
  ctx.fillRect(0, 0, size, size);

  // Subtle tile variation
  const tiles = 8;
  const step = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const shade = 20 + ((x * 17 + y * 31) % 10);
      ctx.fillStyle = `rgb(${shade}, ${shade + 5}, ${shade + 14})`;
      ctx.fillRect(x * step + 1, y * step + 1, step - 2, step - 2);
    }
  }

  // Fine architectural grid seams
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= tiles; i++) {
    const pos = i * step;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(22, 22);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function buildFacadeWindowTexture(
  maxAnisotropy: number,
  tone: 'warm' | 'cool',
): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Deep reflective dark glass backdrop
  ctx.fillStyle = '#0d1422';
  ctx.fillRect(0, 0, w, h);

  const cols = 8;
  const rows = 4;
  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 0; r < rows; r++) {
    // Horizontal concrete slab spandrel band
    ctx.fillStyle = '#1e2736';
    ctx.fillRect(0, r * cellH, w, cellH * 0.22);

    for (let c = 0; c < cols; c++) {
      const hash = (r * 29 + c * 13 + (tone === 'warm' ? 7 : 3)) % 10;
      const lit = hash > 2;
      const x = c * cellW + 5;
      const y = r * cellH + cellH * 0.25;
      const winW = cellW - 10;
      const winH = cellH * 0.7;

      const grad = ctx.createLinearGradient(x, y, x, y + winH);
      if (lit) {
        if (tone === 'warm') {
          grad.addColorStop(0, hash > 6 ? 'rgba(253, 214, 138, 0.85)' : 'rgba(245, 178, 92, 0.55)');
          grad.addColorStop(1, 'rgba(30, 41, 59, 0.85)');
        } else {
          grad.addColorStop(0, hash > 6 ? 'rgba(125, 211, 252, 0.85)' : 'rgba(56, 189, 248, 0.45)');
          grad.addColorStop(1, 'rgba(15, 23, 42, 0.85)');
        }
      } else {
        grad.addColorStop(0, 'rgba(30, 41, 59, 0.7)');
        grad.addColorStop(1, 'rgba(15, 23, 42, 0.95)');
      }

      ctx.fillStyle = grad;
      ctx.fillRect(x, y, winW, winH);

      // Subtle vertical mullion highlight
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, winW, winH);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function buildContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.1,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(2, 4, 10, 0.78)');
  grad.addColorStop(0.55, 'rgba(2, 4, 10, 0.35)');
  grad.addColorStop(1, 'rgba(2, 4, 10, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function buildParticleSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.3, 'rgba(224, 242, 254, 0.85)');
  grad.addColorStop(0.7, 'rgba(56, 189, 248, 0.22)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
