import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  availabilityPendingDetail,
  availabilitySuccessMessage,
  availabilityView,
} from "../src/features/driver/model/driverAvailability";

const clock = () => "10:42";

test("disponible: interruptor encendido que desconecta con un toque", () => {
  const v = availabilityView({ status: "AVAILABLE" });
  assert.equal(v.label, "Disponible");
  assert.equal(v.detail, "Recibiendo nuevas asignaciones");
  assert.equal(v.switchOn, true);
  assert.equal(v.switchLocked, false);
  assert.equal(v.toggleTo, "OFFLINE");
  assert.equal(v.canResume, false);
  assert.equal(v.note, null);
});

test("en servicio: interruptor bloqueado y el código SOL real del recorrido", () => {
  const v = availabilityView({ status: "ON_SERVICE", serviceLabel: "SOL-0128" });
  assert.equal(v.detail, "SOL-0128 · Recorrido en curso");
  assert.equal(v.switchOn, true);
  assert.equal(v.switchLocked, true);
  assert.equal(v.toggleTo, null, "no hay acción manual durante un servicio");
  assert.equal(v.canResume, false);
  assert.equal(availabilityView({ status: "ON_SERVICE" }).detail, "Recorrido en curso");
});

test("en pausa: hora real del corte, desconectar con el interruptor y Reanudar aparte", () => {
  const v = availabilityView({
    status: "BREAK",
    reason: "CONNECTION_LOST",
    statusChangedAt: "2026-11-30T15:42:00.000Z",
    clock,
  });
  assert.equal(v.label, "En pausa");
  assert.equal(v.detail, "Sin conexión desde las 10:42");
  assert.equal(v.switchOn, true);
  assert.equal(v.toggleTo, "OFFLINE");
  assert.equal(v.canResume, true);
  assert.equal(v.note, "Comprueba tu conexión.");
});

test("Reanudar solo aparece en pausa", () => {
  for (const status of ["AVAILABLE", "ON_SERVICE", "OFFLINE"] as const)
    assert.equal(availabilityView({ status }).canResume, false);
});

test("desconectado: interruptor apagado que conecta con un toque", () => {
  const v = availabilityView({ status: "OFFLINE" });
  assert.equal(v.detail, "No recibes nuevas asignaciones");
  assert.equal(v.switchOn, false);
  assert.equal(v.toggleTo, "AVAILABLE");
  assert.equal(v.note, null);
});

test("cierre de la sede: variante de Desconectado con su aviso, sin un estado nuevo", () => {
  const v = availabilityView({ status: "OFFLINE", reason: "OUT_OF_HOURS" });
  assert.equal(v.tone, "offline");
  assert.equal(v.label, "Desconectado");
  assert.equal(v.detail, "Sede fuera de horario de atención");
  assert.equal(v.note, "Podrás conectarte cuando la sede abra.");
  // La app no conoce la hora de apertura: el servidor decide si ya se puede conectar.
  assert.equal(v.toggleTo, "AVAILABLE");
});

test("mensajes de espera y de éxito según la acción", () => {
  assert.equal(availabilityPendingDetail("OFFLINE", "AVAILABLE"), "Conectando…");
  assert.equal(availabilityPendingDetail("BREAK", "AVAILABLE"), "Reanudando…");
  assert.equal(availabilityPendingDetail("AVAILABLE", "OFFLINE"), "Desconectando…");
  assert.equal(availabilitySuccessMessage("OFFLINE", "AVAILABLE"), "Ahora estás disponible");
  assert.equal(availabilitySuccessMessage("BREAK", "AVAILABLE"), "Disponibilidad reanudada");
  assert.equal(availabilitySuccessMessage("BREAK", "OFFLINE"), "Te has desconectado");
});
