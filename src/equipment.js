// Equipment: a list of cards by family, and one page per kind of equipment with its 3D model.
import { $, $$, html, num, shortName, LIST, PLAN, box, inside, plain } from "./shared.js";
import { EQUIPMENT, FAMILIES, ZONES } from "./content.js";
import { T } from "./text.js";
import { market, wireMarket, MARKET, PHOTOS } from "./compare.js";
import { GALLERY, WHITE } from "./photos.js";

const E = T.equip;
const PICTURES = new Set(["ST", "LT", "WD", "EW", "TW", "EC", "PK", "SH", "TR", "WL", "TT", "CR", "SK", "TB", "HB", "RO", "WT"]);
export const picture = (code) => (PICTURES.has(code) ? `img/machines/${code}.webp` : "");
export const nameOf = (code) => T.names?.[code] || EQUIPMENT[code]?.name || shortName(LIST[code].name);
const MODELS = { WL: "Getinge 86 series", RO: "Whitewater ThermoSAN C" };
const size = (e) => (/\d/.test(e.size_mm) ? e.size_mm.split(/\s*x\s*/).map((v) => num(+v)).join(" × ") : "");
const familyOf = (code) => FAMILIES.findIndex(([, codes]) => codes.includes(code));
// Rooms where the item stands, from the floor plan.
const roomsOf = (code) => [...new Set(PLAN.items.filter((it) => it.code === code && !it.reserved).map((it) => {
  const [x, y] = box(it.poly);
  return PLAN.rooms.find((r) => inside([x, y], r.poly))?.num;
}).filter(Boolean))].sort((a, b) => a - b);
export const ROOM_PICTURES = { 1: "reception", 2: "washing", 10: "packing", 18: "sterilizers", 19: "service-zone", 22: "unloading", 23: "sterile-store", 24: "distribution", 26: "plant-room" };

// The 3D code is large: pictures made from the models come once it is loaded.
let viewer = null;
const models = () => (viewer ??= import("./machine-viewer.js"));
const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f) : setTimeout(f, 16));
const fillStills = (root) => models().then(({ snapshot }) => {
  const todo = $$("img[data-still]", root);
  const next = () => {
    const img = todo.shift();
    if (!img) return;
    const url = snapshot(img.dataset.still);
    if (url) { img.src = url; img.removeAttribute("data-still"); img.closest(".pic")?.classList.add("ready"); }
    idle(next);
  };
  next();
});
const pic = (code) => picture(code)
  ? `<span class="pic ready"><img src="${picture(code)}" alt="" loading="lazy"></span>`
  : `<span class="pic"><img data-still="${code}" alt=""><i>${code}</i></span>`;
const card = (code) => `<button class="e-card" data-machine="${code}">${pic(code)}<b>${nameOf(code)}</b><small>${E.count(LIST[code].quantity)}</small></button>`;

// ---------------------------------------------------------------- list
const all = FAMILIES.flatMap(([, codes]) => codes).filter((c) => LIST[c]);
let family = -1, query = "";
$("#equipment").append(html(`<div class="e-page">
  <header class="p-hero" style="background-image:url(img/rooms/washing.webp)"><div><h1>${E.title}</h1><p>${E.subtitle(all.length)}</p></div></header>
  <div class="e-bar">
    <div class="chips">${[E.all, ...T.familiesShort].map((f, i) => `<button data-family="${i - 1}" class="${i ? "" : "active"}">${f}</button>`).join("")}</div>
    <input class="search" type="search" placeholder="${E.search}" aria-label="${E.search}">
  </div>
  <div id="list"></div>
</div>`));
function showList() {
  const q = query.toLowerCase();
  const groups = FAMILIES.map(([, codes], i) => [i, codes.filter((c) => LIST[c] && (family < 0 || family === i) && plain(`${c} ${LIST[c].name} ${nameOf(c)} ${T.aliases?.[c] || ""}`).includes(plain(q)))]).filter(([, l]) => l.length);
  $("#list").innerHTML = groups.map(([i, l]) => `<section><h2>${T.families[i]}</h2><div class="e-grid">${l.map(card).join("")}</div></section>`).join("") || `<p class="empty">${E.nothing}</p>`;
  fillStills($("#list"));
}
$("#equipment .chips").addEventListener("click", (e) => {
  const b = e.target.closest("[data-family]");
  if (!b) return;
  family = +b.dataset.family;
  $$("#equipment .chips button").forEach((x) => x.classList.toggle("active", x === b));
  showList();
});
$("#equipment .search").addEventListener("input", (e) => { query = e.target.value.trim(); showList(); });
showList();

