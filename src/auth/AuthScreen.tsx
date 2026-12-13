import type { ReactNode } from "react";
import { useTranslation } from "../i18n";

// Hook-free markup, so the server HTML can render it without an I18nProvider.
export function AuthScreenFrame({
  children,
  className,
  detail,
  eyebrow,
  title,
}: {
  children?: ReactNode;
  className?: string;
  detail: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <main
      className={className ? `auth-screen ${className}` : "auth-screen"}
      aria-labelledby="auth-screen-title"
    >
      <section className="auth-card">
        <p className="eyebrow">{eyebrow}</p>
        <h1 id="auth-screen-title">{title}</h1>
        <p className="muted">{detail}</p>
        {children ? <div className="auth-actions">{children}</div> : null}
      </section>
    </main>
  );
}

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
    <AuthScreenFrame
      detail={detail}
      eyebrow={t("wf.auth.secureAccess")}
      title={title}
    >
      {children}
    </AuthScreenFrame>
  );
}
