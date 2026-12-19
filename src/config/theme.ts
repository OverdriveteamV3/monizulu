export const boutiqueTheme = {
  background: "#FAF6F3",
  surface: "#FFFFFF",
  secondary: "#F3DED5",
  muted: "#8C8178",
  primary: "#B7863D",
  foreground: "#171717",
  mutedForeground: "#8C8178",
  border: "#E8DCD3",
  success: "#73764B",
  error: "#B45309",
  navigation: "#493019",
} as const;

export const defaultTheme = boutiqueTheme;

export const themeCssVariables = (colors: import("@/types/business").BusinessConfig["colors"]) =>
  ({
    "--background": colors.background,
    "--surface": colors.surface,
    "--secondary": colors.secondary,
    "--blush": colors.secondary,
    "--muted": colors.muted,
    "--primary": colors.primary,
    "--foreground": colors.foreground,
    "--muted-foreground": colors.mutedForeground,
    "--border": colors.border,
    "--success": colors.success,
    "--error": colors.error,
    "--navigation": colors.navigation,
    "--heading": colors.navigation,
    "--botanical": "#73764B",
    "--surface-dark": "#493019",
    "--dark-border": "#E8DCD3",
    "--primary-hover": "#9A7334",
    "--brand-gradient": "linear-gradient(110deg, #B7863D, #C9A06A)",
    "--hero-background": colors.background,
    "--radius": "12px",
    "--radius-card": "16px",
  }) as React.CSSProperties;