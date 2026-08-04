import { Link } from "react-router-dom";
import type { SystemOverviewCard } from "./systemOverviewTypes";
import "./system-overview-dashboard.css";

interface SystemOverviewDashboardProps {
  cards: SystemOverviewCard[];
  environmentsPath: string;
  onCreateSystem: () => void;
  onSelectSystem: (systemId: string) => void;
  systemPath: (systemId: string) => string;
}

export function SystemOverviewDashboard({
  cards,
  environmentsPath,
  onCreateSystem,
  onSelectSystem,
  systemPath,
}: SystemOverviewDashboardProps) {
  const totalEnvironmentCount = cards.reduce((total, card) => total + card.environmentCount, 0);
  const totalFlowCount = cards.reduce((total, card) => total + card.flowCount, 0);
  const setupNeededCount = cards.filter((card) => card.environmentCount === 0 || card.flowCount === 0).length;

  return (
    <section className="workspace-home systems-overview" aria-labelledby="workspace-home-title">
      <div className="systems-overview-hero">
        <div>
          <p className="eyebrow">Systems overview</p>
          <h2 id="workspace-home-title">Manage every FidesLayer System from one dashboard</h2>
          <p className="muted">
            Create a System, open its scoped Flows and Runs, or manage the environments that decide whether that System
            is active in validations.
          </p>
        </div>
        <div className="systems-overview-actions" aria-label="System dashboard actions">
          <button type="button" onClick={onCreateSystem}>Create system</button>
          <Link className="settings-link" to={environmentsPath}>Manage or disable systems</Link>
        </div>
      </div>
      <div className="systems-overview-stats" aria-label="Systems summary">
        <article><span className="summary-label">Systems</span><strong>{cards.length}</strong><span className="muted">Product/site boundaries</span></article>
        <article><span className="summary-label">Environments</span><strong>{totalEnvironmentCount}</strong><span className="muted">Runnable targets</span></article>
        <article><span className="summary-label">Flows</span><strong>{totalFlowCount}</strong><span className="muted">Checks scoped to Systems</span></article>
        <article><span className="summary-label">Needs setup</span><strong>{setupNeededCount}</strong><span className="muted">Missing Flows or Environments</span></article>
      </div>
      {cards.length > 0 ? (
        <div className="system-card-grid" aria-label="Systems list">
          {cards.map((card) => {
            const needsSetup = card.environmentCount === 0 || card.flowCount === 0;
            return (
              <article className="system-card-link system-overview-card" key={card.id}>
                <div className="system-overview-card-heading">
                  <span className="eyebrow">System</span>
                  <span className={`status ${needsSetup ? "stopped" : "done"}`}>{needsSetup ? "Setup needed" : "Active"}</span>
                </div>
                <strong>{card.name}</strong>
                <dl className="system-overview-metrics">
                  <div><dt>Environments</dt><dd>{card.environmentCount}</dd></div>
                  <div><dt>Flows</dt><dd>{card.flowCount}</dd></div>
                </dl>
                <div className="system-overview-card-actions">
                  <Link
                    className="new-flow-link"
                    to={systemPath(card.id)}
                    onClick={() => onSelectSystem(card.id)}
                  >
                    Open dashboard
                  </Link>
                  <Link className="settings-link" to={environmentsPath}>Manage / disable</Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state-card systems-empty-state">
          <h3>No Systems yet</h3>
          <p className="muted">Create your first System to define the product/site boundary FidesLayer should validate.</p>
          <button type="button" onClick={onCreateSystem}>Create system</button>
        </div>
      )}
    </section>
  );
}
