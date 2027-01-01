export const MAX_ID = 1025;

const GENERATION_ENDS = [151, 251, 386, 493, 649, 721, 809, 905, MAX_ID];
export const GENERATIONS = GENERATION_ENDS.map((end, i) => ({
  number: i + 1,
  start: i === 0 ? 1 : GENERATION_ENDS[i - 1] + 1,
  end,
}));

export const dexNumber = (id) => `#${String(id).padStart(4, "0")}`;
export const pretty = (name) => name.replaceAll("-", " ");
export const idFromUrl = (url) => Number(url.split("/").filter(Boolean).pop());
export const toSlug = (text) => text.trim().toLowerCase().replace(/\s+/g, "-");

const SPRITES = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";
export const artwork = (id, shiny = false) =>
  `${SPRITES}/other/official-artwork/${shiny ? "shiny/" : ""}${id}.png`;
