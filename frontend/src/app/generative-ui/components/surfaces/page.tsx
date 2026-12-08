import { SubPageNotes } from "../_shared/notes";

export default function Page() {
  return (
    <SubPageNotes
      path="/generative-ui/components/surfaces"
      what={
        <>
          A <code>GenerativeUISurface</code> is a named target on the page. The agent sees each mounted target
          with its description and component limits, and renders into it instead of the chat: the
          Featured row (ProductGrid + ProductCard only, with a fallback row), one recommendations target per
          product, and a notes target with <code>autoScroll</code> off.
        </>
      }
      prompts={["Show me cheap running shoes", "Show the featured products again"]}
      expect="The dashed fallback row under Featured Products is replaced by a ProductGrid of ProductCards; asking for the featured products again deletes the surface and the fallback row comes back."
      fail="The grid lands in the chat instead of the Featured row, or nothing renders."
      files={[
        "frontend/src/app/generative-ui/components/surfaces/featured-products.tsx",
        "frontend/src/app/generative-ui/components/surfaces/demo-chat/page.tsx",
        "frontend/src/app/generative-ui/components/catalogs/catalog.tsx",
      ]}
      notes={[
        <>
          The page imports <code>shopUI</code> from <code>./catalog</code> (the Catalogs page&apos;s file) and
          uses <code>Product</code> and <code>ProductRow</code> without defining them: ADDED.
        </>,
        <>The &quot;Limit the components&quot; one-liner is the same target as FeaturedProducts (same id), so it is not mounted twice.</>,
      ]}
    />
  );
}
