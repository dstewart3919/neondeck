import { create } from "zustand";
import { isThemeId, THEME_KEY, type ThemeId } from "@/lib/themes";

export const DONE_KEY = "neondeck-cpp-done";
export const LAST_KEY = "neondeck-cpp-last";

type DeckState = {
  theme: ThemeId;
  done: string[];
  setTheme: (theme: ThemeId) => void;
  markDone: (id: string) => void;
  hydrate: () => void;
};

export const useDeck = create<DeckState>((set, get) => ({
  theme: "hotline",
  done: [],
  setTheme: (theme) => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.dataset.theme = theme;
    set({ theme });
  },
  markDone: (id) => {
    const curr = get().done;
    const done = curr.includes(id) ? curr : [...curr, id];
    localStorage.setItem(DONE_KEY, JSON.stringify(done));
    localStorage.setItem(LAST_KEY, id);
    set({ done });
  },
  hydrate: () => {
    const fromDom = document.documentElement.dataset.theme;
    const stored = localStorage.getItem(THEME_KEY);
    const theme = isThemeId(stored) ? stored : isThemeId(fromDom) ? fromDom : "hotline";
    let done: string[] = [];
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(DONE_KEY) || "[]");
      if (Array.isArray(parsed)) done = parsed.filter((item) => typeof item === "string");
    } catch {
      done = [];
    }
    document.documentElement.dataset.theme = theme;
    set({ theme, done });
  },
}));
