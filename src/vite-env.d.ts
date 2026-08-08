/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AUTH0_AUDIENCE?: string;
  readonly VITE_AUTH0_CLIENT_ID?: string;
  readonly VITE_AUTH0_DOMAIN?: string;
  readonly VITE_DEV_AUTH_BYPASS?: string;
  readonly VITE_APP_VERSION?: string;
  readonly VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
