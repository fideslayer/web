import { expect, test } from "vitest";
import { isDefaultAuth0Domain } from "../authConfig";

test.each([
  ["fideslayer.us.auth0.com", true],
  ["auth.fideslayer.com", false],
  ["fideslayer.auth0.com.example.net", false],
])("isDefaultAuth0Domain(%s) is %s", (domain, expected) => {
  expect(isDefaultAuth0Domain(domain)).toBe(expected);
});
