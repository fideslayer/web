import { NotFoundScreen } from "../../app/error-pages/not-found-screen";
import { ClientProviders } from "../ClientProviders";

export default function NotFoundRoute() {
  return (
    <ClientProviders>
      <NotFoundScreen />
    </ClientProviders>
  );
}
