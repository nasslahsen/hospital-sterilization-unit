// The pages of the study: design, services, standards, costs, qualification, schedule, assumptions.
// Their texts are in src/text/study-en.js and study-fr.js; the figures are the same in both.
import { $, html, num, csv, table, figures, PLAN, area } from "./shared.js";
import { ZONES } from "./content.js";
import { T } from "./text.js";

const X = T.pages;
export const STUDY = ["design", "services", "standards", "costs", "qualification", "schedule", "assumptions"].map((k) => [k, X[k].title]);
// Each page opens on one of the unit's renders.
const HERO = { design: "rooms/overview", services: "rooms/plant-room", standards: "rooms/washing", costs: "building", qualification: "rooms/sterilizers", schedule: "rooms/reception", assumptions: "rooms/sterile-store" };
const page = (id, title, body) => $(`#${id}`).append(html(`<div class="s-page"><header class="p-hero" style="background-image:url(img/${HERO[id]}.webp)"><div><h1>${title}</h1></div></header><div class="page">${body}</div></div>`));
const swatch = (z) => `<span class="swatch"><i style="background:${z.color}"></i>${z.name}</span>`;

// ---------------------------------------------------------------- design
{
  const D = X.design;
  const zones = Object.entries(ZONES).map(([k, z]) => { const r = PLAN.rooms.filter((q) => q.zone === k); return [z, r.length, r.reduce((t, q) => t + area(q.poly), 0)]; }).sort((a, b) => b[2] - a[2]);
  const total = zones.reduce((t, z) => t + z[2], 0);
  page("design", D.title, `
  <div class="tiles two">${D.pictures.map(([f, t, room]) => `<button data-room="${room}"><img src="img/${f}.webp" alt="${t}" loading="lazy"><b>${t}</b></button>`).join("")}</div>
  <h2>${D.areas}</h2>
  ${table(D.areaHeads, [...zones.map(([z, n, a]) => [swatch(z), n, num(a, 1), num((a / total) * 100, 1)]), [X.total, PLAN.rooms.length, num(total, 1), D.hundred]], { right: [1, 2, 3], total: true })}
  <h2>${D.hbn}</h2>
  ${table(D.hbnHeads, [...D.hbnRows, [...D.project, num(total, 1)]], { right: [4], total: true })}
  <h2>${D.entrances}</h2>
  ${table(D.entranceHeads, D.entranceRows, { right: [2] })}
  <h2>${D.finishes}</h2>
  ${table(D.finishHeads, D.finishRows)}
  <h2>${D.comfort}</h2>
  ${figures(D.comfortFigures)}`);
}

// ---------------------------------------------------------------- services
{
  const S = X.services;
  const pressures = [[-15, "dirty"], [30, "clean"], [15, "sterile"], [0, "staff"]];
  const air = [["10", 119, 20, 7140], ["18, 22", 217, 20, 13020], ["23, 25", 153, 20, 9180], ["11, 12, 14, 20, 21, 38", 55.5, 20, 3330], ["13, 16, 24, 39", 72, 10, 2160], ["2", 112, 10, 3360], [S.dirtyRooms, 137, 10, 4110]];
  const power = [[3, 157.5, 157.5], [2, 180, 90], [3, 66.9, 66.9], ["", 44.1, 44.1], [1, 39, 39], ["", 29.4, 29.4], ["", 17.8, 17.8], [11, 7, 7], [1, 19.7, 2.4]];
  const px = 4; // pixels per pascal
  page("services", S.title, `
  <div class="cards">${S.systems.map(([t, v, a]) => `<div class="card"><h3>${t}</h3><b>${v}</b><span>${a}</span></div>`).join("")}</div>
  <h2>${S.pressure}</h2>
  <div class="card pressures">${pressures.map(([p, z], i) => `<div class="level">
      <div class="up"><b>${p >= 0 ? `${p > 0 ? "+" : ""}${p} Pa` : ""}</b><i style="background:${ZONES[z].color};height:${Math.max(p, 0) * px}px"></i></div>
      <div class="down"><i style="background:${ZONES[z].color};height:${Math.max(-p, 0) * px}px"></i><b>${p < 0 ? `−${-p} Pa` : ""}</b></div>
      <span>${S.pressures[i]}</span></div>`).join("")}</div>
  <h2>${S.air}</h2>
  ${table(S.airHeads, [...air.map(([b, c, d, e], i) => [S.airRows[i], b, num(c, 1), d, num(e)]), [X.total, "", S.airTotal, "", num(42300)]], { right: [2, 3, 4], total: true })}
  <h2>${S.water}</h2>
  ${table(S.waterHeads, S.waterRows, { cls: "even" })}
  <h2>${S.power}</h2>
  ${table(S.powerHeads, [...power.map(([b, c, d], i) => [S.powerRows[i], b, num(c, 1), num(d, 1)]), [X.total, "", "561", "454"]], { right: [1, 2, 3], total: true })}`);
}

