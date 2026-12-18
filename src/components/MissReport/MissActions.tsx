import { useState } from "react";
import {
  isUnenforced,
  MISS_ACTION_KINDS,
  type MissAction,
  type MissActionKind,
} from "../../coverage/miss-types";
import { MISS_ACTION_KEYS, useMissReportText } from "./miss-report.translation";

export type MissActionsProps = {
  actions: MissAction[];
  onApply: (actionId: string) => void;
  onWrite: (input: { kind: MissActionKind; detail: string }) => void;
};

/** Improvement actions: apply one that was offered, or write your own. */
export function MissActions({ actions, onApply, onWrite }: MissActionsProps) {
  const t = useMissReportText();
  const [kind, setKind] = useState<MissActionKind>("add_flow");
  const [detail, setDetail] = useState("");
  return (
    <section aria-labelledby="miss-actions-title" className="miss-box">
      <h2 className="miss-kicker" id="miss-actions-title">
        {t("ui.missReport.improve")}
      </h2>
      <ul className="miss-actions">
        {actions.map((action) => (
          <li key={action.id}>
            <b>{action.title}</b>
            <small>{action.detail}</small>
            {isUnenforced(action.kind) && (
              <small>{t("ui.missReport.notEnforcedNote")}</small>
            )}
            {action.state === "applied" ? (
              <span className="miss-status">
                {t(
                  isUnenforced(action.kind)
                    ? "ui.missReport.recorded"
                    : "ui.missReport.applied",
                )}
              </span>
            ) : (
              <button
                className="miss-secondary"
                onClick={() => onApply(action.id)}
                type="button"
              >
                {t(
                  isUnenforced(action.kind)
                    ? "ui.missReport.record"
                    : "ui.missReport.apply",
                )}
              </button>
            )}
          </li>
        ))}
      </ul>
      <form
        className="miss-write"
        onSubmit={(event) => {
          event.preventDefault();
          if (!detail.trim()) return;
          onWrite({ kind, detail: detail.trim() });
          setDetail("");
        }}
      >
        <label>
          <span className="miss-kicker">{t("ui.missReport.writeOwn")}</span>
          <select
            onChange={(event) => {
              const next = MISS_ACTION_KINDS.find(
                (candidate) => candidate === event.target.value,
              );
              if (next) setKind(next);
            }}
            value={kind}
          >
            {MISS_ACTION_KINDS.map((value) => (
              <option key={value} value={value}>
                {t(MISS_ACTION_KEYS[value])}
              </option>
            ))}
          </select>
        </label>
        <textarea
          aria-label={t("ui.missReport.writeOwn")}
          onChange={(event) => setDetail(event.target.value)}
          placeholder={t("ui.missReport.writeHint")}
          rows={2}
          value={detail}
        />
        <button className="miss-primary" type="submit">
          {t("ui.missReport.addAction")}
        </button>
      </form>
    </section>
  );
}
