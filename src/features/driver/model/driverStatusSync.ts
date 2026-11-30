import { useEffect, useRef } from "react";
import { AppState as Lifecycle } from "react-native";
import type { OperationalStatus } from "../../../domain/models";
import {
  driverOrdersService,
  type BackendDriverProfile,
} from "../../../services/orders/driverOrdersService";
import { driverSocketService } from "../../../services/realtime/driverSocketService";
import { useApp } from "../../../store/AppProvider";

// El estado del chofer lo calcula el servidor: En servicio al iniciar un recorrido, En pausa si
// se pierde la conexión y Desconectado cuando la sede cierra. La app lo lee al abrir, al volver
// a primer plano, al reconectarse y cuando el servidor avisa (`driver:status:changed`).

type Execute = ReturnType<typeof useApp>["execute"];

export function applyDriverProfileStatus(execute: Execute, profile: BackendDriverProfile): void {
  execute((repo) =>
    repo.syncDriverStatusFromServer(
      profile.status as OperationalStatus,
      profile.statusReason ?? null,
      profile.statusChangedAt ?? null,
    ),
  );
}

export function useDriverStatusSync(enabled: boolean): void {
  const { execute } = useApp();
  const executeRef = useRef(execute);
  executeRef.current = execute;

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    const refresh = () => {
      void driverOrdersService
        .getMyProfile()
        .then((profile) => {
          if (!cancelled) applyDriverProfileStatus(executeRef.current, profile);
        })
        .catch(() => {
          // Sin conexión se mantiene el último estado conocido; se reintenta al reconectar.
        });
    };
    refresh();
    driverSocketService.on("authenticated", refresh);
    driverSocketService.on("driver:status:changed", refresh);
    const lifecycle = Lifecycle.addEventListener("change", (status) => {
      if (status === "active") refresh();
    });
    return () => {
      cancelled = true;
      driverSocketService.off("authenticated", refresh);
      driverSocketService.off("driver:status:changed", refresh);
      lifecycle.remove();
    };
  }, [enabled]);
}
