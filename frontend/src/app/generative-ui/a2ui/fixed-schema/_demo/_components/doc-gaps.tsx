"use client";

/**
 * ADDED: not from the docs. The Fixed Schema page's `renderers.tsx` snippet starts at `export const renderers`
 * and uses the demo's own `Card`, `Badge`, `Separator` and `UIButton` plus an `s()` helper; the page names
 * them ("Use your own components in their place") and gives `s` in prose:
 * `(v) => (typeof v === "string" ? v : "")`. Card/Badge/Separator/Button reuse the harness's A2UI primitives.
 */
import { Badge, Button as UIButton, Card, Separator } from "../../../_components/primitives";

export { Badge, Card, Separator, UIButton };

/** The page's `s()` helper, from its prose. */
export const s = (v: unknown) => (typeof v === "string" ? v : "");
