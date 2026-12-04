import { NotFoundScreen } from "../app/not-found-screen";
import { ClientProviders } from "./ClientProviders";

export default function NotFoundRoute() {
  return (
    <ClientProviders>
      <NotFoundScreen />
    </ClientProviders>
  );
}
