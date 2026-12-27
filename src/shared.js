// Small helpers and the data files used by every screen.
import { T } from "./text.js";
import LICENCES from "../licences.json";
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const html = (text) => { const t = document.createElement("template"); t.innerHTML = text.trim(); return t.content.firstElementChild; };
export const num = (n, d = 0) => n.toLocaleString(T.locale, { minimumFractionDigits: d, maximumFractionDigits: d });

const read = (file) => fetch(`data/${file}`).then((r) => { if (!r.ok) throw new Error(`${file}: ${r.status}`); return r; });
// Splits a CSV line, keeping commas that are inside quotes.
const cells = (line) => line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((v) => v.replace(/^"|"$/g, "").replace(/""/g, '"'));
export async function csv(file) {
  const [head, ...lines] = (await (await read(file)).text()).trim().split(/\r?\n/).map(cells);
  return lines.map((l) => Object.fromEntries(head.map((k, i) => [k, l[i]])));
}

export const PLAN = await read("floor-plan.json").then((r) => r.json());
// Room names and plan labels of the chosen language (English ones are in the data file).
if (T.rooms) for (const r of PLAN.rooms) r.name = T.rooms[r.num] ?? r.name;
if (T.labels) Object.assign(PLAN.labels, T.labels);
export const LIST = Object.fromEntries((await csv("equipment.csv")).map((e) => [e.code, e]));
export const ROOM = Object.fromEntries(PLAN.rooms.map((r) => [r.num, r]));

export const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;
// Centre and size of the box around a polygon: [x, y, width, depth].
export function box(poly) {
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return [(x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0];
}
export function inside([x, y], poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
export const shortName = (name) => name.split(/,| \(/)[0];
export const roomLabel = (r) => { const n = PLAN.labels[r.num] || shortName(r.name); return n === n.toUpperCase() && n.length > 4 ? n[0] + n.slice(1).toLowerCase() : n; }; // short acronyms such as ATNC stay in capitals

// Table: headings and rows. "right" lists the number columns, "total" makes the last row stand out.
export const table = (heads, rows, { right = [], cls = "", total = false } = {}) => {
  const n = (i) => (right.includes(i) ? ' class="n"' : "");
  return `<div class="table"><table class="${cls}"><thead><tr>${heads.map((t, i) => `<th${n(i)}>${t}</th>`).join("")}</tr></thead><tbody>${rows.map((l, k) =>
    `<tr${total && k === rows.length - 1 ? ' class="total"' : ""}>${l.map((c, i) => `<td${n(i)}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
};
export const figures = (list) => `<div class="figures">${list.map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join("")}</div>`;

// Search text without case or accents, so "sterilise" finds "Stérilisateur".
export const plain = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// The build (mode "public") shows only the team's own pictures and the photos
// whose licence or written permission allows publishing (licences.json).
export const PUBLIC = import.meta.env.MODE === "public";
export const allowed = (path) => !PUBLIC || LICENCES.own.some((p) => path === p || (p.endsWith("/") && path.startsWith(p))) || LICENCES.photos[path]?.publish === true;
