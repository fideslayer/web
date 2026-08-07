import type { ClipboardEvent, KeyboardEvent } from "react";
import { useRef, useState } from "react";

export function usePasswordlessCodeInput() {
  const [code, setCode] = useState("");
  const codeInputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const updateCodeAt = (index: number, value: string) => {
    const digits = value.replace(/\D/g, "");
    if (!digits) {
      setCode((current) => current.slice(0, index) + current.slice(index + 1));
      return;
    }
    const nextCode = code.split("");
    digits.slice(0, 6 - index).split("").forEach((digit, offset) => {
      nextCode[index + offset] = digit;
    });
    setCode(nextCode.join("").slice(0, 6));
    codeInputRefs.current[Math.min(index + digits.length, 5)]?.focus();
  };

  const handleCodePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pastedCode = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pastedCode) return;
    setCode(pastedCode);
    codeInputRefs.current[Math.min(pastedCode.length, 5)]?.focus();
  };

  const handleCodeKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      event.preventDefault();
      setCode((current) => current.slice(0, index - 1) + current.slice(index));
      codeInputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      codeInputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < 5) {
      event.preventDefault();
      codeInputRefs.current[index + 1]?.focus();
    }
  };

  return { code, setCode, codeInputRefs, updateCodeAt, handleCodePaste, handleCodeKeyDown };
}
