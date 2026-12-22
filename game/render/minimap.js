// Crisp 2D Canvas minimap rendering route, shortcut bridge, finish bar and all 8 karts.

export function createMinimap(canvas) {
  const ctx = canvas.getContext('2d');
  let bounds = null;

  function computeBounds(world) {
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const fr of world.spline.frames) {
      if (fr.x < minX) minX = fr.x;
      if (fr.x > maxX) maxX = fr.x;
      if (fr.z < minZ) minZ = fr.z;
      if (fr.z > maxZ) maxZ = fr.z;
    }
    const pad = 18;
    minX -= pad;
    maxX += pad;
    minZ -= pad;
    maxZ += pad;
    const spanX = maxX - minX;
    const spanZ = maxZ - minZ;
    const size = Math.max(spanX, spanZ);
    bounds = {
      cx: (minX + maxX) * 0.5,
      cz: (minZ + maxZ) * 0.5,
      scale: (canvas.width - 18) / size,
    };
  }

  function mapPt(x, z) {
    return [
      canvas.width * 0.5 + (x - bounds.cx) * bounds.scale,
      canvas.height * 0.5 + (z - bounds.cz) * bounds.scale,
    ];
  }

  function draw(state, world) {
    if (!world) return;
    computeBounds(world);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Main track ribbon.
    ctx.beginPath();
    world.spline.frames.forEach((fr, i) => {
      const [px, py] = mapPt(fr.x, fr.z);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(30,22,16,0.28)';
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#FFF8EE';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Dashed amber shortcut bridge line.
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3;
    for (const sc of world.shortcuts) {
      const [ax, ay] = mapPt(sc.start.x, sc.start.z);
      const [bx, by] = mapPt(sc.end.x, sc.end.z);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
    ctx.restore();

    // Start/finish marker bar.
    const sf = world.spline.sampleAt(0);
    const [fx, fy] = mapPt(sf.x, sf.z);
    ctx.fillStyle = '#E63946';
    ctx.fillRect(fx - 4, fy - 4, 8, 8);

    // Rival karts first.
    for (const k of state.karts) {
      if (k.isPlayer) continue;
      const [kx, ky] = mapPt(k.x, k.z);
      ctx.beginPath();
      ctx.arc(kx, ky, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = k.body;
      ctx.fill();
      ctx.strokeStyle = '#1E1610';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Player chevron on top.
    const player = state.karts.find((k) => k.isPlayer);
    if (player) {
      const [px, py] = mapPt(player.x, player.z);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.atan2(Math.sin(player.heading), -Math.cos(player.heading)));
      ctx.beginPath();
      ctx.moveTo(0, -6.5);
      ctx.lineTo(5, 5);
      ctx.lineTo(0, 2.5);
      ctx.lineTo(-5, 5);
      ctx.closePath();
      ctx.fillStyle = '#E63946';
      ctx.fill();
      ctx.strokeStyle = '#FFF8EE';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  return { draw };
}
