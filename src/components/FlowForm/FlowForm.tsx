import { useState } from "react";
import { api } from "../../api";
import type { Flow } from "../../api";
import { useTranslation } from "../../i18n";
import { FidesButton } from "../FidesButton/FidesButton";
import { ReportTemplateEditor } from "../ReportTemplateEditor/ReportTemplateEditor";
import { reportBlocksToTemplate, type ReportTemplateBlock } from "../ReportTemplateEditor/reportTemplate";

export function FlowForm({ onCreated }: { onCreated: (flow: Flow) => Promise<void> | void }) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [systemId, setSystemId] = useState("");
  const [workspaceId, setWorkspaceId] = useState("");
  const [goal, setGoal] = useState("");
  const [authHint, setAuthHint] = useState("");
  const [agentCount, setAgentCount] = useState("2");
  const [reportBlocks, setReportBlocks] = useState<ReportTemplateBlock[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
          const flow = await api.createFlow({
            system_id: systemId,
            workspace_id: workspaceId,
            name: name || goal.slice(0, 40),
            site_url: "",
            goal,
            auth_hint: authHint || null,
            agent_count: parseAgentCount(agentCount, t),
            report_template: reportBlocksToTemplate(reportBlocks),
          });
          setName("");
          setSystemId("");
          setWorkspaceId("");
          setGoal("");
          setAuthHint("");
          setAgentCount("2");
          setReportBlocks([]);
          await onCreated(flow);
        } catch (err) {
          setError(String(err));
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2>{t("ui.flow.new")}</h2>
      <input placeholder={t("ui.flow.systemId")} required value={systemId} onChange={(e) => setSystemId(e.target.value)} />
      <input placeholder="Workspace ID" required value={workspaceId} onChange={(e) => setWorkspaceId(e.target.value)} />
      <input placeholder={t("ui.flow.nameOptional")} value={name} onChange={(e) => setName(e.target.value)} />
      <textarea
        placeholder={t("ui.flow.goalPlaceholder")}
        value={goal}
        required
        rows={3}
        onChange={(e) => setGoal(e.target.value)}
      />
      <input
        placeholder={t("ui.flow.authHintOptional")}
        value={authHint}
        onChange={(e) => setAuthHint(e.target.value)}
      />
      <input
        max={3}
        min={1}
        placeholder={t("ui.flow.agentCount")}
        type="number"
        value={agentCount}
        onChange={(e) => setAgentCount(e.target.value)}
      />
      <div className="flow-report-template">
        <strong>{t("ui.flow.reportTemplate")}</strong>
        <p className="muted">{t("ui.flow.reportTemplateDescription")}</p>
        <ReportTemplateEditor blocks={reportBlocks} onChange={setReportBlocks} />
      </div>
      {error && <div className="error">{error}</div>}
      <FidesButton loading={busy} type="submit">
        {busy ? t("ui.flow.creating") : t("ui.flow.create")}
      </FidesButton>
    </form>
  );
}

function parseAgentCount(value: string, translate: (key: "ui.flow.agentCountError") => string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 3) {
    throw new Error(translate("ui.flow.agentCountError"));
  }
  return parsed;
}
