import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { I18nProvider } from "../../i18n";
import { CopyPromptGroup } from "./CopyPromptGroup";

describe("CopyPromptGroup", () => {
  it("renders the preview as a tooltip the button describes", () => {
    const html = renderToStaticMarkup(
      <I18nProvider initialLocale="en">
        <CopyPromptGroup
          copyState="idle"
          onCopy={() => {}}
          promptPreview={<p>preview text</p>}
        />
      </I18nProvider>,
    );
    const id = /id="([^"]+)" role="tooltip"/.exec(html)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain(`aria-describedby="${id}"`);
    expect(html).toContain("preview text");
  });
});
