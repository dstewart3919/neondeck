import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CompilerDeck } from "@/components/compiler-deck";
import { DeckFrame } from "@/components/deck-frame";

export const Route = createFileRoute("/lab")({
  head: () => ({ meta: [{ title: "Free compile · NEONDECK" }] }),
  component: LabPage,
});

const SNIPS: { id: string; name: string; code: string; stdin?: string }[] = [
  {
    id: "hello",
    name: "Hello",
    code: `#include <iostream>

int main() {
    std::cout << "NEONDECK online" << std::endl;
    return 0;
}
`,
  },
  {
    id: "vector",
    name: "Vector",
    code: `#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> nums{4, 1, 8, 2};
    std::sort(nums.begin(), nums.end());
    for (int n : nums) std::cout << n << " ";
    std::cout << std::endl;
    return 0;
}
`,
  },
  {
    id: "read",
    name: "Read stdin",
    stdin: "Ada\n",
    code: `#include <iostream>
#include <string>

int main() {
    std::string name;
    std::getline(std::cin, name);
    std::cout << "hello " << name << std::endl;
    return 0;
}
`,
  },
];

function LabPage() {
  const [snip, setSnip] = useState(SNIPS[0]);

  return (
    <DeckFrame>
      <main className="flex flex-col gap-3">
        <section className="glow-panel p-4">
          <p className="kicker m-0">Open deck</p>
          <h1 className="lesson-title m-0 text-3xl">Free compile</h1>
          <p className="prose-block m-0 mt-2">Scratch space. Nothing here is saved on a server. Your source stays in this browser until you leave.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SNIPS.map((item) => (
              <button key={item.id} type="button" className="chip" data-on={snip.id === item.id ? "true" : "false"} onClick={() => setSnip(item)}>
                {item.name}
              </button>
            ))}
          </div>
        </section>
        <CompilerDeck seed={snip.id} initialCode={snip.code} initialStdin={snip.stdin ?? ""} />
      </main>
    </DeckFrame>
  );
}
