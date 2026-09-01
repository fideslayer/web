import App from "../App";
import { ClientProviders } from "./ClientProviders";

export default function LegacyApp() {
  return (
    <ClientProviders>
      <App />
    </ClientProviders>
  );
}
