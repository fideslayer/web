export type CoverageRunStarter = (flowId: string) => Promise<void>;

export type CoverageRunStartResult = { ok: true } | { ok: false };

export async function startCoverageRun(
  startRun: CoverageRunStarter,
  flowId: string,
): Promise<CoverageRunStartResult> {
  try {
    await startRun(flowId);
    return { ok: true };
  } catch {
    return { ok: false };
  }
}
