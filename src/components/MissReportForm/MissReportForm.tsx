import { useState, type FormEvent } from "react";
import {
  CHANGE_KINDS,
  parsePrNumber,
  type MissInput,
} from "../../coverage/miss-types";
import {
  MISS_KIND_KEYS,
  useMissText,
  type MissTextKey,
} from "./miss-form.translation";
import "./miss-report-form.css";

export type MissReportFormProps = {
  /** Prefilled when opened from a verdict. */
  initial?: Partial<MissInput>;
  onSubmit: (input: MissInput) => void;
  onCancel: () => void;
};

/** "Report a miss found late": what the checks missed, in the owner's words. */
export function MissReportForm({
  initial,
  onSubmit,
  onCancel,
}: MissReportFormProps) {
  const t = useMissText();
  const [kind, setKind] = useState(initial?.area_kind ?? CHANGE_KINDS[0]);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [pr, setPr] = useState(initial?.pr_number?.toString() ?? "");
  const [error, setError] = useState<MissTextKey | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const prNumber = parsePrNumber(pr);
    const problem: MissTextKey | null = !description.trim()
      ? "ui.miss.errorDescription"
      : prNumber === "invalid"
        ? "ui.miss.errorPr"
        : null;
    setError(problem);
    if (problem || prNumber === "invalid") return;
    onSubmit({
      area_kind: kind,
      description: description.trim(),
      ...(initial?.repository ? { repository: initial.repository } : {}),
      ...(prNumber ? { pr_number: prNumber } : {}),
      ...(initial?.head_sha ? { head_sha: initial.head_sha } : {}),
    });
  }

  return (
    <form
      aria-labelledby="miss-form-title"
      className="miss-form"
      noValidate
      onSubmit={submit}
      role="dialog"
    >
      <h2 className="miss-form-title" id="miss-form-title">
        {t("ui.miss.formTitle")}
      </h2>
      <p className="miss-form-intro">{t("ui.miss.formIntro")}</p>
      <label className="miss-form-field">
        <span>{t("ui.miss.areaKind")}</span>
        <select
          onChange={(event) => {
            const next = CHANGE_KINDS.find(
              (candidate) => candidate === event.target.value,
            );
            if (next) setKind(next);
          }}
          value={kind}
        >
          {CHANGE_KINDS.map((value) => (
            <option key={value} value={value}>
              {t(MISS_KIND_KEYS[value])}
            </option>
          ))}
        </select>
      </label>
      <label className="miss-form-field">
        <span>{t("ui.miss.description")}</span>
        <textarea
          aria-describedby={error ? "miss-form-error" : undefined}
          onChange={(event) => setDescription(event.target.value)}
          placeholder={t("ui.miss.descriptionHint")}
          rows={4}
          value={description}
        />
      </label>
      <label className="miss-form-field">
        <span>{t("ui.miss.prNumber")}</span>
        <input
          inputMode="numeric"
          onChange={(event) => setPr(event.target.value)}
          value={pr}
        />
      </label>
      {error ? (
        <p className="miss-form-error" id="miss-form-error" role="alert">
          {t(error)}
        </p>
      ) : null}
      <div className="miss-form-actions">
        <button className="miss-form-primary" type="submit">
          {t("ui.miss.submit")}
        </button>
        <button
          className="miss-form-secondary"
          onClick={onCancel}
          type="button"
        >
          {t("ui.miss.cancel")}
        </button>
      </div>
    </form>
  );
}
