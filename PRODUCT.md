# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

El usuario principal es el chofer de Clean & Fresh Laundry. Trabaja en calle o en el vehículo, a menudo con una mano y poca atención visual, y necesita completar recogidas y entregas asignadas.

## Product Purpose

LaundryDriver es la app operativa del chofer: ver la ruta del día, cambiar disponibilidad, navegar a la parada, confirmar custodia de prendas, entregar en planta o al cliente, y hablar con el cliente o soporte. El éxito es completar cada servicio asignado con evidencia y estado correctos.

## Positioning

La app del chofer es la única superficie de campo de Clean & Fresh: combina disponibilidad en vivo, ruta asignada, custodia con código o QR del cliente, navegación externa y chat del pedido.

## Operating Context

El chofer inicia sesión con una cuenta provisionada. En la ruta consulta paradas, abre Google Maps o Waze, llama o escribe al cliente, confirma recogida o entrega, y cierra el tramo en planta cuando corresponde. Los estados y transiciones los confirma el servidor.

## Capabilities and Constraints

- Flujos a conservar: disponibilidad, ruta, servicios, historial, detalle, mapa y navegación externa, confirmación de recogida y entrega, chat, notificaciones push y cierre de sesión.
- Estados reales de disponibilidad: disponible, en servicio, pausa y desconectado.
- La custodia usa el código de 6 dígitos o el QR del cliente.
- Copy operativo en español.
- No hay registro público ni recuperación de contraseña en la app; el acceso lo gestiona administración.
- Datos de turno, número de unidad, ETA de ruta o teléfono de despacho solo se muestran si el producto ya los tiene. No se inventan.

## Brand Commitments

Nombre y marca Clean & Fresh Laundry / CFL. Logo oficial en `assets/`. Voz directa, operativa y en español.

## Evidence on Hand

- App Expo en `LaundryDriver/`
- Rediseño aprobado en `docs/stitch_laundry_driver_app_redesign/` (pantallas HTML, capturas y `cfl_clean_fresh_driver_design_system.md`)
- Flujos en `docs/FLUJOS-DRIVER.md` y separación de roles en `docs/ROLE_SPLIT.md`

## Product Principles

1. El chofer debe leer el siguiente paso de un vistazo.
2. Cada acción operativa conserva las reglas actuales del servidor y de custodia.
3. Solo se muestra información real del servicio, del chofer y del pedido.
4. Los estados de disponibilidad se presentan completos, no como un interruptor simplificado.
5. La navegación principal sigue siendo Mi ruta, Servicios, Historial y Perfil.

## Accessibility & Inclusion

Uso en exterior y en movimiento: objetivos táctiles amplios, contraste alto y jerarquía de estado inequívoca.
