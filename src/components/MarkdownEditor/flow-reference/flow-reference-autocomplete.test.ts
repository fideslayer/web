import { describe, expect, it } from "vitest";
import {
  matchingFlowReferences,
  replaceTrailingFlowReference,
  trailingFlowReferenceQuery,
} from "./flow-reference-autocomplete";

describe("flow reference autocomplete", () => {
  it("recognizes a partial trailing Flow reference", () => {
    expect(trailingFlowReferenceQuery("First /otp")).toBe("otp");
    expect(trailingFlowReferenceQuery("First /otp then continue")).toBeNull();
  });

  it("filters matching Flow names without changing their canonical spelling", () => {
    expect(
      matchingFlowReferences(["login-email-otp", "open-system-runs"], "OTP"),
    ).toEqual(["login-email-otp"]);
  });

  it("replaces the partial reference with the selected Flow token", () => {
    expect(replaceTrailingFlowReference("First /ot", "login-email-otp")).toBe(
      "First /login-email-otp",
    );
  });
});
