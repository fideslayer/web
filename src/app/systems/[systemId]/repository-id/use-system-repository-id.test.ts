import { describe, expect, it } from "vitest";
import { withRepositoryId } from "../../../../api-modules/systems";
import { repositoryIdOf } from "./use-system-repository-id";

const linked = [
  { system_id: "sys-1", repository_id: "654321", repository: "acme/api" },
  { system_id: "sys-1", repository_id: "123456", repository: "Acme/Web" },
];

describe("repositoryIdOf", () => {
  it("finds the repository with a different letter case", () => {
    expect(repositoryIdOf(linked, "acme/web")).toBe("123456");
  });

  it("is undefined when the URL names a repository the System does not link", () => {
    expect(repositoryIdOf(linked, "acme/other")).toBeUndefined();
  });

  it("is undefined for an empty list", () => {
    expect(repositoryIdOf([], "acme/web")).toBeUndefined();
  });
});

describe("withRepositoryId", () => {
  it("appends repository_id to a path that already has a query", () => {
    expect(withRepositoryId("/x?sha=a", "123456")).toBe(
      "/x?sha=a&repository_id=123456",
    );
  });

  it("keeps the path as it is when the id is unknown", () => {
    expect(withRepositoryId("/x?sha=a", undefined)).toBe("/x?sha=a");
  });
});
