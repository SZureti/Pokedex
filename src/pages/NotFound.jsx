import { Link } from "react-router";

function NotFound() {
  return (
    <div className="notfound">
      <div>404 Pokemon Not Found</div>
      <p><Link to="/">Back to the Pokedex</Link></p>
    </div>
  );
}

export default NotFound;
