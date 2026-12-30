<div align="center">

<img src="public/icon.svg" width="88" alt="">

# Hospital sterilization unit

The place where a hospital makes its instruments sterile again.<br>
Designed for 11 operating rooms, with a 3D visit.

**[Open it in your browser](https://sterilization-unit.oumayma.workers.dev/?lang=en)**

<p>
<img src="https://img.shields.io/badge/JavaScript-14284B?logo=javascript&amp;logoColor=white" alt="JavaScript">
<img src="https://img.shields.io/badge/Three.js-14284B?logo=threedotjs&amp;logoColor=white" alt="Three.js">
<img src="https://img.shields.io/badge/Vite-14284B?logo=vite&amp;logoColor=white" alt="Vite">
<img src="https://img.shields.io/badge/Blender-14284B?logo=blender&amp;logoColor=white" alt="Blender">
<img src="https://img.shields.io/badge/Cloudflare-14284B?logo=cloudflare&amp;logoColor=white" alt="Cloudflare">
</p>

</div>

<a href="https://sterilization-unit.oumayma.workers.dev/?lang=en"><img src="docs/images/demo.webp" width="100%" alt="The website: the home page, the unit in 3D, the guided tour stopped at the washers, the packing room from inside, the plan with its dimensions, and the calculator"></a>

After an operation, the instruments go to the sterilization unit. They are washed, checked, packed and
sterilized there before anyone uses them again. We calculated what such a unit needs, then drew it: 39 rooms
on one floor of 1,190 m², with 46 kinds of equipment.

> [!NOTE]
> This is a student design study. The unit has not been built, and a hospital would have to confirm the
> activity it assumes.

## What is on the website

<img src="docs/images/features.webp" width="100%" alt="Fifteen pages of the website: take the guided tour, go inside, find a room, read the plan, see the fluids, see the air, search the equipment, open a machine, compare the brands, calculate the machines, follow the project, check the services, read the costs, plan the tests, follow the schedule">

These are fifteen pages of the website. The names below open them.

| | Left | Middle | Right |
|:--|:--|:--|:--|
| Top | [Take the guided tour](https://sterilization-unit.oumayma.workers.dev/?screen=explore&lang=en) | [Go inside](https://sterilization-unit.oumayma.workers.dev/?screen=explore&lang=en) | [Find a room](https://sterilization-unit.oumayma.workers.dev/?screen=explore&lang=en) |
| Second | [Read the plan](https://sterilization-unit.oumayma.workers.dev/?screen=explore&lang=en) | [See the fluids](https://sterilization-unit.oumayma.workers.dev/?screen=explore&lang=en) | [See the air](https://sterilization-unit.oumayma.workers.dev/?screen=explore&lang=en) |
| Third | [Search the equipment](https://sterilization-unit.oumayma.workers.dev/?screen=equipment&lang=en) | [Open a machine](https://sterilization-unit.oumayma.workers.dev/?screen=machine&code=LT&lang=en) | [Compare the brands](https://sterilization-unit.oumayma.workers.dev/?screen=machine&code=WD&lang=en) |
| Fourth | [Calculate the machines](https://sterilization-unit.oumayma.workers.dev/?screen=sizing&lang=en) | [Follow the project](https://sterilization-unit.oumayma.workers.dev/?screen=project&lang=en) | [Check the services](https://sterilization-unit.oumayma.workers.dev/?screen=services&lang=en) |
| Bottom | [Read the costs](https://sterilization-unit.oumayma.workers.dev/?screen=costs&lang=en) | [Plan the tests](https://sterilization-unit.oumayma.workers.dev/?screen=qualification&lang=en) | [Follow the schedule](https://sterilization-unit.oumayma.workers.dev/?screen=schedule&lang=en) |

There are also pages for the design, the standards and every assumption. The whole website is in English and
in French, and it still works offline after the first visit.

## From a floor plan to a building

<img src="docs/images/unit.webp" width="100%" alt="The coloured floor plan rises into a 3D building without a roof, turns, shows the path of the instruments in red, then folds back into a plan">

The floor plan and the 3D model come from the same data file. If we move a wall in the file, it moves in the
model and in the drawings. Red is dirty, blue is clean and green is sterile. The red line is the path of the
instruments: they come in by one lift and leave by another.
[Turn it yourself](https://sterilization-unit.oumayma.workers.dev/?screen=explore&lang=en), or take the
guided tour.

## The seven steps

<img src="docs/images/rooms.webp" width="100%" alt="Seven rooms side by side, tinted red, blue and green like their area. They open one after the other, from the reception to the distribution">

The rooms open in the order an instrument goes through them, from left to right:

| Step | Area | What happens |
|:--|:--|:--|
| 1. Reception | Dirty | Closed trolleys arrive from the operating rooms |
| 2. Washing | Dirty | The washers clean and disinfect the instruments |
| 3. Packing | Clean | Each instrument is checked, then packed |
| 4. Loading | Clean | The packs go into the sterilizers |
| 5. Unloading | Sterile | They come out on the other side and cool down |
| 6. Storage | Sterile | They wait on shelves until they are needed |
| 7. Distribution | Sterile | They leave for the operating rooms |

## Machines with two doors

<img src="docs/images/machines.webp" width="100%" alt="Five machines turning in 3D: a washer, a steam sterilizer, a low-temperature sterilizer, an endoscope washer and a water treatment unit">

From left to right: a washer, a steam sterilizer, a low-temperature sterilizer, an endoscope washer and the
water treatment. The washers and the sterilizers are built into the walls. One side opens on the dirtier
room, the other on the cleaner one, so used and sterile instruments never meet.

How many machines it needs depends on the operations. The work is counted in baskets of 30 × 30 × 60 cm:

| Activity | Baskets a day | Steam sterilizers | Washers |
|:--|--:|--:|--:|
| Low | 35 | 2 | 2 |
| Expected | 69.5 | 3 | 2 |
| High | 114 | 4 | 3 |

One machine of each kind is a backup. The study installs three of each and keeps a place for a fourth
sterilizer. Try your own numbers in the [calculator](https://sterilization-unit.oumayma.workers.dev/?screen=sizing&lang=en).

## A day, load by load

<img src="docs/images/day.webp" width="100%" alt="A simulated day. Orange marks show when operations end, and bars show each load of the washers and sterilizers. One sterilizer stops at 14:00, its load is lost, and the third one takes over">

The table above only uses the total of the day. A simulation checks it hour by hour: instruments arrive when
each operation ends, wait for a full machine, then go through washing, packing and sterilizing. Here one
sterilizer stops at 14:00.

| Simulated day | Last instruments sterile |
|:--|--:|
| Everything works | 20:40 |
| One sterilizer stops at 14:00 | 20:34 |
| One washer stops at 14:00 | 20:41 |
| Only one sterilizer all day | 22:50 |
| Six packing stations staffed instead of ten | 00:03 |

- **One backup is enough.** When a machine stops, the day ends at about the same time.
- **The day is longer than it looks.** The last operations end around 16:00, but the unit works until almost 21:00,
  so it needs an evening team.
- **Packing matters more than machines**, if a tray takes 30 minutes. Missing four of the ten packers then costs
  more time than losing two sterilizers.

Each time is the middle value of 100 simulated days, in which operations end up to 30 minutes early or late. The
operating hours and the waiting rules are assumptions. The 30 minutes to pack a tray come from
[one American hospital](https://pmc.ncbi.nlm.nih.gov/articles/PMC11175864/), and with 15 minutes the day ends at
20:02. Cooling is not included. [Try a breakdown yourself](https://sterilization-unit.oumayma.workers.dev/?screen=sizing&lang=en).

## Our models next to real photos

<img src="docs/images/real.webp" width="100%" alt="Four 3D models next to photos of hospital staff at work: a steam sterilizer being unloaded, a low-temperature sterilizer being loaded, instruments washed at the sink, and instruments checked before packing">

Each 3D model stands next to a real photo of the same job: unloading a steam sterilizer, loading a
low-temperature sterilizer, washing at the sink, and checking the instruments before packing. The machines in
the photos are not always the exact models chosen in the study. The equipment pages of the website show more
photos.

## The equipment

<img src="docs/images/equipment.webp" width="100%" alt="The 46 kinds of equipment on coloured tiles: sterilizers, washers, packing stations, trolleys, shelves, sinks, lockers and more">

All 46 kinds of equipment have their own 3D model, with their size, what they need and the standard they
follow. For the main ones, you can compare real models on the market.
[Open the list](https://sterilization-unit.oumayma.workers.dev/?screen=equipment&lang=en).

## Pipes, air and electricity

<img src="docs/images/pipes.webp" width="100%" alt="The unit seen through its walls, with its networks lighting up one after the other">

The picture shows the networks that the machines need, one after the other: cold and hot water, softened water,
purified water, electricity, compressed air, drains, then exhaust air. The routes are indicative, and the
website lets you [switch each one on](https://sterilization-unit.oumayma.workers.dev/?screen=explore&lang=en).

## What it would cost

| Part | Million dirhams |
|:--|--:|
| Building | 16.5 to 20.5 |
| Main machines | 7.9 |
| Together | 24 to 28 |

We estimated these costs from public purchases and did not ask for quotes. They leave out the trolley
washers, the water treatment, the endoscopy equipment and the furniture.

## How it works

```mermaid
flowchart LR
    A[Activity<br>operations a day] --> B[Sizing<br>machines, rooms]
    B --> C[Floor plan<br>one data file]
    C --> D[3D model<br>Three.js]
    C --> E[Room pictures<br>Blender]
    D --> F[Website]
    E --> F
```

The floor plan is one data file. The 3D model, the drawings and the dimensions all come from it, so they
show the same thing.

| Part | Made with |
|:--|:--|
| Languages | JavaScript, HTML, CSS |
| 3D model | Three.js, drawn from the floor plan data |
| Room pictures | Blender |
| Data | JSON and CSV files: walls, rooms, equipment, costs |
| Website | Vite, hosted on Cloudflare, works offline |
| Tests | Node.js, GitHub Actions |

## Is it correct?

| Part | Based on |
|:--|:--|
| Layout | The British guide HBN 13 and the French SF2S guides, which keep dirty and clean apart |
| Machines | EN 285 and EN ISO 17665 for steam, EN ISO 15883 for washing, and the makers' data sheets |
| Moroccan rules | Law 84-12 on medical devices, and the decrees on fire safety and medical waste |
| Costs | Prices of public purchases |

Automatic tests check the calculator against the numbers of the study, and check that the simulated day loses no
instruments and never overfills a machine.

What is not certain is [listed on the website](https://sterilization-unit.oumayma.workers.dev/?screen=assumptions&lang=en),
with the person who has to confirm each assumption.

## Run it yourself

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/nasslahsen/hospital-sterilization-unit.git
cd hospital-sterilization-unit
npm install
npm run dev
```

Then open <http://localhost:5173>. `npm test` runs the tests.

## Project structure

| Path | Content |
|:--|:--|
| `public/data/` | Floor plan, equipment, areas and costs |
| `public/img/` | Pictures of the unit, the rooms and the machines |
| `src/explore.js` | 3D model, guided tour and information panel |
| `src/furniture.js` | Shapes of the machines and furniture |
| `src/floor-plan.js` | Floor plan and dimensions |
| `src/sizing.js`, `src/sizing-model.js` | Calculator page and its equations |
| `src/day-model.js` | Simulation of a day, load by load |
| `src/study.js`, `src/equipment.js` | Pages of the study and equipment list |
| `src/compare.js` | Models compared for each kind of machine |
| `src/text/` | Texts in English and French |
| `tests/` | Automatic tests of the calculator and the simulation |
| `licences.json` | Where each photo comes from, and its licence |

## Credits

Made by **Oumayma Nasslahsen** and **Frédy-Guélor Mve Oyono**, biomedical engineering students at the
École Supérieure Mohammed VI d’Ingénieurs en Sciences de la Santé, Rabat. Supervised by
**Pr. Younes El Ouahabi**.

Equipment names belong to their manufacturers. They are reference models, chosen from public documents, and
the pictures of the machines are simplified 3D models made for this project. The photos in `public/img/real/`
are free to reuse, and each one keeps its author and licence in [`licences.json`](licences.json).
Jason W. Edwards and Clien Lester Guico took the four photos next to the 3D models, two each, for the U.S.
military. They are in the public domain.
