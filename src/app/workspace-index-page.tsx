import { Link } from "react-router-dom";
import { useWorkspaceContext } from "../auth/workspace-context";
import { workspaceUrlSegment } from "../auth/workspace-url";
import { useTranslation } from "../i18n";
import { APP_PATHS } from "./paths";
import "./workspace-index-page.css";

export function WorkspaceIndexPage() {
  const { isLoading, workspaces } = useWorkspaceContext();
  const { t } = useTranslation();

  return (
    <section
      className="workspace-index"
      aria-labelledby="workspace-index-title"
    >
      <header className="workspace-index__hero">
        <p className="eyebrow">{t("app.layout.workspace")}</p>
        <h1 id="workspace-index-title">{t("app.layout.selectSystem")}</h1>
        <p className="muted">{t("app.layout.tag")}</p>
      </header>

      {isLoading ? (
        <p aria-live="polite" className="muted">
          {t("wf.settings.loadingWorkspaces")}
        </p>
      ) : null}

      {!isLoading && workspaces.length > 0 ? (
        <div
          aria-label={t("app.layout.workspace")}
          className="workspace-index__grid"
        >
          {workspaces.map((workspace) => (
            <article className="workspace-index__card" key={workspace.id}>
              <div>
                <p className="eyebrow">{t("app.layout.workspace")}</p>
                <h2>{workspace.name}</h2>
                <p className="muted">{t("ui.systemsOverview.description")}</p>
              </div>
              <Link
                aria-label={`${t("ui.systemsOverview.openDashboard")}: ${workspace.name}`}
                className="new-flow-link"
                to={`/${workspaceUrlSegment(workspace.name)}`}
              >
                {t("ui.systemsOverview.openDashboard")}
              </Link>
            </article>
          ))}
        </div>
      ) : null}

      {!isLoading && workspaces.length === 0 ? (
        <div className="empty-state-card">
          <h2>{t("wf.settings.workspaceClaimRequired")}</h2>
          <p className="muted">{t("onboarding.description")}</p>
          <Link className="new-flow-link" to={APP_PATHS.onboarding}>
            {t("app.layout.getStarted")}
          </Link>
        </div>
      ) : null}
    </section>
  );
}
