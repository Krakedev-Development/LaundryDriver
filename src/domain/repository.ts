import { authenticateSession } from "@laundry/mobile-auth";
import { facilities } from "./catalog";
import {
  type AppState,
  type Driver,
  type OperationalStatus,
  type Order,
  type OrderStatus,
} from "./models";
import { PlantOperations } from "./operations/PlantOperations";

// Los pedidos que vienen del servidor tienen id UUID; los de prueba no.
const SERVER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Cuándo se recibió por última vez cada pedido del servidor. Sirve para que una lista completa
// pedida antes de un aviso del socket no quite un pedido recién asignado que esa lista no traía.
const lastSyncedAt = new Map<string, number>();
import { clone, refreshSchedule } from "./state";
import {
  authService,
  DRIVER_ONLY_ERROR_MESSAGE,
  type AuthLoginResponse,
  type AuthUser,
} from "../services/auth/authService";
export {
  clone,
  initializeState,
  refreshSchedule,
  today,
  scheduleDate,
} from "./state";
export { visibleOrders, slotRange } from "./selectors";

export class LaundryRepository extends PlantOperations {
  authenticateFromApi(user: AuthUser, passwordHash = ""): void {
    if (!user || user.role !== "DRIVER") {
      throw Error(DRIVER_ONLY_ERROR_MESSAGE);
    }

    const prevDriverId = this.state.driver.id;
    const normalizedEmail = user.email.trim().toLowerCase();
    const resolvedName = user.name.trim() || this.state.driver.name;
    const resolvedFacilityName =
      (user.facilityName && user.facilityName.trim()) ||
      (user.facilityId
        ? facilities.find((f) => f.id === user.facilityId)?.name
        : undefined) ||
      this.state.driver.facilityName;

    this.state.driver = {
      ...this.state.driver,
      id: user.id,
      name: resolvedName,
      email: normalizedEmail,
      facilityName: resolvedFacilityName,
      mustChangePassword: user.status === "PASSWORD_CHANGE_REQUIRED",
    };

    for (const order of this.state.orders) {
      if (
        order.assignedDriverId === prevDriverId ||
        order.assignedDriverId === user.id
      ) {
        order.assignedDriverId = user.id;
        order.assignedDriverName = resolvedName;
      }
    }

    for (const messages of Object.values(this.state.chatMessages)) {
      for (const message of messages) {
        if (
          message.senderRole === "DRIVER" &&
          (message.senderId === prevDriverId || message.senderId === user.id)
        ) {
          message.senderId = user.id;
          message.senderName = resolvedName;
        }
      }
    }

    const existingAccount = this.state.accounts.find(
      (account) =>
        account.id === user.id ||
        account.id === prevDriverId ||
        account.email.trim().toLowerCase() === normalizedEmail ||
        account.role === "DRIVER",
    );

    if (existingAccount) {
      existingAccount.id = user.id;
      existingAccount.email = normalizedEmail;
      existingAccount.role = "DRIVER";
      if (passwordHash) {
        existingAccount.passwordHash = passwordHash;
      }
    } else {
      this.state.accounts.push({
        id: user.id,
        email: normalizedEmail,
        role: "DRIVER",
        passwordHash,
      });
    }

    this.state.session = { id: user.id, role: "DRIVER" };
  }

  login(email: string, passwordHash: string, apiUser?: AuthUser): void {
    if (apiUser) {
      this.authenticateFromApi(apiUser, passwordHash);
      return;
    }
    this.state.session = authenticateSession(
      this.state.accounts,
      email,
      passwordHash,
      "DRIVER",
    );
  }

  async loginWithApi(
    email: string,
    password: string,
    passwordHash = "",
  ): Promise<AuthLoginResponse> {
    const response = await authService.login({ email, password });
    this.authenticateFromApi(response.user, passwordHash);
    return response;
  }

  logout(): void {
    this.state.session = null;
    void authService.logout();
  }

