import { EnvironmentSettings } from "../../components/SettingsPage/EnvironmentSettings";
import "../../components/SettingsPage/settings-page.css";

export function EnvironmentsPage() {
  return (
    <section className="settings-page" aria-labelledby="environments-title">
      <div className="page-header">
        <p className="eyebrow">Systems</p>
        <h2 id="environments-title">System management</h2>
        <p className="muted">
          Manage the product systems you own, such as websites, and the environments that provide run URL/context.
          Runtime is fixed: every run uses Kubernetes.
        </p>
      </div>
      <EnvironmentSettings />
    </section>
  );
}
