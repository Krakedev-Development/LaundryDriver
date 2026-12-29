export const fonts = {
  display: "RedHatDisplay-Bold",
  body: "RadioCanadaBig-Regular",
  bodyMedium: "RadioCanadaBig-Medium",
  bodySemi: "RadioCanadaBig-SemiBold",
  bodyBold: "RadioCanadaBig-Bold",
  mono: "RedHatMono-SemiBold",
} as const;

export const fontAssets = {
  [fonts.display]: require("../../assets/fonts/RedHatDisplay-Bold.ttf"),
  [fonts.body]: require("../../assets/fonts/RadioCanadaBig-Regular.ttf"),
  [fonts.bodyMedium]: require("../../assets/fonts/RadioCanadaBig-Medium.ttf"),
  [fonts.bodySemi]: require("../../assets/fonts/RadioCanadaBig-SemiBold.ttf"),
  [fonts.bodyBold]: require("../../assets/fonts/RadioCanadaBig-Bold.ttf"),
  [fonts.mono]: require("../../assets/fonts/RedHatMono-SemiBold.ttf"),
};

export function bodyFamily(weight?: string | number) {
  const value = String(weight ?? "400");
  if (value === "700" || value === "800" || value === "900" || value === "bold")
    return fonts.bodyBold;
  if (value === "600") return fonts.bodySemi;
  if (value === "500") return fonts.bodyMedium;
  return fonts.body;
}
