// Procedural Canvas textures for the sunlit toybox bakery diorama (zero external assets).

import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function createRoadTexture(theme) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  ctx.fillStyle = theme.roadBase; ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,248,232,0.06)' : 'rgba(20,14,10,0.12)';
    ctx.fillRect((i * 73) % 512, (i * 151) % 512, (i % 3) + 1, (i % 3) + 1);
  }
  ctx.fillStyle = theme.roadLine;
  ctx.fillRect(14, 0, 12, 512); ctx.fillRect(486, 0, 12, 512);
  ctx.fillStyle = 'rgba(255,245,220,0.74)';
  for (let y = 16; y < 512; y += 96) ctx.fillRect(250, y, 12, 54);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCurbTexture(theme) {
  const c = makeCanvas(64, 128), ctx = c.getContext('2d');
  ctx.fillStyle = theme.curbA; ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = theme.curbB; ctx.fillRect(0, 64, 64, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(0, 0, 10, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 46);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTableTexture(theme) {
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    ctx.fillStyle = (x + y) % 2 === 0 ? theme.tileLight : theme.tileAlt;
    ctx.fillRect(x * 128, y * 128, 128, 128);
    ctx.strokeStyle = 'rgba(90,65,45,0.08)'; ctx.lineWidth = 3;
    ctx.strokeRect(x * 128 + 1.5, y * 128 + 1.5, 125, 125);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(22, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodTexture() {
  const c = makeCanvas(256, 256), ctx = c.getContext('2d');
  ctx.fillStyle = '#D7A874'; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130,82,36,0.10)' : 'rgba(255,232,196,0.10)';
    ctx.fillRect(0, (i / 40) * 256, 256, 6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCheckerTexture(cols = 8, rows = 2) {
  const c = makeCanvas(256, 64), ctx = c.getContext('2d');
  const cw = 256 / cols, ch = 64 / rows;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    ctx.fillStyle = (x + y) % 2 === 0 ? '#1E1610' : '#FFFDF8';
    ctx.fillRect(x * cw, y * ch, cw, ch);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBannerTexture(title = 'START / FINISH') {
  const c = makeCanvas(512, 128), ctx = c.getContext('2d');
  const isChev = title === '>>>';
  ctx.fillStyle = isChev ? '#1E1610' : '#FFF8EE'; ctx.fillRect(0, 0, 512, 128);
  if (!isChev) for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#E63946' : '#FFF8EE';
    ctx.fillRect(i * 32, 0, 32, 18); ctx.fillRect(i * 32, 110, 32, 18);
  }
  ctx.fillStyle = isChev ? '#FBBF24' : '#1E1610';
  ctx.font = isChev ? 'bold 88px system-ui,sans-serif' : 'bold 46px system-ui,sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 66);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBoostPadTexture() {
  const c = makeCanvas(128, 256), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#F59E0B'); g.addColorStop(0.5, '#FDE047'); g.addColorStop(1, '#FB923C');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 256);
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let y = 44; y < 240; y += 72) {
    ctx.beginPath(); ctx.moveTo(22, y + 26); ctx.lineTo(64, y - 10); ctx.lineTo(106, y + 26); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGiftBoxTexture() {
  const c = makeCanvas(128, 128), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 128, 128);
  g.addColorStop(0, '#FF6B9D'); g.addColorStop(0.5, '#FBBF24'); g.addColorStop(1, '#38BDF8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#FFFBEB'; ctx.fillRect(52, 0, 24, 128); ctx.fillRect(0, 52, 128, 24);
  ctx.fillStyle = '#1E1610'; ctx.font = 'bold 54px system-ui,sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 64, 68);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
