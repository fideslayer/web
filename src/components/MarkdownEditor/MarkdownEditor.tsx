import { EditorContent, useEditor } from "@tiptap/react";
import Placeholder from "@tiptap/extension-placeholder";
import { Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useState } from "react";
import {
  matchingFlowReferences,
  replaceTrailingFlowReference,
  trailingFlowReferenceQuery,
} from "./flow-reference/flow-reference-autocomplete";
import { normalizeMarkdown } from "./markdown-content/markdown-content";
import "./markdown-editor.css";
import { FlowReferenceSuggestions } from "./FlowReferenceSuggestions";
import { MarkdownEditorToolbar } from "./MarkdownEditorToolbar";

type MarkdownEditorRows = 2 | 3 | 4 | 5 | 6;

interface MarkdownEditorProps {
  ariaLabel: string;
  flowReferenceNames?: readonly string[];
  id?: string;
  minRows?: MarkdownEditorRows;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  value: string;
}

export function MarkdownEditor({
  ariaLabel,
  flowReferenceNames = [],
  id,
  minRows = 3,
  onChange,
  placeholder,
  required = false,
  value,
}: MarkdownEditorProps) {
  const [referenceQuery, setReferenceQuery] = useState<string | null>(null);
  const suggestions =
    referenceQuery === null
      ? []
      : matchingFlowReferences(flowReferenceNames, referenceQuery);
  const editor = useEditor({
    content: value,
    contentType: "markdown",
    editorProps: {
      attributes: {
        "aria-label": ariaLabel,
        "aria-multiline": "true",
        role: "textbox",
        "data-testid": "markdown-editor-content",
      },
    },
    extensions: [StarterKit, Placeholder.configure({ placeholder }), Markdown],
    immediatelyRender: false,
    onUpdate: ({ editor: updatedEditor }) => {
      const nextValue = normalizeMarkdown(updatedEditor.getMarkdown());
      setReferenceQuery(trailingFlowReferenceQuery(nextValue));
      onChange(nextValue);
    },
  });

  useEffect(() => {
    setReferenceQuery(trailingFlowReferenceQuery(value));
  }, [value]);

  useEffect(() => {
    if (
      !editor ||
      normalizeMarkdown(editor.getMarkdown()) === normalizeMarkdown(value)
    ) {
      return;
    }
    editor.commands.setContent(value, {
      contentType: "markdown",
      emitUpdate: false,
    });
  }, [editor, value]);

  return (
    <div
      className={`markdown-editor markdown-editor--rows-${minRows}`}
      data-min-rows={minRows}
      data-testid="markdown-editor"
    >
      <MarkdownEditorToolbar ariaLabel={ariaLabel} editor={editor} />
      <EditorContent editor={editor} id={id} />
      <FlowReferenceSuggestions
        ariaLabel={ariaLabel}
        names={suggestions}
        onSelect={(name) => {
          if (!editor) return;
          const nextValue = replaceTrailingFlowReference(
            normalizeMarkdown(editor.getMarkdown()),
            name,
          );
          editor.commands.setContent(nextValue, {
            contentType: "markdown",
            emitUpdate: false,
          });
          onChange(nextValue);
          setReferenceQuery(null);
          editor.commands.focus();
        }}
      />
      {required ? (
        <input
          aria-hidden="true"
          className="markdown-editor-required"
          required
          tabIndex={-1}
          value={value}
          onChange={() => {}}
        />
      ) : null}
    </div>
  );
}
