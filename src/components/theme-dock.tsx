import { THEMES, type ThemeId } from "@/lib/themes";
import { useDeck } from "@/lib/deck-store";

export function ThemeDock() {
  const theme = useDeck((state) => state.theme);
  const setTheme = useDeck((state) => state.setTheme);

  return (
    <div className="theme-row" role="radiogroup" aria-label="Color signal">
      {THEMES.map((item) => (
        <button
          key={item.id}
          type="button"
          role="radio"
          aria-checked={theme === item.id}
          aria-label={`${item.name}, ${item.hint}`}
          data-on={theme === item.id ? "true" : "false"}
          className="chip shrink-0"
          onClick={() => setTheme(item.id)}
        >
          {item.name}
        </button>
      ))}
    </div>
  );
}
