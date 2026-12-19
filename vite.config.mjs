import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig(({ mode }) => {
  const pages = mode === "pages";
  return {
    // The top-level index.html is the already-published GitHub Pages build.
    root: here("./src"),
    publicDir: here("./public"),
    base: pages ? "/emi-math/" : "/",
    build: {
      outDir: here(pages ? "./dist-pages" : "./dist"),
      emptyOutDir: true,
    },
  };
});
