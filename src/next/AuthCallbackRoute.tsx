import { AuthenticatedRoot } from "../App";
import { ClientProviders } from "./ClientProviders";

export default function AuthCallbackRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot />
    </ClientProviders>
  );
}
