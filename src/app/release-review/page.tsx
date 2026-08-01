import { ReleaseReview } from "../../components/ReleaseReview";
import { useAppState } from "../state";

export function ReleaseReviewPage() {
  const { flows, runs } = useAppState();
  return <ReleaseReview flows={flows} runs={runs} />;
}
