import type { AppProps } from "next/app";
import "@mantine/core/styles.css";
import "../design-system/build/css/themes.css";
import "@mantine/notifications/styles.css";
import "../src/components/UserFacingAgent/styles/agent-surface.css";
import "../src/theme.css";
import "../src/styles.css";
import "../src/error-screens/app-error-boundary.css";
import "../src/error-screens/app-not-found.css";
import "../src/error-screens/app-not-found-rtl.css";
import "../src/error-screens/app-not-found-art.css";

export default function FidesLayerApp({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
