export const TYPES = [
  "normal", "fire", "water", "electric", "grass", "ice", "fighting", "poison", "ground",
  "flying", "psychic", "bug", "rock", "ghost", "dragon", "dark", "steel", "fairy",
];

export const TYPE_COLORS = {
  normal: "#a8a878", fire: "#f08030", water: "#6890f0", electric: "#f8d030",
  grass: "#78c850", ice: "#98d8d8", fighting: "#c03028", poison: "#a040a0",
  ground: "#e0c068", flying: "#a890f0", psychic: "#f85888", bug: "#a8b820",
  rock: "#b8a038", ghost: "#705898", dragon: "#7038f8", dark: "#705848",
  steel: "#b8b8d0", fairy: "#f0b6bc",
};

// Attacking type -> what it does to each defending type. Anything not listed is 1x.
const CHART = {
  normal: { half: "rock steel", zero: "ghost" },
  fire: { double: "grass ice bug steel", half: "fire water rock dragon" },
  water: { double: "fire ground rock", half: "water grass dragon" },
  electric: { double: "water flying", half: "electric grass dragon", zero: "ground" },
  grass: { double: "water ground rock", half: "fire grass poison flying bug dragon steel" },
  ice: { double: "grass ground flying dragon", half: "fire water ice steel" },
  fighting: { double: "normal ice rock dark steel", half: "poison flying psychic bug fairy", zero: "ghost" },
  poison: { double: "grass fairy", half: "poison ground rock ghost", zero: "steel" },
  ground: { double: "fire electric poison rock steel", half: "grass bug", zero: "flying" },
  flying: { double: "grass fighting bug", half: "electric rock steel" },
  psychic: { double: "fighting poison", half: "psychic steel", zero: "dark" },
  bug: { double: "grass psychic dark", half: "fire fighting poison flying ghost steel fairy" },
  rock: { double: "fire ice flying bug", half: "fighting ground steel" },
  ghost: { double: "psychic ghost", half: "dark", zero: "normal" },
  dragon: { double: "dragon", half: "steel", zero: "fairy" },
  dark: { double: "psychic ghost", half: "fighting dark fairy" },
  steel: { double: "ice rock fairy", half: "fire water electric steel" },
  fairy: { double: "fighting dragon dark", half: "fire poison steel" },
};

const has = (list, type) => list?.split(" ").includes(type) ?? false;

/** Damage multiplier for one attacking type against a Pokémon with these types. */
export function effectiveness(attack, defenders) {
  return defenders.reduce((total, defender) => {
    const rule = CHART[attack];
    if (has(rule.zero, defender)) return 0;
    if (has(rule.double, defender)) return total * 2;
    if (has(rule.half, defender)) return total / 2;
    return total;
  }, 1);
}
