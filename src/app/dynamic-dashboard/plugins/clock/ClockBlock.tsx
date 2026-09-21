import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "../../../../i18n";

export function ClockBlock({ timeZone }: { timeZone?: string }) {
  const { locale, t } = useTranslation();
  const [now, setNow] = useState(() => new Date());
  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        timeZone,
      }),
    [locale, timeZone],
  );
  useEffect(() => {
    const timer = globalThis.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => {
      globalThis.clearInterval(timer);
    };
  }, []);
  return (
    <div className="dashboard-clock" aria-live="off">
      <time dateTime={now.toISOString()}>{formatter.format(now)}</time>
      <span>{timeZone ?? t("app.dashboard.localTime")}</span>
    </div>
  );
}
