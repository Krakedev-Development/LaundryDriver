import { strict as assert } from "node:assert";
import { test } from "node:test";
import type { Order } from "../src/domain/models";
import { driverHarness } from "./driver.fixture";

// Un pedido del servidor (id UUID) tomando como base uno del estado de prueba.
function serverOrder(base: Order, id: string, version: number, status: Order["status"]): Order {
  return { ...base, id, version, status };
}

const ID_A = "11111111-1111-4111-8111-111111111111";
const ID_B = "22222222-2222-4222-8222-222222222222";

test("una lista más vieja no pisa la versión más nueva que trajo el aviso del socket", () => {
  const h = driverHarness();
  h.signIn();
  const base = h.state.orders[0];
  h.run((repo) => repo.syncAssignedOrders([serverOrder(base, ID_A, 5, "DELIVERY_ASSIGNED")]));
  h.run((repo) => repo.syncAssignedOrders([serverOrder(base, ID_A, 4, "READY_FOR_DELIVERY")]));
  const order = h.state.orders.find((o) => o.id === ID_A)!;
  assert.equal(order.version, 5);
  assert.equal(order.status, "DELIVERY_ASSIGNED");

  // Una versión igual o mayor sí se aplica.
  h.run((repo) => repo.syncAssignedOrders([serverOrder(base, ID_A, 6, "OUT_FOR_DELIVERY")]));
  assert.equal(h.state.orders.find((o) => o.id === ID_A)!.status, "OUT_FOR_DELIVERY");
});

test("una lista pedida antes de una asignación nueva no quita ese pedido", () => {
  const h = driverHarness();
  h.signIn();
  const base = h.state.orders[0];
  h.run((repo) => repo.syncAssignedOrders([serverOrder(base, ID_A, 1, "PICKUP_ASSIGNED")]));
  const fetchedAt = Date.now() - 1_000; // La lista se pidió antes de que llegara el aviso.
  h.run((repo) => repo.syncAssignedOrders([serverOrder(base, ID_B, 1, "PICKUP_ASSIGNED")]));
  h.run((repo) => repo.pruneUnassignedOrders([ID_A], fetchedAt));
  assert.ok(h.state.orders.some((o) => o.id === ID_B));

  // Una lista pedida después sí lo quita si el servidor ya no lo trae (lo liberaron).
  h.run((repo) => repo.pruneUnassignedOrders([ID_A], Date.now() + 1_000));
  assert.ok(!h.state.orders.some((o) => o.id === ID_B));
});

test("un pedido sin detalle (solo resumen) no borra la dirección ni la franja ya conocidas", () => {
  const h = driverHarness();
  h.signIn();
  const base = h.state.orders[0];
  const full = serverOrder(base, ID_A, 3, "DELIVERY_ASSIGNED");
  full.delivery = { ...full.delivery, addressFull: "Av. 9 de Octubre 100", timeSlot: "10:00 - 12:00" };
  full.customerName = "Ana Torres";
  h.run((repo) => repo.syncAssignedOrders([full]));

  const summaryOnly: Order = {
    ...serverOrder(base, ID_A, 4, "OUT_FOR_DELIVERY"),
    customerName: "Cliente",
    delivery: { ...full.delivery, addressFull: "Dirección no disponible", timeSlot: "Sin horario" },
    detailMissing: true,
  };
  h.run((repo) => repo.syncAssignedOrders([summaryOnly]));
  let order = h.state.orders.find((o) => o.id === ID_A)!;
  assert.equal(order.status, "OUT_FOR_DELIVERY");
  assert.equal(order.version, 4);
  assert.equal(order.delivery.addressFull, "Av. 9 de Octubre 100");
  assert.equal(order.delivery.timeSlot, "10:00 - 12:00");
  assert.equal(order.customerName, "Ana Torres");

  // Cuando llega el detalle completo se quita la marca de incompleto.
  h.run((repo) => repo.syncAssignedOrders([{ ...full, version: 5 }]));
  order = h.state.orders.find((o) => o.id === ID_A)!;
  assert.equal(order.detailMissing, undefined);
});

test("la solicitud se muestra con el número SOL de la web, nunca con el id interno", async () => {
  const { orderLabel } = await import("../src/domain/models");
  assert.equal(orderLabel({ id: ID_A, number: 42 }), "SOL-0042");
  assert.equal(orderLabel({ id: ID_A, number: 12345 }), "SOL-12345");
  assert.equal(orderLabel({ id: ID_A }), "Solicitud");
  assert.equal(orderLabel({ id: "SOL-4587" }), "SOL-4587");
});

test('reprogramar actualiza el horario del mismo pedido y reintenta detalles incompletos', () => {
  const h = driverHarness(); h.signIn();
  const base = h.state.orders[0];
  const id = '33333333-3333-4333-8333-333333333333';
  const old = serverOrder(base, id, 1, 'DELIVERY_ASSIGNED');
  h.run(repo => repo.syncAssignedOrders([old]));
  h.run(repo => repo.syncAssignedOrders([{ ...old, version: 2, detailMissing: true }]));
  assert.equal(h.state.orders.find(order => order.id === id)!.detailMissing, true);
  const updated = { ...old, version: 3, delivery: { ...old.delivery, date: '2099-12-18', timeSlot: '14:00 - 16:00' } };
  h.run(repo => repo.syncAssignedOrders([updated]));
  assert.equal(h.state.orders.filter(order => order.id === id).length, 1);
  assert.equal(h.state.orders.find(order => order.id === id)!.delivery.date, '2099-12-18');
  assert.equal(h.state.orders.find(order => order.id === id)!.detailMissing, undefined);
});
