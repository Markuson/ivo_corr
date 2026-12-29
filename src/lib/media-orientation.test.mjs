import assert from "node:assert/strict";
import test from "node:test";
import { groupByOrientation, parseMediaSize } from "./media-orientation.ts";

test("groupByOrientation keeps one run when all items match", () => {
  assert.deepEqual(groupByOrientation(["a", "b"], [true, true]), [
    { portrait: true, items: ["a", "b"] },
  ]);
});

test("groupByOrientation splits mixed items without reordering them", () => {
  assert.deepEqual(
    groupByOrientation(["a", "b", "c", "d"], [true, false, false, true]),
    [
      { portrait: true, items: ["a"] },
      { portrait: false, items: ["b", "c"] },
      { portrait: true, items: ["d"] },
    ],
  );
});

test("groupByOrientation returns no runs for an empty gallery", () => {
  assert.deepEqual(groupByOrientation([], []), []);
});

test("parseMediaSize reads the output size", () => {
  assert.deepEqual(
    parseMediaSize({ input: {}, output: { width: 600, height: 750 } }),
    { width: 600, height: 750 },
  );
});

test("parseMediaSize rejects unexpected responses", () => {
  for (const body of [null, "x", {}, { output: null }, { output: { width: "1", height: 2 } }]) {
    assert.equal(parseMediaSize(body), null);
  }
});
