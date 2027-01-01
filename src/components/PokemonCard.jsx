import { Link } from "react-router";
import { artwork, dexNumber, pretty } from "../lib/format.js";
import { TYPE_COLORS } from "../lib/types.js";
import CatchButton from "./CatchButton.jsx";
import TypeBadge from "./TypeBadge.jsx";

function PokemonCard({ pokemon }) {
  const { id, name, types } = pokemon;
  return (
    <article className="pokemon-card" style={{ "--type": TYPE_COLORS[types[0]] }}>
      <Link to={`/pokemon/${name}`}>
        <small>{dexNumber(id)}</small>
        <img src={artwork(id)} alt="" loading="lazy" width="150" height="150" />
        <h3>{pretty(name)}</h3>
      </Link>
      <div className="badges">
        {types.map((t) => (
          <TypeBadge key={t} type={t} />
        ))}
      </div>
      <CatchButton pokemon={pokemon} />
    </article>
  );
}

export default PokemonCard;
