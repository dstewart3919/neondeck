import type { Lesson, LessonBody } from "./types";
import { curriculum } from "./curriculum";
import { part1 } from "./part1";
import { part2 } from "./part2";
import { part3 } from "./part3";
import { part4 } from "./part4";
import { part5 } from "./part5";
import { part6 } from "./part6";
import { part7 } from "./part7";
import { part8 } from "./part8";

const bodies: Record<string, LessonBody> = {
  ...part1,
  ...part2,
  ...part3,
  ...part4,
  ...part5,
  ...part6,
  ...part7,
  ...part8,
};

const pendingBody = (title: string): LessonBody => ({
  lede: `${title} is mapped on the grid, but the lesson body has not finished loading.`,
  paragraphs: [
    "The topic is part of the C++ deck. If you still see this note, the write-up for this signal failed to land. Use the compiler with a small program of your own while the rest of the grid stays available.",
  ],
  points: [
    "This page is a placeholder, not the finished lesson.",
    "Neighbor lessons are unaffected.",
    "The compiler still runs GCC.",
    "Mark-read is disabled until real copy arrives.",
  ],
  modern: "Prefer C++20 for any scratch program you try here.",
  code: `#include <iostream>

int main() {
    std::cout << "placeholder" << std::endl;
    return 0;
}
`,
  check: {
    q: "What should you do with a placeholder lesson?",
    choices: [
      "Treat the page as unfinished and move to a written lesson",
      "Assume the topic is deprecated",
      "Skip the compiler on every lesson",
      "Change the language standard to C++98",
    ],
    answer: 0,
    why: "A placeholder means the write-up is missing, not that the topic left the language.",
  },
});

export const lessons: Lesson[] = curriculum.map((meta) => ({
  ...meta,
  ...(bodies[meta.id] ?? pendingBody(meta.title)),
}));

const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));

export function getLesson(id: string) {
  return byId.get(id);
}

export function neighbors(id: string) {
  const index = lessons.findIndex((lesson) => lesson.id === id);
  return {
    prev: index > 0 ? lessons[index - 1] : undefined,
    next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : undefined,
  };
}

export function groupedLessons() {
  const groups: { section: string; lessons: Lesson[] }[] = [];
  for (const lesson of lessons) {
    let group = groups.find((item) => item.section === lesson.section);
    if (!group) {
      group = { section: lesson.section, lessons: [] };
      groups.push(group);
    }
    group.lessons.push(lesson);
  }
  return groups;
}

export function missingLessonIds() {
  return curriculum.filter((meta) => !bodies[meta.id]).map((meta) => meta.id);
}
