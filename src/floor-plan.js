// The floor plan as SVG, drawn from the same data as the 3D model.
import { PLAN, LIST, box, inside, roomLabel } from "./shared.js";

export const W = PLAN.W, H = PLAN.H;
// Equipment with its centre, width, depth and height in metres.
export const equipment = [...PLAN.items, ...PLAN.overhead].map((it) => {
  const [x, y, w, l] = box(it.poly);
  return { ...it, x, y, w, l, high: Number(LIST[it.code].height_mm) / 1000 };
});
const FLOW_COLORS = { instruments: "#e0483b", trolley: "#f08f55", staff: "#0a57c4" };
const SCALE = 40; // pixels per metre
const points = (poly) => poly.map(([x, y]) => `${x},${H - y}`).join(" "); // y goes up, as on a drawing
const onFloor = equipment.filter((it) => !it.overhead);

const rooms = () => PLAN.rooms.map((r) => `<polygon class="p-room" data-num="${r.num}" points="${points(r.poly)}" fill="${r.color}"/>`).join("");
const lifts = () => PLAN.lifts.map((l) => `<polygon points="${points(l.poly)}" fill="${l.name.includes("Dirty") ? "#e07c71" : "#64a583"}"/>`).join("");
const walls = () => PLAN.walls.map(([x, y, u, v]) => `<rect class="p-wall" x="${x}" y="${H - v}" width="${u - x}" height="${v - y}"/>`).join("");
const items = () => onFloor.map((it) => `<polygon class="p-item${it.reserved ? " reserved" : ""}"${it.reserved ? "" : ` data-code="${it.code}"`} points="${points(it.poly)}"/>`).join("");

// Number and name of a room: the free place closest to its centre, away from walls and equipment.
const bounds = (poly) => { const [x, y, w, h] = box(poly); return [x - w / 2, y - h / 2, x + w / 2, y + h / 2]; };
const obstacles = [...onFloor.map((it) => bounds(it.poly)), ...PLAN.walls];
// Points along the flow lines (every 10 cm), so that no room name sits on a path.
const onPath = Object.values(PLAN.flows).flat().flatMap((l) => l.slice(1).flatMap((q, i) => {
  const p = l[i], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.1));
  return Array.from({ length: n + 1 }, (_, k) => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]);
}));
function placeLabel(r) {
  const [cx, cy, w, h] = box(r.poly), name = roomLabel(r);
  const free = (x, y, width, below) => {
    const c = [x - width / 2, y - below, x + width / 2, y + 0.48];
    return [[c[0], c[1]], [c[2], c[1]], [c[0], c[3]], [c[2], c[3]], [x, y]].every((q) => inside(q, r.poly)) && !obstacles.some((o) => c[0] < o[2] && c[2] > o[0] && c[1] < o[3] && c[3] > o[1])
      && !onPath.some(([px, py]) => px > c[0] - 0.12 && px < c[2] + 0.12 && py > c[1] - 0.12 && py < c[3] + 0.12);
  };
  for (const [withName, width, below] of [[true, Math.max(0.95, name.length * 0.25 + 0.15), 1.2], [false, 0.95, 0.48]]) {
    let best = null;
    for (let x = cx - w / 2 + 0.4; x <= cx + w / 2; x += 0.1) for (let y = cy - h / 2 + 0.4; y <= cy + h / 2; y += 0.1) {
      const d = Math.hypot(x - cx, y - cy - (withName ? 0.36 : 0));
      if ((!best || d < best[0]) && free(x, y, width, below)) best = [d, x, y];
    }
    if (best) return [best[1], best[2], withName ? name : ""];
  }
  return [...PLAN.place[r.num], ""];
}
let labels;
const roomLabels = () => (labels ??= PLAN.rooms.map((r) => {
  const [x, y, name] = placeLabel(r);
  return `<g class="p-label" transform="translate(${x} ${H - y})"><circle r="0.42"/><text dy="0.145">${r.num}</text>${name ? `<text class="name" dy="0.98">${name}</text>` : ""}</g>`;
}).join(""));
const svg = ([x, y, w, h], cls, body) => `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="${x} ${y} ${w} ${h}" width="${w * SCALE}" height="${h * SCALE}">${body}</svg>`;

export const planSvg = () => svg([-2.6, -0.4, W + 5.2, H + 0.8], "plan", `
  <defs>${Object.entries(FLOW_COLORS).map(([k, c]) => `<marker id="arrow-${k}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 10 5 0 10z" fill="${c}"/></marker>`).join("")}</defs>
  ${rooms()}${lifts()}${walls()}${items()}
  ${Object.entries(PLAN.flows).map(([k, lines]) => `<g class="p-flow" data-flow="${k}" stroke="${FLOW_COLORS[k]}" display="none">${lines.map((l) => `<polyline points="${points(l)}" marker-end="url(#arrow-${k})"/>`).join("")}</g>`).join("")}
  ${roomLabels()}`);

// ---------------------------------------------------------------- plan with dimensions (in metres), doors and equipment codes
const door = ({ x, y, d, w, s }) => {
  const leaf = d === "h" ? [x, y + s * w] : [x + s * w, y], stop = d === "h" ? [x + w, y] : [x, y + w];
  const turn = (d === "h") === s > 0 ? 1 : 0;
  return `<path class="p-door" d="M${x} ${H - y}L${leaf[0]} ${H - leaf[1]}A${w} ${w} 0 0 ${turn} ${stop[0]} ${H - stop[1]}"/>`;
};
// A row of dimensions: positions along one axis, at a given place on the other.
const dimensions = (horizontal, at, stops) => stops.map((a, i) => {
  const p = horizontal ? [a, H - at] : [at, H - a];
  const tick = `<path d="M${p[0] - 0.15} ${p[1] + 0.15}l.3 -.3"/>`;
  if (!i) return tick;
  const b = stops[i - 1], q = horizontal ? [b, H - at] : [at, H - b], x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2;
  return `${tick}<path d="M${q}L${p}"/><text ${horizontal ? `x="${x}" y="${y - 0.2}"` : `transform="translate(${x - 0.2} ${y}) rotate(-90)"`}>${+(Math.abs(a - b).toFixed(2))}</text>`;
}).join("");
export const dimensionedSvg = () => svg([-4.4, -1.6, W + 9, H + 3.4], "plan drawing", `
  ${rooms()}${lifts()}${walls()}
  ${PLAN.doors.map((d) => `<rect x="${d.d === "h" ? d.x : d.x - 0.13}" y="${H - (d.d === "h" ? d.y + 0.13 : d.y + d.w)}" width="${d.d === "h" ? d.w : 0.26}" height="${d.d === "h" ? 0.26 : d.w}" fill="#fff"/>${door(d)}`).join("")}
  ${items()}
  ${onFloor.map((it) => { const size = Math.min(0.42, Math.min(it.w, it.l) * 0.8, Math.max(it.w, it.l) * 0.42); return `<text class="p-code" style="font-size:${size}px" transform="translate(${it.x} ${H - it.y})${it.l > it.w * 1.6 ? " rotate(-90)" : ""}" dy="${size * 0.36}">${it.code}</text>`; }).join("")}
  <g class="p-dimensions">
    ${dimensions(true, 25.9, [0, 6, 14, 18, 21, 24])}${dimensions(true, 34.7, [24, 28, 30, 35, 44])}
    ${dimensions(true, -0.8, [0, 6, 10.5, 16, 20, 23.5, 26.6, 28, 34, 38])}
    ${dimensions(false, -3, [0, 4.5, 6.5, 9, 17, 19.5, 25])}${dimensions(false, 47.6, [9, 24, 30])}
  </g>`);
