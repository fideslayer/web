/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AUTH0_AUDIENCE?: string;
  readonly VITE_AGENT_MCP_AUDIENCE?: string;
  readonly VITE_AUTH0_CLIENT_ID?: string;
  readonly VITE_AUTH0_DOMAIN?: string;
  readonly VITE_AUTH0_EMAIL_CONNECTION?: string;
  readonly VITE_DEV_AUTH_BYPASS?: string;
  readonly VITE_SCREENSHOT_MODE?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_AGENT_RUNTIME_ORIGIN?: string;
  readonly VITE_AGENT_RUNTIME_URL?: string;
  readonly VITE_API_ORIGIN?: string;
  readonly VITE_OTEL_COLLECTOR_ORIGIN?: string;
  readonly VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
