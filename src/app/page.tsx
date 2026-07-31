import { DogfoodChangeCoverageBoard } from "../components/DogfoodChangeCoverageBoard";
import { useAppState } from "./state";

export function HomePage() {
  const { flows, runs, selectRun, startRun } = useAppState();
  return (
    <DogfoodChangeCoverageBoard
      flows={flows}
      runs={runs}
      onOpenRun={selectRun}
      onStartRun={(flowId) => {
        void startRun(flowId);
      }}
    />
  );
}
