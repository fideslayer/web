import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "../../i18n";
import { validateFlowchartSource } from "./flowchartSource";
import "./MermaidFlowchart.css";

type MermaidFlowchartProperties = {
  source: string;
  onValidationChange?: (valid: boolean) => void;
};

export function MermaidFlowchart({
  source,
  onValidationChange,
}: MermaidFlowchartProperties) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const renderId = useId().replaceAll(":", "-");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const validation = validateFlowchartSource(source);
    onValidationChange?.(validation.valid);
    containerRef.current?.replaceChildren();
    if (!validation.valid) {
      setError(validation.message);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    void import("mermaid")
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({
          securityLevel: "strict",
          startOnLoad: false,
          theme: "base",
          flowchart: { htmlLabels: false },
        });
        await mermaid.parse(validation.source);
        const rendered = await mermaid.render(
          `flowchart-${renderId}`,
          validation.source,
        );
        if (cancelled || !containerRef.current) return;
        const documentNode = new DOMParser().parseFromString(
          rendered.svg,
          "image/svg+xml",
        );
        const svg = documentNode.documentElement;
        if (
          svg.nodeName !== "svg" ||
          documentNode.querySelector("parsererror")
        ) {
          throw new Error("Mermaid did not return a diagram.");
        }
        containerRef.current.replaceChildren(document.importNode(svg, true));
      })
      .catch(() => {
        if (!cancelled)
          setError("The diagram could not be rendered. Check its syntax.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [onValidationChange, renderId, source]);

  return (
    <section
      className="mermaid-flowchart"
      aria-labelledby={`flowchart-preview-${renderId}`}
    >
      <h3 id={`flowchart-preview-${renderId}`}>
        {t("ui.flow.diagramPreview")}
      </h3>
      <p className="muted">{t("ui.flow.diagramAlternative")}</p>
      {loading ? (
        <p className="muted">{t("ui.flow.diagramRendering")}</p>
      ) : null}
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      <div
        className="mermaid-flowchart__canvas"
        ref={containerRef}
        role="img"
        aria-label={t("ui.flow.diagramLabel")}
      />
      <details>
        <summary>{t("ui.flow.diagramSource")}</summary>
        <pre>{source}</pre>
      </details>
    </section>
  );
}
