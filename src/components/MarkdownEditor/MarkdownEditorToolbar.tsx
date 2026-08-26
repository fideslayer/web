import type { useEditor } from "@tiptap/react";
import { Bold, Code2, Heading2, Italic, List, ListOrdered } from "lucide-react";
import { MarkdownEditorToolbarButton } from "./MarkdownEditorToolbarButton";

export function MarkdownEditorToolbar({
  ariaLabel,
  editor,
}: {
  ariaLabel: string;
  editor: ReturnType<typeof useEditor> | null;
}) {
  return (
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
  );
}
