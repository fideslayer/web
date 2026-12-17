import type { ClipboardEvent, KeyboardEvent } from "react";
import { useRef } from "react";
import { EMAIL_CODE_LENGTH } from "../email-code";
import { fill, useEmailCodeCopy } from "../email-code.translation";
import "../email-code/email-code-cells.css";

// Six single-digit cells. Typing, paste, Backspace and arrows all work on the code string.
export function EmailCodeCells({
  code,
  disabled,
  error,
  onCodeChange,
}: {
  code: string;
  disabled: boolean;
  error: boolean;
  onCodeChange: (code: string) => void;
}) {
  const copy = useEmailCodeCopy();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const focusCell = (index: number) => {
    const clamped = Math.min(Math.max(index, 0), EMAIL_CODE_LENGTH - 1);
    inputs.current[clamped]?.focus();
  };

  const handleDigit = (index: number, value: string) => {
    const digit = value.replaceAll(/\D/g, "").slice(-1);
    if (digit === "") {
      onCodeChange(code.slice(0, index));
      return;
    }
    onCodeChange((code.slice(0, index) + digit).slice(0, EMAIL_CODE_LENGTH));
    focusCell(index + 1);
  };

  const handleKeyDown = (index: number, event: KeyboardEvent) => {
    if (event.key === "Backspace" && code[index] === undefined && index > 0) {
      event.preventDefault();
      onCodeChange(code.slice(0, index - 1));
      focusCell(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusCell(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusCell(index + 1);
    }
  };

  const handlePaste = (event: ClipboardEvent) => {
    const digits = event.clipboardData.getData("text").replaceAll(/\D/g, "");
    if (digits === "") return;
    event.preventDefault();
    const next = digits.slice(0, EMAIL_CODE_LENGTH);
    onCodeChange(next);
    focusCell(next.length);
  };

  return (
    <div
      aria-labelledby="email-code-label"
      className="email-code-cells"
      onPaste={handlePaste}
      role="group"
    >
      {Array.from({ length: EMAIL_CODE_LENGTH }, (_, index) => (
        <input
          aria-label={fill(copy.digitLabel, { index: index + 1 })}
          autoComplete={index === 0 ? "one-time-code" : "off"}
          className={`email-code-cell${error ? " email-code-cell-error" : ""}`}
          disabled={disabled}
          inputMode="numeric"
          key={index}
          onChange={(event) => {
            handleDigit(index, event.target.value);
          }}
          onKeyDown={(event) => {
            handleKeyDown(index, event);
          }}
          ref={(element) => {
            inputs.current[index] = element;
          }}
          type="text"
          value={code[index] ?? ""}
        />
      ))}
    </div>
  );
}
