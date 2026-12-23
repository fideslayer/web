import type { ReactNode } from "react";
import { useTranslation } from "../../i18n";

export function AuthScreen({
  children,
  detail,
  title,
}: {
  children?: ReactNode;
  detail: string;
  title: string;
}) {
  const { t } = useTranslation();
  return (
    <main className="auth-screen" aria-labelledby="auth-screen-title">
      <section className="auth-card">
        <p className="eyebrow">{t("wf.auth.secureAccess")}</p>
        <h1 id="auth-screen-title">{title}</h1>
        <p className="muted">{detail}</p>
        {children ? <div className="auth-actions">{children}</div> : null}
      </section>
    </main>
  );
}
