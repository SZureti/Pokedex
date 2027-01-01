import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import Footer from "./components/Footer.jsx";
import Navbar from "./components/Navbar.jsx";
import { useTeam } from "./hooks/useTeam.js";

function App() {
  const team = useTeam();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="page">
      <a className="skip" href="#content" onClick={(e) => {
        // A plain hash link would be read as a route by the hash router.
        e.preventDefault();
        document.getElementById("content").focus();
      }}>
        Skip to content
      </a>
      <Navbar teamCount={team.team.length} />
      <main id="content" tabIndex={-1}>
        <Outlet context={team} />
      </main>
      <Footer />
    </div>
  );
}

export default App;
