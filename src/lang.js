// Language of the site: French for a browser set to French, English for the others.
// The choice made with the EN / FR switch is kept in the browser.
// Switching reloads the same screen in the other language.
// A link can ask for a language (?lang=fr), for example the one given to French readers.
const asked = new URLSearchParams(location.search).get("lang");
if (asked === "fr" || asked === "en") {
  try { localStorage.setItem("lang", asked); } catch {}
  // Taken out of the address once read: left there, it would undo the EN / FR switch.
  const url = new URL(location.href);
  url.searchParams.delete("lang");
  history.replaceState(history.state, "", url);
}
const saved = asked || (() => { try { return localStorage.getItem("lang"); } catch { return null; } })();
const own = /^fr/i.test(navigator.language || "fr") ? "fr" : "en";
export const LANG = saved === "en" || saved === "fr" ? saved : own;
document.documentElement.lang = LANG;
export function setLang(lang) {
  if (lang === LANG) return;
  try { localStorage.setItem("lang", lang); } catch {}
  location.reload();
}
