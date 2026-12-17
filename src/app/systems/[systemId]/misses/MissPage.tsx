import { useParams } from "next/navigation";
import { MissReport } from "../../../../components/MissReport/MissReport";
import { AppHeader } from "../../../AppHeader/AppHeader";
import { useMissActions, useMissReport } from "./miss-queries";

/** The miss report of one late-found gap: cause, runs that said Go, and how to improve. */
export function MissPage() {
  const parameters = useParams<Record<string, string>>();
  const systemId = decodeURIComponent(parameters?.systemId ?? "");
  const missId = decodeURIComponent(parameters?.missId ?? "");
  const report = useMissReport(systemId, missId);
  const { apply, write, rerun } = useMissActions(systemId, missId);
  return (
    <>
      <AppHeader activeSystemId={systemId} />
      {report.data ? (
        <MissReport
          onApply={(actionId) => apply.mutate(actionId)}
          onRerun={() => rerun.mutate()}
          onWrite={(input) => write.mutate(input)}
          report={report.data}
        />
      ) : null}
    </>
  );
}
