import { useState } from "react";
import { api } from "../../api";
import type { Flow } from "../../api";

export function FlowForm({ onCreated }: { onCreated: (flow: Flow) => void }) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [goal, setGoal] = useState("");
  const [authHint, setAuthHint] = useState("");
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
          });
          setName("");
          setUrl("");
          setGoal("");
          setAuthHint("");
          onCreated(flow);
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
      {error && <div className="error">{error}</div>}
      <button disabled={busy} type="submit">
        {busy ? "Starting…" : "Create flow + run agent"}
      </button>
    </form>
  );
}
