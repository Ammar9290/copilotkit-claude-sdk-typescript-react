/**
 * Type-level check for the Markdown page's "Custom tags are not supported"
 * section. Never rendered; tsc is the test.
 */
import type { CopilotChat } from "@copilotkit/react-core/v2";

// #region custom-tag
// DOC "Custom tags are not supported": the type rejects a non-HTML key. This
// line exists to prove the compile error the page quotes (TS2353) is real —
// if the package ever accepts it, tsc fails on the unused directive.
export const customTagAttempt: Parameters<typeof CopilotChat>[0]["messageView"] = {
  assistantMessage: {
    markdownRenderer: {
      components: {
        // @ts-expect-error '"reference-chip"' does not exist in type 'Components'
        "reference-chip": () => <span>never called</span>,
      },
    },
  },
};
// #endregion custom-tag
