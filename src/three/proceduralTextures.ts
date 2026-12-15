import * as THREE from 'three';
import { TowerPanelConfig } from '../types/studio';

function configureTexture(tex: THREE.CanvasTexture, maxAnisotropy: number, isSRGB = true): THREE.CanvasTexture {
  if (isSRGB) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.closePath();
  ctx.fill();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawTelescopeArt(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, ink: string): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Tripod legs
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(-42, 118);
  ctx.moveTo(0, 12);
  ctx.lineTo(0, 124);
  ctx.moveTo(0, 12);
  ctx.lineTo(42, 118);
  ctx.stroke();

  // Tripod yoke mount
  ctx.beginPath();
  ctx.arc(0, 8, 12, 0, Math.PI * 2);
  ctx.stroke();

  // Telescope barrel (angled up-left)
  ctx.save();
  ctx.rotate(-0.46);
  // Main barrel
  ctx.beginPath();
  ctx.moveTo(-90, -14);
  ctx.lineTo(54, -22);
  ctx.lineTo(54, 22);
  ctx.lineTo(-90, 14);
  ctx.closePath();
  ctx.stroke();

  // Objective hood flare
  ctx.beginPath();
  ctx.moveTo(54, -26);
  ctx.lineTo(84, -28);
  ctx.lineTo(84, 28);
  ctx.lineTo(54, 26);
  ctx.closePath();
  ctx.stroke();

  // Eyepiece
  ctx.beginPath();
  ctx.moveTo(-90, -8);
  ctx.lineTo(-116, -8);
  ctx.lineTo(-116, 8);
  ctx.lineTo(-90, 8);
  ctx.stroke();

  // Small finder scope
  ctx.beginPath();
  ctx.moveTo(-30, -28);
  ctx.lineTo(22, -32);
  ctx.moveTo(-8, -18);
  ctx.lineTo(-8, -28);
  ctx.moveTo(12, -20);
  ctx.lineTo(12, -31);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawPlanetArt(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, ink: string): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.rotate(-0.32);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.85, r * 0.45, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawCompassBeaconArt(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, ink: string): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Lighthouse / beacon tower silhouette
  ctx.beginPath();
  ctx.moveTo(-28, 95);
  ctx.lineTo(-16, -32);
  ctx.lineTo(16, -32);
  ctx.lineTo(28, 95);
  ctx.closePath();
  ctx.stroke();

  // Lantern room
  ctx.strokeRect(-18, -62, 36, 30);
  // Dome roof
  ctx.beginPath();
  ctx.arc(0, -62, 18, Math.PI, 0);
  ctx.stroke();

  // Light beams
  ctx.beginPath();
  ctx.moveTo(26, -54);
  ctx.lineTo(95, -78);
  ctx.moveTo(26, -40);
  ctx.lineTo(95, -24);
  ctx.moveTo(-26, -54);
  ctx.lineTo(-95, -78);
  ctx.moveTo(-26, -40);
  ctx.lineTo(-95, -24);
  ctx.stroke();

  ctx.restore();
}

function drawOrbitalArt(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, ink: string): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.5;

  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.ellipse(0, 0, 74, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function paintPanelCanvas(canvas: HTMLCanvasElement, panel: TowerPanelConfig): void {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext('2d')!;

  // Background fill
  ctx.fillStyle = panel.bgColor;
  ctx.fillRect(0, 0, width, height);

  // Subtle paper/screen grain texture
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let i = 0; i < 1200; i++) {
    const gx = (i * 197) % width;
    const gy = (i * 313) % height;
    ctx.fillRect(gx, gy, 2, 2);
  }

  // Inner editorial hairline frame
  ctx.strokeStyle = 'rgba(18, 21, 18, 0.24)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 26, 26, width - 52, height - 52, 22);
  ctx.stroke();

  const ink = panel.inkColor;

  if (panel.id === 'about') {
    ctx.fillStyle = ink;
    ctx.font = '600 22px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('NIGHTMAST STUDIO · HOBART', 64, 78);
    ctx.fillStyle = 'rgba(18, 21, 18, 0.85)';
    ctx.fillText('WHERE WE SHINE FOR GROWING TEAMS', 64, 108);

    // Subtle left compass emblem
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(118, 355, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = ink;
    drawFourPointStar(ctx, 118, 355, 22);
    ctx.restore();

    // Giant stacked expressive italic "About / Us" matching frame 00:00 & 00:03
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 700 176px "Fraunces", Georgia, serif';
    ctx.fillText('About', width * 0.49, height * 0.43);
    ctx.font = 'italic 700 164px "Fraunces", Georgia, serif';
    ctx.fillText('Us', width * 0.62, height * 0.73);

    // Right decorative stars
    ctx.fillStyle = ink;
    drawFourPointStar(ctx, 885, 118, 16);
    drawFourPointStar(ctx, 920, 152, 9);
  } else if (panel.id === 'services') {
    ctx.fillStyle = ink;
    ctx.font = '600 22px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('PACKAGING · WEBSITES · BRANDING · FILM', 64, 78);

    drawPlanetArt(ctx, 165, 340, 38, ink);
    drawTelescopeArt(ctx, 795, 290, 1.15, ink);

    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 700 132px "Fraunces", Georgia, serif';
    ctx.fillText('Services', 110, 195);

    ctx.font = '600 26px "DM Sans", sans-serif';
    ctx.fillStyle = ink;
    ctx.fillText('Explore creative & digital craft', 260, 336);
    ctx.fillText('built in-house in Hobart.', 260, 372);
  } else if (panel.id === 'projects') {
    ctx.fillStyle = ink;
    ctx.font = '600 22px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('SELECTED RELEASES · 2025—2026', 64, 78);

    drawCompassBeaconArt(ctx, 810, 275, 1.18, ink);

    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 700 138px "Fraunces", Georgia, serif';
    ctx.fillText('Projects', 72, 225);

    ctx.font = '600 25px "DM Sans", sans-serif';
    ctx.fillStyle = ink;
    ctx.fillText('Lantern & Wick · Moonshiner · Ember Parlor', 76, 355);
  } else {
    ctx.fillStyle = ink;
    ctx.font = '600 22px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('A CLEAR PATH · OPEN AFTER DARK', 64, 78);

    drawOrbitalArt(ctx, 815, 275, 1.25, ink);

    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = 'italic 700 130px "Fraunces", Georgia, serif';
    ctx.fillText('Approach', 72, 222);

    ctx.font = '600 25px "DM Sans", sans-serif';
    ctx.fillStyle = ink;
    ctx.fillText('Humans you can call on.', 76, 355);
  }
}

export function createPanelTexture(panel: TowerPanelConfig, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  paintPanelCanvas(canvas, panel);
  return configureTexture(new THREE.CanvasTexture(canvas), maxAnisotropy, true);
}

export function paintContactBandCanvas(canvas: HTMLCanvasElement): void {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#FF7540');
  grad.addColorStop(0.5, '#F55B24');
  grad.addColorStop(1, '#D94616');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#140E1A';
  ctx.fillRect(0, 0, width, 10);
  ctx.fillRect(0, height - 10, width, 10);

  const repeats = 10;
  const cellW = width / repeats;
  ctx.fillStyle = '#0E0A10';
  ctx.font = '700 46px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < repeats; i++) {
    const textCenterX = i * cellW + cellW * 0.42;
    ctx.fillText('CONTACT US', textCenterX, height * 0.53, cellW * 0.68);

    const badgeX = i * cellW + cellW * 0.89;
    ctx.beginPath();
    ctx.arc(badgeX, height * 0.51, 14, 0, Math.PI * 2);
    ctx.strokeStyle = '#0E0A10';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    drawFourPointStar(ctx, badgeX, height * 0.51, 8);
  }
}

