import axios from "axios";
import { MAX_ID, idFromUrl } from "./format.js";
import { TYPES } from "./types.js";

const http = axios.create({ baseURL: "https://pokeapi.co/api/v2/", timeout: 15000 });
const cache = new Map();

// Each URL is requested once per visit. Failures are forgotten so Retry works.
function get(url) {
  if (!cache.has(url)) {
    const request = http.get(url).then((response) => response.data);
    request.catch(() => cache.delete(url));
    cache.set(url, request);
  }
  return cache.get(url);
}

let index;

/** Every Pokémon with its types: one list request plus one per type. */
export function getIndex() {
  index ??= Promise.all([
    get(`pokemon?limit=${MAX_ID}`),
    ...TYPES.map((type) => get(`type/${type}`)),
  ])
    .then(([list, ...typeData]) => {
      const types = new Map();
      typeData.forEach((data, i) => {
        for (const { slot, pokemon } of data.pokemon) {
          const id = idFromUrl(pokemon.url);
          if (!types.has(id)) types.set(id, []);
          types.get(id)[slot - 1] = TYPES[i];
        }
      });
      return list.results.map(({ name, url }) => {
        const id = idFromUrl(url);
        return { id, name, types: (types.get(id) ?? []).filter(Boolean) };
      });
    })
    .catch((error) => {
      index = undefined;
      throw error;
    });
  return index;
}

export async function getPokemon(nameOrId) {
  const key = encodeURIComponent(nameOrId);
  try {
    return await get(`pokemon/${key}`);
  } catch (error) {
    if (error.response?.status !== 404) throw error;
    // Species such as "deoxys" only exist here under a form name.
    const species = await get(`pokemon-species/${key}`);
    const form = species.varieties.find((v) => v.is_default);
    return get(`pokemon/${form.pokemon.name}`);
  }
}

/** Species text and the evolution line, grouped into stages. */
export async function getSpecies(url) {
  const species = await get(url);
  const chain = await get(species.evolution_chain.url);
  const stages = [];
  (function walk(node, depth) {
    (stages[depth] ??= []).push({ name: node.species.name, id: idFromUrl(node.species.url) });
    node.evolves_to.forEach((next) => walk(next, depth + 1));
  })(chain.chain, 0);

  return {
    genus: species.genera.find((g) => g.language.name === "en")?.genus,
    flavor: species.flavor_text_entries
      .findLast((f) => f.language.name === "en")
      ?.flavor_text.replace(/\s+/g, " "),
    legendary: species.is_legendary,
    mythical: species.is_mythical,
    stages,
  };
}
