import { Link, useRouteError } from "react-router";

function MissingPokemonPage() {
  const error = useRouteError();
  // Only a bad name is the visitor's fault; anything else is a bug.
  const missing = error.message.startsWith("No such pokemon");
  return (
    <div className="notice">
      <div className="error">{missing ? error.message : "Something went wrong on this page."}</div>
      {missing && <p>Check the spelling, or try a number from 1 to 1025.</p>}
      <Link to="/" className="btn primary">Back to all Pokémon</Link>
    </div>
  );
}

export default MissingPokemonPage;
