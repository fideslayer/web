import { describe, expect, test } from "vitest";
import { filterSystemOverviewCards } from "./filterSystemOverviewCards";

const cards = [
  {
    id: "checkout-service",
    name: "Checkout",
    environmentCount: 1,
    flowCount: 2,
    reportCount: 1,
    runCount: 3,
  },
  {
    id: "customer-portal",
    name: "Customer portal",
    environmentCount: 1,
    flowCount: 1,
    reportCount: 0,
    runCount: 0,
  },
];

describe("filterSystemOverviewCards", () => {
  test("matches system names and IDs without regard to case or surrounding whitespace", () => {
    expect(filterSystemOverviewCards(cards, "  CHECKOUT ")).toEqual([cards[0]]);
    expect(filterSystemOverviewCards(cards, "PORTAL")).toEqual([cards[1]]);
  });

  test("returns all cards for an empty search and no cards for an unmatched search", () => {
    expect(filterSystemOverviewCards(cards, "  ")).toEqual(cards);
    expect(filterSystemOverviewCards(cards, "missing")).toEqual([]);
  });
});
