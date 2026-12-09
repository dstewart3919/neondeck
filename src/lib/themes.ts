export const THEME_IDS = [
  "hotline",
  "acid",
  "glacier",
  "sodium",
  "ultraviolet",
  "crimson",
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export const THEMES: { id: ThemeId; name: string; hint: string }[] = [
  { id: "hotline", name: "Hotline", hint: "Magenta / cyan" },
  { id: "acid", name: "Acid", hint: "Lime / teal" },
  { id: "glacier", name: "Glacier", hint: "Ice / violet" },
  { id: "sodium", name: "Sodium", hint: "Amber / gold" },
  { id: "ultraviolet", name: "Ultraviolet", hint: "Violet / pink" },
  { id: "crimson", name: "Crimson", hint: "Red / blush" },
];

export const THEME_KEY = "neondeck-theme";

export function isThemeId(value: string | null | undefined): value is ThemeId {
  return !!value && (THEME_IDS as readonly string[]).includes(value);
}
