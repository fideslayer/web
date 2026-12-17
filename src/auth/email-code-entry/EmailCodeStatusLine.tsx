import {
  fill,
  type EmailCodeCopy,
  useEmailCodeCopy,
} from "../email-code.translation";
import "../email-code/email-code-status.css";
export type EmailCodeStatus =
  "idle" | "sent" | "verifying" | "wrong" | "expired" | "tooMany" | "error";

// Icon plus text, never color alone. The status region is announced politely.
export function EmailCodeStatusLine({
  status,
  email,
}: {
  status: EmailCodeStatus;
  email: string;
}) {
  const copy = useEmailCodeCopy();
  if (status === "idle") return null;
  return (
    <p
      aria-live="polite"
      className={`email-code-status email-code-status-${statusTone(status)}`}
      role="status"
    >
      <StatusIcon status={status} />
      <span>{statusText(status, email, copy)}</span>
    </p>
  );
}

function statusTone(status: EmailCodeStatus) {
  if (status === "sent") return "success";
  if (status === "expired") return "warning";
  if (status === "verifying") return "pending";
  return "error";
}

function statusText(
  status: EmailCodeStatus,
  email: string,
  copy: EmailCodeCopy,
) {
  switch (status) {
    case "sent":
      return fill(copy.sentAgain, { email });
    case "wrong":
      return copy.wrong;
    case "expired":
      return copy.expired;
    case "tooMany":
      return copy.tooMany;
    case "verifying":
      return copy.checking;
    default:
      return copy.genericError;
  }
}

function StatusIcon({ status }: { status: EmailCodeStatus }) {
  const common = {
    "aria-hidden": true,
    className: "email-code-status-icon",
    fill: "none",
    focusable: false,
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeWidth: 2,
    viewBox: "0 0 24 24",
  };
  if (status === "sent") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="10" />
        <path d="M7 12.5l3.2 3.2L17 9" />
      </svg>
    );
  }
  if (status === "expired") {
    return <MaskIcon icon="triangle-exclamation" />;
  }
  if (status === "verifying") {
    return (
      <svg {...common} className="email-code-status-icon email-code-spin">
        <path d="M12 2a10 10 0 1 0 10 10" />
      </svg>
    );
  }
  return <MaskIcon icon="circle-xmark" />;
}

// Solid Font Awesome icons from public/, as masks so they take the tone color.
function MaskIcon({ icon }: { icon: "circle-xmark" | "triangle-exclamation" }) {
  return (
    <span
      aria-hidden="true"
      className={`email-code-status-icon email-code-status-mask email-code-status-${icon}`}
    />
  );
}
