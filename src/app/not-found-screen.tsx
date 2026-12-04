import { useTranslation } from "../i18n";

export function NotFoundScreen() {
  const { t } = useTranslation();

  return (
    <main className="not-found-screen" aria-labelledby="not-found-title">
      <section className="not-found-card">
        <p className="not-found-eyebrow">{t("app.notFound.eyebrow")}</p>
        <h1 id="not-found-title">{t("app.notFound.title")}</h1>
        <p className="not-found-copy">{t("app.notFound.description")}</p>
        <div className="not-found-actions">
          <a className="not-found-home-link" href="/">
            {t("app.notFound.backHome")}
          </a>
        </div>
      </section>
    </main>
  );
}
