import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Checkpoint } from "@/components/checkpoint";
import { CompilerDeck } from "@/components/compiler-deck";
import { DeckFrame } from "@/components/deck-frame";
import { Syllabus } from "@/components/syllabus";
import { getLesson, neighbors } from "@/content/cpp/catalog";
import { LAST_KEY } from "@/lib/deck-store";

export const Route = createFileRoute("/cpp/$lessonId")({
  loader: ({ params }) => {
    const lesson = getLesson(params.lessonId);
    if (!lesson) throw notFound();
    return lesson;
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `${loaderData.title} · NEONDECK` : "NEONDECK" }],
  }),
  component: LessonPage,
  notFoundComponent: MissingLesson,
});

function LessonPage() {
  const lesson = Route.useLoaderData();
  const { prev, next } = neighbors(lesson.id);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(LAST_KEY, lesson.id);
    setOpen(false);
  }, [lesson.id]);

  return (
    <DeckFrame onMenu={() => setOpen(true)}>
      {open ? (
        <>
          <button type="button" className="drawer-back" aria-label="Close syllabus" onClick={() => setOpen(false)} />
          <aside className="drawer glow-panel" aria-label="Syllabus">
            <div className="mb-2 flex items-center justify-between">
              <p className="kicker m-0">Syllabus</p>
              <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close syllabus">
                <X className="size-5" />
              </button>
            </div>
            <Syllabus activeId={lesson.id} onNavigate={() => setOpen(false)} />
          </aside>
        </>
      ) : null}
      <article className="lesson-layout">
        <div className="flex flex-col gap-4">
          <header className="glow-panel flex flex-col gap-3 p-4">
            <p className="kicker m-0">
              {lesson.section} · {lesson.minutes} min
            </p>
            <h1 className="lesson-title m-0">{lesson.title}</h1>
            <p className="prose-block m-0">{lesson.lede}</p>
          </header>
          <div className="glow-panel flex flex-col gap-4 p-4">
            {lesson.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)} className="prose-block m-0">
                {paragraph}
              </p>
            ))}
            <ul className="point-list">
              {lesson.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className="modern-note">
              <p className="kicker m-0 mb-1">Updated practice</p>
              <p className="m-0">{lesson.modern}</p>
            </div>
          </div>
          <Checkpoint lessonId={lesson.id} check={lesson.check} />
          <nav className="flex gap-2">
            {prev ? (
              <Link to="/cpp/$lessonId" params={{ lessonId: prev.id }} className="ghost-btn min-w-0 flex-1">
                <ChevronLeft className="size-4 shrink-0" />
                <span className="truncate">{prev.title}</span>
              </Link>
            ) : (
              <span className="flex-1" />
            )}
            {next ? (
              <Link to="/cpp/$lessonId" params={{ lessonId: next.id }} className="primary-btn min-w-0 flex-1">
                <span className="truncate">{next.title}</span>
                <ChevronRight className="size-4 shrink-0" />
              </Link>
            ) : null}
          </nav>
        </div>
        <CompilerDeck seed={lesson.id} initialCode={lesson.code} initialStdin={lesson.stdin ?? ""} />
      </article>
    </DeckFrame>
  );
}

function MissingLesson() {
  return (
    <DeckFrame>
      <main className="glow-panel p-6">
        <p className="kicker">Missing signal</p>
        <h1 className="lesson-title">That lesson is not on the grid.</h1>
        <Link to="/cpp" className="primary-btn mt-4">
          Back to C++
        </Link>
      </main>
    </DeckFrame>
  );
}
