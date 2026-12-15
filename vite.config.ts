import { defineConfig, type Plugin } from "vite";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** Writes dist/sw.js from src/sw-template.js with the list of built files to precache. */
function serviceWorker(): Plugin {
  return {
    name: "lld-service-worker",
    apply: "build",
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith(".map") && f !== "sw.js");
      const pages = ["/", "/how-it-works/", "/resources/", "/agents/"];
      const list = [...pages, ...files.map((f) => "/" + f.replace(/(^|\/)index\.html$/, "$1"))]
        .filter((v, i, a) => a.indexOf(v) === i && !v.endsWith(".html"));
      const version = Date.now().toString(36);
      const src = readFileSync(resolve(__dirname, "src/sw-template.js"), "utf8")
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
        main: resolve(__dirname, "index.html"),
        howItWorks: resolve(__dirname, "how-it-works/index.html"),
        resources: resolve(__dirname, "resources/index.html"),
        agents: resolve(__dirname, "agents/index.html"),
      },
    },
  },
  plugins: [serviceWorker()],
});
