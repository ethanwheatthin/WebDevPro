/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  // Everything lives inside a ShadowRoot, so preflight cannot leak into the
  // host page — but we still scope our own look via CSS variables on :host.
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0b0e14",
          900: "#10141d",
          850: "#141926",
          800: "#1a2030",
          700: "#232b3f",
        },
        mist: {
          500: "#8b94a7",
          400: "#a8b0c0",
          300: "#c6ccd8",
        },
      },
      borderRadius: {
        panel: "16px",
        tool: "12px",
      },
      fontFamily: {
        ui: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        code: ["JetBrains Mono", "SFMono-Regular", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
