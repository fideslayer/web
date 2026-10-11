import type { SystemRunHistoryFilters } from "./historyFilterState";

export const REVIEW_DECISIONS = ["pass", "block", "exception"] as const;

function isReviewDecision(
  decision: string,
): decision is (typeof REVIEW_DECISIONS)[number] {
  return REVIEW_DECISIONS.some((candidate) => candidate === decision);
}

type Translate = (
  key:
    | "ui.review.accept"
    | "ui.coverage.state.blocked"
    | "ui.review.exception"
    | "ui.system.allReviewDecisions"
    | "ui.system.unreviewed",
) => string;

export function reviewDecisionOptions(translate: Translate) {
  return [
    { value: "all", label: translate("ui.system.allReviewDecisions") },
    { value: "unreviewed", label: translate("ui.system.unreviewed") },
    ...REVIEW_DECISIONS.map((decision) => ({
      value: decision,
      label:
        decision === "pass"
          ? translate("ui.review.accept")
          : decision === "block"
            ? translate("ui.coverage.state.blocked")
            : translate("ui.review.exception"),
    })),
  ];
}

export function isReviewDecisionSelection(
  value: string | null,
): value is SystemRunHistoryFilters["reviewDecision"] {
  return (
    value === "all" || value === "unreviewed" || isReviewDecision(value ?? "")
  );
}
