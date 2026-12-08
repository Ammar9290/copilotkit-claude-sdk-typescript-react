"use client";

/**
 * HARNESS: a section switcher for sub-pages that publish more than one provider setup (as the main
 * page's demo does). Switching remounts the section, so each one starts from an empty thread.
 */
import { useState, type ReactNode } from "react";

export function Sections({ sections }: { sections: { id: string; label: string; render: () => ReactNode }[] }) {
  const [current, setCurrent] = useState(sections[0].id);
  const section = sections.find((s) => s.id === current)!;
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-2 text-xs dark:border-slate-800">
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            data-testid={`section-${s.id}`}
            aria-pressed={s.id === current}
            onClick={() => setCurrent(s.id)}
            className={`rounded-full border px-3 py-1 ${
              s.id === current
                ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                : "border-slate-300 text-slate-600 dark:border-slate-700 dark:text-slate-300"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1" key={current}>
        {section.render()}
      </div>
    </div>
  );
}
