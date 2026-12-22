// Procedural Canvas textures for the sunlit toybox bakery diorama (zero external assets).

import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function createRoadTexture(theme) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  ctx.fillStyle = theme.roadBase;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle baked-dough asphalt grain.
  for (let i = 0; i < 1600; i++) {
    const x = (i * 73) % 512;
    const y = (i * 151) % 512;
    const r = (i % 3) + 1;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,248,232,0.06)' : 'rgba(20,14,10,0.12)';
    ctx.fillRect(x, y, r, r);
  }

  // Crisp shoulder lines.
  ctx.fillStyle = theme.roadLine;
  ctx.fillRect(14, 0, 12, 512);
  ctx.fillRect(486, 0, 12, 512);

  // Centerline racing dashes.
  ctx.fillStyle = 'rgba(255, 245, 220, 0.72)';
  for (let y = 16; y < 512; y += 96) {
    ctx.fillRect(250, y, 12, 54);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCurbTexture(theme) {
  const c = makeCanvas(64, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = theme.curbA;
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = theme.curbB;
  ctx.fillRect(0, 64, 64, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(0, 0, 10, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 46);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTableTexture(theme) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext('2d');
  const tile = 128;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? theme.tileLight : theme.tileAlt;
      ctx.fillRect(x * tile, y * tile, tile, tile);
      ctx.strokeStyle = 'rgba(90,65,45,0.08)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x * tile + 1.5, y * tile + 1.5, tile - 3, tile - 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#D7A874';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) {
    const y = (i / 40) * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130,82,36,0.10)' : 'rgba(255,232,196,0.10)';
    ctx.fillRect(0, y, 256, 6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCheckerTexture(cols = 8, rows = 2) {
  const c = makeCanvas(256, 64);
  const ctx = c.getContext('2d');
  const cw = 256 / cols;
  const ch = 64 / rows;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#1E1610' : '#FFFDF8';
      ctx.fillRect(x * cw, y * ch, cw, ch);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBannerTexture(title = 'START / FINISH') {
  const c = makeCanvas(512, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFF8EE';
  ctx.fillRect(0, 0, 512, 128);
  // Checkered trim bars.
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#E63946' : '#FFF8EE';
    ctx.fillRect(i * 32, 0, 32, 18);
    ctx.fillRect(i * 32, 110, 32, 18);
  }
  ctx.fillStyle = '#1E1610';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 65);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBoostPadTexture() {
  const c = makeCanvas(128, 256);
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#F59E0B');
  grad.addColorStop(0.5, '#FDE047');
  grad.addColorStop(1, '#FB923C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let y = 44; y < 240; y += 72) {
    ctx.beginPath();
    ctx.moveTo(22, y + 26);
    ctx.lineTo(64, y - 10);
    ctx.lineTo(106, y + 26);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGiftBoxTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, '#FF6B9D');
  grad.addColorStop(0.5, '#FBBF24');
  grad.addColorStop(1, '#38BDF8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(52, 0, 24, 128);
  ctx.fillRect(0, 52, 128, 24);
  ctx.fillStyle = '#1E1610';
  ctx.font = 'bold 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 64, 68);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
