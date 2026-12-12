import { McpAuthorizationPage } from "../auth/McpAuthorizationPage";
import { ClientProviders } from "./ClientProviders";

export default function McpAuthorizationRoute() {
  return (
    <ClientProviders>
      <McpAuthorizationPage />
    </ClientProviders>
  );
}
