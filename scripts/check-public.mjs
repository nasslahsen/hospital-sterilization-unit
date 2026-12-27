// Fails (exit code 1) if the given build folder holds a picture without a recorded permission.
// Usage: node scripts/check-public.mjs dist-public
import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { allowedFile, allowedAsset, IMAGE } from "./licences.mjs";

const dir = process.argv[2] || "dist-public";
const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(relative(dir, p).replace(/\\/g, "/")); } };
walk(dir);
const images = files.filter((f) => IMAGE.test(f));
const bad = images.filter((f) => !(f.startsWith("assets/") ? allowedAsset(f.slice(7)) : allowedFile(f)));
if (bad.length) {
  console.error(`Public build stopped: ${bad.length} picture(s) without a recorded permission in ${dir}:\n  ${bad.join("\n  ")}`);
  process.exit(1);
}
console.log(`Public build checked: ${images.length} pictures, all the team's own or with a recorded permission.`);
