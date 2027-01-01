import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import CatchButton from "../components/CatchButton.jsx";
import { Failed, Loading } from "../components/Status.jsx";
import TypeBadge from "../components/TypeBadge.jsx";
import { useAsync } from "../hooks/useAsync.js";
import { getPokemon, getSpecies } from "../lib/api.js";
import { MAX_ID, artwork, dexNumber, idFromUrl, pretty } from "../lib/format.js";
import { TYPES, TYPE_COLORS, effectiveness } from "../lib/types.js";

const STAT_NAMES = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

function PokemonPage() {
  const { name } = useParams();
  const { data, error, loading, retry } = useAsync(
    () => getPokemon(name.toLowerCase()),
    name,
  );

  // Thrown during render so the route's error boundary catches it.
  if (error?.response?.status === 404) {
    throw new Error(`No such pokemon with name or id '${name}' exists!`);
  }
  if (loading) return <Loading label={`Loading ${name}`} />;
  if (error) return <Failed onRetry={retry} />;

  return <Detail key={data.id} pokemon={data} />;
}

function Detail({ pokemon }) {
  const id = idFromUrl(pokemon.species.url);
  const types = pokemon.types.map((t) => t.type.name);
  const species = useAsync(() => getSpecies(pokemon.species.url), pokemon.species.url);
  const [shiny, setShiny] = useState(false);
  const navigate = useNavigate();

  const previous = id > 1 ? id - 1 : MAX_ID;
  const next = id < MAX_ID ? id + 1 : 1;

  useEffect(() => {
    document.title = `${pretty(pokemon.species.name)} · Pokedex`;
  }, [pokemon]);

  useEffect(() => {
    function onKey(e) {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.altKey || e.metaKey) return;
      if (e.key === "ArrowLeft") navigate(`/pokemon/${previous}`);
      if (e.key === "ArrowRight") navigate(`/pokemon/${next}`);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, previous, next]);

  const matchups = TYPES.map((type) => ({ type, value: effectiveness(type, types) }));
  const groups = [
    ["Weak to", matchups.filter((m) => m.value > 1)],
    ["Resists", matchups.filter((m) => m.value > 0 && m.value < 1)],
    ["Immune to", matchups.filter((m) => m.value === 0)],
  ];
  const levelMoves = pokemon.moves
    .map((m) => ({
      name: m.move.name,
      level: m.version_group_details.findLast((d) => d.move_learn_method.name === "level-up")
        ?.level_learned_at,
    }))
    .filter((m) => m.level !== undefined)
    .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));

  const total = pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0);
  const image =
    pokemon.sprites.other?.["official-artwork"]?.[shiny ? "front_shiny" : "front_default"] ??
    artwork(pokemon.id, shiny);

  return (
    <div className="detail" style={{ "--type": TYPE_COLORS[types[0]] }}>
      <div className="pager">
        <Link to={`/pokemon/${previous}`}>← {dexNumber(previous)}</Link>
        <Link to={`/pokemon/${next}`}>{dexNumber(next)} →</Link>
      </div>

      <section className="profile">
        <div className="portrait">
          <img src={image} alt={`${pretty(pokemon.name)}${shiny ? ", shiny" : ""}`} />
          <div className="row">
            <button type="button" className="btn" aria-pressed={shiny} onClick={() => setShiny(!shiny)}>
              ✨ Shiny
            </button>
            {pokemon.cries?.latest && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const cry = new Audio(pokemon.cries.latest);
                  cry.volume = 0.3;
                  cry.play().catch(() => {});
                }}
              >
                🔊 Cry
              </button>
            )}
          </div>
        </div>
        <div>
          <small>{dexNumber(id)}</small>
          <h2>{pretty(pokemon.name)}</h2>
          <p className="genus">
            {species.data?.genus}
            {species.data?.legendary && " · Legendary"}
            {species.data?.mythical && " · Mythical"}
          </p>
          <div className="badges">
            {types.map((t) => (
              <TypeBadge key={t} type={t} />
            ))}
          </div>
          {species.data?.flavor && <p>{species.data.flavor}</p>}
          <dl className="facts">
            <div><dt>Height</dt><dd>{pokemon.height / 10} m</dd></div>
            <div><dt>Weight</dt><dd>{pokemon.weight / 10} kg</dd></div>
            <div>
              <dt>Abilities</dt>
              <dd className="names">
                {pokemon.abilities
                  .map((a) => `${pretty(a.ability.name)}${a.is_hidden ? " (hidden)" : ""}`)
                  .join(", ")}
              </dd>
            </div>
          </dl>
          <CatchButton pokemon={{ id: pokemon.id, name: pokemon.name }} />
        </div>
      </section>

      <div className="panels">
        <section className="panel">
          <h3>Base stats</h3>
          {pokemon.stats.map((s) => (
            <div key={s.stat.name} className="stat">
              <span>{STAT_NAMES[s.stat.name] ?? s.stat.name}</span>
              <b>{s.base_stat}</b>
              <meter min="0" max="180" value={s.base_stat} aria-label={STAT_NAMES[s.stat.name]} />
            </div>
          ))}
          <div className="stat"><span>Total</span><b>{total}</b></div>
        </section>

        <section className="panel">
          <h3>Type matchups</h3>
          {groups.map(([label, list]) =>
            list.length ? (
              <div key={label}>
                <h4>{label}</h4>
                <div className="badges">
                  {list.map((m) => (
                    <TypeBadge key={m.type} type={m.type} suffix={m.value ? `${m.value}×` : null} />
                  ))}
                </div>
              </div>
            ) : null,
          )}
        </section>
      </div>

      <section className="panel">
        <h3>Evolution</h3>
        {species.loading && <Loading label="Loading evolutions" />}
        {species.error && <Failed onRetry={species.retry} />}
        {species.data &&
          (species.data.stages.length === 1 ? (
            <p>This Pokémon doesn’t evolve.</p>
          ) : (
            <ol className="evolution">
              {species.data.stages.map((stage, i) => (
                <li key={i}>
                  {stage.map((s) => (
                    <Link key={s.id} to={`/pokemon/${s.name}`} aria-current={s.id === id || undefined}>
                      <img src={artwork(s.id)} alt="" width="96" height="96" loading="lazy" />
                      <span>{pretty(s.name)}</span>
                    </Link>
                  ))}
                </li>
              ))}
            </ol>
          ))}
      </section>

      {levelMoves.length > 0 && (
        <section className="panel">
          <h3>Moves learned by leveling up</h3>
          <ul className="moves">
            {levelMoves.map((m) => (
              <li key={m.name}>
                <span>{pretty(m.name)}</span>
                <small>{m.level ? `Lv ${m.level}` : "Evolve"}</small>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default PokemonPage;
