import assert from "node:assert/strict";
import { test } from "vitest";
import { PNG } from "pngjs";
import {
  allowBlankTag,
  isBlankCapture,
  mustHaveContent,
} from "./screenshot-content.mjs";

function png(width, height, inkPixels) {
  const image = new PNG({ width, height });
  image.data.fill(255);
  for (let index = 0; index < inkPixels; index += 1) {
    const offset = index * 4;
    image.data[offset] = 20;
    image.data[offset + 1] = 20;
    image.data[offset + 2] = 20;
  }
  return PNG.sync.write(image);
}

test("a spinner-only capture counts as blank, a page with content does not", () => {
  // 100 x 100 px: 30 ink pixels is a small spinner (0.3%); 4000 is a rendered page (40%).
  assert.equal(isBlankCapture(png(100, 100, 30)), true);
  assert.equal(isBlankCapture(png(100, 100, 4000)), false);
});

test("stories must render content unless they carry the allow-blank tag", () => {
  assert.equal(mustHaveContent({ id: "a", tags: [] }), true);
  assert.equal(mustHaveContent({ id: "a" }), true);
  assert.equal(mustHaveContent({ id: "a", tags: [allowBlankTag] }), false);
  assert.equal(allowBlankTag, "screenshot-allow-blank");
});
