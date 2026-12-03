import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";
import "./system-run-model.css";

export function SystemRunModelMap() {
  const { t } = useTranslation();
  return (
    <section
      className="system-run-model"
      aria-labelledby="system-run-model-title"
    >
      <div>
        <p className="eyebrow">{t("ui.model.eyebrow")}</p>
        <h3 id="system-run-model-title">{t("ui.model.title")}</h3>
        <p className="muted">{t("ui.model.description")}</p>
      </div>
      <div className="system-run-model-grid" aria-label={t("ui.model.paths")}>
        <ModelNode
          label={t("wf.setup.system")}
          path={APP_PATHS.system("product-web-app")}
        />
        <ModelNode
          label={t("wf.setup.flows")}
          path={APP_PATHS.systemFlows("product-web-app")}
        />
        <ModelNode
          label={t("ui.env.environments")}
          path={APP_PATHS.systemEnvironments("product-web-app")}
        />
        <ModelNode
          label={t("ui.runs.title")}
          path={APP_PATHS.systemRun("product-web-app", "run_123")}
        />
      </div>
      <p className="system-run-model-rule">{t("ui.model.rule")}</p>
    </section>
  );
}

function ModelNode({ label, path }: { label: string; path: string }) {
  return (
    <div className="system-run-model-node">
      <strong>{label}</strong>
      <code>{path}</code>
    </div>
  );
}
