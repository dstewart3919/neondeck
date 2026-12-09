import { createServerFn } from "@tanstack/react-start";
import { compileRemote, normalizeJob } from "@/lib/compile-remote";
import type { CompileResult } from "@/content/cpp/types";

export const compileCpp = createServerFn({ method: "POST" })
  .validator(normalizeJob)
  .handler(async ({ data }): Promise<CompileResult> => compileRemote(data));
