import { McpAuthorizationPage } from "../auth/McpAuthorizationPage";
import { I18nProvider } from "../i18n";

export default function McpAuthorizationRoute() {
  return (
    <I18nProvider>
      <McpAuthorizationPage />
    </I18nProvider>
  );
}
