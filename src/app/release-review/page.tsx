import { ReleaseReview } from "../../components/ReleaseReview";
import { useAppState } from "../state";

export function ReleaseReviewPage() {
  const { flows, validations, runs } = useAppState();
  return <ReleaseReview flows={flows} validations={validations} runs={runs} />;
}
