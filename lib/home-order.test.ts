import { test } from "node:test";
import assert from "node:assert/strict";
import { inHomeOrder } from "./home-order";

const plants = (...slugs: string[]) => slugs.map((slug) => ({ slug }));

test("the home page opens on Pebbles, Arkaik, La Source, then garden order", () => {
  const garden = plants("femfolk", "lasource", "teale", "arkaik", "casa", "pbbls");
  const before = structuredClone(garden);
  assert.deepEqual(
    inHomeOrder(garden),
    plants("pbbls", "arkaik", "lasource", "femfolk", "teale", "casa"),
  );
  assert.deepEqual(garden, before, "the shared dataset's own order is left alone");
});

test("a lead plant missing from the dataset is not conjured", () => {
  assert.deepEqual(inHomeOrder(plants("casa", "lasource")), plants("lasource", "casa"));
});
