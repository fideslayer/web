import { EditorContent, useEditor } from "@tiptap/react";
import Placeholder from "@tiptap/extension-placeholder";
import { Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Code2, Heading2, Italic, List, ListOrdered } from "lucide-react";
import { useEffect } from "react";
import { normalizeMarkdown } from "./markdown-content";
import "./markdown-editor.css";
import { MarkdownEditorToolbarButton } from "./MarkdownEditorToolbarButton";

type MarkdownEditorRows = 2 | 3 | 4 | 5 | 6;

interface MarkdownEditorProps {
  ariaLabel: string;
  id?: string;
  minRows?: MarkdownEditorRows;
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
      className={`markdown-editor markdown-editor--rows-${minRows}`}
      data-min-rows={minRows}
      data-testid="markdown-editor"
    >
      <div className="markdown-editor-toolbar" aria-label={ariaLabel}>
        <MarkdownEditorToolbarButton
          active={editor?.isActive("bold") ?? false}
          label="Bold"
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          <Bold aria-hidden size={16} />
        </MarkdownEditorToolbarButton>
        <MarkdownEditorToolbarButton
          active={editor?.isActive("italic") ?? false}
          label="Italic"
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          <Italic aria-hidden size={16} />
        </MarkdownEditorToolbarButton>
        <MarkdownEditorToolbarButton
          active={editor?.isActive("heading", { level: 2 }) ?? false}
          label="Heading"
          onClick={() =>
            editor?.chain().focus().toggleHeading({ level: 2 }).run()
          }
        >
          <Heading2 aria-hidden size={16} />
        </MarkdownEditorToolbarButton>
        <MarkdownEditorToolbarButton
          active={editor?.isActive("bulletList") ?? false}
          label="Bulleted list"
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          <List aria-hidden size={16} />
        </MarkdownEditorToolbarButton>
        <MarkdownEditorToolbarButton
          active={editor?.isActive("orderedList") ?? false}
          label="Numbered list"
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered aria-hidden size={16} />
        </MarkdownEditorToolbarButton>
        <MarkdownEditorToolbarButton
          active={editor?.isActive("codeBlock") ?? false}
          label="Code block"
          onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
        >
          <Code2 aria-hidden size={16} />
        </MarkdownEditorToolbarButton>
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
