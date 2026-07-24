import createClient from "openapi-fetch";
import type { paths } from "./generated/runtime-agent-manager";
import type { ManagerStartRequest, ManagerStartResponse, ManagerStatusResponse, ManagerStopRequest, ManagerStopResponse } from "./apiTypes";

const MANAGER_BASE_URL =
  (typeof window !== "undefined" && (window as Window & { __MANAGER_BASE_URL__?: string }).__MANAGER_BASE_URL__) ||
  "/runtime-agent-manager";

const managerClient = createClient<paths>({ baseUrl: MANAGER_BASE_URL });

function managerErrorText(error: unknown) {
  if (!error || typeof error !== "object") return String(error);
  const record = error as Record<string, unknown>;
  if (typeof record.error === "string" && record.error.trim()) return record.error;
  if (typeof record.message === "string" && record.message.trim()) return record.message;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

export async function managerStatus(): Promise<ManagerStatusResponse> {
  const { data, error } = await managerClient.GET("/status");
  if (error) throw new Error(managerErrorText(error));
  if (!data) throw new Error("manager status response was empty");
  return data;
}

export async function managerStart(body: ManagerStartRequest): Promise<ManagerStartResponse> {
  const { data, error } = await managerClient.POST("/start", { body });
  if (error) throw new Error(managerErrorText(error));
  if (!data) throw new Error("manager start response was empty");
  return data;
}

export async function managerStop(body: ManagerStopRequest): Promise<ManagerStopResponse> {
  const { data, error } = await managerClient.POST("/stop", { body });
  if (error) throw new Error(managerErrorText(error));
  if (!data) throw new Error("manager stop response was empty");
  return data;
}
