// Public build: the same site with only the pictures that may be published (licences.json).
// The other files are not hidden, they are left out: they are never copied into dist-public.
// Then check-public.mjs fails the build if any image without permission is in dist-public.
import { build } from "vite";
import { cpSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { allowedFile, IMAGE } from "./licences.mjs";

const STAGE = ".public-only";
rmSync(STAGE, { recursive: true, force: true });
cpSync("public", STAGE, {
  recursive: true,
  filter: (src) => {
    const rel = src.replace(/\\/g, "/").replace(/^public\/?/, "");
    return !rel || !IMAGE.test(rel) || allowedFile(rel);
  },
});
await build({ mode: "public", publicDir: STAGE, build: { outDir: "dist-public", emptyOutDir: true } });
rmSync(STAGE, { recursive: true, force: true });
execFileSync(process.execPath, ["scripts/check-public.mjs", "dist-public"], { stdio: "inherit" });
