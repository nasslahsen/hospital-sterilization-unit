import "@fontsource-variable/inter/opsz.css";
import "./style.css";
import "./pages.css";
import { registerSW } from "virtual:pwa-register";
import { $, $$, html, num, PLAN, LIST, area } from "./shared.js";
import { ZONES } from "./content.js";
import { LANG, setLang } from "./lang.js";
import { T } from "./text.js";
import { planSvg } from "./floor-plan.js";
import { showImage, closeImage, isOpen } from "./viewer.js";
import { STUDY } from "./study.js";
import "./sizing.js";

// A page left open across a new version asks for code files that are gone: reload once to get the new ones.
window.addEventListener("vite:preloadError", (e) => {
  if (sessionStorage.getItem("reloaded-for-update")) return;
  e.preventDefault();
  sessionStorage.setItem("reloaded-for-update", "1");
  location.reload();
});
window.addEventListener("load", () => setTimeout(() => sessionStorage.removeItem("reloaded-for-update"), 10000));
import "./credits.js";
import "./about.js";
import { homeSteps, openStep } from "./project.js";
import { pathHtml, wirePath } from "./path.js";
import { picture, nameOf, showMachinePage, leaveMachinePage } from "./equipment.js";

registerSW({ immediate: true });

// ---------------------------------------------------------------- header
const H = T.home, N = T.nav;
document.title = T.pageTitle;
$("#nav").innerHTML = `<button class="brand" data-go="home" aria-label="${N.home}"><img src="logo.svg" alt="" /><b>${N.brand}</b></button>
  <div class="links">${["project", "explore", "sizing", "equipment", "study"].map((k) => `<button data-go="${k}">${N[k]}</button>`).join("")}</div>
  <div class="lang" role="group" aria-label="${N.language}">${["en", "fr"].map((l) => `<button data-lang="${l}" class="${l === LANG ? "active" : ""}" aria-pressed="${l === LANG}">${l.toUpperCase()}</button>`).join("")}</div>`;

