---
name: CFL Clean & Fresh Driver
description: App de campo del chofer con hero navy, canvas frío y acento pistacho.
colors:
  hero-dark: "#0A1F44"
  on-hero-dark: "#FFFFFF"
  primary: "#0D3E7C"
  on-primary: "#FFFFFF"
  vivid-blue: "#1579E6"
  soft-blue: "#5BAFF9"
  cool-surface: "#EAF6FF"
  pistachio: "#8FCF6A"
  pistachio-text: "#2E5D2C"
  green-surface: "#F3FBE6"
  green-surface-strong: "#C7E9A5"
  background: "#F5F8FC"
  surface: "#FFFFFF"
  text: "#0A1F44"
  muted: "#4A5D79"
  border: "#CBD5E1"
  divider: "#E2E8F0"
  success: "#2E7D5B"
  warning: "#B45309"
  warning-soft: "#FEF3C7"
  danger: "#C62828"
typography:
  display:
    fontFamily: "RedHatDisplay-Bold"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.21
    letterSpacing: "-0.4px"
  title:
    fontFamily: "RedHatDisplay-Bold"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.27
  body:
    fontFamily: "RadioCanadaBig-Medium"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: 1.47
  label:
    fontFamily: "RadioCanadaBig-SemiBold"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.29
  mono:
    fontFamily: "RedHatMono-SemiBold"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.38
    letterSpacing: "0.2px"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  screen: "16px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: "52px"
  button-secondary:
    backgroundColor: "{colors.cool-surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    height: "52px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "16px"
  input:
    backgroundColor: "{colors.cool-surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
  chip-live:
    backgroundColor: "{colors.green-surface}"
    textColor: "{colors.pistachio-text}"
    rounded: "{rounded.pill}"
---

# Design System: CFL Clean & Fresh Driver

## Overview

**Creative North Star: "Cabina de ruta"**

LaundryDriver se lee de un vistazo en la calle o en el vehículo: disponibilidad, siguiente parada y la acción de custodia. El hero navy `#0A1F44` ancla la marca; las tarjetas blancas flotan sobre el canvas `#F5F8FC`. El pistacho `#8FCF6A` marca lo vivo sobre oscuro. El azul de marca `#0D3E7C` ejecuta la acción.

El sistema rechaza el encabezado blanco con logo centrado y las tarjetas genéricas de la versión anterior. Conserva flujos, estados reales y copy operativo en español. No inventa turno, número de unidad, ETA ni teléfono de despacho.

**Key Characteristics:**
- Hero navy con logo a la izquierda y campana a la derecha
- Disponibilidad real: Disponible, En servicio, En pausa, Desconectado
- Titulares Red Hat Display, cuerpo Radio Canada Big, códigos Red Hat Mono
- Acciones primarias en azul de marca; pistacho solo sobre oscuro o como indicador vivo

## Colors

Paleta fría de operación: navy de cabina, superficies blancas y un acento pistacho reservado.

### Primary
- **Azul de marca** (`#0D3E7C`): botones primarios, pestaña activa, enlaces y códigos de servicio.

### Secondary
- **Pistacho** (`#8FCF6A`): interruptor de disponibilidad, campana con novedades y metadatos sobre navy. Nunca como texto sobre blanco.
- **Texto pistacho** (`#2E5D2C`): único tono verde para texto sobre superficies claras o verdes.

### Neutral
- **Hero navy** (`#0A1F44`): encabezados, login y resúmenes de navegación.
- **Canvas** (`#F5F8FC`): fondo de pantalla.
- **Superficie** (`#FFFFFF`): tarjetas y barras.
- **Texto** (`#0A1F44`) y **apagado** (`#4A5D79`): cuerpo y metadatos.
- **Superficie fría** (`#EAF6FF`): inputs, filas seleccionadas y botones secundarios.

### Named Rules
**The Pistachio-On-Dark Rule.** El pistacho vive sobre navy o como punto de estado. Sobre claro se usa `pistachio-text`.

## Typography

**Display Font:** Red Hat Display Bold
**Body Font:** Radio Canada Big (400/500/600/700)
**Label/Mono Font:** Red Hat Mono SemiBold

**Character:** Titulares compactos de operación y cuerpo legible a un brazo de distancia. Los códigos SOL y coordenadas van en mono.

### Hierarchy
- **Display** (700, 28/34): títulos de sistema poco frecuentes.
- **Title** (700, 22/28): nombre del chofer y encabezados de pantalla en el hero.
- **Body** (500, 15/22): instrucciones y datos de parada.
- **Label** (600, 14/18): botones y pestañas.
- **Mono** (600, 13/18): SOL, placa, coordenadas.

### Named Rules
**The Code-In-Mono Rule.** Identificadores de servicio, placa y coordenadas usan Red Hat Mono.

## Layout

Pantalla de teléfono con padding 16 y ancho máximo 780 en web. El hero navy ocupa el tope; el contenido scrollea debajo. Las pestañas Mi ruta, Servicios, Historial y Perfil quedan fijas. Chat, mapa, custodia, notificaciones y contraseña ocultan las pestañas. El toque mínimo es 48.

## Elevation & Depth

Sistema híbrido: el hero se separa por color y radio inferior 24. Las tarjetas usan borde 1px y sombra suave `0 2px 10px` con tinta navy al 5%.

### Shadow Vocabulary
- **subtle** (`0 2px 10px rgba(10, 31, 68, 0.05)`): tarjetas en reposo.

### Named Rules
**The Hero-By-Color Rule.** La profundidad principal es el bloque navy, no una sombra dura.

## Shapes

Radios 8–16 en controles y tarjetas; 24 en el borde inferior del hero; píldoras solo en chips y badges de estado.

## Components

### Buttons
- **Shape:** radio 12, alto 52.
- **Primary:** fondo `#0D3E7C`, texto blanco.
- **Secondary:** fondo `#EAF6FF`, texto `#0D3E7C`.
- **Danger session:** Cerrar sesión en superficie rosa suave.

### Chips
- Recogida en ámbar suave; entrega y éxito en verde suave; no leídas en azul frío.

### Cards / Containers
- Fondo blanco, radio 16, borde `#CBD5E1` o divider, padding 16.

### Inputs / Fields
- Fondo `#EAF6FF`, radio 12, etiqueta en texto navy.

### Navigation
- Barra blanca con icono y etiqueta. Activa en `#0D3E7C`; inactiva en muted.

### Hero de disponibilidad
- Tarjeta translúcida dentro del hero navy, punto de estado y interruptor pistacho.

## Do's and Don'ts

### Do:
- **Do** mantener el hero navy `#0A1F44` con logo a la izquierda y campana a la derecha.
- **Do** mostrar solo datos reales del chofer, la ruta y el servidor.
- **Do** usar Radio Canada Big en cuerpo y Red Hat Display en titulares.

### Don't:
- **Don't** volver al encabezado blanco con logo centrado.
- **Don't** inventar turno, unidad, ETA o teléfono de despacho.
- **Don't** usar pistacho como texto sobre superficies claras.
