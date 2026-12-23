// Procedural Canvas albedo, bump and roughness textures for the sunlit bakery diorama.

import * as THREE from 'three';

function mk(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function createRoadTexture(theme) {
  const c = mk(512, 512), ctx = c.getContext('2d');
  ctx.fillStyle = theme.roadBase; ctx.fillRect(0, 0, 512, 512);
  // Subtle rubbered racing grooves + warm baked asphalt aggregate.
  const groove = ctx.createLinearGradient(0, 0, 512, 0);
  groove.addColorStop(0, 'rgba(0,0,0,0.12)'); groove.addColorStop(0.28, 'rgba(0,0,0,0.22)');
  groove.addColorStop(0.5, 'rgba(255,245,225,0.05)'); groove.addColorStop(0.72, 'rgba(0,0,0,0.22)');
  groove.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = groove; ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,248,232,0.08)' : 'rgba(15,10,8,0.14)';
    ctx.fillRect((i * 73) % 512, (i * 151) % 512, (i % 3) + 1, (i % 2) + 1);
  }
  ctx.fillStyle = theme.roadLine;
  ctx.fillRect(14, 0, 12, 512); ctx.fillRect(486, 0, 12, 512);
  ctx.fillStyle = 'rgba(255,245,220,0.78)';
  for (let y = 16; y < 512; y += 96) ctx.fillRect(250, y, 12, 54);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAsphaltBumpTexture() {
  const c = mk(256, 256), ctx = c.getContext('2d');
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const v = 90 + ((i * 53) % 85);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect((i * 41) % 256, (i * 97) % 256, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(4, 36);
  return tex;
}

export function createCurbTexture(theme) {
  const c = mk(64, 128), ctx = c.getContext('2d');
  ctx.fillStyle = theme.curbA; ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = theme.curbB; ctx.fillRect(0, 64, 64, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(0, 0, 10, 128);
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(56, 0, 8, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, 46);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTableTexture(theme) {
  const c = mk(512, 512), ctx = c.getContext('2d');
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    ctx.fillStyle = (x + y) % 2 === 0 ? theme.tileLight : theme.tileAlt;
    ctx.fillRect(x * 128, y * 128, 128, 128);
    ctx.strokeStyle = 'rgba(90,65,45,0.11)'; ctx.lineWidth = 4;
    ctx.strokeRect(x * 128 + 2, y * 128 + 2, 124, 124);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(22, 22);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodTexture() {
  const c = mk(256, 256), ctx = c.getContext('2d');
  ctx.fillStyle = '#D7A874'; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 48; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(120,72,28,0.12)' : 'rgba(255,235,200,0.12)';
    ctx.fillRect(0, (i / 48) * 256, 256, 5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCheckerTexture(cols = 8, rows = 2) {
  const c = mk(256, 64), ctx = c.getContext('2d');
  const cw = 256 / cols, ch = 64 / rows;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    ctx.fillStyle = (x + y) % 2 === 0 ? '#1E1610' : '#FFFDF8';
    ctx.fillRect(x * cw, y * ch, cw, ch);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBannerTexture(title = 'START / FINISH') {
  const c = mk(512, 128), ctx = c.getContext('2d');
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
  const c = mk(128, 256), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#EA580C'); g.addColorStop(0.5, '#FDE047'); g.addColorStop(1, '#F59E0B');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 256);
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let y = 44; y < 240; y += 72) {
    ctx.beginPath(); ctx.moveTo(22, y + 26); ctx.lineTo(64, y - 10); ctx.lineTo(106, y + 26); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGiftBoxTexture() {
  const c = mk(128, 128), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 128, 128);
  g.addColorStop(0, '#FF6B9D'); g.addColorStop(0.5, '#FBBF24'); g.addColorStop(1, '#38BDF8');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#FFFBEB'; ctx.fillRect(52, 0, 24, 128); ctx.fillRect(0, 52, 128, 24);
  ctx.strokeStyle = 'rgba(30,22,16,0.22)'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, 122, 122);
  ctx.fillStyle = '#1E1610'; ctx.font = 'bold 56px system-ui,sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 64, 68);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createNumberBadgeTexture(num, bg, fg) {
  const c = mk(64, 64), ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(32, 32, 28, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1E1610'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = fg; ctx.font = 'bold 36px system-ui,sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(num), 32, 35);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
