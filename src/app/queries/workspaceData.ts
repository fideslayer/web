import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { api } from "../../api";
import { ApiError } from "../../api-client/apiClient";
import { workspaceApi } from "../../api-modules/apiWorkspace";
import { registryClient } from "../../generated/registry-client";
import { isRecord } from "../../guards/type-guards";

const queryKeys = {
  systems: (workspaceId: string) => ["systems", workspaceId] as const,
  validations: ["validations"] as const,
};

export function useSystemsQuery() {
  const { selectedWorkspaceId } = useWorkspaceContext();
  const workspaceId = selectedWorkspaceId ?? "";
  return useQuery({
    queryKey: queryKeys.systems(workspaceId),
    queryFn: () => workspaceApi.listSystems(workspaceId),
    enabled: Boolean(workspaceId),
  });
}

export function useSystemQuery(systemId: string) {
  return useQuery({
    queryKey: ["system", systemId],
    queryFn: () => api.getSystem(systemId),
    enabled: Boolean(systemId),
  });
}

export function useRenameSystemMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ systemId, name }: { systemId: string; name: string }) =>
      api.updateSystem(systemId, name),
    onSuccess: (system) => {
      queryClient.setQueryData(["system", system.id], system);
      return queryClient.invalidateQueries({ queryKey: ["systems"] });
    },
  });
}

export function useSetPrGateEnforcementMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      systemId,
      name,
      enforcement,
    }: {
      systemId: string;
      name: string;
      enforcement: boolean;
    }) => api.setPrGateEnforcement(systemId, name, enforcement),
    onSuccess: (system) => {
      queryClient.setQueryData(["system", system.id], system);
      return queryClient.invalidateQueries({ queryKey: ["systems"] });
    },
  });
}

export function useDeleteSystemMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (systemId: string) => {
      const { error, response } = await registryClient.DELETE(
        "/api/v1/systems/{system_id}",
        { params: { path: { system_id: systemId } } },
      );
      if (!response.ok)
        throw new ApiError(
          `Registry returned HTTP ${String(response.status)} while deleting the System.`,
          response.status,
          JSON.stringify(error ?? null),
        );
    },
    onSuccess: (_, systemId) => {
      queryClient.removeQueries({ queryKey: ["system", systemId] });
      return queryClient.invalidateQueries({ queryKey: ["systems"] });
    },
  });
}

export interface SystemCreateInput {
  name: string;
  workspaceId: string;
}

export interface SystemCreateResult {
  alreadyExisted: boolean;
  systemId: string;
}

export function useCreateSystemMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, workspaceId }: SystemCreateInput) => {
      const canonicalDisplayName = name.trim().toLowerCase();
      const existingSystem = (await workspaceApi.listSystems(workspaceId)).find(
        (system) => system.name.trim().toLowerCase() === canonicalDisplayName,
      );
      if (existingSystem?.id) {
        return { alreadyExisted: true, systemId: existingSystem.id };
      }
      const { data, error, response } = await registryClient.POST(
        "/api/v1/systems",
        { body: { name, workspace_id: workspaceId } },
      );
      if (!response.ok) {
        throw new ApiError(
          `Registry returned HTTP ${String(response.status)} while creating the System.`,
          response.status,
          JSON.stringify(error ?? null),
        );
      }
      const responseData: unknown = data;
      if (
        !isRecord(responseData) ||
        typeof responseData.id !== "string" ||
        typeof responseData.name !== "string"
      ) {
        throw new Error("Registry returned an invalid persisted System.");
      }
      return { alreadyExisted: false, systemId: responseData.id };
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["systems"] }),
  });
}

export function useValidationsQuery() {
  return useQuery({
    queryKey: queryKeys.validations,
    queryFn: api.listValidations,
  });
}
