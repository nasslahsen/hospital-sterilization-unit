// How the project was done: the job of a biomedical engineer, the questions asked first, the ten steps.
// Every figure comes from the final report; steps after the study are marked as planned.
import { $, $$, html, table, allowed } from "./shared.js";
import { T } from "./text.js";
import { MARKET } from "./compare.js";

const P = T.project;
const real = (f) => `img/real/${f}.webp`;
// A photo that may not be in this build gives way to one of the team's renders.
const pic = (photo, render) => (photo && allowed(real(photo)) ? real(photo) : `img/rooms/${render}.webp`);
const all = Object.values(MARKET).flatMap((m) => m.models);
const COMPARED = [new Set(all.map(([brand, name]) => `${brand} ${name}`)).size, new Set(all.map(([brand]) => brand)).size];

// Photo, render, page opened, planned after the study.
const STEPS = [
  ["operating-room", "reception", "sizing"],
  ["inspection-assemblage", "packing", "standards"],
  ["autoclave-chargement", "sterilizers", "sizing"],
  [null, "overview", "plan"],
  ["laveur-86-ambiance", "washing", "equipment"],
  ["steel-pipes", "plant-room", "services"],
  ["amb-mur-laveurs", "washing", "costs"],
  ["building-site", "service-zone", "schedule", true],
  ["autoclave-gss610h-ecran", "sterilizers", "qualification", true],
  ["laveur-86-chargement", "unloading", "qualification", true],
];
const ROLE = [["surgeon", "distribution"], ["autoclave-gss67h-ambiance", "sterilizers"], ["plan-drawing", "overview"], ["tracabilite-tdoc-inspection", "packing"]];
const step = (i) => ({ ...P.steps[i], src: pic(STEPS[i][0], STEPS[i][1]), to: STEPS[i][2], planned: STEPS[i][3] });
const list = STEPS.map((_, i) => step(i));

$("#project").append(html(`<div class="s-page">
  <header class="p-hero" style="background-image:url(${pic("plan-review", "overview")})"><div><h1>${P.title}</h1><p>${P.subtitle}</p></div></header>
  <div class="page j-body">
    <h2>${P.role}</h2>
    <p class="a-lead">${P.roleText}</p>
    <div class="j-role">${ROLE.map(([f, r], i) => `<figure><img src="${pic(f, r)}" alt="" loading="lazy"><figcaption><b>${P.roles[i][0]}</b><span>${P.roles[i][1]}</span></figcaption></figure>`).join("")}</div>
    <h2>${P.before}</h2>
    ${table(P.beforeHeads, P.beforeRows, { cls: "thirds" })}
    <h2 id="j-steps">${P.stepsTitle}</h2>
  </div>
  <div class="m-tabs j-bar" role="group" aria-label="${P.stepsTitle}">${list.map((s, i) => `<button data-j="${i}"><i>${i + 1}</i>${s.name}</button>`).join("")}</div>
  <div class="page j-steps">
    ${list.map((s, i) => `<section data-step-row="${i}">
      <button class="j-pic" data-go="${s.to}" aria-label="${s.link}"><img src="${s.src}" alt="" loading="lazy"></button>
      <div><small class="${s.planned ? "planned" : ""}">${s.planned ? P.planned : P.done}</small>
        <h3><i>${i + 1}</i>${s.name}</h3><p>${s.text}</p>
        <div class="j-figs">${(i === 4 ? COMPARED.map((n, k) => [n, s.figures[k]]) : s.figures).map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join("")}</div>
        <button class="cta second" data-go="${s.to}">${s.link}</button></div>
    </section>`).join("")}
    <h2>${P.early}</h2>
    <div class="cards">${P.earlyCards.map(([v, t]) => `<div class="card"><b>${v}</b><span>${t}</span></div>`).join("")}</div>
  </div>
</div>`));

// The bar shows the step being read; its buttons go to a step.
const rows = $$("#project [data-step-row]"), tabs = $$("#project [data-j]"), screen = $("#project");
export function openStep(i, smooth = false) {
  const top = screen.scrollTop + rows[i].getBoundingClientRect().top - screen.getBoundingClientRect().top - 100;
  screen.scrollTo({ top, behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" });
}
tabs.forEach((b, i) => b.addEventListener("click", () => openStep(i, true)));
let current = -1;
screen.addEventListener("scroll", () => {
  const line = screen.getBoundingClientRect().top + 260;
  const n = rows.findLastIndex((r) => r.getBoundingClientRect().top <= line);
  if (n === current) return;
  current = n;
  tabs.forEach((b, i) => b.classList.toggle("active", i === n));
  const bar = $("#project .j-bar"), b = tabs[n];
  if (b) bar.scrollTo({ left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
}, { passive: true });

// The same ten steps on the home page.
export const homeSteps = () => `<section class="h-band">
    <div class="h-head"><h2>${P.homeTitle}</h2><button class="link" data-go="project">${P.homeLink}</button></div>
    <div class="h-project">${list.map((s, i) => `<button data-go="project" data-step="${i}"><img src="${s.src}" alt="" loading="lazy"><span><i>${i + 1}</i><b>${s.name}</b></span></button>`).join("")}</div>
  </section>`;
