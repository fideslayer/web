import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const chunkLimitKiB = 500;

export default defineConfig({
  build: {
    chunkSizeWarningLimit: chunkLimitKiB,
  },
  plugins: [react()],
  server: {
    proxy: {
      "/runtime-agent-manager": {
        target: "http://127.0.0.1:5790",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/runtime-agent-manager/, ""),
      },
      "/api": "http://127.0.0.1:8787",
      "/artifacts": "http://127.0.0.1:8787",
    },
  },
});
