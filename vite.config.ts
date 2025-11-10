import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    preact(),
    tailwindcss(),
    viteSingleFile({
      overrideConfig: {
        build: {
          rollupOptions: {
            plugins: [visualizer({ open: true })],
          },
        },
      },
    }),
  ],
});
