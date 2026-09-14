import ReactDOM from "react-dom/client";
import App from "./App";
import "@mantine/core/styles.css";
import "../design-system/build/css/themes.css";
import "@mantine/notifications/styles.css";
import "./components/UserFacingAgent/agent-surface.css";
import "./theme.css";
import "./styles.css";
import "./app-error-boundary.css";
import { ClientProviders } from "./next/ClientProviders";

const root = document.querySelector("#root");
if (!root) throw new Error("Root element not found");

ReactDOM.createRoot(root).render(
  <ClientProviders>
    <App />
  </ClientProviders>,
);
