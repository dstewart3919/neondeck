import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Cpu } from "lucide-react";
import { DeckFrame } from "@/components/deck-frame";
import { curriculum } from "@/content/cpp/curriculum";
import { LAST_KEY } from "@/lib/deck-store";
import { useDeck } from "@/lib/deck-store";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const done = useDeck((state) => state.done);
  const [last, setLast] = useState<string | null>(null);

  useEffect(() => {
    setLast(localStorage.getItem(LAST_KEY));
  }, []);

  const continueId = last && curriculum.some((lesson) => lesson.id === last) ? last : curriculum[0]?.id;

  return (
    <DeckFrame>
      <main className="grid-home">
        <section className="glow-panel flex flex-col gap-5 p-4 sm:p-6">
          <p className="kicker m-0">Lang grid 01</p>
          <h1 className="hero-title m-0">
            NEON
            <br />
            DECK
          </h1>
          <p className="prose-block m-0 max-w-xl">
            A night-city school for programming languages. The first channel is C++: the full classic topic map,
            rewritten for C++20, with a compiler wired into every lesson. The grid ends in a backend interview
            track: lists, shortest paths, and the render cuts a systems interview still asks for.
          </p>
          <div className="stat-row">
            <div className="stat glow-panel">
              <b>{curriculum.length}</b>
              <span>C++ lessons</span>
            </div>
            <div className="stat glow-panel">
              <b>{done.length}</b>
              <span>Marked</span>
            </div>
            <div className="stat glow-panel">
              <b>GCC</b>
              <span>Live run</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/cpp/$lessonId" params={{ lessonId: continueId ?? "cpp_index" }} className="primary-btn">
              {last ? "Resume signal" : "Enter C++"}
              <ArrowRight className="size-4" />
            </Link>
            <Link to="/cpp" className="ghost-btn">
              Open the grid
            </Link>
            <Link to="/lab" className="ghost-btn">
              <Cpu className="size-4" />
              Free compile
            </Link>
          </div>
        </section>
        <section className="flex flex-col gap-3">
          <Link to="/cpp" className="channel glow-panel" data-live="true">
            <span className="text-lg font-semibold">C++</span>
            <span className="kicker">{curriculum.length} lessons · compiler on</span>
          </Link>
          <div className="glow-panel flex flex-col gap-2 p-4">
            <p className="kicker m-0">Queued</p>
            <p className="m-0 font-mono text-sm text-muted">C · Rust · Python · TypeScript · Go</p>
          </div>
        </section>
      </main>
    </DeckFrame>
  );
}
