import { strict as assert } from "node:assert";
import { test } from "node:test";
import { driverHarness } from "./driver.fixture";

test("el estado del chofer es el que calcula el servidor, con su motivo", () => {
  const h = driverHarness();
  h.signIn();
  h.run((repo) => repo.syncDriverStatusFromServer("BREAK", "CONNECTION_LOST", "2026-11-30T15:00:00.000Z"));
  assert.equal(h.state.driver.operationalStatus, "BREAK");
  assert.equal(h.state.driver.statusReason, "CONNECTION_LOST");
  assert.equal(h.state.driver.statusChangedAt, "2026-11-30T15:00:00.000Z");

  // Al reanudar el servidor limpia el motivo.
  h.run((repo) => repo.syncDriverStatusFromServer("AVAILABLE", null, "2026-11-30T15:02:00.000Z"));
  assert.equal(h.state.driver.operationalStatus, "AVAILABLE");
  assert.equal(h.state.driver.statusReason, null);
});
