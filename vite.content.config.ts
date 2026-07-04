import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Builds the content script as a single self-contained IIFE bundle.
// Tailwind CSS is imported with `?inline` and injected into the ShadowRoot
// at runtime, so no separate .css asset is emitted or auto-injected.
export default defineConfig({
  plugins: [react()],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    minify: true,
    lib: {
      entry: "src/content/index.tsx",
      name: "WebDevPro",
      formats: ["iife"],
      fileName: () => "content.js",
    },
  },
});
