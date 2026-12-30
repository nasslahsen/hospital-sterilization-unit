// Sizing calculator: activity -> machines -> rooms -> cost, with the equations of the study.
import { $, html, num, table, figures, ROOM, area } from "./shared.js";
import { T } from "./text.js";
import { sizeUnit } from "./sizing-model.js";
import { DAY, arrivals, manyDays, simulateDay } from "./day-model.js";

const Z = T.pages.sizing;

// id, label, minimum, maximum, step, value of the study
const INPUTS = [
  ["ops", 2, 6, 0.5, 4],
  ["stu", 0.75, 2.5, 0.25, 1.5],
  ["fill", 0.6, 1, 0.05, 0.8],
  ["steam", 45, 75, 5, 60],
  ["wash", 30, 60, 5, 40],
  ["hours", 5, 10, 0.5, 7],
].map(([k, ...r], i) => [k, Z.inputs[i], ...r]);
const D = Z.day;
const DAY_INPUTS = [["at", D.when, 9, 19, 0.5, 14], ["stations", D.stations, 4, 10, 1, DAY.stations], ["pack", D.pack, 10, 40, 5, DAY.packTray]];
const PLACES = { sterilizers: 4, washers: 3 }; // places on the floor plan, the reserved one included
// Prices in M MAD: Rodez hospital paid €224,342 for two sterilizers (€1 = 11 MAD), a washer costs 78% of a
// sterilizer, and a STERRAD 100NX costs $135,000 ($1 = 10 MAD).
const PRICE = { sterilizer: 1.233881, washer: 0.962427, lowTemperature: 1.35 };
const BUILDING = [16.5, 20.5];

$("#sizing").append(html(`<div class="s-page"><header class="p-hero" style="background-image:url(img/rooms/sterilizers.webp)"><div><h1>${Z.title}</h1></div></header><div class="page">
  <div class="calculator">
    <div class="card inputs">${INPUTS.map(([k, l, a, b, s, v]) => `<div class="slider"><label for="p-${k}">${l}<b id="v-${k}"></b></label>
      <input type="range" id="p-${k}" min="${a}" max="${b}" step="${s}" value="${v}"></div>`).join("")}
      <button class="cta second" id="reset">${Z.reset}</button></div>
    <div class="results">
      <div class="card need"><small>${Z.need}</small><b id="r-need"></b></div>
      <div class="pair">
        <div class="card"><small>${Z.sterilizers}</small><b id="r-st"></b><div class="machines" id="m-st"></div><small id="t-st"></small></div>
        <div class="card"><small>${Z.washers}</small><b id="r-wd"></b><div class="machines" id="m-wd"></div><small id="t-wd"></small></div>
      </div>
      <div class="card key"><span class="swatch"><i class="on"></i>${Z.key[0]}</span><span class="swatch"><i class="backup"></i>${Z.key[1]}</span><span class="swatch"><i class="free"></i>${Z.key[2]}</span><span class="swatch"><i class="over"></i>${Z.key[3]}</span><div id="verdict"></div></div>
    </div>
  </div>
  <p>${Z.stuNote}</p>
  <h2>${D.title}</h2><p>${D.intro}</p>
  <div class="card day">
    <div class="day-cases">${D.cases.map((t, i) => `<button data-case="${i}" aria-pressed="${!i}">${t}</button>`).join("")}</div>
    <div class="day-inputs">${DAY_INPUTS.map(([k, l, a, b, s, v]) => `<div class="slider" id="s-${k}"><label for="p-${k}">${l}<b id="v-${k}"></b></label>
      <input type="range" id="p-${k}" min="${a}" max="${b}" step="${s}" value="${v}"></div>`).join("")}</div>
    <div id="day-chart"></div>
    <div class="key"><span class="swatch"><i class="on"></i>${D.key[0]}</span><span class="swatch"><i class="over"></i>${D.key[1]}</span><span class="swatch"><i class="stopped"></i>${D.key[2]}</span></div>
    <div id="day-verdict" aria-live="polite"></div>
  </div>
  <div id="day-figures"></div>
  <p class="day-note">${D.note}</p>
  <h2>${Z.activity}</h2><div id="activity"></div>
  <h2>${Z.space}</h2><div id="space"></div>
  <h2>${Z.cost}</h2><p>${Z.costNote}</p><div id="cost"></div>
  <h2>${Z.levels}</h2>
  ${table(Z.levelHeads, Z.levelRows, { right: [1, 2, 3], cls: "levels" })}
</div></div>`));

