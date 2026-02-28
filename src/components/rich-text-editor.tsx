"use client";

import * as React from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Image from "@tiptap/extension-image";
import { cn } from "@/lib/utils";

const toolbarButtons = [
  {
    label: "Bold",
    icon: "B",
    className: "font-bold",
    action: (editor: Editor) => editor.chain().focus().toggleBold().run(),
    isActive: (editor: Editor) => editor.isActive("bold"),
  },
  {
    label: "Italic",
    icon: "I",
    className: "italic",
    action: (editor: Editor) => editor.chain().focus().toggleItalic().run(),
    isActive: (editor: Editor) => editor.isActive("italic"),
  },
  {
    label: "Strike",
    icon: "S",
    className: "line-through",
    action: (editor: Editor) => editor.chain().focus().toggleStrike().run(),
    isActive: (editor: Editor) => editor.isActive("strike"),
  },
  { type: "divider" as const },
  {
    label: "Bullet list",
    icon: "•",
    action: (editor: Editor) => editor.chain().focus().toggleBulletList().run(),
    isActive: (editor: Editor) => editor.isActive("bulletList"),
  },
  {
    label: "Numbered list",
    icon: "1.",
    action: (editor: Editor) => editor.chain().focus().toggleOrderedList().run(),
    isActive: (editor: Editor) => editor.isActive("orderedList"),
  },
  { type: "divider" as const },
  {
    label: "Heading 2",
    icon: "H2",
    action: (editor: Editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    isActive: (editor: Editor) => editor.isActive("heading", { level: 2 }),
  },
  {
    label: "Heading 3",
    icon: "H3",
    action: (editor: Editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    isActive: (editor: Editor) => editor.isActive("heading", { level: 3 }),
  },
  { type: "divider" as const },
  {
    label: "Code",
    icon: "</>",
    action: (editor: Editor) => editor.chain().focus().toggleCode().run(),
    isActive: (editor: Editor) => editor.isActive("code"),
  },
  {
    label: "Blockquote",
    icon: "“",
    action: (editor: Editor) => editor.chain().focus().toggleBlockquote().run(),
    isActive: (editor: Editor) => editor.isActive("blockquote"),
  },
  { type: "divider" as const },
  { type: "image" as const, label: "Insert image" },
];

const UPLOAD_URL = "/api/upload";

function ImageUploadButton({ editor }: { editor: Editor }) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file?.type.startsWith("image/")) return;
    e.target.value = "";
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(UPLOAD_URL, { method: "POST", body: fd });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Upload failed");
      }
      const { url } = (await res.json()) as { url: string };
      editor.chain().focus().setImage({ src: url }).run();
    } catch (err) {
      console.error("Image upload failed:", err);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        aria-hidden
        onChange={handleUpload}
      />
      <button
        type="button"
        title="Insert image"
        className="hover:bg-muted rounded px-2 py-1 text-sm transition-colors"
        onClick={() => inputRef.current?.click()}
      >
        🖼
      </button>
    </>
  );
}

function EditorToolbar({ editor }: { editor: Editor | null }) {
  if (!editor) return null;
  return (
    <div className="border-input flex flex-wrap items-center gap-0.5 rounded-t-md border border-b-0 bg-muted/50 p-1">
      {toolbarButtons.map((item, i) =>
        item.type === "divider" ? (
          <div key={i} className="bg-border mx-1 h-5 w-px" aria-hidden />
        ) : item.type === "image" ? (
          <ImageUploadButton key={i} editor={editor} />
        ) : (
          <button
            key={i}
            type="button"
            title={item.label}
            className={cn(
              "hover:bg-muted rounded px-2 py-1 text-sm transition-colors",
              item.isActive(editor) && "bg-muted text-foreground",
              "className" in item && item.className,
            )}
            onClick={() => item.action(editor)}
          >
            {item.icon}
          </button>
        ),
      )}
    </div>
  );
}

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minHeight?: string;
  className?: string;
  /** Pass a key from parent to reset editor when initial value changes (e.g. when opening edit for another product) */
  editorKey?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write something…",
  disabled = false,
  minHeight = "120px",
  className,
  editorKey = "default",
}: RichTextEditorProps) {
  const normalizedValue =
    value?.trim() && !value.trim().startsWith("<")
      ? `<p>${value
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")}</p>`
      : value || "";

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder }),
      Image.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: { class: "rounded-md max-w-full h-auto" },
      }),
    ],
    content: normalizedValue,
    editable: !disabled,
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm dark:prose-invert max-w-none focus:outline-none min-h-[80px] px-3 py-2",
      },
    },
  });

  React.useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  return (
    <div
      key={editorKey}
      className={cn(
        "rich-text-editor-wrapper rounded-md border border-input bg-background text-foreground",
        className,
      )}
    >
      <style>{`
        .rich-text-editor-wrapper .tiptap p.is-editor-empty:first-child::before {
          color: var(--muted-foreground);
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }
        .rich-text-editor-wrapper .tiptap:focus {
          outline: none;
        }
      `}</style>
      <EditorToolbar editor={editor} />
      <div style={{ minHeight }} className="overflow-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
