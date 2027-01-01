import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router";
import heroImage from "../assets/hero.png";
import PokemonCard from "../components/PokemonCard.jsx";
import { Failed, Loading } from "../components/Status.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { getIndex } from "../lib/api.js";
import { GENERATIONS, MAX_ID, toSlug } from "../lib/format.js";
import { TYPES } from "../lib/types.js";

const PAGE = 30;
const SORTS = {
  number: (a, b) => a.id - b.id,
  name: (a, b) => a.name.localeCompare(b.name),
};

function HomePage() {
  const { data, error, loading, retry } = useAsync(getIndex, "index");
  // Filters live in the URL, so Back restores them and links can be shared.
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();

  const q = params.get("q") ?? "";
  const type = params.get("type") ?? "";
  const gen = params.get("gen") ?? "";
  const sort = params.get("sort") ?? "number";
  const shown = Number(params.get("shown")) || PAGE;

  useEffect(() => {
    document.title = "Pokedex · Browse and build a team";
  }, []);

  function update(changes) {
    const next = new URLSearchParams(params);
    next.delete("shown");
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true, preventScrollReset: true, flushSync: true });
  }

  const range = GENERATIONS[gen - 1];
  const results = (data ?? [])
    .filter(
      (p) =>
        p.name.includes(toSlug(q)) &&
        (!type || p.types.includes(type)) &&
        (!range || (p.id >= range.start && p.id <= range.end)),
    )
    .sort(SORTS[sort] ?? SORTS.number);

  return (
    <>
      <section className="hero">
        <div>
          <h2>Home</h2>
          <p>
            Explore {MAX_ID.toLocaleString()} Pokémon, then build a team of six and find out where
            it’s weak.
          </p>
          <button
            type="button"
            className="btn primary"
            onClick={() => navigate(`/pokemon/${1 + Math.floor(Math.random() * MAX_ID)}`)}
          >
            Surprise me
          </button>
        </div>
        <img src={heroImage} alt="Pokedex logo" />
      </section>

      <div className="filters">
        <input
          type="search"
          aria-label="Filter by name"
          placeholder="Filter by name…"
          value={q}
          onChange={(e) => update({ q: e.target.value })}
        />
        <select aria-label="Type" value={type} onChange={(e) => update({ type: e.target.value })}>
          <option value="">All types</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <select aria-label="Generation" value={gen} onChange={(e) => update({ gen: e.target.value })}>
          <option value="">All generations</option>
          {GENERATIONS.map((g) => (
            <option key={g.number} value={g.number}>Generation {g.number}</option>
          ))}
        </select>
        <select aria-label="Sort" value={sort} onChange={(e) => update({ sort: e.target.value })}>
          <option value="number">By number</option>
          <option value="name">By name</option>
        </select>
      </div>

      {loading && <Loading label="Loading Pokémon" cards={12} />}
      {error && <Failed onRetry={retry} />}
      {data && (
        <>
          <p className="count" aria-live="polite">{results.length} Pokémon</p>
          {results.length === 0 ? (
            <div className="notice">
              <p>Nothing matches those filters.</p>
              <button type="button" className="btn" onClick={() => setParams({}, { replace: true })}>
                Clear filters
              </button>
            </div>
          ) : (
            <ol className="grid">
              {results.slice(0, shown).map((p) => (
                <li key={p.id}>
                  <PokemonCard pokemon={p} />
                </li>
              ))}
            </ol>
          )}
          {shown < results.length && (
            <button
              type="button"
              className="btn primary more"
              onClick={() => {
                const next = new URLSearchParams(params);
                next.set("shown", shown + PAGE);
                setParams(next, { replace: true, preventScrollReset: true });
              }}
            >
              Load more
            </button>
          )}
        </>
      )}
    </>
  );
}

export default HomePage;
