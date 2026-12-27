// About the project: the problem, the main results, the pictures, the tools and the team.
// Every figure comes from the final report. The team is listed by name only, with no roles.
import { html, PLAN } from "./shared.js";
import { T } from "./text.js";

const A = T.about;
const [student1, student2, supervisor] = T.team;
const roomName = (n) => (T.rooms?.[n] || PLAN.rooms.find((r) => r.num === n).name).replace(/ \(.*\)$/, "");
// Four of the team's renders, each opening its room in the 3D unit.
const PICTURES = [["washing", 2], ["packing", 10], ["sterilizers", 18], ["sterile-store", 23]];
document.querySelector("#about").append(html(`<div class="s-page">
  <header class="p-hero" style="background-image:url(img/rooms/overview.webp)"><div><h1>${A.title}</h1></div></header>
  <div class="page a-body">
    <p class="a-lead">${A.lead.join("<br>")}</p>
    <div class="a-go"><button class="cta" data-go="explore">${A.explore}</button><button class="cta second" data-go="study">${A.study}</button></div>
    <h2>${A.problem}</h2>
    <p class="a-text">${A.problemText}</p>
    <h2>${A.results}</h2>
    <div class="cards">${A.figures.map(([value, label]) => `<div class="card"><b>${value}</b><span>${label}</span></div>`).join("")}</div>
    <h2>${A.pictures}</h2>
    <div class="h-wide">${PICTURES.map(([f, room]) => `<button data-room="${room}"><img src="img/rooms/${f}.webp" alt="" loading="lazy"><span><b>${roomName(room)}</b><small>${T.home.see3d}</small></span></button>`).join("")}</div>
    <h2>${A.tools}</h2>
    <ul class="a-tools">${A.toolList.map(([name, use]) => `<li><b>${name}</b><span>${use}</span></li>`).join("")}</ul>
    <h2>${A.team}</h2>
    <div class="c-team">
      <div class="c-person"><b>${student1.name}</b></div>
      <div class="c-person"><b>${student2.name}</b></div>
      <div class="c-person"><b>${supervisor.name}</b><span>${A.supervisor}</span></div>
    </div>
    <p class="a-text">${A.contextText}</p>
    <p class="a-credits"><button class="link" data-go="credits">${T.credits.title}</button></p>
  </div>
</div>`));
