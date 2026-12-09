import { useEffect, useState } from "react";
import type { Check } from "@/content/cpp/types";
import { useDeck } from "@/lib/deck-store";

export function Checkpoint({ lessonId, check }: { lessonId: string; check: Check }) {
  const markDone = useDeck((state) => state.markDone);
  const already = useDeck((state) => state.done.includes(lessonId));
  const [picked, setPicked] = useState<number | null>(null);

  useEffect(() => {
    setPicked(null);
  }, [lessonId]);

  const revealed = picked !== null;

  return (
    <section className="glow-panel flex flex-col gap-3 p-4">
      <p className="kicker m-0">Checkpoint</p>
      <h2 className="m-0 text-xl font-semibold">{check.q}</h2>
      <div className="flex flex-col gap-2">
        {check.choices.map((choice, index) => {
          let state: "idle" | "right" | "wrong" = "idle";
          if (revealed && index === check.answer) state = "right";
          else if (revealed && index === picked) state = "wrong";
          return (
            <button
              key={choice}
              type="button"
              className="choice"
              data-state={state}
              onClick={() => {
                setPicked(index);
                if (index === check.answer) markDone(lessonId);
              }}
            >
              {choice}
            </button>
          );
        })}
      </div>
      {revealed ? <p className="m-0 text-sm">{check.why}</p> : null}
      <button type="button" className="ghost-btn self-start" onClick={() => markDone(lessonId)}>
        {already || (picked === check.answer) ? "Marked on the grid" : "Mark read without the check"}
      </button>
    </section>
  );
}
