import { describe, expect, it } from "vitest";
import type { SystemMember } from "../../../../systemAccessTypes";
import { filterSystemAccessMembers } from "./filterSystemAccessMembers";

const members: SystemMember[] = [
  { system_id: "system-a", user_id: "auth0|ALICE", role: "owner" },
  { system_id: "system-a", user_id: "auth0|Marta", role: "manager" },
  { system_id: "system-a", user_id: "auth0|viewer", role: "viewer" },
];

describe("filterSystemAccessMembers", () => {
  it("searches user IDs case-insensitively after trimming whitespace", () => {
    expect(filterSystemAccessMembers(members, "  mArTa ", "all")).toEqual([
      members[1],
    ]);
  });

  it("filters by each role and combines the role with the search query", () => {
    expect(filterSystemAccessMembers(members, "", "owner")).toEqual([
      members[0],
    ]);
    expect(filterSystemAccessMembers(members, "", "manager")).toEqual([
      members[1],
    ]);
    expect(filterSystemAccessMembers(members, "auth0", "viewer")).toEqual([
      members[2],
    ]);
    expect(filterSystemAccessMembers(members, "alice", "manager")).toEqual([]);
  });

  it("returns the source members unchanged when all filters are clear", () => {
    expect(filterSystemAccessMembers(members, "   ", "all")).toEqual(members);
  });
});
