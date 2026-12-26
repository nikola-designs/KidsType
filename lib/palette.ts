export const GROUND = "#d9e6d1";
export const INK = "#1c3226";

/** Crayons, in the order they stand in the tray. */
export const CRAYONS = [
  { color: "#e5432d", en: "Red", sr: "Crvena" },
  { color: "#f07d13", en: "Orange", sr: "Narandžasta" },
  { color: "#ffd024", en: "Yellow", sr: "Žuta" },
  { color: "#5fa61a", en: "Light green", sr: "Svetlozelena" },
  { color: "#157a52", en: "Green", sr: "Zelena" },
  { color: "#1793c7", en: "Light blue", sr: "Svetloplava" },
  { color: "#2a4bd0", en: "Blue", sr: "Plava" },
  { color: "#7b2f8f", en: "Purple", sr: "Ljubičasta" },
  { color: "#e8559a", en: "Pink", sr: "Roze" },
  { color: "#8a4a22", en: "Brown", sr: "Braon" },
  { color: "#23272b", en: "Black", sr: "Crna" }
] as const;

/** Letter colors. Yellow is left out because it is too faint to read on the sage page. */
export const COLORS: readonly string[] = CRAYONS.map(({ color }) => color).filter((color) => color !== "#ffd024");
