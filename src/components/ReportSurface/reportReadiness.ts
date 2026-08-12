export interface ReadinessEntry {
  key: string;
  label: string;
  status: "ready" | "warning" | "blocked" | "missing";
  requirement: "required" | "conditional" | "optional";
  reason: string | null;
  url: string | null;
}
