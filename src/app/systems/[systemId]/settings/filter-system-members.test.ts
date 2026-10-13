import { describe, expect, it } from "vitest";
import { filterSystemMembers } from "./filter-system-members";

const members = [
  { system_id: "system-a", user_id: "auth0|Ada.Admin", role: "owner" },
  { system_id: "system-a", user_id: "auth0|morgan", role: "manager" },
  { system_id: "system-a", user_id: "auth0|viewer", role: "viewer" },
] as const;

describe("System member filtering", () => {
  it("trims and matches user IDs case-insensitively", () => {
    expect(
      filterSystemMembers([...members], { query: "  ada ", role: null }),
    ).toEqual([members[0]]);
  });

  it("combines the selected role with user ID search without mutating members", () => {
    const before = [...members];
    expect(
      filterSystemMembers([...members], { query: "auth0", role: "manager" }),
    ).toEqual([members[1]]);
    expect(members).toEqual(before);
  });

  it("keeps the full list for whitespace search and no role filter", () => {
    expect(
      filterSystemMembers([...members], { query: " \n ", role: null }),
    ).toEqual(members);
  });
});
