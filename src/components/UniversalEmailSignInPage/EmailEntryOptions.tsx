import type { EmailSignInCopy } from "../../auth/email-sign-in/email-sign-in-copy";
import { ArrowIcon } from "./email-sign-in-icons";
import "./styles/universal-email-options.css";

// The two send options under the field. The code is the main action (issue #1194),
// and each option has a one-line hint under it.
export function EmailEntryOptions({
  codeBusy,
  copy,
  failed,
  optionsVisible,
  sending,
  onSendLink,
}: {
  codeBusy: boolean;
  copy: EmailSignInCopy;
  failed: boolean;
  optionsVisible: boolean;
  sending: boolean;
  onSendLink: () => void;
}) {
  return (
    <div
      className="ue-options"
      data-visible={optionsVisible ? "true" : "false"}
    >
      <div className="ue-option">
        <button
          className="ue-button ue-button-ink"
          type="submit"
          disabled={sending || codeBusy}
        >
          {copy.code}
          <ArrowIcon />
        </button>
        <p className="ue-option-hint">{copy.codeHint}</p>
      </div>
      <div className="ue-option">
        <button
          className="ue-text-link"
          type="button"
          disabled={sending || codeBusy}
          onClick={onSendLink}
        >
          {sending ? copy.sendingButton : failed ? copy.sendAgain : copy.send}
        </button>
        <p className="ue-option-hint">{copy.linkHint}</p>
      </div>
    </div>
  );
}
