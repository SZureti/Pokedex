import { useEffect, useState } from "react";

const KEY = "pokedex.team";
export const TEAM_SIZE = 6;

const isMember = (m) => Number.isInteger(m?.id) && typeof m?.name === "string";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved.filter(isMember).slice(0, TEAM_SIZE) : [];
  } catch {
    return [];
  }
}

export function useTeam() {
  const [team, setTeam] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(team));
    } catch {
      // Storage can be blocked; the team then lasts for this visit only.
    }
  }, [team]);

  return {
    team,
    isFull: team.length >= TEAM_SIZE,
    has: (id) => team.some((m) => m.id === id),
    toggle: ({ id, name }) =>
      setTeam((current) => {
        if (current.some((m) => m.id === id)) return current.filter((m) => m.id !== id);
        return current.length >= TEAM_SIZE ? current : [...current, { id, name }];
      }),
    replace: (members) => setTeam(members.slice(0, TEAM_SIZE)),
  };
}
