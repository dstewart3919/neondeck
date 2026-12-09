import { createFileRoute } from "@tanstack/react-router";
import { DeckFrame } from "@/components/deck-frame";
import { Syllabus } from "@/components/syllabus";

export const Route = createFileRoute("/cpp/")({
  head: () => ({ meta: [{ title: "C++ grid · NEONDECK" }] }),
  component: CourseMap,
});

function CourseMap() {
  return (
    <DeckFrame>
      <main className="glow-panel flex min-h-[70dvh] flex-col p-3">
        <Syllabus />
      </main>
    </DeckFrame>
  );
}
