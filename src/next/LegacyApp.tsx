import { NotFoundScreen } from "../app/error-pages/not-found-screen";
import { ClientProviders } from "./ClientProviders";
// Unmatched Pages Router URLs must not mount a competing application router.
export default function LegacyApp() {
  return (
    <ClientProviders>
      <NotFoundScreen />
    </ClientProviders>
  );
}
