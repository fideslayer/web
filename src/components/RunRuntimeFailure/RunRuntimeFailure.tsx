import type { Evidence } from "../../api";

type RuntimeFailure = NonNullable<Evidence["manager"]["last_result"]>["failure"];

export function RunRuntimeFailure({ failure }: { failure: RuntimeFailure }) {
  if (!failure) return null;

  return (
    <section className="failure-card">
      <h2>Runtime failure</h2>
      <p className="report">
        {failure.reason}
        {"\n"}
        category: {failure.category}
        {failure.browser_trace_reason ? `\n${failure.browser_trace_reason}` : ""}
        {failure.evidence ? `\nevidence: ${failure.evidence}` : ""}
      </p>
    </section>
  );
}
