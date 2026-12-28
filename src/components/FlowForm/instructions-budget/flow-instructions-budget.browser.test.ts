import { expect, test } from "vitest";
import { page } from "vitest/browser";
import {
  measureFlowInstructions,
  prepareFlowInstructionsLayout,
} from "./flow-instructions-budget";

const samples = [
  ["paragraph without newlines", "Verify the checkout result. "],
  ["long word", "abcdefghij"],
  ["emoji", "👨‍👩‍👧‍👦 👍🏽 🇮🇱 "],
  ["RTL", "בדיקת תוצאת התשלום "],
  ["reference", "/ReusableCheckout "],
];

for (const [name, token] of samples) {
  test(`accepts 20 and rejects 21 rendered rows: ${name}`, async () => {
    await page.viewport(360, 800);
    await prepareFlowInstructionsLayout();
    let text = "";
    let accepted = "";
    for (let index = 0; index < 3000; index += 1) {
      text += token;
      const rows = measureFlowInstructions(text);
      if (rows === 20) accepted = text;
      if (rows === 21) break;
    }
    expect(accepted.length).toBeGreaterThan(0);
    expect(measureFlowInstructions(accepted)).toBe(20);
    expect(measureFlowInstructions(text)).toBe(21);
    expect(accepted).not.toContain("\n");
  });
}

test("counts blank and trailing rows without trimming pasted drafts", async () => {
  await page.viewport(360, 800);
  await prepareFlowInstructionsLayout();
  expect(measureFlowInstructions("Check\n".repeat(19))).toBe(20);
  expect(measureFlowInstructions("Check\n".repeat(20))).toBe(21);
  expect(measureFlowInstructions("\n".repeat(19))).toBe(20);
  expect(measureFlowInstructions("\n".repeat(20))).toBe(21);
  expect(measureFlowInstructions("Check\r\n".repeat(19))).toBe(20);
});
