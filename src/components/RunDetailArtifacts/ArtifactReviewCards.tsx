import type { ReviewArtifactCard } from "./artifactReviewCards";

export function ArtifactCards({ cards }: { cards: ReviewArtifactCard[] }) {
  if (cards.length === 0) return null;

  return (
    <ul className="artifact-review-grid">
      {cards.map((card) => (
        <li className={card.status} key={card.key}>
          <div>
            <strong>{card.label}</strong>
            <span>
              {card.requirement} · {card.status}
            </span>
            {card.reason ? <small>{card.reason}</small> : null}
          </div>
          {card.actions.length > 0 ? (
            <ArtifactActions actions={card.actions} />
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function ArtifactActions({
  actions,
}: {
  actions: ReviewArtifactCard["actions"];
}) {
  return (
    <div className="artifact-actions">
      {actions.map((action) => (
        <a
          href={action.href}
          key={action.label}
          target="_blank"
          rel="noreferrer"
        >
          {action.label}
        </a>
      ))}
    </div>
  );
}
