// Reads licences.json: which picture files the public build may contain.
import { readFileSync } from "node:fs";

export const LICENCES = JSON.parse(readFileSync(new URL("../licences.json", import.meta.url), "utf8"));
export const IMAGE = /\.(webp|jpe?g|png|gif|avif|svg)$/i;
const own = (path) => LICENCES.own.some((p) => path === p || (p.endsWith("/") && path.startsWith(p)));
export const allowedFile = (path) => own(path) || LICENCES.photos[path]?.publish === true;
// Vite renames the pictures it bundles from the CSS (assets/name-HASH.ext): match them by name.
export const allowedAsset = (file) => {
  const m = file.match(/^(.+)-[\w-]{6,}\.(\w+)$/);
  if (!m) return false;
  const name = `${m[1]}.${m[2]}`;
  return [...LICENCES.own, ...Object.keys(LICENCES.photos).filter((p) => LICENCES.photos[p].publish)]
    .some((p) => p === name || p.endsWith("/" + name));
};
