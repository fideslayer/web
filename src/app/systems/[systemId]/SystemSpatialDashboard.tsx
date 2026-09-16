"use client";

import { useEffect, useState, type ReactNode } from "react";
import { SpatialPluginGrid, type PluginDefinition } from "spatial-plugin-grid";
import "spatial-plugin-grid/styles.css";
import { useTranslation } from "../../../i18n";
import "./system-spatial-dashboard.css";

type DashboardSlots = {
  environment: ReactNode;
  access: ReactNode;
  flow: ReactNode;
  report: ReactNode;
  run: ReactNode;
  history: ReactNode;
  nextStep: ReactNode;
};

function plugin(
  id: string,
  title: string,
  home: PluginDefinition["home"],
  card: ReactNode,
): PluginDefinition {
  return {
    id,
    title,
    home,
    allowedSizes: ["1x1", "2x1", "1x2", "2x2"],
    render: (): ReactNode => card,
  };
}

export function SystemSpatialDashboard(slots: DashboardSlots) {
  const { t, locale } = useTranslation();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const media = globalThis.matchMedia("(min-width: 80rem)");
    const update = () => {
      setWide(media.matches);
    };
    update();
    media.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
    };
  }, []);
  const plugins = [
    plugin("environment", t("ui.system.environments"), "11", slots.environment),
    plugin("access", t("ui.system.accessTitle"), "12", slots.access),
    plugin("flow", t("ui.systemsOverview.flows"), "13", slots.flow),
    plugin("report", t("ui.system.reportsTitle"), "14", slots.report),
    plugin("run", t("ui.system.runsTitle"), "21", slots.run),
    plugin("history", t("ui.system.runHistory"), "24", slots.history),
  ];

  // 0.1.0's published preset is fixed-size. Narrow screens mount each card
  // once in document flow; crossing the breakpoint discards overlay state.
  if (!wide) {
    return (
      <div className="system-spatial-stack">
        {slots.nextStep}
        {slots.environment}
        {slots.access}
        {slots.flow}
        {slots.report}
        {slots.run}
        {slots.history}
      </div>
    );
  }
  return (
    <SpatialPluginGrid
      className="system-spatial-dashboard"
      dir={locale === "he" ? "rtl" : "ltr"}
      preset={{
        name: t("ui.system.pageEyebrow"),
        navbarHeight: 0,
        gap: 12,
        padding: 0,
      }}
      plugins={plugins}
      mainStage={{
        title: t("ui.system.nextStepTitle"),
        transcript: (): ReactNode => slots.nextStep,
        composer: null,
      }}
    />
  );
}
