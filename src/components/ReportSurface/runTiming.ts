import type { Run } from "../../api";
import type { Locale, TranslationKey } from "../../i18n";

export interface RunTiming {
  duration: string;
  finished: string;
  reviewed: string;
  started: string;
}

type Translate = (
  key: TranslationKey,
  variables?: Record<string, string>,
) => string;

export function deriveRunTiming(
  run: Run,
  translate: Translate,
  locale: Locale,
): RunTiming {
  return {
    duration: formatDuration(run.created_at, run.finished_at, translate),
    finished: formatDateTime(run.finished_at, translate, locale),
    reviewed: formatDateTime(run.reviewed_at, translate, locale),
    started: formatDateTime(run.created_at, translate, locale),
  };
}

function formatDateTime(
  value: string | null,
  translate: Translate,
  locale: Locale,
) {
  if (!value) return translate("ui.report.pending");
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
  }).format(date);
}

function formatDuration(
  startedAt: string,
  finishedAt: string | null,
  translate: Translate,
) {
  const started = Date.parse(startedAt);
  const finished = finishedAt ? Date.parse(finishedAt) : Date.now();
  if (!isFinite(started) || !isFinite(finished) || finished < started)
    return translate("ui.report.pending");

  const totalSeconds = Math.max(0, Math.round((finished - started) / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0)
    return translate("ui.report.durationSeconds", {
      seconds: String(seconds),
    });
  if (minutes < 60)
    return translate("ui.report.durationMinutes", {
      minutes: String(minutes),
      seconds: pad2(seconds),
    });
  const hours = Math.floor(minutes / 60);
  return translate("ui.report.durationHours", {
    hours: String(hours),
    minutes: pad2(minutes % 60),
  });
}

function pad2(value: number) {
  return value < 10 ? `0${String(value)}` : String(value);
}
