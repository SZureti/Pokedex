import { createBrowserRouter, createHashRouter } from "react-router";
import App from "./App.jsx";
import HomePage from "./pages/HomePage.jsx";
import MissingPokemonPage from "./pages/MissingPokemonPage.jsx";
import NotFound from "./pages/NotFound.jsx";
import PokemonPage from "./pages/PokemonPage.jsx";
import TeamPage from "./pages/TeamPage.jsx";

// GitHub Pages has no server-side routing, so production uses hash URLs.
const createRouter = import.meta.env.PROD
  ? createHashRouter
  : createBrowserRouter;

const router = createRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      { path: "team", element: <TeamPage /> },
      {
        path: "pokemon/:name",
        element: <PokemonPage />,
        errorElement: <MissingPokemonPage />,
      },
    ],
  },
  { path: "*", element: <NotFound /> },
]);

export default router;

