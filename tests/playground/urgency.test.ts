import assert from "node:assert/strict";
import { test } from "node:test";
import {
  initialUrgency,
  urgencyReducer as change,
  urgencySnapshot as snapshot,
} from "../../src/app/playground/urgencyModel";

test("refresh restarts only the misleading offer, even after expiry", () => {
  let state = initialUrgency;
  function check(time: string, restarting: number, fixed: number) {
    const view = snapshot(state);
    assert.equal(view.clock, time);
    assert.equal(view.fixed.deadline, "12:10");
    assert.equal(view.misleading.minutes, restarting);
    assert.equal(view.misleading.available, restarting > 0);
    assert.equal(view.fixed.minutes, fixed);
    assert.equal(view.fixed.available, fixed > 0);
  }
  check("12:00", 10, 10);
  state = change(state, "advance");
  check("12:05", 5, 5);
  state = change(state, "refresh");
  check("12:05", 10, 5);
  assert.deepEqual(change(state, "refresh"), state);
  state = change(state, "advance");
  check("12:10", 5, 0);
  state = change(state, "advance");
  check("12:15", 0, 0);
  state = change(state, "refresh");
  check("12:15", 10, 0);
  assert.equal(snapshot(state).misleading.deadline, "12:25");
  state = change(state, "reset");
  check("12:00", 10, 10);
});

test("both offers expire at the boundary and stay expired across midnight", () => {
  let state = change(change(initialUrgency, "advance"), "advance");
  const expired = { minutes: 0, available: false, deadline: "12:10" };
  for (const [steps, clock] of [[0, "12:10"], [142, "Day 2, 00:00"], [144, "Day 2, 12:00"]] as const) {
    for (let i = 0; i < steps; i++) state = change(state, "advance");
    assert.deepEqual(snapshot(state), { clock, fixed: expired, misleading: expired });
  }
  assert.equal(snapshot(change(state, "refresh")).misleading.deadline, "Day 2, 12:10");
});