// ---------------------------------------------------------------- one page per kind of equipment
let stop = null;
const rows = (list) => `<table class="specs">${list.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("")}</table>`;
export function showMachinePage(code) {
  if (!LIST[code]) code = "ST";
  leaveMachinePage();
  const e = T.machinesText?.[code] ? { ...EQUIPMENT[code], ...T.machinesText[code] } : EQUIPMENT[code];
  const l = LIST[code], f = familyOf(code);
  const model = e?.model || MODELS[code];
  const own = !e?.specs?.length;
  const data = [model && [E.model, model], [E.quantity, e?.quantity || l.quantity], own && size(l) && [E.size, `${size(l)} mm`], own && +l.height_mm && [E.height, `${num(+l.height_mm)} mm`], ...(e?.specs || [])].filter(Boolean);
  const standards = e?.standards?.length ? e.standards : l.standard ? [l.standard] : [];
  const rooms = e?.rooms || roomsOf(code);
  const others = FAMILIES[f][1].filter((c) => c !== code && LIST[c]).slice(0, 4);
  const tabs = [["m-data", E.data], e?.supplies?.length && ["m-supplies", E.supplies], standards.length && ["m-standards", E.standards], rooms.length && ["m-rooms", E.where], MARKET[code] && ["m-market", E.market]].filter(Boolean);
  const page = $("#machine");
  page.innerHTML = `<div class="m-page">
    <header class="m-hero">
      <div class="m-text">
        <nav class="crumbs"><button data-go="equipment">${E.title}</button><span>${T.families[f]}</span></nav>
        <h1>${nameOf(code)}</h1>
        ${e?.summary ? `<p>${e.summary}</p>` : model ? `<p>${model}</p>` : ""}
        <div class="m-figures"><div><b>${l.quantity}</b><span>${E.inUnitLabel}</span></div>${size(l) ? `<div><b>${size(l)}</b><span>${E.sizeMm}</span></div>` : ""}${+l.height_mm ? `<div><b>${num(+l.height_mm)}</b><span>${E.heightMm}</span></div>` : ""}</div>
        <div class="actions"><button class="cta" data-equipment="${code}">${E.see}</button></div>
      </div>
      <div class="m-stage"><div class="m-3d"></div><img class="m-photo" src="img/machines/start/${code}.webp" alt="${nameOf(code)}" onerror="this.remove()"><img class="m-shot" alt="">${thumbs(code)}<span class="m-hint">${E.drag}</span></div>
    </header>
    ${tabs.length > 1 ? `<div class="m-tabs">${tabs.map(([id, t]) => `<button data-anchor="${id}">${t}</button>`).join("")}</div>` : ""}
    <div class="m-body">
      <section class="m-two"><div id="m-data"><h2>${E.data}</h2>${rows(data)}</div>
        ${e?.supplies?.length ? `<div id="m-supplies"><h2>${E.supplies}</h2>${rows(e.supplies)}</div>` : ""}</section>
      ${standards.length ? `<section id="m-standards"><h2>${E.standards}</h2><div class="m-chips">${standards.map((s) => `<span>${s}</span>`).join("")}</div>${e?.upkeep ? `<p class="m-upkeep">${e.upkeep}</p>` : ""}</section>` : ""}
      ${rooms.length ? `<section id="m-rooms"><h2>${E.where}</h2><div class="m-rooms">${rooms.map((n) => { const r = PLAN.rooms.find((x) => x.num === n); return `<button data-room="${n}" style="--zone:${ZONES[r.zone].color}">${ROOM_PICTURES[n] ? `<img src="img/rooms/${ROOM_PICTURES[n]}.webp" alt="" loading="lazy">` : `<i>${n}</i>`}<span><b>${n}. ${shortName(r.name)}</b><small>${T.zones[r.zone]}</small></span></button>`; }).join("")}</div></section>` : ""}
      ${market(code)}
      ${others.length ? `<section><h2>${E.same}</h2><div class="e-grid">${others.map(card).join("")}</div></section>` : ""}
    </div>
  </div>`;
  page.scrollTop = 0;
  wireMarket(code);
  fillStills(page);
  models().then(({ showMachine, hasModel }) => {
    if (!$("#machine").classList.contains("active") || !$("#machine .m-3d")) return;
    if (hasModel(code)) { stop = showMachine($("#machine .m-3d"), code); $("#machine .m-stage").classList.add("live"); }
    else $("#machine .m-stage").classList.add("flat");
  });
  return nameOf(code);
}
// Under the 3D view: the photo of the model kept in the study, then real photos of the equipment.
// One click shows a photo in place of the model; the 3D button brings the model back.
function thumbs(code) {
  const kept = MARKET[code]?.models.find((m) => m[2]);
  const own = kept && PHOTOS[`${kept[0]} ${kept[1]}`];
  const same = { "getinge-eds8": "ae-eds8-plus", "getinge-aquadis-56": "le-aquadis-56", "getinge-packing-1600": "table-conditionnement" }[own?.[0]];
  const list = [...(own ? [[`img/models/${own[0]}.webp`, true]] : []), ...(GALLERY[code] || []).filter(([f]) => f !== same).map(([f, , task]) => [`img/real/${f}.webp`, WHITE.has(f), task])];
  if (!list.length) return "";
  const still = picture(code);
  const label = (src, task) => (task ? E.tasks[task] : src.startsWith("img/models/") ? `${kept[0]} ${kept[1]}` : `${nameOf(code)}, photo`);
  return `<div class="m-thumbs"><button class="on" data-view="3d" aria-label="${E.view3d}">${still ? `<img src="${still}" alt="">` : `<img data-still="${code}" alt="">`}<b>3D</b></button>${list.map(([src, fit, task]) => `<button data-view="${src}" aria-label="${label(src, task)}"${fit ? ' class="fit"' : ""}${task ? ` data-cap="${E.tasks[task]}"` : ""}><img src="${src}" alt="" loading="lazy"></button>`).join("")}</div>`;
}
export function leaveMachinePage() { stop?.(); stop = null; }
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-anchor]");
  if (a) $("#" + a.dataset.anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const v = e.target.closest(".m-stage [data-view]");
  if (!v) return;
  const stage = v.closest(".m-stage"), shot = $(".m-shot", stage);
  for (const b of stage.querySelectorAll("[data-view]")) b.classList.toggle("on", b === v);
  let cap = $(".m-cap", stage);
  if (!cap) { cap = document.createElement("p"); cap.className = "m-cap"; stage.append(cap); }
  cap.textContent = v.dataset.cap || "";
  if (v.dataset.view === "3d") { stage.classList.remove("photo"); return; }
  shot.src = v.dataset.view;
  shot.classList.toggle("fit", v.classList.contains("fit"));
  stage.classList.add("photo");
});
