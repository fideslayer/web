import { expect, it } from "vitest";
import { proposalView } from "./flowProposalTypes";
import {
  ACCEPTED_AREA,
  EMAIL_AREA,
  NOT_APPLICABLE_AREA,
} from "./stories/flowProposalData";

it("maps the area decision to one view", () => {
  expect(proposalView(EMAIL_AREA)).toBe("proposal");
  expect(proposalView(ACCEPTED_AREA)).toBe("accepted");
  expect(proposalView(NOT_APPLICABLE_AREA)).toBe("not-applicable");
});
