// Credits: the team, the pictures of the unit, and the photos of each model with their owner and source.
import { html } from "./shared.js";
import { T } from "./text.js";
import { PHOTOS, MARKET } from "./compare.js";
import { GALLERY, OWNERS, SCENES, PD } from "./photos.js";
import { nameOf } from "./equipment.js";

const C = T.credits;
// Each photo opens the page of its equipment.
const codeOf = Object.fromEntries(Object.entries(MARKET).flatMap(([code, m]) => m.models.map(([b, n]) => [`${b} ${n}`, code])));
const brandOf = Object.fromEntries(Object.entries(MARKET).flatMap(([, m]) => m.models.map(([b, n]) => [`${b} ${n}`, b])));
// Owner line: free licence with its link, public domain, or all rights reserved.
const credit = (o) => { const [who, , lic, url] = OWNERS[o] || SCENES[o]; return lic ? `${who}, <a href="${url}" target="_blank" rel="noopener">${lic}</a>, ${C.resized}` : PD(o) ? `${who}, ${C.pd}` : `© ${who}`; };
const pic = (src, code) => code ? `<button class="c-pic" data-machine="${code}" aria-label="${nameOf(code)}"><img src="${src}" alt="" loading="lazy"></button>` : `<img src="${src}" alt="" loading="lazy">`;
const source = (s) => (s.startsWith("http") ? `<a href="${s}" target="_blank" rel="noopener">${new URL(s).hostname.replace(/^www\./, "")}</a>` : s);
document.querySelector("#credits").append(html(`<div class="s-page">
  <header class="p-hero" style="background-image:url(img/rooms/overview.webp)"><div><h1>${C.title}</h1></div></header>
  <div class="m-body">
    <h2>${C.team}</h2>
    <div class="c-team">${T.team.map(({ name, role }) => `<div class="c-person"><b>${name}</b><span>${role}</span></div>`).join("")}</div>
    <h2>${C.own}</h2><p>${C.ownText}</p>
    ${Object.keys(PHOTOS).length ? `<h2>${C.photos}</h2><p>${C.photosText}</p>` : ""}
    <div class="credits">${Object.entries(PHOTOS).map(([model, [file, src]]) => `<div>${pic(`img/models/${file}.webp`, codeOf[model])}<b>${model}</b><span>© ${brandOf[model] || model.split(" ")[0]}</span><small>${source(src)}</small></div>`).join("")}</div>
    <h2>${C.scenesTitle}</h2>
    <div class="credits">${Object.entries(SCENES).map(([f, [, page]]) => `<div><button class="c-pic" data-go="project" aria-label="${C.scenes[f]}"><img src="img/real/${f}.webp" alt="" loading="lazy"></button><b>${C.scenes[f]}</b><span>${credit(f)}</span><small>${source(page)}</small></div>`).join("")}</div>
    <h2>${C.inUse}</h2>
    <div class="credits">${Object.entries(GALLERY).flatMap(([code, list]) => list.map(([f, o]) => `<div>${pic(`img/real/${f}.webp`, code)}<b>${nameOf(code)}</b><span>${credit(o)}</span>${OWNERS[o][1] ? `<small>${source(OWNERS[o][1])}</small>` : ""}</div>`)).join("")}</div>
  </div>
</div>`));
