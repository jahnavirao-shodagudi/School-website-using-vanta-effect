import * as THREE from 'three';

export interface CampusTextures {
  groundGrass: THREE.CanvasTexture;
  courtyardPaver: THREE.CanvasTexture;
  facadeWarm: THREE.CanvasTexture;
  facadeCool: THREE.CanvasTexture;
  chalkboard: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  particleSprite: THREE.CanvasTexture;
  dispose: () => void;
}

export function createCampusTextures(maxAnisotropy: number): CampusTextures {
  const groundGrass = buildGrassTexture(maxAnisotropy);
  const courtyardPaver = buildCourtyardPaverTexture(maxAnisotropy);
  const facadeWarm = buildFacadeWindowTexture(maxAnisotropy, 'warm');
  const facadeCool = buildFacadeWindowTexture(maxAnisotropy, 'cool');
  const chalkboard = buildChalkboardLessonTexture(maxAnisotropy);
  const contactShadow = buildContactShadowTexture();
  const particleSprite = buildParticleSpriteTexture();

  return {
    groundGrass,
    courtyardPaver,
    facadeWarm,
    facadeCool,
    chalkboard,
    contactShadow,
    particleSprite,
    dispose: () => {
      groundGrass.dispose();
      courtyardPaver.dispose();
      facadeWarm.dispose();
      facadeCool.dispose();
      chalkboard.dispose();
      contactShadow.dispose();
      particleSprite.dispose();
    },
  };
}

function buildGrassTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Sunlit campus meadow lawn with subtle mowed stripes
  const stripes = 8;
  const step = size / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#5a9c5c' : '#518f55';
    ctx.fillRect(i * step, 0, step, size);
  }

  // Organic grass blade texture variation
  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % size;
    const y = (i * 137) % size;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(134, 204, 114, 0.22)' : 'rgba(54, 108, 60, 0.18)';
    ctx.fillRect(x, y, 2, 4);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(28, 28);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function buildCourtyardPaverTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Warm sunlit travertine sandstone tiles
  ctx.fillStyle = '#ddd6c7';
  ctx.fillRect(0, 0, size, size);

  const tiles = 8;
  const step = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const v = 216 + ((x * 13 + y * 29) % 14);
      ctx.fillStyle = `rgb(${v}, ${v - 5}, ${v - 16})`;
      ctx.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);
    }
  }

  ctx.strokeStyle = 'rgba(120, 113, 100, 0.28)';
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
  texture.repeat.set(6, 6);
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

  // Bright daylight architectural frame
  ctx.fillStyle = tone === 'warm' ? '#e8e2d5' : '#dbe6f2';
  ctx.fillRect(0, 0, w, h);

  const cols = 8;
  const rows = 4;
  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 0; r < rows; r++) {
    // Sunlit limestone / aluminum spandrel band
    ctx.fillStyle = tone === 'warm' ? '#dfd7c8' : '#cbd5e1';
    ctx.fillRect(0, r * cellH, w, cellH * 0.24);

    for (let c = 0; c < cols; c++) {
      const x = c * cellW + 5;
      const y = r * cellH + cellH * 0.26;
      const winW = cellW - 10;
      const winH = cellH * 0.68;

      const grad = ctx.createLinearGradient(x, y, x, y + winH);
      if (tone === 'warm') {
        grad.addColorStop(0, '#bae6fd');
        grad.addColorStop(0.55, '#7dd3fc');
        grad.addColorStop(1, '#334155');
      } else {
        grad.addColorStop(0, '#e0f2fe');
        grad.addColorStop(0.5, '#60a5fa');
        grad.addColorStop(1, '#1e3a5f');
      }

      ctx.fillStyle = grad;
      ctx.fillRect(x, y, winW, winH);

      // Crisp mullion edge
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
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

function buildChalkboardLessonTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Classic green-slate classroom chalkboard
  ctx.fillStyle = '#1b4332';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#95d5b2';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  // Header title on board
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('SOLAR & GEOMETRY LESSON', 28, 44);

  // Drawn right-triangle geometry diagram
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(42, 196);
  ctx.lineTo(175, 196);
  ctx.lineTo(42, 92);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#e0f2fe';
  ctx.font = '18px monospace';
  ctx.fillText('a² + b² = c²', 44, 224);

  // Orbital diagram on right side of board
  ctx.strokeStyle = '#fcd34d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(365, 145, 58, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(365, 145, 34, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(365, 145, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(415, 114, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '16px monospace';
  ctx.fillText('F = G·m₁m₂ / r²', 290, 224);

  const texture = new THREE.CanvasTexture(canvas);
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
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.15)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');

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
  grad.addColorStop(0.35, 'rgba(186, 230, 253, 0.9)');
  grad.addColorStop(0.75, 'rgba(56, 189, 248, 0.25)');
  grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
