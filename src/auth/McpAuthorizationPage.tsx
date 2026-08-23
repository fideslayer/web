import { useMemo, useState, type ChangeEvent } from "react";
import { useTranslation } from "../i18n";
import { AuthScreen } from "./AuthScreen";
import {
  authorizeWithAuth0,
  OPTIONAL_SCOPES,
  PASSTHROUGH_SCOPES,
  readAuthorizationRequest,
  redirectWithError,
  REQUIRED_SCOPES,
} from "./mcp-authorization-request";
import "./mcp-authorization-page.css";

export function McpAuthorizationPage() {
  const { t } = useTranslation();
  const request = useMemo(readAuthorizationRequest, []);
  const [writeGranted, setWriteGranted] = useState(
    () => request?.requestedScopes.includes(OPTIONAL_SCOPES[0]) ?? false,
  );

  if (!request) {
    return (
      <AuthScreen
        detail={t("ui.tokenAccess.loadError")}
        title={t("wf.auth.failed")}
      />
    );
  }

  const unknownScopes = request.requestedScopes.filter(
    (scope) =>
      !REQUIRED_SCOPES.includes(scope as (typeof REQUIRED_SCOPES)[number]) &&
      !OPTIONAL_SCOPES.includes(scope as (typeof OPTIONAL_SCOPES)[number]) &&
      !PASSTHROUGH_SCOPES.has(scope),
  );

  return (
    <main
      className="mcp-authorization-page"
      aria-labelledby="mcp-authorization-title"
    >
      <section className="mcp-authorization-card">
        <p className="eyebrow">{t("ui.tokenAccess.eyebrow")}</p>
        <h1 id="mcp-authorization-title">
          {t("ui.tokenAccess.requestedTitle")}
        </h1>
        <p className="muted">{t("ui.tokenAccess.requestedDescription")}</p>
        <ScopeOption
          label={t("ui.tokenAccess.readLabel")}
          description={t("ui.tokenAccess.readDescription")}
          title={t("ui.tokenAccess.readLabel")}
        />
        <ScopeOption
          checked={writeGranted}
          disabled={!request.requestedScopes.includes(OPTIONAL_SCOPES[0])}
          label={t("ui.tokenAccess.writeLabel")}
          description={t("ui.tokenAccess.writeDescription")}
          onChange={(event) => setWriteGranted(event.target.checked)}
          title={t("ui.tokenAccess.writeLabel")}
        />
        {unknownScopes.length > 0 ? (
          <p className="mcp-authorization-warning" role="alert">
            {t("ui.tokenAccess.writeUnavailable")} {unknownScopes.join(", ")}
          </p>
        ) : null}
        <div className="mcp-authorization-actions">
          <button
            className="secondary-button"
            onClick={() => redirectWithError(request, "access_denied")}
            type="button"
          >
            {t("ui.tokenAccess.cancel")}
          </button>
          <button
            className="primary-button"
            disabled={unknownScopes.length > 0}
            onClick={() => authorizeWithAuth0(request, writeGranted)}
            type="button"
          >
            {t("ui.tokenAccess.confirm")}
          </button>
        </div>
      </section>
    </main>
  );
}

function ScopeOption({
  checked = true,
  description,
  disabled = false,
  label,
  onChange,
  title,
}: {
  checked?: boolean;
  description: string;
  disabled?: boolean;
  label: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  title: string;
}) {
  return (
    <div className="mcp-authorization-scope-group">
      <h2>{label}</h2>
      <label className="mcp-authorization-scope">
        <input
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          readOnly={!onChange}
          type="checkbox"
        />
        <span>
          <strong>{title}</strong>
          <small>{description}</small>
        </span>
      </label>
    </div>
  );
}
