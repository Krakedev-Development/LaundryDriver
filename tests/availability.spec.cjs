const { test, expect, STATE_KEY } = require("./support/fixtures.cjs");

const cors = { "access-control-allow-origin": "*" };

// Pone al chofer sembrado en un estado confirmado y deja una sesión con token.
async function asDriver(page, driver) {
  await page.addInitScript(
    ({ key, driver }) => {
      localStorage.setItem("laundry.driver.auth.accessToken", "test-access");
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const state = JSON.parse(raw);
      state.driver = { ...state.driver, ...driver };
      localStorage.setItem(key, JSON.stringify(state));
    },
    { key: STATE_KEY, driver },
  );
}

// El servidor simulado responde el perfil confirmado y el cambio de estado.
async function mockServer(page, { current, onStatus }) {
  const calls = [];
  await page.route("**/api/v1/drivers/me**", async (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS")
      return route.fulfill({
        status: 204,
        headers: { ...cors, "access-control-allow-headers": "*", "access-control-allow-methods": "*" },
      });
    const send = (status, body) =>
      route.fulfill({ status, headers: cors, contentType: "application/json", body: JSON.stringify(body) });
    if (req.url().endsWith("/drivers/me/status") && req.method() === "PUT") {
      const { status } = req.postDataJSON();
      calls.push(status);
      const reply = await onStatus(status);
      return send(reply.code, reply.body);
    }
    if (req.url().endsWith("/drivers/me")) return send(200, { id: "drv-1", ...current });
    return route.fallback();
  });
  return calls;
}

// Las pestañas quedan montadas: se toma solo el control visible.
const control = (page) => page.locator("[data-testid=driver-availability]:visible");
const toggle = (page) => control(page).getByRole("switch");

async function openRoute(page) {
  await page.goto("/");
  await expect(page.getByRole("tab", { name: "Mi ruta", exact: true })).toBeVisible();
  await expect(control(page)).toBeVisible();
}

test("disponible: un toque desconecta, sin modales, y el estado cambia solo al confirmar", async ({ page }) => {
  await asDriver(page, { operationalStatus: "AVAILABLE", statusReason: null });
  let release;
  const calls = await mockServer(page, {
    current: { status: "AVAILABLE", statusReason: null },
    onStatus: (status) =>
      new Promise((resolve) => {
        release = () => resolve({ code: 200, body: { id: "drv-1", status, statusReason: null } });
      }),
  });
  await openRoute(page);
  await expect(control(page)).toContainText("Disponible");
  await expect(control(page)).toContainText("Recibiendo nuevas asignaciones");
  await expect(toggle(page)).toHaveAttribute("aria-checked", "true");
  await control(page).screenshot({ path: "test-results/availability-available.png" });
  await page.screenshot({ path: "test-results/availability-route-screen.png" });

  // Dos toques seguidos: una sola solicitud, y el estado no cambia hasta la respuesta.
  await toggle(page).click();
  await toggle(page).click({ force: true });
  await expect(control(page)).toContainText("Desconectando…");
  await expect(control(page)).toContainText("Disponible");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  release();
  await expect(control(page)).toContainText("Desconectado");
  await expect(page.getByText("Te has desconectado")).toBeVisible();
  expect(calls).toEqual(["OFFLINE"]);
});

test("desconectado: un toque conecta", async ({ page }) => {
  await asDriver(page, { operationalStatus: "OFFLINE", statusReason: null });
  const calls = await mockServer(page, {
    current: { status: "OFFLINE", statusReason: null },
    onStatus: async (status) => ({ code: 200, body: { id: "drv-1", status, statusReason: null } }),
  });
  await openRoute(page);
  await expect(toggle(page)).toHaveAttribute("aria-checked", "false");
  await expect(control(page)).toContainText("No recibes nuevas asignaciones");
  await control(page).screenshot({ path: "test-results/availability-offline.png" });
  await toggle(page).click();
  await expect(control(page)).toContainText("Disponible");
  await expect(page.getByText("Ahora estás disponible")).toBeVisible();
  expect(calls).toEqual(["AVAILABLE"]);
});

