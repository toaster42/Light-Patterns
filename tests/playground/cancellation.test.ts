import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cancellationReducer as move,
  initialCancellation,
  paths,
  stepLabels,
} from "../../src/app/playground/cancellationFlow";

test("only the buried path adds an offer before explicit confirmation", () => {
  const impossible = { version: "clear", screen: "offer" } as const;
  assert.equal(move(impossible, "continue"), impossible);
  for (const version of ["clear", "buried"] as const) {
    let state = move(initialCancellation, { version });
    const screens = [state.screen];
    assert.equal(move(state, "confirm"), state);
    assert.equal(move(state, "continue"), state);
    state = move(state, "cancel");
    if (version === "buried") {
      assert.equal(state.screen, "offer");
      screens.push(state.screen);
      assert.equal(move(state, "confirm"), state);
      assert.equal(move(state, "back").screen, "overview");
      state = move(state, "continue");
    }
    assert.equal(state.screen, "review");
    screens.push(state.screen);
    assert.deepEqual(screens, paths[version]);
    assert.equal(screens.length, version === "buried" ? 3 : 2);
    assert.equal(stepLabels.review, "Confirm simulated cancellation");
    assert.equal(move(state, "back").screen, version === "buried" ? "offer" : "overview");
    assert.equal(move(state, "confirm").screen, "canceled");
  }
});

test("keep, reset and switching cannot carry a cancellation into another path", () => {
  for (const version of ["clear", "buried"] as const) {
    const other = version === "clear" ? "buried" : "clear";
    for (const screen of [...paths[version], "kept", "canceled"] as const) {
      const state = { version, screen };
      if (screen === "kept" || screen === "canceled") {
        for (const action of ["keep", "confirm", "back", "cancel", "continue"] as const)
          assert.equal(move(state, action), state);
      } else {
        assert.deepEqual(move(state, "keep"), { version, screen: "kept" });
      }
      assert.deepEqual(move(state, "reset"), { version, screen: "overview" });
      assert.deepEqual(move(state, { version: other }), { version: other, screen: "overview" });
    }
  }
});
