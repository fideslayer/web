import Link from "next/link";
import { useMissText } from "../MissReportForm/miss-form.translation";
import "./report-miss-link.css";

/** Opens the "Report a miss found late" form; shown under a verdict. */
export function ReportMissLink({ href }: { href: string }) {
  const t = useMissText();
  return (
    <Link className="report-miss-link" href={href}>
      {t("ui.miss.formTitle")}
    </Link>
  );
}
