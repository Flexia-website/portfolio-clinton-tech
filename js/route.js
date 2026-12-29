import * as THREE from "three";
// shortest walk from a to b that keeps clear of the collision boxes
export function route(a, b, boxes, pad = .38, step = .25) {
  const x0 = Math.min(a.x, b.x) - 9, z0 = Math.min(a.z, b.z) - 9;
  const nx = Math.ceil((Math.abs(a.x - b.x) + 18) / step), nz = Math.ceil((Math.abs(a.z - b.z) + 18) / step);
  const free = (x, z) => Math.hypot(x - a.x, z - a.z) < .45 || Math.hypot(x - b.x, z - b.z) < .45 ||
    !boxes.some(c => x > c.minX - pad && x < c.maxX + pad && z > c.minZ - pad && z < c.maxZ + pad);
  const id = (x, z) => Math.round((z - z0) / step) * nx + Math.round((x - x0) / step);
  const at = i => new THREE.Vector3(x0 + (i % nx) * step, 0, z0 + Math.floor(i / nx) * step);
  const start = id(a.x, a.z), end = id(b.x, b.z), from = new Map([[start, start]]), queue = [start];
  for (let n = 0; n < queue.length && !from.has(end); n++) {
    const i = queue[n], cx = i % nx, cz = Math.floor(i / nx);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = cx + dx, z = cz + dz, j = z * nx + x;
      if (x < 0 || z < 0 || x >= nx || z >= nz || from.has(j)) continue;
      const q = at(j);
      if (free(q.x, q.z)) { from.set(j, i); queue.push(j); }
    }
  }
  if (!from.has(end)) return [a.clone(), b.clone()];
  const cells = [b.clone()];
  for (let i = from.get(end); i !== start; i = from.get(i)) cells.unshift(at(i));
  cells.unshift(a.clone());
  // drop the points he can walk straight past
  const clear = (p, q) => { for (let k = 0, m = Math.ceil(p.distanceTo(q) / .1); k <= m; k++) { const x = p.x + (q.x - p.x) * k / m, z = p.z + (q.z - p.z) * k / m; if (!free(x, z)) return false; } return true; };
  const out = [cells[0]];
  for (let i = 0; i < cells.length - 1;) { let j = cells.length - 1; while (j > i + 1 && !clear(cells[i], cells[j])) j--; out.push(cells[j]); i = j; }
  return out;
}
export function along(points, t, out) {
  let left = points.reduce((n, p, i) => i ? n + p.distanceTo(points[i - 1]) : 0, 0) * t;
  for (let i = 1; i < points.length; i++) {
    const d = points[i].distanceTo(points[i - 1]);
    if (left <= d || i === points.length - 1) {
      out.lerpVectors(points[i - 1], points[i], d ? Math.min(1, left / d) : 1);
      return Math.atan2(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z);
    }
    left -= d;
  }
}
