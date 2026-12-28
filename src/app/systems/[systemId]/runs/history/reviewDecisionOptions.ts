import {
  isReviewDecision,
  REVIEW_DECISIONS,
  type SystemRunHistoryFilters,
} from "./filters/historyFilterState";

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
