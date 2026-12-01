/**
 * HARNESS GLUE — not doc code.
 *
 * The tool-rendering page wires frontend renderers for `search_flights` (and
 * names `get_stock_price` / `roll_d20`) but publishes a backend definition for
 * `get_weather` only. These three exist so the page's FlightListCard and its
 * wildcard catch-all have real tool calls to render. Shapes follow what the
 * doc's renderers read (`FlightSearchResult`, etc.); values are fixed fakes.
 */
import type Anthropic from "@anthropic-ai/sdk";

export const SEARCH_FLIGHTS_TOOL: Anthropic.Tool = {
  name: "search_flights",
  description: "Search for flights between two airports or cities.",
  input_schema: {
    type: "object",
    properties: {
      origin: { type: "string", description: "Departure city or airport code." },
      destination: { type: "string", description: "Arrival city or airport code." },
    },
    required: ["origin", "destination"],
  },
};

export function searchFlights(origin: string, destination: string) {
  return {
    origin,
    destination,
    flights: [
      { airline: "United", flight: "UA 123", depart: "08:10", arrive: "11:45", price_usd: 249 },
      { airline: "Delta", flight: "DL 456", depart: "12:30", arrive: "16:05", price_usd: 199 },
      { airline: "JetBlue", flight: "B6 789", depart: "18:55", arrive: "22:20", price_usd: 159 },
    ],
  };
}

export const GET_STOCK_PRICE_TOOL: Anthropic.Tool = {
  name: "get_stock_price",
  description: "Get the latest price for a stock ticker symbol.",
  input_schema: {
    type: "object",
    properties: { ticker: { type: "string", description: "Ticker symbol, e.g. AAPL." } },
    required: ["ticker"],
  },
};

export function getStockPrice(ticker: string) {
  return { ticker: ticker.toUpperCase(), price_usd: 187.42, change_pct: 1.3 };
}

export const ROLL_D20_TOOL: Anthropic.Tool = {
  name: "roll_d20",
  description: "Roll a twenty-sided die and return the value.",
  input_schema: { type: "object", properties: {} },
};

export function rollD20() {
  return { value: 1 + Math.floor(Math.random() * 20) };
}
