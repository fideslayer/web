import type { ReactNode } from "react";

interface MarkdownEditorToolbarButtonProperties {
  active: boolean;
  children: ReactNode;
  label: string;
  onClick: () => void;
}

export function MarkdownEditorToolbarButton({
  active,
  children,
  label,
  onClick,
}: MarkdownEditorToolbarButtonProperties) {
  return (
    <button
      aria-label={label}
      aria-pressed={active}
      className="markdown-editor-toolbar-button"
      type="button"
      onClick={onClick}
    >
      {children}
    </button>
  );
}
