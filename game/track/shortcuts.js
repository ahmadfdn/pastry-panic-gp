// Shortcut bridge geometry and detection shared by physics, AI and rendering.

export function buildShortcuts(spline) {
  const list = spline.def.shortcuts || [];
  return list.map((sc) => {
    const start = spline.sampleAt(sc.startS);
    const end = spline.sampleAt(sc.endS);
    const dx = end.x - start.x;
    const dz = end.z - start.z;
    const length = Math.hypot(dx, dz) || 1;
    const tx = dx / length;
    const tz = dz / length;
    const rx = -tz;
    const rz = tx;
    return {
      id: sc.id,
      label: sc.label,
      startS: sc.startS,
      endS: sc.endS,
      start,
      end,
      length,
      halfWidth: sc.halfWidth || 3.3,
      tx,
      tz,
      rx,
      rz,
      midX: (start.x + end.x) * 0.5,
      midY: Math.max(start.y, end.y) + 1.15,
      midZ: (start.z + end.z) * 0.5,
    };
  });
}

export function queryShortcut(shortcuts, x, z) {
  for (const sc of shortcuts) {
    const dx = x - sc.start.x;
    const dz = z - sc.start.z;
    const u = dx * sc.tx + dz * sc.tz;
    const v = dx * sc.rx + dz * sc.rz;
    if (u >= -1.0 && u <= sc.length + 0.6 && Math.abs(v) <= sc.halfWidth + 0.35) {
      const t = Math.max(0, Math.min(1, u / sc.length));
      // Smooth arched wooden spatula / biscuit bridge elevation.
      const baseH = sc.start.y + (sc.end.y - sc.start.y) * t;
      const archH = Math.sin(t * Math.PI) * 1.35;
      return {
        shortcut: sc,
        t,
        u,
        v,
        y: baseH + archH,
      };
    }
  }
  return null;
}
