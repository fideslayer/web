import { EditorContent, useEditor } from "@tiptap/react";
import Placeholder from "@tiptap/extension-placeholder";
import { Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Code2, Heading2, Italic, List, ListOrdered } from "lucide-react";
import { useEffect } from "react";
import { normalizeMarkdown } from "./markdown-content";
import "./markdown-editor.css";

interface MarkdownEditorProps {
  ariaLabel: string;
  id?: string;
  minRows?: number;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  value: string;
}

export function MarkdownEditor({
  ariaLabel,
  id,
  minRows = 3,
  onChange,
  placeholder,
  required = false,
  value,
}: MarkdownEditorProps) {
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
      onChange(normalizeMarkdown(updatedEditor.getMarkdown()));
    },
  });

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
      className="markdown-editor"
      data-min-rows={minRows}
      data-testid="markdown-editor"
      style={{ "--markdown-editor-min-rows": minRows } as React.CSSProperties}
    >
      <div className="markdown-editor-toolbar" aria-label={ariaLabel}>
        <ToolbarButton
          active={editor?.isActive("bold") ?? false}
          label="Bold"
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <Bold aria-hidden size={16} />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("italic") ?? false}
          label="Italic"
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <Italic aria-hidden size={16} />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("heading", { level: 2 }) ?? false}
          label="Heading"
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 aria-hidden size={16} />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("bulletList") ?? false}
          label="Bulleted list"
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          <List aria-hidden size={16} />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("orderedList") ?? false}
          label="Numbered list"
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered aria-hidden size={16} />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("codeBlock") ?? false}
          label="Code block"
          onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
        >
          <Code2 aria-hidden size={16} />
        </ToolbarButton>
      </div>
      <EditorContent editor={editor} id={id} />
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

function ToolbarButton({
  active,
  children,
  label,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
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
