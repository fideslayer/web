import { describe, expect, it } from "vitest";
import { publicAuthServiceOrigin } from "../auth-service/auth-service-origin";

describe("publicAuthServiceOrigin", () => {
  it("accepts an https origin and drops any path", () => {
    expect(publicAuthServiceOrigin("https://auth.customer.example/x")).toBe(
      "https://auth.customer.example",
    );
  });

  it("refuses plain http, internal hosts and garbage", () => {
    expect(publicAuthServiceOrigin("http://auth.customer.example")).toBe("");
    expect(publicAuthServiceOrigin("http://auth-service:8788")).toBe("");
    expect(publicAuthServiceOrigin("not a url")).toBe("");
    expect(publicAuthServiceOrigin(undefined)).toBe("");
  });

  it("allows http localhost only outside production", () => {
    expect(
      publicAuthServiceOrigin("http://localhost:8788", "development"),
    ).toBe("http://localhost:8788");
    expect(publicAuthServiceOrigin("http://localhost:8788", "production")).toBe(
      "",
    );
  });
});
