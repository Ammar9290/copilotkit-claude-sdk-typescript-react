import { z } from "zod"; // ADDED: import not shown
import type { ReactNode } from "react";

// ADDED: NOT DOC CODE. The page's "After" catalog registers `Airport` and `Arrow` (the renderers of the
// "Before" catalog, which the page never shows). Minimal versions:
function Airport({ code, city }: { code: string; city: string; children?: ReactNode }) {
  return (
    <div data-testid="airport" className="rounded-md border px-3 py-2 text-center">
      <div className="text-lg font-semibold">{code}</div>
      <div className="text-xs text-slate-500">{city}</div>
    </div>
  );
}
function Arrow() {
  return <span aria-hidden>→</span>;
}

// "Convert a custom catalog", After (React tab), as published:
import {
  createGenerativeUI,
  standardUI,
} from "@copilotkit/react-core/v2/generative-ui";

export const appUI = createGenerativeUI({
  id: "acme/flights@1",
  extends: [standardUI],
  components: {
    Airport: {
      component: Airport,
      description: "An airport by IATA code, with its city under it.",
      props: z.object({ code: z.string(), city: z.string() }),
    },
    Arrow: { component: Arrow, description: "An arrow between two airports." },
  },
});
