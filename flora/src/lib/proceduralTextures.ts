import * as THREE from "three";

let cachedVeinTexture: THREE.CanvasTexture | null = null;
let cachedParticleTexture: THREE.CanvasTexture | null = null;
let cachedHaloTexture: THREE.CanvasTexture | null = null;

/**
 * Generates a procedural botanical vein and micro-cellular texture
 * used as both bumpMap and roughnessMap on translucent petals.
 */
export function getPetalVeinTexture(): THREE.CanvasTexture {
  if (cachedVeinTexture) return cachedVeinTexture;

  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Base neutral velvet tone
    ctx.fillStyle = "#969696";
    ctx.fillRect(0, 0, size, size);

    // Subtle cellular micro-noise
    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 0.6 + Math.random() * 1.4;
      const shade = 128 + Math.floor((Math.random() - 0.5) * 44);
      ctx.fillStyle = `rgba(${shade},${shade},${shade},0.28)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Central midrib vein
    const midGrad = ctx.createLinearGradient(size / 2, size, size / 2, 0);
    midGrad.addColorStop(0, "rgba(235,235,235,0.65)");
    midGrad.addColorStop(0.65, "rgba(190,190,190,0.35)");
    midGrad.addColorStop(1, "rgba(155,155,155,0.08)");
    ctx.strokeStyle = midGrad;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(size / 2, size);
    ctx.lineTo(size / 2, 16);
    ctx.stroke();

    // Fine branching botanical veins radiating upward
    for (const side of [-1, 1]) {
      for (let v = 1; v <= 14; v++) {
        const t = v / 15;
        const startY = size * (1 - t * 0.88);
        const spread = (0.14 + t * 0.34) * size;
        const endX = size / 2 + side * spread;
        const endY = Math.max(8, startY - size * (0.16 + (1 - t) * 0.14));

        ctx.strokeStyle = `rgba(215, 215, 215, ${0.28 - t * 0.12})`;
        ctx.lineWidth = 1.6 - t * 0.7;
        ctx.beginPath();
        ctx.moveTo(size / 2, startY);
        ctx.bezierCurveTo(
          size / 2 + side * spread * 0.35,
          startY - 22,
          size / 2 + side * spread * 0.75,
          endY + 26,
          endX,
          endY
        );
        ctx.stroke();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  cachedVeinTexture = texture;
  return texture;
}

/**
 * Generates a soft bokeh light-mote sprite texture for floating particles.
 */
export function getGlowParticleTexture(): THREE.CanvasTexture {
  if (cachedParticleTexture) return cachedParticleTexture;

  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, "rgba(255, 252, 245, 1)");
    grad.addColorStop(0.22, "rgba(240, 232, 218, 0.78)");
    grad.addColorStop(0.52, "rgba(217, 207, 192, 0.24)");
    grad.addColorStop(1, "rgba(217, 207, 192, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  cachedParticleTexture = texture;
  return texture;
}

/**
 * Generates a subtle atmospheric volumetric halo sprite for backlighting behind blooms.
 */
export function getVolumetricHaloTexture(): THREE.CanvasTexture {
  if (cachedHaloTexture) return cachedHaloTexture;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, "rgba(235, 226, 212, 0.42)");
    grad.addColorStop(0.35, "rgba(217, 207, 192, 0.16)");
    grad.addColorStop(0.7, "rgba(23, 37, 29, 0.06)");
    grad.addColorStop(1, "rgba(8, 11, 9, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  cachedHaloTexture = texture;
  return texture;
}
