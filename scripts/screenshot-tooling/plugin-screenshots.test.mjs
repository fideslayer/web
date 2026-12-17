import assert from "node:assert/strict";
import { resolve } from "node:path";
import { test } from "vitest";
import { evaluateScreenshotPolicy } from "../component-screenshot-policy.mjs";
import {
  assertPluginStories,
  dashboardPluginsRoot,
  pluginCoverageFailures,
  screenshotPathCollisions,
  storyScreenshotPath,
} from "./screenshot-paths.mjs";

const webRoot = resolve(import.meta.dirname, "../..");
const clock = `${dashboardPluginsRoot}/clock`;
const story = {
  id: "clock--utc",
  name: "Utc",
  importPath: `./${clock}/ClockBlock.stories.tsx`,
};

test("plugin sources require their own screenshots, not route or other plugin images", () => {
  for (const image of [
    "app/dynamic-dashboard/screenshots/clock.desktop.png",
    `${dashboardPluginsRoot}/weather/screenshots/utc.png`,
    "src/components/clock/screenshots/utc.png",
  ]) {
    const result = evaluateScreenshotPolicy([`${clock}/ClockBlock.tsx`, image]);
    assert.equal(result.ok, false);
    assert.deepEqual(result.componentsMissingScreenshots, ["plugin:clock"]);
  }
  assert.equal(
    evaluateScreenshotPolicy([
      `${clock}/dashboard-clock.css`,
      `${clock}/screenshots/utc.png`,
    ]).ok,
    true,
  );
  assert.equal(
    evaluateScreenshotPolicy([`${clock}/ClockBlock.browser.test.tsx`]).ok,
    true,
  );
});

test("every plugin requires a committed colocated story and screenshot", () => {
  const source = `${clock}/ClockBlock.tsx`;
  const fixture = `${clock}/ClockBlock.stories.tsx`;
  const image = `${clock}/screenshots/utc.png`;
  assert.deepEqual(pluginCoverageFailures([source, fixture]), [
    "Dashboard plugin clock needs a committed screenshot",
  ]);
  assert.deepEqual(pluginCoverageFailures([source, image]), [
    "Dashboard plugin clock needs a colocated Storybook story",
  ]);
  assert.deepEqual(
    pluginCoverageFailures([
      source,
      fixture,
      image,
      `${dashboardPluginsRoot}/README.md`,
    ]),
    [],
  );
  assert.deepEqual(
    pluginCoverageFailures([
      source,
      fixture,
      image,
      `${dashboardPluginsRoot}/weather/Weather.tsx`,
    ]),
    [
      "Dashboard plugin weather needs a colocated Storybook story",
      "Dashboard plugin weather needs a committed screenshot",
    ],
  );
});

test("the indexed story inventory cannot omit a plugin", () => {
  assert.doesNotThrow(() => assertPluginStories(webRoot, ["clock"], [story]));
  assert.throws(
    () => assertPluginStories(webRoot, ["clock", "weather"], [story]),
    /plugin weather needs a colocated Storybook story/,
  );
  assert.throws(
    () => assertPluginStories(webRoot, ["clock"], []),
    /plugin clock/,
  );
});

test("story screenshots allow only components and dashboard plugins with stable colocated paths", () => {
  assert.equal(
    storyScreenshotPath(webRoot, story),
    resolve(webRoot, clock, "screenshots/utc.png"),
  );
  assert.equal(
    storyScreenshotPath(webRoot, {
      ...story,
      importPath: "./src/components/Clock/Clock.stories.tsx",
    }),
    resolve(webRoot, "src/components/Clock/screenshots/utc.png"),
  );
  for (const importPath of [
    "./src/app/Other.stories.tsx",
    "./src/components-other/Clock.stories.tsx",
    `./${dashboardPluginsRoot}-other/Clock.stories.tsx`,
    `./${clock}/../../../Outside.stories.tsx`,
    "../src/components/Clock.stories.tsx",
  ]) {
    assert.throws(
      () => storyScreenshotPath(webRoot, { ...story, importPath }),
      /outside allowed screenshot roots/,
    );
  }
  assert.throws(
    () => storyScreenshotPath(webRoot, { ...story, importPath: undefined }),
    /missing importPath/,
  );
  assert.throws(
    () => storyScreenshotPath(webRoot, { ...story, name: "!!!" }),
    /empty screenshot name/,
  );
});

test("plugin story names cannot overwrite another state after slug normalization", () => {
  const entries = [
    { ...story, id: "clock--new-york", name: "NewYork" },
    { ...story, id: "clock--new-york-alias", name: "New York" },
  ];
  assert.deepEqual(
    screenshotPathCollisions(
      entries.map((entry) => ({
        id: entry.id,
        screenshotPath: storyScreenshotPath(webRoot, entry),
      })),
    ),
    [
      {
        path: resolve(webRoot, clock, "screenshots/new-york.png"),
        storyIds: entries.map((entry) => entry.id),
      },
    ],
  );
  assert.deepEqual(
    screenshotPathCollisions(
      [
        story,
        {
          ...story,
          id: "weather--utc",
          importPath: `./${dashboardPluginsRoot}/weather/Weather.stories.tsx`,
        },
      ].map((entry) => ({
        id: entry.id,
        screenshotPath: storyScreenshotPath(webRoot, entry),
      })),
    ),
    [],
  );
});
