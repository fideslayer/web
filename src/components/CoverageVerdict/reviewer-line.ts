import type { Reviewer } from "../../coverage/coverage-types";
import type { CoverageTextKey } from "./coverage.translation";

type CoverageText = (
  key: CoverageTextKey,
  variables?: Record<string, string | number>,
) => string;

/**
 * Who said pass, in one line. Every place that shows the approver uses this text.
 * @param reviewer the approver, or null when nobody reviewed
 * @param t the coverage translator
 * @returns the line to show
 */
export function reviewerLine(
  reviewer: Reviewer | null,
  t: CoverageText,
): string {
  if (!reviewer) return t("ui.coverage.reviewerNone");
  if (reviewer.reviewer_kind === "human")
    return reviewer.reviewed_display_name
      ? t("ui.coverage.reviewerHuman", { name: reviewer.reviewed_display_name })
      : t("ui.coverage.reviewerTeamMember");
  if (reviewer.on_behalf_of_name)
    return t("ui.coverage.reviewerAgent", {
      owner: reviewer.on_behalf_of_name,
    });
  if (reviewer.owner_is_viewer) return t("ui.coverage.reviewerAgentYou");
  return reviewer.owner_known
    ? t("ui.coverage.reviewerAgentOtherMember")
    : t("ui.coverage.reviewerAgentUnknownOwner");
}
