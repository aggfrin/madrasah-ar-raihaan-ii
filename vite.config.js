import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

const htmlPages = Object.fromEntries(
  readdirSync(rootDir, { withFileTypes: true })
    .filter(
      (file) => file.isFile() && file.name.endsWith(".html")
    )
    .map((file) => [
      file.name.replace(/\.html$/, ""),
      resolve(rootDir, file.name)
    ])
);

export default defineConfig({
  plugins: [
    react({
      include: /\.[jt]sx?$/
    }),
    tailwindcss()
  ],

  esbuild: {
    loader: "jsx",
    include: /js\/app\.js$/,
    exclude: []
  },

  build: {
    outDir: "dist",
    emptyOutDir: true,

    rollupOptions: {
      input: htmlPages
    }
  }
});
