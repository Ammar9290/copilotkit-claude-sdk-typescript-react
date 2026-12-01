/**
 * Harness shim: `@types/bun` is not installed, so declare the one Bun API the
 * doc's Bun samples call. Bun itself (1.x) runs these files directly.
 */
declare const Bun: {
  serve(options: { fetch: (request: Request) => Response | Promise<Response>; port: number }): unknown;
};