test("un error conserva el último estado confirmado y lo informa", async ({ page }) => {
  await asDriver(page, { operationalStatus: "OFFLINE", statusReason: "OUT_OF_HOURS" });
  await mockServer(page, {
    current: { status: "OFFLINE", statusReason: "OUT_OF_HOURS" },
    onStatus: async () => ({
      code: 422,
      body: { message: "Tu sede está fuera de su horario de atención; podrás conectarte cuando abra." },
    }),
  });
  await openRoute(page);
  await expect(control(page)).toContainText("Sede fuera de horario de atención");
  await expect(control(page)).toContainText("Podrás conectarte cuando la sede abra.");
  await control(page).screenshot({ path: "test-results/availability-out-of-hours.png" });
  await toggle(page).click();
  await expect(control(page).getByRole("alert")).toContainText("No se pudo actualizar tu disponibilidad");
  await expect(control(page)).toContainText("Desconectado");
  await expect(toggle(page)).toHaveAttribute("aria-checked", "false");
});

test("en servicio: interruptor bloqueado con el código SOL del recorrido", async ({ page }) => {
  await asDriver(page, { operationalStatus: "ON_SERVICE", statusReason: null });
  const calls = await mockServer(page, {
    current: { status: "ON_SERVICE", statusReason: null },
    onStatus: async (status) => ({ code: 200, body: { id: "drv-1", status } }),
  });
  await openRoute(page);
  await expect(control(page)).toContainText("En servicio");
  await expect(control(page)).toContainText("Recorrido en curso");
  await expect(toggle(page)).toHaveAttribute("aria-checked", "true");
  await expect(toggle(page)).toBeDisabled();
  await control(page).screenshot({ path: "test-results/availability-on-service.png" });
  expect(calls).toEqual([]);
});

test("en pausa: Reanudar o desconectarse con el interruptor", async ({ page }) => {
  await asDriver(page, {
    operationalStatus: "BREAK",
    statusReason: "CONNECTION_LOST",
    statusChangedAt: "2026-11-30T15:42:00.000Z",
  });
  const calls = await mockServer(page, {
    current: { status: "BREAK", statusReason: "CONNECTION_LOST", statusChangedAt: "2026-11-30T15:42:00.000Z" },
    onStatus: async (status) => ({ code: 200, body: { id: "drv-1", status, statusReason: null } }),
  });
  await openRoute(page);
  await expect(control(page)).toContainText("En pausa");
  await expect(control(page)).toContainText(/Sin conexión desde las \d{2}:\d{2}/);
  await expect(control(page)).toContainText("Comprueba tu conexión.");
  await control(page).screenshot({ path: "test-results/availability-paused.png" });
  await control(page).getByRole("button", { name: "Reanudar disponibilidad" }).click();
  await expect(control(page)).toContainText("Disponible");
  await expect(page.getByText("Disponibilidad reanudada")).toBeVisible();
  await expect(control(page).getByRole("button", { name: "Reanudar disponibilidad" })).toHaveCount(0);
  expect(calls).toEqual(["AVAILABLE"]);
});

test("la tarjeta de ruta ya no tiene acciones ni etiquetas de disponibilidad, y el perfil usa el mismo control", async ({ page }) => {
  await asDriver(page, { operationalStatus: "AVAILABLE", statusReason: null });
  await mockServer(page, {
    current: { status: "AVAILABLE", statusReason: null },
    onStatus: async (status) => ({ code: 200, body: { id: "drv-1", status } }),
  });
  await openRoute(page);
  await expect(page.getByText("Ruta del día")).toBeVisible();
  await expect(page.getByRole("button", { name: /Desconectarme|Conectarme/ })).toHaveCount(0);
  await expect(page.getByText("Cambiar disponibilidad")).toHaveCount(0);
  await expect(page.getByRole("switch")).toHaveCount(1);

  await page.getByRole("tab", { name: "Perfil", exact: true }).click();
  await expect(page.getByText("Estado operativo en campo")).toBeVisible();
  // Una instancia del mismo componente por pantalla (la de ruta queda montada en su pestaña).
  const all = page.getByTestId("driver-availability");
  await expect(all).toHaveCount(2);
  await expect(all.nth(1)).toContainText("Disponible");
  await expect(all.nth(1).getByRole("switch")).toHaveAttribute("aria-checked", "true");
  await page.screenshot({ path: "test-results/availability-profile.png", fullPage: true });
});

test("en una pantalla angosta el control no desborda y conserva el área táctil", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await asDriver(page, {
    operationalStatus: "BREAK",
    statusReason: "CONNECTION_LOST",
    statusChangedAt: "2026-11-30T15:42:00.000Z",
  });
  await mockServer(page, {
    current: { status: "BREAK", statusReason: "CONNECTION_LOST" },
    onStatus: async (status) => ({ code: 200, body: { id: "drv-1", status } }),
  });
  await openRoute(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const box = await toggle(page).boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(48);
  await control(page).screenshot({ path: "test-results/availability-narrow.png" });
});
