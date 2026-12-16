import { useContext } from "react";
import { ReactReduxContext } from "react-redux";
import { useTranslation } from "../../i18n";
import { APP_PATHS } from "../paths";
import type { RootState } from "../store";

// fideslayer/assets is the single source of truth for brand media.
const markLight = new URL(
  "../../../assets/logos/fideslayer-mark-small.svg",
  import.meta.url,
).href;
const markDark = new URL(
  "../../../assets/logos/fideslayer-mark-small-reversed.svg",
  import.meta.url,
).href;
const honeycombLight = new URL(
  "../../../assets/illustrations/fideslayer-broken-honeycomb.svg",
  import.meta.url,
).href;
const honeycombDark = new URL(
  "../../../assets/illustrations/fideslayer-broken-honeycomb-reversed.svg",
  import.meta.url,
).href;

function Themed({ light, dark }: { light: string; dark: string }) {
  return (
    <>
      <img className="not-found-light" src={light} alt="" aria-hidden="true" />
      <img className="not-found-dark" src={dark} alt="" aria-hidden="true" />
    </>
  );
}

export function NotFoundScreen() {
  const { t } = useTranslation();
  // The 404 may render outside the store (tests); the system is unknown on a fresh load.
  const reduxState: RootState | undefined =
    useContext(ReactReduxContext)?.store.getState();
  const selectedSystemId =
    reduxState?.systemNavigation.selectedSystemId ?? null;

  return (
    <main className="not-found-screen" aria-labelledby="not-found-title">
      <header className="not-found-masthead">
        <span className="not-found-brand">
          <span className="not-found-mark">
            <Themed light={markLight} dark={markDark} />
          </span>
          {/* Product name is a non-translatable brand identifier. */}
          {/* eslint-disable-next-line i18next/no-literal-string */}
          <span className="not-found-brand-name">FidesLayer</span>
        </span>
      </header>
      <hr className="not-found-heavy-rule" />
      <div className="not-found-section">
        <hr className="not-found-rule" />
        <span className="not-found-label">{t("app.notFound.error")}</span>
      </div>
      <div className="not-found-body">
        <div className="not-found-text">
          <p className="not-found-code">404</p>
          <h1 id="not-found-title">{t("app.notFound.title")}</h1>
          <nav className="not-found-links">
            <a href={APP_PATHS.home}>{t("app.notFound.systems")}</a>
            <a
              href={
                selectedSystemId
                  ? APP_PATHS.systemRuns(selectedSystemId)
                  : APP_PATHS.home
              }
            >
              {t("app.notFound.runs")}
            </a>
          </nav>
        </div>
        <div className="not-found-illustration">
          <Themed light={honeycombLight} dark={honeycombDark} />
        </div>
      </div>
    </main>
  );
}
