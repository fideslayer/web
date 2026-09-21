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
  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        dateStyle: "long",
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
      <time
        aria-label={t("app.dashboard.clockDateTime", {
          date: dateFormatter.format(now),
          time: formatter.format(now),
          timeZone: timeZone ?? t("app.dashboard.localTime"),
        })}
        dateTime={now.toISOString()}
      >
        {formatter.format(now)}
      </time>
      <span className="dashboard-clock-date">{dateFormatter.format(now)}</span>
      <span>{timeZone ?? t("app.dashboard.localTime")}</span>
    </div>
  );
}
