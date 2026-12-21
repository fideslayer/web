import type { ReactNode } from "react";

// Styles live in src/app/onboarding/onboarding.part-1.part-a.css, which the home page imports.
export function HomeCallout({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action: ReactNode;
}) {
  return (
    <div className="onboarding-home-callout">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
