import { systemSetupAction } from "./systemSetupAction";
import type { SystemOverviewCard } from "./systemOverviewTypes";

export type SystemOverviewStatus =
  "all" | "needs-setup" | "first-run" | "has-runs";

type FilterOptions = {
  query: string;
  status: SystemOverviewStatus;
};

export function filterSystemOverviewCards(
  cards: SystemOverviewCard[],
  { query, status }: FilterOptions,
): SystemOverviewCard[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  return cards.filter((card) => {
    const matchesQuery = [card.name, card.id].some((value) =>
      value.toLocaleLowerCase().includes(normalizedQuery),
    );
    return matchesQuery && matchesSystemStatus(card, status);
  });
}

function matchesSystemStatus(
  card: SystemOverviewCard,
  status: SystemOverviewStatus,
): boolean {
  const setupAction = systemSetupAction(card);

  switch (status) {
    case "all": {
      return true;
    }
    case "needs-setup": {
      return setupAction !== null && setupAction !== "run";
    }
    case "first-run": {
      return setupAction === "run";
    }
    case "has-runs": {
      return card.runCount > 0;
    }
  }
}
