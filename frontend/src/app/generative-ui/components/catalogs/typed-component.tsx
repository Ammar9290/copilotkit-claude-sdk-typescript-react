// The Catalogs page's "Type your components" snippet (React tab), as published. It is a type-check
// illustration (the `props.color` line is the documented type error), so nothing imports it.
import type { GenerativeUIComponentProps } from "@copilotkit/react-core/v2/generative-ui"; // ADDED: import not shown
import { shopUI } from "./catalog"; // ADDED: import not shown

function ProductCard(props: GenerativeUIComponentProps<typeof shopUI, "ProductCard">) {
  props.price; // number
  props.color; // type error: not a prop of ProductCard
}

export { ProductCard }; // ADDED: keeps the snippet a module
