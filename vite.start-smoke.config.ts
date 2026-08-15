import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    tanstackStart({
      customViteReactPlugin: true,
      tsr: {
        srcDirectory: "./src/start-smoke",
        routesDirectory: "./src/start-smoke/routes",
        generatedRouteTree: "./src/start-smoke/routeTree.gen.ts",
      },
    }),
    react(),
  ],
  server: {
    port: 5174,
    strictPort: true,
  },
});
