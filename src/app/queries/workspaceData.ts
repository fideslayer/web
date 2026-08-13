import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { api } from "../../api";
import { workspaceApi } from "../../apiWorkspace";
import { registryClient } from "../../generated/registry-client";
import { isRecord } from "../../type-guards";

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
      const existingSystem = (await workspaceApi.listSystems(workspaceId)).find(
        (system) =>
          system.id === name.trim().toLowerCase().replaceAll(" ", "-"),
      );
      if (existingSystem?.id) {
        return { alreadyExisted: true, systemId: existingSystem.id };
      }
      const { data, response } = await registryClient.POST("/api/v1/systems", {
        body: { name, workspace_id: workspaceId },
      });
      if (!response.ok) {
        throw new Error(
          `Registry returned HTTP ${String(response.status)} while creating the System.`,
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
