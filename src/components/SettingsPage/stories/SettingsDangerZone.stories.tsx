import type { Meta, StoryObj } from "@storybook/react-vite";
import { useId } from "react";
import "../settings-page-styles/settings-page.css";

const meta = {
  title: "Components/SettingsPage/DangerZone",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

type DangerCopy = {
  dir: "ltr" | "rtl";
  title: string;
  body: string;
  error: string;
  confirmTitle: string;
  confirmBody: string;
  cancel: string;
  confirm: string;
};

const englishDangerCopy: DangerCopy = {
  dir: "ltr",
  title: "Delete account",
  body: "This removes your account and personal settings.",
  error: "Account deletion failed. Try again.",
  confirmTitle: "Delete this account?",
  confirmBody: "This cannot be undone.",
  cancel: "Cancel",
  confirm: "Delete account",
};

const hebrewDangerCopy: DangerCopy = {
  dir: "rtl",
  title: "מחיקת חשבון",
  body: "מחיקת החשבון מסירה את החשבון וההגדרות האישיות.",
  error: "מחיקת החשבון נכשלה. נסה/י שוב.",
  confirmTitle: "למחוק את החשבון?",
  confirmBody: "לא ניתן לבטל פעולה זו.",
  cancel: "ביטול",
  confirm: "מחיקת חשבון",
};

// The account danger zone sits below the 700 px story frame of the user settings page,
// so the screenshots render it here in the same markup as UserSettingsPage.
// shortcut: markup copied from UserSettingsPage, drifts if that markup changes; upgrade: render the real page with fixed state.
function DangerZonePreview({ copy }: { copy: DangerCopy }) {
  const titleId = useId();
  return (
    <section className="settings-page" aria-label={copy.title} dir={copy.dir}>
      <div className="settings-card settings-danger-card">
        <div>
          <h3>{copy.title}</h3>
          <p className="muted">{copy.body}</p>
        </div>
        <p className="settings-error" role="alert">
          {copy.error}
        </p>
        <div
          className="delete-account-confirmation"
          role="alertdialog"
          aria-labelledby={titleId}
        >
          <h4 id={titleId}>{copy.confirmTitle}</h4>
          <p>{copy.confirmBody}</p>
          <div className="settings-actions">
            <button className="secondary-button" type="button">
              {copy.cancel}
            </button>
            <button className="danger-button" type="button">
              {copy.confirm}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// A light card on paper has little ink, so it falls under the blank-capture floor; StatusLine opts out the same way.
export const DangerZone: Story = {
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  render: () => <DangerZonePreview copy={englishDangerCopy} />,
};

export const DangerZoneDark: Story = {
  parameters: { colorScheme: "dark" },
  render: () => <DangerZonePreview copy={englishDangerCopy} />,
};

export const DangerZoneHebrew: Story = {
  parameters: { colorScheme: "light" },
  tags: ["screenshot-allow-blank"],
  render: () => <DangerZonePreview copy={hebrewDangerCopy} />,
};
