import { useId, useState, type ReactNode } from "react";
import "./disclosure.css";

// "Disclosure" (Figma 242:540): a label trigger with a chevron; collapsed by default.
export function Disclosure({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  const bodyId = useId();
  const [open, setOpen] = useState(false);

  return (
    <div className="disclosure">
      <button
        aria-controls={bodyId}
        aria-expanded={open}
        className="disclosure-trigger"
        onClick={() => {
          setOpen((wasOpen) => !wasOpen);
        }}
        type="button"
      >
        <span aria-hidden="true" className="disclosure-chevron" />
        {title}
      </button>
      {open ? (
        <div className="disclosure-body" id={bodyId}>
          {children}
        </div>
      ) : null}
    </div>
  );
}