  changePassword(
    currentHash: string,
    newHash: string,
    forced = false,
    apiUser?: AuthUser,
  ): void {
    if (apiUser) {
      this.authenticateFromApi(
        {
          ...apiUser,
          status: "ACTIVE",
        },
        newHash,
      );
      this.state.driver.mustChangePassword = false;
      return;
    }

    const a = this.state.accounts.find((a) => a.id === this.state.session?.id);
    if (!a || (!forced && a.passwordHash !== currentHash))
      throw Error("La contraseña actual es incorrecta.");
    if (
      forced &&
      (a.role !== "DRIVER" || !this.state.driver.mustChangePassword)
    )
      throw Error("No hay cambio obligatorio pendiente.");
    a.passwordHash = newHash;
    if (a.role === "DRIVER") this.state.driver.mustChangePassword = false;
  }

  async changePasswordWithApi(
    currentPassword: string,
    newPassword: string,
    newPasswordHash = "",
    forced = false,
  ): Promise<AuthLoginResponse> {
    const response = await authService.changePassword({
      currentPassword,
      newPassword,
    });
    this.changePassword("", newPasswordHash, forced, response.user);
    return response;
  }

  sendChatMessage(orderId: string, text: string): void {
    const o = this.order(orderId);
    if (!text.trim()) throw Error("Escribe un mensaje.");
    const session = this.state.session!;
    const sender = this.state.driver;
    (this.state.chatMessages[o.id] ??= []).push({
      id: this.id("msg"),
      orderId,
      senderId: sender.id,
      senderName: sender.name,
      senderRole: session.role,
      text: text.trim(),
      timestamp: this.stamp(),
    });
  }

  setDriverOperationalStatus(status: OperationalStatus): void {
    if (this.state.session?.role !== "DRIVER")
      throw Error("Se requiere sesión de chofer.");
    this.state.driver.operationalStatus = status;
  }

  /** Estado que calculó el servidor: es la fuente de verdad para la tarjeta de disponibilidad. */
  syncDriverStatusFromServer(
    status: OperationalStatus,
    reason: Driver["statusReason"] = null,
    changedAt: string | null = null,
  ): void {
    this.state.driver.operationalStatus = status;
    this.state.driver.statusReason = reason;
    this.state.driver.statusChangedAt = changedAt;
  }

  /** Perfil real del chofer: vehículo, placa, zona, sede y entregas del día. */
  syncDriverProfileFromServer(profile: {
    status: OperationalStatus;
    statusReason?: Driver["statusReason"];
    statusChangedAt?: string | null;
    vehicle?: string | null;
    plate?: string | null;
    facilityName?: string | null;
    facilityPhone?: string | null;
    zoneName?: string | null;
    openingHours?: string | null;
    completedDeliveriesToday?: number;
    latitude?: number | null;
    longitude?: number | null;
    phone?: string | null;
  }): void {
    this.syncDriverStatusFromServer(
      profile.status,
      profile.statusReason ?? null,
      profile.statusChangedAt ?? null,
    );
    if (profile.vehicle?.trim()) this.state.driver.vehicleModel = profile.vehicle.trim();
    if (profile.plate?.trim()) this.state.driver.vehiclePlate = profile.plate.trim();
    if (profile.facilityName?.trim())
      this.state.driver.facilityName = profile.facilityName.trim();
    if (profile.facilityPhone?.trim())
      this.state.driver.facilityPhone = profile.facilityPhone.trim();
    if (profile.zoneName?.trim()) this.state.driver.zoneName = profile.zoneName.trim();
    if (profile.openingHours?.trim())
      this.state.driver.openingHours = profile.openingHours.trim();
    if (typeof profile.completedDeliveriesToday === "number")
      this.state.driver.completedDeliveriesCount = profile.completedDeliveriesToday;
    if (profile.phone?.trim()) this.state.driver.phone = profile.phone.trim();
    if (
      typeof profile.latitude === "number" &&
      typeof profile.longitude === "number"
    ) {
      this.state.driver.currentLat = profile.latitude;
      this.state.driver.currentLng = profile.longitude;
    }
  }

