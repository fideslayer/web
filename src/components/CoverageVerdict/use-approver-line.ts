import type { Evidence } from "../../apiTypes";
import { useAuthSession } from "../../auth/session/auth-session";
import { readReviewer } from "../../app/systems/[systemId]/runs/[runId]/verdict/coverage-section/coverage-queries";
import { useCoverageText } from "./coverage.translation";
import { reviewerLine } from "./reviewer-line";

/**
 * The approver line of a run, or null when nobody reviewed it. Same text on every page.
 * @param evidence the run evidence, or undefined while it loads
 * @returns the approver line, or null
 */
export function useApproverLine(evidence: Evidence | undefined): string | null {
  const viewer = useAuthSession().user;
  const t = useCoverageText();
  const reviewer = readReviewer(evidence, viewer);
  return reviewer ? reviewerLine(reviewer, t) : null;
}
