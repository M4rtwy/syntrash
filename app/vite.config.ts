import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // the PHP engine loads its own .wasm file, so it must not be pre-bundled
  optimizeDeps: { exclude: ["php-wasm", "php-wasm/PhpWebBase", "php-wasm/php8.4-web.mjs"] },
  worker: { format: "es" },
});
