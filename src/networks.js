// Technical networks of the unit, drawn in the 3D model: where each fluid comes from in the plant
// room (26) or the electrical room (27), and which equipment it reaches. Supply pipes and cables run
// in the ceiling of the staff corridor (28) and of the sterilizer service zone (19), then drop to
// each machine. Drains run at floor level. The routes are indicative, the connections are those of
// the equipment's technical data.
import * as THREE from "three";
import { T } from "./text.js";

const Z = 2.6; // height of the ceiling services [m]
const CORRIDOR = 5.5; // centre line of the staff corridor
const SPINE = 29; // centre line of the sterilizer service zone
const EAST = 27.5; // items east of this line are reached through the service zone

// [key, colour, source (item code or plan point x, y), targets]
const NETS = [
  ["electricity", 0xf39c12, "SB", ["ST", "LT", "WD", "EW", "TW", "US", "EC", "PK", "BI", "DC", "OP", "RO", "SO", "CP", "AHU"]],
  ["softened", 0x8e6be0, "SO", ["WD", "EW", "TW", "ST", "SK", "US"]],
  ["treated", 0x16b5c8, "WT", ["WD", "EW", "ST"]],
  ["water", 0x2f6fe0, [29.2, 3.6], ["WD", "EW", "TW", "SK", "US", "HW", "EY", "SS", "SU", "KI", "BA", "RO", "SO"]],
  ["air", 0xd9b400, "CP", ["ST"]], // control air for the sterilizers only; drying stations use the hospital medical air
  ["drain", 0x8a6a4b, [31, 7.6], ["ST", "WD", "EW", "TW", "SK", "US", "HW", "EY", "SS", "SU", "KI", "BA", "RO"]],
  ["exhaust", 0x97a3b0, null, ["WD"]],
];

export const NET_KEYS = NETS.map(([k]) => k);
export const netColor = (k) => "#" + NETS.find(([n]) => n === k)[1].toString(16).padStart(6, "0");
export const netLabel = (k) => T.nets?.[k] || k;

export function buildNetworks(scene, P, equipment) {
  const groups = {};
  const where = (code) => equipment.filter((it) => it.code === code && !it.reserved && (!it.overhead || code === "AHU")); // the air handling units on the roof are fed too
  NETS.forEach(([key, color, source, targets], index) => {
    const g = new THREE.Group();
    g.visible = false;
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.1, emissive: color, emissiveIntensity: 0.25 });
    const floor = key === "drain";
    const z = floor ? 0.05 : Z;
    const radius = floor ? 0.055 : 0.04;
    const o = (index - 3) * 0.16; // each network keeps its own lane
    const dots = [];
    const tube = (points) => {
      const path = new THREE.CurvePath();
      for (let i = 1; i < points.length; i++) {
        if (points[i].distanceTo(points[i - 1]) < 0.01) continue;
        const s = new THREE.LineCurve3(points[i - 1], points[i]);
        path.add(s);
        g.add(new THREE.Mesh(new THREE.TubeGeometry(s, 1, radius, 8), material));
      }
      for (const p of points.slice(1, -1)) {
        const joint = new THREE.Mesh(new THREE.SphereGeometry(radius, 10, 8), material);
        joint.position.copy(p);
        g.add(joint);
      }
      return path;
    };
    const pulse = (path, reverse) => {
      const length = path.getLength();
      if (length < 0.5) return;
      const n = Math.max(1, Math.round(length / 4));
      for (let i = 0; i < n; i++) {
        const b = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.9, 12, 10), new THREE.MeshBasicMaterial({ color }));
        b.userData = { curve: path, t: i / n, reverse };
        g.add(b);
        dots.push(b);
      }
    };
    if (!source) {
      // Exhaust air: straight up from the machine to the roof.
      for (const it of targets.flatMap(where)) pulse(tube([P(it.x, it.y, it.high), P(it.x, it.y, 3.6)]));
    } else {
      const from = typeof source === "string" ? where(source)[0] : { x: source[0], y: source[1], high: 0 };
      const start = [P(from.x, from.y, floor ? 0.05 : from.high), P(from.x, from.y, z)];
      for (const it of targets.flatMap(where)) {
        const x = it.x + o * 0.5, y = it.y + o * 0.5;
        const end = floor ? 0.05 : it.overhead ? 3 : it.high; // the air handling units stand on the roof
        const route = it.x >= EAST
          ? [P(SPINE + o, from.y, z), P(SPINE + o, y, z), P(x, y, z)]
          : [P(from.x, CORRIDOR + o, z), P(x, CORRIDOR + o, z), P(x, y, z)];
        pulse(tube([...start, ...route, P(x, y, end)]), floor);
        // Where the network meets the machine.
        const tap = new THREE.Mesh(new THREE.SphereGeometry(radius * 2.2, 14, 10), material);
        tap.position.copy(P(x, y, end));
        g.add(tap);
      }
    }
    scene.add(g);
    groups[key] = { g, dots };
  });
  return groups;
}

export function moveNetworks(groups, dt) {
  let any = false;
  for (const { g, dots } of Object.values(groups)) {
    if (!g.visible) continue;
    any = true;
    for (const b of dots) {
      const u = b.userData;
      u.t = (u.t + dt * (1.2 / u.curve.getLength())) % 1;
      b.position.copy(u.curve.getPoint(u.reverse ? 1 - u.t : u.t));
    }
  }
  return any;
}
