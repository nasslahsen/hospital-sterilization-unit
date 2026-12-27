// Texts of the chosen language: src/text/en.js or src/text/fr.js.
import { LANG } from "./lang.js";
import EN from "./text/en.js";
import FR from "./text/fr.js";
export const T = LANG === "fr" ? FR : EN;
