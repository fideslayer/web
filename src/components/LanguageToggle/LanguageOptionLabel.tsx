import "./language-toggle.css";
import type { LanguageOption } from "./use-language-options";

// The endonym is the main label. The UI-locale name is a dimmed secondary line.
export function LanguageOptionLabel({ option }: { option: LanguageOption }) {
  return (
    <span className="language-option-label">
      <span lang={option.code} dir={option.dir}>
        {option.nativeName}
      </span>
      {option.localizedName ? (
        <span className="language-option-secondary">
          {option.localizedName}
        </span>
      ) : null}
    </span>
  );
}