function update() {
  const v = Object.fromEntries(INPUTS.map(([k]) => [k, +$("#p-" + k).value]));
  INPUTS.forEach(([k, , , , step]) => ($("#v-" + k).textContent = num(v[k], (String(step).split(".")[1] || "").length)));
  const { theatres, need, steamCycles, washCycles, sterilizers, washers } = sizeUnit(v);
  $("#r-need").textContent = `${num(need, 1)} ${Z.stu}`;
  $("#r-st").textContent = sterilizers; $("#r-wd").textContent = washers;
  $("#t-st").textContent = Z.cycles(steamCycles, num((steamCycles * v.steam) / 60, 1));
  $("#t-wd").textContent = Z.cycles(washCycles, num((washCycles * v.wash) / 60, 1));
  const draw = (id, n, places) => ($(id).innerHTML = Array.from({ length: Math.max(n, places) }, (_, i) => `<i class="${i >= places ? "over" : i === n - 1 ? "backup" : i < n ? "on" : "free"}"></i>`).join(""));
  draw("#m-st", sterilizers, PLACES.sterilizers); draw("#m-wd", washers, PLACES.washers);
  const over = sterilizers > PLACES.sterilizers || washers > PLACES.washers;
  $("#verdict").className = over ? "bad" : "good";
  $("#verdict").textContent = over ? Z.over : sterilizers === PLACES.sterilizers ? Z.reserved : Z.fits;
  $("#activity").innerHTML = table(Z.activityHeads, [[Z.rooms10, Z.operations(num(10 * v.ops)), num(v.stu, 2), num(theatres, 1)], ...Z.otherRows, [T.pages.total, "", "", num(need, 1)]], { right: [2, 3], total: true });
  const n = Math.max(sterilizers, 3), w = Math.max(washers, 3);
  const rule = Z.rules(n), rooms = [[18, rule[0], 8.5 * n + 12.5], [19, rule[1], 5.5 * n + 6 * Math.ceil(n / 3)], [23, rule[2], 10 * n]];
  $("#space").innerHTML = table(Z.spaceHeads(n), rooms.map(([r, rule, m2]) => { const have = area(ROOM[r].poly); return [ROOM[r].name, rule, m2 > have ? `<b class="bad">${num(m2, 1)}</b>` : num(m2, 1), num(have, 1)]; }), { right: [2, 3] });
  const lines = [[Z.costRows[0], n, PRICE.sterilizer], [Z.costRows[1], w, PRICE.washer], [Z.costRows[2], 1, PRICE.lowTemperature]];
  const machines = lines.reduce((t, [, q, u]) => t + q * u, 0);
  $("#cost").innerHTML = table(Z.costHeads, [...lines.map(([t, q, u]) => [t, q, num(u, 2), num(q * u, 2)]), [T.pages.total, "", "", num(machines, 2)]], { right: [1, 2, 3], total: true })
    + figures([[`${num(machines, 2)} ${Z.mmad}`, Z.main], [`${num(BUILDING[0], 1)} ${Z.to} ${num(BUILDING[1], 1)} ${Z.mmad}`, Z.building], [`${num(BUILDING[0] + machines)} ${Z.to} ${num(BUILDING[1] + machines)} ${Z.mmad}`, Z.whole]]);
  drawDay(v, { sterilizers, washers });
}

