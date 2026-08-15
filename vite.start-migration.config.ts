import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    tanstackStart({
      customViteReactPlugin: true,
      tsr: {
        srcDirectory: "./src/start-migration",
        routesDirectory: "./src/start-migration/routes",
        generatedRouteTree: "./src/start-migration/routeTree.gen.ts",
      },
    }),
    react(),
  ],
  server: {
    port: 5174,
    strictPort: true,
  },
});
