import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, type ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { I18nProvider } from "../../../i18n";
import type { Locale } from "../../../i18n/translation";
import type { ReportAnswerEntry } from "../answers/reportAnswers";
// ReportSections does not import the report rules; ReportSurface does.
import "../report-result.css";
import {
  EvidenceBundleChecklist,
  ReportAnswers,
  type ReadinessEntry,
} from "./ReportSections";

// Labeled fixture only: the real sections are inside closed disclosures,
// so this story opens them to show the answer chips and checklist rows.
const answers: ReportAnswerEntry[] = [
  {
    key: "release-ready",
    label: "Release ready",
    value: "Yes",
    confidence: "High confidence",
    evidence: [
      { key: "run", label: "Validation run", url: "#run" },
      { key: "trace", label: "Trace summary", url: null },
    ],
  },
  {
    key: "regressions",
    label: "Regressions",
    value: "None found",
    confidence: null,
    evidence: [{ key: "diff", label: "Baseline diff", url: "#diff" }],
  },
];

const checklist: ReadinessEntry[] = [
  {
    key: "run",
    label: "Validation run",
    status: "ready",
    requirement: "required",
    reason: null,
    url: null,
  },
  {
    key: "trace",
    label: "Trace summary",
    status: "warning",
    requirement: "conditional",
    reason: "Trace is partial",
    url: "#trace",
  },
  {
    key: "baseline",
    label: "Baseline comparison",
    status: "blocked",
    requirement: "required",
    reason: "No baseline run",
    url: null,
  },
  {
    key: "signoff",
    label: "Reviewer sign-off",
    status: "missing",
    requirement: "optional",
    reason: null,
    url: null,
  },
];

function OpenDisclosures({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelectorAll("details").forEach((details) => {
      details.open = true;
    });
  }, []);
  return <div ref={ref}>{children}</div>;
}

function AnswersAndEvidenceFixture({ locale = "en" }: { locale?: Locale }) {
  return (
    <MemoryRouter>
      <I18nProvider initialLocale={locale}>
        <div
          dir={locale === "he" ? "rtl" : "ltr"}
          style={{ maxWidth: 640, padding: 16 }}
        >
          <OpenDisclosures>
            <ReportAnswers defaultOpen entries={answers} />
            <EvidenceBundleChecklist items={checklist} />
          </OpenDisclosures>
        </div>
      </I18nProvider>
    </MemoryRouter>
  );
}

const meta = {
  title: "Components/ReportAnswersAndEvidence",
  component: AnswersAndEvidenceFixture,
  parameters: { colorScheme: "light", layout: "padded" },
} satisfies Meta<typeof AnswersAndEvidenceFixture>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

export const Hebrew: Story = {
  args: { locale: "he" },
};
