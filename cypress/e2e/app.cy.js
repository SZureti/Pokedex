// PokeAPI is stubbed so the tests are fast and don't depend on the network.
const api = "https://pokeapi.co/api/v2";
const names = ["bulbasaur", "ivysaur", "venusaur", "charmander", "charmeleon", "charizard", "squirtle"];
const types = [
  ["grass", "poison"], ["grass", "poison"], ["grass", "poison"],
  ["fire"], ["fire"], ["fire", "flying"], ["water"],
];
const url = (path, id) => `${api}/${path}/${id}/`;

const pokemon = (id) => ({
  id,
  name: names[id - 1],
  height: 7,
  weight: 69,
  species: { name: names[id - 1], url: url("pokemon-species", id) },
  types: types[id - 1].map((name) => ({ type: { name } })),
  abilities: [{ ability: { name: "overgrow" }, is_hidden: false }],
  stats: [{ base_stat: 45, stat: { name: "hp" } }],
  sprites: {},
  cries: {},
  moves: [],
});

beforeEach(() => {
  cy.intercept("https://raw.githubusercontent.com/**", { statusCode: 204 });
  cy.intercept(`${api}/pokemon?limit=*`, {
    results: names.map((name, i) => ({ name, url: url("pokemon", i + 1) })),
  });
  cy.intercept(`${api}/type/*`, (req) => {
    const type = req.url.split("/").pop();
    req.reply({
      pokemon: types.flatMap((list, i) =>
        list.includes(type)
          ? [{ slot: list.indexOf(type) + 1, pokemon: { url: url("pokemon", i + 1) } }]
          : [],
      ),
    });
  });
  cy.intercept(`${api}/pokemon/*`, (req) => {
    const key = req.url.split("/").pop();
    const id = Number(key) || names.indexOf(key) + 1;
    req.reply(id ? { body: pokemon(id) } : { statusCode: 404 });
  });
  cy.intercept(`${api}/pokemon-species/**`, (req) => {
    if (!/\/\d+\/?$/.test(req.url)) return req.reply({ statusCode: 404 });
    req.reply({
      genera: [{ genus: "Seed Pokémon", language: { name: "en" } }],
      flavor_text_entries: [],
      evolution_chain: { url: `${api}/evolution-chain/1/` },
    });
  });
  cy.intercept(`${api}/evolution-chain/**`, {
    chain: { species: { name: "bulbasaur", url: url("pokemon-species", 1) }, evolves_to: [] },
  });
});

const catchOnHome = (name) => cy.contains(".pokemon-card", name).find("button").click();

describe("browsing", () => {
  it("lists and filters Pokémon", () => {
    cy.visit("/");
    cy.get(".grid .pokemon-card").should("have.length", names.length);
    cy.get("[aria-label='Type']").select("fire");
    cy.get(".grid .pokemon-card").should("have.length", 3);
    cy.get("[aria-label='Filter by name']").type("zard");
    cy.get(".grid .pokemon-card").should("have.length", 1);
    cy.location("search").should("include", "type=fire");
  });

  it("searches from the keyboard", () => {
    cy.visit("/");
    cy.get("nav input").type("char");
    cy.get("[role=option]").should("have.length", 3);
    cy.get("nav input").type("{downarrow}{enter}");
    cy.location("pathname").should("eq", "/pokemon/charmander");
    cy.get("h2").should("have.text", "charmander");
  });

  it("explains a bad search and keeps the navbar", () => {
    cy.on("uncaught:exception", () => false);
    cy.visit("/");
    cy.get("nav input").type("Missingno{enter}");
    cy.contains("No such pokemon with name or id 'missingno' exists!");
    cy.get("nav").contains("Home").click();
    cy.get("h2").should("have.text", "Home");
  });

  it("shows a 404 page for unknown routes", () => {
    cy.visit("/nowhere");
    cy.contains("404 Pokemon Not Found");
    cy.get("nav").should("not.exist");
  });
});

describe("team", () => {
  it("survives a reload and shows the analysis", () => {
    cy.visit("/");
    catchOnHome("charizard");
    cy.reload();
    cy.contains("nav a", "My Team #1").click();
    cy.contains("h2", "Team analysis");
    cy.get(".threats").should("contain", "rock");
    cy.contains("button", "Release").click();
    cy.contains("No Pokemon Caught Yet");
  });

  it("holds at most six", () => {
    cy.visit("/");
    names.slice(0, 6).forEach(catchOnHome);
    cy.contains(".pokemon-card", "squirtle").find("button").should("be.disabled");
    cy.contains("nav a", "My Team #6");
  });

  it("imports a shared team", () => {
    cy.visit("/team?t=1,7");
    cy.contains("button", "Use this team").click();
    cy.contains("nav a", "My Team #2");
  });
});
