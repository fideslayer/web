import { legacyNextAliases } from "./scripts/legacy-next-aliases";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { parseClientEnv } from "./src/env.schema";

const chunkLimitKiB = 500;
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const parsedEnv = parseClientEnv(env);
  const apiOrigin = env.VITE_API_ORIGIN || "http://127.0.0.1:8877";
  const otlpOrigin = env.VITE_OTEL_COLLECTOR_ORIGIN || "http://127.0.0.1:4318";

  if (!parsedEnv.success) {
    const details = parsedEnv.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid public environment: ${details}`);
  }

  return {
    resolve: { alias: legacyNextAliases },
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
    preview: {
      proxy: {
        "/api/copilotkit": {
          target: env.VITE_AGENT_RUNTIME_ORIGIN || "http://127.0.0.1:8799",
          changeOrigin: true,
        },
        "/api": apiOrigin,
        "/artifacts": apiOrigin,
        "/v1/traces": otlpOrigin,
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        "/runtime-agent-manager": {
          target: "http://127.0.0.1:5790",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/runtime-agent-manager/, ""),
        },
        "/api/copilotkit": {
          target: env.VITE_AGENT_RUNTIME_ORIGIN || "http://127.0.0.1:8799",
          changeOrigin: true,
        },
        "/api": apiOrigin,
        "/artifacts": apiOrigin,
        "/v1/traces": otlpOrigin,
      },
    },
  };
});
