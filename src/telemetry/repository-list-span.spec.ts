import { expect, it } from "vitest";
import {
  REPOSITORY_LIST_FAILED_SPAN,
  REPOSITORY_LIST_TEMPLATE,
} from "./repository-list-span";

it("names the failed-list span and its route template", () => {
  expect(REPOSITORY_LIST_FAILED_SPAN).toBe("system.repositories.list_failed");
  expect(REPOSITORY_LIST_TEMPLATE).toBe(
    "/systems/{system_id}/github-repositories",
  );
});
