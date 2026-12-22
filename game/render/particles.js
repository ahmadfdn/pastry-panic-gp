// Lightweight pooled 3D particle bursts for drift sparks, boosts, spins and confetti.

import * as THREE from 'three';

const MAX_PARTICLES = 180;

export function createParticleSystem(scene) {
  const geo = new THREE.BoxGeometry(0.28, 0.14, 0.44);
  const pool = [];

  for (let i = 0; i < MAX_PARTICLES; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: '#FDE047', transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    scene.add(mesh);
    pool.push({
      mesh,
      mat,
      active: false,
      x: 0, y: 0, z: 0,
      vx: 0, vy: 0, vz: 0,
      life: 0,
      maxLife: 0.4,
      gravity: 14,
      scale: 1,
    });
  }

  let cursor = 0;

  function spawn(x, y, z, color, count = 8, spread = 8, up = 7, life = 0.55) {
    for (let i = 0; i < count; i++) {
      const p = pool[cursor];
      cursor = (cursor + 1) % MAX_PARTICLES;
      p.active = true;
      p.x = x;
      p.y = y;
      p.z = z;
      const angle = ((i / count) * Math.PI * 2) + (cursor * 0.37);
      const speed = spread * (0.45 + ((i * 29) % 10) / 15);
      p.vx = Math.cos(angle) * speed;
      p.vy = up * (0.5 + ((i * 17) % 10) / 14);
      p.vz = Math.sin(angle) * speed;
      p.life = life;
      p.maxLife = life;
      p.gravity = 16;
      p.scale = 0.9 + (i % 3) * 0.3;
      p.mat.color.set(color);
      p.mat.opacity = 1;
      p.mesh.visible = true;
      p.mesh.position.set(x, y, z);
    }
  }

  function emitConfetti(x, y, z) {
    const colors = ['#E63946', '#FBBF24', '#38BDF8', '#16A34A', '#EC4899', '#FFF8EE'];
    for (let i = 0; i < colors.length; i++) {
      spawn(x, y + 3.8, z, colors[i], 5, 10, 9.5, 1.25);
    }
  }

  function update(dt) {
    for (const p of pool) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);
      p.mesh.rotation.x += dt * 7;
      p.mesh.rotation.y += dt * 5;
      const ratio = p.life / p.maxLife;
      p.mat.opacity = ratio;
      p.mesh.scale.setScalar(p.scale * (0.4 + ratio * 0.7));
    }
  }

  function clear() {
    for (const p of pool) {
      p.active = false;
      p.mesh.visible = false;
    }
  }

  return { spawn, emitConfetti, update, clear };
}
