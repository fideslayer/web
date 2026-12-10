import type { ReactNode } from "react";
import "@fontsource-variable/inter";
import "./swiss-auth-layout.css";

export function SwissAuthLayout({
  children,
  labelledBy,
  masthead,
  sectionHeader,
}: {
  children: ReactNode;
  labelledBy: string;
  masthead: ReactNode;
  sectionHeader: ReactNode;
}) {
  return (
    <main className="swiss-auth-layout" aria-labelledby={labelledBy}>
      {masthead}
      {sectionHeader}
      <div className="swiss-auth-layout-body">{children}</div>
    </main>
  );
}
