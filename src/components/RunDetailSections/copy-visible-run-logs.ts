export type VisibleRunLogsCopyResult = "copied" | "unavailable";

export async function copyVisibleRunLogs(
  logs: string[],
): Promise<VisibleRunLogsCopyResult> {
  const text = logs.join("\n");

  if ("clipboard" in navigator) {
    try {
      await navigator.clipboard.writeText(text);
      return "copied";
    } catch {
      // Fall back to the legacy copy mechanism below.
    }
  }

  return copyWithLegacyClipboard(text);
}

function copyWithLegacyClipboard(text: string): VisibleRunLogsCopyResult {
  if (typeof document.execCommand !== "function") {
    return "unavailable";
  }

  const previousFocus = document.activeElement;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();

  try {
    return document.execCommand("copy") ? "copied" : "unavailable";
  } catch {
    return "unavailable";
  } finally {
    textarea.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  }
}
