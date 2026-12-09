export type Check = {
  q: string;
  choices: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  why: string;
};

export type LessonBody = {
  lede: string;
  paragraphs: string[];
  points: string[];
  modern: string;
  code: string;
  stdin?: string;
  check: Check;
};

export type LessonMeta = {
  id: string;
  title: string;
  section: string;
  minutes: number;
};

export type Lesson = LessonMeta & LessonBody;

export type CompileResult = {
  ok: boolean;
  stdout: string;
  stderr: string;
  compiler: string;
  elapsedMs: number;
  exitCode: number | null;
  message?: string;
};
