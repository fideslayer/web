import type { ThemeMode } from "../../theme";
import "./theme-toggle.css";

export function ThemeToggle({ theme, onThemeChange }: {
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}) {
  return (
    <section className="theme-switcher" aria-label="Theme mode">
      <span className="theme-switcher-label">Theme</span>
      <div className="theme-options" role="group" aria-label="Choose color theme">
        <button
          className={theme === "light" ? "active" : ""}
          type="button"
          aria-pressed={theme === "light"}
          onClick={() => {
            onThemeChange("light");
          }}
        >
          Light
        </button>
        <button
          className={theme === "dark" ? "active" : ""}
          type="button"
          aria-pressed={theme === "dark"}
          onClick={() => {
            onThemeChange("dark");
          }}
        >
          Dark
        </button>
      </div>
    </section>
  );
}
