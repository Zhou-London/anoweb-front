"use client";

import { useRef, useState } from "react";
import Markdown from "@/components/Markdown";
import { Textarea } from "@/components/form";
import { uploadImage } from "@/lib/api/client";

// Textarea with a Write/Preview toggle for markdown content. HTML-format
// bodies never pass through here — they are admin-uploaded documents, shown
// as an attachment card by the forms (see FileImportButton / HtmlDocCard).
export default function MarkdownEditor({
  id,
  value,
  onChange,
  rows = 12,
  maxLength,
  placeholder,
  required,
  imageUpload = false,
  onError,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  maxLength?: number;
  placeholder?: string;
  required?: boolean;
  /** Show an Image button that uploads a file and inserts it at the cursor. */
  imageUpload?: boolean;
  onError?: (message: string) => void;
}) {
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const tab = (active: boolean) =>
    `rounded-full px-3 py-1 text-xs font-medium transition-colors ${
      active ? "bg-accent-soft text-accent" : "text-muted hover:text-fg"
    }`;

  const insertAtCursor = (snippet: string) => {
    const ta = textareaRef.current;
    const start = ta?.selectionStart ?? value.length;
    const end = ta?.selectionEnd ?? start;
    const before = value.slice(0, start);
    const after = value.slice(end);
    const pad = before && !before.endsWith("\n") ? "\n\n" : "";
    const text = `${pad}${snippet}\n`;
    onChange(before + text + after);
    requestAnimationFrame(() => {
      if (!ta) return;
      ta.focus();
      const pos = start + text.length;
      ta.setSelectionRange(pos, pos);
    });
  };

  const upload = async (files: File[]) => {
    setUploading(true);
    // Upload everything first, then insert once — insertAtCursor reads the
    // current `value`, so back-to-back inserts would clobber each other.
    const urls: string[] = [];
    let failure: string | null = null;
    for (const file of files) {
      try {
        urls.push(await uploadImage(file));
      } catch (err) {
        failure = err instanceof Error ? err.message : "Upload failed.";
        break;
      }
    }
    if (urls.length) insertAtCursor(urls.map((u) => `![](${u})`).join("\n"));
    if (failure) onError?.(failure);
    setUploading(false);
  };

  return (
    <div className="rounded-lg border border-border">
      <div className="flex items-center gap-1 border-b border-border px-2 py-1.5">
        <button
          type="button"
          className={tab(!preview)}
          onClick={() => setPreview(false)}
          aria-pressed={!preview}
        >
          Write
        </button>
        <button
          type="button"
          className={tab(preview)}
          onClick={() => setPreview(true)}
          aria-pressed={preview}
        >
          Preview
        </button>
        {imageUpload && !preview && (
          <>
            <button
              type="button"
              className={tab(false)}
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? "Uploading…" : "Image"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,.svg"
              multiple
              hidden
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                if (files.length) upload(files);
                e.target.value = "";
              }}
            />
          </>
        )}
        {maxLength !== undefined && (
          <span className="ml-auto pr-1 text-xs text-muted">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
      {preview ? (
        <div
          className="max-h-[32rem] overflow-y-auto px-4 py-3 text-sm"
          style={{ minHeight: `${rows * 1.6}em` }}
        >
          {value.trim() ? (
            <Markdown>{value}</Markdown>
          ) : (
            <p className="text-muted">Nothing to preview.</p>
          )}
        </div>
      ) : (
        <Textarea
          id={id}
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          maxLength={maxLength}
          placeholder={placeholder}
          required={required}
          className="!rounded-lg !border-0 focus:!ring-0"
        />
      )}
    </div>
  );
}
