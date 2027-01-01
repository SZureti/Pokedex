import assert from "node:assert/strict";
import { test } from "node:test";
import { coverage, suggestTypes, threats } from "../src/lib/analysis.js";
import { effectiveness } from "../src/lib/types.js";

const charizard = { types: ["fire", "flying"] };

test("dual types multiply, including immunities", () => {
  assert.equal(effectiveness("rock", charizard.types), 4);
  assert.equal(effectiveness("grass", charizard.types), 0.25);
  assert.equal(effectiveness("ground", charizard.types), 0);
  assert.equal(effectiveness("normal", ["ghost"]), 0);
});

test("threats are attacks that more members fear than resist", () => {
  const names = threats([charizard]).map((t) => t.attack);
  assert.deepEqual(names.sort(), ["electric", "rock", "water"]);
  assert.deepEqual(threats([]), []);
});

test("coverage lists types hit super effectively", () => {
  assert.deepEqual(coverage([{ types: ["electric"] }]), ["water", "flying"]);
});

test("suggestions patch an open weakness", () => {
  const [best] = suggestTypes([charizard], [["bug"], ["ground"], ["water", "ground"]]);
  assert.ok(best.blocks.includes("electric"));
  assert.deepEqual(suggestTypes([], [["ground"]]), []);
});
