import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";
import "./system-run-model.css";

const SYSTEM_ID = "product-web-app";
const MODEL_COPY = {
  live: "Live model",
  systemTitle: "Customer onboarding",
  systemDescription: "The persistent context for reusable flows and historical runs.",
  reusableFlows: "REUSABLE FLOWS",
  liveExecution: "ONE RUN · LIVE EXECUTION",
  runId: "Run #1042",
  finalOutput: "FINAL OUTPUT",
  reportTitle: "Report + evidence bundle",
  reportDescription: "Generated from this run and ready for review.",
} as const;

const FLOW_NODES = [
  { number: "01", label: "Verify identity", accent: "violet" },
  { number: "02", label: "Check documents", accent: "teal" },
  { number: "03", label: "Assess risk", accent: "amber" },
] as const;

export function SystemRunModelMap() {
  const { t } = useTranslation();

  return (
    <section className="system-run-model" aria-labelledby="system-run-model-title">
      <header className="system-run-model-header">
        <div>
          <p className="eyebrow">{t("ui.model.eyebrow")}</p>
          <h3 id="system-run-model-title">{t("ui.model.title")}</h3>
          <p className="muted">{t("ui.model.description")}</p>
        </div>
        <span className="system-run-model-live">{MODEL_COPY.live}</span>
      </header>

      <div className="system-run-model-canvas" aria-label={t("ui.model.paths")}>
        <ModelBand
          eyebrow="SYSTEM"
          title={MODEL_COPY.systemTitle}
          description={MODEL_COPY.systemDescription}
          path={APP_PATHS.system(SYSTEM_ID)}
          accent="blue"
        />

        <div className="system-run-model-section-label">{MODEL_COPY.reusableFlows}</div>
        <div className="system-run-model-flows">
          {FLOW_NODES.map((flow) => (
            <ModelFlow key={flow.number} {...flow} />
          ))}
        </div>

        <div className="system-run-model-run-heading">
          <div className="system-run-model-section-label">{MODEL_COPY.liveExecution}</div>
          <span className="system-run-model-status">{t("ui.report.headlineProgress")}</span>
        </div>
        <div className="system-run-model-run">
          <div className="system-run-model-run-meta">
            <strong>{MODEL_COPY.runId}</strong>
            <a href={APP_PATHS.systemRun(SYSTEM_ID, "run_123")}>{t("ui.report.openArtifact")}</a>
          </div>
          <div className="system-run-model-selected-flows" aria-label={t("ui.runs.flows")}>
            {FLOW_NODES.map((flow) => (
              <span className={`system-run-model-chip ${flow.accent}`} key={flow.number}>
                {flow.label}
              </span>
            ))}
          </div>
          <div className="system-run-model-timeline" aria-label={t("ui.runs.title")}>
            <TimelineStep label="Configure" detail="Inputs" accent="violet" />
            <TimelineStep label="Agents work" detail="Evidence" accent="teal" />
            <TimelineStep label="Review" detail="Exceptions" accent="amber" />
            <TimelineStep label="Report" detail="Run output" accent="rose" />
          </div>
        </div>

        <ModelBand
          eyebrow={MODEL_COPY.finalOutput}
          title={MODEL_COPY.reportTitle}
          description={MODEL_COPY.reportDescription}
          path={APP_PATHS.systemRun(SYSTEM_ID, "run_123")}
          accent="rose"
        />
      </div>

      <p className="system-run-model-rule">{t("ui.model.rule")}</p>
    </section>
  );
}

function ModelBand({
  eyebrow,
  title,
  description,
  path,
  accent,
}: {
  eyebrow: string;
  title: string;
  description: string;
  path: string;
  accent: "blue" | "rose";
}) {
  return (
    <a className={`system-run-model-band ${accent}`} href={path}>
      <span className="system-run-model-band-copy">
        <span className="system-run-model-band-eyebrow">{eyebrow}</span>
        <strong>{title}</strong>
        <span>{description}</span>
      </span>
      <code>{path}</code>
    </a>
  );
}

function ModelFlow({ number, label, accent }: (typeof FLOW_NODES)[number]) {
  return (
    <a className={`system-run-model-flow ${accent}`} href={APP_PATHS.systemFlows(SYSTEM_ID)}>
      <span className="system-run-model-flow-number">{number}</span>
      <strong>{label}</strong>
      <span className="system-run-model-flow-arrow">↗</span>
    </a>
  );
}

function TimelineStep({
  label,
  detail,
  accent,
}: {
  label: string;
  detail: string;
  accent: "violet" | "teal" | "amber" | "rose";
}) {
  return (
    <div className={`system-run-model-step ${accent}`}>
      <span className="system-run-model-step-dot" />
      <strong>{label}</strong>
      <span>{detail}</span>
    </div>
  );
}
