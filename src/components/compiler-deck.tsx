import { useEffect, useState, type KeyboardEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Play, RotateCcw } from "lucide-react";
import { compileCpp } from "@/lib/compile.functions";
import { compileRemote } from "@/lib/compile-remote";
import type { CompileResult } from "@/content/cpp/types";

const STDS = ["c++17", "c++20", "c++23"] as const;

export function CompilerDeck({
  seed,
  initialCode,
  initialStdin = "",
}: {
  seed: string;
  initialCode: string;
  initialStdin?: string;
}) {
  const runCompile = useServerFn(compileCpp);
  const [code, setCode] = useState(initialCode);
  const [stdin, setStdin] = useState(initialStdin);
  const [showStdin, setShowStdin] = useState(initialStdin.length > 0);
  const [std, setStd] = useState<(typeof STDS)[number]>("c++20");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<CompileResult | null>(null);
  const [fault, setFault] = useState("");

  useEffect(() => {
    setCode(initialCode);
    setStdin(initialStdin);
    setShowStdin(initialStdin.length > 0);
    setResult(null);
    setFault("");
  }, [seed, initialCode, initialStdin]);

  async function run() {
    setRunning(true);
    setFault("");
    const job = { code, stdin, std };
    const onPages = import.meta.env.BASE_URL.includes("neondeck");
    try {
      const next = onPages ? await compileRemote(job) : await runCompile({ data: job });
      setResult(next);
    } catch {
      try {
        setResult(await compileRemote(job));
      } catch (error) {
        setResult(null);
        setFault(error instanceof Error ? error.message : "Compile failed.");
      }
    } finally {
      setRunning(false);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Tab") {
      event.preventDefault();
      const el = event.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = `${code.slice(0, start)}  ${code.slice(end)}`;
      setCode(next);
      requestAnimationFrame(() => {
        el.selectionStart = start + 2;
        el.selectionEnd = start + 2;
      });
    }
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      void run();
    }
  }

  return (
    <section className="glow-panel compiler-sticky flex flex-col gap-3 p-3" aria-label="Embedded compiler">
      <div className="flex flex-wrap items-center gap-2">
        <p className="kicker m-0">Live compiler</p>
        <div className="ml-auto flex flex-wrap gap-2">
          {STDS.map((item) => (
            <button key={item} type="button" className="chip" data-on={std === item ? "true" : "false"} onClick={() => setStd(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <label className="sr-only" htmlFor={`code-${seed}`}>
        C++ source
      </label>
      <textarea
        id={`code-${seed}`}
        className="code-pad"
        spellCheck={false}
        value={code}
        onChange={(event) => setCode(event.target.value)}
        onKeyDown={onKeyDown}
      />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="primary-btn" onClick={() => void run()} disabled={running}>
          <Play className="size-4" />
          {running ? "Running" : "Run"}
        </button>
        <button
          type="button"
          className="ghost-btn"
          onClick={() => {
            setCode(initialCode);
            setStdin(initialStdin);
            setResult(null);
            setFault("");
          }}
        >
          <RotateCcw className="size-4" />
          Restore
        </button>
        <button type="button" className="ghost-btn" onClick={() => setShowStdin((open) => !open)}>
          {showStdin ? "Hide input" : "Stdin"}
        </button>
      </div>
      {showStdin ? (
        <label className="flex flex-col gap-1">
          <span className="kicker">Standard input</span>
          <textarea className="stdin-pad" spellCheck={false} value={stdin} onChange={(event) => setStdin(event.target.value)} />
        </label>
      ) : null}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="kicker">{result ? result.compiler : "gcc 13.2"}</span>
          {result ? (
            <span className={result.ok ? "text-sm text-ok" : "text-sm text-danger"}>
              {result.ok ? "clean" : "fault"} · {result.elapsedMs} ms
            </span>
          ) : null}
        </div>
        <pre className="out-pad">{fault || result?.message || result?.stdout || "Run the program. Output lands here."}</pre>
        {result?.stderr ? <pre className="out-pad mt-2 text-warn">{result.stderr}</pre> : null}
      </div>
      <p className="m-0 text-xs text-muted">Remote GCC. Files written during a run vanish when it ends. Ctrl or Cmd + Enter runs.</p>
    </section>
  );
}
