import { Platform } from "react-native";

const primaryLight = "#E53935";
const primaryDark = "#E53935";
const secondaryLight = "#512DA8";
const secondaryDark = "#512DA8";

export const Colors = {
  light: {
    text: "#11181C",
    buttonText: "#FFFFFF",
    tabIconDefault: "#687076",
    tabIconSelected: primaryLight,
    link: secondaryLight,
    primary: primaryLight,
    primaryVariant: "#C62828",
    secondary: secondaryLight,
    error: "#D32F2F",
    success: "#43A047",
    backgroundRoot: "#FFFFFF", // Elevation 0
    backgroundDefault: "#F5F5F5", // Elevation 1
    backgroundSecondary: "#EEEEEE", // Elevation 2
    backgroundTertiary: "#E0E0E0", // Elevation 3
    recording: "#E53935",
    scheduled: "#43A047",
    inactive: "#9E9E9E",
  },
  dark: {
    text: "#ECEDEE",
    buttonText: "#FFFFFF",
    tabIconDefault: "#9BA1A6",
    tabIconSelected: primaryDark,
    link: secondaryDark,
    primary: primaryDark,
    primaryVariant: "#C62828",
    secondary: secondaryDark,
    error: "#D32F2F",
    success: "#43A047",
    backgroundRoot: "#121212", // Elevation 0
    backgroundDefault: "#1E1E1E", // Elevation 1
    backgroundSecondary: "#2C2C2C", // Elevation 2
    backgroundTertiary: "#383838", // Elevation 3
    recording: "#E53935",
    scheduled: "#43A047",
    inactive: "#757575",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  "2xl": 40,
  "3xl": 50,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 24,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 20,
    fontWeight: "600" as const,
  },
  h5: {
    fontSize: 24,
    fontWeight: "500" as const,
  },
  h6: {
    fontSize: 20,
    fontWeight: "500" as const,
  },
  subtitle1: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
  body: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
  body1: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  body2: {
    fontSize: 12,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    fontWeight: "400" as const,
  },
  button: {
    fontSize: 14,
    fontWeight: "500" as const,
    textTransform: "uppercase" as const,
  },
  link: {
    fontSize: 16,
    fontWeight: "400" as const,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
