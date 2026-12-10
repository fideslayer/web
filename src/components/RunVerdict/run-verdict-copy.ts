import { useTranslation } from "../../i18n";
import { COPY_RUN, type RunCopy } from "./run-verdict-copy.run";
import { COPY_LIVE, type LiveCopy } from "./run-verdict-copy.live";
import { COPY_VERDICT, type VerdictCopy } from "./run-verdict-copy.verdict";

export type RunVerdictCopy = VerdictCopy & RunCopy & LiveCopy;

/** Copy for the signed-in user's locale. */
export function useRunVerdictCopy(): RunVerdictCopy {
  const { locale } = useTranslation();
  return {
    ...COPY_VERDICT[locale],
    ...COPY_RUN[locale],
    ...COPY_LIVE[locale],
  };
}

/** Fills {name} placeholders in a copy template. Unknown names stay as written. */
export function fill(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    String(values[name] ?? match),
  );
}
