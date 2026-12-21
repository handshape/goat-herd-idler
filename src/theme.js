import { season } from "./holidays.js";

export { season };

export function applyTheme() {
  document.documentElement.dataset.theme = themeName();
  if (season?.bodyClass) document.body.classList.add(season.bodyClass);
  return season;
}

export function themeName() {
  return season?.themeName ?? "goatherd";
}