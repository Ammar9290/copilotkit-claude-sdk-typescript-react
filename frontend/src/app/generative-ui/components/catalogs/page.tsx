import { SubPageNotes } from "../_shared/notes";

export default function Page() {
  return (
    <SubPageNotes
      path="/generative-ui/components/catalogs"
      what={
        <>
          A custom catalog (<code>createGenerativeUI</code>, id <code>acme/shop@1</code>: ProductGrid +
          ProductCard with typed zod props) on the provider. The agent renders the app&apos;s own React
          components in the chat. The side panel shows <code>exportA2UICatalog</code> of the page&apos;s
          combined catalog.
        </>
      }
      prompts={["Show me the three cheapest running shoes as product cards in a grid."]}
      expect="A ProductGrid of ProductCard articles (image, name, price) renders in the reply, with values copied from the product list."
      fail="Standard-catalog cards or plain text instead of the custom components."
      files={[
        "frontend/src/app/generative-ui/components/catalogs/catalog.tsx",
        "frontend/src/app/generative-ui/components/catalogs/demo-chat/page.tsx",
        "frontend/src/app/generative-ui/components/catalogs/more-catalogs.tsx",
        "frontend/src/app/generative-ui/components/catalogs/typed-component.tsx",
      ]}
      notes={[
        <>
          The page publishes no product data or tool: a product list is given to the agent with{" "}
          <code>useAgentContext</code> (ADDED).
        </>,
        <>
          <code>cartUI</code>, <code>Hero</code> and <code>Panel</code> are used and never defined: minimal
          versions ADDED. The export is shown on screen instead of <code>fs.writeFileSync</code> (browser).
        </>,
        <>The Valibot schema alternative is a fragment and is not wired in.</>,
      ]}
    />
  );
}
