import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { groupedLessons, lessons } from "@/content/cpp/catalog";
import { useDeck } from "@/lib/deck-store";

export function Syllabus({ activeId, onNavigate }: { activeId?: string; onNavigate?: () => void }) {
  const done = useDeck((state) => state.done);
  const [query, setQuery] = useState("");
  const [openOverride, setOpenOverride] = useState<Record<string, boolean>>({});
  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const all = groupedLessons();
    if (!needle) return all;
    return all
      .map((group) => ({
        ...group,
        lessons: group.lessons.filter(
          (lesson) =>
            lesson.title.toLowerCase().includes(needle) ||
            lesson.section.toLowerCase().includes(needle) ||
            lesson.id.toLowerCase().includes(needle),
        ),
      }))
      .filter((group) => group.lessons.length > 0);
  }, [query]);

  const doneCount = lessons.filter((lesson) => done.includes(lesson.id)).length;
  const searching = query.trim().length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div>
        <p className="kicker m-0">C++ grid</p>
        <p className="m-0 text-sm">
          {doneCount}/{lessons.length} marked
        </p>
      </div>
      <input
        className="search-input"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search lessons"
        aria-label="Search lessons"
      />
      <div className="syllabus-scroll flex flex-col gap-2 pr-1">
        {groups.map((group) => {
          const containsActive = group.lessons.some((lesson) => lesson.id === activeId);
          const isOpen = searching || (openOverride[group.section] ?? (containsActive || group.section === "Orientation"));
          const groupDone = group.lessons.filter((lesson) => done.includes(lesson.id)).length;
          return (
            <section key={group.section}>
              <button
                type="button"
                className="section-toggle"
                aria-expanded={isOpen}
                onClick={() =>
                  setOpenOverride((curr) => ({
                    ...curr,
                    [group.section]: !(curr[group.section] ?? (containsActive || group.section === "Orientation")),
                  }))
                }
              >
                <span className="kicker">{group.section}</span>
                <span className="section-meta">
                  <span className="font-mono text-sm text-muted">
                    {groupDone}/{group.lessons.length}
                  </span>
                  <ChevronDown className="size-4 shrink-0 text-accent" data-open={isOpen ? "true" : "false"} />
                </span>
              </button>
              {isOpen
                ? group.lessons.map((lesson) => (
                    <Link
                      key={lesson.id}
                      to="/cpp/$lessonId"
                      params={{ lessonId: lesson.id }}
                      className="lesson-link"
                      data-active={lesson.id === activeId ? "true" : "false"}
                      onClick={onNavigate}
                    >
                      <span className="done-dot" data-on={done.includes(lesson.id) ? "true" : "false"} />
                      <span className="min-w-0">{lesson.title}</span>
                    </Link>
                  ))
                : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