// ---------------------------------------------------------------- standards
{
  const N = X.standards;
  page("standards", N.title, `
  <h2>${N.steps}</h2>${table(N.stepHeads, N.stepRows, { cls: "thirds" })}
  <h2>${N.law}</h2>${table(N.lawHeads, N.lawRows, { cls: "thirds" })}
  <h2>${N.fire}</h2>${figures(N.fireFigures)}`);
}

// ---------------------------------------------------------------- costs, in millions (M MAD) or thousands (k MAD) of dirhams
{
  const C = X.costs;
  const works = await csv(C.works), running = (await csv(C.running)).filter((r) => r.mad_per_year);
  const lots = [...new Set(works.map((w) => w.lot))];
  const sum = (list, key) => list.reduce((t, w) => t + (+w[key] || 0), 0);
  const items = running.map((r) => [r.item, +r.mad_per_year, +r.kwh_per_year]).sort((a, b) => b[1] - a[1]);
  const total = items.reduce((t, i) => t + i[1], 0), energy = items.reduce((t, i) => t + i[2], 0);
  page("costs", C.title, `
  ${figures(C.figures)}
  <h2>${C.machines}</h2>
  ${table(C.machineHeads, [...C.machineRows, [X.total, "", "", "", C.machineTotal]], { right: [2, 3, 4], total: true })}
  <p>${C.note}</p>
  <h2>${C.building}</h2>
  ${table(C.buildingHeads, [...lots.map((lot) => { const w = works.filter((x) => x.lot === lot), v = sum(w, "amount_mad") / 1000; return [lot, w[0].title, v ? num(v) : C.onQuote]; }), [X.total, "", num(sum(works, "amount_mad") / 1000)]], { right: [2], total: true })}
  <details><summary>${C.quantities}</summary>${table(C.quantityHeads, works.map((w) => [w.lot, w.work, `${num(+w.quantity)} ${w.unit}`]), { right: [2] })}</details>
  <h2>${C.runningTitle}</h2>
  ${table(C.runningHeads, [...items.map(([t, d, k]) => [t, `<i class="bar" style="width:${(d / items[0][1]) * 100}%"></i>`, k ? num(k / 1000) : "", num(d / 1000)]), [X.total, "", num(energy / 1000), num(total / 1000)]], { right: [2, 3], total: true, cls: "bars" })}`);
}

// ---------------------------------------------------------------- qualification
{
  const Q = X.qualification;
  const dot = (rows) => rows.map((r) => r.map((c) => (c === 1 ? "●" : c === 0 ? "" : c)));
  page("qualification", Q.title, `
  <h2>${Q.sterilizers}</h2>${table(Q.heads, dot(Q.sterilizerRows), { cls: "tests" })}
  <h2>${Q.washers}</h2>${table(Q.heads, dot(Q.washerRows), { cls: "tests" })}
  <h2>${Q.maintenance}</h2>${table(Q.maintenanceHeads, Q.maintenanceRows)}`);
}

// ---------------------------------------------------------------- schedule
{
  const P = X.schedule;
  const colors = ["#0a57c4", "#8794a5", "#e8804a", "#2f9e6e", "#6d5bd0"];
  const tasks = [[0, 0, 2], [0, 2, 4], [0, 4, 5], [1, 5, 8], [1, 8, 11], [2, 8, 12], [2, 11, 16], [3, 11, 15], [3, 15, 17], [4, 17, 19], [4, 18, 20]];
  page("schedule", P.title, `
  ${figures(P.figures)}
  <div class="gantt">
    <div class="months"><span></span><div>${[0, 4, 8, 12, 16, 20].map((m) => `<i style="left:${m * 5}%">${m}</i>`).join("")}</div></div>
    ${tasks.map(([p, a, b], i) => `<div class="task"><span>${P.tasks[i]}</span><div><i style="left:${a * 5}%;width:${(b - a) * 5}%;background:${colors[p]}"></i></div></div>`).join("")}
  </div>
  <div class="zones">${P.phases.map((name, i) => swatch({ name, color: colors[i] })).join("")}</div>
  <h2>${P.confirm}</h2>
  ${table(P.confirmHeads, P.confirmRows, { right: [2] })}`);
}

// ---------------------------------------------------------------- assumptions
{
  const A = X.assumptions;
  page("assumptions", A.title, Object.entries(A.groups).map(([g, l]) => `<h2>${g}</h2>${table(A.heads, l, { cls: "thirds" })}`).join(""));
}
