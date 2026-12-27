<div align="center">

<img src="public/icon.svg" width="88" alt="">

# Hospital sterilization unit

Where a hospital cleans, packs and sterilizes its instruments.<br>
Designed for 11 operating rooms, and open to visit in 3D.

**[Visit it in your browser](https://sterilization-unit.oumayma.workers.dev)**

<p>
<img src="https://img.shields.io/badge/JavaScript-2F73F6?logo=javascript&amp;logoColor=white" alt="JavaScript">
<img src="https://img.shields.io/badge/Three.js-2F73F6?logo=threedotjs&amp;logoColor=white" alt="Three.js">
<img src="https://img.shields.io/badge/Vite-2F73F6?logo=vite&amp;logoColor=white" alt="Vite">
<img src="https://img.shields.io/badge/Blender-2F73F6?logo=blender&amp;logoColor=white" alt="Blender">
<img src="https://img.shields.io/badge/Cloudflare-2F73F6?logo=cloudflare&amp;logoColor=white" alt="Cloudflare">
</p>

</div>

<!-- WHY: two or three sentences from Oumayma go here. Why this project? -->

<a href="https://sterilization-unit.oumayma.workers.dev"><img src="docs/images/demo.webp" width="100%" alt="The website: the unit turns in 3D, the guided tour goes from the reception to the sterilizers, then the calculator changes the number of machines"></a>

Every operation depends on this place, and few people ever see it. This project designs one from the
first calculation to the last machine, then lets you walk through it, in English or in French.

> [!NOTE]
> This is a design study. The unit has not been built, and its activity is an assumption that a hospital
> would have to confirm.

## How does an instrument become sterile?

<img src="docs/images/path.webp" width="100%" alt="The floor plan seen from above. A pack of instruments goes from the dirty area, in red, to the clean area, in blue, then through the sterilizers to the sterile area, in green, and leaves by the clean lift">

It only moves forward. Used instruments come in on the left, and sterile ones leave on the right. The
washers and the sterilizers are built into the walls, with a door on each side, so **used and sterile
instruments never meet**.

## How many machines does it need?

<img src="docs/images/machines.webp" width="100%" alt="With 35 baskets a day, the unit needs 2 sterilizers and 2 washers. With 69.5, 3 and 2. With 114, 4 and 3">

It depends on the operations. A basket measures 30 × 30 × 60 cm, and the study expects 69.5 of them a
day. One machine of each kind is a backup. The study still installs three washers, to be safe, and keeps
a place for a fourth sterilizer.

You can change the activity in the [calculator](https://sterilization-unit.oumayma.workers.dev/?screen=sizing&lang=en).

## Step inside

<img src="docs/images/rooms.webp" width="100%" alt="Six rooms: washing, packing, sterilizing, cooling, the sterile store and the plant room">

The unit has 39 rooms on one floor of 1,190 m². These six were drawn in Blender from the same floor plan.

## What would it cost?

| Part | Million dirhams |
|:--|:--|
| Building | 16.5 to 20.5 |
| Main machines | 7.9 |
| **Together** | **24 to 28** |

The prices are estimates from public purchases, not quotes. They leave out the trolley washers, the water
treatment and the furniture.

## How it is built

```mermaid
flowchart LR
    A[Activity<br>operations a day] --> B[Sizing<br>machines, rooms]
    B --> C[Floor plan<br>one data file]
    C --> D[3D model<br>Three.js]
    C --> E[Room pictures<br>Blender]
    D --> F[Website]
    E --> F
```

| Part | Made with |
|:--|:--|
| **Languages** | JavaScript, HTML, CSS |
| **3D model** | Three.js, drawn from the floor plan data |
| **Room pictures** | Blender |
| **Website** | Vite, hosted on Cloudflare, works offline |
| **Data** | JSON and CSV files: walls, rooms, equipment, costs |

## Run it yourself

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/nasslahsen/hospital-sterilization-unit.git
cd hospital-sterilization-unit
npm install
npm run dev
```

Then open http://localhost:5173.

## Project structure

| Path | Content |
|:--|:--|
| `public/data/` | Floor plan, equipment, areas and costs |
| `public/img/` | Pictures of the rooms and machines |
| `src/explore.js` | 3D model, guided tour and information panel |
| `src/furniture.js` | Shapes of the machines and furniture |
| `src/floor-plan.js` | Floor plan and dimensions |
| `src/sizing.js` | Calculator |
| `src/study.js`, `src/equipment.js` | Pages of the study and equipment list |
| `src/compare.js` | Models compared for each kind of machine |
| `src/text/` | Texts in English and French |
| `licences.json` | Where each photo comes from, and its licence |

## Credits

Made by **Oumayma Nasslahsen** and **Frédy-Guélor Mve Oyono**, biomedical engineering students at
the École Supérieure Mohammed VI d’Ingénieurs en Sciences de la Santé (ESM6ISS, UM6SS), Rabat. Supervised
by **Pr. Younes El Ouahabi**.

Equipment names belong to their manufacturers. They are reference models, chosen from public
documents, and the pictures of the machines are simplified 3D models made for this project. The photos in
`public/img/real/` are free to reuse, and each one keeps its author and licence in [`licences.json`](licences.json).
