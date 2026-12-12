import { test } from "vitest";
import {
  assertFile,
  read,
  root,
  sourceDirectory,
} from "./app-routing-structure-helpers.mjs";
import { readLocaleText } from "./locale-source.mjs";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { join } from "node:path";

test("the nightly workflow validates all screenshot suites", () => {
  const nightly = read("../.github/workflows/nightly-checks.yml");
  assert.match(
    nightly,
    /node scripts\/component-screenshots\.mjs --validate/,
    "nightly should validate component screenshots",
  );
  assert.match(
    nightly,
    /pnpm audit:wcag --capture/,
    "nightly should regenerate deterministic route screenshots in the audit run",
  );
  assert.match(
    nightly,
    /git status --porcelain/,
    "nightly should reject generated screenshots that differ from HEAD",
  );
});

test("pre-push rejects uncommitted generated screenshots", () => {
  const nightly = read("../.github/workflows/nightly-checks.yml");
  assert.match(nightly, /git status --porcelain/);
  assert.match(nightly, /Generated screenshots differ from develop/);
});

test("run result context uses Run-owned target metadata and the Flow instructions", () => {
  const result = read("components/ReportSurface/reportResult.ts");
  assert.match(
    result,
    /flow\?\.instructions/,
    "result context should surface the reusable Flow instructions",
  );
  assert.match(
    result,
    /fallbackRunChange\(run\)/,
    "result context should derive change context from the Run",
  );
  assert.match(
    result,
    /run\.environment_key/,
    "environment key should be the fallback before raw site URL",
  );
});
test("release review summarizes a run set for the human decision owner", () => {
  assertFile("app/release-review/page.tsx");
  assertFile("components/ReleaseReview/ReleaseReview.tsx");
  const paths = read("app/paths.ts");
  const layout = read("app/AppShell.tsx");
  const i18n = readLocaleText(sourceDirectory, "en");
  const releaseReview = read("components/ReleaseReview/ReleaseReview.tsx");
  const synthesisCard = read(
    "components/ReleaseReview/ReleaseSynthesisCard.tsx",
  );
  const coverageList = read("components/ReleaseReview/ReleaseCoverageList.tsx");
  const reviewSummary = read(
    "components/ReleaseReview/ReleaseReviewSummary.tsx",
  );
  const stories = read("components/ReleaseReview/ReleaseReview.stories.tsx");
  const surface = `${releaseReview}\n${synthesisCard}\n${coverageList}\n${reviewSummary}\n${stories}`;
  assert.match(
    paths,
    /releaseReview: "\/release-review"/,
    "release review should have a stable product route",
  );
  assert.doesNotThrow(
    () => statSync(join(root, "app/release-review/page.next.tsx")),
    "Next should expose a dedicated release review route",
  );
  assert.match(
    `${layout}\n${i18n}`,
    /"app\.layout\.validationReview": "Validation review"/,
    "sidebar should expose the validation review surface",
  );
  assert.match(
    surface,
    /Validation report|wf\.setup\.report/,
    "validation review should lead with report context",
  );
  assert.match(
    surface,
    /Validation/,
    "release review should be grounded in a first-class Validation/run set",
  );
  assert.match(
    surface,
    /validations/,
    "release review should consume Validation records, not only project all runs",
  );
  assert.match(
    surface,
    /Agent synthesis|ui\.report\.confidence/,
    "release review should show the suite-level synthesis step after Flow Run reports",
  );
  assert.match(
    surface,
    /Full report conclusions|ui\.release\.synthesisIntro|ui\.report\.runReport/,
    "release review should turn per-run reports into full release report conclusions",
  );
  assert.match(
    surface,
    /Evidence requirements matrix|ui\.release\.evidenceRequirementsMatrix|ui\.report\.requiredEvidence/,
    "release review should show which required evidence was satisfied or missing",
  );
  assert.match(
    surface,
    /the human decides what to ship|wf\.setup\.reviewDescription/,
    "release review should leave the decision to humans",
  );
  assert.doesNotMatch(
    surface,
    /\b(?:GO|NO-GO)\b|Recommendation|Go\/No-Go recommendation/i,
    "release review should not recommend a release decision",
  );
  assert.match(
    surface,
    /question-card/,
    "release gaps should become question cards",
  );
  assert.match(
    surface,
    /Evidence bundle|ui\.release\.evidenceBundle|wf\.detail\.agentReport/,
    "release review should make evidence retrievable",
  );
  assert.doesNotMatch(
    surface,
    /Dev logs|runtime logs/i,
    "runtime logs should stay hidden by default",
  );
  assert.doesNotMatch(
    surface,
    /Kubernetes logs|container logs|docker logs/i,
    "release review should not lead with runtime log details",
  );
});
test("release review exposes grouped run progress before final report", () => {
  const releaseReview = read("components/ReleaseReview/ReleaseReview.tsx");
  const progress = read("components/ReleaseReview/ReleaseRunProgress.tsx");
  const stories = read("components/ReleaseReview/ReleaseReview.stories.tsx");
  const surface = `${releaseReview}\n${progress}\n${stories}`;
  assert.match(
    surface,
    /ui\.report\.headlineProgress/,
    "release review should orient users before the final report is ready",
  );
  assert.match(
    surface,
    /runningCount/,
    "progress should summarize active Flow Runs in the group",
  );
  assert.match(
    surface,
    /readyForReport/,
    "progress should distinguish report-ready runs from active or blocked runs",
  );
  assert.match(
    surface,
    /progress-meter/,
    "progress summary should be accessible as a named region",
  );
  assert.match(
    surface,
    /RunningGroupedCheck/,
    "Storybook should cover a partially running grouped check",
  );
});
test("web API client targets the explicit v1 contract", () => {
  const api = read("apiClient.ts");
  const comparisonData = read("stories/comparisonData.ts");
  assert.match(
    api,
    /apiPathPrefix = "\/api\/v1"/,
    "client should call the versioned API contract",
  );
  assert.match(
    api,
    /requestApi/,
    "client should route product API calls through the versioned helper",
  );
  assert.doesNotMatch(
    api,
    /request<[^>]+>\("\/api\//,
    "client methods should not hard-code unversioned API paths",
  );
  assert.doesNotMatch(
    comparisonData,
    /"\/api\/runs\//,
    "story evidence links should not model unversioned API URLs",
  );
  assert.match(
    comparisonData,
    /"\/api\/v1\/runs\//,
    "story evidence links should use versioned API URLs",
  );
});
