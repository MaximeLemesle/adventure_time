import skinPeasant from "../assets/character/skin-peasant.png";
import skinSquire from "../assets/character/skin-squire.png";
import skinWarrior from "../assets/character/skin-warrior.png";
import skinEliteKnight from "../assets/character/skin-elite-knight.png";
import skinGoldenLegend from "../assets/character/skin-golden-legend.png";
import zoneForest from "../assets/zones/enchanted-forest.png";
import zoneCrystal from "../assets/zones/crystal-cave.png";
import zoneRuins from "../assets/zones/ancient-graveyard-ruins.png";
import zoneDungeon from "../assets/zones/dark-stone-dungeon.png";

export const skinStages = [
  {
    key: "peasant",
    name: "Vagabond",
    image: skinPeasant,
    minLevel: 1,
  },
  {
    key: "squire",
    name: "Garde forestier",
    image: skinSquire,
    minLevel: 3,
  },
  {
    key: "warrior",
    name: "Veilleur runique",
    image: skinWarrior,
    minLevel: 6,
  },
  {
    key: "elite",
    name: "Chevalier d'elite",
    image: skinEliteKnight,
    minLevel: 8,
  },
  {
    key: "golden",
    name: "Legende doree",
    image: skinGoldenLegend,
    minLevel: 10,
  },
];

export const zoneThemes = {
  1: {
    image: zoneForest,
    accent: "#89b56d",
    fog: "rgba(91, 145, 89, 0.42)",
    position: "10%",
    label: "Sentiers verts",
    shortLabel: "Foret",
  },
  2: {
    image: zoneCrystal,
    accent: "#7bcff0",
    fog: "rgba(65, 120, 171, 0.38)",
    position: "36%",
    label: "Gouffres de cristal",
    shortLabel: "Cristal",
  },
  3: {
    image: zoneRuins,
    accent: "#caa36f",
    fog: "rgba(156, 102, 68, 0.34)",
    position: "63%",
    label: "Pierres oubliees",
    shortLabel: "Ruines",
  },
  4: {
    image: zoneDungeon,
    accent: "#c55f58",
    fog: "rgba(62, 42, 72, 0.44)",
    position: "87%",
    label: "Portes des ombres",
    shortLabel: "Donjon",
  },
};

export function getSkinVisual(level) {
  return skinStages
    .filter((skin) => level >= skin.minLevel)
    .sort((left, right) => right.minLevel - left.minLevel)[0];
}

export function formatDuration(seconds) {
  const safeSeconds = Math.max(0, seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;

  return [hours, minutes, remainingSeconds].map((value) => String(value).padStart(2, "0")).join(":");
}
