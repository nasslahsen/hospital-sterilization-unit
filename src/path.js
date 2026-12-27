// The path of the instruments on the home page. Choosing a step or a small picture only changes the
// picture; the 3D opens with the button on the picture, and nowhere else.
import { $, $$, PLAN, allowed } from "./shared.js";
import { ZONES } from "./content.js";
import { T } from "./text.js";

const H = T.home;
// Room, view inside (or the room in 3D), area, team's render, real photos [file, caption].
const PATH = [
  [1, null, "dirty", "reception", ["used-instruments", "tracabilite-tdoc-scan-bloc"]],
  [2, 0, "dirty", "washing", ["laveur-86-chargement", "lavage-technicien", "amb-mur-laveurs"]],
  [10, 1, "clean", "packing", ["inspection-assemblage", "tracabilite-tdoc-inspection", "soudeuse-hawo-hm850"]],
  [18, 2, "clean", "sterilizers", ["autoclave-gss67h-ambiance", "autoclave-chargement", "sterrad-chargement"]],
  [22, null, "sterile", "unloading", ["dechargement-autoclave", "amb-chariot-laveur-charge"]],
  [23, 3, "sterile", "sterile-store", []],
  [24, null, "sterile", "distribution", ["surgeon", "operating-room"]],
].map(([room, inside, zone, render, photos]) => ({
  room, inside, zone, name: PLAN.rooms.find((r) => r.num === room).name.replace(/ \(.*\)$/, ""),
  pics: [[`img/rooms/${render}.webp`, H.ourRender], ...photos.filter((f) => allowed(`img/real/${f}.webp`)).map((f) => [`img/real/${f}.webp`, H.photos[f]])],
}));

export const pathHtml = () => `<div class="h-show">
      <div class="h-steps">${PATH.map((s, i) => `<button data-p="${i}" aria-pressed="${!i}" class="${i ? "" : "active"}" style="--zone:${ZONES[s.zone].color}"><i>${i + 1}</i><b>${s.name}</b><small>${T.zones[s.zone]}</small></button>`).join("")}</div>
      <div class="h-stage"></div>
    </div>`;

export function wirePath() {
  const stage = $(".h-stage"), steps = $$(".h-steps [data-p]");
  let at = 0, k = 0;
  const draw = () => {
    const s = PATH[at], [src, text] = s.pics[k];
    const enter = s.inside === null ? `data-room="${s.room}"` : `data-go="explore" data-inside="${s.inside}"`;
    stage.innerHTML = `<button class="h-photo" aria-label="${H.nextPicture}"><img src="${src}" alt="${text}"></button>
      <p>${text}</p>
      <div class="h-thumbs">${s.pics.length > 1 ? s.pics.map(([f, t], i) => `<button data-k="${i}" class="${i === k ? "on" : ""}" aria-pressed="${i === k}" aria-label="${t}"><img src="${f}" alt=""></button>`).join("") : ""}</div>
      <button class="h-enter" ${enter} aria-label="${H.enter}, ${s.name}">${H.enter}</button>`;
  };
  steps.forEach((b, i) => b.addEventListener("click", () => {
    at = i; k = 0;
    steps.forEach((x) => { const on = x === b; x.classList.toggle("active", on); x.setAttribute("aria-pressed", on); });
    draw();
  }));
  stage.addEventListener("click", (e) => {
    const t = e.target.closest("[data-k]");
    if (!t && !e.target.closest(".h-photo")) return;
    k = t ? +t.dataset.k : (k + 1) % PATH[at].pics.length;
    draw();
    $(t ? `[data-k="${k}"]` : ".h-photo", stage).focus({ preventScroll: true });
  });
  draw();
}
