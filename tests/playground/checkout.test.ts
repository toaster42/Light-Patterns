import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkoutReducer as change,
  formatUsd,
  initialCheckout,
  totals,
} from "../../src/app/playground/checkoutModel";

const ids = ["warranty", "insurance", "donation", "membership"] as const;

test("checkout switches and resets restore only the destination defaults", () => {
  assert.equal(initialCheckout.version, "preselected");
  assert.deepEqual(initialCheckout.selected, new Set(ids));
  const edited = change(initialCheckout, { toggle: "membership" });
  assert.equal(edited.selected.size, 3);
  assert.equal(initialCheckout.selected.size, 4);
  assert.deepEqual(change(edited, "reset"), initialCheckout);
  const empty = change(edited, { version: "opt-in" });
  assert.deepEqual(empty, { version: "opt-in", selected: new Set() });
  const subscribed = change(empty, { toggle: "membership" });
  assert.deepEqual(change(subscribed, "reset"), empty);
  assert.deepEqual(change(subscribed, { version: "preselected" }), initialCheckout);
});

test("all 16 selections in both versions count the first monthly payment once", () => {
  // Expected receipts indexed by the selected bits in ids order, independent of the fixture.
  const due = [
    4000, 4600, 4250, 4850, 4150, 4750, 4400, 5000,
    4500, 5100, 4750, 5350, 4650, 5250, 4900, 5500,
  ];
  for (const version of ["preselected", "opt-in"] as const) {
    for (const [mask, dueCents] of due.entries()) {
      let cart = change(initialCheckout, { version });
      for (const [index, toggle] of ids.entries()) {
        if (Boolean(mask & (1 << index)) !== (version === "preselected"))
          cart = change(cart, { toggle });
      }
      const expected = {
        dueCents,
        extraCents: dueCents - 4000,
        monthlyCents: mask & 8 ? 500 : 0,
      };
      assert.deepEqual(totals(cart), expected, version + " mask " + mask);
      const toggle = { toggle: "membership" } as const;
      assert.deepEqual(totals(change(change(cart, toggle), toggle)), expected);
    }
  }
  assert.equal(formatUsd(250), "$2.50");
  assert.equal(formatUsd(0), "$0.00");
});
