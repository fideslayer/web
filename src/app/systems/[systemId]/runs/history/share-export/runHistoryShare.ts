export type RunHistoryUrlCopyResult = "copied" | "unavailable";

export async function copyRunHistoryUrl(
  url: string,
): Promise<RunHistoryUrlCopyResult> {
  if ("clipboard" in navigator) {
    try {
      await navigator.clipboard.writeText(url);
      return "copied";
    } catch {
      // Fall back to the legacy copy mechanism below.
    }
  }

  return copyRunHistoryUrlWithFallback(url);
}

function copyRunHistoryUrlWithFallback(url: string): RunHistoryUrlCopyResult {
  if (typeof document.execCommand !== "function") {
    return "unavailable";
  }

  const textarea = document.createElement("textarea");
  textarea.value = url;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();

  const copied = tryLegacyCopy();
  textarea.remove();
  return copied ? "copied" : "unavailable";
}

function tryLegacyCopy(): boolean {
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  }
}
