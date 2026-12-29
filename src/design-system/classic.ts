import { theme, type Palette } from "./tokens";

/** CFL Clean & Fresh Driver. Same tokens as the Stitch redesign. */
export const contentColors: Palette = {
  ...theme.colors,
};

export const contentTheme = {
  ...theme,
  colors: contentColors,
  spacing: { ...theme.spacing, screen: 16 },
  radius: { ...theme.radius, lg: 16 },
  typography: theme.typography,
  shadow: theme.shadow,
  accent: {
    limeSoft: "#F3FBE6",
    limeInk: "#2E5D2C",
    aquaSoft: "#EAF6FF",
    purple: "#7C3AED",
    purpleSoft: "#EDE9FE",
    complete: "#2E7D5B",
    completeSoft: "#F3FBE6",
  },
};
