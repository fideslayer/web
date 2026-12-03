import type { Run } from "./api";
import type { TranslationKey } from "./i18n";

export const runStatusKeys: Record<Run["status"], TranslationKey> = {
  ready: "ui.runStatus.ready",
  initializing: "ui.runStatus.initializing",
  running: "ui.runStatus.running",
  done: "ui.runStatus.done",
  blocked: "ui.runStatus.blocked",
  stopped: "ui.runStatus.stopped",
  failed: "ui.runStatus.failed",
};
