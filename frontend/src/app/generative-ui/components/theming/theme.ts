// The Theming page's "The variables" snippet (React tab), as published:
import type { GenerativeUITheme } from "@copilotkit/react-core/v2/generative-ui";

export const theme: GenerativeUITheme = { "--a2ui-color-accent": "#d97706" };

// "Colors for each mode" and "The map" are `theme:` fragments; as published, in one value (ADDED wrapper):
export const modeTheme: GenerativeUITheme = {
  "--a2ui-color-accent": "#d97706",
  dark: {
    "--a2ui-color-panel": "#1f2937",
    "--a2ui-color-surface": "#111827",
  },
};
export const mapTheme: GenerativeUITheme = {
  mapStyle: "https://tiles.example.com/light.json",
  dark: { mapStyle: "https://tiles.example.com/dark.json" },
};

// "Dark mode", as published (the page puts it in <head>):
export const colorSchemeScript = `(() => {
  const media = matchMedia("(prefers-color-scheme: dark)");
  const apply = () => document.documentElement.classList.toggle("dark", media.matches);
  apply();
  media.addEventListener("change", apply);
})();`;

// "Set variables in CSS", as published:
export const surfaceCss = `
.a2ui-surface {
  --a2ui-color-accent: #d97706;
}
`;
