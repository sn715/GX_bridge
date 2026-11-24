// The one set of colors, fonts and sizes every screen uses. Values come from the Figma frames.
export const colors = {
  background: "#000000",
  surface: "#1a1a1a",
  surfaceRaised: "rgba(255,255,255,0.18)",
  line: "#ffffff",
  lineSoft: "#444444",
  outline: "rgba(255,255,255,0.18)",
  ink: "#ffffff",
  muted: "rgba(255,255,255,0.57)",
  fieldLabel: "#6f6f6f",
  slot: "#2e2e2e",
  slotBorder: "#382d2d",
  avatar: "#d9d9d9",
  trimYellow: "#f7ce46",
  trimTrack: "#6c6c6c",
  pill: "#2c2c2e",
};

export const fonts = {
  light: "NeueHaasDisplay-Light",
  regular: "NeueHaasDisplay-Roman",
  medium: "NeueHaasDisplay-Medium",
  bold: "NeueHaasDisplay-Bold",
};

export const SCREEN_MARGIN = 16;

// The newer "bridge" design system from the Figma onboarding frames (0 · design system). Onboarding uses it; the diary and
// entry screens still use `colors` above until their frames are updated.
export const bridge = {
  bgBase: "#121214",
  bgSurface: "#1c1c1f",
  bgRaised: "#26262a",
  labelPrimary: "#f2f2f4",
  labelSecondary: "#9a9aa0",
  labelTertiary: "#6a6a70",
  borderStrong: "#f2f2f4",
  separator: "#323237",
  accent: "#f2f2f4",
  accentOn: "#121214",
  scrim: "rgba(0,0,0,0.6)",
  // Filler tiles in the log-a-show frames.
  filler: "#2e2e33",
  fillerLight: "#3a3a40",
  // Delete account is the only red label in the product (9.2). The voice memo record button reuses it.
  destructive: "#ff6b5e",
  record: "#e8746a",
};

export const BRIDGE_MARGIN = 20;

// Neue Haas Grotesk Display Pro: 45 Light and 55 Roman, plus Space Mono for labels and metadata.
export const bridgeFonts = {
  light: fonts.light,
  roman: fonts.regular,
  medium: fonts.medium,
  mono: "SpaceMono-Regular",
  monoBold: "SpaceMono-Bold",
};

// Named after the Figma text styles.
export const type = {
  bigTitle: { fontFamily: bridgeFonts.light, fontSize: 48, lineHeight: 41, color: bridge.labelPrimary },
  bodyRow: { fontFamily: bridgeFonts.roman, fontSize: 17, lineHeight: 25, color: bridge.labelPrimary },
  bodyDefault: { fontFamily: bridgeFonts.light, fontSize: 15, lineHeight: 22, color: bridge.labelPrimary },
  bodyHelper: { fontFamily: bridgeFonts.light, fontSize: 13, lineHeight: 19, color: bridge.labelSecondary },
  headingStat: { fontFamily: bridgeFonts.roman, fontSize: 24, lineHeight: 35, color: bridge.labelPrimary },
  monoMeta: { fontFamily: bridgeFonts.mono, fontSize: 13, lineHeight: 19, color: bridge.labelSecondary },
  monoSection: { fontFamily: bridgeFonts.monoBold, fontSize: 12, lineHeight: 17, color: bridge.labelSecondary },
  monoLabel: { fontFamily: bridgeFonts.mono, fontSize: 12, lineHeight: 17, color: bridge.labelSecondary },
  displayTitle: { fontFamily: bridgeFonts.light, fontSize: 28, lineHeight: 41, color: bridge.labelPrimary },
  displayHeading: { fontFamily: bridgeFonts.light, fontSize: 28, lineHeight: 30, color: bridge.labelPrimary },
  headingCard: { fontFamily: bridgeFonts.roman, fontSize: 20, lineHeight: 29, color: bridge.labelPrimary },
} as const;
