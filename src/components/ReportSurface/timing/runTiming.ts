import type { Run } from "../../../api";

export interface RunTiming {
  duration: string;
  finished: string;
  reviewed: string;
  started: string;
}

export function deriveRunTiming(
  run: Pick<Run, "created_at" | "finished_at" | "reviewed_at">,
): RunTiming {
  return {
    duration: formatDuration(run.created_at, run.finished_at),
    finished: formatDateTime(run.finished_at),
    reviewed: formatDateTime(run.reviewed_at),
    started: formatDateTime(run.created_at),
  };
}

function formatDateTime(value: string | null) {
  if (!value) return "Pending";
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
  }).format(date);
}

function formatDuration(startedAt: string, finishedAt: string | null) {
  const started = Date.parse(startedAt);
  const finished = finishedAt ? Date.parse(finishedAt) : Date.now();
  if (!isFinite(started) || !isFinite(finished) || finished < started)
    return "Pending";

  return formatDurationMs(finished - started);
}

/** Formats milliseconds as 12s, 1m 12s or 1h 05m. */
export function formatDurationMs(ms: number) {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${String(seconds)}s`;
  if (minutes < 60) return `${String(minutes)}m ${pad2(seconds)}s`;
  const hours = Math.floor(minutes / 60);
  return `${String(hours)}h ${pad2(minutes % 60)}m`;
}

function pad2(value: number) {
  return value < 10 ? `0${String(value)}` : String(value);
}
