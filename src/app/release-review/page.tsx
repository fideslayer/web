import { ReleaseReview } from "../../components/ReleaseReview";
import { useAppState } from "../state";

export function ReleaseReviewPage() {
  const { flows, releaseChecks, runs } = useAppState();
  return <ReleaseReview flows={flows} releaseChecks={releaseChecks} runs={runs} />;
}
