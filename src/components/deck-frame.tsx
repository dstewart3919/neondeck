import { useEffect, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { DeckFx } from "@/components/deck-fx";
import { ThemeDock } from "@/components/theme-dock";
import { useDeck } from "@/lib/deck-store";

export function DeckFrame({
  children,
  onMenu,
}: {
  children: ReactNode;
  onMenu?: () => void;
}) {
  const hydrate = useDeck((state) => state.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <div className="deck-app">
      <DeckFx />
      <header className="deck-top glow-panel">
        <div className="deck-bar">
          {onMenu ? (
            <button type="button" className="icon-btn" onClick={onMenu} aria-label="Open syllabus">
              <Menu className="size-5" />
            </button>
          ) : (
            <Link to="/cpp" className="icon-btn" aria-label="Open the C++ grid">
              <Menu className="size-5" />
            </Link>
          )}
          <Link to="/" className="brand">
            NEON<span>/DECK</span>
          </Link>
        </div>
        <ThemeDock />
      </header>
      {children}
    </div>
  );
}
