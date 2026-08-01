import { ChangeCoverageBoard } from "../components/ChangeCoverageBoard";
import { useAppState } from "./state";

export function HomePage() {
  const { flows, runs, selectRun, startRun } = useAppState();
  return (
    <ChangeCoverageBoard
      flows={flows}
      runs={runs}
      onOpenRun={selectRun}
      onStartRun={(flowId) => {
        void startRun(flowId);
      }}
    />
  );
}
