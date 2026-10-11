import type { SystemOverviewCard } from "./systemOverviewTypes";

export function filterSystemOverviewCards(
  cards: SystemOverviewCard[],
  query: string,
) {
  const normalizedQuery = query.trim().toLocaleLowerCase();

  if (!normalizedQuery) return cards;

  return cards.filter(({ id, name }) =>
    [id, name].some((value) =>
      value.toLocaleLowerCase().includes(normalizedQuery),
    ),
  );
}
