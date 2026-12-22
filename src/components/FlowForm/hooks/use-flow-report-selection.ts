import { useEffect, useState } from "react";
import type { SystemReport } from "../../../apiTypes";

/** Keeps report selection scoped to the selected System during Flow creation. */
export function useFlowReportSelection(
  systemId: string,
  reports: SystemReport[] | undefined,
  selectedReportId: string | undefined,
) {
  const [reportIds, setReportIds] = useState<string[]>([]);
  useEffect(() => {
    setReportIds([]);
  }, [systemId]);
  useEffect(() => {
    if (
      selectedReportId &&
      reports?.some((report) => report.id === selectedReportId)
    ) {
      setReportIds((current) =>
        current.length === 0 ? [selectedReportId] : current,
      );
    }
  }, [selectedReportId, reports]);
  return { reportIds, setReportIds };
}
