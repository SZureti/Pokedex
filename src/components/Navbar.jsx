import { Link, NavLink } from "react-router";
import SearchBox from "./SearchBox.jsx";

function Navbar({ teamCount }) {
  return (
    <header className="topbar">
      <nav>
        <Link to="/" className="brand">
          <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" width="42" height="42" />
          <h1>POKEDEX</h1>
        </Link>
        <div className="nav-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/team">My Team #{teamCount}</NavLink>
        </div>
        <SearchBox />
      </nav>
    </header>
  );
}

export default Navbar;
