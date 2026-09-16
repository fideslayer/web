"use client";

import type { ReactNode } from "react";
import { SpatialPluginGrid } from "spatial-plugin-grid";
import "spatial-plugin-grid/styles.css";
import { useTranslation } from "../../i18n";
import "./dynamic-dashboard-grid.css";

export function DynamicDashboardGrid({ children }: { children: ReactNode }) {
  const { t, locale } = useTranslation();
  return (
    <SpatialPluginGrid
      className="dynamic-dashboard-grid"
      dir={locale === "he" ? "rtl" : "ltr"}
      preset={{
        name: t("app.layout.dynamicDashboard"),
        navbarHeight: 0,
        gap: 12,
        padding: 0,
      }}
      plugins={[]}
      // The agent owns its transcript and anchored input. The composer slot is
      // outside the legacy faded log, so it never nests or dims the real chat.
      mainStage={{
        title: t("app.layout.dynamicDashboard"),
        transcript: [],
        composer: children,
      }}
    />
  );
}
