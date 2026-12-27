// Air treatment and building services in the 3D model. The quantities are those of the study's
// building costs (supply outlets, return grilles, lights, fire detectors, network sockets, badge
// readers, medical air outlets); where each one goes in a room is indicative.
import * as THREE from "three";

const DUCT = 3.2, CEILING = 2.97;
// Air handling units on the roof: the dirty one over the washing room, the clean one over the plant room.
const AHU = { dirty: [4.5, 10.8], clean: [31.1, 3.3] };
export const SERVICE_COUNTS = { supply: 97, extract: 82, lights: 196, fire: 46, sockets: 28, badges: 6, medair: 5 };
export const SERVICE_COLORS = { supply: 0x4fa3e0, extract: 0xe07aa5, pressure: 0x14284b, lights: 0xf5d76e, fire: 0xd8343f, sockets: 0x2456b3, badges: 0x334155, medair: 0xd9b400 };

const rect = (poly) => {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
// Shares a total between rooms in proportion to their weight, at least one each, by largest remainder.
function share(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const raw = weights.map((w) => Math.max(1, (total * w) / sum));
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
  for (let k = 0; left > 0; k++, left--) out[order[k % order.length]]++;
  const big = [...out.keys()].sort((a, b) => out[b] - out[a]);
  for (let k = 0; left < 0; k++) { const i = big[k % big.length]; if (out[i] > 1) { out[i]--; left++; } }
  return out;
}
// n points on an even grid inside a room.
function grid(r, n) {
  const w = r.x1 - r.x0, d = r.y1 - r.y0;
  const cols = Math.max(1, Math.round(Math.sqrt((n * w) / d))), rows = Math.ceil(n / cols);
  const pts = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols && pts.length < n; i++) pts.push([r.x0 + (w * (i + 0.5)) / cols, r.y0 + (d * (j + 0.5)) / rows]);
  return pts;
}

export function buildServices(scene, P, rooms, equipment, pressure, changes) {
  const groups = {};
  const make = (key) => { const g = new THREE.Group(); g.visible = false; scene.add(g); groups[key] = { g, dots: [] }; return groups[key]; };
  const mat = (key, extra = {}) => new THREE.MeshStandardMaterial({ color: SERVICE_COLORS[key], roughness: 0.5, ...extra });
  const where = (code) => equipment.filter((it) => it.code === code && !it.reserved && !it.overhead);
  const ventilated = rooms.filter((r) => changes(r.num));
  const area = (r) => { const b = rect(r.poly); return (b.x1 - b.x0) * (b.y1 - b.y0); };
  const weights = ventilated.map((r) => area(r) * changes(r.num));

  // Supply and extract ducts, one branch per room, with outlets on the ceiling.
  for (const [key, lane] of [["supply", 0], ["extract", 0.55]]) {
    const counts = share(SERVICE_COUNTS[key], weights);
    const { g, dots } = make(key);
    const m = mat(key, { emissive: SERVICE_COLORS[key], emissiveIntensity: 0.2 });
    const plate = new THREE.BoxGeometry(0.5, 0.03, 0.5);
    const z = DUCT + lane * 0.3;
    const segment = (a, b, size) => {
      const along = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + size;
      const box = new THREE.Mesh(new THREE.BoxGeometry(along ? len : size, size * 0.6, along ? size : len), m);
      box.position.copy(P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z));
      g.add(box);
    };
    ventilated.forEach((r, i) => {
      const b = rect(r.poly), cx = (b.x0 + b.x1) / 2 + lane, cy = (b.y0 + b.y1) / 2 + lane;
      const [ax, ay] = AHU[r.zone === "dirty" ? "dirty" : "clean"];
      const path = [[ax + lane, ay], [ax + lane, cy], [cx, cy]];
      for (let k = 1; k < path.length; k++) segment(path[k - 1], path[k], 0.3);
      // Air moving in the duct: towards the room for supply, back to the unit for extract.
      const curve = new THREE.CurvePath();
      for (let k = 1; k < path.length; k++) {
        if (Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]) < 0.01) continue;
        curve.add(new THREE.LineCurve3(P(...path[k - 1], z + 0.17), P(...path[k], z + 0.17)));
      }
      if (curve.curves.length && curve.getLength() > 0.5) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        dot.userData = { curve, t: (i * 0.37) % 1, reverse: key === "extract" };
        g.add(dot); dots.push(dot);
      }
      for (const [x, y] of grid(b, counts[i])) {
        const p = new THREE.Mesh(plate, m);
        p.position.copy(P(x, y, CEILING));
        g.add(p);
      }
    });
  }

  // Room pressure: shown in each room's number badge (see explore.js), this group only keeps the switch.
  make("pressure");

  // Ceiling lights, 1200 × 600, shared between all rooms by area.
  {
    const { g } = make("lights");
    const geo = new THREE.BoxGeometry(1.2, 0.03, 0.6);
    const m = new THREE.MeshStandardMaterial({ color: 0xfffbe8, emissive: 0xfff2b8, emissiveIntensity: 0.9 });
    const counts = share(SERVICE_COUNTS.lights, rooms.map(area));
    rooms.forEach((r, i) => { for (const [x, y] of grid(rect(r.poly), counts[i])) { const l = new THREE.Mesh(geo, m); l.position.copy(P(x, y, CEILING + 0.01)); g.add(l); } });
  }

  // Fire detectors: at least one in every room, the rest by area.
  {
    const { g } = make("fire");
    const geo = new THREE.CylinderGeometry(0.11, 0.13, 0.07, 18);
    const m = mat("fire");
    const counts = share(SERVICE_COUNTS.fire, rooms.map(area));
    rooms.forEach((r, i) => {
      const b = rect(r.poly);
      for (const [x, y] of grid(b, counts[i])) {
        const d = new THREE.Mesh(geo, m); d.position.copy(P(x + 0.3, y + 0.3, CEILING - 0.04)); g.add(d);
      }
    });
  }

  // Small boxes next to the equipment: network sockets for tracking, medical air outlets.
  const marks = (key, list, z, size) => {
    const { g } = make(key);
    const geo = new THREE.BoxGeometry(size, size, size), m = mat(key, { emissive: SERVICE_COLORS[key], emissiveIntensity: 0.3 });
    for (const [x, y] of list) { const s = new THREE.Mesh(geo, m); s.position.copy(P(x, y, z)); g.add(s); }
  };
  const at = (codes, n) => codes.flatMap(where).slice(0, n).map((it) => [it.x + it.w / 2 + 0.12, it.y]);
  const sockets = at(["PK", "OP", "DK", "ST", "WD", "TW", "LT", "EW", "BI"], SERVICE_COUNTS.sockets);
  for (const n of [1, 24, 22]) if (sockets.length < SERVICE_COUNTS.sockets) { const b = rect(rooms.find((r) => r.num === n).poly); sockets.push([b.x0 + 0.3, (b.y0 + b.y1) / 2]); }
  marks("sockets", sockets, 0.45, 0.16);
  marks("medair", at(["DR", "EC", "EW"], SERVICE_COUNTS.medair), 1.4, 0.2);
  // Badge readers: on both sides of the three staff airlocks.
  marks("badges", [9, 14, 21].flatMap((n) => { const b = rect(rooms.find((r) => r.num === n).poly); return [[b.x0 + 0.2, (b.y0 + b.y1) / 2], [b.x1 - 0.2, (b.y0 + b.y1) / 2]]; }), 1.3, 0.18);
  return groups;
}
