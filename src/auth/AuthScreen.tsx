import type { ReactNode } from "react";

export function AuthScreen({ children, detail, title }: { children?: ReactNode; detail: string; title: string }) {
  return (
    <main className="auth-screen" aria-labelledby="auth-screen-title">
      <section className="auth-card">
        <p className="eyebrow">Secure access</p>
        <h1 id="auth-screen-title">{title}</h1>
        <p className="muted">{detail}</p>
        {children ? <div className="auth-actions">{children}</div> : null}
      </section>
    </main>
  );
}
