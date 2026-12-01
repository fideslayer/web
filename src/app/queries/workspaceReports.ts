import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import type { SystemReport } from "../../api";

const queryKeys = {
  reports: ["reports"] as const,
  report: (reportId: string) => ["reports", reportId] as const,
  reportVersions: (reportId: string) => ["report-versions", reportId] as const,
};

type ReportChanges = Pick<SystemReport, "name" | "description" | "template">;

export function useWorkspaceReportQuery(reportId: string) {
  return useQuery({
    queryKey: queryKeys.report(reportId),
    queryFn: () => api.getReport(reportId),
    enabled: Boolean(reportId),
  });
}

export function useReportVersionsQuery(reportId: string) {
  return useQuery({
    queryKey: queryKeys.reportVersions(reportId),
    queryFn: () => api.listReportVersions(reportId),
    enabled: Boolean(reportId),
  });
}

export function useCreateWorkspaceReportMutation(systemId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (report: ReportChanges) =>
      api.createReport({ ...report, system_id: systemId }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.reports }),
  });
}

export function useUpdateWorkspaceReportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      reportId,
      report,
    }: {
      reportId: string;
      report: ReportChanges;
    }) => api.updateReport(reportId, report),
    onSuccess: (report) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.reports });
      queryClient.setQueryData(queryKeys.report(report.id), report);
    },
  });
}

export function useCreateReportVersionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createReportVersion,
    onSuccess: (_, reportId) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.report(reportId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.reportVersions(reportId),
        }),
      ]),
  });
}

export function useDeleteWorkspaceReportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reportId: string) => api.deleteReport(reportId),
    onSuccess: (_, reportId) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.reports });
      queryClient.removeQueries({ queryKey: queryKeys.report(reportId) });
    },
  });
}
