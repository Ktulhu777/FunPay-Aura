import { defineConfig } from "vite";
import { build } from "esbuild";
export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "extension",
      async writeBundle() {
        await build({
          entryPoints: ["src/worker.ts", "src/content.ts"],
          loader: { ".css": "text" },
          bundle: true,
          outdir: "dist",
          target: "chrome116",
          minify: true,
        });
      },
      buildStart() {
        this.addWatchFile("src");
      },
    },
  ],
});
