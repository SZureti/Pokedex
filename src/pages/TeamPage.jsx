import { useEffect, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router";
import PokemonCard from "../components/PokemonCard.jsx";
import { Failed, Loading } from "../components/Status.jsx";
import TypeBadge from "../components/TypeBadge.jsx";
import { TEAM_SIZE } from "../hooks/useTeam.js";
import { useAsync } from "../hooks/useAsync.js";
import { coverage, defense, suggestTypes, threats } from "../lib/analysis.js";
import { getIndex } from "../lib/api.js";
import { artwork, pretty } from "../lib/format.js";
import { TYPES } from "../lib/types.js";

const label = (m) => (m === 0.5 ? "½" : m === 0.25 ? "¼" : m);

function randomTeam(index) {
  const pool = [...index];
  return Array.from({ length: TEAM_SIZE }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
}

function TeamPage() {
  const { team, replace } = useOutletContext();
  const { data: index, error, loading, retry } = useAsync(getIndex, "index");
  const [params, setParams] = useSearchParams();
  const [copied, setCopied] = useState("");

  useEffect(() => {
    document.title = "My team · Pokedex";
  }, []);

  if (loading) return <Loading label="Loading your team" cards={team.length || 3} />;
  if (error) return <Failed onRetry={retry} />;

  const byId = new Map(index.map((p) => [p.id, p]));
  const lookup = (ids) => ids.map((id) => byId.get(id)).filter(Boolean);
  const members = lookup(team.map((m) => m.id));

  const shared = lookup(
    [...new Set((params.get("t") ?? "").split(",").map(Number))].slice(0, TEAM_SIZE),
  );
  const isNewShare = shared.length > 0 && shared.map((p) => p.id).join() !== members.map((p) => p.id).join();
  const take = (list) => replace(list.map(({ id, name }) => ({ id, name })));

  async function share() {
    const url = `${location.href.split("?")[0]}?t=${members.map((p) => p.id).join(",")}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied("Link copied");
    } catch {
      setCopied(url);
    }
  }

  return (
    <>
      <div className="team-head">
        <h2>My Pokemon Team</h2>
        <div className="row">
          <button type="button" className="btn" onClick={() => take(randomTeam(index))}>
            Random team
          </button>
          {members.length > 0 && (
            <>
              <button type="button" className="btn" onClick={share}>Share</button>
              <button type="button" className="btn" onClick={() => take([])}>Release all</button>
            </>
          )}
        </div>
      </div>
      <p className="count" role="status">{copied}</p>

      {isNewShare && (
        <div className="notice">
          <p>Shared team: {shared.map((p) => pretty(p.name)).join(", ")}</p>
          <div className="row">
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                take(shared);
                setParams({}, { replace: true });
              }}
            >
              Use this team
            </button>
            <button type="button" className="btn" onClick={() => setParams({}, { replace: true })}>
              Keep mine
            </button>
          </div>
        </div>
      )}

      {members.length === 0 ? (
        <div className="notice">
          <h3>No Pokemon Caught Yet</h3>
          <p>Catch up to six and this page will show where your team is strong and weak.</p>
          <Link to="/" className="btn primary">Browse Pokémon</Link>
        </div>
      ) : (
        <>
          <ul className="grid team-grid">
            {members.map((p) => (
              <li key={p.id}><PokemonCard pokemon={p} /></li>
            ))}
            {Array.from({ length: TEAM_SIZE - members.length }, (_, i) => (
              <li key={`empty-${i}`}>
                <Link to="/" className="slot">+ Add Pokémon</Link>
              </li>
            ))}
          </ul>
          <Analysis members={members} index={index} />
        </>
      )}
    </>
  );
}

function Analysis({ members, index }) {
  const rows = defense(members);
  const open = threats(members);
  const covered = coverage(members);
  const combos = [...new Map(index.map((p) => [[...p.types].sort().join(), p.types])).values()];
  const suggestions = suggestTypes(members, combos.filter((c) => c.length));
  const onTeam = new Set(members.map((p) => p.id));

  return (
    <section className="analysis" aria-labelledby="analysis-title">
      <h2 id="analysis-title">Team analysis</h2>

      <div className="panels">
        <div className="panel">
          <h3>Biggest threats</h3>
          {open.length === 0 ? (
            <p>No attack type hits more of your team than it resists. Nicely balanced.</p>
          ) : (
            <ul className="threats">
              {open.slice(0, 5).map((t) => (
                <li key={t.attack}>
                  <TypeBadge type={t.attack} />
                  <span>{t.weak} weak, {t.resist} resist</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="panel">
          <h3>Offensive coverage</h3>
          <p>
            Your types hit <b>{covered.length} of {TYPES.length}</b> types super effectively.
          </p>
          <meter min="0" max={TYPES.length} value={covered.length} aria-label="Coverage" />
          {covered.length < TYPES.length && (
            <>
              <h4>Not covered</h4>
              <div className="badges">
                {TYPES.filter((t) => !covered.includes(t)).map((t) => (
                  <TypeBadge key={t} type={t} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {suggestions.length > 0 && (
        <div className="panel">
          <h3>{members.length < TEAM_SIZE ? "Who to add next" : "Swap ideas"}</h3>
          <ul className="suggest">
            {suggestions.map((s) => (
              <li key={s.types.join()}>
                <div className="badges">
                  {s.types.map((t) => <TypeBadge key={t} type={t} />)}
                </div>
                <p>
                  {s.blocks.length > 0 && `Resists ${s.blocks.join(", ")}. `}
                  {s.adds.length > 0 && `Adds coverage against ${s.adds.join(", ")}.`}
                </p>
                <div className="examples">
                  {index
                    .filter((p) => !onTeam.has(p.id) && p.types.length === s.types.length && s.types.every((t) => p.types.includes(t)))
                    .slice(0, 4)
                    .map((p) => (
                      <Link key={p.id} to={`/pokemon/${p.name}`}>
                        <img src={artwork(p.id)} alt="" width="64" height="64" loading="lazy" />
                        <span>{pretty(p.name)}</span>
                      </Link>
                    ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="panel">
        <h3>Defense chart</h3>
        <p>Damage each member takes from every attack type.</p>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Defense chart">
          <table>
            <thead>
              <tr>
                <th scope="col">Attack</th>
                {members.map((p) => (
                  <th key={p.id} scope="col">
                    <img src={artwork(p.id)} alt={pretty(p.name)} title={pretty(p.name)} width="40" height="40" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.attack}>
                  <th scope="row"><TypeBadge type={row.attack} /></th>
                  {row.multipliers.map((m, i) => (
                    <td key={members[i].id} className={m > 1 ? "bad" : m < 1 ? "good" : ""}>
                      {label(m)}×
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default TeamPage;
