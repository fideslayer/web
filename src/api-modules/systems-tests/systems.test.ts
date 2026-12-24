import { describe, expect, it, vi } from "vitest";

const { requestApi } = vi.hoisted(() => ({ requestApi: vi.fn() }));
vi.mock("../../api-client/apiClient", () => ({ requestApi }));

import { systemApi } from "../systems";

describe("systemApi.getNotApplicable", () => {
  it("adds the encoded repository to the URL", async () => {
    requestApi.mockResolvedValueOnce(undefined);

    await systemApi.getNotApplicable("s", "1", "abc", "acme/web");

    expect(requestApi).toHaveBeenCalledWith(
      "/systems/s/pr-validations/not-applicable?pr_number=1&sha=abc&repository_hint=acme%2Fweb",
    );
  });

  it("leaves the URL unchanged when the repository is empty", async () => {
    requestApi.mockResolvedValueOnce(undefined);

    await systemApi.getNotApplicable("s", "1", "abc", "");

    expect(requestApi).toHaveBeenCalledWith(
      "/systems/s/pr-validations/not-applicable?pr_number=1&sha=abc",
    );
  });
});
