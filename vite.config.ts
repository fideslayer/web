import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

const chunkLimitKiB = 500;
const requiredAuth0Env = ["VITE_AUTH0_DOMAIN", "VITE_AUTH0_CLIENT_ID", "VITE_AUTH0_AUDIENCE"];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const missing = requiredAuth0Env.filter((key) => !env[key]?.trim());

  if (missing.length > 0 && env.VITE_DEV_AUTH_BYPASS !== "true") {
    throw new Error(`Missing required Auth0 env vars: ${missing.join(", ")}`);
  }

  return {
    build: {
      chunkSizeWarningLimit: chunkLimitKiB,
      rollupOptions: {
        output: {
          chunkFileNames: "assets/chunk-[name]-[hash].js",
          entryFileNames: "assets/app-[hash].js",
        },
      },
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
  };
});
