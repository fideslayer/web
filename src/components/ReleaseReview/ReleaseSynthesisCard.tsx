import type { ValidationSynthesis } from "../../apiTypes";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";

type EvidenceMatrix = NonNullable<ValidationSynthesis["evidence_matrix"]>;

interface ReleaseSynthesisCardProps {
  synthesis: ValidationSynthesis | null;
}

export function ReleaseSynthesisCard({ synthesis }: ReleaseSynthesisCardProps) {
  const { t } = useTranslation();
  return (
    <section className="agent-synthesis-card">
      <div className="section-heading-row synthesis-heading">
        <h2>
          <HelpLabel help={t("ui.release.help.agentSynthesis")}>
            {t("ui.release.agentSynthesis")}
          </HelpLabel>
        </h2>
        <span>{t("ui.report.finished")}</span>
      </div>
      <p className="eyebrow">{t("ui.release.synthesisIntro")}</p>
      <p>{synthesis?.summary ?? t("ui.report.confidenceLoading")}</p>
      {synthesis ? (
        <SynthesisList
          help={t("ui.release.help.conclusions")}
          title={t("ui.release.conclusions")}
          items={synthesis.conclusions}
        />
      ) : null}
      {synthesis ? (
        <SynthesisList
          help={t("ui.report.headlineBlocked")}
          title={t("ui.report.headlineBlocked")}
          items={synthesis.blockers}
        />
      ) : null}
      {synthesis ? (
        <SynthesisList
          help={t("ui.release.help.gaps")}
          title={t("ui.release.gaps")}
          items={synthesis.gaps}
        />
      ) : null}
      {synthesis ? (
        <EvidenceRequirementsMatrix rows={synthesis.evidence_matrix ?? []} />
      ) : null}
      {synthesis ? (
        <SynthesisList
          help={t("ui.release.help.synthesisOpenQuestions")}
          title={t("ui.release.openQuestions")}
          items={synthesis.open_questions}
        />
      ) : null}
    </section>
  );
}

function SynthesisList({
  help,
  items,
  title,
}: {
  help: string;
  items: string[];
  title: string;
}) {
  const { t } = useTranslation();
  return (
    <div className="synthesis-list">
      <strong>
        <HelpLabel help={help}>{title}</HelpLabel>
      </strong>
      {items.length === 0 ? (
        <p className="muted">{t("ui.release.noneCalledOut")}</p>
      ) : null}
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function EvidenceRequirementsMatrix({ rows }: { rows: EvidenceMatrix }) {
  const { t } = useTranslation();
  return (
    <div className="evidence-requirements-matrix">
      <strong>
        <HelpLabel help={t("ui.release.help.evidenceMatrix")}>
          {t("ui.release.evidenceRequirementsMatrix")}
        </HelpLabel>
      </strong>
      {rows.length === 0 ? (
        <p className="muted">{t("ui.release.noEvidenceRequirements")}</p>
      ) : null}
      {rows.map((row) => (
        <div
          className={`evidence-requirement-row ${row.status}`}
          key={`${row.flow_id}-${row.requirement}`}
        >
          <span>{row.requirement}</span>
          <span>
            {row.status === "satisfied"
              ? t("ui.coverage.reasonReady")
              : t("ui.release.missingEvidence")}
          </span>
          <small>
            {row.evidence_refs.length
              ? row.evidence_refs.join(", ")
              : row.flow_id}
          </small>
        </div>
      ))}
    </div>
  );
}
