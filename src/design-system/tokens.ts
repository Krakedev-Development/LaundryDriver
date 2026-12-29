import { fonts } from "./fonts";

const brand = {
  primary: "#0D3E7C",
  dark: "#0A1F44",
  lime: "#8FCF6A",
  aqua: "#1579E6",
};
export const lightColors = {
  ...brand,
  background: "#F5F8FC",
  surface: "#FFFFFF",
  soft: "#EAF6FF",
  border: "#CBD5E1",
  divider: "#E2E8F0",
  text: "#0A1F44",
  muted: "#4A5D79",
  disabled: "#8496AF",
  danger: "#C62828",
  dangerSoft: "#FEE2E2",
  success: "#2E7D5B",
  successSoft: "#F3FBE6",
  warning: "#B45309",
  warningSoft: "#FEF3C7",
  info: "#0D3E7C",
  infoSoft: "#EAF6FF",
  overlay: "#0A1F4466",
  onPrimary: "#FFFFFF",
  skeleton: "#DCE6F1",
  focus: "#1579E6",
  transparent: "transparent",
  heroDark: "#0A1F44",
  onHeroDark: "#FFFFFF",
  pistachio: "#8FCF6A",
  pistachioText: "#2E5D2C",
  greenSurface: "#F3FBE6",
  greenSurfaceStrong: "#C7E9A5",
  coolSurface: "#EAF6FF",
  vividBlue: "#1579E6",
  softBlue: "#5BAFF9",
  warningInk: "#92400E",
};
export type Palette = { [K in keyof typeof lightColors]: string };
export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  huge: 40,
  screen: 16,
};
export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 };
export const typography = {
  display: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700" as const,
    letterSpacing: -0.4,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700" as const,
    letterSpacing: -0.2,
  },
  section: {
    fontFamily: fonts.display,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700" as const,
    letterSpacing: -0.1,
  },
  body: {
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "500" as const,
  },
  secondary: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },
  caption: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "500" as const,
    letterSpacing: 0.1,
  },
  button: {
    fontFamily: fonts.bodySemi,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "600" as const,
    letterSpacing: 0.1,
  },
  mono: {
    fontFamily: fonts.mono,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600" as const,
    letterSpacing: 0.2,
  },
};
export const motion = {
  fast: 120,
  normal: 220,
  screen: 220,
  sheet: 220,
  search: 220,
  toast: 6000,
};
export const opacity = { disabled: 0.55, pressed: 0.8 };
export const layout = {
  touch: 48,
  button: 52,
  maxWidth: 780,
  sheetMaxWidth: 600,
  drawerMaxWidth: 340,
  logoWidth: 128,
  logoHeight: 34,
  map: 320,
  mapCompact: 260,
  qr: 168,
  tabBar: 68,
};
export const shadow = {
  subtle: {
    shadowColor: "#0A1F44",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 1,
  },
};
export const zIndex = { content: 0, feedback: 10, overlay: 20 };
export const theme = {
  colors: lightColors,
  spacing,
  radius,
  typography,
  motion,
  opacity,
  layout,
  shadow,
  zIndex,
};
