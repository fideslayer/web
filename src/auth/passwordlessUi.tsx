import type { ReactNode } from "react";

export function AuthScreen({ children, detail, title }: { children?: ReactNode; detail: string; title: string }) {
  return (
    <main className="auth-screen" aria-labelledby="auth-screen-title">
      <section className="auth-card">
        <div className="auth-brand" aria-hidden="true">F</div>
        <p className="eyebrow">FidesLayer · Secure access</p>
        <h1 id="auth-screen-title">{title}</h1>
        <p className="muted">{detail}</p>
        {children ? <div className="auth-actions">{children}</div> : null}
      </section>
    </main>
  );
}

export function logAuth0Error(label: string, error: { code?: string; description?: string; name?: string; requestId?: string; statusCode?: number }) {
  console.error(`[auth0-passwordless] ${label}`, {
    code: error.code,
    description: error.description,
    name: error.name,
    requestId: (error as { requestId?: string }).requestId,
    statusCode: error.statusCode,
  });
}
