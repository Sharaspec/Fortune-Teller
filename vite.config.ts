import { defineConfig, type Plugin } from "vite";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** Writes dist/sw.js from src/sw-template.js with the list of built files to precache. */
function serviceWorker(): Plugin {
  return {
    name: "lld-service-worker",
    apply: "build",
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => {
        const item = bundle[f];
        if (f.endsWith(".map") || f === "sw.js") return false;
        return !(item.type === "chunk" && item.code.trim().length === 0); // empty page chunks are never emitted
      });
      const pages = ["/", "/how-it-works/", "/resources/", "/manifest.webmanifest", "/icons/icon.svg", "/icons/icon-192.png", "/icons/apple-touch-icon.png"];
      const list = [...pages, ...files.map((f) => "/" + f.replace(/(^|\/)index\.html$/, "$1"))]
        .filter((v, i, a) => a.indexOf(v) === i && !v.endsWith(".html"));
      const version = Date.now().toString(36);
      const src = readFileSync(resolve(import.meta.dirname, "src/sw-template.js"), "utf8")
        .replace("__PRECACHE__", JSON.stringify(list))
        .replace("__VERSION__", version);
      this.emitFile({ type: "asset", fileName: "sw.js", source: src });
    },
  };
}

export default defineConfig({
  build: {
    target: "es2022",
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        howItWorks: resolve(import.meta.dirname, "how-it-works/index.html"),
        resources: resolve(import.meta.dirname, "resources/index.html"),
      },
    },
  },
  plugins: [serviceWorker()],
});
