import { TYPES, effectiveness } from "./types.js";

/** How the whole team takes hits from each attacking type. */
export function defense(team) {
  return TYPES.map((attack) => {
    const multipliers = team.map((member) => effectiveness(attack, member.types));
    return {
      attack,
      multipliers,
      weak: multipliers.filter((m) => m > 1).length,
      resist: multipliers.filter((m) => m < 1).length,
    };
  });
}

/** Attack types that more members fear than resist, worst first. */
export function threats(team) {
  return defense(team)
    .filter((row) => row.weak > row.resist)
    .sort((a, b) => b.weak - b.resist - (a.weak - a.resist) || b.weak - a.weak);
}

/** Defending types the team can hit super effectively with its own types. */
export function coverage(team) {
  return TYPES.filter((target) =>
    team.some((member) => member.types.some((t) => effectiveness(t, [target]) > 1)),
  );
}

/**
 * Rank type combinations by how well they would patch the team:
 * resisting current threats counts most, adding new coverage helps,
 * and sharing a threat's weakness counts against.
 */
export function suggestTypes(team, combos, limit = 3) {
  if (team.length === 0) return [];
  const open = threats(team);
  const covered = new Set(coverage(team));

  return combos
    .map((types) => {
      const blocks = [];
      let score = 0;
      for (const { attack, weak, resist } of open) {
        const multiplier = effectiveness(attack, types);
        const severity = weak - resist;
        if (multiplier < 1) {
          blocks.push(attack);
          score += severity * (multiplier === 0 ? 3 : 2);
        } else if (multiplier > 1) {
          score -= severity * 2;
        }
      }
      const adds = coverage([{ types }]).filter((t) => !covered.has(t));
      return { types, blocks, adds, score: score + adds.length * 0.5 };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.types.length - b.types.length)
    .slice(0, limit);
}
