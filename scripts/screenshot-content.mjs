// Content checks for story captures. A lazy component can leave a story on its
// full-page Suspense spinner after Storybook reports the render as done.
import { PNG } from "pngjs";

// A committed component baseline holds at least this share of non-white pixels.
export const minimumInkRatio = 0.02;

// Stories whose baseline is intentionally blank opt out with this Storybook tag.
export const allowBlankTag = "screenshot-allow-blank";

export function isBlankCapture(buffer) {
  const png = PNG.sync.read(buffer);
  let ink = 0;
  for (let index = 0; index < png.data.length; index += 4) {
    if (
      png.data[index] < 245 ||
      png.data[index + 1] < 245 ||
      png.data[index + 2] < 245
    ) {
      ink += 1;
    }
  }
  return ink / (png.width * png.height) < minimumInkRatio;
}

export function mustHaveContent(story) {
  return !(story.tags ?? []).includes(allowBlankTag);
}
