// Server-rendered first paint: the same top navbar and brand as AppShell, plus a neutral skeleton.
// Keep it hook-free and free of user data. Text needs i18n, which only exists after the client mounts.
export function AppFrameShell() {
  return (
    <div className="layout layout--full-width">
      <nav className="top-navbar">
        <span className="brand-lockup">
          <img
            src="/fideslayer-placeholder.svg"
            alt=""
            className="brand-icon"
            aria-hidden="true"
          />
          {/* Product name is a non-translatable brand identifier. */}
          {/* eslint-disable-next-line i18next/no-literal-string */}
          <span className="brand-name">FidesLayer</span>
        </span>
      </nav>
      <main className="app-frame-skeleton" aria-busy="true">
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </main>
    </div>
  );
}