// ---- A full day, load by load ----
let dayCase = 0;
const clock = (t) => D.time(Math.floor(t / 60) % 24, String(Math.floor(t % 60)).padStart(2, "0"));
const span = (t) => { const m = Math.round(t / 5) * 5; return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`; };
function drawDay(v, n) {
  const at = +$("#p-at").value * 60, stations = +$("#p-stations").value, packTray = +$("#p-pack").value;
  $("#s-at").hidden = !dayCase;
  $("#v-at").textContent = clock(at); $("#v-stations").textContent = stations; $("#v-pack").textContent = packTray;
  // the study installs at least three machines of each kind
  const input = { ...v, sterilizers: Math.max(n.sterilizers, 3), washers: Math.max(n.washers, 3) }, day = { ...DAY, stations, packTray };
  const stop = dayCase ? { kind: dayCase === 1 ? "sterilizer" : "washer", at } : null;
  const one = simulateDay(input, { stop, day }), normal = manyDays(input, { day }, 100), many = stop ? manyDays(input, { stop, day }, 100) : normal;
  const from = DAY.start, last = Math.max(...Object.values(one.machines).flat().flatMap((m) => m.loads.map((l) => l.end))), to = Math.ceil(last / 60) * 60;
  const x = (t) => `${((t - from) / (to - from)) * 100}%`, bar = (cls, a, b, text = "") => `<i class="${cls}" style="left:${x(a)};width:calc(${x(b)} - ${x(a)} - 2px)" title="${text}"></i>`;
  const row = (name, inner, cls = "") => `<div class="day-row ${cls}"><span>${name}</span><div>${inner}</div></div>`;
  const step = to - from > 14 * 60 ? 240 : 120, hours = [];
  for (let t = from; t < to - 20; t += step) hours.push(`<em style="left:${x(t)}">${clock(t)}</em>`);
  $("#day-chart").innerHTML = row(D.operations, arrivals(input, 1, day).map(([t]) => `<u style="left:${x(t)}"></u>`).join(""))
    + ["washer", "sterilizer"].map((kind) => one.machines[kind].map((m, i) => row(D[kind](i + 1), m.loads.map((l) => bar(l.lost ? "over" : "on", l.start, l.end, D.load(D[kind](i + 1), clock(l.start), clock(l.end), num(l.amount, 1)))).join("")
      + (m.stopped !== undefined && m.stopped < to ? bar("stopped", m.stopped, to, D.key[2]) : ""))).join("")).join("") + row("", hours.join(""), "axis");
  const [end, late] = many.end, ok = isFinite(end), delay = end - normal.end[0], lastOperations = DAY.start + DAY.theatreHours * 60;
  $("#day-verdict").className = !ok || (stop && delay >= 15) ? "bad" : stop ? "good" : "";
  $("#day-verdict").textContent = !ok ? D.unfinished : stop ? (delay < 15 ? D.same : D.later(span(delay))) : D.late(clock(end), span(end - lastOperations));
  $("#day-figures").innerHTML = figures([
    [ok ? clock(end) : D.never, D.figures[0] + (isFinite(late) ? `, ${D.usual(clock(late))}` : "")],
    ...(ok ? [[span(many.mean[0]), D.figures[1]], [span(many.slowest[0]), D.figures[2]]] : []),
  ]);
}
document.querySelectorAll("#sizing [data-case]").forEach((b) => (b.onclick = () => {
  dayCase = +b.dataset.case;
  document.querySelectorAll("#sizing [data-case]").forEach((o) => o.setAttribute("aria-pressed", o === b));
  update();
}));
DAY_INPUTS.forEach(([k]) => $("#p-" + k).addEventListener("input", update));
INPUTS.forEach(([k]) => $("#p-" + k).addEventListener("input", update));
$("#reset").onclick = () => { [...INPUTS, ...DAY_INPUTS].forEach(([k, , , , , v]) => ($("#p-" + k).value = v)); update(); };
update();
