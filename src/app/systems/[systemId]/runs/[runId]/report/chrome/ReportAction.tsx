import Link from "next/link";
import type { ReactNode } from "react";
import "./run-report-actions.css";

export type ReportActionProps = {
  children: ReactNode;
  /** Colours the action with the verdict; ink when omitted. */
  tone?: "go" | "no-go" | "neutral" | "running";
} & (
  | { href: string; external?: boolean; onClick?: never }
  | { href?: never; external?: never; onClick: () => void }
);

/**
 * One footer action of the run report: a link, or a button when it has no address.
 * @param props the label, the verdict tone and the address or the click handler
 * @returns the action
 */
export function ReportAction({
  children,
  tone,
  href,
  external,
  onClick,
}: ReportActionProps) {
  const className = tone
    ? `run-report-action run-report-action-${tone}`
    : "run-report-action";
  if (href === undefined) {
    return (
      <button className={className} onClick={onClick} type="button">
        {children}
      </button>
    );
  }
  const Anchor = external ? "a" : Link;
  return (
    <Anchor className={className} href={href}>
      {children}
    </Anchor>
  );
}