  setDriverLocation(latitude: number, longitude: number): void {
    if (this.state.session?.role !== "DRIVER")
      throw Error("Se requiere sesión de chofer.");
    this.state.driver.currentLat = latitude;
    this.state.driver.currentLng = longitude;
  }

  syncAssignedOrders(apiOrders: Order[]): void {
    const driverId = this.state.session?.id || this.state.driver.id;
    const driverName = this.state.driver.name;

    for (const apiOrder of apiOrders) {
      const existingIndex = this.state.orders.findIndex(
        (o) => o.id === apiOrder.id,
      );
      lastSyncedAt.set(apiOrder.id, Date.now());
      const syncedOrder: Order = {
        ...apiOrder,
        assignedDriverId: driverId,
        assignedDriverName: driverName,
        // Explícito: un detalle completo borra la marca de incompleto de la copia anterior.
        detailMissing: apiOrder.detailMissing || undefined,
      };

      if (existingIndex >= 0 && apiOrder.detailMissing) {
        // Solo el resumen (falló el detalle): se toman estado y versión si son más nuevos, sin
        // perder la dirección, la franja, el cliente ni las prendas que ya se conocían.
        const current = this.state.orders[existingIndex];
        if ((apiOrder.version ?? 0) >= (current.version ?? 0)) {
          current.status = apiOrder.status;
          current.version = apiOrder.version;
          current.detailMissing = true;
        }
        continue;
      }

      if (existingIndex >= 0) {
        // Una lectura más lenta que empezó antes del cambio (p. ej. la lista completa al abrir
        // una pantalla) no pisa la copia más nueva que ya trajo el aviso del socket.
        const current = this.state.orders[existingIndex];
        if (
          SERVER_ID.test(apiOrder.id) &&
          typeof current.version === "number" &&
          typeof apiOrder.version === "number" &&
          apiOrder.version < current.version
        )
          continue;
        this.state.orders[existingIndex] = {
          ...this.state.orders[existingIndex],
          ...syncedOrder,
        };
      } else {
        this.state.orders.unshift(syncedOrder);
      }
    }
  }

  /** Quita un pedido que ya no es del chofer (la sede lo liberó o el cliente reprogramó). */
  removeOrder(orderId: string): void {
    this.state.orders = this.state.orders.filter((o) => o.id !== orderId);
  }

  /**
   * Tras leer la lista completa del servidor, quita los pedidos del servidor que siguen abiertos
   * en el teléfono pero ya no están asignados al chofer. Los de prueba (sin UUID) no se tocan.
   * `fetchedAt`: cuándo se pidió la lista; lo recibido después por otra vía no se quita.
   */
  pruneUnassignedOrders(serverIds: readonly string[], fetchedAt?: number): void {
    const keep = new Set(serverIds);
    this.state.orders = this.state.orders.filter(
      (o) =>
        keep.has(o.id) ||
        (fetchedAt !== undefined && (lastSyncedAt.get(o.id) ?? 0) > fetchedAt) ||
        !SERVER_ID.test(o.id),
    );
  }

  updateOrderVersion(
    orderId: string,
    version: number,
    status?: OrderStatus,
  ): void {
    const order = this.state.orders.find((o) => o.id === orderId);
    if (order) {
      order.version = version;
      if (status) {
        order.status = status;
      }
    }
  }
}

export function transact<T>(
  state: AppState,
  action: (repo: LaundryRepository) => T,
  now = new Date(),
): { state: AppState; result: T } {
  const next = clone(state);
  refreshSchedule(next, now);
  const repo = new LaundryRepository(next, now);
  const result = action(repo);
  return { state: repo.state, result };
}
