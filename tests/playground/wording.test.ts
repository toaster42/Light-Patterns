import { test } from "node:test";
import assert from "node:assert/strict";
import {
  examples,
  initialWording,
  visibleLabels,
  wordingReducer,
} from "../../src/app/playground/wording";

const [newsletter, promotion, factual] = examples;
const discount = {
  accept: "Apply 10% off this order",
  decline: "Continue without 10% off",
};

test("neutral wording preserves the offer and undo restores each exact pair", () => {
  assert.deepEqual(examples.map(e => e.id), ["newsletter", "promotion", "factual"]);
  assert.match(newsletter.prompt, /weekly/i);
  assert.match(promotion.prompt, /10% off this order/);
  assert.equal(initialWording.example, newsletter);
  for (const [example, original, neutral] of [
    [
      newsletter,
      { accept: "Send me weekly tips", decline: "No, I prefer to stay uninformed" },
      { accept: "Subscribe to weekly tips", decline: "No thanks" },
    ],
    [
      promotion,
      { accept: "Yes, I love saving", decline: "No, I like paying more" },
      discount,
    ],
  ] as const) {
    let state = wordingReducer(initialWording, { type: "select", example });
    assert.deepEqual(visibleLabels(state), original);
    for (let i = 0; i < 2; i++) {
      state = wordingReducer(state, { type: "toggle" });
      assert.deepEqual(visibleLabels(state), neutral);
      assert.deepEqual(example.original, original);
      state = wordingReducer(state, { type: "toggle" });
      assert.deepEqual(visibleLabels(state), original);
    }
  }
});

test("switching resets the comparison and factual wording cannot be rewritten", () => {
  const changed = wordingReducer(initialWording, { type: "toggle" });
  for (const example of [promotion, factual]) {
    const next = wordingReducer(changed, { type: "select", example });
    assert.equal(next.isNeutral, false);
    assert.deepEqual(visibleLabels(next), example.original);
  }
  const unchanged = wordingReducer(initialWording, { type: "select", example: factual });
  assert.equal(factual.kind, "factual");
  assert.equal(factual.prompt, promotion.prompt);
  assert.deepEqual(visibleLabels(unchanged), discount);
  assert.deepEqual(wordingReducer(unchanged, { type: "toggle" }), unchanged);
});
