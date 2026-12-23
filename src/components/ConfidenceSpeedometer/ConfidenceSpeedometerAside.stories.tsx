import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import "./confidence-speedometer-styles/confidence-speedometer.css";
import { I18nProvider, useTranslation } from "../../i18n";

// The full page is taller than the 700 px capture frame, so its context column sits below the fold.
// This story renders the same aside markup alone, so the screenshots show both Swiss cards.
function Aside() {
  const { t } = useTranslation();
  return (
    <aside
      className="confidence-speedometer-context"
      aria-label={t("ui.report.confidence")}
    >
      <section className="confidence-context-card">
        <h3>{t("wf.setup.summary")}</h3>
        <p>{t("ui.report.evidenceDetails")}</p>
      </section>
      <section className="confidence-speedometer-callout">
        <div>
          <strong>{t("ui.report.confidence")}</strong>
          <span>{t("ui.review.title")}</span>
        </div>
        <button type="button" className="secondary">
          {t("wf.setup.review")}
        </button>
      </section>
    </aside>
  );
}

const meta = {
  title: "Components/ConfidenceSpeedometer/Aside",
  component: Aside,
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
} satisfies Meta<typeof Aside>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Light: Story = {};

export const Dark: Story = {
  parameters: { colorScheme: "dark" },
};

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
const hebrew = (Story: () => ReactNode) => (
  <I18nProvider initialLocale="he">
    <div dir="rtl">
      <Story />
    </div>
  </I18nProvider>
);

export const Hebrew: Story = {
  decorators: [hebrew],
};

// 390 px phone width with a 16 px gutter on each side.
const phoneFrame = (Story: () => ReactNode) => (
  <div style={{ maxWidth: "24.375rem", padding: "1rem", width: "100%" }}>
    <Story />
  </div>
);

export const Phone: Story = {
  decorators: [phoneFrame],
};
