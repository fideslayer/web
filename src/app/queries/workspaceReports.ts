import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api";
import type { WorkspaceReport } from "../../api";

const queryKeys = {
  workspaceReports: (workspaceId: string) =>
    ["workspace-reports", workspaceId] as const,
  workspaceReport: (workspaceId: string, reportId: string) =>
    ["workspace-reports", workspaceId, reportId] as const,
  reportVersions: (reportId: string) => ["report-versions", reportId] as const,
};

type ReportChanges = Pick<WorkspaceReport, "name" | "description" | "template">;

export function useWorkspaceReportsQuery(workspaceId: string) {
  return useQuery({
    queryKey: queryKeys.workspaceReports(workspaceId),
    queryFn: () => api.listWorkspaceReports(workspaceId),
    enabled: Boolean(workspaceId),
  });
}

export function useWorkspaceReportQuery(workspaceId: string, reportId: string) {
  return useQuery({
    queryKey: queryKeys.workspaceReport(workspaceId, reportId),
    queryFn: () => api.getWorkspaceReport(workspaceId, reportId),
    enabled: Boolean(workspaceId && reportId),
  });
}

export function useReportVersionsQuery(reportId: string) {
  return useQuery({
    queryKey: queryKeys.reportVersions(reportId),
    queryFn: () => api.listReportVersions(reportId),
    enabled: Boolean(reportId),
  });
}

export function useCreateWorkspaceReportMutation(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (report: ReportChanges) =>
      api.createWorkspaceReport(workspaceId, report),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.workspaceReports(workspaceId),
      }),
  });
}

export function useUpdateWorkspaceReportMutation(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      reportId,
      report,
    }: {
      reportId: string;
      report: ReportChanges;
    }) => api.updateWorkspaceReport(workspaceId, reportId, report),
    onSuccess: (report) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workspaceReports(workspaceId),
      });
      queryClient.setQueryData(
        queryKeys.workspaceReport(workspaceId, report.id),
        report,
      );
    },
  });
}

export function useCreateReportVersionMutation(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createReportVersion,
    onSuccess: (_, reportId) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.workspaceReport(workspaceId, reportId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.reportVersions(reportId),
        }),
      ]),
  });
}

export function useDeleteWorkspaceReportMutation(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reportId: string) =>
      api.deleteWorkspaceReport(workspaceId, reportId),
    onSuccess: (_, reportId) => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.workspaceReports(workspaceId),
      });
      queryClient.removeQueries({
        queryKey: queryKeys.workspaceReport(workspaceId, reportId),
      });
    },
  });
}
