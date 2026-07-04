import { defineConfig } from "vite";

// Builds the MV3 service worker. Runs after the content build, so it must
// not wipe dist/ (emptyOutDir: false) and must not re-copy public/.
export default defineConfig({
  publicDir: false,
  build: {
    outDir: "dist",
    emptyOutDir: false,
    minify: true,
    lib: {
      entry: "src/background.ts",
      formats: ["es"],
      fileName: () => "background.js",
    },
  },
});
