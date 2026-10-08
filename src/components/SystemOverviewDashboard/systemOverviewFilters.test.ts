import { describe, expect, it } from "vitest";
import { filterSystemOverviewCards } from "./systemOverviewFilters";

const cards = [
  {
    id: "catalog",
    name: "Catalog",
    environmentCount: 0,
    flowCount: 0,
    reportCount: 0,
    runCount: 0,
  },
  {
    id: "checkout-id",
    name: "Checkout",
    environmentCount: 1,
    flowCount: 0,
    reportCount: 0,
    runCount: 0,
  },
  {
    id: "portal",
    name: "Customer portal",
    environmentCount: 1,
    flowCount: 1,
    reportCount: 1,
    runCount: 0,
  },
  {
    id: "history",
    name: "Run history",
    environmentCount: 1,
    flowCount: 1,
    reportCount: 1,
    runCount: 2,
  },
];

describe("filterSystemOverviewCards", () => {
  it("combines filters, trims whitespace and retains historical runs after setup removal", () => {
    expect(
      filterSystemOverviewCards(cards, {
        query: " portal ",
        status: "first-run",
      }),
    ).toEqual([cards[2]]);
    expect(
      filterSystemOverviewCards(cards, {
        query: "portal",
        status: "needs-setup",
      }),
    ).toEqual([]);
    const historical = { ...cards[3], environmentCount: 0 };
    expect(
      filterSystemOverviewCards([historical], {
        query: "",
        status: "has-runs",
      }),
    ).toEqual([historical]);
  });
  it("searches names and IDs without changing order", () => {
    expect(
      filterSystemOverviewCards(cards, { query: "CHECKOUT-ID", status: "all" }),
    ).toEqual([cards[1]]);
    expect(
      filterSystemOverviewCards(cards, { query: "portal", status: "all" }),
    ).toEqual([cards[2]]);
  });

  it("uses setup action semantics for status filters", () => {
    expect(
      filterSystemOverviewCards(cards, { query: "", status: "needs-setup" }),
    ).toEqual([cards[0], cards[1]]);
    expect(
      filterSystemOverviewCards(cards, { query: "", status: "first-run" }),
    ).toEqual([cards[2]]);
    expect(
      filterSystemOverviewCards(cards, { query: "", status: "has-runs" }),
    ).toEqual([cards[3]]);
  });
});
