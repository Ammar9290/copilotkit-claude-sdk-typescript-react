/**
 * Who owns the Inspector, decided in exactly one place.
 *
 * Two facts about `CopilotKitInspector` drive everything here:
 *
 *  1. **It is bound to one core.** An inspector on the root provider is blind
 *     to a nested provider's traffic — a working inspector showing an empty
 *     event list, which reads like a broken inspector.
 *  2. **Two on one page is fatal.** Both are lit custom elements; mounting two
 *     spins lit-html into an unbounded assert loop that Next mirrors to the dev
 *     server, taking out the tab and the server.
 *
 * So: exactly one inspector per page, attached to the provider the page's chat
 * actually runs on. On routes that mount their own `<CopilotKit>`, the root
 * provider stands down and the nested one takes over.
 */
import { ALL_ROUTES, demoPath } from "./nav-config";

/** Kill switch — `NEXT_PUBLIC_COPILOTKIT_INSPECTOR=off` disables it everywhere. */
export const INSPECTOR_ENABLED =
  process.env.NEXT_PUBLIC_COPILOTKIT_INSPECTOR !== "off";

/**
 * Pages that mount their own `<CopilotKit>`, derived from the nav: set
 * `nestedProvider: true` on a route in `lib/nav/<group>.ts` and the root
 * provider stands down on both its notes page and its demo page.
 */
export const NESTED_PROVIDER_ROUTES: string[] = ALL_ROUTES.filter(
  (r) => r.nestedProvider,
).flatMap((r) => [r.path, demoPath(r)].filter((p): p is string => !!p));

/** `false` means "a nested provider owns the inspector on this route". */
export function rootInspectorSetting(pathname: string | null): "auto" | false {
  if (!INSPECTOR_ENABLED) return false;
  if (pathname && NESTED_PROVIDER_ROUTES.includes(pathname)) return false;
  return "auto";
}

/**
 * What a nested `<CopilotKit>` should pass as `enableInspector`.
 * `undefined` keeps the package default (localhost-only); `false` honours the
 * kill switch.
 */
export const nestedInspectorSetting: boolean | undefined = INSPECTOR_ENABLED
  ? undefined
  : false;
