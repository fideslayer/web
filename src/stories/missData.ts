import type { MissReport } from "../coverage/miss-types";

// The late miss on auth-service#263: Gmail auto-links addresses in the invite email.
export const MISS_263: MissReport = {
  id: "miss-1",
  system_id: "auth-service",
  area_kind: "email",
  description: "Gmail turns addresses in the invite email into blue links.",
  pr_number: 263,
  head_sha: "995876f",
  created_at: "2026-12-17T03:00:00Z",
  since: "2026-12-10T09:30:00Z",
  cause: "no_flow",
  affected_runs: [
    {
      run_id: "009e829e",
      pr_number: 263,
      head_sha: "995876f",
      verdict: "go",
      cause: "no_flow",
    },
    {
      run_id: "7c41d0aa",
      pr_number: 251,
      head_sha: "b21e0c3",
      verdict: "go",
      cause: "no_flow",
    },
  ],
  actions: [
    {
      id: "act-1",
      kind: "add_flow",
      title: "Add flow: Email renders in Gmail",
      detail:
        "Send the email to a real inbox. Capture desktop, phone and dark.",
      state: "offered",
    },
    {
      id: "act-2",
      kind: "evidence_rule",
      title: "Email changes need a screenshot",
      detail: "A step on an email change cannot pass with text notes only.",
      state: "offered",
    },
    {
      id: "act-3",
      kind: "plan_rule",
      title: "Plan every template file",
      detail: "Each changed file under email-templates gets its own area.",
      state: "applied",
    },
  ],
};
