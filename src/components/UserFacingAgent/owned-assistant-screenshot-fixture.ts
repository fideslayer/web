import { HttpAgent, type Message, type RunAgentInput } from "@ag-ui/client";

export const fixtureMessages: Message[] = [
  {
    id: "fixture-question",
    role: "user",
    content: "FIXTURE: Review my release.",
  },
  {
    id: "fixture-answer",
    role: "assistant",
    content:
      "FIXTURE assistant response: Review release evidence before starting a check. " +
      "No live tools or product data were used.",
  },
];

export class ScreenshotAgent extends HttpAgent {
  connect(input: RunAgentInput) {
    return this.run(input);
  }
}

export const fixtureLabels = {
  eyebrow: "FidesLayer assistant",
  title: "Ask the FidesLayer agent",
  description: "FIXTURE — full-page SDK chat screenshot. No live runtime.",
};