// ---------------------------------------------------------------- home
const TECHNICAL = [["service-zone", 19], ["plant-room", 26]];
const MACHINES = ["ST", "WD", "LT", "EW"];
const roomName = (n) => PLAN.rooms.find((r) => r.num === n).name.replace(/ \(.*\)$/, "");
// Rooms and floor area of each area, from the floor plan.
const zoneSize = (z) => { const r = PLAN.rooms.filter((x) => x.zone === z); return [r.length, r.reduce((s, x) => s + area(x.poly), 0)]; };
const initials = (name) => name.split(" ").map((w) => w[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join("");
$("#home").append(html(`<div class="home">
  <header class="h-hero">
    <img class="h-hero-img" src="img/rooms/sterile-store.webp" alt="">
    <div class="h-hero-text">
      <h1>${H.title}</h1>
      <p>${H.subtitle}</p>
      <div class="actions"><button class="cta" data-go="explore" data-tour>${H.tour}</button><button class="cta second" data-go="explore">${H.explore}</button></div>
    </div>
    <div class="h-figures">${H.figures.map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join("")}</div>
  </header>
  ${homeSteps()}
  <section class="h-unit">
    <h2>${H.unitTitle}</h2><p>${H.unitText}</p>
    <button class="h-building" data-go="explore" aria-label="${H.buildingLabel}"><img src="img/building.webp" alt="${H.buildingAlt}" loading="lazy"></button>
    <button class="cta" data-go="explore">${H.explore}</button>
  </section>
  <section class="h-band">
    <div class="h-head"><h2>${H.path}</h2><button class="link" data-go="explore" data-tour>${H.guidedTour}</button></div>
    ${pathHtml()}
  </section>
  <section class="h-band">
    <div class="h-head"><h2>${H.equipment}</h2><button class="link" data-go="equipment">${H.allEquipment}</button></div>
    <div class="h-machines">${MACHINES.map((c) => `<button data-machine="${c}" aria-label="${H.seeIn3d(T.machines[c])}">
      <span class="pic"><img src="${picture(c)}" alt="" loading="lazy"></span><b>${T.machines[c]}</b><small>${H.inUnit(LIST[c].quantity)}</small></button>`).join("")}</div>
  </section>
  <section class="h-band">
    <div class="h-head"><h2>${T.zones.technical}</h2></div>
    <div class="h-wide">${TECHNICAL.map(([f, room]) => `<button data-room="${room}"><img src="img/rooms/${f}.webp" alt="" loading="lazy"><span><b>${roomName(room)}</b><small>${H.see3d}</small></span></button>`).join("")}</div>
  </section>
  <section class="h-band">
    <div class="h-head"><h2>${H.areas}</h2><button class="link" data-go="plan">${H.floorPlan}</button></div>
    <div class="h-plan"><button class="plan-card" data-go="plan" aria-label="${H.openPlan}">${planSvg()}</button>
    <div class="h-areas">
      ${["dirty", "clean", "sterile"].map((z) => { const [n, a] = zoneSize(z); return `<button data-go="plan" style="--zone:${ZONES[z].color}"><i></i><b>${T.zones[z]}</b><span>${H.areaUse[z]}</span><small>${H.rooms(n, num(a))}</small></button>`; }).join("")}
    </div></div>
  </section>
  <section class="h-band h-tools">
    <button class="h-tool navy" data-go="sizing"><h2>${H.calcTitle}</h2><span>${H.calcText}</span><em class="cta">${H.calcButton}</em></button>
    <div class="h-tool light"><h2>${H.studyTitle}</h2><div class="h-study">${STUDY.map(([k]) => `<button data-go="${k}">${T.study[k]}</button>`).join("")}</div></div>
  </section>
  <footer class="h-foot">
    <div class="brandmark"><img src="logo.svg" alt=""><b>${N.brand}</b></div>
    <div class="people">${T.team.map(({ name, role }) => `<div class="person"><i>${initials(name)}</i><b>${name}</b><span>${role}</span></div>`).join("")}</div>
    <p>${T.school}<span class="dot"> · </span><button class="link" data-go="about">${T.about.title}</button> · <button class="link" data-go="credits">${T.credits.title}</button></p>
  </footer>
</div>`));
wirePath();

// ---------------------------------------------------------------- navigation
const studyIds = STUDY.map(([id]) => id);
let lastStudy = studyIds[0], loading = null;
// The 3D code is large, so it loads after the first screen is shown.
$("#loading").textContent = T.explore.loading;
const explore = () => (loading ??= import("./explore.js").then((m) => { $("#loading").hidden = true; $("#explore").classList.add("ready"); return m; }).catch((e) => {
  console.error(e);
  $("#loading").textContent = T.explore.failed;
}));

for (const id of studyIds) $(".p-hero", $(`#${id}`)).after(html(`<div class="tabs">${STUDY.map(([k, t]) => `<button data-go="${k}" class="${k === id ? "active" : ""}">${t}</button>`).join("")}</div>`));

let machine = "ST";
function show(name, code) {
  if (name === "machine" && code && !LIST[code]) { name = "equipment"; code = undefined; } // unknown code: the list of all equipment
  if (name === "study") name = lastStudy;
  if (code) machine = code;
  const inStudy = studyIds.includes(name);
  if (inStudy) lastStudy = name;
  if (!$("#" + name)?.classList.contains("screen")) name = "home";
  $$(".screen").forEach((s) => s.classList.toggle("active", s.id === name));
  $$("#nav [data-go]").forEach((b) => b.classList.toggle("active", b.dataset.go === name || (inStudy && b.dataset.go === "study") || (name === "machine" && b.dataset.go === "equipment")));
  if (inStudy) $(".tabs .active", $("#" + name)).scrollIntoView({ block: "nearest", inline: "center" });
  if (name === "explore") explore().then((m) => m?.show());
  if (name === "machine") document.title = `${showMachinePage(machine)} · ${T.pageTitle}`;
  else {
    leaveMachinePage();
    const label = name === "home" ? "" : T.study[name] || T.nav[name] || (name === "credits" ? T.credits.title : name === "about" ? T.about.title : "");
    document.title = label ? `${label} · ${T.pageTitle}` : T.pageTitle;
  }
}
// Back and Forward return to where the visitor was on the page.
const keepScroll = () => { const s = $(".screen.active"); if (s && history.state) history.replaceState({ ...history.state, scroll: s.scrollTop }, ""); };
function go(name, code) {
  if (name === "machine" && code && !LIST[code]) { name = "equipment"; code = undefined; }
  const plan = name === "plan", target = plan ? "explore" : name === "study" ? lastStudy : name;
  keepScroll();
  show(target, code);
  $("#" + target).scrollTop = 0;
  const shown = plan ? "plan" : target;
  const url = target === "home" ? location.pathname : target === "machine" ? `?screen=machine&code=${machine}` : `?screen=${shown}`;
  if (history.state?.screen !== shown || history.state?.code !== code) history.pushState({ screen: shown, code: target === "machine" ? machine : undefined }, "", url);
  if (plan) { document.title = `${$('[data-view="plan"]').textContent} · ${T.pageTitle}`; explore().then((m) => m?.setView("plan")); }
}
addEventListener("popstate", (e) => {
  closeImage();
  const screen = e.state?.screen || "home";
  show(screen === "plan" ? "explore" : screen, e.state?.code);
  if (screen === "plan") explore().then((m) => m?.setView("plan"));
  const s = $(".screen.active");
  if (s) requestAnimationFrame(() => (s.scrollTop = e.state?.scroll || 0));
});
document.addEventListener("click", (e) => {
  const l = e.target.closest("[data-lang]");
  if (l) return setLang(l.dataset.lang);
  const b = e.target.closest("[data-go], [data-equipment], [data-machine], [data-room], [data-picture]");
  if (!b) return;
  const { go: to, equipment, machine: code, room, picture, title, tour, inside, step } = b.dataset;
  if (picture) return showImage(picture, title);
  if (code) return go("machine", code);
  go(to || "explore");
  if (step !== undefined) openStep(+step);
  if (room) explore().then((m) => { m?.setView("3d"); m?.selectRoom(+room, true); });
  if (equipment) explore().then((m) => { m?.setView("3d"); m?.selectEquipment(equipment, true); });
  if (tour !== undefined) explore().then((m) => { m?.setView("3d"); m?.startTour(); });
  if (inside !== undefined) explore().then((m) => { m?.setView("3d"); m?.goInside(+inside); });
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isOpen()) return closeImage();
  if (e.key === "Escape" && $("#machine").classList.contains("active")) return $("#machine .m-stage.photo [data-view=\"3d\"]")?.click(); // back from a photo to the 3D model
  if (!$("#explore").classList.contains("active") || e.target.matches("input")) return;
  if (e.key === "Escape") explore().then((m) => m?.closeTop());
  if (e.key === "ArrowRight") explore().then((m) => m?.moveTour(1));
  if (e.key === "ArrowLeft") explore().then((m) => m?.moveTour(-1));
});

const params = new URLSearchParams(location.search), start = params.get("screen") || "home";
show(start === "plan" ? "explore" : start, params.get("code"));
history.replaceState({ screen: start === "plan" ? "plan" : $(".screen.active").id, code: $("#machine").classList.contains("active") ? machine : undefined }, "", $("#equipment").classList.contains("active") && start === "machine" ? "?screen=equipment" : location.href);
if (start === "plan") { document.title = `${$('[data-view="plan"]').textContent} · ${T.pageTitle}`; explore().then((m) => m?.setView("plan")); }
else if (start !== "explore") setTimeout(explore, 400);
