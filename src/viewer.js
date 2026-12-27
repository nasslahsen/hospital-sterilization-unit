// Full-screen picture.
import { $ } from "./shared.js";

const box = $("#viewer");
export const isOpen = () => !box.hidden;
export function closeImage() { box.hidden = true; box.innerHTML = ""; }
export function showImage(src, title) {
  box.innerHTML = `<img src="${src}" alt="${title}"><button>Close ✕</button>`;
  box.hidden = false;
}
box.addEventListener("click", closeImage);