export function createContactBandTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 4096;
  canvas.height = 128;
  paintContactBandCanvas(canvas);

  const tex = configureTexture(new THREE.CanvasTexture(canvas), maxAnisotropy, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function paintMarqueeCanvas(canvas: HTMLCanvasElement): void {
  const width = canvas.width;
  const height = canvas.height;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, '#44266B');
  grad.addColorStop(0.5, '#683E99');
  grad.addColorStop(1, '#3A1F5E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 42px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const repeats = 6;
  const cellW = width / repeats;
  for (let i = 0; i < repeats; i++) {
    ctx.fillText('NIGHTMAST STUDIO', i * cellW + cellW * 0.5, height * 0.52, cellW * 0.76);
  }
}

export function createMarqueeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 4096;
  canvas.height = 128;
  paintMarqueeCanvas(canvas);

  const tex = configureTexture(new THREE.CanvasTexture(canvas), maxAnisotropy, true);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createMoonTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Warm silvery-pearl moon surface
  const baseGrad = ctx.createRadialGradient(size * 0.42, size * 0.38, size * 0.05, size * 0.5, size * 0.5, size * 0.5);
  baseGrad.addColorStop(0, '#FFFDF7');
  baseGrad.addColorStop(0.65, '#ECE7DC');
  baseGrad.addColorStop(1, '#BFB7AC');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  // Soft lunar maria patches
  const maria = [
    [0.36, 0.4, 0.14, 0.06],
    [0.58, 0.34, 0.11, 0.05],
    [0.48, 0.58, 0.16, 0.05],
    [0.64, 0.55, 0.1, 0.045],
    [0.32, 0.62, 0.08, 0.04],
  ];
  for (const [mx, my, mr, alpha] of maria) {
    const g = ctx.createRadialGradient(mx * size, my * size, 2, mx * size, my * size, mr * size);
    g.addColorStop(0, `rgba(110, 108, 122, ${alpha * 2.2})`);
    g.addColorStop(1, 'rgba(110, 108, 122, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mx * size, my * size, mr * size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle craters
  for (let i = 0; i < 42; i++) {
    const cx = ((i * 73 + 29) % 80 + 10) * 0.01 * size;
    const cy = ((i * 137 + 53) % 80 + 10) * 0.01 * size;
    const cr = (2 + (i % 7)) * 2.1;
    ctx.fillStyle = 'rgba(120, 118, 130, 0.12)';
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }

  return configureTexture(new THREE.CanvasTexture(canvas), maxAnisotropy, true);
}

export function createMoonGlowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.5);
  grad.addColorStop(0, 'rgba(255, 250, 236, 0.85)');
  grad.addColorStop(0.28, 'rgba(220, 214, 245, 0.34)');
  grad.addColorStop(0.65, 'rgba(162, 136, 210, 0.08)');
  grad.addColorStop(1, 'rgba(162, 136, 210, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createFlutedNormalMap(): THREE.DataTexture {
  const width = 256;
  const height = 256;
  const data = new Uint8Array(width * height * 4);
  const flutes = 24;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = (x / width) * flutes * Math.PI * 2;
      const nx = Math.sin(u) * 0.35;
      const nz = Math.sqrt(Math.max(0.0, 1.0 - nx * nx));
      const idx = (y * width + x) * 4;
      data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      data[idx + 1] = 128;
      data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}
