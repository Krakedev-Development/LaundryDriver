import { useCallback, useEffect, useState } from "react";
import { notificationsService } from "../../../services/notifications/notificationsService";

export function useUnreadNotifications(enabled: boolean) {
  const [unread, setUnread] = useState(0);

  const refresh = useCallback(async () => {
    if (!enabled) {
      setUnread(0);
      return;
    }
    try {
      const page = await notificationsService.listNotifications({
        unread: true,
        page: 1,
        pageSize: 1,
      });
      setUnread(page.unread ?? page.total ?? 0);
    } catch {
      // El badge se oculta si el servidor no responde.
    }
  }, [enabled]);

  useEffect(() => {
    void refresh();
    if (!enabled) return;
    const timer = setInterval(() => void refresh(), 30000);
    return () => clearInterval(timer);
  }, [enabled, refresh]);

  return { unread, refresh };
}
