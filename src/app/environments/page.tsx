import { EnvironmentSettings } from "../../components/SettingsPage/EnvironmentSettings";
import { SystemRunModelMap } from "../../components/SystemRunModel/SystemRunModelMap";
import "../../components/SettingsPage/settings-page.css";

export function EnvironmentsPage() {
  return (
    <section className="settings-page" aria-labelledby="environments-title">
      <div className="page-header">
        <p className="eyebrow">Systems</p>
        <h2 id="environments-title">System management</h2>
        <p className="muted">
          Manage product systems as the parent scope. Flows and Environments sit side by side under the System;
          Runs connect one Flow to one Environment. Runtime is fixed: every run uses Kubernetes.
        </p>
      </div>
      <SystemRunModelMap />
      <EnvironmentSettings />
    </section>
  );
}
