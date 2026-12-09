import type { CompileResult } from "@/content/cpp/types";

const WAND_STD: Record<string, string> = {
  "c++17": "c++17",
  "c++20": "c++2a",
  "c++23": "c++2b",
};

export type CompileJob = { code: string; stdin: string; std: string };

function clip(value: string | undefined, max = 12000) {
  return (value ?? "").slice(0, max);
}

export function normalizeJob(input: unknown): CompileJob {
  if (!input || typeof input !== "object") throw new Error("Missing program.");
  const raw = input as { code?: unknown; stdin?: unknown; std?: unknown };
  const code = typeof raw.code === "string" ? raw.code : "";
  if (code.trim().length < 1) throw new Error("Program is empty.");
  if (code.length > 24000) throw new Error("Program is too large for the deck.");
  const stdin = typeof raw.stdin === "string" ? raw.stdin.slice(0, 8000) : "";
  const std = typeof raw.std === "string" && raw.std in WAND_STD ? raw.std : "c++20";
  return { code, stdin, std };
}

async function tryWandbox(job: CompileJob): Promise<Omit<CompileResult, "elapsedMs"> | null> {
  try {
    const res = await fetch("https://wandbox.org/api/compile.json", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        compiler: "gcc-13.2.0",
        code: job.code,
        stdin: job.stdin,
        options: `warning,optimize,${WAND_STD[job.std] ?? "c++2a"}`,
        "compiler-option-raw": "-pthread",
        save: false,
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      status?: string;
      compiler_error?: string;
      program_output?: string;
      program_error?: string;
      signal?: string;
    };
    const status = json.status ?? "";
    const ok = status === "0" && !json.signal;
    return {
      ok,
      stdout: clip(json.program_output),
      stderr: clip([json.compiler_error, json.program_error].filter(Boolean).join("\n")),
      compiler: `gcc 13.2 · ${job.std}`,
      exitCode: status === "" ? null : Number(status),
      message: json.signal ? `Stopped by signal ${json.signal}` : undefined,
    };
  } catch {
    return null;
  }
}

async function tryGodbolt(job: CompileJob): Promise<Omit<CompileResult, "elapsedMs"> | null> {
  try {
    const res = await fetch("https://godbolt.org/api/compiler/g132/compile", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        source: job.code,
        lang: "c++",
        allowStoreCodeDebug: false,
        options: {
          userArguments: `-std=${job.std} -O2 -Wall -Wextra -pthread`,
          executeParameters: { args: [], stdin: job.stdin },
          compilerOptions: { executorRequest: true },
          filters: { execute: true },
        },
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      code?: number;
      stdout?: { text?: string }[];
      stderr?: { text?: string }[];
      buildResult?: { code?: number; stderr?: { text?: string }[] };
    };
    const stdout = clip((json.stdout ?? []).map((line) => line.text ?? "").join("\n"));
    const compileErr = (json.buildResult?.stderr ?? []).map((line) => line.text ?? "").join("\n");
    const runErr = (json.stderr ?? []).map((line) => line.text ?? "").join("\n");
    const buildCode = json.buildResult?.code ?? 0;
    const ok = buildCode === 0 && (json.code ?? 0) === 0;
    return {
      ok,
      stdout,
      stderr: clip([compileErr, runErr].filter(Boolean).join("\n")),
      compiler: `gcc 13.2 · ${job.std}`,
      exitCode: json.code ?? buildCode,
    };
  } catch {
    return null;
  }
}

export async function compileRemote(input: unknown): Promise<CompileResult> {
  const job = normalizeJob(input);
  const started = Date.now();
  const wand = await tryWandbox(job);
  if (wand) return { ...wand, elapsedMs: Date.now() - started };
  const god = await tryGodbolt(job);
  if (god) return { ...god, elapsedMs: Date.now() - started };
  return {
    ok: false,
    stdout: "",
    stderr: "",
    compiler: "offline",
    elapsedMs: Date.now() - started,
    exitCode: null,
    message: "The compile grid is unreachable right now. Run it again in a moment.",
  };
}
