import { Check, TriangleAlert } from "lucide-react";
import type { AccessPreset } from "../../../auth/mcp-authorization/mcp-authorization-request";
import { useTranslation } from "../../../i18n";
import { MCP_AUTHORIZATION_COPY } from "../copy/mcp-authorization-copy";

// The two access options. Each card is a toggle button with a visible check and a text risk note.
export function McpAuthorizationOptions({
  onPresetChange,
  preset,
}: {
  onPresetChange: (preset: AccessPreset) => void;
  preset: AccessPreset;
}) {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  return (
    <div className="mcp-authorization-options">
      <OptionCard
        lines={copy.presetLimitedLines}
        pressed={preset === "limited"}
        title={copy.presetLimited}
        onClick={() => onPresetChange("limited")}
      />
      <OptionCard
        lines={copy.presetSameAsYouLines}
        pressed={preset === "same_as_you"}
        risk={copy.sameAsYouRisk}
        title={copy.presetSameAsYou}
        onClick={() => onPresetChange("same_as_you")}
      />
      <button
        aria-describedby="mcp-authorization-customize-note"
        className="mcp-authorization-link"
        disabled
        type="button"
      >
        {copy.customize}
      </button>
      <p
        className="mcp-authorization-note"
        id="mcp-authorization-customize-note"
      >
        {copy.customizeUnavailable}
      </p>
      <p className="mcp-authorization-label">{copy.itCannot}</p>
      <p className="mcp-authorization-body">{copy.itCannotBody}</p>
    </div>
  );
}

function OptionCard({
  lines,
  onClick,
  pressed,
  risk,
  title,
}: {
  lines: string[];
  onClick: () => void;
  pressed: boolean;
  risk?: string;
  title: string;
}) {
  return (
    <button
      aria-pressed={pressed}
      className="mcp-authorization-preset"
      onClick={onClick}
      type="button"
    >
      <span className="mcp-authorization-preset-head">
        <span className="mcp-authorization-preset-title">{title}</span>
        <span aria-hidden="true" className="mcp-authorization-check">
          {pressed ? <Check size={16} /> : null}
        </span>
      </span>
      {lines.map((line) => (
        <span className="mcp-authorization-note" key={line}>
          {line}
        </span>
      ))}
      {risk ? (
        <span className="mcp-authorization-risk">
          <TriangleAlert aria-hidden="true" size={16} />
          {risk}
        </span>
      ) : null}
    </button>
  );
}
