import { useState } from "react";
import { api } from "../../api";
import type { Flow } from "../../api";
import { ReportTemplateEditor } from "../ReportTemplateEditor/ReportTemplateEditor";
import { reportBlocksToTemplate, type ReportTemplateBlock } from "../ReportTemplateEditor/reportTemplate";

export function FlowForm({ onCreated }: { onCreated: (flow: Flow) => Promise<void> | void }) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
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
            name: name || goal.slice(0, 40),
            target_url: url,
            goal,
            auth_hint: authHint || null,
            agent_count: parseAgentCount(agentCount),
            report_template: reportBlocksToTemplate(reportBlocks),
          });
          setName("");
          setUrl("");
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
      <h2>New flow</h2>
      <input placeholder="Name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
      <input
        placeholder="Target URL (preview/staging)"
        value={url}
        required
        onChange={(e) => setUrl(e.target.value)}
      />
      <textarea
        placeholder="Goal in plain language, e.g. “Sign up and reach the dashboard”"
        value={goal}
        required
        rows={3}
        onChange={(e) => setGoal(e.target.value)}
      />
      <input
        placeholder="Auth hint (optional)"
        value={authHint}
        onChange={(e) => setAuthHint(e.target.value)}
      />
      <input
        max={3}
        min={1}
        placeholder="Agent count (1-3, default 2)"
        type="number"
        value={agentCount}
        onChange={(e) => setAgentCount(e.target.value)}
      />
      <div className="flow-report-template">
        <strong>Report template</strong>
        <p className="muted">Build optional Report JSON by adding and dragging reusable blocks instead of editing raw JSON.</p>
        <ReportTemplateEditor blocks={reportBlocks} onChange={setReportBlocks} />
      </div>
      {error && <div className="error">{error}</div>}
      <button disabled={busy} type="submit">
        {busy ? "Starting…" : "Create flow + run agent"}
      </button>
    </form>
  );
}

function parseAgentCount(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 3) {
    throw new Error("Agent count must be an integer from 1 to 3");
  }
  return parsed;
}
